import { computeEchoFlash, pinsForCard, usesReversed, type DrawEntry } from "@tarot-learn/domain";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Camera,
  ChevronRight,
  CircleDot,
  PencilLine,
  Plus,
  RotateCw,
  ScanSearch,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { db, patchExtraCard } from "../../db/tarot-db.ts";
import { formatDay, formatTimes } from "../../i18n/index.ts";
import {
  isOwnDeck,
  useCardInfo,
  useDeckName,
  useJournal,
  type CloseUpTarget,
} from "../../journal.tsx";
import { BlankCard, CardThumb, useArtUrl } from "../CardArt.tsx";
import { AutosaveTextarea, Button } from "../controls.tsx";
import { PhotoIntake } from "../decks/PhotoIntake.tsx";
import { EntryText } from "../EntryText.tsx";
import { OutcomeField } from "../OutcomeField.tsx";
import { PinnedQuestion } from "../QuestionField.tsx";
import type { DeskAttentionState } from "../Sky.tsx";
import { AddedCard } from "./AddedCard.tsx";
import { EchoFlashSheet } from "./EchoFlashSheet.tsx";
import { EditDrawSheet } from "./EditDrawSheet.tsx";
import { MeaningSheet } from "./MeaningSheet.tsx";

/** Echo Flash waits until the card has turned and settled. */
const ECHO_DELAY_MS = 1700;
/** Rare butterfly guest contemplation pause (ms). */
const GUEST_DELAY_MS = 5000;

