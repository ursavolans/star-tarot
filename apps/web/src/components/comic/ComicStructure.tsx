import {
  ELEMENT_LABELS,
  computeComicStructure,
  getRankName,
  isTarot,
  translateSuitHeader,
  type Comic,
} from "@tarot-learn/domain";
import { useAllDecks, useCardTitle, useJournal } from "../../journal.tsx";

/** Facts from card metadata, opened on request (FR-04.5, X-01). */
export function ComicStructure({ comic }: { comic: Comic }) {
  const { dict, settings } = useJournal();
  const deck = useAllDecks().find(({ id }) => id === comic.deckId);
  const system = deck && isTarot(deck.system) ? deck.system : undefined;
  const cardTitle = useCardTitle();
  const { locale } = settings;
  const facts = computeComicStructure(comic.cards.map((card) => card.cardId));
  const text = dict.comic;

  const rows: [string, string][] = [
    ...facts.elements.map(({ a, b, relation }): [string, string] => [
      a === b
        ? ELEMENT_LABELS[a][locale]
        : `${ELEMENT_LABELS[a][locale]} + ${ELEMENT_LABELS[b][locale]}`,
      text.relation[relation],
    ]),
    ...facts.repeatedSuits.map(({ suit, count }): [string, string] => [
      `${translateSuitHeader(suit, locale, deck?.translation, system)} ×${count}`,
      text.repeatSuit,
    ]),
    ...facts.repeatedNumbers.map(({ number, count }): [string, string] => [
      `${number > 10 ? getRankName(number, system)[locale] : number} ×${count}`,
      text.repeatNumber,
    ]),
  ];

  return (
    <dl className="-mt-1 flex flex-col gap-2 text-[15px] leading-snug">
      {facts.majorCardIds.length > 0 ? (
        <Fact
          term={comic.cards
            .filter((card) => facts.majorCardIds.includes(card.cardId))
            .map((card) => cardTitle(card.cardId, card.deckId ?? comic.deckId))
            .join(", ")}
          detail={text.structureAnchor}
        />
      ) : (
        <p className="text-ink-secondary">{text.structureNoMajors}</p>
      )}
      {rows.map(([term, detail], index) => (
        <Fact key={index} term={term} detail={detail} />
      ))}
    </dl>
  );
}

function Fact({ term, detail }: { term: string; detail: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-hairline pb-2 last:border-0">
      <dt>{term}</dt>
      <dd className="text-right text-ink-secondary">{detail}</dd>
    </div>
  );
}
