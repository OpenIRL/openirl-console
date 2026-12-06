// What the browser hears about a failed relay call: a short text per status.
// The relay's own message can name keys and internals, so it goes to the
// server log only.
import type {RelayApiError} from '~/api/index.server';

const MESSAGES: Record<number, string> = {
    400: 'The relay rejected the request.',
    401: "The relay did not accept the console's API key.",
    403: "The console's API key may not do this.",
    404: 'Not found on the relay.',
    409: 'This key is already in use.',
    422: 'The relay rejected the request.',
    429: 'The relay is busy. Try again in a moment.'
};

export function relayErrorMessage(error: RelayApiError): string {
    console.error(`relay answered ${error.status} (${error.code}): ${error.message}`);
    if (error.status >= 500) {
        return 'The relay failed. Try again later.';
    }
    return MESSAGES[error.status] ?? 'The relay rejected the request.';
}
