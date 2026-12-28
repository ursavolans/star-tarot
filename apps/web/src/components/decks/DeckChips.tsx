import type { Deck } from "@tarot-learn/domain";
import { useEffect, useRef } from "react";
import { useJournal, useDeckName } from "../../journal.tsx";
import { Chip } from "../controls.tsx";

/** A deck chosen in place, without leaving the entry. */
export function DeckChips({
  decks,
  value,
  onChange,
  className = "",
}: {
  decks: readonly Deck[];
  value: string;
  onChange: (deckId: string) => void;
  className?: string;
}) {
  const { dict } = useJournal();
  const deckName = useDeckName();
  const rowRef = useRef<HTMLDivElement>(null);
  // With long names the chosen deck may stand outside a narrow screen.
  useEffect(() => {
    rowRef.current
      ?.querySelector("[aria-pressed=true]")
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [value]);

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label={dict.decks.choose}
      className={`no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 ${className}`}
    >
      {decks.map((deck) => (
        <Chip key={deck.id} pressed={value === deck.id} onClick={() => onChange(deck.id)}>
          {deckName(deck)}
        </Chip>
      ))}
    </div>
  );
}
