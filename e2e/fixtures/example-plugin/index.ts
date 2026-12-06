import {defineClientPlugin} from '~/plugins/api';

import ExamplePingButton from './ExamplePingButton';
import ExampleSection from './ExampleSection';
import type {ExampleStreamData} from './types';

export default defineClientPlugin<ExampleStreamData>({
    streamDetail: {section: ExampleSection, liveStatsAction: ExamplePingButton}
});
