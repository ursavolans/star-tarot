# Research and Feasibility Spikes

This directory holds dated, public-safe research reports and technical feasibility spikes for Star Tarot.

## Rules

- **Naming:** `YYYY-MM-DD-<short-topic>.md` (for example, `2026-12-27-competitor-landscape.md`).
- **Index:** Add every new report to the table below in the same commit.
- **Public-safe:** Keep reports factual, structured, and properly cited. Reference images, app screenshots, private user interviews, personal data, and raw drafts stay strictly on the local disk in gitignored `local/`, `docs/drafts/`, and `docs/references/` — never commit them to git, even after publishing.
- **Not a live spec:** Research informs decisions, but does not override specifications. Once the owner approves a direction from a report, record the decision in [product-spec.md](../product-spec.md), [design-spec.md](../design-spec.md), or [tech-spec.md](../tech-spec.md).

## Reports

| Date | Report | Scope | Status |
| --- | --- | --- | --- |
| 2026-12-27 | [Competitor landscape and product positioning](2026-12-27-competitor-landscape.md) | Tarot learning/journaling apps, AI bots, Notion templates, and positioning takeaways | Baseline synthesis |
| 2026-12-27 | [Public-domain starter deck sources (Waite–Smith 1909)](2026-12-27-rws-1909-public-domain-sources.md) | Verified Wikimedia Commons 1909 *Roses & Lilies* scans, copyright/trademark hygiene, and Sharp aspect-ratio findings | Verified |
| 2026-12-27 | [Local-first PWA + Capacitor stack evaluation](2026-12-27-pwa-stack-evaluation.md) | Stack comparison and recommendation for `TS-06` (Vite + React 19 + TanStack Router + Dexie + Tailwind v4 + fflate) | Approved as `TS-06` (2026-12-27) |
| 2026-12-27 | [Pedagogy, indie-deck workflows, and first-product strategy](2026-12-27-pedagogy-indie-decks-and-product-strategy.md) | VTS visual pedagogy, question craft, grounded triplet synthesis, progressive indie-deck capture, cold-start retention, PWA vs. Capacitor ladder, and validation hypotheses (`H1`–`H6`) | Decisions captured (2026-12-28) |
| 2026-12-28 | [Public-domain decks and card systems](2026-12-28-public-domain-decks-and-card-systems.md) | Rights and sources for Marseille (Jean Dodal) and Petit Lenormand scans, why Thoth art cannot be built in, BnF terms, and the differences between card systems | Decisions captured (2026-12-28) |
| 2026-12-28 | [Film emulation for photographic backgrounds](2026-12-28-film-emulation.md) | Film profiling, color transforms, grain, optical effects and transfer tests for Moth | Research and proposed workflow |
