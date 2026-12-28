import { getCardById } from "./cards.ts";
import { getSuitMeta } from "./systems.ts";
import type {
  CanonicalCard,
  Comic,
  DrawEntry,
  FocusLens,
  Locale,
  Suit,
  TarotSystem,
} from "./types.ts";

export interface EchoFlashItem {
  entry: DrawEntry;
  reason: "latest" | "anchor" | "same-lens";
}

export interface EchoFlashSummary {
  cardId: string;
  totalCount: number;
  thisMonthCount: number;
  consecutiveReversed: number;
  showDistillNudge: boolean;
  items: EchoFlashItem[]; // Strictly capped at 2-3 highest-signal rows (FR-02.3)
}

export interface CardRhythm {
  total: number;
  thisMonth: number;
  reversedCount: number;
  anchorCount: number;
  lastSeenAt: string | null;
}

export interface PatternChip {
  kind: "card-repeat" | "suit-echo" | "element-echo" | "number-echo" | "open-outcome";
  label: { ru: string; en: string };
  tag: { ru: string; en: string };
  cardId?: string;
  /** The entries behind the pattern, so the Echo tab can show exactly these. */
  entryIds: string[];
}

const DISTILL_MILESTONES = new Set([3, 5, 10, 15, 20]);

export const ELEMENT_LABELS: Record<CanonicalCard["element"], { ru: string; en: string }> = {
  water: { ru: "Вода", en: "Water" },
  earth: { ru: "Земля", en: "Earth" },
  air: { ru: "Воздух", en: "Air" },
  fire: { ru: "Огонь", en: "Fire" },
  spirit: { ru: "Дух", en: "Spirit" },
};

