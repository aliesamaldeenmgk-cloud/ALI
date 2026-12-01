# Source

Copied from https://github.com/pantheonmarketing/claude-website-rebuilder
(commit f8e18884aa1f7d677c71fffc6cec79b678826e99, 2026-10-09, MIT License, see LICENSE).
Made by Jonny West / The AI CEOs (credited in the upstream README and LICENSE).

What changed here:
- `SKILL.md`: a "Creativity rules" block was added at the top. Everything below
  the line "Original skill (unchanged)" is the upstream text, word for word.
- `scripts/`: copied unchanged. Paths in the upstream text say `scripts/...`;
  in this repo they live at `.claude/skills/website-rebuilder/scripts/...`.
- `UPSTREAM-README.md`: the upstream README, unchanged.
- `CREATIVITY.md`: added. Our two missing parts (preview link on Vercel, and how
  the link reaches the shop) plus the Cairo notes.

Safety review (2026-12-01), every file read in full:
- No API keys, tokens or secrets are read, stored or sent anywhere.
- Nothing is sent to a business. No script fills or submits forms, sends email,
  WhatsApp or DMs. The upstream skill itself says deploying and outreach are the
  user's call.
- Network use is read-only: fetching the prospect's public pages and images,
  rdap.org for domain dates, and a TLS handshake to read the SSL date.
- `score_sites.py` and `alive_check.py` switch off certificate checks for page
  fetches, so they can still score old sites with broken HTTPS. They only read.
- `scrape_site.py --download` saves the prospect's images to a local folder.
  Use them only in a private sample; publishing needs the owner's written OK.
- Scripts write temporary PNGs in the folder they are run from and delete them.
- The upstream is tuned for Thailand (Thai labels, LnwShop checks). Those parts
  are harmless here; see CREATIVITY.md for Cairo use.
