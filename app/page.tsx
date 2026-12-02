import { Ad } from "./Services";
import { ArrowRight, BookOpen, Search, Sun, BatteryCharging, Zap, Leaf, CarFront, ShieldCheck, Globe2 } from "lucide-react";
import { Card, Icon } from "./Cards";
import { cards, advanced } from "../lib/pages";
import { categories } from "../lib/engine";
import { guideData, domain } from "../lib/content";
import { guideDetails } from "../lib/guide-details";
import Quick from "./Quick";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <section className="hero">
        <script type="application/ld+json">{JSON.stringify({"@context":"https://schema.org","@type":"WebSite",name:"Energy QuiikTool",url:domain + "/",description:"Free solar, electricity, battery and EV energy calculators."}).replace(/</g,"\\u003c")}</script>
        <div className="wrap heroGrid">
          <div className="heroOrbit heroOrbitLeft" aria-hidden="true">
            <div className="orbitTile orbitSun"><Sun size={32} strokeWidth={1.5} /></div>
            <div className="orbitTile orbitBolt"><Zap size={24} strokeWidth={1.6} /></div>
            <span className="orbitDot" />
          </div>
          <div className="heroCopy">
            <div className="eyebrow"><Sun size={16} /> YOUR EVERYDAY ENERGY TOOLKIT</div>
            <h1>Smarter energy<br /><em>decisions</em> start here.</h1>
            <p>Calculate solar output, electricity bills, battery backup and EV charging costs using your own local rates.</p>
            <div className="actions">
              <a className="primary" href="/tools/">Explore all tools <ArrowRight size={17} /></a>
              <a className="secondary" href="/guides/"><BookOpen size={17} /> Read the guides</a>
            </div>
            <form className="homeSearch" action="/tools/" role="search">
              <Search size={22} aria-hidden="true" />
              <input name="q" aria-label="Search energy tools" placeholder="Search calculators, appliances or conversions" />
              <button type="submit">Search <ArrowRight size={16} /></button>
            </form>
            <div className="heroSuggestions">
              <span>Popular:</span>
              <a href="/tools/?q=solar">Solar</a>
              <a href="/tools/?q=electricity+bill">Electricity bill</a>
              <a href="/tools/?q=battery">Battery backup</a>
            </div>
            <div className="heroTrust">
              <span><ShieldCheck size={16} /> No account needed</span>
              <span><Globe2 size={16} /> Local rates worldwide</span>
              <span><Leaf size={16} /> Transparent formulas</span>
            </div>
          </div>
          <div className="heroOrbit heroOrbitRight" aria-hidden="true">
            <div className="orbitTile orbitBattery"><BatteryCharging size={31} strokeWidth={1.5} /></div>
            <div className="orbitTile orbitCar"><CarFront size={25} strokeWidth={1.5} /></div>
            <span className="orbitDot" />
          </div>
        </div>
      </section>
      <div className="wrap">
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
              <a key={k} href={"/" + k + "/"} data-category={k}>
                <span className="categoryWatermark" aria-hidden="true"><Icon cat={k} /></span>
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
        <section className="section">
          <div className="sectionHead"><div><small>NEW CALCULATORS</small><h2>More ways to plan your energy costs</h2></div><a href="/tools/">Browse all {cards.length} tools →</a></div>
          <div className="cards">{["average-electricity-rate-calculator","solar-lcoe-calculator","heat-pump-water-heater-savings-calculator","ev-home-vs-public-charging-cost-calculator","battery-storage-cost-per-delivered-kwh-calculator","building-energy-use-intensity-calculator"].map(slug=>cards.find(c=>c.href.split("/").at(-2)===slug)).filter((c):c is (typeof cards)[number]=>Boolean(c)).map(item=><Card key={item.href} item={item}/>)}</div>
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
                  purpose: guideDetails[s]?.description ?? h + ".",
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
