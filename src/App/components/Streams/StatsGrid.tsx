// Publisher statistics of a live stream.
import type {FC} from 'react';
import {Table} from 'react-bootstrap';

import type {PeerStats, PublisherStats} from '~/api/services/stats.server';
import StatItem from '~/App/components/Ui/StatItem';
import {formatBitrate, formatMs, formatUptime} from '~/utils/format';

// A stat is present only if the relay reported a real number for it — some
// publisher types omit fields, which would otherwise render as "undefined"
// (string interpolation) or "NaN" (formatters).
function has(value: number | undefined): value is number {
    return value !== undefined && value !== null && !Number.isNaN(value);
}

type StatsGridProps = {publisher: PublisherStats};

const StatsGrid: FC<StatsGridProps> = ({publisher}) => {
    const peers = publisher.peers ?? [];

    const tiles: {icon: string; label: string; value: string | number; detail?: string; isDanger?: boolean}[] = [];
    if (has(publisher.bitrate)) {
        tiles.push({icon: 'bi bi-speedometer2', label: 'Bitrate', value: formatBitrate(publisher.bitrate)});
    }
    if (has(publisher.throughput)) {
        tiles.push({icon: 'bi bi-arrow-down-up', label: 'Throughput', value: formatBitrate(publisher.throughput)});
    }
    // What reached the player in time leads; the link quality (first-try
    // share, lowered by recovered retransmissions) goes beneath it, since a
    // weak link in a bond lowers it while the viewer gets everything.
    if (has(publisher.delivered)) {
        tiles.push({
            icon: 'bi bi-reception-4',
            label: 'Delivered',
            value: `${publisher.delivered.toFixed(1)}%`,
            detail: has(publisher.quality) ? `Link ${publisher.quality.toFixed(1)}%` : undefined,
            isDanger: publisher.delivered < 100
        });
    } else if (has(publisher.quality)) {
        tiles.push({icon: 'bi bi-reception-4', label: 'Quality', value: `${publisher.quality.toFixed(1)}%`});
    }
    if (has(publisher.rtt)) {
        tiles.push({icon: 'bi bi-activity', label: 'RTT', value: formatMs(publisher.rtt)});
    }
    if (has(publisher.jitter)) {
        tiles.push({icon: 'bi bi-soundwave', label: 'Jitter', value: formatMs(publisher.jitter)});
    }
    if (has(publisher.dropped_pkts)) {
        tiles.push({
            icon: 'bi bi-x-octagon',
            label: 'Packet drop',
            value: publisher.dropped_pkts,
            isDanger: publisher.dropped_pkts > 0
        });
    }
    if (has(publisher.buffer)) {
        tiles.push({icon: 'bi bi-hdd-stack', label: 'Buffer', value: `${publisher.buffer} ms`});
    }
    if (has(publisher.latency)) {
        tiles.push({icon: 'bi bi-hourglass-split', label: 'Latency', value: `${publisher.latency} ms`});
    }
    if (has(publisher.uptime)) {
        tiles.push({icon: 'bi bi-clock', label: 'Uptime', value: formatUptime(publisher.uptime)});
    }

    // Per-link columns: only show a column that at least one peer reports (e.g.
    // RIST peers carry rtt/throughput/uptime but no bitrate/jitter). A sporadic
    // gap in an otherwise-present column falls back to "—".
    const allPeerColumns: {label: string; value: (p: PeerStats) => number | undefined; format: (n: number) => string}[] = [
        {label: 'Bitrate', value: (p) => p.bitrate, format: formatBitrate},
        {label: 'Throughput', value: (p) => p.throughput, format: formatBitrate},
        {label: 'RTT', value: (p) => p.rtt, format: formatMs},
        {label: 'Jitter', value: (p) => p.jitter, format: formatMs},
        {label: 'Uptime', value: (p) => p.uptime, format: formatUptime}
    ];
    const peerColumns = allPeerColumns.filter((col) => peers.some((p) => has(col.value(p))));
    const dataColWidth = `${72 / Math.max(peerColumns.length, 1)}%`;

    return (
        <>
            <div className="stats-grid">
                {tiles.map((tile) => (
                    <StatItem
            key={tile.label}
            icon={tile.icon}
            label={tile.label}
            value={tile.value}
            detail={tile.detail}
            isDanger={tile.isDanger}
                    />
                ))}
            </div>

            {peers.length > 0 ? (
                <div className="mt-4">
                    <div className="panel-title">Bonded links ({peers.length})</div>
                    <Table size="sm" responsive={true} className="stats-table">
                        <colgroup>
                            <col style={{width: '28%'}} />
                            {peerColumns.map((col) => (
                                <col key={col.label} style={{width: dataColWidth}} />
                            ))}
                        </colgroup>
                        <thead>
                            <tr>
                                <th>Connection</th>
                                {peerColumns.map((col) => (
                                    <th key={col.label} className="text-end">
                                        {col.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {peers.map((peer) => (
                                <tr key={peer.connection_id}>
                                    <td>
                                        <code>{peer.connection_id}</code>
                                    </td>
                                    {peerColumns.map((col) => {
                                        const value = col.value(peer);
                                        return (
                                            <td key={col.label} className="text-end font-monospace">
                                                {has(value) ? col.format(value) : '—'}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </div>
            ) : null}
        </>
    );
};

export default StatsGrid;
