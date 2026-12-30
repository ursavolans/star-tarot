# Design Reference — Star Tarot

| | |
| --- | --- |
| Status | Active screen transfer contract (all Star Tarot 2027 screens, themes, and 7 offline WebP backgrounds approved and ready for production transfer) |
| Updated | 2026-12-30 |
| Companion documents | [Design spec](design-spec.md) · [Design system](design-system.md) · [Tech spec](tech-spec.md) · [Product spec](product-spec.md) |

This document specifies screen-by-screen visual geometry, background layering, DOM hooks, copy deltas, theme fallbacks, and verification checks required to transfer approved screens cleanly into `apps/web`. Tokens and rendering math live in [design-system.md](design-system.md).

## 1. Screen coverage status

| Screen / surface | Status | Visual metaphor (Indigo / Paper) | Transfer readiness |
| --- | --- | --- | --- |
| **Desk — Card Dossier** | Approved (2026-12-30) | Opal butterfly photography, own-thought-first open diary with prismatic hairline, 3 attention states (`look / write / read`), rare butterfly guest (`DS-18`) | Ready for implementation |
| **Desk — Empty state** | Approved (2026-12-30) | Frameless editorial layout over Opal (Indigo) / film sky (Paper), underlined lenses, single primary CTA (`DS-05`, `DS-18`) | Ready for implementation |
| **Echo** | Provisionally accepted (updated 2026-12-30) | Water ripples (`#0b1020`), open prismatic-hairline 3-column summary strip, underlined filter tabs, diamond timeline (`DS-08`) | Ready after empty/dense checks |
| **Atlas** (Shelves, Symbols, All 78) | Provisionally accepted (2026-12-29) | Night herbarium fern in double exposure on `#0b1020`, champagne active tab hairline (`DS-01`, `DS-10`) | Ready after EN/empty/search checks |
| **Card Portrait** | Provisionally accepted (updated 2026-12-30) | Faceted crystal prism upper stage (`460 px`), open prismatic-hairline *My meanings*, warm left-bordered *Anchor echoes*, shared timeline (`DS-01`, `DS-15`) | Ready for implementation |
| **Practice: Comic** (active & empty) | Approved (2026-12-30) | Optical prism filaments (`comic-threads-indigo.webp`), open `--prism-line` single-sentence story, seam connectors/swap pills, collapsible `Structure` (`DS-09`) | Ready for implementation |
| **Symbol / Shelf / Deck pages** | Approved (2026-12-30) | Inherits Atlas night herbarium (`atlas-fern-indigo.webp`), circular loupes, unobstructed card grids, dashed blank slots & 79+ (`DS-10`, `DS-20`) | Ready for implementation |
| **Bottom sheets** (Console, Details, Echo Flash, Connector, Pickers, Import) | Approved (2026-12-30) | Frosted `--surface-sheet` top-rounded sheets (`22px 22px 0 0`), `--accent-primary` pill `Done`, open hairline rows (`DS-04`, `DS-07`, `DS-08`, `DS-14`) | Ready for implementation |

## 2. Shared shell and theme rules (`AppShell.tsx`)

- **Shell attributes:** set `data-page={view}` (`"desk" | "comic" | "echo" | "atlas"`), `data-detail="true"` on detail subpages, and `data-state="rest" | "look" | "write" | "read" | "empty"` on `.app-shell`.
- **Full-viewport framing (iOS-verified):** `html, body { height: 100%; overflow: hidden; overscroll-behavior: none; }`, `.app-shell` fills `height: 100%` (max-width `430 px`, `isolation: isolate`, `container-type: size`), and `main` owns vertical scroll with `-webkit-overflow-scrolling: touch`. When `main.scrollTop > 4`, apply `.is-scrolled` soft top dissolve (`mask-image: linear-gradient(180deg, transparent 0px, #000 22px, #000 100%)`) so scrolled cards never clip harshly under the header.
- **Theme parity (`DS-11`, `DS-19`):**
  - `data-theme="paper"` (**default**): shows `.paper-sky` subtle film gradient, hides dark photography/shimmer/butterfly guest, and keeps identical layout, prismatic hairline (`--prism-line`), open diary typography, and attention states.
  - `data-theme="cosmos"` (**Indigo**): hides `.paper-sky`, mounts section WebP photography, Living Light parallax, and sparse optical shimmer.
