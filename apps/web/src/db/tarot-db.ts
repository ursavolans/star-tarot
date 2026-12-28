import {
  AppSettingsSchema,
  DEFAULT_CONNECTOR,
  DeckSchema,
  DrawEntrySchema,
  STARTER_SYMBOLS,
  sortNewestFirst,
  type AppSettings,
  type Comic,
  type CustomSymbol,
  type Deck,
  type DeckSystem,
  type DrawEntry,
  type ExtraCard,
  type FastBackupPayload,
  type FocusLens,
  type Orientation,
  type PersonalMeaning,
  type Shelf,
  type StoredImage,
  type SymbolPin,
} from "@tarot-learn/domain";
import Dexie, { type EntityTable } from "dexie";
import { rememberImage } from "../deck-images.ts";
import { offerUndo } from "../undo.ts";

interface SettingsRow {
  key: "app";
  value: AppSettings;
}

class TarotLearnDB extends Dexie {
  draws!: EntityTable<DrawEntry, "id">;
  personalMeanings!: EntityTable<PersonalMeaning, "id">;
  settings!: EntityTable<SettingsRow, "key">;
  comics!: EntityTable<Comic, "id">;
  shelves!: EntityTable<Shelf, "id">;
  symbolPins!: EntityTable<SymbolPin, "id">;
  customSymbols!: EntityTable<CustomSymbol, "id">;
  decks!: EntityTable<Deck, "id">;
  deckImages!: EntityTable<StoredImage, "id">;

