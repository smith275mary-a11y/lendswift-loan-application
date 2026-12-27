import type { Filters, Stock } from "@/types/stock";
export function filterStocks(stocks: Stock[], f: Filters): Stock[] {
  const q = f.query.trim().toLowerCase();
  const minP = f.minPrice === "" ? -Infinity : Number(f.minPrice);
  const maxP = f.maxPrice === "" ? Infinity : Number(f.maxPrice);
  const minC = f.minChange === "" ? -Infinity : Number(f.minChange);
  const maxC = f.maxChange === "" ? Infinity : Number(f.maxChange);
  const minM = f.minMarketCap === "" ? -Infinity : Number(f.minMarketCap);
  return stocks.filter(s =>
    (!q || s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)) &&
    (f.sector === "All sectors" || s.sector === f.sector) &&
    (f.exchange === "All" || s.exchange === f.exchange) &&
    s.price >= minP && s.price <= maxP &&
    s.changePct >= minC && s.changePct <= maxC &&
    s.marketCapCr >= minM && (!f.positiveOnly || s.changePct > 0)
  );
}
