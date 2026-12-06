import {describe, expect, it} from 'vitest';

import {pick} from './pick';

describe('pick', () => {
    it('keeps the given keys and drops the rest', () => {
        expect(pick({a: 1, b: 2, c: 3}, ['a', 'c'])).toStrictEqual({a: 1, c: 3});
    });

    it('leaves keys the object lacks absent, and keeps null', () => {
        const source: {a?: number; b: string | null} = {b: null};

        expect(pick(source, ['a', 'b'])).toStrictEqual({b: null});
    });
});
