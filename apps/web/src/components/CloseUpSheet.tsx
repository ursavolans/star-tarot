import {
  PIN_RADIUS,
  STARTER_SYMBOLS,
  pinsForCard,
  type CardPin,
  type PinSize,
} from "@tarot-learn/domain";
import { Camera, ChevronRight } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { db, findOrCreateSymbol, removeWithUndo, saveSymbolPin } from "../db/tarot-db.ts";
import {
  isOwnDeck,
  useCardInfo,
  useCardTitle,
  useJournal,
  type CloseUpTarget,
} from "../journal.tsx";
import { BottomSheet } from "./BottomSheet.tsx";
import { CardScan, useArtUrl } from "./CardArt.tsx";
import { Button, Chip, Segmented } from "./controls.tsx";
import { PhotoIntake } from "./decks/PhotoIntake.tsx";
import { LoupeCrop } from "./LoupeCrop.tsx";
import { useSymbolName } from "./SymbolName.ts";

type Draft = Pick<CardPin, "x" | "y" | "radiusSize"> &
  Partial<Pick<CardPin, "id" | "symbolId" | "note" | "starterId">>;

type Step =
  | { kind: "look" }
  | { kind: "place"; draft: Draft | null }
  | { kind: "describe"; draft: Draft };

/** The card up close, with details on request (DS-07, DS-16, FR-03). */
export function CloseUpSheet({
  target,
  onClose,
}: {
  target: CloseUpTarget | null;
  onClose: () => void;
}) {
  const { dict } = useJournal();
  const cardTitle = useCardTitle();
  // Keeps the card in place while the sheet slides away.
  const [shown, setShown] = useState<CloseUpTarget | null>(target);
  if (target && target !== shown) setShown(target);

  return (
    <BottomSheet
      full
      open={target !== null}
      title={shown ? cardTitle(shown.cardId, shown.deckId) : ""}
      closeLabel={dict.common.close}
      onClose={onClose}
    >
      {shown && (
        <CloseUp
          key={`${shown.deckId}-${shown.cardId}-${shown.pin?.id}`}
          target={shown}
          onClose={onClose}
        />
      )}
    </BottomSheet>
  );
}

function CloseUp({ target, onClose }: { target: CloseUpTarget; onClose: () => void }) {
  const { dict, symbolPins, go } = useJournal();
  const symbolName = useSymbolName();
  const info = useCardInfo()(target.cardId, target.deckId);
  const url = useArtUrl(info);
  const [step, setStep] = useState<Step>({ kind: "look" });
  const [showPins, setShowPins] = useState(Boolean(target.showPins || target.pin));
  const [selectedId, setSelectedId] = useState(target.pin?.id ?? null);

  const deckId = info.deck.id;
  const pins = pinsForCard(deckId, target.cardId, symbolPins);
  const selected = pins.find((pin) => pin.id === selectedId) ?? null;

  function place(event: MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    let x = (event.clientX - box.left) / box.width;
    let y = (event.clientY - box.top) / box.height;
    if (target.reversed) [x, y] = [1 - x, 1 - y];
    setStep((prev) => ({
      kind: "place",
      draft: {
        x: Math.min(1, Math.max(0, x)),
        y: Math.min(1, Math.max(0, y)),
        radiusSize: (prev.kind === "place" && prev.draft?.radiusSize) || "m",
      },
    }));
  }

  // Details belong to a picture, so a blank place offers the photo first (FR-06.9).
  if (info.art.kind === "blank") {
    return (
      <div className="flex flex-col gap-4">
        <CardScan
          cardId={target.cardId}
          deckId={deckId}
          className="mx-auto h-[min(50dvh,520px)] rounded-thumb"
        />
        {isOwnDeck(info.deck) && (
          <PhotoIntake deck={info.deck} cardId={target.cardId}>
            {(open) => (
              <Button onClick={open}>
                <Camera size={18} />
                {dict.decks.takePhoto}
              </Button>
            )}
          </PhotoIntake>
        )}
      </div>
    );
  }

  if (step.kind === "describe") {
    return (
      <PinForm
        cardId={target.cardId}
        deckId={deckId}
        draft={step.draft}
        onBack={() => setStep({ kind: "look" })}
        onSaved={(id) => {
          setSelectedId(id);
          setShowPins(true);
          setStep({ kind: "look" });
        }}
      />
    );
  }

  const placing = step.kind === "place";
  const draft = placing ? step.draft : null;

  return (
    <div className="flex flex-col gap-4">
      <div
        className={`close-up mx-auto ${target.reversed ? "is-reversed" : ""}`}
        // The card is a precise target here, so a small slip must not drag the sheet.
        onTouchStart={placing ? (event) => event.stopPropagation() : undefined}
      >
        <img
          src={url}
          alt={info.title}
          style={{ aspectRatio: info.art.kind === "photo" ? 1 / info.ratio : undefined }}
        />
        {placing ? (
          <button
            type="button"
            aria-label={dict.detail.pickHint}
            onClick={place}
            className="absolute inset-0 cursor-crosshair"
          />
        ) : (
          showPins &&
          pins.map((pin) => (
            <button
              key={pin.id}
              type="button"
              aria-pressed={pin.id === selectedId}
              aria-label={symbolName(pin.symbolId)}
              onClick={() => setSelectedId(pin.id === selectedId ? null : pin.id)}
              className="pin"
              style={{ left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }}
            />
          ))
        )}
        {(draft ?? (showPins ? selected : null)) && <Ring pin={(draft ?? selected)!} />}
      </div>

      {placing ? (
        <>
          <p className="text-center text-[15px] text-ink-secondary">{dict.detail.pickHint}</p>
          <Segmented<PinSize>
            label={dict.detail.sizeLabel}
            value={draft?.radiusSize ?? "m"}
            options={[
              ["s", "S"],
              ["m", "M"],
              ["l", "L"],
            ]}
            onChange={(radiusSize) =>
              setStep({
                kind: "place",
                draft: draft ? { ...draft, radiusSize } : { x: 0.5, y: 0.5, radiusSize },
              })
            }
          />
          <div className="grid grid-cols-2 gap-2.5">
            <Button tone="quiet" onClick={() => setStep({ kind: "look" })}>
              {dict.common.cancel}
            </Button>
            <Button
              className="disabled:opacity-45"
              disabled={!draft}
              onClick={() => draft && setStep({ kind: "describe", draft })}
            >
              {dict.detail.next}
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2.5">
            <Chip pressed={showPins} onClick={() => setShowPins(!showPins)}>
              {dict.detail.showPins}
              <span className="font-mono text-[13px]">{pins.length}</span>
            </Chip>
            <Button tone="quiet" onClick={() => setStep({ kind: "place", draft: null })}>
              {dict.detail.addOwn}
            </Button>
          </div>
          {showPins &&
            (selected ? (
              <section className="flex items-start gap-3.5" aria-live="polite">
                <LoupeCrop pin={selected} className="w-[84px]" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-[20px]">{symbolName(selected.symbolId)}</h3>
                  {selected.note && (
                    <p className="mt-0.5 text-[16px] leading-snug text-lav-ink">{selected.note}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      go.symbol(selected.symbolId);
                    }}
                    className="flex min-h-11 items-center gap-1 text-[15px] font-medium"
                  >
                    {dict.detail.elsewhere}
                    <ChevronRight size={17} className="text-ink-muted" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setStep({
                        kind: "describe",
                        draft: selected.isStarter
                          ? { ...selected, id: undefined, starterId: selected.id }
                          : selected,
                      })
                    }
                    className="min-h-11 text-[15px] text-ink-secondary underline decoration-rule underline-offset-4"
                  >
                    {selected.isStarter ? dict.detail.addThought : dict.detail.edit}
                  </button>
                </div>
              </section>
            ) : (
              <p className="text-[15px] leading-relaxed text-ink-secondary">
                {pins.length === 0 ? dict.detail.none : dict.detail.hint}
              </p>
            ))}
        </>
      )}
    </div>
  );
}

