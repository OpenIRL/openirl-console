// Stream mappings: an ingest key with its player (egress) keys.
import {relayApi} from '~/api/index.server';
import {encodeKeyPath} from '~/utils/mask';

export interface StreamMapping {
    ingest_key: string;
    name: string;
    egress_keys: string[];
    live: boolean;
    players: number;
    created_at: string;
}

export const listStreams = () => relayApi<StreamMapping[]>('GET', '/api/v1/streams');

export const getStream = (ingestKey: string) => relayApi<StreamMapping>('GET', `/api/v1/streams/${encodeKeyPath(ingestKey)}`);

export const createStream = (input: {name: string; ingest_key?: string; egress_keys?: string[]}) => relayApi<StreamMapping>('POST', '/api/v1/streams', input);

export const updateStream = (ingestKey: string, input: {name?: string; egress_keys?: string[]}) => relayApi<StreamMapping>('PATCH', `/api/v1/streams/${encodeKeyPath(ingestKey)}`, input);

export const deleteStream = (ingestKey: string) => relayApi<void>('DELETE', `/api/v1/streams/${encodeKeyPath(ingestKey)}`);
