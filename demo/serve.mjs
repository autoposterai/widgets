// Local demo: stands in for cdn.autoposter.ai, embed.autoposter.ai and the events API.
// Run `pnpm demo` (or `node build.mjs && node demo/serve.mjs`), then open http://localhost:4600.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { renderPage } from "../dist/iframe.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const PORT = +process.env.PORT || 4600;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".png": "image/png" };

const fixture = async (id, origin) =>
  JSON.parse((await readFile(join(root, "demo/fixtures", id.replace(/[^\w-]/g, "") + ".json"), "utf8")).replaceAll("{{origin}}", origin));

createServer(async (req, res) => {
  const origin = `http://${req.headers.host}`;
  const path = new URL(req.url, origin).pathname;
  try {
    let m;
    if (req.method === "POST" && (m = path.match(/^\/v1\/w\/([\w-]+)\/events$/))) {
      let body = "";
      for await (const c of req) body += c;
      console.log("event", m[1], body);
      res.writeHead(204, { "access-control-allow-origin": "*" }).end();
    } else if ((m = path.match(/^\/w\/([\w-]+)\.json$/))) {
      const json = JSON.stringify(await fixture(m[1], origin));
      res.writeHead(200, { "content-type": TYPES[".json"], "access-control-allow-origin": "*" }).end(json);
    } else if ((m = path.match(/^\/embed\/([\w-]+)$/))) {
      const html = renderPage(await fixture(m[1], origin), { api: origin, assets: origin + "/widgets/v1/" });
      res.writeHead(200, { "content-type": TYPES[".html"] }).end(html);
    } else {
      const file = path === "/" ? "demo/index.html" : path.startsWith("/widgets/v1/") ? "dist/" + path.slice(12) : "demo" + path;
      const full = normalize(join(root, file));
      if (!full.startsWith(root)) throw new Error("bad path");
      const buf = await readFile(full);
      res.writeHead(200, { "content-type": TYPES[extname(full)] || "application/octet-stream" }).end(buf);
    }
  } catch {
    res.writeHead(404).end("not found");
  }
}).listen(PORT, () => console.log(`Auto Poster AI widgets demo on http://localhost:${PORT}`));
