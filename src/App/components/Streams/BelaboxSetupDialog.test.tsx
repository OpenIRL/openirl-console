import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import type {UrlInfo} from '~/api/services/streamUrls.server';

import BelaboxSetupDialog from './BelaboxSetupDialog';

const srtla: UrlInfo = {
    label: 'SRTLA Publisher',
    url: 'srtla://relay.example:5000?streamid=live_secret',
    description: null,
    protocol: 'srtla'
};

describe('BelaboxSetupDialog', () => {
    it('splits the SRTLA URL into the receiver fields, the stream id masked', () => {
        render(<BelaboxSetupDialog show={true} urls={[srtla]} onClose={() => {}} />);

        expect(screen.getByText('relay.example')).toBeInTheDocument();
        expect(screen.getByText('5000')).toBeInTheDocument();
        expect(screen.getByText('SRT streamid').nextElementSibling).toHaveTextContent(/^live_•+$/);
        expect(screen.getByText('3000 ms')).toBeInTheDocument();
    });

    it('explains when the relay has no SRTLA ingest', () => {
        render(<BelaboxSetupDialog show={true} urls={[{...srtla, protocol: 'srt'}]} onClose={() => {}} />);

        expect(screen.getByText(/No SRTLA publisher URL/)).toBeInTheDocument();
    });
});
