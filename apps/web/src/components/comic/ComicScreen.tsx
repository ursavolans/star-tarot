import {
  canDraw,
  CARD_BACK_ID,
  type Comic,
  type ComicRoles,
  type DeckCard,
} from "@tarot-learn/domain";
import { useState } from "react";
import { drawCardIds, randomOrientation } from "../../cards.ts";
import { createComic } from "../../db/tarot-db.ts";
import { formatFullDay, lineOfTheDay } from "../../i18n/index.ts";
import { useAllDecks, useJournal, type CloseUpTarget } from "../../journal.tsx";
import { CardScan } from "../CardArt.tsx";
import { Button } from "../controls.tsx";
import { DeckButton } from "../decks/DeckSheet.tsx";
import { CardPickerSheet } from "../desk/CardPickerSheet.tsx";
import { QuestionField } from "../QuestionField.tsx";
import { ComicBoard } from "./ComicBoard.tsx";

const ROLE_SETS: ComicRoles[] = ["free", "situation", "cause"];

/** Practice: Comic (DS-09, FR-04). Starts the same two ways as the daily card. */
export function ComicScreen({
  comic,
  question,
  onQuestionChange,
  onLookCloser,
}: {
  comic: Comic | null;
  question: string;
  onQuestionChange: (question: string) => void;
  onLookCloser: (target: CloseUpTarget) => void;
}) {
  const { dict, settings, activeDeck } = useJournal();
  const [size, setSize] = useState<"2" | "3">("3");
  const [roles, setRoles] = useState<ComicRoles>("free");
  const [picked, setPicked] = useState<DeckCard[] | null>(null);
  const allDecks = useAllDecks();
  const total = Number(size);
  const isDrawable = canDraw(activeDeck, total);
  // The presets name three positions, so a pair stays free (FR-04.1).
  const activeRoles = total === 3 ? roles : "free";
  const roleNames = activeRoles === "free" ? null : dict.comic.roles[activeRoles];

  if (comic) return <ComicBoard key={comic.id} comic={comic} onLookCloser={onLookCloser} />;

  async function start(cards: DeckCard[], random: boolean) {
    await createComic({
      deckId: activeDeck.id,
      question,
      roles: activeRoles,
      cards: cards.map(({ cardId, deckId }) => ({
        cardId,
        orientation: random ? randomOrientation(activeDeck, settings) : "upright",
        ...(deckId === activeDeck.id ? {} : { deckId }),
      })),
    });
    onQuestionChange("");
  }

  function pick(cardId: string, deckId: string) {
    const next = [...(picked ?? []), { cardId, deckId }];
    if (next.length < total) {
      setPicked(next);
    } else {
      setPicked(null);
      void start(next, false);
    }
  }

  const draw = () =>
    void start(
      drawCardIds(activeDeck, total).map((cardId) => ({ cardId, deckId: activeDeck.id })),
      true,
    );

  return (
    <div className="empty-desk">
      <div>
        <p className="empty-date">{formatFullDay(new Date(), settings.locale)}</p>
        <h1 className="empty-quote">{lineOfTheDay(dict.comic.quotes)}</h1>
      </div>

      <div className="empty-center">
        <button
          type="button"
          onClick={isDrawable ? draw : () => setPicked([])}
          aria-label={isDrawable ? dict.comic.draw : dict.comic.fromTable}
          className="flex w-full justify-center gap-3 active:opacity-80"
        >
          {Array.from({ length: total }, (_, index) => (
            <span key={index} className="comic-back text-center">
              <CardScan cardId={CARD_BACK_ID} className="card-art w-full" />
              {roleNames && (
                <span className="mt-1.5 block font-mono text-[12px] text-ink-muted">
                  {roleNames[index]}
                </span>
              )}
            </span>
          ))}
        </button>
        <DeckButton className="mx-auto mt-1 max-w-full" />
      </div>

      <div className="empty-bottom">
        <div role="group" aria-label={dict.comic.sizeLabel} className="seg-underline">
          {(
            [
              ["2", dict.comic.two],
              ["3", dict.comic.three],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={size === key}
              onClick={() => setSize(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {total === 3 && (
          <div
            role="group"
            aria-label={dict.comic.rolesLabel}
            className="underline-strip no-scrollbar overflow-x-auto"
          >
            {ROLE_SETS.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={roles === key}
                onClick={() => setRoles(key)}
              >
                {key === "free" ? dict.comic.rolesFree : dict.comic.roles[key].join(" · ")}
              </button>
            ))}
          </div>
        )}

        <QuestionField value={question} onChange={onQuestionChange} />

        <div className="mt-2.5 flex flex-col gap-1">
          <Button onClick={() => setPicked([])} className="w-full">
            {dict.comic.fromTable}
          </Button>
          {isDrawable && (
            <button
              type="button"
              onClick={draw}
              className="min-h-11 w-full text-[14.5px] font-medium text-ink active:opacity-70"
            >
              {dict.comic.draw}
            </button>
          )}
        </div>
      </div>

      <CardPickerSheet
        open={picked !== null}
        title={
          roleNames?.[picked?.length ?? 0] ??
          dict.comic.pickTitle
            .replace("{n}", String((picked?.length ?? 0) + 1))
            .replace("{total}", size)
        }
        deckChoices={settings.mixDecks ? allDecks : undefined}
        exclude={picked?.map((card) => card.cardId)}
        onClose={() => setPicked(null)}
        onPick={pick}
      />
    </div>
  );
}
