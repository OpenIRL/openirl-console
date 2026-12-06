// Runs in the project "no-js": the pages must render on the server and the
// plain forms must work without JavaScript.
import {PASSWORD} from './config.ts';
import {expect, test} from './fixtures.ts';
import {LIVE_STREAM, OFFLINE_STREAM} from './seed.ts';

const livePage = `/streams/${LIVE_STREAM.ingestKey}`;
const offlinePage = `/streams/${OFFLINE_STREAM.ingestKey}`;

test.describe('without a session', () => {
    test.use({storageState: {cookies: [], origins: []}});

    test('signs in', async ({page}) => {
        await page.goto('/login');
        await page.getByLabel('Password').fill(PASSWORD);
        await page.getByRole('button', {name: 'Sign in'}).click();

        await expect(page).toHaveURL('/streams');
        await expect(page.getByText(LIVE_STREAM.name)).toBeVisible();
    });
});

test('renders the stream list', async ({page}) => {
    await page.goto('/streams');

    await expect(page.getByRole('row', {name: new RegExp(LIVE_STREAM.name)})).toBeVisible();
    await expect(page.getByRole('row', {name: new RegExp(OFFLINE_STREAM.name)})).toBeVisible();
});

test('renders the stream detail', async ({page}) => {
    await page.goto(livePage);

    await expect(page.getByRole('heading', {name: LIVE_STREAM.name})).toBeVisible();
    await expect(page.getByText('Live statistics')).toBeVisible();
    await expect(page.locator('.secret-field', {hasText: 'SRT Publisher'})).toContainText(
        'srt://relay.example.test:9000?streamid=live_••••••••••••'
    );
});

test('renders the system page', async ({page}) => {
    await page.goto('/system');
    await expect(page.getByText('E2E Customer')).toBeVisible();
});

test('renames a stream', async ({page}) => {
    await page.goto(livePage);

    await page.getByLabel('Name').fill('Renamed without JS');
    await page.getByRole('button', {name: 'Save name'}).click();

    await page.goto(livePage);
    await expect(page.getByRole('heading', {name: 'Renamed without JS'})).toBeVisible();
});

test('adds and removes player keys', async ({page}) => {
    await page.goto(livePage);

    await page.getByLabel('Custom player key').fill('play_nojs01');
    await page.getByRole('button', {name: 'Add player key'}).click();
    await page.goto(livePage);
    await expect(page.getByText('Players (2)')).toBeVisible();

    await page.getByRole('button', {name: 'Remove player key'}).last()
        .click();
    await page.goto(livePage);
    await expect(page.getByText('Players (1)')).toBeVisible();
});

test('deletes a stream', async ({page}) => {
    await page.goto(offlinePage);

    await page.getByRole('button', {name: 'Delete stream'}).click();

    await expect(page).toHaveURL('/streams');
    await expect(page.getByRole('row', {name: new RegExp(OFFLINE_STREAM.name)})).toBeHidden();
});

test.describe('with its own session', () => {
    test.use({storageState: {cookies: [], origins: []}});

    test('signs out', async ({page}) => {
        await page.goto('/login');
        await page.getByLabel('Password').fill(PASSWORD);
        await page.getByRole('button', {name: 'Sign in'}).click();
        await expect(page).toHaveURL('/streams');

        await page.getByRole('button', {name: 'Sign out'}).click();

        await expect(page).toHaveURL('/login');
    });
});
