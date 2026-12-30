# Design System — Star Tarot

| | |
| --- | --- |
| Status | Active implementation token and rendering contract (2027 Opal + Attention editorial system, Spectral display serif, open prismatic-hairline writing, both Paper & Indigo themes, and all 7 WebP background assets frozen) |
| Updated | 2026-12-30 |
| Companion documents | [Design spec](design-spec.md) · [Design reference](design-reference.md) · [Tech spec](tech-spec.md) · [Product spec](product-spec.md) |

This document is the single technical source of truth for Star Tarot's code tokens, typography scale, prismatic hairline materials, attention-state transition math, Opal Living Light & optical shimmer parameters, and offline WebP background constraints. High-level product visual rules stay in [design-spec.md](design-spec.md). Screen-by-screen geometry and DOM hooks live in [design-reference.md](design-reference.md).

## 1. Theme architecture and `tokens.test.ts` contract

- **Two themes (`DS-11`, Approved 2026-12-29; updated 2026-12-30):**
  - `data-theme="paper"` (**Warm Film Paper**) — light, **default** theme. Uses warm film paper `#f6f2ea`, subtle film sky wash, dark ink `#221e2a`, deep gold `#74531a` (for text), and the muted warm prismatic hairline (`--prism-line`), sharing the exact same open editorial layout and attention states as Indigo (`DS-19`).
  - `data-theme="cosmos"` (**Indigo**) — dark theme, toggleable in Console. Carries the smoked midnight-indigo palette (`#0b1020`), warm ivory/alabaster/champagne accents, Opal desk photography (`desk-moth-indigo.webp` + pre-blurred `desk-moth-indigo-soft.webp` + rare guest `desk-moth-guest.webp`), and section-specific photographic backgrounds (`DS-01`, `DS-18`).
- **Token format rule for automated contrast tests (`DS-19`, `Q-03`):** `packages/ui/src/tokens.test.ts` parses every `[data-theme="..."]` block in `packages/ui/src/styles/tokens.css` and enforces WCAG AA `≥ 4.5:1` for every foreground/surface pair.
  - All tokens checked by `tokens.test.ts` **must** use `#rrggbb` or `rgba(r, g, b, a)` — never 8-digit hex (`#rrggbbaa`), `color-mix()`, or `linear-gradient()`.
  - Decorative gradients and shadows (such as `--prism-line`, `--prism-glow`, `--shadow-card`) live in separate material tokens while flat contrast-tested tokens (`--capsule-lav-bg`, `--sky-top`, `--sky-gradient`) remain valid for automated tests.
  - Do not override global semantic tokens (`--ink-muted`, `--surface-mat`, `--border-hairline`) with conflicting screen-local values. Every screen inherits the unified tables below.

## 2. Unified Indigo token table (`[data-theme="cosmos"]`)

All pairs verified programmatically against the `packages/ui/src/tokens.test.ts` matrix (lowest pair: `7.32:1`, exceeding WCAG AAA and well above the `4.5:1` floor).

### Core semantic tokens (`packages/ui/src/styles/tokens.css`)

