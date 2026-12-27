# Product Specification — Tarot Learn

| | |
| --- | --- |
| Status | Working baseline v0.1 (discovery synthesis) |
| Updated | 2026-12-27 |
| Companion documents | [Design spec](design-spec.md) · [Tech spec](tech-spec.md) · [Research](research/README.md) |
| Change history | [Change log](#8-change-log) |

This document is the source of truth for **what** Tarot Learn is and **why**: audience, learning principles, scope, user-visible behavior, quality targets, acceptance checks, and product decisions. Visual direction, screens, states, and copy belong to [design-spec.md](design-spec.md) (`DS-` IDs). Architecture, storage, and tooling belong to [tech-spec.md](tech-spec.md) (`TS-` IDs).

## How to read this document

**Normative status.** Every numbered rule is required for the first version unless marked:

- **Open**: depends on unfinished research, feasibility work, or an undecided trade-off. Do not assume an outcome.
- **Pending approval**: needs an explicit owner confirmation with a date before implementation.
- **Planned**: deferred past the first version.

**Stable IDs.** IDs are never renumbered or reused. Retired IDs are listed in [Change log](#8-change-log).

| Prefix | Meaning | Example |
| --- | --- | --- |
| `FR-NN` | Functional area | `FR-02` Echo |
| `FR-NN.M` | Individual functional requirement | `FR-02.1` Card recurrence tracking |
| `X-NN` | Cross-cutting rule applying to all areas | `X-02` Local-first privacy |
| `Q-NN` | Quality requirement | `Q-01` Anti-overload interaction pace |
| `AC-NN` | Representative acceptance check | `AC-03` Stitch a triplet in Comic practice |
| `D1–DN` | Major product decision areas | `D2` Frame around the card |

## 1. Purpose and audience

**Audience.** A personal, non-commercial learning and reflection environment built first for the owner's own Tarot study and daily practice.

**Product statement.** Tarot Learn is a mobile-first personal Tarot journal and observation lab that helps learners build their own visual and interpretive eye through lived experience, recurring card patterns (Echo), visual symbol details, narrative triplet synthesis, and mood-based collections — instead of rote flashcard drills or borrowed AI readings.

**Core model ("Frame around the card").** The application does not author or sell proprietary Tarot decks. It acts as an interactive passe-partout frame and reflection notebook around external card artifacts: public-domain classics (such as the 1909/1910 Rider-Waite-Smith deck), photographs of physical cards, or private user-imported decks.

**Privacy as a product property.** Custom decks, annotations, symbol notes, and personal entries stay local and private to the user. Keeping user decks strictly local avoids distributing copyrighted artwork and removes dependence on a mandatory cloud service.

## 2. Principles

**What Tarot Learn does:**

- **Experience over memorization:** learning grows from noticing real-life events, personal associations, and patterns across time rather than memorizing textbook keywords.
- **Artwork first, metadata second:** the card image is presented cleanly by default; symbol breakdowns, classical notes, and history stay opt-in.
- **Pattern memory and synthesis:** surfaces recurring cards and combinations (Echo) and trains linking multiple cards into one story (Comic).
- **Local-first ownership:** works offline, keeps custom decks and journals private on device, and exports/restores the user's data without lock-in.
- **Calm, lightly self-ironic atmosphere:** intimate and grounded rather than solemn or clinical (visual and voice rules live in [design-spec.md](design-spec.md)).

**What Tarot Learn must not do:**

- Use flashcard quizzes, multiple-choice drills, streak pressure, or guilt mechanics.
- Overload the card view with encyclopedic walls of text or stacked metadata containers.
- Generate AI readings that replace the learner's own voice ("renting someone else's voice").
- Monetize through paywalled decks, credit packs, or mandatory cloud accounts.
- Require tedious one-by-one manual setup for all 78 cards when importing a custom deck.

## 3. Scope

### 3.1 First-version capabilities and delivery phasing

All capabilities below share one unified information architecture structured by usage frequency (daily core, periodic depth, rare setup — see [design-spec.md](design-spec.md#2-information-architecture-and-navigation-open--designing-from-scratch)), while implementation can ship in focused milestones so a usable daily app reaches the owner's phone early:

| Capability | Requirements | Target milestone | Status |
| --- | --- | --- | --- |
| Today draw/log, anchor question + lens, Card Dossier, outcome reflection, reversed toggle | `FR-01` | `v1.0` Core loop | Required |
| Echo (cold-start suit/number echoes, capped Echo Flash, Anchor pins, distillation, history) | `FR-02` | `v1.0` Core loop | Required |
| Built-in RWS 1910 deck, fast journal backup + iOS install tip | `FR-06.1`, `FR-06.4`, `FR-06.8` | `v1.0` Core loop | Required |
| Practice: Comic (2-card warm-up / 3-card triplet with connectors and combo Echo) | `FR-04` | `v1.1` Depth | Required |
| Feeling Shelves (mood/state collections, All 78, Suit series) | `FR-05` | `v1.1` Depth | Required |
| Symbol Dictionary (starter RWS motifs + simple tap-loupe deck pins) | `FR-03` | `v1.1` Depth | Required |
| Private custom decks, batch import / presets, 79+ cards, RU/EN Deck Name Translator, full media backup | `FR-06.2`, `FR-06.3`, `FR-06.5`–`FR-06.7` | `v1.2` Indie decks | Required |
| Shareable spread collage export | `FR-07` | Post-v1 / Open (`D6`) | Open |

### 3.2 Out of scope for v1

- Commercial monetization, subscriptions, paid deck stores, or credit systems.
- Flashcard/quiz training modes and gamified streak counters.
- AI-generated card interpretations or chat fortune-telling.
- Public hosting, sharing, or cloud distribution of copyrighted third-party deck artwork.
- Social feeds, public profiles, or multi-user communities.

## 4. Cross-cutting rules

- **`X-01` Clean artwork by default.** Every card view opens on unobstructed card art. Detail pins, classical references, Echo history, and personal meaning lists stay opt-in behind lightweight controls.
- **`X-02` Local-first privacy.** Journals, notes, symbols, shelves, and imported deck images remain local to the user's device with no mandatory account or cloud upload.
- **`X-03` External card ownership.** User-imported deck artwork and photos of physical cards are never uploaded to a shared server or redistributed by the app.
- **`X-04` Portable data ownership.** The user can export and restore their complete personal data (entries, Echo history, personal meanings, symbol annotations, shelves, and deck metadata) in a readable backup format.
- **`X-05` Anti-overload density.** Each screen serves one clear action at a time; secondary tools stay tucked in capsules or sheets rather than permanently expanded panels.
- **`X-06` Bilingual RU / EN parity.** All interface text, focus lenses, Comic connectors, camp micro-copy, and the `Classical ↗` reference dataset ship in both Russian and English (adapted by vibe and meaning rather than literal translation). User-authored personal notes remain stored verbatim in whichever language the author writes.

## 5. Functional requirements

### FR-01 Today, focus lens, and Card Dossier

- **`FR-01.1` Anchor question and lens.** Before or during a draw, the user may enter a one-line anchor question and pick a focus lens (such as *Resource*, *Choice*, *Advice*, or *Action*; final starter set pending `D5`).
- **`FR-01.2` Draw or fast-log a physical card.** The user can draw from a deck in the app or log a physical card drawn off-screen in ~2 seconds via instant fuzzy search (`FR-06.7`). Attaching a photo of the physical card is strictly optional, never required to log a draw.
- **`FR-01.3` First-thought capture with on-tap observation prompts.** The Card Dossier provides a single lightweight input for the user's first personal impression before consulting any reference material. To avoid cluttering the input, eye-training observation prompts (for example, *"Who is looking at whom?"*, *"Where does the light fall?"*, *"Which single detail caught your eye?"*) stay hidden behind a quiet on-tap trigger (`? Prompt`) and never show canned card meanings.
- **`FR-01.4` Opt-in secondary layers.** From the Card Dossier, the user can intentionally invoke:
  - **Detail layer** (opens visual symbol pins for the card, `FR-03`);
  - **Classical reference** (external or tucked reference view, never shown over the card by default);
  - **Echo** (past appearances and patterns for this card, `FR-02`);
  - **+ To my meanings** (saves a personal phrase or observation to the card's personal dictionary).
- **`FR-01.5` Optional reversed card orientation.** A control-panel setting (*Use reversed cards*, off by default) enables orientation tracking. When enabled, logging or drawing a card exposes an `↑ Upright` / `↓ Reversed` switch; when a card is logged as reversed, opening `Classical ↗` automatically surfaces the *Shadow* section first.
- **`FR-01.6` Outcome reflection ("How it played out").** Any logged draw supports an optional, pressure-free follow-up line added later — whenever the question plays out in real life (hours, days, or weeks later, with no assumption of a same-evening check-in) — closing the experiential learning loop and enriching future Echo rows.

### FR-02 Echo (recurrence, cold-start patterns, and 3-layer memory at scale)

- **`FR-02.1` Multi-level recurrence tracking.** The app tracks exact card appearances across logged draws (for example, *"Echo · 3rd time this month"*). To keep Echo useful during early weeks before exact card repeats occur, it also detects lightweight **suit, number, and element echoes** (for example, *"3rd Swords card this week"*, *"Second 5 in a row"*).
- **`FR-02.2` Pair and combination Echo.** In multi-card entries (such as Practice: Comic), the app detects whether the same card pair or triplet combination has appeared previously.
- **`FR-02.3` Capped Echo Flash trigger.** When a newly logged or drawn card triggers a notable recurrence, Echo Flash displays a compact, anti-overload selection capped at **2–3 highest-signal echoes** (never an unbounded scroll dump):
  1. the most recent prior appearance;
  2. a pinned **Anchor Echo** (`FR-02.4`), if one exists;
  3. a same-lens match, if available.
  A single quiet link (`All N echoes →`) opens the card's full Echo history.
- **`FR-02.4` Full Echo history, Anchor pins, and distillation.** Any past draw can be pinned as an **Anchor Echo** (`★`) so pivotal real-life lessons stay surfaced as records grow. Inside a card's full Echo view:
  - distilled personal meanings (`+ To my meanings`) and pinned Anchors sit at the top;
  - a calm rhythm summary (`14 times · 3 this month · 4 ↓`) and filter capsules (`Pinned ★`, `With outcome`, `Same lens`, `↓ Reversed`) narrow long histories;
  - older entries group and collapse cleanly by month/year.
  At recurrence milestones (such as 3rd, 5th, or 10th appearance), the app may gently invite distilling one phrase into **My meanings** without nagging.
- **`FR-02.5` Reversed orientation in Echo.** When reversed tracking is enabled (`FR-01.5`), Echo timeline rows display the card's orientation arrow (`↑` or `↓`) beside the date. Overall repeat counts aggregate across the card regardless of orientation, while consecutive reversed appearances are highlighted as a distinct sub-pattern.

### FR-03 Symbol Dictionary (visual detail analysis)

- **`FR-03.1` Starter RWS symbols and opt-in detail pins.** The built-in 1909/1910 RWS deck ships with a curated starter set of **~12–15 recurring visual motifs** (such as Water, Lantern/Light, Mountains, Road/Path, Pillars, Moon, Roses, Crown, Blindfold) mapped across ~30–40 cards so the Symbol Dictionary works on Day 1 (`D8`). Pins stay hidden until the user enables the Detail layer (`X-01`).
- **`FR-03.2` Detail inspection with cropped fragment.** Selecting a pin displays a circular cropped thumbnail of that artwork detail alongside its symbol tags and the user's personal impressions.
- **`FR-03.3` Cross-card and cross-deck symbol index.** Pins belong to a specific deck's artwork (`deck + card`) because indie decks draw scenes differently, while symbol tags (for example, *Water*) aggregate across cards and decks in the Symbol Dictionary.
- **`FR-03.4` Simple user pin creation and personal notes.** On any deck (RWS or custom), users can tap a spot on the card, pick a fixed circular zoom size (`S`, `M`, or `L` — no complex crop handles), assign a symbol tag, and save a one-line impression without overwriting starter metadata.

### FR-04 Practice: Comic (pair/triplet narrative synthesis)

- **`FR-04.1` Two-card warm-up and three-card triplet.** The user can practice narrative synthesis with either a quick **2-card pair** warm-up or a full **3-card triplet** sequence.
- **`FR-04.2` Logical connectors.** Between adjacent cards, the user can choose or edit short linking connectors (such as *but*, *through*, *therefore*, *meanwhile*; final starter list pending `D5`) to test how the cards modify one another.
- **`FR-04.3` One-sentence story takeaway.** The triplet concludes with a single-sentence narrative summary written by the user.
- **`FR-04.4` Combination Echo check.** Saving or viewing a Comic triplet checks for prior appearances of its card pairs or full triplet (`FR-02.2`).

### FR-05 Feeling Shelves (thematic collections)

- **`FR-05.1` Custom mood/state shelves.** The user can create, rename, and organize custom collections of cards grouped by emotional state, situation, or vibe (for example: *Quiet anchor*, *Main character*, *Fear of change*, *Creative block*, *Stop sign*, *Delulu again?*).
- **`FR-05.2` Multi-shelf membership.** A single card may belong to multiple Feeling Shelves at once.
- **`FR-05.3` Browse modes.** The collection view supports switching between **My shelves**, **All 78**, and **Suit series** (viewing a suit as a visual progression/series).

### FR-06 External decks, batch import, and data ownership

- **`FR-06.1` Public-domain starter deck.** The app includes a verified public-domain Rider-Waite-Smith (1909/1910) deck so the app works immediately out of the box without copyright risk.
- **`FR-06.2` Private local deck import.** The user can import their own deck images locally without uploading them anywhere (`X-03`).
- **`FR-06.3` Batch import and layout presets.** Importing a custom deck supports batch image selection, filename/order auto-mapping, and reusable layout presets so the user never has to configure 78 cards manually one by one.
- **`FR-06.4` Split backup scopes, restore, and monthly reminder.** To stay fast and reliable on mobile devices, backup offers two scopes (`X-04`):
  - **Fast Journal Backup** (`data.json` + optional Markdown notes for Obsidian, typically `<1 MB`) — default for the gentle, dismissible monthly backup reminder;
  - **Full Media Archive** (structured data plus local custom deck images and physical card photos, exportable cleanly without exhausting mobile memory).
  Restoring either archive safely rehydrates the user's records.
- **`FR-06.5` Extra custom cards (79th, 80th, bonus cards).** Any deck supports `+ Add card` for extra author cards beyond the standard 78. Each added card acts as a first-class slot with its own Echo history, personal meanings, shelf memberships, and notes.
- **`FR-06.6` Deck name translator (two-layer naming with Russian grammar support).** Deck settings provide a deck-level mapping table so indie decks with non-standard titles do not require renaming 56+ cards manually:
  - **Suits:** English name plus both **nominative** and **genitive plural** forms in Russian (for example, *Мотыльки* for suit headers and *Мотыльков* for cards such as *Брат Мотыльков* or *Тройка Мотыльков*);
  - **Court ranks** (for example, *Page → Brother*, *Knight → Herald*);
  - **Individual Major Arcana and single-card overrides** (for example, *The Fool → The Wanderer*, or any specific minor card).
  Classical card identities remain preserved underneath and can be shown or hidden as a subtle cheat-sheet hint (`≈ Page of Swords`).
- **`FR-06.7` Unified bilingual and alias search.** Searching cards matches simultaneously across custom indie-deck titles, classical Russian titles, and classical English titles (`X-06`).
- **`FR-06.8` Context-aware Home Screen install tip.** On mobile browsers when running **outside** installed standalone PWA mode, the app shows a gentle, dismissible tip suggesting adding the app to the Home Screen to protect local offline data — especially surfaced when importing a first custom deck.

### FR-07 Shareable spread collage *(Open — see `D6`)*

- **`FR-07.1` User-initiated spread export (proposed).** The user may optionally render a spread or Card of the Day as a shareable collage image with bolder visual accents, strictly on demand and respecting private-note redaction.

## 6. Quality requirements and acceptance checks

### Quality requirements

- **`Q-01` Offline-ready core loop.** Drawing/logging a card, writing a first thought, viewing Echo history, inspecting symbols, running Comic practice, and browsing Feeling Shelves work without an internet connection.
- **`Q-02` Fast daily entry.** Logging a Card of the Day with an optional anchor question, lens, and first thought takes under 30 seconds on a phone screen.
- **`Q-03` Mobile-first ergonomics.** Primary reading, sheet interactions, and thumbnail browsing remain comfortable at phone width (`390 px`) with accessible tap targets and legible contrast.

### Representative acceptance checks

- **`AC-01` Clean dossier first.** Opening a Card of the Day shows unobstructed artwork, the anchor question/lens (if set), and the first-thought field; detail pins and classical text remain collapsed until explicitly opened.
- **`AC-02` Echo Flash on repeat.** Logging a card that already appeared earlier in the month triggers Echo Flash with the repeat count and chronological preview rows of prior notes.
- **`AC-03` Cross-card symbol traversal.** Opening the Detail layer on *The Star*, tapping the *Water* pin, and following the symbol link opens the *Water* dictionary entry showing cropped fragments from *The Star*, *Temperance*, and *The Moon*.
- **`AC-04` Comic triplet synthesis.** Selecting three cards, choosing connectors between them, and saving a one-sentence summary stores the entry and reports any pair/triplet Echo.
- **`AC-05` Feeling Shelves filtering.** Assigning a card to two custom shelves makes it appear under both shelves in **My shelves**, while **All 78** and **Suit series** remain accessible from the same view.
- **`AC-06` Batch deck import and backup round-trip.** Importing a local folder of card images maps cards via batch preset without 78 manual steps, and exporting/re-importing a backup restores entries, shelves, and symbol notes intact.
- **`AC-07` Reversed card flow.** Enabling *Use reversed cards* reveals the `↑ Upright` / `↓ Reversed` switch; logging a reversed card rotates the artwork, opens *Shadow* first in `Classical ↗`, shows `↓` in Echo, and flags consecutive reversed repeats as a pattern.
- **`AC-08` Indie deck translator, extra cards, and bilingual search.** Mapping *Swords → Мотыльки / Мотыльков* and *Page → Брат* displays *Брат Мотыльков* with a toggleable `≈ Паж Мечей` hint; adding a 79th bonus card tracks its own Echo; searching finds cards by indie title, Russian classical name, or English classical name.
- **`AC-09` Echo at scale and outcome loop.** A card with 15 past entries shows at most 2–3 curated rows on Echo Flash (latest + pinned Anchor + same-lens) rather than all 15; adding a later *"How it played out"* outcome surfaces in Echo previews and can be filtered in the full month-grouped history.

## 7. Open decisions

| ID | Question | Decision / options | Status | Date |
| --- | --- | --- | --- | --- |
| `D1` | Primary audience and purpose | Personal, non-commercial Tarot learning and reflection environment focused on observation over memorization | Decided | 2026-12-27 |
| `D2` | Deck tradition and artwork model | "Frame around the card": public-domain RWS 1909/1910 starter set + photos of physical cards + private local user imports (batch/preset-assisted) | Decided | 2026-12-27 |
| `D3` | Core learning method | Experience-first: Echo recurrence tracking, Symbol Dictionary detail pins, Practice: Comic triplet synthesis, and Feeling Shelves (no quizzes/flashcards) | Decided | 2026-12-27 |
| `D4` | Target platform for v1 | Mobile-first PWA with a clean path to native packaging via Capacitor | Decided | 2026-12-27 |
| `D5` | Product UI language(s) | Bilingual RU / EN from v1 (UI, lenses, micro-copy, and `Classical ↗` dataset; personal notes stay in the author's language) | Decided | 2026-12-27 |
| `D6` | Shareable spread collage (`FR-07`) | Include in v1 or defer to a post-v1 iteration | Open | — |
| `D7` | Cross-device sync vs. local + file backup | v1 uses local-first on-device storage + one-click `.zip` backup (optional private sync remains post-v1 / Open) | Decided (v1) | 2026-12-27 |
| `D8` | Starter symbol pin dataset | Ship a focused starter set of ~12–15 recurring motifs across ~30–40 built-in RWS cards so Symbol Dictionary works on Day 1; user pins are deck-scoped (`deckId + cardId`) | Decided | 2026-12-27 |

## 8. Change log

| Date | Change |
| --- | --- |
| 2026-12-27 | Created initial discovery-phase specification skeleton and open decision register (`D1`–`D5`). |
| 2026-12-27 | Populated v0.1 product baseline from owner discovery notes: "Frame around the card" model, principles, `X-01`–`X-05`, `FR-01`–`FR-07`, `Q-01`–`Q-03`, `AC-01`–`AC-06`, decided `D1`–`D4`, and added `D6`–`D8`. |
| 2026-12-27 | Added optional reversed cards (`FR-01.5`, `FR-02.5`, `AC-07`), indie deck extra cards and two-layer name translator (`FR-06.5`–`FR-06.7`, `AC-08`), and bilingual RU/EN parity (`X-06`, decided `D5`). |
| 2026-12-27 | Updated `FR-06.4` for one-click `.zip` backup (with optional Obsidian `.md` notes and gentle monthly reminder), added `FR-06.8` (one-time Home Screen install tip), and decided `D7` for v1. |
| 2026-12-27 | Incorporated architecture critique: added outcome reflection (`FR-01.6`), observation prompts (`FR-01.3`), multi-level cold-start Echo and 3-layer capped Echo at scale (`FR-02.1`, `FR-02.3`, `FR-02.4`, `AC-09`), curated RWS starter motifs + deck-scoped S/M/L pins (`FR-03.1`–`FR-03.4`, decided `D8`), 2-card Comic warm-up (`FR-04.1`), split fast/media backup scopes (`FR-06.4`), Russian nominative/genitive suit mapping (`FR-06.6`), standalone-aware install tip (`FR-06.8`), and `v1.0`–`v1.2` delivery phasing. |
| 2026-12-27 | Refined `FR-01.3` (observation prompt revealed strictly on tap) and `FR-01.6` (outcome reflection is time-agnostic rather than tied to evening). |
