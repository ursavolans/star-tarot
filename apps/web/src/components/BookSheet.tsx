import { patchExtraCard } from "../db/tarot-db.ts";
import { useJournal, type CardInfo } from "../journal.tsx";
import { BottomSheet } from "./BottomSheet.tsx";
import { AutosaveTextarea } from "./controls.tsx";

/** The author's words about a card that has no classical reference (FR-08.4). */
export function BookSheet({
  info: { cardId, deck, title },
  open,
  onClose,
}: {
  info: CardInfo;
  open: boolean;
  onClose: () => void;
}) {
  const { dict } = useJournal();
  return (
    <BottomSheet open={open} title={title} closeLabel={dict.common.close} onClose={onClose}>
      <h3 className="mb-2 text-[14px] text-ink-secondary">{dict.oracle.bookTitle}</h3>
      <div className="flex rounded-capsule border border-hairline px-4 pt-3 pb-1">
        <AutosaveTextarea
          minRows={4}
          value={deck.extraCards.find((card) => card.id === cardId)?.text ?? ""}
          onSave={(text) => patchExtraCard(deck.id, cardId, { text })}
          savedLabel={dict.common.saved}
          aria-label={dict.oracle.bookTitle}
          placeholder={dict.oracle.bookPlaceholder}
          className="text-[17px] placeholder:text-ink-muted"
        />
      </div>
      <p className="mt-3 text-[14px] leading-snug text-ink-secondary">{dict.oracle.bookNote}</p>
    </BottomSheet>
  );
}
