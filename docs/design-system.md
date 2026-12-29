# Design System — Star Tarot

| | |
| --- | --- |
| Status | Active implementation token and rendering contract (Spectral display serif, Indigo dark theme, Moth Canvas/Living Light, and 4 WebP background assets frozen) |
| Updated | 2026-12-29 |
| Companion documents | [Design spec](design-spec.md) · [Design reference](design-reference.md) · [Tech spec](tech-spec.md) · [Product spec](product-spec.md) |

This document is the single technical source of truth for Star Tarot's code tokens, typography scale, color transfer tables, Canvas 2D shimmer parameters, Living Light parallax math, and background asset constraints. High-level product visual rules stay in [design-spec.md](design-spec.md). Screen-by-screen geometry and DOM hooks live in [design-reference.md](design-reference.md).

## 1. Theme architecture and `tokens.test.ts` contract

- **Two themes (`DS-11`, Approved 2026-12-29):**
  - `data-theme="paper"` (**Warm Film Paper**) — light, **default** theme. Keeps its clean paper canvas and light film sky (`packages/ui/src/styles/tokens.css`) until a light-theme photographic pass is approved.
  - `data-theme="cosmos"` (**Indigo**) — dark theme, toggleable in Console. Carries the Indigo palette and section-specific photographic backgrounds (`DS-01`, `DS-18`).
- **Token format rule for automated contrast tests (`DS-19`, `Q-03`):** `packages/ui/src/tokens.test.ts` parses every `[data-theme="..."]` block in `packages/ui/src/styles/tokens.css` and enforces WCAG AA `≥ 4.5:1` for every foreground/surface pair.
  - All tokens checked by `tokens.test.ts` **must** use `#rrggbb` or `rgba(r, g, b, a)` — never 8-digit hex (`#rrggbbaa`), `color-mix()`, or `linear-gradient()`.
  - Multi-stop gradients (such as the Desk note capsule gradient) and decorative accents live in separate material tokens (`--capsule-lav-gradient`, `--echo-outcome-rule`, `--atlas-tab-bar`) while flat fallback tokens (`--capsule-lav-bg`, `--sky-top`, `--sky-gradient`) remain valid for automated contrast checks.
  - Do not override global semantic tokens (`--ink-muted`, `--surface-mat`, `--border-hairline`) with conflicting screen-local values. Every screen inherits the unified table below.

## 2. Unified Indigo token table (`[data-theme="cosmos"]`)

All pairs verified programmatically against the `packages/ui/src/tokens.test.ts` matrix (lowest pair: `8.19:1`, well above the `4.5:1` floor).

### Core semantic tokens (`packages/ui/src/styles/tokens.css`)

| Token | Value | Role | Min contrast verified |
| --- | --- | --- | --- |
| `--surface-canvas` | `#101832` | App column background, base dark surface | — |
| `--surface-outer` | `#090f21` | Outer viewport background beyond `430 px` shell | — |
| `--surface-mat` | `#172342` | Bottom sheets, opt-in capsules, cards | — |
| `--surface-subtle` | `#1c2a4d` | Raised inputs, loupe fallback, inactive fills | — |
| `--surface-nav` | `rgba(16, 24, 50, 0.92)` | Bottom dock (`backdrop-filter: blur(12px)`) | — |
| `--surface-mount` | `#1e2c52` | Card mount surface (when shown) | — |
| `--segment-track` | `rgba(9, 15, 33, 0.48)` | Segmented control track | — |
| `--segment-thumb` | `#273761` | Active segmented thumb | — |
| `--ink-primary` | `#fff9ed` | Primary warm ivory copy and headings | `11.09:1` – `16.71:1` |
| `--ink-secondary` | `#dae6ff` | Secondary copy, card names in lists, subtitles | `12.35:1` – `14.59:1` |
| `--ink-muted` | `#b8c9e8` | Quiet captions, dates, inactive nav labels | `9.26:1` – `10.48:1` |
| `--ink-on-accent` | `#101832` | Label on active cyan chips and buttons | `13.87:1` |
| `--accent-primary` | `#c2ebff` | Active chips, focus ring, active nav icon/label | — |
| `--accent-gold` | `#ffda98` | Anchor icons, active warm highlights | — |
| `--accent-gold-surface` | `rgba(255, 218, 152, 0.16)` | Soft warm highlight pill | — |
| `--accent-gold-ink` | `#ffda98` | Anchor badge text, count accents | `8.82:1` – `13.13:1` |
| `--capsule-lav-bg` | `rgba(135, 152, 237, 0.22)` | Note capsule base surface (tested by `tokens.test.ts`) | — |
| `--capsule-lav-border` | `rgba(219, 228, 255, 0.38)` | Fine pale note capsule outline | — |
| `--capsule-lav-ink` | `#fff4df` | Note capsule heading and input text | `11.04:1` – `16.07:1` |
| `--capsule-lav-chip` | `rgba(255, 255, 255, 0.10)` | Prompt chip inside note capsule | — |
| `--capsule-lav-placeholder` | `#c6d6f1` | Note placeholder text | `8.19:1` |
| `--border-hairline` | `rgba(219, 228, 255, 0.22)` | Quiet dividers, chip borders | — |
| `--border-dashed` | `rgba(219, 228, 255, 0.32)` | Outcome placeholder and blank card border | — |
| `--sky-top` | `#090f21` | `meta[name="theme-color"]` sync in dark mode | `15.20:1` |
| `--sky-gradient` | `linear-gradient(178deg, #090f21 0%, #101832 45%, #172342 80%, #101832 100%)` | Fallback sky gradient for screens without custom photo | `12.35:1` – `15.20:1` |

