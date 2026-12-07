import {describe, expect, it} from 'vitest';

import {
    formatBitrate,
    formatBitrateTick,
    formatBytes,
    formatDuration,
    formatLocalDateTime,
    formatRelative,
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

describe('formatLocalDateTime', () => {
    // Local dates: the test reads the same in any time zone; the clock is the runner's (12 or 24 hours).
    const now = new Date(2026, 11, 7, 12, 0);
    const clock = (hours: number, minutes: number) => new RegExp(`^(${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}|${String(hours % 12 || 12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} [ap]m)$`);

    it('says today, tomorrow and yesterday', () => {
        expect(formatLocalDateTime(new Date(2026, 11, 7, 17, 6), now)).toMatch(/^today /);
        expect(formatLocalDateTime(new Date(2026, 11, 7, 17, 6), now).slice(6)).toMatch(clock(17, 6));
        expect(formatLocalDateTime(new Date(2026, 11, 8, 9, 0), now)).toMatch(/^tomorrow /);
        expect(formatLocalDateTime(new Date(2026, 11, 6, 9, 0), now)).toMatch(/^yesterday /);
    });

    it('names the weekday within the week, and the date beyond', () => {
        expect(formatLocalDateTime(new Date(2026, 11, 10, 18, 0), now)).toMatch(/^Thu \d/);
        expect(formatLocalDateTime(new Date(2026, 11, 24, 18, 0), now)).toMatch(/^Thu 24 Dec, /);
        expect(formatLocalDateTime(new Date(2027, 11, 24, 18, 0), now)).toMatch(/^Fri 24 Dec 2027, /);
    });

    it('passes an invalid date through', () => {
        expect(formatLocalDateTime(new Date('x'), now)).toBe('Invalid Date');
    });
});

describe('formatRelative', () => {
    const now = new Date('2026-12-07T12:00:00Z');
    const at = (seconds: number) => new Date(now.getTime() + seconds * 1000);

    it.each([
        [30, 'in under a minute'],
        [25 * 60, 'in 25 min'],
        [3 * 3600, 'in 3 h'],
        [3 * 86_400, 'in 3 days'],
        [-5 * 60, '5 min ago'],
        [-10, 'just now']
    ])('%i s ahead reads "%s"', (seconds, text) => {
        expect(formatRelative(at(seconds), now)).toBe(text);
    });
});
