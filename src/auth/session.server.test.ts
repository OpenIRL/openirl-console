import {afterEach, describe, expect, it, vi} from 'vitest';

import {createUserSession, logout, readSession} from '~/auth/session.server';

const HOUR = 60 * 60 * 1000;

const signIn = async () => {
    const response = await createUserSession('/streams');
    return response.headers.get('Set-Cookie')!.split(';')[0];
};

const withCookie = (cookie: string) => new Request('http://localhost/system', {headers: {Cookie: cookie}});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
});

describe('readSession', () => {
    it('accepts a fresh session', async () => {
        const session = await readSession(withCookie(await signIn()));

        expect(session?.since).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('accepts a session just under 12 hours old', async () => {
        vi.useFakeTimers({toFake: ['Date']});
        const cookie = await signIn();
        vi.setSystemTime(Date.now() + 12 * HOUR - 1000);

        expect(await readSession(withCookie(cookie))).not.toBeNull();
    });

    it('rejects a session older than 12 hours, whatever the browser kept', async () => {
        vi.useFakeTimers({toFake: ['Date']});
        const cookie = await signIn();
        vi.setSystemTime(Date.now() + 12 * HOUR + 1000);

        expect(await readSession(withCookie(cookie))).toBeNull();
    });

    it('rejects a session that claims to start in the future', async () => {
        vi.useFakeTimers({toFake: ['Date']});
        vi.setSystemTime(Date.now() + HOUR);
        const cookie = await signIn();
        vi.setSystemTime(Date.now() - HOUR);

        expect(await readSession(withCookie(cookie))).toBeNull();
    });

    it('ends every session when the password changes', async () => {
        const cookie = await signIn();
        vi.stubEnv('UI_PASSWORD_HASH', '$2a$04$other.other.other.other.other.other.other.other.other.ot');

        expect(await readSession(withCookie(cookie))).toBeNull();
    });
});

describe('logout', () => {
    it('ends the session for a copy of the cookie too', async () => {
        const cookie = await signIn();

        await logout(withCookie(cookie));

        expect(await readSession(withCookie(cookie))).toBeNull();
    });

    it('leaves other sessions signed in', async () => {
        const mine = await signIn();
        const other = await signIn();

        await logout(withCookie(mine));

        expect(await readSession(withCookie(other))).not.toBeNull();
    });

    it('does nothing for a request without a session', async () => {
        const response = await logout(new Request('http://localhost/logout'));

        expect(response.headers.get('Location')).toBe('/login');
    });
});
