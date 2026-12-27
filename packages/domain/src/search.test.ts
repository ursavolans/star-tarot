import { describe, expect, test } from "bun:test";
import { CANONICAL_CARDS } from "./cards.ts";
import { createCardSearchIndex } from "./search.ts";
import type { DeckTranslation } from "./types.ts";

const TRANSLATION: DeckTranslation = {
  suits: {
    swords: { en: "Moths", ruNom: "Мотыльки", ruGen: "Мотыльков" },
  },
  courts: {
    page: { ru: "Брат", en: "Brother" },
  },
};

describe("Unified bilingual + indie search (FR-06.7)", () => {
  const search = createCardSearchIndex(CANONICAL_CARDS, TRANSLATION);

  test("matches Russian classical, English classical, and indie titles simultaneously", () => {
    expect(search("отш")[0]?.id).toBe("major_09_hermit");
    expect(search("herm")[0]?.id).toBe("major_09_hermit");
    expect(search("мотыл").some((c) => c.id === "swords_11")).toBe(true);
    expect(search("брат мотыльков")[0]?.id).toBe("swords_11");
    expect(search("page of swords")[0]?.id).toBe("swords_11");
  });

  test("normalizes ё and е in Russian queries", () => {
    expect(search("влюбленные").some((c) => c.id === "major_06_lovers")).toBe(true);
    expect(search("четверка мечей")[0]?.id).toBe("swords_04");
  });
});
