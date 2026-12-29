# Design Reference — Star Tarot

| | |
| --- | --- |
| Status | Active screen transfer contract (Desk Dossier approved; Echo, Atlas, and Card Portrait provisionally accepted; remaining screens pending art direction) |
| Updated | 2026-12-29 |
| Companion documents | [Design spec](design-spec.md) · [Design system](design-system.md) · [Tech spec](tech-spec.md) · [Product spec](product-spec.md) |

This document specifies screen-by-screen visual geometry, background layering, DOM hooks, copy deltas, theme fallbacks, and verification checks required to transfer approved screens cleanly into `apps/web`. Tokens and rendering math live in [design-system.md](design-system.md).

## 1. Screen coverage status

| Screen / surface | Status | Visual metaphor (Indigo) | Transfer readiness |
| --- | --- | --- | --- |
| **Desk — Card Dossier** | Approved (2026-12-28/29) | Moths, shimmer pollen, Living Light (`DS-18`) | Ready for implementation |
| **Desk — Empty state** | Layout approved, Indigo visual check open | Same Moth composition before draw (`DS-18`) | Needs visual check over `desk-moth-indigo.webp` |
| **Echo** | Provisionally accepted (2026-12-29) | Water ripples, depth-of-field blur, timeline + diary (`DS-08`) | Ready after EN/empty checks |
| **Atlas** (Shelves, Symbols, All 78) | Provisionally accepted (2026-12-29) | Night herbarium fern in double exposure (`DS-01`, `DS-10`) | Ready after EN/empty/search checks |
| **Card Portrait** | Provisionally accepted (2026-12-29) | Faceted crystal prism & rainbow caustics on midnight indigo (`DS-01`, `DS-15`) | Ready for implementation |
| **Practice: Comic** | Pending art direction | Light/lines connecting 2–3 cards | Not ready |
| **Symbol page / Shelf page / Deck page** | Pending art direction | Inherits Atlas night herbarium family | Not ready |
| **Bottom sheets** (Console, Close-up/Loupe, Echo Flash, Classical, Pickers, Import) | Functional baseline only | Quiet translucent Indigo surfaces | Not ready |

## 2. Shared shell and theme rules (`AppShell.tsx`)

- **Shell attribute:** add `data-page={view}` on `.app-shell` (`"desk" | "comic" | "echo" | "atlas"`), and `data-detail="true"` when `isDetailPage` is active so section backgrounds can tone down cleanly on detail subpages.
- **Width:** `.app-shell` stays at `max-width: var(--app-max-width)` (`430 px`, `container-type: inline-size`, `overflow-x: clip`). Never subtract a prototype toolbar height from `100svh`.
- **Theme behavior (`DS-11`, `DS-19`, Approved 2026-12-29):**
  - `data-theme="paper"` (default): renders the existing `<Sky />` and Warm Film Paper surfaces; does not mount dark photographic backgrounds or the Moth canvas, while keeping the exact same action positions and reading order (`DS-19`).
  - `data-theme="cosmos"` (Indigo): hides `<Sky />` and `.prism`, mounts the section photographic background and (on Desk) the Moth canvas + Living Light layer.
- **Header segmented control on Desk (`Card of the Day | Comic`):** on Indigo, transparent track, active item underlined (`text-underline-offset: 7px`), `min-height: 44px` tap targets.
- **Bottom dock (`DS-04`):** sticky bottom bar with `background: var(--surface-nav)`, `backdrop-filter: blur(12px)`, `padding-bottom: max(8px, env(safe-area-inset-bottom))`, vertical icon + label (`13 px`), active tab in `--accent-primary` with `--shadow-nav-glow` on Indigo.

## 3. Desk — Card Dossier (`data-page="desk"`)

### Background and layering (`cosmos` / Indigo)

