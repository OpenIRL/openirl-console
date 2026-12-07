import {beforeEach, describe, expect, it, vi} from 'vitest';

import {RelayApiError} from '~/api/index.server';
import {getStats} from '~/api/services/stats.server';
import {deleteStream, getStream, listStreams, type StreamMapping, updateStream} from '~/api/services/streams.server';
import {streamUrls} from '~/api/services/streamUrls.server';
import {getSystem, type SystemInfo} from '~/api/services/system.server';
import {bodyOf, statusOf, thrownResponse} from '~/test/actionResult';
import {routeArgs} from '~/test/routeArgs';

import {action, loader} from './StreamDetailPage';

const plugin = vi.hoisted(() => ({loader: vi.fn(), ping: vi.fn()}));

vi.mock('~/api/services/streams.server', () => ({
    getStream: vi.fn(),
    listStreams: vi.fn(),
    updateStream: vi.fn(),
    deleteStream: vi.fn()
}));
vi.mock('~/api/services/stats.server', () => ({getStats: vi.fn()}));
vi.mock('~/api/services/system.server', () => ({getSystem: vi.fn()}));
vi.mock('~/api/services/streamUrls.server', () => ({streamUrls: vi.fn()}));
vi.mock('~/plugins/installed', () => ({
    installedPlugins: [{id: 'test.plugin', apiVersion: 1, summary: 'Test', dir: 'test'}],
    pluginDir: (path: string) => path.split('/')[2]
}));
vi.mock('~/plugins/installed.server', () => ({
    serverPlugins: {'test.plugin': {streamDetail: {loader: plugin.loader, intents: {'test-ping': plugin.ping}}}}
}));

const KEY = 'live/main 1';
const ID = 7;

const mapping = (egressKeys: string[] = ['play_a', 'play_b']): StreamMapping => ({
    id: ID,
    ingest_key: KEY,
    name: 'Main studio',
    egress_keys: egressKeys,
    player_keys: egressKeys.map((key, index) => ({id: 20 + index, key})),
    live: true,
    players: 1,
    created_at: '2026-12-01T10:00:00Z'
});

const system = (pluginIds: string[]): SystemInfo => ({
    product: 'OpenIRL Relay',
    version: '9.9.9',
    edition: 'test',
    licensed: true,
    entitlements: [],
    usage: {ingest_streams: 1, live_streams: 1, players: 1},
    plugins: pluginIds.map((id) => ({id, name: id, version: '1.0.0'}))
});

// The splat after /streams/; null: the URL carries none.
const load = (param: string | null = String(ID)) => loader(routeArgs(`/streams/${param ?? ''}`, param === null ? {} : {'*': param}) as never);

const post = (fields: Record<string, string>, param: string | null = String(ID)) => {
    const body = new FormData();
    for (const [name, value] of Object.entries(fields)) {
        body.set(name, value);
    }
    return action(
        routeArgs(`/streams/${param ?? ''}`, param === null ? {} : {'*': param}, {method: 'POST', body}) as never
    );
};

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getStream).mockResolvedValue(mapping());
    vi.mocked(getStats).mockResolvedValue({state: 'offline'});
    vi.mocked(getSystem).mockResolvedValue(system([]));
    vi.mocked(streamUrls).mockResolvedValue({publisher: [], players: []});
});

