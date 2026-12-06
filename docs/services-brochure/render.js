// Prints brochure-ar.html and brochure-en.html to multi-page A4 PDFs + PNG page previews.
// Usage: node render.js <outDir> [previewDir]
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const out = process.argv[2] || ".";
  const prev = process.argv[3];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  for (const l of ["ar", "en"]) {
    await p.goto("file://" + path.resolve(__dirname, `brochure-${l}.html`));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    await p.pdf({ path: path.join(out, `creativity-services-${l}.pdf`), format: "A4", printBackground: true, preferCSSPageSize: true });
    if (prev) {
      const pages = await p.$$(".page");
      for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.join(prev, `${l}-p${i + 1}.png`) });
    }
  }
  await b.close();
})();
