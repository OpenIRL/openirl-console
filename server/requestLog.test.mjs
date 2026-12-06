// @vitest-environment node
import {describe, expect, it} from 'vitest';

import {loggedPath} from './requestLog.mjs';

describe('loggedPath', () => {
    it.each([
        ['/streams', '/streams'],
        ['/streams/12', '/streams/12'],
        ['/streams/12.data', '/streams/12.data'],
        ['/system', '/system'],
        ['/assets/app.js', '/assets/app.js']
    ])('keeps %s', (url, logged) => {
        expect(loggedPath(url)).toBe(logged);
    });

    it.each([
        ['/streams/live_76ecd7', '/streams/[redacted]'],
        ['/streams/live_76ecd7.data', '/streams/[redacted].data'],
        ['/streams/publish/live/abc1234', '/streams/[redacted]'],
        ['/streams/live%2Fmain', '/streams/[redacted]'],
        ['/STREAMS/live_76ecd7', '/streams/[redacted]'],
        ['/streams/12/live_76ecd7', '/streams/[redacted]'],
        ['/streams/012', '/streams/[redacted]']
    ])('redacts the key in %s', (url, logged) => {
        expect(loggedPath(url)).toBe(logged);
    });

    it.each([
        ['/login?to=%2Fstreams%2Flive_76ecd7', '/login'],
        ['/__manifest?p=%2Fstreams%2Flive_76ecd7&version=1', '/__manifest'],
        ['/streams/12?index', '/streams/12']
    ])('drops the query of %s', (url, logged) => {
        expect(loggedPath(url)).toBe(logged);
    });
});
