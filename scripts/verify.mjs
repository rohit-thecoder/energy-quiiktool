import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const root = "out",
  sitemap = fs.readFileSync(root + "/sitemap.xml", "utf8"),
  urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]),
  titles = new Set(),
  descriptions = new Set();
assert.equal(urls.length, new Set(urls).size);
let links = 0;
const checkedAssets = new Set();
for (const url of urls) {
  const p = new URL(url).pathname,
    html = fs.readFileSync(path.join(root, p, "index.html"), "utf8"),
    title = html.match(/<title>([^<]+)<\/title>/)?.[1],
    description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), p + " title");
  assert.ok(description && !descriptions.has(description), p + " description");
  titles.add(title);
  descriptions.add(description);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, p);
  assert.ok(
    html.includes('rel="canonical" href="' + url + '"'),
    p + " canonical",
  );
  assert.ok(!html.includes('content="noindex'), p);
  for (const [, href] of html.matchAll(/<a[^>]+href="(\/[^"?#]*)/g)) {
    assert.ok(
      fs.existsSync(
        path.join(root, href, href.endsWith("/") ? "index.html" : ""),
      ),
      p + " → " + href,
    );
    links++;
  }
  // Check every script, stylesheet and preload path, decoding Next's dynamic route names.
  for (const [tag] of html.matchAll(/<(?:link|script|img)\b[^>]*>/g)) {
    for (const [, asset] of tag.matchAll(/(?:href|src)="(\/_next\/[^"?#]+)"/g)) {
      assert.ok(fs.existsSync(path.join(root, decodeURIComponent(asset))), p + " missing asset " + asset);
    }
  }
  // Check the assets referenced by the exported HTML, not the dev server.
  const styles = [...html.matchAll(/<link\b[^>]*>/g)].map(m=>m[0]).filter(tag=>/\brel="stylesheet"/.test(tag)).map(tag=>tag.match(/\bhref="([^"]+)"/)?.[1]).filter(Boolean);
  assert.ok(styles.length > 0, p + " stylesheet links");
  let premium = false;
  for (const href of styles) {
    if (!href.startsWith("/_next/")) continue;
    const cssPath = path.join(root, href.split("?")[0]);
    assert.ok(fs.existsSync(cssPath), p + " missing stylesheet " + href);
    const css = fs.readFileSync(cssPath, "utf8");
    if (/--energy-ui-revision:\s*premium-v2/.test(css)) premium = true;
    if (checkedAssets.has(cssPath)) continue;
    checkedAssets.add(cssPath);
    for (const [, asset] of css.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) {
      if (/^(data:|https?:|#|\/\/)/.test(asset)) continue;
      const clean = asset.split(/[?#]/)[0];
      const absolute = clean.startsWith("/") ? path.join(root, clean) : path.resolve(path.dirname(cssPath), clean);
      assert.ok(fs.existsSync(absolute), href + " missing CSS asset " + asset);
    }
  }
  assert.ok(premium, p + " missing premium stylesheet revision");
  if (p.startsWith("/guides/") && p !== "/guides/") {
    assert.ok(html.includes("articleContents") && html.includes("articleMeta"), p + " editorial content");
    assert.ok(html.includes('"@type":"Article"'), p + " Article schema");
    assert.ok(html.includes("Frequently asked questions"), p + " article FAQ");
  }
  for (const [, json] of html.matchAll(
    /<script type="application\/ld\+json">([^<]+)<\/script>/g,
  ))
    JSON.parse(json);
}
assert.ok(fs.existsSync(root + "/404.html"));
assert.ok(
  fs.readFileSync(root + "/robots.txt", "utf8").includes("/sitemap.xml"),
);
console.log(
  urls.length +
    " canonical indexable pages, " +
    links +
    " internal link occurrences, sitemap, structured data and static 404 verified.",
);
