import {
  getRankName,
  getSuitMeta,
  nameCard,
  SuitSchema,
  TAROT_SYSTEMS,
  tarotCards,
  withCardName,
  type CourtRank,
  type Deck,
  type DeckTranslation,
  type Locale,
  type Suit,
  type TarotSystem,
} from "@tarot-learn/domain";
import { useState } from "react";
import { patchDeck, updateAppSettings } from "../../db/tarot-db.ts";
import { useJournal } from "../../journal.tsx";
import { BottomSheet } from "../BottomSheet.tsx";
import { Segmented, Toggle } from "../controls.tsx";

const COURTS: CourtRank[] = ["page", "knight", "queen", "king"];

/** Names of a deck, changed once for a whole suit or rank (DS-17, FR-06.6). */
export function NamesSheet({
  deck,
  system,
  open,
  onClose,
}: {
  deck: Deck;
  system: TarotSystem;
  open: boolean;
  onClose: () => void;
}) {
  const { dict, settings } = useJournal();
  const text = dict.decks.namesSheet;
  const [group, setGroup] = useState<"suits" | "courts" | "majors">("suits");
  const [locale, setLocale] = useState<Locale>(settings.locale);
  const { translation } = deck;

  function patch(change: (old: DeckTranslation) => DeckTranslation) {
    void patchDeck(deck.id, (old) => ({ ...old, translation: change(old.translation) }));
  }

  const setSuit = (suit: Suit, field: "en" | "ruNom" | "ruGen", value: string) =>
    patch((old) => ({
      ...old,
      suits: {
        ...old.suits,
        [suit]: { en: "", ruNom: "", ruGen: "", ...old.suits?.[suit], [field]: value },
      },
    }));

  const setCourt = (rank: CourtRank, value: string) =>
    patch((old) => ({
      ...old,
      courts: {
        ...old.courts,
        [rank]: { ru: "", en: "", ...old.courts?.[rank], [locale]: value },
      },
    }));

  /** A real card of the deck, so the endings can be checked at once. */
  const sample = (suit: Suit, rank: number) =>
    nameCard(`${suit}_${String(rank).padStart(2, "0")}`, locale, deck)!.title;

  return (
    <BottomSheet
      full
      open={open}
      title={text.title}
      closeLabel={dict.common.close}
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        <div>
          <h3 className="mb-2 text-[14px] text-ink-secondary">{text.system}</h3>
          <Segmented
            label={text.system}
            value={system}
            options={TAROT_SYSTEMS.map((key) => [key, dict.decks.kinds[key]] as const)}
            onChange={(next) => void patchDeck(deck.id, (old) => ({ ...old, system: next }))}
          />
        </div>
        <Segmented
          label={text.title}
          value={group}
          options={[
            ["suits", text.suits],
            ["courts", text.courts],
            ["majors", dict.atlas.majorsShort],
          ]}
          onChange={setGroup}
        />

        {group === "suits" &&
          SuitSchema.options.map((suit) => {
            const meta = getSuitMeta(suit, system);
            const own = translation.suits?.[suit];
            return (
              <fieldset key={`${suit}-${locale}`} className="min-w-0">
                <legend className="font-display text-[19px]">
                  {locale === "ru" ? meta.ruNom : meta.en}
                </legend>
                {locale === "ru" ? (
                  <div className="mt-1 grid grid-cols-2 gap-3">
                    <NameField
                      label={text.suitName}
                      placeholder={meta.ruNom}
                      value={own?.ruNom ?? ""}
                      onChange={(value) => setSuit(suit, "ruNom", value)}
                    />
                    <NameField
                      label={text.suitOf}
                      placeholder={meta.ruGen}
                      value={own?.ruGen ?? ""}
                      onChange={(value) => setSuit(suit, "ruGen", value)}
                    />
                  </div>
                ) : (
                  <NameField
                    label={text.suitName}
                    placeholder={meta.en}
                    value={own?.en ?? ""}
                    onChange={(value) => setSuit(suit, "en", value)}
                  />
                )}
                <p className="mt-1.5 text-[14px] text-ink-secondary">
                  {sample(suit, 3)}, {sample(suit, 11)}
                </p>
              </fieldset>
            );
          })}

        {group === "courts" &&
          COURTS.map((rank, index) => (
            <NameField
              key={`${rank}-${locale}`}
              label={getRankName(11 + index, system)[settings.locale]}
              placeholder={getRankName(11 + index, system)[locale]}
              value={translation.courts?.[rank]?.[locale] ?? ""}
              hint={sample("swords", 11 + index)}
              onChange={(value) => setCourt(rank, value)}
            />
          ))}

        {group === "majors" &&
          tarotCards(system)
            .filter((card) => card.arcana === "major")
            .map((card) => (
              <NameField
                key={`${card.id}-${locale}`}
                label={[card.roman, card.name[locale]].filter(Boolean).join(" · ")}
                placeholder={card.name[locale]}
                value={translation.cards?.[card.id]?.[locale] ?? ""}
                onChange={(value) => patch((old) => withCardName(old, card.id, locale, value))}
              />
            ))}

        <div className="flex flex-col gap-4 border-t border-hairline pt-4">
          <Segmented
            label={text.language}
            value={locale}
            options={[
              ["ru", "Русский"],
              ["en", "English"],
            ]}
            onChange={setLocale}
          />
          <Toggle
            title={text.showClassical}
            detail={text.showClassicalSub}
            checked={settings.showClassicalHint}
            onChange={(showClassicalHint) => void updateAppSettings({ showClassicalHint })}
          />
        </div>
      </div>
    </BottomSheet>
  );
}

/** Owns its text while typing, like every other saved field. */
function NameField({
  label,
  placeholder,
  value,
  hint,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  hint?: string;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  return (
    <label className="block min-w-0">
      <span className="text-[14px] text-ink-secondary">{label}</span>
      <input
        type="text"
        enterKeyHint="next"
        maxLength={60}
        value={draft}
        placeholder={placeholder}
        onChange={(event) => {
          setDraft(event.target.value);
          onChange(event.target.value);
        }}
        className="h-11 w-full border-b border-rule bg-transparent text-[17px] placeholder:text-ink-muted focus:border-ink"
      />
      {hint && <span className="mt-1.5 block text-[14px] text-ink-secondary">{hint}</span>}
    </label>
  );
}
