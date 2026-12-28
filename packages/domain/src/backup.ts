import { strFromU8, strToU8, unzipSync, Zip, ZipDeflate, ZipPassThrough, zipSync } from "fflate";
import { nameCard } from "./decks.ts";
import { LIBRARY_DECKS } from "./library.ts";
import { STARTER_SYMBOLS } from "./symbols.ts";
import { getCard } from "./systems.ts";
import {
  FastBackupPayloadSchema,
  type AppSettings,
  type Deck,
  type FastBackupPayload,
} from "./types.ts";

/**
 * Renders Obsidian-friendly Markdown exports of draws and personal meanings (FR-06.4, TS-05).
 */
export function renderObsidianMarkdownFiles(payload: FastBackupPayload): Record<string, string> {
  const files: Record<string, string> = {};
  const locale = payload.settings.locale;
  const libraryDecks = LIBRARY_DECKS.map((deck) => ({ ...deck, name: deck.title[locale] }));
  const decks = new Map([...libraryDecks, ...payload.decks].map((deck) => [deck.id, deck]));
  /** The name printed on the deck of the entry. Without a deck, any deck that knows the card. */
  const cardTitle = (cardId: string, deckId?: string) =>
    [decks.get(deckId ?? "") ?? [], ...decks.values()]
      .flat()
      .map((deck) => nameCard(cardId, locale, deck)?.title)
      .find(Boolean) ?? cardId;

  for (const draw of payload.draws) {
    const cardName = cardTitle(draw.cardId, draw.deckId);
    const deckName = decks.get(draw.deckId)?.name;
    const added = draw.companion && cardTitle(draw.companion.cardId, draw.companion.deckId);
    const addedDeck = draw.companion && decks.get(draw.companion.deckId)?.name;
    const dateDay = draw.createdAt.slice(0, 10);
    const safeId = safeFileId(draw.id);
    const arrow = draw.orientation === "reversed" ? "↓" : "↑";
    const lines = [
      "---",
      `date: ${draw.createdAt}`,
      `card_id: ${draw.cardId}`,
      `card: ${JSON.stringify(cardName)}`,
      ...(deckName ? [`deck: ${JSON.stringify(deckName)}`] : []),
      ...(added ? [`added_card: ${JSON.stringify(added)}`] : []),
      ...(addedDeck ? [`added_deck: ${JSON.stringify(addedDeck)}`] : []),
      `orientation: ${draw.orientation}`,
      `anchor: ${draw.isAnchor}`,
      ...(draw.lens ? [`lens: ${draw.lens}`] : []),
      "---",
      "",
      `# ${dateDay} — ${cardName} ${arrow}${added ? ` + ${added}` : ""}`,
      "",
      ...(draw.question ? [`**Question:** ${draw.question}`, ""] : []),
      ...(draw.firstThought ? ["## First thought", "", draw.firstThought, ""] : []),
      ...(draw.outcomeText ? ["## How it played out", "", draw.outcomeText, ""] : []),
    ];
    files[`obsidian/journal/${dateDay}-${draw.cardId}-${safeId}.md`] = lines.join("\n");
  }

  const meaningsByCard = new Map<string, string[]>();
  for (const m of payload.personalMeanings) {
    const list = meaningsByCard.get(m.cardId) ?? [];
    list.push(m.text);
    meaningsByCard.set(m.cardId, list);
  }

  for (const [cardId, notes] of meaningsByCard.entries()) {
    const card = getCard(cardId) ?? getCard(cardId, "lenormand");
    const title = card ? `${card.name.ru} / ${card.name.en}` : cardTitle(cardId);
    const lines = [`# ${title}`, "", "## My meanings", "", ...notes.map((n) => `- ${n}`), ""];
    files[`obsidian/cards/${cardId}.md`] = lines.join("\n");
  }

  for (const comic of payload.comics) {
    const day = comic.createdAt.slice(0, 10);
    const names = comic.cards.map(({ cardId, orientation, deckId }) => {
      const name = cardTitle(cardId, deckId ?? comic.deckId);
      return `${name} ${orientation === "reversed" ? "↓" : "↑"}`;
    });
    const sequence = names.map((name, i) =>
      i === 0 ? name : `*${comic.connectors[i - 1]}* ${name}`,
    );
    files[`obsidian/comics/${day}-${safeFileId(comic.id)}.md`] = [
      "---",
      `date: ${comic.createdAt}`,
      "---",
      "",
      `# ${day}: ${names.join(" + ")}`,
      "",
      ...(comic.question ? [`> ${comic.question}`, ""] : []),
      sequence.join(" → "),
      "",
      ...(comic.story ? [comic.story, ""] : []),
      ...(comic.outcomeText
        ? [
            locale === "ru" ? "## Чем обернулось" : "## How it played out",
            "",
            comic.outcomeText,
            "",
          ]
        : []),
    ].join("\n");
  }

  if (payload.shelves.length > 0) {
    files["obsidian/shelves.md"] = payload.shelves
      .flatMap((shelf) => [
        `## ${shelf.name}`,
        "",
        ...shelf.cardIds.map((cardId) => `- ${cardTitle(cardId)}`),
        "",
      ])
      .join("\n");
  }

  if (payload.symbolPins.length > 0) {
    const symbols = new Map(
      [...STARTER_SYMBOLS, ...payload.customSymbols].map((symbol) => [symbol.id, symbol.name]),
    );
    files["obsidian/symbols.md"] = [
      ...payload.symbolPins.map((pin) => {
        const symbol = symbols.get(pin.symbolId)?.[locale] ?? pin.symbolId;
        const card = cardTitle(pin.cardId, pin.deckId);
        return `- **${symbol}**, ${card}${pin.note ? `: ${pin.note}` : ""}`;
      }),
      "",
    ].join("\n");
  }

  return files;
}

