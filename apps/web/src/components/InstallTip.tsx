import { isStandalonePwa, updateAppSettings } from "../db/tarot-db.ts";
import { useJournal } from "../journal.tsx";

/** Asks once to add the app to the Home Screen, and only in a browser tab (FR-06.8). */
export function InstallTip({ className = "" }: { className?: string }) {
  const { dict, settings } = useJournal();
  if (isStandalonePwa() || settings.dismissedInstallTip) return null;
  return (
    <div
      className={`lavender-capsule flex items-center gap-2 py-1.5 pr-1.5 pl-4 text-[14px] leading-snug ${className}`}
    >
      <p className="flex-1 py-1.5">{dict.console.installTip}</p>
      <button
        type="button"
        onClick={() => void updateAppSettings({ dismissedInstallTip: true })}
        className="min-h-11 shrink-0 px-2.5 font-medium"
      >
        {dict.console.dismiss}
      </button>
    </div>
  );
}
