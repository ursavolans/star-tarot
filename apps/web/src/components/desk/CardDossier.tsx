import { computeEchoFlash, pinsForCard, usesReversed, type DrawEntry } from "@tarot-learn/domain";
import {
  ArrowDown,
  ArrowUp,
  BookOpenText,
  Camera,
  PencilLine,
  Plus,
  RotateCw,
  ScanSearch,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useState, type ComponentProps } from "react";
import { db } from "../../db/tarot-db.ts";
import { formatDay } from "../../i18n/index.ts";
import {
  isOwnDeck,
  useCardInfo,
  useDeckName,
  useJournal,
  type CloseUpTarget,
} from "../../journal.tsx";
import { CardThumb, MountedCard } from "../CardArt.tsx";
import { AutosaveTextarea, Chip } from "../controls.tsx";
import { PhotoIntake } from "../decks/PhotoIntake.tsx";
import { OutcomeField } from "../OutcomeField.tsx";
import { PinnedQuestion } from "../QuestionField.tsx";
import { ReferenceSheet } from "../ReferenceSheet.tsx";
import { Glint } from "../Sky.tsx";
import { AddedCard } from "./AddedCard.tsx";
import { EchoFlashSheet } from "./EchoFlashSheet.tsx";
import { EditDrawSheet } from "./EditDrawSheet.tsx";
import { MeaningSheet } from "./MeaningSheet.tsx";

/** Echo Flash waits until the card has turned and settled. */
const ECHO_DELAY_MS = 1700;

function DossierAction({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={`flex min-h-12 items-center gap-2.5 rounded-control border border-hairline bg-mat px-3.5 text-left text-[14px] font-medium text-ink active:opacity-70 ${className}`}
      {...props}
    />
  );
}

