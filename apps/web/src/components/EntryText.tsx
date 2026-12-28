import type { Comic, DrawEntry } from "@tarot-learn/domain";
import { useJournal } from "../journal.tsx";

/** Question → Reading → Outcome, always in this order (FR-02.4). */
export function EntryText({ entry, clamp = false }: { entry: DrawEntry | Comic; clamp?: boolean }) {
  const { dict } = useJournal();
  const reading = "story" in entry ? entry.story : entry.firstThought;
  const lens = "lens" in entry ? entry.lens : null;
  const lines = clamp ? "line-clamp-2" : "";

  return (
    <span className="block text-[15px] leading-snug">
      {(entry.question || lens) && (
        <span className={`mt-1 block text-ink-muted ${lines}`}>
          {[lens && dict.lenses[lens], entry.question].filter(Boolean).join(" · ")}
        </span>
      )}
      {reading ? (
        <span className={`mt-1 block text-[16px] ${lines}`}>{reading}</span>
      ) : (
        !clamp && <span className="mt-1 block text-ink-muted">{dict.common.noNote}</span>
      )}
      {entry.outcomeText && (
        <span className={`mt-1 block text-lav-ink ${lines}`}>
          <span className="text-ink-muted">{dict.desk.outcomeLabel}: </span>
          {entry.outcomeText}
        </span>
      )}
    </span>
  );
}
