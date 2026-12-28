import MiniSearch from "minisearch";
import { getCardById } from "./cards.ts";
import { deckCardIds, nameCard } from "./decks.ts";
import { STARTER_DECK } from "./library.ts";
import { getCard } from "./systems.ts";
import type { Deck } from "./types.ts";

interface IndexedCardDoc {
  id: string;
  ruClassical: string;
  enClassical: string;
  ruIndie: string;
  enIndie: string;
  number: string;
  other: string;
  keywords: string;
}

function normalizeQuery(input: string): string {
  return input.trim().toLowerCase().replaceAll("ё", "е");
}

/**
 * Builds a unified bilingual (RU + EN) and own-deck search index (FR-06.7, TS-07). The search
 * answers with card ids; an empty query lists every card of the deck.
 */
export function createCardSearchIndex(
  deck: Pick<Deck, "system" | "translation" | "extraCards"> = STARTER_DECK,
): (query: string) => string[] {
  const mini = new MiniSearch<IndexedCardDoc>({
    fields: ["ruClassical", "enClassical", "ruIndie", "enIndie", "number", "other", "keywords"],
    storeFields: ["id"],
    processTerm: (term) => normalizeQuery(term),
    searchOptions: {
      prefix: true,
      fuzzy: 0.2,
      boost: { ruIndie: 3, enIndie: 3, ruClassical: 2.5, enClassical: 2.5, number: 1.5 },
    },
  });

  const cardIds = deckCardIds(deck);
  mini.addAll(
    cardIds.map((id): IndexedCardDoc => {
      const card = getCard(id, deck.system);
      const shared = getCardById(id);
      return {
        id,
        ruClassical: `${card?.name.ru ?? ""} ${card?.epithet?.ru ?? ""}`,
        enClassical: `${card?.name.en ?? ""} ${card?.epithet?.en ?? ""}`,
        ruIndie: nameCard(id, "ru", deck)?.title ?? "",
        enIndie: nameCard(id, "en", deck)?.title ?? "",
        number: card ? (card.roman ?? String(card.number)) : "",
        // Someone who knows the Waite–Smith names still finds the card in another tarot.
        other: [shared?.name.ru, shared?.name.en, ...(card?.aliases ?? [])].join(" "),
        keywords: card ? [...card.keywords.ru, ...card.keywords.en].join(" ") : "",
      };
    }),
  );

  return (query) => {
    const trimmed = normalizeQuery(query);
    return trimmed ? mini.search(trimmed).map((hit) => String(hit.id)) : cardIds;
  };
}
