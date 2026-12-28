import { createFastBackupZip, writeMediaArchive } from "@tarot-learn/domain";
import { db, exportBackupPayload, updateAppSettings } from "./db/tarot-db.ts";

/** Saves the journal, or the journal with every deck photo, as one archive (FR-06.4). */
export async function downloadBackup(scope: "journal" | "media" = "journal"): Promise<void> {
  const payload = await exportBackupPayload(scope);
  const parts: BlobPart[] = [];
  if (scope === "media") {
    await writeMediaArchive(
      payload,
      (imageId) => db.deckImages.get(imageId),
      (chunk) => parts.push(chunk as BlobPart),
    );
  } else {
    parts.push(createFastBackupZip(payload) as BlobPart);
  }
  const url = URL.createObjectURL(new Blob(parts, { type: "application/zip" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `tarot-learn-${scope === "media" ? "full" : "backup"}-${payload.exportedAt.slice(0, 10)}.zip`;
  link.click();
  const { lastBackupAt, lastMediaBackupAt } = payload.settings;
  await updateAppSettings({ lastBackupAt, lastMediaBackupAt });
  // Safari starts the download after this call returns, so the link must live a little longer.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
