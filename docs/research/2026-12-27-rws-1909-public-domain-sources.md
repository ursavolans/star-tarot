# Public-Domain Starter Deck Sources (Waite–Smith 1909)

| | |
| --- | --- |
| Date | 2026-12-27 |
| Scope | Legal verification, high-resolution public-domain sources, naming hygiene, and Sharp asset-prep implications for the starter Tarot deck |
| Status | Verified against Wikimedia Commons API |
| Related specs | [product-spec.md](../product-spec.md) (`FR-06.1`) · [tech-spec.md](../tech-spec.md) (`TS-04`) |

## 1. Public-domain and trademark hygiene

- **Worldwide Public Domain artwork:** The original 1909 Tarot deck illustrated by **Pamela Colman Smith** (d. 1951) under the direction of **Arthur Edward Waite** (d. 1942) and first published in London by William Rider & Son in December 1909 is in the public domain:
  - **United States:** published in 1909/1910 (pre-1931 works are public domain).
  - **UK / EU (life + 70 years):** entered the public domain on **1 January 2022** (70 years after Pamela Colman Smith's death in 1951).
- **What to avoid:**
  1. **Modern recolorings (1971+):** U.S. Games Systems claims rights over its 1971 recolored printings, modern borders, and blue-plaid card back. Use **only authentic 1909/1910 first-printing ("Pam A" / "Roses & Lilies") scans**.
  2. **Trademarked deck name:** U.S. Games maintains trademark claims on the string *"Rider-Waite"*. In the app UI, repository docs, and future App Store metadata, refer to the built-in deck as **Waite–Smith 1909** (or **Smith–Waite 1909**; RU: **«Классика 1909 (Уэйт–Смит)»**).

## 2. Verified source sets on Wikimedia Commons

Queried via the Wikimedia Commons MediaWiki API on 2026-12-27:

| Collection | Contents | Typical resolution | Naming consistency | License & provenance | Recommendation |
| --- | --- | --- | --- | --- | --- |
| **[Category:Rider-Waite tarot deck (Roses & Lilies)](https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_(Roses_%26_Lilies))** | **80 files**: all 78 cards + authentic 1909 *Roses & Lilies* card back (cropped & full) | `~825 × 1430 px` (JPEG, ~250–300 KB raw) | Uniform (`File:RWS1909 - 00 Fool.jpeg` … `File:RWS1909 - Wands 14.jpeg`) | Public domain (`DateTimeOriginal: 1909`, original *Roses & Lilies* "Pam A" first printing) | **Primary choice** — complete, uniform, warm authentic 1909 palette, includes card back |
| **[Category:Rider-Waite tarot deck](https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck)** (`File:00 Fool.png` set) | 78+ files (mixed community sets) | `~804 × 1363 px` (PNG, ~500–860 KB raw) | Mixed across multiple uploaders | Public domain (`DateTimeOriginal: 1909`, anonymous scan upload) | Backup option; provenance less documented than *Roses & Lilies* |
| **[Category:Rider-Waite tarot deck](https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck)** (`File:RWS Tarot 09 Hermit.jpg` Pam-A subset) | Partial / mixed filenames | `~1123 × 1920 px` (JPEG) | Mixed (`RWS Tarot NN ...`) | Public domain (`DateTimeOriginal: 1910`, Pam-A) | Useful if ultra-high zoom is later needed for individual Major Arcana |

## 3. Practical asset-pipeline findings (`TS-04`)

1. **Aspect ratio catch (`~1:1.73` vs. `2:3`):** Authentic 1909 Waite–Smith cards measure roughly `825 × 1430 px` (`aspect ratio ≈ 0.577`, close to `4:7`), which is noticeably taller than `2:3` (`0.667`).
   - Hard center-cropping to `2:3` would cut off ~13% of vertical artwork, slicing into Pamela Colman Smith's bottom hand-lettered titles and top borders.
   - **Recommended Sharp pipeline:** resize to `height = 900 px` preserving the authentic aspect ratio (`~520 × 900 px`, `fit: "inside"` / no destructive crop), encode to **WebP** (`quality: 80–82`), and let the UI **passe-partout frame** (`DS-02`) absorb natural aspect variations across RWS, Marseille, Thoth, and indie decks cleanly.
2. **Bundle weight:** At `~520 × 900 px` WebP (q=80), each card weighs roughly **45–65 KB**, putting all 78 cards + the 1909 *Roses & Lilies* card back at **~4.0–5.0 MB** — right inside the `~5 MB` target (`TS-04`) and safe for Workbox offline precaching.
3. **Reproducible fetch script:** When implementation starts, a dev-only script in `tooling/` can download the 78 + 1 files directly from Wikimedia Commons by explicit filename manifest, verify checksums, run Sharp, and write canonical files (`major_00_fool.webp`, `cups_03.webp`, `card_back.webp`) into app public assets without committing raw high-res JPEGs.
