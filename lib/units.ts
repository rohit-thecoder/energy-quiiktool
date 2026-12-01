// Each multiplier converts one displayed unit into the canonical unit.
const groups: Record<string, Record<string, number>> = {
  W: { W: 1, kW: 1000, MW: 1e6 },
  kW: { kW: 1, W: 0.001, MW: 1000 },
  Wh: { Wh: 1, kWh: 1000, MWh: 1e6 },
  kWh: { kWh: 1, Wh: 0.001, MWh: 1000 },
  Ah: { Ah: 1, mAh: 0.001 },
  "m²": { "m²": 1, "ft²": 0.09290304 },
  km: { km: 1, mi: 1.609344 },
  liters: { L: 1, "US gal": 3.785411784, "Imperial gal": 4.54609 },
  "°C": { "°C rise": 1, "°F rise": 5 / 9 },
};
export function units(label: string) {
  const key = label.match(/\((W|kW|Wh|kWh|Ah|m²|km|liters|°C)\)$/)?.[1];
  return key ? groups[key] : undefined;
}
export const imperialUnits = new Set(["ft²", "mi", "US gal", "°F rise"]);
