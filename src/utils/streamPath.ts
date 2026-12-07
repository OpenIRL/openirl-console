// Console URLs of a stream. A stream is addressed by its relay id: the ingest
// key is a credential and stays out of URLs, browser history and access logs.
//
// Client-safe (no server-only imports).

/** The stream detail page of a stream. */
export const streamPagePath = (id: number): string => `/streams/${id}`;

/**
 * The stream id in a /streams/<id> URL, or null when the segment is no id
 * (an old link that carries the ingest key). Ids are positive integers
 * without leading zeros.
 */
export function parseStreamId(segment: string): number | null {
    return /^[1-9]\d{0,14}$/.test(segment) ? Number(segment) : null;
}
