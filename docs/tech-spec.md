# Technical Specification — Tarot Learn

| | |
| --- | --- |
| Status | Working baseline v0.1 (platform and privacy constraints; stack undecided) |
| Updated | 2026-12-27 |
| Companion documents | [Product spec](product-spec.md) · [Design spec](design-spec.md) · [Research](research/README.md) |
| Change history | [Change log](#7-change-log) |

This document is the source of truth for Tarot Learn's platform constraints, architectural decision records (ADRs), local-first storage model, deck asset handling, verification gates, and security posture (`TS-` IDs).

## How to read this document

- Every technical rule carries a stable `TS-NN` ID. Never renumber or reuse retired IDs.
- Unapproved technical suggestions are marked `(proposed)`.
- Do not scaffold application code, UI frameworks, or runtime dependencies until the stack ADR (`TS-06`) is explicitly approved by the project owner.

## 1. Platform and stack direction

- **`TS-02` Mobile-first PWA with Capacitor path (Approved, 2026-12-27).** Build v1 as an installable, offline-capable mobile-first web application (PWA) engineered to package cleanly into native iOS/Android shells via Capacitor without rewriting core UI or storage logic.
  - Avoid server-dependent runtime flows for core reading/journaling (`Q-01`).
  - Abstract storage, camera/file picking, and export APIs behind clean adapters so web and Capacitor native implementations swap cleanly.
- **`TS-06` Frontend framework and build toolchain (Open).** Not chosen yet. Candidate stacks will be evaluated once v1 data flows and screen prototypes are confirmed.

## 2. Architectural decision records (ADRs)

| ID | Decision | Status | Date |
| --- | --- | --- | --- |
| `TS-01` | Specification-first repository with OpenSpec 2.4 tooling and automated hygiene checks | Approved | 2026-12-27 |
| `TS-02` | Mobile-first PWA target with Capacitor-compatible architecture | Approved | 2026-12-27 |
| `TS-03` | Local-first on-device storage and privacy boundary (no mandatory backend/cloud) | Approved | 2026-12-27 |
| `TS-04` | Canonical card IDs, deck-level name translator, extra custom cards, batch import, and relative pin coordinates | Approved (model) / Proposed (import presets) | 2026-12-27 |
| `TS-05` | Portable backup/export format (structured archive + optional Markdown reading export) | Proposed | — |
| `TS-06` | Application framework, local DB library, and test stack | Open | — |
| `TS-07` | Bilingual RU / EN localization (`ru.json`, `en.json`), `{ ru, en }` classical dataset, and unified multilingual search | Approved | 2026-12-27 |

## 3. Architecture and package boundaries

- **`TS-03` Local-first privacy boundary (Approved, 2026-12-27).** All user data — draws, notes, Echo history, personal meanings, symbol annotations, Feeling Shelves, physical card photos, and private imported decks — lives on the user's device (`X-02`, `X-03`).
  - Core features must require zero network requests after initial asset caching (`Q-01`).
  - Domain logic (Echo recurrence queries, pair/triplet matching, deck mapping, backup serialization) should remain framework-free so it can be unit-tested independently of the UI layer `(proposed)`.

## 4. Data model, deck assets, and portability

- **`TS-04` Canonical card model, deck translator, extra cards, and symbol pins.**
  - **Canonical card IDs (Approved, 2026-12-27):** Standard 78 cards use stable, language-independent canonical archetype IDs (for example, `major_00_fool`, `major_09_hermit`, `cups_03`). Extra author cards (79th, 80th, bonus cards per `FR-06.5`) receive deck-scoped custom card IDs and participate identically in draws, Echo, Feeling Shelves, and personal notes.
  - **Deck-level name translator (Approved, 2026-12-27):** Each deck stores optional translation overrides at three levels — `suits`, `courts`, and individual `majors` (`FR-06.6`) — computing deck display titles dynamically without overwriting canonical card IDs or classical metadata.
  - **Orientation on draw records (Approved, 2026-12-27):** Every logged draw records `orientation: "upright" | "reversed"` (default `"upright"` when reversed tracking is disabled) so Echo queries can aggregate per card while detecting consecutive reversed streaks (`FR-01.5`, `FR-02.5`).
  - **Starter deck asset pipeline (Approved, 2026-12-27):** Source the public-domain 1909/1910 Rider-Waite-Smith scans from Wikimedia Commons or Internet Archive (`FR-06.1`). Process images via a repeatable **Sharp** script into a unified `2:3` aspect ratio, WebP format (`900 px`), named by canonical archetype IDs (`major_00_fool.webp`, `cups_03.webp`), targeting **~5 MB** total for all 78 cards.
  - **Private custom decks:** Store user-imported card images and physical card photos locally on device (e.g., IndexedDB blobs / OPFS on web, filesystem storage under Capacitor `(proposed)`). Never upload user deck images to a shared backend (`X-03`).
  - **Batch import presets (Proposed):** Support multi-file selection and reusable mapping presets (filename pattern, numeric order, Major/Minor suit folders) so importing 78 cards requires seconds rather than 78 manual forms (`FR-06.3`).
  - **Relative symbol coordinates (Proposed):** Store Detail Inspector pin locations and circular crop regions as normalized coordinates (`0.0–1.0` relative to image width/height) so pins stay aligned across screen densities and resized imports.
- **`TS-05` Backup and export portability (Proposed).**
  - Provide full lossless backup/restore of structured user data (JSON archive with schema version; optional inclusion or separate export of local deck images/photos depending on archive size).
  - Consider an additional human-readable Markdown export of journal entries and personal meanings for users migrating to or from Obsidian/Day One (`X-04`).
- **`TS-07` Bilingual i18n, dataset schema, and unified search (Approved, 2026-12-27).**
  - **UI localization:** Extract all interface labels, focus lenses, Comic connectors, and camp micro-copy into structured `ru.json` and `en.json` locale dictionaries (culturally adapted rather than auto-translated, `X-06`).
  - **Classical dataset schema (anti-overload):** Key `Classical ↗` reference entries by canonical archetype ID with `{ ru, en }` localized fields limited to `name`, `essence`, `keywords`, `light`, and `shadow` (so reversed cards can automatically order `shadow` first, `FR-01.5`):

    ```json
    {
      "id": "major_09_hermit",
      "arcana": "major",
      "number": 9,
      "name": {
        "ru": "Отшельник",
        "en": "The Hermit"
      },
      "essence": {
        "ru": "Пауза от внешнего шума, чтобы услышать собственный ответ.",
        "en": "Stepping away from the noise to hear your own answer."
      },
      "keywords": {
        "ru": ["тишина", "поиск", "автономность", "фонарь"],
        "en": ["stillness", "seeking", "autonomy", "lantern"]
      },
      "light": {
        "ru": "Ясность в одиночестве, зрелое решение без спешки.",
        "en": "Clarity in solitude, a mature decision without rushing."
      },
      "shadow": {
        "ru": "Изоляция из страха, зависание в анализе вместо шага.",
        "en": "Isolation out of fear, overthinking instead of acting."
      }
    }
    ```

  - **Unified multilingual search:** Index and query normalized strings across classical `ru` names, classical `en` names, and active deck translated/custom names simultaneously (`FR-06.7`).
  - **Personal notes:** Store user notes and personal meanings verbatim in the language written by the author without translation.

## 5. Verification and quality gates

- **Current gates:** `bun run check` (`tooling/check-repo.py` + `openspec validate --all --strict` + `openspec validate --archived`) and `bun run check:ci` (`--require-archived`), enforced in CI by `.github/workflows/docs-check.yml` and `.github/workflows/openspec-check.yml`.
- **Future gates:** formatting, linting, typechecking, unit tests for domain logic (Echo, Comic, symbol mapping, import presets, backup round-trip), and phone-width (`390 px`) WebKit/Chromium visual & end-to-end tests once the stack (`TS-06`) is chosen.

## 6. Security and operations

- Public repository hygiene, local-only data boundary, and vulnerability reporting: [SECURITY.md](../SECURITY.md).
- Because v1 is local-first with no mandatory cloud backend, the primary operational risk is accidental local data loss (browser storage eviction); mitigation requires persistent storage requests (`navigator.storage.persist()` where supported `(proposed)`) and prominent backup export/restore (`FR-06.4`).

## 7. Change log

| Date | Change |
| --- | --- |
| 2026-12-27 | Created initial technical specification skeleton and recorded `TS-01`. |
| 2026-12-27 | Recorded approved platform and privacy constraints (`TS-02`, `TS-03`), proposed deck/pin/backup architecture (`TS-04`, `TS-05`), and open stack decision (`TS-06`). |
| 2026-12-27 | Added canonical card IDs, deck-level name translator, extra cards, orientation tracking (`TS-04`), and bilingual RU/EN i18n + unified search architecture (`TS-07`). |
| 2026-12-27 | Specified starter RWS 1909/1910 Sharp/WebP asset pipeline (`2:3`, `900 px`, ~5 MB target in `TS-04`) and anti-overload JSON schema for `Classical ↗` (`TS-07`). |
