"use client";
import { tools, url } from "../lib/engine";
import { fmt, savedList, useStored, write } from "./storage";
export default function Compare() {
  const rows = useStored("scenarios", [], savedList);
  return (
    <>
      {rows.length === 0 ? (
        <p>
          Open a calculator, calculate a result and choose Save. Each saved run
          appears here with the inputs you used.
        </p>
      ) : (
        Array.from(new Set(rows.map((s) => s.slug))).map((slug) => {
          const t = tools.find((x) => x.slug === slug);
          const simulator = slug === "solar-investment-simulator";
          if (!t && !simulator) return null;
          const group = rows.filter((x) => x.slug === slug);
          return (
            <section key={slug}>
              <h2>{t?.name ?? "Solar Investment Simulator"}</h2>
              <div className="cards">
                {group.map((s, i) => (
                  <div className="box" key={s.id}>
                    <h3>
                      Scenario {i + 1} · {s.currency}
                    </h3>
                    {s.metrics.map(([k, n, u], j) => (
                      <div className="metric" key={k}>
                        <span>{k}</span>
                        <b>{fmt(n, u, s.currency)}</b>
                        {i > 0 &&
                          typeof n === "number" &&
                          typeof group[0].metrics[j]?.[1] === "number" &&
                          (u !== "money" ||
                            s.currency === group[0].currency) && (
                            <small>
                              Δ{" "}
                              {fmt(
                                n - Number(group[0].metrics[j][1]),
                                u,
                                s.currency,
                              )}{" "}
                              vs first
                            </small>
                          )}
                      </div>
                    ))}
                    <a
                      href={
                        (t ? url(t) : "/solar/solar-investment-simulator/") +
                        "#" +
                        new URLSearchParams({
                          v: JSON.stringify(s.values),
                          currency: s.currency,
                        })
                      }
                    >
                      Reopen inputs →
                    </a>
                    <button
                      onClick={() =>
                        write(
                          "scenarios",
                          rows.filter((x) => x.id !== s.id),
                        )
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </section>
          );
        })
      )}
    </>
  );
}
