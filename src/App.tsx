import React from "react";
import PriceTicker from "./components/PriceTicker";
export default function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      <PriceTicker symbol="AAPL" />
    </div>
  );
}