export function CardDossier({
  draw,
  isNew,
  onLookCloser,
}: {
  draw: DrawEntry;
  /** Logged a moment ago in this session: play the turn and offer Echo Flash. */
  isNew: boolean;
  onLookCloser: (target: CloseUpTarget) => void;
}) {
  const { dict, draws, settings, symbolPins, go } = useJournal();
  const [promptIndex, setPromptIndex] = useState<number | null>(null);
  const [sheet, setSheet] = useState<"reference" | "echo" | "meaning" | "edit" | null>(null);

  const { cardId, deckId } = draw;
  const info = useCardInfo()(cardId, deckId);
  const deckName = useDeckName();
  const isOwn = isOwnDeck(info.deck);
  const isBlank = info.art.kind === "blank";
  const flash = useMemo(
    () => computeEchoFlash(draw.cardId, draws, { excludeDrawId: draw.id, currentLens: draw.lens }),
    [draw.cardId, draw.id, draw.lens, draws],
  );
  const hasPriors = flash.items.length > 0;
  const isReversed = draw.orientation === "reversed";
  const pinCount = pinsForCard(deckId, cardId, symbolPins).length;

  useEffect(() => {
    if (!isNew || !hasPriors) return;
    const timer = setTimeout(() => {
      // Never interrupt someone who has already started writing.
      if (!(document.activeElement instanceof HTMLTextAreaElement)) setSheet("echo");
    }, ECHO_DELAY_MS);
    // A tap on anything, the photo or the close-up, means the user is already busy with the card.
    const cancel = () => clearTimeout(timer);
    document.addEventListener("click", cancel, { capture: true, once: true });
    return () => {
      cancel();
      document.removeEventListener("click", cancel, { capture: true });
    };
  }, [isNew, hasPriors]);

  function update(patch: Partial<DrawEntry>) {
    return db.draws.update(draw.id, patch);
  }

  const subtitle = [
    formatDay(draw.createdAt, settings.locale),
    // A card without a classical name belongs to one deck only, so the deck stands in its place.
    info.card ? info.subtitle : deckName(info.deck),
  ]
    .filter(Boolean)
    .join(" · ");
  // The quiet cue keeps the reading tied to the question asked (FR-01.3).
  const cue = draw.lens
    ? dict.question.cue[draw.lens]
    : draw.question
      ? dict.question.cue.any
      : dict.desk.firstThoughtPlaceholder;

  const mounted = (
    <MountedCard
      cardId={cardId}
      deckId={deckId}
      alt={info.title}
      orientation={isBlank ? "upright" : draw.orientation}
      turning={isNew && draw.source === "draw"}
    />
  );

  return (
    <div className="flex flex-1 flex-col gap-4 px-5 pb-6">
      <div className="text-center">
        <h1 className="font-display text-[32px] leading-tight text-balance">{info.title}</h1>
        <p className="mt-0.5 font-mono text-[13px] text-ink-secondary">{subtitle}</p>
      </div>

      <div className="relative mx-auto">
        <div className="prism is-quiet -inset-x-10 top-1/2 aspect-square -translate-y-1/2" />
        {isBlank && isOwn ? (
          <PhotoIntake deck={info.deck} cardId={cardId}>
            {(open) => (
              <button type="button" onClick={open} className="relative block rounded-control">
                {mounted}
                <span className="absolute inset-x-7 bottom-9 flex flex-col items-center gap-1.5 text-[14px] font-medium">
                  <Camera size={22} />
                  {dict.decks.takePhoto}
                </span>
              </button>
            )}
          </PhotoIntake>
        ) : (
          <button
            type="button"
            aria-label={dict.desk.lookCloser}
            onClick={() => onLookCloser({ cardId, deckId, reversed: isReversed })}
            className="block rounded-control"
          >
            {mounted}
          </button>
        )}
      </div>

      {(usesReversed(info.deck, settings) || isReversed) && (
        <div
          role="group"
          aria-label={dict.desk.orientationLabel}
          className="-my-1 flex justify-center gap-1.5"
        >
          {(["upright", "reversed"] as const).map((side) => {
            const Arrow = side === "upright" ? ArrowUp : ArrowDown;
            return (
              <Chip
                key={side}
                pressed={draw.orientation === side}
                onClick={() => void update({ orientation: side })}
              >
                <Arrow size={15} />
                {dict.common[side]}
              </Chip>
            );
          })}
        </div>
      )}

      <AddedCard draw={draw} onLookCloser={onLookCloser} />

      <PinnedQuestion
        question={draw.question}
        lens={draw.lens}
        className="mx-auto max-w-[330px] text-center"
      />

      {/* First thought (FR-01.3) */}
      <section className="thought lavender-capsule px-4 pt-1.5 pb-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-medium">{dict.desk.firstThought}</h2>
          <button
            type="button"
            aria-expanded={promptIndex !== null}
            onClick={() => setPromptIndex((index) => (index === null ? 0 : null))}
            className="-mr-1 min-h-11 px-1 text-[14px] underline decoration-lav-border underline-offset-4"
          >
            {dict.desk.promptBtn}
          </button>
        </div>

        {promptIndex !== null && (
          <div className="mb-2.5 flex items-center gap-2 rounded-capsule-inner bg-lav-chip py-1 pr-1 pl-3.5">
            <p className="flex-1 text-[15px] leading-snug">
              {dict.prompts[promptIndex % dict.prompts.length]}
            </p>
            <button
              type="button"
              aria-label={dict.desk.promptNext}
              // Keeps the keyboard open while the writer asks for another prompt.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => setPromptIndex(promptIndex + 1)}
              className="flex size-11 shrink-0 items-center justify-center"
            >
              <RotateCw size={17} />
            </button>
          </div>
        )}

        <div className="flex items-start">
          <div className="thought-card shrink-0 overflow-hidden">
            <CardThumb cardId={cardId} deckId={deckId} reversed={isReversed} className="w-[50px]" />
          </div>
          <AutosaveTextarea
            key={draw.id}
            minRows={2}
            value={draw.firstThought}
            onSave={(firstThought) => update({ firstThought })}
            savedLabel={dict.common.saved}
            aria-label={dict.desk.firstThought}
            placeholder={cue}
            className="text-[17px] placeholder:text-lav-placeholder"
          />
        </div>
      </section>

      <OutcomeField value={draw.outcomeText} onSave={update} />

      {/* Opt-in layers (FR-01.4) */}
      <div className="grid grid-cols-2 gap-2.5">
        <DossierAction
          onClick={() => onLookCloser({ cardId, deckId, reversed: isReversed, showPins: true })}
        >
          <ScanSearch size={17} className="shrink-0 text-ink-muted" />
          <span className="flex-1">{dict.desk.capDetail}</span>
          {pinCount > 0 && (
            <span className="font-mono text-[13px] text-ink-secondary">{pinCount}</span>
          )}
        </DossierAction>
        {(info.card || isOwn) && (
          <DossierAction onClick={() => setSheet("reference")}>
            <BookOpenText size={17} className="shrink-0 text-ink-muted" />
            {info.card ? dict.desk.capClassical : dict.oracle.book}
          </DossierAction>
        )}
        <DossierAction onClick={() => setSheet("echo")}>
          <Glint size={17} className="shrink-0 text-gold" />
          <span className="flex-1">{dict.desk.capEcho}</span>
          {hasPriors && (
            <span className="font-mono text-[13px] text-ink-secondary">×{flash.totalCount}</span>
          )}
        </DossierAction>
        <DossierAction className="last:odd:col-span-2" onClick={() => setSheet("meaning")}>
          <Plus size={17} className="shrink-0 text-ink-muted" />
          {dict.desk.capMeaning}
        </DossierAction>
      </div>

      {/* About the entry itself, not about the card. */}
      <div className="-mt-1 flex items-center justify-between text-[15px]">
        <button
          type="button"
          aria-pressed={draw.isAnchor}
          onClick={() => void update({ isAnchor: !draw.isAnchor })}
          className={`flex min-h-11 items-center gap-2 px-1 ${draw.isAnchor ? "text-gold-ink" : "text-ink-secondary"}`}
        >
          <Star size={17} fill={draw.isAnchor ? "currentColor" : "none"} />
          {dict.desk.pinAnchor}
        </button>
        <button
          type="button"
          onClick={() => setSheet("edit")}
          className="flex min-h-11 items-center gap-2 px-1 text-ink-secondary"
        >
          <PencilLine size={17} />
          {dict.desk.edit}
        </button>
      </div>

      <ReferenceSheet
        info={info}
        open={sheet === "reference"}
        orientation={draw.orientation}
        onClose={() => setSheet(null)}
      />
      <EchoFlashSheet
        open={sheet === "echo"}
        cardTitle={info.title}
        deckId={deckId}
        flash={flash}
        onClose={() => setSheet(null)}
        onOpenPortrait={() => go.card(cardId)}
        onDistill={() => setSheet("meaning")}
      />
      <MeaningSheet open={sheet === "meaning"} cardId={cardId} onClose={() => setSheet(null)} />
      <EditDrawSheet draw={draw} open={sheet === "edit"} onClose={() => setSheet(null)} />
    </div>
  );
}
