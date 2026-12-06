import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {createRoutesStub} from 'react-router';
import {afterEach, describe, expect, it, vi} from 'vitest';

import StreamSettings from './StreamSettings';

const renderSettings = (props: {name?: string; busy?: boolean} = {}) => {
    const submitted: FormData[] = [];
    const Stub = createRoutesStub([
        {
            path: '/streams/*',
            Component: () => (
                <StreamSettings name="Main studio" busy={false} selfAction="/streams/live_a" {...props} />
            ),
            action: async ({request}) => {
                submitted.push(await request.formData());
                return {ok: true};
            }
        }
    ]);
    render(<Stub initialEntries={['/streams/live_a']} />);
    return submitted;
};

afterEach(() => vi.restoreAllMocks());

describe('StreamSettings', () => {
    it('renames the stream', async () => {
        const user = userEvent.setup();
        const submitted = renderSettings();
        const field = await screen.findByRole('textbox', {name: 'Name'});

        await user.clear(field);
        await user.type(field, 'Backup feed');
        await user.click(screen.getByRole('button', {name: 'Save name'}));

        await waitFor(() => expect(submitted).toHaveLength(1));
        expect(Object.fromEntries(submitted[0])).toEqual({intent: 'rename', name: 'Backup feed'});
    });

    it('requires a name', async () => {
        renderSettings();

        expect(await screen.findByRole('textbox', {name: 'Name'})).toBeRequired();
    });

    it('deletes the stream after confirmation', async () => {
        const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
        const submitted = renderSettings();

        await userEvent.click(await screen.findByRole('button', {name: 'Delete stream'}));

        expect(confirm).toHaveBeenCalledWith(
            'Delete stream "Main studio"? This disconnects the publisher and all viewers.'
        );
        await waitFor(() => expect(submitted).toHaveLength(1));
        expect(submitted[0].get('intent')).toBe('delete');
    });

    it('keeps the stream when the deletion is not confirmed', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(false);
        const submitted = renderSettings();

        await userEvent.click(await screen.findByRole('button', {name: 'Delete stream'}));

        expect(submitted).toHaveLength(0);
    });

    it('disables both actions while busy', async () => {
        renderSettings({busy: true});

        expect(await screen.findByRole('button', {name: 'Save name'})).toBeDisabled();
        expect(screen.getByRole('button', {name: 'Delete stream'})).toBeDisabled();
    });
});
