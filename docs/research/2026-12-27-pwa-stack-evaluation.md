# Local-First PWA + Capacitor Stack Evaluation (`TS-06`)

| | |
| --- | --- |
| Date | 2026-12-27 |
| Scope | Candidate web stacks for Tarot Learn (`v1.0`–`v1.2`), matching local-first offline PWA, Capacitor native path, and Bun/oxlint/Playwright workflow |
| Status | Recommendation ready for owner decision (`TS-06`) |
| Related specs | [tech-spec.md](../tech-spec.md) (`TS-02`–`TS-07`) · [product-spec.md](../product-spec.md) (`Q-01`–`Q-03`) |

## 1. Key architectural difference from server-backed apps

Unlike server-rendered apps backed by PostgreSQL, Tarot Learn is **100% local-first with zero mandatory backend** (`X-02`, `TS-02`, `TS-03`):

- All runtime data lives on device in **IndexedDB (`Dexie.js`)**.
- All core screens must boot and work instantly **offline** (`Q-01`).
- **Capacitor** wraps a static build directory (`dist/` containing HTML, JS, CSS, and bundled starter WebP assets) inside a native iOS/Android WebView.
- Hosting the PWA requires only static files (free on Cloudflare Pages, GitHub Pages, or Netlify) with no production server or database operations.

Therefore, an SSR framework adds complexity without solving any problem in v1.

## 2. Stack candidates

| Criterion | Option 1: **Vite + React 19 + TanStack Router** *(Recommended)* | Option 2: SvelteKit (static adapter) | Option 3: TanStack Start (SPA/static mode) |
| --- | --- | --- | --- |
| **Static PWA + Capacitor fit** | Native fit: emits clean `dist/` static bundle; works seamlessly with `vite-plugin-pwa` and Capacitor. | Clean static adapter fit; small bundle size. | Possible in SPA mode, but brings SSR/server-function machinery that v1 does not use. |
| **Ecosystem alignment** | Identical React + TypeScript + Tailwind v4 + Bun + oxlint/oxfmt + Playwright muscle memory shared with Ursa-app / Tonaris. | Different component model and reactivity syntax; fewer shared patterns across repos. | Shares TanStack/React, but heavier config and faster-moving RC churn. |
| **Dexie.js reactive hooks** | Official `dexie-react-hooks` (`useLiveQuery`) is battle-tested and concise. | Works via `liveQuery` observables + Svelte stores. | Same React hooks, with extra hydration caveats to guard against. |
| **Testing & AI-agent ergonomics** | Best-in-class TypeScript + pure `src/lib/` unit tests via `bun test` + WebKit Playwright at `390 px`. | Good, but smaller AI-agent pattern base than React + Tailwind v4. | Good, but extra routing/server boilerplate slows small iterations. |

## 3. Recommended concrete stack (Option 1)

| Layer | Choice | Why |
| --- | --- | --- |
| **Runtime & package manager** | **Bun** (`1.4.5+`, already pinned in `.bun-version`) | Fast installs, native TypeScript unit runner (`bun test`), zero Node required for dev scripts. |
| **Build & UI** | **Vite + React 19 + TypeScript (latest)** | Fast HMR, static `dist/` output ready for PWA hosting and Capacitor WebView. |
| **Routing** | **TanStack Router** (client-side SPA, type-safe) | Clean 3-tab shell (`Desk`, `Echo`, `Atlas`) + card detail / modal routes with full type safety. |
| **Styling & primitives** | **Tailwind CSS v4** (`tokens.css` semantic tokens) + **Base UI** (headless sheets/dialogs/switches) | Enforces token discipline (`DS-11`) while giving accessible mobile bottom sheets and focus traps. |
| **Local database** | **Dexie.js** (`dexie` + `dexie-react-hooks`) | Approved in `TS-03`; clean IndexedDB schema versioning and live reactive queries. |
| **Media & backups** | **`browser-image-compression`** (WebP 900px q=0.8) + **`fflate`** (streaming/low-memory `.zip`) + **`sharp`** (dev-only RWS build script) | Meets `TS-04` and `TS-05`; `fflate` is ~5× smaller than `JSZip` and avoids iOS Safari RAM spikes on multi-deck exports. |
| **Bilingual i18n (RU / EN)** | Lightweight typed JSON dictionaries (`src/i18n/ru.json`, `en.json`) | Zero heavy i18n library overhead; compile-time key checking ensures RU and EN stay in parity (`X-06`, `TS-07`). |
| **PWA & Native shell** | **`vite-plugin-pwa`** (Workbox precache for app shell + 78 RWS WebP cards) + **Capacitor** (`@capacitor/core`, `@capacitor/ios`, `@capacitor/filesystem`, `@capacitor/camera` added when packaging native) | True offline installable PWA on Day 1; native iOS wrapper without rewriting UI or domain logic (`TS-02`). |
| **Quality gates** | **oxlint + oxfmt + `tsc --noEmit` + `bun test` + Playwright (WebKit `390 px`)** | Same fast, strict local + CI checks proven in Ursa-app and Tonaris. |

## 4. Proposed app folder boundary (once `TS-06` is approved)

```text
app/                      # Static PWA + Capacitor web client (or platform/)
  src/
    lib/                  # Pure, React-free domain logic + *.test.ts (Echo, Comic, Translator, Search, Backup)
    db/                   # Dexie schema, migrations, storage persistence helper, backup adapters
    data/                 # Waite–Smith 1909 classical RU/EN JSON + starter RWS symbol pins JSON
    i18n/                 # Typed ru.json & en.json dictionaries
    routes/               # Desk, Echo, Atlas, Card Portrait, Console
    components/           # Passe-partout, Lavender capsule, Bottom sheets, Pin overlay, Shelves
    styles/               # tokens.css + app.css
  public/decks/rws-1909/  # Processed WebP cards (~4–5 MB, generated via tooling script)
  e2e/                    # WebKit 390 px screen tests
```
