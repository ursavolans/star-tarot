import {
  computeColdStartEchoes,
  getCardById,
  groupDrawsByMonth,
  translateCardTitle,
  type AppSettings,
  type DrawEntry,
} from "@tarot-learn/domain";
import { ChevronDown, ChevronRight, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { getDictionary } from "../i18n/index.ts";
import { cardImageUrl } from "./CardArt.tsx";

interface EchoScreenProps {
  settings: AppSettings;
  draws: DrawEntry[];
  onOpenDrawOnDesk: (drawId: string) => void;
}

type EchoFilter = "all" | "anchor" | "outcome" | "reversed";

export function EchoScreen({ settings, draws, onOpenDrawOnDesk }: EchoScreenProps) {
  const dict = getDictionary(settings.locale);
  const [filter, setFilter] = useState<EchoFilter>("all");
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({});

  const patternChips = useMemo(() => computeColdStartEchoes(draws), [draws]);

  const filteredDraws = useMemo(() => {
    return draws.filter((d) => {
      if (filter === "anchor") return d.isAnchor;
      if (filter === "outcome") return d.outcomeText.trim().length > 0;
      if (filter === "reversed") return d.orientation === "reversed";
      return true;
    });
  }, [draws, filter]);

  const grouped = useMemo(
    () => groupDrawsByMonth(filteredDraws, settings.locale),
    [filteredDraws, settings.locale],
  );

  if (draws.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-7 py-12 text-center">
        <p className="text-[14px] leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          {dict.echo.empty}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-3.5 px-5 pb-6">
      {/* Cold-start & active patterns strip */}
      {patternChips.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {patternChips.map((chip, idx) => (
            <div
              key={`${chip.kind}-${idx}`}
              className="passe-partout inline-flex items-center gap-1.5 rounded-[12px] px-2.5 py-1.5 text-[12px]"
            >
              <span>{chip.label[settings.locale]}</span>
              <span className="font-mono-meta text-[10px]" style={{ color: "var(--accent-terra)" }}>
                {chip.tag[settings.locale]}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Filter pills */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["all", dict.echo.filterAll],
            ["anchor", dict.echo.filterAnchor],
            ["outcome", dict.echo.filterOutcome],
            ["reversed", dict.echo.filterReversed],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className="rounded-full px-3 py-1 text-[11.5px]"
            style={
              filter === key
                ? { background: "var(--ink-primary)", color: "var(--surface-canvas)" }
                : {
                    color: "var(--ink-secondary)",
                    border: "1px solid var(--border-hairline)",
                  }
            }
          >
            {label}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <p className="py-8 text-center text-[13px]" style={{ color: "var(--ink-muted)" }}>
          {dict.echo.noMatches}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {grouped.map((group, idx) => {
            const isOpen = expandedMonths[group.key] ?? idx === 0;
            return (
              <section key={group.key}>
                <button
                  type="button"
                  onClick={() => setExpandedMonths((prev) => ({ ...prev, [group.key]: !isOpen }))}
                  className="font-mono-meta flex w-full items-center justify-between border-t py-2 text-[10.5px] uppercase tracking-wider"
                  style={{
                    borderColor: "var(--border-hairline)",
                    color: "var(--ink-muted)",
                  }}
                >
                  <span>{group.label}</span>
                  <span className="inline-flex items-center gap-1">
                    {group.entries.length}
                    {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  </span>
                </button>

                {isOpen && (
                  <div className="flex flex-col">
                    {group.entries.map((entry) => {
                      const card = getCardById(entry.cardId);
                      const title = card
                        ? translateCardTitle(card, settings.locale, settings.deckTranslation)
                            .primaryTitle
                        : entry.cardId;
                      const day = new Intl.DateTimeFormat(
                        settings.locale === "ru" ? "ru-RU" : "en-US",
                        { day: "numeric", month: "short" },
                      ).format(new Date(entry.createdAt));

                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => onOpenDrawOnDesk(entry.id)}
                          className="flex items-start gap-3 border-b py-2.5 text-left"
                          style={{ borderColor: "var(--border-hairline)" }}
                        >
                          <img
                            src={cardImageUrl(entry.cardId)}
                            alt={title}
                            loading="lazy"
                            className={`h-14 w-auto rounded-[6px] ${
                              entry.orientation === "reversed" ? "rotate-180" : ""
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-display inline-flex items-center gap-1.5 text-[17px]">
                                {title}
                                {entry.isAnchor && (
                                  <Star
                                    size={12}
                                    fill="currentColor"
                                    style={{ color: "var(--accent-gold)" }}
                                  />
                                )}
                              </span>
                              <span
                                className="font-mono-meta text-[10.5px]"
                                style={{ color: "var(--ink-muted)" }}
                              >
                                {day} · {entry.orientation === "reversed" ? "↓" : "↑"}
                              </span>
                            </div>
                            {entry.firstThought && (
                              <p
                                className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug"
                                style={{ color: "var(--ink-secondary)" }}
                              >
                                {entry.firstThought}
                              </p>
                            )}
                            {entry.outcomeText && (
                              <p className="lavender-capsule mt-1.5 rounded-[8px] px-2.5 py-1 text-[11.5px]">
                                → {entry.outcomeText}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
