import { holdsCard, type DrawEntry } from "@tarot-learn/domain";
import { ChevronRight, X } from "lucide-react";
import { useState } from "react";
import { db, removeWithUndo, updateAppSettings } from "../../db/tarot-db.ts";
import { useAllDecks, useCardTitle, useJournal } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { CardThumb } from "../CardArt.tsx";
import { IconButton } from "../controls.tsx";
import { DeckChips } from "../decks/DeckChips.tsx";
import { LensChips, QuestionField } from "../QuestionField.tsx";
import { AddedCardPicker } from "./AddedCard.tsx";
import { CardPickerSheet } from "./CardPickerSheet.tsx";

/** Fixes a saved entry: a wrong card, a changed question, or a test entry. */
export function EditDrawSheet({
  draw,
  open,
  onClose,
}: {
  draw: DrawEntry;
  open: boolean;
  onClose: () => void;
}) {
  const { dict } = useJournal();
  const allDecks = useAllDecks();
  const cardTitle = useCardTitle();
  const [question, setQuestion] = useState(draw.question);
  const [picking, setPicking] = useState<"main" | "added" | null>(null);

  // The same archetype in another tarot deck. An oracle card exists only in its own deck.
  const sameCardIn = allDecks.filter((deck) => holdsCard(deck, draw.cardId));

  const update = (patch: Partial<DrawEntry>) => void db.draws.update(draw.id, patch);

  async function remove() {
    onClose();
    // Pins the Desk to this id, so another entry does not slide into its place.
    await updateAppSettings({ deskDrawId: draw.id });
    await removeWithUndo(db.draws, draw.id, dict.desk.deleted);
  }

  return (
    <>
      <BottomSheet
        open={open && picking === null}
        title={dict.desk.editTitle}
        closeLabel={dict.common.close}
        onClose={onClose}
      >
        <button
          type="button"
          onClick={() => setPicking("main")}
          className="flex w-full items-center gap-3.5 text-left active:opacity-70"
        >
          <CardThumb
            cardId={draw.cardId}
            deckId={draw.deckId}
            reversed={draw.orientation === "reversed"}
            className="h-[72px] shrink-0"
          />
          <span className="min-w-0 flex-1">
            <span className="font-display block truncate text-[19px]">
              {cardTitle(draw.cardId, draw.deckId)}
            </span>
            <span className="text-[15px] text-ink-secondary">{dict.desk.changeCard}</span>
          </span>
          <ChevronRight size={18} className="text-ink-muted" />
        </button>
        {sameCardIn.length > 1 && (
          <DeckChips
            decks={sameCardIn}
            value={draw.deckId}
            onChange={(deckId) => update({ deckId })}
            className="mt-2"
          />
        )}
        {draw.companion && (
          <div className="mt-2 flex items-center border-y border-hairline">
            <button
              type="button"
              onClick={() => setPicking("added")}
              className="flex min-w-0 flex-1 items-center gap-3.5 py-2 text-left active:opacity-70"
            >
              <CardThumb {...draw.companion} className="h-[60px] shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="font-display block truncate text-[17px]">
                  {cardTitle(draw.companion.cardId, draw.companion.deckId)}
                </span>
                <span className="text-[15px] text-ink-secondary">{dict.desk.changeCard}</span>
              </span>
            </button>
            <IconButton
              label={dict.mix.remove}
              className="-mr-2.5"
              onClick={() => update({ companion: null })}
            >
              <X size={18} />
            </IconButton>
          </div>
        )}
        <div className="mt-2">
          <QuestionField
            value={question}
            onChange={(next) => {
              setQuestion(next);
              update({ question: next });
            }}
            lens={draw.lens}
            onLensChange={(lens) => update({ lens })}
          />
        </div>
        <div className="mt-2">
          <LensChips value={draw.lens} onChange={(lens) => update({ lens })} />
        </div>
        <button
          type="button"
          onClick={() => void remove()}
          className="mx-auto mt-3 block min-h-11 px-3 text-[15px] text-ink-secondary"
        >
          {dict.desk.delete}
        </button>
      </BottomSheet>
      <CardPickerSheet
        open={open && picking === "main"}
        title={dict.desk.pickerTitle}
        deckId={draw.deckId}
        deckChoices={allDecks}
        onClose={() => setPicking(null)}
        onPick={(cardId, deckId) => {
          update({ cardId, deckId });
          setPicking(null);
        }}
      />
      <AddedCardPicker
        draw={draw}
        open={open && picking === "added"}
        onClose={() => setPicking(null)}
      />
    </>
  );
}
