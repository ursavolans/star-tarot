import type { SymbolEntry } from "@tarot-learn/domain";
import { formatCards } from "../../i18n/index.ts";
import { useJournal } from "../../journal.tsx";
import { LoupeCrop } from "../LoupeCrop.tsx";

export function countCards(entry: SymbolEntry): number {
  return new Set(entry.pins.map((pin) => pin.cardId)).size;
}

/** Symbol Dictionary (DS-07, FR-03.3): every motif shown by a fragment of a real card. */
export function SymbolGrid({ entries }: { entries: SymbolEntry[] }) {
  const { settings, go } = useJournal();
  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-5 px-5">
      {entries.map((entry) => (
        <button
          key={entry.symbol.id}
          type="button"
          onClick={() => go.symbol(entry.symbol.id)}
          className="flex min-w-0 flex-col items-center text-center active:opacity-70"
        >
          <LoupeCrop pin={entry.pins[0]!} className="loupe-ringed w-full max-w-[100px]" />
          <span className="mt-2 w-full truncate text-[15px]">
            {entry.symbol.name[settings.locale]}
          </span>
          <span className="text-[13px] text-ink-muted">
            {formatCards(countCards(entry), settings.locale)}
          </span>
        </button>
      ))}
    </div>
  );
}
