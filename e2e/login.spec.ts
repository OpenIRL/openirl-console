import {PASSWORD} from './config.ts';
import {expect, test} from './fixtures.ts';

test.describe('without a session', () => {
    test.use({storageState: {cookies: [], origins: []}});

    test('rejects a wrong password', async ({page}) => {
        await page.goto('/login');
        await page.getByLabel('Password').fill('not-the-password');
        await page.getByRole('button', {name: 'Sign in'}).click();

        await expect(page.getByRole('alert')).toBeVisible();
        await expect(page).toHaveURL('/login');
    });

    test('signs in and lands on the stream list', async ({page}) => {
        await page.goto('/login');
        await page.getByLabel('Password').fill(PASSWORD);
        await page.getByRole('button', {name: 'Sign in'}).click();

        await expect(page).toHaveURL('/streams');
        await expect(page.getByText('Main studio')).toBeVisible();
    });

    test('returns to the page that asked for the login', async ({page}) => {
        await page.goto('/system');
        await expect(page).toHaveURL('/login?to=%2Fsystem');

        await page.getByLabel('Password').fill(PASSWORD);
        await page.getByRole('button', {name: 'Sign in'}).click();

        await expect(page).toHaveURL('/system');
    });

    test('signs out and guards the pages again', async ({page}) => {
        await page.goto('/login');
        await page.getByLabel('Password').fill(PASSWORD);
        await page.getByRole('button', {name: 'Sign in'}).click();
        await expect(page).toHaveURL('/streams');

        await page.getByRole('button', {name: 'Sign out'}).click();
        await expect(page).toHaveURL('/login');

        await page.goto('/streams');
        await expect(page).toHaveURL('/login?to=%2Fstreams');
    });
});
