import { CARD_BACK_ID, parseBackupZip } from "@tarot-learn/domain";
import { ChevronRight, Download, Images, Lock, Upload } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { restoreBackup, updateAppSettings } from "../db/tarot-db.ts";
import { downloadBackup } from "../download-backup.ts";
import { formatDay, formatDeckHint, formatSize, getDictionary } from "../i18n/index.ts";
import { useDeckName, useJournal } from "../journal.tsx";
import { isAccessLockConfigured, lockAppAccess } from "./AccessGate.tsx";
import { BottomSheet } from "./BottomSheet.tsx";
import { CardThumb } from "./CardArt.tsx";
import { Button, Segmented, Toggle } from "./controls.tsx";
import { InstallTip } from "./InstallTip.tsx";
import { requestDeviceDepthPermission } from "./Sky.tsx";

type Backup = ReturnType<typeof parseBackupZip>;

export function ConsoleSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, dict, draws, comics, decks, activeDeck, chooseDeck } = useJournal();
  const deckName = useDeckName();
  const [status, setStatus] = useState<string | null>(null);
  const [pendingRestore, setPendingRestore] = useState<Backup | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [isPacking, setIsPacking] = useState(false);
  const photos = decks.flatMap((deck) => Object.values(deck.images));

  function close() {
    setStatus(null);
    setPendingRestore(null);
    onClose();
  }

  async function handleExport(scope: "journal" | "media") {
    setIsPacking(true);
    try {
      await downloadBackup(scope);
      setStatus(dict.console.backupDone);
    } catch {
      setStatus(dict.console.backupError);
    }
    setIsPacking(false);
  }

  async function handleFile(file: File) {
    setStatus(null);
    try {
      setPendingRestore(parseBackupZip(new Uint8Array(await file.arrayBuffer())));
    } catch {
      setPendingRestore(null);
      setStatus(dict.console.restoreError);
    }
  }

  async function confirmRestore({ payload, images }: Backup) {
    await restoreBackup(payload, images);
    setPendingRestore(null);
    setStatus(getDictionary(payload.settings.locale).console.restoreDone);
  }

  return (
    <BottomSheet
      open={open}
      title={dict.console.title}
      closeLabel={dict.common.close}
      onClose={close}
    >
      <div className="flex flex-col gap-5">
        <InstallTip />

        <Setting title={dict.console.deck}>
          <button
            type="button"
            onClick={() => {
              close();
              chooseDeck();
            }}
            className="flex w-full items-center gap-3.5 text-left active:opacity-70"
          >
            <CardThumb cardId={CARD_BACK_ID} className="h-[60px] shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="font-display block truncate text-[19px]">
                {deckName(activeDeck)}
              </span>
              <span className="text-[14px] text-ink-secondary">
                {formatDeckHint(activeDeck, settings.locale)}
              </span>
            </span>
            <ChevronRight size={19} className="shrink-0 text-ink-muted" />
          </button>
        </Setting>

        <Setting title={dict.console.theme}>
          <Segmented
            label={dict.console.theme}
            value={settings.theme}
            options={[
              ["paper", dict.console.themePaper],
              ["cosmos", dict.console.themeCosmos],
            ]}
            onChange={(theme) => void updateAppSettings({ theme })}
          />
        </Setting>

        <Toggle
          title={dict.console.depth}
          detail={dict.console.depthSub}
          checked={settings.backgroundDepth}
          onChange={(backgroundDepth) => {
            if (backgroundDepth) void requestDeviceDepthPermission();
            void updateAppSettings({ backgroundDepth });
          }}
        />

        <Setting title={dict.console.shimmer}>
          <Segmented
            label={dict.console.shimmer}
            value={settings.shimmerMode}
            options={[
              ["together", dict.console.shimmerTogether],
              ["trail", dict.console.shimmerTrail],
              ["off", dict.console.shimmerOff],
            ]}
            onChange={(shimmerMode) => void updateAppSettings({ shimmerMode })}
          />
        </Setting>

        <Setting title={dict.console.language}>
          <Segmented
            label={dict.console.language}
            value={settings.locale}
            options={[
              ["ru", "Русский"],
              ["en", "English"],
            ]}
            onChange={(locale) => void updateAppSettings({ locale })}
          />
        </Setting>

        <Toggle
          title={dict.console.mix}
          detail={dict.console.mixSub}
          checked={settings.mixDecks}
          onChange={(mixDecks) => void updateAppSettings({ mixDecks })}
        />

        <Toggle
          title={dict.console.reversed}
          detail={dict.console.reversedSub}
          checked={settings.reversedEnabled}
          onChange={(reversedEnabled) => void updateAppSettings({ reversedEnabled })}
        />

        <section className="border-t border-hairline pt-5">
          <h2 className="text-[16px]">{dict.console.backupTitle}</h2>
          <p className="mt-0.5 text-[14px] leading-snug text-ink-secondary">
            {dict.console.backupSub}
          </p>

          {pendingRestore ? (
            <div role="alert" className="mt-3 rounded-capsule border border-ink-muted p-4">
              <p className="text-[16px] leading-snug">{dict.console.restoreConfirm}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
                {dict.console.restoreInFile}:{" "}
                {pendingRestore.payload.draws.length + pendingRestore.payload.comics.length}
                <br />
                {dict.console.restoreInApp}: {draws.length + comics.length}
                {pendingRestore.payload.decks.length > 0 && (
                  <>
                    <br />
                    {pendingRestore.images.length > 0
                      ? `${dict.console.restorePhotos}: ${pendingRestore.images.length}`
                      : dict.console.restoreNoPhotos}
                  </>
                )}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <Button tone="quiet" onClick={() => setPendingRestore(null)}>
                  {dict.common.cancel}
                </Button>
                <Button onClick={() => void confirmRestore(pendingRestore)}>
                  {dict.console.restoreReplace}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <Button disabled={isPacking} onClick={() => void handleExport("journal")}>
                <Download size={17} />
                {dict.console.backupExport}
              </Button>
              <Button tone="quiet" onClick={() => fileRef.current?.click()}>
                <Upload size={17} />
                {dict.console.backupImport}
              </Button>
              {photos.length > 0 && (
                <Button
                  tone="quiet"
                  className="col-span-2"
                  disabled={isPacking}
                  onClick={() => void handleExport("media")}
                >
                  <Images size={17} />
                  {dict.console.backupMedia}
                  <span className="font-normal text-ink-muted">
                    {formatSize(
                      photos.reduce((sum, photo) => sum + photo.size, 0),
                      settings.locale,
                    )}
                  </span>
                </Button>
              )}
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept=".zip"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleFile(file);
              event.target.value = "";
            }}
          />

          <p role="status" className="mt-2.5 text-[14px] text-ink-secondary">
            {status ??
              (settings.lastBackupAt
                ? `${dict.console.backupLast}: ${formatDay(settings.lastBackupAt, settings.locale).toLowerCase()}`
                : dict.console.backupNever)}
            {!status && photos.length > 0 && (
              <>
                <br />
                {settings.lastMediaBackupAt
                  ? `${dict.console.mediaLast}: ${formatDay(settings.lastMediaBackupAt, settings.locale).toLowerCase()}`
                  : dict.console.mediaNever}
              </>
            )}
          </p>
        </section>

        {isAccessLockConfigured() && (
          <section className="border-t border-hairline pt-5">
            <Button
              tone="quiet"
              className="w-full"
              onClick={() => {
                close();
                lockAppAccess();
              }}
            >
              <Lock size={17} />
              {dict.access.lockNow}
            </Button>
          </section>
        )}

        <p className="text-center text-[14px] text-ink-muted">{dict.console.localNote}</p>
      </div>
    </BottomSheet>
  );
}

function Setting({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-[16px]">{title}</h2>
      {children}
    </section>
  );
}
