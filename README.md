# Energy QuiikTool

Static Next.js App Router application for energy.quiiktool.com. Explore solar, electricity, battery, EV, efficiency, electrical, environmental and commercial calculations. The React workspaces calculate in the browser and store optional preferences and scenarios on the device.

## Run and release

Use Node 24 and Bun 1.4.5. Run `bun install --frozen-lockfile`, then `bun run dev`. Run `bun run build:hostinger` to lint, typecheck, test, build, verify SEO and create `energy-quiiktool-hostinger.zip` in the project root. Run `bun run build` for the out/ directory only. AdSense and analytics default to disabled.

- [Hostinger deployment and monetization](docs/deployment/HOSTINGER.md)
- [Calculation assumptions and competitor research](docs/research/METHODS.md)
- [Capability inventory and URL mapping](docs/research/INVENTORY.md)
- [Verification and release limits](docs/TESTING.md)

## Architecture

The typed catalog in lib/engine.ts holds equations, field units, bounds, assumptions and original inventory IDs. lib/models.ts handles household aggregation and multi-year cash flows. The static route registry in lib/pages.ts generates calculators, category hubs, guides and trust pages. app/ contains the shared calculator controls, search, local preferences, comparison, charts and advanced tools. Each indexable page is emitted as HTML with a canonical URL. Search results and local scenarios share the directory or workspace URL.

Run `bun run lint`, `bun run typecheck`, `bun run test`, `bun run build`, `bun run seo:check`, then `bunx playwright install chromium` and `bun run test:e2e`. Browser tests start a file server for the actual export. To use an existing Chromium executable, set CHROMIUM_PATH. CI uploads the verified deployment ZIP on a successful run.
