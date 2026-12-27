# Tarot Learn

*Working title — discovery and specification phase.*

A personal, mobile-first Tarot learning and reflection environment built around lived observation rather than flashcard memorization or AI-generated readings. The app works as a calm, lightly self-ironic passe-partout frame around external card decks (public-domain 1909/1910 Rider-Waite-Smith, physical card photos, or private local imports), with Echo recurrence tracking, an opt-in visual Symbol Dictionary, Practice: Comic triplet synthesis, and Feeling Shelves.

## How it is built

Tarot Learn follows a specification-first workflow designed for collaboration between the project owner and AI coding agents:

- **Specifications first.** Authoritative product, design, and technical specifications live in [docs/](docs/product-spec.md) with stable rule IDs (`FR-`, `X-`, `Q-`, `AC-`, `DS-`, `TS-`).
- **Public-safe research.** Dated discovery reports and feasibility spikes live in [docs/research/](docs/research/README.md). References, personal data, raw notes, mood boards, and competitor screenshots stay strictly on the local disk in gitignored folders (`local/`, `docs/drafts/`, `docs/references/`), even after publishing to GitHub.
- **OpenSpec for changes.** Every feature or design issue gets one [OpenSpec](https://github.com/Fission-AI/OpenSpec) change in [openspec/](openspec/config.yaml) (CLI via `tooling/bin/openspec`), archived in the same pull request before merge.
- **Small, reviewed steps.** Work is tracked in GitHub Issues and delivered through branches, automated checks, and pull requests.

## Repository layout

| Path | Contents |
| --- | --- |
| [docs/product-spec.md](docs/product-spec.md) | Product specification: purpose, learning approach, scope, rules (`FR-`, `X-`, `Q-`, `AC-`), and open decisions |
| [docs/design-spec.md](docs/design-spec.md) | Design specification: information architecture, screens, flows, visual system, and voice (`DS-`) |
| [docs/tech-spec.md](docs/tech-spec.md) | Technical specification: stack, ADRs, architecture, data model, verification, and deployment (`TS-`) |
| [docs/research/](docs/research/README.md) | Dated, public-safe research reports and feasibility spikes |
| [docs/audits/drift-ledger.md](docs/audits/drift-ledger.md) | Drift ledger for periodic spec-to-code audits |
| [docs/archive/retired-specs.md](docs/archive/retired-specs.md) | Retired specifications and superseded decisions |
| [openspec/](openspec/config.yaml) | OpenSpec configuration, capability specs (`openspec/specs/`), and archived changes |
| [tooling/bin/openspec](tooling/bin/openspec) | Bun wrapper for the pinned `@fission-ai/openspec` CLI (`OPENSPEC_TELEMETRY=0`) |
| [tooling/check-repo.py](tooling/check-repo.py) | Repository hygiene and OpenSpec check: links, docs layout, local-only boundary, secrets/paths, symlinks, and `openspec validate` |
| [AGENTS.md](AGENTS.md) | Guide for contributors and AI agents (`CLAUDE.md` symlinks here) |
| [SECURITY.md](SECURITY.md) | Security policy and repository hygiene rules |

## Status

- [x] **Repository structure** — public-safe layout, local-only boundary, agent rules, OpenSpec 2.4 CLI + skills, and automated checks
- [x] **Initial discovery synthesis** — English-language market analysis, positioning, and core loop ([docs/research/2026-12-27-competitor-landscape.md](docs/research/2026-12-27-competitor-landscape.md))
- [ ] **Specifications baseline** — v0.3 product, design (Option B IA & Alice typography approved), and technical baselines drafted; visual theme/tokens, `D6`, and `TS-06` open
- [ ] **Implementation** — stack scaffold, core learning experience, and verification

## Running checks locally

```sh
bun install --frozen-lockfile   # installs @fission-ai/openspec tooling
bun run check                   # docs, local-only hygiene, symlinks, and OpenSpec validation
bun run check:ci                # same plus --require-archived gate
```

## Security and local-only data

- Policy and private vulnerability reporting: [SECURITY.md](SECURITY.md).
- Secrets live only in local `.env` files (ignored by git) or deployment secrets.
- Reference images, screenshots, personal notes, personal data, and raw drafts stay strictly on the local disk in gitignored `local/`, `docs/drafts/`, and `docs/references/` — never committed, even after publishing to GitHub.

## License

No license (all rights reserved). The repository is published for reading only until a license is chosen.
