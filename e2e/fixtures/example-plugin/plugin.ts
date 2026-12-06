// A console plugin that uses every extension point of the plugin API, so the
// public E2E suite can prove them without any real plugin. The relay mock
// serves its routes under /api/v1/plugins/example/.
import type {PluginManifest} from '~/plugins/api';

export default {
    id: 'openirl.example',
    apiVersion: 1,
    summary: 'Exercises every console extension point in the E2E suite.',
    pages: [
        {path: 'example', file: 'ExamplePage.tsx', nav: {label: 'Example', icon: 'bi-puzzle', order: 100}}
    ]
} satisfies PluginManifest;
