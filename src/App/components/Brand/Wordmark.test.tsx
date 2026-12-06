import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import Wordmark from './Wordmark';

describe('Wordmark', () => {
    it('is named OpenIRL for assistive technology', () => {
        render(<Wordmark />);

        expect(screen.getByRole('img', {name: 'OpenIRL'})).toBeInTheDocument();
    });

    it('colours the letters and the i-dot through the theme', () => {
        const {container} = render(<Wordmark className="brand-logo" />);

        expect(container.querySelector('svg')).toHaveClass('wordmark', 'brand-logo');
        expect(container.querySelectorAll('.wordmark-ink')).toHaveLength(1);
        expect(container.querySelectorAll('.wordmark-dot')).toHaveLength(1);
    });
});
