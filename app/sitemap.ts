import { domain } from "../lib/content";
import { pages } from "../lib/pages";
export const dynamic = "force-static";
export default function sitemap() {
  return [
    "/",
    ...Object.keys(pages)
      .filter((k) => !["favorites", "recent-tools", "compare"].includes(k))
      .map((k) => "/" + k + "/"),
  ].map((path) => ({ url: domain + path, ...(path.startsWith("/guides/") && path !== "/guides/" ? { lastModified: "2026-12-02" } : {}) }));
}