- **Header tabs (`Card of the Day | Comic`):** transparent buttons (`min-height: 44px`), active tab in `--ink-primary` with `1.5 px` `--accent-gold` underline.
- **Bottom dock (`DS-04`):** `height: 54px` (+ `env(safe-area-inset-bottom)`), `--surface-nav`, `backdrop-filter: blur(16px)`, `1 px` top `--border-hairline`, active tab in `--ink-primary` (`500` weight) with centered `4 × 4 px` `--accent-gold` dot (`bottom: 2px`) and zero neon glow. Hidden while `data-state="write"` so iOS soft keyboard never crowds the writing view.

## 3. Desk — Card Dossier & Empty Desk (`data-page="desk"`)

### Background and layering (`cosmos` / Indigo)

1. `z-index: -2` — `.scene` (`aria-hidden="true"`, `pointer-events: none`):
   - `.layer.sharp` holding `.opal-frame` (`desk-moth-indigo.webp`) + aligned butterfly sprite (`.tiny` using `desk-moth-guest.webp`);
   - `.layer.soft` holding pre-blurred `desk-moth-indigo-soft.webp` (crossfades to `0.52` in `write` and `1.0` in `read`);
   - `.layer.glint` subtle warm champagne halo when entry is anchored (`.anchored`);
   - `.layer.dim` `#080c19` veil (`0.62` in `write`, `0.42` in `read`);
   - `.layer.grain` `5%` procedural fine grain.
2. `z-index: -1` — `<canvas class="shimmer" aria-hidden="true">` running sparse optical pinpoint shimmer (`shimmerMode !== "off"`, `seed 20271`, Indigo only).
3. `z-index: 0+` — Header, unobstructed card scan, title + metadata, open diary note, outcome/utilities, reading area, fixed action rail, and bottom dock.

### Vertical geometry and DOM contract (`CardDossier.tsx`)

- **Reading order ("own thought first", Approved 2026-12-30):**
  1. **Card artwork first (`.slot` → `button.card` → `img`):** `height: min(76cqw, 35cqh)` (`min(70cqw, 31cqh)` at `max-height: 700px`), `max-width: 68cqw`, `object-fit: contain` with zero cropping (`X-01`). Apply explicit height/max-width directly on `<img>` (never on an oversized flex button) so iOS WebKit renders zero letterbox bars. Tapping the card enters **Contemplation (`look`)**.
  2. **Nameplate below the card (`.name`):** italic `Spectral` `h1` (`clamp(27px, 8.8cqw, 38px)`) + `.meta-line` in `PT Mono` `12 px` (`Dec 29 · II · Two of Cups` or `Dec 29 · ≈ Queen of Pentacles` for indie decks `DS-13`) + `44 × 44 px` `↑ / ↓` reversed toggle button when *Use reversed cards* is enabled (`FR-01.5`, rotates `<img>` `180deg`).
  3. **Open diary note (`.note`, no boxed capsule):** topped by `1 px` `--prism-line` (`scaleX(0.56)` at rest, full width + `--prism-glow` while writing):
     - **Dedicated pinned question row (`.pinned-q`, `FR-01.1`):** uppercase `PT Mono` lens tag (`--accent-gold-ink`) + italic `Spectral` question (`15.5 px`), strictly separate from `? Prompt`.
     - **Header row (`.head`):** `First thought` in `Golos Text` `13.5 px` medium + `44 px`-tall underlined `? Prompt` trigger (`FR-01.3`).
     - **Separate VTS prompt cue (`.vts-cue`):** shown directly above the textarea when `? Prompt` is tapped; never overwrites `.pinned-q`.
     - **Textarea (`AutosaveTextarea`):** frameless `Spectral` italic `20.5 px / 1.28`, auto-growing; in `write` state reveals bottom `.foot` row (`Autosaved` + warm-alabaster pill `Done`). In `read` state, renders as a 2-line ellipsis `.note-preview` button (tapping re-enters `write`).
  4. **Outcome strip (`.later`, `FR-01.6`):** hairline-separated `44 px` button (`How it played out` / `Add later`).
  5. **Optional companion card (`.companion-row`, `FR-08.2`):** hairline-separated compact row with `40 px`-tall thumbnail, name, and deck when *Mix decks* is enabled.
  6. **Quiet entry utilities (`.entry-utils`, `FR-01.4`, `FR-01.7`):** single hairline-separated row with `44 × 44 px` buttons: `+ To my meanings` (left) and `Edit` (right).
  7. **Inline reading panel (`.reading`, visible when `data-state="read"`):** displays `Classical` (four anti-overload blocks: *Essence*, *Keywords*, *Light*, *Shadow* — *Shadow* first when reversed) or `Repeats` (capped 2–3 high-signal Echo timeline rows) directly beneath the user's 2-line clamped thought.
