import {render, screen} from '@testing-library/react';
import {createRoutesStub} from 'react-router';
import {describe, expect, it} from 'vitest';

import AppSidebar from './AppSidebar';

const renderAt = (path: string, props: Partial<Parameters<typeof AppSidebar>[0]> = {}) => {
    const Stub = createRoutesStub([
        {
            path: '*',
            Component: () => (
                <AppSidebar version="9.9.9" reachable={true} pluginNav={[]} {...props} />
            )
        }
    ]);
    return render(<Stub initialEntries={[path]} />);
};

describe('AppSidebar', () => {
    it('shows the openirl wordmark and the product name', async () => {
        renderAt('/streams');

        expect(await screen.findByRole('img', {name: 'OpenIRL'})).toBeInTheDocument();
        expect(screen.getByText('Console')).toBeInTheDocument();
    });

    it('lists the console pages with the plugin pages between them', async () => {
        renderAt('/streams', {pluginNav: [{to: '/usage', label: 'Usage', icon: 'bi-graph-up'}]});

        const links = await screen.findAllByRole('link');
        expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
            ['Streams', '/streams'],
            ['Usage', '/usage'],
            ['System & License', '/system']
        ]);
    });

    it('marks the current page', async () => {
        renderAt('/system');

        expect(await screen.findByRole('link', {name: 'System & License'})).toHaveClass('active');
        expect(screen.getByRole('link', {name: 'Streams'})).not.toHaveClass('active');
    });

    it('shows the relay version while connected', async () => {
        renderAt('/streams');

        expect(await screen.findByText('Relay connected')).toBeInTheDocument();
        expect(screen.getByText('9.9.9')).toBeInTheDocument();
    });

    it('warns while the relay is unreachable', async () => {
        renderAt('/streams', {reachable: false, version: ''});

        expect(await screen.findByText('Relay unreachable')).toHaveClass('text-danger');
    });

    it('signs out with a post to /logout', async () => {
        renderAt('/streams');

        const button = await screen.findByRole('button', {name: 'Sign out'});
        expect(button.closest('form')).toHaveAttribute('method', 'post');
        expect(button.closest('form')).toHaveAttribute('action', '/logout');
    });
});
