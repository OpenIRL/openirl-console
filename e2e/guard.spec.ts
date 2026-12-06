import {SESSION_FILE} from './config.ts';
import {expect, test} from './fixtures.ts';
import {LIVE_STREAM} from './seed.ts';

test.use({storageState: {cookies: [], origins: []}});

const pages: [path: string, location: string][] = [
    ['/', '/streams'],
    ['/streams', '/login?to=%2Fstreams'],
    [`/streams/${LIVE_STREAM.ingestKey}`, `/login?to=%2Fstreams%2F${LIVE_STREAM.ingestKey}`],
    ['/system', '/login?to=%2Fsystem']
];

for (const [path, location] of pages) {
    test(`GET ${path} redirects to ${location}`, async ({request}) => {
        const response = await request.get(path, {maxRedirects: 0});

        expect(response.status()).toBe(302);
        expect(response.headers().location).toBe(location);
    });
}

// Single-fetch data URLs answer a redirect inside the turbo-stream body.
const dataPath = (path: string) => (path === '/' ? '/_.data' : `${path}.data`);

for (const [path, location] of pages) {
    test(`GET ${dataPath(path)} redirects to ${location}`, async ({request}) => {
        const response = await request.get(dataPath(path), {maxRedirects: 0});
        const body = await response.text();

        expect(body).toContain(`"redirect","${location}"`);
        expect(body).not.toContain(LIVE_STREAM.name);
    });
}

const actions: [path: string, intent: string][] = [
    ['/streams?index', 'create'],
    [`/streams/${LIVE_STREAM.ingestKey}`, 'rename'],
    [`/streams/${LIVE_STREAM.ingestKey}`, 'add-egress'],
    [`/streams/${LIVE_STREAM.ingestKey}`, 'remove-egress'],
    [`/streams/${LIVE_STREAM.ingestKey}`, 'delete']
];

for (const [path, intent] of actions) {
    test(`POST ${path} (${intent}) redirects to the login and writes nothing`, async ({
        request,
        relay
    }) => {
        const response = await request.post(path, {
            form: {intent, name: 'Hijacked', egress_key: 'play_hijacked'},
            maxRedirects: 0
        });

        expect(response.status()).toBe(302);
        expect(response.headers().location).toMatch(/^\/login\?to=/);
        expect(await relay.writes()).toEqual([]);
    });

    const [pathname, search = ''] = path.split('?');
    const dataUrl = `${pathname}.data${search ? `?${search}` : ''}`;
    test(`POST ${dataUrl} (${intent}) redirects to the login and writes nothing`, async ({
        request,
        relay
    }) => {
        const response = await request.post(dataUrl, {
            form: {intent, name: 'Hijacked', egress_key: 'play_hijacked'},
            maxRedirects: 0
        });

        expect(await response.text()).toMatch(/"redirect","\/login\?to=/);
        expect(await relay.writes()).toEqual([]);
    });
}

test.describe('with a session', () => {
    test.use({storageState: SESSION_FILE});

    test('rejects a form post from a foreign origin', async ({request, relay}) => {
        const response = await request.post(`/streams/${LIVE_STREAM.ingestKey}`, {
            form: {intent: 'delete'},
            headers: {Origin: 'https://attacker.example'},
            maxRedirects: 0
        });

        expect(response.status()).toBeGreaterThanOrEqual(400);
        expect(await relay.writes()).toEqual([]);
    });

    test('accepts a form post from its own origin', async ({request, relay, baseURL}) => {
        const response = await request.post(`/streams/${LIVE_STREAM.ingestKey}`, {
            form: {intent: 'rename', name: 'Same origin'},
            headers: {Origin: baseURL!},
            maxRedirects: 0
        });

        expect(response.status()).toBe(200);
        expect(await relay.writes()).toEqual([`PATCH /api/v1/streams/${LIVE_STREAM.ingestKey}`]);
    });
});
