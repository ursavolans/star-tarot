import type { ReactNode } from "react";

/** Only such words outgrow a narrow column; shorter titles wrap between words. */
const HAS_LONG_WORD = /[^\s]{10,}/;

/** A card's title under its picture in a grid. */
export function CardCaption({
  title,
  className = "text-[13px] text-ink-secondary",
  children,
}: {
  title: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={`max-w-full leading-tight text-balance wrap-break-word ${HAS_LONG_WORD.test(title) ? "hyphens-auto" : ""} ${className}`}
    >
      {title}
      {children}
    </span>
  );
}
