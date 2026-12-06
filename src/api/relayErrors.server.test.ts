import {afterEach, describe, expect, it, vi} from 'vitest';

import {RelayApiError} from './index.server';
import {relayErrorMessage} from './relayErrors.server';

const message = (status: number) => relayErrorMessage(new RelayApiError(status, 'code', 'relay text live_secret'));

describe('relayErrorMessage', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it.each([
        [400, 'The relay rejected the request.'],
        [401, "The relay did not accept the console's API key."],
        [403, "The console's API key may not do this."],
        [404, 'Not found on the relay.'],
        [409, 'This key is already in use.'],
        [422, 'The relay rejected the request.'],
        [429, 'The relay is busy. Try again in a moment.'],
        [418, 'The relay rejected the request.'],
        [500, 'The relay failed. Try again later.'],
        [503, 'The relay failed. Try again later.']
    ])('answers %i with an own text', (status, text) => {
        vi.spyOn(console, 'error').mockImplementation(() => {});

        expect(message(status)).toBe(text);
    });

    it("logs the relay's status, code and text on the server", () => {
        const log = vi.spyOn(console, 'error').mockImplementation(() => {});

        message(409);

        expect(log).toHaveBeenCalledWith('relay answered 409 (code): relay text live_secret');
    });
});
