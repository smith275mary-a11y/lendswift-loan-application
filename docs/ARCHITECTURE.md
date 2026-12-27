# Architecture

## Runtime topology

```mermaid
flowchart LR
  Browser[Next.js App Router / React 18]
  UI[Screener UI]
  Store[Zustand + Immer]
  Grid[TanStack Table]
  Virtual[TanStack Virtual]
  Chart[Lightweight Charts]
  Hook[useRealtimeUpdates]
  WS[Node ws simulator]
  Engine[Pure filter + indicator functions]
  Browser --> UI
  UI --> Store
  UI --> Grid --> Virtual
  UI --> Chart
  UI --> Engine
  WS <-->|JSON price deltas| Hook
  Hook -->|rAF batched patches| Store
  Store --> UI
```

## Boundaries

- **App shell:** server-renderable Next.js root layout; interactive screener is a client component.
- **Domain logic:** filter and indicator functions are pure TypeScript modules, independently testable.
- **Client state:** Zustand owns transient UI/filter/watchlist/selection and live delta state. Selectors keep subscriptions narrow.
- **Grid:** TanStack Table owns sorting and row models; TanStack Virtual mounts only viewport rows plus overscan.
- **Chart:** Lightweight Charts is isolated in a client component and created/destroyed in an effect.
- **Streaming:** standalone Node `ws` process sends synthetic deltas. The browser hook owns lifecycle, reconnect, and rAF batching.

## Data flow

1. `createMockStocks(5200)` creates stable synthetic baseline records.
2. Controlled filters update Zustand.
3. `filterStocks` applies a short-circuit predicate chain and the table receives only matches.
4. TanStack Table sorts the filtered records; TanStack Virtual renders the viewport window.
5. WebSocket messages are coalesced by symbol in a `Map`; one animation-frame flush patches Zustand.
6. Visible price cells read the latest delta with baseline fallback.
7. Selecting a row loads the chart with synthetic OHLCV candles and calculated overlays.

## Performance rationale

- Virtual rendering bounds mounted row DOM by viewport + overscan rather than the full universe.
- Fixed row heights make virtual offset calculation predictable.
- Filter computation is memoized by the source array and filter object.
- WebSocket updates are batched per animation frame and deduplicated by symbol.
- Chart library code is isolated in a component boundary; a production hardening pass should lazy-load it with `next/dynamic` and a Suspense fallback.
