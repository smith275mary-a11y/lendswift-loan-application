import type { Stock } from "@/types/stock";
const sectors = ["Banking", "IT", "Energy", "Healthcare", "FMCG", "Automobile", "Industrials", "Telecom", "Materials", "Consumer"];
const names = ["Aster", "BluePeak", "Cedar", "Delta", "Evergreen", "Frontier", "Granite", "Helio", "Indigo", "Juniper", "Keystone", "Lumina"];
const suffix = ["Industries", "Technologies", "Financial", "Systems", "Limited", "Holdings"];
export function createMockStocks(count = 5000): Stock[] {
  let seed = 731;
  const rand = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  return Array.from({ length: count }, (_, i) => {
    const price = 45 + rand() * 2850;
    const changePct = (rand() - .48) * 7;
    return {
      symbol: `${names[i % names.length].slice(0, 3).toUpperCase()}${String(i + 1).padStart(3, "0")}`,
      name: `${names[i % names.length]} ${suffix[i % suffix.length]}`,
      sector: sectors[i % sectors.length], exchange: i % 4 === 0 ? "BSE" : "NSE",
      price, changePct, volume: Math.floor(10000 + rand() * 9500000),
      marketCapCr: Math.floor(500 + rand() * 180000), pe: 8 + rand() * 52,
      roe: 4 + rand() * 28, debtToEquity: rand() * 2.8,
      dividendYield: rand() * 4.2, high52w: price * (1.05 + rand() * .45),
      low52w: price * (.5 + rand() * .35), volatility: .012 + rand() * .025
    };
  });
}
