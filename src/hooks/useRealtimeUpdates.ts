"use client";
import { useEffect, useRef } from "react";
import { useStockStore } from "@/stores/stockStore";
import type { PriceUpdate } from "@/types/stock";
const BACKOFF = [1000, 2000, 4000, 8000, 16000];
export function useRealtimeUpdates() {
  const ws = useRef<WebSocket | null>(null);
  const attempt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<Map<string, PriceUpdate>>(new Map());
  const raf = useRef<number | null>(null);
  const batchUpdate = useStockStore(s => s.batchUpdate);
  const setConnection = useStockStore(s => s.setConnection);
  useEffect(() => {
    let stopped = false;
    const flush = () => {
      if (pending.current.size) batchUpdate(Array.from(pending.current.values()));
      pending.current.clear(); raf.current = null;
    };
    const connect = () => {
      if (stopped) return;
      setConnection("connecting");
      const socket = new WebSocket(process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3001");
      ws.current = socket;
      socket.onopen = () => { attempt.current = 0; setConnection("connected"); };
      socket.onmessage = event => {
        try {
          const update = JSON.parse(String(event.data)) as PriceUpdate;
          pending.current.set(update.symbol, update);
          if (raf.current === null) raf.current = requestAnimationFrame(flush);
        } catch { /* Ignore malformed simulation messages. */ }
      };
      socket.onerror = () => socket.close();
      socket.onclose = () => {
        if (stopped) return;
        setConnection("disconnected");
        const delay = BACKOFF[Math.min(attempt.current++, BACKOFF.length - 1)];
        timer.current = setTimeout(connect, delay);
      };
    };
    connect();
    return () => {
      stopped = true;
      if (timer.current) clearTimeout(timer.current);
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      ws.current?.close();
    };
  }, [batchUpdate, setConnection]);
}
