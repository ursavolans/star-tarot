import { describe, expect, test } from "bun:test";
import { strFromU8, unzipSync } from "fflate";
import { createFastBackupZip, parseFastBackupZip } from "./backup.ts";
import type { FastBackupPayload } from "./types.ts";

describe("Fast Journal Backup (.zip + Obsidian .md, TS-05)", () => {
  test("creates valid zip with data.json and Obsidian markdown, and round-trips cleanly", () => {
    const payload: FastBackupPayload = {
      schemaVersion: 1,
      exportedAt: "2026-12-27T18:00:00.000Z",
      app: "tarot-learn",
      settings: {
        locale: "ru",
        theme: "paper",
        reversedEnabled: true,
        showClassicalHint: true,
        activeDeckId: "waite-smith-1909",
        lastBackupAt: "2026-12-27T18:00:00.000Z",
        dismissedInstallTip: false,
      },
      draws: [
        {
          id: "draw-1",
          createdAt: "2026-12-27T09:14:00.000Z",
          deckId: "waite-smith-1909",
          cardId: "major_09_hermit",
          orientation: "upright",
          question: "Where to hold focus?",
          lens: "choice",
          firstThought: "Quiet pause before acting.",
          outcomeText: "Canceled two meetings and finished the outline.",
          outcomeUpdatedAt: "2026-12-27T20:00:00.000Z",
          isAnchor: true,
          source: "table",
          hasPhoto: false,
        },
      ],
      personalMeanings: [
        {
          id: "pm-1",
          cardId: "major_09_hermit",
          text: "Small lantern lights one honest step.",
          createdAt: "2026-12-27T09:20:00.000Z",
        },
      ],
    };

    const zipBytes = createFastBackupZip(payload, { includeObsidianMarkdown: true });
    const unpacked = unzipSync(zipBytes);
    const paths = Object.keys(unpacked);

    expect(paths).toContain("data.json");
    expect(paths.some((p) => p.startsWith("obsidian/journal/2026-12-27-major_09_hermit"))).toBe(
      true,
    );
    expect(paths).toContain("obsidian/cards/major_09_hermit.md");

    const cardMd = strFromU8(unpacked["obsidian/cards/major_09_hermit.md"]!);
    expect(cardMd).toContain("Small lantern lights one honest step.");

    const restored = parseFastBackupZip(zipBytes);
    expect(restored).toEqual(payload);
  });
});
