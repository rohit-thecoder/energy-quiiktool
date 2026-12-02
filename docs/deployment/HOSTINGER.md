# Deploy Energy QuiikTool to Hostinger Premium

## Use the prebuilt release

Download the static ZIP supplied with the release, or the **energy-quiiktool-hostinger** artifact from a successful GitHub Actions run for the desired commit. If downloading the Actions artifact, extract the outer artifact ZIP to find `energy-quiiktool-hostinger.zip`, then extract the inner ZIP locally. Its top level should contain index.html, 404.html, _next, .htaccess and category directories.

1. In hPanel, open the website that will host energy.quiiktool.com. Create or connect that exact subdomain. If the DNS zone and hosting are in different accounts, use the DNS target shown for the hosting website, then verify that the subdomain resolves there.
2. Find the document root assigned to **energy.quiiktool.com** in hosting settings. Verify it is dedicated to this site. Keep quiiktool.com and its existing files in their own root.
3. Download a backup of the current subdomain directory, including hidden files. If it has a custom .htaccess, review the supplied error-page and header rules and merge existing required settings.
4. Upload the extracted contents into the subdomain root. The homepage index.html belongs directly in that folder. Include _next and hidden .htaccess. For updates, upload the new hashed assets first, then replace HTML. Keep the previous assets during the transition. Remove obsolete pages after verification.
5. Enable the SSL certificate for the subdomain in hPanel. Visit the HTTPS homepage, refresh /solar/solar-panel-output-calculator/ directly and run the 5 kWp, 5 sun hour, 80% example. Expect 20 kWh/day. A nonexistent path should return HTTP 404 and the branded error page.
6. Verify /robots.txt, /sitemap.xml and the canonical host. Submit the sitemap URL in your verified Google Search Console and Bing Webmaster Tools properties. A review or indexing schedule depends on the search engine.
7. To roll back, restore the backup of the subdomain root and recheck the same URLs.

## Build from source

Install Node 24 and Bun 1.4.5 on the development machine. The hosting server only serves files.

```sh
git clone https://github.com/rohit-thecoder/energy-quiiktool.git
cd energy-quiiktool
git switch main
git pull --ff-only
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev
```

Stop the development server before the release build. Defaults work with no environment file.

For a complete validated static ZIP, run:

```sh
bun run build:hostinger
```

The command creates `energy-quiiktool-hostinger.zip` in the project root. The archive contains the contents of `out/` directly, including `.htaccess`, not an outer `out` directory. Upload and extract it in the dedicated subdomain document root, then remove the uploaded ZIP. The packaging script uses Node 24 built-ins and works without Python, PowerShell or a system zip utility. Browser tests remain a separate optional local step and run in CI.

```sh
bun run lint
bun run typecheck
bun run test
bun run build
bun run verify:export
bunx playwright install chromium
bun run test:e2e
bun run preview:static
```

The local preview uses Python 3 on port 4173. It serves nested files directly. The Apache .htaccess custom error document takes effect on compatible hosting. Build output is in out/. The production server needs no Node process, runtime credentials or database.

## Advertising, consent and analytics

All NEXT_PUBLIC variables are baked into the export and publicly visible. Keep advertising and analytics disabled for an unmonetized launch. If the canonical hostname changes, update NEXT_PUBLIC_SITE_URL and rebuild.

When ready, obtain the actual AdSense publisher and responsive manual slot IDs. Configure the account, eligible site and Google-certified privacy messages for relevant visitors. Have the owner review regional privacy settings and provide the applicable identity and contact information. Review [Google CMP requirements](https://support.google.com/adsense/answer/13554116) and [Privacy & Messaging](https://support.google.com/adsense/answer/7670013).

Integrate the chosen CMP before enabling scripts. Its decision callback must set window.energyConsent to an object containing boolean ads and analytics grants, then dispatch an energy-consent event. Initialize denied and repeat on change. The adapter must derive grants from the actual applicable consent choices. For revocation, update the CMP and reload after clearing the grants so an already loaded third-party script cannot continue running. Test accept, reject, revoke and reopen settings for the relevant jurisdictions. The application loads no optional scripts unless the corresponding grant and configuration are present.

Set NEXT_PUBLIC_ENABLE_ADSENSE=true, NEXT_PUBLIC_ADSENSE_PUB_ID and desired slot IDs in .env.local or the build environment. For analytics use NEXT_PUBLIC_ENABLE_ANALYTICS=true and NEXT_PUBLIC_GA_MEASUREMENT_ID. Rebuild, test the integration and upload the new export. Do not add real IDs to source. The default workflow intentionally builds without owner-specific configuration.

Manage seller authorization with the owner of quiiktool.com. Copy the exact authorized seller entry supplied by AdSense. If using a separate subdomain ads.txt file, add subdomain=energy.quiiktool.com to the existing root ads.txt and host the correct subdomain file. Preserve all existing authorized sellers. [Google ads.txt FAQ](https://support.google.com/adsense/answer/9785052)

## Hosting references

[Next.js static exports](https://nextjs.org/docs/app/guides/static-exports) · [Hostinger Help Center](https://support.hostinger.com/)
