// The relay's public stats surface, keyed by a player key.
import {env} from '~/config/env.server';
import {encodeKeyPath} from '~/utils/mask';
import {pick} from '~/utils/pick';

/** One bonded link (SRTLA / multipath RIST). */
export interface PeerStats {
    connection_id: string;
    bitrate: number; // kbps usable payload, this link
    throughput: number; // kbps incl. retransmits, this link
    rtt: number; // ms, this link
    jitter: number; // ms
    uptime: number; // s
}

export interface PublisherStats {
    dropped_pkts: number;
    rtt?: number; // absent for bonded ingest — the peers carry it
    jitter?: number; // ms; reported by some protocols (e.g. RIST), not all
    quality?: number; // percent that arrived on the first try (link quality); protocol-dependent
    delivered?: number; // percent of the last second's packets that reached the player in time
    buffer: number;
    bitrate: number;
    throughput: number;
    uptime: number;
    latency: number;
    peers?: PeerStats[];
}

export type StatsResult =
  | {state: 'live'; publisher: PublisherStats}
  | {state: 'offline'}
  | {state: 'unknown'; message: string};

const PEER_FIELDS = ['connection_id', 'bitrate', 'throughput', 'rtt', 'jitter', 'uptime'] as const;
const PUBLISHER_FIELDS = [
    'dropped_pkts',
    'rtt',
    'jitter',
    'quality',
    'delivered',
    'buffer',
    'bitrate',
    'throughput',
    'uptime',
    'latency'
] as const;

/** The fields the console shows; the stats surface may report more. */
function shownStats(publisher: PublisherStats): PublisherStats {
    return {
        ...pick(publisher, PUBLISHER_FIELDS),
        ...(publisher.peers ? {peers: publisher.peers.map((peer) => pick(peer, PEER_FIELDS))} : {})
    };
}

/**
 * Public stats surface, keyed by the player (egress) key. A relay error
 * becomes an own text: the relay's message may name the key.
 */
export async function getStats(egressKey: string): Promise<StatsResult> {
    try {
        const response = await fetch(`${env.relayStatsUrl}/stats/${encodeKeyPath(egressKey)}`);
        const data = (await response.json()) as {
            status: string;
            publisher?: PublisherStats;
        };
        if (data.status === 'ok' && data.publisher) {
            return {state: 'live', publisher: shownStats(data.publisher)};
        }
        if (data.status === 'ok') {
            return {state: 'offline'};
        }
        return {state: 'unknown', message: 'not reported by the relay'};
    } catch {
        return {state: 'unknown', message: 'relay unreachable'};
    }
}
