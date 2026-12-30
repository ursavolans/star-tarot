import { z } from "zod";

export const LocaleSchema = z.enum(["ru", "en"]);
export type Locale = z.infer<typeof LocaleSchema>;

export const ThemeSchema = z.enum(["paper", "cosmos"]);
export type Theme = z.infer<typeof ThemeSchema>;

export const ShimmerModeSchema = z.enum(["together", "trail", "off"]);
export type ShimmerMode = z.infer<typeof ShimmerModeSchema>;

export const OrientationSchema = z.enum(["upright", "reversed"]);
export type Orientation = z.infer<typeof OrientationSchema>;

export const FocusLensSchema = z.enum(["resource", "choice", "advice", "action"]);
export type FocusLens = z.infer<typeof FocusLensSchema>;

export const SuitSchema = z.enum(["cups", "pentacles", "swords", "wands"]);
export type Suit = z.infer<typeof SuitSchema>;

export const CourtRankSchema = z.enum(["page", "knight", "queen", "king"]);
export type CourtRank = z.infer<typeof CourtRankSchema>;

export const LocalizedTextSchema = z.object({
  ru: z.string(),
  en: z.string(),
});
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

/** What the classical reference knows about a card. Lenormand cards have only the first part. */
export interface ReferenceCard {
  id: string;
  /** 0–21 for a major; 1–14 for a minor, where 11–14 are the court; 1–36 in Lenormand. */
  number: number;
  name: LocalizedText;
  essence: LocalizedText;
  keywords: { ru: string[]; en: string[] };
  light?: LocalizedText;
  shadow?: LocalizedText;
  arcana?: "major" | "minor";
  /** The numeral printed on a major. Empty when the card has none. */
  roman?: string;
  suit?: Suit;
  courtRank?: CourtRank;
  element?: "air" | "water" | "fire" | "earth" | "spirit";
  /** Title printed on a numbered card of the Thoth tarot, such as Dominion. */
  epithet?: LocalizedText;
  /** Other common names of the card, for search and file names. */
  aliases?: string[];
}

export type CanonicalCard = ReferenceCard &
  Required<Pick<ReferenceCard, "arcana" | "element" | "light" | "shadow">>;

export const SuitTranslationSchema = z.object({
  en: z.string(),
  ruNom: z.string(),
  ruGen: z.string(),
});
export type SuitTranslation = z.infer<typeof SuitTranslationSchema>;

export const DeckTranslationSchema = z.object({
  suits: z.partialRecord(SuitSchema, SuitTranslationSchema).optional(),
  courts: z.partialRecord(CourtRankSchema, LocalizedTextSchema).optional(),
  cards: z.record(z.string(), LocalizedTextSchema).optional(),
});
export type DeckTranslation = z.infer<typeof DeckTranslationSchema>;

/** A card that only its own deck knows: a 79th tarot card, or any card of an oracle. */
export const ExtraCardSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  /** The author's words, copied by the user from the guidebook (FR-08.4). */
  text: z.string().default(""),
});
export type ExtraCard = z.infer<typeof ExtraCardSchema>;

/** Kinds of deck (FR-08.1). The first three share the 78 places of a tarot deck. */
export const DeckSystemSchema = z.enum(["waite", "marseille", "thoth", "lenormand", "oracle"]);
export type DeckSystem = z.infer<typeof DeckSystemSchema>;
export type TarotSystem = Exclude<DeckSystem, "lenormand" | "oracle">;

/**
 * The user's own deck (FR-06.2, FR-06.9). It may start empty: a card without a photo is a normal
 * state. Photos live apart from this record, so lists and the journal backup stay light.
 */
export const DeckSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  system: DeckSystemSchema.default("waite"),
  /** Every card of the oracle is entered, so the app may draw from it (FR-08.3). */
  isWhole: z.boolean().default(false),
  /** Reversals in a deck that is not a tarot (FR-08.9). */
  hasReversed: z.boolean().default(false),
  createdAt: z.string().datetime(),
  /** Card height divided by its width. */
  ratio: z.number().min(0.8).max(2.4).default(1.71),
  /** Photo of each card by card id; `card_back` holds the back of the deck. */
  images: z.record(z.string(), z.object({ id: z.string().min(1), size: z.number() })).default({}),
  translation: DeckTranslationSchema.default({}),
  extraCards: z.array(ExtraCardSchema).default([]),
});
export type Deck = z.infer<typeof DeckSchema>;

/** A card together with the deck it came from. */
export const DeckCardSchema = z.object({ deckId: z.string().min(1), cardId: z.string().min(1) });
export type DeckCard = z.infer<typeof DeckCardSchema>;

