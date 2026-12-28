import {
  computeCardRhythm,
  entryCardIds,
  getCard,
  type DrawEntry,
  type FocusLens,
} from "@tarot-learn/domain";
import { ArrowDown, ArrowUp, Plus, Star, X } from "lucide-react";
import { useState } from "react";
import { addPersonalMeaning, db, removeWithUndo } from "../db/tarot-db.ts";
import { formatDay, formatDayOfMonth, formatTimes } from "../i18n/index.ts";
import {
  isOwnDeck,
  useAllDecks,
  useCardInfo,
  useDeckName,
  useJournal,
  type CloseUpTarget,
} from "../journal.tsx";
import { ToShelfSheet } from "./atlas/ToShelfSheet.tsx";
import { CardThumb } from "./CardArt.tsx";
import { CardCaption } from "./CardCaption.tsx";
import { Button, Chip, IconButton } from "./controls.tsx";
import { ComicRow } from "./EchoScreen.tsx";
import { EntryText } from "./EntryText.tsx";
import { MonthList } from "./MonthList.tsx";
import { ReferenceSheet } from "./ReferenceSheet.tsx";

type HistoryFilter = "all" | "open" | "outcome" | "reversed" | FocusLens;

const LENS_FILTERS: FocusLens[] = ["resource", "choice", "advice", "action"];

function matches(filter: HistoryFilter, draw: DrawEntry): boolean {
  if (filter === "all") return true;
  if (filter === "open") return !draw.outcomeText.trim();
  if (filter === "outcome") return Boolean(draw.outcomeText.trim());
  if (filter === "reversed") return draw.orientation === "reversed";
  return draw.lens === filter;
}

