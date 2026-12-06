# Licensing

Required Notice: Copyright (c) 2026 sr digital / servusrene

OpenIRL is a project of sr digital / servusrene, the licensor of OpenIRL
Console.

OpenIRL Console uses **one source license**, the base license of OpenIRL Relay.
It is not an OSI open-source license; it makes the source available.

## 1. Base: PolyForm Perimeter 1.0.1

Everything in this repository is licensed under **PolyForm Perimeter 1.0.1**,
full text in [`LICENSE.md`](LICENSE.md).

In short: you may use, modify and redistribute Console for any purpose,
including commercial use (e.g. running it for your own relay and streaming or
selling your own content), at any scale. The one thing the license does not
allow is providing to others a product that competes with Console or with what
the licensor provides with it, such as a relay-management or relay-hosting
service, or reselling Console itself. That requires a separate commercial
license from sr digital / servusrene. The license does not expire and does not
convert to another license.

When you redistribute Console, pass on the license terms and the `Required
Notice:` line above.

What this means in practice:

1. Console contains no license-check code. Which paid features show is decided
   by the relay, which reports its loaded plugins.
2. The UI of the paid relay plugins is not part of this repository. The
   official image `ghcr.io/openirl/openirl-console` adds it under its own,
   proprietary terms; a build of this repository contains none of it.

## 2. Contributions

Code contributions require a Contributor License Agreement, so that the licensor
can keep offering commercial licenses. The agreement is not published yet. Until it
is, pull requests cannot be merged: please open an issue instead.

## 3. Third-party components

### Built into Console

| Component | License |
|-----------|---------|
| [React](https://github.com/facebook/react), React DOM | MIT |
| [React Router](https://github.com/remix-run/react-router) (`react-router`, `@react-router/node`, `@react-router/serve`) | MIT |
| [React Bootstrap](https://github.com/react-bootstrap/react-bootstrap), [Bootstrap](https://github.com/twbs/bootstrap), [Bootstrap Icons](https://github.com/twbs/icons) | MIT |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | MIT |
| [node-qrcode](https://github.com/soldair/node-qrcode) | MIT |
| [isbot](https://github.com/omrilotan/isbot) | Unlicense |
| [DM Sans](https://github.com/googlefonts/dm-fonts), [Space Grotesk](https://github.com/floriankarsten/space-grotesk), [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) (via `@fontsource-variable/*`) | SIL Open Font License 1.1 |

Their dependencies are under permissive licenses (MIT, ISC, Apache-2.0,
BSD-3-Clause, 0BSD). Development tools (Vite, Vitest, Playwright, TypeScript,
ESLint) are not shipped.

### Shipped in the Docker image

The image is based on the official `node:22-alpine` image: Node.js (MIT, with
the licenses of its bundled components) and unmodified Alpine Linux packages.
Their sources are available through Alpine's
[aports](https://gitlab.alpinelinux.org/alpine/aports).

### Where the notices are in the image

- `/usr/share/licenses/openirl-console/`: this file and `LICENSE.md`
- `/app/node_modules/<package>/`: the license files of the npm packages above
  and their dependencies
