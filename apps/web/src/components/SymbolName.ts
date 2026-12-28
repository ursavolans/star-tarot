import { STARTER_SYMBOLS } from "@tarot-learn/domain";
import { useJournal } from "../journal.tsx";

export function useSymbolName(): (symbolId: string) => string {
  const { customSymbols, settings } = useJournal();
  return (symbolId) =>
    [...customSymbols, ...STARTER_SYMBOLS].find((symbol) => symbol.id === symbolId)?.name[
      settings.locale
    ] ?? "";
}
