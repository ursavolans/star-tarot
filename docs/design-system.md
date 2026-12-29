# Design System — Star Tarot

| | |
| --- | --- |
| Status | Active implementation token and rendering contract (2027 Smoked Midnight Indigo optical direction, Spectral display serif, Prism Butterfly Caustics + quiet Living Light, and 4 WebP background assets frozen) |
| Updated | 2026-12-29 |
| Companion documents | [Design spec](design-spec.md) · [Design reference](design-reference.md) · [Tech spec](tech-spec.md) · [Product spec](product-spec.md) |

This document is the single technical source of truth for Star Tarot's code tokens, typography scale, color grading tables, optical shimmer parameters, Living Light parallax math, and background asset constraints. High-level product visual rules stay in [design-spec.md](design-spec.md). Screen-by-screen geometry and DOM hooks live in [design-reference.md](design-reference.md).

## 1. Theme architecture and `tokens.test.ts` contract

- **Two themes (`DS-11`, Approved 2026-12-29):**
  - `data-theme="paper"` (**Warm Film Paper**) — light, **default** theme. Keeps its clean paper canvas and light film sky (`packages/ui/src/styles/tokens.css`) until a light-theme photographic pass is approved.
  - `data-theme="cosmos"` (**Indigo**) — dark theme, toggleable in Console. Carries the smoked midnight-indigo palette, warm alabaster and champagne-gold accents, and section-specific 35mm optical backgrounds (`DS-01`, `DS-18`).
- **Token format rule for automated contrast tests (`DS-19`, `Q-03`):** `packages/ui/src/tokens.test.ts` parses every `[data-theme="..."]` block in `packages/ui/src/styles/tokens.css` and enforces WCAG AA `≥ 4.5:1` for every foreground/surface pair.
  - All tokens checked by `tokens.test.ts` **must** use `#rrggbb` or `rgba(r, g, b, a)` — never 8-digit hex (`#rrggbbaa`), `color-mix()`, or `linear-gradient()`.
  - Multi-stop gradients (such as the Desk writing sheet gradient) and decorative highlights live in separate material tokens (`--capsule-lav-gradient`, `--shadow-glass`, `--echo-outcome-rule`, `--atlas-tab-bar`) while flat fallback tokens (`--capsule-lav-bg`, `--sky-top`, `--sky-gradient`) remain valid for automated contrast checks.
  - Do not override global semantic tokens (`--ink-muted`, `--surface-mat`, `--border-hairline`) with conflicting screen-local values. Every screen inherits the unified table below.

## 2. Unified Indigo token table (`[data-theme="cosmos"]`)

All pairs verified programmatically against the `packages/ui/src/tokens.test.ts` matrix (lowest pair: `7.32:1`, exceeding WCAG AAA and well above the `4.5:1` floor).

### Core semantic tokens (`packages/ui/src/styles/tokens.css`)

