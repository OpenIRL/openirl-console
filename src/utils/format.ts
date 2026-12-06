// Shared display formatting (client-safe).

export function formatBitrate(kbps: number): string {
    if (kbps >= 1000) {
        return `${(kbps / 1000).toFixed(2)} Mbps`;
    }
    return `${kbps} kbps`;
}

export function formatUptime(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);
    if (hours > 0) {
        return `${hours}h ${minutes}m ${seconds}s`;
    }
    if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
}

export function formatMs(ms: number): string {
    return `${ms.toFixed(1)} ms`;
}

/** "4.5" / "2" — at most two decimals, no trailing zeros. */
function trimNumber(value: number): string {
    return String(Number(value.toFixed(2)));
}

/**
 * Axis-tick labels. Unlike the value formatters above they keep ONE unit for
 * the whole axis (picked from the axis maximum) and drop trailing zeros, so a
 * tick reads "2 Mbps" rather than "2.00 Mbps" and stays short.
 */
export function formatBitrateTick(kbps: number, axisMax: number): string {
    if (kbps === 0) {
        return '0';
    }
    if (axisMax >= 2000) {
        return `${trimNumber(kbps / 1000)} Mbps`;
    }
    return `${trimNumber(kbps)} kbps`;
}

export function formatMsTick(ms: number): string {
    if (ms === 0) {
        return '0';
    }
    return `${trimNumber(ms)} ms`;
}

/** Compact duration for "how long ago": "45s", "12m 30s", "3h 5m". */
export function formatDuration(totalSeconds: number): string {
    const total = Math.max(0, Math.round(totalSeconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    if (hours > 0) {
        return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    }
    if (minutes > 0) {
        return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
    }
    return `${seconds}s`;
}

export function formatBytes(bytes: number): string {
    if (bytes >= 1e12) {
        return `${(bytes / 1e12).toFixed(2)} TB`;
    }
    if (bytes >= 1e9) {
        return `${(bytes / 1e9).toFixed(2)} GB`;
    }
    if (bytes >= 1e6) {
        return `${(bytes / 1e6).toFixed(2)} MB`;
    }
    if (bytes >= 1e3) {
        return `${(bytes / 1e3).toFixed(1)} kB`;
    }
    return `${bytes} B`;
}

// The server's time zone and locale are not the reader's, so dates render in
// the browser's (toLocale…) only after hydration (useHydrated). Until then —
// and for good without JavaScript — they read in UTC, the same on both sides.

/** "2026-11-01": the UTC date. */
export function formatUtcDate(date: Date): string {
    return Number.isNaN(date.getTime()) ? String(date) : date.toISOString().slice(0, 10);
}

/** "2026-11-01 23:30:05 UTC": the UTC time to the second. */
export function formatUtcDateTime(date: Date): string {
    if (Number.isNaN(date.getTime())) {
        return String(date);
    }
    const iso = date.toISOString();
    return `${iso.slice(0, 10)} ${iso.slice(11, 19)} UTC`;
}
