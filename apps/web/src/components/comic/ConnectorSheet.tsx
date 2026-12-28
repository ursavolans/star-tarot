import { CONNECTOR_IDS, isConnectorId } from "@tarot-learn/domain";
import { useState } from "react";
import type { Dictionary } from "../../i18n/index.ts";
import { useJournal } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { Button, Chip } from "../controls.tsx";

export function connectorLabel(value: string, dict: Dictionary): string {
  return isConnectorId(value) ? dict.connectors[value] : value;
}

/** Starter links in one tap, or the user's own words (FR-04.2). */
export function ConnectorSheet({
  open,
  value,
  onClose,
  onChange,
}: {
  open: boolean;
  value: string;
  onClose: () => void;
  onChange: (value: string) => void;
}) {
  const { dict } = useJournal();
  const [own, setOwn] = useState(isConnectorId(value) ? "" : value);

  return (
    <BottomSheet
      open={open}
      title={dict.comic.gapTitle}
      closeLabel={dict.common.close}
      onClose={onClose}
    >
      <div className="flex flex-wrap gap-x-1.5">
        {CONNECTOR_IDS.map((id) => (
          <Chip key={id} pressed={value === id} onClick={() => onChange(id)}>
            {dict.connectors[id]}
          </Chip>
        ))}
      </div>
      <form
        className="mt-3 flex items-center gap-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          if (own.trim()) onChange(own.trim());
        }}
      >
        <input
          type="text"
          enterKeyHint="done"
          maxLength={40}
          value={own}
          onChange={(event) => setOwn(event.target.value)}
          aria-label={dict.comic.connectorOwn}
          placeholder={dict.comic.connectorOwn}
          className="h-12 min-w-0 flex-1 border-b border-rule bg-transparent placeholder:text-ink-muted focus:border-ink"
        />
        <Button type="submit" className="disabled:opacity-45" disabled={!own.trim()}>
          {dict.common.done}
        </Button>
      </form>
    </BottomSheet>
  );
}
