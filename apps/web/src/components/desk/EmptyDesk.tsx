import { canDraw, CARD_BACK_ID, type FocusLens } from "@tarot-learn/domain";
import { formatFullDay, lineOfTheDay } from "../../i18n/index.ts";
import { useJournal } from "../../journal.tsx";
import { CardScan } from "../CardArt.tsx";
import { Button } from "../controls.tsx";
import { DeckButton } from "../decks/DeckSheet.tsx";
import { LensChips, QuestionField } from "../QuestionField.tsx";

export interface DeskDraft {
  question: string;
  lens: FocusLens | null;
}

export function EmptyDesk({
  draft,
  onDraftChange,
  onDraw,
  onOpenPicker,
}: {
  draft: DeskDraft;
  onDraftChange: (draft: DeskDraft) => void;
  onDraw: () => void;
  onOpenPicker: () => void;
}) {
  const { dict, settings, activeDeck } = useJournal();
  // An oracle that is still being filled is only logged from the table (FR-08.3).
  const isDrawable = canDraw(activeDeck);

  return (
    <div className="empty-desk">
      <div>
        <p className="empty-date">{formatFullDay(new Date(), settings.locale)}</p>
        <h1 className="empty-quote">{lineOfTheDay(dict.desk.emptyQuotes)}</h1>
      </div>

      <div className="empty-center">
        <button
          type="button"
          onClick={isDrawable ? onDraw : onOpenPicker}
          aria-label={isDrawable ? dict.desk.drawCard : dict.desk.logTable}
          className="deck"
        >
          {[0, 1, 2].map((layer) => (
            <CardScan key={layer} cardId={CARD_BACK_ID} className="card-art" />
          ))}
        </button>
        <DeckButton className="mx-auto mt-1 max-w-full" />
      </div>

      <div className="empty-bottom">
        <QuestionField
          value={draft.question}
          onChange={(question) => onDraftChange({ ...draft, question })}
          lens={draft.lens}
          onLensChange={(lens) => onDraftChange({ ...draft, lens })}
        />
        <LensChips value={draft.lens} onChange={(lens) => onDraftChange({ ...draft, lens })} />

        <div className="mt-2.5 flex flex-col gap-1">
          <Button onClick={onOpenPicker} className="w-full">
            {dict.desk.logTable}
          </Button>
          {isDrawable && (
            <button
              type="button"
              onClick={onDraw}
              className="min-h-11 w-full text-[14.5px] font-medium text-ink active:opacity-70"
            >
              {dict.desk.drawCard}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
