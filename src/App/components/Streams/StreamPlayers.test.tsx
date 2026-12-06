import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {createRoutesStub} from 'react-router';
import {afterEach, describe, expect, it, vi} from 'vitest';

import type {UrlInfo} from '~/api/services/streamUrls.server';

import StreamPlayers from './StreamPlayers';

const player = (egressKey: string, statsUrl: string | null = null) => ({
    egressKey,
    urls: [{label: 'SRT play URL', url: `srt://relay:4000?streamid=${egressKey}`, description: null, protocol: 'srt'}] as UrlInfo[],
    statsUrl
});

const renderPlayers = (players: ReturnType<typeof player>[], busy = false) => {
    const submitted: FormData[] = [];
    const Stub = createRoutesStub([
        {
            path: '/streams/*',
            Component: () => (
                <StreamPlayers players={players} busy={busy} selfAction="/streams/live_a" streamName="Main studio" />
            ),
            action: async ({request}) => {
                submitted.push(await request.formData());
                return {ok: true};
            }
        }
    ]);
    render(<Stub initialEntries={['/streams/live_a']} />);
    return submitted;
};

afterEach(() => vi.restoreAllMocks());

describe('StreamPlayers', () => {
    it('lists every player key with its URLs masked', async () => {
        renderPlayers([player('play_one'), player('play_two')]);

        expect(await screen.findByText('Players (2)')).toBeInTheDocument();
        expect(screen.getByText('Player 2')).toBeInTheDocument();
        expect(screen.queryByText(/play_one|play_two/)).toBeNull();
    });

    it('links the stats URL when the console knows it', async () => {
        renderPlayers([player('play_one', 'https://stats.example/stats/play_one')]);

        expect(await screen.findByRole('link', {name: 'Open stats in a new tab'})).toHaveAttribute(
            'href',
            'https://stats.example/stats/play_one'
        );
    });

    it('removes a player key after confirmation', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        const submitted = renderPlayers([player('play_one'), player('play_two')]);

        await userEvent.click((await screen.findAllByRole('button', {name: 'Remove player key'}))[1]);

        await waitFor(() => expect(submitted).toHaveLength(1));
        expect(Object.fromEntries(submitted[0])).toEqual({intent: 'remove-egress', egress_key: 'play_two'});
    });

    it('keeps the key when the removal is not confirmed', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(false);
        const submitted = renderPlayers([player('play_one'), player('play_two')]);

        await userEvent.click((await screen.findAllByRole('button', {name: 'Remove player key'}))[0]);

        expect(submitted).toHaveLength(0);
    });

    it('refuses to remove the last player key', async () => {
        const alert = vi.spyOn(window, 'alert').mockImplementation(() => {});
        const confirm = vi.spyOn(window, 'confirm');
        const submitted = renderPlayers([player('play_one')]);

        await userEvent.click(await screen.findByRole('button', {name: 'Remove player key'}));

        expect(alert).toHaveBeenCalledWith('A stream needs at least one player key.');
        expect(confirm).not.toHaveBeenCalled();
        expect(submitted).toHaveLength(0);
    });

    it('opens the setup dialog for the chosen player and app', async () => {
        renderPlayers([player('play_one'), player('play_two', 'https://stats.example/stats/play_two')]);

        await userEvent.click((await screen.findAllByRole('button', {name: 'NOALBS'}))[1]);

        const dialog = await screen.findByRole('dialog');
        expect(dialog).toHaveTextContent('Set up in NOALBS');
        expect(dialog).toHaveTextContent('"name": "Main studio"');
    });
});
