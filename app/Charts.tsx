"use client";
import { useState } from "react";
import type { Metric } from "../lib/engine";
import { fmt } from "./storage";
export function Breakdown({
  metrics,
  currency,
}: {
  metrics: Metric[];
  currency: string;
}) {
  const comparable = metrics.filter(
    (m) =>
      typeof m[1] === "number" && Number(m[1]) >= 0 && m[2] === metrics[0][2],
  );
  if (comparable.length < 2) return null;
  const max = Math.max(...comparable.map((x) => Number(x[1])));
  if (!max) return null;
  return (
    <details className="faq">
      <summary>Compare result values</summary>
      {comparable.map(([l, n, u]) => (
        <label key={l}>
          {l} · {fmt(n, u, currency)}
          <progress value={Number(n)} max={max} />
        </label>
      ))}
    </details>
  );
}
export function Forecast({ points }: { points: number[] }) {
  const min = Math.min(0, ...points),
    max = Math.max(0, ...points),
    span = max - min || 1;
  const y = (n: number) => 94 - ((n - min) * 88) / span;
  return (
    <figure className="forecast">
      <figcaption>Cumulative cash flow across modeled years</figcaption>
      <svg
        viewBox="0 0 400 100"
        role="img"
        aria-label="Cumulative balance by year. Exact values follow in the table."
      >
        <path
          d={"M0 " + y(0) + "H400"}
          stroke="#719b88"
          strokeDasharray="3 3"
        />
        <polyline
          fill="none"
          stroke="#167548"
          strokeWidth="3"
          points={points
            .map((n, i) => (i * 400) / (points.length - 1 || 1) + "," + y(n))
            .join(" ")}
        />
      </svg>
    </figure>
  );
}
export function Monthly({
  size,
  performance,
}: {
  size: number;
  performance: number;
}) {
  const [v, V] = useState(Array<string>(12).fill("")),
    [show, S] = useState(false),
    months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
    out = v.map((x, i) => (Number(x) * days[i] * size * performance) / 100);
  return (
    <details className="faq">
      <summary>Model monthly solar generation</summary>
      <p>
        Enter daily peak sun hours for each month on the actual array plane.
        February uses 28 days.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          S(true);
        }}
      >
        <div className="fields">
          {months.map((m, i) => (
            <label key={m}>
              {m} sun hours
              <input
                required
                type="number"
                min="0"
                max="24"
                step="any"
                value={v[i]}
                onChange={(e) => {
                  S(false);
                  V(v.map((n, j) => (j === i ? e.target.value : n)));
                }}
              />
            </label>
          ))}
        </div>
        <button>Calculate monthly generation</button>
      </form>
      {show &&
        out.map((n, i) => (
          <label key={i}>
            {months[i]} · {fmt(n, "kWh", "USD")}
            <progress value={n} max={Math.max(1, ...out)} />
          </label>
        ))}
    </details>
  );
}

export function ModelDiagram({ id, values }: { id: number; values: number[] }) {
  if (id === 8) {
    const latitude = values[0],
      a = (Math.abs(latitude) * Math.PI) / 180,
      x = 30 + 108 * Math.cos(a),
      y = 124 - 108 * Math.sin(a);
    return (
      <figure className="diagram">
        <svg
          viewBox="0 0 180 150"
          role="img"
          aria-label={
            "Panel tilted " + Math.abs(latitude) + " degrees above horizontal"
          }
        >
          <path d="M15 124H165" stroke="#577763" strokeWidth="2" />
          <path d={"M30 124 L" + x + " " + y + " V124 Z"} fill="#cde6d6" />
          <path
            d={"M30 124 L" + x + " " + y}
            stroke="#17628b"
            strokeWidth="6"
          />
        </svg>
        <figcaption>
          {Math.abs(latitude)}° above horizontal ·{" "}
          {latitude > 0
            ? "face true south"
            : latitude < 0
              ? "face true north"
              : "equatorial site"}
        </figcaption>
      </figure>
    );
  }
  if (id === 41) {
    const [v, a, d, e, w] = values;
    return (
      <details className="faq">
        <summary>How load changes runtime</summary>
        {[0.5, 1, 2].map((f) => (
          <div className="metric" key={f}>
            <span>{fmt(w * f, "W", "USD")}</span>
            <b>{fmt((v * a * d * e) / 10000 / (w * f), "hours", "USD")}</b>
          </div>
        ))}
      </details>
    );
  }
  if (id === 19) {
    const [k, r, y] = values,
      points = Array.from({ length: y }, (_, i) => k * (1 - r / 100) ** i);
    return (
      <figure className="diagram">
        <svg
          viewBox="0 0 300 90"
          role="img"
          aria-label={
            "Annual generation goes from " +
            k +
            " to " +
            points.at(-1)?.toFixed(2) +
            " kilowatt-hours."
          }
        >
          <polyline
            fill="none"
            stroke="#167548"
            strokeWidth="3"
            points={points
              .map(
                (n, i) =>
                  (i * 300) / (y - 1 || 1) + "," + (84 - (78 * n) / (k || 1)),
              )
              .join(" ")}
          />
        </svg>
        <figcaption>
          Output from year 1 to year {y}, with annual degradation applied.
        </figcaption>
      </figure>
    );
  }
  if (id === 56)
    return (
      <figure className="diagram">
        <label>
          Starting charge · {values[1]}%<progress value={values[1]} max={100} />
        </label>
        <label>
          Target charge · {values[2]}%<progress value={values[2]} max={100} />
        </label>
      </figure>
    );
  return null;
}
