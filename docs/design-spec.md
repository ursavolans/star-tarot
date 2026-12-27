# Design Specification — Tarot Learn

| | |
| --- | --- |
| Status | Working baseline v0.1 (direction, screens, and voice) |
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
- **`DS-03` Anti-overload and calibrated camp intensity.** Daily reading and study screens remain sparse and breathable so the user's attention stays on the artwork and their own thought. Bolder camp and collage micro-accents are reserved for deliberate emotional peaks:
  - the **Empty Today** screen before a card is drawn (`DS-05`);
  - the **Echo Flash** repeat-card trigger screen (`DS-08`);
  - optional user-initiated **Shareable spread collages** (`FR-07`, pending `D6`).

## 2. Information architecture and navigation

- **`DS-04` Core surfaces.** The application organizes around five primary user areas:
  1. **Today** — empty pre-draw canvas, anchor question + lens, Card of the Day / Card Dossier (`FR-01`).
  2. **Detail Inspector & Symbol Dictionary** — opt-in pin layer on card art and cross-card symbol explorer (`FR-03`).
  3. **Echo & Echo Flash** — recurrence trigger moment and historical timeline of past draws (`FR-02`).
  4. **Practice: Comic** — three-card triplet canvas with connector chips and one-sentence takeaway (`FR-04`).
  5. **Feeling Shelves** — thematic mood collections plus `All 78` and `Suit series` views (`FR-05`), alongside local deck/backup settings (`FR-06`).
  - *Navigation chrome (tab bar vs. lightweight top/bottom switcher):* `(proposed — Open until wireframe review)`.

## 3. Key screens, states, and flows

### `DS-05` Today — Empty state (before drawing)

- Serves as the calm entry point with space for light cosmic-camp atmosphere, gentle self-irony, and subtle collage micro-accents (`DS-03`).
- Presents a one-line anchor question field, a compact focus lens selector (such as *Resource*, *Choice*, *Advice*, *Action*), and a clear primary action to draw or log a physical card (`FR-01.1`, `FR-01.2`).

### `DS-06` Card of the Day / Card Dossier

- **Default state:** unobstructed card artwork framed in passe-partout space (`DS-02`, `X-01`), the anchor question/lens (when set), and a single lightweight input for the user's first personal thought (`FR-01.3`).
- **Tucked secondary controls:** compact capsules placed quietly outside the artwork for opt-in actions:
  - `Detail layer` (toggles visual pins, `DS-07`);
  - `Classical ↗` (opens classical reference without polluting the main view);
  - `Echo` (opens recurrence history for the card, `DS-08`);
  - `+ To my meanings` (adds a phrase to the user's personal card dictionary).

### `DS-07` Detail Inspector and Symbol Dictionary

- **Pin layer:** symbol pins/hotspots appear on top of card artwork only when the user consciously activates `Detail layer` (`X-01`).
- **Detail bottom sheet:** tapping a pin opens a bottom sheet featuring a **circular crop** of the artwork fragment, symbol tags, the user's personal impression input, and a direct jump to all cards sharing that symbol (`FR-03.2`, `FR-03.3`).
- **Symbol Dictionary view:** lists a shared symbol (for example, *Water* across *The Star*, *Temperance*, and *The Moon*) with cropped fragment thumbnails, tags, and personal notes side by side.

### `DS-08` Echo Flash (repeat-card trigger)

- Triggered when a logged or drawn card repeats notably (`FR-02.3`).
- Elevates the cosmic-camp tone slightly with a wry recognition headline (for example, *"Echo · 3rd time this month"* / *"Well hello again, Hermit"*), followed by compact preview rows of prior draws showing date and a short one-line takeaway.

### `DS-09` Practice: Comic (triplet synthesis)

- Displays three cards in sequence connected by tappable logical connector chips (for example, `but`, `through`, `so`) between adjacent cards (`FR-04.1`, `FR-04.2`).
- Below the strip: a single-sentence story summary field and a quiet Echo indicator checking whether any pair or the full triplet appeared before (`FR-04.3`, `FR-04.4`).

### `DS-10` Feeling Shelves

- Top filter control switches cleanly between **`My shelves`**, **`All 78`**, and **`Suit series`** (`FR-05.3`).
- Shelves render as lightweight horizontal or grid rows of card thumbnails without heavy bordered boxes (`DS-02`).
- Illustrative shelf mood titles from early discovery (final language pending `D5`): *In my office (portal)*, *Main character*, *Delulu again?*, *Quiet anchor*, *Fear of change*, *Creative block*, *Stop sign*.

## 4. Design system and tokens

- **`DS-11` Token discipline (pending visual studies).** Once visual exploration settles palette, typography, spacing, radii, film-grain/collage textures, and motion curves, every value will be codified as semantic tokens. Raw pixel measurements and color hex values will be restricted to the token layer.

## 5. Voice and copy

- **`DS-12` Tone of voice.** Observant, warm, grounded in everyday life, and lightly self-ironic ("high cosmos × cozy everyday life").
- **Do:** speak like a sharp, kind friend holding a sketchbook; use playful micro-copy on empty states and Echo Flash moments.
- **Do not:** use solemn fortune-teller clichés, mystical lecturing, generic AI self-help affirmations, or streak/guilt nudges.
- *Product UI language (Russian, English, or bilingual):* pending decision `D5` in [product-spec.md](product-spec.md#7-open-decisions).

## 6. Change log

| Date | Change |
| --- | --- |
| 2026-12-27 | Created initial design specification skeleton. |
| 2026-12-27 | Populated v0.1 design baseline (`DS-01`–`DS-12`): lo-fi cosmic-camp visual direction, passe-partout anti-overload rules, six core screen definitions, and voice guidelines. |
