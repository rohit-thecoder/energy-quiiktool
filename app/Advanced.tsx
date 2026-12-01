"use client";
import { Forecast } from "./Charts";
import { useEffect, useState } from "react";
import {
  example,
  planner,
  investment,
  investmentFields,
  type Appliance,
} from "../lib/models";
import {
  fmt,
  csv,
  useStored,
  write,
  useCurrency,
  savedList,
  currencies,
} from "./storage";
const fields: [Exclude<keyof Appliance, "name">, string, number][] = [
  ["quantity", "Quantity", 1e5],
  ["watts", "Power (W)", 1e8],
  ["hours", "Hours per active day", 24],
  ["duty", "Duty cycle (%)", 100],
  ["days", "Active days per year", 366],
  ["rate", "Price per kWh", 1e6],
];
function isPlan(x: unknown): x is Appliance[] {
  if (!Array.isArray(x) || x.length > 100) return false;
  try {
    planner(x, 5, 80);
    return true;
  } catch {
    return false;
  }
}
export function Planner() {
  const stored = useStored("planner", [], isPlan);
  const settings = useStored(
    "household-settings",
    { sun: 5, pf: 80, currency: "USD" },
    (x): x is { sun: number; pf: number; currency: string } =>
      !!x &&
      typeof x === "object" &&
      "sun" in x &&
      typeof x.sun === "number" &&
      x.sun > 0 &&
      x.sun <= 24 &&
      "pf" in x &&
      typeof x.pf === "number" &&
      x.pf > 0 &&
      x.pf <= 100 &&
      "currency" in x &&
      typeof x.currency === "string" &&
      currencies.includes(x.currency),
  );
  const [rows, set] = useState<Appliance[]>([{ ...example }]),
    [sun, S] = useState(5),
    [pf, P] = useState(80),
    [r, R] = useState<ReturnType<typeof planner> | null>(null),
    [msg, M] = useState(""),
    [base, B] = useState<number | null>(null),
    cur = useCurrency();
  function change(next: Appliance[]) {
    set(next);
    R(null);
    M("");
  }
  return (
    <>
      <form
        className="box"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            R(planner(rows, sun, pf));
            M("");
          } catch (e) {
            M((e as Error).message);
          }
        }}
      >
        {rows.map((a, i) => (
          <fieldset key={i}>
            <legend>Appliance {i + 1}</legend>
            <label>
              Name
              <input
                required
                value={a.name}
                onChange={(e) =>
                  change(
                    rows.map((r, j) =>
                      i === j ? { ...r, name: e.target.value } : r,
                    ),
                  )
                }
              />
            </label>
            <div className="fields">
              {fields.map(([k, l, max]) => (
                <label key={k}>
                  {l}
                  <input
                    required
                    type="number"
                    min={k === "quantity" ? 1 : 0}
                    max={max}
                    step={k === "quantity" ? 1 : "any"}
                    value={Number.isFinite(a[k]) ? a[k] : ""}
                    onChange={(e) =>
                      change(
                        rows.map((r, j) =>
                          j === i ? { ...r, [k]: e.target.valueAsNumber } : r,
                        ),
                      )
                    }
                  />
                </label>
              ))}
            </div>
            <div className="actions">
              <button type="button" onClick={() => change([...rows, { ...a }])}>
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => change(rows.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </div>
          </fieldset>
        ))}
        <div className="actions">
          <button
            type="button"
            onClick={() =>
              change([
                ...rows,
                {
                  ...example,
                  name: "Custom appliance",
                  watts: 100,
                  hours: 4,
                  duty: 100,
                },
              ])
            }
          >
            + Add appliance
          </button>
          <button
            type="button"
            onClick={() => {
              change([{ ...example }]);
              B(null);
              S(5);
              P(80);
            }}
          >
            Reset
          </button>
          {stored.length > 0 && (
            <button
              type="button"
              onClick={() => {
                change(stored);
                S(settings.sun);
                P(settings.pf);
                write("currency", settings.currency);
              }}
            >
              Load saved household
            </button>
          )}
        </div>
        <div className="fields">
          {[
            [sun, S, "Peak sun hours", 24],
            [pf, P, "Performance factor (%)", 100],
          ].map((_, i) => (
            <label key={i}>
              {i ? "Performance factor (%)" : "Peak sun hours"}
              <input
                type="number"
                value={Number.isFinite(i ? pf : sun) ? (i ? pf : sun) : ""}
                required
                min=".01"
                max={i ? 100 : 24}
                step="any"
                onChange={(e) => {
                  (i ? P : S)(e.target.valueAsNumber);
                  R(null);
                }}
              />
            </label>
          ))}
        </div>
        <button className="primary">Calculate household →</button>
      </form>
      {r && (
        <section className="result">
          <h2>Annual household cost</h2>
          <strong className="big">{fmt(r.cost, "money", cur)}</strong>
          <p>
            {fmt(r.daily, "kWh/day", cur)} · {fmt(r.monthly, "kWh/month", cur)}{" "}
            · {fmt(r.annual, "kWh/year", cur)}
          </p>
          <p>
            Estimated annual-offset array {fmt(r.solar, "kWp", cur)}. Monthly
            consumption is the annual average.
          </p>
          {[...r.items]
            .sort((a, b) => b.energy - a.energy)
            .map((a, i) => (
              <div key={i} className="metric">
                <span>
                  {a.name} · {fmt(a.energy, "kWh/year", cur)}
                </span>
                <b>{fmt(a.cost, "money", cur)}</b>
                <progress
                  aria-label={a.name + " annual energy share"}
                  value={a.energy}
                  max={r.annual || 1}
                />
              </div>
            ))}
          {base !== null && (
            <p>
              Savings against baseline {fmt(base - r.cost, "money", cur)} per
              year.
            </p>
          )}
          <div className="actions">
            <button onClick={() => B(r.cost)}>Set comparison baseline</button>
            <button
              onClick={() =>
                M(
                  write("planner", rows) &&
                    write("household-settings", { sun, pf, currency: cur })
                    ? "Household saved."
                    : "Storage unavailable.",
                )
              }
            >
              Save household
            </button>
            <button
              onClick={() =>
                csv("household", [
                  ["Appliance", "Annual kWh", "Annual cost " + cur],
                  ...r.items.map((a) => [a.name, a.energy, a.cost]),
                ])
              }
            >
              Download CSV
            </button>
            <button onClick={() => window.print()}>Print</button>
          </div>
        </section>
      )}
      <p role="status">{msg}</p>
    </>
  );
}
export function Simulator() {
  const saved = useStored("scenarios", [], savedList);
  const [mode, modeChange] = useState("Base");
  const [v, V] = useState<number[]>(investmentFields.map((f) => f[1])),
    [r, R] = useState<ReturnType<typeof investment> | null>(null),
    [err, E] = useState(""),
    cur = useCurrency();
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const params = new URLSearchParams(location.hash.slice(1));
      if (!params.has("v")) return;
      try {
        const value = JSON.parse(params.get("v")!);
        if (!Array.isArray(value)) throw Error();
        const model = investment(value);
        V(value);
        R(model);
        modeChange("Custom");
        const currency = params.get("currency");
        if (currency && currencies.includes(currency))
          write("currency", currency);
      } catch {
        E("Invalid saved investment inputs.");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <>
      <form
        className="box"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            R(investment(v));
            E("");
          } catch (e) {
            E((e as Error).message);
          }
        }}
      >
        <label>
          Illustrative scenario
          <select
            value={mode}
            onChange={(e) => {
              const k = e.target.value;
              modeChange(k);
              if (k === "Custom") return;
              V(
                investmentFields.map((f, i) =>
                  i === 5
                    ? k === "Conservative"
                      ? 72
                      : k === "Optimistic"
                        ? 85
                        : 80
                    : i === 6
                      ? k === "Conservative"
                        ? 55
                        : k === "Optimistic"
                          ? 85
                          : 70
                      : f[1],
                ),
              );
              R(null);
            }}
          >
            {["Base", "Conservative", "Optimistic", "Custom"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <div className="fields">
          {investmentFields.map(([l, , min, max], i) => (
            <label key={l}>
              {l}
              <input
                required
                type="number"
                min={min}
                max={max}
                step={i === 11 || i === 16 ? 1 : "any"}
                value={Number.isFinite(v[i]) ? v[i] : ""}
                onChange={(e) => {
                  modeChange("Custom");
                  V(v.map((n, j) => (j === i ? e.target.valueAsNumber : n)));
                  R(null);
                }}
              />
            </label>
          ))}
        </div>
        <button className="primary">Model investment →</button>
        <p role="alert">{err}</p>
      </form>
      {r && (
        <section className="result">
          <h2>Net present value</h2>
          <strong className="big">{fmt(r.npv, "money", cur)}</strong>
          <p>
            Simple payback{" "}
            {fmt(r.payback ?? "Beyond modeled period", "years", cur)} ·
            Discounted payback{" "}
            {fmt(r.discounted ?? "Beyond modeled period", "years", cur)}
          </p>
          <p>
            Lifetime net gain {fmt(r.balance, "money", cur)} · ROI{" "}
            {fmt(r.roi, "%", cur)}
          </p>
          <Forecast
            points={[-v[3] + v[13] + v[14], ...r.rows.map((x) => x.balance)]}
          />
          <div className="scroll">
            <table>
              <caption>Annual cash flow in {cur}</caption>
              <thead>
                <tr>
                  {[
                    "Year",
                    "Generation (kWh)",
                    "Bill savings",
                    "Export income",
                    "Loan payment",
                    "Net benefit",
                    "Cumulative balance",
                  ].map((l) => (
                    <th key={l}>{l}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {r.rows.map((row) => (
                  <tr key={row.year}>
                    {Object.values(row).map((n, i) => (
                      <td key={i}>{fmt(n, "", cur)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            onClick={() =>
              csv("solar-investment", [
                [
                  "Year",
                  "kWh",
                  "Bill savings " + cur,
                  "Export income",
                  "Loan payment",
                  "Net benefit",
                  "Balance",
                ],
                ...r.rows.map((x) => Object.values(x)),
              ])
            }
          >
            Download forecast CSV
          </button>
          <button
            onClick={() =>
              E(
                write(
                  "scenarios",
                  [
                    ...saved,
                    {
                      id: crypto.randomUUID(),
                      name: "Solar Investment Simulator",
                      slug: "solar-investment-simulator",
                      currency: cur,
                      values: v,
                      metrics: [
                        ["Net present value", r.npv, "money"],
                        ["Lifetime net gain", r.balance, "money"],
                        ["ROI", r.roi, "%"],
                        [
                          "Payback",
                          r.payback ?? "Beyond modeled period",
                          "years",
                        ],
                      ],
                    },
                  ].slice(-60),
                )
                  ? "Investment saved for comparison."
                  : "Storage unavailable.",
              )
            }
          >
            Save investment
          </button>
          <a href="/compare/">Compare saved investments →</a>
        </section>
      )}
    </>
  );
}
