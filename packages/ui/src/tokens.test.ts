import { describe, expect, test } from "bun:test";

/* The look may change; reading comfort may not (DS-19, Q-03). Every theme in tokens.css has to
 * pass this file, so a new visual language is checked before anyone sees it on a phone. */

const css = await Bun.file(new URL("./styles/tokens.css", import.meta.url)).text();

type Theme = Record<string, string>;
type Rgb = [number, number, number];

function readThemes(source: string): Record<string, Theme> {
  const themes: Record<string, Theme> = {};
  for (const [, selector, body] of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const name = selector!.match(/data-theme="([^"]+)"/)?.[1];
    if (!name) continue;
    const declarations = body!.matchAll(/(--[\w-]+):\s*([^;]+);/g);
    themes[name] = Object.fromEntries([...declarations].map(([, key, value]) => [key, value]));
  }
  return themes;
}

/** Reads `#rrggbb` and `rgba()`, and lays a translucent color over its backdrop. */
function toRgb(color: string, backdrop: Rgb = [255, 255, 255]): Rgb {
  const hex = color.trim().match(/^#([0-9a-f]{6})$/i)?.[1];
  if (hex) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
  const parts = color
    .match(/^rgba?\(([^)]+)\)$/)?.[1]
    ?.split(",")
    .map(Number);
  if (!parts) throw new Error(`Unsupported color: ${color}`);
  const alpha = parts[3] ?? 1;
  return backdrop.map((channel, i) => parts[i]! * alpha + channel * (1 - alpha)) as Rgb;
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((value) => {
    const share = value / 255;
    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminance(a), luminance(b)].toSorted((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
}

const PAGE_SURFACES = ["--surface-canvas", "--surface-mat"];

/** Text tokens and every surface they appear on. */
const PAIRS: [text: string, surfaces: string[]][] = [
  ["--ink-primary", [...PAGE_SURFACES, "--segment-thumb", "--surface-nav"]],
  ["--ink-secondary", [...PAGE_SURFACES, "--segment-track"]],
  ["--ink-muted", [...PAGE_SURFACES, "--surface-nav"]],
  ["--ink-on-accent", ["--accent-primary"]],
  ["--accent-gold-ink", [...PAGE_SURFACES, "--accent-gold-surface"]],
  ["--capsule-lav-ink", [...PAGE_SURFACES, "--capsule-lav-bg"]],
  ["--capsule-lav-placeholder", ["--capsule-lav-bg"]],
];

const themes = readThemes(css);

describe("Every theme stays readable (DS-19, Q-03)", () => {
  test("finds the themes", () => {
    expect(Object.keys(themes)).toEqual(expect.arrayContaining(["paper", "cosmos"]));
  });

  for (const [name, overrides] of Object.entries(themes)) {
    // The first theme also holds the shared defaults.
    const theme = { ...themes.paper, ...overrides };
    const canvas = toRgb(theme["--surface-canvas"]!);

    for (const [text, surfaces] of PAIRS) {
      test(`${name}: ${text}`, () => {
        for (const surface of surfaces) {
          const backdrop = toRgb(theme[surface]!, canvas);
          expect(contrast(toRgb(theme[text]!, backdrop), backdrop)).toBeGreaterThanOrEqual(4.5);
        }
      });
    }

    test(`${name}: headings and captions over the sky`, () => {
      const stops = theme["--sky-gradient"]!.match(/#[0-9a-f]{6}/gi) ?? [];
      for (const stop of [theme["--sky-top"]!, ...stops]) {
        expect(contrast(toRgb(theme["--ink-secondary"]!), toRgb(stop))).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});
