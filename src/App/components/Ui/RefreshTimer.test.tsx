import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import RefreshTimer from './RefreshTimer';

describe('RefreshTimer', () => {
    it('counts down to the next update', () => {
        render(<RefreshTimer secondsUntilUpdate={4} />);

        expect(screen.getByText('4s')).toHaveAttribute('title', 'Next update in 4 seconds');
    });
});
