import {describe, expect, it, vi} from 'vitest';

import {authMiddleware} from '~/auth/authMiddleware.server';
import {createUserSession} from '~/auth/session.server';
import {sessionContext} from '~/auth/sessionContext';
import {routeArgs} from '~/test/routeArgs';

const run = async (path: string, init: RequestInit = {}) => {
    const args = routeArgs(path, {}, init);
    const next = vi.fn();
    try {
        await authMiddleware(args, next);
        return {args, next, thrown: null};
    } catch (thrown) {
        return {args, next, thrown: thrown as Response};
    }
};

const sessionCookie = async () => {
    const response = await createUserSession('/streams');
    return response.headers.get('Set-Cookie')!.split(';')[0];
};

describe('authMiddleware', () => {
    it('redirects an unauthenticated request to /login with the page it asked for', async () => {
        const {thrown} = await run('/streams/live%2Fmain');

        expect(thrown?.status).toBe(302);
        expect(thrown?.headers.get('Location')).toBe('/login?to=%2Fstreams%2Flive%252Fmain');
    });

    it('redirects an unauthenticated form post the same way', async () => {
        const {thrown} = await run('/streams', {method: 'POST', body: new FormData()});

        expect(thrown?.headers.get('Location')).toBe('/login?to=%2Fstreams');
    });

    it('rejects a cookie with a forged signature', async () => {
    // Change the first signature character: the last one carries padding bits
    // a base64 decoder ignores, so changing it may leave the signature valid.
        const valid = await sessionCookie();
        const at = valid.lastIndexOf('.') + 1;
        const cookie = `${valid.slice(0, at)}${valid[at] === 'A' ? 'B' : 'A'}${valid.slice(at + 1)}`;
        const {thrown} = await run('/system', {headers: {Cookie: cookie}});

        expect(thrown?.headers.get('Location')).toBe('/login?to=%2Fsystem');
    });

    it('lets a signed-in request through and exposes the session', async () => {
        const {args, thrown} = await run('/system', {headers: {Cookie: await sessionCookie()}});

        expect(thrown).toBeNull();
        expect(args.context.get(sessionContext).since).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
});
