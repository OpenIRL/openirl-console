import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';

import CopyField from './CopyField';

describe('CopyField', () => {
    it('shows the value with its label', () => {
        render(<CopyField label="Server" value="srt://relay.example:9000" />);

        expect(screen.getByText('Server')).toBeInTheDocument();
        expect(screen.getByText('srt://relay.example:9000')).toBeInTheDocument();
    });

    it('copies the value and confirms it', async () => {
        const user = userEvent.setup();
        render(<CopyField label="Server" value="srt://relay.example:9000" />);

        await user.click(screen.getByRole('button', {name: 'Copy to clipboard'}));

        expect(await navigator.clipboard.readText()).toBe('srt://relay.example:9000');
        expect(screen.getByRole('button', {name: 'Copy to clipboard'})).toHaveClass('text-success');
    });
});
