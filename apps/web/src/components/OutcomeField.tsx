import { useJournal } from "../journal.tsx";
import { AutosaveTextarea } from "./controls.tsx";

interface Outcome {
  outcomeText: string;
  outcomeUpdatedAt: string | null;
}

/** Outcome, whenever it arrives (FR-01.6). Clean open hairline strip. */
export function OutcomeField({
  value,
  onSave,
}: {
  value: string;
  onSave: (outcome: Outcome) => Promise<unknown>;
}) {
  const { dict } = useJournal();
  return (
    <label className="outcome-strip">
      <span className="block text-[13.5px] font-medium text-ink-secondary">
        {dict.desk.outcomeLabel}
      </span>
      <AutosaveTextarea
        value={value}
        onSave={(outcomeText) =>
          onSave({
            outcomeText,
            outcomeUpdatedAt: outcomeText.trim() ? new Date().toISOString() : null,
          })
        }
        savedLabel={dict.common.saved}
        aria-label={dict.desk.outcomeLabel}
        placeholder={dict.desk.outcomePlaceholder}
        className="min-h-8 py-1 text-[16px] text-ink placeholder:text-ink-muted"
      />
    </label>
  );
}
