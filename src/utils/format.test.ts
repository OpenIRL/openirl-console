import {describe, expect, it} from 'vitest';

import {
    formatBitrate,
    formatBitrateTick,
    formatBytes,
    formatDuration,
    formatUptime,
    formatUtcDate,
    formatUtcDateTime
} from './format';

describe('formatBitrate', () => {
    it('switches to Mbps from 1000 kbps', () => {
        expect(formatBitrate(999)).toBe('999 kbps');
        expect(formatBitrate(6000)).toBe('6.00 Mbps');
    });
});

describe('formatUptime', () => {
    it('shows the largest unit and everything below it', () => {
        expect(formatUptime(42)).toBe('42s');
        expect(formatUptime(3725)).toBe('1h 2m 5s');
    });
});

describe('formatDuration', () => {
    it('drops zero parts and never goes negative', () => {
        expect(formatDuration(3600)).toBe('1h');
        expect(formatDuration(750)).toBe('12m 30s');
        expect(formatDuration(-5)).toBe('0s');
    });
});

describe('formatBitrateTick', () => {
    it('keeps one unit for the whole axis', () => {
        expect(formatBitrateTick(500, 3000)).toBe('0.5 Mbps');
        expect(formatBitrateTick(500, 1000)).toBe('500 kbps');
    });
});

describe('formatBytes', () => {
    it('uses decimal units', () => {
        expect(formatBytes(999)).toBe('999 B');
        expect(formatBytes(5_000_000_000)).toBe('5.00 GB');
    });
});

describe('formatUtcDate', () => {
    it('gives the UTC date, whatever the local time zone', () => {
        expect(formatUtcDate(new Date('2026-11-01T23:30:00Z'))).toBe('2026-11-01');
    });

    it('keeps an invalid date readable', () => {
        expect(formatUtcDate(new Date('not a date'))).toBe('Invalid Date');
    });
});

describe('formatUtcDateTime', () => {
    it('gives the UTC time to the second and says so', () => {
        expect(formatUtcDateTime(new Date('2026-11-01T23:30:05.250Z'))).toBe('2026-11-01 23:30:05 UTC');
    });

    it('keeps an invalid date readable', () => {
        expect(formatUtcDateTime(new Date('not a date'))).toBe('Invalid Date');
    });
});
