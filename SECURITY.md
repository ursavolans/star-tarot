# Security Policy

Star Tarot is a local-first static PWA with no backend database or user accounts.

## Reporting a vulnerability

If you find a security vulnerability, do **not** open a public issue. Report it privately through [GitHub Security Advisories](https://github.com/ursavolans/star-tarot/security/advisories/new) so the report stays visible only to the project owner.

There is no bug bounty.

## Local-only boundary and repository hygiene

- **Local disk only:** reference images, competitor screenshots, mood boards, design source files, personal data, private notes, raw research drafts, and `*.local.*` / `*.private.*` files live exclusively in gitignored folders (`local/`, `docs/drafts/`, `docs/references/`, `docs/issue-*-screenshots/`) and are never committed or force-added to git.
- **Secrets and private infrastructure:** API keys, tokens, passwords, private keys, personal deployment domains, server IPs, and credentials never enter git. They live only in local `.env` files (ignored by `.gitignore`) or deployment platform settings.
- **Automated enforcement:** `tooling/check-repo.py` runs in `.github/workflows/docs-check.yml`, `.github/workflows/openspec-check.yml`, and `.github/workflows/app-ci.yml`. It blocks tracked files in local-only paths, links from tracked docs to local-only paths, disallowed image/design binaries, leaked private keys, and local home-directory paths.
- **Repository security controls:** keep secret scanning, push protection, private vulnerability reporting, Dependabot alerts, and branch protection on `main` enabled on GitHub.
