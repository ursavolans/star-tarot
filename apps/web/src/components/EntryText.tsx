import type { Comic, DrawEntry } from "@tarot-learn/domain";
import { useJournal } from "../journal.tsx";

/** Question → Reading → Outcome, always in this order (FR-02.4). */
export function EntryText({
  entry,
  clamp = false,
  variant = "default",
}: {
  entry: DrawEntry | Comic;
  clamp?: boolean;
  variant?: "default" | "diary";
}) {
  const { dict } = useJournal();
  const reading = "story" in entry ? entry.story : entry.firstThought;
  const lens = "lens" in entry ? entry.lens : null;
  const lines = clamp ? "line-clamp-2" : "";

  if (variant === "diary") {
    const headline = entry.question.trim() || reading.trim();
    const secondary = entry.question.trim() ? reading.trim() : "";
    return (
      <span className="block">
        {lens && (
          <span className="mt-0.5 block font-mono text-[12px] uppercase tracking-[0.04em] text-gold-ink">
            {dict.lenses[lens]}
          </span>
        )}
        {headline ? (
          <span
            className={`font-display italic mt-0.5 block text-[19px] leading-[1.22] text-ink ${lines}`}
          >
            {headline}
          </span>
        ) : (
          !clamp && (
            <span className="mt-1 block text-[14px] text-ink-muted">{dict.common.noNote}</span>
          )
        )}
        {secondary && (
          <span className={`mt-1 block text-[14px] leading-[1.38] text-ink-secondary ${lines}`}>
            {secondary}
          </span>
        )}
        {entry.outcomeText && <span className={`echo-outcome ${lines}`}>{entry.outcomeText}</span>}
      </span>
    );
  }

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
      {entry.outcomeText && <span className={`echo-outcome ${lines}`}>{entry.outcomeText}</span>}
    </span>
  );
}
