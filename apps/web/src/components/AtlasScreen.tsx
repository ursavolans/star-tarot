import {
  buildSymbolIndex,
  createCardSearchIndex,
  deckCardIds,
  isTarot,
  SuitSchema,
  systemCards,
  tarotCards,
  translateSuitHeader,
  type Suit,
} from "@tarot-learn/domain";
import { useMemo } from "react";
import { useJournal } from "../journal.tsx";
import { CardGrid } from "./atlas/CardGrid.tsx";
import { ShelfRow, ShelvesTab } from "./atlas/ShelvesTab.tsx";
import { SymbolGrid } from "./atlas/SymbolsTab.tsx";
import { EmptyNote, SearchField } from "./controls.tsx";

type Series = "major" | Suit;

export interface AtlasView {
  tab: "shelves" | "symbols" | "all";
  /** One suit or the Majors, read as a visual progression (FR-05.3). */
  series: Series | null;
  query: string;
}

export const DEFAULT_ATLAS_VIEW: AtlasView = { tab: "all", series: null, query: "" };

const SERIES: Series[] = ["major", ...SuitSchema.options];

export function AtlasScreen({
  view,
  onViewChange,
}: {
  view: AtlasView;
  onViewChange: (view: AtlasView) => void;
}) {
  const { dict, settings, shelves, symbolPins, customSymbols, activeDeck } = useJournal();
  const searchCards = useMemo(() => createCardSearchIndex(activeDeck), [activeDeck]);
  const symbols = useMemo(
    () => buildSymbolIndex(symbolPins, customSymbols),
    [symbolPins, customSymbols],
  );

  const query = view.query.trim().toLocaleLowerCase();
  const { system, translation } = activeDeck;
  // Suits and Majors exist only in a tarot deck. Other decks are one row of cards (DS-21).
  const isSplit = isTarot(system);
  const series = isSplit ? view.series : null;
  const seriesTitle = (key: Series) =>
    key === "major" || !isSplit
      ? dict.atlas.majors
      : translateSuitHeader(key, settings.locale, translation, system);

  const allIds = deckCardIds(activeDeck);
  const ownCount = systemCards(system).length;
  const extras = allIds.slice(ownCount);

  function renderSearch() {
    const cards = searchCards(view.query);
    const foundSymbols = symbols.filter(({ symbol }) =>
      Object.values(symbol.name).some((name) => name.toLocaleLowerCase().includes(query)),
    );
    const foundShelves = shelves.filter((shelf) => shelf.name.toLocaleLowerCase().includes(query));
    if (cards.length + foundSymbols.length + foundShelves.length === 0) {
      return <EmptyNote>{dict.atlas.noResults}</EmptyNote>;
    }
    return (
      <div className="flex flex-col gap-5 pt-2">
        {foundSymbols.length > 0 && <SymbolGrid entries={foundSymbols} />}
        {foundShelves.map((shelf) => (
          <ShelfRow key={shelf.id} shelf={shelf} />
        ))}
        {cards.length > 0 && (
          <div className="px-5">
            <CardGrid cardIds={cards} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-3 pb-6">
      <div className="flex flex-col gap-2 px-5">
        <SearchField
          value={view.query}
          onChange={(next) => onViewChange({ ...view, query: next })}
          placeholder={isSplit ? dict.atlas.searchPlaceholder : dict.atlas.searchPlaceholderPlain}
          clearLabel={dict.common.clear}
          className="atlas-search"
        />
        {!query && (
          <div role="group" aria-label={dict.atlas.viewLabel} className="atlas-tabs">
            {(
              [
                ["shelves", dict.atlas.tabShelves],
                ["symbols", dict.atlas.tabSymbols],
                ["all", dict.atlas.tabAll.replace("{n}", String(allIds.length))],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                aria-pressed={view.tab === tab}
                onClick={() => onViewChange({ ...view, tab })}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {query ? (
        renderSearch()
      ) : view.tab === "shelves" ? (
        <ShelvesTab />
      ) : view.tab === "symbols" ? (
        <div className="pt-2">
          <SymbolGrid entries={symbols} />
        </div>
      ) : (
        <>
          {isSplit && (
            <div
              role="group"
              aria-label={dict.atlas.suitLabel}
              className="underline-strip no-scrollbar overflow-x-auto px-5"
            >
              <button
                type="button"
                aria-pressed={!series}
                onClick={() => onViewChange({ ...view, series: null })}
              >
                {dict.atlas.allSuits}
              </button>
              {SERIES.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={series === key}
                  onClick={() => onViewChange({ ...view, series: key })}
                >
                  {key === "major" ? dict.atlas.majorsShort : seriesTitle(key)}
                </button>
              ))}
            </div>
          )}
          {isSplit &&
            (series ? [series] : SERIES).map((key) => (
              <section key={key} className="px-5">
                <h2 className="font-display italic pb-2.5 text-[22px]">{seriesTitle(key)}</h2>
                <CardGrid
                  large={series !== null}
                  cardIds={tarotCards(system)
                    .filter((card) => (card.suit ?? "major") === key)
                    .map((card) => card.id)}
                />
              </section>
            ))}
          {!isSplit && ownCount > 0 && (
            <div className="px-5 pt-1">
              <CardGrid cardIds={allIds.slice(0, ownCount)} />
            </div>
          )}
          {!series && extras.length > 0 && (
            <section className="px-5 pt-1">
              {ownCount > 0 && (
                <h2 className="font-display italic pb-2.5 text-[22px]">
                  {dict.decks.extras.replace("{n}", String(ownCount))}
                </h2>
              )}
              <CardGrid cardIds={extras} />
            </section>
          )}
          {allIds.length === 0 && <EmptyNote>{dict.oracle.intro}</EmptyNote>}
        </>
      )}
    </div>
  );
}
