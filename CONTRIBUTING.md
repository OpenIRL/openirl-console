# Contributing

Thanks for helping improve OpenIRL Console. This file covers how to build, test
and submit a change.

## Before you start

- Search the existing issues first.
- For a bug, open an issue with the bug report template first, unless the fix
  is a few lines.
- For a feature or a behaviour change, open an issue to discuss it before
  writing code.
- Security problems go through [`SECURITY.md`](SECURITY.md), not the issue
  tracker.

## Contribution terms

Code contributions require a Contributor License Agreement, which is not
published yet. Until it is, pull requests cannot be merged: please open an
issue instead. See [`LICENSING.md`](LICENSING.md), section 2.

## Build and test

You need Node.js 22.22 or later. A running OpenIRL Relay is only needed for
manual testing; the end-to-end tests bring a mock relay.

```sh
git clone https://github.com/OpenIRL/openirl-console.git
cd openirl-console
npm install
cp .env.example .env    # then fill in the values
npm run dev
```

The dev server listens on port 5173. [Configuration](README.md#configuration)
in the README lists the environment variables.

CI runs these checks. Run them before you open a pull request:

```sh
npm run check:plugin-free
npm run typecheck
npm run lint
npm run test:unit
npm run build
npm run check:client-bundle
npx playwright install chromium   # once
npm run test:e2e
npm run test:e2e:example
```

[Structure](README.md#structure) in the README describes the layout and the
test setup.

### What a change needs

- A bug fix comes with a test that fails without the fix.
- New behaviour comes with tests for the success path and the error paths.
  Every `loader` and `action` has tests.
- Unit and component tests live next to the code (`*.test.ts`, `*.test.tsx`),
  end-to-end tests in `e2e/`.
- Tests do not sleep for a fixed time. Use fake timers in unit tests and
  Playwright's waiting assertions in end-to-end tests.
- UI changes are also tested manually against a relay.

## Code style

- TypeScript in strict mode. ESLint with the shared
  [`@servusrene/eslint-config`](https://github.com/servusrene/eslint-config)
  checks the code; `npm run lint` passes without errors or warnings, and
  `npm run lint -- --fix` applies the formatting.
- Disable a rule only on the line that needs it, with the reason after `--`.
- Follow the style of the file you are editing.
- Server-only code goes into `*.server.ts` modules: environment access and
  calls to the relay. Pages use them from loaders and actions only. The
  browser never sees the relay API key.
- Stream keys are credentials. Show them masked by default
  (`src/utils/mask.ts`).
- Code for a specific relay plugin belongs in a console plugin, not in this
  repository (see [Plugins](README.md#plugins)). `npm run check:plugin-free`
  enforces this.
- Comments state what the code does or guarantees. Keep them short.

## Commits

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

- The description is in English, imperative, lower case, without a trailing
  period: `fix(streams): keep keys masked in the qr dialog`.
- Use the body to explain why when it is not obvious.
- Mark breaking changes with `!` after the type or scope and a
  `BREAKING CHANGE:` footer. Reference issues in footers.
- Scopes used so far include `streams`, `auth` and `plugins`.

| Type | Use for |
| --- | --- |
| `feat` | a new feature |
| `fix` | a bug fix |
| `refactor` | restructured code that neither fixes a bug nor adds a feature |
| `perf` | a refactor that improves performance |
| `style` | changes that do not affect the meaning of the code (formatting, whitespace) |
| `test` | adding or correcting tests |
| `docs` | documentation only |
| `build` | the build system, dependencies or the project version |
| `ci` | CI configuration |
| `ops` | infrastructure, deployment, backup or recovery |
| `chore` | other changes that do not modify source or test files |
| `revert` | reverting a previous commit |

## Pull requests

- Branch from the current `main` and keep one topic per pull request.
- Fill in the pull request template. Before you open the pull request, check
  that:
  - [ ] the checks above pass,
  - [ ] tests cover the change, including the error paths,
  - [ ] UI changes were tested manually against a relay,
  - [ ] commits follow Conventional Commits,
  - [ ] no stream key or relay API key reaches the browser in new code,
  - [ ] the README is updated if behaviour or configuration changed,
  - [ ] the `Unreleased` section of `CHANGELOG.md` is updated for user-facing
        changes.
- CI must be green. A maintainer reviews and merges.
