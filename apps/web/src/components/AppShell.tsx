import {
  AppSettingsSchema,
  findDeckOfCard,
  getLibraryDeck,
  LIBRARY_DECKS,
  sortNewestFirst,
  STARTER_DECK,
} from "@tarot-learn/domain";
import { getRouteApi, useCanGoBack, useRouter } from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import {
  BookOpen,
  ChevronLeft,
  CircleDot,
  Plus,
  RectangleVertical,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_SETTINGS,
  createDraw,
  db,
  requestPersistentStorage,
  updateAppSettings,
} from "../db/tarot-db.ts";
import { keepDeckOffline } from "../deck-images.ts";
import { getDictionary } from "../i18n/index.ts";
import { JournalProvider, type CloseUpTarget, type Journal } from "../journal.tsx";
import { AtlasScreen, DEFAULT_ATLAS_VIEW } from "./AtlasScreen.tsx";
import { ShelfPage } from "./atlas/ShelfPage.tsx";
import { SymbolPage } from "./atlas/SymbolPage.tsx";
import { CardPortrait } from "./CardPortrait.tsx";
import { CloseUpSheet } from "./CloseUpSheet.tsx";
import { ComicScreen } from "./comic/ComicScreen.tsx";
import { ConsoleSheet } from "./ConsoleSheet.tsx";
import { IconButton, Segmented } from "./controls.tsx";
import { DeckPage } from "./decks/DeckPage.tsx";
import { DeckButton, DeckSheet } from "./decks/DeckSheet.tsx";
import { DeskScreen, EMPTY_DRAFT } from "./DeskScreen.tsx";
import { EchoScreen } from "./EchoScreen.tsx";
import { Sky } from "./Sky.tsx";
import { UndoBar } from "./UndoBar.tsx";

const route = getRouteApi("/");

/** Everything the user saved, or `undefined` until the first read is done. */
function useSavedData() {
  return useLiveQuery(async () => {
    const [row, draws, personalMeanings, comics, shelves, symbolPins, customSymbols, decks] =
      await Promise.all([
        db.settings.get("app"),
        db.draws.toArray(),
        db.personalMeanings.toArray(),
        db.comics.toArray(),
        db.shelves.toArray(),
        db.symbolPins.toArray(),
        db.customSymbols.toArray(),
        db.decks.toArray(),
      ]);
    const settings = row ? AppSettingsSchema.parse(row.value) : DEFAULT_SETTINGS;
    return {
      settings,
      decks: sortNewestFirst(decks),
      activeDeck:
        decks.find((deck) => deck.id === settings.activeDeckId) ??
        getLibraryDeck(settings.activeDeckId) ??
        STARTER_DECK,
      draws: sortNewestFirst(draws),
      personalMeanings: sortNewestFirst(personalMeanings),
      comics: sortNewestFirst(comics),
      shelves: sortNewestFirst(shelves),
      symbolPins: sortNewestFirst(symbolPins),
      customSymbols: sortNewestFirst(customSymbols),
    };
  });
}

