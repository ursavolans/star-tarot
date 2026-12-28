import type { Orientation } from "@tarot-learn/domain";
import { useJournal, type CardInfo } from "../journal.tsx";
import { BottomSheet } from "./BottomSheet.tsx";

/** Classical reference (TS-07). A reversed card opens with the shadow side (FR-01.5). */
export function ClassicalSheet({
  open,
  card,
  orientation = "upright",
  onClose,
}: {
  open: boolean;
  card: NonNullable<CardInfo["card"]>;
  orientation?: Orientation;
  onClose: () => void;
}) {
  const { dict, settings } = useJournal();
  const { locale } = settings;
  const sides = (["light", "shadow"] as const).flatMap((side) => {
    const text = card[side]?.[locale];
    return text ? [{ key: side, title: dict.classical[side], text }] : [];
  });
  if (orientation === "reversed") sides.reverse();

  return (
    <BottomSheet
      open={open}
      title={card.name[locale]}
      closeLabel={dict.common.close}
      onClose={onClose}
    >
      {card.epithet && (
        <p className="font-display mb-1.5 text-[19px] text-gold-ink">{card.epithet[locale]}</p>
      )}
      <p className="text-[17px] leading-relaxed">{card.essence[locale]}</p>
      {card.keywords[locale].length > 0 && (
        <p className="mt-2 text-[14px] text-ink-secondary">{card.keywords[locale].join(", ")}</p>
      )}
      <dl className="mt-5 flex flex-col empty:hidden">
        {sides.map((side) => (
          <div key={side.key} className="border-t border-hairline py-4">
            <dt className="font-display text-[19px]">{side.title}</dt>
            <dd className="mt-1 text-[15px] leading-relaxed text-ink-secondary">{side.text}</dd>
          </div>
        ))}
      </dl>
    </BottomSheet>
  );
}
