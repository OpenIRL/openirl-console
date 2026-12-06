import {configs} from '@servusrene/eslint-config';

export default [
    {
        ignores: [
            'build/**',
            '.react-router/**',
            'node_modules/**',
            // Generated reports and the plugin UI, which is linted in its own repository.
            'playwright-report/**',
            'test-results/**',
            'plugins-dist/**',
            'src/plugins/installed/**'
        ]
    },
    ...configs.recommended,
    ...configs.typescript,
    ...configs.react,
    {
        rules: {
            // The shared config's curly fix leaves trailing spaces behind.
            '@stylistic/no-trailing-spaces': 'warn',
            // The relay API speaks snake_case (ingest_key, egress_keys, …).
            'camelcase': ['warn', {properties: 'never'}]
        }
    }
];
