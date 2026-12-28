import { CARD_BACK_ID, DeckSystemSchema, type Deck, type DeckSystem } from "@tarot-learn/domain";
import { Check, ChevronDown, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { createDeck, updateAppSettings } from "../../db/tarot-db.ts";
import { formatDeckHint } from "../../i18n/index.ts";
import { isOwnDeck, useAllDecks, useDeckName, useJournal } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { CardThumb } from "../CardArt.tsx";
import { Chip, IconButton } from "../controls.tsx";
import { NameForm } from "../NameForm.tsx";

/** The deck on the Desk, and the way to another one. */
export function DeckButton({ className = "" }: { className?: string }) {
  const { dict, activeDeck, chooseDeck } = useJournal();
  const name = useDeckName()(activeDeck);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${dict.decks.choose}: ${name}`}
      onClick={chooseDeck}
      className={`flex min-h-11 min-w-0 items-center gap-1 px-2 text-[14px] text-ink-secondary ${className}`}
    >
      <span className="truncate">{name}</span>
      <ChevronDown size={16} className="shrink-0" />
    </button>
  );
}

/** Which deck is on the Desk today, and a place to start one's own (DS-20). */
export function DeckSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dict, settings, activeDeck, go } = useJournal();
  const allDecks = useAllDecks();
  const deckName = useDeckName();
  const [adding, setAdding] = useState(false);
  const [system, setSystem] = useState<DeckSystem>("waite");

  function close() {
    setAdding(false);
    onClose();
  }

  function choose(deck: Deck) {
    void updateAppSettings({ activeDeckId: deck.id });
    close();
  }

  async function create(name: string) {
    const deck = await createDeck(name, system);
    close();
    go.deck(deck.id);
  }

  return (
    <BottomSheet
      open={open}
      title={adding ? dict.decks.new : dict.decks.chooseTitle}
      closeLabel={dict.common.close}
      onClose={close}
    >
      {adding ? (
        <div>
          <h3 className="text-[16px]">{dict.decks.kindLabel}</h3>
          <div role="group" aria-label={dict.decks.kindLabel} className="flex flex-wrap gap-x-1.5">
            {DeckSystemSchema.options.map((kind) => (
              <Chip
                key={kind}
                autoFocus={kind === system}
                pressed={system === kind}
                onClick={() => setSystem(kind)}
              >
                {dict.decks.kinds[kind]}
              </Chip>
            ))}
          </div>
          <p className="mt-1 mb-2 min-h-[58px] text-[14px] leading-snug text-ink-secondary">
            {dict.decks.kindHints[system]}
          </p>
          <NameForm
            label={dict.decks.name}
            submitLabel={dict.decks.create}
            onSubmit={(name) => void create(name)}
          />
        </div>
      ) : (
        <>
          <ul>
            {allDecks.map((deck) => {
              const isActive = deck.id === activeDeck.id;
              return (
                <li key={deck.id} className="flex items-center border-b border-hairline">
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => choose(deck)}
                    className="flex min-w-0 flex-1 items-center gap-3.5 py-2.5 text-left active:opacity-70"
                  >
                    <span className="flex w-[42px] shrink-0 justify-center">
                      <CardThumb cardId={CARD_BACK_ID} deckId={deck.id} className="h-[60px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="font-display block truncate text-[19px]">
                        {deckName(deck)}
                      </span>
                      <span className="text-[13px] text-ink-muted">
                        {formatDeckHint(deck, settings.locale)}
                      </span>
                    </span>
                    {isActive && <Check size={20} className="shrink-0" />}
                  </button>
                  {isOwnDeck(deck) && (
                    <IconButton
                      label={`${dict.decks.open}: ${deck.name}`}
                      className="-mr-2.5 text-ink-muted"
                      onClick={() => {
                        close();
                        go.deck(deck.id);
                      }}
                    >
                      <ChevronRight size={20} />
                    </IconButton>
                  )}
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex min-h-14 w-full items-center gap-2 text-[16px] font-medium"
          >
            <Plus size={19} />
            {dict.decks.new}
          </button>
        </>
      )}
    </BottomSheet>
  );
}
