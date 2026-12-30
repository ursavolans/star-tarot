import type { Shelf } from "@tarot-learn/domain";
import { ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { createShelf } from "../../db/tarot-db.ts";
import { formatCards } from "../../i18n/index.ts";
import { useCardTitle, useJournal } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { CardThumb } from "../CardArt.tsx";
import { Button } from "../controls.tsx";
import { ShelfNameForm } from "./ShelfNameForm.tsx";

export function ShelfRow({ shelf }: { shelf: Shelf }) {
  const { dict, settings, go } = useJournal();
  const cardTitle = useCardTitle();
  return (
    <section>
      <h2>
        <button
          type="button"
          onClick={() => go.shelf(shelf.id)}
          className="flex min-h-12 w-full items-center gap-2.5 px-5 text-left active:opacity-70"
        >
          <span className="font-display italic min-w-0 truncate text-[22px]">{shelf.name}</span>
          <span className="shrink-0 text-[13px] text-ink-muted">
            {shelf.cardIds.length > 0
              ? formatCards(shelf.cardIds.length, settings.locale)
              : dict.shelves.empty}
          </span>
          <ChevronRight size={18} className="ml-auto shrink-0 text-ink-muted" />
        </button>
      </h2>
      {shelf.cardIds.length > 0 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-4">
          {shelf.cardIds.map((cardId) => (
            <button
              key={cardId}
              type="button"
              aria-label={cardTitle(cardId)}
              onClick={() => go.card(cardId)}
              className="shrink-0 active:opacity-70"
            >
              <CardThumb cardId={cardId} className="card-art h-[124px]" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/** Feeling Shelves (DS-10, FR-05). */
export function ShelvesTab() {
  const { dict, shelves, go } = useJournal();
  const [naming, setNaming] = useState(false);

  async function create(name: string) {
    setNaming(false);
    go.shelf((await createShelf(name)).id);
  }

  if (shelves.length === 0) {
    return (
      <div className="px-5 pt-3">
        <p className="pb-4 text-[16px] leading-relaxed text-ink-secondary">{dict.shelves.intro}</p>
        <ShelfNameForm onSubmit={(name) => void create(name)} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {shelves.map((shelf) => (
        <ShelfRow key={shelf.id} shelf={shelf} />
      ))}
      <Button tone="quiet" className="mx-5 mt-2" onClick={() => setNaming(true)}>
        <Plus size={18} />
        {dict.shelves.new}
      </Button>
      <BottomSheet
        open={naming}
        title={dict.shelves.new}
        closeLabel={dict.common.close}
        onClose={() => setNaming(false)}
      >
        <ShelfNameForm onSubmit={(name) => void create(name)} />
      </BottomSheet>
    </div>
  );
}