### Indigo surface and optical tokens

| Token | Value | Usage |
| --- | --- | --- |
| `--capsule-lav-gradient` | `linear-gradient(125deg, rgba(135, 152, 237, 0.20), rgba(100, 153, 214, 0.10))` | Desk first-thought field (`backdrop-filter: blur(16px)`) |
| `--surface-glass` | `rgba(18, 31, 64, 0.72)` | Echo 3-column summary card, Atlas search bar (`backdrop-filter: blur(12px)`) |
| `--surface-pill-scrim` | `rgba(11, 22, 57, 0.67)` | Header icon buttons and Desk side-margin label pills over bright photography |
| `--shadow-text-indigo` | `0 1px 9px #0b1129` | Display headings over photography |
| `--shadow-nav-glow` | `0 0 5px #7af2ff` | Active bottom-dock icon glow on Indigo |
| `--echo-line` | `rgba(152, 190, 232, 0.42)` | Echo vertical timeline thread (`1 px`) |
| `--echo-node-border` | `#acdbff` | Default timeline diamond border (`7 × 7 px`, rotated `45deg`) |
| `--echo-anchor-fill` | `#ffdfaf` | Anchored timeline diamond fill (`border-color: #ffe7c9`, `box-shadow: 0 0 10px #ffd288`) |
| `--echo-anchor-bg` | `rgba(20, 29, 56, 0.82)` | Card Portrait Anchor Echo glass card fill (light theme: `rgba(200, 155, 75, 0.09)`) |
| `--echo-anchor-card-border` | `rgba(255, 218, 152, 0.32)` | Card Portrait Anchor Echo warm hairline border (light theme: `rgba(161, 118, 40, 0.28)`) |
| `--echo-outcome-rule` | `#75bddc` | Echo outcome left accent rule (`1 px`, `padding-left: 9px`) |
| `--echo-outcome-ink` | `#bcedf9` | Echo outcome text (`13.86:1` on `#101832`) |
| `--atlas-tab-bar` | `#ffe4ad` | Active Atlas tab underline (`2 px`, `50%` width, `box-shadow: 0 0 9px #ffcd8b`) |
| `--atlas-loupe-ring` | `rgba(173, 203, 245, 0.56)` | Symbol crop ring (`outline: 1px solid`, `outline-offset: 4px`) |

### Layout and geometry tokens

