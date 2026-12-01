export type Appliance = {
  name: string;
  quantity: number;
  watts: number;
  hours: number;
  duty: number;
  days: number;
  rate: number;
};
export const example: Appliance = {
  name: "Refrigerator",
  quantity: 1,
  watts: 150,
  hours: 24,
  duty: 35,
  days: 365,
  rate: 0.15,
};
export function planner(rows: Appliance[], sun: number, factor: number) {
  if (
    !Number.isFinite(sun) ||
    !Number.isFinite(factor) ||
    sun <= 0 ||
    sun > 24 ||
    factor <= 0 ||
    factor > 100
  )
    throw Error("Check peak sun hours and performance factor.");
  const items = rows.map((a) => {
    if (
      !a.name.trim() ||
      ![a.quantity, a.watts, a.hours, a.duty, a.days, a.rate].every(
        (n) => Number.isFinite(n) && n >= 0 && n <= 1e9,
      ) ||
      !Number.isInteger(a.quantity) ||
      a.quantity < 1 ||
      a.hours > 24 ||
      a.duty > 100 ||
      a.days > 366
    )
      throw Error("Check appliance values and usage limits.");
    const energy = (a.quantity * a.watts * a.hours * a.duty * a.days) / 100000;
    return { name: a.name, energy, cost: energy * a.rate };
  });
  const annual = items.reduce((s, r) => s + r.energy, 0);
  return {
    items,
    annual,
    daily: annual / 365,
    monthly: annual / 12,
    cost: items.reduce((s, r) => s + r.cost, 0),
    solar: annual / 365 / sun / (factor / 100),
  };
}
export const investmentFields = [
  ["Monthly consumption (kWh)", 600, 0, 1e9],
  ["Retail price per kWh", 0.18, 0, 1e6],
  ["Array capacity (kWp)", 5, 0, 1e6],
  ["Installed cost", 9000, 0.01, 1e12],
  ["Daily peak sun hours", 5, 0.01, 24],
  ["Performance factor (%)", 80, 0.01, 100],
  ["Self-consumption (%)", 70, 0, 100],
  ["Export price per kWh", 0.06, 0, 1e6],
  ["Annual maintenance", 100, 0, 1e9],
  ["Annual degradation (%)", 0.5, 0, 100],
  ["Annual retail price growth (%)", 2, -50, 50],
  ["Project years", 20, 1, 100],
  ["Discount rate (%)", 4, 0, 100],
  ["Upfront incentives", 0, 0, 1e12],
  ["Loan principal", 0, 0, 1e12],
  ["Annual loan interest (%)", 5, 0, 100],
  ["Loan term (years)", 10, 1, 100],
] as const;
export function investment(v: number[]) {
  if (
    v.length !== investmentFields.length ||
    v.some(
      (x, i) =>
        !Number.isFinite(x) ||
        x < investmentFields[i][2] ||
        x > investmentFields[i][3],
    ) ||
    !Number.isInteger(v[11]) ||
    v[13] + v[14] >= v[3] ||
    !Number.isInteger(v[16]) ||
    (v[14] > 0 && v[16] > v[11])
  )
    throw Error(
      "Check ranges. Leave a positive cash investment and finish loan repayments within the model horizon.",
    );
  const [
      monthly,
      rate,
      kw,
      cost,
      sun,
      p,
      self,
      exp,
      maint,
      deg,
      growth,
      years,
      discount,
      incentives,
      loan,
      interest,
      term,
    ] = v,
    initial = cost - incentives - loan;
  const annualPayment =
    interest === 0
      ? loan / term
      : (loan * (interest / 100)) /
        -Math.expm1(-term * Math.log1p(interest / 100));
  let balance = -initial,
    npv = -initial,
    payback: number | null = null,
    discounted: number | null = null;
  const rows = Array.from({ length: years }, (_, i) => {
    const generation = ((kw * sun * 365 * p) / 100) * (1 - deg / 100) ** i,
      used = Math.min(monthly * 12, (generation * self) / 100),
      avoided = used * rate * (1 + growth / 100) ** i,
      exported = (generation - used) * exp,
      payment = i < term ? annualPayment : 0,
      net = avoided + exported - maint - payment,
      present = net / (1 + discount / 100) ** (i + 1);
    if (payback === null && balance < 0 && balance + net >= 0)
      payback = i - balance / net;
    if (discounted === null && npv < 0 && npv + present >= 0)
      discounted = i - npv / present;
    balance += net;
    npv += present;
    return {
      year: i + 1,
      generation,
      avoided,
      exported,
      payment,
      net,
      balance,
    };
  });
  return {
    rows,
    balance,
    npv,
    payback,
    discounted,
    roi: (balance / initial) * 100,
  };
}
