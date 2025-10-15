import React, { useMemo, useRef, useState, useCallback } from "react";
import { twoDp } from "../utils/format";
import { useSimulatedSocket } from "../hooks/useSimulatedSocket";
import type { Tick } from "../types";
const Title = React.memo(({ symbol }: { symbol: string }) => (
  <h2 style={{ margin: 0 }}>Symbol: {symbol}</h2>
));
Title.displayName = "Title";
const LiveValues = React.memo(function LiveValues({
  symbol,
}: {
  symbol: string;
}) {
  const bufferRef = useRef<Tick[]>([]);
  const [latest, setLatest] = useState<number>();
  const [avg30s, setAvg30s] = useState<number>();
  const onTick = useCallback((tick: Tick) => {
    const now = tick.epochMs;
    const buf = bufferRef.current;
    buf.push(tick);
    const cutoff = now - 30000;
    while (buf.length && buf[0].epochMs < cutoff) {
      buf.shift();
    }
    const sum = buf.reduce((s, t) => s + t.price, 0);
    const avg = sum / buf.length;
    setLatest(tick.price);
    setAvg30s(avg);
  }, []);
  useSimulatedSocket(symbol, onTick, 100);
  const fmt = useMemo(() => twoDp, []);
  return (
    <div style={{ lineHeight: 1.6, marginTop: 8 }}>
      <div>Latest: {latest !== undefined ? fmt.format(latest) : "—"}</div>
      <div>
        Average (30s): {avg30s !== undefined ? fmt.format(avg30s) : "—"}
      </div>
    </div>
  );
});
export default React.memo(function PriceTicker({ symbol }: { symbol: string }) {
  const cardStyle: React.CSSProperties = useMemo(
    () => ({
      border: "1px solid #e5e7eb",
      borderRadius: 12,
      padding: 16,
      width: 360,
      fontFamily:
        "system-ui, -apple-system, Segoe UI, Roboto, Inter, sans-serif",
      background: "white",
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    }),
    []
  );
  return (
    <section style={cardStyle}>
      <Title symbol={symbol} />
      <LiveValues symbol={symbol} />
      <p style={{ marginTop: 12, color: "#6b7280", fontSize: 12 }}>
        Updating every second
      </p>
    </section>
  );
});
