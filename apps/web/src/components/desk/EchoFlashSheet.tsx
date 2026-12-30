import type { DrawEntry, EchoFlashSummary } from "@tarot-learn/domain";
import { ArrowDown, ArrowUp, ChevronRight } from "lucide-react";
import { formatDay, formatTimes } from "../../i18n/index.ts";
import { useJournal } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { CardThumb } from "../CardArt.tsx";
import { Button } from "../controls.tsx";
import { EntryText } from "../EntryText.tsx";

/** Echo Flash (FR-02.3): at most three prior entries with the strongest signal. */
export function EchoFlashSheet({
  open,
  cardTitle,
  deckId,
  flash,
  onClose,
  onOpenPortrait,
  onDistill,
}: {
  open: boolean;
  cardTitle: string;
  deckId: string;
  flash: EchoFlashSummary;
  onClose: () => void;
  onOpenPortrait: () => void;
  onDistill: () => void;
}) {
  const { dict, settings } = useJournal();
  const reasons = {
    latest: dict.echo.reasonLatest,
    anchor: dict.echo.reasonAnchor,
    "same-lens": dict.echo.reasonSameLens,
  };
  const met = flash.items.length > 0;
  /** The deck this card came from then: it could also lie beside another one (FR-08.2). */
  const metIn = (entry: DrawEntry) =>
    entry.cardId === flash.cardId ? entry.deckId : entry.companion?.deckId;

  return (
    <BottomSheet
      open={open}
      title={met ? `${dict.echo.flashHeadline}, ${cardTitle}` : cardTitle}
      closeLabel={dict.common.close}
      onClose={onClose}
    >
      {!met ? (
        <p className="text-[15px] leading-relaxed text-ink-secondary">{dict.echo.firstMeeting}</p>
      ) : (
        <>
          <p className="font-mono text-[12px] text-ink-muted">
            {formatTimes(flash.thisMonthCount, settings.locale)} {dict.echo.thisMonth}
            {settings.reversedEnabled &&
              flash.consecutiveReversed >= 2 &&
              ` · ${dict.echo.consecutiveRev}: ${flash.consecutiveReversed}`}
          </p>
          <ol className="mt-3">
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
                  // The same card once looked different: another deck was on the Desk.
                  <span className="mt-1.5 flex items-start gap-3">
                    <CardThumb
                      cardId={flash.cardId}
                      deckId={metIn(entry)}
                      className="h-[60px] shrink-0"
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
            onClick={onOpenPortrait}
            className="flex min-h-12 w-full items-center justify-between border-t border-hairline text-[15px] font-medium"
          >
            {dict.echo.allEchoes}
            <ChevronRight size={18} className="text-ink-muted" />
          </button>
        </>
      )}

      {flash.showDistillNudge && (
        <div className="anchor-editorial mt-3 p-3.5">
          <p className="text-[14.5px] leading-relaxed">{dict.echo.distillNudge}</p>
          <Button className="mt-3" onClick={onDistill}>
            {dict.desk.capMeaning}
          </Button>
        </div>
      )}
    </BottomSheet>
  );
}
