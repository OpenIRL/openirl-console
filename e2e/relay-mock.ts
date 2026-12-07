// Stateful stand-in for the OpenIRL Relay: the management API, the public
// /stats surface and, through mock plugins, plugin routes — as far as the
// console calls them. Test-only endpoints: POST /__reset {plugins?} restores
// the seed and loads the named mock plugins, GET /__writes lists the write
// requests the relay received since the reset.
//
// A mock plugin (MockPlugin) answers the routes in its relay namespace,
// /api/v1/plugins/<namespace>/…, while it is loaded. The console's own mock
// plugins are in mock-plugins.ts; a plugins repo passes more to startRelayMock.
import {randomBytes} from 'node:crypto';
import {createServer, type IncomingMessage, type ServerResponse} from 'node:http';

import type {StreamMapping} from '../src/api/services/streams.server';
import {decodeKey, fail, type MockPlugin, readJson, send, type State} from './mock-http.ts';
import {BUILTIN_MOCK_PLUGINS} from './mock-plugins.ts';
import {DEFAULT_PLUGINS, license, publisher, RELAY_KEY, seedStreams, systemInfo} from './seed.ts';

/** The relay's namespace rule: the id without "openirl." and "feature.". */
const namespace = (pluginId: string) => pluginId.replace(/^openirl\./, '').replace(/^feature\./, '');

const freshState = (plugins: string[] = DEFAULT_PLUGINS): State => ({
    streams: seedStreams(),
    plugins,
    writes: []
});

// Like the relay: ids are never reused, not even across a reset.
let lastId = Math.max(...seedStreams().map((stream) => stream.id));

const newKey = (prefix: string) => `${prefix}${randomBytes(16).toString('hex')}`;

const egressKeys = (keys: unknown): string[] => Array.isArray(keys) ? keys.map((key) => (key === '' ? newKey('play_') : String(key))) : [];

// Like the relay, every player key has an id of its own, listed with the key
// in player_keys. A plugin mock may have set ids already; those stay.
const keyIds = new Map<string, number>();
const withKeyIds = (stream: StreamMapping): StreamMapping => ({
    ...stream,
    player_keys: stream.egress_keys.map((key) => {
        const known = stream.player_keys?.find((entry) => entry.key === key)?.id;
        if (known !== undefined) {
            return {id: known, key};
        }
        if (!keyIds.has(key)) {
            keyIds.set(key, 1000 + keyIds.size);
        }
        return {id: keyIds.get(key)!, key};
    })
});

export const handle = async (
    plugins: Record<string, MockPlugin>,
    state: State,
    request: IncomingMessage,
    response: ServerResponse
) => {
    const url = new URL(request.url ?? '/', 'http://relay.mock');
    const method = request.method ?? 'GET';
    const path = url.pathname;

    if (method === 'POST' && path === '/__reset') {
        const body = await readJson(request);
        const loaded = (body.plugins as string[] | undefined) ?? DEFAULT_PLUGINS;
        const unknown = loaded.filter((name) => !plugins[name]);
        if (unknown.length) {
            return fail(response, 400, 'unknown_plugin', `no mock plugin ${unknown.join(', ')}`);
        }
        Object.assign(state, freshState(loaded));
        for (const plugin of Object.values(plugins)) {
            plugin.reset?.();
        }
        return send(response, 204);
    }
    if (method === 'GET' && path === '/__writes') {
        return send(response, 200, state.writes);
    }

    if (method === 'GET' && path.startsWith('/stats/')) {
        const egressKey = decodeKey(path.slice('/stats/'.length));
        const stream = state.streams.find((candidate) => candidate.egress_keys.includes(egressKey));
        if (!stream) {
            return send(response, 200, {status: 'error', message: 'unknown key'});
        }
        return send(response, 200, stream.live ? {status: 'ok', publisher} : {status: 'ok'});
    }

    if (!path.startsWith('/api/v1/')) {
        return fail(response, 404, 'not_found', 'no such route');
    }
    if (request.headers.authorization !== `Bearer ${RELAY_KEY}`) {
        return fail(response, 401, 'unauthorized', 'missing or wrong API key');
    }
    if (method !== 'GET') {
        state.writes.push(`${method} ${path}`);
    }

    if (method === 'GET' && path === '/api/v1/system') {
        return send(response, 200, systemInfo(state.streams, state.plugins.map((name) => plugins[name].info)));
    }
    if (method === 'GET' && path === '/api/v1/license') {
        return send(response, 200, license);
    }

    if (path === '/api/v1/streams') {
        if (method === 'GET') {
            return send(response, 200, state.streams.map(withKeyIds));
        }
        if (method === 'POST') {
            const body = await readJson(request);
            const ingestKey = body.ingest_key ? String(body.ingest_key) : newKey('live_');
            if (state.streams.some((stream) => stream.ingest_key === ingestKey)) {
                return fail(response, 409, 'conflict', `ingest key ${ingestKey} already exists`);
            }
            lastId += 1;
            const created: StreamMapping = {
                id: lastId,
                ingest_key: ingestKey,
                name: String(body.name ?? ''),
                egress_keys: body.egress_keys ? egressKeys(body.egress_keys) : [newKey('play_')],
                live: false,
                players: 0,
                created_at: new Date().toISOString()
            };
            state.streams.push(created);
            return send(response, 201, withKeyIds(created));
        }
    }

    // Streams by id; a key (or anything else) in the path is an unknown stream.
    if (path.startsWith('/api/v1/streams/')) {
        const id = path.slice('/api/v1/streams/'.length);
        const stream = state.streams.find((candidate) => String(candidate.id) === id);
        if (!stream) {
            return fail(response, 404, 'not_found', 'unknown stream');
        }
        if (method === 'GET') {
            return send(response, 200, withKeyIds(stream));
        }
        if (method === 'PATCH') {
            const body = await readJson(request);
            if (body.name !== undefined) {
                stream.name = String(body.name);
            }
            if (body.egress_keys !== undefined) {
                stream.egress_keys = egressKeys(body.egress_keys);
            }
            return send(response, 200, withKeyIds(stream));
        }
        if (method === 'DELETE') {
            state.streams = state.streams.filter((candidate) => candidate !== stream);
            return send(response, 204);
        }
    }

    // Namespaces are unique, so at most one loaded plugin owns the path.
    const owner = state.plugins
        .map((name) => ({plugin: plugins[name], prefix: `/api/v1/plugins/${namespace(plugins[name].info.id)}`}))
        .find(({prefix}) => path === prefix || path.startsWith(`${prefix}/`));
    if (owner) {
        const handled = await owner.plugin.handle({
            state,
            method,
            path: path.slice(owner.prefix.length),
            url,
            request,
            response
        });
        if (handled) {
            return;
        }
    }

    return fail(response, 404, 'not_found', 'no such route');
};

export const startRelayMock = async (port: number, extraPlugins: Record<string, MockPlugin> = {}) => {
    const plugins = {...BUILTIN_MOCK_PLUGINS, ...extraPlugins};
    const state = freshState();
    const server = createServer((request, response) => {
        handle(plugins, state, request, response).catch((error: unknown) => {
            fail(response, 500, 'internal', String(error));
        });
    });
    await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve));
    return {
        close: () => new Promise<void>((resolve) => server.close(() => resolve()))
    };
};

if (import.meta.url === `file://${process.argv[1]}`) {
    const port = Number(process.env.PORT ?? 3200);
    await startRelayMock(port);
    console.log(`relay mock on http://127.0.0.1:${port}`);
}
