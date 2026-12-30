import {
  CARD_BACK_ID,
  deckCardIds,
  isTarot,
  SuitSchema,
  systemCards,
  translateSuitHeader,
  type Deck,
  type Suit,
} from "@tarot-learn/domain";
import { ImagePlus, Plus, Type } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { addExtraCard, patchDeck, removeDeck, updateAppSettings } from "../../db/tarot-db.ts";
import { formatDeckHint } from "../../i18n/index.ts";
import { useCardTitle, useJournal } from "../../journal.tsx";
import { EditableTitle } from "../atlas/EditableTitle.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { CardThumb } from "../CardArt.tsx";
import { CardCaption } from "../CardCaption.tsx";
import { Button, EmptyNote, Toggle } from "../controls.tsx";
import { InstallTip } from "../InstallTip.tsx";
import { NameForm } from "../NameForm.tsx";
import { ImportSheet } from "./ImportSheet.tsx";
import { NamesSheet } from "./NamesSheet.tsx";
import { SlotSheet } from "./SlotSheet.tsx";

/** `all`: a deck without suits is one grid (DS-21). */
type Group = "major" | "all" | Suit;
const TAROT_GROUPS: Group[] = ["major", ...SuitSchema.options];

/** One of the user's own decks: every place, filled or waiting (DS-20, FR-06.9). */
export function DeckPage({ deck }: { deck: Deck }) {
  const { dict, settings, draws, activeDeck, go } = useJournal();
  const text = dict.decks;
  const filesRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [group, setGroup] = useState<Group | "missing" | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [sheet, setSheet] = useState<"names" | "extra" | "import" | null>(null);
  const [confirming, setConfirming] = useState(false);

  const isActive = activeDeck.id === deck.id;
  const { system } = deck;
  const isOracle = system === "oracle";
  const groups: Group[] = isTarot(system) ? TAROT_GROUPS : isOracle ? [] : ["all"];
  const ownCards = systemCards(system);
  const isEmpty = isOracle ? deck.extraCards.length === 0 : Object.keys(deck.images).length === 0;
  const isMissing = (cardId: string) => !deck.images[cardId];
  const missingCount = deckCardIds(deck).filter(isMissing).length;
  const isPartial = !isEmpty && !isOracle && missingCount > 0;
  const shownGroup = group === "missing" && !isPartial ? null : group;
  const onlyMissing = shownGroup === "missing";
  const groupTitle = (key: Group) =>
    key === "all"
      ? text.cards
      : key === "major" || !isTarot(system)
        ? dict.atlas.majors
        : translateSuitHeader(key, settings.locale, deck.translation, system);
  const extras = deckCardIds(deck).slice(ownCards.length);

  /** Puts this deck on the Desk. A card of another deck resting there goes to Echo. */
  async function takeOut() {
    const { deskDrawId } = settings;
    const resting =
      deskDrawId === undefined ? draws[0] : draws.find((draw) => draw.id === deskDrawId);
    await updateAppSettings({
      activeDeckId: deck.id,
      ...(resting && resting.deckId !== deck.id ? { deskDrawId: null } : {}),
    });
    go.desk();
  }

  return (
    <div className="flex flex-1 flex-col px-5 pt-1 pb-6">
      <EditableTitle
        value={deck.name}
        label={text.name}
        onSave={(name) => void patchDeck(deck.id, (old) => ({ ...old, name }))}
      />
      <p className="detail-sub">{formatDeckHint(deck, settings.locale)}</p>

      {isEmpty && (
        <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
          {isOracle ? dict.oracle.intro : text.intro}
        </p>
      )}

      <Button className="mt-4 w-full" onClick={() => void takeOut()}>
        {isActive ? text.toDesk : text.takeOut}
      </Button>
      <div className="deck-actions">
        <button type="button" onClick={() => filesRef.current?.click()}>
          <ImagePlus size={17} />
          {text.addPhotos}
        </button>
        {isTarot(system) ? (
          <button type="button" onClick={() => setSheet("names")}>
            <Type size={16} />
            {text.names}
          </button>
        ) : (
          <button type="button" onClick={() => setSheet("extra")}>
            <Plus size={17} />
            {text.addExtra}
          </button>
        )}
      </div>
      <input
        ref={filesRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => {
          const picked = [...(event.target.files ?? [])];
          event.target.value = "";
          if (picked.length === 0) return;
          setFiles(picked);
          setSheet("import");
        }}
      />
      <InstallTip className="mt-4" />

      {!isTarot(system) && (isOracle || settings.reversedEnabled) && (
        <div className="mt-4 flex flex-col gap-4 border-b border-hairline pb-4">
          {isOracle && (
            <Toggle
              title={dict.oracle.whole}
              detail={dict.oracle.wholeSub}
              checked={deck.isWhole}
              onChange={(isWhole) => void patchDeck(deck.id, (old) => ({ ...old, isWhole }))}
            />
          )}
          {settings.reversedEnabled && (
            <Toggle
              title={dict.console.reversed}
              detail={text.reversedSub}
              checked={deck.hasReversed}
              onChange={(hasReversed) =>
                void patchDeck(deck.id, (old) => ({ ...old, hasReversed }))
              }
            />
          )}
        </div>
      )}

      {(isTarot(system) || isPartial) && (
        <div
          role="group"
          aria-label={dict.atlas.suitLabel}
          className="underline-strip no-scrollbar -mx-5 mt-2 overflow-x-auto px-5"
        >
          <button type="button" aria-pressed={!shownGroup} onClick={() => setGroup(null)}>
            {dict.atlas.allSuits}
          </button>
          {isPartial && (
            <button type="button" aria-pressed={onlyMissing} onClick={() => setGroup("missing")}>
              {text.missing} · {missingCount}
            </button>
          )}
          {isTarot(system) &&
            groups.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={shownGroup === key}
                onClick={() => setGroup(key)}
              >
                {key === "major" ? dict.atlas.majorsShort : groupTitle(key)}
              </button>
            ))}
        </div>
      )}

      {groups
        .filter((key) => !shownGroup || onlyMissing || shownGroup === key)
        .map((key) => {
          const cardIds = ownCards
            .filter((card) => key === "all" || (card.suit ?? "major") === key)
            .map((card) => card.id)
            .filter((cardId) => !onlyMissing || isMissing(cardId));
          return (
            cardIds.length > 0 && (
              <SlotGrid
                key={key}
                title={groupTitle(key)}
                deck={deck}
                cardIds={cardIds}
                onOpen={setSlot}
              />
            )
          );
        })}

      {!shownGroup && (
        <SlotGrid
          title={isOracle ? text.cards : text.extras.replace("{n}", String(ownCards.length))}
          deck={deck}
          cardIds={extras}
          onOpen={setSlot}
        >
          {extras.length === 0 && (
            <p className="text-[14.5px] leading-snug text-ink-secondary">
              {isOracle ? dict.oracle.noCards : text.extrasNote}
            </p>
          )}
          {isTarot(system) && (
            <Button tone="quiet" className="mt-3 w-full" onClick={() => setSheet("extra")}>
              <Plus size={18} />
              {text.addExtra}
            </Button>
          )}
        </SlotGrid>
      )}
      {!shownGroup && (
        <SlotGrid title={text.back} deck={deck} cardIds={[CARD_BACK_ID]} onOpen={setSlot} />
      )}

      {confirming ? (
        <div role="alert" className="anchor-editorial mt-8 p-4">
          <p className="text-[15px] leading-snug">
            {isOracle ? dict.oracle.deleteConfirm : text.deleteConfirm}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <Button tone="quiet" onClick={() => setConfirming(false)}>
              {dict.common.cancel}
            </Button>
            <Button
              onClick={() => {
                void removeDeck(deck.id, text.deleted);
              }}
            >
              {text.deleteShort}
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="mx-auto mt-6 min-h-11 px-3 text-[14.5px] text-ink-secondary"
        >
          {text.delete}
        </button>
      )}

      <SlotSheet deck={deck} cardId={slot} onClose={() => setSlot(null)} />
      {isTarot(system) && (
        <NamesSheet
          deck={deck}
          system={system}
          open={sheet === "names"}
          onClose={() => setSheet(null)}
        />
      )}
      <ImportSheet
        deck={deck}
        files={files}
        open={sheet === "import"}
        onClose={() => setSheet(null)}
      />
      <BottomSheet
        open={sheet === "extra"}
        title={text.addExtra}
        closeLabel={dict.common.close}
        onClose={() => setSheet(null)}
      >
        <NameForm
          label={text.extraName}
          submitLabel={text.create}
          onSubmit={(name) => {
            setSheet(null);
            void addExtraCard(deck.id, name).then(setSlot);
          }}
        />
      </BottomSheet>
    </div>
  );
}

function SlotGrid({
  title,
  deck,
  cardIds,
  onOpen,
  children,
}: {
  title: string;
  deck: Deck;
  cardIds: string[];
  onOpen: (cardId: string) => void;
  children?: ReactNode;
}) {
  const cardTitle = useCardTitle();
  if (cardIds.length === 0 && !children) return <EmptyNote>{title}</EmptyNote>;
  return (
    <section className="mt-5">
      <h2 className="font-display italic pb-2.5 text-[22px]">{title}</h2>
      <div className="grid grid-cols-4 gap-x-2.5 gap-y-4 max-[359px]:grid-cols-3">
        {cardIds.map((cardId) => (
          <button
            key={cardId}
            type="button"
            onClick={() => onOpen(cardId)}
            className="flex min-w-0 flex-col items-center gap-1.5 text-center active:opacity-70"
          >
            <CardThumb
              cardId={cardId}
              deckId={deck.id}
              className={deck.images[cardId] ? "card-art w-full" : "w-full"}
            />
            {cardId !== CARD_BACK_ID && <CardCaption title={cardTitle(cardId, deck.id)} />}
          </button>
        ))}
      </div>
      {children}
    </section>
  );
}
