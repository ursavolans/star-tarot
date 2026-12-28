import { STARTER_DECK_ID } from "./library.ts";
import type { LocalizedText, SymbolPin } from "./types.ts";

export type PinSize = SymbolPin["radiusSize"];

/** Loupe radius as a share of the card width (FR-03.4: three fixed sizes). */
export const PIN_RADIUS: Record<PinSize, number> = { s: 0.09, m: 0.14, l: 0.21 };

export interface SymbolTag {
  id: string;
  name: LocalizedText;
}

/** Recurring motifs that make the dictionary useful on the first day (FR-03.1, D8). */
export const STARTER_SYMBOLS: readonly SymbolTag[] = [
  { id: "water", name: { ru: "Вода", en: "Water" } },
  { id: "light", name: { ru: "Свет", en: "Light" } },
  { id: "sun", name: { ru: "Солнце", en: "Sun" } },
  { id: "moon", name: { ru: "Луна", en: "Moon" } },
  { id: "mountains", name: { ru: "Горы", en: "Mountains" } },
  { id: "path", name: { ru: "Дорога", en: "Path" } },
  { id: "pillars", name: { ru: "Столпы", en: "Pillars" } },
  { id: "flowers", name: { ru: "Цветы", en: "Flowers" } },
  { id: "crown", name: { ru: "Корона", en: "Crown" } },
  { id: "blindfold", name: { ru: "Повязка", en: "Blindfold" } },
  { id: "bird", name: { ru: "Птица", en: "Bird" } },
  { id: "horse", name: { ru: "Конь", en: "Horse" } },
  { id: "dog", name: { ru: "Собака", en: "Dog" } },
  { id: "boat", name: { ru: "Лодка", en: "Boat" } },
  { id: "wings", name: { ru: "Крылья", en: "Wings" } },
];

/** Symbol, card, centre as a share of the scan's width and height, loupe size. */
const STARTER_PIN_ROWS: readonly (readonly [string, string, number, number, PinSize])[] = [
  ["water", "major_17_star", 0.279, 0.747, "l"],
  ["water", "major_14_temperance", 0.432, 0.82, "m"],
  ["water", "major_18_moon", 0.742, 0.85, "m"],
  ["water", "major_03_empress", 0.883, 0.508, "m"],
  ["water", "cups_01", 0.51, 0.828, "l"],
  ["water", "cups_05", 0.208, 0.723, "m"],
  ["water", "cups_12", 0.688, 0.849, "m"],
  ["water", "pentacles_02", 0.82, 0.776, "m"],
  ["water", "swords_02", 0.776, 0.634, "l"],
  ["water", "swords_06", 0.802, 0.899, "m"],
  ["water", "swords_08", 0.583, 0.903, "m"],
  ["light", "major_09_hermit", 0.156, 0.224, "m"],
  ["light", "major_01_magician", 0.185, 0.143, "m"],
  ["light", "major_16_tower", 0.766, 0.127, "l"],
  ["light", "major_17_star", 0.503, 0.182, "l"],
  ["sun", "major_19_sun", 0.503, 0.2, "l"],
  ["sun", "major_00_fool", 0.839, 0.072, "l"],
  ["sun", "major_13_death", 0.893, 0.372, "m"],
  ["sun", "major_14_temperance", 0.161, 0.556, "m"],
  ["moon", "major_18_moon", 0.508, 0.213, "l"],
  ["moon", "major_02_high_priestess", 0.628, 0.795, "l"],
  ["moon", "cups_08", 0.271, 0.244, "m"],
  ["moon", "swords_02", 0.695, 0.163, "m"],
  ["mountains", "major_00_fool", 0.742, 0.579, "l"],
  ["mountains", "major_04_emperor", 0.852, 0.383, "m"],
  ["mountains", "major_06_lovers", 0.456, 0.742, "l"],
  ["mountains", "major_08_strength", 0.096, 0.678, "m"],
  ["mountains", "major_09_hermit", 0.773, 0.849, "l"],
  ["mountains", "major_20_judgement", 0.219, 0.553, "m"],
  ["mountains", "cups_08", 0.198, 0.526, "l"],
  ["mountains", "swords_01", 0.299, 0.842, "l"],
  ["mountains", "wands_12", 0.167, 0.8, "m"],
  ["path", "major_18_moon", 0.539, 0.677, "m"],
  ["path", "major_14_temperance", 0.107, 0.684, "m"],
  ["path", "pentacles_01", 0.695, 0.803, "l"],
  ["pillars", "major_02_high_priestess", 0.107, 0.441, "l"],
  ["pillars", "major_05_hierophant", 0.156, 0.353, "l"],
  ["pillars", "major_11_justice", 0.859, 0.322, "l"],
  ["pillars", "major_18_moon", 0.854, 0.427, "m"],
  ["pillars", "pentacles_03", 0.484, 0.759, "l"],
  ["flowers", "major_00_fool", 0.833, 0.271, "m"],
  ["flowers", "major_01_magician", 0.464, 0.7, "m"],
  ["flowers", "major_08_strength", 0.396, 0.435, "m"],
  ["flowers", "major_13_death", 0.646, 0.144, "l"],
  ["flowers", "major_14_temperance", 0.766, 0.579, "m"],
  ["flowers", "major_19_sun", 0.198, 0.454, "l"],
  ["flowers", "cups_06", 0.247, 0.374, "m"],
  ["crown", "major_03_empress", 0.448, 0.172, "l"],
  ["crown", "major_04_emperor", 0.461, 0.168, "m"],
  ["crown", "major_05_hierophant", 0.503, 0.169, "l"],
  ["crown", "major_11_justice", 0.487, 0.247, "m"],
  ["crown", "major_16_tower", 0.305, 0.101, "l"],
  ["crown", "swords_01", 0.495, 0.116, "l"],
  ["crown", "swords_13", 0.326, 0.284, "m"],
  ["blindfold", "swords_02", 0.49, 0.394, "m"],
  ["blindfold", "swords_08", 0.396, 0.294, "m"],
  ["bird", "major_17_star", 0.836, 0.289, "m"],
  ["bird", "cups_01", 0.5, 0.098, "l"],
  ["bird", "pentacles_09", 0.719, 0.252, "m"],
  ["bird", "swords_13", 0.352, 0.182, "s"],
  ["horse", "major_13_death", 0.672, 0.365, "l"],
  ["horse", "major_19_sun", 0.646, 0.696, "l"],
  ["horse", "cups_12", 0.766, 0.493, "l"],
  ["horse", "pentacles_12", 0.76, 0.42, "l"],
  ["horse", "swords_12", 0.227, 0.469, "l"],
  ["horse", "wands_06", 0.844, 0.578, "l"],
  ["horse", "wands_12", 0.24, 0.414, "l"],
  ["dog", "major_00_fool", 0.789, 0.699, "m"],
  ["dog", "major_18_moon", 0.339, 0.603, "l"],
  ["dog", "pentacles_10", 0.719, 0.758, "l"],
  ["boat", "major_13_death", 0.143, 0.664, "s"],
  ["boat", "pentacles_02", 0.755, 0.714, "m"],
  ["boat", "swords_06", 0.25, 0.861, "l"],
  ["boat", "wands_03", 0.76, 0.797, "s"],
  ["wings", "major_06_lovers", 0.841, 0.2, "l"],
  ["wings", "major_14_temperance", 0.133, 0.278, "l"],
  ["wings", "major_20_judgement", 0.784, 0.176, "l"],
  ["wings", "cups_02", 0.721, 0.141, "m"],
];

