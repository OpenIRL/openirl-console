// An instant as a <time>: in UTC from the server (and for good without
// JavaScript), in the reader's time zone and clock after hydration, with the
// UTC time as its title and, where asked, how far off it is.
import type {FC} from 'react';

import {useHydrated} from '~/hooks/useHydrated';
import {formatLocalDateTime, formatRelative, formatUtcDateTime} from '~/utils/format';

type LocalTimeProps = {
    /** An ISO 8601 instant. */
    value: string;
    /** Adds "(in 25 min)". */
    relative?: boolean;
};

const LocalTime: FC<LocalTimeProps> = ({value, relative = false}) => {
    const hydrated = useHydrated();
    const date = new Date(value);
    const utc = formatUtcDateTime(date);
    if (!hydrated) {
        return (
            <time dateTime={value}>{utc}</time>
        );
    }
    const now = new Date();
    return (
        <time dateTime={value} title={utc}>
            {formatLocalDateTime(date, now)}
            {relative ? ` (${formatRelative(date, now)})` : ''}
        </time>
    );
};

export default LocalTime;
