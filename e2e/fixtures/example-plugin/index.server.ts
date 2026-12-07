import {defineServerPlugin} from '~/plugins/api';
import {relayPlugin} from '~/plugins/relayPlugin.server';

import manifest from './plugin';
import type {ExampleListData, ExamplePingResult, ExampleStreamData} from './types';

const relay = relayPlugin(manifest.id);

export default defineServerPlugin<ExampleStreamData, ExampleListData>({
    streamDetail: {
        loader: ({streamId}) => relay.get<ExampleStreamData>(`/streams/${streamId}`),
        intents: {
            'example-ping': async ({streamId}) => {
                const {pings} = await relay.post<ExampleStreamData>(`/streams/${streamId}`);
                const data: ExamplePingResult = {pinged: pings};
                return {data, notice: `Ping ${pings} sent.`};
            }
        }
    },
    streamList: {
        loader: () => relay.get<ExampleListData>('/streams')
    }
});
