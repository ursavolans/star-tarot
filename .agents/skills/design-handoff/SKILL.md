---
name: design-handoff
description: Capture visual design parameters, tokens, assets, DOM hooks, copy deltas, and verification gates early during prototyping and immediately upon owner approval so mockups transfer cleanly into production code without drift. Use whenever designing a screen, iterating on a visual prototype, approving a visual direction, or preparing a mockup for implementation in Star Tarot.
---

# Design Handoff & Early Parameter Capture

Use this workflow for every visual exploration, screen mockup, and design approval in Star Tarot so no styling detail, DOM change, copy tweak, or asset rule stays hidden inside local prototype bundles.

## Phase 1 — Build prototypes under production constraints

Start every local prototype (`local/` or `docs/drafts/`) on the real app guardrails so what the owner approves can actually ship:

1. **Use real fonts (`DS-11`).** Load the bundled `@fontsource` fonts from `packages/ui/src/styles/fonts.css`. Never silently fall back to system `Georgia` or `Arial` during a mockup unless the owner is explicitly testing a typeface change. If an italic style is used, confirm the typeface ships a true Cyrillic + Latin italic weight.
2. **Use real shell dimensions (`Q-03`).** Keep shell max-width at `430 px` (`--app-max-width`), minimum font size at `12 px`, and minimum interactive tap targets at `44 × 44 px`.
3. **Isolate study toolbars.** Keep prototype switchers outside the screen layout height. Never bake `calc(100svh - 44px)` or toolbar offsets into screen positioning rules.
4. **Never hide app changes inside compiled bundles.** If a mockup requires new CSS hooks, component changes, copy edits, or settings toggles, list every single delta immediately in your working notes (and never rely on post-build HTML string `.replace()` patches as undocumented truth).
5. **Check key states before asking for final approval:**
   - widths `320 px`, `390 px`, `430 px` with `0 px` horizontal overflow;
   - both locales (`ru` and `en`) and long card/shelf names;
   - populated, empty, scrolled, and `prefers-reduced-motion: reduce` states;
   - contrast `≥ 4.5:1` over the brightest photographic highlight (`Q-03`, `DS-19`);
   - unchanged card artwork pixels (`X-01`).

## Phase 2 — Capture immediately upon owner approval

As soon as the owner approves (or provisionally accepts) a screen, palette, background, or effect, run all seven steps in order before moving to the next screen:

### 1. Prepare production-ready assets (`apps/web/public/backgrounds/`)
- Verify provenance: only project-generated or verified public-domain images may enter git (`AGENTS.md` local-only boundary).
- Export a single clean frame per section (never stitched multi-panel sheets).
- Pre-bake static color transfers / LUTs into the exported image when possible instead of relying on runtime SVG filters over pseudo-elements.
- Encode as `.webp` sized for 2× mobile screens (`~20–80 KB` target) so Workbox (`apps/web/vite.config.ts`) precaches it offline automatically (`Q-01`).
- Frame backgrounds with `background-size: cover` (or calibrated ratio-matched bounds) — never distort proportions with `100% 100%` on arbitrary viewport heights.

### 2. Record exact tokens and rendering math (`docs/design-system.md`)
- Reconcile all colors into the unified theme table (`[data-theme="paper"]` / `[data-theme="cosmos"]`). Do not leave conflicting per-screen overrides of global tokens (`--ink-muted`, `--surface-mat`, `--border-hairline`).
- Keep every token tested by `packages/ui/src/tokens.test.ts` strictly in `#rrggbb` or `rgba(r, g, b, a)` format (never 8-digit hex, `color-mix()`, or `linear-gradient()` in contrast-tested variables). Put gradients and decorative strokes in separate material tokens.
- Verify every foreground/surface pair achieves `≥ 4.5:1` WCAG AA contrast.
- For Canvas, shader, SVG filter, or parallax effects, record **every** exact constant: logical coordinate space, PRNG seed, `Path2D` / coordinate arrays, color arrays, frame interval (`ms`), damping/easing formulas, reduced-motion fallback, and listener teardown rules.

