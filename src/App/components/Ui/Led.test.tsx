import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import Led from './Led';

describe('Led', () => {
    it('lights up while live', () => {
        const {container} = render(<Led live={true} />);

        expect(container.firstChild).toHaveClass('led', 'live');
    });

    it('stays dark while idle, hidden from screen readers', () => {
        const {container} = render(<Led live={false} />);

        expect(container.firstChild).toHaveClass('led');
        expect(container.firstChild).not.toHaveClass('live');
        expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    });
});
