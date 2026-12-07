import type {FC} from 'react';

import type {StreamDetailSlotProps} from '~/plugins/api';

import type {ExamplePingResult, ExampleStreamData} from './types';

// Shows what the ping intent handed back, right after the ping.
const ExampleHeaderStatus: FC<StreamDetailSlotProps<ExampleStreamData>> = ({result}) => {
    const pinged = (result as ExamplePingResult | null)?.pinged;
    return pinged ? (
        <span className="badge text-bg-secondary fs-6" data-testid="example-header-status">
            Ping {pinged} sent
        </span>
    ) : null;
};

export default ExampleHeaderStatus;
