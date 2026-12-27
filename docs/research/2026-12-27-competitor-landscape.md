# Competitor Landscape and Market Gaps

| | |
| --- | --- |
| Date | 2026-12-27 |
| Scope | English-language Tarot learning/journaling market, user complaints, personal-meaning journals, and open niches |
| Status | Synthesis of discovery research notes |
| Related specs | [product-spec.md](../product-spec.md) · [design-spec.md](../design-spec.md) · [tech-spec.md](../tech-spec.md) |

## 1. Summary

The English-language Tarot app market is crowded yet homogeneous: most apps replicate flashcard lessons, encyclopedic reference text, and generic AI readings. Across app store reviews and Reddit communities (`r/tarot`, `r/SecularTarot`), learners repeatedly report AI fatigue, keyword memorization that fails at multi-card synthesis, RWS-only bias, paywalls, and clunky custom-deck workflows. Many experienced learners fall back to Notion, Day One, spreadsheets, or paper notebooks because no dedicated app combines a tactile visual frame around external cards with personal meanings, cross-time recurrence tracking, and offline privacy.

## 2. Observed market facts

### 2.1 Major learning and reference apps

| Product | Platforms | Learning approach | Pricing / monetization | Key gaps |
| --- | --- | --- | --- | --- |
| **Labyrinthos** | iOS, Android, Web | Short lessons, keyword flashcards, quizzes, avatar gamification, journal, card stats, physical-deck logging. | Free core (no ads); physical deck sales, AI reading credit packs (from $0.99 / 33 credits), premium subscription ($9.99). | Monetization steers toward decks/credits; structured pedagogy weakens after Major Arcana; confusing navigation and purchase bugs reported. |
| **Biddy Tarot** | Web | Free online card encyclopedia + paid video courses, workbooks, and meditations. | Free reference; flagship course *Read Tarot with Confidence* at $297 one-time (or $49/week). | Encyclopedic text overload; high-ticket course model rather than lightweight daily practice. |
| **Galaxy Tarot** | Android (limited iOS) | No lessons or quizzes; deep RWS encyclopedia plus rare cross-card search by shared symbols, elements, numbers, and zodiac. | Free with ads; paid Pro upgrade (more spreads, extended journal, personal notes per card). | Text-heavy, old-school UI; ads in free tier. |
| **TarotLingo** | iOS, Android | "Duolingo for Tarot": interactive lessons and quizzes on meanings, keywords, combinations, and numerology. | Freemium; subscriptions around €5.99–€9.99/week or €34.99–€44.99/year (~$30/year cited in Google Play reviews). | Rote memorization focus rather than lived personal reflection. |
| **Toe Bean Tarot** | Android | Structured course (98 sections), spaced repetition, AI whole-spread synthesis, and camera recognition of physical spreads. | $7.99/month (2-week free trial). | Subscription-only; Android-only; relies on AI for narrative synthesis. |
| **Tarot Simple** | iOS | Smith-Waite reference, badge challenges, journal, and "interpret first, then check reference or AI" flow. | Free with ads; ad removal from $1.99; AI packs/unlimited from $9.99 to $59.99. | Ad-supported base and paid AI tiers. |
| **Fool's Dog** | iOS, Android | No AI; full author companion books for 80+ real published decks, reference, and journal. | Free sampler; individual decks $2.99–$3.99 one-time each. | Outdated, clunky UX. |
| **Astra Trainer** | Web / App | Structured quiz courses across 5 modalities (Tarot, astrology, runes, numerology, Kabbalah). | Freemium + subscription. | Quiz-driven; spreads thin across 5 disciplines. |
| **AI bots & PWAs** (aimag.me, Elvi, TripodTerra) | Web / Chat | Automated AI reading generation for entered spreads. | Varies (freemium / credits). | "Rents someone else's voice" instead of developing the learner's own eye. |

### 2.2 Personal-meaning journals and workarounds

Dedicated journals that let users define their own meanings remain fragmented, with no clear standard:

