"use client";
import { useState } from "react";
import { fmt, useCurrency } from "./storage";
export default function Quick() {
  const [v, V] = useState(["100", "10", "0.15"]),
    [r, R] = useState<number[] | null>(null),
    c = useCurrency();
  return (
    <div className="quick">
      <div>
        <small>QUICK CALCULATOR</small>
        <h2>What does an appliance cost to run?</h2>
        <p>Use its wattage, daily hours and your electricity rate.</p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const [w, h, p] = v.map(Number),
            k = (w * h) / 1000;
          R([k, k * 30, k * 30 * p, k * 365 * p]);
        }}
      >
        <div className="fields">
          {["Power (W)", "Hours / day", "Rate / kWh (" + c + ")"].map(
            (l, i) => (
              <label key={i}>
                {l}
                <input
                  value={v[i]}
                  type="number"
                  min="0"
                  max={i === 1 ? 24 : 1e9}
                  step="any"
                  required
                  onChange={(e) => {
                    V(v.map((s, j) => (j === i ? e.target.value : s)));
                    R(null);
                  }}
                />
              </label>
            ),
          )}
        </div>
        <button className="primary">Calculate →</button>
      </form>
      {r && (
        <div aria-live="polite">
          {["Daily use", "30-day use", "30-day cost", "Annual cost"].map(
            (s, i) => (
              <div className="metric" key={s}>
                {s}
                <b>{fmt(r[i], i < 2 ? "kWh" : "money", c)}</b>
              </div>
            ),
          )}
        </div>
      )}
      <a href="/electricity/appliance-running-cost-calculator/">
        Open full calculator →
      </a>
    </div>
  );
}
