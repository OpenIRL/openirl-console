// Resolves the installed plugins against the relay: which are active, which
// nav entries and stream detail parts apply. Pure functions over the
// installed lists, so they are testable without a build.
//
// routes.ts loads this file while the route config is read, where the ~ alias
// does not resolve: runtime imports stay relative.
import type {SystemInfo} from '~/api/services/system.server';

import {CONSOLE_PLUGIN_API_VERSION, type ServerPlugin, type StreamRef} from './api';
import type {InstalledPlugin} from './installed';

/**
 * Throws on manifests the console cannot serve: a different API version, a
 * duplicate id, or a page path that is taken. Runs while the routes are built,
 * so a broken plugin fails the build instead of a request.
 */
export function validatePlugins(plugins: InstalledPlugin[], reservedPaths: string[]): void {
    const problems: string[] = [];
    const ids = new Set<string>();
    const paths = new Map(reservedPaths.map((path) => [path, 'the console']));
    for (const plugin of plugins) {
        const name = `plugin "${plugin.id}" (${plugin.dir})`;
        if (plugin.apiVersion !== CONSOLE_PLUGIN_API_VERSION) {
            problems.push(
                `${name} targets plugin API ${plugin.apiVersion}, the console provides ${CONSOLE_PLUGIN_API_VERSION}`
            );
        }
        if (ids.has(plugin.id)) {
            problems.push(`${name}: the id is installed twice`);
        }
        ids.add(plugin.id);
        for (const page of plugin.pages ?? []) {
            const owner = paths.get(page.path);
            if (owner) {
                problems.push(`${name}: page path "${page.path}" is taken by ${owner}`);
            } else {
                paths.set(page.path, name);
            }
        }
    }
    if (problems.length) {
        throw new Error(`Invalid console plugins:\n- ${problems.join('\n- ')}`);
    }
}

/** Ids of the installed plugins the relay reports as loaded. */
export function activePluginIds(plugins: InstalledPlugin[], system: SystemInfo | null): string[] {
    if (!system) {
        return [];
    }
    const loaded = new Set(system.plugins.map((plugin) => plugin.id));
    return plugins.filter((plugin) => loaded.has(plugin.id)).map((plugin) => plugin.id);
}

export type PluginNavEntry = {to: string; label: string; icon: string};

/** Sidebar entries of the active plugins' pages, by `order`, then label. */
export function pluginNav(plugins: InstalledPlugin[], active: string[]): PluginNavEntry[] {
    return plugins
        .filter((plugin) => active.includes(plugin.id))
        .flatMap((plugin) => (plugin.pages ?? []).flatMap((page) => (page.nav ? [{page, nav: page.nav}] : [])))
        .sort((a, b) => a.nav.order - b.nav.order || a.nav.label.localeCompare(b.nav.label))
        .map(({page, nav}) => ({to: `/${page.path}`, label: nav.label, icon: nav.icon}));
}

/** The active plugins' stream detail loader data, keyed by plugin id; failures become null. */
export async function streamDetailData(
    serverPlugins: Record<string, ServerPlugin>,
    active: string[],
    stream: StreamRef
): Promise<Record<string, unknown>> {
    const entries = await Promise.all(
        active.flatMap((id) => {
            const loader = serverPlugins[id]?.streamDetail?.loader;
            return loader ? [loader(stream).then((data) => [id, data] as const, () => [id, null] as const)] : [];
        })
    );
    return Object.fromEntries(entries);
}

/** The installed plugin handler for a stream detail form intent, if any. */
export function findIntent(serverPlugins: Record<string, ServerPlugin>, intent: string) {
    for (const [pluginId, plugin] of Object.entries(serverPlugins)) {
        const handler = plugin.streamDetail?.intents?.[intent];
        if (handler) {
            return {pluginId, handler};
        }
    }
    return null;
}

/** The active plugins' stream list loader data, keyed by plugin id; failures become null. */
export async function streamListData(
    serverPlugins: Record<string, ServerPlugin>,
    active: string[]
): Promise<Record<string, unknown>> {
    const entries = await Promise.all(
        active.flatMap((id) => {
            const loader = serverPlugins[id]?.streamList?.loader;
            return loader ? [loader().then((data) => [id, data] as const, () => [id, null] as const)] : [];
        })
    );
    return Object.fromEntries(entries);
}
