export type Field = {
  label: string;
  initial: number;
  min: number;
  max: number;
  integer: boolean;
};
export type Metric = [label: string, value: number | string, unit: string];
export type Tool = {
  category: string;
  slug: string;
  name: string;
  purpose: string;
  fields: Field[];
  formula: string;
  run: (v: number[]) => Metric[];
  ids: number[];
};
export const categories: Record<string, string> = {
  solar: "Solar energy",
  electricity: "Electricity & appliances",
  battery: "Battery & backup",
  ev: "Electric vehicles",
  efficiency: "Home efficiency",
  electrical: "Electrical conversions",
  renewable: "Renewables & carbon",
  "business-energy": "Business energy",
};
export const tools: Tool[] = [];
function add(
  category: string,
  ids: number[],
  name: string,
  purpose: string,
  fields: string,
  formula: string,
  run: Tool["run"],
  slug?: string,
) {
  const parsed = fields.split("|").map((s) => {
    const [label, v, lo, hi, kind] = s.split("~");
    return {
      label,
      initial: Number(v),
      min: lo ? Number(lo) : 0,
      max: hi ? Number(hi) : 1e12,
      integer: kind === "int",
    };
  });
  tools.push({
    category,
    ids,
    name,
    purpose,
    fields: parsed,
    formula,
    run,
    slug:
      slug ??
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-$/, ""),
  });
}
export function calculate(t: Tool, v: number[]) {
  if (v.length !== t.fields.length) throw Error("Complete every field.");
  t.fields.forEach((f, i) => {
    if (
      !Number.isFinite(v[i]) ||
      v[i] < f.min ||
      v[i] > f.max ||
      (f.integer && !Number.isInteger(v[i]))
    )
      throw Error("Check " + f.label + " (" + f.min + " to " + f.max + ").");
  });
  const results = t.run(v);
  if (results.some(([, n]) => typeof n === "number" && !Number.isFinite(n)))
    throw Error("These inputs exceed the model range.");
  return results;
}
const rate = "Electricity price per kWh~0.15",
  sun = "Peak sun hours per day~5~0.01~24",
  pr = "Performance factor (%)~80~0.01~100",
  daily = "Daily electricity use (kWh)~20",
  annual = "Annual generation (kWh)~7300",
  cost = "Installed cost~9000~0.01",
  volts = "Nominal voltage (V)~12~0.01",
  ah = "Capacity (Ah)~100",
  dod = "Usable discharge (%)~80~0.01~100",
  eff = "Conversion efficiency (%)~90~0.01~100",
  hours = "Daily operating hours~5~0~24",
  days = "Billing days~30~1~366~int",
  panel = "Module rating (W)~400~0.01",
  size = "Array capacity (kWp)~5",
  load = "Continuous load (W)~100~0.01",
  price = "Export credit per kWh~0.06",
  self = "Self-consumed share (%)~70~0~100";
