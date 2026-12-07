// Stream mappings: an ingest key with its player (egress) keys. The relay
// addresses a stream by its id; keys are credentials and stay out of paths.
import {relayApi} from '~/api/index.server';

export interface StreamMapping {
    id: number;
    ingest_key: string;
    name: string;
    egress_keys: string[];
    /** The player keys with the relay's ids, in the order of egress_keys (older relays omit it). */
    player_keys?: {id: number; key: string}[];
    live: boolean;
    players: number;
    created_at: string;
}

export const listStreams = () => relayApi<StreamMapping[]>('GET', '/api/v1/streams');

export const getStream = (id: number) => relayApi<StreamMapping>('GET', `/api/v1/streams/${id}`);

export const createStream = (input: {name: string; ingest_key?: string; egress_keys?: string[]}) => relayApi<StreamMapping>('POST', '/api/v1/streams', input);

export const updateStream = (id: number, input: {name?: string; egress_keys?: string[]}) => relayApi<StreamMapping>('PATCH', `/api/v1/streams/${id}`, input);

export const deleteStream = (id: number) => relayApi<void>('DELETE', `/api/v1/streams/${id}`);
