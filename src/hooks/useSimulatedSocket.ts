import { useEffect } from "react";
import { formatTimestamp } from "../utils/format";
import type { Tick } from "../types";
class SimulatedSocket {
  private listeners = new Set<(data: MessageEvent<string>) => void>();
  private timer: number | null = null;
  private lastPrice: number;
  private readonly symbol: string;
  constructor(symbol: string, startPrice = 100) {
    this.symbol = symbol;
    this.lastPrice = startPrice;
  }
  start() {
    if (this.timer !== null) return;
    this.timer = window.setInterval(() => {
      const pct = Math.random() * 0.04 - 0.02;
      this.lastPrice = Math.max(0.01, this.lastPrice * (1 + pct));
      const now = new Date();
      const payload = {
        price: Number(this.lastPrice.toFixed(4)),
        timestamp: formatTimestamp(now),
        epochMs: now.getTime(),
        symbol: this.symbol,
      };
      const evt = new MessageEvent("message", {
        data: JSON.stringify(payload),
      });
      this.listeners.forEach((cb) => cb(evt));
    }, 1000);
  }
  addEventListener(_t: "message", cb: (e: MessageEvent<string>) => void) {
    this.listeners.add(cb);
  }
  removeEventListener(_t: "message", cb: (e: MessageEvent<string>) => void) {
    this.listeners.delete(cb);
  }
  close() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.listeners.clear();
  }
}
export function useSimulatedSocket(
  symbol: string,
  onTick: (tick: Tick) => void,
  startPrice = 100
) {
  useEffect(() => {
    const socket = new SimulatedSocket(symbol, startPrice);
    const handle = (evt: MessageEvent<string>) => {
      const data = JSON.parse(evt.data) as {
        price: number;
        timestamp: string;
        epochMs: number;
      };
      onTick({
        price: data.price,
        epochMs: data.epochMs,
        timestampText: data.timestamp,
      });
    };
    socket.addEventListener("message", handle);
    socket.start();
    return () => {
      socket.removeEventListener("message", handle);
      socket.close();
    };
  }, [symbol, onTick, startPrice]);
}
