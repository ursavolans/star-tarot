# Security Policy

Tarot Learn is in early research and development.

## Reporting a vulnerability

If you find a security vulnerability, do **not** open a public issue. Use **Report a vulnerability** on the repository's **Security** tab (GitHub private vulnerability reporting) so the report is visible only to the project owner.

There is no bug bounty.

## Repository hygiene

- Secrets (API keys, tokens, passwords, credentials) are never committed to git. They belong only in local `.env` files (ignored by `.gitignore`) or deployment secrets.
- Personal data, private notes, copyrighted reference images, and unredacted screenshots never enter git.
- When the repository is published on GitHub, enable secret scanning, push protection, private vulnerability reporting, Dependabot alerts, and branch protection on `main`.
