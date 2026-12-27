import { describe, expect, it } from "vitest";
import { filterStocks } from "./filterEngine";
import { createMockStocks } from "./mockData";
import { DEFAULT_FILTERS } from "@/types/stock";
describe("filterStocks", () => {
  const stocks = createMockStocks(5200);
  it("returns full universe with default filters", () => expect(filterStocks(stocks, DEFAULT_FILTERS)).toHaveLength(5200));
  it("applies sector and positive-only filters", () => {
    const rows = filterStocks(stocks, {...DEFAULT_FILTERS, sector:"Banking", positiveOnly:true});
    expect(rows.every(s=>s.sector==="Banking" && s.changePct>0)).toBe(true);
  });
  it("searches symbol and company names", () => {
    const rows = filterStocks(stocks, {...DEFAULT_FILTERS, query:stocks[0].symbol.toLowerCase()});
    expect(rows.some(s=>s.symbol===stocks[0].symbol)).toBe(true);
  });
});
