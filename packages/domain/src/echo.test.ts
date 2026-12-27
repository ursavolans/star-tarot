import { describe, expect, test } from "bun:test";
import { computeCardRhythm, computeColdStartEchoes, computeEchoFlash } from "./echo.ts";
import type { DrawEntry } from "./types.ts";

function makeDraw(
  partial: Partial<DrawEntry> & { id: string; createdAt: string; cardId: string },
): DrawEntry {
  return {
    deckId: "waite-smith-1909",
    orientation: "upright",
    question: "",
    lens: null,
    firstThought: "Thought",
    outcomeText: "",
    outcomeUpdatedAt: null,
    isAnchor: false,
    source: "table",
    hasPhoto: false,
    ...partial,
  };
}

describe("Echo engine (FR-02, AC-09)", () => {
  test("caps Echo Flash to at most 3 high-signal prior draws even with 15 entries", () => {
    const draws: DrawEntry[] = [];
    for (let i = 1; i <= 15; i++) {
      const day = String(i).padStart(2, "0");
      draws.push(
        makeDraw({
          id: `d-${i}`,
          createdAt: `2026-12-${day}T09:00:00.000Z`,
          cardId: "major_09_hermit",
          lens: i === 4 ? "choice" : i === 15 ? "choice" : "resource",
          isAnchor: i === 7,
          orientation: i >= 13 ? "reversed" : "upright",
        }),
      );
    }

    const flash = computeEchoFlash("major_09_hermit", draws, {
      excludeDrawId: "d-15",
      currentLens: "choice",
      nowIso: "2026-12-15T12:00:00.000Z",
    });

    expect(flash.totalCount).toBe(15);
    expect(flash.thisMonthCount).toBe(15);
    expect(flash.consecutiveReversed).toBe(3);
    expect(flash.showDistillNudge).toBe(true);
    expect(flash.items).toHaveLength(3);
    expect(flash.items.map((item) => item.entry.id)).toEqual(["d-14", "d-7", "d-4"]);
    expect(flash.items.map((item) => item.reason)).toEqual(["latest", "anchor", "same-lens"]);
  });

  test("detects cold-start suit and consecutive number echoes before exact repeats", () => {
    const draws: DrawEntry[] = [
      makeDraw({ id: "a", createdAt: "2026-12-27T09:00:00.000Z", cardId: "swords_05" }),
      makeDraw({ id: "b", createdAt: "2026-12-26T09:00:00.000Z", cardId: "cups_05" }),
      makeDraw({ id: "c", createdAt: "2026-12-25T09:00:00.000Z", cardId: "swords_02" }),
    ];

    const chips = computeColdStartEchoes(draws, "2026-12-27T12:00:00.000Z");
    expect(chips.some((c) => c.kind === "suit-echo")).toBe(true);
    expect(chips.some((c) => c.kind === "number-echo")).toBe(true);
    expect(chips.some((c) => c.kind === "open-outcome")).toBe(true);
  });

  test("computes card rhythm summary accurately", () => {
    const draws: DrawEntry[] = [
      makeDraw({
        id: "1",
        createdAt: "2026-12-20T09:00:00.000Z",
        cardId: "major_17_star",
        isAnchor: true,
      }),
      makeDraw({
        id: "2",
        createdAt: "2026-11-10T09:00:00.000Z",
        cardId: "major_17_star",
        orientation: "reversed",
      }),
    ];
    const rhythm = computeCardRhythm("major_17_star", draws, "2026-12-27T10:00:00.000Z");
    expect(rhythm.total).toBe(2);
    expect(rhythm.thisMonth).toBe(1);
    expect(rhythm.reversedCount).toBe(1);
    expect(rhythm.anchorCount).toBe(1);
  });
});
