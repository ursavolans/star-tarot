import { AppSettingsSchema, type DrawEntry } from "@tarot-learn/domain";
import { useLiveQuery } from "dexie-react-hooks";
import { BookOpen, CircleDot, SlidersHorizontal, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, db, requestPersistentStorage } from "../db/tarot-db.ts";
import { getDictionary } from "../i18n/index.ts";
import { AtlasScreen } from "./AtlasScreen.tsx";
import { ConsoleSheet } from "./ConsoleSheet.tsx";
import { DeskScreen } from "./DeskScreen.tsx";
import { EchoScreen } from "./EchoScreen.tsx";

type PrimaryTab = "desk" | "echo" | "atlas";

export function AppShell() {
  const [tab, setTab] = useState<PrimaryTab>("desk");
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [activeDrawId, setActiveDrawId] = useState<string | null>(null);
  const [selectedAtlasCardId, setSelectedAtlasCardId] = useState<string | null>(null);

  const settingsRow = useLiveQuery(() => db.settings.get("app"));
  const settings = settingsRow ? AppSettingsSchema.parse(settingsRow.value) : DEFAULT_SETTINGS;

  const draws = useLiveQuery(() => db.draws.orderBy("createdAt").reverse().toArray()) ?? [];
  const personalMeanings =
    useLiveQuery(() => db.personalMeanings.orderBy("createdAt").reverse().toArray()) ?? [];

  const dict = getDictionary(settings.locale);

  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.lang = settings.locale;
  }, [settings.theme, settings.locale]);

  const todayFormatted = new Intl.DateTimeFormat(settings.locale === "ru" ? "ru-RU" : "en-US", {
    day: "numeric",
    month: "short",
  }).format(new Date());

  const headerKicker =
    tab === "desk"
      ? `${todayFormatted} · ${dict.desk.kicker}`
      : tab === "echo"
        ? `${draws.length} · ${dict.echo.title}`
        : dict.atlas.kicker;

  const headerTitle =
    tab === "desk" ? dict.nav.desk : tab === "echo" ? dict.nav.echo : dict.nav.atlas;

  async function placeCardFromAtlas(cardId: string) {
    const entry: DrawEntry = {
      id: `draw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      deckId: settings.activeDeckId,
      cardId,
      orientation: "upright",
      question: "",
      lens: null,
      firstThought: "",
      outcomeText: "",
      outcomeUpdatedAt: null,
      isAnchor: false,
      source: "table",
      hasPhoto: false,
    };
    await db.draws.put(entry);
    setActiveDrawId(entry.id);
    setSelectedAtlasCardId(null);
    setTab("desk");
  }

  return (
    <div className="app-shell">
      {/* Calm Header + Orbit 3 Console trigger */}
      <header className="flex items-center justify-between px-5 pb-2 pt-4">
        <div className="flex flex-col">
          <span
            className="font-mono-meta text-[10.5px] uppercase tracking-wider"
            style={{ color: "var(--ink-muted)" }}
          >
            {headerKicker}
          </span>
          <h1 className="font-display text-[24px] leading-tight">{headerTitle}</h1>
        </div>

        <button
          type="button"
          onClick={() => setConsoleOpen(true)}
          aria-label={dict.console.title}
          className="passe-partout flex h-9 w-9 items-center justify-center rounded-full"
          style={{ borderRadius: "999px", color: "var(--ink-secondary)" }}
        >
          <SlidersHorizontal size={16} />
        </button>
      </header>

      {/* Main screen */}
      <main className="flex flex-1 flex-col">
        {tab === "desk" && (
          <DeskScreen
            settings={settings}
            draws={draws}
            activeDrawId={activeDrawId}
            onSelectDraw={setActiveDrawId}
            onOpenCardPortrait={(cardId) => {
              setSelectedAtlasCardId(cardId);
              setTab("atlas");
            }}
          />
        )}

        {tab === "echo" && (
          <EchoScreen
            settings={settings}
            draws={draws}
            onOpenDrawOnDesk={(drawId) => {
              setActiveDrawId(drawId);
              setTab("desk");
            }}
          />
        )}

        {tab === "atlas" && (
          <AtlasScreen
            settings={settings}
            draws={draws}
            personalMeanings={personalMeanings}
            selectedCardId={selectedAtlasCardId}
            onSelectCard={setSelectedAtlasCardId}
            onPlaceCardOnDesk={(cardId) => void placeCardFromAtlas(cardId)}
          />
        )}
      </main>

      {/* Option B: 3 calm bottom tabs (Desk · Echo · Atlas) */}
      <nav className="bottom-nav grid grid-cols-3 gap-1.5 px-4 pt-2" aria-label="Primary">
        {(
          [
            ["desk", dict.nav.desk, Sparkles],
            ["echo", dict.nav.echo, CircleDot],
            ["atlas", dict.nav.atlas, BookOpen],
          ] as const
        ).map(([key, label, Icon]) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                if (key !== "atlas") setSelectedAtlasCardId(null);
              }}
              className="flex flex-col items-center gap-0.5 rounded-[12px] py-1.5 text-[11px] font-medium transition"
              style={
                active
                  ? { background: "var(--surface-subtle)", color: "var(--ink-primary)" }
                  : { color: "var(--ink-muted)" }
              }
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <ConsoleSheet open={consoleOpen} settings={settings} onClose={() => setConsoleOpen(false)} />
    </div>
  );
}
