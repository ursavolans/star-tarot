# Local Setup

Guide for running, verifying, and organizing local work on Star Tarot.

## Prerequisites

- **Bun** matching [.bun-version](../../.bun-version) (sole runtime for package management and scripts, `TS-06`).
- **Python 3** for repository hygiene checks (`tooling/check-repo.py`) and optional deck fetch scripts.
- **`cwebp`** (`libwebp`) only when regenerating built-in public-domain WebP card assets.

## Install and run

From the repository root:

```sh
bun install --frozen-lockfile
bun run dev
```

Common workspace commands:

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the Vite dev server for `apps/web` |
| `bun run build` | Build the static PWA bundle into `apps/web/dist` |
| `bun run preview` | Preview the built bundle locally |
| `bun run format` | Format code with `oxfmt` |
| `bun run lint:fix` | Fix lint issues with `oxlint` |
| `bun run check` | Run format, lint, typecheck, unit tests, repo hygiene, and OpenSpec validation |
| `bun run check:ci` | Same as `bun run check`, plus requires no unarchived OpenSpec changes |
| `bun run check:repo` | Run `tooling/check-repo.py` only (boundary, links, docs layout, symlinks) |

## Local-only workspace folders

This repository is public on GitHub. Store non-public material only in gitignored paths:

| Folder or pattern | Store here | Never commit |
| --- | --- | --- |
| `docs/drafts/` | Working notes, unedited research drafts, exploratory briefs | Yes |
| `docs/references/` | Competitor screenshots, mood boards, copyrighted scans, `.fig`/`.sketch`/`.psd`/`.pdf` files | Yes |
| `local/` | Raw deck downloads (`local/decks/`), interactive prototypes, UI review captures, private backups | Yes |
| `docs/issue-*-screenshots/` | Temporary PR and issue review screenshots | Yes |
| `.env*`, `*.local.*`, `*.private.*` | Local secrets, private notes, real deployment domains and server IPs | Yes (except `.env.example`) |

Before committing or pushing:

1. Never run `git add -f` on ignored paths.
2. Never link from tracked Markdown files to `local/`, `docs/drafts/`, or `docs/references/`.
3. Check `git status` and run `bun run check:ci`.

## Built-in public-domain deck scripts (optional)

Normalized WebP assets for the built-in public-domain decks (`waite-smith-1909`, `dodal-1701`, `petit-lenormand-1895`) are already committed in `apps/web/public/decks/` (`FR-06.1`, `TS-04`). Normal development does not require running the fetch scripts.

To re-fetch raw scans into gitignored `local/decks/` and rebuild WebP files:

```sh
# Waite-Smith 1909 (writes raw + webp to local/decks/waite-smith-1909/)
python3 tooling/fetch-waite-smith-1909.py

# BnF public-domain decks: dodal-1701 and petit-lenormand-1895
# Writes to local/decks/<deck>/; pass --publish to copy WebP into apps/web/public/decks/
python3 tooling/fetch-bnf-decks.py --publish
```
