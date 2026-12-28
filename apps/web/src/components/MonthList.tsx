import { groupByMonth } from "@tarot-learn/domain";
import { ChevronDown } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useJournal } from "../journal.tsx";

/** Entries by month: the newest one starts open, older ones fold (FR-02.4). */
export function MonthList<T extends { id: string; createdAt: string }>({
  items,
  allOpen,
  renderItem,
}: {
  items: readonly T[];
  /** A chosen filter opens every match at once. */
  allOpen: boolean;
  renderItem: (item: T) => ReactNode;
}) {
  const { settings } = useJournal();
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const months = useMemo(() => groupByMonth(items, settings.locale), [items, settings.locale]);

  return months.map((month, index) => {
    const isOpen = toggled[month.key] ?? (index === 0 || allOpen);
    return (
      <section key={month.key}>
        <h3>
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setToggled((prev) => ({ ...prev, [month.key]: !isOpen }))}
            className="flex min-h-12 w-full items-center gap-2 text-[14px] text-ink-secondary"
          >
            {month.label}
            <span className="font-mono text-[13px] text-ink-muted">{month.entries.length}</span>
            <ChevronDown
              size={17}
              className={`ml-auto transition-transform ${isOpen ? "" : "-rotate-90"}`}
            />
          </button>
        </h3>
        {isOpen && (
          <ul className="border-b border-hairline">
            {month.entries.map((item) => (
              <li key={item.id} className="border-t border-hairline">
                {renderItem(item)}
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  });
}
