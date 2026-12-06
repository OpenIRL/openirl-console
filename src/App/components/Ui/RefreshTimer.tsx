// Countdown until the next stats refresh.
import type {FC} from 'react';

type RefreshTimerProps = {secondsUntilUpdate: number};

const RefreshTimer: FC<RefreshTimerProps> = ({secondsUntilUpdate}) => {
    return (
        <span className="refresh-timer" title={`Next update in ${secondsUntilUpdate} seconds`}>
            <i className="bi bi-arrow-clockwise"></i>
            {secondsUntilUpdate}s
        </span>
    );
};

export default RefreshTimer;
