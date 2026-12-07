import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';

import StreamDetailHeader from './StreamDetailHeader';

const header = (props: Partial<Parameters<typeof StreamDetailHeader>[0]> = {}) => (
    <StreamDetailHeader
    name="Main studio"
    live={true}
    players={1}
    refreshSeconds={5}
    setRefreshSeconds={() => {}}
    seconds={3}
    {...props}
    />
);

describe('StreamDetailHeader', () => {
    it('shows name, status and viewers of a live stream', () => {
        render(header());

        expect(screen.getByRole('heading')).toHaveTextContent('Main studio');
        expect(screen.getByText('Live')).toBeInTheDocument();
        expect(screen.getByText('1 viewer')).toBeInTheDocument();
    });

    it('counts viewers in plural', () => {
        render(header({players: 0}));

        expect(screen.getByText('0 viewers')).toBeInTheDocument();
    });

    it('hides viewers of an idle stream and names an unnamed one', () => {
        render(header({name: '', live: false}));

        expect(screen.getByRole('heading')).toHaveTextContent('(unnamed)');
        expect(screen.queryByText(/viewer/)).toBeNull();
    });

    it('shows the countdown only for refreshes slower than every second', () => {
        const {rerender} = render(header());
        expect(screen.getByText('3s')).toBeInTheDocument();

        rerender(header({refreshSeconds: 1}));
        expect(screen.queryByText('3s')).toBeNull();
    });

    it('changes the refresh interval', async () => {
        const setRefreshSeconds = vi.fn();
        render(header({setRefreshSeconds}));

        await userEvent.selectOptions(screen.getByRole('combobox', {name: 'Statistics refresh interval'}), 'Refresh: 1s');

        expect(setRefreshSeconds).toHaveBeenCalledWith(1);
    });

    it("shows the plugins' status next to the live status", () => {
        render(header({status: <span>Disabled until 18:00</span>}));

        expect(screen.getByRole('heading')).toHaveTextContent('Disabled until 18:00');
    });
});