export const DrawEntrySchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().datetime(),
  deckId: z.string().min(1),
  cardId: z.string().min(1),
  orientation: OrientationSchema.default("upright"),
  question: z.string().default(""),
  lens: FocusLensSchema.nullable().default(null),
  firstThought: z.string().default(""),
  outcomeText: z.string().default(""),
  outcomeUpdatedAt: z.string().datetime().nullable().default(null),
  isAnchor: z.boolean().default(false),
  source: z.enum(["table", "draw"]).default("table"),
  hasPhoto: z.boolean().default(false),
  /** A card from another deck laid beside this one (FR-08.2). */
  companion: DeckCardSchema.nullable().default(null),
});
export type DrawEntry = z.infer<typeof DrawEntrySchema>;

export const PersonalMeaningSchema = z.object({
  id: z.string().min(1),
  cardId: z.string().min(1),
  text: z.string().min(1),
  createdAt: z.string().datetime(),
});
export type PersonalMeaning = z.infer<typeof PersonalMeaningSchema>;

/** Optional position roles for a triplet (FR-04.1). `free` leaves the positions open. */
export const ComicRolesSchema = z.enum(["free", "situation", "cause"]);
export type ComicRoles = z.infer<typeof ComicRolesSchema>;

/** Practice: Comic (FR-04): two or three cards, a link between neighbours, one sentence. */
export const ComicSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().datetime(),
  deckId: z.string().min(1),
  cards: z
    .array(
      z.object({
        cardId: z.string().min(1),
        orientation: OrientationSchema,
        /** Set only when this card came from another deck than the Comic itself (FR-08.2). */
        deckId: z.string().min(1).optional(),
      }),
    )
    .min(2)
    .max(3),
  /** One per gap: a known connector id or the user's own words. */
  connectors: z.array(z.string()),
  question: z.string().default(""),
  roles: ComicRolesSchema.default("free"),
  story: z.string().default(""),
  outcomeText: z.string().default(""),
  outcomeUpdatedAt: z.string().datetime().nullable().default(null),
});
export type Comic = z.infer<typeof ComicSchema>;

/** Feeling Shelf (FR-05): a card may stand on several shelves at once. */
export const ShelfSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  cardIds: z.array(z.string()),
  createdAt: z.string().datetime(),
});
export type Shelf = z.infer<typeof ShelfSchema>;

/** A spot on one deck's artwork (FR-03.3). `x` and `y` are shares of the image size. */
export const SymbolPinSchema = z.object({
  id: z.string().min(1),
  deckId: z.string().min(1),
  cardId: z.string().min(1),
  symbolId: z.string().min(1),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  radiusSize: z.enum(["s", "m", "l"]),
  note: z.string().default(""),
  createdAt: z.string().datetime(),
  /** Set when the pin adds the user's note to a starter pin. */
  starterId: z.string().optional(),
});
export type SymbolPin = z.infer<typeof SymbolPinSchema>;

export const CustomSymbolSchema = z.object({
  id: z.string().min(1),
  name: LocalizedTextSchema,
  createdAt: z.string().datetime(),
});
export type CustomSymbol = z.infer<typeof CustomSymbolSchema>;

export const AppSettingsSchema = z.object({
  locale: LocaleSchema.default("ru"),
  theme: ThemeSchema.default("paper"),
  backgroundDepth: z.boolean().default(true),
  shimmerMode: ShimmerModeSchema.default("together"),
  reversedEnabled: z.boolean().default(false),
  mixDecks: z.boolean().default(false),
  showClassicalHint: z.boolean().default(true),
  activeDeckId: z.string().default("waite-smith-1909"),
  lastBackupAt: z.string().datetime().nullable().default(null),
  lastMediaBackupAt: z.string().datetime().nullable().default(null),
  dismissedInstallTip: z.boolean().default(false),
  // Draw resting on the Desk (DS-04). `null` = the user cleared the Desk;
  // `undefined` = never set, so the newest draw rests there.
  deskDrawId: z.string().nullable().optional(),
  deskComicId: z.string().nullable().default(null),
  backupSnoozedAt: z.string().datetime().nullable().default(null),
});
export type AppSettings = z.infer<typeof AppSettingsSchema>;

export const FastBackupPayloadSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string().datetime(),
  app: z.literal("tarot-learn"),
  settings: AppSettingsSchema,
  draws: z.array(DrawEntrySchema),
  personalMeanings: z.array(PersonalMeaningSchema),
  // Defaults keep backups made before these features readable.
  comics: z.array(ComicSchema).default([]),
  shelves: z.array(ShelfSchema).default([]),
  symbolPins: z.array(SymbolPinSchema).default([]),
  customSymbols: z.array(CustomSymbolSchema).default([]),
  decks: z.array(DeckSchema).default([]),
});
export type FastBackupPayload = z.infer<typeof FastBackupPayloadSchema>;
