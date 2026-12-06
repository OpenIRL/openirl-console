import {expect, test} from './fixtures.ts';

test('shows the relay system and the license', async ({page}) => {
    await page.goto('/system');

    await expect(page.getByRole('heading', {name: 'System & License'})).toBeVisible();
    await expect(page.locator('.sidebar')).toContainText('9.9.9-e2e');
    await expect(page.getByText('E2E Customer')).toBeVisible();
    await expect(page.getByText('lic-e2e-0001')).toBeVisible();
});
