import { useSyncExternalStore } from "react";

const VISIBLE_MS = 8000;

interface UndoOffer {
  message: string;
  restore: () => void;
}

let offer: UndoOffer | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function publish(next: UndoOffer | null) {
  offer = next;
  for (const listener of listeners) listener();
}

export function offerUndo(message: string, restore: () => unknown): void {
  clearTimeout(timer);
  timer = setTimeout(() => publish(null), VISIBLE_MS);
  publish({
    message,
    restore: () => {
      clearTimeout(timer);
      publish(null);
      void restore();
    },
  });
}

export function useUndoOffer(): UndoOffer | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => offer,
  );
}
