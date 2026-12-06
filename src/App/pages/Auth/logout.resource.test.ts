import {describe, expect, it} from 'vitest';

import {createUserSession} from '~/auth/session.server';
import {routeArgs} from '~/test/routeArgs';

import {action, loader} from './logout.resource';

describe('logout', () => {
    it('ends the session and returns to the login page', async () => {
        const cookie = (await createUserSession('/streams')).headers.get('Set-Cookie')!.split(';')[0];

        const result = await action(routeArgs('/logout', {}, {method: 'POST', headers: {Cookie: cookie}}) as never);

        expect(result.status).toBe(302);
        expect(result.headers.get('Location')).toBe('/login');
        expect(result.headers.get('Set-Cookie')).toMatch(/^__openirl_session=;.*Expires=Thu, 01 Jan 1970/);
    });

    it('sends a plain visit back to the streams', () => {
        const result = loader();

        expect(result.headers.get('Location')).toBe('/streams');
    });
});
