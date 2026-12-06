# Creativity services brochure (8 pages, Arabic + English)

Fuller version of the one-page profile in `../creativity-profile` (same look and fonts).
Edit words in `content.py`, styles in `brochure.css`, then:

    python3 build.py && node render.js <outDir> [previewDir]

→ `creativity-services-ar.pdf`, `creativity-services-en.pdf` (+ PNG page previews if `previewDir` is given).

Pages: cover · problems + industries · 5 services at a glance · Odoo stock/sales/expenses ·
financial management + dashboard · website + profile · free health check + starter template ·
how we work, promise, FAQ, demo QR codes, WhatsApp.

Rules kept: no prices, no timelines, no savings or results promises, no certifications,
no mention of the owner's accounting background. Every service shows its type
(ready / set up for you / custom). Screenshots and the sample sheet are labelled as demos.
Images: screenshots of `samples/sudan-dashboard-demo` and `samples/sudan-trading-site`;
cover photo from Unsplash (see `samples/sudan-trading-site/CREDITS.md`). QR codes made with `segno`.
Needs Ali's approval (and his Sudanese wording check) before it is sent to anyone.
