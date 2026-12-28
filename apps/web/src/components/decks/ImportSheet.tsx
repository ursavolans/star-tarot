import {
  CARD_BACK_ID,
  deckCardIds,
  isTarot,
  matchFilesByName,
  matchFilesByOrder,
  nameFromFile,
  printedOrder,
  SUIT_ORDERS,
  translateSuitHeader,
  type Deck,
  type StoredImage,
  type Suit,
} from "@tarot-learn/domain";
import { useEffect, useMemo, useRef, useState } from "react";
import { addExtraCard, patchDeck, setCardPhoto } from "../../db/tarot-db.ts";
import { useCardTitle, useJournal } from "../../journal.tsx";
import { findCardInPhoto, firstFraming, firstRatio, openPhoto, savePhoto } from "../../photo.ts";
import { BottomSheet } from "../BottomSheet.tsx";
import { CardCaption } from "../CardCaption.tsx";
import { Button, Chip, EmptyNote, Segmented } from "../controls.tsx";
import { CardPickerSheet } from "../desk/CardPickerSheet.tsx";

interface Item {
  name: string;
  url: string;
  photo: Omit<StoredImage, "id">;
}

/** A file that becomes a new card with the name of the file (FR-06.5, FR-08.3). */
const NEW_EXTRA = "new-extra";
const FULL_MAJORS = 22;

