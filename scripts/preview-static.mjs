import http from "node:http";
import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";

const root = path.resolve("out");
const port = 4173;
const types = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".mjs":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".txt":"text/plain; charset=utf-8", ".xml":"application/xml; charset=utf-8", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp", ".avif":"image/avif", ".ico":"image/x-icon", ".woff":"font/woff", ".woff2":"font/woff2", ".ttf":"font/ttf", ".map":"application/json" };
try { await fs.access(path.join(root, "index.html")); }
catch { console.error("No static export found. Run bun run build:hostinger first."); process.exit(1); }

const server = http.createServer(async (req, res) => {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405, { Allow: "GET, HEAD" }).end(); return; }
    const u = new URL(req.url, "http://localhost");
    const pathname = decodeURIComponent(u.pathname);
    if (pathname.includes("\\") || pathname.includes("\0")) { res.writeHead(400).end(); return; }
    let file = path.resolve(root, "." + pathname);
    const relative = path.relative(root, file);
    if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative) || relative.split(path.sep).some(s => s.startsWith("."))) { res.writeHead(403).end(); return; }
    let status = 200;
    let stat = await fs.stat(file).catch(() => null);
    if (stat?.isDirectory()) {
      if (!u.pathname.endsWith("/")) { res.writeHead(308, { Location: u.pathname + "/" + u.search }).end(); return; }
      file = path.join(file, "index.html");
      stat = await fs.stat(file).catch(() => null);
    }
    if (!stat?.isFile()) { status = 404; file = path.join(root, "404.html"); stat = await fs.stat(file).catch(() => null); }
    if (!stat?.isFile()) { res.writeHead(404, {"Content-Type":"text/plain"}).end("Not found"); return; }
    res.writeHead(status, {"Content-Type":types[path.extname(file).toLowerCase()] || "application/octet-stream", "Content-Length":stat.size, "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff"});
    if (req.method === "HEAD") { res.end(); return; }
    const stream = createReadStream(file);
    stream.on("error", () => res.destroy());
    stream.pipe(res);
  } catch { if (!res.headersSent) res.writeHead(400); res.end(); }
});
server.on("error", err => { console.error(err.message); process.exitCode = 1; });
server.listen(port, "127.0.0.1", () => console.log("Production preview: http://localhost:" + port + " (serving out/)"));
