# Design Reference — Star Tarot

| | |
| --- | --- |
| Status | Active screen transfer contract (2027 Smoked Midnight Indigo optical direction; Desk Dossier & Empty Desk approved; Echo, Atlas, and Card Portrait provisionally accepted; remaining screens pending art direction) |
| Updated | 2026-12-29 |
| Companion documents | [Design spec](design-spec.md) · [Design system](design-system.md) · [Tech spec](tech-spec.md) · [Product spec](product-spec.md) |

This document specifies screen-by-screen visual geometry, background layering, DOM hooks, copy deltas, theme fallbacks, and verification checks required to transfer approved screens cleanly into `apps/web`. Tokens and rendering math live in [design-system.md](design-system.md).

## 1. Screen coverage status

| Screen / surface | Status | Visual metaphor (Indigo) | Transfer readiness |
| --- | --- | --- | --- |
| **Desk — Card Dossier** | Approved (2026-12-29) | Prism butterfly caustics, smoked-glass 4-slot action rail, quiet Living Light (`DS-18`) | Ready for implementation |
| **Desk — Empty state** | Approved (2026-12-29) | Same prism butterfly caustics verified over `320 / 390 / 430 px` (`DS-05`, `DS-18`) | Ready for implementation |
| **Echo** | Provisionally accepted (2026-12-29) | Water ripples, smoked midnight-indigo depth, timeline + diary (`DS-08`) | Ready after EN/empty checks |
| **Atlas** (Shelves, Symbols, All 78) | Provisionally accepted (2026-12-29) | Night herbarium fern in double exposure on `#0b1020` (`DS-01`, `DS-10`) | Ready after EN/empty/search checks |
| **Card Portrait** | Provisionally accepted (2026-12-29) | Faceted crystal prism & rainbow caustics on smoked midnight indigo (`DS-01`, `DS-15`) | Ready for implementation |
| **Practice: Comic** | Pending art direction | Optical prism threads connecting 2–3 cards | Not ready |
| **Symbol page / Shelf page / Deck page** | Pending art direction | Inherits Atlas night herbarium family | Not ready |
| **Bottom sheets** (Console, Close-up/Loupe, Echo Flash, Classical, Pickers, Import) | Functional baseline only | Quiet smoked-glass Indigo surfaces (`#111830` / `--surface-glass`) | Not ready |

## 2. Shared shell and theme rules (`AppShell.tsx`)

- **Shell attribute:** add `data-page={view}` on `.app-shell` (`"desk" | "comic" | "echo" | "atlas"`), and `data-detail="true"` when `isDetailPage` is active so section backgrounds tone down or swap cleanly on detail subpages.
- **Width:** `.app-shell` stays at `max-width: var(--app-max-width)` (`430 px`, `container-type: inline-size`, `overflow-x: clip`, `isolation: isolate`). Never subtract a prototype toolbar height from `100svh`.
- **Theme behavior (`DS-11`, `DS-19`, Approved 2026-12-29):**
  - `data-theme="paper"` (default): renders the existing `<Sky />` and Warm Film Paper surfaces; does not mount dark photographic backgrounds or the optical shimmer canvas, while keeping the exact same action positions and reading order (`DS-19`).
  - `data-theme="cosmos"` (Indigo): hides `<Sky />` and `.prism`, mounts the section photographic background and (on Desk) the quiet Living Light layer + sparse optical shimmer canvas.
- **Header segmented control on Desk (`Card of the Day | Comic`):** transparent track (`min-height: 44px` buttons), inactive label in `--ink-muted`, active label in `--ink-primary` with a `1.5 px` bottom hairline in `--accent-gold` (`bottom: 8px`).
- **Bottom dock (`DS-04`):** sticky bottom bar with `background: var(--surface-nav)`, `border-top: 1px solid var(--border-hairline)`, `backdrop-filter: blur(18px)`, `padding-bottom: max(8px, env(safe-area-inset-bottom))`, vertical `20 px` icon + `12.5 px` label (`height: 54px`). Active tab switches to `--ink-primary` (`font-weight: 500`) with a centered `4 × 4 px` `--accent-gold` dot (`bottom: 2px`) and zero neon glow.

## 3. Desk — Card Dossier & Empty Desk (`data-page="desk"`)

### Background and layering (`cosmos` / Indigo)

