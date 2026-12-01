# Source

Impeccable by Paul Bakaus, copied unchanged from https://github.com/pbakaus/impeccable
(`.claude/skills/impeccable`, commit e07e9f2b3eab54707a90a5d9c6af9feabfbf44ad, skill v4.13.0, Apache 2.0).

## Creativity notes (read first)

- The guidance (SKILL.md and `reference/`) is what we use: critique, audit, polish,
  bolder, quieter, typeset, layout, animate, harden, adapt, optimize.
- `scripts/impeccable` is a launcher that **downloads a compiled program** (its
  "slop detector" engine, v0.1.34) from the project's GitHub releases on first use and
  checks it against pinned SHA-256 sums in `scripts/engine-checksums.txt`. The engine's
  source is open (Rust, same repo). It has **not** been approved to run here yet: until
  Ali approves it, follow the skill's own "Launcher unavailable" path (read PRODUCT.md /
  DESIGN.md directly and use the reference playbooks), and use the `site-check` skill
  for automated checks instead.
- The upstream auto-hooks (run the detector after every edit) were **not** installed.
- `live` mode starts a local browser overlay that edits files; use only on a local checkout.
- Never send, publish or deploy anything from this skill; Creativity rules in
  PROJECT-INSTRUCTIONS.md still apply.
