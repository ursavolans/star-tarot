# Star Tarot

Local-first mobile PWA for personal Tarot and card-deck journaling.

## Public vs. local-only boundary

This repository is public. Public specs, code, and operational guides live in git; personal material and raw research stay strictly on the local disk and are excluded by `.gitignore` and `tooling/check-repo.py`.

| Scope | Paths | Contents |
| --- | --- | --- |
| Public (tracked in git) | `apps/`, `packages/`, `deploy/`, `tooling/` | Application code, semantic tokens, public-domain deck assets, build and check tooling |
| Public (tracked in git) | `docs/*.md`, `docs/guides/`, `docs/research/`, `docs/audits/`, `docs/archive/`, `openspec/` | Authoritative specifications, setup/deploy guides, public-safe research reports, and OpenSpec changes |
| Local-only (never committed) | `local/` | Raw deck scans, prototypes, screenshots, local exports, scratch artifacts |
| Local-only (never committed) | `docs/drafts/` | Working notes, unedited drafts, exploratory briefs |
| Local-only (never committed) | `docs/references/` | Competitor screenshots, mood boards, copyrighted scans, design source files (`.fig`, `.sketch`, `.psd`, `.pdf`) |
| Local-only (never committed) | `.env*`, `*.local.*`, `*.private.*`, `docs/issue-*-screenshots/` | Secrets, private deployment details (domains, server IPs), personal notes, PR screenshots |

## Documentation map

| Document | Role |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Contributor and AI agent rules, layering, and public-safe hygiene (`CLAUDE.md` symlinks here) |
| [docs/product-spec.md](docs/product-spec.md) | Product specification (`FR-`, `X-`, `Q-`, `AC-`, `D1–DN`) |
| [docs/design-spec.md](docs/design-spec.md) | Information architecture, screens, flows, visual rules, and voice (`DS-`) |
| [docs/tech-spec.md](docs/tech-spec.md) | Stack, ADRs, local-first storage, deck asset pipeline, and verification (`TS-`) |
| [docs/guides/local-setup.md](docs/guides/local-setup.md) | Local development setup, verification commands, local-only workspace layout, and deck scripts |
| [docs/guides/deploy.md](docs/guides/deploy.md) | Static PWA Docker build, Dokploy settings, and iOS offline verification |
| [docs/research/](docs/research/README.md) | Dated, public-safe research reports and feasibility spikes |
| [docs/audits/drift-ledger.md](docs/audits/drift-ledger.md) | Spec-to-code drift ledger |
| [docs/archive/retired-specs.md](docs/archive/retired-specs.md) | Superseded decisions and historical context |
| [openspec/config.yaml](openspec/config.yaml) | OpenSpec workflow configuration and capability rules |

## Running locally

Requires [Bun](https://bun.sh) (version pinned in [.bun-version](.bun-version)). Full setup and deck-fetching steps live in [docs/guides/local-setup.md](docs/guides/local-setup.md).

```sh
bun install --frozen-lockfile
bun run dev
bun run check
bun run build
```

## Security

Vulnerability reporting and public-safe hygiene rules live in [SECURITY.md](SECURITY.md).

## License

No license (all rights reserved). The repository is published for reading only until a license is chosen.
