import type {FC} from 'react';

import type {StreamListSlotProps} from '~/plugins/api';

import type {ExampleListData} from './types';

const ExampleListStatus: FC<StreamListSlotProps<ExampleListData>> = ({streamId, data}) => {
    const pings = data?.pings[String(streamId)] ?? 0;
    return pings > 0 ? (
        <span className="badge text-bg-secondary" data-testid="example-list-status">
            {pings} {pings === 1 ? 'ping' : 'pings'}
        </span>
    ) : null;
};

export default ExampleListStatus;