| Token | Value | Role | Min contrast verified |
| --- | --- | --- | --- |
| `--surface-canvas` | `#0b1020` | App column background, smoked midnight-indigo floor | — |
| `--surface-outer` | `#060912` | Outer viewport background beyond `430 px` shell | — |
| `--surface-mat` | `#111830` | Bottom sheets, elevated cards, modal surfaces | — |
| `--surface-subtle` | `#17203d` | Raised inputs, loupe fallback, inactive fills | — |
| `--surface-nav` | `rgba(11, 16, 32, 0.88)` | Bottom dock (`backdrop-filter: blur(18px)`) | — |
| `--surface-mount` | `#182240` | Card mount surface (when shown) | — |
| `--segment-track` | `rgba(6, 9, 18, 0.56)` | Segmented control track | — |
| `--segment-thumb` | `#1f2a4c` | Active segmented thumb | — |
| `--ink-primary` | `#f7f2e7` | Primary warm ivory copy and headings | `12.59:1` – `16.96:1` |
| `--ink-secondary` | `#cfd9ee` | Secondary copy, card names in lists, subtitles | `12.37:1` – `13.76:1` |
| `--ink-muted` | `#98a8c7` | Quiet captions, dates, inactive nav labels | `7.32:1` – `7.90:1` |
| `--ink-on-accent` | `#0b1020` | Label on active warm-alabaster chips and primary buttons | `15.84:1` |
| `--accent-primary` | `#f3ead8` | Warm alabaster active chips, primary buttons, focus ring | — |
| `--accent-gold` | `#e8c78a` | Champagne gold active indicators, anchor stars, warm sparks | — |
| `--accent-gold-surface` | `rgba(232, 199, 138, 0.14)` | Soft warm highlight pill | — |
| `--accent-gold-ink` | `#e8c78a` | Anchor badge text, count accents | `8.85:1` – `11.69:1` |
| `--capsule-lav-bg` | `rgba(42, 43, 82, 0.72)` | Writing sheet base surface (tested by `tokens.test.ts`) | — |
| `--capsule-lav-border` | `rgba(232, 230, 255, 0.17)` | Fine pale writing sheet hairline outline | — |
| `--capsule-lav-ink` | `#f7f1e6` | Writing sheet heading and input text | `13.39:1` – `16.84:1` |
| `--capsule-lav-chip` | `rgba(255, 255, 255, 0.09)` | Quiet prompt chip inside writing sheet | — |
| `--capsule-lav-placeholder` | `#b1bdd8` | Note placeholder text | `7.99:1` |
| `--border-hairline` | `rgba(226, 234, 255, 0.13)` | Quiet dividers, glass hairlines, chip borders | — |
| `--border-dashed` | `rgba(226, 234, 255, 0.22)` | Outcome placeholder and blank card border | — |
| `--sky-top` | `#060912` | `meta[name="theme-color"]` sync in dark mode | `14.03:1` |
| `--sky-gradient` | `linear-gradient(178deg, #060912 0%, #0b1020 45%, #111830 80%, #0b1020 100%)` | Fallback sky gradient for screens without custom photo | `12.37:1` – `14.03:1` |

### Indigo surface and optical tokens

| Token | Value | Usage |
| --- | --- | --- |
| `--capsule-lav-gradient` | `linear-gradient(155deg, rgba(42, 43, 82, 0.72), rgba(22, 29, 54, 0.68))` | Desk first-thought sheet and Card Portrait meanings sheet (`backdrop-filter: blur(18px)`) |
| `--surface-glass` | `rgba(16, 23, 44, 0.72)` | Desk action rail, Echo 3-column summary, Atlas search bar, Portrait quick pills (`backdrop-filter: blur(16px)`) |
| `--surface-glass-strong` | `rgba(14, 20, 39, 0.86)` | Secondary quiet buttons and denser overlays |
| `--surface-pill-scrim` | `rgba(11, 16, 32, 0.66)` | Header back/console pills and deck selector over bright photography (`backdrop-filter: blur(14px)`) |
| `--border-top-catch` | `rgba(255, 250, 240, 0.12)` | Top-edge specular catchlight inside smoked glass surfaces |
| `--shadow-glass` | `inset 0 1px 0 var(--border-top-catch), 0 8px 24px rgba(3, 6, 16, 0.36)` | Shared top-lit elevation for smoked glass panels and rails |
| `--shadow-card` | `0 3px 8px rgba(3, 6, 16, 0.62), 0 18px 40px rgba(3, 6, 16, 0.60)` | Crisp, uncolored elevation behind original card scans |
| `--shadow-text-indigo` | `0 1px 12px rgba(6, 9, 18, 0.88)` | Display headings and metadata over photography |
| `--echo-line` | `rgba(176, 198, 232, 0.28)` | Echo vertical timeline thread (`1 px`) |
| `--echo-node-border` | `rgba(207, 217, 238, 0.65)` | Default timeline diamond border (`7 × 7 px`, rotated `45deg`) |
| `--echo-anchor-fill` | `#e8c78a` | Anchored timeline diamond fill (`border-color: #e8c78a`, `box-shadow: 0 0 8px rgba(232, 199, 138, 0.55)`) |
| `--echo-anchor-bg` | `rgba(16, 23, 44, 0.80)` | Card Portrait Anchor Echo glass card fill (light theme: `rgba(200, 155, 75, 0.09)`) |
| `--echo-anchor-card-border` | `rgba(232, 199, 138, 0.24)` | Card Portrait Anchor Echo warm hairline border (light theme: `rgba(161, 118, 40, 0.28)`) |
| `--echo-outcome-rule` | `rgba(169, 214, 245, 0.62)` | Echo outcome left accent rule (`1 px`, `padding-left: 10px`) |
| `--echo-outcome-ink` | `#c6e3f7` | Echo outcome text (`14.18:1` on `#0b1020`, `13.14:1` on `#111830`) |
| `--atlas-tab-bar` | `#e8c78a` | Active Desk header tab and Atlas tab underline (`1.5 px` clean hairline, zero neon bloom) |
| `--atlas-loupe-ring` | `rgba(207, 217, 238, 0.38)` | Symbol crop ring (`outline: 1px solid`, `outline-offset: 4px`) |