| Token | Value | Role | Min contrast verified |
| --- | --- | --- | --- |
| `--surface-canvas` | `#0b1020` | App column background, smoked midnight-indigo floor | — |
| `--surface-outer` | `#060912` | Outer viewport background beyond `430 px` shell | — |
| `--surface-mat` | `#111830` | Bottom sheets (Console, Details), elevated panels | — |
| `--surface-subtle` | `#17203d` | Raised inputs, loupe fallback, inactive fills | — |
| `--surface-nav` | `rgba(9, 13, 27, 0.88)` | Bottom dock (`backdrop-filter: blur(16px)`) | — |
| `--surface-mount` | `#182240` | Card mount surface (when shown) | — |
| `--segment-track` | `rgba(6, 9, 18, 0.56)` | Segmented control track | — |
| `--segment-thumb` | `#1f2a4c` | Active segmented thumb | — |
| `--ink-primary` | `#f7f2e7` | Primary warm ivory copy and headings | `12.59:1` – `16.96:1` |
| `--ink-secondary` | `#cfd9ee` | Secondary copy, action rail icons/labels, subtitles | `12.37:1` – `13.76:1` |
| `--ink-muted` | `#98a8c7` | Quiet captions, dates, inactive nav labels | `7.32:1` – `7.90:1` |
| `--ink-on-accent` | `#0b1020` | Label on active warm-alabaster primary buttons/chips | `15.84:1` |
| `--accent-primary` | `#f3ead8` | Warm alabaster primary buttons (`Done`, `Log from table`, active Console chips) | — |
| `--accent-gold` | `#e8c78a` | Champagne gold active underlines, anchor star/diamond, focus indicator | — |
| `--accent-gold-surface` | `rgba(232, 199, 138, 0.14)` | Subtle warm anchor surface wash | — |
| `--accent-gold-ink` | `#e8c78a` | Anchor badge text, lens tags, count accents | `8.85:1` – `11.69:1` |
| `--capsule-lav-bg` | `rgba(42, 43, 82, 0.72)` | Legacy contrast-tested note fallback surface (`tokens.test.ts`) | — |
| `--capsule-lav-border` | `rgba(232, 230, 255, 0.17)` | Fine pale secondary sheet outline | — |
| `--capsule-lav-ink` | `#f7f1e6` | Secondary sheet text | `13.39:1` – `16.84:1` |
| `--capsule-lav-chip` | `rgba(255, 255, 255, 0.09)` | Quiet inline chip fill | — |
| `--capsule-lav-placeholder` | `#b1bdd8` | Note placeholder text | `7.99:1` |
| `--border-hairline` | `rgba(226, 234, 255, 0.14)` | Quiet dividers, rail/dock top rules, sheet borders | — |
| `--border-dashed` | `rgba(226, 234, 255, 0.22)` | Blank custom card border | — |
| `--sky-top` | `#060912` | `meta[name="theme-color"]` sync in dark mode | `14.03:1` |
| `--sky-gradient` | `linear-gradient(178deg, #060912 0%, #0b1020 45%, #111830 80%, #0b1020 100%)` | Fallback sky gradient for screens without custom photo | `12.37:1` – `14.03:1` |

### Shared editorial and optical material tokens (`cosmos` and `paper`)

| Token | Indigo (`cosmos`) | Warm Film Paper (`paper`, default) | Usage |
| --- | --- | --- | --- |
| `--prism-line` | `linear-gradient(90deg, transparent, rgba(166, 171, 215, 0.72) 22%, #b1daff 44%, #ffc587 51%, #e0aafa 58%, rgba(178, 194, 246, 0.65) 76%, transparent)` | `linear-gradient(90deg, transparent, rgba(130, 122, 178, 0.55) 22%, #5f8ec2 43%, #cf8348 51%, #a8689e 59%, rgba(130, 122, 178, 0.45) 78%, transparent)` | `1 px` prismatic hairline above personal writing, Empty Desk question, Echo summary strip, and Card Portrait *My meanings* |
| `--prism-glow` | `0 0 12px 1px rgba(213, 171, 252, 0.52)` | `0 0 8px 0 rgba(168, 104, 158, 0.32)` | Soft bloom when writing focus activates (`scaleX(0.56)` → `scaleX(1)`) |
| `--surface-sheet` | `rgba(14, 20, 39, 0.96)` | `rgba(250, 248, 243, 0.97)` | Bottom sheets (Console, Details/CloseUpSheet) |
| `--surface-pill-scrim` | `rgba(11, 16, 32, 0.68)` | `rgba(250, 248, 243, 0.84)` | Back pill & header controls over photography |
| `--shadow-card` | `0 3px 8px rgba(3, 6, 16, 0.60), 0 18px 40px rgba(3, 6, 16, 0.56)` | `0 2px 6px rgba(34, 24, 48, 0.18), 0 14px 30px rgba(34, 24, 48, 0.14)` | Crisp elevation directly on `<img>` (never on oversized flex wrapper) |
| `--shadow-text-indigo` | `0 1px 12px rgba(6, 9, 18, 0.85)` | `none` | Display headings and pinned questions over photography |
| `--echo-line` | `rgba(176, 198, 232, 0.28)` | `rgba(34, 30, 42, 0.16)` | Vertical timeline thread (`1 px`) |
| `--echo-node-border` | `#8fa3cc` | `#7c728d` | Default timeline diamond (`7 × 7 px`, rotated `45deg`) |
| `--echo-anchor-fill` | `#e8c78a` | `#b58534` | Anchored timeline diamond fill + warm glow |
| `--anchor-surface` | `rgba(232, 199, 138, 0.08)` | `rgba(181, 133, 52, 0.08)` | Editorial left-bordered Anchor Echo highlight wash |
| `--echo-outcome-rule` | `rgba(154, 198, 234, 0.68)` | `rgba(79, 121, 158, 0.58)` | Outcome left accent rule (`1.5 px`, `padding-left: 10px`) |
| `--echo-outcome-ink` | `#c6e3f7` (`14.18:1`) | `#385570` (`7.10:1`) | Outcome body copy |
| `--atlas-tab-bar` | `#e8c78a` | `#b58534` | `1.5 px` active underline across Desk tabs, Empty Desk lenses, Echo filters, and Atlas tabs |
| `--atlas-loupe-ring` | `rgba(207, 217, 238, 0.38)` | `rgba(34, 30, 42, 0.26)` | Symbol circular crop ring (`outline: 1px solid`, `outline-offset: 4px`) |

