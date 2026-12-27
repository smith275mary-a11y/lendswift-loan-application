export type Stock = {
  symbol: string; name: string; sector: string; exchange: "NSE" | "BSE";
  price: number; changePct: number; volume: number; marketCapCr: number;
  pe: number; roe: number; debtToEquity: number; dividendYield: number;
  high52w: number; low52w: number; volatility: number;
};
export type PriceUpdate = { symbol: string; price: number; changePct: number; volume: number; ts: number };
export type NumericRange = { min?: number; max?: number };
export type Filters = {
  query: string; sector: string; exchange: string; minPrice: string; maxPrice: string;
  minChange: string; maxChange: string; minMarketCap: string; positiveOnly: boolean;
};
export const DEFAULT_FILTERS: Filters = {
  query: "", sector: "All sectors", exchange: "All", minPrice: "", maxPrice: "",
  minChange: "", maxChange: "", minMarketCap: "", positiveOnly: false
};
