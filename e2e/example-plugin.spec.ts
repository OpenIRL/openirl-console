// The console plugin API, exercised by e2e/fixtures/example-plugin. Runs only
// in a build with that plugin linked (npm run test:e2e:example).
import {expect, test} from './fixtures.ts';
import {DEFAULT_PLUGINS, EXAMPLE_GREETING, LIVE_STREAM, OFFLINE_STREAM} from './seed.ts';

test.skip(!process.env.E2E_EXAMPLE_PLUGIN, 'needs the example plugin linked into the build');

const livePage = `/streams/${LIVE_STREAM.ingestKey}`;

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
        expect(await relay.writes()).toEqual([`POST /api/v1/plugins/example/streams/${LIVE_STREAM.ingestKey}`]);
    });

    test('hides the live-stats action while the stream is offline', async ({page}) => {
        await page.goto(`/streams/${OFFLINE_STREAM.ingestKey}`);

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
    });

    test('still guards and serves its page, which reports the plugin as missing', async ({page}) => {
        await page.goto('/example');

        await expect(page.getByText('The example plugin is not loaded on this relay.')).toBeVisible();
    });
});