### Layout and geometry tokens

| Token | Value | Notes |
| --- | --- | --- |
| `--app-max-width` | `430px` | Canonical mobile shell width (`Q-03`) |
| `--radius-card` | `7px` | Original card scan corners (`object-fit: contain`, zero crop `X-01`) |
| `--radius-sheet` | `22px` | Top corners of bottom sheets (`22px 22px 0 0`) |
| `--radius-control` | `14px` | Primary CTA buttons (`Log from table`, `Log for today`) |
| `--radius-pill` | `999px` | `Done` button, Console chips, Back pill |
| Minimum tap target | `44 × 44 px` | Mandatory (`Q-03`) across all buttons, including `↑/↓`, `Edit`, `All` filter |
| Minimum font size | `12 px` | Mandatory (`Q-03`) |

## 3. Typography roles (`DS-11`)

Three font roles separate voices across the interface (bundled offline via `@fontsource`, zero network font requests, `Q-01`):

| Role | Token | Font family | Voice |
| --- | --- | --- | --- |
| Display & personal voice serif | `--font-display` | `"Spectral", Georgia, serif` (weights `400`, `500`, upright & italic via `@fontsource/spectral`, Cyrillic + Latin) | Card titles, user's own thoughts, questions, personal meanings, Echo headlines |
| App UI sans | `--font-sans` | `"Golos Text", -apple-system, BlinkMacSystemFont, sans-serif` (weights `400`, `500`, `600`) | App labels, action rail, dock, section subtitles, Classical reference body |
| Facts & metadata mono | `--font-mono` | `"PT Mono", ui-monospace, SFMono-Regular, monospace` (weight `400`) | Dates, numerals, `≈` indie hints, lens tags, Echo counts, save status |

### Screen typography scale

| Element | Font role | Style | Size / line-height | Tracking |
| --- | --- | --- | --- | --- |
| Desk card title (`h1`, below card) | `--font-display` | Italic | `clamp(27px, 8.8cqw, 38px) / 1.03` (`24px` in `write`/`read`) | `-0.02em` |
| Desk card metadata (date · numeral · classical/indie `≈`) | `--font-mono` | Regular | `12px / 1.3` (`color: --ink-muted`) | `0` |
| Desk pinned lens / question | `--font-mono` / `--font-display` | Uppercase / Italic | `12px` / `15.5px / 1.24` | `0.04em` / `0` |
| Desk *First thought* label (`h2`) | `--font-sans` | Medium (`500`) | `13.5px / 1.2` (`color: --ink-secondary`) | `0` |
| Desk first-thought textarea (user voice) | `--font-display` | Italic | `20.5px / 1.28` (`≥16px` prevents iOS Safari focus zoom; `18px` clamped in `read`) | `0` |
| Desk action-rail labels | `--font-sans` | Medium (`500`) | `12px / 1.1` (`Q-03` floor) | `0` |
| Empty Desk micro-copy (`h1`) | `--font-display` | Italic | `clamp(23px, 7.2cqw, 30px) / 1.12` | `0` |
| Echo / Atlas page title (`h1`) | `--font-display` | Italic | `38px–42px / 1` (`34px` at `≤375px`) | `-0.03em` |
| Echo summary value / caption | `--font-display` / `--font-mono` | Regular | `16px` / `12px` | `0` |
| Echo / Portrait timeline headline | `--font-display` | Italic | `19.5px / 1.2` | `0` |
| Card Portrait title (`h1`) / section `h2` | `--font-display` | Italic | `clamp(25px, 7.6cqw, 32px) / 1.05` / `22px / 1.12` | `-0.02em` / `0` |
| Card Portrait personal meanings | `--font-display` | Italic | `18.5px / 1.3` | `0` |
| Bottom navigation labels | `--font-sans` | Regular (`500` active) | `12.5px / 1` | `0` |

## 4. Attention states, transitions, and iOS keyboard math (`DS-18`, `TS-08`)

Desk operates as one continuous surface whose light and photography respond to user attention (`data-state` on `.app-shell`), while the action rail and dock never jump unexpectedly during resting/reading transitions:

