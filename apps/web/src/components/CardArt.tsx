import {
  CARD_BACK_ID,
  getRankName,
  isTarot,
  STARTER_DECK_ID,
  type Locale,
  type Orientation,
} from "@tarot-learn/domain";
import { libraryArtUrl, useStoredImage } from "../deck-images.ts";
import { useCardInfo, useJournal, type CardInfo } from "../journal.tsx";

/** Link to the artwork, or `undefined` for a blank place and a photo that is still being read. */
export function useArtUrl({ cardId, deck, art }: CardInfo): string | undefined {
  const stored = useStoredImage(art.kind === "photo" ? art.imageId : undefined);
  return art.kind === "library" ? libraryArtUrl(deck.id, cardId) : stored;
}

/** One card. The starter scans carry a thin white scanner edge, which showed as a stray line on
 * dark surfaces, so their frame trims about 1.4% per side. Other pictures are cut beforehand. */
export function CardScan({
  cardId,
  deckId,
  alt = "",
  loading,
  className = "",
}: {
  cardId: string;
  deckId?: string;
  alt?: string;
  loading?: "lazy";
  className?: string;
}) {
  const info = useCardInfo()(cardId, deckId);
  const url = useArtUrl(info);
  const { kind } = info.art;
  const isStarter = kind === "library" && info.deck.id === STARTER_DECK_ID;
  return (
    <span
      className={`card-scan ${isStarter ? "is-starter" : ""} ${className}`}
      style={isStarter ? undefined : { aspectRatio: 1 / info.ratio }}
    >
      {kind === "blank" ? (
        <BlankCard info={info} />
      ) : (
        url && <img src={url} alt={alt} loading={loading} />
      )}
    </span>
  );
}

const STAR =
  "M0 -11C1.2 -3 3 -1.2 11 0C3 1.2 1.2 3 0 11C-1.2 3 -3 1.2 -11 0C-3 -1.2 -1.2 -3 0 -11Z";

/** What stands on a card without a photo: its number, the rank of a court card, or its name. */
function blankMark({ card, deck, title }: CardInfo, locale: Locale): string[] {
  if (!card) return title.split(" ");
  if (card.courtRank && isTarot(deck.system)) {
    return [getRankName(card.number, deck.system)[locale]];
  }
  return [card.roman ?? String(card.number)];
}

/** A place kept for a card (FR-06.9). A back without a photo is drawn as a plain back. */
export function BlankCard({ info }: { info: CardInfo }) {
  const { settings } = useJournal();
  const height = 100 * info.ratio;
  const isBack = info.cardId === CARD_BACK_ID;
  const lines = isBack ? [] : blankMark(info, settings.locale).filter(Boolean);
  const longest = Math.max(...lines.map((line) => line.length));
  const fontSize = Math.min(info.card ? 26 : 15, 145 / longest);
  return (
    <svg
      viewBox={`0 0 100 ${height}`}
      aria-hidden="true"
      className={`block size-full ${isBack ? "fill-accent" : "fill-subtle"}`}
    >
      <rect width="100" height={height} />
      <rect
        x="5"
        y="5"
        width="90"
        height={height - 10}
        rx="3"
        fill="none"
        strokeWidth="1"
        strokeDasharray={isBack ? undefined : "3 3"}
        className={isBack ? "stroke-gold" : "stroke-ink-muted"}
      />
      {lines.length === 0 ? (
        <path d={STAR} transform={`translate(50 ${height / 2})`} className="fill-gold" />
      ) : (
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fontSize}
          className="fill-ink-muted font-display"
        >
          {lines.map((line, index) => (
            <tspan
              key={index}
              x="50"
              y={height / 2 + (index - (lines.length - 1) / 2) * fontSize * 1.2}
            >
              {line}
            </tspan>
          ))}
        </text>
      )}
    </svg>
  );
}

/** Card in its passe-partout (DS-02). `turning` plays the one-time turn after an in-app draw. */
export function MountedCard({
  cardId,
  deckId,
  alt,
  orientation,
  turning,
}: {
  cardId: string;
  deckId: string;
  alt: string;
  orientation: Orientation;
  turning: boolean;
}) {
  return (
    <div className={`card-turn ${turning ? "is-turning" : ""}`}>
      <div className="card-turn-inner">
        <div className="mount">
          <div className="mount-window">
            <CardScan
              cardId={cardId}
              deckId={deckId}
              alt={alt}
              className={`card-art card-face h-[min(318px,42dvh)] ${
                orientation === "reversed" ? "is-reversed" : ""
              }`}
            />
          </div>
        </div>
        {turning && (
          <div className="card-turn-back mount">
            <div className="mount-window h-full">
              <CardScan cardId={CARD_BACK_ID} deckId={deckId} className="card-art h-full" />
            </div>
          </div>
        )}
      </div>
      {turning && <div className="card-glint" />}
    </div>
  );
}

/** Small card copy for lists. The fixed ratio keeps captions aligned: scans differ by 1–3%. */
export function CardThumb({
  cardId,
  deckId,
  alt = "",
  reversed = false,
  className = "",
}: {
  cardId: string;
  deckId?: string;
  alt?: string;
  reversed?: boolean;
  className?: string;
}) {
  return (
    <CardScan
      cardId={cardId}
      deckId={deckId}
      alt={alt}
      loading="lazy"
      className={`aspect-[10/17] rounded-thumb ${reversed ? "rotate-180" : ""} ${className}`}
    />
  );
}