### 3. Record the screen transfer contract (`docs/design-reference.md`)
Add or update the screen's entry in the coverage status table and append a complete blueprint using the template below:

```markdown
## N. <Screen Name> (`data-page="<page>"`) — <Approved | Provisionally accepted>

### Background and framing (`cosmos` / Indigo)
- Asset path (`apps/web/public/backgrounds/<file>.webp`), dimensions, `background-size` / `background-position`, gradient scrims, and scroll/sticky behavior.
- Performance note (live blur vs pre-baked fallback on mobile Safari).

### Vertical geometry and typography
- Header height, main spacing, card/media sizing, and typography roles mapped to `docs/design-system.md` (all text `≥ 12 px`, all tap targets `≥ 44 px`).

### Semantic DOM hooks and component deltas
- Exact attributes/classes to add in `apps/web/src/components/...` (always use explicit JSX classes/props; forbid fragile selectors like `:not(:has(...))`).
- Action placement and deduplication check (confirm no control is duplicated across margins and lower lists).

### Settings persistence and i18n copy deltas
- Any new user setting with its `AppSettingsSchema` field name, Zod type, and default value (never raw `localStorage` for user preferences that belong in backups).
- Table of every new or changed copy key in `apps/web/src/i18n/ru.json` and `en.json` (plus `packages/domain` label updates if any).

### Light theme (`paper`) and edge states
- Confirm what stays identical and what adapts in Warm Film Paper (`DS-19`).
- List tested vs open edge states (empty, long text, search, non-tarot deck, `en` locale, reduced motion).
```

### 4. Sync authoritative specs (`docs/`)
Keep one owner per fact (`AGENTS.md`, `plain-writing`):
- `docs/product-spec.md` — add or update `FR-NN.M` first whenever user-visible behavior or settings change, plus change-log entry.
- `docs/design-spec.md` — record the high-level `DS-NN` visual decision with approval date and change-log entry (do not duplicate raw CSS tables here; link to `design-system.md` / `design-reference.md`).
- `docs/tech-spec.md` — update `TS-NN` for new storage/schema fields, asset pipelines, or rendering constraints, plus change-log entry.
- `docs/archive/retired-specs.md` — move superseded visual directions out of active specs.

### 5. Mark open items explicitly
- Never silently hardcode an unapproved default (theme default, effect default, missing light-theme art, untested empty state). Mark each unresolved decision `Open` in both `docs/design-spec.md` and `docs/design-reference.md`.

### 6. Respect the public-safe boundary
- Never link from `docs/` to `local/`, `docs/drafts/`, or `docs/references/`.
- Never include local machine paths, personal journal data, or copyrighted reference screenshots in tracked files.

### 7. Run the repository verification gate
Run `bun run check:ci` after updating docs and assets. Fix every formatting, link, layout, contrast, or OpenSpec issue before finishing.

## Red-flag checklist (self-audit before reporting done)

Stop and fix if any answer below is "yes":
- [ ] Did the prototype render a different font family than `DS-11`?
- [ ] Are any colors, blur values, LUT tables, Canvas coordinates, or animation intervals present only in `local/` HTML/JS and missing from `docs/design-system.md`?
- [ ] Are any DOM classes, copy edits, or Console toggles patched only into a compiled prototype bundle and missing from `docs/design-reference.md`?
- [ ] Are any controls duplicated on the same screen after moving an action to a new location?
- [ ] Is any text smaller than `12 px`, any tap target smaller than `44 px`, or shell width different from `430 px`?
- [ ] Are background images raw multi-MB PNGs/JPGs, multi-panel collages, or stretched with `100% 100%`?
- [ ] Will any proposed token break `packages/ui/src/tokens.test.ts` (`#rrggbb` / `rgba()` / `≥ 4.5:1`)?
- [ ] Did you forget to check `en` locale, empty state, or `paper` light theme?
