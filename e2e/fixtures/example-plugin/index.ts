import {defineClientPlugin} from '~/plugins/api';

import ExampleHeaderStatus from './ExampleHeaderStatus';
import ExampleListStatus from './ExampleListStatus';
import ExamplePingButton from './ExamplePingButton';
import ExamplePlayerStatus from './ExamplePlayerStatus';
import ExampleSection from './ExampleSection';
import {marker} from './markers';
import type {ExampleListData, ExampleStreamData} from './types';

export default defineClientPlugin<ExampleStreamData, ExampleListData>({
    streamDetail: {
        section: ExampleSection,
        liveStatsAction: ExamplePingButton,
        liveStatsPanel: marker('live-stats-panel'),
        headerStatus: ExampleHeaderStatus,
        playerStatus: ExamplePlayerStatus,
        publisherAction: marker('publisher-action'),
        publisherPanel: marker('publisher-panel'),
        playerAction: marker('player-action'),
        playerPanel: marker('player-panel')
    },
    streamList: {status: ExampleListStatus}
});
