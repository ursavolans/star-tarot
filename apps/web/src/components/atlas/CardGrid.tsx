import { useCardTitle, useJournal, useTimesMet } from "../../journal.tsx";
import { CardThumb } from "../CardArt.tsx";
import { CardCaption } from "../CardCaption.tsx";

/** Cards as pictures first; the count shows how often each one has come up. */
export function CardGrid({ cardIds, large = false }: { cardIds: string[]; large?: boolean }) {
  const { go } = useJournal();
  const cardTitle = useCardTitle();
  const timesMet = useTimesMet();

  return (
    <div className={`grid gap-y-5 ${large ? "grid-cols-2 gap-x-4" : "grid-cols-3 gap-x-3"}`}>
      {cardIds.map((cardId) => {
        const met = timesMet.get(cardId);
        return (
          <button
            key={cardId}
            type="button"
            onClick={() => go.card(cardId)}
            className="flex flex-col items-center gap-1.5 text-center active:opacity-70"
          >
            <CardThumb cardId={cardId} className="card-art w-full" />
            <CardCaption
              title={cardTitle(cardId)}
              className={`text-ink-secondary ${large ? "text-[15px]" : "text-[13px]"}`}
            >
              {met && <span className="font-mono whitespace-nowrap text-gold-ink"> ×{met}</span>}
            </CardCaption>
          </button>
        );
      })}
    </div>
  );
}
