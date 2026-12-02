import assert from "node:assert/strict";
import { test } from "node:test";
import { tools, calculate } from "../lib/engine.ts";
import { guideData } from "../lib/content.ts";
import { guideDetails } from "../lib/guide-details.ts";
import {
  example,
  planner,
  investment,
  investmentFields,
} from "../lib/models.ts";
import { units } from "../lib/units.ts";
const expected = {
  101: 0.21428571428571427,
  102: 87.5,
  103: 0.11314589760860809,
  104: 0.31666666666666665,
  105: 347.7443609022557,
  106: 162,
  107: 1.2753,
  108: 1,
  109: 70,
  110: 624,
  111: 180,
  112: 17.123287671232877,
  1: 13,
  2: 20,
  4: 8500,
  5: 897.9,
  6: 10,
  8: 28,
  10: 20,
  11: 14,
  15: 5,
  16: 8 / 0.72,
  17: 5 / 1.2,
  18: 10.624,
  19: 7300 * 0.995 ** 19,
  21: 57,
  22: 1,
  27: 57,
  29: 71,
  30: 60,
  33: 208,
  35: (80 * 40 * 4.186) / 3600 / 0.9,
  41: 8.64,
  42: 600 / 12 / 0.72,
  43: 60 / 9.5,
  44: 1200,
  46: 4.8,
  47: 40,
  50: 450,
  52: 500 / (100 / 0.9 + 5),
  54: 8,
  56: 6,
  58: 48 / 0.18,
  59: 3.6,
  62: 1125,
  64: 29250,
  70: 100 / 18,
  71: 83.7675,
  73: 500,
  75: 43.2,
  78: 13.14,
  79: 165,
  81: 2,
  83: 1.5,
  85: 24,
  86: 0.8,
  88: 2.9307107,
  90: 0.6,
  91: 10950,
  92: 2600,
  93: 400,
  95: 36,
  96: 1030,
  97: 304.6875,
  98: 30,
  100: 9000 / 747.9,
};
function close(a, b) {
  assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), a + " != " + b);
}
for (const t of tools) {
  test(t.name + " reference and input bounds", () => {
    const v = t.fields.map((f) => f.initial);
    close(calculate(t, v)[0][1], expected[t.ids[0]]);
    assert.throws(() => calculate(t, []));
    t.fields.forEach((f, i) => {
      for (const bad of [
        NaN,
        Infinity,
        f.min - 1,
        f.max + 1,
        ...(f.integer ? [f.min + 0.5] : []),
      ])
        assert.throws(() =>
          calculate(
            t,
            v.map((n, j) => (i === j ? bad : n)),
          ),
        );
    });
  });
}
function run(id, v) {
  return calculate(
    tools.find((t) => t.ids.includes(id)),
    v,
  ).map((x) => x[1]);
}
test("Complete inventory maps to one primary implementation", () => {
  const ids = [40, ...tools.flatMap((t) => t.ids)].sort((a, b) => a - b);
  assert.deepEqual(
    ids,
    Array.from({ length: 112 }, (_, i) => i + 1),
  );
});
test("Reference physics and tariff boundaries", () => {
  assert.equal(run(22, [2000, 3, 100, 0.15, 30])[0], 6);
  assert.equal(run(22, [0, 3, 100, 0.15, 30])[0], 0);
  assert.deepEqual(run(41, [12, 100, 80, 90, 100]), [8.64, 864, 1200]);
  assert.deepEqual(run(56, [60, 20, 80, 90, 0.15, 10, 0, 0]), [6, 36, 40, 4]);
  assert.throws(() => run(56, [60, 80, 20, 90, 0.15, 10, 0, 0]));
  assert.deepEqual(run(29, [300, 300, 0.12, 0.2, 5]), [41, 0]);
  assert.equal(run(6, [1000, 100, 200, 10])[0], "No break-even");
  assert.equal(run(8, [-33])[1], "True north");
});
test("Household aggregation, fractional duty and validity", () => {
  const r = planner(
    [{ ...example, watts: 100, hours: 10, days: 365, duty: 100, quantity: 2 }],
    5,
    80,
  );
  assert.equal(r.annual, 730);
  assert.equal(r.cost, 109.5);
  assert.equal(r.solar, 0.5);
  assert.throws(() => planner([{ ...example, hours: 25 }], 5, 80));
  assert.equal(planner([], 5, 80).annual, 0);
});
test("Investment, discounted cash flow and no break-even", () => {
  const v = [1000, 1, 1, 1000, 1, 100, 100, 0, 0, 0, 0, 3, 0, 0, 0, 0, 3];
  const r = investment(v);
  assert.equal(r.balance, 95);
  close(r.payback, 1000 / 365);
  assert.equal(r.discounted, r.payback);
  const z = investment(v.map((n, i) => (i === 1 ? 0 : n)));
  assert.equal(z.payback, null);
  assert.equal(z.npv, -1000);
  assert.throws(() =>
    investment(investmentFields.map((f, i) => (i === 11 ? 2.5 : f[1]))),
  );
});
test("International conversion definitions", () => {
  assert.equal(units("Distance (km)").mi, 1.609344);
  assert.equal(units("Volume (liters)")["US gal"], 3.785411784);
  assert.equal(units("Volume (liters)")["Imperial gal"], 4.54609);
  assert.equal(18 * units("Rise (°C)")["°F rise"], 10);
});

test("Financed cash flows subtract scheduled repayments", () => {
  const r = investment([
    1000, 1, 1, 1000, 1, 100, 100, 0, 0, 0, 0, 3, 0, 0, 300, 0, 2,
  ]);
  assert.equal(r.rows[0].payment, 150);
  assert.equal(r.rows[2].payment, 0);
  assert.equal(r.balance, 95);
});

test("New models handle boundaries, efficiency and tariff blocks", () => {
  assert.equal(run(102, [0,100,300,0.1,0.15,0.25,10])[0],10);
  assert.throws(()=>run(102,[450,300,100,0.1,0.15,0.25,10]));
  assert.throws(()=>run(101,[350,10,12]));
  close(run(103,[1000,100,0,0,0,10])[0],1);
  close(run(104,[1000,10,100,100,0.2,0])[0],1.2);
  assert.equal(run(105,[2500,100,1,0.2,1200])[3],"No break-even");
  close(run(107,[10,20,65,4000])[0],1.2753);
  close(run(110,[100,18,90,100,0.15,0.4,0,0])[0],3);
  assert.throws(()=>run(112,[50000,5,8760]));
});

test("Every published guide has original expanded content, FAQs and valid related tools", () => {
  const valid = new Set([...tools.map(t => t.slug), "home-energy-planner", "solar-investment-simulator"]);
  assert.equal(Object.keys(guideDetails).length, guideData.length);
  for (const [slug] of guideData) {
    const d = guideDetails[slug];
    assert.ok(d, slug);
    assert.ok(d.sections.map(s=>s[1]).join(" ").split(/\s+/).length >= 180, slug + " substantive sections");
    assert.ok(d.faqs.length >= 2, slug + " FAQs");
    assert.equal(d.tools.length, 3);
    for (const s of d.tools) assert.ok(valid.has(s), slug + " invalid related tool " + s);
  }
});
