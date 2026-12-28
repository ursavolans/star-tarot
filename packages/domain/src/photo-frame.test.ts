import { describe, expect, test } from "bun:test";
import {
  clampFraming,
  coverFraming,
  coverScale,
  findCard,
  framingForBox,
  turnBy,
  zoomTo,
  type Framing,
  type Size,
} from "./photo-frame.ts";

const RATIO = 1.7;

/** Every frame corner, expressed in photo pixels. */
function cornersInPhoto(framing: Framing, photo: Size, ratio: number) {
  return [-0.5, 0.5].flatMap((fx) =>
    [-ratio / 2, ratio / 2].map((fy) => {
      const dx = fx - framing.x;
      const dy = fy - framing.y;
      const cos = Math.cos(-framing.angle);
      const sin = Math.sin(-framing.angle);
      return {
        x: (dx * cos - dy * sin) / framing.scale + photo.width / 2,
        y: (dx * sin + dy * cos) / framing.scale + photo.height / 2,
      };
    }),
  );
}

function expectFilled(framing: Framing, photo: Size, ratio: number) {
  for (const { x, y } of cornersInPhoto(framing, photo, ratio)) {
    expect(x).toBeGreaterThan(-0.01);
    expect(y).toBeGreaterThan(-0.01);
    expect(x).toBeLessThan(photo.width + 0.01);
    expect(y).toBeLessThan(photo.height + 0.01);
  }
}

/** A table with a turned card on it, painted pixel by pixel. */
function paint(width: number, height: number, card: Size & { angle: number }, grain = 0) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - width / 2;
      const dy = y - height / 2;
      const u = dx * Math.cos(-card.angle) - dy * Math.sin(-card.angle);
      const v = dx * Math.sin(-card.angle) + dy * Math.cos(-card.angle);
      const onCard = Math.abs(u) < card.width / 2 && Math.abs(v) < card.height / 2;
      const noise = ((x * 7 + y * 13) % 11) * grain;
      const colour = onCard ? [230, 200, 90] : [92 + noise, 70 + noise, 58 + noise];
      pixels.set([...colour, 255], (y * width + x) * 4);
    }
  }
  return pixels;
}

describe("Photo in a card frame (FR-06.9)", () => {
  test("never leaves an empty corner, whatever the gesture", () => {
    const photo = { width: 3000, height: 4000 };
    for (const angle of [0, 0.2, -0.7, Math.PI / 2, 3]) {
      for (const [x, y, scale] of [
        [0, 0, 0],
        [9, -9, 0.0001],
        [-3, 4, 1],
      ] as const) {
        expectFilled(clampFraming({ x, y, scale, angle }, photo, RATIO), photo, RATIO);
      }
    }
  });

  test("starts with the whole width or height of the photo", () => {
    const framing = coverFraming({ width: 1000, height: 4000 }, RATIO);
    expect(framing.scale).toBeCloseTo(1 / 1000);
    expect(coverScale({ width: 4000, height: 1700 }, RATIO, 0)).toBeCloseTo(RATIO / 1700);
  });

  test("zoom and turn keep the spot under the frame centre", () => {
    const photo = { width: 3000, height: 4000 };
    const start = clampFraming({ x: 0.2, y: -0.1, scale: 0.001, angle: 0 }, photo, RATIO);
    const centre = (framing: Framing) => {
      const corners = cornersInPhoto(framing, photo, RATIO);
      return {
        x: corners.reduce((sum, corner) => sum + corner.x, 0) / 4,
        y: corners.reduce((sum, corner) => sum + corner.y, 0) / 4,
      };
    };
    for (const next of [zoomTo(start, 0.002), turnBy(start, 0.4)]) {
      expect(centre(next).x).toBeCloseTo(centre(start).x, 3);
      expect(centre(next).y).toBeCloseTo(centre(start).y, 3);
    }
  });

  test("finds a tilted card on a table and straightens it", () => {
    const angle = (6 * Math.PI) / 180;
    const pixels = paint(150, 200, { width: 80, height: 136, angle }, 2);
    const box = findCard(pixels, 150, 200)!;
    expect(box.width).toBeWithin(77, 84);
    expect(box.height).toBeWithin(132, 141);
    expect(box.angle).toBeCloseTo(angle, 1);

    const framing = framingForBox(box, { width: 150, height: 200 }, RATIO);
    expect(framing.angle).toBeCloseTo(-angle, 1);
    expect(framing.scale).toBeCloseTo(1 / 80, 3);
  });

  test("turns a card that lies on its side", () => {
    const pixels = paint(200, 150, { width: 136, height: 80, angle: 0 });
    const box = findCard(pixels, 200, 150)!;
    expect(box.height).toBeGreaterThan(box.width);
    expect(Math.abs(box.angle)).toBeCloseTo(Math.PI / 2, 1);
  });

  test("gives up on a photo without a clear card", () => {
    expect(findCard(paint(150, 200, { width: 0, height: 0, angle: 0 }), 150, 200)).toBeNull();
    expect(findCard(paint(150, 200, { width: 400, height: 400, angle: 0 }), 150, 200)).toBeNull();
  });
});