function safeFileId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, "").slice(-10);
}

const REMINDER_DAYS = 30;

/** Gentle monthly reminder (FR-06.4): only when something unsaved is at least a month old. */
export function shouldRemindBackup(
  entries: readonly { createdAt: string }[],
  settings: Pick<AppSettings, "lastBackupAt" | "backupSnoozedAt">,
  now: Date = new Date(),
): boolean {
  const limit = new Date(now.getTime() - REMINDER_DAYS * 86_400_000).toISOString();
  if (settings.lastBackupAt && settings.lastBackupAt > limit) return false;
  if (settings.backupSnoozedAt && settings.backupSnoozedAt > limit) return false;
  return settings.lastBackupAt
    ? entries.some((entry) => entry.createdAt > settings.lastBackupAt!)
    : entries.some((entry) => entry.createdAt <= limit);
}

/**
 * Packages Fast Journal Backup (.zip) using low-memory `fflate` (FR-06.4, TS-05).
 */
export function createFastBackupZip(
  payload: FastBackupPayload,
  options: { includeObsidianMarkdown?: boolean } = {},
): Uint8Array {
  const validated = FastBackupPayloadSchema.parse(payload);
  const entries: Record<string, Uint8Array> = {
    "data.json": strToU8(JSON.stringify(validated, null, 2) + "\n"),
  };

  if (options.includeObsidianMarkdown ?? true) {
    const mdFiles = renderObsidianMarkdownFiles(validated);
    for (const [relPath, text] of Object.entries(mdFiles)) {
      entries[relPath] = strToU8(text);
    }
  }

  return zipSync(entries, { level: 6 });
}

/** One photo of the user's own deck, as it is kept on the device. */
export interface StoredImage {
  id: string;
  type: string;
  bytes: Uint8Array;
}

/** Folder that keeps the photos of one deck inside the archive. */
const deckFolder = (deck: Pick<Deck, "id">) => `decks/${deck.id}/`;

/**
 * Full Media Archive (FR-06.4, TS-05): the journal backup plus every deck photo. Photos are read
 * and written one at a time, so the archive is never held twice in memory.
 */
export async function writeMediaArchive(
  payload: FastBackupPayload,
  readImage: (imageId: string) => Promise<StoredImage | undefined>,
  onChunk: (chunk: Uint8Array) => void,
): Promise<void> {
  const validated = FastBackupPayloadSchema.parse(payload);
  let failure: Error | null = null;
  const zip = new Zip((error, chunk) => {
    if (error) failure = error;
    else onChunk(chunk);
  });
  const addText = (path: string, text: string) => {
    const file = new ZipDeflate(path, { level: 6 });
    zip.add(file);
    file.push(strToU8(text), true);
  };

  addText("data.json", `${JSON.stringify(validated, null, 2)}\n`);
  for (const [path, text] of Object.entries(renderObsidianMarkdownFiles(validated))) {
    addText(path, text);
  }
  for (const deck of validated.decks) {
    for (const [cardId, { id }] of Object.entries(deck.images)) {
      const image = await readImage(id);
      if (!image) continue;
      // Photos are compressed already, so they are stored as they are.
      const file = new ZipPassThrough(`${deckFolder(deck)}${cardId}.${image.type.split("/")[1]}`);
      zip.add(file);
      file.push(image.bytes, true);
    }
  }
  zip.end();
  if (failure) throw failure;
}

/** Reads either kind of archive (FR-06.4, X-04). A journal backup has no photos. */
export function parseBackupZip(bytes: Uint8Array): {
  payload: FastBackupPayload;
  images: StoredImage[];
} {
  const unpacked = unzipSync(bytes);
  const dataFile = unpacked["data.json"];
  if (!dataFile) {
    throw new Error("Backup archive is missing data.json");
  }
  const parsed: unknown = JSON.parse(strFromU8(dataFile));
  const payload = FastBackupPayloadSchema.parse(parsed);
  const images = payload.decks.flatMap((deck) =>
    Object.entries(deck.images).flatMap(([cardId, { id }]): StoredImage[] => {
      const prefix = `${deckFolder(deck)}${cardId}.`;
      const path = Object.keys(unpacked).find((candidate) => candidate.startsWith(prefix));
      return path
        ? [{ id, type: `image/${path.slice(prefix.length)}`, bytes: unpacked[path]! }]
        : [];
    }),
  );
  return { payload, images };
}
