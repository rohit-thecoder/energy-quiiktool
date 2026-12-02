"use client";
import { useState, useSyncExternalStore } from "react";
import { track } from "./Services";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { Card, type CardData } from "./Cards";
import { strings, useStored } from "./storage";
const subscribe = () => () => {};
const aliases: Record<string, string> = {
  "average-electricity-rate-calculator": "effective electricity price average cost per unit actual bill cents per kwh",
  "three-tier-electricity-bill-calculator": "slab tariff progressive three block rates units",
  "solar-lcoe-calculator": "levelized levelised cost of energy electricity lifetime solar price per kwh",
  "battery-storage-cost-per-delivered-kwh-calculator": "lcos levelized cost of storage battery cycles lifetime",
  "heat-pump-water-heater-savings-calculator": "hybrid water heater geyser electric resistance cost comparison",
  "pool-pump-energy-savings-calculator": "swimming pool variable speed pump running cost",
  "micro-hydro-power-calculator": "hydroelectric hydropower head flow turbine generation",
  "generator-electricity-cost-per-kwh-calculator": "diesel generator operating cost per unit fuel",
  "building-energy-use-intensity-calculator": "eui building benchmarking site energy square foot square meter",
  "ev-home-vs-public-charging-cost-calculator": "electric car home charger public station annual charging budget",
  "dehumidifier-electricity-cost-calculator": "moisture humidity water removal ief electricity cost",
  "solar-capacity-factor-calculator": "pv specific yield solar plant utilization generation performance",
  "electricity-bill-calculator": "light bill power bill utility bill tariff",
  "appliance-running-cost-calculator":
    "AC bill unit consumption energy cost air conditioner refrigerator electric heater ceiling fan television gaming pc daily monthly annual electricity consumption",
  "solar-panel-calculator": "solar system size quantity modules",
  "ev-charging-cost-calculator": "home public charging time battery energy",
  "battery-runtime-calculator": "UPS backup time",
  "ev-vs-petrol-cost-calculator": "diesel gasoline annual savings",
  "electricity-co2-emissions-calculator":
    "residential carbon footprint solar avoidance",
  "laundry-cycle-cost-calculator": "washing machine clothes dryer",
};
export default function Directory({
  items,
  categories,
  mode,
}: {
  items: CardData[];
  categories: Record<string, string>;
  mode?: string;
}) {
  const initialQuery = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(location.search).get("q") ?? "",
    () => "",
  );
  const [edited, setQ] = useState<string | null>(null),
    q = edited ?? initialQuery,
    [cat, setCat] = useState(""),
    fav = useStored("favorites", [], strings),
    recent = useStored("recent", [], strings);

  let filtered = items.filter(
    (i) =>
      (!cat || cat === i.category) &&
      (!mode || (mode === "favorites" ? fav : recent).includes(i.href)) &&
      q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((w) =>
          [
            i.name,
            i.purpose,
            categories[i.category],
            aliases[i.href.split("/")[2]],
          ]
            .join(" ")
            .toLowerCase()
            .includes(w),
        ),
  );
  if (mode === "recent-tools")
    filtered = filtered.sort(
      (a, b) => recent.indexOf(a.href) - recent.indexOf(b.href),
    );
  return (
    <>
      <div className="filters">
        <div className="search" role="search">
          <Search size={21} aria-hidden="true" />
          <input
            id="search"
            aria-label="Search calculators"
            placeholder="Search calculators or appliances"
            value={q}
            onChange={(e) => {
              if (!q && e.target.value) track("tool_search");
              setQ(e.target.value);
            }}
          />
          {q && <button type="button" className="clearSearch" aria-label="Clear search" onClick={() => setQ("")}><X size={17} /></button>}
        </div>
        <div className="categoryFilter"><SlidersHorizontal size={17} aria-hidden="true" />
        <select
          aria-label="Filter by category"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
        >
          <option value="">All categories</option>
          {Object.entries(categories).map(([k, n]) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select></div>
      </div>
      <p role="status" className="searchCount">
        {filtered.length} {filtered.length === 1 ? "tool" : "tools"}
      </p>
      <div className="cards">
        {filtered.map((i) => (
          <Card key={i.href} item={i} />
        ))}
      </div>
      {!filtered.length && (
        <p className="emptyState">
          {mode === "favorites"
            ? "Use Favorite on a calculator to keep it here."
            : mode === "recent-tools"
              ? "Open a calculator to start your recent list."
              : "Try a broader search, such as battery or solar."}
        </p>
      )}
    </>
  );
}
