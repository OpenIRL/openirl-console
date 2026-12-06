// Relay identity, advertised endpoint, loaded plugins and usage.
import {relayApi} from '~/api/index.server';

/**
 * Advertised endpoint reported by the relay: the public host plus one entry
 * per running adapter, each with the URL template its adapter advertised.
 */
export interface EndpointInfo {
    host: string; // "" when the relay has no RELAY_PUBLIC_HOST set
    protocols: {
        protocol: string; // "srt" | "srtla" | "rist" | "rtmp" | ...
        direction: 'ingest' | 'egress';
        port: number;
        url_template: string; // {host}, {port} and {key} placeholders
        description: string | null;
    }[];
}

export interface SystemInfo {
    product: string;
    version: string;
    edition: string;
    licensed: boolean;
    entitlements: string[];
    endpoint?: EndpointInfo;
    usage: {ingest_streams: number; live_streams: number; players: number};
    plugins: {id: string; name: string; version: string}[];
}

export const getSystem = () => relayApi<SystemInfo>('GET', '/api/v1/system');
