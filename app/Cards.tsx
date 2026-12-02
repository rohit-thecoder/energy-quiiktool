import {
  Sun,
  PlugZap,
  BatteryCharging,
  CarFront,
  Leaf,
  Zap,
  Wind,
  Factory,
  ArrowUpRight,
  Calculator,
  BookOpen,
  LayoutDashboard,
} from "lucide-react";
export const icons = {
  solar: Sun,
  electricity: PlugZap,
  battery: BatteryCharging,
  ev: CarFront,
  efficiency: Leaf,
  electrical: Zap,
  renewable: Wind,
  "business-energy": Factory,
};
export function Icon({ cat }: { cat: string }) {
  const I = icons[cat as keyof typeof icons] ?? Zap;
  return (
    <span className={"icon " + cat}>
      <I size={23} strokeWidth={1.7} />
    </span>
  );
}
export type CardData = {
  name: string;
  href: string;
  purpose: string;
  category: string;
};
export function Card({ item }: { item: CardData }) {
  const guide = item.href.startsWith("/guides/");
  const planner = /planner|simulator/.test(item.href);
  const Watermark = guide ? BookOpen : planner ? LayoutDashboard : Calculator;
  return (
    <a className="card" href={item.href} data-category={item.category}>
      <Watermark className="cardWatermark" size={100} strokeWidth={0.9} aria-hidden="true" />
      <div className="row">
        <Icon cat={item.category} />
        <span className="cardArrow"><ArrowUpRight size={18} aria-hidden="true" /></span>
      </div>
      <h3>{item.name}</h3>
      <p>{item.purpose}</p>
      <span className="cardKind" aria-hidden="true">{guide ? "Read guide" : planner ? "Open planning tool" : "Open calculator"} <span>→</span></span>
    </a>
  );
}