/** Many photos at once: the app guesses the cards, the user only corrects (FR-06.3, DS-17). */
export function ImportSheet({
  deck,
  files,
  open,
  onClose,
}: {
  deck: Deck;
  files: File[];
  open: boolean;
  onClose: () => void;
}) {
  const { dict, settings } = useJournal();
  const cardTitle = useCardTitle();
  const text = dict.decks.importSheet;
  const [items, setItems] = useState<Item[]>([]);
  const [ratio, setRatio] = useState(deck.ratio);
  const [failed, setFailed] = useState<string[]>([]);
  const [step, setStep] = useState<"preparing" | "review" | "saving">("preparing");
  const [mode, setMode] = useState<"name" | "order">("name");
  const [orderIndex, setOrderIndex] = useState(0);
  const [corrections, setCorrections] = useState<Record<number, string | null>>({});
  const [picking, setPicking] = useState<number | null>(null);
  const deckAtStart = useRef(deck);
  deckAtStart.current = deck;

  // Photos are shrunk one by one: eighty originals at once would not fit into a phone.
  useEffect(() => {
    if (files.length === 0) return;
    let isCurrent = true;
    const made: Item[] = [];
    setItems([]);
    setFailed([]);
    setCorrections({});
    setStep("preparing");
    void (async () => {
      const { images, ratio: knownRatio, system } = deckAtStart.current;
      let shape = Object.keys(images).length > 0 ? knownRatio : null;
      for (const file of files) {
        try {
          const opened = await openPhoto(file);
          const box = findCardInPhoto(opened);
          shape ??= firstRatio(box, opened);
          const photo = await savePhoto(opened, firstFraming(box, opened, shape), shape);
          opened.close();
          const url = URL.createObjectURL(new Blob([photo.bytes as BlobPart], photo));
          made.push({ name: file.name, photo, url });
        } catch {
          setFailed((old) => [...old, file.name]);
        }
        if (!isCurrent) return;
        setItems([...made]);
      }
      const names = made.map((item) => item.name);
      const known = matchFilesByName(names, deckAtStart.current).filter(Boolean).length;
      const isLikelyWhole = system !== "oracle" && names.length >= FULL_MAJORS;
      setMode(known * 2 < names.length && isLikelyWhole ? "order" : "name");
      if (shape) setRatio(shape);
      setStep("review");
    })();
    return () => {
      isCurrent = false;
      for (const item of made) URL.revokeObjectURL(item.url);
    };
  }, [files]);

  const isOracle = deck.system === "oracle";
  const tarotSystem = isTarot(deck.system) ? deck.system : undefined;

  const targets = useMemo(() => {
    const names = items.map((item) => item.name);
    const guess =
      mode === "name"
        ? matchFilesByName(names, deck).map((id) => id ?? (isOracle ? NEW_EXTRA : null))
        : matchFilesByOrder(names, printedOrder(deck.system, SUIT_ORDERS[orderIndex])).map(
            (id) => id ?? NEW_EXTRA,
          );
    const corrected = new Set(Object.values(corrections));
    return guess.map((cardId, index) => {
      if (index in corrections) return corrections[index]!;
      // A card given to another file by hand leaves this one without a place.
      return cardId !== NEW_EXTRA && corrected.has(cardId) ? null : cardId;
    });
  }, [items, mode, orderIndex, corrections, deck, isOracle]);

  const recognised = targets.filter(Boolean).length;
  const replaced = targets.filter((cardId) => cardId && deck.images[cardId]).length;
  const suitOrder = (suits: readonly Suit[]) =>
    suits
      .map((suit) => translateSuitHeader(suit, settings.locale, deck.translation, tarotSystem))
      .join(", ");
  const targetName = (cardId: string | null, fileName: string) =>
    cardId === NEW_EXTRA
      ? (nameFromFile(fileName) ?? text.extraNew)
      : cardId
        ? cardTitle(cardId, deck.id)
        : text.unknown;

  // Keeps the photo in place while the picker slides away.
  const [shownPhoto, setShownPhoto] = useState<string>();
  const pickedPhoto = picking === null ? shownPhoto : items[picking]?.url;
  if (pickedPhoto !== shownPhoto) setShownPhoto(pickedPhoto);

  function assign(cardId: string | null) {
    if (picking === null) return;
    setCorrections((old) => {
      const others = Object.entries(old).filter(
        ([, taken]) => !cardId || cardId === NEW_EXTRA || taken !== cardId,
      );
      return { ...Object.fromEntries(others), [picking]: cardId };
    });
    setPicking(null);
  }

  async function save() {
    setStep("saving");
    if (ratio !== deck.ratio) await patchDeck(deck.id, (old) => ({ ...old, ratio }));
    let number = deckCardIds(deck).length;
    for (const [index, item] of items.entries()) {
      let cardId = targets[index];
      if (!cardId) continue;
      if (cardId === NEW_EXTRA) {
        number += 1;
        const name = nameFromFile(item.name) ?? text.extraName.replace("{n}", String(number));
        cardId = await addExtraCard(deck.id, name);
      }
      await setCardPhoto(deck.id, cardId, item.photo);
    }
    onClose();
  }

  return (
    <>
      <BottomSheet
        full
        open={open && picking === null}
        title={text.title}
        closeLabel={dict.common.close}
        onClose={onClose}
      >
        {step === "preparing" ? (
          <EmptyNote>
            {text.preparing
              .replace("{n}", String(items.length + failed.length))
              .replace("{total}", String(files.length))}
          </EmptyNote>
        ) : (
          <div className="flex flex-col gap-3">
            {!isOracle && (
              <Segmented
                label={text.modeLabel}
                value={mode}
                options={[
                  ["name", text.byName],
                  ["order", text.byOrder],
                ]}
                onChange={(next) => {
                  setMode(next);
                  setCorrections({});
                }}
              />
            )}
            {mode === "order" && tarotSystem && (
              <div role="group" aria-label={text.orderLabel}>
                <p className="text-[14px] text-ink-secondary">{text.orderLabel}</p>
                <div className="flex flex-col items-start">
                  {SUIT_ORDERS.map((suits, index) => (
                    <Chip
                      key={index}
                      pressed={orderIndex === index}
                      onClick={() => {
                        setOrderIndex(index);
                        setCorrections({});
                      }}
                    >
                      {suitOrder(suits)}
                    </Chip>
                  ))}
                </div>
              </div>
            )}
            <p className="text-[15px] leading-snug text-ink-secondary">
              {(isOracle ? dict.oracle.importSummary : text.summary)
                .replace("{n}", String(recognised))
                .replace("{total}", String(items.length))}
              {replaced > 0 && ` ${text.replaced.replace("{n}", String(replaced))}`}
            </p>
            {failed.length > 0 && (
              <p role="alert" className="text-[15px] leading-snug wrap-anywhere">
                {text.failed}: {failed.join(", ")}
              </p>
            )}

            <ul className="grid grid-cols-4 gap-x-2.5 gap-y-4 max-[359px]:grid-cols-3">
              {items.map((item, index) => {
                const cardId = targets[index] ?? null;
                return (
                  <li key={item.url}>
                    <button
                      type="button"
                      onClick={() => setPicking(index)}
                      className="flex w-full flex-col items-center gap-1.5 text-center active:opacity-70"
                    >
                      <img
                        src={item.url}
                        alt=""
                        className={`w-full rounded-thumb ${cardId ? "" : "opacity-45"}`}
                        style={{ aspectRatio: 1 / ratio }}
                      />
                      <CardCaption
                        title={targetName(cardId, item.name)}
                        className={`text-[13px] ${cardId ? "text-ink-secondary" : "font-medium text-gold-ink"}`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="sheet-footer">
              <Button
                className="w-full disabled:opacity-45"
                disabled={recognised === 0 || step === "saving"}
                onClick={() => void save()}
              >
                {text.save.replace("{n}", String(recognised))}
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>
      <CardPickerSheet
        open={open && picking !== null}
        title={dict.decks.importSheet.pickTitle}
        deckId={deck.id}
        photo={shownPhoto}
        actions={[
          [text.extraNew, () => assign(NEW_EXTRA)],
          [dict.decks.back, () => assign(CARD_BACK_ID)],
          [text.skip, () => assign(null)],
        ]}
        onClose={() => setPicking(null)}
        onPick={assign}
      />
    </>
  );
}
