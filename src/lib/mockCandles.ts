import type { Candle } from "./indicators";
export function createCandles(seedPrice: number, count = 180): Candle[] {
  let p = seedPrice; const now = Math.floor(Date.now() / 1000);
  return Array.from({ length: count }, (_, i) => {
    const drift = (Math.sin(i / 8) * .006) + (Math.random() - .48) * .025;
    const open = p; const close = Math.max(1, open * (1 + drift));
    const high = Math.max(open, close) * (1 + Math.random() * .012);
    const low = Math.min(open, close) * (1 - Math.random() * .012); p = close;
    return { time: (now - (count - i) * 86400) as number, open, high, low, close, volume: 50000 + Math.random() * 900000 };
  });
}
