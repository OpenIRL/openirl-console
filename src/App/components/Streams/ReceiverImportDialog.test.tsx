import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';

import type {UrlInfo} from '~/api/services/streamUrls.server';

import ReceiverImportDialog from './ReceiverImportDialog';

const KEY = 'play_secret';
const play = (protocol: string, description: string | null = null): UrlInfo => ({
    label: `${protocol.toUpperCase()} play URL`,
    url: `${protocol}://relay/${KEY}`,
    description,
    protocol
});

const dialog = (props: Partial<Parameters<typeof ReceiverImportDialog>[0]> = {}) => (
    <ReceiverImportDialog
    app="obs"
    show={true}
    streamName="  "
    egressKey={KEY}
    playUrls={[play('rtmp'), play('srt', 'lowest latency')]}
    statsUrl={`https://stats.example/stats/${KEY}`}
    onClose={() => {}}
    {...props}
    />
);

const setting = (field: string) => screen.getByRole('rowheader', {name: field}).nextElementSibling;

describe('ReceiverImportDialog', () => {
    describe('OBS', () => {
        it('starts with the SRT play URL as a media source, masked', () => {
            render(dialog());

            expect(screen.getByRole('heading')).toHaveTextContent('Set up in OBS Studio');
            expect(screen.getByText('Input — lowest latency')).toBeInTheDocument();
            expect(screen.getByText(/^srt:\/\/relay\/play_•+$/)).toBeInTheDocument();
            expect(setting('Input Format')).toHaveTextContent('mpegts');
            expect(screen.getByText('OpenIRL stream')).toBeInTheDocument();
        });

        it('switches to another play URL', async () => {
            render(dialog());

            await userEvent.click(screen.getByRole('button', {name: 'RTMP'}));

            expect(screen.getByText('Input — RTMP play URL')).toBeInTheDocument();
            expect(setting('Input Format')).toHaveTextContent('(leave empty)');
        });

        it('explains when the relay advertises no play URL', () => {
            render(dialog({playUrls: []}));

            expect(screen.getByText(/No play URL to hand to OBS/)).toBeInTheDocument();
        });
    });

    describe('NOALBS', () => {
        it('hands over a config entry for the stats URL, masked', () => {
            render(dialog({app: 'noalbs', streamName: 'Main studio'}));

            const snippet = screen.getByText(/"type": "OpenIRL"/);
            expect(snippet.tagName).toBe('PRE');
            expect(snippet).toHaveTextContent('"name": "Main studio"');
            expect(snippet).not.toHaveTextContent(KEY);
        });

        it('explains that the stats URL is not configured', () => {
            render(dialog({app: 'noalbs', statsUrl: null}));

            expect(screen.getByText('RELAY_STATS_PUBLIC_URL')).toBeInTheDocument();
        });
    });

    it('closes from the header and the footer', async () => {
        const onClose = vi.fn();
        render(dialog({onClose}));

        const [header, footer] = screen.getAllByRole('button', {name: 'Close'});
        await userEvent.click(header);
        await userEvent.click(footer);

        expect(onClose).toHaveBeenCalledTimes(2);
    });
});
