import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';

import SecretField from './SecretField';

const field = (props: Partial<Parameters<typeof SecretField>[0]> = {}) => (
    <SecretField label="SRT Publisher" value="srt://relay:9000?streamid=live_secret" masked="srt://relay:9000?streamid=live_••••" {...props} />
);

describe('SecretField', () => {
    it('shows the masked value by default', () => {
        render(field());

        expect(screen.getByText('srt://relay:9000?streamid=live_••••')).toHaveClass('masked');
        expect(screen.queryByText(/live_secret/)).toBeNull();
    });

    it('reveals and hides the value', async () => {
        const user = userEvent.setup();
        render(field());

        await user.click(screen.getByRole('button', {name: 'Reveal value'}));
        expect(screen.getByText('srt://relay:9000?streamid=live_secret')).not.toHaveClass('masked');

        await user.click(screen.getByRole('button', {name: 'Hide value'}));
        expect(screen.queryByText(/live_secret/)).toBeNull();
    });

    it('copies the real value without revealing it', async () => {
        const user = userEvent.setup();
        render(field());

        await user.click(screen.getByRole('button', {name: 'Copy to clipboard'}));

        expect(await navigator.clipboard.readText()).toBe('srt://relay:9000?streamid=live_secret');
        expect(screen.queryByText(/live_secret/)).toBeNull();
    });

    it('renders a config snippet as a code block', () => {
        render(field({multiline: true}));

        expect(screen.getByText('srt://relay:9000?streamid=live_••••').tagName).toBe('PRE');
    });

    it('renders extra actions in the box', () => {
        render(field({actions: <button type="button">Set up in</button>}));

        expect(screen.getByRole('button', {name: 'Set up in'})).toBeInTheDocument();
    });
});
