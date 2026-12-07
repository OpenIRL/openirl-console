import {beforeEach, describe, expect, it, vi} from 'vitest';

import {RelayApiError} from '~/api/index.server';
import {createStream, listStreams, type StreamMapping} from '~/api/services/streams.server';
import {getSystem, type SystemInfo} from '~/api/services/system.server';
import {bodyOf, statusOf} from '~/test/actionResult';
import {routeArgs} from '~/test/routeArgs';

import {action, loader} from './StreamsPage';

vi.mock('~/api/services/streams.server', () => ({listStreams: vi.fn(), createStream: vi.fn()}));
vi.mock('~/api/services/system.server', () => ({getSystem: vi.fn()}));

const plugin = vi.hoisted(() => ({listLoader: vi.fn()}));
vi.mock('~/plugins/installed', () => ({
    installedPlugins: [{id: 'test.plugin', apiVersion: 1, summary: 'Test', dir: 'test'}],
    pluginDir: (path: string) => path.split('/')[2]
}));
vi.mock('~/plugins/installed.server', () => ({
    serverPlugins: {'test.plugin': {streamList: {loader: plugin.listLoader}}}
}));

const system = (pluginIds: string[]) => ({plugins: pluginIds.map((id) => ({id, name: id, version: '1.0.0'}))}) as SystemInfo;

const mapping = (ingestKey: string, id = 1): StreamMapping => ({
    id,
    ingest_key: ingestKey,
    name: 'Main studio',
    egress_keys: ['play_secret_1', 'play_secret_2'],
    live: false,
    players: 0,
    created_at: '2026-12-01T10:00:00Z'
});

const post = (fields: Record<string, string>) => {
    const body = new FormData();
    for (const [name, value] of Object.entries(fields)) {
        body.set(name, value);
    }
    return action(routeArgs('/streams', {}, {method: 'POST', body}) as never);
};

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getSystem).mockResolvedValue(system([]));
});

describe('StreamsPage loader', () => {
    it('returns the shown fields of each stream, the number of player keys but no key', async () => {
        vi.mocked(listStreams).mockResolvedValue([mapping('live_a', 4)]);

        expect(await loader()).toStrictEqual({
            streams: [
                {
                    id: 4,
                    name: 'Main studio',
                    live: false,
                    players: 0,
                    player_keys: 2,
                    created_at: '2026-12-01T10:00:00Z'
                }
            ],
            plugins: {active: [], data: {}}
        });
    });

    it('loads the stream list data of a plugin the relay reports as loaded', async () => {
        vi.mocked(listStreams).mockResolvedValue([mapping('live_a', 4)]);
        vi.mocked(getSystem).mockResolvedValue(system(['test.plugin']));
        plugin.listLoader.mockResolvedValue({issues: {4: ['stall']}});

        const result = await loader();

        expect(result.plugins).toEqual({active: ['test.plugin'], data: {'test.plugin': {issues: {4: ['stall']}}}});
    });

    it('shows the list without plugins while the relay cannot report them', async () => {
        vi.mocked(listStreams).mockResolvedValue([mapping('live_a', 4)]);
        vi.mocked(getSystem).mockRejectedValue(new RelayApiError(502, 'relay_error', 'down'));

        const result = await loader();

        expect(result.plugins).toEqual({active: [], data: {}});
        expect(plugin.listLoader).not.toHaveBeenCalled();
    });

    it('lets a relay error through to the error boundary', async () => {
        vi.mocked(listStreams).mockRejectedValue(new RelayApiError(502, 'relay_error', 'down'));

        await expect(loader()).rejects.toBeInstanceOf(RelayApiError);
    });
});

describe('StreamsPage action', () => {
    it('creates a stream with a trimmed name and lets the relay generate the keys', async () => {
        vi.mocked(createStream).mockResolvedValue(mapping('live_generated', 9));

        const result = await post({intent: 'create', name: '  Main studio  ', ingest_key: ' ', egress_key: ''});

        expect(createStream).toHaveBeenCalledWith({name: 'Main studio'});
        expect(result).toEqual({ok: true, created: 9});
    });

    it('passes custom ingest and player keys', async () => {
        vi.mocked(createStream).mockResolvedValue(mapping('live_custom'));

        await post({intent: 'create', name: 'Main studio', ingest_key: ' live_custom ', egress_key: ' play_custom '});

        expect(createStream).toHaveBeenCalledWith({
            name: 'Main studio',
            ingest_key: 'live_custom',
            egress_keys: ['play_custom']
        });
    });

    it("answers a relay error with its status and an own text, the relay's only in the log", async () => {
        const log = vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.mocked(createStream).mockRejectedValue(
            new RelayApiError(409, 'conflict', 'ingest key live_secret already exists')
        );

        const result = await post({intent: 'create', name: 'Main studio', ingest_key: 'live_secret'});

        expect(statusOf(result)).toBe(409);
        expect(bodyOf(result)).toEqual({error: 'This key is already in use.'});
        expect(log).toHaveBeenCalledWith(expect.stringContaining('ingest key live_secret already exists'));
    });

    it('rethrows other errors', async () => {
        vi.mocked(createStream).mockRejectedValue(new TypeError('fetch failed'));

        await expect(post({intent: 'create', name: 'Main studio'})).rejects.toBeInstanceOf(TypeError);
    });

    it('rejects an empty name without calling the relay', async () => {
        const result = await post({intent: 'create', name: '  '});

        expect(statusOf(result)).toBe(400);
        expect(bodyOf(result)).toEqual({error: 'Name is required.'});
        expect(createStream).not.toHaveBeenCalled();
    });

    it('rejects an unknown intent without calling the relay', async () => {
        const result = await post({intent: 'drop-everything'});

        expect(statusOf(result)).toBe(400);
        expect(bodyOf(result)).toEqual({error: 'unknown intent'});
        expect(createStream).not.toHaveBeenCalled();
    });
});
