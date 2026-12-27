import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { Filters, PriceUpdate, Stock } from "@/types/stock";
import { DEFAULT_FILTERS } from "@/types/stock";
type Store = {
  filters: Filters; selectedSymbol: string; watchlist: string[];
  livePrices: Record<string, PriceUpdate>; connection: "connecting" | "connected" | "disconnected";
  setFilters: (patch: Partial<Filters>) => void; resetFilters: () => void;
  select: (symbol: string) => void; toggleWatch: (symbol: string) => void;
  batchUpdate: (updates: PriceUpdate[]) => void; setConnection: (v: Store["connection"]) => void;
};
export const useStockStore = create<Store>()(immer((set) => ({
  filters: DEFAULT_FILTERS, selectedSymbol: "AST001", watchlist: ["AST001", "BLU002", "CED003"],
  livePrices: {}, connection: "connecting",
  setFilters: patch => set(s => { Object.assign(s.filters, patch); }),
  resetFilters: () => set(s => { s.filters = DEFAULT_FILTERS; }),
  select: symbol => set(s => { s.selectedSymbol = symbol; }),
  toggleWatch: symbol => set(s => {
    s.watchlist = s.watchlist.includes(symbol) ? s.watchlist.filter(x => x !== symbol) : [...s.watchlist, symbol];
  }),
  batchUpdate: updates => set(s => { updates.forEach(u => { s.livePrices[u.symbol] = u; }); }),
  setConnection: v => set(s => { s.connection = v; })
})));
