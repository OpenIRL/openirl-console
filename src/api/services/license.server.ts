// The relay's license and activation state.
import {relayApi} from '~/api/index.server';

export interface LicenseInfo {
    present: boolean;
    activated: boolean;
    customer?: string;
    license_id?: string;
    edition?: string;
    entitlements?: string[];
    seat_cap?: number;
    valid_thru?: string;
    activation?: {
        url: string;
        last_success: string;
        lease_expires_at: string;
        next_renewal_at: string;
        last_error: string | null;
    };
    source?: string;
}

export const getLicense = () => relayApi<LicenseInfo>('GET', '/api/v1/license');
