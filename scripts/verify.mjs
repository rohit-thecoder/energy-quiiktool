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
