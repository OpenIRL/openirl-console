// NOALBS: the streamServers entry for its OpenIRL server type.
import type {FC} from 'react';

import SecretField from '~/App/components/Ui/SecretField';
import {NOALBS_MIN_VERSION, noalbsStreamServer} from '~/utils/integrations';
import {maskUrl} from '~/utils/mask';

type NoalbsBodyProps = {
    name: string;
    egressKey: string;
    statsUrl: string | null;
};

const NoalbsBody: FC<NoalbsBodyProps> = ({
    name,
    egressKey,
    statsUrl
}) => {
    if (!statsUrl) {
        return (
            <p className="text-muted small mb-0">
                NOALBS polls this player key&apos;s public stats URL, which the console doesn&apos;t know yet —
                set <code>RELAY_STATS_PUBLIC_URL</code> on the console to get the entry here.
            </p>
        );
    }
    const snippet = noalbsStreamServer(statsUrl, name);
    return (
        <>
            <p className="text-muted small">
                Add this entry to <code>switcher.streamServers</code> in NOALBS&apos; <code>config.json</code>{' '}
                (NOALBS {NOALBS_MIN_VERSION} or newer). The <code>OpenIRL</code> server type reads the live
                bitrate from this player key&apos;s stats endpoint.
            </p>
            <SecretField
        multiline={true}
        label="config.json · streamServers entry"
        value={snippet}
        masked={maskUrl(snippet, egressKey)}
            />
        </>
    );
};

export default NoalbsBody;
