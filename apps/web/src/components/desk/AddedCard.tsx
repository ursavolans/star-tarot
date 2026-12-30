import { isTarot, type DrawEntry } from "@tarot-learn/domain";
import { BookOpenText, Plus } from "lucide-react";
import { useState } from "react";
import { db } from "../../db/tarot-db.ts";
import {
  useAllDecks,
  useCardInfo,
  useDeckName,
  useJournal,
  type CloseUpTarget,
} from "../../journal.tsx";
import { CardThumb } from "../CardArt.tsx";
import { IconButton } from "../controls.tsx";
import { ReferenceSheet } from "../ReferenceSheet.tsx";
import { CardPickerSheet } from "./CardPickerSheet.tsx";

/** A card from another deck beside the main one (FR-08.2). A stored one is always shown. */
export function AddedCard({
  draw,
  onLookCloser,
}: {
  draw: DrawEntry;
  onLookCloser: (target: CloseUpTarget) => void;
}) {
  const { dict, settings } = useJournal();
  const cardInfo = useCardInfo();
  const deckName = useDeckName();
  const [sheet, setSheet] = useState<"pick" | "reference" | null>(null);

  if (!draw.companion) {
    return (
      settings.mixDecks && (
        <>
          <button
            type="button"
            onClick={() => setSheet("pick")}
            className="flex min-h-11 w-full items-center gap-2 border-t border-hairline text-[14px] text-ink-secondary active:opacity-70"
          >
            <Plus size={16} />
            {dict.mix.add}
          </button>
          <AddedCardPicker draw={draw} open={sheet === "pick"} onClose={() => setSheet(null)} />
        </>
      )
    );
  }

  const { cardId, deckId } = draw.companion;
  const info = cardInfo(cardId, deckId);
  const reference = info.card ? dict.desk.capClassical : dict.oracle.book;
  return (
    <div className="flex w-full items-center border-t border-hairline py-2">
      <button
        type="button"
        aria-label={`${dict.desk.lookCloser}: ${info.title}`}
        onClick={() => onLookCloser({ cardId, deckId })}
        className="flex min-w-0 flex-1 items-center gap-3 text-left active:opacity-80"
      >
        <CardThumb cardId={cardId} deckId={deckId} className="card-art h-[44px] shrink-0" />
        <span className="min-w-0">
          <span className="font-display italic block text-[18px] leading-snug text-balance">
            {info.title}
          </span>
          <span className="block truncate font-mono text-[12px] text-ink-muted">
            {deckName(info.deck)}
          </span>
        </span>
      </button>
      <IconButton
        label={`${reference}: ${info.title}`}
        className="-mr-2 text-ink-muted"
        onClick={() => setSheet("reference")}
      >
        <BookOpenText size={18} />
      </IconButton>
      <ReferenceSheet info={info} open={sheet === "reference"} onClose={() => setSheet(null)} />
    </div>
  );
}

/** Starts from the deck that was mixed in last time, or else pairs tarot with something else. */
export function AddedCardPicker({
  draw,
  open,
  onClose,
}: {
  draw: DrawEntry;
  open: boolean;
  onClose: () => void;
}) {
  const { dict, draws } = useJournal();
  const allDecks = useAllDecks();
  const isWithTarot = isTarot(allDecks.find((deck) => deck.id === draw.deckId)?.system ?? "waite");
  const choices = allDecks.filter((deck) => deck.id !== draw.deckId);
  const usualId =
    draw.companion?.deckId ?? draws.find((other) => other.companion)?.companion?.deckId;
  const first =
    choices.find((deck) => deck.id === usualId) ??
    choices.find((deck) => isTarot(deck.system) !== isWithTarot) ??
    choices[0];

  return (
    <CardPickerSheet
      open={open}
      title={dict.mix.pickTitle}
      deckId={first?.id}
      deckChoices={choices}
      withDraw
      onClose={onClose}
      onPick={(cardId, deckId) => {
        void db.draws.update(draw.id, { companion: { cardId, deckId } });
        onClose();
      }}
    />
  );
}
