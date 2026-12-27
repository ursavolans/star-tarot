import { z } from "zod";

export const LocaleSchema = z.enum(["ru", "en"]);
export type Locale = z.infer<typeof LocaleSchema>;

export const ThemeSchema = z.enum(["paper", "cosmos"]);
export type Theme = z.infer<typeof ThemeSchema>;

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

export interface CanonicalCard {
  id: string;
  arcana: "major" | "minor";
  number: number; // 0..21 for major; 1..14 for minor (11=page, 12=knight, 13=queen, 14=king)
  roman?: string;
  suit?: Suit;
  courtRank?: CourtRank;
  element: "air" | "water" | "fire" | "earth" | "spirit";
  name: LocalizedText;
  essence: LocalizedText;
  keywords: { ru: string[]; en: string[] };
  light: LocalizedText;
  shadow: LocalizedText;
}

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
});
export type DrawEntry = z.infer<typeof DrawEntrySchema>;

export const PersonalMeaningSchema = z.object({
  id: z.string().min(1),
  cardId: z.string().min(1),
  text: z.string().min(1),
  createdAt: z.string().datetime(),
});
export type PersonalMeaning = z.infer<typeof PersonalMeaningSchema>;

export const AppSettingsSchema = z.object({
  locale: LocaleSchema.default("ru"),
  theme: ThemeSchema.default("paper"),
  reversedEnabled: z.boolean().default(false),
  showClassicalHint: z.boolean().default(true),
  activeDeckId: z.string().default("waite-smith-1909"),
  lastBackupAt: z.string().datetime().nullable().default(null),
  dismissedInstallTip: z.boolean().default(false),
  deckTranslation: DeckTranslationSchema.optional(),
});
export type AppSettings = z.infer<typeof AppSettingsSchema>;

export const FastBackupPayloadSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string().datetime(),
  app: z.literal("tarot-learn"),
  settings: AppSettingsSchema,
  draws: z.array(DrawEntrySchema),
  personalMeanings: z.array(PersonalMeaningSchema),
});
export type FastBackupPayload = z.infer<typeof FastBackupPayloadSchema>;
