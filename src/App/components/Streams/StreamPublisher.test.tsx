import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';

import type {UrlInfo} from '~/api/services/streamUrls.server';

import StreamPublisher from './StreamPublisher';

const KEY = 'live_secret';
const url = (protocol: string, description: string | null = null): UrlInfo => ({
    label: `${protocol.toUpperCase()} Publisher`,
    url: `${protocol}://relay:5000?streamid=${KEY}`,
    description,
    protocol
});

const publisher = (publisherUrls: UrlInfo[]) => (
    <StreamPublisher publisherUrls={publisherUrls} ingestKey={KEY} streamName="Main studio" />
);

describe('StreamPublisher', () => {
    it("shows the plugins' action next to the title and their panel above the URLs", () => {
        render(
            <StreamPublisher
        publisherUrls={[url('srt')]}
        ingestKey={KEY}
        streamName="Main studio"
        action={<button type="button">Schedule</button>}
        panel={<p>Publisher editor</p>}
            />
        );

        expect(screen.getByText('Publisher').parentElement).toContainElement(screen.getByRole('button', {name: 'Schedule'}));
        const urls = screen.getByText('SRT Publisher');
        expect(screen.getByText('Publisher editor').compareDocumentPosition(urls) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('explains how to get URLs when the relay advertises none', () => {
        render(publisher([]));

        expect(screen.getByText('RELAY_PUBLIC_HOST')).toBeInTheDocument();
    });

    it('lists every publisher URL masked, with its description', () => {
        render(publisher([url('srt'), url('srtla', 'bonded')]));

        expect(screen.getByText('SRT Publisher')).toBeInTheDocument();
        expect(screen.getByText('SRTLA Publisher — bonded')).toBeInTheDocument();
        expect(screen.queryByText(new RegExp(KEY))).toBeNull();
    });

    it('offers every app that can import a protocol, BELABOX only with SRTLA', () => {
        const {rerender} = render(publisher([url('srtla')]));
        expect(screen.getAllByRole('button', {name: /Moblin|IRL Pro|BELABOX/}).map((button) => button.textContent)).toEqual([
            'Moblin',
            'IRL Pro',
            'BELABOX'
        ]);

        rerender(publisher([url('rist')]));
        expect(screen.getAllByRole('button', {name: /Moblin|IRL Pro|BELABOX/}).map((button) => button.textContent)).toEqual([
            'Moblin'
        ]);
    });

    it('offers no app for protocols none can import', () => {
        render(publisher([url('rtmp')]));

        expect(screen.queryByText('Set up in')).toBeNull();
    });

    it('opens the import dialog of the chosen app', async () => {
        render(publisher([url('srt')]));

        await userEvent.click(screen.getByRole('button', {name: 'IRL Pro'}));

        expect(await screen.findByRole('dialog')).toHaveTextContent('Set up in IRL Pro');
    });

    it('opens the BELABOX dialog', async () => {
        render(publisher([url('srtla')]));

        await userEvent.click(screen.getByRole('button', {name: 'BELABOX'}));

        expect(await screen.findByRole('dialog')).toHaveTextContent('Set up in BELABOX');
    });
});
