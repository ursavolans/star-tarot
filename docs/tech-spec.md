# Technical Specification — Tarot Learn

| | |
| --- | --- |
| Status | Approved v1.0 technical baseline (`TS-01`–`TS-07`) |
| Updated | 2026-12-27 |
| Companion documents | [Product spec](product-spec.md) · [Design spec](design-spec.md) · [Research](research/README.md) |
| Change history | [Change log](#7-change-log) |

This document is the source of truth for Tarot Learn's platform constraints, architectural decision records (ADRs), local-first storage model, deck asset handling, verification gates, and security posture (`TS-` IDs).

## How to read this document

- Every technical rule carries a stable `TS-NN` ID. Never renumber or reuse retired IDs.
- Unapproved technical suggestions are marked `(proposed)`.
- `packages/domain` stays strictly framework-free and browser-safe (`TS-03`, `TS-06`).

## 1. Platform and stack direction

- **`TS-02` Mobile-first PWA with Capacitor path (Approved, 2026-12-27).** Build v1 as an installable, offline-capable mobile-first web application (PWA) engineered to package cleanly into native iOS/Android shells via Capacitor without rewriting core UI or storage logic.
  - Avoid server-dependent runtime flows for core reading/journaling (`Q-01`).
  - Abstract storage, camera/file picking, and export APIs behind clean adapters so web and Capacitor native implementations swap cleanly.
- **`TS-06` Application stack and Bun workspace layering (Approved, 2026-12-27; aligned with `zunh-dev/tonaris` static PWA slice).**
  - **Runtime & tooling:** Bun (`1.4.5+`, sole runtime for dev/build/test scripts), TypeScript (native/strict `tsc --noEmit`), `oxlint` + `oxfmt`, Playwright (`webkit` at `390 px` for e2e once added).
  - **Web app (`apps/web`):** Vite + React 19 + TanStack Router (client-side SPA, static `dist/` output ready for PWA hosting and Capacitor WebView) + `vite-plugin-pwa` (Workbox offline precaching).
  - **Design system (`packages/ui`):** Tailwind CSS v4 + semantic `tokens.css` (Light Paper default + Dark Cosmos) + `@base-ui/react` + `lucide-react` + offline self-hosted `@fontsource` fonts (`Alice`, `Golos Text`, `PT Mono`).
  - **Domain (`packages/domain`):** Pure framework-free TypeScript + Zod 4 schemas + `minisearch` (bilingual + indie fuzzy search) + `fflate` (low-memory `.zip` backup/restore + Obsidian `.md` export) + `bun test` unit suites.
  - **Local persistence (`apps/web/src/db`):** Dexie.js (`dexie` + `dexie-react-hooks`) over IndexedDB + `browser-image-compression`.
  - **Layering rule:** `apps/web → packages/domain, packages/ui`; `packages/ui →` no DB/domain; `packages/domain →` zero React, DOM, IndexedDB, or Node/Bun runtime imports.

## 2. Architectural decision records (ADRs)

| ID | Decision | Status | Date |
| --- | --- | --- | --- |
| `TS-01` | Specification-first repository with OpenSpec 2.4 tooling and automated hygiene checks | Approved | 2026-12-27 |
| `TS-02` | Mobile-first PWA target with Capacitor-compatible architecture | Approved | 2026-12-27 |
| `TS-03` | Local-first on-device storage (`IndexedDB` via `Dexie.js`) and privacy boundary | Approved | 2026-12-27 |
| `TS-04` | Canonical card IDs, RU/EN deck name translator (with Russian genitive), extra cards, WebP compression, and deck-scoped S/M/L symbol pins | Approved (model/compression/pins) / Proposed (import presets) | 2026-12-27 |
| `TS-05` | Split backup scopes (fast journal backup + low-memory full media archive with optional Obsidian `.md`) and monthly reminder | Approved | 2026-12-27 |
| `TS-06` | Application stack (`Bun`, `Vite`, `React 19`, `TanStack Router`, `Tailwind v4`, `Base UI`, `Zod 4`, `Dexie`, `minisearch`, `fflate`, `vite-plugin-pwa`, `Capacitor`) and Bun workspace layering | Approved | 2026-12-27 |
| `TS-07` | Bilingual RU / EN localization (`ru.json`, `en.json`), `{ ru, en }` classical dataset, and unified multilingual search | Approved | 2026-12-27 |

## 3. Architecture and package boundaries

- **`TS-03` Local-first storage (`IndexedDB` + `Dexie.js`) and privacy boundary (Approved, 2026-12-27).** All user data — draws, notes, Echo history, personal meanings, symbol annotations, Feeling Shelves, physical card photos, and private imported decks — lives on the user's device in **IndexedDB** wrapped with **Dexie.js** (avoiding `localStorage`'s ~5 MB limit and comfortably supporting hundreds of megabytes of offline images, `X-02`, `X-03`).
  - Core features must require zero network requests after initial asset caching (`Q-01`).
  - Domain logic (Echo recurrence queries, pair/triplet matching, deck mapping, backup serialization) should remain framework-free so it can be unit-tested independently of the UI layer `(proposed)`.

