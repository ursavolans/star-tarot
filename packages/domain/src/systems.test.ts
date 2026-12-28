import { describe, expect, test } from "bun:test";
import { CANONICAL_CARDS } from "./cards.ts";
import { LIBRARY_DECKS } from "./library.ts";
import { getCard, getRankName, systemCards, TAROT_SYSTEMS, tarotCards } from "./systems.ts";

const SHARED_IDS = CANONICAL_CARDS.map((card) => card.id).toSorted();

describe("Card systems (FR-08.1)", () => {
  test.each(TAROT_SYSTEMS)("%s has the shared 78 places with a full reference", (system) => {
    const cards = tarotCards(system);
    expect(cards.map((card) => card.id).toSorted()).toEqual(SHARED_IDS);
    expect(cards.slice(0, 22).map((card) => card.number)).toEqual(
      Array.from({ length: 22 }, (_, i) => i),
    );
    for (const card of cards) {
      for (const text of [card.name, card.essence, card.light, card.shadow]) {
        expect(text.ru).toMatch(/[а-яё]/i);
        expect(text.en).not.toMatch(/[а-яё]/i);
        expect(text.en.length).toBeGreaterThan(0);
      }
      expect(card.keywords.ru).toHaveLength(card.keywords.en.length);
    }
  });

  test("Justice and Strength change places in Marseille and Thoth (AC-14)", () => {
    expect(getCard("major_08_strength")?.roman).toBe("VIII");
    expect(getCard("major_08_strength", "marseille")?.roman).toBe("XI");
    expect(getCard("major_11_justice", "marseille")?.roman).toBe("VIII");
    expect(getCard("major_08_strength", "thoth")?.name.en).toBe("Lust");
    expect(getCard("major_11_justice", "thoth")?.name.en).toBe("Adjustment");
    // The Fool of Marseille has no number.
    expect(getCard("major_00_fool", "marseille")?.roman).toBe("");
  });

  test("the court follows the system", () => {
    expect([11, 12, 13, 14].map((rank) => getRankName(rank, "thoth").en)).toEqual([
      "Princess",
      "Prince",
      "Queen",
      "Knight",
    ]);
    expect(getCard("pentacles_11", "marseille")?.name).toEqual({
      ru: "Валет Динариев",
      en: "Valet of Coins",
    });
    expect(getCard("wands_14", "thoth")?.name.en).toBe("Knight of Wands");
  });

  test("every numbered Thoth card has its own title", () => {
    const numbered = tarotCards("thoth").filter((card) => card.suit && !card.courtRank);
    expect(numbered).toHaveLength(40);
    expect(new Set(numbered.map((card) => card.epithet?.en)).size).toBe(40);
    expect(new Set(numbered.map((card) => card.essence.en)).size).toBe(40);
    expect(getCard("swords_06", "thoth")?.epithet).toEqual({ ru: "Наука", en: "Science" });
    expect(getCard("wands_11", "thoth")?.epithet).toBeUndefined();
    // Words shared by a rank would contradict the titles. Aces have no pip reference of their own.
    expect(numbered.every((card) => (card.keywords.en.length === 0) === card.number > 1)).toBe(
      true,
    );
  });

  test("Lenormand has 36 numbered cards and an oracle has none of its own", () => {
    const cards = systemCards("lenormand");
    expect(cards.map((card) => card.number)).toEqual(Array.from({ length: 36 }, (_, i) => i + 1));
    expect(cards[0]?.id).toBe("lenormand_01_rider");
    expect(cards[35]?.name).toEqual({ ru: "Крест", en: "Cross" });
    for (const card of cards) {
      expect(card.keywords.ru).toHaveLength(3);
      expect(card.keywords.en).toHaveLength(3);
      expect(card.light).toBeUndefined();
    }
    expect(systemCards("oracle")).toEqual([]);
  });

  test("scans from the BnF name their source (FR-06.1)", () => {
    expect(LIBRARY_DECKS.map((deck) => [deck.system, deck.source])).toEqual([
      ["waite", undefined],
      ["marseille", "BnF / Gallica"],
      ["lenormand", "BnF / Gallica"],
    ]);
  });
});
