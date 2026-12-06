import tsconfigPaths from 'vite-tsconfig-paths';
import {defineConfig} from 'vitest/config';

export default defineConfig({
    plugins: [tsconfigPaths()],
    // Same as vite.config.ts: linked plugins keep their src/plugins/installed/ path.
    resolve: {preserveSymlinks: true},
    test: {
        environment: 'jsdom',
        // Test values for env.server.ts, which throws on missing variables.
        env: {
            UI_PASSWORD_HASH: '$2a$04$test.test.test.test.test.test.test.test.test.test.te',
            SESSION_SECRET: 'test',
            RELAY_API_URL: 'http://relay.test:8081',
            RELAY_API_KEY: 'test',
            RELAY_STATS_URL: 'http://relay.test:8080'
        },
        setupFiles: ['./src/test/setup.ts'],
        include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs', 'server/**/*.test.mjs']
    }
});
