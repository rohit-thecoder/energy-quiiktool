"use client";

import { ChevronDown, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { categories } from "../lib/engine";

const primary = [
  ["tools", "All tools"],
  ["solar", "Solar"],
  ["electricity", "Electricity"],
  ["battery", "Battery"],
  ["ev", "EV"],
  ["guides", "Guides"],
];
const secondary = [
  ...Object.entries(categories).filter(([key]) => !primary.some(([s]) => s === key)),
  ["favorites", "Favorites"],
  ["recent-tools", "Recent tools"],
  ["compare", "Compare"],
];
const mobileLinks = [["tools", "All tools"], ...Object.entries(categories), ["guides", "Guides"], ...secondary.filter(([key]) => !Object.hasOwn(categories, key))];

function NavLink({ entry, pathname }: { entry: string[]; pathname: string }) {
  const [slug, label] = entry;
  const path = pathname.replace(/\/$/, "");
  const active = path === "/" + slug || path.startsWith("/" + slug + "/");
  return <a href={"/" + slug + "/"} className={active ? "navActive" : undefined} aria-current={active ? (path === "/" + slug ? "page" : "location") : undefined}>{label}</a>;
}

export function DesktopNav() {
  const pathname = usePathname() || "/";
  const current = secondary.find(([slug]) => pathname.split("/")[1] === slug);
  return <nav className="wide" aria-label="Main navigation">
    {primary.map(entry => <NavLink key={entry[0]} entry={entry} pathname={pathname} />)}
    <details className="navMore">
      <summary className={current ? "navActive" : undefined}>{current?.[1] ?? "More"} <ChevronDown size={14} aria-hidden="true" /></summary>
      <div className="popover">{secondary.map(entry => <NavLink key={entry[0]} entry={entry} pathname={pathname} />)}</div>
    </details>
  </nav>;
}

export function MobileNav() {
  const pathname = usePathname() || "/";
  const current = mobileLinks.find(([slug]) => pathname.split("/")[1] === slug);
  return <details className="mobile">
    <summary aria-label="Open navigation" className={current ? "navActive" : undefined}><Menu size={21} /></summary>
    <nav className="popover" aria-label="Mobile navigation">
      {current && <p className="mobileLocation">Current section · {current[1]}</p>}
      {mobileLinks.map(entry => <NavLink key={entry[0]} entry={entry} pathname={pathname} />)}
    </nav>
  </details>;
}

export function MobileLocation() {
  const pathname = usePathname() || "/";
  const current = mobileLinks.find(([slug]) => pathname.split("/")[1] === slug);
  if (!current) return null;
  return <div className="wrap mobileCurrent"><span>Current section</span><strong>{current[1]}</strong></div>;
}
