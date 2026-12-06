// The installed plugins' server parts (index.server.ts or .js), keyed by plugin id.
import type {ServerPlugin} from '~/plugins/api';
import {installedPlugins, pluginDir} from '~/plugins/installed';

const modules = import.meta.glob<{default: ServerPlugin}>('./installed/*/index.server.{ts,js}', {
    eager: true
});

const byDir = Object.fromEntries(
    Object.entries(modules).map(([path, module]) => [pluginDir(path), module.default])
);

export const serverPlugins: Record<string, ServerPlugin> = Object.fromEntries(
    installedPlugins.filter((plugin) => byDir[plugin.dir]).map((plugin) => [plugin.id, byDir[plugin.dir]])
);
