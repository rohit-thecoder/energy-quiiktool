"use client";
import { track } from "./Services";
import { useSyncExternalStore } from "react";
const prefix = "energy:v1:";
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  window.addEventListener("energychange", fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener("energychange", fn);
  };
}
function read(k: string) {
  try {
    return localStorage.getItem(prefix + k) ?? "";
  } catch {
    return "";
  }
}
export function write(k: string, v: unknown) {
  try {
    localStorage.setItem(prefix + k, JSON.stringify(v));
    window.dispatchEvent(new Event("energychange"));
    return true;
  } catch {
    return false;
  }
}
export function clear() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix))
      .forEach((k) => localStorage.removeItem(k));
    window.dispatchEvent(new Event("energychange"));
  } catch {}
}
export function useStored<T>(
  key: string,
  initial: T,
  valid: (v: unknown) => v is T,
): T {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => "",
  );
  try {
    const v: unknown = JSON.parse(raw);
    return valid(v) ? v : initial;
  } catch {
    return initial;
  }
}
export const strings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");
export const currencies =
  "USD CAD GBP EUR AUD NZD INR AED SGD ZAR PHP BRL JPY CHF SEK NOK SAR".split(
    " ",
  );
export const useCurrency = () =>
  useStored(
    "currency",
    "USD",
    (v): v is string => typeof v === "string" && currencies.includes(v),
  );
export function fmt(n: number | string, u: string, c: string) {
  if (typeof n === "string") return n;
  return u === "money"
    ? new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: c,
        maximumFractionDigits: 4,
      }).format(n)
    : new Intl.NumberFormat(undefined, { maximumFractionDigits: 4 }).format(n) +
        (u ? " " + u : "");
}
export function csv(name: string, rows: (string | number)[][]) {
  track("result_exported");
  const data = rows
    .map((r) =>
      r
        .map(
          (x) =>
            '"' +
            (typeof x === "string" && /^[=+@\-\t\r]/.test(x)
              ? "'" + x
              : String(x)
            ).replace(/"/g, '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([data], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export type Saved = {
  id: string;
  slug: string;
  name: string;
  currency: string;
  values: number[];
  metrics: [string, number | string, string][];
};
export const savedList = (v: unknown): v is Saved[] =>
  Array.isArray(v) &&
  v.every(
    (s) =>
      s &&
      typeof s.id === "string" &&
      typeof s.name === "string" &&
      typeof s.slug === "string" &&
      currencies.includes(s.currency) &&
      Array.isArray(s.values) &&
      s.values.every(Number.isFinite) &&
      Array.isArray(s.metrics) &&
      s.metrics.every(
        (m: unknown) =>
          Array.isArray(m) &&
          m.length === 3 &&
          typeof m[0] === "string" &&
          (typeof m[1] === "string" || Number.isFinite(m[1])) &&
          typeof m[2] === "string",
      ),
  );
