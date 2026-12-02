import { categories, tools, url } from "./engine";
import { guideData, info } from "./content";
import { guideDetails } from "./guide-details";
export const advanced = [
  {
    name: "My Home Energy Planner",
    category: "electricity",
    href: "/electricity/home-energy-planner/",
    purpose:
      "Build an appliance-by-appliance household budget and see where your electricity goes.",
  },
  {
    name: "Solar Investment Simulator",
    category: "solar",
    href: "/solar/solar-investment-simulator/",
    purpose:
      "Model degradation, energy prices and discounted cash flow over the life of your array.",
  },
];
export const cards = [
  ...tools.map((t) => ({
    name: t.name,
    purpose: t.purpose,
    category: t.category,
    href: url(t),
  })),
  ...advanced,
];
export const pages: Record<string, [string, string]> = {
  tools: [
    "All energy calculators",
    "Browse " + cards.length + " free solar, electricity, battery, EV, home efficiency, electrical and business energy calculators with editable local rates.",
  ],
  guides: [
    "Energy field guides",
    "Read " + guideData.length + " practical guides on solar panels, electricity bills, battery backup, EV charging, energy savings and tariffs, with worked examples and FAQs.",
  ],
  favorites: [
    "Favorite calculators",
    "Your bookmarked energy tools on this device.",
  ],
  "recent-tools": [
    "Recently used tools",
    "Return to a calculator you opened on this device.",
  ],
  compare: [
    "Compare saved scenarios",
    "Compare your saved runs side by side, with differences against the first scenario.",
  ],
};
for (const [k, v] of Object.entries(categories))
  pages[k] = [
    v + " calculators",
    "Browse " +
      v.toLowerCase() +
      " tools with editable assumptions and transparent calculations.",
  ];
for (const c of cards) pages[c.href.slice(1, -1)] = [c.name, c.purpose];
for (const [k, [n, d]] of Object.entries(info)) pages[k] = [n, d];
for (const [k, n, , h, p] of guideData)
  pages["guides/" + k] = [n, guideDetails[k]?.description ?? h + ". " + p];
