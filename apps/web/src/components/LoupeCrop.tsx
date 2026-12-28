import { PIN_RADIUS, type CardPin } from "@tarot-learn/domain";
import { useCardInfo } from "../journal.tsx";
import { useArtUrl } from "./CardArt.tsx";

const clamp = (value: number, margin: number) => Math.min(1 - margin, Math.max(margin, value));

/** Round fragment of the artwork around a pin (FR-03.2). It never shows space beyond the scan. */
export function LoupeCrop({
  pin,
  className = "",
}: {
  pin: Pick<CardPin, "deckId" | "cardId" | "x" | "y" | "radiusSize">;
  className?: string;
}) {
  const info = useCardInfo()(pin.cardId, pin.deckId);
  const url = useArtUrl(info);
  const radius = PIN_RADIUS[pin.radiusSize];
  const x = clamp(pin.x, radius);
  const y = clamp(pin.y, radius / info.ratio);
  return (
    <span className={`loupe-crop ${className}`}>
      {url && (
        <img
          src={url}
          alt=""
          loading="lazy"
          style={{
            width: `${100 / (2 * radius)}%`,
            transform: `translate(${-x * 100}%, ${-y * 100}%)`,
          }}
        />
      )}
    </span>
  );
}
