# Technical Specification — Tarot Learn

| | |
| --- | --- |
| Status | Draft (awaiting product baseline and stack decision) |
| Updated | 2026-12-27 |
| Companion documents | [Product spec](product-spec.md) · [Design spec](design-spec.md) · [Research](research/README.md) |
| Change history | [Change log](#7-change-log) |

This document is the source of truth for Tarot Learn's technology stack, architectural decision records (ADRs), repository layering, data model, security posture, verification gates, and deployment (`TS-` IDs).

## How to read this document

- Every technical rule carries a stable `TS-NN` ID. Never renumber or reuse retired IDs.
- Do not scaffold runtime packages, frameworks, or infrastructure until the relevant `TS-` decisions are approved by the project owner.

## 1. Stack and platform decision

*Pending product decision `D4` in [product-spec.md](product-spec.md#7-open-decisions).*

## 2. Architectural decision records (ADRs)

| ID | Decision | Status | Date |
| --- | --- | --- | --- |
| `TS-01` | Specification-first repository with OpenSpec changes and automated doc checks | Approved | 2026-12-27 |

## 3. Architecture and package boundaries

*To be defined once the runtime and platform are selected.*

## 4. Data model and content storage

*To be defined. Card dataset licensing, local/cloud persistence, and user progress schema will be specified here.*

## 5. Verification and quality gates

- **Current gates:** `bun run check` (`tooling/check-repo.py` + `openspec validate --all --strict` + `openspec validate --archived`), enforced in CI by `.github/workflows/docs-check.yml` and `.github/workflows/openspec-check.yml`.
- **Future gates:** formatting, linting, typechecking, unit tests, and end-to-end tests will be wired in when the application stack is selected.

## 6. Security and operations

- Public repository hygiene and vulnerability reporting: [SECURITY.md](../SECURITY.md).
- Deployment, backups, and operational runbooks will be added under `docs/guides/` once a runtime target is chosen.

## 7. Change log

| Date | Change |
| --- | --- |
| 2026-12-27 | Created initial technical specification skeleton and recorded `TS-01`. |