- **Fixed unboxed 4-slot action rail (`.rail`):** sits cleanly between `main` and `.dock` (`margin: 0 18px 4px`, `1 px` top `--border-hairline`, `min-height: 54px` buttons, zero box border/background; stays stationary across `rest` and `read`, fades out in `look`, hides with `.dock` in `write`):
  1. **Details** (`ScanSearch`) — opens **`CloseUpSheet`** (`DS-07`, separate from card-tap `look` contemplation!) with large unobstructed scan, toggleable circular symbol pins (`--pin-line` / `--pin-edge`, `44 × 44 px` hit area), and prismatic-hairline symbol impression note.
  2. **Anchor** (`Star`) — toggles `draw.isAnchor`; filled `--accent-gold` star + subtle `.glint` backdrop halo.
  3. **Classical** (`BookOpen`) — toggles `data-state="read"` with `Classical` (or `Guidebook` for cards without classical reference); active slot gets `1.5 px` top `--accent-gold` indicator.
  4. **Repeats ×N** (`CircleDot`, RU: `Повторы ×N`) — toggles `data-state="read"` with capped card Echo rows (renamed from `Echo ×N` so it never collides visually with the `Echo` dock tab directly below it).

### Empty Desk geometry (`EmptyDesk.tsx`, Approved 2026-12-30)

- Uses the same Opal backdrop (`cosmos`) / film sky (`paper`) with zero heavy boxed cards:
  - Top: `PT Mono` date (`12.5 px`) + italic `Spectral` micro-copy (`clamp(23px, 7.2cqw, 30px)`, `DS-03`).
  - Center: fanned 3-card deck stack (`height: min(56cqw, 26cqh)`, tappable to draw) + `44 px` deck selector button.
  - Bottom: open question input topped by `--prism-line` (`label` + `44 px` `? Reframe` trigger + `21 px` italic `Spectral` input), underlined `44 px` lens tabs (`Resource | Choice | Advice | Action` with `1.5 px` `--accent-gold` active underline), single primary button **Log from table** (`--accent-primary`, `48 px`) and quiet text button **Draw a card** (`44 px`).

### Console settings & i18n deltas (`FR-06.12`, `FR-06.13`)

Add to `AppSettingsSchema` (`packages/domain/src/types.ts`) with backward-compatible defaults:
- `backgroundDepth: z.boolean().default(true)`
- `shimmerMode: z.enum(["together", "trail", "off"]).default("together")`

| Key (`apps/web/src/i18n/`) | `ru.json` | `en.json` |
| --- | --- | --- |
| `console.depth` | `Глубина фона` | `Background depth` |
| `console.depthSub` | `Свет и крылья следуют за наклоном телефона или движением курсора.` | `Light and wings follow device tilt or pointer movement.` |
| `console.shimmer` | `Мерцание фона` | `Background shimmer` |
| `console.shimmerTogether` | `Вместе` | `Together` |
| `console.shimmerTrail` | `Шлейф` | `Trail` |
| `console.shimmerOff` | `Без` | `Off` |
| `desk.anchorShort` | `Опора` | `Anchor` |
| `desk.anchoredShort` | `В опоре` | `Pinned` |
| `desk.repeatsShort` | `Повторы` | `Repeats` |

## 4. Echo (`data-page="echo"`) — Provisionally accepted (updated 2026-12-30)

### Background and scroll depth (`cosmos` / Indigo)

- Upper water-ripple stage (`height: 300px`, `echo-ripple-indigo.webp` `center 28% / cover no-repeat`) shaded with `linear-gradient(180deg, rgba(6, 9, 18, 0.28) 0%, rgba(11, 16, 32, 0.62) 52%, #0b1020 100%)` so summary numbers and filter labels maintain high contrast over bright reflections. On `paper` theme, uses `.paper-sky`.
- Lower reading area flows cleanly over `--surface-canvas` (`#0b1020` / `#f6f2ea`) with optional pre-blurred depth band if scroll blur is enabled.

### Open editorial layout, DOM hooks, and copy deltas (`EchoScreen.tsx`, `EntryText.tsx`)

