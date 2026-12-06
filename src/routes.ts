import {index, layout, prefix, route, type RouteConfig} from '@react-router/dev/routes';

import {installedPlugins} from './plugins/installed';
import {validatePlugins} from './plugins/registry';

const consoleRoutes = [
    index('App/pages/Home/home.resource.ts'),
    route('logout', 'App/pages/Auth/logout.resource.ts'),
    route('login', 'App/pages/Auth/LoginPage.tsx')
];

const protectedRoutes = [
    ...prefix('streams', [
        index('App/pages/Streams/StreamsPage.tsx'),
        route('*', 'App/pages/Streams/StreamDetailPage.tsx')
    ]),
    route('system', 'App/pages/System/SystemPage.tsx')
];

// Plugin pages sit below the protected layout like the console's own pages.
validatePlugins(
    installedPlugins,
    [...consoleRoutes, ...protectedRoutes].map((entry) => (entry.path ?? '').split('/')[0])
);
const pluginRoutes = installedPlugins.flatMap((plugin) => (plugin.pages ?? []).map((page) => route(page.path, `plugins/installed/${plugin.dir}/${page.file}`))
);

export default [
    ...consoleRoutes,
    layout('App/pages/Protected/ProtectedLayout.tsx', [...protectedRoutes, ...pluginRoutes])
] satisfies RouteConfig;
