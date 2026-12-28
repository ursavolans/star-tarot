import { getRankName, getSuitMeta } from "./systems.ts";
import type { DeckTranslation, Locale, ReferenceCard, Suit, TarotSystem } from "./types.ts";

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
  card: ReferenceCard,
  locale: Locale,
  translation?: DeckTranslation,
  system: TarotSystem = "waite",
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

  if (card.suit) {
    const suitOverride = translation.suits?.[card.suit];
    const courtOverride = card.courtRank ? translation.courts?.[card.courtRank] : undefined;

    if (suitOverride || courtOverride) {
      const rankLabel = courtOverride?.[locale]?.trim() || getRankName(card.number, system)[locale];

      if (locale === "ru") {
        const suitGen = suitOverride?.ruGen?.trim() || getSuitMeta(card.suit, system).ruGen;
        const composed = `${rankLabel} ${suitGen}`;
        return {
          primaryTitle: composed,
          classicalTitle,
          isTranslated: composed !== classicalTitle,
        };
      }

      const suitEn = suitOverride?.en?.trim() || getSuitMeta(card.suit, system).en;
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
  system: TarotSystem = "waite",
): string {
  const override = translation?.suits?.[suit];
  if (locale === "ru") {
    return override?.ruNom?.trim() || getSuitMeta(suit, system).ruNom;
  }
  return override?.en?.trim() || getSuitMeta(suit, system).en;
}
