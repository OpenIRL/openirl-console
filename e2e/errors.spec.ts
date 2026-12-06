// The error pages: the console's own, with a way back, and nothing of the
// error itself.
import {expect, test} from './fixtures.ts';

for (const path of ['/streams/live_unknown', '/no-such-page']) {
    test(`${path} answers 404 with the console's error page`, async ({page}) => {
        const response = await page.goto(path);

        expect(response?.status()).toBe(404);
        await expect(page.getByRole('heading', {name: 'Not found'})).toBeVisible();
        await page.getByRole('link', {name: 'Back to streams'}).click();
        await expect(page).toHaveURL(/\/streams$/);
    });
}