1. `z-index: -2` — Static backdrop (`100svh` height): `linear-gradient(transparent 62%, var(--surface-canvas) 99%), url("/backgrounds/desk-moth-indigo.webp") center top / 100% 100% no-repeat`.
2. `z-index: -2` (above static backdrop when `backgroundDepth` is on) — `.moths` moving wing plane using the masked transform in [design-system.md](design-system.md#living-light-parallax-and-prismatic-sheen-fr-0612).
3. `z-index: -1` — `<canvas class="winglight" aria-hidden="true">` running the `together` / `trail` renderer (`shimmerMode !== "off"`).
4. `z-index: 0+` — Header, card nameplate, unobstructed card scan, side-margin actions, note capsule, lower opt-in capsules. Card scan artwork never receives color filters, overlays, or particle bleed (`X-01`).

### Vertical geometry and DOM contract (`CardDossier.tsx`)

- **Header height:** `min-height: 64px` (plus `env(safe-area-inset-top)`).
- **Nameplate (`.nameplate`):** centered above the card; `min-height: max(72px, calc(50svh - 104px - var(--card-height) / 2))` so the card sits centered on the resting viewport (recalibrated without the `44 px` prototype toolbar).
  - `h1`: italic `--font-display`, `clamp(30px, 9cqw, 40px)`, `--shadow-text-indigo`.
  - Subtitle `<p>`: date + classical/deck hint in italic `16 px` (`--accent-primary`).
- **Card stage (`.stage`):** `--card-height: min(78cqw, 38svh)` (`min(72cqw, 35svh)` at `max-height: 740px`), `max-width: 51cqw`, `isolation: isolate`. Remove heavy paper `.mount` padding/box-shadow on Indigo; keep `filter: drop-shadow(0 6px 12px rgba(16, 7, 25, 0.4))`.
- **Side-margin actions (`.guides`, Approved 2026-12-29):** positioned on the left and right margins of `.stage`, bottom-aligned (`bottom: 4%`), width `22%` each, `min-height: 48px`:
  - Each action displays a decorative diamond (`✧`, `aria-hidden`), a `38 px` vertical hairline (`rgba(222, 249, 255, 0.6)`), the `20 px` icon (`ScanSearch` / `Star`), and a `12 px` (`Q-03` floor) pill-scrimmed label (`--surface-pill-scrim`).
  - Left action: **Details** (`dict.desk.capDetail`, opens `CloseUpSheet` with `showPins: true`; when `pinCount > 0`, show subtle count badge inside the pill or beside the label).
  - Right action: **Anchor** (`dict.desk.anchorShort` / `dict.desk.anchoredShort`, toggles `draw.isAnchor`; filled star in `--accent-primary` or `--accent-gold` when active).
- **First-thought capsule (`.thought`):** `margin-top: 8px`, `border-radius: 32px`, `background: var(--capsule-lav-gradient)`, `border: 1px solid var(--capsule-lav-border)`, `backdrop-filter: blur(16px)`.
- **Deduplicated lower actions (Approved 2026-12-29):**
  - Remove the duplicate `Detail layer` capsule from the lower grid and remove the duplicate `★ Anchor` button from the footer row.
  - Keep below the outcome strip: `Classical ↗` (or `Guidebook`), `Echo` (with `×N`), `+ To my meanings`, and quiet `Edit` entry control.
- **Empty Desk (`EmptyDesk.tsx` — verification open):** uses the same `.deck-stage` centerline and `--card-height` rules; verify legibility of deck button, question input, lens chips, and primary/secondary draw buttons over `desk-moth-indigo.webp` before shipping.

### Console settings & i18n deltas (`FR-06.12`, `FR-06.13`)

Add to `AppSettingsSchema` (`packages/domain/src/types.ts`) with backward-compatible defaults:
- `backgroundDepth: z.boolean().default(true)`
- `shimmerMode: z.enum(["together", "trail", "off"]).default("together")`

Place both controls in `ConsoleSheet.tsx` directly below the `Theme` selector (shown when Indigo is active, or always visible with quiet hint that they apply to Indigo):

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

## 4. Echo (`data-page="echo"`) — Provisionally accepted

### Background and scroll depth (`cosmos` / Indigo)

- **Fixed depth container (`.echo-depth`, `aria-hidden="true"`, `max-width: 430px`):**
  - Base color `--surface-canvas` (`#101832`).
  - Layer 1 (mid-depth transition): `url("/backgrounds/echo-ripple-indigo.webp") 62% bottom / 210% auto no-repeat`, height `540 px`, `filter: blur(4px) saturate(1.35)`, `opacity: 0.48`, `mask-image: linear-gradient(transparent 215px, black 330px, transparent 535px)`.
  - Layer 2 (deep out-of-focus bokeh): flipped (`scaleX(-1)`), `62% 35% / auto 145%`, `filter: blur(17px) saturate(1.55)`, `opacity: 0.46`, `mask-image: linear-gradient(transparent 320px, black 72%)`.
  - Layer 3 (warm optical bokeh spots): subtle peach/rose radial ellipses at `8% 74%` and `95% 43%` (`filter: blur(6px)`).
  - Layer 4 (fine film grain): `160 × 160` SVG `feTurbulence` (`baseFrequency=".65" numOctaves="3"`, `opacity=".085"`, `mix-blend-mode: screen`).
  - *Performance note:* verify 60 fps scrolling on iOS Safari; if live `blur(17px)` causes frame drops, pre-bake layers 1–3 into a companion WebP.
- **Top sharp ripple + sticky header:**
  - Header (`height: 94px`, `position: sticky; top: 0; z-index: 5; isolation: isolate`) clips a sharp `260 px` `echo-ripple-indigo.webp` crop masked with `linear-gradient(black 94px, transparent 111px)`.
  - Behind the un-scrolled top area, the full `260 px` sharp ripple (`mask-image: linear-gradient(black 165px, transparent 260px)`) fades its opacity via `--ripple = 1 - 0.77 * clamp(0, scrollY / 145, 1)` on passive scroll so entries passing near the header stay legible (`scroll-padding-top: 105px`).

### Layout, DOM hooks, and copy deltas (`EchoScreen.tsx`, `EntryText.tsx`)

- **3-column summary card (`.echo-patterns`):** unified glass panel (`background: var(--surface-glass)`, `border: 1px solid var(--border-hairline)`, `border-radius: 17px`, `padding: 12px 0`), 3 equal columns (`flex: 1 0 33.333%`) divided by `1 px` vertical hairlines, centered title (`16 px` display serif, `14 px` at `≤365px`) and `12 px` caption (`Q-03` floor). Hide card thumbnails and chevrons inside the summary card.
- **Timeline + diary entries (`.echo-months`, `.echo-record`):**
  - Each `<li>` inside a month carries `data-anchor={draw.isAnchor ? "true" : undefined}` and `padding-left: 22px`.
  - Vertical thread (`1 px`, `--echo-line`) connects `7 × 7 px` rotated diamond nodes (`top: 24px`); anchored entries fill the diamond with `--echo-anchor-fill` and warm glow, hiding the redundant inline `<Star />` icon inside the card name visually while keeping accessible `aria-label` text (`sr-only`).
  - **Semantic typography hook in `EntryText.tsx` (replaces fragile `:not(:has(...))` selector):**
    - Pass an explicit prop/class (e.g., `variant="diary"`) so the **question** renders with `.entry-headline` (`22 px` italic display serif, `--capsule-lav-ink`), and when `entry.question` and `lens` are both empty, the **first thought / story** receives `.entry-headline` directly in JSX.
    - Outcome block renders with `.entry-outcome` (`border-left: 1px solid var(--echo-outcome-rule)`, `padding-left: 9px`, `margin-top: 8px`, `color: var(--echo-outcome-ink)`).
- **Compact summary copy deltas (apply cleanly to `packages/domain/src/echo.ts` + `i18n` for both locales):**

| Pattern chip | Current RU | Updated RU | Updated EN |
| --- | --- | --- | --- |
| Element / suit repeat tag | `стихия, за неделю` | `за неделю` | `this week` |
| Open outcomes title | `Ждут итога: {n}` | `Открыто · {n}` | `Open · {n}` |
| Open outcomes tag | `когда захочешь` | `ждут итога` | `awaiting outcome` |

## 5. Atlas (`data-page="atlas"`) — Provisionally accepted

### Background and framing (`cosmos` / Indigo)

- Fixed viewport backdrop (`max-width: 430px`, `height: 100dvh`, `z-index: -2`, `pointer-events: none`):
  `linear-gradient(180deg, transparent 65px, rgba(9, 20, 52, 0.60) 174px, rgba(11, 22, 56, 0.41) 350px, rgba(16, 24, 50, 0.33)), url("/backgrounds/atlas-fern-indigo.webp") center top / cover no-repeat`
- Uses `cover` (not prototype `100% 100%`) so the fern proportions stay undistorted across `320 px`, `390 px`, `430 px`, and tall viewports.

### Layout and DOM contract (`AtlasScreen.tsx`, `ShelvesTab.tsx`, `SymbolsTab.tsx`, `CardGrid.tsx`)

- **Header:** `height: 121px`, `align-items: flex-start`, `padding-top: 22px`. Title (`Атлас` / `Atlas`) in italic `44 px` (`34 px` at `≤375px`) with `--shadow-text-indigo`; deck selector button and Console button carry `--surface-pill-scrim` + `backdrop-filter: blur(8px)`.
- **Search bar:** `background: rgba(16, 25, 57, 0.75)`, `backdrop-filter: blur(15px)`, rounded capsule (`22 px`), `--border-hairline`.
- **Tab switcher (`Shelves | Symbols | All 78`):** transparent track with bottom `1 px` hairline (`rgba(207, 238, 255, 0.27)`), `18 px` display serif labels, active tab italic in `--capsule-lav-ink` with centered `50%`-width `2 px` `--atlas-tab-bar` underline.
- **Shelves tab:** shelf titles in `24 px` italic display serif with `13 px` sans count beside them; horizontal card strips keep crisp scans without bordered boxes (`DS-02`).
- **Symbols tab:** 3-column grid (`row-gap: 25px`), circular `.loupe-crop` (`width: 87%`, `border-radius: 50%`, `outline: 1px solid var(--atlas-loupe-ring)`, `outline-offset: 4px`), symbol title in `19 px` display serif, count in `12–13 px` `--ink-muted`.
- **All 78 tab:** suit filter chips (`--accent-primary` active fill with `--ink-on-accent` label), suit section titles in `24 px` italic display serif, 3-column card grid (2-column when one suit series is selected), quiet `×N` counter in `--accent-gold-ink`.

## 6. Card Portrait (`data-page="atlas" data-detail="true"`) — Provisionally accepted (2026-12-29)

### Background and framing (`cosmos` / Indigo)

- Asset: `apps/web/public/backgrounds/portrait-prism-indigo.webp` (`832 × 1248`, `20.2 KB`).
- Render inside `.app-shell` (`isolation: isolate`) as an `aria-hidden="true"` absolute upper stage (`position: absolute; inset: 0 0 auto; height: 540px; z-index: -2; pointer-events: none`), scrolling naturally above the reading column so the crystal highlight never sits behind scrolled text cards:
  `radial-gradient(62% 44% at 62% 28%, rgba(16, 24, 50, 0.42), transparent 72%), linear-gradient(180deg, rgba(9, 15, 33, 0.16) 0%, rgba(16, 24, 50, 0.08) 22%, rgba(16, 24, 50, 0.56) 64%, #101832 100%), url("/backgrounds/portrait-prism-indigo.webp") center top / cover no-repeat`
- Sticky detail header (`min-height: 60px`, `z-index: 20`): left `Back` pill and right `Console` icon button use `--surface-pill-scrim` + `backdrop-filter: blur(10px)` (`44 × 44 px` minimum). Header backdrop fades scrolled entries smoothly with `linear-gradient(180deg, rgba(11, 18, 42, 0.88) 0%, rgba(16, 24, 50, 0.68) 70%, transparent 100%)` and `backdrop-filter: blur(8px)`.
- *Performance note:* pure CSS only — zero JS scroll listeners and zero `position: fixed` live blur repaints on mobile Safari.

### Vertical geometry and typography

- **Section order (updated 2026-12-29, `DS-15`):** `Hero` → `My meanings` → `Anchor echoes` → `In other decks` → `In comics` → `Card history`. Distilled personal meanings and anchor echoes move above `In other decks` so personal insight appears in the first screenfold.
- **Hero row:** unobstructed card scan (`height: 192px`, `158px` at `≤360px`, `border-radius: 7px`, `--shadow-card`) on the left; on the right:
  - Card title (`h1`): italic `Spectral`, `clamp(25px, 7.6cqw, 33px) / 1.06`, `--shadow-text-indigo`, `overflow-wrap: anywhere`.
  - Subtitle: italic `Spectral` `15px` (`--accent-primary`) for standard classical subtitles, or `PT Mono` `12.5px` for `≈` two-layer indie hints (`DS-13`).
  - Quiet rhythm line (when `rhythm.total > 0`): `PT Mono` `12px`, `--ink-secondary` + `--shadow-text-indigo`.
  - Primary action (`Log for today`): full-width `44px` pill (`--accent-primary` fill, `--ink-on-accent` label, `14.5px` medium `Golos Text`).
- **Quick opt-in pills under hero:** 3-column (or 2-column without reference) glass buttons (`Details`, `Classical` / `Guidebook`, `To shelf`) with `16 px` icons (`ScanSearch`, `BookOpenText`, `Bookmark`), `min-height: 44px`, `13px` (`12px` at `≤360px`), `--surface-glass` + `--border-hairline`.
- **Shelf links (when assigned):** inline list with italic `Spectral` `16px` underlined buttons (`min-height: 44px` tap target).
- **My meanings capsule:** Desk lavender glass capsule (`--capsule-lav-gradient`, `--capsule-lav-border`, `border-radius: 26px`, `backdrop-filter: blur(16px)`), italic `22px` `Spectral` heading, `6 × 6 px` rotated diamond bullets (`--echo-node-border`), `44 × 44 px` delete/add buttons, `16px` inline input.
- **Anchor echoes:** `22px` italic `Spectral` heading with `9 × 9 px` glowing gold diamond (`--echo-anchor-fill`); each anchor sits in a warm-bordered indigo glass card (`--echo-anchor-bg`, `--echo-anchor-card-border`, `border-radius: 20px`) using shared Echo diary typography (`entry-headline` `20px` italic `Spectral`, `entry-body` `15px`, `entry-outcome` with `--echo-outcome-rule`).
- **In other decks / In comics:** `22px` italic `Spectral` headings; unobstructed `84 px`-wide deck thumbnails in horizontal scroll strip (`In other decks`); translucent glass cards with `-18 px` overlapping `70 px`-tall thumbnails (`In comics`).
- **Card history:** inherits Echo timeline + diary language (`1 px` `--echo-line` thread, `7 × 7 px` diamonds, gold glowing diamond when `data-anchor="true"`, italic `Spectral` question or first thought via `EntryText variant="diary"`, `--echo-outcome-rule` outcomes, `44 px` filter chips, collapsible month toggles). Omits repeated card thumbnails since all rows belong to the same card; displays date + lens and optional `↓` reversed arrow.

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
4. **Empty and dense states:** Empty Desk over Moth, Empty Echo, Echo with backup reminder, Echo with no-question entry + Comic + outcome, Empty Shelves, Atlas search results, and non-tarot deck (Lenormand / Oracle) in Atlas.
5. **Artwork fidelity (`X-01`):** pixel-identical comparison of a rendered card scan on `paper` vs `cosmos` (Indigo) and across shimmer modes (`together`, `trail`, `off`).
6. **Motion & accessibility (`Q-03`, `FR-06.12`, `FR-06.13`):** `prefers-reduced-motion: reduce`, `backgroundDepth = false` persistence across reload and tab switch, `shimmerMode` switching without losing focus/note/scroll, all tap targets `≥ 44 px`, no text `< 12 px`.
7. **Offline PWA (`Q-01`):** `bun run build` precaches all `/backgrounds/*.webp` files in the Workbox manifest.
