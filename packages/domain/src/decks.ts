import { getCard, isTarot, systemCards } from "./systems.ts";
import { translateCardTitle } from "./translator.ts";
import type { AppSettings, Deck, Locale, ReferenceCard } from "./types.ts";

/** The back of a deck takes a photo like any card, but it is never drawn or searched. */
export const CARD_BACK_ID = "card_back";

/** Card shapes that cover most decks, as height divided by width. */
export const DECK_SHAPES = { tall: 1.71, wide: 1.4, square: 1 } as const;
export type DeckShape = keyof typeof DECK_SHAPES;

type DeckCards = Pick<Deck, "system" | "extraCards">;

/** Every card that can come up from a deck: the list of its system and the author's own cards. */
export function deckCardIds(deck: DeckCards): string[] {
  const extras =
    deck.system === "oracle"
      ? deck.extraCards.toSorted((a, b) =>
          a.name.localeCompare(b.name, undefined, { numeric: true }),
        )
      : deck.extraCards;
  return [...systemCards(deck.system), ...extras].map((card) => card.id);
}

export function holdsCard(deck: DeckCards, cardId: string): boolean {
  return (
    cardId === CARD_BACK_ID ||
    getCard(cardId, deck.system) !== undefined ||
    deck.extraCards.some((card) => card.id === cardId)
  );
}

/**
 * Picks the deck that shows a card when the entry does not say it: the first preferred deck that
 * holds the card, or else any deck that does.
 */
export function findDeckOfCard<T extends DeckCards & { id: string }>(
  cardId: string,
  decks: readonly T[],
  preferredIds: readonly (string | undefined)[] = [],
): T | undefined {
  const preferred = preferredIds.flatMap((id) => decks.find((deck) => deck.id === id) ?? []);
  return [...preferred, ...decks].find((deck) => holdsCard(deck, cardId));
}

/**
 * Whether the app may draw from the deck. An oracle grows card by card, so a draw is fair only
 * after the user marks it as whole (FR-08.3).
 */
export function canDraw(deck: DeckCards & Pick<Deck, "isWhole">, count = 1): boolean {
  return (deck.system !== "oracle" || deck.isWhole) && deckCardIds(deck).length >= count;
}

/** Reversed cards are one setting for tarot and a choice of each other deck (FR-08.9). */
export function usesReversed(
  deck: Pick<Deck, "system" | "hasReversed">,
  settings: Pick<AppSettings, "reversedEnabled">,
): boolean {
  return settings.reversedEnabled && (isTarot(deck.system) || deck.hasReversed);
}

/** Cards with a photo. The back does not count. */
export function photographedCount(deck: DeckCards & Pick<Deck, "images">): number {
  return deckCardIds(deck).filter((cardId) => deck.images[cardId]).length;
}

export interface CardNames {
  title: string;
  /** The classical name, only when the deck calls this card something else. */
  classicalTitle: string | null;
  /** Missing for a card that only this deck knows: it has no classical reference. */
  card: ReferenceCard | undefined;
}

/** What a card is called in a deck, or `null` when the deck does not know it. */
export function nameCard(
  cardId: string,
  locale: Locale,
  deck: DeckCards & Pick<Deck, "translation">,
): CardNames | null {
  const card = getCard(cardId, deck.system);
  if (!card) {
    const extra = deck.extraCards.find((candidate) => candidate.id === cardId);
    return extra ? { title: extra.name, classicalTitle: null, card: undefined } : null;
  }
  const system = isTarot(deck.system) ? deck.system : undefined;
  const names = translateCardTitle(card, locale, deck.translation, system);
  return {
    title: names.primaryTitle,
    classicalTitle: names.isTranslated ? names.classicalTitle : null,
    card,
  };
}

/** Gives one card its own name in a deck, in one language. An empty name removes it (FR-06.6). */
export function withCardName(
  translation: Deck["translation"],
  cardId: string,
  locale: Locale,
  name: string,
): Deck["translation"] {
  const { [cardId]: current = { ru: "", en: "" }, ...others } = translation.cards ?? {};
  const next = { ...current, [locale]: name };
  const isEmpty = !next.ru.trim() && !next.en.trim();
  return { ...translation, cards: isEmpty ? others : { ...others, [cardId]: next } };
}
