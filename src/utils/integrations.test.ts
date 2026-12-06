import {describe, expect, it} from 'vitest';

import {obsMediaSourceFields} from './integrations';

const valueOf = (protocol: string, field: string) => obsMediaSourceFields(protocol).find((entry) => entry.field === field)?.value;

describe('obsMediaSourceFields', () => {
    it('leaves hardware decoding off, as it fails on macOS', () => {
        expect(valueOf('srt', 'Use hardware decoding when available')).toBe('unchecked');
        expect(valueOf('rtmp', 'Use hardware decoding when available')).toBe('unchecked');
    });

    it('names mpegts for SRT and leaves the format empty for RTMP', () => {
        expect(valueOf('srt', 'Input Format')).toBe('mpegts');
        expect(valueOf('rtmp', 'Input Format')).toBe('(leave empty)');
    });

    it('never lists the input, the play URL', () => {
        expect(obsMediaSourceFields('srt').map((entry) => entry.field)).not.toContain('Input');
    });
});
