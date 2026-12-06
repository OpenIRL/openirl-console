// The console's own mock plugins for relay-mock.ts. Each answers the routes in
// its namespace (/api/v1/plugins/<namespace>/…) while the test loads it.
import {decodeKey, type MockPlugin, send} from './mock-http.ts';
import {EXAMPLE_GREETING, PLUGINS} from './seed.ts';

// Pings per ingest key, for the example plugin (e2e/fixtures/example-plugin).
let examplePings: Record<string, number> = {};

const example: MockPlugin = {
    info: PLUGINS.example,
    reset: () => {
        examplePings = {};
    },
    handle: ({method, path, response}) => {
        if (method === 'GET' && path === '/greeting') {
            send(response, 200, {greeting: EXAMPLE_GREETING});
            return true;
        }
        if (!path.startsWith('/streams/')) {
            return false;
        }
        const ingestKey = decodeKey(path.slice('/streams/'.length));
        if (method === 'POST') {
            examplePings[ingestKey] = (examplePings[ingestKey] ?? 0) + 1;
        }
        send(response, 200, {pings: examplePings[ingestKey] ?? 0});
        return true;
    }
};

export const BUILTIN_MOCK_PLUGINS: Record<string, MockPlugin> = {
    example
};
