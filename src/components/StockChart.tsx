"use client";
import { useEffect, useMemo, useRef } from "react";
import { createChart, ColorType, type IChartApi, type ISeriesApi, type UTCTimestamp } from "lightweight-charts";
import { createCandles } from "@/lib/mockCandles";
import { bollinger, ema, rsi, sma, volumeProfile } from "@/lib/indicators";
import { useStockStore } from "@/stores/stockStore";
export function StockChart({ symbol, price }: { symbol: string; price: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const candles = useMemo(() => createCandles(price), [symbol]);
  const bands = useMemo(() => bollinger(candles), [candles]);
  const sma20 = useMemo(() => sma(candles, 20), [candles]);
  const ema12 = useMemo(() => ema(candles, 12), [candles]);
  const rsi14 = useMemo(() => rsi(candles, 14), [candles]);
  const profile = useMemo(() => volumeProfile(candles), [candles]);
  useEffect(() => {
    if (!ref.current) return;
    const chart = createChart(ref.current, {
      width: ref.current.clientWidth, height: 330,
      layout: { background: { type: ColorType.Solid, color: "#121a27" }, textColor: "#9aa8bb" },
      grid: { vertLines: { color: "#202b3c" }, horzLines: { color: "#202b3c" } },
      rightPriceScale: { borderColor: "#2a3547" }, timeScale: { borderColor: "#2a3547" }
    });
    chartRef.current = chart;
    const series = chart.addCandlestickSeries({ upColor: "#35d3a0", downColor: "#ff6b78", borderVisible: false, wickUpColor: "#35d3a0", wickDownColor: "#ff6b78" });
    candleSeriesRef.current = series;
    series.setData(candles.map(c => ({ ...c, time: c.time as UTCTimestamp })));
    const line = (color: string, data: {time:number;value:number}[]) => {
      const s = chart.addLineSeries({ color, lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
      s.setData(data.map(p => ({ time: p.time as UTCTimestamp, value: p.value })));
    };
    line("#f4c95d", sma20);
    line("#7aa7ff", ema12);
    line("#b78cff", bands.map(b => ({ time: b.time, value: b.upper })));
    line("#b78cff", bands.map(b => ({ time: b.time, value: b.lower })));
    chart.timeScale().fitContent();
    const observer = new ResizeObserver(entries => {
      const width = entries[0]?.contentRect.width;
      if (width) chart.applyOptions({ width });
    });
    observer.observe(ref.current);
    return () => { observer.disconnect(); chart.remove(); chartRef.current = null; candleSeriesRef.current = null; };
  }, [candles, sma20, ema12, bands]);
  useEffect(() => {
    const last = candles[candles.length - 1];
    if (!last || !candleSeriesRef.current) return;
    candleSeriesRef.current.update({
      time: last.time as UTCTimestamp, open: last.open,
      high: Math.max(last.high, price), low: Math.min(last.low, price),
      close: price
    });
  }, [price, candles]);
  const rsiLatest = rsi14.at(-1)?.value ?? 50;
  const maxVol = Math.max(...profile.map(x => x.volume), 1);
  return <div className="space-y-3">
    <div ref={ref} className="w-full" />
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      <div className="rounded-lg bg-[#0d1420] p-3"><div className="muted text-xs">RSI (14)</div><div className="mt-1 text-lg font-semibold">{rsiLatest.toFixed(1)}</div><div className="muted text-xs">70 overbought · 30 oversold</div></div>
      <div className="rounded-lg bg-[#0d1420] p-3"><div className="muted text-xs">Volume profile</div><div className="mt-2 flex h-7 items-end gap-1">{profile.map((b,i)=><span key={i} title={`₹${b.price.toFixed(2)} · ${Math.round(b.volume)} vol`} className="flex-1 rounded-t bg-[#6c8fd7]" style={{height:`${Math.max(8,b.volume/maxVol*100)}%`}} />)}</div></div>
      <div className="rounded-lg bg-[#0d1420] p-3"><div className="muted text-xs">Overlays</div><div className="mt-1 text-sm">SMA 20 · EMA 12 · Bollinger upper/lower</div><div className="muted text-xs">5 indicator calculations</div></div>
    </div>
  </div>;
}
