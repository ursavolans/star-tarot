import {
  CANONICAL_CARDS,
  computeCardRhythm,
  createCardSearchIndex,
  getCardById,
  groupDrawsByMonth,
  translateCardTitle,
  translateSuitHeader,
  type AppSettings,
  type DrawEntry,
  type PersonalMeaning,
  type Suit,
} from "@tarot-learn/domain";
import { Search, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { db } from "../db/tarot-db.ts";
import { getDictionary } from "../i18n/index.ts";
import { cardImageUrl } from "./CardArt.tsx";

interface AtlasScreenProps {
  settings: AppSettings;
  draws: DrawEntry[];
  personalMeanings: PersonalMeaning[];
  selectedCardId: string | null;
  onSelectCard: (cardId: string | null) => void;
  onPlaceCardOnDesk: (cardId: string) => void;
}

type AtlasTab = "all" | "suits" | "shelves" | "symbols";
const SUITS: Suit[] = ["cups", "pentacles", "swords", "wands"];

export function AtlasScreen({
  settings,
  draws,
  personalMeanings,
  selectedCardId,
  onSelectCard,
  onPlaceCardOnDesk,
}: AtlasScreenProps) {
  const dict = getDictionary(settings.locale);
  const [tab, setTab] = useState<AtlasTab>("all");
  const [query, setQuery] = useState("");
  const [newMeaning, setNewMeaning] = useState("");

  const searchCards = useMemo(
    () => createCardSearchIndex(CANONICAL_CARDS, settings.deckTranslation),
    [settings.deckTranslation],
  );

  const visibleCards = useMemo(() => searchCards(query), [searchCards, query]);

  const portraitCard = selectedCardId ? getCardById(selectedCardId) : undefined;

  async function handleAddMeaning(cardId: string) {
    const text = newMeaning.trim();
    if (!text) return;
    await db.personalMeanings.put({
      id: `pm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      cardId,
      text,
      createdAt: new Date().toISOString(),
    });
    setNewMeaning("");
  }

  /* ================= CARD PORTRAIT (DS-15) ================= */
  if (portraitCard) {
    const header = translateCardTitle(portraitCard, settings.locale, settings.deckTranslation);
    const cardDraws = draws.filter((d) => d.cardId === portraitCard.id);
    const anchors = cardDraws.filter((d) => d.isAnchor);
    const meanings = personalMeanings.filter((m) => m.cardId === portraitCard.id);
    const rhythm = computeCardRhythm(portraitCard.id, draws);
    const byMonth = groupDrawsByMonth(cardDraws, settings.locale);

    return (
      <div className="flex flex-1 flex-col gap-3.5 px-5 pb-6">
        <button
          type="button"
          onClick={() => onSelectCard(null)}
          className="font-mono-meta self-start text-[11px] underline underline-offset-4"
          style={{ color: "var(--ink-secondary)" }}
        >
          {dict.atlas.backToAtlas}
        </button>

        <div className="passe-partout flex items-center gap-3.5 p-3.5">
          <img
            src={cardImageUrl(portraitCard.id)}
            alt={header.primaryTitle}
            className="card-art-img h-28 w-auto"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[24px] leading-tight">{header.primaryTitle}</h2>
            <p
              className="font-mono-meta mt-0.5 text-[10.5px]"
              style={{ color: "var(--ink-muted)" }}
            >
              {portraitCard.name.ru} · {portraitCard.name.en}
            </p>
            <button
              type="button"
              onClick={() => onPlaceCardOnDesk(portraitCard.id)}
              className="mt-2.5 rounded-full px-3 py-1 text-[11.5px] font-medium"
              style={{
                background: "var(--accent-primary)",
                color: "var(--ink-on-accent)",
              }}
            >
              {dict.atlas.logThisCard}
            </button>
          </div>
        </div>

        {/* Distilled My Meanings */}
        <div className="lavender-capsule flex flex-col gap-2 px-4 py-3">
          <span className="font-mono-meta text-[10px] uppercase tracking-wider opacity-80">
            {dict.atlas.myMeanings}
          </span>
          {meanings.length === 0 ? (
            <p className="text-[12.5px] opacity-75">{dict.atlas.noMeanings}</p>
          ) : (
            <ul className="flex flex-col gap-1 text-[13px]">
              {meanings.map((m) => (
                <li key={m.id}>· {m.text}</li>
              ))}
            </ul>
          )}
          <div className="mt-1 flex gap-2">
            <input
              type="text"
              value={newMeaning}
              onChange={(e) => setNewMeaning(e.target.value)}
              placeholder={dict.desk.meaningPlaceholder}
              className="min-w-0 flex-1 rounded-[10px] px-2.5 py-1.5 text-[16px] outline-none"
              style={{ background: "var(--capsule-lav-chip)", color: "var(--capsule-lav-ink)" }}
            />
            <button
              type="button"
              onClick={() => void handleAddMeaning(portraitCard.id)}
              className="rounded-[10px] px-3 py-1.5 text-[12px] font-medium"
              style={{
                background: "var(--accent-primary)",
                color: "var(--ink-on-accent)",
              }}
            >
              +
            </button>
          </div>
        </div>

        {/* Pinned Anchor Echoes */}
        {anchors.length > 0 && (
          <div className="cosmic-stage flex flex-col gap-2 p-3.5">
            <span
              className="font-mono-meta text-[10px] uppercase tracking-wider"
              style={{ color: "var(--accent-gold)" }}
            >
              {dict.atlas.anchors}
            </span>
            {anchors.map((a) => (
              <div key={a.id} className="text-[12.5px]">
                <p>{a.firstThought || a.question}</p>
                {a.outcomeText && <p className="mt-0.5 opacity-80">→ {a.outcomeText}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Quiet rhythm summary */}
        <div
          className="font-mono-meta rounded-[10px] py-2 text-center text-[10.5px]"
          style={{ background: "var(--surface-subtle)", color: "var(--ink-secondary)" }}
        >
          {rhythm.total} {dict.echo.rhythmTimes} · {rhythm.thisMonth} {dict.echo.rhythmMonth} ·{" "}
          {rhythm.reversedCount} ↓
        </div>

        {/* Card month history */}
        {byMonth.length > 0 && (
          <div className="flex flex-col gap-1.5">
            {byMonth.map((g) => (
              <div key={g.key}>
                <div
                  className="font-mono-meta border-t py-1.5 text-[10px] uppercase"
                  style={{ borderColor: "var(--border-hairline)", color: "var(--ink-muted)" }}
                >
                  {g.label} ({g.entries.length})
                </div>
                {g.entries.map((e) => (
                  <div
                    key={e.id}
                    className="border-b py-2 text-[12.5px]"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <div
                      className="font-mono-meta flex justify-between text-[10px]"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      <span>
                        {e.createdAt.slice(0, 10)} · {e.orientation === "reversed" ? "↓" : "↑"}
                      </span>
                      {e.isAnchor && <Star size={11} fill="currentColor" />}
                    </div>
                    {e.firstThought && <p className="mt-0.5">{e.firstThought}</p>}
                    {e.outcomeText && (
                      <p
                        className="mt-0.5 text-[11.5px]"
                        style={{ color: "var(--capsule-lav-ink)" }}
                      >
                        → {e.outcomeText}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ================= ATLAS BROWSE (DS-10) ================= */
  return (
    <div className="flex flex-1 flex-col gap-3.5 px-5 pb-6">
      <div
        className="inline-flex flex-wrap gap-1 self-start rounded-full p-1"
        style={{ background: "var(--surface-subtle)" }}
      >
        {(
          [
            ["all", dict.atlas.tabAll],
            ["suits", dict.atlas.tabSuits],
            ["shelves", dict.atlas.tabShelves],
            ["symbols", dict.atlas.tabSymbols],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className="rounded-full px-3 py-1 text-[12px] font-medium"
            style={
              tab === key
                ? { background: "var(--surface-mat)", color: "var(--ink-primary)" }
                : { color: "var(--ink-secondary)" }
            }
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className="passe-partout flex items-center gap-2 rounded-[12px] px-3 py-2"
        style={{ borderRadius: "12px" }}
      >
        <Search size={15} style={{ color: "var(--ink-muted)" }} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={dict.atlas.searchPlaceholder}
          className="w-full bg-transparent text-[16px] outline-none"
        />
      </div>

      {tab === "shelves" ? (
        <div
          className="passe-partout p-5 text-center text-[13px]"
          style={{ color: "var(--ink-secondary)" }}
        >
          {dict.atlas.shelvesSoon}
        </div>
      ) : tab === "symbols" ? (
        <div
          className="passe-partout p-5 text-center text-[13px]"
          style={{ color: "var(--ink-secondary)" }}
        >
          {dict.atlas.symbolsSoon}
        </div>
      ) : tab === "suits" ? (
        <div className="flex flex-col gap-4">
          {SUITS.map((suit) => {
            const cards = visibleCards.filter((c) => c.suit === suit);
            if (cards.length === 0) return null;
            return (
              <section key={suit} className="flex flex-col gap-2">
                <h3 className="font-display text-[19px]">
                  {translateSuitHeader(suit, settings.locale, settings.deckTranslation)}
                </h3>
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {cards.map((card) => {
                    const tr = translateCardTitle(card, settings.locale, settings.deckTranslation);
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => onSelectCard(card.id)}
                        className="flex w-[66px] shrink-0 flex-col items-center gap-1"
                      >
                        <img
                          src={cardImageUrl(card.id)}
                          alt={tr.primaryTitle}
                          loading="lazy"
                          className="h-[108px] w-auto rounded-[6px]"
                        />
                        <span
                          className="font-mono-meta w-full truncate text-center text-[9.5px]"
                          style={{ color: "var(--ink-secondary)" }}
                        >
                          {tr.primaryTitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {visibleCards.map((card) => {
            const tr = translateCardTitle(card, settings.locale, settings.deckTranslation);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card.id)}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <img
                  src={cardImageUrl(card.id)}
                  alt={tr.primaryTitle}
                  loading="lazy"
                  className="card-art-img w-full rounded-[7px]"
                />
                <span
                  className="font-mono-meta line-clamp-1 text-[10px]"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  {tr.primaryTitle}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
