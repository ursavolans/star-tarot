import type { Locale } from "@tarot-learn/domain";
import en from "./en.json";
import ru from "./ru.json";

export type Dictionary = typeof ru;

const DICTS: Record<Locale, Dictionary> = { ru, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTS[locale];
}
