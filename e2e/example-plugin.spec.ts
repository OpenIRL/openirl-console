// The console plugin API, exercised by e2e/fixtures/example-plugin. Runs only
// in a build with that plugin linked (npm run test:e2e:example).
import {expect, test} from './fixtures.ts';
import {DEFAULT_PLUGINS, EXAMPLE_GREETING, LIVE_STREAM, OFFLINE_STREAM} from './seed.ts';

test.skip(!process.env.E2E_EXAMPLE_PLUGIN, 'needs the example plugin linked into the build');

const livePage = `/streams/${LIVE_STREAM.id}`;

test.describe('while the relay has the plugin loaded', () => {
    test.use({plugins: [...DEFAULT_PLUGINS, 'example']});

    test("adds its page to the sidebar, after the console's plugin pages", async ({page}) => {
        await page.goto('/streams');

        const links = page.locator('.sidebar nav a');
        await expect(links).toHaveText(['Streams', 'Example', 'System & License']);
        await expect(page.getByRole('link', {name: 'Example'}).locator('i')).toHaveClass('bi bi-puzzle');
    });

    test('serves its page with data from its relay route', async ({page}) => {
        await page.goto('/example');

        await expect(page.getByRole('heading', {name: 'Example plugin'})).toBeVisible();
        await expect(page.getByText(EXAMPLE_GREETING)).toBeVisible();
    });

    test('adds a section and a live-stats action to the stream detail page', async ({page, relay}) => {
        await page.goto(livePage);
        const section = page.getByTestId('example-section');
        await expect(section).toContainText('Pings: 0');

        await page.getByRole('button', {name: 'Ping'}).click();

        await expect(section).toContainText('Pings: 1');
        expect(await relay.writes()).toEqual([`POST /api/v1/plugins/example/streams/${LIVE_STREAM.id}`]);
    });

    test("shows what its intent handed back next to the stream's name", async ({page}) => {
        await page.goto(livePage);
        await expect(page.getByTestId('example-header-status')).toBeHidden();

        await page.getByRole('button', {name: 'Ping'}).click();

        await expect(page.getByRole('heading', {level: 1})).toContainText('Ping 1 sent');
    });

    test('shows its notice as a toast that goes away on its own', async ({page}) => {
        await page.goto(livePage);
        await page.getByRole('button', {name: 'Ping'}).click();

        const toast = page.getByRole('status').filter({hasText: 'Ping 1 sent.'});
        await expect(toast).toBeVisible();
        await expect(toast).toBeHidden({timeout: 10_000});
    });

    test('adds a status to every player, with the key id instead of the key', async ({page}) => {
        await page.goto(`/streams/${OFFLINE_STREAM.id}`);

        const statuses = page.getByTestId('example-player-status');
        await expect(statuses).toHaveCount(2);
        await expect(statuses.first()).toContainText(/Example sees player 1 as key #\d+/);
        await expect(statuses.nth(1)).toContainText(/Example sees player 2 as key #\d+/);
    });

    test('adds a panel to the live statistics card, under its tiles', async ({page}) => {
        await page.goto(livePage);

        const card = page.locator('.card', {has: page.getByText('Live statistics', {exact: true})});
        await expect(card.getByTestId('example-live-stats-panel')).toHaveText('Example live-stats-panel');
        await expect(card.locator('.stats-grid + [data-testid="example-live-stats-panel"]')).toHaveCount(1);
    });

    test('adds an action and a panel to the publisher card and to every player', async ({page}) => {
        await page.goto(`/streams/${OFFLINE_STREAM.id}`);

        const publisher = page.locator('.card', {has: page.getByText('Publisher', {exact: true})});
        await expect(publisher.getByTestId('example-publisher-action')).toHaveText('Example publisher-action');
        await expect(publisher.getByTestId('example-publisher-panel')).toHaveText('Example publisher-panel');
        const second = page.locator('.player-block').nth(1);
        await expect(second.locator('.player-actions').getByTestId('example-player-action')).toHaveText(
            'Example player-action of player 2'
        );
        await expect(second.getByTestId('example-player-panel')).toHaveText('Example player-panel of player 2');
    });

    test('adds a status to the stream list from its list data', async ({page}) => {
        await page.goto(livePage);
        await page.getByRole('button', {name: 'Ping'}).click();
        await expect(page.getByTestId('example-section')).toContainText('Pings: 1');

        await page.goto('/streams');

        const row = page.getByRole('row', {name: new RegExp(LIVE_STREAM.name)});
        await expect(row.getByTestId('example-list-status')).toHaveText('1 ping');
        await expect(page.getByTestId('example-list-status')).toHaveCount(1);
    });

    test('hides the live-stats action while the stream is offline', async ({page}) => {
        await page.goto(`/streams/${OFFLINE_STREAM.id}`);

        await expect(page.getByTestId('example-section')).toContainText('Pings: 0');
        await expect(page.getByRole('button', {name: 'Ping'})).toBeHidden();
    });
});

test.describe('while the relay does not have the plugin loaded', () => {
    test('shows neither its nav entry nor its stream detail parts', async ({page}) => {
        await page.goto(livePage);

        await expect(page.getByText('Live statistics')).toBeVisible();
        await expect(page.getByRole('link', {name: 'Example'})).toBeHidden();
        await expect(page.getByTestId('example-section')).toBeHidden();
        await expect(page.getByRole('button', {name: 'Ping'})).toBeHidden();
        await expect(page.getByTestId('example-player-status')).toHaveCount(0);
        await expect(page.getByTestId(/^example-(publisher|player)-/)).toHaveCount(0);
    });

    test('still guards and serves its page, which reports the plugin as missing', async ({page}) => {
        await page.goto('/example');

        await expect(page.getByText('The example plugin is not loaded on this relay.')).toBeVisible();
    });
});
