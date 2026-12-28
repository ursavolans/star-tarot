import type { FocusLens } from "@tarot-learn/domain";
import { useId, useState } from "react";
import { useJournal } from "../journal.tsx";
import { BottomSheet } from "./BottomSheet.tsx";
import { Chip } from "./controls.tsx";

const LENSES: FocusLens[] = ["resource", "choice", "advice", "action"];

export function LensChips({
  value,
  onChange,
}: {
  value: FocusLens | null;
  onChange: (lens: FocusLens | null) => void;
}) {
  const { dict } = useJournal();
  return (
    <div role="group" aria-label={dict.desk.lensLabel} className="flex flex-wrap gap-x-1.5">
      {LENSES.map((lens) => (
        <Chip
          key={lens}
          pressed={value === lens}
          onClick={() => onChange(value === lens ? null : lens)}
        >
          {dict.lenses[lens]}
        </Chip>
      ))}
    </div>
  );
}

/** Anchor question with an opt-in helper that offers an active wording (FR-01.1). */
export function QuestionField({
  value,
  onChange,
  lens = null,
  onLensChange,
}: {
  value: string;
  onChange: (question: string) => void;
  lens?: FocusLens | null;
  onLensChange?: (lens: FocusLens | null) => void;
}) {
  const { dict } = useJournal();
  const id = useId();
  const [reframing, setReframing] = useState(false);

  return (
    <div>
      <div className="flex min-h-11 items-center justify-between gap-3 text-[14px]">
        <label htmlFor={id} className="text-ink-secondary">
          {dict.desk.questionLabel}
        </label>
        <button
          type="button"
          onClick={() => setReframing(true)}
          className="-mr-1 min-h-11 px-1 underline decoration-rule underline-offset-4"
        >
          {dict.question.reframe}
        </button>
      </div>
      <input
        id={id}
        type="text"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={dict.desk.questionPlaceholder}
        className="h-11 w-full border-b border-rule bg-transparent text-[18px] text-ink placeholder:text-ink-muted focus:border-ink"
      />

      <BottomSheet
        open={reframing}
        title={dict.question.title}
        closeLabel={dict.common.close}
        onClose={() => setReframing(false)}
      >
        {onLensChange && <LensChips value={lens} onChange={onLensChange} />}
        <ul className="mt-1">
          {dict.question[lens ?? "any"].map((question) => (
            <li key={question} className="border-b border-hairline last:border-0">
              <button
                type="button"
                onClick={() => {
                  onChange(question);
                  setReframing(false);
                }}
                className="min-h-12 w-full py-2.5 text-left text-[17px] leading-snug active:opacity-70"
              >
                {question}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">{dict.question.hint}</p>
      </BottomSheet>
    </div>
  );
}

/** The question stays above the writing field, so the reading answers it (FR-01.1). */
export function PinnedQuestion({
  question,
  lens = null,
  className = "",
}: {
  question: string;
  lens?: FocusLens | null;
  className?: string;
}) {
  const { dict } = useJournal();
  if (!question && !lens) return null;
  return (
    <p className={`text-[16px] leading-snug text-balance ${className}`}>
      {question}{" "}
      {lens && (
        <span className="inline-block rounded-pill bg-gold-surface px-2.5 py-0.5 text-[13px] text-gold-ink">
          {dict.lenses[lens]}
        </span>
      )}
    </p>
  );
}
