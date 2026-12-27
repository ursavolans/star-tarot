# Security Policy

Tarot Learn is in early research and development.

## Reporting a vulnerability

If you find a security vulnerability, do **not** open a public issue. Use **Report a vulnerability** on the repository's **Security** tab (GitHub private vulnerability reporting) so the report is visible only to the project owner.

There is no bug bounty.

## Local-only boundary and repository hygiene

- **Local disk only, even after publishing to GitHub:** reference images, competitor screenshots, mood boards, design source files, personal data, private notes, raw research drafts, and `.local.*` / `.private.*` files live exclusively in gitignored local folders (`local/`, `docs/drafts/`, `docs/references/`) and are never committed or force-added to git.
- **Secrets:** API keys, tokens, passwords, private keys, and credentials never enter git. They live only in local `.env` files (ignored by `.gitignore`) or deployment secrets.
- **Automated enforcement:** `tooling/check-repo.py` and `.github/workflows/docs-check.yml` block tracked files in local-only paths, disallowed image/design binaries, leaked private keys, and local home-directory paths.
- **GitHub settings upon publishing:** enable secret scanning, push protection, private vulnerability reporting, Dependabot alerts, and branch protection on `main`.
