import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import type {LicenseInfo} from '~/api/services/license.server';

import LicenseCard from './LicenseCard';

const licensed: LicenseInfo = {
    present: true,
    activated: true,
    customer: 'Example GmbH',
    license_id: 'lic_123',
    edition: 'pro',
    seat_cap: 5,
    valid_thru: '2027-12-31',
    activation: {
        url: 'https://license.example',
        last_success: '2026-12-05T10:00:00Z',
        lease_expires_at: '2026-12-12T10:00:00Z',
        next_renewal_at: '',
        last_error: null
    },
    source: 'file'
};

const row = (header: string) => screen.getByText(header, {selector: 'th'}).nextElementSibling;

describe('LicenseCard', () => {
    it('explains the free base without a credential', () => {
        render(<LicenseCard license={{present: false, activated: false}} />);

        expect(screen.getByText(/No credential configured/)).toBeInTheDocument();
        expect(screen.queryByText('Customer')).toBeNull();
    });

    it('shows the license and an active lease', () => {
        render(<LicenseCard license={licensed} />);

        expect(screen.getByText('Example GmbH')).toBeInTheDocument();
        expect(screen.getByText('5')).toBeInTheDocument();
        expect(screen.getByText('active lease')).toBeInTheDocument();
        expect(row('License id')).toHaveTextContent('lic_123');
        expect(row('Credential source')).toHaveTextContent('file');
    });

    it('shows a dash for missing fields', () => {
        render(<LicenseCard license={licensed} />);

        expect(row('Next renewal')).toHaveTextContent('—');
        expect(row('Last error')).toHaveTextContent('—');
    });

    it('shows the activation error instead of the lease', () => {
        const failing = {...licensed, activated: false, activation: {...licensed.activation!, last_error: 'offline'}};
        render(<LicenseCard license={failing} />);

        expect(screen.queryByText('active lease')).toBeNull();
        expect(row('Last error')).toHaveTextContent('offline');
        expect(screen.getAllByText('offline')).toHaveLength(2);
    });
});
