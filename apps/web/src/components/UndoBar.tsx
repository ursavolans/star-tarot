import { useJournal } from "../journal.tsx";
import { useUndoOffer } from "../undo.ts";

/** Quiet way back after a deletion. Sheets render their own copy because they cover the page. */
export function UndoBar({ className = "" }: { className?: string }) {
  const { dict } = useJournal();
  const offer = useUndoOffer();
  return (
    <div role="status" className={className}>
      {offer && (
        <div className="mx-5 mb-2.5 flex items-center justify-between gap-3 rounded-control bg-ink pl-4 text-[15px] text-canvas">
          {offer.message}
          <button type="button" onClick={offer.restore} className="min-h-12 px-4 font-medium">
            {dict.common.undo}
          </button>
        </div>
      )}
    </div>
  );
}
