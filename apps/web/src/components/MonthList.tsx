import { groupByMonth } from "@tarot-learn/domain";
import { ChevronDown } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useJournal } from "../journal.tsx";

/** Entries by month: the newest one starts open, older ones fold (FR-02.4). */
export function MonthList<T extends { id: string; createdAt: string; isAnchor?: boolean }>({
  items,
  allOpen,
  timeline = false,
  renderItem,
}: {
  items: readonly T[];
  /** A chosen filter opens every match at once. */
  allOpen: boolean;
  /** Draws vertical Echo thread with diamond anchor nodes (`DS-08`). */
  timeline?: boolean;
  renderItem: (item: T) => ReactNode;
}) {
  const { settings } = useJournal();
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const months = useMemo(() => groupByMonth(items, settings.locale), [items, settings.locale]);

  return months.map((month, index) => {
    const isOpen = toggled[month.key] ?? (index === 0 || allOpen);
    return (
      <section key={month.key} className="mt-2">
        <h3>
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setToggled((prev) => ({ ...prev, [month.key]: !isOpen }))}
            className="flex min-h-11 w-full items-center gap-2 font-mono text-[12px] uppercase tracking-[0.04em] text-ink-muted"
          >
            {month.label}
            <span className="text-gold-ink">{month.entries.length}</span>
            <ChevronDown
              size={16}
              className={`ml-auto transition-transform ${isOpen ? "" : "-rotate-90"}`}
            />
          </button>
        </h3>
        {isOpen && (
          <ul className={timeline ? "tl-list" : "border-b border-hairline"}>
            {month.entries.map((item) => (
              <li
                key={item.id}
                data-anchor={item.isAnchor ? "true" : undefined}
                className={timeline ? "tl-item" : "border-t border-hairline"}
              >
                {timeline && <span className="tl-node" aria-hidden="true" />}
                {renderItem(item)}
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  });
}
