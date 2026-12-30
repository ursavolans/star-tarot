import {
  computeColdStartEchoes,
  isTarot,
  shouldRemindBackup,
  type Comic,
  type DrawEntry,
  type PatternChip,
} from "@tarot-learn/domain";
import { ArrowDown, Star, X } from "lucide-react";
import { useMemo, useState } from "react";
import { updateAppSettings } from "../db/tarot-db.ts";
import { downloadBackup } from "../download-backup.ts";
import { formatDayOfMonth } from "../i18n/index.ts";
import { useCardTitle, useJournal } from "../journal.tsx";
import { CardThumb } from "./CardArt.tsx";
import { Button, EmptyNote } from "./controls.tsx";
import { EntryText } from "./EntryText.tsx";
import { MonthList } from "./MonthList.tsx";

type Entry = DrawEntry | Comic;
type EchoFilter = "all" | "open" | "outcome" | "anchor" | "comics" | "reversed";

const isComic = (entry: Entry): entry is Comic => "story" in entry;

const FILTERS: Record<EchoFilter, (entry: Entry) => boolean> = {
  all: () => true,
  open: (entry) => !entry.outcomeText.trim(),
  outcome: (entry) => Boolean(entry.outcomeText.trim()),
  anchor: (entry) => !isComic(entry) && entry.isAnchor,
  comics: isComic,
  reversed: (entry) =>
    isComic(entry)
      ? entry.cards.some((card) => card.orientation === "reversed")
      : entry.orientation === "reversed",
};