### Layout and geometry tokens

| Token | Value | Notes |
| --- | --- | --- |
| `--app-max-width` | `430px` | Canonical mobile shell width (`Q-03`) |
| `--radius-card` | `7px` | Original card scan corners |
| `--radius-sheet` | `20px` | Smoked writing sheets, anchor cards, and modals |
| `--radius-control` | `14px` | Primary/secondary buttons and quick glass pills (`16px` on Desk action rail and Echo summary card) |
| `--radius-pill` | `999px` | Filter chips, deck selector pill, and header pills |
| Minimum tap target | `44 × 44 px` | Mandatory (`Q-03`) |
| Minimum font size | `12 px` | Mandatory (`Q-03`) |

## 3. Typography roles (`DS-11`)

Three font roles bundled offline via `@fontsource` (zero network font dependencies, `Q-01`):

| Role | Token | Font family | Status |
| --- | --- | --- | --- |
| Display serif | `--font-display` | `"Spectral", Georgia, serif` (weights `400`, `500`, upright & italic via `@fontsource/spectral`, Cyrillic + Latin) | Approved (2026-12-29; replaces `Alice`) |
| UI & notes sans | `--font-sans` | `"Golos Text", -apple-system, BlinkMacSystemFont, sans-serif` (weights `400`, `500`, `600`) | Approved |
| Metadata mono | `--font-mono` | `"PT Mono", ui-monospace, SFMono-Regular, monospace` (weight `400`) | Approved |

### Screen typography scale

| Element | Font role | Style | Size / line-height | Tracking |
| --- | --- | --- | --- | --- |
| Desk card kicker (date · numeral · classical) | `--font-mono` | Regular, uppercase | `12px / 1.2` (`color: --ink-muted`) | `0.08em` |
| Desk card title (`h1`) | `--font-display` | Italic | `clamp(32px, 9.2cqw, 40px) / 1.02` (`28px` at `≤340px`) | `-0.02em` |
| Desk action-rail label | `--font-sans` | Medium (`500`) | `12px / 1.1` (`Q-03` floor) | `0` |
| Desk first-thought heading (`h2`) | `--font-display` | Italic | `20px / 1.2` | `0` |
| Desk first-thought input | `--font-sans` | Regular | `16px / 1.42` (`≥16px` prevents iOS Safari focus zoom) | `0` |
| Empty Desk micro-copy (`h1`) | `--font-display` | Italic | `27px / 1.12` | `-0.015em` |
| Echo / Atlas page title (`h1`) | `--font-display` | Italic | `42px / 1` (`34px` at `≤375px`) | `-0.03em` |
| Echo summary card title / caption | `--font-display` / `--font-mono` | Regular | `16.5px` (`14px` at `≤365px`) / `12px` | `0` |
| Echo month heading | `--font-display` | Regular | `20px / 1.2` | `0` |
| Echo entry card name / date | `--font-sans` / `--font-mono` | Regular | `13.5px / 1.35` / `12px` (`white-space: nowrap`) | `0` |
| Echo entry question (or first thought if no question) | `--font-display` | Italic | `21px / 1.15` (`color: --ink-primary`) | `-0.015em` |
| Echo entry body / outcome | `--font-sans` | Regular | `14.5px / 1.4` / `13.5px / 1.38` | `0` |
| Atlas top tabs / section headings | `--font-display` | Regular (`italic` on active tab & `h2/h3`) | `18px` tabs / `24px` headings / `19px` symbol labels | `0` |
| Card Portrait title (`h1`) / section `h2` | `--font-display` | Italic | `clamp(25px, 7.6cqw, 32px) / 1.04` / `21px / 1.15` | `-0.02em` / `0` |
| Card Portrait entry headline | `--font-display` | Italic | `19px–20px / 1.16` | `-0.015em` |
| Bottom navigation labels | `--font-sans` | Regular (`500` active) | `12.5px / 1` | `0` |

