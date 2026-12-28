import { CARD_BACK_ID, nameCard, withCardName, type Deck } from "@tarot-learn/domain";
import { Camera } from "lucide-react";
import { useState } from "react";
import { patchDeck, patchExtraCard, removeExtraCard, setCardPhoto } from "../../db/tarot-db.ts";
import { useCardInfo, useCardTitle, useJournal } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { CardScan } from "../CardArt.tsx";
import { Button } from "../controls.tsx";
import { PhotoIntake } from "./PhotoIntake.tsx";

const QUIET_LINK = "min-h-11 px-2 text-[15px] text-ink-secondary";

/** One place in a deck: its photo and its name (FR-06.6, FR-06.9). */
export function SlotSheet({
  deck,
  cardId,
  onClose,
}: {
  deck: Deck;
  cardId: string | null;
  onClose: () => void;
}) {
  const { dict } = useJournal();
  const cardTitle = useCardTitle();
  // Keeps the card in place while the sheet slides away.
  const [shown, setShown] = useState(cardId);
  if (cardId && cardId !== shown) setShown(cardId);

  return (
    <BottomSheet
      open={cardId !== null}
      title={shown ? cardTitle(shown, deck.id) : ""}
      closeLabel={dict.common.close}
      onClose={onClose}
    >
      {shown && <Slot key={shown} deck={deck} cardId={shown} onClose={onClose} />}
    </BottomSheet>
  );
}

function Slot({ deck, cardId, onClose }: { deck: Deck; cardId: string; onClose: () => void }) {
  const { dict, settings, go } = useJournal();
  const { locale } = settings;
  const info = useCardInfo()(cardId, deck.id);
  const text = dict.decks;
  const isExtra = deck.extraCards.some((card) => card.id === cardId);
  const hasPhoto = Boolean(deck.images[cardId]);
  const [name, setName] = useState(
    isExtra ? info.title : (deck.translation.cards?.[cardId]?.[locale] ?? ""),
  );

  /** What the suit and rank names already give, which an empty field falls back to. */
  const derivedName = nameCard(cardId, locale, {
    ...deck,
    translation: withCardName(deck.translation, cardId, locale, ""),
  })?.title;

  function rename(next: string) {
    setName(next);
    if (!isExtra) {
      void patchDeck(deck.id, (old) => ({
        ...old,
        translation: withCardName(old.translation, cardId, locale, next),
      }));
    } else if (next.trim()) {
      void patchExtraCard(deck.id, cardId, { name: next.trim() });
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <CardScan
        cardId={cardId}
        deckId={deck.id}
        alt={info.title}
        className={`mx-auto h-[min(300px,36dvh)] ${hasPhoto ? "card-art" : "rounded-thumb"}`}
      />
      <PhotoIntake deck={deck} cardId={cardId}>
        {(open) => (
          <Button tone={hasPhoto ? "quiet" : "primary"} onClick={open}>
            <Camera size={18} />
            {hasPhoto ? text.replacePhoto : text.takePhoto}
          </Button>
        )}
      </PhotoIntake>

      {cardId !== CARD_BACK_ID && (
        <label className="block">
          <span className="text-[14px] text-ink-secondary">{text.ownName}</span>
          <input
            type="text"
            enterKeyHint="done"
            maxLength={60}
            value={name}
            placeholder={derivedName}
            onChange={(event) => rename(event.target.value)}
            className="h-11 w-full border-b border-rule bg-transparent text-[17px] placeholder:text-ink-muted focus:border-ink"
          />
        </label>
      )}

      <div className="-mt-1 flex flex-wrap justify-center gap-x-4">
        {cardId !== CARD_BACK_ID && (
          <button
            type="button"
            className={QUIET_LINK}
            onClick={() => {
              onClose();
              go.card(cardId);
            }}
          >
            {text.openCard}
          </button>
        )}
        {hasPhoto && (
          <button
            type="button"
            className={QUIET_LINK}
            onClick={() => void setCardPhoto(deck.id, cardId, null, text.photoRemoved)}
          >
            {text.removePhoto}
          </button>
        )}
        {isExtra && (
          <button
            type="button"
            className={QUIET_LINK}
            onClick={() => {
              onClose();
              void removeExtraCard(deck.id, cardId, text.cardDeleted);
            }}
          >
            {text.deleteCard}
          </button>
        )}
      </div>
    </div>
  );
}
