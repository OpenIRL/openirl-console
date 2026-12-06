import {beforeEach, describe, expect, it, vi} from 'vitest';

import {RelayApiError} from '~/api/index.server';
import {getLicense, type LicenseInfo} from '~/api/services/license.server';
import {getSystem, type SystemInfo} from '~/api/services/system.server';

import {loader} from './SystemPage';

vi.mock('~/api/services/system.server', () => ({getSystem: vi.fn()}));
vi.mock('~/api/services/license.server', () => ({getLicense: vi.fn()}));

// As the relay answers: with fields the page does not show, and one the
// console does not know.
const system = {
    product: 'OpenIRL Relay',
    version: '9.9.9',
    edition: 'pro',
    licensed: true,
    entitlements: ['kick'],
    endpoint: {host: 'relay.example', protocols: []},
    usage: {ingest_streams: 2, live_streams: 1, players: 3, internal_counter: 7},
    plugins: [{id: 'openirl.example', name: 'Example', version: '1.0.0', path: '/plugins/example.so'}],
    build_host: 'ci-runner-12'
} as unknown as SystemInfo;

const license = {
    present: true,
    activated: true,
    customer: 'Customer',
    license_id: 'lic_1',
    edition: 'pro',
    entitlements: ['kick'],
    seat_cap: 5,
    valid_thru: '2027-01-01',
    activation: {
        url: 'https://activation.example',
        last_success: '2026-12-05T10:00:00Z',
        lease_expires_at: '2026-12-12T10:00:00Z',
        next_renewal_at: '2026-12-06T10:00:00Z',
        last_error: null,
        lease_token: 'secret-lease'
    },
    source: 'file',
    credential: 'secret-credential'
} as unknown as LicenseInfo;

beforeEach(() => vi.resetAllMocks());

describe('SystemPage loader', () => {
    it('returns only the system and license fields the page shows', async () => {
        vi.mocked(getSystem).mockResolvedValue(system);
        vi.mocked(getLicense).mockResolvedValue(license);

        expect(await loader()).toEqual({
            system: {
                product: 'OpenIRL Relay',
                version: '9.9.9',
                edition: 'pro',
                licensed: true,
                entitlements: ['kick'],
                usage: {ingest_streams: 2, live_streams: 1, players: 3},
                plugins: [{id: 'openirl.example', name: 'Example', version: '1.0.0'}]
            },
            license: {
                present: true,
                activated: true,
                customer: 'Customer',
                license_id: 'lic_1',
                edition: 'pro',
                seat_cap: 5,
                valid_thru: '2027-01-01',
                activation: {
                    url: 'https://activation.example',
                    last_success: '2026-12-05T10:00:00Z',
                    lease_expires_at: '2026-12-12T10:00:00Z',
                    next_renewal_at: '2026-12-06T10:00:00Z',
                    last_error: null
                },
                source: 'file'
            }
        });
    });

    it('leaves out what an unlicensed relay does not report', async () => {
        vi.mocked(getSystem).mockResolvedValue(system);
        vi.mocked(getLicense).mockResolvedValue({present: false, activated: false} as LicenseInfo);

        expect((await loader()).license).toStrictEqual({present: false, activated: false});
    });

    it('lets a relay error through to the error boundary', async () => {
        vi.mocked(getSystem).mockResolvedValue(system);
        vi.mocked(getLicense).mockRejectedValue(new RelayApiError(502, 'relay_error', 'down'));

        await expect(loader()).rejects.toBeInstanceOf(RelayApiError);
    });
});
