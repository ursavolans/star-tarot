import { useState } from "react";

/** A heading that is also its own field: rename in place, without a separate dialog. */
export function EditableTitle({
  value,
  label,
  onSave,
}: {
  value: string;
  label: string;
  onSave: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  return (
    <h1>
      <input
        type="text"
        enterKeyHint="done"
        maxLength={60}
        value={draft}
        aria-label={label}
        onChange={(event) => {
          setDraft(event.target.value);
          if (event.target.value.trim()) onSave(event.target.value.trim());
        }}
        onBlur={() => {
          if (!draft.trim()) setDraft(value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        className="font-display h-12 w-full border-b border-rule bg-transparent text-[28px] text-ellipsis focus:border-ink"
      />
    </h1>
  );
}
