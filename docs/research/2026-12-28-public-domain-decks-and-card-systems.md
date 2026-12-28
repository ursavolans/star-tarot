# Public-Domain Decks and Card Systems: Marseille, Thoth, Lenormand, Oracles

| | |
| --- | --- |
| Date | 2026-12-28 |
| Scope | Rights and sources for built-in decks beyond Waite–Smith, and the differences between card systems that the app must respect |
| Status | Checked against Wikimedia Commons, BnF, and publisher pages. Not legal advice |
| Related specs | [product-spec.md](../product-spec.md) (`FR-06.1`, `FR-08`) · [design-spec.md](../design-spec.md) (`DS-21`) · [tech-spec.md](../tech-spec.md) (`TS-04`) |

## 1. Summary

| System | Built-in art possible | Source | Note |
| --- | --- | --- | --- |
| Marseille tarot | Yes | Jean Dodal, Lyon, printed 1701–1715, 78 cards | Public domain, scans by the BnF |
| Lenormand | Yes | *Petit Lenormand*, Geûens-Seaux, Bruges, 1895–1901, 36 cards | Public domain, scans by the BnF |
| Thoth tarot | **No** | The user's own photographed deck | Paintings are protected and actively claimed |
| Oracles | No common deck exists | The user's own photographed deck | Each oracle belongs to its author |

## 2. Marseille tarot

- **Chosen set:** [Category: Tarot de Marseille - Jean Dodal](https://commons.wikimedia.org/wiki/Category:Tarot_de_Marseille_-_Jean_Dodal). It holds all 78 cards as single files of about `838 × 1533 px`, marked public domain, with [gallica.bnf.fr](https://gallica.bnf.fr/) as the source. The names are regular: `M00`–`M21`, then `B`, `C`, `D`, `E` with `01`–`14` for batons, cups, coins, and swords.
- **Card back:** only a small picture exists (`214 × 385 px`). It looks soft at full size.
- **Rejected sets:** the restored deck by Yoav Ben-Dov is under CC BY 3.0 and only `293 × 567 px`. The BnF set of the Conver deck is spread over 132 files and is not complete. The colored Conver scans on Commons cover 26 cards.

## 3. Lenormand

- **Chosen set:** [Jeu de cartes divinatoire, dit "Petit Lenormand" (btv1b10529584r)](https://commons.wikimedia.org/wiki/Category:Jeu_de_cartes_divinatoire,_dit_%22Petit_Lenormand%22_-_estampe_-_btv1b10529584r). It has 74 files of about `1442 × 2131 px`: 36 cards, each followed by its back, and an instruction sheet.
- **What is printed on the cards:** the number, a playing card, the picture, its French name, and a short French meaning. The scans confirm the standard order from 1 (*Cavalier*) to 36 (*Croix*).
- **Not usable:** another BnF set with a similar title (`btv1b10522499m`) belongs to a different card system.

## 4. Thoth tarot

- The paintings are by Frieda Harris, [who died in 1962](https://en.wikipedia.org/wiki/Lady_Frieda_Harris). In the EU and the UK, protection lasts for the life of the author plus 70 years, so until the end of 2032.
- The deck was [first published in 1969](https://en.wikipedia.org/wiki/Thoth_Tarot). Ordo Templi Orientis claims the copyright and [has gone to court over it](https://www.lashtal.com/thoth-tarot-copyright-litigation/). A [2023 booklet of the publisher AGM](https://www.scribd.com/document/852179703/The-THOTH-TAROT-AGM-2023-booklet) carries the notice "© 1944, 2023 Ordo Templi Orientis".
- **Result:** the app must not ship this art, and it must not ship Aleister Crowley's text. Card names and their order are facts and can be used. A user may photograph their own deck for private use on their own device (`X-03`).
- **Getting a licence (checked 2026-12-28).** No public price list, form, or terms for app use were found.
  - The rights holder is Ordo Templi Orientis. It licensed the printed deck to AGMüller, now part of Königsfurt-Urania, and separately to U.S. Games Systems ([LAShTAL](https://www.lashtal.com/thoth-tarot-copyright-litigation/), an older page read only in part through search).
  - The official site gives one general contact, the [Secretary General](https://oto.org/), and no page about image permissions.
  - U.S. Games is reported to have a strict agreement with one site for online readings with its decks, so a third party is unlikely to get one ([Tarot Association](https://tarotassociation.net/?p=1608), an opinion that does not name Thoth).
  - A Thoth app in a store is not proof of a licence: the [terms of one such app](https://yasenapp.com/tarotadviser/terms/) say it is not affiliated with the publishers and name no licence.

## 5. Terms of the BnF

- The BnF lets anyone reuse its scans of public-domain works for free in a **non-commercial** project, if the source is named.
- **Commercial reuse needs a paid licence** ([BnF terms](https://www.bnf.fr/fr/faire-une-utilisation-commerciale-dune-reproduction)). Wikimedia Commons marks the same files as public domain, because it treats a faithful scan of a flat public-domain work as carrying no new rights.
- **For this app:** it is non-commercial and must show "BnF / Gallica" next to both decks. If the app ever becomes paid, this has to be decided again.

## 6. What differs between the systems

| | Waite–Smith | Marseille | Thoth |
| --- | --- | --- | --- |
| Card VIII | Strength | Justice | Adjustment |
| Card XI | Justice | Strength | Lust |
| The Fool | 0 | no number | 0 |
| Card XIII | Death | has no printed name | Death |
| Other names | — | The Juggler, The Popess, The Pope, The Lover, The House of God | The Magus, Fortune, Art, The Aeon, The Universe |
| Court | Page, Knight, Queen, King | Valet, Cavalier, Queen, King | Princess, Prince, Queen, Knight |
| Suits | Wands, Cups, Swords, Pentacles | Batons, Cups, Swords, Coins | Wands, Cups, Swords, Disks |
| Numbered cards | Scenes | Suit signs, no scenes | Abstract, each with a title such as *Dominion* |

- **Lenormand** has 36 numbered cards with one image and a short meaning each. It has no suits of its own, no Major Arcana, and usually no reversed cards.
- **Oracles** have no shared structure. The number of cards, their names, and their meanings are set by the author of each deck.

## 7. Effect on the product

- The kind of deck decides names, numbering, and the classical reference (`FR-08.1`). A single table of names for every tarot deck would be wrong for Marseille and Thoth.
- The 78 places can be shared, so Echo can compare one archetype in three tarot systems (`FR-08.8`).
- The app writes its own short references. It copies nothing from paid books or from the texts of living publishers.
