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
import { Button, IconButton } from "./controls.tsx";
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
    <div className="portrait-root">
      {/* Pure-CSS 460 px upper prism stage scrolling naturally into smoked midnight indigo (TS-08) */}
      {settings.theme === "cosmos" && <div className="bg-portrait" aria-hidden="true" />}

      <div className="relative z-0 flex flex-1 flex-col gap-6 px-5 pt-2 pb-6">
        <div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label={dict.desk.lookCloser}
              onClick={() => onLookCloser({ cardId, deckId: info.deck.id })}
              className="shrink-0 active:opacity-80"
            >
              <CardThumb cardId={cardId} alt={info.title} className="card-art h-[174px]" />
            </button>
            <div className="flex min-w-0 flex-1 flex-col">
              <h1 className="portrait-title">{info.title}</h1>
              <p className="mt-1 font-mono text-[12px] text-ink-muted">
                {info.card ? info.subtitle : deckName(info.deck)}
              </p>
              {rhythm.total > 0 && (
                <p className="mt-0.5 font-mono text-[12px] text-gold-ink">
                  {formatTimes(rhythm.total, settings.locale)}
                  {rhythm.thisMonth > 0 && ` · ${rhythm.thisMonth} ${dict.echo.thisMonth}`}
                </p>
              )}
              <Button className="mt-3.5 w-full" onClick={() => onLogForToday(info.deck.id)}>
                {dict.atlas.logThisCard}
              </Button>
            </div>
          </div>

          {/* Unboxed 3-column hairline quick-action bar */}
          <div className={`portrait-actions ${hasReference ? "grid-cols-3" : "grid-cols-2"}`}>
            <button
              type="button"
              onClick={() => onLookCloser({ cardId, deckId: info.deck.id, showPins: true })}
            >
              {dict.desk.capDetail}
            </button>
            {hasReference && (
              <button type="button" onClick={() => setSheet("reference")}>
                {info.card ? dict.desk.capClassical : dict.oracle.book}
              </button>
            )}
            <button type="button" onClick={() => setSheet("shelf")}>
              {dict.shelves.toShelf}
            </button>
          </div>

          {cardShelves.length > 0 && (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 text-[14px]">
              <span className="font-mono text-[12px] text-ink-muted">
                {dict.shelves.onShelves}:
              </span>
              {cardShelves.map((shelf) => (
                <button
                  key={shelf.id}
                  type="button"
                  onClick={() => go.shelf(shelf.id)}
                  className="min-h-11 text-ink-secondary underline decoration-hairline underline-offset-4"
                >
                  {shelf.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. My meanings — open editorial section topped by prismatic hairline (DS-15) */}
        <section className="prism-top is-full">
          <h2 className="font-display italic text-[22px] leading-[1.12]">
            {dict.atlas.myMeanings}
          </h2>
          {meanings.length === 0 ? (
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-secondary">
              {dict.atlas.noMeanings}
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-1">
              {meanings.map((meaning) => (
                <li key={meaning.id} className="flex items-center gap-2.5">
                  <span className="meaning-diamond" aria-hidden="true" />
                  <span className="font-display italic min-w-0 flex-1 py-1 text-[18.5px] leading-[1.3]">
                    {meaning.text}
                  </span>
                  <IconButton
                    label={`${dict.desk.meaningDelete}: ${meaning.text}`}
                    className="-mr-2.5 text-ink-muted"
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
            className="mt-2 flex items-center border-t border-hairline pt-1"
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
              className="font-display italic h-11 min-w-0 flex-1 bg-transparent text-[18px] text-ink placeholder:text-ink-muted"
            />
            <IconButton
              type="submit"
              label={dict.desk.meaningSave}
              className="-mr-2.5 text-gold-ink"
            >
              <Plus size={19} />
            </IconButton>
          </form>
        </section>

        {/* 3. Anchor echoes — warm gold left-bordered editorial wash (DS-15) */}
        {anchors.length > 0 && (
          <section>
            <h2 className="font-display italic flex items-center gap-2 text-[22px]">
              <Star size={16} fill="currentColor" className="text-gold" />
              {dict.atlas.anchors}
            </h2>
            <ul className="mt-2.5 flex flex-col gap-2.5">
              {anchors.map((anchor) => (
                <li key={anchor.id}>
                  <button
                    type="button"
                    onClick={() => go.draw(anchor.id)}
                    className="anchor-editorial w-full text-left active:opacity-70"
                  >
                    <span className="font-mono text-[12px] text-gold-ink">
                      {formatDay(anchor.createdAt, settings.locale)}
                    </span>
                    <EntryText entry={anchor} variant="diary" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 4. In other decks */}
        {otherDecks.length > 0 && (
          <section>
            <h2 className="font-display italic text-[22px]">{dict.decks.inOtherDecks}</h2>
            <div className="no-scrollbar -mx-5 mt-2.5 flex gap-3 overflow-x-auto px-5 pb-2">
              {otherDecks.map((deck) => (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => onLookCloser({ cardId, deckId: deck.id })}
                  className="flex w-[84px] shrink-0 flex-col items-center gap-1.5 text-center active:opacity-70"
                >
                  <CardThumb cardId={cardId} deckId={deck.id} className="card-art w-full" />
                  <CardCaption
                    title={deckName(deck)}
                    className="line-clamp-3 text-[12.5px] text-ink-secondary"
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 5. In comics */}
        {cardComics.length > 0 && (
          <section>
            <h2 className="font-display italic text-[22px]">{dict.atlas.inComics}</h2>
            <ul className="mt-1">
              {cardComics.map((comic) => (
                <li key={comic.id} className="border-b border-hairline last:border-0">
                  <ComicRow comic={comic} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 6. Card history — shared timeline without repeated card thumbnails */}
        <section>
          <h2 className="font-display italic text-[22px]">{dict.atlas.history}</h2>
          {rhythm.total === 0 ? (
            <p className="mt-1 text-[14.5px] text-ink-secondary">{dict.atlas.noHistory}</p>
          ) : (
            <>
              <p className="mt-0.5 font-mono text-[12px] text-ink-muted">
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
                  className="underline-strip no-scrollbar -mx-5 mt-1 overflow-x-auto px-5"
                >
                  <button
                    type="button"
                    aria-pressed={activeFilter === "all"}
                    onClick={() => setFilter("all")}
                  >
                    {dict.echo.filterAll}
                  </button>
                  {filters.map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={activeFilter === key}
                      onClick={() => setFilter(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              <MonthList
                key={activeFilter}
                items={cardDraws.filter((draw) => matches(activeFilter, draw))}
                timeline
                allOpen={activeFilter !== "all"}
                renderItem={(entry) => (
                  <button
                    type="button"
                    onClick={() => go.draw(entry.id)}
                    className="flex min-h-11 w-full items-start gap-3 py-2.5 text-left active:opacity-70"
                  >
                    <span className="mt-1 w-[56px] shrink-0 font-mono text-[12px] text-ink-muted">
                      {formatDayOfMonth(entry.createdAt, settings.locale)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <EntryText entry={entry} variant="diary" />
                    </span>
                    {settings.reversedEnabled &&
                      (entry.orientation === "reversed" ? (
                        <ArrowDown
                          size={14}
                          aria-label={dict.common.reversed}
                          className="mt-1 text-ink-muted"
                        />
                      ) : (
                        <ArrowUp
                          size={14}
                          aria-label={dict.common.upright}
                          className="mt-1 text-ink-muted"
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
    </div>
  );
}
