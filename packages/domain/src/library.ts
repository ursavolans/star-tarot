import { DeckSchema, type Deck, type DeckSystem, type LocalizedText } from "./types.ts";

export const STARTER_DECK_ID = "waite-smith-1909";

/** A deck that comes with the app (FR-06.1). Its pictures are files, not records on the device. */
export interface LibraryDeck extends Deck {
  title: LocalizedText;
  /** Who made the scans. Shown next to the deck when their terms ask for it. */
  source?: string;
}

function libraryDeck(
  id: string,
  system: DeckSystem,
  ratio: number,
  title: LocalizedText,
  source?: string,
): LibraryDeck {
  const createdAt = "2026-12-28T00:00:00.000Z";
  return {
    ...DeckSchema.parse({ id, name: title.en, system, ratio, createdAt }),
    title,
    source,
  };
}

/** Built-in decks. The first one is the starter deck. */
export const LIBRARY_DECKS: readonly LibraryDeck[] = [
  libraryDeck(STARTER_DECK_ID, "waite", 1.73, {
    ru: "Уэйт–Смит 1909",
    en: "Waite–Smith 1909",
  }),
  libraryDeck(
    "dodal-1701",
    "marseille",
    1.83,
    { ru: "Марсель, Жан Додаль", en: "Marseille, Jean Dodal" },
    "BnF / Gallica",
  ),
  libraryDeck(
    "petit-lenormand-1895",
    "lenormand",
    1.48,
    { ru: "Малая Ленорман", en: "Petit Lenormand" },
    "BnF / Gallica",
  ),
];

export const STARTER_DECK = LIBRARY_DECKS[0]!;

export function getLibraryDeck(deckId: string): LibraryDeck | undefined {
  return LIBRARY_DECKS.find((deck) => deck.id === deckId);
}