/** YYYY-MM in the user's own time zone, so an entry near midnight stays in its month. */
function monthKey(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function sortNewestFirst<T extends { createdAt: string }>(items: readonly T[]): T[] {
  return items.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Every card of an entry: its own card and the one laid beside it from another deck (FR-08.2). */
export function entryCardIds(draw: DrawEntry): string[] {
  const added = draw.companion?.cardId;
  return added && added !== draw.cardId ? [draw.cardId, added] : [draw.cardId];
}

/** The card laid beside is always upright, so only the main card can be reversed. */
function isReversed(draw: DrawEntry, cardId: string): boolean {
  return draw.cardId === cardId && draw.orientation === "reversed";
}

export function computeCardRhythm(
  cardId: string,
  draws: readonly DrawEntry[],
  nowIso: string = new Date().toISOString(),
): CardRhythm {
  const currentMonth = monthKey(nowIso);
  const matching = sortNewestFirst(draws.filter((d) => entryCardIds(d).includes(cardId)));
  let thisMonth = 0;
  let reversedCount = 0;
  let anchorCount = 0;

  for (const d of matching) {
    if (monthKey(d.createdAt) === currentMonth) thisMonth += 1;
    if (isReversed(d, cardId)) reversedCount += 1;
    if (d.isAnchor) anchorCount += 1;
  }

  return {
    total: matching.length,
    thisMonth,
    reversedCount,
    anchorCount,
    lastSeenAt: matching[0]?.createdAt ?? null,
  };
}

/**
 * Computes capped Echo Flash (FR-02.3, FR-02.4, FR-02.5):
 * Excludes the currently active draw (if provided), returning at most 3 high-signal prior draws:
 * 1. Most recent prior draw
 * 2. Most recent pinned Anchor Echo (★), if distinct
 * 3. Most recent same-lens match, if distinct
 */
export function computeEchoFlash(
  cardId: string,
  draws: readonly DrawEntry[],
  options: {
    excludeDrawId?: string;
    currentLens?: FocusLens | null;
    nowIso?: string;
  } = {},
): EchoFlashSummary {
  const nowIso = options.nowIso ?? new Date().toISOString();
  const allForCard = sortNewestFirst(draws.filter((d) => entryCardIds(d).includes(cardId)));
  const currentMonth = monthKey(nowIso);
  const thisMonthCount = allForCard.filter((d) => monthKey(d.createdAt) === currentMonth).length;

  let consecutiveReversed = 0;
  for (const d of allForCard) {
    if (isReversed(d, cardId)) {
      consecutiveReversed += 1;
    } else {
      break;
    }
  }

  const priors = options.excludeDrawId
    ? allForCard.filter((d) => d.id !== options.excludeDrawId)
    : allForCard;

  const picked: EchoFlashItem[] = [];
  const seenIds = new Set<string>();

  if (priors[0]) {
    picked.push({ entry: priors[0], reason: "latest" });
    seenIds.add(priors[0].id);
  }

  const anchor = priors.find((d) => d.isAnchor && !seenIds.has(d.id));
  if (anchor) {
    picked.push({ entry: anchor, reason: "anchor" });
    seenIds.add(anchor.id);
  }

  if (options.currentLens && picked.length < 3) {
    const sameLens = priors.find((d) => d.lens === options.currentLens && !seenIds.has(d.id));
    if (sameLens) {
      picked.push({ entry: sameLens, reason: "same-lens" });
      seenIds.add(sameLens.id);
    }
  }

  return {
    cardId,
    totalCount: allForCard.length,
    thisMonthCount,
    consecutiveReversed,
    showDistillNudge: DISTILL_MILESTONES.has(allForCard.length),
    items: picked.slice(0, 3),
  };
}

/**
 * Surfaces multi-level cold-start echoes (suit/number repeats in last 7 days) alongside
 * active monthly card repeats and open-outcome prompts (FR-02.1, FR-01.6).
 */
export function computeColdStartEchoes(
  draws: readonly DrawEntry[],
  nowIso: string = new Date().toISOString(),
  comics: readonly Comic[] = [],
  /** Suits are called as in this tarot. */
  system: TarotSystem = "waite",
): PatternChip[] {
  const chips: PatternChip[] = [];
  const nowMs = Date.parse(nowIso);
  const weekAgoMs = nowMs - 7 * 24 * 60 * 60 * 1000;
  const currentMonth = monthKey(nowIso);

  const sorted = sortNewestFirst(draws);
  const weekDraws = sorted.filter((d) => Date.parse(d.createdAt) >= weekAgoMs);
  const monthDraws = sorted.filter((d) => monthKey(d.createdAt) === currentMonth);

  // 1. Exact card repeats this month (>= 2)
  const monthCardCounts = new Map<string, number>();
  for (const cardId of monthDraws.flatMap(entryCardIds)) {
    monthCardCounts.set(cardId, (monthCardCounts.get(cardId) ?? 0) + 1);
  }
  const topRepeat = [...monthCardCounts.entries()]
    .filter(([, count]) => count >= 2)
    .toSorted((a, b) => b[1] - a[1])[0];

  if (topRepeat) {
    const [cardId, count] = topRepeat;
    // Only a tarot card has a name here; the screen names the others from their decks.
    const name = getCardById(cardId)?.name ?? { ru: cardId, en: cardId };
    chips.push({
      kind: "card-repeat",
      cardId,
      label: { ru: `${name.ru} ×${count}`, en: `${name.en} ×${count}` },
      tag: { ru: "за месяц", en: "this month" },
      entryIds: monthDraws.filter((d) => entryCardIds(d).includes(cardId)).map((d) => d.id),
    });
  }

  // 2. Cold-start suit echo over the last 7 days (>= 2 minor cards of same suit)
  const suitCounts = new Map<Suit, number>();
  for (const cardId of weekDraws.flatMap(entryCardIds)) {
    const suit = getCardById(cardId)?.suit;
    if (suit) suitCounts.set(suit, (suitCounts.get(suit) ?? 0) + 1);
  }
  const topSuit = [...suitCounts.entries()]
    .filter(([, count]) => count >= 2)
    .toSorted((a, b) => b[1] - a[1])[0];

  if (topSuit) {
    const [suit, count] = topSuit;
    const names = getSuitMeta(suit, system);
    chips.push({
      kind: "suit-echo",
      label: {
        ru: `${names.ruNom} ×${count}`,
        en: `${names.en} ×${count}`,
      },
      tag: { ru: "масть, за неделю", en: "suit, this week" },
      entryIds: weekDraws
        .filter((d) => entryCardIds(d).some((cardId) => getCardById(cardId)?.suit === suit))
        .map((d) => d.id),
    });
  } else {
    // Majors have no suit, so an element can still connect them with the minors.
    const byElement = new Map<CanonicalCard["element"], string[]>();
    for (const d of weekDraws) {
      const elements = new Set(entryCardIds(d).map((cardId) => getCardById(cardId)?.element));
      for (const element of elements) {
        if (element) byElement.set(element, [...(byElement.get(element) ?? []), d.id]);
      }
    }
    const topElement = [...byElement.entries()]
      .filter(([, ids]) => ids.length >= 3)
      .toSorted((a, b) => b[1].length - a[1].length)[0];
    if (topElement) {
      const [element, entryIds] = topElement;
      chips.push({
        kind: "element-echo",
        label: {
          ru: `${ELEMENT_LABELS[element].ru} ×${entryIds.length}`,
          en: `${ELEMENT_LABELS[element].en} ×${entryIds.length}`,
        },
        tag: { ru: "стихия, за неделю", en: "element, this week" },
        entryIds,
      });
    }
  }

  // 3. Cold-start consecutive minor/major number echo (last 2 draws share same number)
  if (sorted.length >= 2) {
    const first = getCardById(sorted[0]!.cardId);
    const second = getCardById(sorted[1]!.cardId);
    if (
      first &&
      second &&
      first.id !== second.id &&
      first.arcana === "minor" &&
      second.arcana === "minor" &&
      first.number === second.number
    ) {
      chips.push({
        kind: "number-echo",
        label: {
          ru: `Две «${first.number}» подряд`,
          en: `Two ${first.number}s in a row`,
        },
        tag: { ru: "разные масти", en: "different suits" },
        entryIds: [sorted[0]!.id, sorted[1]!.id],
      });
    }
  }

  // 4. Open-outcome reminder (pressure-free, time-agnostic)
  const openEntries = [...sorted, ...comics].filter((d) => d.outcomeText.trim().length === 0);
  const openOutcomeCount = openEntries.length;
  if (openOutcomeCount > 0) {
    chips.push({
      kind: "open-outcome",
      label: {
        ru: `Ждут итога: ${openOutcomeCount}`,
        en: `Still open: ${openOutcomeCount}`,
      },
      tag: { ru: "когда захочешь", en: "whenever you like" },
      entryIds: openEntries.map((d) => d.id),
    });
  }

  return chips;
}

export function groupByMonth<T extends { createdAt: string }>(
  items: readonly T[],
  locale: Locale,
): Array<{ key: string; label: string; entries: T[] }> {
  const formatter = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    month: "long",
    year: "numeric",
  });
  const buckets = new Map<string, T[]>();
  for (const item of sortNewestFirst(items)) {
    const key = monthKey(item.createdAt);
    buckets.set(key, [...(buckets.get(key) ?? []), item]);
  }

  return [...buckets.entries()].map(([key, entries]) => {
    const rawLabel = formatter.format(new Date(entries[0]!.createdAt));
    return { key, label: rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1), entries };
  });
}
