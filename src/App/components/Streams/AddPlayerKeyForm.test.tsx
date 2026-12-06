import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {createRoutesStub} from 'react-router';
import {describe, expect, it} from 'vitest';

import AddPlayerKeyForm from './AddPlayerKeyForm';

const renderForm = (result: object) => {
    const submitted: FormData[] = [];
    const Stub = createRoutesStub([
        {
            path: '/streams/*',
            Component: () => (
                <AddPlayerKeyForm selfAction="/streams/live_a" />
            ),
            action: async ({request}) => {
                submitted.push(await request.formData());
                return result;
            }
        }
    ]);
    render(<Stub initialEntries={['/streams/live_a']} />);
    return submitted;
};

describe('AddPlayerKeyForm', () => {
    it('adds a custom key and clears the field once accepted', async () => {
        const user = userEvent.setup();
        const submitted = renderForm({ok: true});
        const field = await screen.findByRole('textbox', {name: 'Custom player key'});

        await user.type(field, 'play_custom');
        await user.click(screen.getByRole('button', {name: 'Add player key'}));

        await waitFor(() => expect(field).toHaveValue(''));
        expect(Object.fromEntries(submitted[0])).toEqual({intent: 'add-egress', egress_key: 'play_custom'});
    });

    it('keeps the key when the relay rejects it', async () => {
        const user = userEvent.setup();
        const submitted = renderForm({error: 'key in use'});
        const field = await screen.findByRole('textbox', {name: 'Custom player key'});

        await user.type(field, 'play_taken');
        await user.click(screen.getByRole('button', {name: 'Add player key'}));

        await waitFor(() => expect(submitted).toHaveLength(1));
        await waitFor(() => expect(screen.getByRole('button', {name: 'Add player key'})).toBeEnabled());
        expect(field).toHaveValue('play_taken');
    });
});
