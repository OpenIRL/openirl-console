import type {RouteConfigEntry} from '@react-router/dev/routes';
import {describe, expect, it} from 'vitest';

import routes from '~/routes';
import {authMiddleware} from '~/auth/authMiddleware.server';
import * as protectedLayout from '~/App/pages/Protected/ProtectedLayout';
import {installedPlugins} from '~/plugins/installed';

const PROTECTED_LAYOUT = 'App/pages/Protected/ProtectedLayout.tsx';
// Routes that must answer without a session.
const PUBLIC = ['App/pages/Home/home.resource.ts', 'App/pages/Auth/LoginPage.tsx', 'App/pages/Auth/logout.resource.ts'];

const PLUGIN_DIR = 'plugins/installed/';

const files = (entries: RouteConfigEntry[]): string[] => entries.flatMap((entry) => [entry.file, ...files(entry.children ?? [])]);

const protectedFiles = () => files(routes.find((entry) => entry.file === PROTECTED_LAYOUT)?.children ?? []);

describe('routes', () => {
    it('puts every route except the public ones below the protected layout', () => {
        const topLevel = routes.map((entry) => entry.file);

        expect(topLevel.filter((file) => file !== PROTECTED_LAYOUT).sort()).toEqual([...PUBLIC].sort());
    });

    it('keeps the page routes below the protected layout', () => {
        expect(protectedFiles().filter((file) => !file.startsWith(PLUGIN_DIR))).toEqual([
            'App/pages/Streams/StreamsPage.tsx',
            'App/pages/Streams/StreamDetailPage.tsx',
            'App/pages/System/SystemPage.tsx'
        ]);
    });

    it('mounts the pages of the installed plugins below the protected layout', () => {
        const pluginPages = installedPlugins.flatMap((plugin) => (plugin.pages ?? []).map((page) => `${PLUGIN_DIR}${plugin.dir}/${page.file}`)
        );

        expect(protectedFiles().filter((file) => file.startsWith(PLUGIN_DIR))).toEqual(pluginPages);
    });

    it('guards the protected layout with the auth middleware', () => {
        expect(protectedLayout.middleware).toContain(authMiddleware);
    });
});
