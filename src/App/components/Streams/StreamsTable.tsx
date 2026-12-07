// Stream overview list: one row per stream with the console's LED status
// language. Stream keys never appear here — management (and reveal-on-demand)
// lives on the per-stream subpage. Renders an empty state when there are none.
import type {FC, ReactNode} from 'react';
import {Button, Card, Table} from 'react-bootstrap';

import StatusPill from '~/App/components/Ui/StatusPill';
import {useHydrated} from '~/hooks/useHydrated';
import {formatUtcDate} from '~/utils/format';

/** What the list shows of a stream: the number of player keys, not the keys. */
export type StreamRow = {
    id: number;
    name: string;
    live: boolean;
    players: number;
    player_keys: number;
    created_at: string;
};

type StreamsTableProps = {
    streams: StreamRow[];
    onAdd: () => void;
    onOpen: (id: number) => void;
    /** The plugins' status of a stream, shown after its live status. */
    status?: (stream: StreamRow) => ReactNode;
};

const StreamsTable: FC<StreamsTableProps> = ({
    streams,
    onAdd,
    onOpen,
    status
}) => {
    const hydrated = useHydrated();

    if (streams.length === 0) {
        return (
            <Card className="text-center">
                <Card.Body className="py-5">
                    <i className="bi bi-broadcast-pin display-5 mb-3 d-block opacity-50"></i>
                    <h5 className="mb-2">No streams yet</h5>
                    <p className="text-muted mb-4">
                        Create a stream to get publisher and player connection URLs.
                    </p>
                    <Button variant="primary" onClick={onAdd}>
                        <i className="bi bi-plus-lg me-2"></i>
                        Add stream
                    </Button>
                </Card.Body>
            </Card>
        );
    }

    return (
        <Card>
            <Table hover={true} responsive={true}>
                <thead>
                    <tr>
                        <th>Stream</th>
                        <th>Status</th>
                        <th>Viewers</th>
                        <th>Player keys</th>
                        <th>Created</th>
                        <th aria-label="Open"></th>
                    </tr>
                </thead>
                <tbody>
                    {streams.map((stream) => (
                        <tr
              key={stream.id}
              className="stream-row"
              onClick={() => onOpen(stream.id)}
                        >
                            <td>
                                <span className="name">{stream.name ? stream.name : '(unnamed)'}</span>
                            </td>
                            <td>
                                <span className="d-inline-flex align-items-center flex-wrap gap-2">
                                    <StatusPill live={stream.live} />
                                    {status?.(stream)}
                                </span>
                            </td>
                            <td>{stream.live ? stream.players : '—'}</td>
                            <td>{stream.player_keys}</td>
                            <td className="text-muted">
                                {hydrated
                                    ? new Date(stream.created_at).toLocaleDateString()
                                    : formatUtcDate(new Date(stream.created_at))}
                            </td>
                            <td className="text-end text-muted">
                                <i className="bi bi-chevron-right"></i>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </Card>
    );
};

export default StreamsTable;
