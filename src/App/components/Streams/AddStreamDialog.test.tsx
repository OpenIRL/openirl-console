import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {createRoutesStub} from 'react-router';
import {describe, expect, it, vi} from 'vitest';

import AddStreamDialog from './AddStreamDialog';

const renderDialog = (result: object) => {
    const submitted: FormData[] = [];
    const onClose = vi.fn();
    const Stub = createRoutesStub([
        {
            path: '/streams',
            children: [
                {
                    index: true,
                    Component: () => (
                        <AddStreamDialog open={true} onClose={onClose} />
                    ),
                    action: async ({request}) => {
                        submitted.push(await request.formData());
                        return result;
                    }
                }
            ]
        }
    ]);
    render(<Stub initialEntries={['/streams']} />);
    return {submitted, onClose};
};

// The labels are not tied to their inputs, so the fields are found by placeholder.
describe('AddStreamDialog', () => {
    it('creates a stream and closes', async () => {
        const user = userEvent.setup();
        const {submitted, onClose} = renderDialog({ok: true, created: 'live_new'});

        await user.type(await screen.findByPlaceholderText('e.g., Main studio feed'), 'Main studio');
        await user.type(screen.getByPlaceholderText('play_… (leave empty to auto-generate)'), 'play_custom');
        await user.click(screen.getByRole('button', {name: 'Add stream'}));

        await waitFor(() => expect(onClose).toHaveBeenCalled());
        expect(Object.fromEntries(submitted[0])).toEqual({
            intent: 'create',
            name: 'Main studio',
            ingest_key: '',
            egress_key: 'play_custom'
        });
    });

    it("stays open and shows the relay's error", async () => {
        const user = userEvent.setup();
        const {onClose} = renderDialog({error: 'key in use'});

        await user.type(await screen.findByPlaceholderText('e.g., Main studio feed'), 'Main studio');
        await user.click(screen.getByRole('button', {name: 'Add stream'}));

        expect(await screen.findByText('key in use')).toBeInTheDocument();
        expect(onClose).not.toHaveBeenCalled();
    });

    it('closes on cancel', async () => {
        const {onClose} = renderDialog({ok: true});

        await userEvent.click(await screen.findByRole('button', {name: 'Cancel'}));

        expect(onClose).toHaveBeenCalled();
    });
});
