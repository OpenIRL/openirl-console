# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.1.0] - 2026-12-08

### Security

- Stream pages are addressed by the stream id (`/streams/<id>`) instead of
  the ingest key, so the key no longer ends up in browser history, bookmarks,
  screen shares or access logs. Old links with the key redirect to the id. The
  access log leaves out query strings and redacts old key-style stream paths.
  ([GHSA-cg6c-65jv-cmr6])
- Sessions end on the server: a session older than 12 hours is rejected
  whatever the browser keeps, logout revokes the session so a copied cookie
  stops working, and a password change ends every session. Everyone logs in
  once more after the update. ([GHSA-37j2-j3gh-6jpr])
- The login rate limit counts the address the server derives, not the
  forwarding headers a client sends, and a global cap of 100 failed attempts
  per 15 minutes bounds the guesses behind a misconfigured proxy.
  ([GHSA-5725-h3cm-84j5])

### Added

- Plugin API: plugins can show their status where it belongs — in the
  stream list's Status column, next to a stream's name and live status, and
  next to each player (by the player key's id, never the key) — and a stream
  list loader reads their data once per list. The publisher card and every
  player also take a plugin button and, under their title, a panel for what
  it opens. A plugin intent can return data
  to its own components (the field in error, what was entered), an error
  with its status, and a `notice` the page shows as a toast that goes away on
  its own. The live statistics card takes a plugin panel under its tiles
  (`liveStatsPanel`), for what a plugin measures in the live stream.
  `~/plugins/ui` adds `Toast`, `StatusNote` (a short status as coloured text
  with an icon, so the live status stays the one pill) and `LocalTime` (an instant in the
  reader's time zone, "today 17:06 (in 25 min)"). All optional; existing
  plugins are unchanged.
- `TRUSTED_PROXIES`: IP addresses or CIDR networks of reverse proxies that
  reach the console from a public or Tailscale address.

### Changed

- The stream list shows a stream's name, status and creation date: the
  Viewers and Player keys columns are gone (both are on the stream's page),
  and the status stays on one line.
- The theme styles dropdown menus, success alerts and toasts for the dark
  and the light scheme; before, a hovered menu item and a success alert were
  white on white in the dark one.
- The live statistics show **Delivered** — the share of the last second's
  packets that reached the player in time — with the link quality beneath it
  ("Link 92.5%"). A weak link in a bond lowers the link quality while viewers
  get everything; Delivered turns red only when packets were lost to the
  player. Relays that do not report it show the link quality as before.
- **Breaking:** requires a Relay with stream ids (`/api/v1/streams/<id>`).
- Console plugins get the stream id (`streamId`) on the stream detail page,
  in its server `loader` and `intents` as well, and call their relay routes by
  id. They link to a stream with `streamPagePath(id)` from `~/plugins/api`.

### Removed

- `TRUST_PROXY_HOPS`. The console now trusts `X-Forwarded-*` headers from
  proxies on loopback, link-local and private addresses, with no setting. A
  set value is ignored.

## [1.0.1] - 2026-12-06

### Fixed

- Login works behind the TLS proxy.
- The login rate limit counts the address the proxy saw.

## [1.0.0] - 2026-12-06

### Added

- First public release of OpenIRL Console, the management UI of OpenIRL
  Relay. It replaces the management UI of the earlier `srtla-receiver` stack.
- Stream and player-key management through the relay's management API.
- Connection URLs built from the URL templates the relay advertises, with keys
  masked by default.
- App setup for Moblin, IRL Pro, BELABOX, OBS and NOALBS.
- Live statistics, with a per-link breakdown for bonded uplinks.
- System & License page: relay version, edition, entitlements, plugins and
  license state.
- Console plugin API: plugins add pages, navigation entries, stream detail
  sections and live-statistics actions, and show only while the relay reports
  the matching plugin as loaded.
- The openirl look: wordmark, signal-green accent, DM Sans and Space Grotesk,
  and a light theme that follows the system setting next to the dark one.


[Unreleased]: https://github.com/OpenIRL/openirl-console/compare/1.1.0...HEAD
[1.1.0]: https://github.com/OpenIRL/openirl-console/compare/1.0.1...1.1.0
[1.0.1]: https://github.com/OpenIRL/openirl-console/compare/1.0.0...1.0.1
[1.0.0]: https://github.com/OpenIRL/openirl-console/releases/tag/1.0.0
[GHSA-cg6c-65jv-cmr6]: https://github.com/OpenIRL/openirl-console/security/advisories/GHSA-cg6c-65jv-cmr6
[GHSA-37j2-j3gh-6jpr]: https://github.com/OpenIRL/openirl-console/security/advisories/GHSA-37j2-j3gh-6jpr
[GHSA-5725-h3cm-84j5]: https://github.com/OpenIRL/openirl-console/security/advisories/GHSA-5725-h3cm-84j5
