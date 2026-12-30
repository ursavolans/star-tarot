# Technical Specification — Star Tarot

| | |
| --- | --- |
| Status | Active technical baseline (`TS-01`–`TS-07`) and visual reference (`TS-08`) |
| Updated | 2026-12-29 |
| Companion documents | [Product spec](product-spec.md) · [Design spec](design-spec.md) · [Design system](design-system.md) · [Design reference](design-reference.md) · [Research](research/README.md) |
| Change history | [Change log](#7-change-log) |

This document is the source of truth for Star Tarot's platform constraints, architectural decision records (ADRs), local-first storage model, deck asset handling, verification gates, and security posture (`TS-` IDs).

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
  - **Design system (`packages/ui`):** Tailwind CSS v4 + semantic `tokens.css` (Light Paper default + Indigo Dark Cosmos) + `@base-ui/react` + `lucide-react` + offline self-hosted `@fontsource` fonts (`Spectral`, `Golos Text`, `PT Mono`).
  - **Domain (`packages/domain`):** Pure framework-free TypeScript + Zod 4 schemas + `minisearch` (bilingual + indie fuzzy search) + `fflate` (low-memory `.zip` backup/restore + Obsidian `.md` export) + `bun test` unit suites.
  - **Local persistence (`apps/web/src/db`):** Dexie.js (`dexie` + `dexie-react-hooks`) over IndexedDB. Photos are cropped and compressed with the browser's own canvas (`TS-04`).
  - **Layering rule:** `apps/web → packages/domain, packages/ui`; `packages/ui →` no DB/domain; `packages/domain →` zero React, DOM, IndexedDB, or Node/Bun runtime imports.

## 2. Architectural decision records (ADRs)

| ID | Decision | Status | Date |
| --- | --- | --- | --- |
| `TS-01` | Specification-first repository with OpenSpec 2.4 tooling and automated hygiene checks | Approved | 2026-12-27 |
| `TS-02` | Mobile-first PWA target with Capacitor-compatible architecture | Approved | 2026-12-27 |
| `TS-03` | Local-first on-device storage (`IndexedDB` via `Dexie.js`) and privacy boundary | Approved | 2026-12-27 |
| `TS-04` | Canonical card IDs, RU/EN deck name translator (with Russian genitive), progressive & extra cards, WebP compression, deck-scoped S/M/L symbol pins, and deterministic Comic structure engine | Approved (model/progressive capture/compression/pins/structure) / Proposed (batch import presets) | 2026-12-28 |
| `TS-05` | Split backup scopes (fast journal backup + low-memory full media archive with optional Obsidian `.md`) and monthly reminder | Approved | 2026-12-27 |
| `TS-06` | Application stack (`Bun`, `Vite`, `React 19`, `TanStack Router`, `Tailwind v4`, `Base UI`, `Zod 4`, `Dexie`, `minisearch`, `fflate`, `vite-plugin-pwa`, `Capacitor`) and Bun workspace layering | Approved | 2026-12-27 |
| `TS-07` | English-first v1 UI (`en.json`, `ru.json` deferred), `{ ru, en }` classical dataset, and unified multilingual search | Approved | 2026-12-30 |

## 3. Architecture and package boundaries

- **`TS-03` Local-first storage (`IndexedDB` + `Dexie.js`) and privacy boundary (Approved, 2026-12-27).** All user data — draws, notes, Echo history, personal meanings, symbol annotations, Feeling Shelves, physical card photos, and private imported decks — lives on the user's device in **IndexedDB** wrapped with **Dexie.js** (avoiding `localStorage`'s ~5 MB limit and comfortably supporting hundreds of megabytes of offline images, `X-02`, `X-03`).
  - Core features must require zero network requests after initial asset caching (`Q-01`).
  - Domain logic (Echo recurrence queries, pair/triplet matching, deck mapping, backup serialization) should remain framework-free so it can be unit-tested independently of the UI layer `(proposed)`.
  - The settings record keeps `deskDrawId`, the draw resting on Desk (`DS-04`). `null` means the user cleared Desk. A missing value means the newest draw rests there, so older data needs no migration.
  - Database version 2 adds the tables `comics`, `shelves`, `symbolPins`, and `customSymbols`. It only adds tables, so version 1 records stay as they are. `deskComicId` keeps the Comic resting on Desk, in the same way as `deskDrawId`.
  - Database version 3 adds the tables `decks` and `deckImages`. A deck record holds its name, card shape, name translations, extra cards, and for each photographed card only the photo's ID and size. The photo bytes live in `deckImages`, so lists and searches never load them. A photo never changes under its ID: a replacement gets a new one. The starter deck has no record.
  - Database version 4 adds no tables. It fills the new fields of existing records: `system`, `isWhole`, and `hasReversed` of a deck, `text` of an extra card, and `companion` of a draw (`FR-08`).
  - Deletion removes the record at once and keeps it in memory for the undo period (`FR-01.7`) `(proposed)`.
  - Autosaving text fields own their text while focused. Binding them directly to an asynchronous IndexedDB query moves the caret during mid-text edits.

