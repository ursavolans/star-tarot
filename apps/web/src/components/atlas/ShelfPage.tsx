import type { Shelf } from "@tarot-learn/domain";
import { useState } from "react";
import { db, removeWithUndo, toggleOnShelf } from "../../db/tarot-db.ts";
import { formatCards } from "../../i18n/index.ts";
import { useJournal } from "../../journal.tsx";
import { Button, EmptyNote } from "../controls.tsx";
import { CardPickerSheet } from "../desk/CardPickerSheet.tsx";
import { CardGrid } from "./CardGrid.tsx";
import { EditableTitle } from "./EditableTitle.tsx";

/** One mood shelf (FR-05.1): rename, fill, and browse in one place. */
export function ShelfPage({ shelf }: { shelf: Shelf }) {
  const { dict, settings } = useJournal();
  const [picking, setPicking] = useState(false);

  return (
    <div className="flex flex-1 flex-col px-5 pt-1 pb-6">
      <EditableTitle
        value={shelf.name}
        label={dict.shelves.name}
        onSave={(name) => void db.shelves.update(shelf.id, { name })}
      />
      <p className="detail-sub mb-4">{formatCards(shelf.cardIds.length, settings.locale)}</p>

      {shelf.cardIds.length === 0 ? (
        <EmptyNote>{dict.shelves.empty}</EmptyNote>
      ) : (
        <CardGrid cardIds={shelf.cardIds} />
      )}

      <div className="prism-top mt-6 flex flex-col">
        <Button className="w-full" onClick={() => setPicking(true)}>
          {dict.shelves.addCards}
        </Button>
        <button
          type="button"
          onClick={() => void removeWithUndo(db.shelves, shelf.id, dict.shelves.deleted)}
          className="mx-auto mt-1.5 min-h-11 px-3 text-[14.5px] text-ink-secondary"
        >
          {dict.shelves.delete}
        </button>
      </div>

      <CardPickerSheet
        open={picking}
        title={dict.shelves.pickTitle}
        selected={shelf.cardIds}
        onClose={() => setPicking(false)}
        onPick={(cardId) => void toggleOnShelf(shelf, cardId)}
      />
    </div>
  );
}
