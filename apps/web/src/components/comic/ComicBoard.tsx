import { findComboEcho, getCard, type Comic } from "@tarot-learn/domain";
import { ArrowDown, ArrowLeftRight, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { db } from "../../db/tarot-db.ts";
import { formatDay } from "../../i18n/index.ts";
import { useCardTitle, useJournal, type CloseUpTarget } from "../../journal.tsx";
import { CardThumb } from "../CardArt.tsx";
import { AutosaveTextarea, Button } from "../controls.tsx";
import { OutcomeField } from "../OutcomeField.tsx";
import { PinnedQuestion } from "../QuestionField.tsx";
import { Glint } from "../Sky.tsx";
import { ComicEditSheet } from "./ComicEditSheet.tsx";
import { ComicStructure } from "./ComicStructure.tsx";
import { ConnectorSheet, connectorLabel } from "./ConnectorSheet.tsx";

export function ComicBoard({
  comic,
  onLookCloser,
}: {
  comic: Comic;
  onLookCloser: (target: CloseUpTarget) => void;
}) {
  const { dict, settings, comics, go } = useJournal();
  const titleIn = useCardTitle();
  const cardTitle = (cardId: string) => {
    const card = comic.cards.find((candidate) => candidate.cardId === cardId);
    return titleIn(cardId, card?.deckId ?? comic.deckId);
  };
  const [gap, setGap] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [showStructure, setShowStructure] = useState(false);
  const echo = findComboEcho(comic, comics);
  const isPair = comic.cards.length === 2;
  // Suits, numbers, and elements are facts of tarot cards, and a comparison needs two of them.
  const hasStructure = comic.cards.filter((card) => getCard(card.cardId)).length > 1;
  const roleNames = comic.roles === "free" ? null : dict.comic.roles[comic.roles];

  const update = (patch: Partial<Comic>) => db.comics.update(comic.id, patch);
  const sequence = comic.cards
    .map(({ cardId }, index) =>
      index === 0
        ? cardTitle(cardId)
        : `${connectorLabel(comic.connectors[index - 1]!, dict)} ${cardTitle(cardId)}`,
    )
    .join(", ");

  /** Swaps neighbours; links and roles keep their positions, so the story changes (FR-04.2). */
  function swap(index: number) {
    const cards = [...comic.cards];
    [cards[index], cards[index + 1]] = [cards[index + 1]!, cards[index]!];
    void update({ cards });
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-5 pt-1 pb-6">
      <h1 className="sr-only">{dict.comic.label}</h1>
      <p className="text-center font-mono text-[13px] text-ink-secondary">
        {formatDay(comic.createdAt, settings.locale)}
      </p>

      <section aria-label={sequence}>
        <ol className={`mx-auto flex justify-center gap-3 ${isPair ? "max-w-[280px]" : ""}`}>
          {comic.cards.map(({ cardId, orientation, deckId = comic.deckId }, index) => (
            <li key={`${index}-${cardId}`} className="min-w-0 flex-1 text-center">
              {roleNames && (
                <p className="mb-1.5 truncate text-[14px] text-ink-secondary">{roleNames[index]}</p>
              )}
              <button
                type="button"
                onClick={() =>
                  onLookCloser({
                    cardId,
                    deckId,
                    reversed: orientation === "reversed",
                  })
                }
                className="block w-full active:opacity-80"
              >
                <CardThumb
                  cardId={cardId}
                  deckId={deckId}
                  reversed={orientation === "reversed"}
                  className="card-art w-full"
                />
                <span className="mt-2 block text-[14px] leading-tight text-balance">
                  {cardTitle(cardId)}
                  {orientation === "reversed" && (
                    <ArrowDown
                      size={14}
                      aria-label={dict.common.reversed}
                      className="ml-1 inline align-[-2px] text-ink-muted"
                    />
                  )}
                </span>
              </button>
            </li>
          ))}
        </ol>
        {/* Links sit below the artwork, near the seam they join (X-01). */}
        <div className="mt-3 flex justify-evenly gap-2">
          {comic.connectors.map((connector, index) => (
            <div key={index} className="flex min-w-0">
              <div className="flex min-w-0 rounded-pill border border-hairline bg-mat text-[14px]">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setGap(index)}
                  className="min-h-11 min-w-11 truncate py-1 pr-0.5 pl-3.5 text-ink"
                >
                  {connectorLabel(connector, dict)}
                </button>
                <button
                  type="button"
                  aria-label={`${dict.comic.swap}: ${cardTitle(comic.cards[index]!.cardId)}, ${cardTitle(comic.cards[index + 1]!.cardId)}`}
                  onClick={() => swap(index)}
                  className="flex min-h-11 w-11 shrink-0 items-center justify-center text-ink-muted active:text-ink"
                >
                  <ArrowLeftRight size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <PinnedQuestion question={comic.question} className="mt-1 text-center" />

      <section className="lavender-capsule px-4 pt-1.5 pb-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-medium">{dict.comic.story}</h2>
          <button
            type="button"
            aria-expanded={checking}
            onClick={() => setChecking(!checking)}
            className="-mr-1 min-h-11 px-1 text-[14px] underline decoration-lav-border underline-offset-4"
          >
            {dict.comic.check}
          </button>
        </div>
        {checking && (
          <p className="mb-2.5 rounded-capsule-inner bg-lav-chip px-3.5 py-2.5 text-[15px] leading-snug">
            {dict.comic.checkText}
          </p>
        )}
        <AutosaveTextarea
          minRows={2}
          value={comic.story}
          onSave={(story) => update({ story })}
          savedLabel={dict.common.saved}
          aria-label={dict.comic.story}
          placeholder={`${sequence}…`}
          className="text-[17px] placeholder:text-lav-placeholder"
        />
      </section>

      <OutcomeField value={comic.outcomeText} onSave={update} />

      {echo && (
        <button
          type="button"
          onClick={() => go.comic(echo.comic.id)}
          className="flex min-h-12 items-center gap-2.5 text-left text-[15px] leading-snug active:opacity-70"
        >
          <Glint size={17} className="shrink-0 text-gold" />
          <span className="flex-1">
            {echo.kind === "triplet"
              ? dict.comic.comboTriplet
              : dict.comic.comboPair.replace("{cards}", echo.cardIds.map(cardTitle).join(" + "))}
            <span className="block font-mono text-[13px] text-ink-muted">
              {formatDay(echo.comic.createdAt, settings.locale)}
            </span>
          </span>
          <ChevronRight size={17} className="shrink-0 text-ink-muted" />
        </button>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        {hasStructure && (
          <Button
            tone="quiet"
            aria-expanded={showStructure}
            onClick={() => setShowStructure(!showStructure)}
          >
            {dict.comic.structure}
            <ChevronDown
              size={17}
              className={`text-ink-muted transition-transform ${showStructure ? "rotate-180" : ""}`}
            />
          </Button>
        )}
        <Button tone="quiet" className="only:col-span-2" onClick={() => setEditing(true)}>
          {dict.desk.edit}
        </Button>
      </div>
      {hasStructure && showStructure && <ComicStructure comic={comic} />}

      <ConnectorSheet
        key={gap}
        open={gap !== null}
        value={gap === null ? "" : (comic.connectors[gap] ?? "")}
        onClose={() => setGap(null)}
        onChange={(value) => {
          void update({
            connectors: comic.connectors.map((old, index) => (index === gap ? value : old)),
          });
          setGap(null);
        }}
      />
      <ComicEditSheet comic={comic} open={editing} onClose={() => setEditing(false)} />
    </div>
  );
}
