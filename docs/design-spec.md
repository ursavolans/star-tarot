# Design Specification — Star Tarot

| | |
| --- | --- |
| Status | Active specification (Option B IA, 3-role typography, custom decks, card systems, Moth Desk, Indigo dark theme, and photographic screen direction approved) |
| Updated | 2026-12-29 |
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
  - **Current screen references (2026-12-29).** Desk uses refracted prism butterfly caustics in `DS-18` (Approved). Echo uses ripples on water to suggest recurrence; keep the ripple and title visible as the timeline scrolls (provisional). Atlas uses a fern in double exposure, like a specimen viewed through a prism; carry the same fern across Shelves, Symbols and All 78, with a fine ring around each symbol crop and a clean champagne hairline under the selected tab (provisional). Card Portrait uses a faceted glass prism casting soft rainbow caustics across smoked midnight indigo above the card hero, scrolling naturally into deep indigo behind meanings, anchors, and history (provisional).
- **`DS-02` Passe-partout frame around the card.** Use negative space around the original scan. On the single-card Desk, keep the card centered and sharp against the soft background. Card art is presented cleanly by default without permanent text overlays, badges, or heavy nested card-in-card containers.
- **`DS-18` Prism Butterfly Caustics (Призма и зайчики) · single-card Desk. Approved 2026-12-29.** Use the same composition before and after the draw. Keep the deck or card on the centerline. The artwork is the sharpest element. Preserve its colors, aspect ratio and orientation.
  - **Photograph.** A grainy smoked midnight-indigo (`#0b1020`) 35mm darkroom photograph fills the first viewport. Blurred, translucent butterfly-shaped optical prism caustics with genuine chromatic dispersion drift along the upper-right margin and lower-left corner, joined by a faint diagonal whisper of diffused prism light. Leave the center dark and calm behind the card and fade the bottom seamlessly into the writing surface.
  - **Smoked Midnight Indigo dark palette (Approved, 2026-12-29).** Indigo is the dark theme (`data-theme="cosmos"`) in Console; Warm Film Paper (`data-theme="paper"`) remains the default theme (`DS-11`). Use smoked midnight-indigo shadows, top-lit smoked glass (`13%` hairline borders with subtle top catchlights), warm ivory text, warm alabaster primary chips/buttons, and champagne-gold active indicators and anchor marks. Avoid neon glow on navigation tabs. Keep the original deck colors untouched (`X-01`).
  - **Hierarchy.** Center a quiet monospace kicker (date · numeral · classical/two-layer hint, `DS-13`) and the italic `Spectral` card title above the scan. Place the four core card actions (`Details`, `Anchor`, `Classical` / `Guidebook`, `Echo`) in a single floating 4-slot smoked-glass action rail directly below the card (`≥12 px` labels, `≥44 px` tap targets per `Q-03`), removing duplicate buttons below the writing sheet and retiring hanging side-margin ornaments (Approved, 2026-12-29). A filled champagne-gold star marks an anchor. Below the rail, use a smoked lavender writing sheet with a fine pale outline (`20 px` radius) and dashed outcome strip. Keep the three navigation labels visible below their icons with a single champagne-gold dot under the active tab.
  - **Optical shimmer.** Keep the card artwork, labels, and writing sheet free of glitter. Add only sparse, physical optical lens pinpoints along the outer caustic margins—never dense confetti or glitter-brush rain.
  - **Together (Вместе, default, Approved 2026-12-29).** Sparse perimeter optical micro-specks along the outer margins plus four delicate focal four-point lens pinpoints pulsing independently.
  - **Trail (Шлейф).** Minimal specks and two slow-breathing pinpoints along the diagonal prism shaft only.
  - **Shimmer selector (Approved, 2026-12-29).** Console offers a three-way selector — `Together | Trail | Off` (`Вместе | Шлейф | Без`) — beside Background depth (`FR-06.13`), defaulting to `Together`.
  - **Motion.** Pinpoints stay stationary when depth is off and breathe softly out of phase. With reduced motion, show the same composition at rest. The background conveys no state. See [design-system.md](design-system.md) and [TS-08](tech-spec.md#ts-08-moth-and-screen-background-rendering-reference).
  - **Living Light (Approved, 2026-12-29).** Place the background depth switch beside theme settings in Console (`FR-06.12`). On tilt or pointer movement, the background shifts by `≤ 1%` (`≤ 3.5 px`) while a subtle warm alabaster-champagne optical sheen glides softly over the darkroom backdrop. Keep the card, labels, and controls completely fixed. With depth off or reduced motion enabled, return offsets to neutral and hide the sheen.
  - **Open.** Photographic light-theme adaptation for Warm Film Paper remains open; Warm Film Paper retains its clean paper canvas while sharing the same layout geometry and action rail placement (`DS-19`). The study controls and isolated effect tests stay outside the approved design.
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
  - **Header action — Console (*Orbit 3, rare setup*):** quiet top-right sliders icon opening Console (deck manager, batch import & presets, Deck Name Translator, 79+ extra cards, *Use reversed cards* and *Mix decks* toggles, theme, background depth & shimmer, fast/full backups — `FR-01.5`, `FR-06`, `FR-08.2`; RU/EN UI switcher deferred to post-v1 per `D5`). Never occupies a bottom tab slot.

## 3. Key screens, states, and flows

### Surfaces hidden until they work *(proposed, 2026-12-28)*

The interface does not show a control before it works, and it never opens a "coming soon" note. Comic, Shelves, Symbols, the detail layer, and custom decks with photos, names, import, and the full archive (`DS-20`) work, so they are visible. Collage export (`FR-07`) stays hidden for now.

### `DS-05` Desk — Empty state (before drawing or logging)

- Calm entry stage with space for light cosmic-camp atmosphere and gentle self-irony (`DS-03`).
- Presents a one-line anchor question input (with an opt-in quiet `? Reframe` helper that surfaces active question templates matching the selected lens, `FR-01.1`), compact focus lens chips (such as *Resource*, *Choice*, *Advice*, *Action*), and two clear actions: **Log from table** (2-second fuzzy search, optional photo, `FR-01.2`) and **Draw a card** (from the active deck).
- `(proposed, 2026-12-28)` No lens is preselected. Tapping the deck itself also draws a card. A half-typed question survives switching tabs.
- `(proposed, 2026-12-28)` The `Card of the Day | Comic` switcher and `+ New` sit in the header on both Desk practices. The Desk tab returns to the practice used last.

### `DS-06` Desk — Card Dossier (Card of the Day)

- **Default state:** two-layer card header (`DS-13`), unobstructed card artwork framed in passe-partout space (`DS-02`, `X-01`), clean **lavender capsule** for the user's first thought with the active anchor question/lens pinned directly above it so interpretation stays tied to the question asked (`FR-01.1`, `FR-01.3`), and a quiet time-agnostic strip below for recording **Later: how did it play out?** (`FR-01.6`).
- **On-tap observation prompt:** VTS eye-training prompts stay hidden behind a small `? Prompt` trigger inside the lavender capsule header so the writing area stays clean when the user already knows what to write (`FR-01.3`). When a focus lens is set, the quiet field cue aligns with that lens.
- **Reversed card presentation:** the `↑ Upright` / `↓ Reversed` switch appears only when *Use reversed cards* is enabled in Console (`FR-01.5`); switching to reversed smoothly rotates card artwork 180° inside the passe-partout frame.
- **Action rail and lower controls (Updated 2026-12-29):** directly below the card artwork, a single 4-slot smoked-glass rail (`DS-18`) houses all four core card actions without duplication below the writing sheet:
  - `Details` (opens close-up with symbol pins, `DS-07`);
  - `Anchor` (toggles `★` Anchor Echo pin in champagne gold);
  - `Classical` (or `Guidebook` for cards without a classical reference — opens a mobile bottom sheet with four compact anti-overload blocks: *Essence*, *Keywords*, *Light*, *Shadow*, ordering *Shadow* first when reversed);
  - `Echo` (opens capped Echo Flash / card recurrence view with `×N` badge, `DS-08`).
  Below the outcome strip, keep only `+ To my meanings` (adds a phrase to the user's personal card dictionary) and a quiet `Edit` entry control.
- **While writing `(proposed, 2026-12-28)`:** a small copy of the card appears beside the first-thought field, because the phone keyboard pushes the artwork off screen. Fields grow with the text and confirm each save with a quiet *Saved* hint.
- **Entry controls `(proposed, 2026-12-28; updated 2026-12-29)`:** the date and classical/two-layer metadata stand in a quiet monospace kicker above the card title. Below the outcome strip, a quiet `Edit` action opens correction and deletion (`FR-01.7`; `★ Anchor` lives in the action rail per `DS-18`). After a deletion, an undo bar stays above the bottom navigation for `8 s`.

### `DS-07` Detail Inspector and Symbol Dictionary

- **Pin layer:** symbol pins appear on top of card artwork only when `Detail layer` is activated (`X-01`).
- **Detail bottom sheet:** tapping a pin opens a bottom sheet with a **circular crop** of the artwork fragment, symbol tags, the user's personal impression, and a direct jump to `Atlas → Symbols` for all cards sharing that symbol (`FR-03.2`, `FR-03.3`).
- **Close-up sheet `(proposed, 2026-12-28)`:** the detail layer opens as a sheet with a large copy of the card, so the pins never cover the artwork on Desk. Tapping the artwork opens the same sheet without pins, for looking closely. The `Details` pill opens it with pins on.
- **Simple user pin creation:** tapping a point on any deck's artwork drops a circular loupe with three fixed sizes (`S`, `M`, `L`), tag picker, and one-line impression (`FR-03.4`).

### `DS-08` Echo Flash and Echo tab

- **Echo Flash (repeat trigger on Desk):** elevates the cosmic-camp tone slightly with a wry recognition headline and a strict cap of **2–3 highest-signal rows** (most recent appearance, pinned `★` Anchor Echo, or same-lens match), showing date, `↑/↓` when reversed mode is on, original anchor question/lens (when set), short takeaway, and *"How it played out"* outcome (`FR-02.3`). Includes a quiet `All N echoes →` link and an optional milestone nudge to distill one phrase into *My meanings* (`FR-02.4`). It opens after the card has turned and never interrupts a user who is already writing `(proposed, 2026-12-28)`.
- **Echo timeline (approved 2026-12-29).** Place card thumbnails beside a vertical line within each month. Highlight anchored entries on the line. Set the question in a larger italic serif, with the card name and date as quiet context. If there is no question, give the first impression the same emphasis. Keep the outcome with its entry and mark it with a short blue rule.
- **Echo tab (chronology & patterns):** top pattern strip surfaces cold-start suit/number echoes, monthly repeats, and draws open for a later outcome; filter capsules narrow by `All`, `★ Anchors`, `With outcome`, `Still open`, `Comics`, and `↓ Reversed`; timeline rows keep `Question → Reading → Outcome` readable together (`FR-02.4`); older months collapse cleanly by default. `(proposed, 2026-12-28)` A repeated card in the strip opens its Card Portrait, and the open-outcome pattern applies the `Still open` filter. A suit, element, or number pattern narrows the timeline to the entries it counts. The monthly backup reminder (`FR-06.4`) is a card in this tab with `Download` and `Later`, and never a pop-up.

### `DS-09` Desk — Practice: Comic (grounded pair/triplet synthesis)

- Accessible directly via the `Card of the Day | Comic` segmented control at the top of **Desk** (`DS-04`).
- Keeps the anchor question pinned at the top alongside an optional compact pre-draw role preset selector (*Free sequence*, *Situation → Friction → Step*, *Cause → Action → Outcome*, `FR-04.1`).
- Displays 2 or 3 unobstructed cards in sequence with a tap control to swap adjacent card positions and tappable logical connector chips (`but`, `through`, `therefore`, `despite`, `FR-04.2`).
- Provides a lavender capsule for the single-sentence story summary with an optional quiet self-check trigger (`? Check`) before saving (`FR-04.3`), a tucked opt-in `Structure` capsule (deterministic Major/Minor anchor weight, elemental chemistry, and suit/number repeats — collapsed by default per `X-01`, `FR-04.5`), a quiet combination Echo badge (`FR-04.4`), and later *"How it played out"* outcome support in Echo (`FR-01.6`).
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
- Detailed framing, tokens, and DOM hooks live in [design-reference.md](design-reference.md#6-card-portrait-data-pageatlas-data-detailtrue--provisionally-accepted-2026-12-29).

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
  - **Signature surfaces:** personal notes use a soft **lavender capsule** surface (`DS-06`).
  - **Theme & color tokens (Approved baseline, 2026-12-27; dark palette updated 2026-12-29):** ship both **Warm Film Paper** (`data-theme="paper"`, light, default) and **Indigo** (`data-theme="cosmos"`, dark, toggleable in Console) through semantic CSS variables in `packages/ui/src/styles/tokens.css`, keeping raw hex values strictly inside the token layer. Concrete unified tokens and contrast-checked values live in [design-system.md](design-system.md). Corner radii, refracted light, and pin colors remain tokenized so themes control them (`DS-19`).

## 5. Voice and copy

- **`DS-12` Tone of voice (English-only UI in v1; RU localization planned, Updated 2026-12-30).** Observant, warm, grounded in everyday life, and lightly self-ironic ("high cosmos × cozy everyday life").
- **Do:** speak like a sharp, kind friend holding a sketchbook; keep the baseline copy calm so it respects heavy or quiet days; use rotating subtle micro-copy on empty states and Echo Flash moments; keep system tips (standalone-aware Home Screen install hint `FR-06.8` and monthly backup reminder `FR-06.4`) soft, dismissible, and guilt-free; author v1 copy natively in English (`en.json`, `X-06`), deferring culturally adapted Russian UI copy (`ru.json`) to post-v1 (`D5`).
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
| 2026-12-30 | Updated `DS-04` and `DS-12` for English-only v1 UI (`D5`, `X-06`), deferring the Console RU/EN language switcher to post-v1 (`Planned`). |
