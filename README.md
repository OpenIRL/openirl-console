# OpenIRL Console

OpenIRL Console is the web console for OpenIRL Relay. It manages streams and
player keys, shows connection URLs and live statistics, and helps set up
encoder and player apps. It is a React Router application in framework mode.
All calls to the relay happen on the server, so the browser never talks to the
relay and never sees the relay's API key.

## Features

- **Stream overview.** One row per stream with a live/idle indicator, viewer
  count and player-key count. The list refreshes every 5 seconds. Stream keys
  never appear on this page.
- **Stream management.** Create, rename and delete streams through the
  relay's `/api/v1/streams` API. Add or remove player (egress) keys. The relay
  generates keys (`live_…` / `play_…`) unless you supply your own.
- **Masked connection URLs.** Publisher URLs and per-key player URLs are built
  from the URL templates the relay advertises for each protocol. Keys are
  credentials, so they are masked by default. You can reveal them on demand.
  Copy works without revealing them.
- **App setup.** Per stream, *Set up in* Moblin or IRL Pro shows a QR code
  with a deep link that imports the publisher connection into the phone app.
  BELABOX gets the receiver settings as separate fields. Per player key, OBS
  gets the Media Source fields and NOALBS gets a `streamServers` entry for its
  `OpenIRL` server type.
- **Live statistics.** Bitrate, throughput, RTT, dropped packets, buffer,
  negotiated latency and uptime. The refresh interval is selectable (1, 5 or
  10 seconds) and stored in the browser. Bonded uplinks (SRTLA) get a
  per-connection breakdown with RTT, bitrate, throughput, jitter and uptime
  for each link.
- **System and license.** Relay version, edition, entitlements, usage, loaded
  plugins, and license and activation state.
