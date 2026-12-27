# Design Specification — Tarot Learn

| | |
| --- | --- |
| Status | Working baseline v0.3 (Option B IA & 3-role typography approved; theme palette and secondary flow review pending) |
| Updated | 2026-12-27 |
| Companion documents | [Product spec](product-spec.md) · [Tech spec](tech-spec.md) · [Research](research/README.md) |
| Change history | [Change log](#6-change-log) |

This document is the source of truth for Tarot Learn's visual direction, anti-overload layout principles, information architecture, key screens, states, and voice (`DS-` IDs). Functional promises live in [product-spec.md](product-spec.md) (`FR-` IDs) and are not duplicated here. When visual studies produce approved screen geometry and code tokens, dedicated `docs/design-reference.md` and `docs/design-system.md` files may be added.

## How to read this document

- Every design rule carries a stable `DS-NN` ID. Never renumber or reuse retired IDs.
- Unapproved layout or component proposals are marked `(proposed)` until confirmed by the owner.
- Raw mood boards, visual reference images, competitor screenshots, local HTML drafts, and design exports stay strictly outside git in `docs/references/` and `docs/drafts/`.

## 1. Visual direction and anti-overload principles

- **`DS-01` Aesthetic direction ("high cosmos × cozy everyday life").** Lo-fi cosmic camp blended with analog film magic and gentle self-irony. The interface feels intimate, calm, tactile, and alive — avoiding both solemn esoteric kitsch and sterile App Store templates.
- **`DS-02` Passe-partout frame around the card.** The interface acts as a quiet archival mount and study lab around external card artwork. Card art is presented cleanly by default without permanent text overlays, badges, or heavy nested card-in-card containers.
- **`DS-03` Anti-overload and context-sensitive camp intensity.** Daily reading and study screens remain sparse and breathable so attention stays on the artwork and the user's own thought. Playful camp and self-irony are calibrated carefully so humor never clashes with a heavy or vulnerable day:
  - everyday writing and reflection surfaces stay warm, calm, and observant;
  - personal humor lives primarily in user-named Feeling Shelves and rotating subtle micro-copy on deliberate peaks (**Empty Desk** before drawing, capped **Echo Flash** milestones, and optional **Shareable spread collages** pending `D6`).

## 2. Information architecture and navigation

- **`DS-04` Three-part IA — Option B ("Desk · Echo · Atlas" + Console in header) (Approved, 2026-12-27).** Capabilities are distributed across three frequency orbits so occasional tools never crowd daily study:
  - **Bottom navigation (3 calm pillars):**
    1. **Desk (`Стол`)** — *Orbit 1 (now):* quiet entry canvas, `Card of the Day | Comic` mode switcher, active Card Dossier resting on the desk until replaced, and capped Echo Flash on repeats (`FR-01`, `FR-02.3`, `FR-04`).
    2. **Echo (`Эхо`)** — *Orbit 1–2 (time & memory):* active pattern strip (including cold-start suit/number echoes and entries open for a later outcome), quick filter pills, and month-collapsed chronological timeline of all draws and Comics (`FR-02`).
    3. **Atlas (`Атлас`)** — *Orbit 2 (personal wiki):* top switcher `Shelves | Symbols | All 78`, unified RU/EN/indie search, and Card Portrait view (`FR-03`, `FR-05`, `FR-06.7`).
  - **Header action — Console (*Orbit 3, rare setup*):** quiet top-right sliders icon opening Console (deck manager, batch import & presets, RU/EN Deck Name Translator, 79+ extra cards, *Use reversed cards* toggle, RU/EN language switcher, fast/full backups — `FR-01.5`, `FR-06`). Never occupies a bottom tab slot.

## 3. Key screens, states, and flows

### `DS-05` Desk — Empty state (before drawing or logging)

- Calm entry stage with space for light cosmic-camp atmosphere and gentle self-irony (`DS-03`).
- Presents a one-line anchor question input, compact focus lens chips (such as *Resource*, *Choice*, *Advice*, *Action*), and two clear actions: **Log from table** (2-second fuzzy search, optional photo, `FR-01.2`) and **Draw a card** (from the active deck).

### `DS-06` Desk — Card Dossier (Card of the Day)

- **Default state:** two-layer card header (`DS-13`), unobstructed card artwork framed in passe-partout space (`DS-02`, `X-01`), anchor question/lens line (when set), clean **lavender capsule** for the user's first thought (`FR-01.3`), and a quiet time-agnostic strip below for recording **Later: how did it play out?** (`FR-01.6`).
- **On-tap observation prompt:** eye-training prompts stay hidden behind a small `? Prompt` trigger inside the lavender capsule header so the writing area stays clean when the user already knows what to write (`FR-01.3`).
- **Reversed card presentation:** the `↑ Upright` / `↓ Reversed` switch appears only when *Use reversed cards* is enabled in Console (`FR-01.5`); switching to reversed smoothly rotates card artwork 180° inside the passe-partout frame.
- **Tucked secondary capsules:** four quiet pills below the note strip for opt-in actions:
  - `Detail layer` (toggles visual pins on card art, `DS-07`);
  - `Classical ↗` (opens a mobile bottom sheet with four compact anti-overload blocks — *Essence*, *Keywords*, *Light*, *Shadow* — ordering *Shadow* first when reversed);
  - `Echo` (opens capped Echo Flash / card recurrence view, `DS-08`);
  - `+ To my meanings` (adds a phrase to the user's personal card dictionary).

### `DS-07` Detail Inspector and Symbol Dictionary

- **Pin layer:** symbol pins appear on top of card artwork only when `Detail layer` is activated (`X-01`).
- **Detail bottom sheet:** tapping a pin opens a bottom sheet with a **circular crop** of the artwork fragment, symbol tags, the user's personal impression, and a direct jump to `Atlas → Symbols` for all cards sharing that symbol (`FR-03.2`, `FR-03.3`).
- **Simple user pin creation:** tapping a point on any deck's artwork drops a circular loupe with three fixed sizes (`S`, `M`, `L`), tag picker, and one-line impression (`FR-03.4`).

### `DS-08` Echo Flash and Echo tab

- **Echo Flash (repeat trigger on Desk):** elevates the cosmic-camp tone slightly with a wry recognition headline and a strict cap of **2–3 highest-signal rows** (most recent appearance, pinned `★` Anchor Echo, or same-lens match), showing date, `↑/↓` when reversed mode is on, short takeaway, and *"How it played out"* outcome (`FR-02.3`). Includes a quiet `All N echoes →` link and an optional milestone nudge to distill one phrase into *My meanings* (`FR-02.4`).
- **Echo tab (chronology & patterns):** top pattern strip surfaces cold-start suit/number echoes, monthly repeats, and draws open for a later outcome; filter capsules narrow by `All`, `★ Anchors`, `With outcome`, `Comics`, and `↓ Reversed`; older months collapse cleanly by default.

### `DS-09` Desk — Practice: Comic (2-card warm-up / 3-card triplet)

- Accessible directly via the `Card of the Day | Comic` segmented control at the top of **Desk** (`DS-04`).
- Displays 2 or 3 cards in sequence connected by tappable logical connector chips (`but`, `through`, `so`, etc., `FR-04.1`, `FR-04.2`), a lavender capsule for the single-sentence story summary, and a quiet combination Echo badge (`FR-04.3`, `FR-04.4`).

### `DS-10` Atlas — Shelves, Symbols, All 78, and Card Portrait

- Top segmented control switches between **`Shelves`**, **`Symbols`**, and **`All 78`** (with **`Suit series`** view), paired with the unified RU/EN/indie search bar (`FR-05.3`, `FR-06.7`).
- **Feeling Shelves** render as lightweight thumbnail rows without heavy bordered boxes (`DS-02`; illustrative mood names: *Quiet anchor*, *Delulu again?*, *Main character*, *Fear of change*, *Creative block*, *Stop sign*).
- **Card Portrait** (opened by tapping any card in Atlas): places the user's distilled *My meanings* and pinned `★` Anchor Echoes at the top, followed by a calm rhythm summary and month-collapsed Echo history, plus entry into `Detail layer` and `Classical ↗`.

### `DS-13` Two-layer indie card header

- When an active deck uses custom suit, court, or Major Arcana name mappings (`FR-06.6`), the card header shows:
  - **Primary title** in the display serif (`DS-11`): the deck's own card name (for example, *Brother of Moths* / *Брат Мотыльков*).
  - **Secondary cheat-sheet line** in fine monospace: the classical equivalent prefixed with `≈` (for example, `≈ Page of Swords` / `≈ Паж Мечей`), toggleable on or off.

### `DS-14` Fast table card logging *(proposed — pending detailed review)*

- Opens from **Desk** via **Log from table** (`DS-05`).
- Top instant search field matches simultaneously across classical Russian names, classical English names, and active indie-deck translated titles (`FR-01.2`, `FR-06.7`).
- Compact result rows display card thumbnail, primary title, bilingual/classical hint, and a subtle status badge (such as recent Echo count or `★` anchor).
- Camera/gallery photo attachment stays strictly optional behind a lightweight pill (`Photo (opt.)`). One tap selects the card and opens Card Dossier on Desk.

### `DS-15` Card Portrait in Atlas *(proposed — pending detailed review)*

- Opens when tapping any card inside **Atlas** (`Shelves`, `Symbols`, or `All 78`, `DS-10`).
- Vertical order prioritizes distilled insight over raw logs:
  1. Compact hero row with card artwork, two-layer title (`DS-13`), and quick pills (`Pins`, `Classical ↗`, `+ To shelf`);
  2. **My meanings** lavender capsule (distilled user phrases + `+ add`);
  3. Pinned **`★` Anchor Echo** card (when present), showing the saved takeaway and *"How it played out"* outcome;
  4. Calm rhythm summary line (`14 times · 3 this month · 4 ↓ · last Dec 27`) and filter capsules (`All`, `★ Anchors`, `With outcome`, `↓ Reversed`);
  5. Month-grouped Echo history with older months collapsed by default.

### `DS-16` Tap-loupe user pin creation *(proposed — pending detailed review)*

- Opens from `Detail layer` or Card Portrait when adding a personal symbol pin (`FR-03.4`).
- Tapping anywhere on the card artwork places a circular loupe at normalized `(x, y)` coordinates with a live cropped circle preview below.
- Three fixed loupe size buttons (`S`, `M`, `L`) avoid fiddly pinch/drag crop handles on mobile.
- Compact tag chips (`#lantern`, `#water`, `+ new tag`) and a single-line personal impression input save the pin bound to `(deckId, cardId)` while linking cross-deck via the shared symbol tag.

### `DS-17` Console — Deck Name Translator and Batch Import *(proposed — pending detailed review)*

- Lives inside **Console** (*Orbit 3*, top-right sliders icon, `DS-04`), split into two clean views:
  1. **Deck Name Translator:** deck-level inputs for Suits (English plus Russian nominative and genitive plural, e.g., `Мотыльки` / `Мотыльков`), Court ranks (`Page → Brother` / `Брат`), and individual Major/card overrides, paired with a live preview block showing generated titles (`Брат Мотыльков`, `Тройка Мотыльков`, `≈ Паж Мечей`) before saving (`FR-06.6`).
  2. **Batch Import (78+):** multi-file picker with filename/order auto-mapping summary (matched standard slots out of 78, auto-WebP size estimate), dedicated extra-card slots (`#79`, `#80`, `+ Add card`, `FR-06.5`), and a single save-to-device action.

## 4. Design system and tokens

- **`DS-11` Typography (3 roles, Cyrillic + Latin) and token discipline.**
  - **Tightened 3-role typeface system (Approved, 2026-12-27):** limit the mobile interface to **3 distinct typographic voices** so typography never competes with card artwork or bloats PWA font payloads (bundled offline via `@fontsource`):
    1. **Display serif — `Alice` (Approved, 2026-12-27):** primary card titles and expressive headings (warm, slightly vintage serif with native Cyrillic);
    2. **Clean sans — `Golos Text`:** body copy, UI controls, sheets, and personal note inputs;
    3. **Monospace — `PT Mono` (or `IBM Plex Mono`):** metadata, `≈` classical mapping hints, Echo rhythm counters, and dates.
  - **Signature surfaces:** personal notes use a soft **lavender capsule** surface (`DS-06`).
  - **Theme & color tokens (Approved baseline, 2026-12-27):** ship both **Warm Film Paper** (light, default) and **Cosmic Twilight** (dark, toggleable in Console) through semantic CSS variables in `packages/ui/src/styles/tokens.css`, keeping raw hex values strictly inside the token layer. Exact palette refinements remain tunable through visual review.

## 5. Voice and copy

- **`DS-12` Bilingual tone of voice (RU / EN).** Observant, warm, grounded in everyday life, and lightly self-ironic ("high cosmos × cozy everyday life").
- **Do:** speak like a sharp, kind friend holding a sketchbook; keep the baseline copy calm so it respects heavy or quiet days; use rotating subtle micro-copy on empty states and Echo Flash moments; keep system tips (standalone-aware Home Screen install hint `FR-06.8` and monthly backup reminder `FR-06.4`) soft, dismissible, and guilt-free; adapt Russian and English dictionaries (`ru.json`, `en.json`) by vibe and cultural nuance rather than literal word-for-word translation (`X-06`).
- **Do not:** use solemn fortune-teller clichés, mystical lecturing, generic AI self-help affirmations, repetitive jokes on every session, or streak/guilt nudges.

## 6. Change log

| Date | Change |
| --- | --- |
| 2026-12-27 | Created initial design specification skeleton. |
| 2026-12-27 | Populated v0.1 design baseline (`DS-01`–`DS-12`): lo-fi cosmic-camp visual direction, passe-partout anti-overload rules, six core screen definitions, and voice guidelines. |
| 2026-12-27 | Added reversed-card rotation and control-panel toggle (`DS-06`, `DS-08`), lavender personal-note capsule, two-layer indie card header (`DS-13`), bilingual Cyrillic+Latin typography (`DS-11`), and RU/EN cultural adaptation rules (`DS-12`). |
| 2026-12-27 | Clarified the compact four-block structure of the `Classical ↗` sheet (`Essence`, `Keywords`, `Light`, `Shadow`) in `DS-06`. |
| 2026-12-27 | Added gentle, dismissible tone rule for Home Screen install tip and monthly backup reminder (`DS-12`). |
| 2026-12-27 | Marked IA and screen layouts (`DS-04`–`DS-10`, `DS-13`) open for from-scratch redesign per owner decision; kept visual direction, anti-overload principles, typography, and voice (`DS-01`–`DS-03`, `DS-11`, `DS-12`). |
| 2026-12-27 | Adopted 3-orbit IA principle (`DS-04`), context-sensitive camp guardrail (`DS-03`, `DS-12`), and tightened typography from 4 families to 3 roles (`DS-11`: `Golos Text` + mono + 1 display serif to choose on mockup). |
| 2026-12-27 | Approved Option B three-part IA ("Desk · Echo · Atlas" + Console in header) in `DS-04` and updated screen definitions (`DS-05`–`DS-10`, `DS-13`) in place with on-tap eye prompts, time-agnostic outcome reflection, and Card Portrait. |
| 2026-12-27 | Recorded proposed secondary Option B flows (`DS-14`–`DS-17`) for later detailed review and noted `Cormorant Garamond` as leading display serif while additional Cyrillic+Latin serif exploration continues (`DS-11`). |
| 2026-12-27 | Approved `Alice` as the display serif typeface in `DS-11`. |
| 2026-12-27 | Enabled dual-theme semantic token baseline in `DS-11` (Warm Film Paper default + Cosmic Twilight dark mode via `packages/ui/src/styles/tokens.css`). |
