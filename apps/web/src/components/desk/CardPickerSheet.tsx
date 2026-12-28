import { canDraw, createCardSearchIndex, isTarot, type Deck } from "@tarot-learn/domain";
import { Check, Plus } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { drawCardIds } from "../../cards.ts";
import { addExtraCard } from "../../db/tarot-db.ts";
import { useAllDecks, useCardInfo, useJournal, useTimesMet } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { CardThumb } from "../CardArt.tsx";
import { EmptyNote, SearchField } from "../controls.tsx";
import { DeckChips } from "../decks/DeckChips.tsx";

const NO_CARDS: readonly string[] = [];

/**
 * Card search (DS-14, FR-01.2): type a few letters, tap once. With `selected` it stays open. In an
 * oracle a new name becomes a new card (FR-08.3).
 */
export function CardPickerSheet({
  open,
  title,
  deckId,
  deckChoices,
  withDraw = false,
  exclude = NO_CARDS,
  selected,
  photo,
  actions,
  onClose,
  onPick,
}: {
  open: boolean;
  title: string;
  /** The deck to choose from; the one on the Desk when it is not given. */
  deckId?: string;
  /** Lets the user take the card from any of these decks. */
  deckChoices?: readonly Deck[];
  /** Also offers to draw a card from the chosen deck. */
  withDraw?: boolean;
  exclude?: readonly string[];
  selected?: readonly string[];
  /** The picture being named; it stays in sight while searching. */
  photo?: string;
  /** Choices that are not cards, shown above the list. */
  actions?: readonly (readonly [label: string, onChoose: () => void])[];
  onClose: () => void;
  onPick: (cardId: string, deckId: string) => void;
}) {
  const { dict, activeDeck } = useJournal();
  const cardInfo = useCardInfo();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const wantedId = chosenId ?? deckId;
  const deck = useAllDecks().find(({ id }) => id === wantedId) ?? activeDeck;
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const searchCards = useMemo(() => createCardSearchIndex(deck), [deck]);
  const results = useMemo(
    () => searchCards(query).filter((cardId) => !exclude.includes(cardId)),
    [searchCards, query, exclude],
  );

  const timesMet = useTimesMet();

  const isOracle = deck.system === "oracle";
  const typed = query.trim();
  const newName =
    isOracle && typed && !deck.extraCards.some((card) => isSameName(card.name, typed))
      ? typed.charAt(0).toLocaleUpperCase() + typed.slice(1)
      : null;

  function close() {
    setQuery("");
    setChosenId(null);
    onClose();
  }

  function pick(cardId: string) {
    setQuery("");
    onPick(cardId, deck.id);
    // The next search can start at once: several cards in a row, no extra taps.
    inputRef.current?.focus();
  }

  return (
    <BottomSheet
      full
      open={open}
      title={title}
      closeLabel={dict.common.close}
      initialFocus={inputRef}
      onClose={close}
    >
      <div className="sticky top-0 z-10 bg-mat pb-2">
        {deckChoices && (
          <DeckChips
            decks={deckChoices}
            value={deck.id}
            onChange={setChosenId}
            className="mb-1.5"
          />
        )}
        <div className="flex items-center gap-3.5">
          {photo && <img src={photo} alt="" className="h-24 rounded-thumb" />}
          <SearchField
            inputRef={inputRef}
            value={query}
            onChange={setQuery}
            placeholder={dict.desk.pickerPlaceholder[isTarot(deck.system) ? "tarot" : deck.system]}
            clearLabel={dict.common.clear}
            className="min-w-0 flex-1 bg-canvas"
          />
        </div>
      </div>

      {withDraw && !query && canDraw(deck) && (
        <button
          type="button"
          onClick={() => pick(drawCardIds(deck, 1)[0]!)}
          className="min-h-11 w-full border-b border-hairline text-left text-[15px] font-medium"
        >
          {dict.desk.drawCard}
        </button>
      )}
      {actions && !query && (
        <div className="flex flex-wrap gap-x-5 border-b border-hairline pb-1">
          {actions.map(([label, onChoose]) => (
            <button
              key={label}
              type="button"
              onClick={onChoose}
              className="min-h-11 text-[15px] font-medium"
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {newName && (
        <button
          type="button"
          onClick={() => void addExtraCard(deck.id, newName).then(pick)}
          className="flex w-full items-center gap-3.5 border-b border-hairline py-2 text-left active:opacity-70"
        >
          <span className="flex h-[60px] w-[35px] shrink-0 items-center justify-center rounded-thumb border border-dashed border-ink-muted">
            <Plus size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="font-display block truncate text-[19px] leading-snug">{newName}</span>
            <span className="block text-[13px] text-ink-muted">{dict.oracle.addNew}</span>
          </span>
        </button>
      )}

      {results.length === 0 ? (
        !newName && (
          <EmptyNote>{isOracle ? dict.oracle.pickerEmpty : dict.desk.pickerNoResults}</EmptyNote>
        )
      ) : (
        <ul>
          {results.map((cardId) => {
            const info = cardInfo(cardId, deck.id);
            const isSelected = selected?.includes(cardId);
            return (
              <li key={cardId} className="border-b border-hairline last:border-0">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => pick(cardId)}
                  className="flex w-full items-center gap-3.5 py-2 text-left active:opacity-70"
                >
                  <CardThumb cardId={cardId} deckId={deck.id} className="h-[60px] shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="font-display block truncate text-[19px] leading-snug">
                      {info.title}
                    </span>
                    <span className="block truncate text-[13px] text-ink-muted">
                      {info.subtitle}
                    </span>
                  </span>
                  {timesMet.has(cardId) && (
                    <span className="shrink-0 font-mono text-[13px] text-gold-ink">
                      ×{timesMet.get(cardId)}
                    </span>
                  )}
                  {isSelected && <Check size={20} className="mr-1 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </BottomSheet>
  );
}

const isSameName = (a: string, b: string) =>
  a.localeCompare(b, undefined, { sensitivity: "base" }) === 0;
