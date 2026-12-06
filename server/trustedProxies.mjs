// Which peers may set X-Forwarded-* (scheme, host, client address). Always
// proxies on loopback, link-local and private addresses: the same host or
// Docker network (Traefik, nginx, Coolify). TRUSTED_PROXIES adds addresses or
// CIDR networks, for a proxy that connects from elsewhere (another server,
// Tailscale). Anyone else connects directly and cannot choose these values.
import {isIP} from 'node:net';

const ALWAYS = ['loopback', 'linklocal', 'uniquelocal'];

function checked(entry) {
    const [address, prefix, ...rest] = entry.split('/');
    const family = isIP(address);
    const bits = family === 4 ? 32 : 128;
    const validPrefix = prefix === undefined ||
        (/^\d{1,3}$/.test(prefix) && Number(prefix) <= bits);
    if (!family || !validPrefix || rest.length > 0) {
        throw new Error(`TRUSTED_PROXIES: "${entry}" is not an IP address or a CIDR network (e.g. 203.0.113.7 or 100.64.0.0/10)`);
    }
    return entry;
}

/** The value for Express's `trust proxy` setting, from TRUSTED_PROXIES. */
export function trustProxySetting(env) {
    const extra = (env ?? '').split(',')
        .map((entry) => entry.trim())
        .filter(Boolean)
        .map(checked);
    return [...ALWAYS, ...extra];
}
