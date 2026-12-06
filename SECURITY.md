# Security policy

## Supported versions

Security fixes go into the latest release. Older releases are not patched.
Check that the issue still exists in the latest release before you report it.

## Reporting a vulnerability

Do not open a public issue, discussion or pull request for a vulnerability.

Report it privately through GitHub: open the repository's **Security** tab and
choose **Report a vulnerability**. Only the maintainers can see the report.

Include:

- the affected version or commit,
- the component (login and sessions, stream and key management, connection
  URLs and app setup, live statistics, plugin API, container image),
- steps to reproduce, or a proof of concept,
- the impact as you understand it,
- the relevant configuration, such as how the console and the relay are
  deployed (reverse proxy, network layout), with all secrets removed,
- a suggested fix, if you have one.

Do not include real passwords, password hashes, session secrets, API keys or
stream keys in the report.

## What happens next

You will get an acknowledgement, and we will keep you updated while we work on
a fix. Once the fix is released, we publish a security advisory and credit you
in the release notes unless you ask us not to. Please do not disclose the issue
publicly before then.

## Scope

In scope:

- the console server and its pages,
- login, sessions and the handling of stream keys and the relay API key,
- the console plugin API,
- the container image `ghcr.io/openirl/openirl-console`.

Out of scope:

- vulnerabilities in OpenIRL Relay itself (report those to
  [OpenIRL Relay](https://github.com/OpenIRL/openirl-relay/security)),
- deployments that serve the console without HTTPS, or that expose the relay's
  management listener (port 8081) to the internet, which the documentation
  says not to do.