const solar = (
  ids: number[],
  name: string,
  p: string,
  f: string,
  formula: string,
  run: Tool["run"],
  slug?: string,
) => add("solar", ids, name, p, f, formula, run, slug);
solar(
  [1, 3, 13],
  "Solar panel calculator",
  "Size an array for your daily electricity use and round up to whole modules.",
  [daily, sun, pr, panel].join("|"),
  "Required kWp = daily kWh ÷ (peak sun hours × performance factor). Round module count up.",
  ([d, h, p, w]) => {
    const kw = d / ((h * p) / 100),
      count = Math.ceil((kw * 1000) / w);
    return [
      ["Modules required", count, "panels"],
      ["Target array", kw, "kWp"],
      ["Installed array", (count * w) / 1000, "kWp"],
    ];
  },
);
solar(
  [2, 14],
  "Solar panel output calculator",
  "Estimate daily and annual generation from a site-specific solar resource.",
  [size, sun, pr].join("|"),
  "Daily kWh = array kWp × peak sun hours × performance factor.",
  ([s, h, p]) => [
    ["Daily generation", (s * h * p) / 100, "kWh"],
    ["Annual generation at this average", (365 * s * h * p) / 100, "kWh"],
  ],
);
solar(
  [4],
  "Solar panel installation cost calculator",
  "Combine capacity-based hardware prices with fixed site costs.",
  size +
    "|Installed variable cost per watt~1.5|Fixed site costs~1000|Incentive amount~0",
  "Net cost = max(0, kWp × 1000 × price/W + fixed costs − incentive).",
  ([s, r, f, i]) => [
    ["Net installed cost", Math.max(0, s * 1000 * r + f - i), "money"],
    ["Before incentives", s * 1000 * r + f, "money"],
  ],
);
solar(
  [5, 20],
  "Solar savings calculator",
  "Separate electricity used on site from exports paid at a different rate.",
  [annual, self, rate, price].join("|"),
  "Savings = generation × [self-use fraction × retail rate + export fraction × export credit].",
  ([g, s, r, e]) => [
    ["Annual benefit", (g * (s * r + (100 - s) * e)) / 100, "money"],
    ["Avoided purchases", (g * s * r) / 100, "money"],
    ["Export credit", (g * (100 - s) * e) / 100, "money"],
  ],
);
solar(
  [6, 7],
  "Solar payback calculator",
  "Compare installation cost with annual operating savings over your ownership period.",
  cost +
    "|Annual bill savings~1000|Annual maintenance~100|Ownership period (years)~20~1~100~int",
  "Simple payback = investment ÷ net yearly benefit. ROI = lifetime net gain ÷ investment.",
  ([c, s, m, y]) => [
    ["Simple payback", s > m ? c / (s - m) : "No break-even", "years"],
    ["Lifetime net gain", (s - m) * y - c, "money"],
    ["Simple ROI", (((s - m) * y) / c - 1) * 100, "%"],
  ],
);
solar(
  [8, 9],
  "Solar panel tilt angle calculator",
  "Explore an equator-facing starting point for a fixed array using your signed latitude.",
  "Latitude (north positive, degrees)~28~-90~90",
  "Rule of thumb: tilt approximately equals absolute latitude. Compass direction is relative to true north.",
  ([l]) => [
    ["Starting tilt", Math.abs(l), "°"],
    [
      "Facing direction",
      l > 0 ? "True south" : l < 0 ? "True north" : "Evaluate either direction",
      "",
    ],
  ],
);
solar(
  [10],
  "Solar panel efficiency calculator",
  "Compare module output at standard test conditions against its full face area.",
  panel + "|Module area (m²)~2~0.001",
  "Efficiency = rated W ÷ (area × 1,000 W/m²) × 100.",
  ([w, a]) => {
    if (w > a * 1000) throw Error("Rated output exceeds incident test power.");
    return [["Module efficiency", w / a / 10, "%"]];
  },
);
solar(
  [11, 12],
  "Solar roof space calculator",
  "Estimate how many modules fit within an entered usable area budget.",
  "Roof area (m²)~40|Usable portion (%)~70~0~100|Module area (m²)~2~0.01|" +
    panel,
  "Whole modules = floor(roof area × usable fraction ÷ module area). Geometry and setbacks can reduce the count.",
  ([a, u, m, w]) => {
    const n = Math.floor((a * u) / 100 / m);
    return [
      ["Area-limited count", n, "modules"],
      ["Module footprint", n * m, "m²"],
      ["Array capacity", (n * w) / 1000, "kWp"],
    ];
  },
);
solar(
  [15],
  "Off-grid solar calculator",
  "Balance a design-day load against sunlight and a chosen reserve duration.",
  [daily, sun, pr, "Autonomy (days)~2", dod, eff].join("|"),
  "Array kWp = daily kWh ÷ effective sun hours. Nominal storage = reserve load ÷ usable fraction ÷ conversion efficiency.",
  ([d, h, p, n, u, e]) => [
    ["Minimum energy-balance array", d / ((h * p) / 100), "kWp"],
    ["Nominal storage", (d * n) / ((u * e) / 10000), "kWh"],
  ],
);
solar(
  [16],
  "Solar battery size calculator",
  "Translate overnight energy demand into nominal battery storage.",
  ["Overnight AC demand (kWh)~8", dod, eff].join("|"),
  "Nominal kWh = overnight AC kWh ÷ usable discharge fraction ÷ inverter efficiency.",
  ([d, u, e]) => [["Nominal storage", (d * 10000) / u / e, "kWh"]],
);
solar(
  [17],
  "Solar inverter size estimator",
  "Compare array nameplate power with a proposed DC-to-AC ratio.",
  size + "|DC to AC ratio~1.2~0.01",
  "AC nameplate kW = DC kWp ÷ DC-to-AC ratio.",
  ([s, r]) => [["AC nameplate target", s / r, "kW"]],
);
solar(
  [18],
  "Solar system loss calculator",
  "Combine independent shading, wiring and conversion losses multiplicatively.",
  "Shading loss (%)~5~0~100|Wiring loss (%)~2~0~100|Conversion loss (%)~4~0~100",
  "Retained fraction = product of (1 − each loss fraction).",
  (v) => [
    [
      "Combined loss",
      (1 - v.reduce((a, n) => a * (1 - n / 100), 1)) * 100,
      "%",
    ],
  ],
);
solar(
  [19],
  "Solar panel degradation calculator",
  "Project output in a chosen operating year from first-year production.",
  annual + "|Annual degradation (%)~0.5~0~100|Operating year~20~1~100~int",
  "Year n output = year-one output × (1 − degradation) raised to (n − 1).",
  ([g, r, n]) => [
    ["Generation in selected year", g * (1 - r / 100) ** (n - 1), "kWh"],
  ],
);
const el = (
  ids: number[],
  n: string,
  p: string,
  f: string,
  m: string,
  r: Tool["run"],
) => add("electricity", ids, n, p, f, m, r);
el(
  [21, 28],
  "Electricity bill calculator",
  "Rebuild a flat-rate bill from metered usage, standing charges and tax.",
  "Billing-period consumption (kWh)~300|" +
    rate +
    "|Daily standing charge~0.4|" +
    days +
    "|Tax on subtotal (%)~0~0~100",
  "Bill = (kWh × rate + daily standing charge × days) × (1 + tax fraction).",
  ([k, r, f, d, t]) => [
    ["Estimated bill", (k * r + f * d) * (1 + t / 100), "money"],
    ["Energy charge", k * r, "money"],
    ["Standing charge", f * d, "money"],
    ["Tax", ((k * r + f * d) * t) / 100, "money"],
  ],
);
el(
  [22, 23, 24, 25, 26, 31, 32, 36, 37, 38, 39],
  "Appliance running cost calculator",
  "Estimate daily use and running costs for appliances, including cycling loads.",
  "Rated power (W)~100|Daily connected hours~10~0~24|Duty cycle (%)~100~0~100|" +
    rate +
    "|" +
    days,
  "Daily kWh = watts × hours × duty fraction ÷ 1,000. A year uses 365 days.",
  ([w, h, u, r, d]) => {
    const k = (w * h * u) / 100000;
    return [
      ["Daily energy", k, "kWh"],
      ["Billing-period energy", k * d, "kWh"],
      ["Daily cost", k * r, "money"],
      ["Billing-period cost", k * r * d, "money"],
      ["Annual cost", k * r * 365, "money"],
    ];
  },
);
el(
  [27],
  "Electricity cost comparison calculator",
  "Compare two flat plans including their billing-period fixed fees.",
  "Consumption (kWh)~300|Plan A rate per kWh~0.15|Plan A fixed fee~12|Plan B rate per kWh~0.18|Plan B fixed fee~5",
  "Each bill = usage × plan rate + plan fee.",
  ([k, a, f, b, g]) => [
    ["Plan A total", k * a + f, "money"],
    ["Plan B total", k * b + g, "money"],
    ["Plan B minus A", k * (b - a) + g - f, "money"],
  ],
);
el(
  [29],
  "Tiered electricity bill calculator",
  "Apply a lower-block price up to a threshold and a marginal price above it.",
  "Period use (kWh)~450|First tier limit (kWh)~300|First tier price per kWh~0.12|Additional kWh price~0.2|Fixed fee~5",
  "First block = min(usage, threshold). Price only the excess at the second rate.",
  ([k, t, a, b, f]) => [
    [
      "Bill before tax",
      Math.min(k, t) * a + Math.max(0, k - t) * b + f,
      "money",
    ],
    ["Second-block energy", Math.max(0, k - t), "kWh"],
  ],
);
el(
  [30],
  "Time-of-use electricity cost calculator",
  "Price peak and off-peak meter readings separately.",
  "Peak energy (kWh)~120|Peak rate per kWh~0.3|Off-peak energy (kWh)~200|Off-peak rate per kWh~0.12",
  "Energy charge = peak kWh × peak price + off-peak kWh × off-peak price.",
  ([p, r, o, s]) => [
    ["Energy charge", p * r + o * s, "money"],
    ["Peak charge", p * r, "money"],
    ["Off-peak charge", o * s, "money"],
  ],
);
el(
  [33, 34],
  "Laundry cycle cost calculator",
  "Estimate washing machine or dryer costs from measured energy per cycle.",
  "Energy per cycle (kWh)~0.8|Cycles per week~5|" + rate,
  "Annual energy = kWh per cycle × weekly cycles × 52.",
  ([k, n, r]) => [
    ["Annual energy", k * n * 52, "kWh"],
    ["Cost per cycle", k * r, "money"],
    ["Annual cost", k * n * r * 52, "money"],
  ],
);
el(
  [35],
  "Water heater electricity cost calculator",
  "Estimate the electricity needed to raise a daily volume of water to temperature.",
  "Daily water heated (liters)~80|Temperature rise (°C)~40|Heater efficiency (%)~90~0.01~100|" +
    rate,
  "Daily kWh = liters × temperature rise × 4.186 ÷ 3600 ÷ efficiency. Excludes standing losses.",
  ([l, t, e, r]) => [
    ["Daily electricity", (l * t * 4.186) / 36 / e, "kWh"],
    ["Daily cost", ((l * t * 4.186) / 36 / e) * r, "money"],
  ],
);
const bat = (
  ids: number[],
  n: string,
  p: string,
  f: string,
  m: string,
  r: Tool["run"],
) => add("battery", ids, n, p, f, m, r);
bat(
  [41, 48, 49],
  "Battery runtime calculator",
  "Estimate constant-load backup time for a battery, inverter or UPS.",
  [volts, ah, dod, eff, load].join("|"),
  "Delivered Wh = volts × Ah × usable fraction × conversion efficiency. Runtime = delivered Wh ÷ load W.",
  ([v, a, d, e, l]) => [
    ["Estimated runtime", (v * a * d * e) / 10000 / l, "hours"],
    ["Delivered energy", (v * a * d * e) / 10000, "Wh"],
    ["Nominal energy", v * a, "Wh"],
  ],
);
bat(
  [42, 51],
  "Battery capacity calculator",
  "Size nominal amp-hours from a backup load and required operating time.",
  [load, "Required runtime (h)~6", volts, dod, eff].join("|"),
  "Required Ah = load W × hours ÷ (V × discharge fraction × conversion efficiency).",
  ([w, h, v, d, e]) => [
    ["Nominal capacity", (w * h * 10000) / v / d / e, "Ah"],
  ],
);
bat(
  [43],
  "Battery charging time calculator",
  "Estimate bulk charging duration from missing amp-hours and effective charge current.",
  ah +
    "|Charge to replenish (%)~60~0~100|Charging current (A)~10~0.01|Coulombic efficiency (%)~95~0.01~100",
  "Bulk hours = Ah × missing fraction ÷ current ÷ coulombic efficiency. Tapering adds time.",
  ([a, d, i, e]) => [["Bulk charge duration", (a * d) / i / e, "hours"]],
);
bat(
  [44, 45, 84],
  "Battery energy converter",
  "Convert nominal amp-hours to watt-hours or solve the inverse using the same voltage.",
  [volts, ah, "Energy for reverse conversion (Wh)~1200"].join("|"),
  "Wh = V × Ah. For the independent reverse input, Ah = Wh ÷ V.",
  ([v, a, w]) => [
    ["Energy from capacity", v * a, "Wh"],
    ["Capacity from energy", w / v, "Ah"],
  ],
);
bat(
  [46],
  "Battery bank energy calculator",
  "Estimate bank voltage, capacity and energy for identical modules.",
  [
    volts,
    ah,
    "Modules in series~2~1~10000~int",
    "Parallel strings~2~1~10000~int",
  ].join("|"),
  "Series adds voltage. Parallel strings add amp-hours. Energy = bank V × bank Ah.",
  ([v, a, s, p]) => [
    ["Bank energy", (v * a * s * p) / 1000, "kWh"],
    ["Bank voltage", v * s, "V"],
    ["Bank capacity", a * p, "Ah"],
  ],
);
bat(
  [47],
  "Battery depth of discharge calculator",
  "Measure the used share of nominal capacity in the same units.",
  "Nominal capacity (Ah)~100~0.001|Removed capacity (Ah)~40",
  "Depth of discharge = removed Ah ÷ nominal Ah × 100.",
  ([a, b]) => {
    if (b > a) throw Error("Removed capacity exceeds nominal capacity.");
    return [["Depth of discharge", (b / a) * 100, "%"]];
  },
);
bat(
  [50],
  "Inverter load estimator",
  "Separate steady running power from the short starting peak of one appliance.",
  "Other running load (W)~300|Starting appliance running power (W)~150|Starting appliance peak (W)~600",
  "Peak assumes one appliance starts while all other loads continue running.",
  ([a, b, c]) => {
    if (c < b)
      throw Error("Starting peak must cover the appliance running power.");
    return [
      ["Continuous load", a + b, "W"],
      ["Starting load", a + c, "W"],
    ];
  },
);
bat(
  [52, 53],
  "Portable power station runtime calculator",
  "Estimate runtime from stored watt-hours, conversion loss and internal overhead.",
  "Stored energy (Wh)~500|" + eff + "|" + load + "|Internal DC overhead (W)~5",
  "Hours = stored Wh ÷ (output load ÷ efficiency + DC overhead). Use cell Wh for power banks.",
  ([w, e, l, o]) => [["Estimated runtime", w / ((l * 100) / e + o), "hours"]],
);
bat(
  [54, 55],
  "Home battery storage calculator",
  "Compare usable storage, coverage of evening demand and installed price per usable kWh.",
  "Nominal storage (kWh)~10~0.01|" +
    dod +
    "|Installed price~5000|Evening load (kWh)~6~0.01",
  "Usable DC capacity = nominal capacity × discharge fraction. Excludes inverter loss.",
  ([k, d, c, l]) => [
    ["Usable storage", (k * d) / 100, "kWh"],
    ["Cost per usable kWh", c / ((k * d) / 100), "money"],
    ["Evenings covered", (k * d) / 100 / l, "evenings"],
  ],
);
const ev = (
  ids: number[],
  n: string,
  p: string,
  f: string,
  m: string,
  r: Tool["run"],
) => add("ev", ids, n, p, f, m, r);
const pack = "Usable pack energy (kWh)~60",
  consumption = "Battery energy per 100 km (kWh)~18~0.001",
  distance = "Trip distance (km)~120",
  fuel = "Fuel consumption (L/100 km)~7",
  fuelprice = "Fuel price per liter~1.5";
