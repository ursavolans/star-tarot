import { getCardById } from "./cards.ts";
import type { DrawEntry, FocusLens, Locale, Suit } from "./types.ts";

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
  kind: "card-repeat" | "suit-echo" | "number-echo" | "open-outcome";
  label: { ru: string; en: string };
  tag: { ru: string; en: string };
  cardId?: string;
}

const DISTILL_MILESTONES = new Set([3, 5, 10, 15, 20]);

const SUIT_LABELS: Record<Suit, { ru: string; en: string }> = {
  cups: { ru: "Кубки", en: "Cups" },
  pentacles: { ru: "Пентакли", en: "Pentacles" },
  swords: { ru: "Мечи", en: "Swords" },
  wands: { ru: "Жезлы", en: "Wands" },
};

function monthKey(iso: string): string {
  return iso.slice(0, 7); // YYYY-MM
}

function sortNewestFirst(draws: readonly DrawEntry[]): DrawEntry[] {
  return draws.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function computeCardRhythm(
  cardId: string,
  draws: readonly DrawEntry[],
  nowIso: string = new Date().toISOString(),
): CardRhythm {
  const currentMonth = monthKey(nowIso);
  const matching = sortNewestFirst(draws.filter((d) => d.cardId === cardId));
  let thisMonth = 0;
  let reversedCount = 0;
  let anchorCount = 0;

  for (const d of matching) {
    if (monthKey(d.createdAt) === currentMonth) thisMonth += 1;
    if (d.orientation === "reversed") reversedCount += 1;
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
  const allForCard = sortNewestFirst(draws.filter((d) => d.cardId === cardId));
  const currentMonth = monthKey(nowIso);
  const thisMonthCount = allForCard.filter((d) => monthKey(d.createdAt) === currentMonth).length;

  let consecutiveReversed = 0;
  for (const d of allForCard) {
    if (d.orientation === "reversed") {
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
  for (const d of monthDraws) {
    monthCardCounts.set(d.cardId, (monthCardCounts.get(d.cardId) ?? 0) + 1);
  }
  const topRepeat = [...monthCardCounts.entries()]
    .filter(([, count]) => count >= 2)
    .toSorted((a, b) => b[1] - a[1])[0];

  if (topRepeat) {
    const [cardId, count] = topRepeat;
    const card = getCardById(cardId);
    if (card) {
      chips.push({
        kind: "card-repeat",
        cardId,
        label: {
          ru: `${card.name.ru} ×${count}`,
          en: `${card.name.en} ×${count}`,
        },
        tag: { ru: "за месяц", en: "this month" },
      });
    }
  }

  // 2. Cold-start suit echo over the last 7 days (>= 2 minor cards of same suit)
  const suitCounts = new Map<Suit, number>();
  for (const d of weekDraws) {
    const card = getCardById(d.cardId);
    if (card?.suit) {
      suitCounts.set(card.suit, (suitCounts.get(card.suit) ?? 0) + 1);
    }
  }
  const topSuit = [...suitCounts.entries()]
    .filter(([, count]) => count >= 2)
    .toSorted((a, b) => b[1] - a[1])[0];

  if (topSuit) {
    const [suit, count] = topSuit;
    chips.push({
      kind: "suit-echo",
      label: {
        ru: `${SUIT_LABELS[suit].ru} ×${count} за неделю`,
        en: `${SUIT_LABELS[suit].en} ×${count} this week`,
      },
      tag: { ru: "эхо масти", en: "suit echo" },
    });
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
        tag: { ru: "эхо числа", en: "number echo" },
      });
    }
  }

  // 4. Open-outcome reminder (pressure-free, time-agnostic)
  const openOutcomeCount = sorted.filter((d) => d.outcomeText.trim().length === 0).length;
  if (openOutcomeCount > 0) {
    chips.push({
      kind: "open-outcome",
      label: {
        ru: `${openOutcomeCount} без итога «Как проигралось»`,
        en: `${openOutcomeCount} open for outcome`,
      },
      tag: { ru: "позже", en: "later" },
    });
  }

  return chips;
}

export function groupDrawsByMonth(
  draws: readonly DrawEntry[],
  locale: Locale,
): Array<{ key: string; label: string; entries: DrawEntry[] }> {
  const formatter = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    month: "long",
    year: "numeric",
  });
  const sorted = sortNewestFirst(draws);
  const buckets = new Map<string, DrawEntry[]>();

  for (const d of sorted) {
    const key = monthKey(d.createdAt);
    const list = buckets.get(key) ?? [];
    list.push(d);
    buckets.set(key, list);
  }

  return [...buckets.entries()].map(([key, entries]) => {
    const sampleDate = new Date(`${key}-15T12:00:00Z`);
    const rawLabel = formatter.format(sampleDate);
    const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);
    return { key, label, entries };
  });
}