/** Card Portrait (DS-15): own meanings and anchors first, raw history last. */
export function CardPortrait({
  cardId,
  onLogForToday,
  onLookCloser,
}: {
  cardId: string;
  onLogForToday: (deckId: string) => void;
  onLookCloser: (target: CloseUpTarget) => void;
}) {
  const { settings, dict, draws, personalMeanings, shelves, comics, go } = useJournal();
  const [newMeaning, setNewMeaning] = useState("");
  const [sheet, setSheet] = useState<"reference" | "shelf" | null>(null);
  const [filter, setFilter] = useState<HistoryFilter>("all");

  const info = useCardInfo()(cardId);
  const deckName = useDeckName();
  const hasReference = Boolean(info.card) || isOwnDeck(info.deck);
  // The same card drawn by other hands: a way to compare decks.
  const otherDecks = useAllDecks().filter(
    (deck) =>
      deck.id !== info.deck.id &&
      (isOwnDeck(deck) ? deck.images[cardId] : getCard(cardId, deck.system)),
  );
  const cardDraws = draws.filter((draw) => entryCardIds(draw).includes(cardId));
  const anchors = cardDraws.filter((draw) => draw.isAnchor);
  const meanings = personalMeanings.filter((meaning) => meaning.cardId === cardId);
  const cardShelves = shelves.filter((shelf) => shelf.cardIds.includes(cardId));
  const cardComics = comics.filter((comic) => comic.cards.some((card) => card.cardId === cardId));
  const rhythm = computeCardRhythm(cardId, draws);

  // Only filters that would narrow this history, so a short one stays free of controls.
  const filters = (
    [
      ["open", dict.echo.filterOpen],
      ["outcome", dict.echo.filterOutcome],
      ["reversed", dict.echo.filterReversed],
      ...LENS_FILTERS.map((lens) => [lens, dict.lenses[lens]] as const),
    ] as const
  ).filter(([key]) => {
    const count = cardDraws.filter((draw) => matches(key, draw)).length;
    return count > 0 && count < cardDraws.length;
  });
  const activeFilter = filters.some(([key]) => key === filter) ? filter : "all";

  async function saveMeaning() {
    const text = newMeaning.trim();
    if (!text) return;
    setNewMeaning("");
    await addPersonalMeaning(cardId, text);
  }

  return (
    <div className="flex flex-1 flex-col gap-6 px-5 pb-6">
      <div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label={dict.desk.lookCloser}
            onClick={() => onLookCloser({ cardId, deckId: info.deck.id })}
            className="shrink-0 active:opacity-80"
          >
            <CardThumb cardId={cardId} alt={info.title} className="card-art h-[190px]" />
          </button>
          <div className="flex min-w-0 flex-1 flex-col">
            <h1 className="font-display text-[28px] leading-[1.1] text-balance">{info.title}</h1>
            <p className="mt-1 font-mono text-[13px] text-ink-secondary">
              {info.card ? info.subtitle : deckName(info.deck)}
            </p>
            <Button className="mt-4" onClick={() => onLogForToday(info.deck.id)}>
              {dict.atlas.logThisCard}
            </Button>
          </div>
        </div>
        <div className={`mt-4 grid gap-2 ${hasReference ? "grid-cols-3" : "grid-cols-2"}`}>
          <Button
            tone="quiet"
            className="px-1!"
            onClick={() => onLookCloser({ cardId, deckId: info.deck.id, showPins: true })}
          >
            {dict.desk.capDetail}
          </Button>
          {hasReference && (
            <Button tone="quiet" className="px-1!" onClick={() => setSheet("reference")}>
              {info.card ? dict.desk.capClassical : dict.oracle.book}
            </Button>
          )}
          <Button tone="quiet" className="px-1!" onClick={() => setSheet("shelf")}>
            {dict.shelves.toShelf}
          </Button>
        </div>
        {cardShelves.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-x-4 text-[15px]">
            <span className="text-ink-secondary">{dict.shelves.onShelves}:</span>
            {cardShelves.map((shelf) => (
              <button
                key={shelf.id}
                type="button"
                onClick={() => go.shelf(shelf.id)}
                className="min-h-11 underline decoration-rule underline-offset-4"
              >
                {shelf.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {otherDecks.length > 0 && (
        <section>
          <h2 className="font-display text-[19px]">{dict.decks.inOtherDecks}</h2>
          <div className="no-scrollbar -mx-5 mt-2 flex gap-3 overflow-x-auto px-5 pb-3">
            {otherDecks.map((deck) => (
              <button
                key={deck.id}
                type="button"
                onClick={() => onLookCloser({ cardId, deckId: deck.id })}
                className="flex w-[78px] shrink-0 flex-col items-center gap-1.5 text-center active:opacity-70"
              >
                <CardThumb cardId={cardId} deckId={deck.id} className="card-art w-full" />
                <CardCaption
                  title={deckName(deck)}
                  className="line-clamp-3 text-[13px] text-ink-secondary"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="lavender-capsule px-4 pt-3.5 pb-2">
        <h2 className="font-display text-[19px]">{dict.atlas.myMeanings}</h2>
        {meanings.length === 0 ? (
          <p className="mt-1 text-[15px] leading-relaxed">{dict.atlas.noMeanings}</p>
        ) : (
          <ul className="text-[16px] leading-snug">
            {meanings.map((meaning) => (
              <li key={meaning.id} className="flex items-center gap-1">
                <span className="min-w-0 flex-1 py-1">{meaning.text}</span>
                <IconButton
                  label={`${dict.desk.meaningDelete}: ${meaning.text}`}
                  className="-mr-3 opacity-70"
                  onClick={() =>
                    void removeWithUndo(db.personalMeanings, meaning.id, dict.desk.meaningDeleted)
                  }
                >
                  <X size={16} />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
        <form
          className="mt-1.5 flex items-center border-t border-lav-border pt-1"
          onSubmit={(event) => {
            event.preventDefault();
            void saveMeaning();
          }}
        >
          <input
            type="text"
            enterKeyHint="done"
            value={newMeaning}
            onChange={(event) => setNewMeaning(event.target.value)}
            aria-label={dict.desk.meaningPlaceholder}
            placeholder={dict.desk.meaningPlaceholder}
            className="h-11 min-w-0 flex-1 bg-transparent placeholder:text-lav-placeholder"
          />
          <IconButton type="submit" label={dict.desk.meaningSave} className="-mr-3">
            <Plus size={20} />
          </IconButton>
        </form>
      </section>

      {anchors.length > 0 && (
        <section>
          <h2 className="font-display flex items-center gap-2 text-[19px]">
            <Star size={16} fill="currentColor" className="text-gold" />
            {dict.atlas.anchors}
          </h2>
          <ul>
            {anchors.map((anchor) => (
              <li key={anchor.id}>
                <button
                  type="button"
                  onClick={() => go.draw(anchor.id)}
                  className="w-full py-2 text-left active:opacity-70"
                >
                  <span className="font-mono text-[13px] text-ink-muted">
                    {formatDay(anchor.createdAt, settings.locale)}
                  </span>
                  <EntryText entry={anchor} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {cardComics.length > 0 && (
        <section>
          <h2 className="font-display text-[19px]">{dict.atlas.inComics}</h2>
          <ul>
            {cardComics.map((comic) => (
              <li key={comic.id} className="border-b border-hairline last:border-0">
                <ComicRow comic={comic} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="font-display text-[19px]">{dict.atlas.history}</h2>
        {rhythm.total === 0 ? (
          <p className="mt-1 text-[15px] text-ink-secondary">{dict.atlas.noHistory}</p>
        ) : (
          <>
            <p className="mt-0.5 font-mono text-[13px] text-ink-muted">
              {formatTimes(rhythm.total, settings.locale)}
              {rhythm.thisMonth > 0 && `, ${rhythm.thisMonth} ${dict.echo.thisMonth}`}
              {settings.reversedEnabled &&
                rhythm.reversedCount > 0 &&
                ` · ${dict.common.reversed}: ${rhythm.reversedCount}`}
            </p>
            {filters.length > 0 && (
              <div
                role="group"
                aria-label={dict.echo.filterLabel}
                className="no-scrollbar -mx-5 mt-2 flex gap-1.5 overflow-x-auto px-5"
              >
                <Chip pressed={activeFilter === "all"} onClick={() => setFilter("all")}>
                  {dict.echo.filterAll}
                </Chip>
                {filters.map(([key, label]) => (
                  <Chip key={key} pressed={activeFilter === key} onClick={() => setFilter(key)}>
                    {label}
                  </Chip>
                ))}
              </div>
            )}
            <MonthList
              key={activeFilter}
              items={cardDraws.filter((draw) => matches(activeFilter, draw))}
              allOpen={activeFilter !== "all"}
              renderItem={(entry) => (
                <button
                  type="button"
                  onClick={() => go.draw(entry.id)}
                  className="flex min-h-11 w-full items-start gap-3 py-2.5 text-left active:opacity-70"
                >
                  <span className="mt-1.5 w-[58px] shrink-0 font-mono text-[13px] text-ink-muted">
                    {formatDayOfMonth(entry.createdAt, settings.locale)}
                  </span>
                  <span className="flex-1">
                    <EntryText entry={entry} />
                  </span>
                  {settings.reversedEnabled &&
                    (entry.orientation === "reversed" ? (
                      <ArrowDown
                        size={15}
                        aria-label={dict.common.reversed}
                        className="mt-1.5 text-ink-muted"
                      />
                    ) : (
                      <ArrowUp
                        size={15}
                        aria-label={dict.common.upright}
                        className="mt-1.5 text-ink-muted"
                      />
                    ))}
                </button>
              )}
            />
          </>
        )}
      </section>

      <ReferenceSheet info={info} open={sheet === "reference"} onClose={() => setSheet(null)} />
      <ToShelfSheet open={sheet === "shelf"} cardId={cardId} onClose={() => setSheet(null)} />
    </div>
  );
}
