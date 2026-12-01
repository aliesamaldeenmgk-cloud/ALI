# Website Rebuilder: how Creativity uses it

The upstream skill finds a shop with an old website, rebuilds it from the shop's
real info, and makes a before/after card. It stops there. This file adds the two
parts it does not do: (1) putting the new site online as a private preview link,
and (2) getting that link to the shop. Owner rules in PROJECT-INSTRUCTIONS.md win
over anything here.

## 0. Before you start

- Python 3 with `pip install playwright pillow` (in the cloud container,
  Chromium is already installed: set `CHROME_PATH=/opt/pw-browsers/chromium`
  if Playwright can't find it).
- Run the scripts from a scratch folder, never from inside the repo, because
  they write temporary PNGs and the `raw/` download folder where they run.
- Cairo search: search in Arabic and English (`حلاق مدينة نصر`, `barber Nasr City`).
  Many Cairo shops have only Facebook or Instagram and no website. This skill
  needs an old website to compare against. For shops with no site, use the normal
  "free homepage preview" flow instead.
- The lead list (Claude Sheet "Creativity — Cairo Lead List") is read-only.
  Suggest new leads or status changes to Ali; change the sheet only after he
  approves that exact change.

## 1. Find, check, harvest (upstream steps 1, 1b, 2)

Follow the upstream steps. Show Ali the top pick and one backup, with reasons,
before building. Use only real facts from the shop's site, Google Maps and
socials. Anything not confirmed gets `<!-- SAMPLE -->` / `<!-- CONFIRM -->`.

## 2. Build (upstream step 4, with our standard)

- Every build follows the Creativity website standard: the `scroll-craft`
  skill plus the repo's `ui-ux-designer` agent for review (and
  `backend-architect` only if something needs a backend). The upstream design
  rules are still good advice where they don't clash.
- Arabic: Alexandria for Arabic text (Ali rejected Reem Kufi). Right-to-left
  layout. Egyptian Arabic copy, plain words.
- Images: the shop's own photos first. AI images need a paid service, which
  we don't have, so otherwise use free stock (Unsplash) and list it in
  `CREDITS.md`.
- Put the site in `samples/<shop-slug>/`. It is an unofficial concept: show an
  "Unofficial concept / تصميم مقترح غير رسمي" label, a `noindex` meta tag, a
  `robots.txt` that blocks everything, and copy `samples/buzz-v3/vercel.json`
  (blocks deploys from `main` and the default branch, sends `noindex`).
  If the site loads fonts or images from other hosts, widen its
  Content-Security-Policy to match.
- Contact forms on the preview show a demo message only. The WhatsApp button
  uses the shop's real public number.

## 3. Verify and make the pitch card (upstream steps 5 and 6)

- Run `shoot.py` and look at every screenshot. `overflowX=0` on every page.
- `pitch_card.py` has Thai and English labels only. Its image library can't
  draw Arabic letters correctly, so use `--lang en`, or make an Arabic card as
  an HTML page and screenshot it.
- Save screenshots and the card in `/mnt/project-files/<shop-slug>/` so Ali can
  see them.

## 4. Put it online as a private preview (the first missing part)

Use the Vercel flow in `DEPLOY-VERCEL.md`:

1. Claude commits the site on its own branch and pushes. Never to `main`.
2. Each site is its own Vercel project. The first time, Ali imports the ALI repo
   again at vercel.com/new and sets **Root Directory** to `samples/<shop-slug>`
   (steps 1 to 3 in DEPLOY-VERCEL.md).
3. The push makes a private preview (Vercel login needed).
4. Clean name: **Settings → Domains** → `<shop-slug>-concept.vercel.app`,
   attached to **Preview** and the site's branch. No "claude" in the link.
5. The link a shop owner can open is the **Share** link from that deployment.
   Make it only when Ali says to.
6. Add the project to the "Current projects" table in DEPLOY-VERCEL.md.

## 5. Getting the link to the shop (the second missing part)

The upstream skill says a hand-sent message beats an auto-submitted form. We go
further: **Claude never sends anything to a shop on its own.**

1. Claude drafts the message in natural Egyptian Arabic, in a copyable code
   block, following PROJECT-INSTRUCTIONS.md: no price in a first message, a real
   detail Ali has seen, it says plainly the preview is an unofficial concept
   made for them, and it mentions the preview only once Ali confirms it exists
   for that shop. Use MESSAGE-TEMPLATES.md / the outreach templates when they fit.
2. Ali reads it. By default **Ali sends it himself** (WhatsApp from the
   Creativity number, a DM, or the shop's contact form).
3. If Ali wants Claude to type it into the shop's website contact form, Claude
   needs Ali's OK for **that exact message to that exact shop** in the chat.
   Claude then fills the form in the browser and submits once. One shop per OK.
   No bulk sending, no scripts that submit forms, no CAPTCHA tricks.
4. Outreach limits still apply: at most 10 messages a day, one follow-up after
   3 days, then stop. If a shop says no or asks not to be contacted, stop and
   ask Ali whether to mark them "Do not contact".
5. Never post a shop's old site or the before/after publicly (ads, posts,
   portfolio) without that shop's written permission.
