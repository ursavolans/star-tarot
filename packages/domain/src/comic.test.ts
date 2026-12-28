import { describe, expect, test } from "bun:test";
import { computeComicStructure, elementRelation, findComboEcho } from "./comic.ts";
import type { Comic } from "./types.ts";

function makeComic(id: string, day: string, cardIds: string[]): Comic {
  return {
    id,
    createdAt: `2026-12-${day}T09:00:00.000Z`,
    deckId: "waite-smith-1909",
    cards: cardIds.map((cardId) => ({ cardId, orientation: "upright" })),
    connectors: cardIds.slice(1).map(() => "then"),
    question: "",
    roles: "free",
    story: "",
    outcomeText: "",
    outcomeUpdatedAt: null,
  };
}

const HERMIT = "major_09_hermit";
const MOON = "major_18_moon";
const STAR = "major_17_star";
const SUN = "major_19_sun";

describe("Comic combination Echo (FR-02.2, FR-04.4, AC-04)", () => {
  test("prefers the whole triplet over a newer pair, in any order", () => {
    const comics = [
      makeComic("a", "01", [STAR, HERMIT, MOON]),
      makeComic("b", "10", [HERMIT, MOON]),
    ];
    const echo = findComboEcho(makeComic("now", "20", [HERMIT, MOON, STAR]), comics);
    expect(echo?.kind).toBe("triplet");
    expect(echo?.comic.id).toBe("a");
  });

  test("finds the latest earlier pair and names its cards", () => {
    const comics = [
      makeComic("a", "01", [MOON, HERMIT]),
      makeComic("b", "10", [SUN, MOON, HERMIT]),
      makeComic("later", "25", [HERMIT, MOON]),
    ];
    const echo = findComboEcho(makeComic("now", "20", [HERMIT, STAR, MOON]), comics);
    expect(echo?.kind).toBe("pair");
    expect(echo?.comic.id).toBe("b");
    expect(echo?.cardIds).toEqual([HERMIT, MOON]);
  });

  test("ignores itself and a single shared card", () => {
    const now = makeComic("now", "20", [HERMIT, STAR]);
    expect(findComboEcho(now, [now, makeComic("a", "01", [HERMIT, SUN])])).toBeNull();
  });
});

describe("Comic structure (FR-04.5, AC-10)", () => {
  test("reads anchors, elements, and repeats from card metadata", () => {
    const structure = computeComicStructure([SUN, "cups_07", "swords_07"]);
    expect(structure.majorCardIds).toEqual([SUN]);
    expect(structure.elements).toEqual([
      { a: "fire", b: "water", relation: "tension" },
      { a: "water", b: "air", relation: "neutral" },
    ]);
    expect(structure.repeatedNumbers).toEqual([{ number: 7, count: 2 }]);
    expect(structure.repeatedSuits).toEqual([]);
  });

  test("does not match a Major number with a Minor number", () => {
    expect(computeComicStructure(["major_07_chariot", "cups_07"]).repeatedNumbers).toEqual([]);
  });

  test("element relations do not depend on the order", () => {
    expect(elementRelation("air", "fire")).toBe("support");
    expect(elementRelation("fire", "air")).toBe("support");
    expect(elementRelation("earth", "earth")).toBe("same");
  });
});