### TS-08 Moth and screen background rendering reference

Recorded 2026-12-28 and updated 2026-12-29 for the approved single-card Desk (`DS-18`) and provisional Echo and Atlas screens (`DS-01`). Exact CSS tokens, coordinates, path strings, and formulas live in [design-system.md](design-system.md); per-screen DOM contracts live in [design-reference.md](design-reference.md). Production UI integration is pending.

- **Background assets (`apps/web/public/backgrounds/`).** Store each section background as an individual, aspect-ratio-clean WebP image so Workbox (`vite.config.ts`, `**/*.webp`) precaches it offline (`Q-01`) without runtime multi-panel cropping or heavy PNG downloads:
  - `desk-moth-indigo.webp` (`756 × 1344`, ~23 KB) — original 35mm darkroom prism butterfly caustics with baked quadratic `#0b1020` shadow-floor alignment (`cover` framing inside `.scene-bg-wrap`; exact formula in [design-system.md](design-system.md#4-baked-indigo-color-grading)).
  - `echo-ripple-indigo.webp` (`1080 × 720`, ~24 KB) — Echo water reflection source.
  - `atlas-fern-indigo.webp` (`860 × 1290`, ~35 KB) — Atlas night herbarium background, rendered with `background-size: cover; background-position: center top` (never `100% 100%`).
  - `portrait-prism-indigo.webp` (`832 × 1248`, ~20 KB) — Card Portrait crystal prism background, rendered as a pure-CSS `520 px` upper stage (`background-size: cover`) scrolling naturally above the reading column with no JS scroll listener.
- **Layer order.** Place the offline WebP photograph and optional `.scene-sheen` catchlight inside `.scene-bg-wrap` (`z-index: -2`, `overflow: hidden`) behind a sparse Canvas 2D layer (`<canvas class="optical-glints">`, `mix-blend-mode: screen`, `z-index: -1`) on Desk. Draw the original scan, floating action rail, writing sheet, and navigation above both. Hide the canvas and decorative depth layers from assistive technology (`aria-hidden="true"`) and ignore pointer events. Never composite effects into deck images, stored photos, or backups.
- **Geometry.** The optical shimmer Canvas uses a `390 × 800` logical coordinate space inside the `430 px` max-width shell (`--app-max-width`, without any prototype toolbar offset). Center the card horizontally on the resting screen with height `min(78cqw, 39svh)` (`max-width: 54cqw`). Scale the backing buffer for display density (`clamp(2, devicePixelRatio, 3)`).
- **Distribution.** Use deterministic seed `20271`, three outer-margin speck zones excluding the central card corridor (`88 < x < 302`), and 4 focal optical lens pinpoints (`together` default; reduced to 2 along the diagonal prism shaft in `trail`, unmounted in `off`). Exact coordinates and formulas live in [design-system.md](design-system.md#5-optical-shimmer-and-living-light-specification-ds-18-ts-08).
- **Timing.** Animate the sparse pinpoints with independent angle-coupled phases at `≥ 30 ms` frame cadence (`~33 fps`). Stop the loop off Desk, in a hidden document, or when shimmer is set to `off`. For reduced motion, draw one calm static frame at rest, disable `.scene-bg` transform, hide `.scene-sheen`, and respond to preference changes.
- **Settings persistence (`FR-06.12`, `FR-06.13`).** Store `backgroundDepth: boolean` (default `true`) and `shimmerMode: "together" | "trail" | "off"` (default `"together"`) in `AppSettingsSchema` (`packages/domain/src/types.ts`) and Dexie `settings` (not ad-hoc `localStorage`), with defaults so `schemaVersion` stays `1` and older backups restore cleanly (`TS-05`).
- **Living Light shutdown (`FR-06.12`).** Check `backgroundDepth` before requesting or listening for `DeviceOrientationEvent`. On disable, discard pending permission results via request token, detach listeners, clear calibration, hide `.scene-sheen`, and reset backdrop offsets (`--dx`, `--dy`, `x = y = 0`). Ignore tilt and pointer input while disabled. Respect `prefers-reduced-motion: reduce`. Verify the off state after reload and after leaving and returning to Desk.
- **Echo and Atlas rendering (`DS-01`).** Keep filters and masks strictly on background layers. Echo keeps a sharp top ripple crop behind a `94 px` sticky header (fading to `111 px`), two blurred lower depth layers (`4 px`, `17 px`), and scroll-linked `--ripple` opacity reduction (`1 → 0.23` over `145 px`); if mobile Safari scroll jank appears during integration, pre-bake the blurred lower band into a companion WebP. Atlas uses a fixed viewport fern layer with `cover` sizing and a protective indigo gradient scrim.
- **Verification.** Check `Together`, `Trail`, and `Off` with the same card at `320`, `390`, and `430` CSS pixels in both `ru` and `en` locales, plus `paper` and `cosmos` themes. Confirm centerline alignment, unchanged card scan pixels, rendered contrast (`Q-03` over brightest reflections at top and scrolled positions), `≥44 px` tap targets, `≥12 px` text, pause/off states, and reduced motion. Switching shimmer or depth settings must leave the draw, note, focus, and scroll position intact.

## 4. Data model, deck assets, and portability

- **`TS-04` Canonical card model, deck translator, extra cards, and symbol pins.**
  - **Canonical card IDs (Approved, 2026-12-27):** Standard 78 cards use stable, language-independent canonical archetype IDs (for example, `major_00_fool`, `major_09_hermit`, `cups_03`). Extra author cards (79th, 80th, bonus cards per `FR-06.5`) receive deck-scoped custom card IDs and participate identically in draws, Echo, Feeling Shelves, and personal notes.
  - **Deck-level name translator (Approved, 2026-12-27):** Each deck stores optional translation overrides at three levels — `suits` (with `{ en, ruNom, ruGen }` so Russian cards render grammatically as *Брат Мотыльков* while suit headers use *Мотыльки*), `courts`, and individual `majors` / per-card overrides (`FR-06.6`) — computing display titles dynamically without overwriting canonical card IDs or classical metadata.
  - **Draw record fields (Approved, 2026-12-27):** Every logged draw stores `orientation: "upright" | "reversed"` (default `"upright"`), optional `outcomeText` (*"How it played out"*, `FR-01.6`), and `isAnchor: boolean` (`★` Anchor Echo pin, `FR-02.4`) so Echo queries can compute both cold-start suit/number echoes and capped high-signal Echo Flash rows (`FR-02.1`–`FR-02.5`).
  - **Starter deck asset pipeline (Approved, 2026-12-27; verified source):** Source the authentic public-domain 1909 *Roses & Lilies* ("Pam A") scans from Wikimedia Commons (`Category:Rider-Waite tarot deck (Roses & Lilies)` — 78 cards + 1909 card back, `~825 × 1430 px`, see [2026-12-27-rws-1909-public-domain-sources.md](research/2026-12-27-rws-1909-public-domain-sources.md)). Refer to the deck as **Waite–Smith 1909** (avoiding the trademarked *"Rider-Waite"* name and 1971 recolored editions). Process images via `tooling/fetch-waite-smith-1909.py` using `cwebp` (`libwebp`), resizing to `height = 900 px` while **preserving the authentic `~1:1.73` aspect ratio** (no destructive `2:3` crop that would clip Pamela Colman Smith's bottom titles), encoded as WebP (`q=80–82`) under canonical IDs (`major_00_fool.webp`, `cups_03.webp`, `card_back.webp`) in `apps/web/public/decks/waite-smith-1909/`, targeting **~4–5 MB** total.
  - **Card systems (Approved, 2026-12-28).** `deck.system` is `waite`, `marseille`, `thoth`, `lenormand`, or `oracle` (`FR-08.1`). The three tarot systems share the 78 card IDs. An ID names the archetype and not the printed number: `major_08_strength` is VIII in Waite–Smith and XI in the other two, and `wands_14` is the Waite–Smith King and the Thoth Knight. Names, numerals, order, and references come from the dataset of the system. Lenormand cards have IDs like `lenormand_01_rider`. Oracle cards are extra cards of their deck.
  - **Built-in decks (Approved, 2026-12-28; source: [public-domain decks report](research/2026-12-28-public-domain-decks-and-card-systems.md)).** `LIBRARY_DECKS` in `packages/domain` lists Waite–Smith 1909, Jean Dodal, and Petit Lenormand `(proposed)` in the same `Deck` shape as the user's decks. They have no database record. `tooling/fetch-bnf-decks.py` downloads the scans, trims the edge of the scan, brings the cards of a deck to one size (`900 px` high, WebP), and writes them to `apps/web/public/decks/<deckId>/`.
  - **Offline built-in decks (Approved, 2026-12-28).** Only Waite–Smith is precached with the app. The other two are cached at runtime. The app fetches a whole deck when the user chooses it, so it works offline from then on (`Q-01`).
  - **Mixed decks (Approved, 2026-12-28).** `draw.companion` is `{ deckId, cardId }` or `null`. A Comic card has its own `deckId` only when it differs from the deck of the Comic. Pictures and names always come from the deck of that card. `settings.mixDecks` only shows the controls and never hides stored cards (`FR-08.2`).
  - **Private custom decks, progressive capture, and client-side photo compression (Approved, 2026-12-27; updated 2026-12-28):** Store user-created deck shells, user-imported card images, and physical card photos locally in IndexedDB (via Dexie.js on web, with a clean adapter path to Capacitor filesystem storage if needed). Any photo uploaded from camera or gallery is automatically compressed in the browser (max `900 px` on the long edge, **WebP**, quality `0.8`), keeping each card around **60–100 KB** and a full 78-card custom deck around **5–8 MB**. Under progressive deck building (`FR-06.9`), attaching a physical photo during a custom-deck draw writes that compressed WebP directly to the `(deckId, cardId)` slot so future pulls reuse it automatically. Never upload user deck images to a shared backend (`X-03`).
    - **One canvas step (Approved, 2026-12-28):** cropping, straightening, and compression happen in a single canvas step, without a compression library, so a photo is encoded only once. Safari cannot write WebP, so there the app saves JPEG at quality `0.85`.
    - **Card detection (Approved, 2026-12-28):** it runs on the device on a copy of `200 px`. It compares the photo with its own edges and finds the tilted box of the card (`findCard` in `packages/domain`). When it finds nothing, the frame starts from the centre of the photo.
  - **Deterministic combination structure engine (Approved, 2026-12-28):** Compute Practice: Comic structural facts (`FR-04.5` — Major vs. Minor Arcana anchor weight, elemental reinforcement/tension pairs, and repeated suits or numbers) as pure, framework-free functions in `packages/domain` covered by `bun test` unit suites, requiring zero network calls or AI models.
  - **Batch import presets (Proposed):** Support multi-file selection and reusable mapping presets (filename pattern, numeric order, Major/Minor suit folders) so importing 78 cards requires seconds rather than 78 manual forms (`FR-06.3`). Names are matched in Russian and English, with the deck's own names included. Order mode offers three suit orders. Folders are not read, because phones do not offer them. Names and order follow the system of the deck. For an oracle every photo becomes a new card with the name of its file (Approved, 2026-12-28).
  - **Deck-scoped symbol pin coordinates (Approved, 2026-12-27):** Bind each pin to `(deckId, cardId)` because custom decks have different illustrations (`FR-03.3`). Store normalized center coordinates `(x, y)` in `0.0–1.0` plus a discrete circular zoom preset `radiusSize: "s" | "m" | "l"` (`FR-03.4`), while linking across cards and decks via shared symbol tags. Ship a focused starter pin JSON (~12–15 motifs across ~30–40 cards) for the built-in RWS deck (`FR-03.1`).
- **`TS-05` Split backup scopes and Obsidian Markdown export (Approved, 2026-12-27).**
  - To avoid iOS Safari WebView out-of-memory crashes when multiple custom decks (~30+ MB) are present, split backup into two explicit scopes (`FR-06.4`):
    1. **Fast Journal Backup (`<1 MB`):** `data.json` (schema-versioned entries, outcomes, Anchor pins, personal meanings, symbol annotations, Feeling Shelves, deck metadata) plus optional `.md` notes formatted for Obsidian (`X-04`). Default target for the gentle monthly backup reminder.
    2. **Full Media Archive:** structured data plus local custom deck images and physical card photos, assembled using low-memory streaming zip packaging (`fflate`, `TS-06`) instead of buffering an entire multi-deck archive in RAM.
  - Track the last backup timestamp locally to power the monthly reminder.
  - The fast backup carries Comics, shelves, pins, and custom symbols. Each new list or field has a default in the schema, so `schemaVersion` stays `1` and older archives restore without conversion.
  - **Archive layout (Approved, 2026-12-28):** the full archive has the layout of the fast one plus `decks/<deckId>/<cardId>.<type>`. Photos are read from the database and written to the zip one at a time with `fflate`. `lastBackupAt` and `lastMediaBackupAt` are separate. Restore drops links to photos that neither the file nor the device has.
- **`TS-07` English-first UI (v1), i18n readiness, and unified search (Approved, 2026-12-27; updated 2026-12-30).**
  - **UI localization:** Ship v1 with English UI (`en.json`) active by default and hide the Console language switcher (`D5`, `X-06`). Retain the structured `i18n` layer and existing `ru.json` dictionary intact for post-v1 (`Planned`) without hardcoding UI strings inside components.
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

  - **References by system (Approved, 2026-12-28):** Marseille and Thoth override the shared tarot dataset where their names, numbers, or meanings differ. A numbered Thoth card also has an `epithet`. Lenormand has its own dataset with `essence` and `keywords`, without `light` and `shadow`. All texts are the project's own words and need the owner's review `(proposed)`.
  - **Unified multilingual search:** Index and query normalized strings across classical `ru` names, classical `en` names, and active deck translated/custom names simultaneously (`FR-06.7`). Lenormand numbers, other common names of its cards, and Thoth titles are indexed too.
  - **Personal notes:** Store user notes and personal meanings verbatim in the language written by the author without translation.

## 5. Verification and quality gates

- **Current gates:** `bun run check` (`format:check`, `lint`, `typecheck`, `bun test`, `tooling/check-repo.py`, `openspec validate --all --strict`, `openspec validate --archived`), `bun run build`, and `bun run check:ci` (`--require-archived`).
- **Theme gate `(proposed, 2026-12-28)`:** `packages/ui/src/tokens.test.ts` checks the contrast of every theme in `tokens.css` as part of `bun test` (`DS-19`, `Q-03`).
- **Next gate:** Playwright WebKit `390 px` visual/e2e smoke tests as screens mature.

## 6. Security and operations

- Public repository hygiene, local-only data boundary, and vulnerability reporting: [SECURITY.md](../SECURITY.md).
- Operational runbooks: [Local setup guide](guides/local-setup.md) and [Deployment guide](guides/deploy.md).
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
| 2026-12-28 | Documented `deskDrawId` and the autosave field rule in `TS-03`. |
| 2026-12-28 | Documented database version 2, `deskComicId`, and undo in `TS-03`, backup defaults in `TS-05`, and the proposed theme contrast gate in Section 5. |
| 2026-12-28 | Documented database version 3 in `TS-03`. Approved cropping and compression in one canvas step, the JPEG fallback, and card detection in `TS-04`, and the full archive layout in `TS-05`. Removed `browser-image-compression`. |
| 2026-12-28 | Added approved progressive custom-deck card slot storage (`FR-06.9`) and pure `packages/domain` deterministic Comic structure engine (`FR-04.5`) to `TS-04`. |
| 2026-12-28 | Documented card systems, built-in decks and their offline cache, mixed decks (`TS-04`), database version 4 (`TS-03`), and references by system (`TS-07`). |
| 2026-12-28 | Renamed document header from working title Tarot Learn to Star Tarot, aligned starter deck pipeline note with `tooling/fetch-waite-smith-1909.py` (`cwebp`), aligned `TS-05` with approved `fflate` (`TS-06`), and linked operational guides in Section 6. |
| 2026-12-28 | Recorded the Moth rendering reference, particle parameters and checks for Together and Trail (`TS-08`). |
| 2026-12-29 | Added the Living Light input and shutdown rules to `TS-08`. |
| 2026-12-29 | Recorded Indigo color values and layer boundaries in `TS-08`. |
| 2026-12-29 | Recorded the Echo and Atlas background studies alongside the Desk reference (`TS-08`). |
| 2026-12-29 | Reconciled `TS-08` with baked offline WebP backgrounds in `apps/web/public/backgrounds/`, `30 ms` Living Light frame cadence, `AppSettingsSchema` fields (`backgroundDepth`, `shimmerMode`), updated `TS-06` display font to `Spectral`, and linked [design-system.md](design-system.md) and [design-reference.md](design-reference.md). |
| 2026-12-29 | Added `portrait-prism-indigo.webp` and pure-CSS Card Portrait upper-stage rendering reference to `TS-08`. |
| 2026-12-29 | Updated `TS-08` for 2027 Smoked Midnight Indigo (`#0b1020`), `756 × 1344` Prism Butterfly Caustics `desk-moth-indigo.webp` (`cover` framing), sparse optical pinpoint shimmer (`seed 20271`), and quiet Living Light CSS parallax/sheen layer. |
| 2026-12-30 | Updated `TS-07` for English-only v1 UI (`D5`, `X-06`), keeping `i18n` scaffolding, `ru.json`, and multilingual search intact for post-v1. |
