import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import type {PeerStats, PublisherStats} from '~/api/services/stats.server';

import StatsGrid from './StatsGrid';

const publisher: PublisherStats = {
    dropped_pkts: 0,
    rtt: 42.4,
    buffer: 2000,
    bitrate: 6000,
    throughput: 6200,
    uptime: 3725,
    latency: 2000
};

const labels = () => [...document.querySelectorAll('.stat-label')].map((label) => label.textContent);

describe('StatsGrid', () => {
    it('shows a tile for every reported number', () => {
        render(<StatsGrid publisher={publisher} />);

        expect(labels()).toEqual(['Bitrate', 'Throughput', 'RTT', 'Packet drop', 'Buffer', 'Latency', 'Uptime']);
        expect(screen.getByText('6.00 Mbps')).toBeInTheDocument();
        expect(screen.getByText('1h 2m 5s')).toBeInTheDocument();
    });

    it('leaves out what the protocol does not report', () => {
        render(<StatsGrid publisher={{...publisher, rtt: undefined, quality: 98.25, jitter: Number.NaN}} />);

        expect(labels()).toContain('Quality');
        expect(labels()).not.toContain('RTT');
        expect(labels()).not.toContain('Jitter');
        expect(screen.getByText('98.3%')).toBeInTheDocument();
    });

    it('shows what reached the player, with the link quality beneath it', () => {
        render(<StatsGrid publisher={{...publisher, quality: 92.54, delivered: 100}} />);

        expect(labels()).toContain('Delivered');
        expect(labels()).not.toContain('Quality');
        expect(screen.getByText('100.0%')).not.toHaveClass('text-danger');
        expect(screen.getByText('Link 92.5%')).toBeInTheDocument();
    });

    it('marks a second in which packets reached the player too late', () => {
        render(<StatsGrid publisher={{...publisher, quality: 80, delivered: 98.7}} />);

        expect(screen.getByText('98.7%')).toHaveClass('text-danger');
    });

    it('shows the link quality alone from a relay that does not report delivery', () => {
        render(<StatsGrid publisher={{...publisher, quality: 92.5}} />);

        expect(labels()).toContain('Quality');
        expect(labels()).not.toContain('Delivered');
    });

    it('marks dropped packets', () => {
        render(<StatsGrid publisher={{...publisher, dropped_pkts: 3}} />);

        expect(screen.getByText('3')).toHaveClass('text-danger');
    });

    it('lists bonded links with only the columns a link reports', () => {
        const peers = [
            {connection_id: 'link-a', rtt: 30, throughput: 3000, uptime: 60},
            {connection_id: 'link-b', rtt: 50, uptime: 61}
        ] as PeerStats[];
        render(<StatsGrid publisher={{...publisher, peers}} />);

        expect(screen.getByText('Bonded links (2)')).toBeInTheDocument();
        expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
            'Connection',
            'Throughput',
            'RTT',
            'Uptime'
        ]);
        expect(screen.getByRole('row', {name: /link-b/})).toHaveTextContent('—');
    });

    it('has no link table without bonded links', () => {
        render(<StatsGrid publisher={publisher} />);

        expect(screen.queryByRole('table')).toBeNull();
    });
});
