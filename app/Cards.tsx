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
  return (
    <a className="card" href={item.href}>
      <div className="row">
        <Icon cat={item.category} />
        <ArrowUpRight size={17} />
      </div>
      <h3>{item.name}</h3>
      <p>{item.purpose}</p>
    </a>
  );
}
