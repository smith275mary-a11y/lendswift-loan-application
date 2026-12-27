# Performance Report — Measurement Template

**Status: NOT YET MEASURED.** This project source includes an on-screen filter timer, but no target-device benchmark has been run in this environment. Do not present targets as achieved results.

## Required target thresholds from the project brief

| Metric | Target | Actual | Status |
|---|---:|---:|---|
| LCP | < 2.5 s | TBD | Not measured |
| Filter response (5,000 rows) | < 200 ms | TBD | Not measured |
| Sort response (5,000 rows) | < 150 ms | TBD | Not measured |
| Scroll frame rate | > 55 FPS | TBD | Not measured |
| Memory (5,000 rows) | < 150 MB | TBD | Not measured |
| WebSocket receipt-to-render | < 50 ms | TBD | Not measured |
| TTI | < 3.5 s | TBD | Not measured |
| CLS | < 0.1 | TBD | Not measured |

## Test environment

- Date/time:
- Git commit:
- Node:
- Browser/version:
- OS:
- CPU:
- RAM:
- Viewport/device scale:
- Production build?:
- Network profile:
- Extensions disabled?:

## Procedure

1. `npm run build && npm start`; do not benchmark the development server.
2. Load the 5,200-record universe and wait for initial render.
3. Run at least 20 representative filter changes (text, numeric ranges, combined predicates); capture `performance.now()` durations and report median/p95.
4. Run at least 20 sort toggles and report median/p95.
5. Record a Chrome Performance trace during rapid grid scrolling; inspect FPS and long tasks.
6. Record React DevTools Profiler commit durations for filter and streaming updates.
7. Record browser process memory after steady state.
8. Run Lighthouse at least three times on desktop and mobile; report median LCP, TTI/TBT, and CLS.
9. Instrument message receipt and the first committed UI frame to measure WebSocket update latency.

## Results

Paste raw run data and summarize:

| Metric | Median | p95 | Sample count | Pass? |
|---|---:|---:|---:|---|
| Filter | TBD | TBD | 20+ | TBD |
| Sort | TBD | TBD | 20+ | TBD |
| WebSocket update | TBD | TBD | 100+ | TBD |

## Interpretation

Explain any missed thresholds, identify the bottleneck from profiler traces, document the optimization, and repeat the same test. Include screenshots/exported Lighthouse reports in the final submission.
