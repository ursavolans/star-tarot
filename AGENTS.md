# Agent and Contributor Guide — Tarot Learn

Every contributor, human or AI agent, reads this file before taking a task.

Roles:

- **Project owner** — sets priorities, makes product and design decisions, and approves the actions in [Actions that require the owner's approval](#actions-that-require-the-owners-approval).
- **Contributor** — implements a task, human or agent. Contributors are interchangeable: any contributor may take a ready task or continue an in-progress task from its branch and issue comments.
- **Reviewer** — checks a pull request against the specifications, repository rules, and verification evidence.

## Project status

- **Stage:** Discovery and specification (pre-implementation). The repository is structured to be published publicly at any time.
- **Tech stack:** Not chosen yet. Do not scaffold application code, lockfiles, or runtime tooling until the stack decision is recorded in [docs/tech-spec.md](docs/tech-spec.md).

## Sources of truth

Read only the specification relevant to your task:

| Area | Authoritative document | IDs / Scope |
| --- | --- | --- |
| Product behavior, scope, pedagogy, quality targets | [docs/product-spec.md](docs/product-spec.md) | `FR-NN.M`, `X-NN`, `Q-NN`, `AC-NN`, `D1–DN` |
| Design system, screens, flows, voice | [docs/design-spec.md](docs/design-spec.md) | `DS-NN` |
| Architecture, stack, data model, operations | [docs/tech-spec.md](docs/tech-spec.md) | `TS-NN` |
| Dated product research and feasibility spikes | [docs/research/](docs/research/README.md) | Public-safe research reports (`YYYY-MM-DD-<topic>.md`) |
| Spec/code drift ledger and audits | [docs/audits/drift-ledger.md](docs/audits/drift-ledger.md) | Dated audit findings once code exists |
| Retired specifications and superseded history | [docs/archive/retired-specs.md](docs/archive/retired-specs.md) | Skip unless explicitly asked for history |
| Capability specs and planned changes | [openspec/](openspec/config.yaml) | Testable requirements in `openspec/specs/`, active changes in `openspec/changes/` |

If a specification and an issue disagree, stop and ask in the issue; do not choose on your own.

## Documentation rules

- **One owner per fact.** Do not duplicate functional requirements into `design-spec.md`, raw tokens into `product-spec.md`, or live task checklists into `docs/`. Live task status belongs in GitHub Issues.
- **Change promises in the product spec first.** When user-visible behavior changes, update [docs/product-spec.md](docs/product-spec.md) first (with a change-log entry), then `design-spec.md` and `tech-spec.md`.
- **Overwrite in place.** Active specs keep only the valid state (plus clearly marked *Open* or *Planned* items). Replace superseded decisions in place and move retired context to [docs/archive/retired-specs.md](docs/archive/retired-specs.md).
- **Stable IDs.** Never renumber or reuse `FR-`, `X-`, `Q-`, `AC-`, `DS-`, or `TS-` IDs. List retired IDs in the spec's change log.
- **What a decision is.** A decision is the owner's explicit choice with a date. Never present an assumption as a decision: mark unapproved suggestions `(proposed)` and list open questions for the owner before implementing.
- **Self-contained and public-safe.** Write decisions directly without referencing local out-of-repo folders. Never commit secrets, personal data, copyrighted assets, or reference screenshots.
- **Plain prose.** Follow [.agents/skills/plain-writing/SKILL.md](.agents/skills/plain-writing/SKILL.md) for docs, issues, PRs, and specs.
- **Repository hygiene gate.** Run `python3 tooling/check-repo.py` before opening a PR (also enforced in `.github/workflows/docs-check.yml`).

## Research and spikes

During discovery (and later for technical spikes):

- **Public-safe reports** go in `docs/research/YYYY-MM-DD-<topic>.md` and are indexed in [docs/research/README.md](docs/research/README.md). Keep them factual, cited, and free of personal notes or copyrighted images.
- **Local scratch material** (raw competitor screenshots, mood boards, unedited transcripts, personal drafts) stays out of git in `docs/drafts/`, `docs/references/`, or `*.local.md` (already ignored in `.gitignore`).
- Once a research finding leads to an owner decision, record the decision in the appropriate authoritative spec (`product-spec.md`, `design-spec.md`, or `tech-spec.md`) rather than treating a research note as a live requirement.

## Skills and OpenSpec

- `CLAUDE.md` is a symlink to `AGENTS.md` so all coding agents read the same rules.
- All repository and OpenSpec skills live in `.agents/skills/` and are symlinked into `.claude/skills/` and `.grok/skills/`. `tooling/check-repo.py` checks that these symlinks stay in sync.
- Once implementation starts, every `Feature` or `Design` GitHub issue gets one [OpenSpec](https://github.com/Fission-AI/OpenSpec) change under `openspec/changes/<name>/` with `x-issue: <n>` in its `.openspec.yaml`. `Bug`, `Chore`, `Docs`, and `Spike` issues get none.
- Workflow for a feature change:
  1. `openspec-propose` — draft proposal, spec deltas, design, and tasks; settle open questions with the owner before coding.
  2. `openspec-apply-change` — implement tasks and update matching sections in `docs/`.
  3. `openspec-archive-change` — archive the change as the last commit of the same PR before merge. Never leave an unarchived change on `main`.
- Rules for OpenSpec artifacts live in [openspec/config.yaml](openspec/config.yaml).

## GitHub Issues, branches, and PRs

Once the repository is connected to GitHub:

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
- For feature/design issues (once OpenSpec CLI is active), the OpenSpec change has `x-issue` and is archived in the final commit.
- No secrets, no personal data, and no disallowed reference images or screenshots are in git.
- `python3 tooling/check-repo.py` (and all code/test checks once code exists) pass locally and in CI.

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