## 4. Baked Indigo color grading

### Prism Butterfly Caustics shadow-floor grade (`desk-moth-indigo.webp`)

The approved Desk photograph (`756 × 1344`, original 35mm darkroom prism caustics) is graded into `#0b1020` before WebP encoding (`cwebp -q 84`, `23.4 KB`) using a smooth quadratic shadow-floor pull so deep film shadows merge invisibly into `--surface-canvas` without muting optical chromatic dispersion or fine analog grain:

- For each sRGB pixel `(r, g, b)` with relative luminance `lum = (0.299r + 0.587g + 0.114b) / 255`:
  - Shadow blend weight `t = 0.65 * max(0, 1 - lum / 0.22)^2` (zero effect above `lum = 0.22`).
  - Output channels: `r' = r*(1 - t) + 11*t`, `g' = g*(1 - t) + 16*t`, `b' = b*(1 - t) + 32*t`.
- Eliminates runtime SVG filter overhead on mobile Safari (`Q-01`).

### Baked Indigo prism grade (`portrait-prism-indigo.webp`)

The Card Portrait prism photograph (`832 × 1248`, `20.2 KB`) uses a 5-point piecewise-linear sRGB LUT that aligns deep shadows to the dark Indigo floor while capping crystal specular peaks at `~0.80` so white ivory hero text stays legible over the caustics:

| Channel | 5-point sRGB table values (`0/4` to `4/4`) |
| --- | --- |
| Red | `0.058, 0.190, 0.410, 0.620, 0.780` |
| Green | `0.090, 0.240, 0.450, 0.650, 0.800` |
| Blue | `0.192, 0.360, 0.560, 0.740, 0.860` |

## 5. Optical shimmer and Living Light specification (`DS-18`, `TS-08`)

### Quiet Living Light parallax and optical sheen (`FR-06.12`)

- **Normalized input `(tx, ty) ∈ [-1, 1]`:**
  - Mouse pointer (when `pointerType === "mouse"`, inside `.app-shell`, no buttons pressed): `tx = clamp(2 * (clientX - rect.left) / rect.width - 1)`, `ty = clamp(2 * (clientY - rect.top) / rect.height - 1)`.
  - Device tilt (`DeviceOrientationEvent`, only when `backgroundDepth === true` and `window.isSecureContext`): rotate `(sin(gamma)*cos(beta), sin(beta))` by `screen.orientation.angle`, calibrate baseline `(h0, j0)` on first valid reading, then `tx = clamp((h - h0) * 4.3)`, `ty = clamp((j - j0) * 4.3)`.
  - Exponential smoothing per frame: `f = 1 - Math.exp(-dt * 8)` with `dt = Math.min(0.08, (t - stamp) / 1000)`.
- **Backdrop depth container (`.scene-bg-wrap`):** `position: absolute; inset: 0 0 auto; height: 100svh; z-index: -2; overflow: hidden; pointer-events: none; aria-hidden="true"`.
  - Inner photo layer (`.scene-bg`) extends `inset: -1.5%` and shifts smoothly by `transform: translate3d(calc(var(--dx) * -3.5px), calc(var(--dy) * -3.5px), 0)` (`≤ 1%` viewport micro-shift so edges never detach).
  - Soft optical specular catchlight (`.scene-sheen`, `mix-blend-mode: screen`) tracks `(50 + dx * 36)%, (38 + dy * 28)%` using:
    `radial-gradient(46% 36% at var(--ll-sheen-x) var(--ll-sheen-y), rgba(243, 234, 216, 0.14), rgba(232, 199, 138, 0.05) 38%, transparent 72%)`.
  - Card artwork, nameplate, action rail, writing sheet, and dock remain 100% stationary.
