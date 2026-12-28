import { CARD_BACK_ID } from "./decks.ts";
import { getCard, isTarot, systemCards, tarotCards } from "./systems.ts";
import type { CourtRank, Deck, LocalizedText, ReferenceCard, Suit, TarotSystem } from "./types.ts";

const SUIT_WORDS: Record<Suit, string[]> = {
  wands: [
    "wands",
    "wand",
    "rods",
    "staves",
    "batons",
    "baton",
    "жезлы",
    "жезлов",
    "жезл",
    "посохи",
  ],
  cups: ["cups", "cup", "chalices", "coupes", "coupe", "кубки", "кубков", "кубок", "чаши", "чаш"],
  swords: ["swords", "sword", "epees", "epee", "мечи", "мечей", "меч"],
  pentacles: [
    "pentacles",
    "pentacle",
    "coins",
    "coin",
    "disks",
    "disk",
    "discs",
    "disc",
    "deniers",
    "denier",
    "пентакли",
    "пентаклей",
    "монеты",
    "монет",
    "диски",
    "дисков",
    "динарии",
    "динариев",
    "денарии",
    "денариев",
  ],
};

/** Index 0 is the Ace. */
const NUMBER_WORDS: string[][] = [
  ["ace", "as", "туз"],
  ["two", "двойка"],
  ["three", "тройка"],
  ["four", "четверка"],
  ["five", "пятерка"],
  ["six", "шестерка"],
  ["seven", "семерка"],
  ["eight", "восьмерка"],
  ["nine", "девятка"],
  ["ten", "десятка"],
];

const COURT_WORDS: string[][] = [
  ["page", "valet", "jack", "паж", "валет"],
  ["knight", "cavalier", "chevalier", "рыцарь", "кавалер", "всадник"],
  ["queen", "reine", "королева"],
  ["king", "roi", "roy", "король"],
];

/** In the Thoth tarot the Knight stands where other decks have a King (FR-08.7). */
const THOTH_COURT_WORDS: string[][] = [
  ["princess", "принцесса"],
  ["prince", "принц"],
  ["queen", "королева"],
  ["knight", "king", "рыцарь", "король"],
];

const COURT_RANKS: CourtRank[] = ["page", "knight", "queen", "king"];

const BACK_WORDS = ["back", "cardback", "рубашка"];

const MAJOR_WORDS = /^(major|majors|arcana|trump|trumps|старший|старшие|аркан|арканы)$/;

/** Short names used by widely shared scan sets, such as `ar17` or `cuqu`. */
const SHORT_NAME = /^(ar|wa|cu|sw|pe) ?(\d\d|ac|pa|kn|qu|ki)$/;
const SHORT_SUITS: Record<string, Suit> = {
  wa: "wands",
  cu: "cups",
  sw: "swords",
  pe: "pentacles",
};
const SHORT_RANKS: Record<string, number> = { ac: 1, pa: 11, kn: 12, qu: 13, ki: 14 };

function toWords(text: string): string[] {
  return (
    text
      .replace(/([a-zа-яё])([A-ZА-ЯЁ])/g, "$1 $2")
      .toLowerCase()
      .replaceAll("ё", "е")
      // French names of old decks: épées, bâtons.
      .replace(/[éèêâ]/g, (letter) => (letter === "â" ? "a" : "e"))
      .replace(/(\p{L})(\d)/gu, "$1 $2")
      .replace(/(\d)(\p{L})/gu, "$1 $2")
      .split(/[^\p{L}\d]+/u)
      .filter((word) => word && word !== "the" && word !== "of")
  );
}

const minorId = (suit: Suit, rank: number) => `${suit}_${String(rank).padStart(2, "0")}`;

const hasPhrase = (words: string[], phrase: string[]) =>
  phrase.length > 0 && phrase.every((word) => words.includes(word));

type ImportDeck = Pick<Deck, "system" | "translation" | "extraCards">;

function hasName(words: string[], name: LocalizedText | undefined): boolean {
  return Boolean(
    name && (hasPhrase(words, toWords(name.en)) || hasPhrase(words, toWords(name.ru))),
  );
}

/** Recognises a card in a file name: names in both languages, numbers, and the deck's own names. */
export function matchCardFile(fileName: string, deck: ImportDeck): string | null {
  const base = fileName.replace(/\.[^.]+$/, "");
  const words = toWords(base);

  const exact = getCard(base.toLowerCase(), deck.system);
  if (exact) return exact.id;
  if (BACK_WORDS.some((word) => words.includes(word))) return CARD_BACK_ID;

  const extra = deck.extraCards.find((card) => hasPhrase(words, toWords(card.name)));
  if (extra) return extra.id;
  const renamed = Object.entries(deck.translation.cards ?? {}).find(([, name]) =>
    hasName(words, name),
  );
  if (renamed) return renamed[0];

  if (isTarot(deck.system)) return matchTarotFile(words, deck.system, deck.translation);
  return deck.system === "lenormand" ? matchLenormandFile(words) : null;
}

