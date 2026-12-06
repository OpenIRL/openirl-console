import {describe, expect, it} from 'vitest';

import type {UrlInfo} from '~/api/services/streamUrls.server';

import {encoderTargets} from './encoderApps';

const url = (protocol: string): UrlInfo => ({label: protocol, url: `${protocol}://relay`, description: null, protocol});

describe('encoderTargets', () => {
    const urls = [url('srtla'), url('rist'), url('srt'), url('rtmp')];

    it("keeps the protocols Moblin imports, in the relay's order", () => {
        expect(encoderTargets('moblin', urls).map((info) => info.protocol)).toEqual(['srtla', 'rist', 'srt']);
    });

    it('keeps only SRT and SRTLA for IRL Pro', () => {
        expect(encoderTargets('irlpro', urls).map((info) => info.protocol)).toEqual(['srtla', 'srt']);
    });
});
