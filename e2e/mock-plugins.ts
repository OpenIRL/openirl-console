// The console's own mock plugins for relay-mock.ts. Each answers the routes in
// its namespace (/api/v1/plugins/<namespace>/…) while the test loads it.
import {fail, type MockPlugin, send} from './mock-http.ts';
import {EXAMPLE_GREETING, PLUGINS} from './seed.ts';

// Pings per stream id, for the example plugin (e2e/fixtures/example-plugin).
// Like the relay, the mock answers an unknown stream id with 404.
let examplePings: Record<string, number> = {};

const example: MockPlugin = {
    info: PLUGINS.example,
    reset: () => {
        examplePings = {};
    },
    handle: ({state, method, path, response}) => {
        if (method === 'GET' && path === '/greeting') {
            send(response, 200, {greeting: EXAMPLE_GREETING});
            return true;
        }
        if (method === 'GET' && path === '/streams') {
            send(response, 200, {pings: examplePings});
            return true;
        }
        if (!path.startsWith('/streams/')) {
            return false;
        }
        const id = path.slice('/streams/'.length);
        if (!state.streams.some((stream) => String(stream.id) === id)) {
            fail(response, 404, 'not_found', 'unknown stream');
            return true;
        }
        if (method === 'POST') {
            examplePings[id] = (examplePings[id] ?? 0) + 1;
        }
        send(response, 200, {pings: examplePings[id] ?? 0});
        return true;
    }
};

export const BUILTIN_MOCK_PLUGINS: Record<string, MockPlugin> = {
    example
};