## 4. Data model, deck assets, and portability

- **`TS-04` Canonical card model, deck translator, extra cards, and symbol pins.**
  - **Canonical card IDs (Approved, 2026-12-27):** Standard 78 cards use stable, language-independent canonical archetype IDs (for example, `major_00_fool`, `major_09_hermit`, `cups_03`). Extra author cards (79th, 80th, bonus cards per `FR-06.5`) receive deck-scoped custom card IDs and participate identically in draws, Echo, Feeling Shelves, and personal notes.
  - **Deck-level name translator (Approved, 2026-12-27):** Each deck stores optional translation overrides at three levels — `suits` (with `{ en, ruNom, ruGen }` so Russian cards render grammatically as *Брат Мотыльков* while suit headers use *Мотыльки*), `courts`, and individual `majors` / per-card overrides (`FR-06.6`) — computing display titles dynamically without overwriting canonical card IDs or classical metadata.
  - **Draw record fields (Approved, 2026-12-27):** Every logged draw stores `orientation: "upright" | "reversed"` (default `"upright"`), optional `outcomeText` (*"How it played out"*, `FR-01.6`), and `isAnchor: boolean` (`★` Anchor Echo pin, `FR-02.4`) so Echo queries can compute both cold-start suit/number echoes and capped high-signal Echo Flash rows (`FR-02.1`–`FR-02.5`).
  - **Starter deck asset pipeline (Approved, 2026-12-27; verified source):** Source the authentic public-domain 1909 *Roses & Lilies* ("Pam A") scans from Wikimedia Commons (`Category:Rider-Waite tarot deck (Roses & Lilies)` — 78 cards + 1909 card back, `~825 × 1430 px`, see [2026-12-27-rws-1909-public-domain-sources.md](research/2026-12-27-rws-1909-public-domain-sources.md)). Refer to the deck as **Waite–Smith 1909** (avoiding the trademarked *"Rider-Waite"* name and 1971 recolored editions). Process images via a reproducible **Sharp** script resizing to `height = 900 px` while **preserving the authentic `~1:1.73` aspect ratio** (no destructive `2:3` crop that would clip Pamela Colman Smith's bottom titles), encoded as WebP (`q=80–82`) under canonical IDs (`major_00_fool.webp`, `cups_03.webp`, `card_back.webp`), targeting **~4–5 MB** total.
  - **Private custom decks and client-side photo compression (Approved, 2026-12-27):** Store user-imported card images and physical card photos locally in IndexedDB (via Dexie.js on web, with a clean adapter path to Capacitor filesystem storage if needed). Any photo uploaded from camera or gallery is automatically compressed in the browser via **`browser-image-compression`** (max `900 px` on the long edge, **WebP**, quality `0.8`), keeping each card around **60–100 KB** and a full 78-card custom deck around **5–8 MB**. Never upload user deck images to a shared backend (`X-03`).
  - **Batch import presets (Proposed):** Support multi-file selection and reusable mapping presets (filename pattern, numeric order, Major/Minor suit folders) so importing 78 cards requires seconds rather than 78 manual forms (`FR-06.3`).
  - **Deck-scoped symbol pin coordinates (Approved, 2026-12-27):** Bind each pin to `(deckId, cardId)` because custom decks have different illustrations (`FR-03.3`). Store normalized center coordinates `(x, y)` in `0.0–1.0` plus a discrete circular zoom preset `radiusSize: "s" | "m" | "l"` (`FR-03.4`), while linking across cards and decks via shared symbol tags. Ship a focused starter pin JSON (~12–15 motifs across ~30–40 cards) for the built-in RWS deck (`FR-03.1`).
- **`TS-05` Split backup scopes and Obsidian Markdown export (Approved, 2026-12-27).**
  - To avoid iOS Safari WebView out-of-memory crashes when multiple custom decks (~30+ MB) are present, split backup into two explicit scopes (`FR-06.4`):
    1. **Fast Journal Backup (`<1 MB`):** `data.json` (schema-versioned entries, outcomes, Anchor pins, personal meanings, symbol annotations, Feeling Shelves, deck metadata) plus optional `.md` notes formatted for Obsidian (`X-04`). Default target for the gentle monthly backup reminder.
    2. **Full Media Archive:** structured data plus local custom deck images and physical card photos, assembled using low-memory streaming zip packaging (such as **`fflate`** `(proposed)` instead of buffering an entire multi-deck `JSZip` archive in RAM) or per-deck media bundles.
  - Track the last backup timestamp locally to power the monthly reminder.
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

- **Current gates:** `bun run check` (`format:check`, `lint`, `typecheck`, `bun test`, `tooling/check-repo.py`, `openspec validate --all --strict`, `openspec validate --archived`), `bun run build`, and `bun run check:ci` (`--require-archived`).
- **Next gate:** Playwright WebKit `390 px` visual/e2e smoke tests as screens mature.

## 6. Security and operations

- Public repository hygiene, local-only data boundary, and vulnerability reporting: [SECURITY.md](../SECURITY.md).
- **iOS Safari storage eviction protection (Approved, 2026-12-27):** Because v1 is local-first with no mandatory cloud backend, protect on-device IndexedDB data through three layers:
  1. Request persistent storage at app startup via `navigator.storage.persist()`.
  2. Detect installed mode (`window.matchMedia("(display-mode: standalone)").matches` / `navigator.standalone`) and show the gentle Home Screen install prompt (`FR-06.8`) **only when running outside standalone mode** — especially when the user imports their first custom deck.
  3. Surface a gentle monthly reminder to download a fast journal backup (`FR-06.4`, `TS-05`).

## 7. Change log

| Date | Change |
| --- | --- |
| 2026-12-27 | Created initial technical specification skeleton and recorded `TS-01`. |
| 2026-12-27 | Recorded approved platform and privacy constraints (`TS-02`, `TS-03`), proposed deck/pin/backup architecture (`TS-04`, `TS-05`), and open stack decision (`TS-06`). |
| 2026-12-27 | Added canonical card IDs, deck-level name translator, extra cards, orientation tracking (`TS-04`), and bilingual RU/EN i18n + unified search architecture (`TS-07`). |
| 2026-12-27 | Specified starter RWS 1909/1910 Sharp/WebP asset pipeline (`2:3`, `900 px`, ~5 MB target in `TS-04`) and anti-overload JSON schema for `Classical ↗` (`TS-07`). |
| 2026-12-27 | Locked local-first storage stack (`IndexedDB` + `Dexie.js` in `TS-03`), client-side photo compression (`browser-image-compression` in `TS-04`), one-click `.zip` backup (`JSZip` + optional Obsidian `.md` in `TS-05`), and iOS Safari persistence mitigations (Section 6). |
| 2026-12-27 | Refined `TS-04` (Russian nominative/genitive suits, `outcomeText` and `isAnchor` on draws, deck-scoped S/M/L symbol pins + starter RWS dataset), split `TS-05` into fast journal vs. low-memory full media backups, and guarded Home Screen install prompt with standalone mode detection (Section 6). |
| 2026-12-27 | Updated `TS-04` with verified Wikimedia Commons 1909 *Roses & Lilies* source, **Waite–Smith 1909** naming hygiene, and aspect-ratio-preserving Sharp WebP resize (`900 px` height, no destructive crop). |
| 2026-12-27 | Approved `TS-06` (`zunh-dev/tonaris`-aligned local-first PWA stack and Bun workspace layering: `packages/domain`, `packages/ui`, `apps/web`). |
