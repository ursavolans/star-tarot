# Tarot Learn

*Working title — discovery and specification phase.*

An application for learning Tarot through structured practice rather than passive memorization. The project is currently in product research and specification before choosing a tech stack and building the first version.

## How it is built

Tarot Learn follows a specification-first workflow designed for collaboration between the project owner and AI coding agents:

- **Specifications first.** Authoritative product, design, and technical specifications live in [docs/](docs/product-spec.md) with stable rule IDs (`FR-`, `X-`, `Q-`, `AC-`, `DS-`, `TS-`).
- **Public-safe research.** Dated discovery reports and feasibility spikes live in [docs/research/](docs/research/README.md). Raw notes, mood boards, and competitor screenshots stay out of git in ignored local folders.
- **OpenSpec for changes.** Once implementation starts, every feature or design issue gets one [OpenSpec](https://github.com/Fission-AI/OpenSpec) change in [openspec/](openspec/config.yaml), archived in the same pull request before merge.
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
| [tooling/check-repo.py](tooling/check-repo.py) | Repository hygiene check: Markdown links, anchors, allowed docs layout, image rules, and agent symlinks |
| [AGENTS.md](AGENTS.md) | Guide for contributors and AI agents (`CLAUDE.md` symlinks here) |
| [SECURITY.md](SECURITY.md) | Security policy and repository hygiene rules |

## Status

- [x] **Repository structure** — public-safe layout, agent rules, OpenSpec skeleton, and automated doc checks
- [ ] **Product discovery** — competitor landscape, learner pain points, pedagogy, and core loop ([docs/research/](docs/research/README.md))
- [ ] **Specifications baseline** — v1 product, design, and technical specifications
- [ ] **Implementation** — stack scaffold, core learning experience, and verification

## Running checks locally

```sh
python3 tooling/check-repo.py
```

## Security

- Policy and private vulnerability reporting: [SECURITY.md](SECURITY.md).
- Secrets live only in local `.env` files (ignored by git) or deployment secrets.
- Reference images, personal notes, and draft research files stay in gitignored `docs/drafts/` and `docs/references/`.

## License

No license (all rights reserved). The repository is published for reading only until a license is chosen.
