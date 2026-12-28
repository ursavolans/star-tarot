import { useState } from "react";
import { Button, Chip } from "./controls.tsx";

/** One name and one button: typed, or started from a suggestion. */
export function NameForm({
  label,
  submitLabel,
  suggestions = [],
  suggestionsLabel,
  autoFocus = false,
  onSubmit,
}: {
  label: string;
  submitLabel: string;
  suggestions?: readonly string[];
  suggestionsLabel?: string;
  /** Only right after a tap that asked for this very field. */
  autoFocus?: boolean;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState("");
  return (
    <form
      className="pt-1"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) onSubmit(name.trim());
      }}
    >
      <div className="flex items-center gap-2.5">
        <input
          type="text"
          enterKeyHint="done"
          autoFocus={autoFocus}
          maxLength={60}
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-label={label}
          placeholder={label}
          className="h-12 min-w-0 flex-1 border-b border-rule bg-transparent text-[18px] placeholder:text-ink-muted focus:border-ink"
        />
        <Button type="submit" className="disabled:opacity-45" disabled={!name.trim()}>
          {submitLabel}
        </Button>
      </div>
      {suggestions.length > 0 && (
        <>
          <p className="mt-4 text-[14px] text-ink-secondary">{suggestionsLabel}</p>
          <div className="mt-0.5 flex flex-wrap gap-x-1.5">
            {suggestions.map((idea) => (
              <Chip key={idea} pressed={name === idea} onClick={() => setName(idea)}>
                {idea}
              </Chip>
            ))}
          </div>
        </>
      )}
    </form>
  );
}
