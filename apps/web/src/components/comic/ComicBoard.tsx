import { findComboEcho, getCard, type Comic } from "@tarot-learn/domain";
import { ArrowDown, ArrowLeftRight, ChevronDown, ChevronRight, PencilLine } from "lucide-react";
import { useState } from "react";
import { db } from "../../db/tarot-db.ts";
import { formatDay } from "../../i18n/index.ts";
import { useCardTitle, useJournal, type CloseUpTarget } from "../../journal.tsx";
import { CardThumb } from "../CardArt.tsx";
import { AutosaveTextarea } from "../controls.tsx";
import { OutcomeField } from "../OutcomeField.tsx";
import { PinnedQuestion } from "../QuestionField.tsx";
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
    <div className="flex flex-1 flex-col gap-3.5 px-5 pt-1 pb-6">
      <h1 className="sr-only">{dict.comic.label}</h1>
      <p className="text-center font-mono text-[12px] text-ink-muted">
        {formatDay(comic.createdAt, settings.locale)} · {isPair ? dict.comic.two : dict.comic.three}
      </p>

      <section aria-label={sequence}>
        <ol className={`mx-auto flex justify-center gap-2.5 ${isPair ? "max-w-[270px]" : ""}`}>
          {comic.cards.map(({ cardId, orientation, deckId = comic.deckId }, index) => (
            <li key={`${index}-${cardId}`} className="min-w-0 flex-1 text-center">
              {roleNames && <p className="comic-role-tag">{roleNames[index]}</p>}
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
                <span className="comic-card-title">
                  {cardTitle(cardId)}
                  {orientation === "reversed" && (
                    <ArrowDown
                      size={13}
                      aria-label={dict.common.reversed}
                      className="ml-1 inline align-[-1px] text-ink-muted"
                    />
                  )}
                </span>
              </button>
            </li>
          ))}
        </ol>

        {/* Seam connectors + swap controls directly under the card gaps (X-01). */}
        <div className="mt-3 flex justify-evenly gap-2">
          {comic.connectors.map((connector, index) => (
            <div key={index} className="conn-pill">
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setGap(index)}
                className="conn-label-btn"
              >
                {connectorLabel(connector, dict)}
              </button>
              <button
                type="button"
                aria-label={`${dict.comic.swap}: ${cardTitle(comic.cards[index]!.cardId)}, ${cardTitle(comic.cards[index + 1]!.cardId)}`}
                onClick={() => swap(index)}
                className="conn-swap-btn"
              >
                <ArrowLeftRight size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <PinnedQuestion question={comic.question} className="text-center" />

      {/* Open frameless story area topped by prismatic hairline (DS-09) */}
      <section className="prism-top">
        <div className="flex items-center justify-between">
          <h2 className="text-[13.5px] font-medium text-ink-secondary">{dict.comic.story}</h2>
          <button
            type="button"
            aria-expanded={checking}
            onClick={() => setChecking(!checking)}
            className="-mr-1 min-h-11 min-w-11 px-1 text-[13.5px] text-ink-secondary underline decoration-hairline underline-offset-4"
          >
            {dict.comic.check}
          </button>
        </div>
        {checking && (
          <p className="vts-cue mb-2 text-[14px] leading-snug text-ink-secondary">
            {dict.comic.checkText}
          </p>
        )}
        <AutosaveTextarea
          minRows={3}
          value={comic.story}
          onSave={(story) => update({ story })}
          savedLabel={dict.common.saved}
          aria-label={dict.comic.story}
          placeholder={`${sequence}…`}
          className="desk-textarea"
        />
      </section>

      {echo && (
        <button
          type="button"
          onClick={() => go.comic(echo.comic.id)}
          className="anchor-editorial flex min-h-12 w-full items-center gap-2.5 text-left text-[14px] leading-snug active:opacity-70"
        >
          <span className="flex-1 text-ink">
            {echo.kind === "triplet"
              ? dict.comic.comboTriplet
              : dict.comic.comboPair.replace("{cards}", echo.cardIds.map(cardTitle).join(" + "))}
            <span className="mt-0.5 block font-mono text-[12px] text-ink-muted">
              {formatDay(echo.comic.createdAt, settings.locale)}
            </span>
          </span>
          <ChevronRight size={17} className="shrink-0 text-ink-muted" />
        </button>
      )}

      <OutcomeField value={comic.outcomeText} onSave={update} />

      <div className="entry-utils">
        {hasStructure ? (
          <button
            type="button"
            aria-expanded={showStructure}
            onClick={() => setShowStructure(!showStructure)}
            className="entry-util-btn"
          >
            {dict.comic.structure}
            <ChevronDown
              size={16}
              className={`text-ink-muted transition-transform ${showStructure ? "rotate-180" : ""}`}
            />
          </button>
        ) : (
          <span />
        )}
        <button type="button" onClick={() => setEditing(true)} className="entry-util-btn">
          <PencilLine size={15} />
          {dict.desk.edit}
        </button>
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
