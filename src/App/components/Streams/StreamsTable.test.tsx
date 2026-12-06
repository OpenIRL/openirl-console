import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {renderToString} from 'react-dom/server';
import {describe, expect, it, vi} from 'vitest';

import StreamsTable, {type StreamRow} from './StreamsTable';

const stream = (overrides: Partial<StreamRow>): StreamRow => ({
    ingest_key: 'live_a',
    name: 'Main studio',
    player_keys: 2,
    live: true,
    players: 4,
    created_at: '2026-12-01T10:00:00Z',
    ...overrides
});

describe('StreamsTable', () => {
    it('offers to add the first stream', async () => {
        const onAdd = vi.fn();
        render(<StreamsTable streams={[]} onAdd={onAdd} onOpen={() => {}} />);

        await userEvent.click(screen.getByRole('button', {name: 'Add stream'}));

        expect(screen.getByText('No streams yet')).toBeInTheDocument();
        expect(onAdd).toHaveBeenCalledTimes(1);
    });

    it('shows status, viewers and player keys per stream', () => {
        render(
            <StreamsTable
        streams={[stream({}), stream({ingest_key: 'live_b', name: '', live: false, players: 0, player_keys: 1})]}
        onAdd={() => {}}
        onOpen={() => {}}
            />
        );

        const [, live, idle] = screen.getAllByRole('row');
        expect(live).toHaveTextContent(/Main studio.*Live.*4.*2/);
        expect(idle).toHaveTextContent(/\(unnamed\).*Idle.*—.*1/);
    });

    it('opens a stream by its ingest key', async () => {
        const onOpen = vi.fn();
        render(<StreamsTable streams={[stream({})]} onAdd={() => {}} onOpen={onOpen} />);

        await userEvent.click(screen.getByText('Main studio'));

        expect(onOpen).toHaveBeenCalledWith('live_a');
    });

    it('renders the UTC date on the server, the local one in the browser', () => {
        const created = '2026-11-01T23:30:00Z';
        const table = <StreamsTable streams={[stream({created_at: created})]} onAdd={() => {}} onOpen={() => {}} />;

        expect(renderToString(table)).toContain('2026-11-01');

        render(table);
        expect(screen.getAllByRole('row')[1]).toHaveTextContent(new Date(created).toLocaleDateString());
    });
});
