// The installed plugins' manifests: every directory linked into
// src/plugins/installed/ (see scripts/link-plugins.mjs). The public build
// links none, so this list is empty there. Plain data — routes.ts imports it.
// A plugin comes as TypeScript sources or compiled to .js (release packs).
import type {PluginManifest} from '~/plugins/api';

export type InstalledPlugin = PluginManifest & {dir: string};

const manifests = import.meta.glob<{default: PluginManifest}>('./installed/*/plugin.{ts,js}', {
    eager: true
});

export const pluginDir = (modulePath: string) => modulePath.split('/')[2];

export const installedPlugins: InstalledPlugin[] = Object.entries(manifests).map(
    ([path, module]) => ({...module.default, dir: pluginDir(path)})
);
