import type {FC} from 'react';

import type {PlayerSlotProps} from '~/plugins/api';

import type {ExampleStreamData} from './types';

const ExamplePlayerStatus: FC<PlayerSlotProps<ExampleStreamData>> = ({playerIndex, playerKeyId}) => (
    <span className="small text-muted" data-testid="example-player-status">
        Example sees player {playerIndex + 1} as key #{playerKeyId ?? '?'}
    </span>
);

export default ExamplePlayerStatus;
