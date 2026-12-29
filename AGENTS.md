# Agent and Contributor Guide — Star Tarot

Every contributor, human or AI agent, reads this file before taking a task.

Roles:

- **Project owner** — sets priorities, makes product and design decisions, and approves the actions in [Actions that require the owner's approval](#actions-that-require-the-owners-approval).
- **Contributor** — implements a task, human or agent. Contributors are interchangeable: any contributor may take a ready task or continue an in-progress task from its branch and issue comments.
- **Reviewer** — checks a pull request against the specifications, repository rules, and verification evidence.

## Project status

- **Repository:** Public GitHub repository (`ursavolans/star-tarot`).
- **Stage:** Local-first PWA implementation (`apps/web`) covering Desk, Card Dossier, Echo, Practice: Comic, Atlas (Feeling Shelves, Symbol Dictionary, All 78), custom decks, and five card systems (Waite–Smith, Marseille, Thoth, Lenormand, Oracle).
- **Tech stack (`TS-06`):** Bun workspace (`packages/domain`, `packages/ui`, `apps/web`) — Vite, React 19, TypeScript, TanStack Router (SPA), Tailwind CSS v4, `@base-ui/react`, Zod 4, Dexie.js (IndexedDB), `minisearch`, `fflate`, `vite-plugin-pwa`, Capacitor-ready, `oxlint`, `oxfmt`, `bun test`. Use **Bun only** for scripts and package management.
- **Layering:** `packages/domain` holds pure, framework-free logic and unit tests (`*.test.ts`) with zero React, DOM, or IndexedDB imports. `packages/ui` holds semantic tokens, offline fonts, and contrast tests. `apps/web` wires Dexie storage, routing, i18n, and screens.

### Code map

| Path | Owns |
| --- | --- |
| `packages/domain/src/` | Canonical card catalogs, card systems (`waite`, `marseille`, `thoth`, `lenormand`, `oracle`), Echo, Comic, Deck Translator, batch import matching, photo framing, search, backup, and unit tests |
| `packages/ui/src/` | Semantic theme tokens (`styles/tokens.css`), offline fonts, and token contrast tests (`tokens.test.ts`) |
| `apps/web/src/db/` | Dexie IndexedDB schema (`tarot-db.ts`) |
| `apps/web/src/components/` | Screens (`DeskScreen`, `EchoScreen`, `AtlasScreen`, `ConsoleSheet`) and feature slices (`desk/`, `atlas/`, `comic/`, `decks/`) |
| `apps/web/src/i18n/` | Culturally adapted Russian and English dictionaries (`ru.json`, `en.json`) |
| `apps/web/public/decks/` | Normalized WebP artwork for built-in public-domain decks (`waite-smith-1909`, `dodal-1701`, `petit-lenormand-1895`) |
| `tooling/` | Repository hygiene checker (`check-repo.py`), OpenSpec wrapper (`bin/openspec`), and public-domain deck fetch scripts (`fetch-waite-smith-1909.py`, `fetch-bnf-decks.py`) |
| `deploy/` | Nginx SPA/PWA configuration (`nginx.conf`) paired with root `Dockerfile` |

## Local-only material and public-safe boundary

This repository is public on GitHub. Everything below **must stay strictly on the local disk and never enter git**:

- **References and visual research:** competitor screenshots, mood boards, reference images, copyrighted deck scans, design source files (`.fig`, `.sketch`, `.psd`, `.pdf`), and PR review screenshots. Store locally in `docs/references/`, `docs/issue-*-screenshots/`, or `local/` (ignored by `.gitignore`).
- **Personal and private data:** real names, emails, phone numbers, personal journals, real Tarot readings or user logs, private notes, interview transcripts, and raw unedited drafts. Store locally in `docs/drafts/`, `local/`, or `*.local.*` / `*.private.*` (ignored by `.gitignore`).
- **Secrets, private infrastructure, and machine-specific data:** API keys, tokens, passwords, `.env*` files (except `.env.example`), certificates/keys, database dumps, personal deployment domains, server IPs, hosting account IDs, and local absolute filesystem paths (for example, macOS/Linux/Windows home directory paths).
- **Copyrighted third-party content:** paid books, proprietary card interpretations, or scraped app copy.

### Public vs. local-only folders

| Location | In git? | Allowed contents |
| --- | --- | --- |
| `docs/*.md` | Public | Authoritative specs (`product-spec.md`, `design-spec.md`, `tech-spec.md`) |
| `docs/guides/*.md` | Public | Enduring operational runbooks (`local-setup.md`, `deploy.md`) |
| `docs/research/YYYY-MM-DD-*.md` | Public | Factual, cited, public-safe research reports indexed in `docs/research/README.md` |
| `docs/audits/`, `docs/archive/` | Public | Drift ledger and superseded spec history |
| `docs/drafts/` | Local-only (gitignored) | Working briefs, exploration notes, unedited drafts |
| `docs/references/` | Local-only (gitignored) | Visual references, competitor screenshots, mood boards, design source files |
| `local/` | Local-only (gitignored) | Raw deck downloads, local prototypes, UI review captures, scratch exports |

Hard rules for every contributor and AI agent:

1. **Never force-add ignored files** (`git add -f`) from `local/`, `docs/references/`, `docs/drafts/`, `docs/issue-*-screenshots/`, or `*.local.*` / `*.private.*`.
2. **Never copy private content, personal details, real deployment domains/IPs, copyrighted assets, or local filesystem paths** from local-only folders into tracked files, commit messages, GitHub issues, pull requests, or OpenSpec changes.
3. **Never link from tracked docs to local-only paths** (`local/`, `docs/drafts/`, `docs/references/`).
4. **Use synthetic data only** in specifications, examples, seeds, fixtures, and tests.
5. **Verify before every commit or push:** check `git status` and run `bun run check:ci` (enforced in CI by `.github/workflows/docs-check.yml`, `.github/workflows/openspec-check.yml`, and `.github/workflows/app-ci.yml`).

## Sources of truth

Read only the specification relevant to your task:

| Area | Authoritative document | IDs / Scope |
| --- | --- | --- |
| Product behavior, scope, pedagogy, quality targets | [docs/product-spec.md](docs/product-spec.md) | `FR-NN.M`, `X-NN`, `Q-NN`, `AC-NN`, `D1–DN` |
| Design system, screens, flows, voice | [docs/design-spec.md](docs/design-spec.md) | `DS-NN` |
| Implementation tokens, typography scale, rendering math | [docs/design-system.md](docs/design-system.md) | Unified CSS tokens, Canvas/Living Light constants, WebP background budget |
| Screen-by-screen transfer contracts and DOM hooks | [docs/design-reference.md](docs/design-reference.md) | Per-screen geometry, copy deltas, theme fallbacks, verification checklist |
| Architecture, stack, data model, operations | [docs/tech-spec.md](docs/tech-spec.md) | `TS-NN` |
| Local setup and deployment runbooks | [docs/guides/local-setup.md](docs/guides/local-setup.md) · [docs/guides/deploy.md](docs/guides/deploy.md) | Local workflow, deck scripts, Docker/Dokploy deployment |
| Dated product research and feasibility spikes | [docs/research/](docs/research/README.md) | Public-safe research reports (`YYYY-MM-DD-<topic>.md`) |
| Spec/code drift ledger and audits | [docs/audits/drift-ledger.md](docs/audits/drift-ledger.md) | Dated audit findings (`DRIFT-NNN`) |
| Retired specifications and superseded history | [docs/archive/retired-specs.md](docs/archive/retired-specs.md) | Skip unless explicitly asked for history |
| Capability specs and planned changes | [openspec/](openspec/config.yaml) | Testable requirements in `openspec/specs/`, active changes in `openspec/changes/` |

If a specification and an issue disagree, stop and ask in the issue; do not choose on your own.

## Documentation rules

- **One owner per fact.** Do not duplicate functional requirements into `design-spec.md`, raw tokens into `product-spec.md`, or live task checklists into `docs/` or `README.md`. Live task status belongs in GitHub Issues.
- **Change promises in the product spec first.** When user-visible behavior changes, update [docs/product-spec.md](docs/product-spec.md) first (with a change-log entry), then `design-spec.md` and `tech-spec.md`.
- **Overwrite in place.** Active specs keep only the valid state (plus clearly marked *Open* or *Planned* items). Replace superseded decisions in place and move retired context to [docs/archive/retired-specs.md](docs/archive/retired-specs.md).
- **Stable IDs.** Never renumber or reuse `FR-`, `X-`, `Q-`, `AC-`, `DS-`, or `TS-` IDs. List retired IDs in the spec's change log.
- **What a decision is.** A decision is the owner's explicit choice with a date. Never present an assumption as a decision: mark unapproved suggestions `(proposed)` and list open questions for the owner before implementing.
- **Self-contained and public-safe.** Write decisions directly without referencing local out-of-repo folders or local-only files.
- **Plain prose.** Follow [.agents/skills/plain-writing/SKILL.md](.agents/skills/plain-writing/SKILL.md) for docs, issues, PRs, and specs.
- **Repository hygiene gate.** Run `bun run check` (or `python3 tooling/check-repo.py`) before opening a PR.

## Research and spikes

During product discovery, visual exploration, and technical spikes:

- **Public-safe reports** go in `docs/research/YYYY-MM-DD-<topic>.md` and are indexed in [docs/research/README.md](docs/research/README.md). Keep them factual, cited, and free of personal notes or copyrighted images.
- **Local-only scratch material** (raw competitor screenshots, mood boards, unedited transcripts, exploratory briefs, interactive prototypes, and personal drafts) stays strictly on the local disk in `docs/drafts/`, `docs/references/`, `local/`, or `*.local.*` (ignored by `.gitignore`). Keep `docs/guides/` for enduring operational guides only, never temporary working briefs.
- **One living draft per topic.** Update an existing working note in `docs/drafts/` instead of creating parallel documents for each iteration.
- **Decision capture protocol.** Agents do not promote a draft to an authoritative spec without explicit owner approval, and do not leave an approved direction stranded in `docs/drafts/` or `local/`. Follow [.agents/skills/design-handoff/SKILL.md](.agents/skills/design-handoff/SKILL.md) during visual prototyping and immediately upon owner approval:
  1. Prepare clean WebP assets in `apps/web/public/backgrounds/` (if public-safe) and record exact tokens, rendering constants, DOM hooks, and copy deltas in [docs/design-system.md](docs/design-system.md) and [docs/design-reference.md](docs/design-reference.md).
  2. Propose (or immediately apply, if requested) the spec update in order: [docs/product-spec.md](docs/product-spec.md) first when user-visible behavior changes, then [docs/design-spec.md](docs/design-spec.md) and [docs/tech-spec.md](docs/tech-spec.md), with the decision date and change-log entry.
  3. Move superseded context to [docs/archive/retired-specs.md](docs/archive/retired-specs.md).
  4. Run `bun run check:ci` to confirm no local-only paths, broken links, or drafts leaked into tracked files.
  5. List superseded files in `docs/drafts/` and ask the owner before deleting them.
- **Hold implementation while exploration is open.** When a product or visual direction is actively being reconsidered, mark the affected spec section `Open` or `(proposed)` instead of writing new code against unconfirmed assumptions.

## Skills and OpenSpec

- `CLAUDE.md` is a symlink to `AGENTS.md` so all coding agents read the same rules.
- All repository and OpenSpec skills live in `.agents/skills/` and are symlinked into `.claude/skills/` and `.grok/skills/`. `tooling/check-repo.py` verifies that these symlinks stay in sync.
- The OpenSpec CLI is pinned in root `package.json` and runs on Bun via `tooling/bin/openspec` (`OPENSPEC_TELEMETRY=0`). `.claude/settings.json` adds `tooling/bin` to `PATH`; in other shells run `./tooling/bin/openspec`.
- Do not edit generated `.agents/skills/openspec*` files by hand. After upgrading `@fission-ai/openspec`, run `./tooling/bin/openspec update` and keep the symlinks in `.claude/skills/` and `.grok/skills/` in sync.
- Every `Feature` or `Design` GitHub issue gets one [OpenSpec](https://github.com/Fission-AI/OpenSpec) change under `openspec/changes/<name>/` with `x-issue: <n>` in its `.openspec.yaml`. `Bug`, `Chore`, `Docs`, and `Spike` issues get none.
- Workflow for a feature change:
  1. `openspec-propose` — draft proposal, spec deltas, design, and tasks; settle open questions with the owner before coding.
  2. `openspec-apply-change` — implement tasks and update matching sections in `docs/`.
  3. `openspec-archive-change` — archive the change as the last commit of the same PR before merge. Never leave an unarchived change on `main`.
- Rules for OpenSpec artifacts live in [openspec/config.yaml](openspec/config.yaml).
- Validation: `bun run check:specs` runs `openspec validate --all --strict`, `openspec validate --archived`, `x-issue` verification, and symlink checks. `bun run check:specs:ci` adds `--require-archived` and runs on every PR in `.github/workflows/openspec-check.yml`.

## GitHub Issues, branches, and PRs

- **Issues as the work queue.** Use GitHub Issue Types (`Feature`, `Design`, `Bug`, `Chore`, `Spike`) and labels:
  - Status: `status: ready`, `status: in progress`, `status: in review`, `needs owner`
  - Priority: `priority: high`, `priority: medium`, `priority: low`
  - Area / Automation: `area:*`, `dependencies`
- **Picking up work.** Take an issue labeled `status: ready` (highest priority first, not blocked, not `needs owner`). Set `status: in progress` and comment with your tool/model name. If anything is unclear, comment with the question, set `needs owner`, and stop.
- **Branch per issue.** Work on `issue-<number>-short-name` from a fresh `main` (use `git worktree` when running parallel tasks). Never push or force-push to `main`.
- **Pull requests.** Open a PR using [.github/pull_request_template.md](.github/pull_request_template.md) with `Closes #<number>` (or `Refs #<number>` if partial). Set `status: in review`.
- **Handing over.** Push small commits regularly. If stopping mid-task, leave a comment on the issue with what is done, what remains, key files/decisions, and how to verify.

## Review and merge

Before merging a PR, verify:

- The task is complete and no unrelated files changed.
- Specs in `docs/` were updated in place if behavior, design, or architecture changed.
- For `Feature` and `Design` issues, the OpenSpec change has `x-issue` and is archived in the final commit (`bun run check:specs:ci` passes).
- No secrets, no personal data, no real deployment domains/IPs, no local filesystem paths, and no local-only references or screenshots are in git.
- `bun run check:ci` and `bun run build` pass locally and in CI.

## Actions that require the owner's approval

> Stop, label the issue `needs owner`, and describe the exact action in a comment before doing any of the following:

- Deleting files, databases, branches, or external services; `git push --force`; rewriting published history.
- Any payments, subscriptions, domain purchases, or paid API usage.
- Creating or changing repository visibility, branch protection, or publishing externally.
- Accessing the owner's personal accounts or files outside the project.
- Adding third-party services that store user data or incur cost.

## General

- Write documentation, issues, comments, PRs, commit messages, and code comments in clear, concise **English**.
- Small, reviewed steps beat large changes.
- When in doubt, ask instead of guessing.
