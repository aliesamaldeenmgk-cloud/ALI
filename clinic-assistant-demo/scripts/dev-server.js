// Local preview: `npm run dev`, then open http://localhost:3000
// On Vercel the files in /api and /public are served directly. This file lives in scripts/
// (not the project root) so Vercel does not mistake it for the app server.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const routes = {
  "/api/chat": (await import("../api/chat.js")).default,
  "/api/tool": (await import("../api/tool.js")).default,
  "/api/config": (await import("../api/config.js")).default,
};
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
const root = join(import.meta.dirname, "..", "public");

http.createServer(async (req, res) => {
  const path = new URL(req.url, "http://x").pathname;
  if (routes[path]) return routes[path](req, res);
  const file = normalize(join(root, path === "/" ? "index.html" : path));
  if (!file.startsWith(root)) { res.statusCode = 403; return res.end(); }
  try {
    const data = await readFile(file);
    res.setHeader("Content-Type", types[extname(file)] || "application/octet-stream");
    res.end(data);
  } catch {
    res.statusCode = 404; res.end("Not found");
  }
}).listen(process.env.PORT || 3000, () => console.log(`Demo running at http://localhost:${process.env.PORT || 3000}`));
