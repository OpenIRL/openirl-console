import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import StatItem from './StatItem';

describe('StatItem', () => {
    it('shows label and value', () => {
        render(<StatItem icon="bi bi-speedometer" label="Bitrate" value="6.0 Mbit/s" />);

        expect(screen.getByText('Bitrate')).toBeInTheDocument();
        expect(screen.getByText('6.0 Mbit/s')).not.toHaveClass('text-danger');
    });

    it('marks a value that needs attention', () => {
        render(<StatItem icon="bi bi-x" label="Dropped" value={3} isDanger={true} />);

        expect(screen.getByText('3')).toHaveClass('text-danger');
    });
});
