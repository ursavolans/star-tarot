/* The replaceable atmosphere layer (DS-18): faded film sky, grain, and a few glints.
 * It carries no information, so another art direction can swap it without touching screens. */

const GLINT =
  "M12 0C12.5 9 15 11.5 24 12C15 12.5 12.5 15 12 24C11.5 15 9 12.5 0 12C9 11.5 11.5 9 12 0Z";

type Star = readonly [leftPercent: number, top: number | string, size: number, opacity: number];

/* Positions avoid every text block: the header gap and the page margins. */
const STARS: readonly Star[] = [
  [38, 12, 7, 0.7],
  [88, 62, 10, 0.9],
  [1.6, 84, 8, 0.7],
  [96, 132, 8, 0.75],
];

/* Around the deck on an empty Desk. Percentages follow the sky down to small phones. */
const TALL_STARS: readonly Star[] = [
  [9, "37%", 14, 0.95],
  [19, "53%", 7, 0.65],
  [6, "66%", 8, 0.7],
  [84, "39%", 7, 0.7],
  [3.5, "82%", 10, 0.75],
  [94, "84%", 7, 0.7],
];

export function Glint({ size, className = "" }: { size: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d={GLINT} />
    </svg>
  );
}

export function Sky({ tall = false }: { tall?: boolean }) {
  return (
    <div aria-hidden="true" className={`sky ${tall ? "is-tall" : ""}`}>
      <div className="sky-film" />
      {(tall ? [...STARS, ...TALL_STARS] : STARS).map(([left, top, size, opacity]) => (
        <svg
          key={`${left}-${top}`}
          viewBox="0 0 24 24"
          width={size}
          height={size}
          className="star"
          style={{ left: `${left}%`, top, opacity }}
        >
          <path d={GLINT} />
        </svg>
      ))}
    </div>
  );
}
