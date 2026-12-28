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
    <div className="flex flex-1 flex-col px-5 pb-5">
      <p className="text-center text-[14px] text-ink-secondary">
        {formatFullDay(new Date(), settings.locale)}
      </p>
      <h1 className="font-display mx-auto mt-1 max-w-[310px] text-center text-[28px] leading-[1.15] text-balance">
        {lineOfTheDay(dict.desk.emptyQuotes)}
      </h1>

      <div className="deck-stage">
        <div className="prism size-[min(330px,39dvh)]" />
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
      </div>
      <DeckButton className="mx-auto -mt-2.5 max-w-full" />

      <QuestionField
        value={draft.question}
        onChange={(question) => onDraftChange({ ...draft, question })}
        lens={draft.lens}
        onLensChange={(lens) => onDraftChange({ ...draft, lens })}
      />
      <div className="mt-2">
        <LensChips value={draft.lens} onChange={(lens) => onDraftChange({ ...draft, lens })} />
      </div>

      <div className={`mt-3 grid gap-2.5 ${isDrawable ? "grid-cols-2" : ""}`}>
        <Button onClick={onOpenPicker}>{dict.desk.logTable}</Button>
        {isDrawable && (
          <Button tone="quiet" onClick={onDraw}>
            {dict.desk.drawCard}
          </Button>
        )}
      </div>
    </div>
  );
}