export interface CardPin extends Omit<SymbolPin, "createdAt"> {
  isStarter: boolean;
}

export const STARTER_PINS: readonly CardPin[] = STARTER_PIN_ROWS.map(
  ([symbolId, cardId, x, y, radiusSize]) => ({
    id: `starter:${symbolId}:${cardId}`,
    deckId: STARTER_DECK_ID,
    cardId,
    symbolId,
    x,
    y,
    radiusSize,
    note: "",
    isStarter: true,
  }),
);

/**
 * Starter pins plus the user's own. A note on a starter pin is stored as the user's pin with
 * `starterId`, so the shipped data stays untouched (FR-03.4) and the spot is not shown twice.
 */
export function mergePins(userPins: readonly SymbolPin[]): CardPin[] {
  const annotated = new Set(userPins.map((pin) => pin.starterId).filter(Boolean));
  return [
    ...userPins.map((pin) => ({ ...pin, isStarter: false })),
    ...STARTER_PINS.filter((pin) => !annotated.has(pin.id)),
  ];
}

export function pinsForCard(
  deckId: string,
  cardId: string,
  userPins: readonly SymbolPin[],
): CardPin[] {
  return mergePins(userPins).filter((pin) => pin.deckId === deckId && pin.cardId === cardId);
}

export interface SymbolEntry {
  symbol: SymbolTag;
  pins: CardPin[];
}

/** Cross-card index (FR-03.3): the user's own finds first, then the widest motifs. */
export function buildSymbolIndex(
  userPins: readonly SymbolPin[],
  customSymbols: readonly SymbolTag[],
): SymbolEntry[] {
  const pins = mergePins(userPins);
  return [...customSymbols, ...STARTER_SYMBOLS]
    .map((symbol) => ({ symbol, pins: pins.filter((pin) => pin.symbolId === symbol.id) }))
    .filter((entry) => entry.pins.length > 0)
    .toSorted((a, b) => ownPinCount(b) - ownPinCount(a) || b.pins.length - a.pins.length);
}

function ownPinCount(entry: SymbolEntry): number {
  return entry.pins.filter((pin) => !pin.isStarter).length;
}
