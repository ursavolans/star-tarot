import {
  deckCardIds,
  usesReversed,
  type AppSettings,
  type Deck,
  type Orientation,
} from "@tarot-learn/domain";

const REVERSED_CHANCE = 0.3;

export function randomOrientation(deck: Deck, settings: AppSettings): Orientation {
  return usesReversed(deck, settings) && Math.random() < REVERSED_CHANCE ? "reversed" : "upright";
}

/** Different cards from a full deck, as if drawn one after another. */
export function drawCardIds(deck: Deck, count: number): string[] {
  const cardIds = deckCardIds(deck);
  return Array.from(
    { length: count },
    () => cardIds.splice(Math.floor(Math.random() * cardIds.length), 1)[0]!,
  );
}
