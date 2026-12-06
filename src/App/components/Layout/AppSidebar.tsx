// Appliance-style navigation rail: brand, gated nav links, and a footer with
// the relay status LED + version and the sign-out control.
import type {FC} from 'react';
import {Form, NavLink} from 'react-router';

import Wordmark from '~/App/components/Brand/Wordmark';
import Led from '~/App/components/Ui/Led';
import type {PluginNavEntry} from '~/plugins/registry';

type AppSidebarProps = {
    version: string;
    reachable: boolean;
    /** Pages of the active plugins. */
    pluginNav: PluginNavEntry[];
};

const AppSidebar: FC<AppSidebarProps> = ({
    version,
    reachable,
    pluginNav
}) => {
    return (
        <aside className="sidebar">
            <div className="brand">
                <Wordmark />
                {' '}
                <span className="brand-product">Console</span>
            </div>
            <nav>
                <NavLink to="/streams" className={({isActive}) => (isActive ? 'active' : '')}>
                    <i className="bi bi-collection-play"></i>
                    Streams
                </NavLink>
                {pluginNav.map((entry) => (
                    <NavLink key={entry.to} to={entry.to} className={({isActive}) => (isActive ? 'active' : '')}>
                        <i className={`bi ${entry.icon}`}></i>
                        {entry.label}
                    </NavLink>
                ))}
                <NavLink to="/system" className={({isActive}) => (isActive ? 'active' : '')}>
                    <i className="bi bi-cpu"></i>
                    System &amp; License
                </NavLink>
            </nav>
            <div className="sidebar-foot">
                <span className="d-flex align-items-center gap-2">
                    <Led live={reachable} />
                    {reachable ? (
                        <>
                            Relay connected{version ? <code>{version}</code> : null}
                        </>
                    ) : (
                        <span className="text-danger">Relay unreachable</span>
                    )}
                </span>
                <Form method="post" action="/logout">
                    <button type="submit" className="signout">
                        <i className="bi bi-box-arrow-right"></i>
                        Sign out
                    </button>
                </Form>
            </div>
        </aside>
    );
};

export default AppSidebar;
