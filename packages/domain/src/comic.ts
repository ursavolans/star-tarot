import { getCardById } from "./cards.ts";
import type { CanonicalCard, Comic, Suit } from "./types.ts";

/** Starter connectors (FR-04.2). Their words live in the locale dictionaries. */
export const CONNECTOR_IDS = ["but", "through", "so", "meanwhile", "despite", "then"] as const;
export type ConnectorId = (typeof CONNECTOR_IDS)[number];

export const DEFAULT_CONNECTOR: ConnectorId = "then";

export function isConnectorId(value: string): value is ConnectorId {
  return (CONNECTOR_IDS as readonly string[]).includes(value);
}

export interface ComboEcho {
  kind: "triplet" | "pair";
  cardIds: string[];
  comic: Comic;
}

function pairsOf(cardIds: readonly string[]): string[][] {
  return cardIds.flatMap((a, i) => cardIds.slice(i + 1).map((b) => [a, b]));
}

function hasAll(comic: Comic, cardIds: readonly string[]): boolean {
  return cardIds.every((id) => comic.cards.some((card) => card.cardId === id));
}

/**
 * Finds the latest earlier comic that shares the whole triplet, or else a pair (FR-02.2,
 * FR-04.4). The order of the cards does not matter.
 */
export function findComboEcho(comic: Comic, comics: readonly Comic[]): ComboEcho | null {
  const cardIds = comic.cards.map((card) => card.cardId);
  const earlier = comics
    .filter((other) => other.id !== comic.id && other.createdAt < comic.createdAt)
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (cardIds.length === 3) {
    const triplet = earlier.find((other) => hasAll(other, cardIds));
    if (triplet) return { kind: "triplet", cardIds, comic: triplet };
  }
  for (const other of earlier) {
    const pair = pairsOf(cardIds).find((ids) => hasAll(other, ids));
    if (pair) return { kind: "pair", cardIds: pair, comic: other };
  }
  return null;
}

type Element = CanonicalCard["element"];

export type ElementRelation = "same" | "support" | "tension" | "neutral";

/** Facts read from card metadata only: no interpretation and no AI (FR-04.5, TS-04). */
export interface ComicStructure {
  majorCardIds: string[];
  /** One entry per pair of neighbours, in reading order. */
  elements: { a: Element; b: Element; relation: ElementRelation }[];
  repeatedSuits: { suit: Suit; count: number }[];
  /** Minor Arcana numbers; 11–14 are Page, Knight, Queen, King. */
  repeatedNumbers: { number: number; count: number }[];
}

const RELATIONS: Record<string, ElementRelation> = {
  "air+fire": "support",
  "earth+water": "support",
  "fire+water": "tension",
  "air+earth": "tension",
};

export function elementRelation(a: Element, b: Element): ElementRelation {
  return a === b ? "same" : (RELATIONS[[a, b].toSorted().join("+")] ?? "neutral");
}

function repeated<T>(values: readonly T[]): [T, number][] {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].filter(([, count]) => count > 1);
}

export function computeComicStructure(cardIds: readonly string[]): ComicStructure {
  const cards = cardIds.map(getCardById).filter((card) => card !== undefined);
  const minors = cards.filter((card) => card.arcana === "minor");
  return {
    majorCardIds: cards.filter((card) => card.arcana === "major").map((card) => card.id),
    elements: cards.slice(1).map((card, index) => {
      const a = cards[index]!.element;
      return { a, b: card.element, relation: elementRelation(a, card.element) };
    }),
    repeatedSuits: repeated(minors.flatMap((card) => card.suit ?? [])).map(([suit, count]) => ({
      suit,
      count,
    })),
    repeatedNumbers: repeated(minors.map((card) => card.number)).map(([number, count]) => ({
      number,
      count,
    })),
  };
}