| Tool | Platform / model | Notable capabilities | Friction |
| --- | --- | --- | --- |
| **Lunaria Journal: Tarot Diary** | iOS (late 2026) | Journal, mixing multiple decks in one spread, custom meanings and tags. | Platform-limited (iOS). |
| **Enchanted Table** | Web (indie) | Open virtual table with no AI or ads; custom deck upload and editable card descriptions. | Table-centric rather than structured visual study. |
| **Tarot Meditation** | iOS ($2.99) | Custom deck uploads and user-defined meanings. | Platform-limited (iOS). |
| **Tarot Journal / TarotLab** | Mobile | Offline support and custom decks. | Tedious manual import across 78 cards; utilitarian UI. |
| **Orphalese Tarot** | Windows (from $29.99) | Desktop software long used on `r/SecularTarot` for personal meaning libraries. | Windows desktop only; dated interface. |
| **Arcana: Tarot Journal** | iOS (free) | Local offline journal with no AI, accounts, or ads; reflection-focused. | No visual symbol layers or synthesis exercises. |
| **Notion / Day One / Sheets / Paper** | Cross-platform | Flexible card tags, search, encryption, and linking past spreads to personal takeaways. | Requires manual database setup; lacks a tactile passe-partout frame or visual symbol overlays on card art. |

### 2.3 Recurring user complaints

Observed across store reviews and Reddit threads (`r/tarot`, `r/SecularTarot`):

1. **AI fatigue and generic self-help prose.** Users describe AI readings as overly sweet, vague, and disconnected, and report that virtual shuffling often feels rigged rather than random.
2. **Keyword memorization fails at synthesis.** Apps give isolated paragraphs per card and weaken after the Major Arcana, leaving learners unable to weave 2–3 cards into one story.
3. **Strong RWS-only bias.** Learners using Tarot de Marseille or Thoth decks find most existing apps unhelpful.
4. **Paywalls, limits, and purchase bugs.** Aggressive ads, free-tier journal caps (such as 100 entries), and broken credit purchases erode trust.
5. **Dated or confusing UX.** Established tools suffer either from cluttered navigation or clunky legacy interfaces.

## 3. Hypotheses: open niches for a solo developer

*Note: items below are discovery hypotheses, not locked product requirements. Approved directions are recorded in [product-spec.md](../product-spec.md).*

1. **Personal Tarot Knowledge Base ("personal wiki") over textbook.** Hide canned meanings behind an opt-in spoiler; center each card on the user's own phrases, associations, and an automatic feed of past draws where that card appeared (Notion/Obsidian power without manual table maintenance, zero AI API cost, no massive authored curriculum required).
2. **Combination / synthesis trainer (2–3 cards in context).** Short prompts ("question + 3 cards — how do you read this?") where the learner writes a single narrative first, connecting cards logically instead of reciting isolated keywords.
3. **Anti-AI, local-first companion for physical decks.** No mandatory virtual shuffle; fast logging of cards from a real table (or photo), local catalog of personal/indie decks, tags, on-device privacy, and portable export (Markdown/JSON/PDF). Appeals directly to secular practitioners (`r/SecularTarot`) and indie-deck collectors.
4. **Non-RWS focused trainers (Marseille / Thoth).** Almost zero competition for pip numerology (Marseille) or Thoth symbolism among dedicated learners.

## 4. Direct takeaways applied to Tarot Learn

- **Batch import and mapping presets (`FR-06.3`)** address the 78-card manual entry bottleneck seen in TarotLab / Tarot Journal.
- **Echo (`FR-02`) and Practice: Comic (`FR-04`)** directly answer the personal-wiki and multi-card synthesis gaps without AI-generated readings.
- **Opt-in Symbol Dictionary (`FR-03`)** brings Galaxy Tarot's rare cross-card symbol comparison into a clean, visual, artwork-first workflow (cropped fragments rather than text walls).
- **Frame around the card + local-first privacy (`X-01`–`X-04`, `FR-01.2`, `FR-06`)** supports physical decks, custom indie decks, and non-RWS traditions without copyright risk or cloud lock-in.
- **Controlled visual playfulness (`DS-01`–`DS-03`, `FR-07`)** avoids both utilitarian journal dryness and overbearing esoteric kitsch.