- **3-column summary strip (`.echo-strip`):** frameless 3-column strip (no boxed card) topped by `--prism-line` (`is-full`), bottom `1 px` `--border-hairline`, `1 px` internal vertical dividers, `16 px` `Spectral` values + `12 px` `PT Mono` captions + `--shadow-text-indigo`.
- **Filter tabs (`.filter-tabs`):** horizontal underlined tabs (`min-width: 44px`, `min-height: 44px`, `1.5 px` `--accent-gold` bottom bar on active tab), matching Empty Desk lenses.
- **Timeline + diary entries (`.tl-item`):** `1 px` `--echo-line` thread, `7 × 7 px` rotated diamonds (`--accent-gold` fill + glow when `data-anchor="true"`), `44 px` card thumbnail, `EntryText variant="diary"` setting `.tl-q` (`19.5 px` italic `Spectral`) on the question or first thought, and `.tl-outcome` (`1.5 px` `--echo-outcome-rule` left rule).
- **Compact summary copy deltas (`packages/domain/src/echo.ts` + `i18n`):**

| Pattern chip | Current RU | Updated RU | Updated EN |
| --- | --- | --- | --- |
| Element / suit repeat tag | `стихия, за неделю` | `за неделю` | `this week` |
| Open outcomes title | `Ждут итога: {n}` | `Открыто · {n}` | `Open · {n}` |
| Open outcomes tag | `когда захочешь` | `ждут итога` | `awaiting outcome` |

## 5. Atlas (`data-page="atlas"`) — Provisionally accepted

### Background and framing (`cosmos` / Indigo)

- Fixed viewport backdrop (`max-width: 430px`, `height: 100dvh`, `z-index: -2`, `pointer-events: none`):
  `linear-gradient(180deg, rgba(6, 9, 18, 0.16) 65px, rgba(11, 16, 32, 0.66) 174px, rgba(11, 16, 32, 0.56) 350px, rgba(11, 16, 32, 0.48)), url("/backgrounds/atlas-fern-indigo.webp") center top / cover no-repeat`.

### Layout and DOM contract (`AtlasScreen.tsx`, `ShelvesTab.tsx`, `SymbolsTab.tsx`, `CardGrid.tsx`)

- **Header:** `height: 121px`, italic `Spectral` `38–42 px` title (`--shadow-text-indigo`), deck selector and Console button in `--surface-pill-scrim`.
- **Search bar:** quiet hairline-bordered search input (`border-radius: 14px`, `44 px` height).
- **Tab switcher (`Shelves | Symbols | All 78`):** unboxed tabs with `1 px` bottom `--border-hairline` and `1.5 px` `--atlas-tab-bar` (`#e8c78a` / `#b58534`) active underline.
- **Shelves / Symbols / All 78:** unobstructed scans (`DS-02`), circular symbol `.loupe-crop` (`--atlas-loupe-ring`), suit filter tabs, quiet `×N` counter in `--accent-gold-ink`.

## 6. Card Portrait (`data-page="atlas" data-detail="true"`) — Provisionally accepted (updated 2026-12-30)

### Background and framing (`cosmos` / Indigo)

- Asset: `apps/web/public/backgrounds/portrait-prism-indigo.webp` (`832 × 1248`, `20.2 KB`), rendered as a pure-CSS `460 px` upper stage (`center top / cover no-repeat`) fading into `#0b1020`, scrolling naturally above the reading column with zero JS scroll listeners. On `paper`, uses `.paper-sky`.
- Sticky detail header (`min-height: 52px`): left `Back` pill (`--surface-pill-scrim`) and right `Console` button (`44 × 44 px` minimum).

### Open editorial geometry and DOM hooks (`CardPortrait.tsx`, `EntryText.tsx`)

- **Section order (`DS-15`):** `Hero` → `My meanings` → `Anchor echoes` → `In other decks` → `In comics` → `Card history`.
- **Hero row:** unobstructed `174 px`-tall card scan (`object-fit: contain`, `border-radius: 7px`) beside italic `Spectral` title, `PT Mono` `12 px` subtitle/indie `≈` line + rhythm line, and full-width `44 px` `--accent-primary` button (`Log for today`).
- **Unboxed quick action bar (`.p-actions`):** 3-column hairline-bounded row (`Details | Classical | To shelf`, `min-height: 44px`), replacing boxed glass pills.
- **My meanings (`.p-section.prism-divider`):** open editorial section topped by `--prism-line` (replacing the boxed lavender capsule), italic `22 px` `Spectral` heading, `5 × 5 px` `--accent-gold` diamond bullets, `18.5 px` italic `Spectral` user meanings, inline `+` input.
- **Anchor echoes (`.anchor-editorial`):** warm `2 px` `--accent-gold` left border + subtle `--anchor-surface` wash (`border-radius: 0 12px 12px 0`), zero heavy outer box, shared diary typography (`EntryText variant="diary"`).
- **In other decks / In comics / Card history:** unobstructed `84 px` deck thumbnails, compact comic rows, and shared `.tl-item` timeline omitting repeated card thumbnails.

