import { WebSocketServer } from "ws";
import { createMockStocks } from "../src/lib/mockData";
const wss = new WebSocketServer({ port: 3001 });
const stocks = createMockStocks(5200);
console.log("EquityPulse simulation WebSocket listening on ws://localhost:3001");
const gaussian = () => {
  const u1 = Math.max(Math.random(), 1e-9), u2 = Math.random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
};
wss.on("connection", socket => {
  const timer = setInterval(() => {
    // Send a modest random subset each tick; clients batch updates per animation frame.
    for (let i = 0; i < 65; i++) {
      const stock = stocks[Math.floor(Math.random() * stocks.length)];
      const pct = gaussian() * stock.volatility * .18;
      stock.price = Math.max(.01, stock.price * (1 + pct));
      stock.changePct += pct * 100;
      const message = JSON.stringify({ symbol: stock.symbol, price: stock.price, changePct: stock.changePct, volume: stock.volume, ts: Date.now() });
      if (socket.readyState === socket.OPEN) socket.send(message);
    }
  }, 500);
  socket.on("close", () => clearInterval(timer));
});
