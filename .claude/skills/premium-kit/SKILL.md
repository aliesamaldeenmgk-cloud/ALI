---
name: premium-kit
description: Creativity's playbook and toolbox for premium client websites (Arabic RTL + English static sites). Use at the start of any website, sample, redesign or "make it look more premium / like a senior designer built it" request, to pick the right skills, fonts, motion, images and final checks.
---

# Creativity premium kit

Goal: every site looks like a 15-year senior designer built it for *this* business,
loads fast on a cheap Android phone in Cairo, and works in Arabic first.
This skill is the order of work. The other skills do the heavy lifting.

## The workflow (in this order)

1. **Brief and direction** — read the owner's design brief (project memory) and
   `.claude/skills/frontend-design/SKILL.md` (Anthropic's official design skill).
   Write a 5-line direction: subject's world, audience, one signature move,
   font pair (from `references/fonts.md`), palette (dominant colour + one sharp accent).
2. **Build** — use `scroll-craft` for the page grammar, hero and scroll moments.
   Motion comes from `vendor/` (GSAP + ScrollTrigger + SplitText + Lenis) wired by
   `scripts/motion-starter.js`. Copy only the files the site uses into the site folder.
3. **Images** — client photos first, then free stock (Unsplash/Pexels, credit in CREDITS.md).
   Run `scripts/optimize-images.mjs` on every photo: AVIF + WebP, several sizes,
   width/height set. Adobe connector tools can remove backgrounds, blur, or extend
   a photo when needed (uses the owner's Adobe credits, ask first if paid).
4. **Review** — `impeccable` skill: `critique` (scored UX review) then `polish`.
   Also the `ui-ux-designer` agent for an evidence-based second opinion.
5. **Verify** — `site-check` skill: one command, phone + desktop screenshots,
   accessibility (WCAG 2.2 AA), sideways scroll, broken files, heavy images,
   small tap targets, generic fonts, RTL, Lighthouse. **No blockers before anything
   is shown to Ali or a lead.**
6. **Preview** — Vercel private preview per `DEPLOY-VERCEL.md`. Never public, never sent without Ali's OK.

## What "top 1%" means here (checklist)

- One idea per page, executed fully. A signature moment a template can't have
  (the shop's real chair, street, product, menu) beats ten effects.
- Typography does the work: big size jumps (3x+), real hierarchy, 2 families max,
  Arabic rules in `references/fonts.md` (line-height, no letter-spacing, no letter splitting).
- Motion is restrained: one easing family (`expo.out`), 0.8–1.2s reveals, nothing loops
  for attention, all of it off under `prefers-reduced-motion`.
- Mobile first: 390px design is designed, not squeezed. Primary action (WhatsApp / call / book)
  reachable with the thumb, 44px+ targets.
- Speed is part of premium: hero image preloaded, LCP under 2.5s on mobile, total JS under ~150 KB.
- No AI-slop tells: no purple gradients, no cards-in-cards, no icon tile above every heading,
  no fake "01/02/03" unless it's a real sequence, no single italic word in the headline.
- Real content: real prices/hours only from the client; samples labelled "unofficial concept".

## Inspiration sources (free, look don't copy)

Awwwards (awwwards.com), Godly (godly.website), Land-book (land-book.com),
SiteInspire (siteinspire.com), One Page Love (onepagelove.com), Codrops (tympanus.net/codrops,
free demos with code), Typewolf (typewolf.com, fonts in the wild), Fonts In Use (fontsinuse.com),
Arabic type: Arabic Type Design on Behance, 29LT / Khatt Foundry showcases.
Icons: Phosphor, Lucide, Tabler (all MIT, free).

## One-time setup for the scripts (outside the repo)

```bash
npm i --prefix ~/.cache/creativity-qa axe-core@4.14.1 lighthouse@12.8.2 sharp@0.34.5
```
Playwright is pre-installed in Claude's cloud sessions.
