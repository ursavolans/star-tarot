# Product Specification — Star Tarot

| | |
| --- | --- |
| Status | Active specification (v1.0–v1.2 scope) |
| Updated | 2026-12-29 |
| Companion documents | [Design spec](design-spec.md) · [Tech spec](tech-spec.md) · [Research](research/README.md) |
| Change history | [Change log](#8-change-log) |

This document is the source of truth for **what** Star Tarot is and **why**: audience, learning principles, scope, user-visible behavior, quality targets, acceptance checks, and product decisions. Visual direction, screens, states, and copy belong to [design-spec.md](design-spec.md) (`DS-` IDs). Architecture, storage, and tooling belong to [tech-spec.md](tech-spec.md) (`TS-` IDs).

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

**Audience and validation ladder (`D1`).** Built first from lived practice as a personal, local-first Tarot learning and reflection tool (`Level 0`), then validated outward in stages without server overhead: closed beta with 5–15 learners and indie-deck owners (`Level 1`), public local-first indie PWA (`Level 2`), and optional native packaging via Capacitor (`Level 3`) only when proven demand justifies store overhead.

**Product statement.** Star Tarot is a mobile-first Tarot journal and observation lab built around a four-step experiential method — framing and holding a clear question, observing visual details before consulting books, reading card combinations without projection, and verifying readings over time (Echo) — so learners build their own personal card codex and visual symbol library, including for indie decks absent from mainstream databases.

**Core model ("Frame around the card").** The application does not author or sell proprietary Tarot decks. It acts as an interactive passe-partout frame and reflection notebook around external card artifacts: public-domain classics (Waite–Smith 1909, an early Marseille tarot, `FR-06.1`), photographs of physical cards, or private user-imported decks.

**Privacy as a product property.** Custom decks, annotations, symbol notes, and personal entries stay local and private to the user. Keeping user decks strictly local avoids distributing copyrighted artwork and removes dependence on a mandatory cloud service.

## 2. Principles

**What Star Tarot does:**

- **Experience over memorization:** learning grows from noticing real-life events, personal associations, and patterns across time rather than memorizing textbook keywords.
- **Artwork first, metadata second:** the card image is presented cleanly by default; symbol breakdowns, classical notes, and history stay opt-in.
- **Pattern memory and synthesis:** surfaces recurring cards and combinations (Echo) and trains linking multiple cards into one story (Comic).
- **Local-first ownership:** works offline, keeps custom decks and journals private on device, and exports/restores the user's data without lock-in.
- **Calm, lightly self-ironic atmosphere:** intimate and grounded rather than solemn or clinical (visual and voice rules live in [design-spec.md](design-spec.md)).

**What Star Tarot must not do:**

- Use flashcard quizzes, multiple-choice drills, streak pressure, or guilt mechanics.
- Overload the card view with encyclopedic walls of text or stacked metadata containers.
- Generate AI readings that replace the learner's own voice ("renting someone else's voice").
- Monetize through paywalled decks, credit packs, or mandatory cloud accounts.
- Require tedious one-by-one manual setup for all 78 cards when importing a custom deck.

## 3. Scope

### 3.1 First-version capabilities and delivery phasing

All capabilities below share one unified information architecture structured by usage frequency (Option B: Desk · Echo · Atlas + Console — see [design-spec.md](design-spec.md#2-information-architecture-and-navigation)), while implementation can ship in focused milestones so a usable daily app reaches the owner's phone early:

| Capability | Requirements | Target milestone | Status |
| --- | --- | --- | --- |
| Today draw/log, anchor question + lens, Card Dossier, outcome reflection, reversed toggle | `FR-01` | `v1.0` Core loop | Required |
| Echo (cold-start suit/number echoes, capped Echo Flash, Anchor pins, distillation, history) | `FR-02` | `v1.0` Core loop | Required |
| Built-in RWS 1910 deck, fast journal backup + iOS install tip | `FR-06.1`, `FR-06.4`, `FR-06.8` | `v1.0` Core loop | Required |
| Symbol Dictionary (starter RWS motifs + simple tap-loupe deck pins) | `FR-03` | `v1.1` Practice depth & personal decks | Required |
| Progressive custom decks (named deck shell + one-card photo capture on pull) | `FR-06.2`, `FR-06.9` | `v1.1` Practice depth & personal decks | Required |
| Grounded Practice: Comic (2–3 cards, optional roles, card swap, connectors, deterministic structure check, self-check, combo Echo & outcome) | `FR-04` | `v1.1` Practice depth & personal decks | Required |
| Feeling Shelves (mood/state collections, All 78, Suit series) | `FR-05` | `v1.2` Full indie suite & shelves | Required |
| Batch 78+ import presets, 79+ extra cards, RU/EN Deck Name Translator UI, full media backup | `FR-06.3`, `FR-06.5`–`FR-06.7` | `v1.2` Full indie suite & shelves | Required |
| Card systems beyond Waite–Smith: Marseille, Thoth, Lenormand, and oracles; mixing decks on request | `FR-08` | `v1.2` Full indie suite & shelves | Required |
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
- **`X-06` English-only UI for v1; user content in any language (Updated, 2026-12-30).** The first version ships with an English-only interface (UI labels, focus lenses, Comic connectors, micro-copy, and the `Classical ↗` reference dataset). Full Russian UI localization is deferred to post-v1 (`Planned`). User-authored personal notes, questions, meanings, Feeling Shelves, and custom deck names remain stored verbatim in whichever language the author writes.

## 5. Functional requirements

### FR-01 Today, focus lens, and Card Dossier

- **`FR-01.1` Anchor question, lens, and opt-in reframing.** Before or during a draw, the user may enter a one-line anchor question and pick a focus lens (such as *Resource*, *Choice*, *Advice*, or *Action*). An optional quiet `? Reframe` trigger offers active *What/How* question templates matched to the chosen lens to help replace passive yes/no or third-party questions. Once a card is open, the active question stays pinned directly above the thought input so the reading answers the question asked rather than drifting to generic card keywords.
- **`FR-01.2` Draw or fast-log a physical card.** The user can draw from a deck in the app or log a physical card drawn off-screen in ~2 seconds via instant fuzzy search (`FR-06.7`). Attaching a photo of the physical card is strictly optional, never required to log a draw.
- **`FR-01.3` First-thought capture with on-tap observation prompts.** The Card Dossier provides a single lightweight input for the user's first personal impression before consulting any reference material; when a focus lens is set, the quiet input cue aligns with that lens. Eye-training observation prompts stay hidden behind a quiet on-tap trigger (`? Prompt`), follow Visual Thinking Strategies (open scene, concrete visual evidence on the artwork, overlooked detail), and never show canned card meanings.
- **`FR-01.4` Opt-in secondary layers.** From the Card Dossier, the user can intentionally invoke:
  - **Detail layer** (opens visual symbol pins for the card, `FR-03`);
  - **Classical reference** (external or tucked reference view, never shown over the card by default);
  - **Echo** (past appearances and patterns for this card, `FR-02`);
  - **+ To my meanings** (saves a personal phrase or observation to the card's personal dictionary).
- **`FR-01.5` Optional reversed card orientation.** A control-panel setting (*Use reversed cards*, off by default) enables orientation tracking. When enabled, logging or drawing a card exposes an `↑ Upright` / `↓ Reversed` switch; when a card is logged as reversed, opening `Classical ↗` automatically surfaces the *Shadow* section first.
- **`FR-01.6` Outcome reflection ("How it played out").** Any logged draw supports an optional, pressure-free follow-up line added later — whenever the question plays out in real life (hours, days, or weeks later, with no assumption of a same-evening check-in) — closing the experiential learning loop and enriching future Echo rows.
- **`FR-01.7` Correcting and deleting entries *(proposed, 2026-12-28)*.** The user can fix a logged entry: replace the card, change its orientation, question, or lens. The date and the written notes stay. Entries, Comics, meanings, shelves, and pins can be deleted. Deletion happens at once and can be undone for `8 s`, so it needs no confirmation dialog.

### FR-02 Echo (recurrence, cold-start patterns, and 3-layer memory at scale)

- **`FR-02.1` Multi-level recurrence tracking.** The app tracks exact card appearances across logged draws (for example, *"Echo · 3rd time this month"*). To keep Echo useful during early weeks before exact card repeats occur, it also detects lightweight **suit, number, and element echoes** (for example, *"3rd Swords card this week"*, *"Second 5 in a row"*).
- **`FR-02.2` Pair and combination Echo.** In multi-card entries (such as Practice: Comic), the app detects whether the same card pair or triplet combination has appeared previously.
- **`FR-02.3` Capped Echo Flash trigger.** When a newly logged or drawn card triggers a notable recurrence, Echo Flash displays a compact, anti-overload selection capped at **2–3 highest-signal echoes** (never an unbounded scroll dump):
  1. the most recent prior appearance;
  2. a pinned **Anchor Echo** (`FR-02.4`), if one exists;
  3. a same-lens match, if available.
  Each row displays the prior anchor question/lens (when recorded) beside the user's note and later outcome so the user sees how personal associations shift across questions. A single quiet link (`All N echoes →`) opens the card's full Echo history.
- **`FR-02.4` Full Echo history, Anchor pins, and distillation.** Any past draw can be pinned as an **Anchor Echo** (`★`) so pivotal real-life lessons stay surfaced as records grow. Inside a card's full Echo view:
  - distilled personal meanings (`+ To my meanings`) and pinned Anchors sit at the top;
  - a calm rhythm summary (`14 times · 3 this month · 4 ↓`) and filter capsules (`Pinned ★`, `With outcome`, `Still open`, `Same lens`, `↓ Reversed`) narrow long histories;
  - each row shows the recorded question/lens, thought, and later outcome (`Question → Reading → Outcome`);
  - older entries group and collapse cleanly by month/year.
  At recurrence milestones (such as 3rd, 5th, or 10th appearance), the app may gently invite distilling one phrase into **My meanings** without nagging.
- **`FR-02.5` Reversed orientation in Echo.** When reversed tracking is enabled (`FR-01.5`), Echo timeline rows display the card's orientation arrow (`↑` or `↓`) beside the date. Overall repeat counts aggregate across the card regardless of orientation, while consecutive reversed appearances are highlighted as a distinct sub-pattern.

### FR-03 Symbol Dictionary (visual detail analysis)

- **`FR-03.1` Starter RWS symbols and opt-in detail pins.** The built-in 1909/1910 RWS deck ships with a curated starter set of **~12–15 recurring visual motifs** (such as Water, Lantern/Light, Mountains, Road/Path, Pillars, Moon, Roses, Crown, Blindfold) mapped across ~30–40 cards so the Symbol Dictionary works on Day 1 (`D8`). Pins stay hidden until the user enables the Detail layer (`X-01`).
- **`FR-03.2` Detail inspection with cropped fragment.** Selecting a pin displays a circular cropped thumbnail of that artwork detail alongside its symbol tags and the user's personal impressions.
- **`FR-03.3` Cross-card and cross-deck symbol index.** Pins belong to a specific deck's artwork (`deck + card`) because indie decks draw scenes differently, while symbol tags (for example, *Water*) aggregate across cards and decks in the Symbol Dictionary.
- **`FR-03.4` Simple user pin creation and personal notes.** On any deck (RWS or custom), users can tap a spot on the card, pick a fixed circular zoom size (`S`, `M`, or `L` — no complex crop handles), assign a symbol tag, and save a one-line impression without overwriting starter metadata.

### FR-04 Practice: Comic (grounded pair/triplet narrative synthesis)

- **`FR-04.1` Two-card warm-up, three-card triplet, and optional position roles.** The user can practice narrative synthesis with either a quick **2-card pair** warm-up or a full **3-card triplet** sequence anchored to a question. Before drawing or logging, the user may optionally pick a compact role preset (such as *Free sequence*, *Situation → Friction → Step*, or *Cause → Action → Outcome*) so each slot answers a distinct part of the question. Role presets have three positions, so they appear only for a triplet `(proposed, 2026-12-28)`.
- **`FR-04.2` Logical connectors and card-order swapping.** Between adjacent cards, the user can swap card positions and choose or edit short linking connectors (including contrast and causal connectors such as *but*, *through*, *therefore*, *despite*) to test dramaturgy and hold contradictions between bright and tense cards without smoothing them over.
- **`FR-04.3` One-sentence story takeaway, self-check, and later outcome.** The sequence concludes with a single-sentence narrative summary written by the user. An optional quiet self-check prompt (*"Does this answer the question asked using what is on the cards?"*) guards against projection. Saved Comics support the same pressure-free later *"How it played out"* outcome reflection (`FR-01.6`) in Echo.
- **`FR-04.4` Combination Echo check.** Saving or viewing a Comic triplet checks for prior appearances of its card pairs or full triplet (`FR-02.2`). Cards in a Comic do not count as draws, so practice does not inflate a card's repeat count; the Card Portrait lists those Comics separately `(proposed, 2026-12-28)`.
- **`FR-04.5` Opt-in deterministic structure check (zero AI).** Behind a collapsed opt-in control (`Structure`), the app computes objective structural facts locally from card metadata: Major vs. Minor Arcana anchor weight, elemental reinforcement or tension across adjacent cards (such as Fire + Air vs. Fire + Water), and repeated suits or numbers. Card artwork remains clean by default (`X-01`).

### FR-05 Feeling Shelves (thematic collections)

- **`FR-05.1` Custom mood/state shelves.** The user can create, rename, and organize custom collections of cards grouped by emotional state, situation, or vibe (for example: *Quiet anchor*, *Main character*, *Fear of change*, *Creative block*, *Stop sign*, *Delulu again?*).
- **`FR-05.2` Multi-shelf membership.** A single card may belong to multiple Feeling Shelves at once.
- **`FR-05.3` Browse modes.** The collection view supports switching between **My shelves**, **All 78**, and **Suit series** (viewing a suit as a visual progression/series).

### FR-06 External decks, batch import, and data ownership

- **`FR-06.1` Public-domain starter deck.** The app includes a verified public-domain Rider-Waite-Smith (1909/1910) deck so the app works immediately out of the box without copyright risk. Two more public-domain decks are built in, so other systems can be tried without owning a deck: the Marseille tarot of Jean Dodal (Lyon, 1701–1715) `(Approved, 2026-12-28)` and a Petit Lenormand printed in Bruges (1895–1901) `(proposed, 2026-12-28)`. The app names the source of every built-in scan.
- **`FR-06.2` Private local deck import.** The user can import their own deck images locally without uploading them anywhere (`X-03`).
- **`FR-06.3` Batch import and layout presets.** Importing a custom deck supports batch image selection, filename/order auto-mapping, and reusable layout presets so the user never has to configure 78 cards manually one by one. The app shows its guess for every photo before saving, and the user corrects only the wrong ones. A file that could not be opened is named, and the rest still import `(Approved, 2026-12-28)`.
- **`FR-06.4` Split backup scopes, restore, and monthly reminder.** To stay fast and reliable on mobile devices, backup offers two scopes (`X-04`):
  - **Fast Journal Backup** (`data.json` + optional Markdown notes for Obsidian, typically `<1 MB`) — default for the gentle, dismissible monthly backup reminder;
  - **Full Media Archive** (structured data plus local custom deck images and physical card photos, exportable cleanly without exhausting mobile memory).
  Restoring either archive safely rehydrates the user's records. Restore replaces everything in the app, so it first shows how many entries the file and the app hold and asks for confirmation `(proposed, 2026-12-28)`. A journal backup carries deck names but no photos, so restoring it keeps the card photos that are already on the device `(Approved, 2026-12-28)`.
- **`FR-06.5` Extra custom cards (79th, 80th, bonus cards).** Any deck supports `+ Add card` for extra author cards beyond the standard 78. Each added card acts as a first-class slot with its own Echo history, personal meanings, shelf memberships, and notes.
- **`FR-06.6` Deck name translator (two-layer naming with Russian grammar support).** Deck settings provide a deck-level mapping table so indie decks with non-standard titles do not require renaming 56+ cards manually:
  - **Suits:** English name plus both **nominative** and **genitive plural** forms in Russian (for example, *Мотыльки* for suit headers and *Мотыльков* for cards such as *Брат Мотыльков* or *Тройка Мотыльков*);
  - **Court ranks** (for example, *Page → Brother*, *Knight → Herald*);
  - **Individual Major Arcana and single-card overrides** (for example, *The Fool → The Wanderer*, or any specific minor card).
  Classical card identities remain preserved underneath and can be shown or hidden as a subtle cheat-sheet hint (`≈ Page of Swords`).
- **`FR-06.7` Unified bilingual and alias search.** Searching cards matches simultaneously across custom indie-deck titles, classical Russian titles, and classical English titles (`X-06`).
- **`FR-06.8` Context-aware Home Screen install tip.** On mobile browsers when running **outside** installed standalone PWA mode, the app shows a gentle, dismissible tip suggesting adding the app to the Home Screen to protect local offline data — especially surfaced when importing a first custom deck.
- **`FR-06.9` Progressive custom deck building (one-card capture on pull).** Alongside full batch import (`FR-06.3`), the user can create a named local custom deck with zero upfront images and populate it incrementally as physical cards are pulled. Photographing a pulled card (`FR-01.2`) compresses it locally (`TS-04`) and saves it into that deck's card slot (canonical archetype or extra card per `FR-06.5`) so its artwork, name, and symbol pins are already present on every future appearance.
  - `(Approved, 2026-12-28)` The photo is optional here too. A card without one shows a blank card with its number, and everything else works as usual.
  - `(Approved, 2026-12-28)` The deck shell needs only a name. A new deck becomes the active deck at once, because it is the one in the user's hands.
- **`FR-06.10` One entry, one deck (Approved, 2026-12-28).** Every draw and Comic remembers the deck it came from and always shows the art and names of that deck. The deck of a draw can be corrected later (`FR-01.7`). Echo counts a card across all decks, because the archetype is the same. When mixing is on (`FR-08.2`), an entry still has one main card and its deck; the added card remembers its own deck.
- **`FR-06.11` Deleting a deck (Approved, 2026-12-28).** Deletion asks for confirmation, removes the deck's photos, names, and symbol pins, and can be undone for a short time. Entries always stay: standard cards then appear in the art of a built-in deck, and a card that existed only in that deck appears as a deleted card.
- **`FR-06.12` Background depth (Approved, 2026-12-29).** Users can turn off the single-card Desk’s response to device tilt and pointer movement in Console. The choice persists on the device. Reading and writing work without sensor access.
- **`FR-06.13` Background shimmer mode (Approved, 2026-12-29).** Users can select the single-card Desk shimmer treatment in Console beside Background depth: *Together* (default), *Trail*, or *Off*. The choice persists on the device and follows the system reduced-motion setting.

### FR-07 Shareable spread collage *(Open — see `D6`)*

- **`FR-07.1` User-initiated spread export (proposed).** The user may optionally render a spread or Card of the Day as a shareable collage image with bolder visual accents, strictly on demand and respecting private-note redaction.

### FR-08 Card systems and mixed decks

- **`FR-08.1` Five kinds of deck (Approved, 2026-12-28).** The user plays with Waite–Smith tarot, Marseille tarot, Thoth tarot, Lenormand, or an oracle. The kind is chosen when a deck is created. It sets which cards the deck has, how they are named and numbered, and which classical reference opens behind them (`FR-01.4`). Everything else — entries, Echo, shelves, symbols, Comic — works the same way for every kind. A tarot deck can change its tarot system later, because its 78 places stay the same `(proposed, 2026-12-28)`.
- **`FR-08.2` One deck at a time, mixing on request (Approved, 2026-12-28).** By default the user plays one deck each time. A Console setting, *Mix decks*, is off by default. When it is on:
  - a card of the day can have one more card from another deck laid beside it, in the same entry; Echo shows both names and counts the added card too;
  - each card of a Comic can be picked from its own deck `(proposed, 2026-12-28)`.
  Turning the setting off hides these controls. Entries that already hold two decks stay as they are.
- **`FR-08.3` An oracle grows by itself (Approved, 2026-12-28).** An oracle has no fixed list of cards, suits, or numbers. The user logs a card by typing its name. A known card is found, and an unknown one is created and logged with one tap. A card without a printed name gets the user's own. The app shows no "of 78" progress and no suit or number echoes for an oracle. It draws from an oracle only after the user marks that the whole deck is entered, because a draw from a part would not be fair.
- **`FR-08.4` The author's words (Approved, 2026-12-28).** A card that has no classical reference, such as an oracle card, has a field for the text from its guidebook. It opens on tap, after the user's own first thought. The text belongs to the author of the deck, so it stays on the device and in the user's own backups and never enters a shared collage (`X-03`, `FR-07`).
- **`FR-08.5` Lenormand (Approved, 2026-12-28).** A Lenormand deck has 36 numbered cards with a short reference for each. Search finds a card by its name in Russian or English, or by its number. Extra cards are allowed (`FR-06.5`).
- **`FR-08.6` Marseille tarot (Approved, 2026-12-28).** It has its own names (for example, *The Popess*, *The House of God*, the nameless thirteenth card), its own numbering (*Justice* is VIII, *Strength* is XI), and *Batons, Cups, Swords, Coins*. Its numbered cards show no scenes, so their reference reads the number together with the suit.
- **`FR-08.7` Thoth tarot (Approved, 2026-12-28).** It has its own names (for example, *Adjustment*, *Lust*, *Art*, *The Aeon*), the court *Knight, Queen, Prince, Princess*, the suit of *Disks*, and a title for every numbered card (for example, *Two of Wands, Dominion*). The app ships no Thoth artwork: the paintings by Frieda Harris (d. 1962) are still protected and claimed by Ordo Templi Orientis. The user photographs their own deck (`FR-06.9`). The project does not seek a licence for this art now. See [the source report](research/2026-12-28-public-domain-decks-and-card-systems.md).
- **`FR-08.8` The same archetype across tarot systems (Approved, 2026-12-28).** Echo, shelves, and personal meanings treat matching cards of the three tarot systems as one card: Waite–Smith *Strength*, Marseille *Strength*, and Thoth *Lust*; *Justice* and *Adjustment*; the Waite–Smith *King* and the Thoth *Knight*. The entry always shows the name from its own deck.
- **`FR-08.9` Reversed cards outside tarot (Approved, 2026-12-28).** *Use reversed cards* (`FR-01.5`) affects tarot decks. For the user's own Lenormand or oracle deck, reversals are off until they are turned on for that deck. The built-in Lenormand has no reversed cards.

## 6. Quality requirements and acceptance checks

### Quality requirements

- **`Q-01` Offline-ready core loop.** Drawing/logging a card, writing a first thought, viewing Echo history, inspecting symbols, running Comic practice, and browsing Feeling Shelves work without an internet connection.
- **`Q-02` Fast daily entry.** Logging a Card of the Day with an optional anchor question, lens, and first thought takes under 30 seconds on a phone screen.
- **`Q-03` Mobile-first ergonomics.** Primary reading, sheet interactions, and thumbnail browsing remain comfortable at phone width (`390 px`) with accessible tap targets and legible contrast. Measurable targets `(proposed, 2026-12-28)`: tap targets of at least `44 px`, body contrast of at least `4.5:1` measured over the rendered background, no text below `12 px`, and no horizontal overflow from `320 px` up.

### Representative acceptance checks

- **`AC-01` Clean dossier first.** Opening a Card of the Day shows unobstructed artwork, the anchor question/lens (if set), and the first-thought field; detail pins and classical text remain collapsed until explicitly opened.
- **`AC-02` Echo Flash on repeat.** Logging a card that already appeared earlier in the month triggers Echo Flash with the repeat count and chronological preview rows of prior notes.
- **`AC-03` Cross-card symbol traversal.** Opening the Detail layer on *The Star*, tapping the *Water* pin, and following the symbol link opens the *Water* dictionary entry showing cropped fragments from *The Star*, *Temperance*, and *The Moon*.
- **`AC-04` Comic triplet synthesis.** Selecting three cards, choosing connectors between them, and saving a one-sentence summary stores the entry and reports any pair/triplet Echo.
- **`AC-05` Feeling Shelves filtering.** Assigning a card to two custom shelves makes it appear under both shelves in **My shelves**, while **All 78** and **Suit series** remain accessible from the same view.
- **`AC-06` Batch deck import and backup round-trip.** Importing a local folder of card images maps cards via batch preset without 78 manual steps, and exporting/re-importing a backup restores entries, shelves, and symbol notes intact.
- **`AC-07` Reversed card flow.** Enabling *Use reversed cards* reveals the `↑ Upright` / `↓ Reversed` switch; logging a reversed card rotates the artwork, opens *Shadow* first in `Classical ↗`, shows `↓` in Echo, and flags consecutive reversed repeats as a pattern.
- **`AC-08` Indie deck translator, extra cards, and bilingual search.** Mapping *Swords → Мотыльки / Мотыльков* and *Page → Брат* displays *Брат Мотыльков* with a toggleable `≈ Паж Мечей` hint; adding a 79th bonus card tracks its own Echo; searching finds cards by indie title, Russian classical name, or English classical name.
- **`AC-09` Echo at scale and outcome loop.** A card with 15 past entries shows at most 2–3 curated rows on Echo Flash (latest + pinned Anchor + same-lens) rather than all 15; each row surfaces its original question/lens when recorded; adding a later *"How it played out"* outcome surfaces in Echo previews and can be filtered (`With outcome` / `Still open`) in the full month-grouped history.
- **`AC-10` Question focus and grounded Comic synthesis.** Choosing a lens and tapping `? Reframe` on Empty Desk offers active question templates; opening Card Dossier keeps the question pinned above the first-thought input. In Practice: Comic, selecting an optional role preset, swapping two cards, choosing a contrast connector (*but* / *despite*), opening the opt-in `Structure` check (showing Major/Minor weight and elemental tension without AI), and saving the takeaway stores the entry with later outcome support in Echo.
- **`AC-11` Progressive custom deck capture.** Creating an empty custom deck shell, logging a physical pull from it with one photo, and dropping a symbol loupe pin stores the compressed card image locally in that deck slot; pulling the same card a week later displays the saved artwork and symbol pin immediately without re-uploading.
- **`AC-12` Oracle that grows by itself.** Creating an oracle with only a name, typing an unknown card name in *Log from table*, and tapping *New card* creates the card and its entry in one step. Typing the same name a week later finds the card and shows Echo. The app offers no draw until the deck is marked as whole.
- **`AC-13` One deck by default, two on request.** With *Mix decks* off, no screen offers a card from another deck. With it on, a Hermit from a tarot deck and an oracle card stand in one entry, Echo lists both names, and the oracle card's own history includes that entry.
- **`AC-14` Names follow the system.** The same place in three tarot decks reads *Strength, VIII* (Waite–Smith), *Strength, XI* (Marseille), and *Lust, XI* (Thoth), each with its own classical reference, and Echo counts them as one card.

## 7. Open decisions

| ID | Question | Decision / options | Status | Date |
| --- | --- | --- | --- | --- |
| `D1` | Primary audience and validation ladder | Staged local-first path: Level 0 personal daily practice (owner, 10–14 days) → Level 1 closed beta (5–15 learners/indie-deck owners) → Level 2 public indie PWA → Level 3 optional Capacitor store release only on proven demand | Decided | 2026-12-28 |
| `D2` | Deck tradition and artwork model | "Frame around the card": public-domain RWS 1909/1910 starter set + progressive one-card photo capture on physical pulls (`FR-06.9`) + private local batch imports (`FR-06.3`) | Decided | 2026-12-28 |
| `D3` | Core learning method | Four-step experiential loop: question craft & focus (`FR-01.1`) → VTS visual observation & symbol loupe (`FR-01.3`, `FR-03`) → grounded Comic combination synthesis without projection (`FR-04`) → time-tested Echo & personal codex (`FR-02`, `FR-01.6`, `FR-05`); zero quizzes or AI readings | Decided | 2026-12-28 |
| `D4` | Target platform for v1 | Mobile-first PWA with a clean path to native packaging via Capacitor | Decided | 2026-12-27 |
| `D5` | Product UI language(s) | English-only UI for v1 (`X-06`; Russian UI localization deferred / `Planned`; user-authored notes, custom deck titles, and multilingual search stay intact) | Decided | 2026-12-30 |
| `D6` | Shareable spread collage (`FR-07`) | Include in v1 or defer to a post-v1 iteration | Open | — |
| `D7` | Cross-device sync vs. local + file backup | v1 uses local-first on-device storage + one-click `.zip` backup (optional private sync remains post-v1 / Open) | Decided (v1) | 2026-12-27 |
| `D8` | Starter symbol pin dataset | Ship a focused starter set of ~12–15 recurring motifs across ~30–40 built-in RWS cards so Symbol Dictionary works on Day 1; user pins are deck-scoped (`deckId + cardId`) | Decided | 2026-12-27 |
| `D9` | Card systems beyond Waite–Smith and playing with several decks | Marseille, Thoth, Lenormand, and oracles are supported as kinds of deck (`FR-08.1`); one deck at a time by default, mixing is a setting (`FR-08.2`); built-in art only where it is in the public domain (`FR-06.1`, `FR-08.7`) | Decided | 2026-12-28 |

## 8. Change log

| Date | Change |
| --- | --- |
| 2026-12-27 | Created initial discovery-phase specification skeleton and open decision register (`D1`–`D5`). |
| 2026-12-27 | Populated v0.1 product baseline from owner discovery notes: "Frame around the card" model, principles, `X-01`–`X-05`, `FR-01`–`FR-07`, `Q-01`–`Q-03`, `AC-01`–`AC-06`, decided `D1`–`D4`, and added `D6`–`D8`. |
| 2026-12-27 | Added optional reversed cards (`FR-01.5`, `FR-02.5`, `AC-07`), indie deck extra cards and two-layer name translator (`FR-06.5`–`FR-06.7`, `AC-08`), and bilingual RU/EN parity (`X-06`, decided `D5`). |
| 2026-12-27 | Updated `FR-06.4` for one-click `.zip` backup (with optional Obsidian `.md` notes and gentle monthly reminder), added `FR-06.8` (one-time Home Screen install tip), and decided `D7` for v1. |
| 2026-12-27 | Incorporated architecture critique: added outcome reflection (`FR-01.6`), observation prompts (`FR-01.3`), multi-level cold-start Echo and 3-layer capped Echo at scale (`FR-02.1`, `FR-02.3`, `FR-02.4`, `AC-09`), curated RWS starter motifs + deck-scoped S/M/L pins (`FR-03.1`–`FR-03.4`, decided `D8`), 2-card Comic warm-up (`FR-04.1`), split fast/media backup scopes (`FR-06.4`), Russian nominative/genitive suit mapping (`FR-06.6`), standalone-aware install tip (`FR-06.8`), and `v1.0`–`v1.2` delivery phasing. |
| 2026-12-27 | Refined `FR-01.3` (observation prompt revealed strictly on tap) and `FR-01.6` (outcome reflection is time-agnostic rather than tied to evening). |
| 2026-12-28 | Added proposed measurable targets to `Q-03` and a proposed confirmation step before restore replaces local records (`FR-06.4`). |
| 2026-12-28 | Added proposed entry correction and deletion with undo (`FR-01.7`), and proposed Comic details: roles only for a triplet (`FR-04.1`), Comic cards outside the draw count (`FR-04.4`). |
| 2026-12-28 | Approved custom-deck details: reviewable import guesses (`FR-06.3`), photos kept on a journal restore (`FR-06.4`), blank cards and name-only deck shells (`FR-06.9`), an entry bound to its deck (`FR-06.10`), and deck deletion that keeps entries (`FR-06.11`). |
| 2026-12-28 | Approved pedagogy and product-strategy decisions: question reframing & pinned question focus (`FR-01.1`, `FR-01.3`), question context & `Still open` filter in Echo (`FR-02.3`, `FR-02.4`), grounded Practice: Comic with optional roles, card swap, deterministic structure check, self-check, and outcomes (`FR-04.1`–`FR-04.5`), progressive one-card custom deck capture (`FR-06.9`), `AC-10`–`AC-11`, updated `D1`–`D3` with Level 0–3 validation ladder, and re-sequenced `v1.1` around Symbols + progressive custom decks + grounded Comic (superseded phasing archived). |
| 2026-12-28 | Approved card systems and mixed decks (`FR-08`, `D9`, `AC-12`–`AC-14`): oracles that grow by themselves, the author's words, Lenormand, Marseille, and Thoth; one deck at a time by default with mixing as a setting. Added two built-in public-domain decks (`FR-06.1`) and adjusted `FR-06.10` and `FR-06.11` for them. |
| 2026-12-28 | Approved the shared archetype across tarot systems (`FR-08.8`) and reversals per deck outside tarot (`FR-08.9`). Decided not to seek a licence for the Thoth artwork now (`FR-08.7`). |
| 2026-12-28 | Renamed document header from working title Tarot Learn to Star Tarot and updated status header. |
| 2026-12-29 | Added Console preferences for background depth (`FR-06.12`) and background shimmer mode (`FR-06.13`: Together default, Trail, Off). |
| 2026-12-30 | Updated `D5` and `X-06` to ship an English-only UI for v1 while deferring Russian UI localization to post-v1 (`Planned`) and preserving user-authored content in any language. |
