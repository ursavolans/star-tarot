import { describe, expect, test } from "bun:test";
import { CANONICAL_CARDS, getCardById } from "./cards.ts";

describe("CANONICAL_CARDS", () => {
  test("contains all 78 standard Waite-Smith cards with unique IDs", () => {
    expect(CANONICAL_CARDS).toHaveLength(78);
    const ids = new Set(CANONICAL_CARDS.map((c) => c.id));
    expect(ids.size).toBe(78);
  });

  test("contains 22 Major Arcana and 14 cards per Minor suit", () => {
    expect(CANONICAL_CARDS.filter((c) => c.arcana === "major")).toHaveLength(22);
    for (const suit of ["cups", "pentacles", "swords", "wands"] as const) {
      expect(CANONICAL_CARDS.filter((c) => c.suit === suit)).toHaveLength(14);
    }
  });

  test("every card has bilingual anti-overload Classical fields", () => {
    for (const card of CANONICAL_CARDS) {
      expect(card.name.ru.length).toBeGreaterThan(0);
      expect(card.name.en.length).toBeGreaterThan(0);
      expect(card.essence.ru.length).toBeGreaterThan(0);
      expect(card.essence.en.length).toBeGreaterThan(0);
      expect(card.keywords.ru.length).toBeGreaterThanOrEqual(3);
      expect(card.keywords.en.length).toBeGreaterThanOrEqual(3);
      expect(card.light.ru.length).toBeGreaterThan(0);
      expect(card.shadow.en.length).toBeGreaterThan(0);
    }
    expect(getCardById("major_09_hermit")?.name.ru).toBe("Отшельник");
    expect(getCardById("swords_11")?.courtRank).toBe("page");
  });
});
