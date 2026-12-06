import {defineConfig} from '@playwright/test';
import bcrypt from 'bcryptjs';

import {
    CONSOLE_PORT,
    CONSOLE_URL,
    PASSWORD,
    RELAY_PORT,
    RELAY_URL,
    SESSION_FILE
} from './e2e/config.ts';
import {RELAY_KEY} from './e2e/seed.ts';

export default defineConfig({
    testDir: './e2e',
    fullyParallel: false,
    workers: 1,
    forbidOnly: !!process.env.CI,
    retries: 0,
    reporter: process.env.CI ? [['list'], ['html', {open: 'never'}]] : 'list',
    use: {
        baseURL: CONSOLE_URL,
        trace: 'retain-on-failure',
        // The browser sits elsewhere than the server (TZ below): UTC+14 moves
        // even the date, so anything formatted in the server's time zone or
        // locale fails the hydration checks, as it would for real users.
        locale: 'de-DE',
        timezoneId: 'Pacific/Kiritimati'
    },
    projects: [
        {name: 'setup', testMatch: /auth\.setup\.ts/},
        {
            name: 'js',
            dependencies: ['setup'],
            testIgnore: /\.ssr\.spec\.ts/,
            use: {storageState: SESSION_FILE}
        },
        {
            name: 'no-js',
            dependencies: ['setup'],
            testMatch: /\.ssr\.spec\.ts/,
            use: {storageState: SESSION_FILE, javaScriptEnabled: false}
        }
    ],
    webServer: [
        {
            command: 'node e2e/relay-mock.ts',
            url: `${RELAY_URL}/__writes`,
            env: {PORT: String(RELAY_PORT)},
            reuseExistingServer: false
        },
        {
            command: 'npm run build && npm start',
            url: `${CONSOLE_URL}/login`,
            timeout: 180_000,
            reuseExistingServer: false,
            env: {
                PORT: String(CONSOLE_PORT),
                NODE_ENV: 'production',
                TZ: 'UTC',
                // eslint-disable-next-line import-x/no-named-as-default-member -- bcryptjs is CommonJS; Node sees no named exports
                UI_PASSWORD_HASH: bcrypt.hashSync(PASSWORD, 4),
                SESSION_SECRET: 'e2e-session-secret',
                RELAY_API_URL: RELAY_URL,
                RELAY_API_KEY: RELAY_KEY,
                RELAY_STATS_URL: RELAY_URL,
                RELAY_STATS_PUBLIC_URL: 'https://stats.example.test'
            }
        }
    ]
});
