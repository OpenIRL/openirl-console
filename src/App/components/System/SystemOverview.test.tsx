import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import type {SystemInfo} from '~/api/services/system.server';

import SystemOverview from './SystemOverview';

const system: SystemInfo = {
    product: 'OpenIRL Relay',
    version: '9.9.9',
    edition: 'community',
    licensed: false,
    entitlements: ['srt', 'srtla'],
    usage: {ingest_streams: 3, live_streams: 1, players: 7},
    plugins: []
};

describe('SystemOverview', () => {
    it('shows product, usage and entitlements', () => {
        render(<SystemOverview system={system} />);

        expect(screen.getByText('9.9.9')).toBeInTheDocument();
        expect(screen.getByText('no')).toBeInTheDocument();
        expect(screen.getByText('7')).toBeInTheDocument();
        expect(screen.getByText('srtla')).toBeInTheDocument();
    });

    it('says when no plugin is loaded', () => {
        render(<SystemOverview system={system} />);

        expect(screen.getByText('No plugins loaded.')).toBeInTheDocument();
    });

    it('lists the loaded plugins', () => {
        render(<SystemOverview system={{...system, plugins: [{id: 'x.audit', name: 'Audit', version: '1.2.0'}]}} />);

        expect(screen.getByRole('row', {name: 'x.audit Audit 1.2.0'})).toBeInTheDocument();
        expect(screen.queryByText('No plugins loaded.')).toBeNull();
    });
});