- **Shared transition curve:** `260 ms`, `cubic-bezier(0.22, 0.7, 0.2, 1)`, animating **only** `transform` and `opacity` via Web Animations FLIP (`prefers-reduced-motion: reduce` disables all transitions and animations immediately).
- **State matrix (`data-state`):**
  1. **`rest`:** Sharp Opal photograph (`desk-moth-indigo.webp`) + subtle `5%` film grain; card centered above title; open diary note separated by `scaleX(0.56)` prismatic hairline; fixed 4-slot action rail above bottom dock.
  2. **`look` (Contemplation — triggered by tapping card artwork, NOT `Details`):**
     - Header, title, note, rail, and dock fade to `opacity: 0` with `inert = true`.
     - Opal frame shifts upward (`translate3d(var(--lx), calc(-31cqw + var(--ly)), 0) scale(1.06)`, `filter: brightness(1.16) saturate(1.08)`) so the iridescent wings and butterflies rise above the card.
     - Card glides smoothly via Web Animations FLIP (`420 ms`, `cubic-bezier(0.22, 1, 0.36, 1)`) to the optical center of the viewport (`position: fixed; inset: 0;`, safe-area padded, `height: min(56cqh, 118cqw)`, `max-width: min(78cqw, 330px)`). Apply sizing directly on `<img>` (never on an oversized flex `<button>` container) so iOS WebKit never paints letterbox bars around `object-fit: contain`.
     - **Rare butterfly guest (`desk-moth-guest.webp`):** perched at `(left: 84.45%, top: 30.46%, width: 12.99%, aspect-ratio: 112/92)` inside the `862 × 1825` Opal frame. In production, triggers rarely (e.g., ~15% chance after `5 s` of quiet contemplation on Indigo) so it remains a surprise: hides the background twin (`.away .tiny { opacity: 0 }`) and flies along a 5-keyframe arc (`2200 ms`, `ease-in-out`) with wing flutter (`scaleX(1 ↔ 0.35)`, `130 ms` in flight → `2600 ms` gentle breathing on card edge at `(card.left + 0.74 * card.width, card.top - 0.68 * sprite.height)`). Disabled on `paper` theme; snaps calmly without flight on `prefers-reduced-motion: reduce`.
  3. **`write` (Writing — triggered by focusing the thought textarea):**
     - Background dims (`dim opacity: 0.62`) and crossfades `52%` toward `desk-moth-indigo-soft.webp`; prismatic hairline expands to `scaleX(1)` with `--prism-glow`.
     - Card shrinks smoothly to a `70 px` thumbnail beside the card title (`grid-template-columns: auto minmax(0, 1fr)`).
     - **iOS keyboard contract:** hide `header`, `.rail`, and `.dock` while `data-state="write"` and bind `.app-shell` height to `window.visualViewport.height` (`--vv-h`) plus `offsetTop` translation (`window.scrollTo(0, 0)`), keeping the miniature card, title, pinned question, textarea (`max-height: max(72px, calc(var(--vv-h) - 210px))`), save status, and `Done` button cleanly above the iOS soft keyboard.
  4. **`read` (Reading — triggered by tapping `Classical` or `Repeats` in the rail):**
     - Crossfades sharp Opal to `100%` pre-blurred `desk-moth-indigo-soft.webp` (`dim opacity: 0.42`) — zero live `filter: blur()` repaints on iOS Safari.
     - Keeps the `70 px` miniature card + title at top, clamps the user's personal thought to 2 lines with ellipsis (`-webkit-line-clamp: 2`, tappable to edit) **above** the reading panel (`Classical` or `Repeats`), and keeps the 4-slot action rail and bottom dock stationary below.
  5. **`empty`:** Frameless Empty Desk over sharp Opal (`paper` sky on light theme).

## 5. Living Light, optical shimmer, and baked color grading (`DS-18`, `TS-08`)

### Calibrated Living Light depth (`FR-06.12`)

- **Normalized input `(tx, ty) ∈ [-1, 1]`:**
  - Pointer movement (`pointermove`, mouse): `tx = clamp(2 * clientX / innerWidth - 1)`, `ty = clamp(2 * clientY / innerHeight - 1)`.
  - Device tilt (`DeviceOrientationEvent`, only when `backgroundDepth === true` and `window.isSecureContext`, requesting iOS permission explicitly on user gesture): calibrate baseline `(g0, b0)` on the first valid reading, then `tx = clamp((gamma - g0) / 22)`, `ty = clamp((beta - b0) / 22)`.
