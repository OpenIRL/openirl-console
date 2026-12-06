// Server-to-server access to the OpenIRL Relay management API.
// Called only from loaders/actions: the browser never talks to the relay and
// never sees the bearer key.
import {env} from '~/config/env.server';

export class RelayApiError extends Error {
    constructor(
        public status: number,
        public code: string,
        message: string
    ) {
        super(message);
    }
}

export async function relayApi<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${env.relayApiUrl}${path}`, {
        method,
        headers: {
            Authorization: `Bearer ${env.relayApiKey}`,
            ...(body !== undefined ? {'Content-Type': 'application/json'} : {})
        },
        body: body !== undefined ? JSON.stringify(body) : undefined
    });
    if (response.status === 204) {
        return undefined as T;
    }
    const text = await response.text();
    let parsed: unknown = undefined;
    try {
        parsed = text ? JSON.parse(text) : undefined;
    } catch {
    // non-JSON error body
    }
    if (!response.ok) {
        const err = (parsed ?? {}) as {error?: string; message?: string};
        throw new RelayApiError(
            response.status,
            err.error ?? 'relay_error',
            err.message ?? `relay responded with ${response.status}`
        );
    }
    return parsed as T;
}
