import {act, render, screen} from '@testing-library/react';
import {createRoutesStub} from 'react-router';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

import {useRefreshCadence} from './useRefreshCadence';

const Probe = () => {
    const {refreshSeconds, setRefreshSeconds, seconds} = useRefreshCadence();
    return (
        <>
            <output aria-label="cadence">{refreshSeconds}</output>
            <output aria-label="countdown">{seconds}</output>
            <button type="button" onClick={() => setRefreshSeconds(10)}>every 10 s</button>
        </>
    );
};

const renderProbe = () => {
    const loader = vi.fn(() => null);
    const Stub = createRoutesStub([{path: '/', Component: Probe, loader}]);
    render(<Stub />);
    return loader;
};

const shown = (name: string) => screen.getByRole('status', {name}).textContent;

const tick = async (seconds: number) => {
    await act(async () => {
        await vi.advanceTimersByTimeAsync(seconds * 1000);
    });
};

beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
});
afterEach(() => vi.useRealTimers());

describe('useRefreshCadence', () => {
    it('refreshes every second by default', async () => {
        renderProbe();
        await tick(0);

        expect(shown('cadence')).toBe('1');
        expect(shown('countdown')).toBe('1');
    });

    it('restores the cadence stored on this device', async () => {
        localStorage.setItem('openirl.statsRefreshSeconds', '5');
        renderProbe();
        await tick(0);

        expect(shown('cadence')).toBe('5');
        expect(shown('countdown')).toBe('5');
    });

    it('ignores a stored value that is not a choice', async () => {
        localStorage.setItem('openirl.statsRefreshSeconds', '7');
        renderProbe();
        await tick(0);

        expect(shown('cadence')).toBe('1');
    });

    it('stores a new cadence and restarts the countdown', async () => {
        renderProbe();
        await tick(0);

        act(() => screen.getByRole('button', {name: 'every 10 s'}).click());

        expect(localStorage.getItem('openirl.statsRefreshSeconds')).toBe('10');
        expect(shown('cadence')).toBe('10');
        expect(shown('countdown')).toBe('10');
    });

    it('counts down and reloads the data at zero', async () => {
        localStorage.setItem('openirl.statsRefreshSeconds', '5');
        const loader = renderProbe();
        await tick(0);
        const loads = loader.mock.calls.length;

        await tick(3);
        expect(shown('countdown')).toBe('2');
        expect(loader).toHaveBeenCalledTimes(loads);

        await tick(2);
        expect(shown('countdown')).toBe('5');
        expect(loader).toHaveBeenCalledTimes(loads + 1);
    });
});
