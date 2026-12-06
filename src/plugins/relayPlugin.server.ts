// Relay access for plugins: a plugin's own routes live under
// /api/v1/plugins/<namespace>/… (the namespace rule of the relay plugin ABI),
// plus the console services a plugin may read.
import {relayApi} from '~/api/index.server';
import {pluginPath} from '~/utils/features';

export {RelayApiError} from '~/api/index.server';
export {listStreams, type StreamMapping} from '~/api/services/streams.server';
export {getSystem, type SystemInfo} from '~/api/services/system.server';
export {encodeKeyPath} from '~/utils/mask';

/** Calls into the plugin's namespace; `path` is the part below it ("/entries"). */
export const relayPlugin = (pluginId: string) => ({
    get: <T>(path: string) => relayApi<T>('GET', pluginPath(pluginId, path)),
    post: <T>(path: string, body?: unknown) => relayApi<T>('POST', pluginPath(pluginId, path), body),
    put: <T>(path: string, body?: unknown) => relayApi<T>('PUT', pluginPath(pluginId, path), body),
    patch: <T>(path: string, body?: unknown) => relayApi<T>('PATCH', pluginPath(pluginId, path), body),
    delete: <T>(path: string) => relayApi<T>('DELETE', pluginPath(pluginId, path))
});
