import { useJournal } from "../../journal.tsx";
import { NameForm } from "../NameForm.tsx";

/** Name for a new shelf, with the unused ideas offered (FR-05.1). */
export function ShelfNameForm({ onSubmit }: { onSubmit: (name: string) => void }) {
  const { dict, shelves } = useJournal();
  const taken = new Set(shelves.map((shelf) => shelf.name));
  return (
    <NameForm
      label={dict.shelves.name}
      submitLabel={dict.shelves.create}
      suggestions={dict.shelves.suggestions.filter((idea) => !taken.has(idea))}
      suggestionsLabel={dict.shelves.suggestionsLabel}
      onSubmit={onSubmit}
    />
  );
}
