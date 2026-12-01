"use client";
import { useSyncExternalStore, useEffect, useRef } from "react";
declare global {
  interface Window {
    energyConsent?: { ads?: boolean; analytics?: boolean };
    adsbygoogle?: Record<string, never>[];
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}
const pub = process.env.NEXT_PUBLIC_ADSENSE_PUB_ID ?? "",
  ga = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
const allowedAds =
  process.env.NODE_ENV === "production" &&
  process.env.NEXT_PUBLIC_ENABLE_ADSENSE === "true" &&
  /^ca-pub-\d{16}$/.test(pub);
const allowedAnalytics =
  process.env.NODE_ENV === "production" &&
  process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true" &&
  /^G-[A-Z0-9]+$/.test(ga);
function listen(fn: () => void) {
  window.addEventListener("energy-consent", fn);
  return () => window.removeEventListener("energy-consent", fn);
}
function script(id: string, src: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id;
  s.src = src;
  s.async = true;
  s.crossOrigin = "anonymous";
  document.head.appendChild(s);
}
export function track(event: string) {
  if (allowedAnalytics && window.energyConsent?.analytics === true)
    window.gtag?.("event", event);
}
export function Analytics() {
  const granted = useSyncExternalStore(
    listen,
    () => window.energyConsent?.analytics === true,
    () => false,
  );
  useEffect(() => {
    if (!allowedAnalytics) return;
    if (!granted) {
      window.gtag?.("consent", "update", { analytics_storage: "denied" });
      return;
    }
    window.dataLayer ??= [];
    window.gtag ??= function () {
      // Google tag queues the arguments object.
      window.dataLayer!.push(arguments);
    };
    window.gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("js", new Date());
    window.gtag("config", ga, {
      send_page_view: false,
      page_location: location.origin + location.pathname,
      page_referrer: "",
      allow_google_signals: false,
    });
    script("energy-ga", "https://www.googletagmanager.com/gtag/js?id=" + ga);
    const path = location.pathname.split("/").filter(Boolean);
    if (path[0] === "compare") track("scenario_compared");
    if (path.length === 2)
      track(path[0] === "guides" ? "guide_open" : "tool_open");
    else if (
      path.length === 1 &&
      [
        "solar",
        "electricity",
        "ev",
        "battery",
        "efficiency",
        "renewable",
        "electrical",
        "business-energy",
      ].includes(path[0])
    )
      track("category_open");
  }, [granted]);
  return null;
}
const slots = {
  top: process.env.NEXT_PUBLIC_ADSENSE_TOP_BANNER_SLOT,
  content: process.env.NEXT_PUBLIC_ADSENSE_CONTENT_SLOT,
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT,
  bottom: process.env.NEXT_PUBLIC_ADSENSE_BOTTOM_SLOT,
};
export function Ad({ place }: { place: keyof typeof slots }) {
  const consent = useSyncExternalStore(
      listen,
      () => window.energyConsent?.ads === true,
      () => false,
    ),
    el = useRef<HTMLModElement>(null),
    slot = slots[place],
    show = allowedAds && consent && !!slot && /^\d+$/.test(slot);
  useEffect(() => {
    if (!show || !el.current || el.current.dataset.requested) return;
    el.current.dataset.requested = "true";
    script(
      "energy-ads",
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
        pub,
    );
    (window.adsbygoogle ??= []).push({});
  }, [show]);
  return show ? (
    <aside className={"ad " + place} aria-label="Advertisement">
      <small>Advertisement</small>
      <ins
        ref={el}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={pub}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  ) : null;
}
