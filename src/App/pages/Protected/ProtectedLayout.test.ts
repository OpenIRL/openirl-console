import {beforeEach, describe, expect, it, vi} from 'vitest';

import {RelayApiError} from '~/api/index.server';
import {getSystem, type SystemInfo} from '~/api/services/system.server';

import {loader} from './ProtectedLayout';

vi.mock('~/api/services/system.server', () => ({getSystem: vi.fn()}));
vi.mock('~/plugins/installed', () => ({
    installedPlugins: [
        {
            id: 'test.pages',
            apiVersion: 1,
            summary: 'Test',
            dir: 'test',
            pages: [
                {path: 'second', file: 'Second.tsx', nav: {label: 'Second', icon: 'bi-2', order: 20}},
                {path: 'first', file: 'First.tsx', nav: {label: 'First', icon: 'bi-1', order: 10}},
                {path: 'hidden', file: 'Hidden.tsx'}
            ]
        }
    ],
    pluginDir: (path: string) => path.split('/')[2]
}));

const system = (pluginIds: string[]) => ({version: '9.9.9', plugins: pluginIds.map((id) => ({id, name: id, version: '1.0.0'}))}) as SystemInfo;

beforeEach(() => vi.resetAllMocks());

describe('ProtectedLayout loader', () => {
    it('shows the relay version and the nav entries of loaded plugins, in order', async () => {
        vi.mocked(getSystem).mockResolvedValue(system(['test.pages']));

        expect(await loader()).toEqual({
            version: '9.9.9',
            reachable: true,
            pluginNav: [
                {to: '/first', label: 'First', icon: 'bi-1'},
                {to: '/second', label: 'Second', icon: 'bi-2'}
            ]
        });
    });

    it('shows no nav entry of an installed plugin the relay has not loaded', async () => {
        vi.mocked(getSystem).mockResolvedValue(system(['other.plugin']));

        expect((await loader()).pluginNav).toEqual([]);
    });

    it('marks the relay unreachable instead of failing', async () => {
        vi.mocked(getSystem).mockRejectedValue(new RelayApiError(502, 'relay_error', 'down'));

        expect(await loader()).toEqual({version: '', reachable: false, pluginNav: []});
    });
});
