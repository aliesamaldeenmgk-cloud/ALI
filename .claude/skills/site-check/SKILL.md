---
name: site-check
description: One-command quality check for a Creativity website before anyone sees it - phone and desktop screenshots, accessibility (WCAG 2.2 AA via axe-core), sideways scrolling, broken files, heavy images, small tap targets, generic fonts, Arabic RTL, and Lighthouse scores. Use after building or changing any site, sample or preview.
---

# site-check

Read-only. Serves the site folder on localhost, opens it in headless Chromium,
writes `REPORT.md` plus screenshots. Uploads and sends nothing.

```bash
# once per machine/session (outside the repo)
npm i --prefix ~/.cache/creativity-qa axe-core@4.14.1 lighthouse@12.8.2

node .claude/skills/site-check/scripts/check.mjs samples/<site> --out /tmp/check-<site> --lighthouse
```

It exits 1 when there are blockers. **Fix every blocker before showing the site
to Ali or a lead**, then look at the screenshots yourself (`phone-fold.png` first:
that is what a lead sees on WhatsApp).

Reading the result:
- **Blocker**: sideways scroll, serious/critical accessibility issue, console error,
  broken file, image without alt, Arabic page without `dir="rtl"`, no viewport meta.
- **Warning**: images without width/height, files over 300 KB, tap targets under 44px,
  generic fonts, missing description, Lighthouse performance under 85.
- **Note: could not reach**: the checking machine's network blocked an outside
  embed (e.g. Google Maps in Claude's cloud). Not a site bug; check it on a real phone.
- Samples carry `noindex` on purpose, so Lighthouse SEO is low on them. Ignore that for samples only.

Baseline: Buzz v3 on 2026-12-01 = no blockers, accessibility 100, performance 87, LCP 3.2s.
