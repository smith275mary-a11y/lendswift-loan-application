export type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };
export type Point = { time: number; value: number };
export function sma(data: Candle[], period = 20): Point[] {
  const out: Point[] = [];
  for (let i = period - 1; i < data.length; i++) {
    const window = data.slice(i - period + 1, i + 1);
    out.push({ time: data[i].time, value: window.reduce((a, c) => a + c.close, 0) / period });
  }
  return out;
}
export function ema(data: Candle[], period = 12): Point[] {
  if (!data.length) return [];
  const k = 2 / (period + 1); let value = data[0].close;
  return data.map((c, i) => {
    value = i === 0 ? c.close : c.close * k + value * (1 - k);
    return { time: c.time, value };
  });
}
export function bollinger(data: Candle[], period = 20, multiplier = 2) {
  const mid = sma(data, period);
  return mid.map((p, i) => {
    const slice = data.slice(i, i + period);
    const mean = p.value;
    const sd = Math.sqrt(slice.reduce((sum, c) => sum + (c.close - mean) ** 2, 0) / period);
    return { time: p.time, upper: mean + multiplier * sd, middle: mean, lower: mean - multiplier * sd };
  });
}
export function rsi(data: Candle[], period = 14): Point[] {
  if (data.length <= period) return [];
  let gains = 0, losses = 0;
  for (let i = 1; i <= period; i++) {
    const d = data[i].close - data[i - 1].close;
    gains += Math.max(0, d); losses += Math.max(0, -d);
  }
  let avgGain = gains / period, avgLoss = losses / period;
  const out: Point[] = [{ time: data[period].time, value: avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss) }];
  for (let i = period + 1; i < data.length; i++) {
    const d = data[i].close - data[i - 1].close;
    avgGain = (avgGain * (period - 1) + Math.max(0, d)) / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(0, -d)) / period;
    out.push({ time: data[i].time, value: avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss) });
  }
  return out;
}
export function volumeProfile(data: Candle[], buckets = 12) {
  if (!data.length) return [];
  const lo = Math.min(...data.map(c => c.low)), hi = Math.max(...data.map(c => c.high));
  const step = (hi - lo || 1) / buckets;
  const bins = Array.from({ length: buckets }, (_, i) => ({ price: lo + step * (i + .5), volume: 0 }));
  data.forEach(c => {
    const idx = Math.min(buckets - 1, Math.floor((c.close - lo) / step));
    bins[idx].volume += c.volume;
  });
  return bins;
}
