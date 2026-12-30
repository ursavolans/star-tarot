# Design Specification — Star Tarot

| | |
| --- | --- |
| Status | Active specification (Option B IA, 3-role typography, custom decks, card systems, Moth Desk, Indigo dark theme, and photographic screen direction approved) |
| Updated | 2026-12-30 |
| Companion documents | [Product spec](product-spec.md) · [Design system](design-system.md) · [Design reference](design-reference.md) · [Tech spec](tech-spec.md) · [Research](research/README.md) |
| Change history | [Change log](#6-change-log) |

This document is the source of truth for Star Tarot's visual direction, anti-overload layout principles, information architecture, key screens, states, and voice (`DS-` IDs). Functional promises live in [product-spec.md](product-spec.md) (`FR-` IDs) and are not duplicated here. Concrete code tokens, effect parameters, and screen-by-screen transfer contracts live in [design-system.md](design-system.md) and [design-reference.md](design-reference.md).

## How to read this document

- Every design rule carries a stable `DS-NN` ID. Never renumber or reuse retired IDs.
- Unapproved layout or component proposals are marked `(proposed)` until confirmed by the owner.
- Raw mood boards, visual reference images, competitor screenshots, local HTML drafts, and design exports stay strictly outside git in `docs/references/` and `docs/drafts/`.

## 1. Visual direction and anti-overload principles

- **`DS-01` Aesthetic direction ("high cosmos × cozy everyday life").** Lo-fi cosmic camp blended with analog film magic and gentle self-irony. The interface feels intimate, calm, tactile, and alive — avoiding both solemn esoteric kitsch and sterile App Store templates.
- **Screen backgrounds (approved 2026-12-29, DS-01).** Give each main section its own photographic subject. Choose it for the activity on that screen. Keep the sections related through indigo shadows, analog grain, selective focus and refracted light. Preserve a recognizable silhouette or reflection near the focal point. Let detail fall out of focus behind text. Keep original card art sharp and true to color.
  - Place glints where the subject catches light. Use lines and marks to indicate a selection, connect entries or frame a detail. Avoid scattered decorative stars and recolored copies of another section’s image.
  - **Current screen references (2026-12-30).** Desk uses the **Opal** butterfly photograph with open editorial typography and three attention states in `DS-18` (Approved). Practice: Comic uses whisper-thin darkroom prism filaments arching behind the 2–3 card row (`comic-threads-indigo.webp`, Approved). Echo uses ripples on water with an open prismatic-hairline summary strip and diamond timeline (Approved). Atlas and its detail pages (`Symbol`, `Shelf`, `Deck`) use a fern in double exposure on `#0b1020`, with fine rings around circular symbol crops and champagne active tab hairlines (Approved). Card Portrait uses a faceted glass prism upper stage scrolling into smoked midnight indigo, paired with open prismatic-hairline *My meanings* and warm left-bordered *Anchor echoes* (Approved).
- **`DS-02` Passe-partout frame around the card.** Use negative space around the original scan. On the single-card Desk, keep the card centered and sharp against the soft background (`object-fit: contain`, zero cropping, `X-01`). Card art is presented cleanly by default without permanent text overlays, badges, or heavy nested card-in-card containers.
- **`DS-18` Opal & Attention States (Опал · Сначала своё) · single-card Desk. Approved 2026-12-30.** Use the same photographic world before and after the draw while letting light and focus respond to what the user is doing. Keep the artwork the sharpest element and preserve its exact colors, aspect ratio, and orientation (`X-01`).
  - **Photograph (Opal, Indigo dark theme).** A fine-grain smoked midnight-indigo (`#0b1020`) photograph with translucent pearlescent butterfly wings, rainbow prism refraction along the left margin, two luminous moths to the upper right, and a calm dark center behind the card. Ships with a pre-blurred companion image for 60 fps reading/writing crossfades on mobile Safari and a separated butterfly-guest sprite for rare contemplation moments (`TS-08`).
  - **Dual-theme open editorial grammar (Approved, 2026-12-30).** Warm Film Paper (`data-theme="paper"`) remains the default light theme; Indigo (`data-theme="cosmos"`) is the dark theme in Console (`DS-11`). Both themes share the exact same frameless editorial layout, `1 px` prismatic hairline (`--prism-line`) above personal writing, warm alabaster/ink primary actions, champagne-gold active indicators, and zero neon dock glow (`DS-19`).
  - **Own-thought-first hierarchy (Approved, 2026-12-30).** Present the unobstructed card artwork first, with the italic `Spectral` card title and quiet `PT Mono` metadata (date · numeral · classical/two-layer `≈` hint + optional `↑/↓` reversed toggle) directly below it like a gallery caption. Directly beneath the caption, a `1 px` prismatic hairline opens the user's frameless writing space (pinned lens + question strictly separate from `? Prompt`, italic `Spectral` first-thought input, *How it played out*, optional companion card, and quiet `+ To my meanings` / `Edit` strip).
  - **Fixed unboxed 4-slot action rail.** Anchor a single unboxed 4-column action row directly above the bottom dock (`Details | Anchor | Classical | Repeats ×N`; RU: `Повторы ×N` to avoid duplicating the `Echo` dock label directly below). The rail stays stationary across resting and reading states, fades away in contemplation, and hides with the dock while the mobile keyboard is open.
  - **Three attention states (Approved, 2026-12-30):**
    1. **Contemplation (`look`, tap on card artwork — separate from `Details` pins):** UI fades away, Opal wings rise behind the floating card, and after a quiet pause a rare butterfly guest may glide onto the card edge (Indigo only; calm static placement on reduced motion). Tapping again returns cleanly.
    2. **Writing (`write`, focus first-thought field):** Opal dims and softens, the prismatic hairline glows full width, header/rail/dock step aside for the mobile keyboard (`visualViewport`), and a `70 px` miniature card stays beside the title above the field.
    3. **Reading (`read`, tap `Classical` or `Repeats`):** Opal crossfades to its pre-blurred companion, the user's own thought stays visible (clamped to 2 lines, tappable to edit) **above** external reference or past echoes, and the action rail stays stationary.
  - **Living Light & optical shimmer (`FR-06.12`, `FR-06.13`).** Console places *Background depth* (`≤ 3.5 px` calibrated tilt/pointer shift, card and UI fixed) and *Background shimmer* (`Together | Trail | Off`, sparse outer-margin optical lens pinpoints, `seed 20271`) directly below the theme selector. Both honor `prefers-reduced-motion: reduce`. See [design-system.md](design-system.md) and [TS-08](tech-spec.md#ts-08-moth-and-screen-background-rendering-reference).
  - **Open.** Photographic light-theme adaptation for Warm Film Paper remains open; Warm Film Paper uses its subtle film sky wash with the full open editorial grammar and warm prismatic hairline (`DS-19`).
- **`DS-19` Visual constraints *(proposed, 2026-12-28)*.** Apply these checks when adapting `DS-18` to a new photograph or theme.
  - **May change:** the background crop, light masks, palette and surface tokens. Keep raw colors and radii in the token layer.
  - **Must stay:** clean card artwork (`X-01`), the order question → card → thought → outcome, the place of every action, and the `Q-03` targets.
  - **How it is checked:** every theme block in `tokens.css` must give at least `4.5:1` for each text and surface pair. A unit test in `packages/ui` reads the file and fails otherwise. Text over a decorated background is measured on rendered screenshots.
- **`DS-03` Anti-overload and context-sensitive camp intensity.** Daily reading and study screens remain sparse and breathable so attention stays on the artwork and the user's own thought. Playful camp and self-irony are calibrated carefully so humor never clashes with a heavy or vulnerable day:
  - everyday writing and reflection surfaces stay warm, calm, and observant;
  - personal humor lives primarily in user-named Feeling Shelves and rotating subtle micro-copy on deliberate peaks (**Empty Desk** before drawing, capped **Echo Flash** milestones, and optional **Shareable spread collages** pending `D6`).

## 2. Information architecture and navigation

- **`DS-04` Three-part IA — Option B ("Desk · Echo · Atlas" + Console in header) (Approved, 2026-12-27).** Capabilities are distributed across three frequency orbits so occasional tools never crowd daily study:
  - **Bottom navigation (3 calm pillars):**
    1. **Desk (`Стол`)** — *Orbit 1 (now):* quiet entry canvas, `Card of the Day | Comic` mode switcher, active Card Dossier resting on the desk until replaced, and capped Echo Flash on repeats (`FR-01`, `FR-02.3`, `FR-04`).
    2. **Echo (`Эхо`)** — *Orbit 1–2 (time & memory):* active pattern strip (including cold-start suit/number echoes and entries open for a later outcome), quick filter pills, and month-collapsed chronological timeline of all draws and Comics (`FR-02`).
    3. **Atlas (`Атлас`)** — *Orbit 2 (personal wiki):* top switcher `Shelves | Symbols | All 78`, unified RU/EN/indie search, and Card Portrait view (`FR-03`, `FR-05`, `FR-06.7`).
  - **Header action — Console (*Orbit 3, rare setup*):** quiet top-right sliders icon opening Console (deck manager, batch import & presets, RU/EN Deck Name Translator, 79+ extra cards, *Use reversed cards* and *Mix decks* toggles, RU/EN language switcher, fast/full backups — `FR-01.5`, `FR-06`, `FR-08.2`). Never occupies a bottom tab slot.

## 3. Key screens, states, and flows

### Surfaces hidden until they work *(proposed, 2026-12-28)*

The interface does not show a control before it works, and it never opens a "coming soon" note. Comic, Shelves, Symbols, the detail layer, and custom decks with photos, names, import, and the full archive (`DS-20`) work, so they are visible. Collage export (`FR-07`) stays hidden for now.

### `DS-05` Desk — Empty state (before drawing or logging)

- Calm entry stage with space for light cosmic-camp atmosphere and gentle self-irony (`DS-03`).
- Presents a one-line anchor question input (with an opt-in quiet `? Reframe` helper that surfaces active question templates matching the selected lens, `FR-01.1`), compact focus lens chips (such as *Resource*, *Choice*, *Advice*, *Action*), and two clear actions: **Log from table** (2-second fuzzy search, optional photo, `FR-01.2`) and **Draw a card** (from the active deck).
- `(proposed, 2026-12-28)` No lens is preselected. Tapping the deck itself also draws a card. A half-typed question survives switching tabs.
- `(proposed, 2026-12-28)` The `Card of the Day | Comic` switcher and `+ New` sit in the header on both Desk practices. The Desk tab returns to the practice used last.

### `DS-06` Desk — Card Dossier (Card of the Day)

- **Default state (Updated 2026-12-30, `DS-18`):** unobstructed card artwork first (`DS-02`, `X-01`), two-layer card caption below (`DS-13`), open frameless **first-thought writing area** separated by a `1 px` prismatic hairline with the active anchor question and lens pinned above it (`FR-01.1`, `FR-01.3`), quiet *How it played out* strip below (`FR-01.6`), optional companion card row (`FR-08.2`), and a quiet utility strip (`+ To my meanings` · `Edit`, `FR-01.4`, `FR-01.7`).
- **On-tap observation prompt:** VTS eye-training prompts stay hidden behind a quiet `? Prompt` trigger beside the *First thought* label and reveal a separate hint line without overwriting the user's pinned question (`FR-01.3`).
- **Reversed card presentation:** the `↑` / `↓` switch appears in the caption line only when *Use reversed cards* is enabled in Console (`FR-01.5`), smoothly rotating card artwork 180°.
- **Fixed 4-slot action rail above bottom dock (Updated 2026-12-30):** houses all four core card actions cleanly without duplicating buttons below the note:
  - `Details` (opens `CloseUpSheet` with circular symbol pins, `DS-07` — distinct from tapping the card for contemplation);
  - `Anchor` (toggles `★` Anchor Echo pin in champagne gold with subtle backdrop halo);
  - `Classical` (or `Guidebook` for cards without a classical reference — opens the inline reading state with *Essence*, *Keywords*, *Light*, *Shadow* below the user's clamped first thought, ordering *Shadow* first when reversed);
  - `Repeats ×N` (`Повторы ×N` — opens the inline reading state with capped Echo Flash rows below the user's thought, `DS-08`).
- **While writing (Approved 2026-12-30):** the card shrinks into a `70 px` thumbnail beside the title, the prismatic hairline glows full width, and header/rail/dock step aside so card, question, textarea, and `Done` stay cleanly above the mobile keyboard.
- **Entry controls:** quiet `Edit` in the utility strip opens correction and deletion (`FR-01.7`), with an `8 s` undo bar after deletion.

### `DS-07` Detail Inspector and Symbol Dictionary

- **Pin layer:** symbol pins appear on top of card artwork only when `Detail layer` is activated (`X-01`).
- **Detail bottom sheet:** tapping a pin opens a bottom sheet with a **circular crop** of the artwork fragment, symbol tags, the user's personal impression, and a direct jump to `Atlas → Symbols` for all cards sharing that symbol (`FR-03.2`, `FR-03.3`).
- **Close-up sheet vs. Contemplation (Approved, 2026-12-30):** tapping the card artwork on Desk enters clean **Contemplation (`look`, `DS-18`)** with no pins or UI; tapping the `Details` button opens **`CloseUpSheet`** with a large copy of the card, toggleable circular symbol pins, and the symbol impression panel below.
- **Simple user pin creation:** tapping a point on any deck's artwork drops a circular loupe with three fixed sizes (`S`, `M`, `L`), tag picker, and one-line impression (`FR-03.4`).

### `DS-08` Echo Flash and Echo tab

- **Echo Flash (repeat trigger on Desk):** elevates the cosmic-camp tone slightly with a wry recognition headline and a strict cap of **2–3 highest-signal rows** (most recent appearance, pinned `★` Anchor Echo, or same-lens match), showing date, `↑/↓` when reversed mode is on, original anchor question/lens (when set), short takeaway, and *"How it played out"* outcome (`FR-02.3`). Includes a quiet `All N echoes →` link and an optional milestone nudge to distill one phrase into *My meanings* (`FR-02.4`). It opens after the card has turned and never interrupts a user who is already writing `(proposed, 2026-12-28)`.
- **Echo timeline (approved 2026-12-29).** Place card thumbnails beside a vertical line within each month. Highlight anchored entries on the line. Set the question in a larger italic serif, with the card name and date as quiet context. If there is no question, give the first impression the same emphasis. Keep the outcome with its entry and mark it with a short blue rule.
- **Echo tab (chronology & patterns):** top pattern strip surfaces cold-start suit/number echoes, monthly repeats, and draws open for a later outcome; filter capsules narrow by `All`, `★ Anchors`, `With outcome`, `Still open`, `Comics`, and `↓ Reversed`; timeline rows keep `Question → Reading → Outcome` readable together (`FR-02.4`); older months collapse cleanly by default. `(proposed, 2026-12-28)` A repeated card in the strip opens its Card Portrait, and the open-outcome pattern applies the `Still open` filter. A suit, element, or number pattern narrows the timeline to the entries it counts. The monthly backup reminder (`FR-06.4`) is a card in this tab with `Download` and `Later`, and never a pop-up.

### `DS-09` Desk — Practice: Comic (grounded pair/triplet synthesis)

- Accessible directly via the `Card of the Day | Comic` segmented control at the top of **Desk** (`DS-04`).
- Keeps the anchor question pinned at the top alongside an optional compact pre-draw role preset selector (*Free sequence*, *Situation → Friction → Step*, *Cause → Action → Outcome*, `FR-04.1`).
- Displays 2 or 3 unobstructed cards in sequence with a tap control to swap adjacent card positions and tappable logical connector chips (`but`, `through`, `therefore`, `despite`, `FR-04.2`).
- Provides an open frameless writing area topped by a `1 px` prismatic hairline (`--prism-line`, retiring the boxed lavender capsule) for the single-sentence story summary with an optional quiet self-check trigger (`? Check`) before saving (`FR-04.3`), a tucked opt-in `Structure` strip (deterministic Major/Minor anchor weight, elemental chemistry, and suit/number repeats — collapsed by default per `X-01`, `FR-04.5`), a quiet left-bordered combination Echo nudge (`FR-04.4`), and later *"How it played out"* outcome support in Echo (`FR-01.6`).
- `(proposed, 2026-12-28)` Tapping a connector opens one sheet for the gap between two cards: ready connectors, an own wording, and `Swap`. Tapping a card opens its close-up. `Edit` replaces or turns single cards without losing the story.

### `DS-10` Atlas — Shelves, Symbols, All 78, and Card Portrait

- Top segmented control switches between **`Shelves`**, **`Symbols`**, and **`All 78`** (with **`Suit series`** view), paired with the unified RU/EN/indie search bar (`FR-05.3`, `FR-06.7`).
- **Feeling Shelves** render as lightweight thumbnail rows without heavy bordered boxes (`DS-02`; illustrative mood names: *Quiet anchor*, *Delulu again?*, *Main character*, *Fear of change*, *Creative block*, *Stop sign*).
- **Card Portrait** (opened by tapping any card in Atlas): places the user's distilled *My meanings* and pinned `★` Anchor Echoes at the top, followed by a calm rhythm summary and month-collapsed Echo history, plus entry into `Detail layer` and `Classical ↗`.
- `(proposed, 2026-12-28)` Choosing a suit in `All 78` shows it as a two-column series with larger art. An empty `Shelves` tab offers the illustrative mood names as one-tap starters. A symbol opens a page of round crops, one per card, and a card may carry a quiet `×N` counter for past draws.

### `DS-13` Two-layer indie card header

- When an active deck uses custom suit, court, or Major Arcana name mappings (`FR-06.6`), the card header shows:
  - **Primary title** in the display serif (`DS-11`): the deck's own card name (for example, *Brother of Moths* / *Брат Мотыльков*).
  - **Secondary cheat-sheet line** in fine monospace: the classical equivalent prefixed with `≈` (for example, `≈ Page of Swords` / `≈ Паж Мечей`), toggleable on or off.

### `DS-14` Fast table card logging *(proposed — pending detailed review)*

- Opens from **Desk** via **Log from table** (`DS-05`).
- Top instant search field matches simultaneously across classical Russian names, classical English names, and active indie-deck translated titles (`FR-01.2`, `FR-06.7`).
- Compact result rows display card thumbnail, primary title, bilingual/classical hint, and a subtle status badge (such as recent Echo count or `★` anchor).
- One tap selects the card and opens Card Dossier on Desk. The picker has no photo control, so logging stays one tap. In a custom deck, a card without a photo then offers *Add a photo* on its blank card (`DS-20`, `FR-06.9`) (Approved, 2026-12-28).

### `DS-15` Card Portrait in Atlas *(Provisionally accepted, 2026-12-29)*

- Opens when tapping any card inside **Atlas** (`Shelves`, `Symbols`, or `All 78`, `DS-10`).
- Vertical order prioritizes distilled insight over raw logs (Approved, 2026-12-29):
  1. Compact hero row with unobstructed card artwork, two-layer title (`DS-13`), quiet rhythm line, `Log for today`, quick glass pills (`Details`, `Classical ↗` / `Guidebook`, `To shelf`), and inline shelf links;
  2. **My meanings** lavender glass capsule (distilled user phrases + inline `+` input);
  3. Pinned **`★` Anchor Echo** warm-bordered cards (when present), showing date, italic question/thought, and *"How it played out"* outcome;
  4. **In other decks** horizontal row showing the same archetype in every deck where it has artwork (tapping opens close-up, Approved 2026-12-28);
  5. **In comics** entries featuring this card (when present);
  6. **Card history** with calm rhythm summary line (`14 times · 3 this month · 4 ↓`), filter capsules (`All`, `Still open`, `With outcome`, `Reversed`, lenses), and month-grouped timeline inheriting Echo's vertical thread, diamond anchor nodes, and diary typography (`DS-08`).
- Detailed framing, tokens, and DOM hooks live in [design-reference.md](design-reference.md#6-card-portrait-data-pageatlas-data-detailtrue--provisionally-accepted-updated-2026-12-30).

### `DS-16` Tap-loupe user pin creation *(proposed — pending detailed review)*

- Opens from `Detail layer` or Card Portrait when adding a personal symbol pin (`FR-03.4`).
- Tapping anywhere on the card artwork places a circular loupe at normalized `(x, y)` coordinates with a live cropped circle preview below.
- Three fixed loupe size buttons (`S`, `M`, `L`) avoid fiddly pinch/drag crop handles on mobile.
- Compact tag chips (`#lantern`, `#water`, `+ new tag`) and a single-line personal impression input save the pin bound to `(deckId, cardId)` while linking cross-deck via the shared symbol tag.
- Creation has two steps, so the phone keyboard never covers the artwork: first place and size the loupe, then name the symbol and write the impression.

### `DS-17` Deck Name Translator and Batch Import *(Approved, 2026-12-28)*

Both views belong to one deck, so they open from its page (`DS-20`). Console (`DS-04`) leads there through its *Deck* row.

- **Deck Name Translator (`FR-06.6`):** inputs for Suits (English, plus Russian nominative and genitive plural, e.g., `Мотыльки` / `Мотыльков`), Court ranks (`Page → Brother` / `Брат`), and Major Arcana. Any single card can also be renamed on its own sheet. Names save while typing. An example from the real deck stands under each field group (`Тройка Мотыльков`, `Паж Мотыльков`), so wrong endings show at once.
- **Batch Import (`FR-06.3`, `FR-06.5`):** photos are shrunk one by one with visible progress. The review is a grid of photos with the guessed card under each and a count of matched photos. A tap on a photo opens the card picker with that photo in sight; the picker also offers *New card* (an extra card beyond 78), *Card back*, and *Do not add*. When file names say nothing, the app switches to *In order* and offers three suit orders. One action saves everything to the device.

### `DS-20` Custom decks *(Approved, 2026-12-28)*

A deck grows out of the practice, so its controls appear where the deck is used and not only in Console.

- **Deck name as the way in.** The name of the active deck stands under the pile on the empty Desk, under the empty Comic, and in the Atlas header. A tap opens *Which deck today?*: the user's decks with their progress, the built-in decks, and *My own deck*, which asks for the kind of deck (`DS-21`) and a name.
- **Blank card.** A place without a photo is a card with a dashed edge and its number or rank. On Desk and in the close-up it carries *Add a photo*. It is never an error state, and it never covers the writing field.
- **Photo frame.** The card sits in a fixed frame and the photo moves under it, so the frame shows exactly what will be saved. The app looks for the card in the photo and straightens it first; the user only corrects. Drag, pinch, twist, a zoom slider, a quarter turn, and arrow keys all work. The first photo sets the shape of the deck: *Tall*, *Wide*, or *Square*.
- **Deck page** (inside Atlas). Name, progress, *To the Desk*, *Add photos*, *Names*, then all places by suit with a *No photo* filter, the author's extra cards, and the card back. A place opens a sheet with its photo and its name in this deck. The page never asks the user to fill the deck.
- **Card back.** A deck without a photo of its back gets a neutral drawn back, so it is never mistaken for the starter deck.
- **Echo across decks.** When a past entry came from another deck, Echo Flash shows a small picture of that card, so two artists can be compared.
- **Quiet start.** Echo Flash does not open when the user has already tapped something after logging, for example the photo.

### `DS-21` Card systems, oracles, and mixed decks *(Approved, 2026-12-28; details marked proposed are still open)*

One interface serves every kind of deck (`FR-08.1`). A kind changes the words, the numbers, and the order of cards. It never adds a screen.

- **Choosing the kind.** *My own deck* shows five short choices: *Waite–Smith*, *Marseille*, *Thoth*, *Lenormand*, *Oracle*. One line under them says what the choice means. Each deck in the list says how many cards it has, and the scans from the BnF name their source.
- **Logging an oracle card.** The search field asks for the name on the card. When the name is new, the first row shows it as *New card*. One tap creates the card and puts it on the Desk (`FR-08.3`). The empty Desk of an oracle offers *Log from table* only. *Draw a card* appears after *The whole deck is here* is on.
- **The author's words.** A card without a classical reference has *Guidebook* in the place of `Classical ↗`. It opens an empty field with a note that the text stays on the device. The user's own first thought always comes first on the screen (`FR-08.4`).
- **Deck page by kind.** Tarot keeps the four suits. Lenormand is one grid in number order. An oracle is one grid in name order, without empty places and without "of 78". Its page has the switch *The whole deck is here*.
- **Names by system `(proposed)`.** Suit headers, court names, numerals, and the order of the Major Arcana follow the system of the active deck. A numbered Thoth card keeps its rank and suit as the name, with its title in the line under it: *Two of Wands*, then *Dominion*.
- **Changing the system `(proposed)`.** The *Names* view of a tarot deck has the switch *Waite–Smith | Marseille | Thoth*, because the 78 places stay the same.
- **Mixing is off by default (`FR-08.2`).** Console has the switch *Mix decks*. With it on:
  - Card Dossier shows a quiet *Card from another deck* under the main card. The added card takes its place there in a small capsule with its picture, its name, and its deck. The first deck offered is of another kind: Lenormand or an oracle beside tarot. A tap opens its picture and its reference. It can be replaced or removed in *Correct the entry*.
  - The card picker of a Comic shows the decks as chips, so each card can come from its own deck `(proposed)`.
  - Echo shows such an entry with both names: *The Hermit + Lighthouse*.
- **Reversals.** When *Use reversed cards* is on, the page of the user's own Lenormand or oracle deck has its own switch for reversed cards (`FR-08.9`).

## 4. Design system and tokens

- **`DS-11` Typography (3 roles, Cyrillic + Latin) and token discipline.**
  - **Tightened 3-role typeface system (Approved, 2026-12-27):** limit the mobile interface to **3 distinct typographic voices** so typography never competes with card artwork or bloats PWA font payloads (bundled offline via `@fontsource`):
    1. **Display serif — `Spectral` (Approved, 2026-12-29):** primary card titles, Echo questions, and expressive headings (screen-tuned serif with native Cyrillic and Latin upright and italic faces via `@fontsource/spectral`; replaces `Alice`, which lacked an italic face);
    2. **Clean sans — `Golos Text`:** body copy, UI controls, sheets, and personal note inputs;
    3. **Monospace — `PT Mono` (or `IBM Plex Mono`):** metadata, `≈` classical mapping hints, Echo rhythm counters, and dates.
  - **Signature writing cue (Updated, 2026-12-30):** personal notes, Empty Desk questions, and Card Portrait *My meanings* use an open, frameless diary surface separated by a **`1 px` prismatic hairline (`--prism-line`)** rather than boxed lavender containers (`DS-06`, `DS-18`).
  - **Theme & color tokens (Approved baseline, 2026-12-27; dark palette updated 2026-12-29):** ship both **Warm Film Paper** (`data-theme="paper"`, light, default) and **Indigo** (`data-theme="cosmos"`, dark, toggleable in Console) through semantic CSS variables in `packages/ui/src/styles/tokens.css`, keeping raw hex values strictly inside the token layer. Concrete unified tokens and contrast-checked values live in [design-system.md](design-system.md). Corner radii, refracted light, and pin colors remain tokenized so themes control them (`DS-19`).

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
| 2026-12-28 | Added proposed film sky layer (`DS-18`), proposed Desk, dossier, Echo Flash, and Echo tab behavior (`DS-05`, `DS-06`, `DS-08`), palette tuning (`DS-11`), and the rule to hide later-milestone surfaces until they work. |
| 2026-12-28 | Added the proposed contract for every visual language (`DS-19`) and proposed details of the built screens: header switcher, entry controls with undo, close-up sheet, connector sheet, suit series, symbol page, two-step pin creation, backup reminder (`DS-05`–`DS-11`, `DS-16`). Comic, Shelves, and Symbols are no longer hidden. |
| 2026-12-28 | Approved custom decks (`DS-20`) and their details in `DS-14`, `DS-15`, and `DS-17`; the translator and import open from the deck page instead of Console. Photos, custom decks, names, batch import, and the full archive are no longer hidden. |
| 2026-12-28 | Updated `DS-05`, `DS-06`, `DS-08`, `DS-09`, and `DS-14` for approved question reframing & pinned question focus, question context and `Still open` filter in Echo, grounded Practice: Comic (roles, swap, contrast connectors, opt-in `Structure` capsule, self-check), and progressive custom-deck photo capture. |
| 2026-12-28 | Added card systems, oracles, and mixed decks (`DS-21`), the *Mix decks* switch in `DS-04`, and the kind of deck in `DS-20`. |
| 2026-12-28 | Approved the switch for reversed cards on the page of an own Lenormand or oracle deck (`DS-21`). |
| 2026-12-28 | Renamed document header from working title Tarot Learn to Star Tarot and updated status header. |
| 2026-12-28 | Approved Moth for the single-card Desk and both glitter treatments (`DS-02`, `DS-18`). Updated the scope of `DS-19`. |
| 2026-12-29 | Recorded Living Light and the depth switch in `DS-18`. |
| 2026-12-29 | Approved Indigo for the dark palette across screens (`DS-18`). |
| 2026-12-29 | Paired the Echo timeline with diary typography (`DS-08`). |
| 2026-12-29 | Recorded the shared photographic direction and provisional Desk, Echo and Atlas references (`DS-01`). |
| 2026-12-29 | Locked Warm Film Paper as default theme with Indigo as dark theme (`DS-11`, `DS-18`), removed duplicate Details/Anchor buttons below Desk note (`DS-06`, `DS-18`), approved `Together` default with Console `Together \| Trail \| Off` selector (`DS-18`, `FR-06.13`), approved `Spectral` as display serif with true Cyrillic italic (`DS-11`), and added companion [design-system.md](design-system.md) and [design-reference.md](design-reference.md). |
| 2026-12-29 | Provisionally accepted Card Portrait prism direction and section order (`DS-01`, `DS-15`: `My meanings` and `Anchor echoes` above `In other decks`). |
| 2026-12-29 | Upgraded dark-theme visual language to 2027 Smoked Midnight Indigo (`#0b1020`, warm alabaster `#f3ead8`, champagne gold `#e8c78a`, top-lit smoked glass, zero neon dock glow), approved **Prism Butterfly Caustics** (`DS-18`) for Desk and Empty Desk with 4-slot floating action rail below the card, sparse optical pinpoint shimmer, and quiet Living Light sheen (`DS-01`, `DS-06`, `DS-18`). |
| 2026-12-30 | Approved **Opal** desk photography, own-thought-first open editorial layout with prismatic hairline (retiring boxed lavender note capsules across Desk, Echo, and Card Portrait), fixed unboxed 4-slot action rail (`Details · Anchor · Classical · Repeats`), separated `Contemplation` vs `Details` pins, and three attention states (`look / write / read`) across Indigo and Warm Film Paper (`DS-01`, `DS-06`, `DS-07`, `DS-11`, `DS-15`, `DS-18`). |
| 2026-12-30 | Approved remaining 2027 screens: Practice: Comic darkroom prism filaments (`comic-threads-indigo.webp`) + open `--prism-line` story (`DS-01`, `DS-09`), Atlas detail pages (`Symbol`, `Shelf`, `Deck`, `DS-10`, `DS-20`), and frosted open-editorial Bottom Sheets (`EchoFlash`, `Connector`, `Console`). |
