import {
  CANONICAL_CARDS,
  computeEchoFlash,
  createCardSearchIndex,
  getCardById,
  translateCardTitle,
  type AppSettings,
  type DrawEntry,
  type FocusLens,
  type Orientation,
} from "@tarot-learn/domain";
import { Search, Sparkles, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { db } from "../db/tarot-db.ts";
import { getDictionary } from "../i18n/index.ts";
import { BottomSheet } from "./BottomSheet.tsx";
import { CardArt, cardImageUrl } from "./CardArt.tsx";

interface DeskScreenProps {
  settings: AppSettings;
  draws: DrawEntry[];
  activeDrawId: string | null;
  onSelectDraw: (id: string | null) => void;
  onOpenCardPortrait: (cardId: string) => void;
}

const LENSES: FocusLens[] = ["resource", "choice", "advice", "action"];

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatShortDate(iso: string, locale: "ru" | "en"): string {
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

export function DeskScreen({
  settings,
  draws,
  activeDrawId,
  onSelectDraw,
  onOpenCardPortrait,
}: DeskScreenProps) {
  const dict = getDictionary(settings.locale);
  const [deskMode, setDeskMode] = useState<"day" | "comic">("day");
  const [question, setQuestion] = useState("");
  const [lens, setLens] = useState<FocusLens | null>("choice");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState("");
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [classicalOpen, setClassicalOpen] = useState(false);
  const [echoOpen, setEchoOpen] = useState(false);
  const [meaningOpen, setMeaningOpen] = useState(false);
  const [meaningDraft, setMeaningDraft] = useState("");
  const [detailsNotice, setDetailsNotice] = useState(false);

  const searchCards = useMemo(
    () => createCardSearchIndex(CANONICAL_CARDS, settings.deckTranslation),
    [settings.deckTranslation],
  );

  const activeDraw = useMemo(() => {
    if (activeDrawId === null) return null;
    return draws.find((d) => d.id === activeDrawId) ?? null;
  }, [draws, activeDrawId]);

  const activeCard = activeDraw ? getCardById(activeDraw.cardId) : undefined;

  const echoFlash = useMemo(() => {
    if (!activeDraw) return null;
    return computeEchoFlash(activeDraw.cardId, draws, {
      excludeDrawId: activeDraw.id,
      currentLens: activeDraw.lens,
    });
  }, [activeDraw, draws]);

  const pickerResults = useMemo(
    () => searchCards(pickerQuery).slice(0, 16),
    [searchCards, pickerQuery],
  );

  async function logCard(cardId: string, source: "table" | "draw") {
    const orientation: Orientation =
      source === "draw" && settings.reversedEnabled && Math.random() < 0.3 ? "reversed" : "upright";

    const entry: DrawEntry = {
      id: makeId("draw"),
      createdAt: new Date().toISOString(),
      deckId: settings.activeDeckId,
      cardId,
      orientation,
      question: question.trim(),
      lens,
      firstThought: "",
      outcomeText: "",
      outcomeUpdatedAt: null,
      isAnchor: false,
      source,
      hasPhoto: false,
    };

    await db.draws.put(entry);
    onSelectDraw(entry.id);
    setPickerOpen(false);
    setPickerQuery("");
    setQuestion("");

    const priorCount = draws.filter((d) => d.cardId === cardId).length;
    if (priorCount >= 1) {
      setEchoOpen(true);
    }
  }

  function handleDrawRandom() {
    const randomCard = CANONICAL_CARDS[Math.floor(Math.random() * CANONICAL_CARDS.length)];
    if (randomCard) {
      void logCard(randomCard.id, "draw");
    }
  }

  async function updateActiveDraw(patch: Partial<DrawEntry>) {
    if (!activeDraw) return;
    await db.draws.update(activeDraw.id, patch);
  }

  async function savePersonalMeaning() {
    const text = meaningDraft.trim();
    if (!activeCard || !text) return;
    await db.personalMeanings.put({
      id: makeId("pm"),
      cardId: activeCard.id,
      text,
      createdAt: new Date().toISOString(),
    });
    setMeaningDraft("");
    setMeaningOpen(false);
  }

  const headerInfo = activeCard
    ? translateCardTitle(activeCard, settings.locale, settings.deckTranslation)
    : null;

  return (
    <div className="flex flex-1 flex-col gap-3.5 px-5 pb-6">
      {/* Mode switcher: Card of the Day | Comic */}
      <div className="flex items-center justify-between gap-2">
        <div
          className="inline-flex gap-1 rounded-full p-1"
          style={{ background: "var(--surface-subtle)" }}
        >
          <button
            type="button"
            onClick={() => setDeskMode("day")}
            className="rounded-full px-3 py-1.5 text-[12.5px] font-medium transition"
            style={
              deskMode === "day"
                ? { background: "var(--surface-mat)", color: "var(--ink-primary)" }
                : { color: "var(--ink-secondary)" }
            }
          >
            {dict.desk.modeDay}
          </button>
          <button
            type="button"
            onClick={() => setDeskMode("comic")}
            className="rounded-full px-3 py-1.5 text-[12.5px] font-medium transition"
            style={
              deskMode === "comic"
                ? { background: "var(--surface-mat)", color: "var(--ink-primary)" }
                : { color: "var(--ink-secondary)" }
            }
          >
            {dict.desk.modeComic}
          </button>
        </div>

        {activeDraw && deskMode === "day" && (
          <button
            type="button"
            onClick={() => onSelectDraw(null)}
            className="font-mono-meta text-[11px] underline underline-offset-4"
            style={{ color: "var(--ink-secondary)" }}
          >
            + {dict.desk.newDraw}
          </button>
        )}
      </div>

      {deskMode === "comic" ? (
        <div className="passe-partout flex flex-col items-center gap-3 p-6 text-center">
          <Sparkles size={20} style={{ color: "var(--accent-gold)" }} />
          <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {dict.desk.comicSoon}
          </p>
        </div>
      ) : !activeDraw || !activeCard || !headerInfo ? (
        /* ================= EMPTY DESK (DS-05) ================= */
        <>
          <div className="cosmic-stage flex flex-col items-center gap-3.5 px-5 py-6 text-center">
            <span
              className="font-mono-meta rounded-full px-3 py-1 text-[10px] uppercase tracking-wider"
              style={{
                background: "var(--accent-gold-surface)",
                color: "var(--accent-gold)",
              }}
            >
              {dict.desk.emptyBadge}
            </span>

            <img
              src={cardImageUrl("card_back")}
              alt={dict.deckLabel}
              className="card-art-img h-[176px] w-auto opacity-95"
            />

            <h2 className="font-display max-w-[260px] text-[22px] leading-snug">
              {dict.desk.emptyQuote}
            </h2>
            <p
              className="max-w-[270px] text-[12.5px] leading-relaxed"
              style={{ color: "var(--surface-stage-muted)" }}
            >
              {dict.desk.emptySub}
            </p>
          </div>

          <div className="passe-partout flex flex-col gap-2.5 px-3.5 py-3">
            <label
              htmlFor="anchor-q"
              className="font-mono-meta text-[10px] uppercase tracking-wider"
              style={{ color: "var(--ink-muted)" }}
            >
              {dict.desk.questionLabel}
            </label>
            <input
              id="anchor-q"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={dict.desk.questionPlaceholder}
              className="w-full bg-transparent text-[16px] outline-none"
              style={{ color: "var(--ink-primary)" }}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {LENSES.map((item) => {
                const selected = lens === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setLens(selected ? null : item)}
                    className="rounded-full px-3 py-1 text-[12px] transition"
                    style={
                      selected
                        ? {
                            background: "var(--accent-primary)",
                            color: "var(--ink-on-accent)",
                          }
                        : {
                            background: "var(--surface-canvas)",
                            color: "var(--ink-secondary)",
                            border: "1px solid var(--border-hairline)",
                          }
                    }
                  >
                    {dict.lenses[item]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="flex flex-col items-center gap-0.5 rounded-[14px] px-3 py-3 text-[13.5px] font-medium"
              style={{
                background: "var(--accent-primary)",
                color: "var(--ink-on-accent)",
              }}
            >
              <span>{dict.desk.logTable}</span>
              <span className="font-mono-meta text-[10px] opacity-75">{dict.desk.logTableSub}</span>
            </button>
            <button
              type="button"
              onClick={handleDrawRandom}
              className="passe-partout flex flex-col items-center gap-0.5 rounded-[14px] px-3 py-3 text-[13.5px] font-medium"
              style={{ color: "var(--ink-primary)" }}
            >
              <span>{dict.desk.drawCard}</span>
              <span className="font-mono-meta text-[10px]" style={{ color: "var(--ink-muted)" }}>
                {dict.desk.drawCardSub}
              </span>
            </button>
          </div>
        </>
      ) : (
        /* ================= CARD DOSSIER (DS-06) ================= */
        <>
          <div className="flex flex-col items-center text-center">
            <h2 className="font-display text-[28px] leading-tight">{headerInfo.primaryTitle}</h2>
            <div
              className="font-mono-meta mt-0.5 flex items-center gap-1.5 text-[11px]"
              style={{ color: "var(--ink-muted)" }}
            >
              {headerInfo.isTranslated && settings.showClassicalHint ? (
                <span>≈ {headerInfo.classicalTitle}</span>
              ) : (
                <span>
                  {activeCard.roman ? `${activeCard.roman} · ` : ""}
                  {activeCard.name[settings.locale === "ru" ? "en" : "ru"]}
                </span>
              )}
              {settings.reversedEnabled && (
                <span>· {activeDraw.orientation === "reversed" ? "↓" : "↑"}</span>
              )}
            </div>
          </div>

          <div className="passe-partout flex flex-col items-center gap-3 px-5 py-4">
            <CardArt
              cardId={activeCard.id}
              alt={headerInfo.primaryTitle}
              orientation={activeDraw.orientation}
            />

            {settings.reversedEnabled && (
              <div className="inline-flex gap-1.5">
                {(["upright", "reversed"] as const).map((dir) => {
                  const active = activeDraw.orientation === dir;
                  return (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => void updateActiveDraw({ orientation: dir })}
                      className="font-mono-meta rounded-full px-3 py-1 text-[11px]"
                      style={
                        active
                          ? {
                              background: "var(--accent-primary)",
                              color: "var(--ink-on-accent)",
                            }
                          : {
                              background: "var(--surface-canvas)",
                              color: "var(--ink-secondary)",
                              border: "1px solid var(--border-hairline)",
                            }
                      }
                    >
                      {dir === "upright" ? `↑ ${dict.desk.upright}` : `↓ ${dict.desk.reversed}`}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {(activeDraw.question || activeDraw.lens) && (
            <div
              className="flex flex-wrap items-center justify-center gap-1.5 text-[12.5px]"
              style={{ color: "var(--ink-secondary)" }}
            >
              {activeDraw.lens && (
                <span
                  className="font-mono-meta rounded-full px-2.5 py-0.5 text-[10.5px]"
                  style={{
                    background: "var(--accent-gold-surface)",
                    color: "var(--accent-gold-ink)",
                  }}
                >
                  {dict.lenses[activeDraw.lens]}
                </span>
              )}
              {activeDraw.question && <span>{activeDraw.question}</span>}
            </div>
          )}

          {/* Signature Lavender Capsule + On-Tap Observation Prompt (FR-01.3) */}
          <div className="lavender-capsule flex flex-col gap-2 px-4 py-3.5">
            <div className="font-mono-meta flex items-center justify-between gap-2 text-[10.5px]">
              <span className="opacity-80">
                {dict.desk.firstThought} · {formatShortDate(activeDraw.createdAt, settings.locale)}
              </span>
              <button
                type="button"
                onClick={() => setPromptOpen((prev) => !prev)}
                className="rounded-full px-2.5 py-0.5 text-[10px]"
                style={
                  promptOpen
                    ? { background: "var(--capsule-lav-ink)", color: "var(--surface-canvas)" }
                    : {
                        background: "var(--capsule-lav-chip)",
                        color: "var(--capsule-lav-ink)",
                        border: "1px solid var(--capsule-lav-border)",
                      }
                }
              >
                {dict.desk.promptBtn}
              </button>
            </div>

            {promptOpen && (
              <div
                className="flex items-center justify-between gap-2 rounded-[10px] px-2.5 py-2 text-[12px] italic"
                style={{ background: "var(--capsule-lav-chip)" }}
              >
                <span>{dict.prompts[promptIndex % dict.prompts.length]}</span>
                <button
                  type="button"
                  onClick={() => setPromptIndex((prev) => (prev + 1) % dict.prompts.length)}
                  className="font-mono-meta shrink-0 text-[10px] not-italic opacity-80"
                >
                  {dict.desk.promptNext}
                </button>
              </div>
            )}

            <textarea
              rows={3}
              value={activeDraw.firstThought}
              onChange={(e) => void updateActiveDraw({ firstThought: e.target.value })}
              placeholder={dict.desk.firstThoughtPlaceholder}
              className="w-full resize-none bg-transparent text-[16px] leading-snug outline-none placeholder:opacity-60"
              style={{ color: "var(--capsule-lav-ink)" }}
            />
          </div>

          {/* Time-agnostic Outcome Reflection (FR-01.6) */}
          <div
            className="flex flex-col gap-1.5 rounded-[14px] px-3.5 py-2.5"
            style={{
              background: "var(--surface-mat)",
              border: "1px dashed var(--border-dashed)",
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="font-mono-meta text-[10px] uppercase tracking-wider"
                style={{ color: "var(--ink-muted)" }}
              >
                {dict.desk.outcomeLabel}
              </span>
              <button
                type="button"
                onClick={() => void updateActiveDraw({ isAnchor: !activeDraw.isAnchor })}
                className="font-mono-meta inline-flex items-center gap-1 text-[10.5px]"
                style={{
                  color: activeDraw.isAnchor ? "var(--accent-gold-ink)" : "var(--ink-muted)",
                }}
              >
                <Star size={12} fill={activeDraw.isAnchor ? "currentColor" : "none"} />
                <span>{activeDraw.isAnchor ? dict.desk.unpinAnchor : dict.desk.pinAnchor}</span>
              </button>
            </div>
            <input
              type="text"
              value={activeDraw.outcomeText}
              onChange={(e) =>
                void updateActiveDraw({
                  outcomeText: e.target.value,
                  outcomeUpdatedAt: e.target.value.trim() ? new Date().toISOString() : null,
                })
              }
              placeholder={dict.desk.outcomePlaceholder}
              className="w-full bg-transparent text-[16px] outline-none"
              style={{ color: "var(--ink-primary)" }}
            />
          </div>

          {/* 4 Tucked Secondary Capsules (DS-06) */}
          <div className="flex flex-wrap justify-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => setDetailsNotice((v) => !v)}
              className="rounded-full px-3 py-1.5 text-[12px] font-medium"
              style={{
                background: "var(--surface-mat)",
                color: "var(--ink-secondary)",
                border: "1px solid var(--border-hairline)",
              }}
            >
              ◎ {dict.desk.capDetails}
            </button>
            <button
              type="button"
              onClick={() => setClassicalOpen(true)}
              className="rounded-full px-3 py-1.5 text-[12px] font-medium"
              style={{
                background: "var(--surface-mat)",
                color: "var(--ink-secondary)",
                border: "1px solid var(--border-hairline)",
              }}
            >
              {dict.desk.capClassical}
            </button>
            <button
              type="button"
              onClick={() => setEchoOpen(true)}
              className="rounded-full px-3 py-1.5 text-[12px] font-medium"
              style={
                echoFlash && echoFlash.totalCount >= 2
                  ? {
                      background: "var(--accent-gold-surface)",
                      color: "var(--accent-gold-ink)",
                    }
                  : {
                      background: "var(--surface-mat)",
                      color: "var(--ink-secondary)",
                      border: "1px solid var(--border-hairline)",
                    }
              }
            >
              ✦ {dict.desk.capEcho}
              {echoFlash && echoFlash.totalCount >= 1 ? ` · ${echoFlash.totalCount}×` : ""}
            </button>
            <button
              type="button"
              onClick={() => setMeaningOpen(true)}
              className="rounded-full px-3 py-1.5 text-[12px] font-medium"
              style={{
                background: "var(--surface-mat)",
                color: "var(--ink-secondary)",
                border: "1px solid var(--border-hairline)",
              }}
            >
              {dict.desk.capMeaning}
            </button>
          </div>

          {detailsNotice && (
            <p
              className="font-mono-meta text-center text-[11px]"
              style={{ color: "var(--ink-muted)" }}
            >
              {dict.desk.capDetailsSoon}
            </p>
          )}
        </>
      )}

      {/* Fast 2-sec Table Card Picker Sheet (FR-01.2, FR-06.7) */}
      <BottomSheet
        open={pickerOpen}
        title={dict.desk.pickerTitle}
        onClose={() => setPickerOpen(false)}
      >
        <div
          className="mb-3 flex items-center gap-2 rounded-[12px] px-3 py-2"
          style={{
            background: "var(--surface-canvas)",
            border: "1px solid var(--border-hairline)",
          }}
        >
          <Search size={15} style={{ color: "var(--ink-muted)" }} />
          <input
            type="text"
            autoFocus
            value={pickerQuery}
            onChange={(e) => setPickerQuery(e.target.value)}
            placeholder={dict.desk.pickerPlaceholder}
            className="w-full bg-transparent text-[16px] outline-none"
          />
        </div>

        <div className="flex max-h-[54dvh] flex-col gap-2 overflow-y-auto">
          {pickerResults.map((card) => {
            const tr = translateCardTitle(card, settings.locale, settings.deckTranslation);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => void logCard(card.id, "table")}
                className="flex items-center gap-3 rounded-[14px] px-2.5 py-2 text-left"
                style={{
                  background: "var(--surface-canvas)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                <img
                  src={cardImageUrl(card.id)}
                  alt={tr.primaryTitle}
                  loading="lazy"
                  className="h-12 w-auto rounded-[5px]"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-display truncate text-[17px]">{tr.primaryTitle}</div>
                  <div
                    className="font-mono-meta truncate text-[10.5px]"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {card.name.ru} · {card.name.en}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* Classical Reference Sheet (TS-07, Shadow first when reversed per FR-01.5) */}
      {activeCard && activeDraw && (
        <BottomSheet
          open={classicalOpen}
          title={`${dict.desk.capClassical} · ${activeCard.name[settings.locale]}`}
          onClose={() => setClassicalOpen(false)}
        >
          <div className="flex flex-col gap-3 text-[13.5px] leading-relaxed">
            <p className="font-medium">{activeCard.essence[settings.locale]}</p>
            <div className="flex flex-wrap gap-1.5">
              {activeCard.keywords[settings.locale].map((kw) => (
                <span
                  key={kw}
                  className="font-mono-meta rounded-full px-2.5 py-0.5 text-[11px]"
                  style={{
                    background: "var(--surface-subtle)",
                    color: "var(--ink-secondary)",
                  }}
                >
                  {kw}
                </span>
              ))}
            </div>
            {activeDraw.orientation === "reversed" ? (
              <>
                <div className="lavender-capsule rounded-[12px] p-3 text-[13px]">
                  <div className="font-mono-meta mb-1 text-[10px] uppercase opacity-75">
                    ↓ {dict.classical.shadowFirst}
                  </div>
                  <div>{activeCard.shadow[settings.locale]}</div>
                </div>
                <div
                  className="rounded-[12px] p-3 text-[13px]"
                  style={{ background: "var(--surface-canvas)" }}
                >
                  <div
                    className="font-mono-meta mb-1 text-[10px] uppercase"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    ↑ {dict.classical.light}
                  </div>
                  <div>{activeCard.light[settings.locale]}</div>
                </div>
              </>
            ) : (
              <>
                <div
                  className="rounded-[12px] p-3 text-[13px]"
                  style={{ background: "var(--surface-canvas)" }}
                >
                  <div
                    className="font-mono-meta mb-1 text-[10px] uppercase"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    ↑ {dict.classical.light}
                  </div>
                  <div>{activeCard.light[settings.locale]}</div>
                </div>
                <div
                  className="rounded-[12px] p-3 text-[13px]"
                  style={{ background: "var(--surface-canvas)" }}
                >
                  <div
                    className="font-mono-meta mb-1 text-[10px] uppercase"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    ↓ {dict.classical.shadow}
                  </div>
                  <div>{activeCard.shadow[settings.locale]}</div>
                </div>
              </>
            )}
          </div>
        </BottomSheet>
      )}

      {/* Capped Echo Flash Sheet (FR-02.3, max 2-3 high-signal rows) */}
      {activeCard && echoFlash && (
        <BottomSheet
          open={echoOpen}
          title={`${dict.echo.flashKicker} · ${echoFlash.totalCount}×`}
          onClose={() => setEchoOpen(false)}
        >
          <div className="flex flex-col gap-3">
            <div className="cosmic-stage flex flex-col gap-2.5 p-4">
              <div
                className="font-mono-meta text-[10.5px] uppercase tracking-wider"
                style={{ color: "var(--accent-gold)" }}
              >
                {echoFlash.thisMonthCount}× {dict.echo.rhythmMonth}
                {echoFlash.consecutiveReversed >= 2
                  ? ` · ↓ ${dict.echo.consecutiveRev} (${echoFlash.consecutiveReversed}×)`
                  : ""}
              </div>
              <div className="font-display text-[23px] leading-tight">
                {dict.echo.flashHeadline}, {activeCard.name[settings.locale]}
              </div>

              {echoFlash.items.length === 0 ? (
                <p className="text-[12.5px] opacity-80">{dict.echo.empty}</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {echoFlash.items.map(({ entry, reason }) => (
                    <div
                      key={entry.id}
                      className="rounded-[12px] p-2.5 text-[12.5px]"
                      style={{ background: "rgba(255,255,255,0.08)" }}
                    >
                      <div className="font-mono-meta mb-1 flex justify-between text-[10px] opacity-75">
                        <span>
                          {formatShortDate(entry.createdAt, settings.locale)} ·{" "}
                          {entry.orientation === "reversed" ? "↓" : "↑"}
                        </span>
                        <span style={{ color: "var(--accent-gold)" }}>
                          {reason === "anchor"
                            ? dict.echo.reasonAnchor
                            : reason === "same-lens"
                              ? dict.echo.reasonSameLens
                              : dict.echo.reasonLatest}
                        </span>
                      </div>
                      {entry.firstThought && <p>{entry.firstThought}</p>}
                      {entry.outcomeText && (
                        <p className="mt-1 text-[11.5px] opacity-80">→ {entry.outcomeText}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setEchoOpen(false);
                  onOpenCardPortrait(activeCard.id);
                }}
                className="font-mono-meta self-start pt-1 text-[11px] underline underline-offset-4"
                style={{ color: "var(--accent-gold)" }}
              >
                {dict.echo.allEchoes}
              </button>
            </div>

            {echoFlash.showDistillNudge && (
              <div className="lavender-capsule flex items-center justify-between gap-2 px-3.5 py-2.5 text-[12.5px]">
                <span>{dict.echo.distillNudge}</span>
                <button
                  type="button"
                  onClick={() => {
                    setEchoOpen(false);
                    setMeaningOpen(true);
                  }}
                  className="shrink-0 rounded-full px-3 py-1 text-[11.5px] font-medium"
                  style={{
                    background: "var(--accent-primary)",
                    color: "var(--ink-on-accent)",
                  }}
                >
                  {dict.desk.meaningSave}
                </button>
              </div>
            )}
          </div>
        </BottomSheet>
      )}

      {/* + To My Meanings Sheet */}
      {activeCard && (
        <BottomSheet
          open={meaningOpen}
          title={`${dict.desk.capMeaning} · ${activeCard.name[settings.locale]}`}
          onClose={() => setMeaningOpen(false)}
        >
          <div className="flex flex-col gap-3">
            <textarea
              rows={3}
              autoFocus
              value={meaningDraft}
              onChange={(e) => setMeaningDraft(e.target.value)}
              placeholder={dict.desk.meaningPlaceholder}
              className="lavender-capsule w-full resize-none px-3.5 py-3 text-[16px] outline-none"
            />
            <button
              type="button"
              onClick={() => void savePersonalMeaning()}
              className="w-full rounded-[14px] py-3 text-[14px] font-medium"
              style={{
                background: "var(--accent-primary)",
                color: "var(--ink-on-accent)",
              }}
            >
              {dict.desk.meaningSave}
            </button>
          </div>
        </BottomSheet>
      )}
    </div>
  );
}