## 7. Practice: Comic (`data-page="comic"`) — Approved (2026-12-30)

### Background and framing (`cosmos` / Indigo)

- Asset: `apps/web/public/backgrounds/comic-threads-indigo.webp` (`756 × 1344`, `24.2 KB`), whisper-thin refracted darkroom prism filaments arching across the upper third behind the 2–3 card sequence, graded into `#0b1020`:
  `linear-gradient(180deg, rgba(6, 9, 18, 0.16) 0%, rgba(11, 16, 32, 0.22) 38%, #0b1020 74%), url("/backgrounds/comic-threads-indigo.webp") center top / cover no-repeat`.
- On `paper` theme, uses `.paper-sky` with identical open editorial geometry.

### Active Comic and Empty Comic DOM contract (`ComicBoard.tsx`, `ComicScreen.tsx`)

- **Active sequence (`ComicBoard.tsx`):**
  1. Quiet centered `PT Mono` date + spread count (`Dec 30 · Three-card`).
  2. Equal-column unobstructed card sequence (`grid-template-columns: repeat(2|3, minmax(0, 1fr))`, `object-fit: contain`, zero crop `X-01`), optional uppercase `PT Mono` role tag (`--accent-gold-ink`, `--shadow-text-indigo`) above each card and italic `Spectral` title below.
  3. Seam connector pills directly below the gaps (`.conn-pill`, `border-radius: 999px`, `--surface-pill-scrim`, `1 px` `--border-hairline`), pairing the `44 px` connector label button (`through`, `despite`, etc.) with an adjacent `44 × 44 px` swap button (`⇄`).
  4. Centered italic `Spectral` pinned question (`.pinned-q`, `17 px`).
  5. Open frameless story area topped by `1 px` `--prism-line` (retiring the boxed lavender capsule): `One-sentence story` label + quiet underlined `Check` (`44 px`) + frameless italic `Spectral` textarea (`19.5 px / 1.28`, `min-height: 76px`) + optional *How it played out* strip.
  6. Quiet combination Echo nudge (`2 px` `--accent-gold` left border + `--anchor-surface`, `min-height: 48px`) when a pair/triplet has appeared before.
  7. Hairline utility row (`Structure ▾` + `Edit`, `44 px`), expanding a clean 3-column typographic `Structure` summary (`Major count · Elements · Repeats`, collapsed by default per `X-01`).
- **Empty Comic (`ComicScreen.tsx`):**
  - Top: `PT Mono` date + italic `Spectral` prompt (`26 px`) + 2 or 3 fanned card backs with role captions + quiet deck selector (`44 px`).
  - Bottom: hairline-underlined `2 cards | 3 cards` switcher (`1.5 px` `--accent-gold`), horizontally scrollable `44 px`-tall underlined role preset strip, open `--prism-line` question input (`20 px` italic `Spectral`), primary `--accent-primary` CTA (**Log from table**), and quiet text button (**Draw N cards**).

## 8. Atlas detail pages (`SymbolPage`, `ShelfPage`, `DeckPage`) — Approved (2026-12-30)

All three detail screens share `data-page="atlas" data-detail="true"`, the sticky `Back` pill (`--surface-pill-scrim`) + `Console` button header, and the Atlas night-herbarium fern backdrop (`atlas-fern-indigo.webp`) with a darkened upper readability scrim (`rgba(6, 9, 18, 0.44)` → `rgba(11, 16, 32, 0.78)` at `28%`) plus `--shadow-text-indigo` on `.detail-h1` (`34 px` italic `Spectral`) and `.detail-sub` (`12.5 px` `PT Mono`).

