// Single statistic with icon, label and value.
import type {FC} from 'react';

type StatItemProps = {
    icon: string;
    label: string;
    value: string | number;
    isDanger?: boolean;
};

const StatItem: FC<StatItemProps> = ({
    icon,
    label,
    value,
    isDanger = false
}) => {
    return (
        <div className="stat-item">
            <i className={`${icon} stat-icon ${isDanger ? 'text-danger' : ''}`}></i>
            <div>
                <div className="stat-label">{label}</div>
                <div className={`stat-value ${isDanger ? 'text-danger' : ''}`}>{value}</div>
            </div>
        </div>
    );
};

export default StatItem;