ev(
  [56, 57, 65, 66, 69],
  "EV charging cost calculator",
  "Price a home or public charging session and estimate time at sustained grid power.",
  [
    pack,
    "Starting charge (%)~20~0~100",
    "Target charge (%)~80~0~100",
    eff,
    rate,
    "Sustained grid power (kW)~7.2~0.001",
    "Session fee~0",
    "Time fee per hour~0",
  ].join("|"),
  "Battery kWh = usable pack × charge increase. Grid kWh = battery kWh ÷ efficiency. Fees are added once.",
  ([k, a, b, e, r, p, f, t]) => {
    if (b < a)
      throw Error("Target charge must be at least the starting charge.");
    const battery = (k * (b - a)) / 100,
      grid = (battery * 100) / e,
      h = grid / p;
    return [
      ["Session cost", grid * r + f + h * t, "money"],
      ["Energy into battery", battery, "kWh"],
      ["Grid electricity", grid, "kWh"],
      ["Charging time", h, "hours"],
    ];
  },
);
ev(
  [58],
  "EV range calculator",
  "Estimate available distance at your measured consumption.",
  [pack, "Available charge (%)~80~0~100", consumption].join("|"),
  "Range km = available kWh ÷ kWh per 100 km × 100.",
  ([k, s, c]) => [
    ["Estimated range", (k * s) / c, "km"],
    ["Estimated range in miles", (k * s) / c / 1.609344, "mi"],
  ],
);
ev(
  [59, 60, 61, 67],
  "EV road trip charging cost estimator",
  "Budget trip electricity and compare per-mile and per-kilometer costs.",
  [distance, consumption, eff, rate].join("|"),
  "Grid kWh = distance × battery kWh/100 km ÷ 100 ÷ charging efficiency.",
  ([d, c, e, r]) => [
    ["Trip cost", ((d * c) / e) * r, "money"],
    ["Grid electricity", (d * c) / e, "kWh"],
    ["Cost per kilometer", (c / e) * r, "money"],
    ["Cost per mile", (c / e) * r * 1.609344, "money"],
  ],
);
ev(
  [62, 63, 68],
  "EV vs petrol cost calculator",
  "Compare annual electricity with petrol or diesel at your own fuel price.",
  ["Annual driving (km)~15000", consumption, eff, rate, fuel, fuelprice].join(
    "|",
  ),
  "Fuel cost = km × liters/100 km × price/L ÷ 100. Subtract EV grid cost for annual savings.",
  ([d, c, e, r, l, p]) => [
    ["Annual EV savings", (d * l * p) / 100 - (d * c * r) / e, "money"],
    ["Electricity cost", (d * c * r) / e, "money"],
    ["Fuel cost", (d * l * p) / 100, "money"],
  ],
);
ev(
  [64],
  "EV total cost of ownership calculator",
  "Estimate purchase, ownership and charging expenses after resale.",
  "Purchase price~35000|Resale value~14000|Annual distance (km)~15000|" +
    consumption +
    "|" +
    eff +
    "|" +
    rate +
    "|Annual insurance and maintenance~1200|Ownership years~5~1~100~int",
  "Total = purchase − resale + years × (annual electricity + annual ownership costs). Excludes financing.",
  ([p, v, d, c, e, r, m, y]) => [
    ["Ownership cost", p - v + y * ((d * c * r) / e + m), "money"],
    ["Average annual cost", (p - v) / y + (d * c * r) / e + m, "money"],
  ],
);
ev(
  [70],
  "EV efficiency converter",
  "Read the same consumption as kWh/100 km, km/kWh and miles/kWh.",
  consumption,
  "km/kWh = 100 ÷ kWh per 100 km. One international mile is 1.609344 km.",
  ([c]) => [
    ["Distance per kWh", 100 / c, "km/kWh"],
    ["Miles per kWh", 100 / c / 1.609344, "mi/kWh"],
  ],
);
const saving = (
  ids: number[],
  n: string,
  p: string,
  f: string,
  m: string,
  r: Tool["run"],
) => add("efficiency", ids, n, p, f, m, r);
saving(
  [71, 72],
  "LED energy savings calculator",
  "Compare existing bulbs with replacements and estimate how long the upgrade takes to repay its cost.",
  "Old bulb (W)~60|New bulb (W)~9|Number of bulbs~6~1~100000~int|" +
    hours +
    "|" +
    rate +
    "|Replacement cost per bulb~4",
  "Annual savings = (old W − new W) × count × hours × 365 ÷ 1000 × electricity price.",
  ([a, b, n, h, r, c]) => {
    const k = ((a - b) * n * h * 365) / 1000;
    return [
      ["Annual savings", k * r, "money"],
      ["Energy saved", k, "kWh"],
      [
        "Replacement annual running cost",
        (b * n * h * 365 * r) / 1000,
        "money",
      ],
      [
        "Payback",
        k * r > 0 ? (c * n) / (k * r) : "No positive savings",
        "years",
      ],
    ];
  },
);
saving(
  [73, 74, 76],
  "Heat pump running cost calculator",
  "Compare the electricity needed for a heating demand with the gas needed by a boiler.",
  "Delivered heat per season (kWh)~10000|Seasonal COP~3~0.01|" +
    rate +
    "|Gas price per kWh fuel~0.08|Boiler efficiency (%)~90~0.01~100",
  "Heat pump electricity = heat demand ÷ seasonal COP. Gas input = same heat demand ÷ boiler efficiency.",
  ([h, c, r, g, e]) => [
    ["Heat pump cost", (h / c) * r, "money"],
    ["Electricity input", h / c, "kWh"],
    ["Gas heating cost", ((h * 100) / e) * g, "money"],
    ["Seasonal savings", ((h * 100) / e) * g - (h / c) * r, "money"],
  ],
);
saving(
  [75, 77],
  "Cooling energy cost calculator",
  "Translate cooling delivered and electrical input into operating efficiency and cost.",
  "Cooling output (kW thermal)~3.5|Electrical input (kW)~1.2~0.001|Operating hours~240|" +
    rate,
  "Cooling COP = thermal kW ÷ electrical kW. Energy cost uses electrical input only.",
  ([q, w, h, r]) => [
    ["Cooling cost", w * h * r, "money"],
    ["Cooling COP", q / w, ""],
    ["Electricity", w * h, "kWh"],
  ],
);
saving(
  [78],
  "Standby power cost calculator",
  "Measure annual electricity drawn while devices are idle.",
  "Combined standby draw (W)~12|Idle hours per day~20~0~24|" + rate,
  "Annual kWh = standby W × idle hours × 365 ÷ 1,000.",
  ([w, h, r]) => [
    ["Annual standby cost", w * h * 0.365 * r, "money"],
    ["Annual standby energy", w * h * 0.365, "kWh"],
  ],
);
saving(
  [79, 80],
  "Home energy savings calculator",
  "Evaluate annual savings and incremental payback for an appliance or whole-home retrofit.",
  "Baseline annual use (kWh)~4500|After upgrade (kWh)~3400|" +
    rate +
    "|Additional upfront cost~600",
  "Payback = incremental cost ÷ annual avoided cost, when savings are positive.",
  ([a, b, r, c]) => [
    ["Annual savings", (a - b) * r, "money"],
    ["Energy saved", a - b, "kWh"],
    [
      "Upgrade payback",
      (a - b) * r > 0 ? c / ((a - b) * r) : "No positive savings",
      "years",
    ],
  ],
);
const electrical = (
  ids: number[],
  n: string,
  p: string,
  f: string,
  m: string,
  r: Tool["run"],
) => add("electrical", ids, n, p, f, m, r);
electrical(
  [81, 82],
  "Watts and kilowatts converter",
  "Convert nameplate ratings in either direction using independent inputs.",
  "Watts to convert~2000|Kilowatts to convert~2",
  "1 kilowatt = 1,000 watts.",
  ([w, k]) => [
    ["From watts", w / 1000, "kW"],
    ["From kilowatts", k * 1000, "W"],
  ],
);
electrical(
  [83],
  "Watt-hours to kilowatt-hours converter",
  "Read small battery or appliance energy ratings in billing units.",
  "Energy (Wh)~1500",
  "Divide watt-hours by 1,000.",
  ([w]) => [["Energy", w / 1000, "kWh"]],
);
electrical(
  [85],
  "Watts volts and amps calculator",
  "Solve direct-current power from voltage and current, or current from a separate power rating.",
  volts + "|Operating current (A)~2|Power for inverse calculation (W)~24",
  "DC power = volts × amps. Current = watts ÷ volts.",
  ([v, i, w]) => [
    ["Power", v * i, "W"],
    ["Current from power rating", w / v, "A"],
  ],
);
electrical(
  [86, 87, 89],
  "Power factor calculator",
  "Convert between real and apparent power or derive power factor from measured values.",
  "Apparent power (kVA)~10~0.001|Measured real power (kW)~8|Conversion power factor~0.8~0.001~1",
  "Measured PF = kW ÷ kVA. At an entered PF, kW = kVA × PF and kVA = kW ÷ PF.",
  ([s, p, f]) => {
    if (p > s) throw Error("Real power cannot exceed apparent power.");
    return [
      ["Measured power factor", p / s, ""],
      ["Real power at entered factor", s * f, "kW"],
      ["Apparent power at entered factor", p / f, "kVA"],
    ];
  },
);
electrical(
  [88],
  "BTU to kWh converter",
  "Convert a quantity of heat in international-table BTU to kilowatt-hours.",
  "Thermal energy (BTU IT)~10000",
  "1 BTU IT = 1055.05585262 J. A kWh contains 3,600,000 J.",
  ([b]) => [["Thermal energy", (b * 1055.05585262) / 3600000, "kWh"]],
);
electrical(
  [90],
  "Educational voltage drop estimator",
  "Explore steady DC voltage loss using measured whole-loop resistance.",
  "Supply voltage (V)~24~0.01|Current (A)~3|Measured round-trip resistance (Ω)~0.2",
  "Drop = current × whole-loop resistance. Excludes temperature change, transients and reactance.",
  ([v, i, r]) => {
    if (i * r > v)
      throw Error(
        "Drop exceeds the stated supply. Recheck the assumed current.",
      );
    return [
      ["Voltage drop", i * r, "V"],
      ["Share of supply", ((i * r) / v) * 100, "%"],
    ];
  },
);
const renew = (
  ids: number[],
  n: string,
  p: string,
  f: string,
  m: string,
  r: Tool["run"],
) => add("renewable", ids, n, p, f, m, r);
renew(
  [91],
  "Wind turbine energy production estimator",
  "Estimate annual generation with a site-specific net capacity factor.",
  "Rated power (kW)~5|Annual net capacity factor (%)~25~0~100",
  "Annual kWh = rated kW × 8,760 hours × net capacity factor.",
  ([p, c]) => [["Annual generation", p * 87.6 * c, "kWh"]],
);
renew(
  [93, 94],
  "Electricity CO2 emissions calculator",
  "Estimate electricity-related emissions or avoided grid emissions using your documented local factor.",
  "Consumed or displaced electricity (kWh)~1000|Local grid factor (kg CO₂ per kWh)~0.4",
  "Emissions = electricity × compatible grid factor. An illustrative factor is prefilled. For avoided emissions choose an appropriate displacement factor.",
  ([k, f]) => [
    ["Electricity-related CO₂", k * f, "kg"],
    ["Metric tonnes", (k * f) / 1000, "t"],
  ],
);
renew(
  [95],
  "Energy equivalent calculator",
  "Express purchased or generated electricity as physical heat energy.",
  "Electricity (kWh)~10",
  "1 kWh = 3.6 MJ = 3,600 kJ.",
  ([k]) => [
    ["Equivalent energy", k * 3.6, "MJ"],
    ["Equivalent heat", (k * 3600000) / 1055.05585262, "BTU IT"],
  ],
);
const biz = (
  ids: number[],
  n: string,
  p: string,
  f: string,
  m: string,
  r: Tool["run"],
) => add("business-energy", ids, n, p, f, m, r);
biz(
  [96, 99],
  "Commercial electricity bill estimator",
  "Separate billed peak demand from metered energy and service fees.",
  "Billing energy (kWh)~5000|" +
    rate +
    "|Billed peak demand (kW)~25|Demand price per kW~10|Fixed fee~30",
  "Pretax total = energy charge + billed peak kW × demand rate + fixed fee. Enter the utility-defined billing demand.",
  ([k, r, p, d, f]) => [
    ["Estimated bill", k * r + p * d + f, "money"],
    ["Demand charge", p * d, "money"],
    ["Energy charge", k * r, "money"],
  ],
);
biz(
  [97],
  "Office equipment energy cost calculator",
  "Budget a fleet of identical devices over working days.",
  "Device quantity~25~1~1000000~int|Average active power (W)~65|" +
    hours +
    "|Workdays per year~250~0~366~int|" +
    rate,
  "Annual energy = device count × active W × hours × workdays ÷ 1,000.",
  ([n, w, h, d, r]) => [
    ["Annual fleet cost", (n * w * h * d * r) / 1000, "money"],
    ["Annual consumption", (n * w * h * d) / 1000, "kWh"],
  ],
);
biz(
  [98],
  "Generator fuel cost calculator",
  "Budget generator runtime from a measured fuel burn at your intended load.",
  "Measured fuel burn (L/h)~2.5|Runtime (h)~8|Fuel price per liter~1.5",
  "Fuel cost = measured liters/hour × hours × unit price.",
  ([b, h, p]) => [
    ["Fuel cost", b * h * p, "money"],
    ["Fuel required", b * h, "L"],
  ],
);
biz(
  [100],
  "Commercial solar payback calculator",
  "Evaluate simple payback including verified demand savings and operating expenses.",
  [
    cost,
    annual,
    self,
    rate,
    price,
    "Verified annual demand charge savings~0",
    "Annual maintenance~150",
  ].join("|"),
  "Annual net benefit = self-use savings + export income + documented demand savings − maintenance.",
  ([c, g, s, r, e, d, m]) => {
    const b = (g * (s * r + (100 - s) * e)) / 100 + d - m;
    return [
      ["Simple payback", b > 0 ? c / b : "No break-even", "years"],
      ["Annual net benefit", b, "money"],
    ];
  },
);
export const url = (t: Tool) => "/" + t.category + "/" + t.slug + "/";

