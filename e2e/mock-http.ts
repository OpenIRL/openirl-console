// HTTP plumbing and types shared by the relay mock and its mock plugins.
import type {IncomingMessage, ServerResponse} from 'node:http';

import type {StreamMapping} from '../src/api/services/streams.server';

export type State = {
    streams: StreamMapping[];
    /** Names of the loaded mock plugins. */
    plugins: string[];
    writes: string[];
};

export type MockPluginRequest = {
    state: State;
    method: string;
    /** The path below the plugin's namespace, e.g. "/streams/live_main0001". */
    path: string;
    url: URL;
    request: IncomingMessage;
    response: ServerResponse;
};

export type MockPlugin = {
    info: {id: string; name: string; version: string};
    /** Clears the plugin's own state on /__reset. */
    reset?: () => void;
    /** Answers a request in the plugin's namespace; false falls through to 404. */
    handle: (request: MockPluginRequest) => boolean | Promise<boolean>;
};

export const send = (response: ServerResponse, status: number, body?: unknown) => {
    if (body === undefined) {
        response.writeHead(status).end();
        return;
    }
    response.writeHead(status, {'Content-Type': 'application/json'}).end(JSON.stringify(body));
};

export const fail = (response: ServerResponse, status: number, error: string, message: string) => send(response, status, {error, message});

export const readJson = async (request: IncomingMessage): Promise<Record<string, unknown>> => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) {
        chunks.push(chunk as Buffer);
    }
    const text = Buffer.concat(chunks).toString();
    return text ? (JSON.parse(text) as Record<string, unknown>) : {};
};

export const decodeKey = (tail: string) => tail.split('/').map(decodeURIComponent)
    .join('/');
