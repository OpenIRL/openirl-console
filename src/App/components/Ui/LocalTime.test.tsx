import {render, screen} from '@testing-library/react';
import {renderToString} from 'react-dom/server';
import {describe, expect, it} from 'vitest';

import LocalTime from './LocalTime';

describe('LocalTime', () => {
    it('reads in UTC from the server', () => {
        expect(renderToString(<LocalTime value="2026-12-07T16:06:00Z" />)).toContain(
            '<time dateTime="2026-12-07T16:06:00Z">2026-12-07 16:06:00 UTC</time>'
        );
    });

    it('reads in the browser, with the UTC time as its title and how far off it is', () => {
        const soon = new Date(Date.now() + 25 * 60_000 + 10_000).toISOString();
        render(<LocalTime value={soon} relative={true} />);

        const time = screen.getByText(/\(in 25 min\)$/);
        expect(time.tagName).toBe('TIME');
        expect(time).toHaveAttribute('dateTime', soon);
        expect(time.getAttribute('title')).toMatch(/ UTC$/);
    });
});
