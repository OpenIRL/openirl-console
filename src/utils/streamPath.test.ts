import {describe, expect, it} from 'vitest';

import {parseStreamId, streamPagePath} from './streamPath';

describe('streamPagePath', () => {
    it('addresses a stream by its id', () => {
        expect(streamPagePath(42)).toBe('/streams/42');
    });
});

describe('parseStreamId', () => {
    it.each([
        ['1', 1],
        ['42', 42],
        ['999999999999999', 999999999999999]
    ])('reads %s as an id', (segment, id) => {
        expect(parseStreamId(segment)).toBe(id);
    });

    it.each(['', '0', '07', '-1', '+1', '1.5', '1e3', ' 1', '1 ', '0x10', '9007199254740993', 'live_a', 'publish/live/1'])(
        'reads %j as no id',
        (segment) => {
            expect(parseStreamId(segment)).toBeNull();
        }
    );
});
