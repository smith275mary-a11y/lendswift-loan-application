"use client";
import { useMemo, useRef, useState } from "react";
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Search, Activity, Star, RotateCcw, Radio } from "lucide-react";
import { createMockStocks } from "@/lib/mockData";
import { filterStocks } from "@/lib/filterEngine";
import { useStockStore } from "@/stores/stockStore";
import { useRealtimeUpdates } from "@/hooks/useRealtimeUpdates";
import { StockChart } from "./StockChart";
import type { Stock } from "@/types/stock";

const money = (n:number) => `₹${n.toLocaleString("en-IN",{maximumFractionDigits:2,minimumFractionDigits:2})}`;
const compact = (n:number) => n >= 10000 ? `${(n/10000).toFixed(1)}L` : `${(n/1000).toFixed(1)}K`;
export function Screener() {
  useRealtimeUpdates();
  const stocks = useMemo(() => createMockStocks(5200), []);
  const filters = useStockStore(s => s.filters);
  const setFilters = useStockStore(s => s.setFilters);
  const resetFilters = useStockStore(s => s.resetFilters);
  const selected = useStockStore(s => s.selectedSymbol);
  const select = useStockStore(s => s.select);
  const watchlist = useStockStore(s => s.watchlist);
  const toggleWatch = useStockStore(s => s.toggleWatch);
  const livePrices = useStockStore(s => s.livePrices);
  const connection = useStockStore(s => s.connection);
  const [sorting, setSorting] = useState<SortingState>([{id:"marketCapCr",desc:true}]);
  const [showChart, setShowChart] = useState(true);
  const filteredResult = useMemo(() => {
    const start = performance.now();
    const rows = filterStocks(stocks, filters);
    return { rows, durationMs: performance.now() - start };
  }, [stocks, filters]);
  const filtered = filteredResult.rows;
  const filterMs = filteredResult.durationMs;
  const columns = useMemo<ColumnDef<Stock>[]>(() => [
    { accessorKey:"symbol", header:"Symbol", size:110, cell:({row})=><button onClick={()=>select(row.original.symbol)} className="text-left font-semibold text-[#8db5ff] hover:text-white">{row.original.symbol}<span className="block text-xs font-normal muted">{row.original.name}</span></button> },
    { accessorKey:"sector", header:"Sector", size:125 },
    { accessorKey:"price", header:"LTP", size:115, cell:({row})=>{const live=livePrices[row.original.symbol];return <span>{money(live?.price ?? row.original.price)}</span>;} },
    { accessorKey:"changePct", header:"Change", size:95, cell:({row})=>{const live=livePrices[row.original.symbol];const v=live?.changePct ?? row.original.changePct;return <span className={v>=0?"positive":"negative"}>{v>=0?"+":""}{v.toFixed(2)}%</span>;} },
    { accessorKey:"volume", header:"Volume", size:100, cell:({row})=><span>{compact(row.original.volume)}</span> },
    { accessorKey:"marketCapCr", header:"Mkt Cap (Cr)", size:125, cell:({row})=><span>{row.original.marketCapCr.toLocaleString("en-IN")}</span> },
    { accessorKey:"pe", header:"P/E", size:70, cell:({row})=>row.original.pe.toFixed(1) },
    { accessorKey:"roe", header:"ROE", size:75, cell:({row})=>`${row.original.roe.toFixed(1)}%` },
    { id:"watch", header:"", size:45, enableSorting:false, cell:({row})=><button aria-label="Toggle watchlist" onClick={()=>toggleWatch(row.original.symbol)} className={watchlist.includes(row.original.symbol)?"text-yellow-300":"muted"}><Star size={15} fill={watchlist.includes(row.original.symbol)?"currentColor":"none"}/></button> }
  ], [livePrices, select, toggleWatch, watchlist]);
  const table = useReactTable({ data:filtered, columns, state:{sorting}, onSortingChange:setSorting, getCoreRowModel:getCoreRowModel(), getSortedRowModel:getSortedRowModel() });
  const parentRef = useRef<HTMLDivElement | null>(null);
  const virtualizer = useVirtualizer({ count:table.getRowModel().rows.length, getScrollElement:()=>parentRef.current, estimateSize:()=>52, overscan:12 });
  const current = stocks.find(s=>s.symbol===selected) ?? stocks[0];
  const live = livePrices[selected];
  const update = (key:string,value:string) => setFilters({[key]:value} as never);
  return <main className="mx-auto max-w-[1600px] px-4 py-5 md:px-7">
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><div className="flex items-center gap-2 text-sm font-semibold tracking-[.18em] text-[#8db5ff]"><Activity size={17}/> EQUITYPULSE</div><h1 className="mt-2 text-2xl font-semibold md:text-3xl">Market screener</h1><p className="mt-1 text-sm muted">Explore 5,200 simulated NSE & BSE instruments</p></div>
      <div className="flex items-center gap-2 rounded-full border border-[#29384b] bg-[#121a27] px-3 py-2 text-xs"><span className={`h-2 w-2 rounded-full ${connection==="connected"?"bg-emerald-400":connection==="connecting"?"bg-amber-400":"bg-rose-400"}`}/><Radio size={14}/>{connection==="connected"?"Live simulation connected":connection==="connecting"?"Connecting to feed":"Feed disconnected"}</div>
    </header>
    <section className="mb-4 grid gap-3 md:grid-cols-4">
      {[["Universe","5,200","Instruments"],["Filtered",filtered.length.toLocaleString("en-IN"),"Matching stocks"],["Filter compute",`${filterMs.toFixed(2)} ms`,"Local measured duration"],["Selected",selected,"Instrument"]].map(([a,b,c])=><div className="panel p-4" key={a}><div className="text-xs muted">{a}</div><div className="mt-1 text-xl font-semibold">{b}</div><div className="mt-1 text-xs muted">{c}</div></div>)}
    </section>
    <section className="panel mb-4 p-4">
      <div className="mb-3 flex items-center justify-between"><div className="font-semibold">Screening criteria</div><button onClick={resetFilters} className="flex items-center gap-1 text-xs muted hover:text-white"><RotateCcw size={13}/> Reset</button></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <label className="sm:col-span-2"><span className="mb-1 block text-xs muted">Search company or symbol</span><div className="flex items-center gap-2 rounded-lg border border-[#2a3547] bg-[#0d1420] px-3"><Search size={15} className="muted"/><input value={filters.query} onChange={e=>update("query",e.target.value)} placeholder="e.g. AST001" className="w-full bg-transparent py-2 text-sm outline-none"/></div></label>
        <label><span className="mb-1 block text-xs muted">Sector</span><select value={filters.sector} onChange={e=>update("sector",e.target.value)} className="w-full rounded-lg border border-[#2a3547] bg-[#0d1420] p-2 text-sm"><option>All sectors</option>{["Banking","IT","Energy","Healthcare","FMCG","Automobile","Industrials","Telecom","Materials","Consumer"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label><span className="mb-1 block text-xs muted">Exchange</span><select value={filters.exchange} onChange={e=>update("exchange",e.target.value)} className="w-full rounded-lg border border-[#2a3547] bg-[#0d1420] p-2 text-sm"><option>All</option><option>NSE</option><option>BSE</option></select></label>
        <label><span className="mb-1 block text-xs muted">Min price (₹)</span><input type="number" value={filters.minPrice} onChange={e=>update("minPrice",e.target.value)} className="w-full rounded-lg border border-[#2a3547] bg-[#0d1420] p-2 text-sm"/></label>
        <label><span className="mb-1 block text-xs muted">Max price (₹)</span><input type="number" value={filters.maxPrice} onChange={e=>update("maxPrice",e.target.value)} className="w-full rounded-lg border border-[#2a3547] bg-[#0d1420] p-2 text-sm"/></label>
        <label><span className="mb-1 block text-xs muted">Min change (%)</span><input type="number" value={filters.minChange} onChange={e=>update("minChange",e.target.value)} className="w-full rounded-lg border border-[#2a3547] bg-[#0d1420] p-2 text-sm"/></label>
        <label><span className="mb-1 block text-xs muted">Max change (%)</span><input type="number" value={filters.maxChange} onChange={e=>update("maxChange",e.target.value)} className="w-full rounded-lg border border-[#2a3547] bg-[#0d1420] p-2 text-sm"/></label>
        <label><span className="mb-1 block text-xs muted">Min market cap (Cr)</span><input type="number" value={filters.minMarketCap} onChange={e=>update("minMarketCap",e.target.value)} className="w-full rounded-lg border border-[#2a3547] bg-[#0d1420] p-2 text-sm"/></label>
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={filters.positiveOnly} onChange={e=>setFilters({positiveOnly:e.target.checked})}/> Positive movers only</label>
      </div>
    </section>
    <section className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#253246] px-4 py-3"><div><div className="font-semibold">All stocks <span className="ml-2 text-xs font-normal muted">{filtered.length.toLocaleString("en-IN")} results</span></div><div className="text-xs muted">Fixed-height virtual rows · 12-row overscan · sortable columns</div></div><button onClick={()=>setShowChart(v=>!v)} className="rounded-lg border border-[#34445b] px-3 py-1.5 text-xs">{showChart?"Hide chart":"Show chart"}</button></div>
      <div className="overflow-x-auto">
        <div className="min-w-[900px]">
          <div className="grid border-b border-[#253246] bg-[#0e1622] text-xs muted" style={{gridTemplateColumns:columns.map(c=>`${(c as {size?:number}).size ?? 100}px`).join(" ")}}>
            {table.getHeaderGroups()[0].headers.map(h=><button key={h.id} onClick={h.column.getToggleSortingHandler()} className="px-3 py-3 text-left font-medium">{flexRender(h.column.columnDef.header,h.getContext())}{h.column.getIsSorted()==="asc"?" ↑":h.column.getIsSorted()==="desc"?" ↓":""}</button>)}
          </div>
          <div ref={el=>{parentRef.current=el}} className="h-[470px] overflow-auto">
            <div style={{height:virtualizer.getTotalSize(),position:"relative"}}>
              {virtualizer.getVirtualItems().map(v=>{
                const row=table.getRowModel().rows[v.index];
                return <div key={row.id} className={`absolute left-0 top-0 grid w-full items-center border-b border-[#202b3b] text-sm hover:bg-[#1a2636] ${row.original.symbol===selected?"bg-[#17263a]":""}`} style={{height:v.size,transform:`translateY(${v.start}px)`,gridTemplateColumns:columns.map(c=>`${(c as {size?:number}).size ?? 100}px`).join(" ")}}>
                  {row.getVisibleCells().map(cell=><div key={cell.id} className="truncate px-3">{flexRender(cell.column.columnDef.cell,cell.getContext())}</div>)}
                </div>;
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
    {showChart&&<section className="panel mt-4 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs muted">SELECTED INSTRUMENT</div><h2 className="mt-1 text-lg font-semibold">{current.name} <span className="text-sm muted">{selected} · {current.exchange}</span></h2></div><div className="text-right"><div className="text-xl font-semibold">{money(live?.price??current.price)}</div><div className={`text-sm ${(live?.changePct??current.changePct)>=0?"positive":"negative"}`}>{(live?.changePct??current.changePct).toFixed(2)}%</div></div></div>
      <StockChart symbol={selected} price={live?.price??current.price}/>
      <p className="mt-3 text-xs muted">All prices and instruments are synthetic simulation data for software demonstration. Not investment research or a market feed.</p>
    </section>}
    <footer className="py-6 text-center text-xs muted">EquityPulse demo · Synthetic data · No order execution · No live exchange connectivity</footer>
  </main>;
}
