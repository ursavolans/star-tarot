import { createFastBackupZip, parseFastBackupZip, type AppSettings } from "@tarot-learn/domain";
import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import {
  exportFastBackupPayload,
  isStandalonePwa,
  restoreFastBackupPayload,
  updateAppSettings,
} from "../db/tarot-db.ts";
import { getDictionary } from "../i18n/index.ts";
import { BottomSheet } from "./BottomSheet.tsx";

interface ConsoleSheetProps {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
}

export function ConsoleSheet({ open, settings, onClose }: ConsoleSheetProps) {
  const dict = getDictionary(settings.locale);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const showInstallTip = !isStandalonePwa() && !settings.dismissedInstallTip;

  async function toggleReversed() {
    await updateAppSettings({ reversedEnabled: !settings.reversedEnabled });
  }

  async function handleExportZip() {
    const payload = await exportFastBackupPayload();
    const bytes = createFastBackupZip(payload, { includeObsidianMarkdown: true });
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const blob = new Blob([copy], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tarot-learn-backup-${payload.exportedAt.slice(0, 10)}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage(dict.console.backupDone);
  }

  async function handleRestoreZip(file: File) {
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const parsed = parseFastBackupZip(buf);
      await restoreFastBackupPayload(parsed);
      setStatusMessage(dict.console.restoreDone);
    } catch {
      setStatusMessage(dict.console.restoreError);
    }
  }

  return (
    <BottomSheet
      open={open}
      title={`${dict.console.title} · ${dict.console.kicker}`}
      onClose={onClose}
    >
      <div className="flex flex-col gap-3.5 text-[13.5px]">
        {showInstallTip && (
          <div className="lavender-capsule flex items-center justify-between gap-2 px-3.5 py-2.5 text-[12px]">
            <span>{dict.console.installTip}</span>
            <button
              type="button"
              onClick={() => void updateAppSettings({ dismissedInstallTip: true })}
              className="font-mono-meta shrink-0 text-[10.5px] underline"
            >
              {dict.console.dismiss}
            </button>
          </div>
        )}

        {/* Theme switch */}
        <div
          className="flex items-center justify-between border-b pb-3"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <span>{dict.console.theme}</span>
          <div
            className="inline-flex gap-1 rounded-full p-1"
            style={{ background: "var(--surface-subtle)" }}
          >
            {(
              [
                ["paper", dict.console.themePaper],
                ["cosmos", dict.console.themeCosmos],
              ] as const
            ).map(([t, lbl]) => (
              <button
                key={t}
                type="button"
                onClick={() => void updateAppSettings({ theme: t })}
                className="rounded-full px-2.5 py-1 text-[11.5px]"
                style={
                  settings.theme === t
                    ? { background: "var(--accent-primary)", color: "var(--ink-on-accent)" }
                    : { color: "var(--ink-secondary)" }
                }
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Language switch */}
        <div
          className="flex items-center justify-between border-b pb-3"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <span>{dict.console.language}</span>
          <div
            className="inline-flex gap-1 rounded-full p-1"
            style={{ background: "var(--surface-subtle)" }}
          >
            {(["ru", "en"] as const).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => void updateAppSettings({ locale: loc })}
                className="font-mono-meta rounded-full px-3 py-1 text-[11.5px] uppercase"
                style={
                  settings.locale === loc
                    ? { background: "var(--accent-primary)", color: "var(--ink-on-accent)" }
                    : { color: "var(--ink-secondary)" }
                }
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {/* Reversed cards toggle (FR-01.5, off by default) */}
        <div
          className="flex items-center justify-between gap-3 border-b pb-3"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div>
            <div>{dict.console.reversed}</div>
            <div className="font-mono-meta text-[10.5px]" style={{ color: "var(--ink-muted)" }}>
              {dict.console.reversedSub}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void toggleReversed()}
            className="font-mono-meta rounded-full px-3 py-1 text-[11px]"
            style={
              settings.reversedEnabled
                ? { background: "var(--accent-primary)", color: "var(--ink-on-accent)" }
                : {
                    background: "var(--surface-subtle)",
                    color: "var(--ink-secondary)",
                  }
            }
          >
            {settings.reversedEnabled ? "ON" : "OFF"}
          </button>
        </div>

        {/* Fast Journal Backup (.zip + Obsidian .md, FR-06.4) */}
        <div className="flex flex-col gap-2">
          <div>
            <div>{dict.console.backupTitle}</div>
            <div className="font-mono-meta text-[10.5px]" style={{ color: "var(--ink-muted)" }}>
              {dict.console.backupSub}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleExportZip()}
              className="inline-flex items-center justify-center gap-1.5 rounded-[12px] py-2.5 text-[12.5px] font-medium"
              style={{
                background: "var(--accent-primary)",
                color: "var(--ink-on-accent)",
              }}
            >
              <Download size={14} />
              <span>{dict.console.backupExport}</span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="passe-partout inline-flex items-center justify-center gap-1.5 rounded-[12px] py-2.5 text-[12.5px] font-medium"
            >
              <Upload size={14} />
              <span>{dict.console.backupImport}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".zip"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleRestoreZip(file);
                e.target.value = "";
              }}
            />
          </div>
          {statusMessage && (
            <p className="font-mono-meta text-[11px]" style={{ color: "var(--accent-gold-ink)" }}>
              {statusMessage}
            </p>
          )}
        </div>

        <p
          className="font-mono-meta text-center text-[10.5px]"
          style={{ color: "var(--ink-muted)" }}
        >
          {dict.console.localNote}
        </p>
      </div>
    </BottomSheet>
  );
}
