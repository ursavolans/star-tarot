import { useRef, useState } from "react";
import { addPersonalMeaning } from "../../db/tarot-db.ts";
import { useJournal } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { Button } from "../controls.tsx";

export function MeaningSheet({
  open,
  cardId,
  onClose,
}: {
  open: boolean;
  cardId: string;
  onClose: () => void;
}) {
  const { dict } = useJournal();
  const [text, setText] = useState("");
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  async function save() {
    await addPersonalMeaning(cardId, text.trim());
    setText("");
    onClose();
  }

  return (
    <BottomSheet
      open={open}
      title={dict.atlas.myMeanings}
      closeLabel={dict.common.close}
      initialFocus={fieldRef}
      onClose={onClose}
    >
      <textarea
        ref={fieldRef}
        rows={3}
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-label={dict.desk.meaningPlaceholder}
        placeholder={dict.desk.meaningPlaceholder}
        className="lavender-capsule w-full resize-none px-4 py-3.5 leading-relaxed placeholder:text-lav-placeholder"
      />
      <Button
        className="mt-3 w-full disabled:opacity-45"
        disabled={!text.trim()}
        onClick={() => void save()}
      >
        {dict.desk.meaningSave}
      </Button>
    </BottomSheet>
  );
}
