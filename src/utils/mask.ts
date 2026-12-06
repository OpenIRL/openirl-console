// Masking for stream keys shown in the UI. Keys are credentials — anyone who
// sees an ingest key can publish, an egress key can watch — so they render
// masked by default (screen shares, over-the-shoulder). The bullet count is
// fixed so the mask does not leak the key length.
const BULLETS = '••••••••••••';

/**
 * `live_76ecd7…` → `live_••••••••••••`. Only the well-known generated
 * prefixes stay readable; custom keys are fully bulleted — any other prefix
 * is part of the secret and must not leak.
 */
const KNOWN_PREFIXES = ['live_', 'play_'];

export function maskKey(key: string): string {
    const prefix = KNOWN_PREFIXES.find((candidate) => key.startsWith(candidate)) ?? '';
    return `${prefix}${BULLETS}`;
}

/** Keys may contain '/' (path-like keys) — keep slashes. */
export function encodeKeyPath(key: string): string {
    return key.split('/').map(encodeURIComponent)
        .join('/');
}

/**
 * Masks the key wherever it appears in a URL or snippet. The key may be
 * carried raw (`?streamid=KEY`), percent-encoded (app deep links) or
 * path-encoded (stats URLs) — every form, every occurrence.
 */
export function maskUrl(url: string, key: string): string {
    if (!key) {
        return url;
    }
    const masked = maskKey(key);
    const forms = new Set([key, encodeURIComponent(key), encodeKeyPath(key)]);
    let out = url;
    for (const form of forms) {
        out = out.split(form).join(masked);
    }
    return out;
}
