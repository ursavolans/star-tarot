import { getSuitMeta } from "./cards.ts";
import type { CanonicalCard, DeckTranslation, Locale, Suit } from "./types.ts";

const MINOR_RANK_LABELS: Record<number, { ru: string; en: string }> = {
  1: { ru: "Туз", en: "Ace" },
  2: { ru: "Двойка", en: "Two" },
  3: { ru: "Тройка", en: "Three" },
  4: { ru: "Четвёрка", en: "Four" },
  5: { ru: "Пятёрка", en: "Five" },
  6: { ru: "Шестёрка", en: "Six" },
  7: { ru: "Семёрка", en: "Seven" },
  8: { ru: "Восьмёрка", en: "Eight" },
  9: { ru: "Девятка", en: "Nine" },
  10: { ru: "Десятка", en: "Ten" },
  11: { ru: "Паж", en: "Page" },
  12: { ru: "Рыцарь", en: "Knight" },
  13: { ru: "Королева", en: "Queen" },
  14: { ru: "Король", en: "King" },
};

export interface TranslatedCardHeader {
  primaryTitle: string;
  classicalTitle: string;
  isTranslated: boolean;
}

/**
 * Computes two-layer indie card display title (FR-06.6, TS-04):
 * - Per-card override wins first (Majors or any specific minor card).
 * - Otherwise minor cards compose court/rank + translated suit (using Russian genitive plural).
 * - Never mutates canonical card identity.
 */
export function translateCardTitle(
  card: CanonicalCard,
  locale: Locale,
  translation?: DeckTranslation,
): TranslatedCardHeader {
  const classicalTitle = card.name[locale];
  if (!translation) {
    return { primaryTitle: classicalTitle, classicalTitle, isTranslated: false };
  }

  const cardOverride = translation.cards?.[card.id]?.[locale]?.trim();
  if (cardOverride) {
    return {
      primaryTitle: cardOverride,
      classicalTitle,
      isTranslated: cardOverride !== classicalTitle,
    };
  }

  if (card.arcana === "minor" && card.suit) {
    const suitOverride = translation.suits?.[card.suit];
    const courtOverride = card.courtRank ? translation.courts?.[card.courtRank] : undefined;

    if (suitOverride || courtOverride) {
      const baseRank = MINOR_RANK_LABELS[card.number];
      const rankLabel =
        courtOverride?.[locale]?.trim() || (baseRank ? baseRank[locale] : String(card.number));

      if (locale === "ru") {
        const suitGen = suitOverride?.ruGen?.trim() || getSuitMeta(card.suit).ruGen;
        const composed = `${rankLabel} ${suitGen}`;
        return {
          primaryTitle: composed,
          classicalTitle,
          isTranslated: composed !== classicalTitle,
        };
      }

      const suitEn = suitOverride?.en?.trim() || getSuitMeta(card.suit).en;
      const composed = `${rankLabel} of ${suitEn}`;
      return {
        primaryTitle: composed,
        classicalTitle,
        isTranslated: composed !== classicalTitle,
      };
    }
  }

  return { primaryTitle: classicalTitle, classicalTitle, isTranslated: false };
}

/**
 * Returns the nominative suit title for suit headers and "Suit series" filters (FR-06.6).
 */
export function translateSuitHeader(
  suit: Suit,
  locale: Locale,
  translation?: DeckTranslation,
): string {
  const override = translation?.suits?.[suit];
  if (locale === "ru") {
    return override?.ruNom?.trim() || getSuitMeta(suit).ruNom;
  }
  return override?.en?.trim() || getSuitMeta(suit).en;
}
