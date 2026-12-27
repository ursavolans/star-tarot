# Design Specification — Tarot Learn

| | |
| --- | --- |
| Status | Working baseline v0.2 (direction, typography, and voice locked; IA & layouts open for from-scratch design) |
| Updated | 2026-12-27 |
| Companion documents | [Product spec](product-spec.md) · [Tech spec](tech-spec.md) · [Research](research/README.md) |
| Change history | [Change log](#6-change-log) |

This document is the source of truth for Tarot Learn's visual direction, anti-overload layout principles, information architecture, key screens, states, and voice (`DS-` IDs). Functional promises live in [product-spec.md](product-spec.md) (`FR-` IDs) and are not duplicated here. When visual studies produce approved screen geometry and code tokens, dedicated `docs/design-reference.md` and `docs/design-system.md` files may be added.

## How to read this document

- Every design rule carries a stable `DS-NN` ID. Never renumber or reuse retired IDs.
- Unapproved layout or component proposals are marked `(proposed)` until confirmed by the owner.
- Raw mood boards, visual reference images, competitor screenshots, and design exports stay strictly outside git in `docs/references/` and `docs/drafts/`.

## 1. Visual direction and anti-overload principles

- **`DS-01` Aesthetic direction ("high cosmos × cozy everyday life").** Lo-fi cosmic camp blended with analog film magic and gentle self-irony. The interface should feel intimate, calm, tactile, and alive — avoiding both solemn esoteric kitsch and sterile, generic App Store templates.
- **`DS-02` Passe-partout frame around the card.** The interface acts as a quiet archival mount and study lab around external card artwork. Card art is presented cleanly by default without permanent text overlays, badges, or heavy nested card-in-card containers.
- **`DS-03` Anti-overload and context-sensitive camp intensity.** Daily reading and study screens remain sparse and breathable so the user's attention stays on the artwork and their own thought. Playful camp and self-irony are calibrated carefully so humor never clashes with a heavy or vulnerable user day:
  - everyday writing and reflection surfaces stay warm, calm, and observant;
  - personal humor shines primarily in user-named Feeling Shelves and rotating subtle micro-copy on deliberate peaks (**Empty Today** before drawing, capped **Echo Flash** milestones, and optional **Shareable spread collages** pending `D6`).

## 2. Information architecture and navigation *(Open — designing from scratch)*

- **`DS-04` Three-orbit structural principle (Approved, 2026-12-27; exact IA pending).** The from-scratch IA organizes all capabilities from [product-spec.md](product-spec.md) into three frequency orbits so occasional tools never crowd everyday study:
  - **Orbit 1 — Daily core (≤3 taps):** fast draw or physical-card search log, anchor question + lens, Card Dossier with first thought and optional *"How it played out"* reflection, and capped Echo Flash (`FR-01`, `FR-02`).
  - **Orbit 2 — Periodic depth:** Practice: Comic (pair/triplet), Feeling Shelves (`My shelves` / `All 78` / `Suit series`), Symbol Dictionary & Detail layer, and full card Echo history (`FR-02.4`, `FR-03`, `FR-04`, `FR-05`).
  - **Orbit 3 — Occasional setup:** Deck manager, batch import & presets, RU/EN Deck Name Translator, 79+ extra cards, reversed-cards toggle, language switcher, and fast/full backups (`FR-06`).
  - *Exact entry screen, tab count, and layout hierarchy are being designed from scratch.*

## 3. Key screens, states, and flows *(Open — designing from scratch)*

> **Note (2026-12-27):** Items `DS-05`–`DS-10` and `DS-13` below preserve early exploratory screen ideas from discovery as reference material only. Final screen structure, layout, and component composition will be designed from scratch and overwrite these entries in place once approved.

### `DS-05` Today — Empty state (before drawing)

- Serves as the calm entry point with space for light cosmic-camp atmosphere, gentle self-irony, and subtle collage micro-accents (`DS-03`).
- Presents a one-line anchor question field, a compact focus lens selector (such as *Resource*, *Choice*, *Advice*, *Action*), and a clear primary action to draw or log a physical card (`FR-01.1`, `FR-01.2`).

### `DS-06` Card of the Day / Card Dossier

- **Default state:** unobstructed card artwork framed in passe-partout space (`DS-02`, `X-01`), card title header (`DS-13`), the anchor question/lens (when set), and a single lightweight **lavender capsule** input for the user's first personal thought (`FR-01.3`).
- **Reversed card presentation:** when *Use reversed cards* is enabled in the control panel (`🎛️`, `FR-01.5`), a compact `↑ Upright` / `↓ Reversed` switcher is available on card entry/dossier; switching to reversed smoothly rotates the card artwork 180° inside the passe-partout frame, and the `Classical ↗` sheet displays the *Shadow* block first.
- **Tucked secondary controls:** compact capsules placed quietly outside the artwork for opt-in actions:
  - `Detail layer` (toggles visual pins, `DS-07`);
  - `Classical ↗` (opens a compact anti-overload reference sheet with four short blocks — *Essence*, *Keywords*, *Light*, and *Shadow* — never shown over the card by default; *Shadow* moves first on reversed draws);
  - `Echo` (opens recurrence history for the card, `DS-08`);
  - `+ To my meanings` (adds a phrase to the user's personal card dictionary).

### `DS-07` Detail Inspector and Symbol Dictionary

- **Pin layer:** symbol pins/hotspots appear on top of card artwork only when the user consciously activates `Detail layer` (`X-01`).
- **Detail bottom sheet:** tapping a pin opens a bottom sheet featuring a **circular crop** of the artwork fragment, symbol tags, the user's personal impression input, and a direct jump to all cards sharing that symbol (`FR-03.2`, `FR-03.3`).
- **Symbol Dictionary view:** lists a shared symbol (for example, *Water* across *The Star*, *Temperance*, and *The Moon*) with cropped fragment thumbnails, tags, and personal notes side by side.

### `DS-08` Echo Flash (repeat-card trigger)

- Triggered when a logged or drawn card repeats notably (`FR-02.3`).
- Elevates the cosmic-camp tone slightly with a wry recognition headline (for example, *"Echo · 3rd time this month"* / *"Well hello again, Hermit"*), followed by compact preview rows of prior draws showing date, orientation arrow (`↑` or `↓` when reversed tracking is on), and a short one-line takeaway. Consecutive reversed appearances receive a distinct pattern highlight (`FR-02.5`).

### `DS-09` Practice: Comic (triplet synthesis)

- Displays three cards in sequence connected by tappable logical connector chips (for example, `but`, `through`, `so`) between adjacent cards (`FR-04.1`, `FR-04.2`).
- Below the strip: a single-sentence story summary field and a quiet Echo indicator checking whether any pair or the full triplet appeared before (`FR-04.3`, `FR-04.4`).

### `DS-10` Feeling Shelves

- Top filter control switches cleanly between **`My shelves`**, **`All 78`**, and **`Suit series`** (`FR-05.3`).
- Shelves render as lightweight horizontal or grid rows of card thumbnails without heavy bordered boxes (`DS-02`).
- Illustrative shelf mood titles (adapted by vibe in RU and EN, `DS-12`): *In my office (portal)*, *Main character*, *Delulu again?*, *Quiet anchor*, *Fear of change*, *Creative block*, *Stop sign*.

### `DS-13` Two-layer indie card header

- When an active deck uses custom suit, court, or Major Arcana name mappings (`FR-06.6`), the card header shows:
  - **Primary title** in display serif (**Yeseva One**): the deck's own card name (for example, *Brother of Moths* / *Брат Мотыльков*).
  - **Secondary cheat-sheet line** in fine monospace (**PT Mono**): the classical equivalent prefixed with `≈` (for example, `≈ Page of Swords` / `≈ Паж Мечей`), toggleable on or off by the user.

## 4. Design system and tokens

- **`DS-11` Typography (3 roles, Cyrillic + Latin) and token discipline.**
  - **Tightened 3-role typeface system (Approved, 2026-12-27):** limit the mobile interface to **3 distinct typographic voices** so typography never competes with card artwork or bloats PWA font payloads:
    1. **Display serif (1 family — compare `Yeseva One` vs. `Cormorant Garamond` on first mockup):** primary card titles and expressive headings;
    2. **Clean sans (`Golos Text`):** body copy, UI controls, sheets, and personal note inputs;
    3. **Monospace (`PT Mono` or `IBM Plex Mono`):** metadata, `≈` classical mapping hints, Echo rhythm counters, and dates.
  - **Signature surfaces:** personal notes use a soft **lavender capsule** surface (`DS-06`).
  - **Token rule:** once visual studies finalize the color palette, spacing scale, radii, film-grain/collage textures, and motion curves, every value will live as semantic tokens with no hardcoded pixels or hex values in components.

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
