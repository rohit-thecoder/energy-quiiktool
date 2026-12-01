# Release verification

Local release checks on 1 December 2026 used Node 24, Bun 1.4.5, Next.js 16.4.6 and headless Chromium.

| Check | Observed result |
|---|---|
| Locked dependency install | bun install --frozen-lockfile passed |
| ESLint and strict TypeScript | Both passed |
| Formula and model tests | 60 passed. Includes a reference result for every catalog engine, invalid and missing values, unit conversions, tariff thresholds, household aggregation, cash flow and loan repayments. |
| Production export | bun run build passed. Nested routes resolve to static HTML. |
| SEO and link validation | 97 distinct indexable canonical pages. Checked titles, descriptions, H1s, canonical URLs, sitemap, structured data, 3,721 internal link occurrences, robots and static 404. |
| Browser tests | 71 passed against the export. All 54 formula pages calculate and reset. Other tests cover appliance aggregation, investment saving and reopening, share links, currency and unit changes, CSV download, filtering, favorites, recent tools and monthly solar output. |
| Responsive checks | Homepage and a calculator had no horizontal overflow at widths of 320, 375, 390, 768, 1024, 1440 and 1920 pixels. Mobile navigation was exercised. |
| Accessibility | Axe reported zero violations under the selected WCAG A/AA rule tags on the homepage, directory, solar sizing calculator and household planner. Keyboard skip navigation checked. |
| Homepage Lighthouse mobile lab run | With local HTTP gzip enabled, Performance 98, Accessibility 100, Best Practices 100, SEO 100, LCP 2.1 seconds and CLS 0. An earlier uncompressed local baseline measured Performance 93 and LCP 3.2 seconds. |
| Dependency audit | npm production audit reported zero known vulnerabilities at check time. |
| Release archive | ZIP integrity tested. Verified homepage, nested route, sitemap, custom error page and hidden Apache configuration at the expected paths. |

## Scope of verification

Lighthouse measured a local static server with synthetic throttling. Hostinger headers, real-device latency, field INP and production Core Web Vitals require a live deployment and traffic. Automated accessibility checks cover four representative pages, not a complete manual assistive-technology audit. The test browser was a locally provided Chromium binary selected via CHROMIUM_PATH.

The forms expose simplified models. Site-specific solar, equipment and planning decisions need local measurements. No live national tariff database, precise-address lookup or rank/CPC dataset is embedded. Scenario comparison groups runs of a common calculator and currency for monetary deltas.

Hostinger publication, DNS, Search Console submission, live ad serving, certified CMP deployment and owner-specific legal details remain owner operations. The optional services are off in the delivered export. Verify the chosen CMP and third-party integrations in the deployment environment before enabling them.
