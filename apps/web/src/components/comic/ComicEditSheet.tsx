import { usesReversed, type Comic } from "@tarot-learn/domain";
import { RotateCw } from "lucide-react";
import { useState } from "react";
import { db, removeWithUndo } from "../../db/tarot-db.ts";
import { useAllDecks, useCardInfo, useJournal } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { CardThumb } from "../CardArt.tsx";
import { IconButton } from "../controls.tsx";
import { CardPickerSheet } from "../desk/CardPickerSheet.tsx";
import { QuestionField } from "../QuestionField.tsx";

/** Corrections in one place, so the board itself stays calm. */
export function ComicEditSheet({
  comic,
  open,
  onClose,
}: {
  comic: Comic;
  open: boolean;
  onClose: () => void;
}) {
  const { dict, settings } = useJournal();
  const cardInfo = useCardInfo();
  const allDecks = useAllDecks();
  const [question, setQuestion] = useState(comic.question);
  const [replacing, setReplacing] = useState<number | null>(null);

  const cards = comic.cards.map(({ deckId = comic.deckId, ...card }) => ({
    ...card,
    deckId,
    info: cardInfo(card.cardId, deckId),
  }));

  function patchCard(index: number, patch: Partial<Comic["cards"][number]>) {
    void db.comics.update(comic.id, {
      cards: comic.cards.map((card, i) => (i === index ? { ...card, ...patch } : card)),
    });
  }

  return (
    <>
      <BottomSheet
        open={open && replacing === null}
        title={dict.comic.editCards}
        closeLabel={dict.common.close}
        onClose={onClose}
      >
        <QuestionField
          value={question}
          onChange={(next) => {
            setQuestion(next);
            void db.comics.update(comic.id, { question: next });
          }}
        />
        <ol className="mt-3">
          {cards.map(({ cardId, orientation, deckId, info }, index) => (
            <li
              key={`${index}-${cardId}`}
              className="flex items-center gap-3 border-b border-hairline py-2.5 last:border-0"
            >
              <CardThumb
                cardId={cardId}
                deckId={deckId}
                reversed={orientation === "reversed"}
                className="h-[72px] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display truncate text-[19px]">{info.title}</p>
                <button
                  type="button"
                  aria-label={`${dict.comic.replace}: ${info.title}`}
                  onClick={() => setReplacing(index)}
                  className="min-h-11 text-[15px] text-ink-secondary underline decoration-rule underline-offset-4"
                >
                  {dict.comic.replace}
                </button>
              </div>
              {usesReversed(info.deck, settings) && (
                <IconButton
                  label={`${dict.comic.flip}: ${info.title}`}
                  onClick={() =>
                    patchCard(index, {
                      orientation: orientation === "reversed" ? "upright" : "reversed",
                    })
                  }
                >
                  <RotateCw size={19} />
                </IconButton>
              )}
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => {
            onClose();
            void removeWithUndo(db.comics, comic.id, dict.comic.deleted);
          }}
          className="mx-auto mt-2 block min-h-11 px-3 text-[15px] text-ink-secondary"
        >
          {dict.comic.delete}
        </button>
      </BottomSheet>
      <CardPickerSheet
        open={open && replacing !== null}
        title={dict.comic.pickTitle
          .replace("{n}", String((replacing ?? 0) + 1))
          .replace("{total}", String(comic.cards.length))}
        deckId={replacing === null ? comic.deckId : cards[replacing]?.deckId}
        deckChoices={settings.mixDecks ? allDecks : undefined}
        exclude={comic.cards.map((card) => card.cardId)}
        onClose={() => setReplacing(null)}
        onPick={(cardId, deckId) => {
          if (replacing !== null) {
            patchCard(replacing, {
              cardId,
              deckId: deckId === comic.deckId ? undefined : deckId,
            });
          }
          setReplacing(null);
        }}
      />
    </>
  );
}
