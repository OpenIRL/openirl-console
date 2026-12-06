// The installed plugins' client parts (index.ts or .js), keyed by plugin id.
import type {ClientPlugin} from '~/plugins/api';
import {installedPlugins, pluginDir} from '~/plugins/installed';

const modules = import.meta.glob<{default: ClientPlugin}>('./installed/*/index.{ts,js}', {
    eager: true
});

const byDir = Object.fromEntries(
    Object.entries(modules).map(([path, module]) => [pluginDir(path), module.default])
);

export const clientPlugins: Record<string, ClientPlugin> = Object.fromEntries(
    installedPlugins.filter((plugin) => byDir[plugin.dir]).map((plugin) => [plugin.id, byDir[plugin.dir]])
);
