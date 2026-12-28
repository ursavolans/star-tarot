import type { Orientation } from "@tarot-learn/domain";
import type { CardInfo } from "../journal.tsx";
import { BookSheet } from "./BookSheet.tsx";
import { ClassicalSheet } from "./ClassicalSheet.tsx";

/** What stands behind a card: the classical reference, or the author's words when there is none. */
export function ReferenceSheet({
  info,
  ...props
}: {
  info: CardInfo;
  open: boolean;
  orientation?: Orientation;
  onClose: () => void;
}) {
  return info.card ? (
    <ClassicalSheet card={info.card} {...props} />
  ) : (
    <BookSheet info={info} open={props.open} onClose={props.onClose} />
  );
}
