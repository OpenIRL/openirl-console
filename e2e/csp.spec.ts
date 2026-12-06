// The Content-Security-Policy: every document carries it, and nothing the
// pages do breaks it — QR codes, charts and the clipboard included.
import type {Page} from '@playwright/test';

import {expect, test} from './fixtures.ts';
import {LIVE_STREAM, OFFLINE_STREAM} from './seed.ts';

const expectPolicy = (policy: string | undefined) => {
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("connect-src 'self'");
};

/** Collects the CSP violations of every document the page loads. */
async function watchViolations(page: Page) {
    await page.addInitScript(() => {
        const violations: string[] = [];
        Object.assign(window, {cspViolations: violations});
        document.addEventListener('securitypolicyviolation', (event) => {
            violations.push(`${event.violatedDirective} ${event.blockedURI}`);
        });
    });
    return () => page.evaluate(() => (window as unknown as {cspViolations: string[]}).cspViolations);
}

for (const [path, status] of [
    ['/streams', 200],
    [`/streams/${LIVE_STREAM.ingestKey}`, 200],
    [`/streams/${OFFLINE_STREAM.ingestKey}`, 200],
    ['/system', 200],
    ['/streams/live_unknown', 404]
] as const) {
    test(`${path} carries the CSP`, async ({request}) => {
        const response = await request.get(path, {maxRedirects: 0});

        expect(response.status()).toBe(status);
        expectPolicy(response.headers()['content-security-policy']);
    });
}

test.describe('without a session', () => {
    test.use({storageState: {cookies: [], origins: []}});

    test('/login carries the CSP', async ({request}) => {
        const response = await request.get('/login');

        expect(response.status()).toBe(200);
        expectPolicy(response.headers()['content-security-policy']);
    });
});

test('a live stream page, its QR codes and the clipboard break no policy', async ({context, page}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const violations = await watchViolations(page);

    await page.goto(`/streams/${LIVE_STREAM.ingestKey}`);
    await expect(page.getByRole('heading', {name: LIVE_STREAM.name})).toBeVisible();
    await page.getByRole('button', {name: 'Moblin'}).click();
    await expect(page.getByRole('dialog').locator('svg')
        .first()).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByRole('button', {name: 'Copy to clipboard'}).first()
        .click();

    expect(await violations()).toEqual([]);
});

for (const path of ['/streams', '/system']) {
    test(`${path} breaks no policy`, async ({page}) => {
        const violations = await watchViolations(page);

        await page.goto(path);
        await page.waitForLoadState('networkidle');

        expect(await violations()).toEqual([]);
    });
}
