// Generated connection URLs (publishers/players). The relay's advertised
// endpoint drives the URLs; called only from loaders.
import type {StreamMapping} from '~/api/services/streams.server';
import {type EndpointInfo, getSystem} from '~/api/services/system.server';
import {env} from '~/config/env.server';
import {encodeKeyPath} from '~/utils/mask';

/** A generated publisher/player connection URL. */
export interface UrlInfo {
    label: string;
    url: string;
    description: string | null;
    /** Adapter protocol the URL belongs to ("srt" | "srtla" | "rist" | "rtmp" | …). */
    protocol: string;
}

// The relay's advertised endpoint drives the URLs. Cached briefly — the
// values change only on relay reconfiguration.
let endpointCache: {at: number; endpoint: EndpointInfo | null} = {at: 0, endpoint: null};

async function advertisedEndpoint(): Promise<EndpointInfo | null> {
    const now = Date.now();
    if (now - endpointCache.at < 10_000) {
        return endpointCache.endpoint;
    }
    try {
        const system = await getSystem();
        endpointCache = {at: now, endpoint: system.endpoint ?? null};
    } catch {
        endpointCache = {at: now, endpoint: null};
    }
    return endpointCache.endpoint;
}

// The adapter's advertised template carries its key carrier; the console
// knows no protocol and only fills in the placeholders.
function fillTemplate(template: string, host: string, port: number, key: string): string {
    return template
        .replaceAll('{host}', host)
        .replaceAll('{port}', String(port))
        .replaceAll('{key}', key);
}

export async function streamUrls(mapping: StreamMapping): Promise<{
    publisher: UrlInfo[];
    players: {egressKey: string; urls: UrlInfo[]; statsUrl: string | null}[];
}> {
    const endpoint = await advertisedEndpoint();
    const host = endpoint?.host;
    const statsUrl = (egressKey: string) => env.relayStatsPublicUrl ? `${env.relayStatsPublicUrl}/stats/${encodeKeyPath(egressKey)}` : null;

    // No advertised endpoint (RELAY_PUBLIC_HOST unset on the relay, or the
    // relay is unreachable): key management still works, URLs can't be built.
    if (!endpoint || !host) {
        return {
            publisher: [],
            players: mapping.egress_keys.map((egressKey) => ({
                egressKey,
                urls: [],
                statsUrl: statsUrl(egressKey)
            }))
        };
    }

    // An entry without a template (relay before advertise_endpoint) gets no URL.
    const advertised = endpoint.protocols.filter((entry) => entry.url_template);
    const ingest = advertised.filter((entry) => entry.direction === 'ingest');
    const egress = advertised.filter((entry) => entry.direction === 'egress');

    const publisher: UrlInfo[] = ingest.map((entry) => ({
        label: `${entry.protocol.toUpperCase()} Publisher`,
        url: fillTemplate(entry.url_template, host, entry.port, mapping.ingest_key),
        description: entry.description,
        protocol: entry.protocol
    }));

    const players = mapping.egress_keys.map((egressKey) => ({
        egressKey,
        urls: egress.map((entry) => ({
            label: `${entry.protocol.toUpperCase()} play URL`,
            url: fillTemplate(entry.url_template, host, entry.port, egressKey),
            description: entry.description,
            protocol: entry.protocol
        })),
        statsUrl: statsUrl(egressKey)
    }));
    return {publisher, players};
}
