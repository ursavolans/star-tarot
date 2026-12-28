import { useJournal } from "../journal.tsx";
import { AutosaveTextarea } from "./controls.tsx";

interface Outcome {
  outcomeText: string;
  outcomeUpdatedAt: string | null;
}

/** Outcome, whenever it arrives (FR-01.6). A label, so the whole box is one tap target. */
export function OutcomeField({
  value,
  onSave,
}: {
  value: string;
  onSave: (outcome: Outcome) => Promise<unknown>;
}) {
  const { dict } = useJournal();
  return (
    <label className="block rounded-capsule border border-dashed border-rule px-4 pt-3 pb-1.5">
      <span className="block text-[14px] text-ink-secondary">{dict.desk.outcomeLabel}</span>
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
        className="min-h-8 py-1 text-[17px] placeholder:text-ink-muted"
      />
    </label>
  );
}
