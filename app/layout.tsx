import { Analytics } from "./Services";
import type { Metadata } from "next";
import Image from "next/image";
import { Search } from "lucide-react";
import { Google_Sans_Flex } from "next/font/google";
import { DesktopNav, MobileNav, MobileLocation } from "./Navigation";
import Prefs from "./Prefs";
import { domain } from "../lib/content";
import "./style.css";
import "./design.css";

const sans = Google_Sans_Flex({ subsets: ["latin"], weight: "variable", display: "swap", variable: "--font-energy", adjustFontFallback: false, fallback: ["Arial", "sans-serif"] });
export const metadata: Metadata = {
  metadataBase: new URL(domain),
  title: {
    default: "Energy QuiikTool | Solar & electricity calculators",
    template: "%s | Energy QuiikTool",
  },
  description:
    "Calculate solar production, electricity bills, battery runtime and EV charging costs with editable local assumptions.",
  icons: { icon: "/mark.svg", apple: "/apple-touch-icon.png" },
  openGraph: { siteName: "Energy QuiikTool", type: "website", images: ["/social.png"] },
  twitter: { card: "summary_large_image", images: ["/social.png"] },
};
function Brand() {
  return (
    <a className="brand" href="/">
      <Image src="/mark.svg" alt="" width={39} height={39} />
      <span>Energy <b>QuiikTool</b></span>
    </a>
  );
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header>
          <div className="wrap nav">
            <Brand />
            <DesktopNav />
            <div className="navend">
              <a className="navSearch" href="/tools/#search" aria-label="Search tools">
                <Search size={19} />
              </a>
              <Prefs />
              <MobileNav />
            </div>
          </div>
          <MobileLocation />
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
