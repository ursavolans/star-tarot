import { describe, expect, test } from "bun:test";
import {
  canDraw,
  deckCardIds,
  findDeckOfCard,
  nameCard,
  photographedCount,
  usesReversed,
  withCardName,
} from "./decks.ts";
import {
  matchCardFile,
  matchFilesByName,
  matchFilesByOrder,
  nameFromFile,
  printedOrder,
} from "./deck-import.ts";
import { getLibraryDeck, STARTER_DECK } from "./library.ts";
import { DeckSchema, type DeckSystem } from "./types.ts";

const emptyDeck = (system: DeckSystem) =>
  DeckSchema.parse({ id: system, name: system, system, createdAt: "2026-12-28T08:00:00.000Z" });

const deck = DeckSchema.parse({
  id: "deck-1",
  name: "Moon garden",
  createdAt: "2026-12-28T08:00:00.000Z",
  images: { cups_01: { id: "a", size: 1 }, card_back: { id: "b", size: 1 } },
  translation: { suits: { swords: { en: "Moths", ruNom: "Мотыльки", ruGen: "Мотыльков" } } },
  extraCards: [{ id: "extra-1", name: "Лунная кошка" }],
});

describe("Own decks (FR-06.2, FR-06.5, FR-06.9)", () => {
  test("starts empty and counts an extra card, but not the back", () => {
    const empty = DeckSchema.parse({ id: "d", name: "New", createdAt: "2026-12-28T08:00:00.000Z" });
    expect(photographedCount(empty)).toBe(0);
    expect(deckCardIds(empty)).toHaveLength(78);
    expect(deckCardIds(deck)).toHaveLength(79);
    expect(photographedCount(deck)).toBe(1);
  });

  test("names cards from the deck and keeps the classical name as a hint", () => {
    expect(nameCard("swords_11", "ru", deck)).toMatchObject({
      title: "Паж Мотыльков",
      classicalTitle: "Паж Мечей",
    });
    expect(nameCard("cups_11", "ru", deck)?.classicalTitle).toBeNull();
    expect(nameCard("extra-1", "en", deck)?.title).toBe("Лунная кошка");
    expect(nameCard("extra-1", "en", STARTER_DECK)).toBeNull();
  });

  test("gives one card its own name and takes it back", () => {
    const named = withCardName(deck.translation, "major_00_fool", "ru", "Путник");
    expect(nameCard("major_00_fool", "ru", { ...deck, translation: named })?.title).toBe("Путник");
    // The other language keeps the classical name until it gets its own.
    expect(nameCard("major_00_fool", "en", { ...deck, translation: named })?.title).toBe(
      "The Fool",
    );
    expect(withCardName(named, "major_00_fool", "ru", "").cards).toEqual({});
  });
});

describe("Batch photo mapping (FR-06.3)", () => {
  test.each([
    ["major_17_star.webp", "major_17_star"],
    ["17-TheStar.jpg", "major_17_star"],
    ["RWS_Tarot_09_Hermit.jpg", "major_09_hermit"],
    ["Major Arcana 12.png", "major_12_hanged_man"],
    ["major_XVIII.png", "major_18_moon"],
    ["Императрица.jpg", "major_03_empress"],
    ["04 Император.jpg", "major_04_emperor"],
    ["Cups01.jpg", "cups_01"],
    ["page-of-swords.jpeg", "swords_11"],
    ["Тройка Жезлов.png", "wands_03"],
    ["Четвёрка мечей.png", "swords_04"],
    ["RWS1909 - Coins 02.jpeg", "pentacles_02"],
    ["cuqu.jpg", "cups_13"],
    ["ar00.jpg", "major_00_fool"],
    ["IMG_4471.HEIC", null],
    ["moon garden back.jpg", "card_back"],
  ])("%s", (file, cardId) => {
    expect(matchCardFile(file, STARTER_DECK)).toBe(cardId);
  });

  test("understands the deck's own names", () => {
    expect(matchCardFile("Паж мотыльков.jpg", deck)).toBe("swords_11");
    expect(matchCardFile("moths_3.jpg", deck)).toBe("swords_03");
  });

  test("keeps the first of two files that name one card", () => {
    expect(matchFilesByName(["cups 2.jpg", "cups 2 copy.jpg"], STARTER_DECK)).toEqual([
      "cups_02",
      null,
    ]);
  });

  test("lays numbered files out in the printed order, extras stay free", () => {
    const names = Array.from({ length: 80 }, (_, i) => `scan ${i + 1}.jpg`);
    const mapped = matchFilesByOrder(names, printedOrder("waite"));
    expect(mapped[0]).toBe("major_00_fool");
    expect(mapped[22]).toBe("wands_01");
    expect(mapped[77]).toBe("pentacles_14");
    expect(mapped.slice(78)).toEqual([null, null]);
    expect(new Set(mapped.slice(0, 78)).size).toBe(78);
  });
});