function Ring({ pin }: { pin: Pick<CardPin, "x" | "y" | "radiusSize"> }) {
  return (
    <span
      aria-hidden="true"
      className="pin-ring"
      style={{
        left: `${pin.x * 100}%`,
        top: `${pin.y * 100}%`,
        width: `${PIN_RADIUS[pin.radiusSize] * 200}%`,
      }}
    />
  );
}

function PinForm({
  cardId,
  deckId,
  draft,
  onBack,
  onSaved,
}: {
  cardId: string;
  deckId: string;
  draft: Draft;
  onBack: () => void;
  onSaved: (pinId: string) => void;
}) {
  const { dict, customSymbols, settings } = useJournal();
  const [symbolId, setSymbolId] = useState(draft.symbolId ?? null);
  const [ownSymbol, setOwnSymbol] = useState("");
  const [note, setNote] = useState(draft.note ?? "");
  const ready = Boolean(symbolId || ownSymbol.trim());

  useEffect(() => {
    document.querySelector(".sheet-body")?.scrollTo(0, 0);
  }, []);

  async function save() {
    const id = await saveSymbolPin({
      id: draft.id,
      starterId: draft.starterId,
      deckId,
      cardId,
      x: draft.x,
      y: draft.y,
      radiusSize: draft.radiusSize,
      symbolId: ownSymbol.trim() ? await findOrCreateSymbol(ownSymbol) : symbolId!,
      note: note.trim(),
    });
    onSaved(id);
  }

  return (
    <div className="flex flex-col gap-4">
      <LoupeCrop pin={{ ...draft, deckId, cardId }} className="mx-auto w-[150px]" />

      <textarea
        rows={2}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        aria-label={dict.detail.note}
        placeholder={dict.detail.note}
        className="lavender-capsule w-full resize-none px-4 py-3 text-[17px] leading-snug placeholder:text-lav-placeholder"
      />

      {!draft.starterId && (
        <section>
          <h3 className="text-[14px] text-ink-secondary">{dict.detail.whatIsIt}</h3>
          <div className="mt-1 flex flex-wrap gap-x-1.5">
            {[...customSymbols, ...STARTER_SYMBOLS].map((symbol) => (
              <Chip
                key={symbol.id}
                pressed={!ownSymbol.trim() && symbolId === symbol.id}
                onClick={() => {
                  setOwnSymbol("");
                  setSymbolId(symbol.id);
                }}
              >
                {symbol.name[settings.locale]}
              </Chip>
            ))}
          </div>
          <input
            type="text"
            value={ownSymbol}
            onChange={(event) => setOwnSymbol(event.target.value)}
            aria-label={dict.detail.ownSymbol}
            placeholder={dict.detail.ownSymbol}
            className="mt-1 h-11 w-full border-b border-rule bg-transparent placeholder:text-ink-muted focus:border-ink"
          />
        </section>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <Button tone="quiet" onClick={onBack}>
          {dict.common.cancel}
        </Button>
        <Button className="disabled:opacity-45" disabled={!ready} onClick={() => void save()}>
          {dict.common.save}
        </Button>
      </div>
      {draft.id && (
        <button
          type="button"
          onClick={() => {
            void removeWithUndo(db.symbolPins, draft.id!, dict.detail.deleted);
            onBack();
          }}
          className="mx-auto min-h-11 px-3 text-[15px] text-ink-secondary"
        >
          {dict.detail.delete}
        </button>
      )}
    </div>
  );
}
