// Every test starts from the relay seed. A spec picks the loaded plugins with
// test.use({ plugins: [...] }); `relay.writes()` lists the write requests the
// relay received during the test.
import {test as base} from '@playwright/test';

import {RELAY_URL} from './config.ts';
import {DEFAULT_PLUGINS} from './seed.ts';

type Relay = {writes: () => Promise<string[]>};

export const test = base.extend<{plugins: string[]; relay: Relay}>({
    plugins: [DEFAULT_PLUGINS, {option: true}],
    relay: [
        async ({plugins, request}, use) => {
            const reset = await request.post(`${RELAY_URL}/__reset`, {data: {plugins}});
            if (!reset.ok()) {
                throw new Error(`relay mock reset failed: ${await reset.text()}`);
            }
            await use({
                writes: async () => (await request.get(`${RELAY_URL}/__writes`)).json() as Promise<string[]>
            });
        },
        {auto: true}
    ]
});

export {expect} from '@playwright/test';
