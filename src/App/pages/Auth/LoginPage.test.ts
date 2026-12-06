import bcrypt from 'bcryptjs';
import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest';

import {CLIENT_ADDRESS_HEADER} from '~/auth/session.server';
import {bodyOf, statusOf} from '~/test/actionResult';
import {routeArgs} from '~/test/routeArgs';

import {action} from './LoginPage';

const PASSWORD = 'right-password';

// eslint-disable-next-line import-x/no-named-as-default-member -- bcryptjs is CommonJS; Node sees no named exports
beforeAll(() => vi.stubEnv('UI_PASSWORD_HASH', bcrypt.hashSync(PASSWORD, 4)));
afterAll(() => vi.unstubAllEnvs());

// Each test logs in from its own address: the rate limit counts per address.
let addresses = 0;
const client = () => `203.0.113.${++addresses}`;

const login = (fields: Record<string, string>, address = client(), headers: Record<string, string> = {}) => {
    const body = new FormData();
    for (const [name, value] of Object.entries(fields)) {
        body.set(name, value);
    }
    return action(
        routeArgs('/login', {}, {method: 'POST', body, headers: {...headers, [CLIENT_ADDRESS_HEADER]: address}}) as never
    );
};

const failLogins = (count: number, address: string) => Promise.all(Array.from({length: count}, () => login({password: 'wrong'}, address)));

describe('LoginPage action', () => {
    it('signs in with the right password and sets the session cookie', async () => {
        const result = (await login({password: PASSWORD, to: '/streams/live_a'})) as Response;

        expect(result.status).toBe(302);
        expect(result.headers.get('Location')).toBe('/streams/live_a');
        expect(result.headers.get('Set-Cookie')).toMatch(/^__openirl_session=.+HttpOnly/);
    });

    it('rejects a wrong password', async () => {
        const result = await login({password: 'wrong'});

        expect(statusOf(result)).toBe(401);
        expect(bodyOf(result)).toEqual({error: 'Wrong password.'});
    });

    it('rejects an empty password', async () => {
        const result = await login({password: ''});

        expect(statusOf(result)).toBe(401);
    });

    it.each([
        ['no target', undefined, '/streams'],
        ['an internal path', '/system', '/system'],
        ['a protocol-relative URL', '//evil.example/', '/streams'],
        ['an absolute URL', 'https://evil.example/', '/streams'],
        ['a relative path', 'streams', '/streams'],
        ['an internal path with query and hash', '/streams/live_a?tab=keys#qr', '/streams/live_a?tab=keys#qr'],
        // Browsers read a backslash after the first slash as a second slash.
        ['a backslash after the slash', '/\\evil.example/', '/streams'],
        ['a tab between the slashes', '/\t/evil.example/', '/streams'],
        ['a newline between the slashes', '/\n/evil.example/', '/streams']
    ])('redirects to an internal page only: %s', async (_, to, location) => {
        const result = (await login({password: PASSWORD, ...(to === undefined ? {} : {to})})) as Response;

        expect(result.headers.get('Location')).toBe(location);
    });

    it('blocks an address after five wrong passwords, even with the right one', async () => {
        const address = client();
        await failLogins(5, address);

        const result = await login({password: PASSWORD}, address);

        expect(statusOf(result)).toBe(429);
        expect(bodyOf(result)).toEqual({error: 'Too many attempts — try again in a few minutes.'});
    });

    it('counts the address the server saw, not the forwarding headers the client sent', async () => {
        const address = client();
        await Promise.all(Array.from({length: 5}, (_, i) => login(
            {password: 'wrong'},
            address,
            {'X-Forwarded-For': `198.51.100.${i}`, 'X-Real-IP': `198.51.100.${i}`}
        )));

        const result = await login({password: PASSWORD}, address);

        expect(statusOf(result)).toBe(429);
    });

    it('keeps other addresses signing in', async () => {
        await failLogins(5, client());

        const result = (await login({password: PASSWORD})) as Response;

        expect(result.status).toBe(302);
    });

    it('forgets failed attempts after a successful sign-in', async () => {
        const address = client();
        await failLogins(4, address);
        await login({password: PASSWORD}, address);
        await failLogins(4, address);

        const result = (await login({password: PASSWORD}, address)) as Response;

        expect(result.status).toBe(302);
    });
});
