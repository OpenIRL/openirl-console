// Device-local stats refresh cadence for the stream detail page. The relay
// itself updates ~1 s; this drives how often the loader is
// revalidated. The chosen interval is a device preference persisted to
// localStorage. Returns the selected interval, a setter, and a live countdown.
import {useRevalidator} from 'react-router';
import {useEffect, useState, useSyncExternalStore} from 'react';

// Selectable stats refresh cadence.
export const REFRESH_CHOICES = [1, 5, 10] as const;
const REFRESH_STORAGE_KEY = 'openirl.statsRefreshSeconds';
const REFRESH_DEFAULT = 1;

// localStorage as an external store: the server render and hydration use the
// default, the client then reads the device preference.
const cadenceListeners = new Set<() => void>();

const subscribeCadence = (listener: () => void) => {
    cadenceListeners.add(listener);
    return () => {
        cadenceListeners.delete(listener);
    };
};

const storedCadence = (): number => {
    const stored = Number(localStorage.getItem(REFRESH_STORAGE_KEY));
    return REFRESH_CHOICES.includes(stored as (typeof REFRESH_CHOICES)[number]) ? stored : REFRESH_DEFAULT;
};

const defaultCadence = () => REFRESH_DEFAULT;

export function useRefreshCadence() {
    const revalidator = useRevalidator();
    const refreshSeconds = useSyncExternalStore(subscribeCadence, storedCadence, defaultCadence);
    const [seconds, setSeconds] = useState<number>(refreshSeconds);

    // A new cadence restarts the countdown.
    const [countdownFor, setCountdownFor] = useState(refreshSeconds);
    if (countdownFor !== refreshSeconds) {
        setCountdownFor(refreshSeconds);
        setSeconds(refreshSeconds);
    }

    useEffect(() => {
        const timer = setInterval(() => {
            setSeconds((current) => {
                if (current <= 1) {
                    if (revalidator.state === 'idle') {
                        revalidator.revalidate();
                    }
                    return refreshSeconds;
                }
                return current - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [revalidator, refreshSeconds]);

    const setRefreshSeconds = (next: number) => {
        localStorage.setItem(REFRESH_STORAGE_KEY, String(next));
        cadenceListeners.forEach((listener) => listener());
    };

    return {refreshSeconds, setRefreshSeconds, seconds};
}
