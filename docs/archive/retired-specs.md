# Retired Specifications

Archive for superseded decisions, retired product directions, and historical context removed from active specs in `docs/`.

Contributors and agents should skip this file unless a task explicitly asks for historical context.

## Retired entries

### 2026-12-28 — `browser-image-compression` and Console as the home of deck tools

- **Superseded photo compression library (2026-12-27):** `TS-04` named `browser-image-compression` for custom deck photos. Replaced on `2026-12-28` in [tech-spec.md](../tech-spec.md) by one canvas step that crops, straightens, and compresses, because the library would encode the same photo a second time.
- **Superseded placement (2026-12-27, proposed):** `DS-17` put the Deck Name Translator and Batch Import inside Console, and `DS-14` put a `Photo (opt.)` pill in the card picker. Replaced on `2026-12-28` in [design-spec.md](../design-spec.md) by the deck page and the blank card (`DS-20`).

### 2026-12-28 — Superseded single-user framing (`D1`) and initial `v1.1` / `v1.2` delivery phasing

- **Superseded `D1` framing (2026-12-27):** Originally framed strictly as a personal tool for one user without defining a staged path to outside users. Replaced on `2026-12-28` in [product-spec.md](../product-spec.md) by the four-stage validation ladder (`Level 0` personal daily tool → `Level 1` closed beta of 5–15 learners → `Level 2` public local-first indie PWA → `Level 3` optional Capacitor release only on proven demand).
- **Superseded `v1.1` / `v1.2` sequencing (2026-12-27):** Originally grouped Practice: Comic, Feeling Shelves, and RWS Symbol Dictionary in `v1.1` while deferring all private custom-deck workflows to `v1.2`. Replaced on `2026-12-28` in [product-spec.md](../product-spec.md) so `v1.1` pairs Symbol Dictionary (`FR-03`), progressive one-card custom deck capture (`FR-06.9`), and grounded Practice: Comic (`FR-04`), while Feeling Shelves (`FR-05`) and 78+ batch import / translator UI / full media archive follow in `v1.2`.
