"use client";
import { useEffect, useState } from "react";
import { Bookmark, Download, Printer, Save, Share2 } from "lucide-react";
import { tools, calculate, url, type Metric } from "../lib/engine";
import { Monthly, Breakdown, ModelDiagram } from "./Charts";
import { track } from "./Services";
import { units, imperialUnits } from "../lib/units";
import {
  write,
  currencies,
  fmt,
  useCurrency,
  csv,
  useStored,
  savedList,
  strings,
} from "./storage";
const samples: Record<string, [number, number, number]> = {
  "Light bulb": [10, 5, 100],
  "Air conditioner": [1500, 8, 60],
  Refrigerator: [150, 24, 35],
  "Electric heater": [2000, 3, 100],
  "Ceiling fan": [60, 8, 100],
  Television: [100, 4, 100],
  "Gaming PC": [350, 4, 100],
};
export default function Calc({ slug }: { slug: string }) {
  const t = tools.find((t) => t.slug === slug)!,
    initial = t.fields.map((f) => String(f.initial)),
    [v, setV] = useState(initial),
    [result, setResult] = useState<Metric[] | null>(null),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    cur = useCurrency(),
    fav = useStored("favorites", [], strings),
    scenarios = useStored("scenarios", [], savedList);
  const system = useStored(
    "system",
    "Metric",
    (x): x is string => x === "Metric" || x === "Imperial",
  );
  const [selection, unitChoice] = useState<Record<number, string>>({});
  const unitNames = t.fields.map((f, i) => {
    const opts = Object.keys(units(f.label) ?? {});
    return (
      selection[i] ??
      (system === "Imperial"
        ? opts.find((k) => imperialUnits.has(k))
        : undefined) ??
      opts[0]
    );
  });
  useEffect(() => {
    let rec: string[] = [];
    try {
      const value: unknown = JSON.parse(
        localStorage.getItem("energy:v1:recent") ?? "[]",
      );
      if (strings(value)) rec = value;
    } catch {}
    write("recent", [url(t), ...rec.filter((x) => x !== url(t))].slice(0, 24));
    function loadShared() {
      try {
        const params = new URLSearchParams(location.hash.slice(1));
        if (params.has("v")) {
          const values: unknown = JSON.parse(params.get("v")!);
          if (
            !Array.isArray(values) ||
            !values.every((x) => typeof x === "number")
          )
            throw Error();
          const metrics = calculate(t, values);
          setV(values.map(String));
          setResult(metrics);
          const c = params.get("currency");
          if (c && currencies.includes(c)) write("currency", c);
        }
      } catch {
        setError("The shared inputs could not be loaded.");
      }
    }
    const frame = requestAnimationFrame(loadShared);
    window.addEventListener("hashchange", loadShared);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", loadShared);
    };
  }, [t]);
  function reset(values: string[]) {
    setV(values);
    setResult(null);
    setNotice("");
    setError("");
  }
  const link = url(t),
    active = fav.includes(link),
    share = () =>
      location.origin +
      link +
      "#" +
      new URLSearchParams({ v: JSON.stringify(v.map(Number)), currency: cur });
  return (
    <>
      <div className="actions">
        <button
          aria-pressed={active}
          onClick={() => {
            write(
              "favorites",
              active ? fav.filter((x) => x !== link) : [...fav, link],
            );
            if (!active) track("favorite_added");
          }}
        >
          <Bookmark size={16} />
          {active ? "Favorited" : "Favorite"}
        </button>
        <a href="#method">View formula ↓</a>
      </div>
      <div className="workspace">
        <form
          className="box"
          onSubmit={(e) => {
            e.preventDefault();
            try {
              if (v.some((x) => x.trim() === ""))
                throw Error("Complete every field.");
              setResult(calculate(t, v.map(Number)));
              track("calculation_completed");
              setError("");
              setNotice("");
            } catch (e) {
              setError((e as Error).message);
              setResult(null);
            }
          }}
        >
          <h2>Your inputs</h2>
          <p>Editable example values · {cur}</p>
          {t.ids.includes(23) && (
            <label>
              Appliance example
              <select
                defaultValue=""
                onChange={(e) => {
                  const s = samples[e.target.value];
                  if (s) reset([...s.map(String), ...v.slice(3)]);
                }}
              >
                <option value="">Choose an appliance</option>
                {Object.keys(samples).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
          <div className="fields">
            {t.fields.map((f, i) => {
              const options = units(f.label),
                unit = unitNames[i],
                factor = options?.[unit] ?? 1;
              return (
                <div key={f.label}>
                  <label htmlFor={"value-" + i}>
                    {options
                      ? f.label.split(" (")[0] + " (" + unit + ")"
                      : f.label}
                  </label>
                  <input
                    id={"value-" + i}
                    type="number"
                    inputMode="decimal"
                    step={f.integer ? 1 : "any"}
                    required
                    min={f.min / factor}
                    max={f.max / factor}
                    value={
                      v[i] === ""
                        ? ""
                        : factor === 1
                          ? v[i]
                          : Number((Number(v[i]) / factor).toPrecision(13))
                    }
                    onChange={(e) =>
                      reset(
                        v.map((s, j) =>
                          j === i
                            ? e.target.value === ""
                              ? ""
                              : factor === 1
                                ? e.target.value
                                : String(e.target.valueAsNumber * factor)
                            : s,
                        ),
                      )
                    }
                  />
                  {options && (
                    <select
                      aria-label={f.label + " display unit"}
                      value={unit}
                      onChange={(e) =>
                        unitChoice({ ...selection, [i]: e.target.value })
                      }
                    >
                      {Object.keys(options).map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                  )}
                </div>
              );
            })}
          </div>
          <div className="actions">
            <button className="primary">Calculate →</button>
            <button type="button" onClick={() => reset(initial)}>
              Reset
            </button>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </form>
        <section className="result" aria-live="polite">
          <small>CALCULATION RESULT</small>
          <h2>{result ? result[0][0] : "Your estimate"}</h2>
          {result ? (
            <>
              <strong className="big">
                {fmt(result[0][1], result[0][2], cur)}
              </strong>
              {result.slice(1).map(([k, n, u]) => (
                <div key={k} className="metric">
                  <span>{k}</span>
                  <b>{fmt(n, u, cur)}</b>
                </div>
              ))}
              <div className="actions">
                <button
                  onClick={() => {
                    track("scenario_saved");
                    setNotice(
                      write(
                        "scenarios",
                        [
                          ...scenarios,
                          {
                            id: crypto.randomUUID(),
                            name: t.name,
                            slug: t.slug,
                            currency: cur,
                            values: v.map(Number),
                            metrics: result,
                          },
                        ].slice(-60),
                      )
                        ? "Saved to Compare."
                        : "Storage unavailable.",
                    );
                  }}
                >
                  <Save size={15} />
                  Save
                </button>
                <button
                  onClick={() =>
                    csv(slug, [
                      ["Input", "Value"],
                      ...t.fields.map((f, i) => [f.label, v[i]]),
                      ["Result", "Value", "Unit"],
                      ...result.map(([k, n, u]) => [
                        k,
                        n,
                        u === "money" ? cur : u,
                      ]),
                    ])
                  }
                >
                  <Download size={15} />
                  CSV
                </button>
                <button onClick={() => window.print()}>
                  <Printer size={15} />
                  Print
                </button>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(share());
                      track("result_shared");
                      setNotice("Calculation link copied.");
                    } catch {
                      setNotice(share());
                    }
                  }}
                >
                  <Share2 size={15} />
                  Share
                </button>
              </div>
              <ModelDiagram id={t.ids[0]} values={v.map(Number)} />
              <Breakdown metrics={result} currency={cur} />
              {t.ids.includes(2) && (
                <Monthly size={Number(v[0])} performance={Number(v[2])} />
              )}
              <a href="/compare/">Compare saved scenarios →</a>
            </>
          ) : (
            <p>Enter your values and select Calculate to see the result.</p>
          )}
          <p role="status">{notice}</p>
        </section>
      </div>
    </>
  );
}
