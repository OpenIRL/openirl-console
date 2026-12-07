// Seed data for the relay mock. Shapes follow the types in src/api/services/; the
// values are fixed so tests can assert on them.
import type {LicenseInfo} from '../src/api/services/license.server';
import type {PublisherStats} from '../src/api/services/stats.server';
import type {StreamMapping} from '../src/api/services/streams.server';
import type {SystemInfo} from '../src/api/services/system.server';

export const RELAY_KEY = 'e2e-relay-key';

export const PLUGINS = {
    // The console plugin in e2e/fixtures/example-plugin; only its own spec loads it.
    example: {id: 'openirl.example', name: 'Example', version: '1.0.0'}
} as const;

/** The mock plugins a test loads unless it picks its own (see fixtures.ts). */
export const DEFAULT_PLUGINS: string[] = [];

export const EXAMPLE_GREETING = 'Hello from the example plugin';

export const LIVE_STREAM = {
    id: 1,
    name: 'Main studio',
    ingestKey: 'live_main0001',
    egressKey: 'play_main0001'
};

export const OFFLINE_STREAM = {
    id: 2,
    name: 'Backup feed',
    ingestKey: 'live_backup001',
    egressKeys: ['play_backup001', 'play_backup002']
};

export const seedStreams = (): StreamMapping[] => [
    {
        id: LIVE_STREAM.id,
        ingest_key: LIVE_STREAM.ingestKey,
        name: LIVE_STREAM.name,
        egress_keys: [LIVE_STREAM.egressKey],
        live: true,
        players: 2,
        created_at: '2026-11-01T10:00:00Z'
    },
    {
        id: OFFLINE_STREAM.id,
        ingest_key: OFFLINE_STREAM.ingestKey,
        name: OFFLINE_STREAM.name,
        egress_keys: [...OFFLINE_STREAM.egressKeys],
        live: false,
        players: 0,
        created_at: '2026-11-02T10:00:00Z'
    }
];

export const systemInfo = (
    streams: StreamMapping[],
    plugins: SystemInfo['plugins']
): SystemInfo => ({
    product: 'OpenIRL Relay',
    version: '9.9.9-e2e',
    edition: 'pro',
    licensed: true,
    entitlements: plugins.map((plugin) => plugin.id),
    endpoint: {
        host: 'relay.example.test',
        protocols: [
            {
                protocol: 'srt',
                direction: 'ingest',
                port: 9000,
                url_template: 'srt://{host}:{port}?streamid={key}',
                description: 'SRT publish'
            },
            {
                protocol: 'srt',
                direction: 'egress',
                port: 9001,
                url_template: 'srt://{host}:{port}?streamid={key}',
                description: 'SRT play'
            }
        ]
    },
    usage: {
        ingest_streams: streams.length,
        live_streams: streams.filter((stream) => stream.live).length,
        players: streams.reduce((sum, stream) => sum + stream.players, 0)
    },
    plugins
});

export const license: LicenseInfo = {
    present: true,
    activated: true,
    customer: 'E2E Customer',
    license_id: 'lic-e2e-0001',
    edition: 'pro',
    entitlements: [],
    seat_cap: 10,
    valid_thru: '2027-12-31',
    activation: {
        url: 'https://license.example.test',
        last_success: '2026-12-01T08:00:00Z',
        lease_expires_at: '2026-12-08T08:00:00Z',
        next_renewal_at: '2026-12-07T08:00:00Z',
        last_error: null
    },
    source: 'file'
};

export const publisher: PublisherStats = {
    dropped_pkts: 3,
    rtt: 42,
    buffer: 120,
    bitrate: 6000,
    throughput: 6200,
    uptime: 3600,
    latency: 200
};
