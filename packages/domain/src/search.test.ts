import { describe, expect, test } from "bun:test";
import { createCardSearchIndex } from "./search.ts";
import { DeckSchema, type DeckSystem, type DeckTranslation } from "./types.ts";

const TRANSLATION: DeckTranslation = {
  suits: {
    swords: { en: "Moths", ruNom: "Мотыльки", ruGen: "Мотыльков" },
  },
  courts: {
    page: { ru: "Брат", en: "Brother" },
  },
};

const searchIn = (system: DeckSystem) =>
  createCardSearchIndex(
    DeckSchema.parse({ id: "d", name: "d", system, createdAt: "2026-12-28T08:00:00.000Z" }),
  );

describe("Unified bilingual + indie search (FR-06.7)", () => {
  const search = createCardSearchIndex({
    system: "waite",
    translation: TRANSLATION,
    extraCards: [{ id: "extra-1", name: "Лунная кошка", text: "" }],
  });

  test("matches Russian classical, English classical, and indie titles simultaneously", () => {
    expect(search("отш")[0]).toBe("major_09_hermit");
    expect(search("herm")[0]).toBe("major_09_hermit");
    expect(search("мотыл").includes("swords_11")).toBe(true);
    expect(search("брат мотыльков")[0]).toBe("swords_11");
    expect(search("page of swords")[0]).toBe("swords_11");
  });

  test("finds an author's extra card and lists the whole deck without a query (FR-06.5)", () => {
    expect(search("кошка")).toEqual(["extra-1"]);
    expect(search("")).toHaveLength(79);
    expect(createCardSearchIndex()("")).toHaveLength(78);
  });

  test("normalizes ё and е in Russian queries", () => {
    expect(search("влюбленные").includes("major_06_lovers")).toBe(true);
    expect(search("четверка мечей")[0]).toBe("swords_04");
  });

  test("searches by the names, titles, and numbers of the system (FR-08)", () => {
    expect(searchIn("marseille")("папесса")[0]).toBe("major_02_high_priestess");
    expect(searchIn("thoth")("владычество")[0]).toBe("wands_02");
    // The Waite–Smith name still leads to the card.
    expect(searchIn("thoth")("temperance")).toContain("major_14_temperance");
    expect(searchIn("lenormand")("23")[0]).toBe("lenormand_23_mice");
    expect(searchIn("lenormand")("мыши")[0]).toBe("lenormand_23_mice");
    expect(searchIn("lenormand")("")).toHaveLength(36);
    expect(searchIn("oracle")("")).toEqual([]);
  });
});
