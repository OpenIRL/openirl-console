import type {FC} from 'react';

import Led from '~/App/components/Ui/Led';

type StatusPillProps = {live: boolean};

const StatusPill: FC<StatusPillProps> = ({live}) => {
    return (
        <span className={`status-pill ${live ? 'live' : 'idle'}`}>
            <Led live={live} />
            {live ? 'Live' : 'Idle'}
        </span>
    );
};

export default StatusPill;
