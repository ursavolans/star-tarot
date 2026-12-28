import { describe, expect, test } from "bun:test";
import { STARTER_DECK_ID } from "./library.ts";
import { getCardById } from "./cards.ts";
import { STARTER_PINS, STARTER_SYMBOLS, buildSymbolIndex, pinsForCard } from "./symbols.ts";
import { SymbolPinSchema, type SymbolPin } from "./types.ts";

function makePin(partial: Partial<SymbolPin>): SymbolPin {
  return SymbolPinSchema.parse({
    id: "pin-1",
    deckId: STARTER_DECK_ID,
    cardId: "major_17_star",
    symbolId: "water",
    x: 0.5,
    y: 0.5,
    radiusSize: "m",
    createdAt: "2026-12-28T09:00:00.000Z",
    ...partial,
  });
}

describe("Symbol Dictionary (FR-03)", () => {
  test("ships 12-15 motifs across 30-40 real cards (FR-03.1, D8)", () => {
    const cards = new Set(STARTER_PINS.map((pin) => pin.cardId));
    expect(STARTER_SYMBOLS.length).toBeGreaterThanOrEqual(12);
    expect(STARTER_SYMBOLS.length).toBeLessThanOrEqual(15);
    expect(cards.size).toBeGreaterThanOrEqual(30);
    expect(cards.size).toBeLessThanOrEqual(40);
    for (const cardId of cards) expect(getCardById(cardId)).toBeDefined();
    expect(new Set(STARTER_PINS.map((pin) => pin.id)).size).toBe(STARTER_PINS.length);
  });

  test("follows Water across The Star, Temperance, and The Moon (AC-03)", () => {
    const water = buildSymbolIndex([], []).find((entry) => entry.symbol.id === "water");
    const cardIds = water?.pins.map((pin) => pin.cardId);
    expect(cardIds).toContain("major_17_star");
    expect(cardIds).toContain("major_14_temperance");
    expect(cardIds).toContain("major_18_moon");
  });

  test("a note on a starter pin replaces it without a double (FR-03.4)", () => {
    const starterId = "starter:water:major_17_star";
    const before = pinsForCard(STARTER_DECK_ID, "major_17_star", []);
    const after = pinsForCard(STARTER_DECK_ID, "major_17_star", [
      makePin({ starterId, note: "Two jugs, one lake." }),
    ]);
    expect(after).toHaveLength(before.length);
    expect(after.some((pin) => pin.id === starterId)).toBe(false);
  });

  test("pins stay with their deck while the symbol links decks (FR-03.3)", () => {
    const other = makePin({ deckId: "my-deck" });
    expect(pinsForCard("my-deck", "major_17_star", [other])).toHaveLength(1);
    const water = buildSymbolIndex([other], []).find((entry) => entry.symbol.id === "water");
    expect(new Set(water?.pins.map((pin) => pin.deckId))).toEqual(
      new Set(["my-deck", STARTER_DECK_ID]),
    );
  });
});
