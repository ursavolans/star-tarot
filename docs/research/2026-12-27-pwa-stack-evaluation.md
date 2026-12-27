# Local-First PWA + Capacitor Stack Evaluation (`TS-06`)

| | |
| --- | --- |
| Date | 2026-12-27 |
| Scope | Candidate web stacks for Tarot Learn (`v1.0`–`v1.2`), aligned with `zunh-dev/tonaris` engineering patterns and local-first PWA + Capacitor requirements |
| Status | Recommendation ready for owner decision (`TS-06`) |
| Related specs | [tech-spec.md](../tech-spec.md) (`TS-02`–`TS-07`) · [product-spec.md](../product-spec.md) (`Q-01`–`Q-03`) |

## 1. Key architectural difference from server-backed apps

Unlike server-rendered apps backed by PostgreSQL (such as `zunh-dev/tonaris` or `Ursa-app`), Tarot Learn is **100% local-first with zero mandatory backend** (`X-02`, `TS-02`, `TS-03`):

- All runtime data lives on device in **IndexedDB (`Dexie.js`)**.
- All core screens must boot and work instantly **offline** (`Q-01`).
- **Capacitor** wraps a static build directory (`dist/` containing HTML, JS, CSS, and bundled starter WebP assets) inside a native iOS/Android WebView.
- Hosting the PWA requires only static files (free on Cloudflare Pages, GitHub Pages, or Netlify) with no production server or database operations.

Therefore, we can adopt the **exact client, UI, validation, search, zip, and quality-gate stack proven in `zunh-dev/tonaris`** while dropping the SSR/API/Postgres layer that v1 does not need.

## 2. Stack candidates

| Criterion | Option 1: **`zunh-dev/tonaris` static PWA slice — Vite 8 + React 19 + TanStack Router** *(Recommended)* | Option 2: SvelteKit (static adapter) | Option 3: TanStack Start (SPA/static mode) |
| --- | --- | --- | --- |
| **Static PWA + Capacitor fit** | Native fit: emits clean `dist/` static bundle; works cleanly with `vite-plugin-pwa` and Capacitor. | Clean static adapter fit; small bundle size. | Possible in SPA mode, but brings SSR/server-function machinery that v1 does not use. |
| **Alignment with `zunh-dev/tonaris` & `Ursa-app`** | 100% aligned: Bun, TypeScript 7, Vite 8, React 19, TanStack Router, Tailwind v4, Base UI + shadcn v4, Zod 4, `fflate`, `minisearch`, `oxlint`/`oxfmt`, Playwright + `axe-core`. | Different component model and reactivity syntax; fewer shared patterns across repos. | Shares TanStack/React, but heavier config and unnecessary server boilerplate for a static local-first app. |
| **Dexie.js reactive hooks** | Official `dexie-react-hooks` (`useLiveQuery`) is battle-tested and concise. | Works via `liveQuery` observables + Svelte stores. | Same React hooks, with extra hydration caveats. |
| **Testing & AI-agent ergonomics** | Best-in-class TypeScript 7 + pure `packages/domain` unit tests via `bun test` + WebKit/iPhone Playwright at `390 px`. | Good, but smaller shared pattern base across the owner's repos. | Good, but slower setup and more config surface. |

## 3. Recommended concrete stack (Option 1 — `zunh-dev/tonaris` PWA slice)

| Layer | Choice | Why |
| --- | --- | --- |
| **Runtime & package manager** | **Bun** (`1.4.5+` / `1.5`, pinned in `.bun-version`) | Sole runtime (`bun --bun`), native `bun test`, isolated workspaces, zero Node needed. |
| **Language & compiler** | **TypeScript 7** (native `tsc --noEmit`) | Same fast native typecheck used in `zunh-dev/tonaris`. |
| **Build & UI** | **Vite 8 + React 19 + `@vitejs/plugin-react`** | Fast HMR, static `dist/` output ready for PWA hosting and Capacitor WebView. |
| **Routing** | **TanStack Router** (client-side SPA, type-safe) | Clean 3-tab Option B shell (`Desk`, `Echo`, `Atlas`) + Card Portrait / Console routes with full type safety. |
| **Styling & primitives** | **Tailwind CSS v4 (`@tailwindcss/vite`)** + semantic `tokens.css` + **`@base-ui/react`** + **shadcn v4** + **`lucide-react`** + **`@fontsource`** (self-hosted offline fonts) | Identical design-system stack to `zunh-dev/tonaris`; self-hosted fonts guarantee 100% offline rendering (`Q-01`). |
| **Validation & schemas** | **Zod 4** | Validates `Classical ↗` JSON, backup `data.json` import/export, and Deck Name Translator payloads cleanly. |
| **Local database** | **Dexie.js** (`dexie` + `dexie-react-hooks`) | Approved in `TS-03`; clean IndexedDB schema versioning and live reactive queries. |
| **Search** | **`minisearch`** (also used in `zunh-dev/tonaris`) | Fast offline fuzzy search across RU classical names, EN classical names, and custom indie deck titles (`FR-01.2`, `FR-06.7`). |
| **Media & backups** | **`browser-image-compression`** (WebP 900px q=0.8) + **`fflate`** (streaming `.zip`, also used in `zunh-dev/tonaris`) + **`sharp`** (dev-only Waite–Smith 1909 asset script) | Meets `TS-04` and `TS-05`; `fflate` is ~5× smaller than `JSZip` and avoids iOS Safari RAM spikes on multi-deck exports. |
| **Bilingual i18n (RU / EN)** | Typed JSON dictionaries (`ru.json`, `en.json`) | Compile-time key parity between Russian and English with zero runtime bloat (`X-06`, `TS-07`). |
| **PWA & Native shell** | **`vite-plugin-pwa`** (Workbox precache for app shell + 78 Waite–Smith WebPs) + **Capacitor** (`@capacitor/core`, `@capacitor/ios`, `@capacitor/filesystem`, `@capacitor/camera` when packaging native) | True offline installable PWA on Day 1; clean native path without rewriting UI or domain logic (`TS-02`). |
| **Quality gates** | **`oxlint` + `oxlint-tsgolint` (type-aware) + `oxfmt` + `tsc --noEmit` + `bun test` + Playwright (`webkit` / `iphone` `390 px` + `@axe-core/playwright`) + `taze`** | Direct match to `zunh-dev/tonaris` CI and pre-push discipline. |

## 4. Proposed Bun workspace layout (once `TS-06` is approved)

Following `zunh-dev/tonaris`'s clean layering (`TS-02` in Tonaris):

```text
packages/
  domain/                 # Pure, framework-free logic + *.test.ts (Echo, Comic, Translator, Search, Backup, Zod schemas)
  ui/                     # Semantic tokens.css, Base UI / shadcn primitives, Passe-partout, Lavender capsule, Sheets
apps/
  web/                    # Vite 8 + React 19 + TanStack Router + Dexie + vite-plugin-pwa + Capacitor config
    public/decks/rws-1909/  # Processed Waite–Smith 1909 WebP cards (~4–5 MB, generated via tooling script)
    e2e/                  # Playwright WebKit / iPhone 390 px + axe-core tests
tooling/                  # Repo hygiene, OpenSpec checks, Waite–Smith 1909 Sharp asset-prep script
```

Layering rule: `packages/domain` imports zero React, DOM, IndexedDB, or Node/Bun APIs so every Echo/Translator/Backup rule stays trivially unit-testable and portable if a native SwiftUI client is ever considered later.
