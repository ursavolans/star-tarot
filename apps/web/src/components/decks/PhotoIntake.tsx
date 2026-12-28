import {
  clampFraming,
  coverScale,
  DECK_SHAPES,
  turnBy,
  zoomTo,
  type Deck,
  type DeckShape,
  type Framing,
} from "@tarot-learn/domain";
import { RotateCw } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { patchDeck, setCardPhoto } from "../../db/tarot-db.ts";
import { useCardTitle, useJournal } from "../../journal.tsx";
import {
  findCardInPhoto,
  firstFraming,
  firstRatio,
  openPhoto,
  savePhoto,
  type OpenedPhoto,
} from "../../photo.ts";
import { BottomSheet } from "../BottomSheet.tsx";
import { Button, Chip, EmptyNote, IconButton } from "../controls.tsx";

/** Takes a photo from the camera or the gallery and puts it into a card's place (FR-06.9). */
export function PhotoIntake({
  deck,
  cardId,
  children,
}: {
  deck: Deck;
  cardId: string;
  /** Draws whatever starts the intake. */
  children: (open: () => void) => ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      {children(() => inputRef.current?.click())}
      <input
        ref={inputRef}
        type="file"
        // Without `capture` a phone offers both the camera and the gallery.
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const picked = event.target.files?.[0];
          event.target.value = "";
          if (!picked) return;
          setFile(picked);
          setIsOpen(true);
        }}
      />
      <FrameSheet
        file={file}
        open={isOpen}
        deck={deck}
        cardId={cardId}
        onClose={() => {
          setIsOpen(false);
          // The original can take many megabytes; let it go once the sheet has slid away.
          setTimeout(() => setFile(null), 500);
        }}
      />
    </>
  );
}

const SHAPES = Object.keys(DECK_SHAPES) as DeckShape[];
const ZOOM_RANGE = 8;

const unit = (value: number) => `calc(var(--frame-unit) * ${value})`;

