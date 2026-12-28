import { describe, expect, test } from "bun:test";
import { getCardById } from "./cards.ts";
import { getCard } from "./systems.ts";
import { translateCardTitle, translateSuitHeader } from "./translator.ts";
import type { DeckTranslation } from "./types.ts";

const INDIE_TRANSLATION: DeckTranslation = {
  suits: {
    swords: { en: "Moths", ruNom: "Мотыльки", ruGen: "Мотыльков" },
    cups: { en: "Vessels", ruNom: "Сосуды", ruGen: "Сосудов" },
  },
  courts: {
    page: { ru: "Брат", en: "Brother" },
    knight: { ru: "Вестник", en: "Herald" },
  },
  cards: {
    major_00_fool: { ru: "Путник", en: "The Wanderer" },
  },
};

describe("Deck Name Translator (FR-06.6)", () => {
  test("uses Russian genitive plural for minor card titles and nominative for suit headers", () => {
    const pageOfSwords = getCardById("swords_11")!;
    const threeOfSwords = getCardById("swords_03")!;

    const ruPage = translateCardTitle(pageOfSwords, "ru", INDIE_TRANSLATION);
    expect(ruPage.primaryTitle).toBe("Брат Мотыльков");
    expect(ruPage.classicalTitle).toBe("Паж Мечей");
    expect(ruPage.isTranslated).toBe(true);

    const ruThree = translateCardTitle(threeOfSwords, "ru", INDIE_TRANSLATION);
    expect(ruThree.primaryTitle).toBe("Тройка Мотыльков");
    expect(ruThree.classicalTitle).toBe("Тройка Мечей");

    expect(translateSuitHeader("swords", "ru", INDIE_TRANSLATION)).toBe("Мотыльки");
    expect(translateSuitHeader("swords", "en", INDIE_TRANSLATION)).toBe("Moths");
  });

  test("composes English indie titles and applies Major overrides", () => {
    const pageOfSwords = getCardById("swords_11")!;
    const fool = getCardById("major_00_fool")!;

    expect(translateCardTitle(pageOfSwords, "en", INDIE_TRANSLATION).primaryTitle).toBe(
      "Brother of Moths",
    );
    expect(translateCardTitle(fool, "ru", INDIE_TRANSLATION).primaryTitle).toBe("Путник");
    expect(translateCardTitle(fool, "en", INDIE_TRANSLATION).primaryTitle).toBe("The Wanderer");
  });

  test("keeps the ranks and suits of the system where the deck has no own name", () => {
    const card = getCard("swords_12", "thoth")!;
    const translation = { suits: { swords: { en: "Moths", ruNom: "Мотыльки", ruGen: "" } } };
    expect(translateCardTitle(card, "en", translation, "thoth").primaryTitle).toBe(
      "Prince of Moths",
    );
    expect(translateCardTitle(card, "ru", translation, "thoth").primaryTitle).toBe("Принц Мечей");
    expect(translateSuitHeader("pentacles", "ru", undefined, "marseille")).toBe("Динарии");
  });
});
