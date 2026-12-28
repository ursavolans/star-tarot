import {
  buildMinorCards,
  CANONICAL_CARDS,
  WAITE_RANKS,
  WAITE_SUITS,
  type RankTemplate,
  type SuitMeta,
} from "./cards.ts";
import { LENORMAND_CARDS } from "./lenormand.ts";
import { MARSEILLE_MAJORS, MARSEILLE_RANKS, MARSEILLE_SUITS } from "./marseille.ts";
import { THOTH_ACES, THOTH_MAJORS, THOTH_PIPS, THOTH_RANKS, THOTH_SUITS } from "./thoth.ts";
import type {
  CanonicalCard,
  DeckSystem,
  LocalizedText,
  ReferenceCard,
  Suit,
  TarotSystem,
} from "./types.ts";

const byNumber = (a: CanonicalCard, b: CanonicalCard) => a.number - b.number;

/** The majors of another tarot: the shared card with what this system changes in it. */
function majorsWith(changes: Record<string, Partial<CanonicalCard>>): CanonicalCard[] {
  return CANONICAL_CARDS.filter((card) => card.arcana === "major")
    .map((card) => ({ ...card, ...changes[card.id] }))
    .toSorted(byNumber);
}

const toText = ([ru, en]: readonly [string, string]): LocalizedText => ({ ru, en });

const THOTH_RANK_TEMPLATES: readonly RankTemplate[] = WAITE_RANKS.map((rank) => ({
  ...rank,
  ...THOTH_RANKS[rank.number],
}));

/** Every numbered Thoth card has its own title, so each one also gets its own reference. */
function buildThothMinors(): CanonicalCard[] {
  return buildMinorCards(THOTH_SUITS, THOTH_RANK_TEMPLATES).map((card) => {
    if (card.number === 1) return { ...card, epithet: THOTH_ACES[card.suit!] };
    const pip = card.courtRank ? undefined : THOTH_PIPS[card.suit!][card.number - 2];
    if (!pip) return card;
    return {
      ...card,
      epithet: toText(pip.title),
      essence: toText(pip.essence),
      // The words shared by a rank ("dialogue, balance") contradict titles like Dominion.
      keywords: { ru: [], en: [] },
      light: toText(pip.light),
      shadow: toText(pip.shadow),
    };
  });
}

const TAROT: Record<
  TarotSystem,
  { cards: readonly CanonicalCard[]; suits: readonly SuitMeta[]; ranks: readonly RankTemplate[] }
> = {
  waite: { cards: CANONICAL_CARDS, suits: WAITE_SUITS, ranks: WAITE_RANKS },
  marseille: {
    cards: [...majorsWith(MARSEILLE_MAJORS), ...buildMinorCards(MARSEILLE_SUITS, MARSEILLE_RANKS)],
    suits: MARSEILLE_SUITS,
    ranks: MARSEILLE_RANKS,
  },
  thoth: {
    cards: [...majorsWith(THOTH_MAJORS), ...buildThothMinors()],
    suits: THOTH_SUITS,
    ranks: THOTH_RANK_TEMPLATES,
  },
};

export const TAROT_SYSTEMS = Object.keys(TAROT) as TarotSystem[];

export function isTarot(system: DeckSystem): system is TarotSystem {
  return system in TAROT;
}

/** The 78 cards in the order of this tarot (FR-08.1). Card ids are the same in every system. */
export function tarotCards(system: TarotSystem): readonly CanonicalCard[] {
  return TAROT[system].cards;
}

/** The fixed list of cards of a system. An oracle has none (FR-08.3). */
export function systemCards(system: DeckSystem): readonly ReferenceCard[] {
  if (isTarot(system)) return tarotCards(system);
  return system === "lenormand" ? LENORMAND_CARDS : [];
}

const BY_ID = new Map(
  ([...TAROT_SYSTEMS, "lenormand"] as const).map((system) => [
    system as DeckSystem,
    new Map(systemCards(system).map((card) => [card.id, card])),
  ]),
);

export function getCard(cardId: string, system: DeckSystem = "waite"): ReferenceCard | undefined {
  return BY_ID.get(system)?.get(cardId);
}

export function getSuitMeta(suit: Suit, system: TarotSystem = "waite"): SuitMeta {
  return TAROT[system].suits.find((item) => item.suit === suit)!;
}

/** What a rank is called: 1 is the Ace, 11–14 are the court. */
export function getRankName(rank: number, system: TarotSystem = "waite"): LocalizedText {
  const { ru, en } = TAROT[system].ranks[rank - 1]!;
  return { ru, en };
}
