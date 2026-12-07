import {describe, expect, it, vi} from 'vitest';

import type {SystemInfo} from '~/api/services/system.server';
import {CONSOLE_PLUGIN_API_VERSION, type ServerPlugin} from '~/plugins/api';
import type {InstalledPlugin} from '~/plugins/installed';
import {
    activePluginIds,
    findIntent,
    pluginNav,
    streamDetailData,
    streamListData,
    validatePlugins
} from '~/plugins/registry';

const plugin = (id: string, extra: Partial<InstalledPlugin> = {}): InstalledPlugin => ({
    id,
    dir: id.replace('openirl.', ''),
    apiVersion: CONSOLE_PLUGIN_API_VERSION,
    summary: `${id} for tests`,
    ...extra
});

const relayWith = (...ids: string[]) => ({plugins: ids.map((id) => ({id, name: id, version: '1.0.0'}))}) as SystemInfo;

describe('validatePlugins', () => {
    it('accepts plugins with free page paths', () => {
        const plugins = [plugin('openirl.a', {pages: [{path: 'a', file: 'APage.tsx'}]})];

        expect(() => validatePlugins(plugins, ['streams', 'system'])).not.toThrow();
    });

    it('rejects a plugin built against another API version', () => {
        expect(() => validatePlugins([plugin('openirl.a', {apiVersion: 99})], [])).toThrow(
            'plugin "openirl.a" (a) targets plugin API 99, the console provides 1'
        );
    });

    it('rejects an id installed twice', () => {
        expect(() => validatePlugins([plugin('openirl.a'), plugin('openirl.a', {dir: 'a2'})], [])).toThrow(
            'the id is installed twice'
        );
    });

    it('rejects a page path the console uses', () => {
        const plugins = [plugin('openirl.a', {pages: [{path: 'streams', file: 'APage.tsx'}]})];

        expect(() => validatePlugins(plugins, ['streams'])).toThrow('page path "streams" is taken by the console');
    });

    it('rejects a page path another plugin uses', () => {
        const plugins = [
            plugin('openirl.a', {pages: [{path: 'shared', file: 'APage.tsx'}]}),
            plugin('openirl.b', {pages: [{path: 'shared', file: 'BPage.tsx'}]})
        ];

        expect(() => validatePlugins(plugins, [])).toThrow('page path "shared" is taken by plugin "openirl.a" (a)');
    });
});

describe('activePluginIds', () => {
    it('keeps the installed plugins the relay reports as loaded', () => {
        const plugins = [plugin('openirl.a'), plugin('openirl.b')];

        expect(activePluginIds(plugins, relayWith('openirl.b', 'openirl.not_installed'))).toEqual(['openirl.b']);
    });

    it('treats an unreachable relay as no plugin loaded', () => {
        expect(activePluginIds([plugin('openirl.a')], null)).toEqual([]);
    });
});

describe('pluginNav', () => {
    const nav = (label: string, order: number) => ({label, icon: `bi-${label}`, order});

    it('lists the nav pages of active plugins by order', () => {
        const plugins = [
            plugin('openirl.a', {pages: [{path: 'a', file: 'A.tsx', nav: nav('A', 20)}]}),
            plugin('openirl.b', {
                pages: [
                    {path: 'b', file: 'B.tsx', nav: nav('B', 10)},
                    {path: 'b-detail', file: 'BDetail.tsx'}
                ]
            }),
            plugin('openirl.c', {pages: [{path: 'c', file: 'C.tsx', nav: nav('C', 0)}]})
        ];

        expect(pluginNav(plugins, ['openirl.a', 'openirl.b'])).toEqual([
            {to: '/b', label: 'B', icon: 'bi-B'},
            {to: '/a', label: 'A', icon: 'bi-A'}
        ]);
    });
});

describe('streamDetailData', () => {
    it('collects the loader data of active plugins and turns failures into null', async () => {
        const serverPlugins: Record<string, ServerPlugin> = {
            'openirl.a': {streamDetail: {loader: ({ingestKey}) => Promise.resolve({key: ingestKey})}},
            'openirl.b': {streamDetail: {loader: () => Promise.reject(new Error('relay down'))}},
            'openirl.c': {streamDetail: {loader: vi.fn()}},
            'openirl.d': {streamDetail: {intents: {}}}
        };

        const data = await streamDetailData(serverPlugins, ['openirl.a', 'openirl.b', 'openirl.d'], {
            streamId: 3,
            ingestKey: 'live/main'
        });

        expect(data).toEqual({'openirl.a': {key: 'live/main'}, 'openirl.b': null});
        expect(serverPlugins['openirl.c'].streamDetail?.loader).not.toHaveBeenCalled();
    });
});

describe('findIntent', () => {
    it('finds the plugin handler for an intent', () => {
        const ping = vi.fn();
        const serverPlugins: Record<string, ServerPlugin> = {
            'openirl.a': {streamDetail: {intents: {ping}}}
        };

        expect(findIntent(serverPlugins, 'ping')).toEqual({pluginId: 'openirl.a', handler: ping});
        expect(findIntent(serverPlugins, 'rename')).toBeNull();
    });
});

describe('streamListData', () => {
    it('collects the stream list data of active plugins and turns failures into null', async () => {
        const serverPlugins: Record<string, ServerPlugin> = {
            'openirl.a': {streamList: {loader: () => Promise.resolve({streams: [1, 2]})}},
            'openirl.b': {streamList: {loader: () => Promise.reject(new Error('relay down'))}},
            'openirl.c': {streamList: {loader: vi.fn()}},
            'openirl.d': {streamDetail: {}}
        };

        const data = await streamListData(serverPlugins, ['openirl.a', 'openirl.b', 'openirl.d']);

        expect(data).toEqual({'openirl.a': {streams: [1, 2]}, 'openirl.b': null});
        expect(serverPlugins['openirl.c'].streamList?.loader).not.toHaveBeenCalled();
    });
});
