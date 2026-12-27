import type { Orientation } from "@tarot-learn/domain";

interface CardArtProps {
  cardId: string;
  alt: string;
  orientation?: Orientation;
  heightClass?: string;
}

export function cardImageUrl(cardId: string): string {
  return `/decks/waite-smith-1909/${cardId}.webp`;
}

export function CardArt({
  cardId,
  alt,
  orientation = "upright",
  heightClass = "h-[288px]",
}: CardArtProps) {
  return (
    <img
      src={cardImageUrl(cardId)}
      alt={alt}
      loading="lazy"
      className={`card-art-img block w-auto max-w-full ${heightClass} ${
        orientation === "reversed" ? "is-reversed" : ""
      }`}
    />
  );
}