- **Plugin UI.** Premium relay plugins bring their own pages and stream
  controls as console plugins (see [Plugins](#plugins)). They show only while
  the relay reports the plugin as loaded. This repository contains none of
  them.

API key management is not part of this console. The management API should
never be exposed publicly, and the console's own key comes from the
environment. Create additional keys against the relay directly if needed.

## Requirements

- OpenIRL Relay with stream ids (`/api/v1/streams/<id>`; the first Relay
  release after 2.0.1). The console uses the relay's `/api/v1` management API
  and its public `/stats/*` endpoints. The old SRT-Live-Server API is not
  supported.
- A relay that reports `url_template` for its advertised protocols. Against
  an older relay, no connection URLs are shown.
- Docker, or Node.js 22.22 or later (`engines` in `package.json`).

## Quick start

### Docker

Release images are published to `ghcr.io/openirl/openirl-console`, tagged
with the release version and `latest`. The official image includes the UI of
the premium relay plugins (see [CI and releases](#ci-and-releases)).

1. Generate a bcrypt hash of the console password:

   ```sh
   docker run --rm node:22-alpine sh -c \
     "npm i -s bcryptjs >/dev/null && node -e \"console.log(require('bcryptjs').hashSync(process.argv[1], 12))\" 'your-password'"
   ```

2. Create an environment file from the example and fill it in (see
   [Configuration](#configuration)):

   ```sh
   cp .env.example .env
   ```

   `docker run --env-file` passes values literally. Do not put quotes around
   values in this file. See [The password hash in `.env`](#the-password-hash-in-env).

3. Run the console. It must be able to reach the relay's management and
   stats listeners:

   ```sh
   docker run --rm -p 3000:3000 --env-file .env ghcr.io/openirl/openirl-console:latest
   ```

4. Open `http://localhost:3000` and log in with the password.

For production, run the console behind a reverse proxy that terminates TLS,
on an internal network shared with the relay. The relay repository contains
a `docker-compose.prod.yml` that runs the relay, this console and Traefik
this way.

### Docker Compose (development)

`docker-compose.yml` runs the React Router dev server with live reload in a
`node:22-alpine` container and mounts the working tree.

```sh
cp .env.example .env    # then fill in the values
docker compose up
```

The console is then available on `http://localhost:3000`. Compose reads `.env`
for variable substitution, so put the bcrypt hash in single quotes there (see
[The password hash in `.env`](#the-password-hash-in-env)). Without `.env`
values, the relay URLs default to `host.docker.internal`, which points to the
Docker host.

## Configuration

The console is configured with environment variables. They are read on the
server only and never reach the browser. See `.env.example` for a commented
template.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `UI_PASSWORD_HASH` | yes | none | bcrypt hash of the single console password. |
| `SESSION_SECRET` | yes | none | Secret for signing the session cookie, for example the output of `openssl rand -hex 32`. |
| `RELAY_API_URL` | no | `http://relay:8081` | Base URL of the relay's management listener. Keep it on an internal network. |
| `RELAY_API_KEY` | yes | none | Bearer key for the relay's management API. Create one with `/api/v1/keys` or use the bootstrap key from the relay's first-start log. |
| `RELAY_STATS_URL` | no | `http://relay:8080` | Base URL of the relay's public listener (`/stats/*`), as reachable from the console server. |
| `RELAY_STATS_PUBLIC_URL` | no | empty | Base URL of the stats endpoint as reachable by viewers and tools. Used for the per-player stats links. Empty hides the links. |
| `TRUSTED_PROXIES` | no | empty | Comma-separated IP addresses or CIDR networks of reverse proxies that reach the console from a public or Tailscale address, for example `198.51.100.7, 100.64.0.0/10`. Proxies on loopback and private addresses are trusted without it. See [Reverse proxy](#reverse-proxy). |
| `NODE_ENV` | no | `production` in the Docker image | When `production`, the session cookie is marked `Secure` and is only sent over HTTPS. |

Trailing slashes in the URL variables are removed. The defaults in
`docker-compose.yml` differ from the table above and point to
`host.docker.internal`.

Host and ports in the generated connection URLs come from the endpoint the
relay advertises. Set `RELAY_PUBLIC_HOST` on the relay, not on the console.
If it is not set, stream and key management still works, but no connection
URLs are shown.

The production server (`server.mjs`) listens on port 3000 unless
`PORT` is set.

### Reverse proxy

A reverse proxy on the same host or network needs no setting. The console
reads the scheme, host and client address from `X-Forwarded-*` headers only
when the connection comes from a loopback, link-local or private address,
which is where a proxy on the same host or Docker network connects from: Traefik in the Relay stack,
Coolify (Traefik or Caddy), or your own nginx. A browser that reaches the
console directly over the internet cannot choose its address or scheme with
these headers. `e2e/proxy/run.sh` tests these setups.

The proxy must pass the original `Host` (with the port, if it is not 443) and
set `X-Forwarded-Proto` and `X-Forwarded-For`. For nginx:

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $http_host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

A proxy that reaches the console from any other address, for example from
another server over the internet or over Tailscale (`100.64.0.0/10`), is not
trusted unless you list it in `TRUSTED_PROXIES`. Without that, logins through
it fail with 400: the console sees `http` while the browser sends an `https`
origin. List only addresses that belong to your proxies: a client connecting
from a listed address can set the headers itself.

### The password hash in `.env`

A bcrypt hash contains `$` characters (`$2a$12$...`). Each way of reading
`.env` treats them differently:

| Read by | How to write the value |
| --- | --- |
| `docker run --env-file .env` | Unquoted: `UI_PASSWORD_HASH=$2a$12$...` |
| `docker compose up` (substitution in `docker-compose.yml`) | Single quotes: `UI_PASSWORD_HASH='$2a$12$...'` |
| `npm run dev` (loaded by Vite) | Escape each `$`: `UI_PASSWORD_HASH=\$2a\$12\$...` |

Variables that are already set in the process environment take precedence
over `.env` in `npm run dev`. This is why the Compose setup works with single
quotes.

## Security model

- **Single password.** The console has one password. Its bcrypt hash is read
  from `UI_PASSWORD_HASH` and checked on the server.
- **Session cookie.** After login the console sets a signed, `httpOnly`,
  `SameSite=Lax` session cookie. It is `Secure` when `NODE_ENV=production`.
- **Session end.** The server rejects a session older than 12 hours, whatever
  the browser keeps. Logging out ends the session on the server, so a copy of
  the cookie stops working too. Changing the password or `SESSION_SECRET` ends
  every session. Logouts are kept in memory: after a restart, a copied cookie
  of a session that was logged out works again until its 12 hours are over.
- **Login rate limit.** After 5 failed attempts from one client address,
  further attempts are rejected for 15 minutes. After 100 failed attempts from
  all addresses together, every login is rejected for 15 minutes. The limits
  are kept in memory and reset when the process restarts. Behind a reverse
  proxy, the client address is the one the proxy saw (see
  [Reverse proxy](#reverse-proxy)).
- **Server-to-server relay access.** All relay calls run in route loaders and
  actions, authenticated with `RELAY_API_KEY`. There is no CORS, no API key in
  the client bundle and no key storage in the browser.
- **Masked keys.** Stream keys are masked in the UI by default and are only
  encoded into QR codes while the setup dialog is open.
- **Security headers.** The root route sets a Content Security Policy
  (`default-src 'self'`, `frame-ancestors 'none'`, `base-uri 'none'`),
  `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` and
  `Referrer-Policy: same-origin`.

Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## Development

Install dependencies and start the dev server:

```sh
npm install
npm run dev
```

The dev server needs the same environment variables as production (see
[Configuration](#configuration)). It loads them from `.env` in the project
root, or from the shell environment, which takes precedence. Escape the `$`
characters of the password hash in `.env` (see
[The password hash in `.env`](#the-password-hash-in-env)). The dev server
listens on port 5173.

Other scripts:

| Command | Description |
| --- | --- |
| `npm run typecheck` | Generate the route types and type-check the project with `tsc`. |
| `npm run lint` | ESLint with the shared `@servusrene/eslint-config`. `npm run lint -- --fix` applies the formatting. |
| `npm run test:unit` | Unit and component tests with Vitest and React Testing Library. |
| `npm run test:unit:watch` | The same in watch mode. |
| `npm run test:e2e` | End-to-end tests with Playwright against a built console and a mock relay. Run `npx playwright install chromium` once. |
| `npm run test:e2e:example` | The same suite with the example plugin linked in. |
| `npm run test:proxy` | Builds the image and runs it directly and behind nginx, Traefik and Caddy in Docker, checking logins, sessions and the login rate limit. Needs Docker and `openssl`. |
| `npm run check:plugin-free` | Fails if plugin-specific code is in `src/` or `e2e/` (see [Plugins](#plugins)). |
| `npm run check:client-bundle` | After a build: fails if `build/client/` holds a value of the server configuration, a default relay URL, server module code or a source map. |
| `npm run build` | Build the client and server bundles into `build/`. |
| `npm start` | Serve the production build with `server.mjs`. |

Build the Docker image locally. It contains no plugins:

```sh
docker build -t openirl-console:dev .
docker run --rm -p 3000:3000 --env-file .env openirl-console:dev
```

## Plugins

The console has a small plugin API (`src/plugins/`, version
`CONSOLE_PLUGIN_API_VERSION`). A console plugin is the UI of one relay plugin
and shows only while the relay reports that plugin as loaded
(`/api/v1/system`); the license check stays in the relay. Plugins are built in
at build time; there is no runtime loading.

A plugin is a directory with:

| File | Content |
|------|---------|
| `plugin.ts` | manifest: relay plugin `id`, `apiVersion`, `summary`, optional `pages` (path, route file, nav entry); plain data, `satisfies PluginManifest` |
| `index.server.ts` | `defineServerPlugin`: stream detail `loader` data and form `intents` (both get the stream as `{streamId, ingestKey}` and call the relay by id; an intent may return `{error, status, data, notice}`), and a stream list `loader` read once per list |
| `index.ts` | `defineClientPlugin`: stream detail `section`, `liveStatsAction` / `liveStatsPanel` (in the live statistics card: in its header row, under its tiles), `headerStatus` (next to the name and live status), `publisherAction` / `publisherPanel` (in the publisher card: next to its title, under it), `playerStatus` / `playerAction` / `playerPanel` (per player: after its title, next to its remove button, under its title; with the player key's id, never the key); stream list `status` (in the Status column) |

What an intent returns as `data` reaches the plugin's own stream detail
components as `result`, so a form can show the field in error and keep what
was entered; `error` shows as the page's alert, and `notice` (a short
confirmation such as "Saved.") as a toast at the top right that goes away on
its own, without moving the page. Status slots are meant for
short pills, action slots for a button, and panels for what that button opens
(an editor posted to the stream page), so a plugin can show and change its
state where the stream, its publisher and its players are, without a page of
its own.

Plugins import the console only through `~/plugins/api` (types, the
`define*` helpers and `streamPagePath(id)` for links to a stream's page),
`~/plugins/ui` (shared components, `TimeSeriesChart`, `Toast`, `StatusNote`
(a status slot's short status as coloured text with an icon; the live status
stays the one pill), `LocalTime`
for an instant in the reader's time zone ("today 17:06 (in 25 min)", UTC
until hydration and without JavaScript), format and mask helpers) and `~/plugins/relayPlugin.server` (calls to the
plugin's own namespace `/api/v1/plugins/<name>/…`, plus streams and system).
The browser still never talks to the relay.

`node scripts/link-plugins.mjs <dir>…` links plugin directories into
`src/plugins/installed/` (gitignored); without arguments it removes the links.
A plugin may also come compiled, as minified `.js` modules with the same file
names (`plugin.js`, `index.js`, `index.server.js`, route files); the build
takes either, the type check only sources.
`e2e/fixtures/example-plugin/` uses every extension point and runs with
`npm run test:e2e:example`. `npm run check:plugin-free` (also in CI) fails on
a feature plugin id or a plugin route other than the example's in `src/` and
`e2e/`.

## CI and releases

- `.github/workflows/ci.yml` runs the plugin-free check, typecheck, lint, unit
  tests, build, the client bundle check and both end-to-end suites (without
  plugins and with the example plugin) on pushes to `main` and on pull
  requests. The build runs with marker values for the server variables, so the
  client bundle check catches any of them in the browser build.
- `.github/workflows/codeql.yml` analyzes the code with CodeQL on pushes to
  `main`, on pull requests and weekly.
- `.github/workflows/release.yml` runs when a GitHub release is published. It
  builds a `linux/amd64` image and pushes it to
  `ghcr.io/openirl/openirl-console` with the release tag (without a `v`
  prefix, for example `1.2.3`) and `latest`. When the repository variable
  `PLUGINS_REPO` is set, it first downloads the compiled UI of the premium
  relay plugins from the newest release of that repository (secret
  `PLUGINS_TOKEN`) into `plugins-dist/`, which the `Dockerfile` builds in, as
  OpenIRL Relay does with its plugins. The `Dockerfile` runs the client bundle
  check on that build.
  - In OpenIRL's repositories the plugins are required: without
    `PLUGINS_REPO` or `PLUGINS_TOKEN` the run fails. Forks build the console
    without plugins.
  - Before the push, the image's server build is checked for every baked
    plugin.
  - Pull requests that touch the image build, and manual runs, go through the
    same steps without pushing. Only a release in `OpenIRL/openirl-console`
    pushes.

## Structure

```text
src/
  root.tsx              document shell and security headers
  routes.ts             route config (console pages + installed plugin pages)
  App/
    pages/              route modules: login, streams, stream detail, system
    components/         layout, streams, chart and shared UI components
    styles/             styles
  api/                  relay API client and services (*.server.ts)
  auth/                 session cookie, password check, login rate limit, auth middleware
  config/env.server.ts  environment variables
  plugins/              plugin API, discovery, registry; installed/ holds the linked plugins
  hooks/, utils/        refresh cadence, formatting, key masking, app setup data
  test/                 Vitest setup and helpers for loader and action tests
e2e/                    Playwright suite, mock relay, example plugin
scripts/                plugin linking, the plugin-free and the client bundle check
.github/                CI, CodeQL and release workflows, issue forms
Dockerfile              production image
docker-compose.yml      development setup
.env.example            environment template
```

### Server and client

The console renders on the server. Modules named `*.server.ts` are
server-only and are not included in the browser bundle: environment access,
the session and every call to the relay API live there. Route modules use
them from their `loader` and `action` only, so the relay API key never
reaches the browser. Components receive what the loader returns and post
forms back to the route's `action`.

### Tests

- Unit and component tests sit next to the code as `*.test.ts` or
  `*.test.tsx` and run with `npm run test:unit`. Loader and action tests mock
  the relay services; component tests render with React Testing Library.
- End-to-end tests in `e2e/` run with `npm run test:e2e` against a built
  console and the mock relay in `e2e/relay-mock.ts`.
- `npm run lint`, `npm run typecheck`, `npm run check:plugin-free` and
  `npm run check:client-bundle` complete the checks CI runs.

## Contributing

Bug reports and pull requests are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md)
first; it covers the build, the tests and the commit format. Notable changes
are listed in [`CHANGELOG.md`](CHANGELOG.md).

## Security

Do not open a public issue for a vulnerability. See [`SECURITY.md`](SECURITY.md).

## License

[PolyForm Perimeter 1.0.1](LICENSE.md), the base license of OpenIRL Relay. See
[`LICENSING.md`](LICENSING.md).
