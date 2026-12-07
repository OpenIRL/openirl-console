import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import StreamLiveStats from './StreamLiveStats';

describe('StreamLiveStats', () => {
    it('shows the stats of a live publisher', () => {
        render(
            <StreamLiveStats
        stats={{
            state: 'live',
            publisher: {dropped_pkts: 0, buffer: 0, bitrate: 6000, throughput: 0, uptime: 1, latency: 0}
        }}
            />
        );

        expect(screen.getByText('6.00 Mbps')).toBeInTheDocument();
    });

    it('says when the publisher is not streaming', () => {
        render(<StreamLiveStats stats={{state: 'offline'}} />);

        expect(screen.getByText('Publisher is currently not streaming.')).toBeInTheDocument();
    });

    it('names why stats are unavailable', () => {
        render(<StreamLiveStats stats={{state: 'unknown', message: 'no player key'}} />);

        expect(screen.getByText('No statistics available (no player key).')).toBeInTheDocument();
    });

    it('renders plugin actions in the header', () => {
        render(<StreamLiveStats stats={{state: 'offline'}} actions={<button type="button">Kick</button>} />);

        expect(screen.getByRole('button', {name: 'Kick'})).toBeInTheDocument();
    });

    it('renders plugin panels in the card, under the tiles', () => {
        render(
            <StreamLiveStats
        stats={{state: 'live', publisher: {dropped_pkts: 0, buffer: 0, bitrate: 6000, throughput: 0, uptime: 1, latency: 0}}}
        panel={<p>Frame rate 30 fps</p>}
            />
        );

        const panel = screen.getByText('Frame rate 30 fps');
        expect(panel.closest('.card-body')).toBe(screen.getByText('6.00 Mbps').closest('.card-body'));
        expect(screen.getByText('6.00 Mbps').compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
});
