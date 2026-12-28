import {
  CARD_BACK_ID,
  entryCardIds,
  findDeckOfCard,
  getLibraryDeck,
  holdsCard,
  LIBRARY_DECKS,
  nameCard,
  STARTER_DECK,
  type AppSettings,
  type CardPin,
  type Comic,
  type CustomSymbol,
  type Deck,
  type DrawEntry,
  type PersonalMeaning,
  type ReferenceCard,
  type Shelf,
  type SymbolPin,
} from "@tarot-learn/domain";
import { createContext, useCallback, useContext, useMemo } from "react";
import type { Dictionary } from "./i18n/index.ts";

/** Everything the user has saved, plus the words for the current language. */
export interface Journal {
  settings: AppSettings;
  dict: Dictionary;
  draws: DrawEntry[];
  personalMeanings: PersonalMeaning[];
  comics: Comic[];
  shelves: Shelf[];
  symbolPins: SymbolPin[];
  customSymbols: CustomSymbol[];
  /** The user's own decks. Built-in ones are in `LIBRARY_DECKS`. */
  decks: Deck[];
  /** The deck on the Desk: one of the user's or a built-in one. */
  activeDeck: Deck;
  /** Moves between places in the app. */
  go: {
    desk: () => void;
    draw: (drawId: string) => void;
    comic: (comicId: string) => void;
    card: (cardId: string) => void;
    symbol: (symbolId: string) => void;
    shelf: (shelfId: string) => void;
    deck: (deckId: string) => void;
  };
  /** Opens the choice of a deck on top of any screen. */
  chooseDeck: () => void;
}

const JournalContext = createContext<Journal | null>(null);
export const JournalProvider = JournalContext.Provider;

export function useJournal(): Journal {
  const journal = useContext(JournalContext);
  if (!journal) throw new Error("useJournal needs a JournalProvider");
  return journal;
}

/** Every deck the app can show: the user's own ones first. */
export function useAllDecks(): readonly Deck[] {
  const { decks } = useJournal();
  return useMemo(() => [...decks, ...LIBRARY_DECKS], [decks]);
}

export function useDeckName(): (deck: Deck) => string {
  const { locale } = useJournal().settings;
  return (deck) => getLibraryDeck(deck.id)?.title[locale] ?? deck.name;
}

export const isOwnDeck = (deck: Deck) => !getLibraryDeck(deck.id);

/** One card as it looks and is called in one deck. */
export interface CardInfo {
  cardId: string;
  deck: Deck;
  title: string;
  /** Classical name of a renamed card, or the number and the name in the other language. */
  subtitle: string;
  /** Missing for a card that only its own deck knows. */
  card: ReferenceCard | undefined;
  /** `library`: a shipped scan. `photo`: the user's own. `blank`: no photo yet. */
  art: { kind: "library" } | { kind: "photo"; imageId: string } | { kind: "blank" };
  /** Height divided by width. */
  ratio: number;
}

/**
 * Looks a card up in its deck. An entry passes its own `deckId`. Everything else is shown from the
 * deck on the Desk, or else from the deck where the card was met last.
 */
export function useCardInfo(): (cardId: string, deckId?: string) => CardInfo {
  const { settings, dict, draws, activeDeck } = useJournal();
  const allDecks = useAllDecks();
  const lastMetIn = useMemo(() => {
    const met = new Map<string, string>();
    for (const { cardId, deckId, companion } of draws) {
      if (!met.has(cardId)) met.set(cardId, deckId);
      if (companion && !met.has(companion.cardId)) met.set(companion.cardId, companion.deckId);
    }
    return met;
  }, [draws]);

  return useCallback(
    (cardId, deckId) => {
      const { locale, showClassicalHint } = settings;
      const deck =
        findDeckOfCard(
          cardId,
          // Without a preference a built-in picture is better than an empty place.
          [...LIBRARY_DECKS, ...allDecks],
          deckId ? [deckId] : [activeDeck.id, lastMetIn.get(cardId)],
        ) ?? STARTER_DECK;
      const names = nameCard(cardId, locale, deck);
      const card = names?.card;
      const image = deck.images[cardId];
      const isLibraryArt = !isOwnDeck(deck) && holdsCard(deck, cardId);
      const hint = names?.classicalTitle
        ? [showClassicalHint && `≈ ${names.classicalTitle}`]
        : [
            card?.suit ? null : (card?.roman ?? card?.number),
            card?.epithet?.[locale],
            card?.name[locale === "ru" ? "en" : "ru"],
          ];
      return {
        cardId,
        deck,
        title: names?.title ?? (cardId === CARD_BACK_ID ? dict.decks.back : dict.decks.unknownCard),
        subtitle: hint.filter(Boolean).join(" · "),
        card,
        art: isLibraryArt
          ? { kind: "library" }
          : image
            ? { kind: "photo", imageId: image.id }
            : { kind: "blank" },
        ratio: deck.ratio,
      };
    },
    [settings, dict, allDecks, activeDeck, lastMetIn],
  );
}

export function useCardTitle(): (cardId: string, deckId?: string) => string {
  const cardInfo = useCardInfo();
  return (cardId, deckId) => cardInfo(cardId, deckId).title;
}

/** How often each card has come up. */
export function useTimesMet(): ReadonlyMap<string, number> {
  const { draws } = useJournal();
  return useMemo(() => {
    const counts = new Map<string, number>();
    for (const cardId of draws.flatMap(entryCardIds)) {
      counts.set(cardId, (counts.get(cardId) ?? 0) + 1);
    }
    return counts;
  }, [draws]);
}

/** What the close-up of a card opens with. */
export interface CloseUpTarget {
  cardId: string;
  /** The deck on the Desk when it is not given. */
  deckId?: string;
  reversed?: boolean;
  showPins?: boolean;
  pin?: CardPin;
}
