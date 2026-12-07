import type {FC} from 'react';

import {StatusNote} from '~/plugins/ui';

import type {StreamDetailSlotProps} from '~/plugins/api';

import type {ExamplePingResult, ExampleStreamData} from './types';

// Shows what the ping intent handed back, right after the ping.
const ExampleHeaderStatus: FC<StreamDetailSlotProps<ExampleStreamData>> = ({result}) => {
    const pinged = (result as ExamplePingResult | null)?.pinged;
    return pinged ? (
        <span data-testid="example-header-status">
            <StatusNote icon="bi-broadcast">Ping {pinged} sent</StatusNote>
        </span>
    ) : null;
};

export default ExampleHeaderStatus;
