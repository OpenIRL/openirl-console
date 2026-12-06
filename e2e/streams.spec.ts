import {RELAY_URL} from './config.ts';
import {expect, test} from './fixtures.ts';
import {LIVE_STREAM, OFFLINE_STREAM, RELAY_KEY} from './seed.ts';

test('lists the streams and opens one', async ({page}) => {
    await page.goto('/streams');

    await expect(page.getByRole('row', {name: new RegExp(LIVE_STREAM.name)})).toBeVisible();
    await expect(page.getByRole('row', {name: new RegExp(OFFLINE_STREAM.name)})).toBeVisible();

    await page.getByText(LIVE_STREAM.name).click();
    await expect(page).toHaveURL(`/streams/${LIVE_STREAM.id}`);
});

test('creates a stream with generated keys', async ({page}) => {
    await page.goto('/streams');
    await page.getByRole('button', {name: 'Add stream'}).first()
        .click();

    const dialog = page.getByRole('dialog');
    await dialog.locator('[name="name"]').fill('Studio B');
    await dialog.getByRole('button', {name: 'Add stream'}).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByRole('row', {name: /Studio B/})).toBeVisible();
});

test('creates a stream with custom keys', async ({page, request}) => {
    await page.goto('/streams');
    await page.getByRole('button', {name: 'Add stream'}).first()
        .click();

    const dialog = page.getByRole('dialog');
    await dialog.locator('[name="name"]').fill('Custom keys');
    await dialog.locator('[name="ingest_key"]').fill('live_custom01');
    await dialog.locator('[name="egress_key"]').fill('play_custom01');
    await dialog.getByRole('button', {name: 'Add stream'}).click();
    await expect(dialog).toBeHidden();

    const streams = await request.get(`${RELAY_URL}/api/v1/streams`, {
        headers: {Authorization: `Bearer ${RELAY_KEY}`}
    });
    expect(await streams.json()).toContainEqual(expect.objectContaining({
        name: 'Custom keys',
        ingest_key: 'live_custom01',
        egress_keys: ['play_custom01']
    }));
});

test('shows an alert when the relay rejects the stream', async ({page}) => {
    await page.goto('/streams');
    await page.getByRole('button', {name: 'Add stream'}).first()
        .click();

    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('alert')).toHaveCount(1);
    await dialog.locator('[name="name"]').fill('Duplicate');
    await dialog.locator('[name="ingest_key"]').fill(LIVE_STREAM.ingestKey);
    await dialog.getByRole('button', {name: 'Add stream'}).click();

    // The dialog always shows one info alert about key generation; the error is the second.
    await expect(dialog.getByRole('alert')).toHaveCount(2);
    await expect(dialog).toBeVisible();
});