renew(
  [92],
  "Residential carbon footprint estimator",
  "Combine purchased electricity with direct household heating fuel using compatible local factors.",
  "Electricity (kWh)~3500|Grid factor (kg CO₂e/kWh)~0.4|Heating fuel (kWh)~6000|Fuel factor (kg CO₂e/kWh)~0.2",
  "Operational footprint = purchased electricity × grid factor + fuel energy × direct combustion factor. Enter factors for the same year and geography. Excludes transport, food and embodied emissions.",
  ([k, g, h, f]) => [
    ["Household energy footprint", k * g + h * f, "kg CO₂e"],
    ["Purchased electricity", k * g, "kg CO₂e"],
    ["Heating fuel", h * f, "kg CO₂e"],
  ],
);

// Additional distinct models (stable IDs 101–112).
add("electricity", [101], "Average electricity rate calculator", "Find the effective price per kWh from a complete electricity bill, and separate energy and non-energy charges.", "Billed electricity (kWh)~350~0.01|Total current-period bill~75|Fixed charges and other non-energy fees~12", "Effective rate = total bill ÷ kWh; rate excluding stated fees = (total − fees) ÷ kWh.", ([k,b,f]) => { if(f>b) throw Error("Non-energy fees cannot exceed the bill."); return [["Effective price per kWh", b/k,"money"],["Price per kWh excluding stated fees",(b-f)/k,"money"],["Non-energy share", b>0?100*f/b:0,"%"]]; });
add("electricity", [102], "Three tier electricity bill calculator", "Estimate a progressive three-block electricity tariff with two usage thresholds and a fixed charge.", "Billed electricity (kWh)~450|First tier ends at (kWh)~100|Second tier ends at (kWh)~300|Tier one price per kWh~0.1|Tier two price per kWh~0.15|Tier three price per kWh~0.25|Fixed charge~10", "Charge each block only for the usage in that block, then add the fixed fee. Excludes taxes and adjustments.", ([k,a,b,r,s,t,f]) => { if(b<a) throw Error("Second threshold must be at least the first."); const x=Math.min(k,a)*r,y=Math.max(0,Math.min(k,b)-a)*s,z=Math.max(0,k-b)*t; return [["Estimated bill",x+y+z+f,"money"],["First block charge",x,"money"],["Second block charge",y,"money"],["Third block charge",z,"money"]]; });
add("solar", [103], "Solar LCOE calculator", "Compare the lifetime cost per generated kWh of solar installations using discounting, degradation and maintenance.", "Net upfront cost~10000|Year one generation (kWh)~7500~0.01|Annual maintenance~100|Annual degradation (%)~0.5~0~99|Discount rate (%)~5~0~100|Operating life (years)~25~1~60~int", "LCOE = discounted lifetime costs ÷ discounted generated energy; costs and generation occur at year end except initial capital.", ([c,g,m,d,r,n])=>{let cost=c,energy=0; for(let y=1;y<=n;y++){const factor=(1+r/100)**y;cost+=m/factor;energy+=g*(1-d/100)**(y-1)/factor;}return [["Levelized cost per kWh",cost/energy,"money"],["Discounted lifetime costs",cost,"money"],["Discounted lifetime energy",energy,"kWh"]];});
add("battery", [104], "Battery storage cost per delivered kWh calculator", "Compare battery ownership and charging costs per delivered kWh over an assumed number of full-equivalent cycles.", "Installed battery cost~6000|Usable discharge per full cycle (kWh)~10~0.01|Lifetime equivalent full cycles~4000~1~100000|Round-trip efficiency (%)~90~0.01~100|Charging energy price per kWh~0.15|Lifetime maintenance~0", "Undiscounted delivered-energy cost = (capital + maintenance) ÷ lifetime delivered kWh + charging rate ÷ round-trip efficiency. Usable discharge must be measured at the delivery boundary.", ([c,k,n,e,r,m])=>[["Cost per delivered kWh",(c+m)/(k*n)+r/(e/100),"money"],["Lifetime delivered energy",k*n,"kWh"],["Lifetime charging energy",k*n/(e/100),"kWh"],["Capital and maintenance per delivered kWh",(c+m)/(k*n),"money"]]);
add("efficiency", [105], "Heat pump water heater savings calculator", "Compare annual electric resistance and heat pump water heating costs using the same delivered hot water demand.", "Annual useful hot water energy (kWh)~2500|Resistance efficiency (%)~95~0.01~100|Heat pump seasonal COP~2.8~0.01~20|Electricity price per kWh~0.2|Incremental installed cost~1200", "Input energy equals useful heat divided by effective efficiency or COP; payback uses positive annual energy cost savings only.", ([h,e,c,r,i])=>{const a=h/(e/100),b=h/c,s=(a-b)*r;return [["Annual savings",s,"money"],["Resistance annual cost",a*r,"money"],["Heat pump annual cost",b*r,"money"],["Simple payback",s>0?i/s:"No break-even","years"]];});
add("efficiency", [106], "Pool pump energy savings calculator", "Compare measured high-speed and lower-speed pool pump schedules at the same required circulation service.", "Existing measured input (W)~1500|Existing daily runtime (h)~6~0~24|Alternative measured input (W)~450|Alternative daily runtime (h)~10~0~24|Operating days per year~180~0~366~int|Electricity price per kWh~0.2|Incremental installed cost~700", "Annual savings = (existing W × hours − alternative W × hours) × operating days ÷ 1000 × rate. Verify that both schedules provide suitable circulation.", ([a,h,b,j,d,r,c])=>{const x=a*h*d/1000,y=b*j*d/1000,s=(x-y)*r;return [["Annual cost savings",s,"money"],["Existing annual consumption",x,"kWh"],["Alternative annual consumption",y,"kWh"],["Simple payback",s>0?c/s:"No break-even","years"]];});
add("renewable", [107], "Micro hydro power calculator", "Estimate theoretical electrical power from net water head, usable flow and combined system efficiency.", "Net head (m)~10|Usable water flow (L/s)~20|Overall efficiency (%)~65~0~100|Annual operating hours~4000~0~8784", "Approximate electrical power = 9.81 × net head (m) × flow (L/s) × efficiency / 100 in watts; energy = kW × hours.", ([h,q,e,t])=>{const p=9.81*h*q*e/100/1000;return [["Estimated electrical power",p,"kW"],["Annual energy at stated hours",p*t,"kWh"]];});
add("business-energy", [108], "Generator electricity cost per kWh calculator", "Estimate the fuel and variable maintenance cost of generated electricity at a measured load.", "Measured fuel consumption (L/h)~2.5|Fuel price per liter~1.5|Average electrical output (kW)~4~0.01|Variable maintenance per hour~0.25|Runtime (h)~8", "Cost per generated kWh = (fuel burn × fuel price + hourly maintenance) ÷ average electrical output. Excludes fixed costs.", ([l,r,p,m,h])=>[["Operating cost per kWh",(l*r+m)/p,"money"],["Total operating cost",(l*r+m)*h,"money"],["Generated energy",p*h,"kWh"]]);
add("business-energy", [109], "Building energy use intensity calculator", "Calculate site energy use intensity (EUI) from annual electricity, fuel energy and floor area.", "Annual electricity (kWh)~50000|Annual delivered fuel energy (kWh)~20000|Gross floor area (m²)~1000~0.01", "Site EUI = (annual electricity + delivered fuel energy) ÷ gross floor area. Convert kWh/m² to kBtu/ft² using physical unit factors.", ([e,f,a])=>{const x=(e+f)/a;return [["Site energy intensity",x,"kWh/m²/year"],["US customary site EUI",x*3.412141633/10.763910417,"kBtu/ft²/year"],["Total site energy",e+f,"kWh"]];});
add("ev", [110], "EV home vs public charging cost calculator", "Estimate annual charging costs for a mix of home and public electricity prices, including public session fees.", "Annual distance (km)~15000|Battery consumption (kWh/100 km)~18|Charging efficiency (%)~90~0.01~100|Home charging share (%)~80~0~100|Home price per kWh~0.15|Public price per kWh~0.4|Public charging sessions per year~24~0~3660~int|Fee per public session~1", "Metered charging energy = distance × battery consumption ÷ 100 ÷ efficiency. Weight energy prices by metered home/public share and add session fees.", ([d,c,e,h,r,p,n,f])=>{const k=d*c/100/(e/100),home=k*h/100*r,pub=k*(1-h/100)*p+n*f;return [["Annual charging cost",home+pub,"money"],["Home charging cost",home,"money"],["Public charging cost",pub,"money"],["Metered electricity",k,"kWh"]];});
add("efficiency", [111], "Dehumidifier electricity cost calculator", "Estimate the energy cost of removing moisture using rated or measured liters per kWh rather than nameplate power alone.", "Water removed per operating day (L)~10|Effective moisture removal (L/kWh)~2~0.01|Operating days~180~0~366~int|Electricity price per kWh~0.2", "Energy = removed water volume ÷ effective liters per kWh. Actual efficiency changes with humidity, temperature and standby consumption.", ([l,e,d,r])=>[["Operating-period cost",l/e*d*r,"money"],["Operating-period electricity",l/e*d,"kWh"],["Daily electricity",l/e,"kWh"]]);
add("solar", [112], "Solar capacity factor calculator", "Calculate annual photovoltaic capacity factor and specific yield from metered generation and DC array nameplate power.", "Annual generated electricity (kWh)~7500|Array nameplate capacity (kWp)~5~0.01|Hours in reporting year~8760~1~8784~int", "Capacity factor = annual kWh ÷ (nameplate kW × reporting hours) × 100; specific yield = annual kWh ÷ nameplate kWp.", ([g,p,h])=>{if(g>p*h)throw Error("Generation exceeds the stated nameplate-hours; check units and reporting period.");return [["Capacity factor",100*g/(p*h),"%"],["Specific yield",g/p,"kWh/kWp"]];});
