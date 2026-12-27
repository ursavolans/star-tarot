import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { getCardById } from "./cards.ts";
import { FastBackupPayloadSchema, type FastBackupPayload } from "./types.ts";

/**
 * Renders Obsidian-friendly Markdown exports of draws and personal meanings (FR-06.4, TS-05).
 */
export function renderObsidianMarkdownFiles(payload: FastBackupPayload): Record<string, string> {
  const files: Record<string, string> = {};
  const locale = payload.settings.locale;

  for (const draw of payload.draws) {
    const card = getCardById(draw.cardId);
    const cardName = card ? card.name[locale] : draw.cardId;
    const dateDay = draw.createdAt.slice(0, 10);
    const safeId = draw.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 10);
    const arrow = draw.orientation === "reversed" ? "↓" : "↑";
    const lines = [
      "---",
      `date: ${draw.createdAt}`,
      `card_id: ${draw.cardId}`,
      `card: "${cardName}"`,
      `orientation: ${draw.orientation}`,
      `anchor: ${draw.isAnchor}`,
      ...(draw.lens ? [`lens: ${draw.lens}`] : []),
      "---",
      "",
      `# ${dateDay} — ${cardName} ${arrow}`,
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
    const card = getCardById(cardId);
    const title = card ? `${card.name.ru} / ${card.name.en}` : cardId;
    const lines = [`# ${title}`, "", "## My meanings", "", ...notes.map((n) => `- ${n}`), ""];
    files[`obsidian/cards/${cardId}.md`] = lines.join("\n");
  }

  return files;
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

/**
 * Extracts and validates `data.json` from a backup `.zip` archive (FR-06.4, X-04).
 */
export function parseFastBackupZip(bytes: Uint8Array): FastBackupPayload {
  const unpacked = unzipSync(bytes);
  const dataFile = unpacked["data.json"];
  if (!dataFile) {
    throw new Error("Backup archive is missing data.json");
  }
  const parsed: unknown = JSON.parse(strFromU8(dataFile));
  return FastBackupPayloadSchema.parse(parsed);
}
