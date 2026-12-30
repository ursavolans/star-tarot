import type { DrawEntry } from "@tarot-learn/domain";
import { useState } from "react";
import { drawCardIds, randomOrientation } from "../cards.ts";
import { createDraw } from "../db/tarot-db.ts";
import { useJournal, type CloseUpTarget } from "../journal.tsx";
import { CardDossier } from "./desk/CardDossier.tsx";
import { CardPickerSheet } from "./desk/CardPickerSheet.tsx";
import { EmptyDesk, type DeskDraft } from "./desk/EmptyDesk.tsx";
import type { DeskAttentionState } from "./Sky.tsx";

export const EMPTY_DRAFT: DeskDraft = { question: "", lens: null };

export function DeskScreen({
  activeDraw,
  draft,
  onDraftChange,
  onLookCloser,
  deskState,
  onDeskStateChange,
  onGuestAwayChange,
}: {
  activeDraw: DrawEntry | null;
  draft: DeskDraft;
  onDraftChange: (draft: DeskDraft) => void;
  onLookCloser: (target: CloseUpTarget) => void;
  deskState: DeskAttentionState;
  onDeskStateChange: (state: DeskAttentionState) => void;
  onGuestAwayChange: (away: boolean) => void;
}) {
  const { dict, settings, activeDeck } = useJournal();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [newDrawId, setNewDrawId] = useState<string | null>(null);

  async function logCard(cardId: string, source: DrawEntry["source"], deckId = activeDeck.id) {
    const entry = await createDraw({
      cardId,
      source,
      orientation: source === "draw" ? randomOrientation(activeDeck, settings) : "upright",
      deckId,
      ...draft,
    });
    setNewDrawId(entry.id);
    setPickerOpen(false);
    onDraftChange(EMPTY_DRAFT);
    onDeskStateChange("rest");
  }

  return (
    <>
      {activeDraw ? (
        <CardDossier
          key={activeDraw.id}
          draw={activeDraw}
          isNew={activeDraw.id === newDrawId}
          deskState={deskState}
          onDeskStateChange={onDeskStateChange}
          onGuestAwayChange={onGuestAwayChange}
          onLookCloser={onLookCloser}
        />
      ) : (
        <EmptyDesk
          draft={draft}
          onDraftChange={onDraftChange}
          onDraw={() => void logCard(drawCardIds(activeDeck, 1)[0]!, "draw")}
          onOpenPicker={() => setPickerOpen(true)}
        />
      )}
      <CardPickerSheet
        open={pickerOpen}
        title={dict.desk.pickerTitle}
        onClose={() => setPickerOpen(false)}
        onPick={(cardId, deckId) => void logCard(cardId, "table", deckId)}
      />
    </>
  );
}