- **Shutdown and reduced motion:** when `backgroundDepth === false`, on `prefers-reduced-motion: reduce`, in a hidden tab, or when leaving Desk, detach listeners, reset `--dx`/`--dy` to `0`, hide `.scene-sheen`, and stop redraws.

### Sparse optical pinpoint shimmer (`FR-06.13`)

Because `desk-moth-indigo.webp` already carries authentic 35mm film grain and refracted butterfly prism caustics, the optional Canvas 2D layer (`<canvas class="optical-glints" aria-hidden="true">`, `mix-blend-mode: screen`, `z-index: -1`, `height: 100svh`) adds only sparse, physical optical lens pinpoints rather than dense glitter overlays:

- **Logical coordinate system:** `390 × 800` logical units scaled linearly to `clamp(2, devicePixelRatio, 3)`, deterministic 32-bit LCG `seed = 20271`.
- **Card exclusion zone:** reject any speck inside `88 < x < 302` so card artwork and centered typography stay completely unobstructed (`X-01`).
- **Palette (4 optical specular tones):** `#fff8eb`, `#e8c78a`, `#c9e4ff`, `#e8dcff`.
- **Perimeter speck zones `[cx, cy, rx, ry]`:** `[44, 520, 48, 110]`, `[344, 190, 42, 95]`, `[340, 355, 44, 80]`.
- **Focal optical lens pinpoints `[x, y, radius, color]`:** `[314, 178, 6.5, "#fff5dc"]`, `[346, 396, 5.5, "#e8c78a"]`, `[52, 578, 5.5, "#cfe8ff"]`, `[334, 274, 4.5, "#e8dcff"]`.

| Parameter | `together` (default) | `trail` | `off` |
| --- | ---: | ---: | ---: |
| Perimeter micro-specks per zone (3 zones) | `8` (24 max before exclusion) | `3` (diagonal prism shaft only) | `0` |
| Focal 4-point optical pinpoints | `4` | `2` (indices `0, 2`) | `0` |
| Parallax depth shift (specks / pinpoints) | `3 px` / `5.5 px` | `3 px` / `5.5 px` | `0` |
| Angle-coupled breathing (`gain`) | `0.55 + 0.45 * cos(phase + side * dx * 3.2 + dy * 2.0)` | Same | — |
| Minimum redraw cadence | `30 ms` (`~33 fps`) | `30 ms` | Unmounted |

On `prefers-reduced-motion: reduce`, draw one calm static frame (unless `shimmerMode === "off"`).

## 6. Offline background asset pipeline (`apps/web/public/backgrounds/`)

Every section background ships as a single WebP file inside `apps/web/public/backgrounds/` so Workbox (`apps/web/vite.config.ts`) precaches it offline automatically:

| File | Section | Dimensions | Target budget | Framing rule |
| --- | --- | --- | ---: | --- |
| `desk-moth-indigo.webp` | Desk (`DS-18`) | `756 × 1344` | `< 30 KB` (current `23.4 KB`) | `center top / cover no-repeat` inside `100svh` `.scene-bg-wrap` (`inset: -1.5%`) with protective scrim fading into `#0b1020` |
| `echo-ripple-indigo.webp` | Echo (`DS-01`, `DS-08`) | `1080 × 720` | `< 40 KB` (current `24.2 KB`) | `cover` sharp header crop (`260 px` masked to `94–111 px`) + blurred lower depth layers fading into `#0b1020` |
| `atlas-fern-indigo.webp` | Atlas (`DS-01`, `DS-10`) | `860 × 1290` | `< 50 KB` (current `35.3 KB`) | Fixed viewport layer with `center top / cover no-repeat` (never `100% 100%`) + smoked midnight-indigo gradient scrim |
| `portrait-prism-indigo.webp` | Card Portrait (`DS-01`, `DS-15`) | `832 × 1248` | `< 40 KB` (current `20.2 KB`) | Pure-CSS absolute upper stage (`520 px` tall, `center top / cover no-repeat`) scrolling away cleanly into `#0b1020` |
