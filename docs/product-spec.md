# Product Specification — Tarot Learn

| | |
| --- | --- |
| Status | Draft (discovery phase) |
| Updated | 2026-12-27 |
| Companion documents | [Design spec](design-spec.md) · [Tech spec](tech-spec.md) · [Research](research/README.md) |
| Change history | [Change log](#8-change-log) |

This document is the source of truth for **what** Tarot Learn is and **why**: audience, learning principles, scope, user-visible behavior, quality targets, acceptance checks, and open decisions. Layouts, visual system, and copy belong to [design-spec.md](design-spec.md) (`DS-` IDs). Stack, architecture, and data storage belong to [tech-spec.md](tech-spec.md) (`TS-` IDs).

## How to read this document

**Normative status.** Every numbered rule is required for the first version unless marked:

- **Open**: depends on unfinished research or feasibility work. Do not assume an outcome.
- **Pending approval**: needs an explicit owner decision with a date before implementation.
- **Planned**: deferred past the first version.

**Stable IDs.** IDs are never renumbered or reused. Retired IDs are listed in [Change log](#8-change-log).

| Prefix | Meaning | Example |
| --- | --- | --- |
| `FR-NN` | Functional area | `FR-01` Learning sessions |
| `FR-NN.M` | Individual functional requirement | `FR-01.1` Daily practice loop |
| `X-NN` | Cross-cutting rule applying to all areas | `X-01` Offline resilience |
| `Q-NN` | Quality requirement | `Q-01` Accessibility |
| `AC-NN` | Acceptance check | `AC-01` Complete first study session |
| `D1–DN` | Major product decision areas | `D1` Target deck tradition |

## 1. Purpose and audience

*Pending discovery research ([docs/research/](research/README.md)).*

- **Audience:** *(Open — define primary learner persona: absolute beginners, returning learners, daily practitioners, or mixed.)*
- **Problem statement:** *(Open — document where learners get stuck when learning Tarot and why existing tools fall short.)*
- **Product statement:** *(Open — one-sentence definition of Tarot Learn once discovery concludes.)*

## 2. Principles

*Pending owner confirmation after discovery.*

- **What Tarot Learn is:** *(Open)*
- **What Tarot Learn must not do:** *(Open)*

## 3. Scope

### 3.1 First-version capabilities

*To be populated after discovery and v1 scoping.*

| Capability | Requirements | Status |
| --- | --- | --- |
| *(Pending discovery)* | — | Open |

### 3.2 Out of scope for v1

*To be populated alongside v1 capabilities.*

## 4. Cross-cutting rules

*None locked yet (`X-01` onward will be added once baseline rules are approved).*

## 5. Functional requirements

*None locked yet (`FR-01` onward will be added once discovery concludes).*

## 6. Quality requirements and acceptance checks

*None locked yet (`Q-01` and `AC-01` onward will be added alongside v1 requirements).*

## 7. Open decisions

| ID | Question | Options / notes | Status |
| --- | --- | --- | --- |
| `D1` | Primary audience and entry level | Complete beginners vs. intermediate readers vs. both | Open |
| `D2` | Deck tradition and artwork licensing | Rider-Waite-Smith (public domain 1909 deck) vs. custom/multiple decks | Open |
| `D3` | Core learning method | Spaced repetition, visual symbolism cues, contextual reading scenarios, or a mix | Open |
| `D4` | Target platform for v1 | Mobile-first web / PWA vs. native iOS vs. cross-platform | Open |
| `D5` | Product language(s) | English UI, Russian UI, or bilingual from v1 | Open |

## 8. Change log

| Date | Change |
| --- | --- |
| 2026-12-27 | Created initial discovery-phase specification skeleton and open decision register (`D1`–`D5`). |
