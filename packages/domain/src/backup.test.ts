import { describe, expect, test } from "bun:test";
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import {
  createFastBackupZip,
  parseBackupZip,
  shouldRemindBackup,
  writeMediaArchive,
  type StoredImage,
} from "./backup.ts";
import { AppSettingsSchema, FastBackupPayloadSchema, type FastBackupPayload } from "./types.ts";

describe("Fast Journal Backup (.zip + Obsidian .md, TS-05)", () => {
  test("creates valid zip with data.json and Obsidian markdown, and round-trips cleanly", () => {
    const payload: FastBackupPayload = {
      schemaVersion: 1,
      exportedAt: "2026-12-27T18:00:00.000Z",
      app: "tarot-learn",
      settings: {
        locale: "ru",
        theme: "paper",
        backgroundDepth: true,
        shimmerMode: "together",
        reversedEnabled: true,
        mixDecks: false,
        showClassicalHint: true,
        activeDeckId: "waite-smith-1909",
        lastBackupAt: "2026-12-27T18:00:00.000Z",
        lastMediaBackupAt: null,
        dismissedInstallTip: false,
        deskComicId: null,
        backupSnoozedAt: null,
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
          companion: null,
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
      comics: [
        {
          id: "comic-1",
          createdAt: "2026-12-27T10:00:00.000Z",
          deckId: "waite-smith-1909",
          cards: [
            { cardId: "major_09_hermit", orientation: "upright" },
            { cardId: "major_18_moon", orientation: "reversed" },
          ],
          connectors: ["but"],
          question: "What helps me finish?",
          roles: "free",
          story: "The lamp goes out, and the road stays.",
          outcomeText: "Finished a week later.",
          outcomeUpdatedAt: "2026-12-28T12:00:00.000Z",
        },
      ],
      shelves: [
        {
          id: "shelf-1",
          name: "Quiet anchor",
          cardIds: ["major_09_hermit"],
          createdAt: "2026-12-27T10:05:00.000Z",
        },
      ],
      symbolPins: [
        {
          id: "pin-1",
          deckId: "waite-smith-1909",
          cardId: "major_09_hermit",
          symbolId: "symbol-1",
          x: 0.44,
          y: 0.5,
          radiusSize: "m",
          note: "Taller than its owner.",
          createdAt: "2026-12-27T10:10:00.000Z",
        },
      ],
      customSymbols: [
        {
          id: "symbol-1",
          name: { ru: "Посох", en: "Staff" },
          createdAt: "2026-12-27T10:10:00.000Z",
        },
      ],
      decks: [],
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

    expect(strFromU8(unpacked["obsidian/symbols.md"]!)).toContain("**Посох**, Отшельник");
    expect(strFromU8(unpacked["obsidian/shelves.md"]!)).toContain("## Quiet anchor");
    expect(paths.some((p) => p.startsWith("obsidian/comics/2026-12-27-"))).toBe(true);

    const restored = parseBackupZip(zipBytes).payload;
    expect(restored).toEqual(payload);
  });

  test("keeps a cleared Desk apart from a Desk that was never set (DS-04)", () => {
    for (const deskDrawId of ["draw-1", null, undefined]) {
      const zip = createFastBackupZip({
        schemaVersion: 1,
        exportedAt: "2026-12-28T18:00:00.000Z",
        app: "tarot-learn",
        settings: AppSettingsSchema.parse({ deskDrawId }),
        draws: [],
        personalMeanings: [],
        comics: [],
        shelves: [],
        symbolPins: [],
        customSymbols: [],
        decks: [],
      });
      expect(parseBackupZip(zip).payload.settings.deskDrawId).toBe(deskDrawId);
    }
  });

  test("reads a backup made before comics, shelves, and symbols existed", () => {
    const old = {
      schemaVersion: 1,
      exportedAt: "2026-12-27T18:00:00.000Z",
      app: "tarot-learn",
      settings: { locale: "en" },
      draws: [],
      personalMeanings: [],
    };
    const zip = zipSync({ "data.json": strToU8(JSON.stringify(old)) });
    const restored = parseBackupZip(zip).payload;
    expect(restored.comics).toEqual([]);
    expect(restored.shelves).toEqual([]);
    expect(restored.symbolPins).toEqual([]);
    expect(restored.decks).toEqual([]);
    expect(restored.settings.backgroundDepth).toBe(true);
    expect(restored.settings.shimmerMode).toBe("together");
  });

  test("carries deck photos in the media archive and leaves them out of the journal backup", async () => {
    const photo: StoredImage = {
      id: "img-1",
      type: "image/jpeg",
      bytes: Uint8Array.from({ length: 5000 }, (_, i) => (i * 37) % 251),
    };
    const payload = FastBackupPayloadSchema.parse({
      schemaVersion: 1,
      exportedAt: "2026-12-28T18:00:00.000Z",
      app: "tarot-learn",
      settings: {},
      draws: [
        {
          id: "draw-1",
          createdAt: "2026-12-28T09:00:00.000Z",
          deckId: "deck-1",
          cardId: "swords_11",
          companion: { deckId: "petit-lenormand-1895", cardId: "lenormand_19_tower" },
        },
      ],
      personalMeanings: [],
      decks: [
        {
          id: "deck-1",
          name: "Moon garden",
          createdAt: "2026-12-28T08:00:00.000Z",
          images: {
            swords_11: { id: "img-1", size: 5000 },
            cups_01: { id: "img-lost", size: 10 },
          },
          translation: {
            suits: { swords: { en: "Moths", ruNom: "Мотыльки", ruGen: "Мотыльков" } },
          },
          extraCards: [{ id: "extra-1", name: "Лунная кошка" }],
        },
      ],
    });

    const chunks: Uint8Array[] = [];
    await writeMediaArchive(
      payload,
      (id) => Promise.resolve(id === photo.id ? photo : undefined),
      (chunk) => chunks.push(chunk),
    );
    const archive = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
    chunks.reduce((at, chunk) => (archive.set(chunk, at), at + chunk.length), 0);

    const restored = parseBackupZip(archive);
    expect(restored.payload).toEqual(payload);
    // A photo missing on the device does not break the archive.
    expect(restored.images).toEqual([photo]);

    const journal = unzipSync(archive);
    const entry = Object.keys(journal).find((path) => path.startsWith("obsidian/journal/"))!;
    expect(strFromU8(journal[entry]!)).toContain('card: "Паж Мотыльков"');
    expect(strFromU8(journal[entry]!)).toContain('deck: "Moon garden"');
    expect(strFromU8(journal[entry]!)).toContain('added_card: "Башня"');
    expect(strFromU8(journal[entry]!)).toContain('added_deck: "Малая Ленорман"');

    const fast = parseBackupZip(createFastBackupZip(payload));
    expect(fast.payload.decks).toEqual(payload.decks);
    expect(fast.images).toEqual([]);
  });

  test("reminds about a backup once a month and only when something is unsaved (FR-06.4)", () => {
    const now = new Date("2026-12-28T12:00:00.000Z");
    const recent = { createdAt: "2026-12-20T09:00:00.000Z" };
    const old = { createdAt: "2026-11-01T09:00:00.000Z" };
    const never = { lastBackupAt: null, backupSnoozedAt: null };

    expect(shouldRemindBackup([], never, now)).toBe(false);
    expect(shouldRemindBackup([recent], never, now)).toBe(false);
    expect(shouldRemindBackup([recent, old], never, now)).toBe(true);
    expect(
      shouldRemindBackup([old], { ...never, backupSnoozedAt: "2026-12-10T09:00:00.000Z" }, now),
    ).toBe(false);

    const longAgo = { ...never, lastBackupAt: "2026-11-10T09:00:00.000Z" };
    expect(shouldRemindBackup([old], longAgo, now)).toBe(false);
    expect(shouldRemindBackup([recent, old], longAgo, now)).toBe(true);
  });
});
