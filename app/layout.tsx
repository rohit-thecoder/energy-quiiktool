import { Analytics } from "./Services";
import type { Metadata } from "next";
import Image from "next/image";
import { Menu, Search } from "lucide-react";
import Prefs from "./Prefs";
import { categories } from "../lib/engine";
import { domain } from "../lib/content";
import "./style.css";
export const metadata: Metadata = {
  metadataBase: new URL(domain),
  title: {
    default: "Energy QuiikTool | Solar & electricity calculators",
    template: "%s | Energy QuiikTool",
  },
  description:
    "Calculate solar production, electricity bills, battery runtime and EV charging costs with editable local assumptions.",
  icons: { icon: "/mark.svg", apple: "/apple-touch-icon.png" },
  openGraph: { images: ["/social.png"] },
};
function Brand() {
  return (
    <a className="brand" href="/">
      <Image src="/mark.svg" alt="" width={34} height={34} />
      <span>
        Energy <b>QuiikTool</b>
      </span>
    </a>
  );
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header>
          <div className="wrap nav">
            <Brand />
            <nav className="wide">
              <a href="/tools/">All tools</a>
              <a href="/solar/">Solar</a>
              <a href="/electricity/">Electricity</a>
              <a href="/battery/">Battery</a>
              <a href="/ev/">EV</a>
              <a href="/guides/">Guides</a>
            </nav>
            <div className="navend">
              <a href="/tools/#search" aria-label="Search tools">
                <Search size={19} />
              </a>
              <Prefs />
              <details className="mobile">
                <summary aria-label="Open navigation">
                  <Menu />
                </summary>
                <nav className="popover">
                  {[
                    ["tools", "All tools"],
                    ...Object.entries(categories),
                    ["guides", "Guides"],
                  ].map(([s, n]) => (
                    <a key={s} href={"/" + s + "/"}>
                      {n}
                    </a>
                  ))}
                </nav>
              </details>
            </div>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer>
          <div className="wrap foot">
            <div>
              <Brand />
              <p>Solar, electricity and energy tools for everyday decisions.</p>
            </div>
            {[
              [
                "Explore",
                "Tools",
                "Guides",
                "Favorites",
                "Recent tools",
                "Compare",
              ],
              [
                "About",
                "Methodology",
                "Sources",
                "About",
                "Contact",
                "Accessibility",
              ],
              [
                "Policies",
                "Privacy policy",
                "Cookie policy",
                "Terms",
                "Disclaimer",
              ],
            ].map(([title, ...links]) => (
              <div key={title}>
                <strong>{title}</strong>
                {links.map((l) => (
                  <a
                    href={"/" + l.toLowerCase().replaceAll(" ", "-") + "/"}
                    key={l}
                  >
                    {l}
                  </a>
                ))}
              </div>
            ))}
          </div>
          <div className="wrap bottom">
            Part of <a href="https://quiiktool.com">QuiikTool ↗</a> ·{" "}
            <a href="https://ai.quiiktool.com">AI QuiikTool</a> ·{" "}
            <a href="https://dsa.quiiktool.com">DSA QuiikTool</a>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