export function EchoScreen() {
  const { settings, dict, draws, comics, activeDeck, go } = useJournal();
  const cardTitle = useCardTitle();
  const { locale } = settings;
  const [filter, setFilter] = useState<EchoFilter>("all");
  const [pattern, setPattern] = useState<PatternChip | null>(null);

  const entries = useMemo((): Entry[] => [...draws, ...comics], [draws, comics]);
  const patterns = useMemo(
    () =>
      computeColdStartEchoes(
        draws,
        new Date().toISOString(),
        comics,
        isTarot(activeDeck.system) ? activeDeck.system : undefined,
      ),
    [draws, comics, activeDeck.system],
  );
  const shown = useMemo(
    () =>
      entries.filter(pattern ? (entry) => pattern.entryIds.includes(entry.id) : FILTERS[filter]),
    [entries, filter, pattern],
  );

  if (entries.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-5 pb-16">
        <EmptyNote>{dict.echo.empty}</EmptyNote>
        <Button tone="quiet" onClick={go.desk}>
          {dict.echo.toDesk}
        </Button>
      </div>
    );
  }

  const filters: [EchoFilter, string][] = [
    ["all", dict.echo.filterAll],
    ["open", dict.echo.filterOpen],
    ["outcome", dict.echo.filterOutcome],
    ["anchor", dict.echo.filterAnchor],
  ];
  if (comics.length > 0) filters.push(["comics", dict.echo.filterComics]);
  if (settings.reversedEnabled) filters.push(["reversed", dict.echo.filterReversed]);

  function chooseFilter(next: EchoFilter) {
    setPattern(null);
    setFilter(next);
  }

  function openPattern(next: PatternChip) {
    if (next.cardId) go.card(next.cardId);
    else if (next.kind === "open-outcome") chooseFilter("open");
    else setPattern(next);
  }

  const summaryItems = patterns.slice(0, 3);

  return (
    <div className="flex flex-1 flex-col pb-6">
      {summaryItems.length > 0 && (
        <section aria-label={dict.echo.patterns} className="px-5 pt-1 pb-2">
          <div
            className="echo-strip prism-top is-full"
            style={{ gridTemplateColumns: `repeat(${summaryItems.length}, minmax(0, 1fr))` }}
          >
            {summaryItems.map((item) => (
              <button
                key={item.kind}
                type="button"
                onClick={() => openPattern(item)}
                className="echo-strip-cell"
              >
                <strong className="echo-strip-val">
                  {item.cardId
                    ? `${cardTitle(item.cardId)} ×${item.entryIds.length}`
                    : item.label[locale]}
                </strong>
                <span className="echo-strip-tag">{item.tag[locale]}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {shouldRemindBackup(entries, settings) && <BackupReminder />}

      <div
        role="group"
        aria-label={dict.echo.filterLabel}
        className="underline-strip no-scrollbar overflow-x-auto px-5"
      >
        {pattern && (
          <button
            type="button"
            aria-pressed="true"
            onClick={() => setPattern(null)}
            className="inline-flex items-center gap-1"
          >
            {pattern.label[locale]}
            <X size={14} />
          </button>
        )}
        {filters.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={!pattern && filter === key}
            onClick={() => chooseFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyNote>{dict.echo.noMatches}</EmptyNote>
      ) : (
        <div className="px-5 pt-1">
          <MonthList
            key={pattern?.kind ?? filter}
            items={shown}
            timeline
            allOpen={Boolean(pattern) || filter !== "all"}
            renderItem={(entry) =>
              isComic(entry) ? <ComicRow comic={entry} /> : <DrawRow draw={entry} />
            }
          />
        </div>
      )}
    </div>
  );
}

/** Gentle and easy to postpone (FR-06.4, DS-12). */
function BackupReminder() {
  const { settings, dict } = useJournal();
  return (
    <section className="anchor-editorial mx-5 mb-2 text-[14.5px] leading-snug">
      <p className="text-ink">
        {settings.lastBackupAt ? dict.echo.reminderOld : dict.echo.reminderNever}
      </p>
      <div className="mt-1 flex gap-5 font-medium">
        <button
          type="button"
          onClick={() => void downloadBackup()}
          className="min-h-11 text-gold-ink"
        >
          {dict.console.backupExport}
        </button>
        <button
          type="button"
          onClick={() => void updateAppSettings({ backupSnoozedAt: new Date().toISOString() })}
          className="min-h-11 px-1 text-ink-secondary"
        >
          {dict.echo.reminderLater}
        </button>
      </div>
    </section>
  );
}

const ROW = "flex w-full items-start gap-3 py-3 text-left active:opacity-70";

function EntryDate({ iso }: { iso: string }) {
  const { settings } = useJournal();
  return (
    <span className="shrink-0 font-mono text-[12px] text-ink-muted">
      {formatDayOfMonth(iso, settings.locale)}
    </span>
  );
}

function DrawRow({ draw }: { draw: DrawEntry }) {
  const { dict, go } = useJournal();
  const cardTitle = useCardTitle();
  const isReversed = draw.orientation === "reversed";

  return (
    <button type="button" onClick={() => go.draw(draw.id)} className={ROW}>
      <span className="flex shrink-0 pt-0.5">
        <CardThumb
          cardId={draw.cardId}
          deckId={draw.deckId}
          reversed={isReversed}
          className="card-art h-[72px]"
        />
        {draw.companion && (
          <CardThumb
            {...draw.companion}
            className="card-art -ml-5 h-[72px] shadow-[-2px_0_0_var(--surface-canvas)]"
          />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-[12px] text-ink-muted">
            {cardTitle(draw.cardId, draw.deckId)}
            {draw.companion && ` + ${cardTitle(draw.companion.cardId, draw.companion.deckId)}`}
            {isReversed && (
              <ArrowDown
                size={13}
                aria-label={dict.common.reversed}
                className="ml-1 inline align-[-1px] text-ink-muted"
              />
            )}
            {draw.isAnchor && (
              <Star
                size={12}
                fill="currentColor"
                aria-label={dict.desk.pinAnchor}
                className="ml-1.5 inline align-[-1px] text-gold"
              />
            )}
          </span>
          <EntryDate iso={draw.createdAt} />
        </span>
        <EntryText entry={draw} variant="diary" clamp />
      </span>
    </button>
  );
}

export function ComicRow({ comic }: { comic: Comic }) {
  const { go } = useJournal();
  const cardTitle = useCardTitle();

  return (
    <button type="button" onClick={() => go.comic(comic.id)} className={ROW}>
      <span className="flex shrink-0 pt-0.5">
        {comic.cards.map(({ cardId, orientation, deckId = comic.deckId }, index) => (
          <CardThumb
            key={index}
            cardId={cardId}
            deckId={deckId}
            reversed={orientation === "reversed"}
            className={`card-art h-[72px] ${index > 0 ? "-ml-5 shadow-[-2px_0_0_var(--surface-canvas)]" : ""}`}
          />
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-[12px] text-ink-muted">
            {comic.cards
              .map((card) => cardTitle(card.cardId, card.deckId ?? comic.deckId))
              .join(" + ")}
          </span>
          <EntryDate iso={comic.createdAt} />
        </span>
        <EntryText entry={comic} variant="diary" clamp />
      </span>
    </button>
  );
}