| Token | Value | Notes |
| --- | --- | --- |
| `--app-max-width` | `430px` | Canonical mobile shell width (`Q-03`; overrides prototype `450px`) |
| `--radius-card` | `7px` | Original card scan corners |
| `--radius-capsule` | `28px` (Desk thought on Indigo: `32px`; standard sheets/capsules: `18px`) | Keep card-thought capsule generous without clipping `AutosaveTextarea` |
| `--radius-control` | `22px` | Buttons, chips, search bar |
| `--radius-pill` | `999px` | Filter pills, icon chips |
| Minimum tap target | `44 × 44 px` | Mandatory (`Q-03`) |
| Minimum font size | `12 px` | Mandatory (`Q-03`; replaces prototype `11 px` side labels) |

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
| Desk card title (`h1`) | `--font-display` | Italic | `clamp(30px, 9cqw, 40px) / 1.02` (`7cqw` at `max-height: 740px`) | `0.01em` |
| Desk card subtitle (date · classical) | `--font-display` | Italic | `16px / 1.3` (`color: --accent-primary`) | `0` |
| Desk side-margin action label | `--font-sans` | Regular | `12px / 1.2` (`Q-03` floor) | `0.03em` |
| Desk first-thought heading (`h2`) | `--font-display` | Regular | `21px / 1.2` | `0` |
| Desk first-thought input | `--font-sans` | Regular | `17px / 1.4` (`≥16px` prevents iOS Safari focus zoom) | `0` |
| Echo / Atlas page title (`h1`) | `--font-display` | Italic | `44px–48px / 1` (`34px` at `≤375px`) | `-0.04em` |
| Echo summary card title / caption | `--font-display` / `--font-sans` | Regular | `16px` (`14px` at `≤365px`) / `12px` | `0` |
| Echo month heading | `--font-display` | Regular | `20px / 1.2` | `0` |
| Echo entry card name / date | `--font-sans` / `--font-mono` | Regular | `15px / 1.35` / `12px` (`white-space: nowrap`) | `0` |
| Echo entry question (or first thought if no question) | `--font-display` | Italic | `22px / 1.14` (`color: --capsule-lav-ink`) | `-0.02em` |
| Echo entry body / outcome | `--font-sans` | Regular | `15px / 1.38` / `14px / 1.38` | `0` |
| Atlas top tabs / section headings | `--font-display` | Regular (`italic` on active tab & `h2/h3`) | `18px` tabs / `24px` headings / `19px` symbol labels | `0` |
| Card Portrait title (`h1`) / section `h2` | `--font-display` | Italic | `clamp(25px, 7.6cqw, 33px) / 1.06` / `22px / 1.15` | `-0.015em` / `0` |
| Card Portrait entry headline | `--font-display` | Italic | `20px / 1.16` (`color: --capsule-lav-ink` on Indigo, `--ink-primary` on Paper) | `-0.015em` |
| Bottom navigation labels | `--font-sans` | Regular (`500` active) | `13px / 1.2` | `0` |

## 4. Baked Indigo color transfer (`#cool-film`)

The approved Indigo Desk photograph is produced by cropping the central Moth frame (`x=794, y=0, w=396, h=793`) from the 5-frame Moth study sheet and applying this exact 9-point piecewise-linear sRGB `feComponentTransfer` (`type="table"`) lookup table before WebP encoding:

| Channel | 9-point sRGB table values (`0/8` to `8/8`) |
| --- | --- |
| Red (`feFuncR`) | `0.028, 0.067, 0.167, 0.314, 0.460, 0.610, 0.745, 0.875, 1.000` |
| Green (`feFuncG`) | `0.060, 0.170, 0.284, 0.406, 0.533, 0.650, 0.766, 0.880, 1.000` |
| Blue (`feFuncB`) | `0.105, 0.216, 0.355, 0.485, 0.596, 0.690, 0.800, 0.896, 1.000` |

Baking this transfer into `apps/web/public/backgrounds/desk-moth-indigo.webp` maps the original `#1c091b` shadows directly to `#101832` (`--surface-canvas`) and eliminates runtime SVG filter overhead on mobile Safari.

### Baked Indigo prism grade (`portrait-prism-indigo.webp`)

The Card Portrait prism photograph (`832 × 1248`) uses a 5-point piecewise-linear sRGB LUT that lifts deep shadows to the `#101832` Indigo floor while capping crystal specular peaks at `~0.80` so white ivory hero text stays legible over the caustics:

| Channel | 5-point sRGB table values (`0/4` to `4/4`) |
| --- | --- |
| Red | `0.058, 0.190, 0.410, 0.620, 0.780` |
| Green | `0.090, 0.240, 0.450, 0.650, 0.800` |
| Blue | `0.192, 0.360, 0.560, 0.740, 0.860` |

