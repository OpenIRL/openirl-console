import {expect, test} from './fixtures.ts';
import {LIVE_STREAM, OFFLINE_STREAM} from './seed.ts';

const pages = [
    '/streams',
    `/streams/${LIVE_STREAM.ingestKey}`,
    `/streams/${OFFLINE_STREAM.ingestKey}`,
    '/system'
];

for (const path of pages) {
    test(`${path} hydrates without console errors`, async ({page}) => {
        const problems: string[] = [];
        page.on('console', (message) => {
            if (message.type() === 'error' || message.type() === 'warning') {
                problems.push(message.text());
            }
        });
        page.on('pageerror', (error) => problems.push(error.message));

        await page.goto(path);
        await page.waitForLoadState('networkidle');

        expect(problems).toEqual([]);
    });
}
