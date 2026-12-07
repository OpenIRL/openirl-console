import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {renderToString} from 'react-dom/server';
import {describe, expect, it, vi} from 'vitest';

import StreamsTable, {type StreamRow} from './StreamsTable';

const stream = (overrides: Partial<StreamRow>): StreamRow => ({
    id: 1,
    name: 'Main studio',
    live: true,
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

    it('shows name, status and creation per stream, no viewers or player keys', () => {
        render(
            <StreamsTable
        streams={[stream({}), stream({id: 2, name: '', live: false})]}
        onAdd={() => {}}
        onOpen={() => {}}
            />
        );

        const [head, live, idle] = screen.getAllByRole('row');
        expect(head).toHaveTextContent(/^StreamStatusCreated$/);
        expect(live).toHaveTextContent(/Main studio.*Live/);
        expect(idle).toHaveTextContent(/\(unnamed\).*Idle/);
    });

    it('opens a stream by its id', async () => {
        const onOpen = vi.fn();
        render(<StreamsTable streams={[stream({})]} onAdd={() => {}} onOpen={onOpen} />);

        await userEvent.click(screen.getByText('Main studio'));

        expect(onOpen).toHaveBeenCalledWith(1);
    });

    it('renders the UTC date on the server, the local one in the browser', () => {
        const created = '2026-11-01T23:30:00Z';
        const table = <StreamsTable streams={[stream({created_at: created})]} onAdd={() => {}} onOpen={() => {}} />;

        expect(renderToString(table)).toContain('2026-11-01');

        render(table);
        expect(screen.getAllByRole('row')[1]).toHaveTextContent(new Date(created).toLocaleDateString());
    });

    it("shows the plugins' status of each stream next to its own", () => {
        render(
            <StreamsTable
        streams={[stream({id: 4}), stream({id: 5, live: false})]}
        onAdd={() => {}}
        onOpen={() => {}}
        status={(row) => (row.id === 4 ? (
            <span>Frozen picture</span>
        ) : null)}
            />
        );

        const rows = screen.getAllByRole('row').slice(1);
        expect(rows[0]).toHaveTextContent('Frozen picture');
        expect(rows[0].querySelector('.stream-status')).toHaveClass('flex-nowrap');
        expect(rows[1]).not.toHaveTextContent('Frozen picture');
    });
});