- **Symbol Page (`SymbolPage.tsx`):** 2-column grid (`gap: 22px 18px`) of circular `LoupeCrop` badges (`width: 84%`, `aspect-ratio: 1`, `border-radius: 50%`, `outline: 1px solid var(--atlas-loupe-ring)`, `outline-offset: 4px`, `--shadow-card`) with italic `Spectral` card name (`18 px`) and personal note (`13.5 px`) beneath each.
- **Shelf Page (`ShelfPage.tsx`):** editable italic `Spectral` title + card count, 3-column unobstructed `CardGrid` (`object-fit: contain`, quiet `--accent-gold-ink` `×N` repeat count), `--prism-line` divider above primary `--accent-primary` **Add cards** button and quiet `44 px` **Delete shelf** control.
- **Deck Page (`DeckPage.tsx`):** editable italic `Spectral` title + system/photo count, full-width primary `--accent-primary` **To the Desk** CTA, hairline-bounded 2-column **Add photos | Names** (or **Add extra**) action row (`44 px`), underlined horizontal filter strip (`All · No photo · Major · Suits`, every chip `min-width: 44px; min-height: 44px`), 4-column (`3` at `<360px`) slot grid pairing unobstructed scans with dashed `--border-dashed` blank `+ photo` slots, **Extra cards · 79+** section, and **Card back** slot.

## 9. Bottom sheets (`BottomSheet.tsx`, `EchoFlashSheet`, `ConnectorSheet`, `CardPickerSheet`, `DeckSheet`, `ConsoleSheet`) — Approved (2026-12-30)

- **Shared shell:** dimmed frosted scrim (`rgba(6, 9, 18, 0.70)`, `backdrop-filter: blur(8px)`), `--surface-sheet` panel with `1 px` top `--border-hairline` and `22px 22px 0 0` top corners, italic `Spectral` `22 px` title opposite a `44 px` `--accent-primary` pill `Done` button, and hairline-separated rows (`min-height: 44px`).
- **Echo Flash (`EchoFlashSheet.tsx`):** compact rhythm subtitle + up to 3 hairline-separated rows with `PT Mono` date and `--accent-gold-ink` `Anchor ★` / `Last` tag, `19 px` italic `Spectral` question/thought, short note, and `1.5 px` `--echo-outcome-rule` outcome line, ending in a `44 px` `All N echoes →` button.
- **Connector Sheet (`ConnectorSheet.tsx`):** `44 × 44 px` rounded preset chips (active chip in `--accent-primary` / `--ink-on-accent`), open `--prism-line` custom connector input, and full-width hairline `Swap cards` action.
- **Console (`ConsoleSheet.tsx`):** clean hairline-separated rows with `--accent-primary` active pills for Theme (`Paper | Indigo`), `Background depth` toggle (`FR-06.12`), `Background shimmer` (`Together | Trail | Off`, `FR-06.13`), Language (`RU | EN`), Deck settings, Reversals, Mix decks, and Backups.

## 10. Transfer verification checklist (required before merging implementation)

Every screen above must pass all checks before merge:

1. **Viewports:** `320 px`, `375 px` (`iPhone SE`), `390 px`, `430 px` with `0 px` horizontal overflow (`scrollWidth <= innerWidth`) and full bottom dock visibility (zero body scroll).
2. **Themes:** both `paper` (default) and `cosmos` (Indigo) pass `bun test` (`packages/ui/src/tokens.test.ts`), and rendered contrast over the brightest photographic reflections stays `≥ 4.5:1`.
3. **Locales:** both `ru` and `en` checked with long card names and two-layer indie headers (*Хранительница Мотыльков · ≈ Королева Пентаклей*, *Keeper of Moths · ≈ Queen of Pentacles*).
4. **iOS Safari / WebKit ergonomics:** verified in WebKit for zero letterbox bars in `look` mode (`card` box === `img` box), `visualViewport` keyboard pinning in `write` mode (card + question + textarea + `Done` above keyboard, `.rail`/`.dock` hidden), smooth `soft.webp` reading crossfade, and soft scroll top-dissolve.
5. **Artwork fidelity (`X-01`):** `object-fit: contain` with zero cropping across Tall, Wide, and Square decks; pixel-identical scan colors across themes and shimmer modes.
6. **Motion & accessibility (`Q-03`, `FR-06.12`, `FR-06.13`):** `prefers-reduced-motion: reduce`, calibrated `DeviceOrientationEvent` baseline + clean shutdown when `backgroundDepth = false`, all tap targets `≥ 44 × 44 px`, no text `< 12 px`, `? Prompt` never overwrites pinned question.
7. **Offline PWA (`Q-01`):** `bun run build` precaches all 7 `/backgrounds/*.webp` files in the Workbox manifest.
