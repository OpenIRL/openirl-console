import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';

import type {UrlInfo} from '~/api/services/streamUrls.server';

import EncoderImportDialog from './EncoderImportDialog';

const KEY = 'live_secret';
const srt: UrlInfo = {label: 'SRT Publisher', url: `srt://relay:9000?streamid=${KEY}`, description: null, protocol: 'srt'};
const srtla: UrlInfo = {
    label: 'SRTLA Publisher',
    url: `srtla://relay:5000?streamid=${KEY}`,
    description: 'bonded',
    protocol: 'srtla'
};

const dialog = (props: Partial<Parameters<typeof EncoderImportDialog>[0]> = {}) => (
    <EncoderImportDialog
    app="moblin"
    show={true}
    streamName="Main studio"
    urls={[srt, srtla]}
    ingestKey={KEY}
    onClose={() => {}}
    {...props}
    />
);

const fact = (term: string) => screen.getByText(term, {selector: 'dt'}).nextElementSibling;

describe('EncoderImportDialog', () => {
    it('offers a QR code and a masked deep link for the first protocol', () => {
        render(dialog());

        expect(screen.getByRole('heading')).toHaveTextContent(/^Set up in Moblin\s*iOS$/);
        expect(screen.getByRole('img', {name: /imports the SRT connection into Moblin/})).toBeInTheDocument();
        expect(fact('Name')).toHaveTextContent('Main studio (SRT)');
        expect(screen.getByText(/^moblin:/)).toHaveClass('masked');
        expect(screen.queryByText(new RegExp(KEY))).toBeNull();
    });

    it('switches the import to another protocol', async () => {
        render(dialog());

        await userEvent.click(screen.getByRole('button', {name: 'SRTLA'}));

        expect(fact('Name')).toHaveTextContent('Main studio (SRTLA)');
        expect(screen.getByText('bonded.')).toBeInTheDocument();
    });

    it('names what IRL Pro sets', () => {
        render(dialog({app: 'irlpro'}));

        expect(fact('Sets')).toHaveTextContent(/caller mode/);
    });

    it('explains when the app can import none of the protocols', () => {
        render(dialog({urls: [{...srt, protocol: 'rtmp'}]}));

        expect(screen.getByText(/No publisher URL Moblin can import/)).toHaveTextContent('SRT / SRTLA / RIST');
        expect(screen.queryByRole('img')).toBeNull();
    });
});