- **Backdrop shift:** `.opal-frame` shifts by `transform: translate3d(var(--lx), var(--ly), 0)` with `|lx|, |ly| ≤ 3.5 px` (`≤ 1%` viewport micro-shift). Card artwork, typography, and controls remain stationary.
- **Shutdown:** when `backgroundDepth === false`, on `prefers-reduced-motion: reduce`, in a hidden tab, or off Desk, detach listeners, clear baseline `(g0, b0)`, and reset `--lx = --ly = 0px`.

### Sparse optical pinpoint shimmer (`FR-06.13`)

Optional Canvas 2D layer (`<canvas class="shimmer" aria-hidden="true">`, `mix-blend-mode: screen`, `z-index: -1`, Indigo Desk only, `390 × 800` logical coordinates, `dpr = min(2, devicePixelRatio)`, deterministic 32-bit LCG `seed = 20271`):

- **Card exclusion zone:** reject specks inside `88 < x < 302` (`X-01`).
- **Palette (4 specular tones):** `#fff8eb`, `#e8c78a`, `#c9e4ff`, `#e8dcff`.
- **Margin speck zones `[cx, cy, rx, ry]`:** `[44, 380, 48, 95]`, `[342, 180, 40, 85]`, `[336, 330, 42, 75]`.
- **Focal optical pinpoints `[x, y, r, color]`:** `[54, 392, 6.2, "#fff5dc"]`, `[338, 164, 5.5, "#cfe8ff"]`, `[348, 304, 4.8, "#e8c78a"]`.

| Parameter | `together` (default) | `trail` | `off` |
| --- | ---: | ---: | ---: |
| Margin specks per zone (3 zones) | `8` (before exclusion) | `3` | `0` |
| Focal 4-point optical pinpoints | `3` | `2` (indices `0, 1`) | `0` |
| Minimum redraw cadence | `30 ms` (`~33 fps`) | `30 ms` | Unmounted |

### Baked Indigo prism grade (`portrait-prism-indigo.webp`)

The Card Portrait prism photograph (`832 × 1248`, `20.2 KB`) uses a 5-point piecewise-linear sRGB LUT capping crystal specular peaks at `~0.80`:

| Channel | 5-point sRGB table values (`0/4` to `4/4`) |
| --- | --- |
| Red | `0.058, 0.190, 0.410, 0.620, 0.780` |
| Green | `0.090, 0.240, 0.450, 0.650, 0.800` |
| Blue | `0.192, 0.360, 0.560, 0.740, 0.860` |

## 6. Offline background asset pipeline (`apps/web/public/backgrounds/`)

Every section background ships as a lightweight WebP file inside `apps/web/public/backgrounds/` so Workbox (`apps/web/vite.config.ts`) precaches it offline automatically (`Q-01`):

| File | Section | Dimensions | Size | Framing rule |
| --- | --- | --- | ---: | --- |
| `desk-moth-indigo.webp` | Desk (`DS-18`, sharp Opal) | `862 × 1825` | `22.9 KB` | `103cqw` frame (`aspect-ratio: 862/1825`, `top/left: -1.5cqw`) with bottom mask `linear-gradient(#000 60%, transparent 92%)` |
| `desk-moth-indigo-soft.webp` | Desk (`DS-18`, blurred Opal) | `216 × 457` | `2.1 KB` | Pre-blurred companion crossfaded on `write` (`0.52`) and `read` (`1.0`) — zero live blur on iOS |
| `desk-moth-guest.webp` | Desk (`DS-18`, butterfly guest) | `112 × 92` | `8.8 KB` | Transparent sprite aligned at `left: 84.45%; top: 30.46%; width: 12.99%` inside the Opal frame |
| `comic-threads-indigo.webp` | Practice: Comic (`DS-01`, `DS-09`) | `756 × 1344` | `24.2 KB` | Full-column darkroom prism filaments (`center top / cover no-repeat`) with upper dark gradient fading to `#0b1020` at `74%` |
| `echo-ripple-indigo.webp` | Echo (`DS-01`, `DS-08`) | `1080 × 720` | `24.2 KB` | `cover` upper stage (`300 px`, dark indigo scrim fading to `#0b1020`) + optional scroll blur |
| `atlas-fern-indigo.webp` | Atlas (`DS-01`, `DS-10`) | `860 × 1290` | `35.3 KB` | Fixed viewport layer with `center top / cover no-repeat` + smoked midnight-indigo scrim |
| `portrait-prism-indigo.webp` | Card Portrait (`DS-01`, `DS-15`) | `832 × 1248` | `20.2 KB` | Pure-CSS absolute upper stage (`460 px`, `center top / cover no-repeat`) scrolling cleanly into `#0b1020` |