## 5. Moth shimmer and Living Light specification (`DS-18`, `TS-08`)

### Logical coordinate system

- Scene dimensions: `390 × 800` logical units mapped linearly to the Canvas 2D backing buffer (`width = round(box.width * dpr)`, `height = round(box.height * dpr)`, `dpr = clamp(2, devicePixelRatio, 3)`).
- Composite mode on `<canvas class="winglight">`: CSS `mix-blend-mode: screen`, `pointer-events: none`, `aria-hidden="true"`, `z-index: -1`, height `100svh` (no prototype toolbar subtraction).
- PRNG: 32-bit LCG `seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0`, initial `seed = 17531`; bell-curve helper `norm() = rand() + rand() + rand() - 1.5`.

### Particle palette (9 sRGB colors)

`#fffffa`, `#ffefcc`, `#fffafa`, `#e5fcff`, `#a2efff`, `#ffbede`, `#dfceff`, `#ffe8a6`, `#9ffbdf`

### Wing masks (`Path2D` in `390 × 800` coordinates)

1. Lower-left wing:
   `M72 486 Q-6 423 6 389 Q23 286 42 318 Q78 369 72 486 M69 490 Q10 473 -20 431 L-15 565 Q35 548 69 490`
2. Mid-right wing:
   `M361 318 Q277 302 277 227 Q306 211 335 265 Q350 282 361 318 M361 319 Q322 303 292 332 Q292 371 324 375 Q349 376 361 319 M364 320 Q382 285 404 271 L400 340 Q375 370 354 372Z`
3. Upper-right wing:
   `M317 190 Q303 132 366 83 Q380 117 357 152 Q375 158 378 191 Q376 222 317 190`

Test membership with `ctx.isPointInPath(path, x * canvas.width / 390, y * canvas.height / 800)` after setting the transform `(canvas.width / 390, 0, 0, canvas.height / 800, 0, 0)`.

### Sampling regions, trails, and glints

- **5 pollen regions `[cx, cy, rx, ry]`:** `[42, 407, 45, 94]`, `[18, 502, 60, 65]`, `[324, 281, 55, 64]`, `[327, 345, 53, 35]`, `[356, 143, 41, 70]`.
- **5 exposure trail vectors `[x, y, dx, dy]`:** `[74, 487, 75, -82]`, `[323, 183, -99, -152]`, `[356, 320, -125, -89]`, `[26, 532, 83, -123]`, `[339, 354, -114, 69]`.
  - Heading exclusion box for trail flecks: reject points where `84 < px < 310` and `py < 208`.
- **11 main four-point glints `[x, y]`:** `[42, 369]`, `[21, 461]`, `[57, 444]`, `[15, 539]`, `[311, 252]`, `[341, 290]`, `[321, 360]`, `[370, 339]`, `[350, 109]`, `[340, 153]`, `[362, 192]`. Each active glint also spawns 8 satellite sparkles (`dx = norm() * 38`, `dy = norm() * 32`, `r = 1.6 + rand() * 4.2`).

| Parameter | `together` (default) | `trail` | `off` |
| --- | ---: | ---: | ---: |
| Pollen candidates per region (5 regions) | `445` | `55` | `0` |
| Trail flecks per vector (5 vectors) | `68` | `155` | `0` |
| Max trail stretch (`1 + rand()^3 * k`) | `2.75×` (`k = 1.75`) | `4.00×` (`k = 3.0`) | — |
| Main four-point glints (`glints` filter) | `11` (all) | `3` (`j % 4 === 0`) | `0` |
| Animated share (pollen / trail) | `13%` / `22%` | `13%` / `22%` | `0%` |
| Four-point glint core fill | `#fffbec` | `#fffbec` | — |

### Living Light parallax and prismatic sheen (`FR-06.12`)