/** The card is moved under a fixed frame, so what is inside is exactly what will be saved. */
function FrameSheet({
  file,
  open,
  deck,
  cardId,
  onClose,
}: {
  file: File | null;
  open: boolean;
  deck: Deck;
  cardId: string;
  onClose: () => void;
}) {
  const { dict } = useJournal();
  const cardTitle = useCardTitle();
  const text = dict.decks.frame;
  const frameRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const [photo, setPhoto] = useState<OpenedPhoto | null>(null);
  const [framing, setFraming] = useState<Framing | null>(null);
  const [ratio, setRatio] = useState(deck.ratio);
  const [status, setStatus] = useState<"ready" | "saving" | "error">("ready");
  // The first photo decides the shape; after that all cards of the deck share it.
  const [asksShape, setAsksShape] = useState(false);

  useEffect(() => {
    setPhoto(null);
    setStatus("ready");
    if (!file) return;
    let opened: OpenedPhoto | null = null;
    let isCurrent = true;
    openPhoto(file).then(
      (next) => {
        opened = next;
        if (!isCurrent) return next.close();
        const box = findCardInPhoto(next);
        const isFirst = Object.keys(deck.images).length === 0;
        const nextRatio = isFirst ? DECK_SHAPES[nearestShape(firstRatio(box, next))] : deck.ratio;
        setAsksShape(isFirst);
        setRatio(nextRatio);
        setFraming(firstFraming(box, next, nextRatio));
        setPhoto(next);
      },
      () => isCurrent && setStatus("error"),
    );
    return () => {
      isCurrent = false;
      opened?.close();
    };
    // The deck changes when the photo is saved; that must not reopen the same file.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  /** All gestures work around a point given in frame units from the centre. */
  function change(update: (framing: Framing) => Framing) {
    if (photo) setFraming((old) => old && clampFraming(update(old), photo.size, ratio));
  }

  function toFrame(event: PointerEvent) {
    const box = frameRef.current!.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) / box.width - 0.5,
      y: (event.clientY - box.top - box.height / 2) / box.width,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const before = pointers.current.get(event.pointerId);
    if (!before) return;
    const after = toFrame(event);
    pointers.current.set(event.pointerId, after);
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    if (!other) {
      change((old) => ({ ...old, x: old.x + after.x - before.x, y: old.y + after.y - before.y }));
      return;
    }
    // Two fingers: the resting one is the pivot, the moving one zooms and turns.
    const [from, to] = [before, after].map((point) => ({
      reach: Math.hypot(point.x - other.x, point.y - other.y),
      angle: Math.atan2(point.y - other.y, point.x - other.x),
    })) as [{ reach: number; angle: number }, { reach: number; angle: number }];
    if (from.reach < 0.05 || to.reach < 0.05) return;
    change((old) => {
      const moved = { ...old, x: old.x - other.x, y: old.y - other.y };
      const turned = turnBy(
        zoomTo(moved, (old.scale * to.reach) / from.reach),
        to.angle - from.angle,
      );
      return { ...turned, x: turned.x + other.x, y: turned.y + other.y };
    });
  }

  const release = (event: PointerEvent) => pointers.current.delete(event.pointerId);

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    change((old) => ({ ...old, x: old.x + step[0]! * 0.02, y: old.y + step[1]! * 0.02 }));
  }

  async function save() {
    if (!photo || !framing) return;
    setStatus("saving");
    try {
      const saved = await savePhoto(photo, framing, ratio);
      if (ratio !== deck.ratio) await patchDeck(deck.id, (old) => ({ ...old, ratio }));
      await setCardPhoto(deck.id, cardId, saved, dict.decks.photoReplaced);
      onClose();
    } catch {
      setStatus("error");
    }
  }

  const least = photo && framing ? coverScale(photo.size, ratio, framing.angle) : 1;

  return (
    <BottomSheet
      full
      open={open}
      title={cardTitle(cardId, deck.id)}
      closeLabel={dict.common.close}
      onClose={onClose}
    >
      {status === "error" ? (
        <EmptyNote>{text.error}</EmptyNote>
      ) : (
        <div className="flex flex-col gap-3">
          <div
            role="group"
            aria-label={text.hint}
            tabIndex={0}
            className="photo-stage"
            style={{ "--frame-ratio": ratio } as Record<string, unknown>}
            // The photo follows the finger here, so the sheet must stay still.
            onTouchStart={(event) => event.stopPropagation()}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              pointers.current.set(event.pointerId, toFrame(event));
            }}
            onPointerMove={onPointerMove}
            onPointerUp={release}
            onPointerCancel={release}
            onKeyDown={onKeyDown}
          >
            {photo && framing && (
              <img
                src={photo.image.src}
                alt=""
                draggable={false}
                style={{
                  width: unit(photo.size.width * framing.scale),
                  height: unit(photo.size.height * framing.scale),
                  transform: `translate(-50%, -50%) translate(${unit(framing.x)}, ${unit(framing.y)}) rotate(${framing.angle}rad)`,
                }}
              />
            )}
            <div ref={frameRef} className="photo-frame" />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={1}
              step={0.005}
              aria-label={text.zoom}
              disabled={!photo}
              value={framing ? Math.log(framing.scale / least) / Math.log(ZOOM_RANGE) : 0}
              onChange={(event) => {
                const scale = least * ZOOM_RANGE ** Number(event.target.value);
                change((old) => zoomTo(old, scale));
              }}
              className="zoom h-11 min-w-0 flex-1"
            />
            <IconButton
              label={text.turn}
              className="-mr-2.5"
              onClick={() => change((old) => turnBy(old, Math.PI / 2))}
            >
              <RotateCw size={20} />
            </IconButton>
          </div>

          {asksShape && (
            <div role="group" aria-label={text.shape} className="flex justify-center gap-1.5">
              {SHAPES.map((shape) => (
                <Chip
                  key={shape}
                  pressed={ratio === DECK_SHAPES[shape]}
                  onClick={() => {
                    const next = DECK_SHAPES[shape];
                    setRatio(next);
                    if (photo) setFraming((old) => old && clampFraming(old, photo.size, next));
                  }}
                >
                  {text.shapes[shape]}
                </Chip>
              ))}
            </div>
          )}

          <p className="text-center text-[14px] leading-snug text-balance text-ink-secondary">
            {text.hint}
          </p>
          <div className="sheet-footer">
            <Button
              className="w-full disabled:opacity-45"
              disabled={!photo || status === "saving"}
              onClick={() => void save()}
            >
              {dict.common.done}
            </Button>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}

function nearestShape(ratio: number): DeckShape {
  return SHAPES.toSorted(
    (a, b) => Math.abs(DECK_SHAPES[a] - ratio) - Math.abs(DECK_SHAPES[b] - ratio),
  )[0]!;
}
