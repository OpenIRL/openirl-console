import type {FC} from 'react';

import {StatusNote} from '~/plugins/ui';

import type {StreamListSlotProps} from '~/plugins/api';

import type {ExampleListData} from './types';

const ExampleListStatus: FC<StreamListSlotProps<ExampleListData>> = ({streamId, data}) => {
    const pings = data?.pings[String(streamId)] ?? 0;
    return pings > 0 ? (
        <span data-testid="example-list-status">
            <StatusNote icon="bi-broadcast">
                {pings} {pings === 1 ? 'ping' : 'pings'}
            </StatusNote>
        </span>
    ) : null;
};

export default ExampleListStatus;
