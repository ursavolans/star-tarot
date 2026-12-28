import {
  deckCardIds,
  getLibraryDeck,
  photographedCount,
  type Deck,
  type Locale,
} from "@tarot-learn/domain";
import en from "./en.json";
import ru from "./ru.json";

export type Dictionary = typeof ru;

const DICTS: Record<Locale, Dictionary> = { ru, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTS[locale];
}

const INTL_LOCALE: Record<Locale, string> = { ru: "ru-RU", en: "en-US" };

/** "27 декабря" / "December 27", with "Сегодня" / "Вчера" for the two nearest days. */
export function formatDay(iso: string, locale: Locale, now: Date = new Date()): string {
  const date = new Date(iso);
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (date.toDateString() === now.toDateString()) return DICTS[locale].common.today;
  if (date.toDateString() === yesterday.toDateString()) return DICTS[locale].common.yesterday;
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { day: "numeric", month: "long" }).format(
    date,
  );
}

/** "понедельник, 28 декабря" / "Monday, December 28". */
export function formatFullDay(date: Date, locale: Locale): string {
  const text = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Day inside an already labelled month: "пн, 28" / "Mon, 28". */
export function formatDayOfMonth(iso: string, locale: Locale): string {
  const date = new Date(iso);
  const weekday = new Intl.DateTimeFormat(INTL_LOCALE[locale], { weekday: "short" }).format(date);
  return `${weekday}, ${date.getDate()}`;
}

const TIMES: Record<Locale, Partial<Record<Intl.LDMLPluralRule, string>>> = {
  ru: { one: "раз", few: "раза", many: "раз", other: "раза" },
  en: { one: "time", other: "times" },
};

/** "1 раз", "2 раза", "5 раз" / "1 time", "2 times". */
export function formatTimes(count: number, locale: Locale): string {
  const rule = new Intl.PluralRules(INTL_LOCALE[locale]).select(count);
  return `${count} ${TIMES[locale][rule] ?? TIMES[locale].other}`;
}

const CARDS: Record<Locale, Partial<Record<Intl.LDMLPluralRule, string>>> = {
  ru: { one: "карта", few: "карты", many: "карт", other: "карты" },
  en: { one: "card", other: "cards" },
};

/** "1 карта", "3 карты", "12 карт" / "1 card", "3 cards". */
export function formatCards(count: number, locale: Locale): string {
  const rule = new Intl.PluralRules(INTL_LOCALE[locale]).select(count);
  return `${count} ${CARDS[locale][rule] ?? CARDS[locale].other}`;
}

/**
 * What a deck is and how much of it is here: "Тот, 12 из 78 с фото", "Оракул, 7 карт",
 * "78 карт, сканы BnF / Gallica".
 */
export function formatDeckHint(deck: Deck, locale: Locale): string {
  const { kinds, progress, progressNone, scans } = DICTS[locale].decks;
  const total = deckCardIds(deck).length;
  const library = getLibraryDeck(deck.id);
  if (library) {
    const source = library.source && scans.replace("{source}", library.source);
    return [formatCards(total, locale), source].filter(Boolean).join(", ");
  }
  if (deck.system === "oracle") {
    const count = total > 0 ? formatCards(total, locale) : DICTS[locale].oracle.countNone;
    return `${kinds.oracle}, ${count}`;
  }
  const count = photographedCount(deck);
  const filled =
    count === 0
      ? progressNone
      : progress.replace("{n}", String(count)).replace("{total}", String(total));
  // Most own decks follow Waite–Smith, so only another system is worth naming.
  return deck.system === "waite"
    ? filled.charAt(0).toLocaleUpperCase() + filled.slice(1)
    : `${kinds[deck.system]}, ${filled}`;
}

/** "6,2 МБ" / "6.2 MB". */
export function formatSize(bytes: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "unit",
    unit: "megabyte",
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  }).format(Math.max(0.1, bytes / 1_000_000));
}

/** Same line all day, a different one tomorrow (DS-12: no repeated joke every session). */
export function lineOfTheDay(lines: readonly string[]): string {
  const now = new Date();
  const dayNumber = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000,
  );
  return lines[dayNumber % lines.length] ?? "";
}
