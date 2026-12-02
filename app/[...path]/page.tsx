import { Ad } from "../Services";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { categories, tools, url, calculate } from "../../lib/engine";
import { pages, cards, advanced } from "../../lib/pages";
import { guideData, info, sources, domain } from "../../lib/content";
import { guideDetails } from "../../lib/guide-details";
import { toolSources } from "../../lib/tool-sources";
import { Card, Icon } from "../Cards";
import { Calculator, BookOpen, FileText, Lightbulb, ShieldCheck } from "lucide-react";
import Directory from "../Directory";
import Calc from "../Calc";
import Compare from "../Compare";
import { Planner, Simulator } from "../Advanced";
type Props = { params: Promise<{ path: string[] }> };
export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.keys(pages).map((s) => ({ path: s.split("/") }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const key = (await params).path.join("/");
  if (!pages[key]) return {};
  const [title, description] = pages[key];
  const isGuide = key.startsWith("guides/");
  return {
    title,
    description,
    alternates: { canonical: "/" + key + "/" },
    robots: ["favorites", "recent-tools", "compare"].includes(key)
      ? { index: false, follow: true }
      : undefined,
    openGraph: {
      title,
      description,
      url: domain + "/" + key + "/",
      images: ["/social.png"],
      ...(isGuide ? { type: "article" as const, publishedTime: "2026-12-01", modifiedTime: "2026-12-02" } : { type: "website" as const }),
      siteName: "Energy QuiikTool",
    },
    twitter: { card: "summary_large_image", title, description, images: ["/social.png"] },
  };
}
export default async function Page({ params }: Props) {
  const path = (await params).path,
    key = path.join("/"),
    data = pages[key];
  if (!data) notFound();
  const [title, desc] = data,
    t = tools.find((t) => url(t) === "/" + key + "/"),
    g = guideData.find((g) => "guides/" + g[0] === key),
    detail = g ? guideDetails[g[0]] : undefined,
    recommended = detail ? detail.tools.map(slug => cards.find(c => c.href.split("/").at(-2) === slug)).filter((c): c is (typeof cards)[number] => Boolean(c)) : [],
    matchingGuides = t ? guideData.filter(g => guideDetails[g[0]]?.tools.includes(t.slug)).slice(0, 3) : [],
    ref = t ? (toolSources[t.slug] ?? sources[t.category as keyof typeof sources]) : null,
    related = cards
      .filter((c) => c.category === path[0] && c.href !== "/" + key + "/")
      .slice(0, 3),
    parent = categories[path[0]] ?? "Guides";
  const breadcrumbs = [
    ["Home", "/"],
    ...(path.length > 1 ? [[parent, "/" + path[0] + "/"]] : []),
    [title, "/" + key + "/"],
  ];
  return (
    <div className="wrap inner">
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: breadcrumbs.map(([name, href], i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
            item: domain + href,
          })),
        })}
      </script>
      <nav className="crumb" aria-label="Breadcrumb">
        {breadcrumbs.slice(0, -1).map(([n, u]) => (
          <span key={u}>
            <a href={u}>{n}</a> /{" "}
          </span>
        ))}
        {title}
      </nav>
      <div className="pageIntro" data-category={path[0]}>
        <div className="pageIntroContent">
          <div className="pageKicker">{t || categories[path[0]] ? <Icon cat={path[0]} /> : key === "guides" || g ? <BookOpen size={23} /> : <FileText size={23} />}<span>{t ? categories[t.category] + " / Calculator" : categories[path[0]] ?? "Energy QuiikTool"}</span></div>
          <h1>{title}</h1>
          <p className="lead">{desc}</p>
        </div>
        {t && <Calculator className="introWatermark" size={150} strokeWidth={0.8} aria-hidden="true" />}
      </div>
      {(key === "tools" || key === "favorites" || key === "recent-tools") && (
        <Directory
          items={cards}
          categories={categories}
          mode={key === "tools" ? undefined : key}
        />
      )}
      {categories[key] && (
        <div className="cards">
          {cards
            .filter((c) => c.category === key)
            .map((c) => (
              <Card key={c.href} item={c} />
            ))}
        </div>
      )}
      {t && (
        <>
          <Calc slug={t.slug} />
          <article className="reading calculatorGuide" id="method" aria-labelledby="method-title">
            <div className="guideHeading"><BookOpen size={24} aria-hidden="true" /><div><small>CALCULATOR GUIDE</small><h2 id="method-title">How this calculation works</h2><p>{t.purpose}</p></div></div>
            <div className="guidePanel formulaPanel"><h3><Calculator size={19} aria-hidden="true" /> Formula</h3><p>{t.formula}</p></div>
            <div className="guideDetails"><section className="guidePanel examplePanel"><h3><Lightbulb size={19} aria-hidden="true" /> Worked example</h3>
            <p>
              {t.fields.map((f) => f.label + " = " + f.initial).join(" · ")}.
            </p>
            <p>
              With these inputs,{" "}
              {calculate(
                t,
                t.fields.map((f) => f.initial),
              )
                .map(
                  ([k, n, u]) =>
                    k.toLowerCase() +
                    " is " +
                    (typeof n === "number"
                      ? new Intl.NumberFormat("en", {
                          maximumFractionDigits: 3,
                        }).format(n)
                      : n) +
                    " " +
                    (u === "money" ? "currency units" : u),
                )
                .join(". ")}
              .
            </p>
            </section><section className="guidePanel limitsPanel"><h3><ShieldCheck size={19} aria-hidden="true" /> Assumptions and limits</h3>
            <p>
              {
                {
                  battery:
                    "Check the manufacturer’s rated discharge rate, temperature limits, cutoff and surge capability. This estimate cannot establish suitability for a critical load.",
                  solar:
                    "Use array-plane solar resource data for the site. Seasonal variation, shading and mounting constraints can change output. Confirm equipment selection with a qualified installer.",
                  electrical:
                    "Educational calculation for the stated conditions. Conductor sizing, overcurrent protection and installation safety require a qualified local assessment.",
                  ev: "Driving conditions, battery temperature, accessory loads, charging taper and station fees can change actual costs and time.",
                  electricity:
                    "Use metered energy or average operating power. Billing rules, taxes, minimum charges and adjustments vary by provider.",
                  renewable:
                    "Document the geography, year and operational or lifecycle boundary of any emissions factor. Resource inputs should describe the actual site.",
                  efficiency:
                    "Match the baseline and alternative over the same operating period. Weather, occupancy and equipment condition can change measured savings.",
                  "business-energy":
                    "Use the billing demand and rate schedule for your contract. Ratchets, reactive power penalties and seasonal fees may need separate treatment.",
                }[t.category]
              }
            </p>
            </section></div>
            {ref && <div className="guideSource"><span>Reference source</span><a href={ref[1]}>{ref[0]} ↗</a></div>}
          </article>
        </>
      )}
      {"/" + key + "/" === advanced[0].href && <><Planner /><article className="reading calculatorGuide"><div className="guideHeading"><BookOpen size={24} aria-hidden="true" /><div><small>PLANNER GUIDE</small><h2>Understanding your household energy budget</h2></div></div><div className="guidePanel formulaPanel"><p>Enter appliance power, daily hours and your local electricity rate. Review the annual estimate and compare appliances to identify larger electricity costs. Actual usage varies by equipment and operating conditions.</p></div></article></>}
      {"/" + key + "/" === advanced[1].href && (
        <>
          <Simulator />
          <article className="reading calculatorGuide"><div className="guideHeading"><BookOpen size={24} aria-hidden="true" /><div><small>SIMULATOR GUIDE</small><h2>Understanding the investment model</h2></div></div><div className="guidePanel formulaPanel"><p>
            Cash flow uses end-of-year discounting, constant export rates and
            maintenance. Optional loans use equal annual payments. ROI uses the
            upfront cash investment. Intra-year break-even uses linear
            interpolation. Generation and consumption are balanced annually.
          </p></div></article>
        </>
      )}
      {key === "compare" && <Compare />}
      {key === "guides" && (
        <div className="cards">
          {guideData.map(([s, n, c, h, p]) => (
            <Card
              key={s}
              item={{
                href: "/guides/" + s + "/",
                name: n,
                category: c,
                purpose: guideDetails[s]?.description ?? h + ". " + p,
              }}
            />
          ))}
        </div>
      )}
      {g && (
        <article className="reading">
          <script type="application/ld+json">{JSON.stringify({
            "@context": "https://schema.org", "@type": "Article",
            headline: title, description: desc, mainEntityOfPage: domain + "/" + key + "/",
            datePublished: "2026-12-01", dateModified: "2026-12-02",
            author: { "@type": "Organization", name: "Energy QuiikTool", url: domain + "/about/" },
            publisher: { "@type": "Organization", name: "Energy QuiikTool", logo: { "@type": "ImageObject", url: domain + "/mark.svg" } },
            image: domain + "/social.png"
          }).replace(/</g, "\\u003c")}</script>
          <p className="articleMeta">Energy QuiikTool · Published <time dateTime="2026-12-01">1 December 2026</time> · Updated <time dateTime="2026-12-02">2 December 2026</time></p>
          {detail && <nav className="articleContents" aria-label="Article contents"><h2>In this guide</h2><ol>{detail.sections.map(([heading],i)=><li key={heading}><a href={"#topic-"+(i+1)}>{heading}</a></li>)}<li><a href="#questions">Frequently asked questions</a></li></ol></nav>}
          {[3, 5, 7].map((i) => (
            <section key={i}>
              <h2>{g[i]}</h2>
              <p>{g[i + 1]}</p>
            </section>
          ))}
          {detail?.sections.map(([heading,paragraph],i)=><section key={heading} id={"topic-"+(i+1)} className="articleSection"><h2>{heading}</h2><p>{paragraph}</p></section>)}
          {detail && <section id="questions" className="articleSection"><h2>Frequently asked questions</h2>{detail.faqs.map(([question,answer])=><details className="faq" key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section>}
          {recommended.length > 0 && <section className="articleSection"><h2>Put the guide into practice</h2><p>Use these free calculators with your own figures and local rates.</p><div className="cards">{recommended.map(item=><Card key={item.href} item={item}/>)}</div></section>}
          <a href={"/" + g[2] + "/"}>
            Explore {categories[g[2]].toLowerCase()} tools →
          </a>
          <p>
            <a href={sources[g[2] as keyof typeof sources][1]}>
              {sources[g[2] as keyof typeof sources][0]} ↗
            </a>
          </p>
        </article>
      )}
      {info[key] && (
        <article className="reading">
          <p>{info[key][2]}</p>
          {key === "contact" && (
            <a href="https://github.com/rohit-thecoder/energy-quiiktool/issues">
              Open the project issue tracker ↗
            </a>
          )}
          {key === "accessibility" && (
            <a href="/contact/">Report an accessibility issue →</a>
          )}
          {["methodology", "sources"].includes(key) &&
            Object.entries(sources).map(([k, [n, u]]) => (
              <p key={k}>
                <b>{categories[k]}</b>
                <br />
                <a href={u}>{n} ↗</a>
              </p>
            ))}
        </article>
      )}
      {matchingGuides.length > 0 && <section className="section"><h2>Related energy guides</h2><div className="cards">{matchingGuides.map(([s,n,c])=><Card key={s} item={{href:"/guides/"+s+"/",name:n,category:c,purpose:guideDetails[s].description}} />)}</div></section>}
      {t && <Ad place="bottom" />}
      {g && <Ad place="content" />}
      {path.length === 2 && related.length > 0 && (
        <section className="section">
          <h2>Related calculators</h2>
          <div className="cards">
            {related.map((c) => (
              <Card key={c.href} item={c} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
