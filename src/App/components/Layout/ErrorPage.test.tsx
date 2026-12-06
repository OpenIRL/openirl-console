import {render, screen} from '@testing-library/react';
import {createRoutesStub, data} from 'react-router';
import {describe, expect, it, vi} from 'vitest';

import ErrorPage from './ErrorPage';

const renderFailing = (fail: () => never) => {
    const Stub = createRoutesStub([
        {path: '/', Component: () => null, loader: fail, ErrorBoundary: ErrorPage},
        {path: '/streams', Component: () => (
            <h1>Streams</h1>
        )}
    ]);
    return render(<Stub initialEntries={['/']} />);
};

describe('ErrorPage', () => {
    it('explains a missing page and links back to the streams', async () => {
        renderFailing(() => {
            throw data('stream live_secret not found', {status: 404});
        });

        expect(await screen.findByRole('heading', {name: 'Not found'})).toBeInTheDocument();
        expect(screen.getByRole('link', {name: 'Back to streams'})).toHaveAttribute('href', '/streams');
        expect(document.body).not.toHaveTextContent('live_secret');
    });

    it('shows a general message for other errors, never the error itself', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        renderFailing(() => {
            throw new Error('relay answered with live_secret');
        });

        expect(await screen.findByRole('heading', {name: 'Something went wrong'})).toBeInTheDocument();
        expect(document.body).not.toHaveTextContent('live_secret');
    });

    it('names the status of other error responses', async () => {
        renderFailing(() => {
            throw data('relay down', {status: 503});
        });

        expect(await screen.findByRole('heading', {name: 'Something went wrong'})).toBeInTheDocument();
        expect(screen.getByText(/503/)).toBeInTheDocument();
        expect(document.body).not.toHaveTextContent('relay down');
    });
});