  constructor() {
    super("tarot-learn-db");
    this.version(1).stores({
      draws: "id, createdAt, cardId, deckId, isAnchor, orientation",
      personalMeanings: "id, cardId, createdAt",
      settings: "key",
    });
    // Adds tables only; existing records stay as they are.
    this.version(2).stores({
      comics: "id, createdAt",
      shelves: "id, createdAt",
      symbolPins: "id, createdAt, symbolId, [deckId+cardId]",
      customSymbols: "id, createdAt",
    });
    this.version(3).stores({ decks: "id, createdAt", deckImages: "id" });
    // No new tables: old records get the fields of card systems and mixed decks (FR-08).
    this.version(4).upgrade(async (tx) => {
      await tx
        .table<Deck>("decks")
        .toCollection()
        .modify((deck, ref) => {
          ref.value = DeckSchema.parse(deck);
        });
      await tx
        .table<DrawEntry>("draws")
        .toCollection()
        .modify((draw, ref) => {
          ref.value = DrawEntrySchema.parse(draw);
        });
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

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Saves a new draw and rests it on the Desk (DS-04). */
export async function createDraw(input: {
  cardId: string;
  deckId: string;
  source: DrawEntry["source"];
  orientation?: Orientation;
  question?: string;
  lens?: FocusLens | null;
}): Promise<DrawEntry> {
  const entry: DrawEntry = {
    id: makeId("draw"),
    createdAt: new Date().toISOString(),
    deckId: input.deckId,
    cardId: input.cardId,
    orientation: input.orientation ?? "upright",
    question: input.question?.trim() ?? "",
    lens: input.lens ?? null,
    firstThought: "",
    outcomeText: "",
    outcomeUpdatedAt: null,
    isAnchor: false,
    source: input.source,
    hasPhoto: false,
    companion: null,
  };
  await db.draws.put(entry);
  await updateAppSettings({ deskDrawId: entry.id });
  return entry;
}

export async function addPersonalMeaning(cardId: string, text: string): Promise<void> {
  await db.personalMeanings.put({
    id: makeId("pm"),
    cardId,
    text,
    createdAt: new Date().toISOString(),
  });
}

export async function createComic(
  input: Pick<Comic, "deckId" | "cards" | "question" | "roles">,
): Promise<Comic> {
  const comic: Comic = {
    id: makeId("comic"),
    createdAt: new Date().toISOString(),
    ...input,
    question: input.question.trim(),
    connectors: input.cards.slice(1).map(() => DEFAULT_CONNECTOR),
    story: "",
    outcomeText: "",
    outcomeUpdatedAt: null,
  };
  await db.comics.put(comic);
  await updateAppSettings({ deskComicId: comic.id });
  return comic;
}

export async function createShelf(name: string, cardIds: string[] = []): Promise<Shelf> {
  const shelf: Shelf = { id: makeId("shelf"), name, cardIds, createdAt: new Date().toISOString() };
  await db.shelves.put(shelf);
  return shelf;
}

/** A new deck goes straight to the Desk: that is what the user is holding (FR-06.9). */
export async function createDeck(name: string, system: DeckSystem): Promise<Deck> {
  const createdAt = new Date().toISOString();
  const deck = DeckSchema.parse({ id: makeId("deck"), name, system, createdAt });
  await db.decks.put(deck);
  await updateAppSettings({ activeDeckId: deck.id });
  return deck;
}

/** Changes the stored record itself, so two quick edits cannot overwrite each other. */
export async function patchDeck(deckId: string, change: (deck: Deck) => Deck): Promise<void> {
  await db.transaction("rw", db.decks, async () => {
    const deck = await db.decks.get(deckId);
    if (deck) await db.decks.put(change(deck));
  });
}

/** Puts a photo into a card's place, or takes it away. The old photo waits for the undo. */
export async function setCardPhoto(
  deckId: string,
  cardId: string,
  photo: Omit<StoredImage, "id"> | null,
  undoMessage?: string,
): Promise<void> {
  const next = photo && { ...photo, id: makeId("img") };
  if (next) rememberImage(next);
  let previous: StoredImage | undefined;
  await db.transaction("rw", db.decks, db.deckImages, async () => {
    const deck = await db.decks.get(deckId);
    if (!deck) return;
    const { [cardId]: old, ...others } = deck.images;
    if (old) {
      previous = await db.deckImages.get(old.id);
      await db.deckImages.delete(old.id);
    }
    if (next) await db.deckImages.put(next);
    const images = next
      ? { ...others, [cardId]: { id: next.id, size: next.bytes.byteLength } }
      : others;
    await db.decks.put({ ...deck, images });
  });
  if (previous && undoMessage) {
    const { type, bytes } = previous;
    offerUndo(undoMessage, () => setCardPhoto(deckId, cardId, { type, bytes }));
  }
}

export async function addExtraCard(deckId: string, name: string): Promise<string> {
  const id = makeId("extra");
  await patchDeck(deckId, (deck) => ({
    ...deck,
    extraCards: [...deck.extraCards, { id, name, text: "" }],
  }));
  return id;
}

/** Changes the name or the guidebook text of a card that only this deck knows. */
export function patchExtraCard(
  deckId: string,
  cardId: string,
  patch: Partial<Pick<ExtraCard, "name" | "text">>,
): Promise<void> {
  return patchDeck(deckId, (deck) => ({
    ...deck,
    extraCards: deck.extraCards.map((card) => (card.id === cardId ? { ...card, ...patch } : card)),
  }));
}

/** One extra card, with its photo, details and places on shelves. */
export const removeExtraCard = (deckId: string, cardId: string, message: string) =>
  removeWithDependents(deckId, cardId, message);

/** Entries stay: a built-in deck then shows the cards it knows. */
export const removeDeck = (deckId: string, message: string) =>
  removeWithDependents(deckId, null, message);

/**
 * Details point at places on a photo, and shelves hold cards that exist, so both go together with
 * their card or deck, and come back with it.
 */
async function removeWithDependents(
  deckId: string,
  extraCardId: string | null,
  message: string,
): Promise<void> {
  const tables = [db.decks, db.deckImages, db.symbolPins, db.shelves];
  let restore: (() => Promise<unknown>) | null = null;
  await db.transaction("rw", tables, async () => {
    const deck = await db.decks.get(deckId);
    if (!deck) return;
    const goneCards = extraCardId ? [extraCardId] : deck.extraCards.map((card) => card.id);
    const goneImages = Object.entries(deck.images)
      .filter(([cardId]) => !extraCardId || cardId === extraCardId)
      .map(([, image]) => image.id);
    const photos = (await db.deckImages.bulkGet(goneImages)).filter((photo) => photo !== undefined);
    const pins = await db.symbolPins
      .filter((pin) => pin.deckId === deckId && (!extraCardId || pin.cardId === extraCardId))
      .toArray();
    const shelves = await db.shelves
      .filter((shelf) => shelf.cardIds.some((cardId) => goneCards.includes(cardId)))
      .toArray();

    await db.deckImages.bulkDelete(goneImages);
    await db.symbolPins.bulkDelete(pins.map((pin) => pin.id));
    await db.shelves.bulkPut(
      shelves.map((shelf) => ({
        ...shelf,
        cardIds: shelf.cardIds.filter((cardId) => !goneCards.includes(cardId)),
      })),
    );
    if (extraCardId) {
      const { [extraCardId]: _photo, ...images } = deck.images;
      const extraCards = deck.extraCards.filter((card) => card.id !== extraCardId);
      await db.decks.put({ ...deck, images, extraCards });
    } else {
      await db.decks.delete(deckId);
    }
    restore = () =>
      db.transaction("rw", tables, async () => {
        await db.deckImages.bulkPut(photos);
        await db.symbolPins.bulkPut(pins);
        await db.shelves.bulkPut(shelves);
        await db.decks.put(deck);
      });
  });
  if (restore) offerUndo(message, restore);
}

export async function toggleOnShelf(shelf: Shelf, cardId: string): Promise<void> {
  await db.shelves.update(shelf.id, {
    cardIds: shelf.cardIds.includes(cardId)
      ? shelf.cardIds.filter((id) => id !== cardId)
      : [...shelf.cardIds, cardId],
  });
}

/** Reuses a symbol with the same name, so one motif does not split into two entries. */
export async function findOrCreateSymbol(name: string): Promise<string> {
  const wanted = name.trim().toLocaleLowerCase();
  const known = [...STARTER_SYMBOLS, ...(await db.customSymbols.toArray())].find((symbol) =>
    Object.values(symbol.name).some((label) => label.toLocaleLowerCase() === wanted),
  );
  if (known) return known.id;
  const id = makeId("symbol");
  const label = name.trim();
  await db.customSymbols.put({
    id,
    name: { ru: label, en: label },
    createdAt: new Date().toISOString(),
  });
  return id;
}

export async function saveSymbolPin(
  pin: Omit<SymbolPin, "id" | "createdAt"> & { id?: string },
): Promise<string> {
  const id = pin.id ?? makeId("pin");
  const existing = await db.symbolPins.get(id);
  await db.symbolPins.put({
    ...pin,
    id,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  });
  return id;
}

/** Deletes at once and offers to bring the record back instead of asking in advance. */
export async function removeWithUndo(
  { name }: { name: string },
  id: string,
  message: string,
): Promise<void> {
  const table = db.table(name);
  const row: unknown = await table.get(id);
  if (!row) return;
  await table.delete(id);
  offerUndo(message, () => table.put(row));
}

const JOURNAL_TABLES = [
  "draws",
  "personalMeanings",
  "comics",
  "shelves",
  "symbolPins",
  "customSymbols",
  "decks",
] as const;

export async function exportBackupPayload(scope: "journal" | "media"): Promise<FastBackupPayload> {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    exportedAt: now,
    app: "tarot-learn",
    settings: {
      ...(await getAppSettings()),
      lastBackupAt: now,
      ...(scope === "media" ? { lastMediaBackupAt: now } : {}),
    },
    draws: sortNewestFirst(await db.draws.toArray()),
    personalMeanings: sortNewestFirst(await db.personalMeanings.toArray()),
    comics: sortNewestFirst(await db.comics.toArray()),
    shelves: sortNewestFirst(await db.shelves.toArray()),
    symbolPins: sortNewestFirst(await db.symbolPins.toArray()),
    customSymbols: sortNewestFirst(await db.customSymbols.toArray()),
    decks: sortNewestFirst(await db.decks.toArray()),
  };
}

/**
 * Replaces everything with the copy. A journal backup has no photos, so the ones that are already
 * on this device stay in their places.
 */
export async function restoreBackup(
  payload: FastBackupPayload,
  images: readonly StoredImage[],
): Promise<void> {
  const tables = JOURNAL_TABLES.map((name) => db.table(name));
  await db.transaction("rw", [...tables, db.settings, db.deckImages], async () => {
    await db.deckImages.bulkPut([...images]);
    const onDevice = new Set(await db.deckImages.toCollection().primaryKeys());
    const decks = payload.decks.map((deck) => ({
      ...deck,
      images: Object.fromEntries(
        Object.entries(deck.images).filter(([, image]) => onDevice.has(image.id)),
      ),
    }));
    for (const name of JOURNAL_TABLES) {
      await db.table(name).clear();
      await db.table(name).bulkPut(name === "decks" ? decks : payload[name]);
    }
    const used = new Set(
      decks.flatMap((deck) => Object.values(deck.images).map((image) => image.id)),
    );
    await db.deckImages.bulkDelete([...onDevice].filter((id) => !used.has(id)));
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
