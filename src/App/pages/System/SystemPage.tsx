// Combined system + license page (linked from the footer, not the navbar).
import type {FC} from 'react';
import {Link} from 'react-router';

import type {Route} from './+types/SystemPage';
import {getLicense} from '~/api/services/license.server';
import {getSystem} from '~/api/services/system.server';
import LicenseCard from '~/App/components/System/LicenseCard';
import SystemOverview from '~/App/components/System/SystemOverview';
import {pick} from '~/utils/pick';

export async function loader() {
    const [system, license] = await Promise.all([getSystem(), getLicense()]);
    return {
        system: {
            ...pick(system, ['product', 'version', 'edition', 'licensed', 'entitlements']),
            usage: pick(system.usage, ['ingest_streams', 'live_streams', 'players']),
            plugins: system.plugins.map((plugin) => pick(plugin, ['id', 'name', 'version']))
        },
        license: {
            ...pick(license, [
                'present',
                'activated',
                'customer',
                'license_id',
                'edition',
                'seat_cap',
                'valid_thru',
                'source'
            ]),
            ...(license.activation
                ? {
                    activation: pick(license.activation, [
                        'url',
                        'last_success',
                        'lease_expires_at',
                        'next_renewal_at',
                        'last_error'
                    ])
                }
                : {})
        }
    };
}

const SystemPage: FC<Route.ComponentProps> = ({loaderData}) => {
    const {system, license} = loaderData;

    return (
        <>
            <span className="crumb">
                <Link to="/streams">
                    <i className="bi bi-chevron-left me-1"></i>Streams
                </Link>
            </span>
            <div className="page-head">
                <h1>System &amp; License</h1>
            </div>

            <SystemOverview system={system} />
            <LicenseCard license={license} />
        </>
    );
};

export default SystemPage;
