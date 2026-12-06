// Prints profile-ar.html and profile-en.html to A4 PDFs + PNG previews.
// Usage: node render.js <outDir>
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const out = process.argv[2] || ".";
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  for (const l of ["ar", "en"]) {
    await p.goto("file://" + path.resolve(__dirname, `profile-${l}.html`));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.pdf({ path: path.join(out, `creativity-profile-${l}.pdf`), format: "A4", printBackground: true, pageRanges: "1" });
    await p.screenshot({ path: path.join(out, `creativity-profile-${l}.png`) });
  }
  await b.close();
})();
