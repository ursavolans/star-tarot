import {
  coverFraming,
  findCard,
  framingForBox,
  type CardBox,
  type Framing,
  type Size,
  type StoredImage,
} from "@tarot-learn/domain";

/** Long edge of a saved card (TS-04). */
const SAVED_EDGE = 900;
const SCOUT_EDGE = 200;

export interface OpenedPhoto {
  image: HTMLImageElement;
  size: Size;
  /** Releases the original, which can take many megabytes. */
  close: () => void;
}

/** Opens a camera or gallery file. The browser applies the camera's own rotation. */
export async function openPhoto(file: Blob): Promise<OpenedPhoto> {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
  return {
    image,
    size: { width: image.naturalWidth, height: image.naturalHeight },
    close: () => URL.revokeObjectURL(url),
  };
}

function paint(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.imageSmoothingQuality = "high";
  return context;
}

/** Looks for the card on a small copy of the photo. */
export function findCardInPhoto({ image, size }: OpenedPhoto): CardBox | null {
  const shrink = SCOUT_EDGE / Math.max(size.width, size.height);
  const context = paint(size.width * shrink, size.height * shrink);
  const { width, height } = context.canvas;
  context.drawImage(image, 0, 0, width, height);
  const box = findCard(context.getImageData(0, 0, width, height).data, width, height);
  return (
    box && {
      cx: box.cx / shrink,
      cy: box.cy / shrink,
      width: box.width / shrink,
      height: box.height / shrink,
      angle: box.angle,
    }
  );
}

/** Phone cameras shoot in 4:3 or 16:9 exactly; a scan is as tall and wide as its card. */
function isCameraShot({ width, height }: Size): boolean {
  const ratio = Math.max(width, height) / Math.min(width, height);
  return [4 / 3, 16 / 9].some((camera) => Math.abs(ratio - camera) < 0.01);
}

/** A scan is the card itself. Only a card lying on a table has to be cut out. */
function isLoose(box: CardBox | null, { size }: OpenedPhoto, ratio: number): box is CardBox {
  if (!box) return false;
  const share = (box.width * box.height) / (size.width * size.height);
  return isCameraShot(size) || share < 0.6 || Math.abs(size.height / size.width / ratio - 1) > 0.08;
}

/** Shape of the first photographed card, which the rest of the deck will follow. */
export function firstRatio(box: CardBox | null, photo: OpenedPhoto): number {
  const { width, height } = photo.size;
  const ratio = isLoose(box, photo, height / width) ? box.height / box.width : height / width;
  return Math.min(2, Math.max(1, ratio));
}

export function firstFraming(box: CardBox | null, photo: OpenedPhoto, ratio: number): Framing {
  return isLoose(box, photo, ratio)
    ? framingForBox(box, photo.size, ratio)
    : coverFraming(photo.size, ratio);
}

/** Cuts the framed card out and compresses it on the device (TS-04, X-03). */
export async function savePhoto(
  { image, size }: OpenedPhoto,
  framing: Framing,
  ratio: number,
): Promise<Omit<StoredImage, "id">> {
  const width = SAVED_EDGE / Math.max(1, ratio);
  const context = paint(width, width * ratio);
  context.translate(width / 2 + framing.x * width, (width * ratio) / 2 + framing.y * width);
  context.rotate(framing.angle);
  context.scale(framing.scale * width, framing.scale * width);
  context.drawImage(image, -size.width / 2, -size.height / 2);
  const { canvas } = context;
  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  // Safari does not write WebP and answers with a heavy PNG instead.
  let blob = await encode("image/webp", 0.8);
  if (blob?.type !== "image/webp") blob = await encode("image/jpeg", 0.85);
  if (!blob) throw new Error("The photo could not be saved");
  return { type: blob.type, bytes: new Uint8Array(await blob.arrayBuffer()) };
}
