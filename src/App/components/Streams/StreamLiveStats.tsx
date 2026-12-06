// "Live statistics" card: the telemetry tile grid, a per-link breakdown for
// bonded ingests (SRTLA), and the controls of plugins.
import type {FC, ReactNode} from 'react';
import {Card} from 'react-bootstrap';

import type {StatsResult} from '~/api/services/stats.server';
import StatsGrid from '~/App/components/Streams/StatsGrid';

type StreamLiveStatsProps = {
    stats: StatsResult;
    /** Controls of plugins, in the header row. */
    actions?: ReactNode;
};

const StreamLiveStats: FC<StreamLiveStatsProps> = ({
    stats,
    actions
}) => {
    return (
        <Card className="mb-3">
            <Card.Body>
                <div className="d-flex justify-content-between align-items-baseline gap-3 flex-wrap">
                    <div className="panel-title">Live statistics</div>
                    {actions ? <div className="panel-actions">{actions}</div> : null}
                </div>
                {stats.state === 'live' ? (
                    <StatsGrid publisher={stats.publisher} />
                ) : (
                    <div className="text-center text-muted py-4">
                        <i className="bi bi-broadcast-pin display-6 mb-2 d-block opacity-50"></i>
                        <p className="mb-0">
                            {stats.state === 'offline'
                                ? 'Publisher is currently not streaming.'
                                : `No statistics available (${stats.message}).`}
                        </p>
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default StreamLiveStats;
