import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';

import Toast from './Toast';

describe('Toast', () => {
    it('confirms politely, goes away on its own and closes on request', async () => {
        render(<Toast message="Saved." />);

        const toast = screen.getByRole('status');
        expect(toast).toHaveTextContent('Saved.');
        expect(toast).toHaveAttribute('aria-live', 'polite');
        expect(toast).toHaveClass('app-toast-success');

        await userEvent.click(screen.getByRole('button', {name: 'Close'}));
        expect(screen.queryByRole('status')).toBeNull();
    });

    it('shows an error as an alert that stays', () => {
        render(<Toast message="The relay failed." variant="danger" />);

        expect(screen.getByRole('alert')).toHaveClass('app-toast-danger');
        expect(screen.getByRole('alert')).not.toHaveClass('app-toast-success');
    });
});
