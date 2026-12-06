import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';

import ProtocolPills from './ProtocolPills';

describe('ProtocolPills', () => {
    it('renders nothing for a single protocol', () => {
        const {container} = render(<ProtocolPills protocols={['srt']} active="srt" onSelect={() => {}} />);

        expect(container).toBeEmptyDOMElement();
    });

    it('offers every protocol in upper case and marks the active one', () => {
        render(<ProtocolPills protocols={['srt', 'srtla']} active="srtla" onSelect={() => {}} />);

        expect(screen.getByRole('button', {name: 'SRT'})).not.toHaveClass('active');
        expect(screen.getByRole('button', {name: 'SRTLA'})).toHaveClass('active');
    });

    it('reports the chosen protocol', async () => {
        const onSelect = vi.fn();
        render(<ProtocolPills protocols={['srt', 'srtla']} active="srt" onSelect={onSelect} />);

        await userEvent.click(screen.getByRole('button', {name: 'SRTLA'}));

        expect(onSelect).toHaveBeenCalledWith('srtla');
    });
});
