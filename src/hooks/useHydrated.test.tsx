import {act, render, screen} from '@testing-library/react';
import {renderToString} from 'react-dom/server';
import {hydrateRoot} from 'react-dom/client';
import {describe, expect, it, vi} from 'vitest';

import {useHydrated} from './useHydrated';

const Probe = () => (
    <span>{useHydrated() ? 'hydrated' : 'server'}</span>
);

describe('useHydrated', () => {
    it('is false while the server renders', () => {
        expect(renderToString(<Probe />)).toBe('<span>server</span>');
    });

    it('turns true right after hydration, without a mismatch', () => {
        const container = document.createElement('div');
        container.innerHTML = renderToString(<Probe />);
        const onRecoverableError = vi.fn();

        act(() => {
            hydrateRoot(container, <Probe />, {onRecoverableError});
        });

        expect(container.textContent).toBe('hydrated');
        expect(onRecoverableError).not.toHaveBeenCalled();
    });

    it('is true when rendered in the browser', () => {
        render(<Probe />);

        expect(screen.getByText('hydrated')).toBeInTheDocument();
    });
});
