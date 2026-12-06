import {defineServerPlugin} from '~/plugins/api';
import {relayPlugin} from '~/plugins/relayPlugin.server';

import manifest from './plugin';
import type {ExampleStreamData} from './types';

const relay = relayPlugin(manifest.id);

export default defineServerPlugin<ExampleStreamData>({
    streamDetail: {
        loader: ({streamId}) => relay.get<ExampleStreamData>(`/streams/${streamId}`),
        intents: {
            'example-ping': async ({streamId}) => {
                await relay.post(`/streams/${streamId}`);
            }
        }
    }
});
