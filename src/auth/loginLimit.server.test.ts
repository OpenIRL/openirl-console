import bcrypt from 'bcryptjs';
import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest';

import {CLIENT_ADDRESS_HEADER, loginRateLimited, verifyPassword} from '~/auth/session.server';

const PASSWORD = 'right-password';

// eslint-disable-next-line import-x/no-named-as-default-member -- bcryptjs is CommonJS; Node sees no named exports
beforeAll(() => vi.stubEnv('UI_PASSWORD_HASH', bcrypt.hashSync(PASSWORD, 4)));
afterAll(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
});

const from = (address: string) => new Request('http://localhost/login', {headers: {[CLIENT_ADDRESS_HEADER]: address}});

// A console whose proxy setting is wrong may see a new address on every
// attempt. The global limit still caps the guesses per window.
describe('global login limit', () => {
    it('stops every sign-in after 100 failed attempts from different addresses, then recovers', async () => {
        vi.useFakeTimers({toFake: ['Date']});
        await Promise.all(Array.from({length: 99}, (_, i) => verifyPassword(from(`198.51.100.${i}`), 'wrong')));

        expect(loginRateLimited(from('192.0.2.1'))).toBe(false);

        await verifyPassword(from('198.51.100.250'), 'wrong');

        expect(loginRateLimited(from('192.0.2.1'))).toBe(true);

        vi.setSystemTime(Date.now() + 15 * 60 * 1000 + 1);

        expect(loginRateLimited(from('192.0.2.1'))).toBe(false);
    });
});
