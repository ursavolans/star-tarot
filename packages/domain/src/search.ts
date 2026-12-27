import MiniSearch from "minisearch";
import { CANONICAL_CARDS, getCardById } from "./cards.ts";
import { translateCardTitle } from "./translator.ts";
import type { CanonicalCard, DeckTranslation } from "./types.ts";

interface IndexedCardDoc {
  id: string;
  ruClassical: string;
  enClassical: string;
  ruIndie: string;
  enIndie: string;
  roman: string;
  keywords: string;
}

function normalizeQuery(input: string): string {
  return input.trim().toLowerCase().replaceAll("ё", "е");
}

/**
 * Builds a unified bilingual (RU + EN) + active indie-deck search index (FR-06.7, TS-07).
 */
export function createCardSearchIndex(
  cards: readonly CanonicalCard[] = CANONICAL_CARDS,
  translation?: DeckTranslation,
): (query: string) => CanonicalCard[] {
  const mini = new MiniSearch<IndexedCardDoc>({
    fields: ["ruClassical", "enClassical", "ruIndie", "enIndie", "roman", "keywords"],
    storeFields: ["id"],
    processTerm: (term) => normalizeQuery(term),
    searchOptions: {
      prefix: true,
      fuzzy: 0.2,
      boost: { ruIndie: 3, enIndie: 3, ruClassical: 2.5, enClassical: 2.5, roman: 1.5 },
    },
  });

  const docs: IndexedCardDoc[] = cards.map((card) => {
    const ruT = translateCardTitle(card, "ru", translation);
    const enT = translateCardTitle(card, "en", translation);
    return {
      id: card.id,
      ruClassical: card.name.ru,
      enClassical: card.name.en,
      ruIndie: ruT.primaryTitle,
      enIndie: enT.primaryTitle,
      roman: card.roman ?? String(card.number),
      keywords: [...card.keywords.ru, ...card.keywords.en].join(" "),
    };
  });

  mini.addAll(docs);

  return (query: string): CanonicalCard[] => {
    const trimmed = normalizeQuery(query);
    if (!trimmed) {
      return [...cards];
    }

    const hits = mini.search(trimmed);
    const found: CanonicalCard[] = [];
    for (const hit of hits) {
      const card = getCardById(String(hit.id));
      if (card) found.push(card);
    }
    return found;
  };
}
