# EquityPulse — Real-Time Stock Screener

A React 18 / Next.js 14 / TypeScript engineering demo for the Zetheta stock-screener brief. The application uses **synthetic instruments and simulated prices only**. It does not connect to an exchange, broker, or order-management system.

## Features implemented

- 5,200 deterministic mock NSE/BSE-style instruments.
- TanStack Table sorting + TanStack Virtual windowed rendering (fixed 52px rows, 12-row overscan).
- Multi-criteria filtering: text, sector, exchange, price range, percentage-change range, market-cap floor, positive-only toggle.
- Zustand + Immer for filters, selected symbol, watchlist, live-price deltas, and connection status.
- Lightweight Charts candlestick view with SMA(20), EMA(12), Bollinger upper/lower bands, RSI(14), and volume profile.
- Standalone `ws` simulation server; browser hook reconnects with exponential backoff and batches incoming deltas using `requestAnimationFrame`.
- Unit tests for core filter logic; TypeScript strict mode.
- Indian number formatting for INR and market-cap Crore display.

## Run locally

Requirements: Node.js 20 LTS and npm.

```bash
npm install
cp .env.example .env.local
npm run dev:all
```

Open http://localhost:3000. `npm run dev:all` starts Next.js and the WebSocket simulator. If you prefer separate terminals, use `npm run dev` and `npm run ws`.

## Validation commands

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

## Performance validation (do not invent results)

The brief's target thresholds are: LCP <2.5s, filter <200ms for 5,000 rows, sort <150ms, scroll >55 FPS, memory <150MB, WebSocket receipt-to-render <50ms, TTI <3.5s, CLS <0.1.

The UI reports the measured synchronous filter computation duration using `performance.now()`. This is a local runtime measurement, not a certified benchmark. Before submission, run the app in a production build on the target device and record:
- Browser, OS, CPU, RAM, viewport, browser version, build commit.
- 20+ repeated filter/sort runs; report median and p95, not only the best run.
- Chrome Performance trace for scrolling FPS and React Profiler commit durations.
- Chrome Task Manager memory after loading all 5,200 records.
- Lighthouse mobile and desktop reports; record LCP, TTI/TBT, CLS.
- WebSocket receive timestamp to next committed UI frame.
- Browser/network conditions and whether extensions were disabled.

Use `docs/PERFORMANCE_REPORT.md` to record actual values. Never claim a threshold passed until measured.

## Architecture

See `docs/ARCHITECTURE.md` for the component, state, data-flow, and resilience decisions.

## Project brief mapping

| Brief requirement | Implementation |
|---|---|
| React 18 / Next.js 14 App Router | `src/app` |
| Strict TypeScript | `tsconfig.json` |
| 5,000+ records | `src/lib/mockData.ts` (5,200) |
| TanStack Table + virtual scroll | `src/components/Screener.tsx` |
| Zustand state | `src/stores/stockStore.ts` |
| Advanced filters | `src/lib/filterEngine.ts` + controlled inputs |
| Five indicators | `src/lib/indicators.ts`, `StockChart.tsx` |
| WebSocket simulation | `server/ws-server.ts`, `useRealtimeUpdates.ts` |
| Benchmarks | `docs/PERFORMANCE_REPORT.md` |
| Tests | `src/lib/filterEngine.test.ts` |

## Limitations / next hardening steps

1. The chart's RSI and volume profile are presented as companion panels; RSI is not yet a synchronized second Lightweight Charts pane.
2. The WebSocket simulator is a local Node process, not a managed production streaming service. Add authentication, origin checks, heartbeat/ping, bounded fan-out, backpressure, and server-side sector-correlated shocks before production.
3. The mock dataset is generated in memory; replace with a validated API and TanStack Query cache for server state.
4. Add error boundaries around grid, filter, and chart feature boundaries, plus integration/E2E tests and accessibility/keyboard navigation.
5. Add server-side symbol detail routes, watchlist persistence, and deployment configuration before public hosting.

## Confidentiality and submission

This repository template is intended to remain private. Do not publish it publicly. Zetheta's private repository invitation and final transfer must be handled through its official workflow by the account holder. Do not include credentials or API keys.
