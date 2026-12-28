import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { createShelf, toggleOnShelf } from "../../db/tarot-db.ts";
import { formatCards } from "../../i18n/index.ts";
import { useJournal } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { ShelfNameForm } from "./ShelfNameForm.tsx";

/** One card may stand on several shelves (FR-05.2), so every row is a switch. */
export function ToShelfSheet({
  open,
  cardId,
  onClose,
}: {
  open: boolean;
  cardId: string;
  onClose: () => void;
}) {
  const { dict, settings, shelves } = useJournal();
  const [adding, setAdding] = useState(false);
  const showForm = adding || shelves.length === 0;

  return (
    <BottomSheet
      open={open}
      title={dict.shelves.sheetTitle}
      closeLabel={dict.common.close}
      onClose={() => {
        setAdding(false);
        onClose();
      }}
    >
      <ul>
        {shelves.map((shelf) => {
          const isOn = shelf.cardIds.includes(cardId);
          return (
            <li key={shelf.id} className="border-b border-hairline">
              <button
                type="button"
                aria-pressed={isOn}
                onClick={() => void toggleOnShelf(shelf, cardId)}
                className="flex min-h-14 w-full items-center gap-3 text-left active:opacity-70"
              >
                <span className="min-w-0 flex-1">
                  <span className="font-display block truncate text-[19px]">{shelf.name}</span>
                  <span className="text-[13px] text-ink-muted">
                    {formatCards(shelf.cardIds.length, settings.locale)}
                  </span>
                </span>
                <span
                  className={`flex size-7 items-center justify-center rounded-full border ${
                    isOn ? "border-transparent bg-accent text-on-accent" : "border-rule"
                  }`}
                >
                  {isOn && <Check size={16} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {showForm ? (
        <ShelfNameForm
          onSubmit={(name) => {
            setAdding(false);
            void createShelf(name, [cardId]);
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="flex min-h-14 w-full items-center gap-2 text-[16px] font-medium"
        >
          <Plus size={19} />
          {dict.shelves.new}
        </button>
      )}
    </BottomSheet>
  );
}
