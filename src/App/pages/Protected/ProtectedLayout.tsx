// Authenticated shell: appliance-style sidebar with nav, relay status LED
// and version in the footer of the rail. Every child route inherits the
// session guard.
import type {FC} from 'react';
import {Outlet} from 'react-router';

import type {Route} from './+types/ProtectedLayout';
import {getSystem} from '~/api/services/system.server';
import AppSidebar from '~/App/components/Layout/AppSidebar';
import {authMiddleware} from '~/auth/authMiddleware.server';
import {installedPlugins} from '~/plugins/installed';
import {activePluginIds, pluginNav, type PluginNavEntry} from '~/plugins/registry';

export const middleware: Route.MiddlewareFunction[] = [authMiddleware];

export async function loader() {
    let version = '';
    let reachable = true;
    // Plugin-backed pages only get a nav entry while their plugin is loaded.
    let pluginNavEntries: PluginNavEntry[] = [];
    try {
        const system = await getSystem();
        version = system.version;
        pluginNavEntries = pluginNav(installedPlugins, activePluginIds(installedPlugins, system));
    } catch {
        reachable = false;
    }
    return {version, reachable, pluginNav: pluginNavEntries};
}

const ProtectedLayout: FC<Route.ComponentProps> = ({loaderData}) => {
    const {version, reachable, pluginNav} = loaderData;
    return (
        <div className="app-shell">
            <AppSidebar version={version} reachable={reachable} pluginNav={pluginNav} />

            <main className="content">
                {!reachable ? (
                    <div className="alert alert-danger">
                        <i className="bi bi-exclamation-triangle me-2"></i>
                        Relay unreachable — check <code>RELAY_API_URL</code> and that the relay is running.
                    </div>
                ) : null}
                <Outlet />
            </main>
        </div>
    );
};

export default ProtectedLayout;