export function CardDossier({
  draw,
  isNew,
  deskState,
  onDeskStateChange,
  onGuestAwayChange,
  onLookCloser,
}: {
  draw: DrawEntry;
  /** Logged a moment ago in this session: play the turn and offer Echo Flash. */
  isNew: boolean;
  deskState: DeskAttentionState;
  onDeskStateChange: (state: DeskAttentionState) => void;
  onGuestAwayChange: (away: boolean) => void;
  onLookCloser: (target: CloseUpTarget) => void;
}) {
  const { dict, draws, settings, symbolPins, go } = useJournal();
  const [promptIndex, setPromptIndex] = useState<number | null>(null);
  const [readTab, setReadTab] = useState<"reference" | "echo">("reference");
  const [sheet, setSheet] = useState<"echo" | "meaning" | "edit" | null>(null);
  const [guestLanded, setGuestLanded] = useState(false);

  const noteWrapRef = useRef<HTMLDivElement>(null);
  const cardImgRef = useRef<HTMLImageElement>(null);
  const guestRef = useRef<HTMLImageElement>(null);

  const { cardId, deckId } = draw;
  const info = useCardInfo()(cardId, deckId);
  const url = useArtUrl(info);
  const deckName = useDeckName();
  const isOwn = isOwnDeck(info.deck);
  const isBlank = info.art.kind === "blank";
  const hasReference = Boolean(info.card) || isOwn;
  const flash = useMemo(
    () => computeEchoFlash(draw.cardId, draws, { excludeDrawId: draw.id, currentLens: draw.lens }),
    [draw.cardId, draw.id, draw.lens, draws],
  );
  const hasPriors = flash.items.length > 0;
  const isReversed = draw.orientation === "reversed";
  const showOrientation = usesReversed(info.deck, settings) || isReversed;
  const pinCount = pinsForCard(deckId, cardId, symbolPins).length;

  const isLook = deskState === "look";
  const isWrite = deskState === "write";
  const isRead = deskState === "read";

  // Auto-open Echo Flash for newly logged repeated cards unless user already interacted.
  useEffect(() => {
    if (!isNew || !hasPriors) return;
    const timer = setTimeout(() => {
      if (!(document.activeElement instanceof HTMLTextAreaElement) && deskState === "rest") {
        setSheet("echo");
      }
    }, ECHO_DELAY_MS);
    const cancel = () => clearTimeout(timer);
    document.addEventListener("click", cancel, { capture: true, once: true });
    return () => {
      cancel();
      document.removeEventListener("click", cancel, { capture: true });
    };
  }, [isNew, hasPriors, deskState]);

  // Rare butterfly guest during quiet contemplation on Indigo (`DS-18`, `TS-08`).
  useEffect(() => {
    if (!isLook || settings.theme !== "cosmos") {
      setGuestLanded(false);
      onGuestAwayChange(false);
      return;
    }
    // ~20% surprise chance per contemplation session so it stays magical and rare.
    if (Math.random() > 0.2) return;

    const timer = window.setTimeout(() => {
      onGuestAwayChange(true);
      setGuestLanded(true);
    }, GUEST_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      setGuestLanded(false);
      onGuestAwayChange(false);
    };
  }, [isLook, settings.theme, onGuestAwayChange]);

  // Position & gently animate butterfly guest onto the floating card's upper-right edge.
  useEffect(() => {
    if (!guestLanded) return;
    const sprite = guestRef.current;
    const card = cardImgRef.current;
    if (!sprite || !card) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rect = card.getBoundingClientRect();
    const sh = 36;
    const endX = rect.left + rect.width * 0.74;
    const endY = rect.top - sh * 0.68;

    sprite.style.left = `${endX}px`;
    sprite.style.top = `${endY}px`;
    sprite.style.opacity = "1";

    if (reduced || typeof sprite.animate !== "function") return;

    const startX = window.innerWidth * 0.84;
    const startY = window.innerHeight * 0.14;
    const dx = startX - endX;
    const dy = startY - endY;

    const flight = sprite.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) rotate(-14deg) scale(0.95)`, opacity: 0.9 },
        {
          transform: `translate(${dx * 0.55 - 32}px, ${dy * 0.45 - 22}px) rotate(12deg) scale(1.04)`,
          offset: 0.36,
        },
        {
          transform: `translate(${dx * 0.22 + 16}px, ${dy * 0.2 - 14}px) rotate(-8deg) scale(1.02)`,
          offset: 0.72,
        },
        { transform: "translate(0px, 0px) rotate(4deg) scale(1)", opacity: 1 },
      ],
      { duration: 2200, easing: "ease-in-out", fill: "forwards" },
    );

    const flutter = sprite.animate([{ scale: "1 1" }, { scale: "0.38 1" }, { scale: "1 1" }], {
      duration: 140,
      iterations: 15,
      easing: "ease-in-out",
    });

    return () => {
      flight.cancel();
      flutter.cancel();
    };
  }, [guestLanded]);

  // Escape key exits Contemplation cleanly.
  useEffect(() => {
    if (!isLook) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDeskStateChange("rest");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isLook, onDeskStateChange]);

  function update(patch: Partial<DrawEntry>) {
    return db.draws.update(draw.id, patch);
  }

  function enterWrite() {
    onDeskStateChange("write");
    window.requestAnimationFrame(() => {
      noteWrapRef.current?.querySelector("textarea")?.focus();
    });
  }

  function toggleRead(tab: "reference" | "echo") {
    if (isRead && readTab === tab) {
      onDeskStateChange("rest");
    } else {
      setReadTab(tab);
      onDeskStateChange("read");
    }
  }

  const subtitle = [
    formatDay(draw.createdAt, settings.locale),
    info.card ? info.subtitle : deckName(info.deck),
  ]
    .filter(Boolean)
    .join(" · ");

  const cue = draw.lens
    ? dict.question.cue[draw.lens]
    : draw.question
      ? dict.question.cue.any
      : dict.desk.firstThoughtPlaceholder;

  const classicalSides = (() => {
    if (!info.card) return [];
    const list = (["light", "shadow"] as const).flatMap((side) => {
      const text = info.card?.[side]?.[settings.locale];
      return text ? [{ key: side, title: dict.classical[side], text }] : [];
    });
    return isReversed ? list.toReversed() : list;
  })();

  const reasons = {
    latest: dict.echo.reasonLatest,
    anchor: dict.echo.reasonAnchor,
    "same-lens": dict.echo.reasonSameLens,
  };

  const metIn = (entry: DrawEntry) =>
    entry.cardId === flash.cardId ? entry.deckId : entry.companion?.deckId;

  const cardArtwork = isBlank ? (
    <span className="desk-blank-wrap" style={{ aspectRatio: 1 / info.ratio }}>
      <BlankCard info={info} />
      {isOwn && (
        <span className="desk-blank-cta">
          <Camera size={20} />
          {dict.decks.takePhoto}
        </span>
      )}
    </span>
  ) : (
    url && (
      <img
        ref={cardImgRef}
        src={url}
        alt={info.title}
        className={`desk-card-img ${isReversed ? "is-reversed" : ""} ${
          isNew && draw.source === "draw" ? "is-turning-in" : ""
        }`}
      />
    )
  );

  return (
    <div className="desk-dossier">
      {/* Tap backdrop anywhere to exit Contemplation */}
      {isLook && (
        <button
          type="button"
          aria-label={dict.common.close}
          onClick={() => onDeskStateChange("rest")}
          className="look-backdrop"
        />
      )}

      {/* Rare butterfly guest sprite (Indigo Contemplation only) */}
      {guestLanded && (
        <img
          ref={guestRef}
          src="/backgrounds/desk-moth-guest.webp"
          alt=""
          aria-hidden="true"
          className="guest-sprite"
        />
      )}

      <div className="desk-scroll-area">
        {/* Card + Nameplate: stacked at rest, compact 70 px row in write/read */}
        <div className="desk-hero">
          <div className="desk-slot">
            {isBlank && isOwn ? (
              <PhotoIntake deck={info.deck} cardId={cardId}>
                {(open) => (
                  <button type="button" onClick={open} className="desk-card-btn">
                    {cardArtwork}
                  </button>
                )}
              </PhotoIntake>
            ) : (
              <button
                type="button"
                aria-label={isLook ? dict.common.close : dict.desk.lookCloser}
                onClick={() => onDeskStateChange(isLook ? "rest" : "look")}
                className="desk-card-btn"
              >
                {cardArtwork}
              </button>
            )}
          </div>

          <div className="desk-name" aria-hidden={isLook || undefined}>
            <h1 className="desk-title">{info.title}</h1>
            <div className="desk-meta-row">
              <p className="desk-meta">{subtitle}</p>
              {showOrientation && (
                <button
                  type="button"
                  aria-label={`${dict.desk.orientationLabel}: ${isReversed ? dict.common.reversed : dict.common.upright}`}
                  aria-pressed={isReversed}
                  onClick={() => void update({ orientation: isReversed ? "upright" : "reversed" })}
                  className="orient-btn"
                >
                  {isReversed ? <ArrowDown size={15} /> : <ArrowUp size={15} />}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Open diary note with prismatic hairline (FR-01.1, FR-01.3, DS-18) */}
        <section
          ref={noteWrapRef}
          className={`desk-note prism-top ${isWrite ? "is-writing" : ""}`}
          aria-hidden={isLook || undefined}
          inert={isLook || undefined}
        >
          {(draw.question || draw.lens) && (
            <PinnedQuestion question={draw.question} lens={draw.lens} className="desk-pinned-q" />
          )}

          {isRead ? (
            <button type="button" onClick={enterWrite} className="note-preview">
              <span className="note-preview-label">{dict.desk.firstThought}</span>
              <span className="note-preview-body">{draw.firstThought.trim() || cue}</span>
            </button>
          ) : (
            <>
              <div className="note-head">
                <h2>{dict.desk.firstThought}</h2>
                <button
                  type="button"
                  aria-expanded={promptIndex !== null}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => setPromptIndex((index) => (index === null ? 0 : null))}
                  className="note-prompt-btn"
                >
                  ? {dict.desk.promptBtn}
                </button>
              </div>

              {promptIndex !== null && (
                <div className="vts-cue">
                  <p>{dict.prompts[promptIndex % dict.prompts.length]}</p>
                  <button
                    type="button"
                    aria-label={dict.desk.promptNext}
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => setPromptIndex(promptIndex + 1)}
                    className="vts-next-btn"
                  >
                    <RotateCw size={16} />
                  </button>
                </div>
              )}

              <AutosaveTextarea
                key={draw.id}
                minRows={2}
                value={draw.firstThought}
                onSave={(firstThought) => update({ firstThought })}
                savedLabel={dict.common.saved}
                aria-label={dict.desk.firstThought}
                placeholder={cue}
                onFocus={() => onDeskStateChange("write")}
                className="desk-textarea"
              />

              {isWrite && (
                <div className="note-foot">
                  <button
                    type="button"
                    onClick={() => {
                      (document.activeElement as HTMLElement | null)?.blur();
                      onDeskStateChange("rest");
                    }}
                    className="done-pill"
                  >
                    {dict.common.done}
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Inline Reading Area (`read` state: Classical/Guidebook or Repeats below user's note) */}
        {isRead && (
          <section className="desk-reading" aria-live="polite">
            {readTab === "reference" ? (
              info.card ? (
                <div>
                  {info.card.epithet && (
                    <p className="font-display italic mb-1.5 text-[19px] text-gold-ink">
                      {info.card.epithet[settings.locale]}
                    </p>
                  )}
                  <p className="text-[16px] leading-relaxed text-ink">
                    {info.card.essence[settings.locale]}
                  </p>
                  {info.card.keywords[settings.locale].length > 0 && (
                    <p className="mt-2 font-mono text-[12px] text-ink-muted">
                      {info.card.keywords[settings.locale].join(" · ")}
                    </p>
                  )}
                  <dl className="mt-4 flex flex-col empty:hidden">
                    {classicalSides.map((side) => (
                      <div key={side.key} className="border-t border-hairline py-3">
                        <dt className="font-display italic text-[19px] text-ink">{side.title}</dt>
                        <dd className="mt-1 text-[14.5px] leading-relaxed text-ink-secondary">
                          {side.text}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : (
                <div>
                  <h3 className="mb-1 text-[13.5px] font-medium text-ink-secondary">
                    {dict.oracle.bookTitle}
                  </h3>
                  <AutosaveTextarea
                    minRows={3}
                    value={info.deck.extraCards.find((card) => card.id === cardId)?.text ?? ""}
                    onSave={(text) => patchExtraCard(info.deck.id, cardId, { text })}
                    savedLabel={dict.common.saved}
                    aria-label={dict.oracle.bookTitle}
                    placeholder={dict.oracle.bookPlaceholder}
                    className="desk-textarea"
                  />
                  <p className="mt-2 text-[13px] leading-snug text-ink-muted">
                    {dict.oracle.bookNote}
                  </p>
                </div>
              )
            ) : !hasPriors ? (
              <p className="text-[14.5px] leading-relaxed text-ink-secondary">
                {dict.echo.firstMeeting}
              </p>
            ) : (
              <div>
                <p className="font-mono text-[12px] text-ink-muted">
                  {formatTimes(flash.thisMonthCount, settings.locale)} {dict.echo.thisMonth}
                  {settings.reversedEnabled &&
                    flash.consecutiveReversed >= 2 &&
                    ` · ${dict.echo.consecutiveRev}: ${flash.consecutiveReversed}`}
                </p>
                <ol className="mt-2">
                  {flash.items.map(({ entry, reason }) => (
                    <li key={entry.id} className="border-t border-hairline py-3">
                      <div className="flex items-center justify-between gap-3 font-mono text-[12px] text-ink-muted">
                        <span className="inline-flex items-center gap-1.5">
                          {formatDay(entry.createdAt, settings.locale)}
                          {settings.reversedEnabled &&
                            (entry.orientation === "reversed" ? (
                              <ArrowDown size={13} aria-label={dict.common.reversed} />
                            ) : (
                              <ArrowUp size={13} aria-label={dict.common.upright} />
                            ))}
                        </span>
                        <span className="text-gold-ink">{reasons[reason]}</span>
                      </div>
                      {metIn(entry) === deckId ? (
                        <EntryText entry={entry} variant="diary" />
                      ) : (
                        <span className="mt-1.5 flex items-start gap-3">
                          <CardThumb
                            cardId={flash.cardId}
                            deckId={metIn(entry)}
                            className="h-[58px] shrink-0"
                          />
                          <span className="min-w-0 flex-1">
                            <EntryText entry={entry} variant="diary" />
                          </span>
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={() => go.card(cardId)}
                  className="flex min-h-11 w-full items-center justify-between border-t border-hairline text-[14.5px] font-medium text-ink"
                >
                  {dict.echo.allEchoes}
                  <ChevronRight size={17} className="text-ink-muted" />
                </button>
                {flash.showDistillNudge && (
                  <div className="anchor-editorial mt-3">
                    <p className="text-[14px] leading-relaxed text-ink-secondary">
                      {dict.echo.distillNudge}
                    </p>
                    <Button className="mt-2.5" onClick={() => setSheet("meaning")}>
                      {dict.desk.capMeaning}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Outcome, companion card & quiet utilities (visible at rest) */}
        {!isLook && !isWrite && !isRead && (
          <div className="desk-rest-extras">
            <OutcomeField value={draw.outcomeText} onSave={update} />
            <AddedCard draw={draw} onLookCloser={onLookCloser} />
            <div className="entry-utils">
              <button type="button" onClick={() => setSheet("meaning")} className="entry-util-btn">
                <Plus size={16} />
                {dict.desk.capMeaning}
              </button>
              <button type="button" onClick={() => setSheet("edit")} className="entry-util-btn">
                <PencilLine size={15} />
                {dict.desk.edit}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Fixed unboxed 4-slot action rail above bottom dock (DS-06, DS-18) */}
      <div
        className="desk-rail"
        aria-hidden={isLook || undefined}
        inert={isLook || isWrite || undefined}
      >
        <button
          type="button"
          onClick={() => onLookCloser({ cardId, deckId, reversed: isReversed, showPins: true })}
          className="rail-btn"
        >
          <ScanSearch size={18} />
          <span>
            {dict.desk.capDetail}
            {pinCount > 0 && <em className="rail-count"> {pinCount}</em>}
          </span>
        </button>

        <button
          type="button"
          aria-pressed={draw.isAnchor}
          onClick={() => void update({ isAnchor: !draw.isAnchor })}
          className={`rail-btn ${draw.isAnchor ? "is-anchored" : ""}`}
        >
          <Star size={18} fill={draw.isAnchor ? "currentColor" : "none"} />
          <span>{draw.isAnchor ? dict.desk.anchoredShort : dict.desk.anchorShort}</span>
        </button>

        {hasReference && (
          <button
            type="button"
            aria-pressed={isRead && readTab === "reference"}
            onClick={() => toggleRead("reference")}
            className="rail-btn"
          >
            <BookOpen size={18} />
            <span>{info.card ? dict.desk.capClassical : dict.oracle.book}</span>
          </button>
        )}

        <button
          type="button"
          aria-pressed={isRead && readTab === "echo"}
          onClick={() => toggleRead("echo")}
          className="rail-btn"
        >
          <CircleDot size={18} />
          <span>
            {dict.desk.repeatsShort}
            {hasPriors && <em className="rail-count"> ×{flash.totalCount}</em>}
          </span>
        </button>
      </div>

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