describe('StreamDetailPage loader', () => {
    it('redirects to the list without a stream id', async () => {
        const response = await thrownResponse(() => load(null));

        expect(response.status).toBe(302);
        expect(response.headers.get('Location')).toBe('/streams');
    });

    it('redirects an old link that carries the ingest key to the stream id', async () => {
        vi.mocked(listStreams).mockResolvedValue([{...mapping(), id: 3, ingest_key: 'live_other'}, mapping()]);

        const response = await thrownResponse(() => load(KEY));

        expect(response.status).toBe(301);
        expect(response.headers.get('Location')).toBe(`/streams/${ID}`);
        expect(getStream).not.toHaveBeenCalled();
    });

    it('answers 404 for an old link whose key no stream has', async () => {
        vi.mocked(listStreams).mockResolvedValue([mapping()]);

        const response = await thrownResponse(() => load('live_unknown'));

        expect(response.status).toBe(404);
        expect(getStream).not.toHaveBeenCalled();
    });

    it.each(['0', '07', '-1', '1.5', '1e3', '9007199254740993'])('treats %s as a key, not an id', async (param) => {
        vi.mocked(listStreams).mockResolvedValue([mapping()]);

        const response = await thrownResponse(() => load(param));

        expect(response.status).toBe(404);
        expect(getStream).not.toHaveBeenCalled();
    });

    it('answers 404 for a stream the relay does not know', async () => {
        vi.mocked(getStream).mockRejectedValue(new RelayApiError(404, 'not_found', 'no such stream'));

        const response = await thrownResponse(() => load());

        expect(response.status).toBe(404);
    });

    it('lets other relay errors through to the error boundary', async () => {
        vi.mocked(getStream).mockRejectedValue(new RelayApiError(502, 'relay_error', 'down'));

        await expect(load()).rejects.toBeInstanceOf(RelayApiError);
    });

    it('reads the stats with the first player key and returns mapping, stats and urls', async () => {
        vi.mocked(getStats).mockResolvedValue({state: 'offline'});

        const result = await load();

        expect(getStream).toHaveBeenCalledWith(ID);
        expect(getStats).toHaveBeenCalledWith('play_a');
        expect(result).toMatchObject({stats: {state: 'offline'}, urls: {publisher: [], players: []}});
    });

    it('returns only the stream fields the page shows, no player keys', async () => {
        const result = await load();

        expect(result.mapping).toStrictEqual({id: ID, ingest_key: KEY, name: 'Main studio', players: 1});
        expect(Object.keys(result).sort()).toEqual(['mapping', 'playerKeyIds', 'plugins', 'stats', 'urls']);
    });

    it('gives each shown player its key id, by key, without the key', async () => {
        const player = (egressKey: string) => ({egressKey, urls: [], statsUrl: null});
        vi.mocked(streamUrls).mockResolvedValue({publisher: [], players: [player('play_b'), player('play_x')]});

        const result = await load();

        expect(result.playerKeyIds).toEqual([21, null]);
    });

    it('reports unknown stats without a player key', async () => {
        vi.mocked(getStream).mockResolvedValue(mapping([]));

        const result = await load();

        expect(getStats).not.toHaveBeenCalled();
        expect(result.stats).toEqual({state: 'unknown', message: 'no player key'});
    });

    it('activates no plugin while the relay is unreachable', async () => {
        vi.mocked(getSystem).mockRejectedValue(new RelayApiError(502, 'relay_error', 'down'));

        const result = await load();

        expect(result.plugins).toEqual({active: [], data: {}});
        expect(plugin.loader).not.toHaveBeenCalled();
    });

    it('loads the data of a plugin the relay reports as loaded', async () => {
        vi.mocked(getSystem).mockResolvedValue(system(['test.plugin']));
        plugin.loader.mockResolvedValue({greeting: 'hi'});

        const result = await load();

        expect(plugin.loader).toHaveBeenCalledWith({streamId: ID, ingestKey: KEY});
        expect(result.plugins).toEqual({active: ['test.plugin'], data: {'test.plugin': {greeting: 'hi'}}});
    });
});

