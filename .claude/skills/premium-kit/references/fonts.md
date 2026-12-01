# Fonts for Creativity sites (free for client work)

All of these are on Google Fonts (SIL Open Font License, free for commercial use),
checked available on 2026-12-01. Self-host the woff2 files for production
(faster, no third-party request); the Google link is fine for previews.

**Never as the main face:** Inter, Roboto, Open Sans, Lato, Montserrat, Poppins,
Arial/Helvetica, and for Arabic **Cairo** and **Tajawal** (on every Egyptian
template site; they read as "default"). Owner rejected **Reem Kufi** on Buzz v2.

## Arabic: pick by mood

| Mood | Font | Why it works | Good for |
|---|---|---|---|
| Modern, clean, premium | **Alexandria** | Geometric, wide weight range (100–900), crisp at small sizes | Barbers, clinics, studios (used on Buzz v3, owner liked it) |
| Corporate, trustworthy | **IBM Plex Sans Arabic** | Designed with a Latin twin (IBM Plex Sans), so bilingual pages match | Clinics, lawyers, real estate |
| Friendly, round, tech | **Readex Pro** | Arabic + Latin in one family, variable | Gyms, tech shops, kids' places |
| Bold display headlines | **Lalezar**, **Rakkas**, **Blaka** | Strong personality, Egyptian street-sign energy | One big headline only, never body text |
| Playful, hand-made | **Marhey**, **Playpen Sans Arabic** | Warm, informal | Cafés, bakeries, dessert shops |
| Classic, elegant (Naskh) | **Amiri**, **Noto Naskh Arabic**, **Scheherazade New** | Book-like calligraphic tradition | Restaurants with heritage, perfume, weddings |
| Calligraphic accent | **Aref Ruqaa** | Ruqaa hand, feels like a hand-painted sign | Logo-like accents, one or two words max |
| Elegant display | **El Messiri** | Refined, slightly decorative | Salons, beauty, boutiques |
| Pixel/retro | **Handjet** | Variable, LED-sign look | Gaming cafés, nightlife |
| Workhorse UI | **Noto Kufi Arabic**, **Vazirmatn**, **Rubik** | Very readable at 14–16px | Menus, price lists, forms |

## Latin partners that look designed, not default

Fraunces, Instrument Serif, Newsreader, Young Serif, Gloock, DM Serif Display (editorial);
Bricolage Grotesque, Familjen Grotesk, Space Grotesk, Syne, Unbounded, Big Shoulders Display (display sans).
Free-for-commercial alternatives outside Google: Fontshare (Satoshi, Clash Display, Cabinet Grotesk,
General Sans; ITF Free Font License) — self-host, don't hotlink.

## Proven pairings

- **Alexandria + Fraunces** (Buzz v3): modern Arabic, warm editorial Latin.
- **IBM Plex Sans Arabic + IBM Plex Serif**: one superfamily, calm and professional.
- **Lalezar (headline only) + Readex Pro (everything else)**: loud and local, still readable.
- **Amiri + Newsreader**: classic, literary, restaurant or perfume.
- **El Messiri + Instrument Serif**: beauty and salons.

## Arabic typography rules (the 15-years-experience details)

1. Arabic needs **more line-height** than Latin: body 1.7–1.9, headlines 1.3–1.4.
   Tight Latin-style leading makes dots and marks collide.
2. Arabic looks **smaller** at the same px; bump Arabic body text ~1.1x
   (e.g. `:lang(ar){font-size:1.1em}`) when mixing languages.
3. **Never `letter-spacing`** on Arabic (it breaks the joins). Use `word-spacing` if needed.
4. **Never split Arabic into letters** for animation; animate words or lines.
5. **No all-caps / no italic** concepts in Arabic. Emphasis = weight or colour.
6. Use **logical CSS** (`margin-inline-start`, `padding-inline`, `inset-inline-end`,
   `text-align: start`) so one stylesheet works for both RTL and LTR.
7. Wrap Latin brand names and numbers inside Arabic text in `<bdi>` so punctuation
   does not jump to the wrong side.
8. Prices: decide Western (123) or Arabic-Indic (١٢٣) digits once per site and stick to it.
9. Load only the weights you use (2–3), `font-display: swap`, preload the one used in the hero.
