import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useJournal } from "../journal.tsx";
import { AutosaveTextarea } from "./controls.tsx";

interface Outcome {
  outcomeText: string;
  outcomeUpdatedAt: string | null;
}

/**
 * Outcome, whenever it arrives (FR-01.6).
 * Compact 44 px hairline row when empty (`DS-18`); on Desk delegates editing to the
 * keyboard-safe `write` state via `onEditRequest`.
 */
export function OutcomeField({
  value,
  onSave,
  onEditRequest,
}: {
  value: string;
  onSave: (outcome: Outcome) => Promise<unknown>;
  /** When set (Desk), tapping opens the unified keyboard-safe `write` mode instead of inline focus. */
  onEditRequest?: () => void;
}) {
  const { dict } = useJournal();
  const [expanded, setExpanded] = useState(false);
  const wrapRef = useRef<HTMLLabelElement>(null);
  const trimmed = value.trim();

  if (onEditRequest) {
    if (!trimmed) {
      return (
        <button type="button" onClick={onEditRequest} className="outcome-row">
          <strong>{dict.desk.outcomeLabel}</strong>
          <span>{dict.desk.outcomePlaceholder}</span>
        </button>
      );
    }
    return (
      <button type="button" onClick={onEditRequest} className="outcome-strip outcome-btn">
        <span className="block text-[13.5px] font-medium text-ink-secondary">
          {dict.desk.outcomeLabel}
        </span>
        <span className="mt-1 block text-[15.5px] leading-snug text-ink">{trimmed}</span>
      </button>
    );
  }

  if (!trimmed && !expanded) {
    return (
      <button
        type="button"
        onClick={() => {
          flushSync(() => setExpanded(true));
          wrapRef.current?.querySelector("textarea")?.focus();
        }}
        className="outcome-row"
      >
        <strong>{dict.desk.outcomeLabel}</strong>
        <span>{dict.desk.outcomePlaceholder}</span>
      </button>
    );
  }

  return (
    <label ref={wrapRef} className="outcome-strip">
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
        onBlur={() => {
          if (!value.trim()) setExpanded(false);
        }}
        savedLabel={dict.common.saved}
        aria-label={dict.desk.outcomeLabel}
        placeholder={dict.desk.outcomePlaceholder}
        className="min-h-8 py-1 text-[16px] text-ink placeholder:text-ink-muted"
      />
    </label>
  );
}
