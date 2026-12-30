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
import { useEffect, useMemo, useRef, useState } from "react";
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
import { IconButton } from "./controls.tsx";
import { DeckPage } from "./decks/DeckPage.tsx";
import { DeckButton, DeckSheet } from "./decks/DeckSheet.tsx";
import { DeskScreen, EMPTY_DRAFT } from "./DeskScreen.tsx";
import { EchoScreen } from "./EchoScreen.tsx";
import { Sky, type DeskAttentionState } from "./Sky.tsx";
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

  const shellRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  const [consoleOpen, setConsoleOpen] = useState(false);
  const [choosingDeck, setChoosingDeck] = useState(false);
  const [closeUp, setCloseUp] = useState<CloseUpTarget | null>(null);
  const [deskState, setDeskState] = useState<DeskAttentionState>("rest");
  const [guestAway, setGuestAway] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
      localStorage.setItem("locale-hint", locale);
    } catch {
      // Private browsing can refuse storage; the hint is only cosmetic.
    }
  }, [theme, locale]);

  // Reset scroll mask & Desk attention state on route switches.
  useEffect(() => {
    setDeskState("rest");
    setGuestAway(false);
    setScrolled(false);
    mainRef.current?.scrollTo(0, 0);
  }, [view, cardId, shelfId, symbolId, deckId]);

  // Continuous iOS Safari visualViewport tracking so entering `write` never jumps on frame 1 (`DS-18`, `TS-08`).
  useEffect(() => {
    const shell = shellRef.current;
    const vv = window.visualViewport;
    if (!shell || !vv) return;

    let rafId = 0;
    const isWriting = deskState === "write";

    function applyViewport() {
      if (!shell || !vv) return;
      shell.style.setProperty("--vv-h", `${Math.round(vv.height)}px`);
      if (!isWriting) {
        shell.style.removeProperty("transform");
        return;
      }
      if (window.scrollY !== 0) window.scrollTo(0, 0);
      const top = Math.round(vv.offsetTop);
      shell.style.transform = top > 0 ? `translateY(${top}px)` : "";
    }

    function syncViewport() {
      applyViewport();
      window.cancelAnimationFrame(rafId);
      if (isWriting) {
        rafId = window.requestAnimationFrame(applyViewport);
      }
    }

    syncViewport();
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);
    return () => {
      window.cancelAnimationFrame(rafId);
      vv.removeEventListener("resize", syncViewport);
      vv.removeEventListener("scroll", syncViewport);
      if (isWriting) shell.style.removeProperty("transform");
    };
  }, [deskState]);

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

  const effectiveDeskState: DeskAttentionState =
    view === "desk" ? (activeDraw ? deskState : "empty") : "rest";
  const isLook = effectiveDeskState === "look";
  const isWrite = effectiveDeskState === "write";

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
      <div
        ref={shellRef}
        className="app-shell"
        data-page={view}
        data-detail={isDetailPage ? "true" : undefined}
        data-state={effectiveDeskState}
      >
        <Sky
          page={view}
          isDetail={isDetailPage}
          isPortrait={isCard}
          anchored={Boolean(view === "desk" && activeDraw?.isAnchor)}
          guestAway={guestAway}
          theme={settings.theme}
          backgroundDepth={settings.backgroundDepth}
          shimmerMode={settings.shimmerMode}
        />

        <div className="shell-column">
          <header
            className="shell-header"
            aria-hidden={isLook || undefined}
            inert={isLook || isWrite || undefined}
          >
            {isDetailPage ? (
              <button
                type="button"
                onClick={() =>
                  canGoBack ? router.history.back() : void navigate({ search: { view: "atlas" } })
                }
                className="header-pill"
              >
                <ChevronLeft size={20} />
                {dict.nav.back}
              </button>
            ) : onDesk ? (
              <div role="group" aria-label={dict.desk.modeLabel} className="header-tabs">
                {(
                  [
                    ["desk", dict.desk.modeCard],
                    ["comic", dict.desk.modeComic],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={view === mode}
                    onClick={() =>
                      void navigate({ search: mode === "comic" ? { view: "comic" } : {} })
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : (
              <h1 className="page-title">{dict.nav[view]}</h1>
            )}

            <div className="header-right">
              {inAtlas && !isDetailPage && <DeckButton className="header-pill-sm" />}
              {resting && (
                <button
                  type="button"
                  aria-label={newLabel}
                  onClick={() =>
                    void updateAppSettings(
                      view === "comic" ? { deskComicId: null } : { deskDrawId: null },
                    )
                  }
                  className="header-ghost"
                >
                  <Plus size={18} />
                  <span className="max-[379px]:hidden">{newLabel}</span>
                </button>
              )}
              <IconButton
                label={dict.console.title}
                className={isDetailPage || !onDesk ? "text-ink" : "text-ink-secondary"}
                onClick={() => setConsoleOpen(true)}
              >
                <SlidersHorizontal size={19} />
              </IconButton>
            </div>
          </header>

          <main
            ref={mainRef}
            onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 4)}
            className={`shell-main ${scrolled ? "is-scrolled" : ""}`}
          >
            {view === "desk" && (
              <DeskScreen
                activeDraw={activeDraw}
                draft={draft}
                onDraftChange={setDraft}
                onLookCloser={setCloseUp}
                deskState={effectiveDeskState}
                onDeskStateChange={setDeskState}
                onGuestAwayChange={setGuestAway}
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

          <div
            className="bottom-dock"
            aria-hidden={isLook || undefined}
            inert={isLook || isWrite || undefined}
          >
            <UndoBar className="absolute inset-x-0 bottom-full" />
            <nav className="dock-nav" aria-label={dict.nav.label}>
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
                      if (key === "desk" && onDesk) {
                        mainRef.current?.scrollTo(0, 0);
                        mainRef.current?.querySelector(".desk-scroll-area")?.scrollTo(0, 0);
                      } else {
                        void navigate({ search: target ? { view: target } : {} });
                      }
                    }}
                    className="dock-btn"
                  >
                    <Icon size={20} strokeWidth={active ? 2 : 1.65} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <CloseUpSheet target={closeUp} onClose={() => setCloseUp(null)} />
        <DeckSheet open={choosingDeck} onClose={() => setChoosingDeck(false)} />
        <ConsoleSheet open={consoleOpen} onClose={() => setConsoleOpen(false)} />
      </div>
    </JournalProvider>
  );
}
