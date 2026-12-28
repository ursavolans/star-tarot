/**
 * Geometry for placing a photographed card into a card-shaped frame.
 * The frame is 1 unit wide and `ratio` units tall. Photos stay in pixels.
 */
export interface Size {
  width: number;
  height: number;
}

/** Where the photo sits: its centre relative to the frame centre, frame units per pixel, turn. */
export interface Framing {
  x: number;
  y: number;
  scale: number;
  /** Radians, clockwise on screen. */
  angle: number;
}

/** A card found in a photo, in pixels. */
export interface CardBox extends Size {
  cx: number;
  cy: number;
  angle: number;
}

const MAX_ZOOM = 8;

const rotate = (x: number, y: number, angle: number) => ({
  x: x * Math.cos(angle) - y * Math.sin(angle),
  y: x * Math.sin(angle) + y * Math.cos(angle),
});

/** Half of the frame as seen along the axes of a turned photo. */
function halfReach(ratio: number, angle: number): Size {
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  return { width: (cos + sin * ratio) / 2, height: (sin + cos * ratio) / 2 };
}

/** The smallest scale at which the photo still fills the whole frame. */
export function coverScale(photo: Size, ratio: number, angle: number): number {
  const reach = halfReach(ratio, angle);
  return Math.max((2 * reach.width) / photo.width, (2 * reach.height) / photo.height);
}

/** Keeps the frame filled: no empty corner can end up in the saved card. */
export function clampFraming(framing: Framing, photo: Size, ratio: number): Framing {
  const { angle } = framing;
  const least = coverScale(photo, ratio, angle);
  const scale = Math.min(least * MAX_ZOOM, Math.max(least, framing.scale));
  const reach = halfReach(ratio, angle);
  const limitX = Math.max(0, (photo.width * scale) / 2 - reach.width);
  const limitY = Math.max(0, (photo.height * scale) / 2 - reach.height);
  const along = rotate(framing.x, framing.y, -angle);
  const x = Math.min(limitX, Math.max(-limitX, along.x));
  const y = Math.min(limitY, Math.max(-limitY, along.y));
  return { ...rotate(x, y, angle), scale, angle };
}

/** The whole photo, centred and filling the frame. */
export function coverFraming(photo: Size, ratio: number): Framing {
  return clampFraming({ x: 0, y: 0, scale: 0, angle: 0 }, photo, ratio);
}

/** Puts a found card exactly into the frame and straightens it. */
export function framingForBox(box: CardBox, photo: Size, ratio: number): Framing {
  const angle = -box.angle;
  const scale = Math.max(1 / box.width, ratio / box.height);
  const offset = rotate(
    (photo.width / 2 - box.cx) * scale,
    (photo.height / 2 - box.cy) * scale,
    angle,
  );
  return clampFraming({ ...offset, scale, angle }, photo, ratio);
}

/** Zooms around the frame centre, so the spot under it stays in place. */
export function zoomTo(framing: Framing, scale: number): Framing {
  const change = scale / framing.scale;
  return { ...framing, x: framing.x * change, y: framing.y * change, scale };
}

/** Turns around the frame centre. */
export function turnBy(framing: Framing, angle: number): Framing {
  return { ...framing, ...rotate(framing.x, framing.y, angle), angle: framing.angle + angle };
}

const MAX_TILT = 15;
const MAX_POINTS = 5000;

/**
 * Looks for a card lying on a plain surface. It is only a first guess for the frame, so it
 * answers `null` instead of a doubtful box. `pixels` is a small RGBA copy of the photo.
 */
export function findCard(pixels: ArrayLike<number>, width: number, height: number): CardBox | null {
  const rim = Math.max(1, Math.round(Math.min(width, height) * 0.03));
  const isRim = (x: number, y: number) =>
    x < rim || y < rim || x >= width - rim || y >= height - rim;
  const channels: number[][] = [[], [], []];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!isRim(x, y)) continue;
      for (let c = 0; c < 3; c++) channels[c]!.push(pixels[(y * width + x) * 4 + c]!);
    }
  }
  const table = channels.map((values) => quantile(values, 0.5));
  const distance = (index: number) =>
    Math.hypot(...table.map((value, c) => pixels[index * 4 + c]! - value));

  const rimDistances: number[] = [];
  for (let i = 0; i < width * height; i++) {
    if (isRim(i % width, Math.floor(i / width))) rimDistances.push(distance(i));
  }
  // A patterned table raises the bar, so its grain is not taken for a card.
  const limit = Math.max(36, quantile(rimDistances, 0.95) * 1.2);
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) mask[i] = distance(i) > limit ? 1 : 0;

  const points = largestPatch(mask, width, height);
  if (points.length < width * height * 0.1) return null;
  const step = Math.ceil(points.length / MAX_POINTS);
  const sample = points.filter((_, index) => index % step === 0);

  let best: CardBox | null = null;
  for (let degrees = -MAX_TILT; degrees <= MAX_TILT; degrees += 0.5) {
    const angle = (degrees * Math.PI) / 180;
    const turned = sample.map((i) => rotate(i % width, Math.floor(i / width), -angle));
    const xs = turned.map((point) => point.x);
    const ys = turned.map((point) => point.y);
    const [left, right] = [quantile(xs, 0.004), quantile(xs, 0.996)];
    const [top, bottom] = [quantile(ys, 0.004), quantile(ys, 0.996)];
    const box = { width: right - left + 1, height: bottom - top + 1 };
    if (best && box.width * box.height >= best.width * best.height) continue;
    const centre = rotate((left + right + 1) / 2, (top + bottom + 1) / 2, angle);
    best = { ...box, cx: centre.x, cy: centre.y, angle };
  }
  if (!best) return null;

  const share = (best.width * best.height) / (width * height);
  const filled = points.length / (best.width * best.height);
  if (share > 0.94 || filled < 0.55) return null;
  // A card photographed on its side.
  if (best.width > best.height * 1.2) {
    return { ...best, width: best.height, height: best.width, angle: best.angle + Math.PI / 2 };
  }
  return best;
}

function quantile(values: readonly number[], share: number): number {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))] ?? 0;
}

/** Pixel indexes of the largest connected patch, with small holes of the artwork ignored. */
function largestPatch(mask: Uint8Array, width: number, height: number): number[] {
  const seen = new Uint8Array(mask.length);
  let largest: number[] = [];
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || seen[start]) continue;
    const patch = [start];
    seen[start] = 1;
    for (let next = 0; next < patch.length; next++) {
      const index = patch[next]!;
      const x = index % width;
      const y = Math.floor(index / width);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const nx = x + dx;
        const ny = y + dy;
        const neighbour = ny * width + nx;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        if (!mask[neighbour] || seen[neighbour]) continue;
        seen[neighbour] = 1;
        patch.push(neighbour);
      }
    }
    if (patch.length > largest.length) largest = patch;
  }
  return largest;
}