1. `z-index: -2` — `.scene-bg-wrap` (`position: absolute; inset: 0 0 auto; height: 100svh; overflow: hidden; pointer-events: none; aria-hidden="true"`):
   - `.scene-bg` (`inset: -1.5%`):
     `radial-gradient(65% 24% at 55% 10%, rgba(11, 16, 32, 0.34), transparent 76%), radial-gradient(50% 44% at 50% 42%, rgba(11, 16, 32, 0.24), transparent 72%), linear-gradient(180deg, rgba(6, 9, 18, 0.24) 0%, transparent 22%, rgba(11, 16, 32, 0.34) 68%, #0b1020 98%), url("/backgrounds/desk-moth-indigo.webp") center top / cover no-repeat`
   - When `backgroundDepth` is on, `.scene-bg` applies the `≤ 3.5 px` micro-shift and `.scene-sheen` overlays the subtle `14%` alabaster-champagne optical catchlight specified in [design-system.md](design-system.md#quiet-living-light-parallax-and-optical-sheen-fr-0612).
2. `z-index: -1` — `<canvas class="optical-glints" aria-hidden="true">` running the sparse `together` / `trail` optical pinpoint renderer (`shimmerMode !== "off"`).
3. `z-index: 0+` — Header, nameplate, unobstructed card scan (or deck stack), floating action rail, writing sheet, outcome strip, and secondary actions. Card artwork never receives color filters, overlays, or particle bleed (`X-01`).

### Vertical geometry and DOM contract (`CardDossier.tsx`)

- **Header height:** `min-height: 60px` (plus `env(safe-area-inset-top)`), right actions (`+ New`, `Console` sliders) in `44 × 44 px` ghost buttons.
- **Nameplate (`.desk-nameplate`):** centered above the card (`padding-top: 8px`):
  - Kicker `<p class="desk-kicker">`: `PT Mono` `12 px`, uppercase, `letter-spacing: 0.08em`, `--ink-muted` + `--shadow-text-indigo` (date · numeral · classical/two-layer hint `DS-13`).
  - Title `<h1 class="desk-title">`: italic `Spectral`, `clamp(32px, 9.2cqw, 40px) / 1.02`, `--ink-primary` + `--shadow-text-indigo`.
- **Card stage (`.desk-stage`):** centered unobstructed scan (`height: min(78cqw, 39svh)`, `max-width: 54cqw`, `border-radius: 7px`, `--shadow-card`). No side-margin hanging ornaments or heavy paper mount padding on Indigo.
- **Floating smoked-glass action rail (`.action-rail`, Approved 2026-12-29):** directly below `.desk-stage`, 4 equal columns (`grid-template-columns: repeat(4, minmax(0, 1fr))`), `border-radius: 16px`, `background: var(--surface-glass)`, `backdrop-filter: blur(18px)`, `border: 1px solid var(--border-hairline)`, `box-shadow: var(--shadow-glass)`, separated by inset `1 px` vertical `--border-hairline` dividers (`top/bottom: 12px`):
  - Each slot is a `min-height: 54px` button with `18 px` icon + `12 px` medium label (`Q-03`):
    1. **Details** (`dict.desk.capDetail`, `ScanSearch`, opens `CloseUpSheet` with `showPins: true`; shows subtle count when `pinCount > 0`);
    2. **Anchor** (`dict.desk.anchorShort` / `dict.desk.anchoredShort`, `Star`, toggles `draw.isAnchor`; turns `--accent-gold` with filled star when pinned);
    3. **Classical** (`BookOpen`, opens `Classical` or `Guidebook` bottom sheet);
    4. **Echo** (`CircleDot`, displays `Echo · ×N` when repeats exist, opens Echo Flash / card recurrence).
- **Deduplicated lower controls:** because all four core card actions live in `.action-rail`, remove duplicate `Detail layer`, `★ Anchor`, `Classical ↗`, and `Echo` capsules below the writing sheet. Keep only `+ To my meanings` and the quiet `Edit` entry control below the outcome strip.
- **First-thought writing sheet (`.thought-sheet`):** `border-radius: 20px`, `background: var(--capsule-lav-gradient)`, `border: 1px solid var(--capsule-lav-border)`, `backdrop-filter: blur(18px)`, `box-shadow: var(--shadow-glass)`, `padding: 14px 16px`. Header holds italic `20 px` `Spectral` heading and `44 px`-tall underlined `? Prompt` trigger; `AutosaveTextarea` uses `16 px` `Golos Text`; quiet `PT Mono` `12 px` *Saved* hint sits bottom-right.
- **Outcome strip (`.outcome-strip`):** `border: 1px dashed var(--border-dashed)`, `border-radius: 16px`, `padding: 13px 16px`, `14 px` `--ink-muted`.

### Empty Desk geometry (`EmptyDesk.tsx`, Approved 2026-12-29)

- Shares the exact `desk-moth-indigo.webp` background and `.scene-bg-wrap` depth layer (`DS-18`).
- Top block: `PT Mono` date kicker (`12 px`) + rotating subtle italic `Spectral` `27 px` micro-copy (`max-width: 290px`, `DS-03`).
- Centered stacked deck pile (`height: min(215px, 26svh)`, `aspect-ratio: 464 / 800`, 3 fanned cards with `--shadow-card`) + `44 px` glass deck-selector pill (`--surface-pill-scrim`, `--border-hairline`).
- Question card (`.q-box`, `--surface-glass`, `--shadow-glass`, `border-radius: 18px`) with `44 px`-tall `? Reframe` trigger inside the header row (`Q-03`) and `19 px` italic `Spectral` input, followed by horizontally scrollable `44 px` lens chips (active chip in `--accent-primary` with `--ink-on-accent` text) and two equal-width `46 px` actions: primary **Log from table** (`--accent-primary` / `--ink-on-accent`) and quiet **Draw a card** (`--surface-glass-strong` / `--ink-primary`).
- Verified at `320 px`, `390 px`, and `430 px` (`0 px` overflow, `minFont = 12 px`, reduced-motion safe).

### Console settings & i18n deltas (`FR-06.12`, `FR-06.13`)

Add to `AppSettingsSchema` (`packages/domain/src/types.ts`) with backward-compatible defaults:
- `backgroundDepth: z.boolean().default(true)`
- `shimmerMode: z.enum(["together", "trail", "off"]).default("together")`

Place both controls in `ConsoleSheet.tsx` directly below the `Theme` selector:

| Key (`apps/web/src/i18n/`) | `ru.json` | `en.json` |
| --- | --- | --- |
| `console.depth` | `Глубина фона` | `Background depth` |
| `console.depthSub` | `Свет и отражения следуют за наклоном телефона или движением курсора.` | `Refracted light follows device tilt or pointer movement.` |
| `console.shimmer` | `Мерцание фона` | `Background shimmer` |
| `console.shimmerTogether` | `Вместе` | `Together` |
| `console.shimmerTrail` | `Шлейф` | `Trail` |
| `console.shimmerOff` | `Без` | `Off` |
| `desk.anchorShort` | `Опора` | `Anchor` |
| `desk.anchoredShort` | `В опоре` | `Pinned` |

## 4. Echo (`data-page="echo"`) — Provisionally accepted

### Background and scroll depth (`cosmos` / Indigo)

- **Fixed depth container (`.echo-depth`, `aria-hidden="true"`, `max-width: 430px`):**
  - Base color `--surface-canvas` (`#0b1020`).
  - Layer 1 (mid-depth transition): `url("/backgrounds/echo-ripple-indigo.webp") 62% bottom / 210% auto no-repeat`, height `540 px`, `filter: blur(4px) saturate(1.25)`, `opacity: 0.42`, `mask-image: linear-gradient(transparent 215px, black 330px, transparent 535px)`.
  - Layer 2 (deep out-of-focus bokeh): flipped (`scaleX(-1)`), `62% 35% / auto 145%`, `filter: blur(17px) saturate(1.4)`, `opacity: 0.38`, `mask-image: linear-gradient(transparent 320px, black 72%)`.
  - Layer 3 (fine film grain): `160 × 160` SVG `feTurbulence` (`baseFrequency=".65" numOctaves="3"`, `opacity=".07"`, `mix-blend-mode: screen`).
  - *Performance note:* verify 60 fps scrolling on iOS Safari; if live `blur(17px)` causes frame drops, pre-bake layers 1–2 into a companion WebP.
- **Top sharp ripple + sticky header:**
  - Header (`height: 94px`, `position: sticky; top: 0; z-index: 5; isolation: isolate`) clips a sharp `260 px` `echo-ripple-indigo.webp` crop masked with `linear-gradient(black 94px, transparent 111px)` and shaded smoothly into `#0b1020`.
  - Behind the un-scrolled top area, the full `300 px` ripple (`linear-gradient(180deg, rgba(6, 9, 18, 0.24) 0%, rgba(11, 16, 32, 0.38) 54%, #0b1020 100%)`) fades its opacity via `--ripple = 1 - 0.77 * clamp(0, scrollY / 145, 1)` on passive scroll (`scroll-padding-top: 105px`).

### Layout, DOM hooks, and copy deltas (`EchoScreen.tsx`, `EntryText.tsx`)

- **3-column summary card (`.echo-patterns`):** smoked-glass panel (`background: var(--surface-glass)`, `border: 1px solid var(--border-hairline)`, `box-shadow: var(--shadow-glass)`, `border-radius: 16px`, `padding: 12px 0`), 3 equal columns (`flex: 1 0 33.333%`) divided by `1 px` vertical hairlines, centered title (`16.5 px` display serif, `14 px` at `≤365px`) and `12 px` `PT Mono` caption. Hide card thumbnails and chevrons inside the summary card.
- **Filter chips:** `44 px` height pills; active chip uses `--accent-primary` (`#f3ead8`) with `--ink-on-accent` (`#0b1020`).
- **Timeline + diary entries (`.echo-months`, `.echo-record`):**
  - Each `<li>` inside a month carries `data-anchor={draw.isAnchor ? "true" : undefined}` and `padding-left: 22px`.
  - Vertical thread (`1 px`, `--echo-line`) connects `7 × 7 px` rotated diamond nodes (`top: 21px`); anchored entries fill the diamond with `--echo-anchor-fill` (`#e8c78a`) and warm subtle glow, hiding the redundant inline `<Star />` visually while keeping accessible `sr-only` text.
  - **Semantic typography hook in `EntryText.tsx` (replaces fragile `:not(:has(...))` selector):** pass explicit `variant="diary"` so the **question** renders with `.entry-headline` (`21 px` italic `Spectral`, `--ink-primary`), and when `entry.question` and `lens` are both empty, the **first thought / story** receives `.entry-headline` directly in JSX. Outcome renders with `.entry-outcome` (`border-left: 1px solid var(--echo-outcome-rule)`, `padding-left: 10px`, `color: var(--echo-outcome-ink)`).
- **Compact summary copy deltas (apply cleanly to `packages/domain/src/echo.ts` + `i18n` for both locales):**

| Pattern chip | Current RU | Updated RU | Updated EN |
| --- | --- | --- | --- |
| Element / suit repeat tag | `стихия, за неделю` | `за неделю` | `this week` |
| Open outcomes title | `Ждут итога: {n}` | `Открыто · {n}` | `Open · {n}` |
| Open outcomes tag | `когда захочешь` | `ждут итога` | `awaiting outcome` |

## 5. Atlas (`data-page="atlas"`) — Provisionally accepted

### Background and framing (`cosmos` / Indigo)

- Fixed viewport backdrop (`max-width: 430px`, `height: 100dvh`, `z-index: -2`, `pointer-events: none`):
  `linear-gradient(180deg, rgba(6, 9, 18, 0.16) 65px, rgba(11, 16, 32, 0.66) 174px, rgba(11, 16, 32, 0.56) 350px, rgba(11, 16, 32, 0.48)), url("/backgrounds/atlas-fern-indigo.webp") center top / cover no-repeat`
- Uses `cover` (never `100% 100%`) so fern proportions stay undistorted across `320 px`, `390 px`, `430 px`, and tall viewports.

### Layout and DOM contract (`AtlasScreen.tsx`, `ShelvesTab.tsx`, `SymbolsTab.tsx`, `CardGrid.tsx`)

- **Header:** `height: 121px`, `align-items: flex-start`, `padding-top: 22px`. Title (`Атлас` / `Atlas`) in italic `42 px` (`34 px` at `≤375px`) with `--shadow-text-indigo`; deck selector pill and Console icon button carry `--surface-pill-scrim`, `--border-hairline`, `--shadow-glass`, and `backdrop-filter: blur(14px)`.
- **Search bar:** `background: var(--surface-glass)`, `backdrop-filter: blur(16px)`, `border-radius: 16px`, `--border-hairline`, `--shadow-glass`.
- **Tab switcher (`Shelves | Symbols | All 78`):** transparent track with bottom `1 px` `--border-hairline`, `18 px` display serif labels, active tab italic in `--ink-primary` with centered `50%`-width `1.5 px` `--atlas-tab-bar` (`#e8c78a`) hairline underline.
- **Shelves tab:** shelf titles in `24 px` italic display serif with `13 px` sans count beside them; horizontal card strips keep crisp scans without bordered boxes (`DS-02`).
- **Symbols tab:** 3-column grid (`row-gap: 25px`), circular `.loupe-crop` (`width: 87%`, `border-radius: 50%`, `outline: 1px solid var(--atlas-loupe-ring)`, `outline-offset: 4px`), symbol title in `19 px` display serif, count in `12–13 px` `--ink-muted`.
- **All 78 tab:** suit filter chips (`--accent-primary` warm alabaster active fill with `--ink-on-accent` label), suit section titles in `24 px` italic display serif, 3-column card grid (2-column when one suit series is selected), quiet `×N` counter in `--accent-gold-ink`.

## 6. Card Portrait (`data-page="atlas" data-detail="true"`) — Provisionally accepted (2026-12-29)

### Background and framing (`cosmos` / Indigo)

- Asset: `apps/web/public/backgrounds/portrait-prism-indigo.webp` (`832 × 1248`, `20.2 KB`).
- Render inside `.app-shell` (`isolation: isolate`) as an `aria-hidden="true"` absolute upper stage (`position: absolute; inset: 0 0 auto; height: 520px; z-index: -2; pointer-events: none`), scrolling naturally above the reading column so the crystal highlight never sits behind scrolled text cards:
  `radial-gradient(62% 44% at 62% 28%, rgba(11, 16, 32, 0.44), transparent 72%), linear-gradient(180deg, rgba(6, 9, 18, 0.22) 0%, rgba(11, 16, 32, 0.14) 24%, rgba(11, 16, 32, 0.68) 68%, #0b1020 100%), url("/backgrounds/portrait-prism-indigo.webp") center top / cover no-repeat`
- Sticky detail header (`min-height: 60px`, `z-index: 20`): left `Back` pill and right `Console` icon button use `--surface-pill-scrim`, `--border-hairline`, `--shadow-glass`, and `backdrop-filter: blur(14px)` (`44 × 44 px` minimum). Header backdrop fades scrolled entries smoothly with `linear-gradient(180deg, rgba(6, 9, 18, 0.90) 0%, rgba(11, 16, 32, 0.72) 70%, transparent 100%)` and `backdrop-filter: blur(8px)`.
- *Performance note:* pure CSS only — zero JS scroll listeners and zero `position: fixed` live blur repaints on mobile Safari.

### Vertical geometry and typography

- **Section order (updated 2026-12-29, `DS-15`):** `Hero` → `My meanings` → `Anchor echoes` → `In other decks` → `In comics` → `Card history`. Distilled personal meanings and anchor echoes sit above `In other decks` so personal insight appears in the first screenfold.
- **Hero row:** unobstructed card scan (`height: 186px`, `158px` at `≤360px`, `border-radius: 7px`, `--shadow-card`) on the left; on the right:
  - Card title (`h1`): italic `Spectral`, `clamp(25px, 7.6cqw, 32px) / 1.04`, `--shadow-text-indigo`, `overflow-wrap: anywhere`.
  - Subtitle: `PT Mono` `12 px` uppercase (`--ink-secondary` + `--shadow-text-indigo`) for numerals/classical subtitles and `≈` two-layer indie hints (`DS-13`).
  - Quiet rhythm line (when `rhythm.total > 0`): `PT Mono` `12 px`, `--ink-muted`.
  - Primary action (`Log for today`): full-width `44 px` button (`border-radius: 14px`, `--accent-primary` warm alabaster fill, `--ink-on-accent` label, `14.5 px` medium `Golos Text`).
- **Quick opt-in pills under hero:** 3-column (or 2-column without reference) smoked-glass buttons (`Details`, `Classical` / `Guidebook`, `To shelf`) with `16 px` icons (`--accent-gold`), `min-height: 44px`, `border-radius: 14px`, `13 px` (`12 px` at `≤360px`), `--surface-glass`, `--border-hairline`, `--shadow-glass`.
- **Shelf links (when assigned):** inline list with italic `Spectral` `16 px` underlined buttons (`min-height: 44px` tap target).
- **My meanings sheet:** Desk lavender smoked-glass sheet (`--capsule-lav-gradient`, `--capsule-lav-border`, `--shadow-glass`, `border-radius: 20px`, `backdrop-filter: blur(18px)`), italic `21 px` `Spectral` heading, `5 × 5 px` rotated champagne-gold diamond bullets (`--accent-gold`), `44 × 44 px` delete/add buttons, `16 px` inline input.
- **Anchor echoes:** `21 px` italic `Spectral` heading with glowing champagne-gold diamond (`--echo-anchor-fill`); each anchor sits in a warm-bordered smoked-indigo glass card (`--echo-anchor-bg`, `--echo-anchor-card-border`, `--shadow-glass`, `border-radius: 18px`) using shared Echo diary typography (`entry-headline` `19px–20px` italic `Spectral`, `entry-body` `14.5px`, `entry-outcome` with `--echo-outcome-rule`).
- **In other decks / In comics:** `21 px` italic `Spectral` headings; unobstructed `84 px`-wide deck thumbnails in horizontal scroll strip (`In other decks`); smoked-glass cards with `-18 px` overlapping `70 px`-tall thumbnails (`In comics`).
- **Card history:** inherits Echo timeline + diary language (`1 px` `--echo-line` thread, `7 × 7 px` diamonds, champagne-gold diamond when `data-anchor="true"`, italic `Spectral` question or first thought via `EntryText variant="diary"`, `--echo-outcome-rule` outcomes, `44 px` filter chips, collapsible month toggles). Omits repeated card thumbnails since all rows belong to the same card; displays date + lens and optional `↓` reversed arrow.

### Semantic DOM hooks and component deltas (`CardPortrait.tsx`, `EntryText.tsx`)

- Add `data-detail="true"` on `.app-shell` when viewing detail pages inside Atlas so `.portrait-bg` replaces the Atlas fern background cleanly.
- Move the `In other decks` section below `My meanings` and `Anchor echoes` inside `CardPortrait.tsx`.
- Reuse `EntryText` with explicit `variant="diary"` so questions (or first thoughts when no question is set) receive `.entry-headline` and outcomes receive `.entry-outcome` directly in JSX without fragile CSS selectors.
- Mark timeline `<li>` items with `data-anchor={entry.isAnchor ? "true" : undefined}`.
- No duplicate controls introduced; no new settings or i18n keys required (all labels already exist in `ru.json` and `en.json`).

### Light theme (`paper`) and verified states

- `data-theme="paper"` hides `.portrait-bg`, shows the light `.paper-sky` wash, and preserves identical section order, tap targets, and typography (`DS-19`).
- Verified at `320 px`, `390 px`, and `430 px` (`0 px` overflow, `minFont = 12 px`, `minTap = 44 px`), across `ru` and `en`, long two-layer indie title (*Хранительница Мотыльков · ≈ Королева Пентаклей*), empty card (*The Star*), scrolled sections, and both `cosmos` and `paper` themes.

## 7. Transfer verification checklist (required before merging implementation)

Every screen above must pass all checks before merge:

1. **Viewports:** `320 px`, `390 px`, `430 px` CSS width with `0 px` horizontal overflow (`scrollWidth <= innerWidth`).
2. **Themes:** both `paper` (default) and `cosmos` (Indigo) pass `bun test` (`packages/ui/src/tokens.test.ts`), and rendered contrast over the brightest photographic reflections stays `≥ 4.5:1`.
3. **Locales:** both `ru` and `en` checked with long card names (e.g., *Королева Пентаклей*, *Knight of Pentacles*, indie two-layer headers *Брат Мотыльков · ≈ Паж Мечей*).
4. **Empty and dense states:** Empty Desk over prism butterfly caustics, Empty Echo, Echo with backup reminder, Echo with no-question entry + Comic + outcome, Empty Shelves, Atlas search results, and non-tarot deck (Lenormand / Oracle) in Atlas.
5. **Artwork fidelity (`X-01`):** pixel-identical comparison of a rendered card scan on `paper` vs `cosmos` (Indigo) and across shimmer modes (`together`, `trail`, `off`).
6. **Motion & accessibility (`Q-03`, `FR-06.12`, `FR-06.13`):** `prefers-reduced-motion: reduce`, `backgroundDepth = false` persistence across reload and tab switch, `shimmerMode` switching without losing focus/note/scroll, all tap targets `≥ 44 px`, no text `< 12 px`.
7. **Offline PWA (`Q-01`):** `bun run build` precaches all `/backgrounds/*.webp` files in the Workbox manifest.
