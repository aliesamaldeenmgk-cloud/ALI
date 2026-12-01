#!/usr/bin/env node
/**
 * Creativity site-check: one command that shows whether a static site is ready
 * to show a client. Read-only: it serves the folder on localhost, looks at it in
 * a headless browser, and writes a report. It never uploads or sends anything.
 *
 *   node check.mjs <site-folder | http(s)://url> [--out <dir>] [--lighthouse]
 *
 * Checks, at phone (390x844) and desktop (1440x900) sizes:
 *   - accessibility (axe-core, WCAG 2.2 A/AA rules)
 *   - sideways scrolling (anything wider than the screen)
 *   - console errors and failed requests (broken images, fonts, scripts)
 *   - images: missing alt text, missing width/height, files over 300 KB
 *   - tap targets smaller than 44x44 px (links and buttons)
 *   - fonts actually used, and banned "generic" fonts (Inter, Roboto, ...)
 *   - Arabic pages: lang="ar" must come with dir="rtl"
 *   - reduced-motion screenshot, so the page still makes sense without motion
 * With --lighthouse it also runs Lighthouse (mobile) for speed/SEO scores.
 *
 * Dependencies (installed once, outside the repo):
 *   npm i --prefix ~/.cache/creativity-qa axe-core@4.14.1 lighthouse@12.8.2
 * Playwright is pre-installed in Claude's cloud environment; locally run
 *   npm i --prefix ~/.cache/creativity-qa playwright@1 && npx playwright install chromium
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import os from "node:os";
import { createRequire } from "node:module";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(n); return i > -1 && argv[i + 1] ? argv[i + 1] : d; };
const target = argv.find((a) => !a.startsWith("--") && argv[argv.indexOf(a) - 1] !== "--out");
if (!target) { console.error("usage: node check.mjs <site-folder|url> [--out dir] [--lighthouse]"); process.exit(2); }

const depsDir = process.env.QA_DEPS || path.join(os.homedir(), ".cache", "creativity-qa");
const reqDeps = createRequire(path.join(depsDir, "package.json"));
const reqHere = createRequire(import.meta.url);
const load = (name) => { try { return reqDeps(name); } catch { try { return reqHere(name); } catch { return null; } } };
const pw = load("playwright") || load("playwright-core");
if (!pw) { console.error(`playwright not found. See the header of this file for the one-time install.`); process.exit(1); }
let axePath = null;
try { axePath = reqDeps.resolve("axe-core/axe.min.js"); } catch {}
if (!axePath) console.warn(`axe-core not found in ${depsDir}; accessibility rules will be skipped.\n  npm i --prefix ${depsDir} axe-core@4.14.1`);

// ---------- serve a folder on localhost (read-only) ----------
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif", ".ico": "image/x-icon", ".woff2": "font/woff2",
  ".woff": "font/woff", ".mp4": "video/mp4", ".webm": "video/webm", ".txt": "text/plain" };
let server = null, base = target;
if (!/^https?:\/\//.test(target)) {
  const root = path.resolve(target);
  if (!fs.existsSync(path.join(root, "index.html"))) { console.error(`${root} has no index.html`); process.exit(2); }
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(root, p);
    if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end("not found"); }
    res.writeHead(200, { "content-type": TYPES[path.extname(f).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}/`;
}

const OUT = path.resolve(arg("--out", "site-check-report"));
fs.mkdirSync(OUT, { recursive: true });
const BANNED = ["inter", "roboto", "open sans", "lato", "montserrat", "arial", "helvetica", "poppins", "cairo", "tajawal"];
const VIEWS = [{ name: "phone", width: 390, height: 844, mobile: true }, { name: "desktop", width: 1440, height: 900, mobile: false }];

const browser = await pw.chromium.launch();
const results = [];
for (const v of VIEWS) {
  const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, isMobile: v.mobile, hasTouch: v.mobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const consoleErrors = [], failed = [], bigFiles = [], unreachable = [];
  page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => consoleErrors.push(String(e).slice(0, 200)));
  page.on("requestfailed", (r) => {
    const err = r.failure()?.errorText || "";
    // a proxy/firewall on the checking machine is not a site bug: report it apart
    (/TUNNEL|PROXY|BLOCKED_BY_CLIENT|ABORTED/.test(err) ? unreachable : failed).push(`${r.url().slice(0, 120)} (${err})`);
  });
  page.on("response", async (r) => {
    if (r.status() >= 400) failed.push(`${r.url().slice(0, 120)} (HTTP ${r.status()})`);
    const t = r.request().resourceType();
    if (t === "image" || t === "media" || t === "font") {
      const len = Number(r.headers()["content-length"] || 0) || (await r.body().catch(() => Buffer.alloc(0))).length;
      if (len > 300 * 1024) bigFiles.push(`${path.basename(new URL(r.url()).pathname)} ${(len / 1024).toFixed(0)} KB`);
    }
  });
  await page.goto(base, { waitUntil: "networkidle", timeout: 60000 }).catch((e) => consoleErrors.push(`load: ${e.message}`));
  // scroll through once so lazy images and scroll reveals load
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, `${v.name}-fold.png`) });
  await page.screenshot({ path: path.join(OUT, `${v.name}-full.png`), fullPage: true });

  const info = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const wide = [...document.querySelectorAll("body *")].filter((el) => {
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      return r.width > 0 && (r.right > vw + 1 || r.left < -1) && cs.position !== "fixed" && !el.closest("[aria-hidden=true]");
    }).slice(0, 8).map((el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}`);
    const imgs = [...document.images];
    const noAlt = imgs.filter((i) => !i.hasAttribute("alt")).map((i) => i.currentSrc.split("/").pop());
    const noSize = imgs.filter((i) => !i.getAttribute("width") || !i.getAttribute("height")).map((i) => i.currentSrc.split("/").pop());
    const small = [...document.querySelectorAll("a[href], button, [role=button], input, select")].filter((el) => {
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && (r.width < 44 || r.height < 44) && cs.display !== "inline";
    }).slice(0, 10).map((el) => `${el.tagName.toLowerCase()} "${(el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`);
    const fonts = new Set();
    document.querySelectorAll("body *").forEach((el) => { if (el.childNodes.length && el.innerText?.trim()) fonts.add(getComputedStyle(el).fontFamily.split(",")[0].replace(/["']/g, "").trim()); });
    const html = document.documentElement;
    return { sideways: document.documentElement.scrollWidth > vw + 1, scrollWidth: document.documentElement.scrollWidth, vw, wide,
      noAlt, noSize, small, fonts: [...fonts], lang: html.lang, dir: html.dir || getComputedStyle(html).direction,
      title: document.title, desc: document.querySelector('meta[name="description"]')?.content || "",
      h1: document.querySelectorAll("h1").length, viewportMeta: !!document.querySelector('meta[name="viewport"]') };
  });
  const usedFontsLoaded = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, "")); });

  let axe = null;
  if (axePath) {
    await page.addScriptTag({ path: axePath });
    axe = await page.evaluate(async () => {
      const r = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
      return r.violations.map((x) => ({ id: x.id, impact: x.impact, help: x.help, count: x.nodes.length, sample: x.nodes[0]?.target?.join(" ") }));
    });
  }
  results.push({ view: v, info, usedFontsLoaded: [...new Set(usedFontsLoaded)], axe, consoleErrors: [...new Set(consoleErrors)], failed: [...new Set(failed)], unreachable: [...new Set(unreachable)], bigFiles: [...new Set(bigFiles)] });
  await ctx.close();
}
// reduced motion
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", isMobile: true });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
  await page.screenshot({ path: path.join(OUT, `phone-reduced-motion-full.png`), fullPage: true });
  await ctx.close();
}
await browser.close();

// lighthouse (optional)
let lh = null;
if (argv.includes("--lighthouse")) {
  try {
    const cli = reqDeps.resolve("lighthouse/cli/index.js");
    const chrome = pw.chromium.executablePath();
    // async on purpose: a sync call would freeze the local server Lighthouse is loading
    await promisify(execFile)(process.execPath, [cli, base, "--quiet", "--output=json", `--output-path=${path.join(OUT, "lighthouse.json")}`,
      "--only-categories=performance,accessibility,best-practices,seo", "--max-wait-for-load=30000", "--chrome-flags=--headless=new --no-sandbox"],
      { env: { ...process.env, CHROME_PATH: chrome }, timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    const j = JSON.parse(fs.readFileSync(path.join(OUT, "lighthouse.json"), "utf8"));
    lh = Object.fromEntries(Object.entries(j.categories).map(([k, c]) => [k, Math.round(c.score * 100)]));
    lh.LCP = j.audits["largest-contentful-paint"]?.displayValue; lh.CLS = j.audits["cumulative-layout-shift"]?.displayValue;
  } catch (e) { lh = { error: String(e.message || e).split("\n")[0].slice(0, 200) }; }
}
server?.close();

// ---------- report ----------
let blockers = 0, warnings = 0;
const L = [`# Site check: ${target}`, "", `Checked ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Screenshots are in this folder.`, ""];
const first = results[0].info;
L.push(`Title: "${first.title}" · description: ${first.desc ? "yes" : "**missing**"} · h1 count: ${first.h1} · lang="${first.lang}" dir="${first.dir}"`);
if (!first.desc) warnings++;
if (first.h1 !== 1) { warnings++; L.push(`- Warning: page should have exactly one h1 (has ${first.h1}).`); }
if (first.lang?.startsWith("ar") && first.dir !== "rtl") { blockers++; L.push(`- **Blocker:** Arabic page without dir="rtl".`); }
if (!first.viewportMeta) { blockers++; L.push(`- **Blocker:** no <meta name="viewport">, phones will show a tiny desktop page.`); }
for (const r of results) {
  const i = r.info;
  L.push("", `## ${r.view.name} (${r.view.width}x${r.view.height})`);
  if (i.sideways) { blockers++; L.push(`- **Blocker:** page scrolls sideways (content ${i.scrollWidth}px on a ${i.vw}px screen). Widest offenders: ${i.wide.join(", ") || "n/a"}`); }
  else L.push(`- No sideways scrolling.`);
  if (r.axe) {
    const bad = r.axe.filter((x) => x.impact === "critical" || x.impact === "serious");
    blockers += bad.length; warnings += r.axe.length - bad.length;
    if (!r.axe.length) L.push(`- Accessibility (axe, WCAG 2.2 AA): no violations.`);
    for (const x of r.axe) L.push(`- ${bad.includes(x) ? "**Blocker**" : "Warning"} a11y \`${x.id}\` (${x.impact}, ${x.count}x): ${x.help}. e.g. \`${x.sample}\``);
  }
  if (r.consoleErrors.length) { blockers++; L.push(`- **Blocker:** console errors: ${r.consoleErrors.slice(0, 5).join(" | ")}`); }
  if (r.failed.length) { blockers++; L.push(`- **Blocker:** failed requests: ${r.failed.slice(0, 6).join(" | ")}`); }
  if (r.unreachable.length) L.push(`- Note: could not reach (network on this machine, check by hand): ${r.unreachable.slice(0, 4).join(" | ")}`);
  if (i.noAlt.length) { blockers++; L.push(`- **Blocker:** images without alt: ${i.noAlt.slice(0, 6).join(", ")}`); }
  if (i.noSize.length) { warnings++; L.push(`- Warning: images without width/height (cause layout jumps): ${i.noSize.slice(0, 6).join(", ")}`); }
  if (r.bigFiles.length) { warnings++; L.push(`- Warning: heavy files (>300 KB): ${r.bigFiles.slice(0, 6).join(", ")}. Run premium-kit/scripts/optimize-images.mjs.`); }
  if (r.view.mobile && i.small.length) { warnings++; L.push(`- Warning: tap targets under 44x44 px: ${i.small.join("; ")}`); }
  const banned = r.usedFontsLoaded.concat(i.fonts).filter((f) => BANNED.includes(f.toLowerCase()));
  L.push(`- Fonts rendered: ${i.fonts.join(", ")}`);
  if (banned.length) { warnings++; L.push(`- Warning: generic font in use: ${[...new Set(banned)].join(", ")} (see premium-kit/references/fonts.md).`); }
}
if (lh) L.push("", "## Lighthouse (mobile)", lh.error ? `- Could not run: ${lh.error}` : `- Performance ${lh.performance} · Accessibility ${lh.accessibility} · Best practices ${lh["best-practices"]} · SEO ${lh.seo} · LCP ${lh.LCP} · CLS ${lh.CLS}`);
if (lh && !lh.error && lh.performance < 85) warnings++;
L.splice(2, 0, `**Result: ${blockers ? `NOT READY, ${blockers} blocker(s)` : "READY to show"}, ${warnings} warning(s).**`, "");
fs.writeFileSync(path.join(OUT, "REPORT.md"), L.join("\n") + "\n");
console.log(L.join("\n"));
process.exit(blockers ? 1 : 0);
