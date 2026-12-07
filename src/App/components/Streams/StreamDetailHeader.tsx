// Stream detail page header: name + live status (and the plugins' status
// next to it), viewer count, and the stats refresh-cadence selector with its
// countdown.
import type {FC, ReactNode} from 'react';
import {Form} from 'react-bootstrap';

import RefreshTimer from '~/App/components/Ui/RefreshTimer';
import StatusPill from '~/App/components/Ui/StatusPill';
import {REFRESH_CHOICES} from '~/hooks/useRefreshCadence';

type StreamDetailHeaderProps = {
    name: string;
    live: boolean;
    players: number;
    refreshSeconds: number;
    setRefreshSeconds: (next: number) => void;
    seconds: number;
    /** The plugins' status, shown after the live status. */
    status?: ReactNode;
};

const StreamDetailHeader: FC<StreamDetailHeaderProps> = ({
    name,
    live,
    players,
    refreshSeconds,
    setRefreshSeconds,
    seconds,
    status
}) => {
    return (
        <div className="page-head">
            <h1>
                <span className="text-truncate">{name ? name : '(unnamed)'}</span>
                <StatusPill live={live} />
                {status}
            </h1>
            <div className="d-flex align-items-center gap-2">
                {live ? (
                    <span className="text-muted small">
                        {players} viewer{players !== 1 ? 's' : ''}
                    </span>
                ) : null}
                {refreshSeconds > 1 ? <RefreshTimer secondsUntilUpdate={seconds} /> : null}
                <Form.Select
          size="sm"
          className="w-auto"
          value={refreshSeconds}
          onChange={(event) => setRefreshSeconds(Number(event.target.value))}
          title="Statistics refresh interval"
          aria-label="Statistics refresh interval"
                >
                    {REFRESH_CHOICES.map((choice) => (
                        <option key={choice} value={choice}>
                            Refresh: {choice}s
                        </option>
                    ))}
                </Form.Select>
            </div>
        </div>
    );
};

export default StreamDetailHeader;