function matchTarotFile(
  words: string[],
  system: TarotSystem,
  translation: Deck["translation"],
): string | null {
  const majors = tarotCards(system).filter((card) => card.arcana === "major");

  const short = SHORT_NAME.exec(words.join(" "));
  if (short) {
    const suit = SHORT_SUITS[short[1]!];
    const number = SHORT_RANKS[short[2]!] ?? Number(short[2]);
    if (!suit) return majors.find((card) => card.number === number)?.id ?? null;
    return getCard(minorId(suit, number))?.id ?? null;
  }

  const suit = (Object.keys(SUIT_WORDS) as Suit[]).find((key) => {
    const own = translation.suits?.[key];
    return (
      SUIT_WORDS[key].some((word) => words.includes(word)) ||
      [own?.en, own?.ruNom, own?.ruGen].some((name) => name && hasPhrase(words, toWords(name)))
    );
  });
  if (suit) {
    const rankWords = [...NUMBER_WORDS, ...(system === "thoth" ? THOTH_COURT_WORDS : COURT_WORDS)];
    const named = rankWords.findIndex(
      (names, index) =>
        names.some((name) => words.includes(name)) ||
        (index >= 10 && hasName(words, translation.courts?.[COURT_RANKS[index - 10]!])),
    );
    if (named >= 0) return minorId(suit, named + 1);
    const number = words.map(Number).findLast((value) => value >= 1 && value <= 14);
    return number ? minorId(suit, number) : null;
  }

  // The names of this tarot come first, then the ones known from Waite–Smith.
  const byName =
    majors.find((card) => hasName(words, card.name)) ??
    tarotCards(system).find((card) => hasName(words, card.epithet)) ??
    majors.find((card) => hasName(words, getCard(card.id)?.name));
  if (byName) return byName.id;
  if (words.some((word) => MAJOR_WORDS.test(word))) {
    return (
      majors.find(
        (card) =>
          words.includes(card.roman?.toLowerCase() ?? "") ||
          words.some((word) => /^\d+$/.test(word) && Number(word) === card.number),
      )?.id ?? null
    );
  }
  return null;
}

function matchLenormandFile(words: string[]): string | null {
  const cards = systemCards("lenormand");
  const byName = cards.find(
    (card: ReferenceCard) =>
      hasName(words, card.name) || card.aliases?.some((alias) => hasPhrase(words, toWords(alias))),
  );
  if (byName) return byName.id;
  // A number alone is enough here, because all 36 cards are numbered.
  const isNumbered =
    words.length === 1 || words.includes("lenormand") || words.includes("ленорман");
  const number = isNumbered && words.map(Number).find((value) => value >= 1 && value <= 36);
  return cards.find((card) => card.number === number)?.id ?? null;
}

const CAMERA_WORDS =
  /^(img|image|dsc|dscn|pxl|photo|picture|scan|screenshot|card|фото|скан|карта)$/;

/** The name of an oracle card taken from its file, or `null` when the file says nothing. */
export function nameFromFile(fileName: string): string | null {
  const text = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/([a-zа-яё])([A-ZА-ЯЁ])/g, "$1 $2")
    .replace(/[_\s-]+/g, " ")
    .replace(/^\d+[.)]?\s*/, "")
    .trim();
  const words = toWords(text);
  const isNamed = words.some((word) => /^\p{L}{2,}$/u.test(word) && !CAMERA_WORDS.test(word));
  const isCamera = words.some((word) => CAMERA_WORDS.test(word));
  return isNamed && !isCamera ? text.charAt(0).toUpperCase() + text.slice(1) : null;
}

/** Finds a card for every file. When two files name one card, the first one keeps it. */
export function matchFilesByName(
  fileNames: readonly string[],
  deck: ImportDeck,
): (string | null)[] {
  const taken = new Set<string>();
  return fileNames.map((name) => {
    const cardId = matchCardFile(name, deck);
    if (!cardId || taken.has(cardId)) return null;
    taken.add(cardId);
    return cardId;
  });
}

/** Usual printed orders of the suits after the Majors. The first is Waite's own. */
export const SUIT_ORDERS: readonly (readonly Suit[])[] = [
  ["wands", "cups", "swords", "pentacles"],
  ["cups", "pentacles", "swords", "wands"],
  ["swords", "wands", "cups", "pentacles"],
];

/** The cards of a deck in the order they were printed: majors, then suits from Ace to King. */
export function printedOrder(
  system: Deck["system"],
  suitOrder: readonly Suit[] = SUIT_ORDERS[0]!,
): string[] {
  const cards = systemCards(system);
  if (!isTarot(system)) return cards.map((card) => card.id);
  return [
    ...cards.filter((card) => card.arcana === "major").map((card) => card.id),
    ...suitOrder.flatMap((suit) => Array.from({ length: 14 }, (_, i) => minorId(suit, i + 1))),
  ];
}

/** Lays numbered files out over the given cards. */
export function matchFilesByOrder(
  fileNames: readonly string[],
  cardIds: readonly string[],
): (string | null)[] {
  const collator = new Intl.Collator(undefined, { numeric: true });
  const result: (string | null)[] = fileNames.map(() => null);
  fileNames
    .map((name, index) => ({ name, index }))
    .toSorted((a, b) => collator.compare(a.name, b.name))
    .forEach(({ index }, position) => {
      result[index] = cardIds[position] ?? null;
    });
  return result;
}
