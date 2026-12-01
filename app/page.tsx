import { Ad } from "./Services";
import Image from "next/image";
import { ArrowRight, BookOpen, Search, Sun } from "lucide-react";
import { Card, Icon } from "./Cards";
import { cards, advanced } from "../lib/pages";
import { categories } from "../lib/engine";
import { guideData } from "../lib/content";
import Quick from "./Quick";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap heroGrid">
          <div>
            <div className="eyebrow">
              <Sun size={17} /> Solar &amp; electricity calculators
            </div>
            <h1>
              Smarter Energy
              <br />
              <em>Decisions</em> Start Here
            </h1>
            <p>
              Calculate solar output, electricity bills, battery backup and EV
              charging costs using your own local rates.
            </p>
            <div className="actions">
              <a className="primary" href="/tools/">
                Explore all tools <ArrowRight size={16} />
              </a>
              <a className="secondary" href="/guides/">
                <BookOpen size={16} />
                Read the guides
              </a>
            </div>
          </div>
          <figure className="landscape">
            <Image
              src="/landscape.svg"
              alt="Solar panels and wind turbines in a green river valley"
              width={680}
              height={410}
              priority
            />
            <figcaption>
              <span className="liveDot" /> Renewable energy landscape
            </figcaption>
          </figure>
        </div>
      </section>
      <div className="wrap">
        <form className="homeSearch" action="/tools/">
          <Search size={21} />
          <input
            name="q"
            aria-label="Search energy tools"
            placeholder="Search energy tools, appliances or conversions…"
          />
          <button>
            Search <ArrowRight size={15} />
          </button>
        </form>
        <section className="section">
          <div className="sectionHead">
            <div>
              <small>CALCULATOR LIBRARY</small>
              <h2>Explore by category</h2>
            </div>
            <a href="/tools/">View all tools →</a>
          </div>
          <div className="categoryGrid">
            {Object.entries(categories).map(([k, n]) => (
              <a key={k} href={"/" + k + "/"}>
                <Icon cat={k} />
                <div>
                  <b>{n}</b>
                  <small>
                    {cards.filter((c) => c.category === k).length} tools
                  </small>
                </div>
                <span>↗</span>
              </a>
            ))}
          </div>
        </section>
        <section className="section">
          <small>START HERE</small>
          <h2>Everyday energy calculators</h2>
          <div className="cards">
            {[
              "solar-panel-output",
              "electricity-bill",
              "battery-runtime",
              "ev-charging-cost",
              "heat-pump-running",
              "appliance-running",
            ].map((s) => (
              <Card
                key={s}
                item={cards.find((c) => c.href.includes("/" + s))!}
              />
            ))}
          </div>
        </section>
        <Ad place="top" />
        <Quick />
        <section className="section">
          <h2>Plan a bigger change</h2>
          <div className="cards two">
            {advanced.map((a) => (
              <Card key={a.href} item={a} />
            ))}
          </div>
        </section>
        <section className="section">
          <div className="sectionHead">
            <h2>Energy field guides</h2>
            <a href="/guides/">All guides →</a>
          </div>
          <div className="cards">
            {guideData.slice(0, 3).map(([s, n, c, h]) => (
              <Card
                key={s}
                item={{
                  href: "/guides/" + s + "/",
                  name: n,
                  category: c,
                  purpose: h + ".",
                }}
              />
            ))}
          </div>
        </section>
        <section className="section">
          <h2>Using the calculators</h2>
          {[
            [
              "Which electricity rate should I enter?",
              "Use the energy charge on your latest bill. Include standing charges separately when the tool provides a field.",
            ],
            [
              "Can I use these tools in my country?",
              "Select your currency in Preferences and enter local prices and equipment ratings. Each field shows the expected units.",
            ],
            [
              "Where are saved calculations kept?",
              "Saved scenarios stay in this browser. Open Compare to revisit a run or download a CSV to keep a copy.",
            ],
          ].map(([q, a]) => (
            <details className="faq" key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </div>
    </>
  );
}
