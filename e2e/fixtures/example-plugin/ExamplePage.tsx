import type {FC} from 'react';

import {relayPlugin} from '~/plugins/relayPlugin.server';
import {StatusPill} from '~/plugins/ui';

import type {Route} from './+types/ExamplePage';
import manifest from './plugin';

export async function loader() {
    const greeting = await relayPlugin(manifest.id)
        .get<{greeting: string}>('/greeting')
        .then((body) => body.greeting)
        .catch(() => null);
    return {greeting};
}

const ExamplePage: FC<Route.ComponentProps> = ({loaderData}) => (
    <>
        <div className="page-head">
            <h1>Example plugin</h1>
            <StatusPill live={loaderData.greeting !== null} />
        </div>
        <p>{loaderData.greeting ?? 'The example plugin is not loaded on this relay.'}</p>
    </>
);

export default ExamplePage;
