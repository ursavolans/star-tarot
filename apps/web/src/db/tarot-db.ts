import {
  AppSettingsSchema,
  type AppSettings,
  type DrawEntry,
  type FastBackupPayload,
  type PersonalMeaning,
} from "@tarot-learn/domain";
import Dexie, { type EntityTable } from "dexie";

interface SettingsRow {
  key: "app";
  value: AppSettings;
}

class TarotLearnDB extends Dexie {
  draws!: EntityTable<DrawEntry, "id">;
  personalMeanings!: EntityTable<PersonalMeaning, "id">;
  settings!: EntityTable<SettingsRow, "key">;

  constructor() {
    super("tarot-learn-db");
    this.version(1).stores({
      draws: "id, createdAt, cardId, deckId, isAnchor, orientation",
      personalMeanings: "id, cardId, createdAt",
      settings: "key",
    });
  }
}

export const db = new TarotLearnDB();

export const DEFAULT_SETTINGS: AppSettings = AppSettingsSchema.parse({});

export async function getAppSettings(): Promise<AppSettings> {
  const row = await db.settings.get("app");
  if (!row) return DEFAULT_SETTINGS;
  return AppSettingsSchema.parse(row.value);
}

export async function updateAppSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getAppSettings();
  const next = AppSettingsSchema.parse({ ...current, ...patch });
  await db.settings.put({ key: "app", value: next });
  return next;
}

export async function exportFastBackupPayload(): Promise<FastBackupPayload> {
  const [settings, draws, personalMeanings] = await Promise.all([
    getAppSettings(),
    db.draws.orderBy("createdAt").reverse().toArray(),
    db.personalMeanings.orderBy("createdAt").reverse().toArray(),
  ]);

  const now = new Date().toISOString();
  const updatedSettings = await updateAppSettings({ lastBackupAt: now });

  return {
    schemaVersion: 1,
    exportedAt: now,
    app: "tarot-learn",
    settings: updatedSettings ?? settings,
    draws,
    personalMeanings,
  };
}

export async function restoreFastBackupPayload(payload: FastBackupPayload): Promise<void> {
  await db.transaction("rw", db.draws, db.personalMeanings, db.settings, async () => {
    await db.draws.clear();
    await db.personalMeanings.clear();
    if (payload.draws.length > 0) {
      await db.draws.bulkPut(payload.draws);
    }
    if (payload.personalMeanings.length > 0) {
      await db.personalMeanings.bulkPut(payload.personalMeanings);
    }
    await db.settings.put({ key: "app", value: payload.settings });
  });
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage && typeof navigator.storage.persist === "function") {
      return await navigator.storage.persist();
    }
  } catch {
    return false;
  }
  return false;
}

export function isStandalonePwa(): boolean {
  if (typeof window === "undefined") return true;
  const standaloneMedia = window.matchMedia?.("(display-mode: standalone)").matches ?? false;
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return standaloneMedia || iosStandalone;
}