describe("Kinds of deck (FR-08)", () => {
  test("an oracle holds only its own cards and is drawn from once it is whole (FR-08.3)", () => {
    const oracle = {
      ...emptyDeck("oracle"),
      extraCards: ["Маяк", "Гроза"].map((name) => ({ id: name, name, text: "" })),
    };
    expect(deckCardIds(oracle)).toEqual(["Гроза", "Маяк"]);
    expect(nameCard("major_09_hermit", "ru", oracle)).toBeNull();
    expect(canDraw(oracle)).toBe(false);
    expect(canDraw({ ...oracle, isWhole: true }, 2)).toBe(true);
    expect(canDraw({ ...oracle, isWhole: true }, 3)).toBe(false);
    expect(canDraw(emptyDeck("thoth"), 3)).toBe(true);
  });

  test("reversed cards outside tarot are a choice of the deck (FR-08.9)", () => {
    const settings = { reversedEnabled: true };
    expect(usesReversed(emptyDeck("marseille"), settings)).toBe(true);
    expect(usesReversed(emptyDeck("lenormand"), settings)).toBe(false);
    expect(usesReversed({ ...emptyDeck("lenormand"), hasReversed: true }, settings)).toBe(true);
    expect(usesReversed(emptyDeck("waite"), { reversedEnabled: false })).toBe(false);
  });

  test("shows a card with a deck that holds it", () => {
    const decks = [STARTER_DECK, getLibraryDeck("petit-lenormand-1895")!, deck];
    expect(findDeckOfCard("major_09_hermit", decks, ["petit-lenormand-1895"])?.id).toBe(
      STARTER_DECK.id,
    );
    expect(findDeckOfCard("extra-1", decks, [undefined])?.id).toBe("deck-1");
    expect(findDeckOfCard("cups_01", decks, ["deck-1"])?.id).toBe("deck-1");
    expect(findDeckOfCard("gone", decks)).toBeUndefined();
  });

  test.each([
    ["marseille", "Valet de Deniers.jpg", "pentacles_11"],
    ["marseille", "Reine d'épées.jpg", "swords_13"],
    ["marseille", "Major 8.jpg", "major_11_justice"],
    ["marseille", "Папесса.jpg", "major_02_high_priestess"],
    ["thoth", "Knight of Disks.jpg", "pentacles_14"],
    ["thoth", "Принц Кубков.jpg", "cups_12"],
    ["thoth", "Lust.jpg", "major_08_strength"],
    ["thoth", "Dominion.jpg", "wands_02"],
    ["thoth", "Justice.jpg", "major_11_justice"],
    ["lenormand", "12.jpg", "lenormand_12_birds"],
    ["lenormand", "Мыши.png", "lenormand_23_mice"],
    ["lenormand", "IMG_4471.jpg", null],
    ["oracle", "Маяк.jpg", null],
  ] as const)("%s: %s", (system, file, cardId) => {
    expect(matchCardFile(file, emptyDeck(system))).toBe(cardId);
  });

  test("takes the name of an oracle card from its file", () => {
    expect(nameFromFile("07_night-garden.jpg")).toBe("Night garden");
    expect(nameFromFile("Ночной сад.png")).toBe("Ночной сад");
    expect(nameFromFile("IMG_4471.HEIC")).toBeNull();
    expect(nameFromFile("12.jpg")).toBeNull();
  });
});
