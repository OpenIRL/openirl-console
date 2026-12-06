import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';

import StatusPill from './StatusPill';

describe('StatusPill', () => {
    it('reads Live while live', () => {
        render(<StatusPill live={true} />);

        expect(screen.getByText('Live')).toHaveClass('status-pill', 'live');
    });

    it('reads Idle otherwise', () => {
        render(<StatusPill live={false} />);

        expect(screen.getByText('Idle')).toHaveClass('status-pill', 'idle');
    });
});
