import { buildSymbolIndex } from "@tarot-learn/domain";
import { db } from "../../db/tarot-db.ts";
import { formatCards } from "../../i18n/index.ts";
import { useCardTitle, useJournal, type CloseUpTarget } from "../../journal.tsx";
import { EmptyNote } from "../controls.tsx";
import { LoupeCrop } from "../LoupeCrop.tsx";
import { useSymbolName } from "../SymbolName.ts";
import { EditableTitle } from "./EditableTitle.tsx";
import { countCards } from "./SymbolsTab.tsx";

/** One motif side by side across cards, with the user's own words under each fragment. */
export function SymbolPage({
  symbolId,
  onLookCloser,
}: {
  symbolId: string;
  onLookCloser: (target: CloseUpTarget) => void;
}) {
  const { dict, settings, symbolPins, customSymbols } = useJournal();
  const cardTitle = useCardTitle();
  const symbolName = useSymbolName();
  const entry = buildSymbolIndex(symbolPins, customSymbols).find(
    ({ symbol }) => symbol.id === symbolId,
  );
  const isOwn = customSymbols.some((symbol) => symbol.id === symbolId);

  return (
    <div className="flex flex-1 flex-col px-5 pb-6">
      {isOwn ? (
        <EditableTitle
          value={symbolName(symbolId)}
          label={dict.detail.ownSymbol}
          onSave={(name) =>
            void db.customSymbols.update(symbolId, { name: { ru: name, en: name } })
          }
        />
      ) : (
        <h1 className="font-display text-[30px]">{symbolName(symbolId)}</h1>
      )}
      {entry ? (
        <>
          <p className="mt-1 mb-5 text-[14px] text-ink-secondary">
            {formatCards(countCards(entry), settings.locale)}
          </p>
          <div className="grid grid-cols-2 gap-x-5 gap-y-7">
            {entry.pins.map((pin) => (
              <button
                key={pin.id}
                type="button"
                onClick={() => onLookCloser({ cardId: pin.cardId, deckId: pin.deckId, pin })}
                className="flex flex-col items-center text-center active:opacity-70"
              >
                <LoupeCrop pin={pin} className="w-full max-w-[158px]" />
                <span className="font-display mt-2.5 text-[18px] leading-tight text-balance">
                  {cardTitle(pin.cardId, pin.deckId)}
                </span>
                {pin.note && (
                  <span className="mt-1 text-[15px] leading-snug text-lav-ink">{pin.note}</span>
                )}
              </button>
            ))}
          </div>
        </>
      ) : (
        <EmptyNote>{dict.detail.none}</EmptyNote>
      )}
    </div>
  );
}