describe('StreamDetailPage action', () => {
    it('redirects to the list without a stream id', async () => {
        const response = await thrownResponse(() => post({intent: 'rename', name: 'x'}, null));

        expect(response.headers.get('Location')).toBe('/streams');
        expect(updateStream).not.toHaveBeenCalled();
    });

    it('answers 404 for a form posted to a key instead of an id', async () => {
        const result = await post({intent: 'delete'}, KEY);

        expect(statusOf(result)).toBe(404);
        expect(deleteStream).not.toHaveBeenCalled();
        expect(listStreams).not.toHaveBeenCalled();
    });

    it('deletes the stream and returns to the list', async () => {
        const result = (await post({intent: 'delete'})) as Response;

        expect(deleteStream).toHaveBeenCalledWith(ID);
        expect(result.status).toBe(302);
        expect(result.headers.get('Location')).toBe('/streams');
    });

    it('renames the stream with a trimmed name', async () => {
        const result = await post({intent: 'rename', name: '  Backup feed  '});

        expect(updateStream).toHaveBeenCalledWith(ID, {name: 'Backup feed'});
        expect(result).toEqual({ok: true});
    });

    it('rejects an empty name without calling the relay', async () => {
        const result = await post({intent: 'rename', name: '   '});

        expect(statusOf(result)).toBe(400);
        expect(bodyOf(result)).toEqual({error: 'Name is required.'});
        expect(updateStream).not.toHaveBeenCalled();
    });

    it('adds a player key the relay generates when none is given', async () => {
        await post({intent: 'add-egress', egress_key: ' '});

        expect(updateStream).toHaveBeenCalledWith(ID, {egress_keys: ['play_a', 'play_b', '']});
    });

    it('adds a custom player key, trimmed', async () => {
        await post({intent: 'add-egress', egress_key: ' play_custom '});

        expect(updateStream).toHaveBeenCalledWith(ID, {egress_keys: ['play_a', 'play_b', 'play_custom']});
    });

    it('removes exactly the given player key', async () => {
        await post({intent: 'remove-egress', egress_key: 'play_a'});

        expect(updateStream).toHaveBeenCalledWith(ID, {egress_keys: ['play_b']});
    });

    it('hands a plugin intent to the plugin with the key and the form', async () => {
        const result = await post({intent: 'test-ping', extra: '1'});

        expect(getStream).toHaveBeenCalledWith(ID);
        expect(plugin.ping).toHaveBeenCalledTimes(1);
        const [{streamId, ingestKey, form}] = plugin.ping.mock.calls[0];
        expect(streamId).toBe(ID);
        expect(ingestKey).toBe(KEY);
        expect(form.get('extra')).toBe('1');
        expect(result).toEqual({ok: true, plugin: {id: 'test.plugin', data: null}});
    });

    it("hands what a plugin intent returns back to the plugin's components", async () => {
        plugin.ping.mockResolvedValue({data: {saved: 'window'}});

        const result = await post({intent: 'test-ping'});

        expect(result).toEqual({ok: true, plugin: {id: 'test.plugin', data: {saved: 'window'}}});
    });

    it('answers an error a plugin intent reports with its status, text and data', async () => {
        plugin.ping.mockResolvedValue({error: 'The window ends before it starts.', status: 422, data: {row: 1}});

        const result = await post({intent: 'test-ping'});

        expect(statusOf(result)).toBe(422);
        expect(bodyOf(result)).toEqual({
            error: 'The window ends before it starts.',
            plugin: {id: 'test.plugin', data: {row: 1}}
        });
    });

    it('answers a plugin error without status as 400', async () => {
        plugin.ping.mockResolvedValue({error: 'No stream given.'});

        const result = await post({intent: 'test-ping'});

        expect(statusOf(result)).toBe(400);
        expect(bodyOf(result)).toEqual({error: 'No stream given.', plugin: {id: 'test.plugin', data: null}});
    });

    it("answers a relay error with its status and an own text, the relay's only in the log", async () => {
        const log = vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.mocked(updateStream).mockRejectedValue(new RelayApiError(409, 'conflict', 'egress key play_secret in use'));

        const result = await post({intent: 'add-egress', egress_key: 'play_secret'});

        expect(statusOf(result)).toBe(409);
        expect(bodyOf(result)).toEqual({error: 'This key is already in use.'});
        expect(log).toHaveBeenCalledWith(expect.stringContaining('egress key play_secret in use'));
    });

    it('answers a relay error of a plugin intent the same way', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        plugin.ping.mockRejectedValue(new RelayApiError(404, 'not_found', 'plugin not loaded'));

        const result = await post({intent: 'test-ping'});

        expect(statusOf(result)).toBe(404);
        expect(bodyOf(result)).toEqual({error: 'Not found on the relay.'});
    });

    it('rethrows other errors', async () => {
        vi.mocked(deleteStream).mockRejectedValue(new TypeError('fetch failed'));

        await expect(post({intent: 'delete'})).rejects.toBeInstanceOf(TypeError);
    });

    it('rejects an unknown intent without calling the relay', async () => {
        const result = await post({intent: 'drop-everything'});

        expect(statusOf(result)).toBe(400);
        expect(bodyOf(result)).toEqual({error: 'unknown intent'});
        expect(updateStream).not.toHaveBeenCalled();
        expect(deleteStream).not.toHaveBeenCalled();
    });
});
