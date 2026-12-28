import {
  CARD_BACK_ID,
  deckCardIds,
  getLibraryDeck,
  STARTER_DECK_ID,
  type StoredImage,
} from "@tarot-learn/domain";
import { useEffect, useReducer } from "react";
import { db } from "./db/tarot-db.ts";

/** Photos are immutable: a new photo gets a new id, so a link never goes stale. */
const urls = new Map<string, string>();

export function rememberImage({ id, type, bytes }: StoredImage): string {
  const known = urls.get(id);
  if (known) return known;
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }));
  urls.set(id, url);
  return url;
}

/** Link to a stored deck photo, or `undefined` while it is being read. */
export function useStoredImage(imageId: string | undefined): string | undefined {
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    if (!imageId || urls.has(imageId)) return;
    let isWanted = true;
    void db.deckImages.get(imageId).then((image) => {
      if (!image) return;
      rememberImage(image);
      if (isWanted) refresh();
    });
    return () => {
      isWanted = false;
    };
  }, [imageId]);
  return imageId ? urls.get(imageId) : undefined;
}

export const libraryArtUrl = (deckId: string, cardId: string) => `/decks/${deckId}/${cardId}.webp`;

/** Same name as in the runtime cache of the service worker (`vite.config.ts`). */
const DECK_CACHE = "decks";

/**
 * Saves a built-in deck on the device, so it works without a network (Q-01). The starter deck is
 * installed with the app. Without a network or storage the pictures seen so far still work.
 */
export async function keepDeckOffline(deckId: string): Promise<void> {
  const deck = getLibraryDeck(deckId);
  if (!deck || deckId === STARTER_DECK_ID || !("caches" in window)) return;
  try {
    const cache = await caches.open(DECK_CACHE);
    for (const cardId of [CARD_BACK_ID, ...deckCardIds(deck)]) {
      const url = libraryArtUrl(deckId, cardId);
      if (!(await cache.match(url))) await cache.add(url);
    }
  } catch {
    // The next visit tries again.
  }
}
