import {expect, test} from '@playwright/test';

import {PASSWORD, SESSION_FILE} from './config.ts';

test('sign in once and keep the session', async ({page}) => {
    await page.goto('/login');
    await page.getByLabel('Password').fill(PASSWORD);
    await page.getByRole('button', {name: 'Sign in'}).click();
    await expect(page).toHaveURL('/streams');
    await page.context().storageState({path: SESSION_FILE});
});
