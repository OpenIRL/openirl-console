import {defineServerPlugin} from '~/plugins/api';
import {encodeKeyPath, relayPlugin} from '~/plugins/relayPlugin.server';

import manifest from './plugin';
import type {ExampleStreamData} from './types';

const relay = relayPlugin(manifest.id);

export default defineServerPlugin<ExampleStreamData>({
    streamDetail: {
        loader: ({ingestKey}) => relay.get<ExampleStreamData>(`/streams/${encodeKeyPath(ingestKey)}`),
        intents: {
            'example-ping': async ({ingestKey}) => {
                await relay.post(`/streams/${encodeKeyPath(ingestKey)}`);
            }
        }
    }
});