export function AppShell() {
  const {
    view: section,
    card: cardId,
    shelf: shelfId,
    symbol: symbolId,
    deck: deckId,
  } = route.useSearch();
  const view = section ?? "desk";
  const navigate = route.useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();

  const [consoleOpen, setConsoleOpen] = useState(false);
  const [choosingDeck, setChoosingDeck] = useState(false);
  const [closeUp, setCloseUp] = useState<CloseUpTarget | null>(null);
  // Kept here so a half-typed question or an Atlas search survives switching tabs.
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [atlasView, setAtlasView] = useState(DEFAULT_ATLAS_VIEW);
  // The Desk tab returns to the practice left there.
  const [deskMode, setDeskMode] = useState<"desk" | "comic">(view === "comic" ? "comic" : "desk");
  if ((view === "desk" || view === "comic") && view !== deskMode) setDeskMode(view);

  const saved = useSavedData();

  const journal = useMemo((): Journal | null => {
    if (!saved) return null;
    return {
      ...saved,
      dict: getDictionary(saved.settings.locale),
      go: {
        desk: () => void navigate({ search: {} }),
        draw: (deskDrawId) =>
          void updateAppSettings({ deskDrawId }).then(() => navigate({ search: {} })),
        comic: (deskComicId) =>
          void updateAppSettings({ deskComicId }).then(() =>
            navigate({ search: { view: "comic" } }),
          ),
        card: (card) => void navigate({ search: { view: "atlas", card } }),
        symbol: (symbol) => void navigate({ search: { view: "atlas", symbol } }),
        shelf: (shelf) => void navigate({ search: { view: "atlas", shelf } }),
        deck: (deck) => void navigate({ search: { view: "atlas", deck } }),
      },
      chooseDeck: () => setChoosingDeck(true),
    };
  }, [saved, navigate]);

  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  const activeDeckId = saved?.activeDeck.id;
  useEffect(() => {
    if (activeDeckId) void keepDeckOffline(activeDeckId);
  }, [activeDeckId]);

  const theme = saved?.settings.theme;
  const locale = saved?.settings.locale;
  useEffect(() => {
    if (!theme || !locale) return;
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.lang = locale;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", getComputedStyle(root).getPropertyValue("--sky-top").trim());
    try {
      localStorage.setItem("theme-hint", theme);
    } catch {
      // Private browsing can refuse storage; the hint is only cosmetic.
    }
  }, [theme, locale]);

  // Wait for local data instead of flashing an empty Desk over a resting card.
  if (!journal) return <div className="app-shell" />;

  const { settings, dict, draws, comics } = journal;
  const activeDraw =
    settings.deskDrawId === undefined
      ? (draws[0] ?? null)
      : (draws.find((draw) => draw.id === settings.deskDrawId) ?? null);
  const activeComic = comics.find((comic) => comic.id === settings.deskComicId) ?? null;

  const onDesk = view === "desk" || view === "comic";
  const resting = view === "comic" ? activeComic : view === "desk" ? activeDraw : null;
  const inAtlas = view === "atlas";
  const isCard =
    inAtlas && Boolean(cardId && findDeckOfCard(cardId, [...journal.decks, ...LIBRARY_DECKS]));
  const deck = inAtlas ? journal.decks.find((candidate) => candidate.id === deckId) : undefined;
  const shelf =
    view === "atlas" ? journal.shelves.find((candidate) => candidate.id === shelfId) : undefined;
  const isDetailPage = Boolean(isCard || shelf || deck || (inAtlas && symbolId));

  async function logForToday(id: string, fromDeckId: string) {
    await createDraw({ cardId: id, deckId: fromDeckId, source: "table" });
    await navigate({ search: {} });
  }

  const newLabel = view === "comic" ? dict.comic.new : dict.desk.newShort;

  const tabs = [
    ["desk", dict.nav.desk, RectangleVertical],
    ["echo", dict.nav.echo, CircleDot],
    ["atlas", dict.nav.atlas, BookOpen],
  ] as const;

  return (
    <JournalProvider value={journal}>
      <div className="app-shell">
        <Sky tall={onDesk && !resting} />

        <header className="flex min-h-16 items-center gap-1 px-5 pt-[max(6px,env(safe-area-inset-top))]">
          {isDetailPage ? (
            <button
              type="button"
              onClick={() =>
                canGoBack ? router.history.back() : void navigate({ search: { view: "atlas" } })
              }
              className="-ml-2 flex min-h-11 items-center gap-0.5 pr-3 text-[16px]"
            >
              <ChevronLeft size={22} />
              {dict.nav.back}
            </button>
          ) : onDesk ? (
            <Segmented
              label={dict.desk.modeLabel}
              value={view}
              options={[
                ["desk", dict.desk.modeCard],
                ["comic", dict.desk.modeComic],
              ]}
              onChange={(mode) =>
                void navigate({ search: mode === "comic" ? { view: "comic" } : {} })
              }
            />
          ) : (
            <h1 className="font-display text-[28px]">{dict.nav[view]}</h1>
          )}

          <div className="-mr-2.5 ml-auto flex min-w-0 items-center">
            {inAtlas && !isDetailPage && <DeckButton />}
            {resting && (
              <button
                type="button"
                aria-label={newLabel}
                onClick={() =>
                  void updateAppSettings(
                    view === "comic" ? { deskComicId: null } : { deskDrawId: null },
                  )
                }
                className="flex min-h-11 min-w-11 items-center justify-center gap-1 px-2 text-[15px] font-medium"
              >
                <Plus size={19} />
                <span className="max-[379px]:hidden">{newLabel}</span>
              </button>
            )}
            <IconButton label={dict.console.title} onClick={() => setConsoleOpen(true)}>
              <SlidersHorizontal size={20} />
            </IconButton>
          </div>
        </header>

        <main className="flex flex-1 flex-col">
          {view === "desk" && (
            <DeskScreen
              activeDraw={activeDraw}
              draft={draft}
              onDraftChange={setDraft}
              onLookCloser={setCloseUp}
            />
          )}
          {view === "comic" && (
            <ComicScreen
              comic={activeComic}
              question={draft.question}
              onQuestionChange={(question) => setDraft({ ...draft, question })}
              onLookCloser={setCloseUp}
            />
          )}
          {view === "echo" && <EchoScreen />}
          {view === "atlas" &&
            (isCard ? (
              <CardPortrait
                key={cardId}
                cardId={cardId!}
                onLogForToday={(fromDeckId) => void logForToday(cardId!, fromDeckId)}
                onLookCloser={setCloseUp}
              />
            ) : shelf ? (
              <ShelfPage key={shelf.id} shelf={shelf} />
            ) : deck ? (
              <DeckPage key={deck.id} deck={deck} />
            ) : symbolId ? (
              <SymbolPage key={symbolId} symbolId={symbolId} onLookCloser={setCloseUp} />
            ) : (
              <AtlasScreen view={atlasView} onViewChange={setAtlasView} />
            ))}
        </main>

        <div className="bottom-dock">
          <UndoBar className="absolute inset-x-0 bottom-full" />
          <nav className="grid grid-cols-3 px-4 pt-1.5" aria-label={dict.nav.label}>
            {tabs.map(([key, label, Icon]) => {
              const active = key === "desk" ? onDesk : view === key;
              const target =
                key === "desk" ? (deskMode === "comic" && !onDesk ? "comic" : null) : key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    if (key === "desk" && onDesk) window.scrollTo(0, 0);
                    else void navigate({ search: target ? { view: target } : {} });
                  }}
                  className={`flex h-[52px] flex-col items-center justify-center gap-1 text-[13px] ${
                    active ? "font-medium text-ink" : "text-ink-muted"
                  }`}
                >
                  <Icon size={21} strokeWidth={active ? 2.2 : 1.7} />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        <CloseUpSheet target={closeUp} onClose={() => setCloseUp(null)} />
        <DeckSheet open={choosingDeck} onClose={() => setChoosingDeck(false)} />
        <ConsoleSheet open={consoleOpen} onClose={() => setConsoleOpen(false)} />
      </div>
    </JournalProvider>
  );
}