- **Normalized input `(tx, ty) ∈ [-1, 1]`:**
  - Mouse pointer (when `pointerType === "mouse"`, inside `.app-shell`, no buttons pressed): `tx = clamp(2 * (clientX - rect.left) / rect.width - 1)`, `ty = clamp(2 * (clientY - rect.top) / rect.height - 1)`.
  - Device tilt (`DeviceOrientationEvent`, only when `backgroundDepth === true` and `window.isSecureContext`): rotate `(sin(gamma)*cos(beta), sin(beta))` by `screen.orientation.angle`, calibrate baseline `(h0, j0)` on first valid reading, then `tx = clamp((h - h0) * 4.3)`, `ty = clamp((j - j0) * 4.3)`.
  - Exponential smoothing per frame: `f = 1 - Math.exp(-dt * 8)` with `dt = Math.min(0.08, (t - stamp) / 1000)`.
- **Moving wing layer (`.moths i`):**
  - Renders the same `desk-moth-indigo.webp` background shifted by `transform: translate3d(calc(var(--dx) * 1.02%), calc(var(--dy) * 0.5%), 0)`.
  - Soft radial mask isolating the lit wings: `radial-gradient(ellipse 32% 28% at 6% 57%, black 58%, transparent), radial-gradient(ellipse 37% 37% at 94% 31%, black 60%, transparent)`.
- **Canvas depth layers (in `390 × 800` units):**
  - Stationary cached pollen layer shifts by `(x * 4, y * 4)`.
  - Animated pollen/trail flecks shift by `depth = 4`; four-point glints shift by `depth = 8 + r * 0.43`.
  - Angle-coupled shimmer gain: `side = s.x < 180 ? -1 : 1`, `gain = 0.42 + 0.85 * (0.5 + 0.5 * Math.cos(s.phase + side * x * 4.4 + y * 2.7))`.
- **Prismatic wing sheen (`light(t)`):**
  - Clips to each of the 3 wing `Path2D`s shifted by `(x * 4, y * 4)` with `globalCompositeOperation = "lighter"`.
  - Wing centers `[u, v]`: `[42, 459]` (rotation `-0.44 rad`, `sign = -1`), `[336, 316]` (`+0.55 rad`, `sign = 1`), `[346, 146]` (`+0.55 rad`, `sign = 1`).
  - Sweep offset: `p = x * sign + y * 0.4`, center `(u + p * 54, v + y * 28)`, 8-stop spectrum gradient (`-24..+24 px`, height `260 px`): `#ff609000`, `#ff647f`, `#ffc667`, `#fffaba`, `#62ffe9`, `#75aaff`, `#d194ff`, `#bc70ff00`.
  - Opacity: `0.04 + 0.35 * (0.5 + 0.5 * Math.cos(p * 3.3 + i * 2)) * Math.min(1, Math.hypot(x, y) * 1.5)`.
- **Frame cadence:** redraw at most every `30 ms` while active (`~33 fps`). On reduced motion, `backgroundDepth = false`, hidden tab, or leaving Desk, detach listeners, reset `--dx`/`--dy` to `0`, and draw a single static frame (unless `shimmerMode === "off"`).

## 6. Offline background asset pipeline (`apps/web/public/backgrounds/`)

Every section background ships as a single WebP file inside `apps/web/public/backgrounds/` so Workbox (`apps/web/vite.config.ts`) precaches it offline automatically:

| File | Section | Dimensions | Target budget | Framing rule |
| --- | --- | --- | ---: | --- |
| `desk-moth-indigo.webp` | Desk (`DS-18`) | `396 × 793` | `< 30 KB` (current `18.5 KB`) | `center top / 100% 100%` over `100svh` hero with `linear-gradient(transparent 62%, var(--surface-canvas) 99%)` |
| `echo-ripple-indigo.webp` | Echo (`DS-01`, `DS-08`) | `1080 × 720` | `< 40 KB` (current `24.2 KB`) | `cover` sharp header crop (`260 px` masked to `94–111 px`) + blurred lower depth layers |
| `atlas-fern-indigo.webp` | Atlas (`DS-01`, `DS-10`) | `860 × 1290` | `< 50 KB` (current `35.3 KB`) | Fixed viewport layer with `center top / cover no-repeat` (never `100% 100%`) + indigo gradient scrim |
| `portrait-prism-indigo.webp` | Card Portrait (`DS-01`, `DS-15`) | `832 × 1248` | `< 40 KB` (current `20.2 KB`) | Pure-CSS absolute upper stage (`540 px` tall, `center top / cover no-repeat`) scrolling away cleanly into `#101832` |
