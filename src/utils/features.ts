// Relay plugins, by id. The console knows no concrete plugin: it detects them
// at runtime via /api/v1/system, and console plugins (src/plugins/) bring the
// UI. Plugin id == entitlement id. Gate on the *loaded plugin* (not the
// entitlement): an entitlement without its plugin loaded means the route does
// not exist.
//
// Client-safe (no server-only imports).
import type {SystemInfo} from '~/api/services/system.server';

export function hasFeature(system: SystemInfo, pluginId: string): boolean {
    return system.plugins.some((plugin) => plugin.id === pluginId);
}

/**
 * The path segment a plugin's routes live under, as the relay derives it: the
 * plugin id without "openirl." and, for feature plugins, without "feature."
 * (openirl.feature.<name> → <name>, openirl.ingest.rtmp → ingest.rtmp).
 */
export function pluginNamespace(pluginId: string): string {
    let name = pluginId;
    for (const prefix of ['openirl.', 'feature.']) {
        if (name.startsWith(prefix)) {
            name = name.slice(prefix.length);
        }
    }
    return name;
}

/**
 * Every plugin route lives in the plugin's own namespace on the management
 * API: /api/v1/plugins/<plugin name>/… — never below a built-in resource such
 * as /api/v1/streams/<key>. A stream key is always the tail of such a path, as
 * keys may contain '/'. `path` is the part below the name ("/entries").
 */
export function pluginPath(pluginId: string, path: string): string {
    return `/api/v1/plugins/${pluginNamespace(pluginId)}${path}`;
}
