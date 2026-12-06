import {render, screen} from '@testing-library/react';
import {createRoutesStub} from 'react-router';
import {describe, expect, it} from 'vitest';

import LoginPage from './LoginPage';

describe('LoginPage', () => {
    it('is headed by the product name, with the wordmark', async () => {
        const Stub = createRoutesStub([{path: '/login', Component: LoginPage as never}]);
        render(<Stub initialEntries={['/login']} />);

        expect(await screen.findByRole('heading', {level: 1, name: 'OpenIRL Console'})).toBeInTheDocument();
    });
});
