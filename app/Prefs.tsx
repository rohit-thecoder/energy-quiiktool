"use client";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { clear, currencies, useCurrency, useStored, write } from "./storage";
const countries: Record<string, string> = {
  "United States": "USD",
  "United Kingdom": "GBP",
  Canada: "CAD",
  Australia: "AUD",
  India: "INR",
  Germany: "EUR",
  "United Arab Emirates": "AED",
  Singapore: "SGD",
  "New Zealand": "NZD",
  "South Africa": "ZAR",
  Other: "USD",
};
export default function Prefs() {
  const system = useStored(
    "system",
    "Metric",
    (x): x is string => x === "Metric" || x === "Imperial",
  );
  const currency = useCurrency(),
    country = useStored(
      "country",
      "Other",
      (x): x is string => typeof x === "string" && Object.hasOwn(countries, x),
    ),
    [message, set] = useState("");
  return (
    <details className="prefs">
      <summary aria-label={"Preferences, currency " + currency}>
        <SlidersHorizontal size={17} /> {currency}
      </summary>
      <div className="popover">
        <strong>Local preferences</strong>
        <label>
          Country
          <select
            value={country}
            onChange={(e) => {
              write("country", e.target.value);
              write("currency", countries[e.target.value]);
            }}
          >
            {Object.keys(countries).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Currency
          <select
            value={currency}
            onChange={(e) => write("currency", e.target.value)}
          >
            {currencies.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Measurement system
          <select
            value={system}
            onChange={(e) => write("system", e.target.value)}
          >
            <option>Metric</option>
            <option>Imperial</option>
          </select>
        </label>
        <p>
          Changes the currency label. Enter prices in the selected currency.
        </p>
        <button
          onClick={() => {
            clear();
            set("Local data cleared.");
          }}
        >
          Clear local data
        </button>
        <small role="status">{message}</small>
      </div>
    </details>
  );
}
