import {expect, test} from './fixtures.ts';
import {LIVE_STREAM, OFFLINE_STREAM} from './seed.ts';

const livePage = `/streams/${LIVE_STREAM.id}`;
const offlinePage = `/streams/${OFFLINE_STREAM.id}`;

test.beforeEach(({page}) => {
    page.on('dialog', (dialog) => dialog.accept());
});

test('shows masked publisher and player URLs that can be revealed', async ({page}) => {
    await page.goto(livePage);

    const publisher = page.locator('.secret-field', {hasText: 'SRT Publisher'});
    await expect(publisher).toContainText('srt://relay.example.test:9000?streamid=live_••••••••••••');
    await publisher.getByRole('button', {name: 'Reveal value'}).click();
    await expect(publisher).toContainText(`srt://relay.example.test:9000?streamid=${LIVE_STREAM.ingestKey}`);

    const player = page.locator('.secret-field', {hasText: 'SRT play URL'});
    await expect(player).toContainText('srt://relay.example.test:9001?streamid=play_••••••••••••');
    await expect(page.locator('.secret-field', {hasText: 'Stats URL (JSON)'})).toBeVisible();
});

test('shows live statistics of a live stream', async ({page}) => {
    await page.goto(livePage);

    await expect(page.getByText('Live statistics')).toBeVisible();
    await expect(page.getByText('Publisher is currently not streaming.')).toBeHidden();
});

test('renames the stream', async ({page}) => {
    await page.goto(livePage);

    await page.getByLabel('Name').fill('Main studio renamed');
    await page.getByRole('button', {name: 'Save name'}).click();

    await expect(page.getByRole('heading', {name: 'Main studio renamed'})).toBeVisible();
});

test('adds a player key', async ({page}) => {
    await page.goto(livePage);
    await expect(page.getByText('Players (1)')).toBeVisible();

    await page.getByLabel('Custom player key').fill('play_extra01');
    await page.getByRole('button', {name: 'Add player key'}).click();

    await expect(page.getByText('Players (2)')).toBeVisible();
    await expect(page.getByLabel('Custom player key')).toHaveValue('');
});

test('removes a player key', async ({page}) => {
    await page.goto(offlinePage);
    await expect(page.getByText('Players (2)')).toBeVisible();

    await page.getByRole('button', {name: 'Remove player key'}).first()
        .click();

    await expect(page.getByText('Players (1)')).toBeVisible();
});

test('keeps the last player key', async ({page, relay}) => {
    await page.goto(livePage);
    const dialogMessage = page.waitForEvent('dialog').then((dialog) => dialog.message());

    await page.getByRole('button', {name: 'Remove player key'}).click();

    expect(await dialogMessage).toBe('A stream needs at least one player key.');
    await expect(page.getByText('Players (1)')).toBeVisible();
    expect(await relay.writes()).toEqual([]);
});

test('deletes the stream', async ({page}) => {
    await page.goto(offlinePage);

    await page.getByRole('button', {name: 'Delete stream'}).click();

    await expect(page).toHaveURL('/streams');
    await expect(page.getByRole('row', {name: new RegExp(OFFLINE_STREAM.name)})).toBeHidden();
});

test('sends an old link with the ingest key to the stream id', async ({page, request}) => {
    const response = await request.get(`/streams/${LIVE_STREAM.ingestKey}`, {maxRedirects: 0});

    expect(response.status()).toBe(301);
    expect(response.headers().location).toBe(`/streams/${LIVE_STREAM.id}`);

    await page.goto(`/streams/${LIVE_STREAM.ingestKey}`);
    await expect(page).toHaveURL(`/streams/${LIVE_STREAM.id}`);
    await expect(page.getByRole('heading', {name: LIVE_STREAM.name})).toBeVisible();
});

test('answers 404 for an unknown stream id', async ({page}) => {
    const response = await page.goto('/streams/999');

    expect(response?.status()).toBe(404);
});

test('answers 404 for an unknown stream', async ({page}) => {
    const response = await page.goto('/streams/live_unknown');

    expect(response?.status()).toBe(404);
});
