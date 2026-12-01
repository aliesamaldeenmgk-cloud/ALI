# Deploying Creativity sites with Vercel

Vercel is Creativity's deploy platform (owner decision, 2026-12-01). It replaces Netlify. Vercel's free "Hobby" plan is enough for static sites like these.

## How it is set up

- **One Vercel project per site.** Each project points at this GitHub repo, with its *Root Directory* set to the site's folder (for example `samples/buzz-v3`). Framework preset: **Other**. No build command. Output directory: leave empty.
- **Samples stay private.** Every sample folder has a `vercel.json` that:
  - turns off automatic deploys from `main` and from the repo's current default branch `claude/project-thread-q1cgfv` (`git.deploymentEnabled`), so a sample never goes live at a public production address by accident;
  - sends `X-Robots-Tag: noindex` on every page, on top of the `noindex` meta tag, so search engines never list it.
- **Previews come from branches.** Every push to a branch other than `main` makes a *preview* deployment. On the free plan, previews are protected by Vercel login (Settings → Deployment Protection → "Standard Protection"). Only Ali can open them.
- **Showing a sample to a lead.** Open the preview deployment in Vercel, press **Share**, and copy the share link. That link opens the preview without a Vercel login. Only send it after Ali approves the message. The page itself says "Unofficial concept".

## First-time setup (Ali, once)

1. Go to vercel.com and choose **Sign Up** → **Continue with GitHub**, using the `aliesamaldeenmgk-cloud` GitHub account. Pick the free Hobby plan.
2. When Vercel asks, install the Vercel GitHub app and give it access to the **ALI** repository only.

## Adding a site (once per site) — the flow that worked for Buzz v3

1. Go to **https://vercel.com/new**. If no repos are listed, click **GitHub**, choose **Only select repositories → ALI**, and install.
2. Click **Import** next to **ALI**, then **Deploy**. Vercel says "Deployed to Production" with a "page doesn't exist" preview. That is fine: nothing private is shown.
3. **Continue to Project → Settings → Build and Deployment → Root Directory** = the site folder (for example `samples/buzz-v3`) → **Save**.
4. Claude pushes a change to the site's branch. Vercel builds a private preview (needs Ali's Vercel login).
5. Clean name without "claude": **Settings → Domains → Add Existing** → e.g. `buzz-barber-concept.vercel.app`. Then **⋯ → Edit**, change **Production** to **Preview**, pick the site's branch, **Save**.
6. Open the clean link to check. To show a lead: open the deployment, **Share**, copy the link, and send only after Ali approves the message.

## When a client approves and pays

Only after written approval and full payment (see PROJECT-INSTRUCTIONS.md):

1. Copy the sample into its own client folder (for example `sites/<client>/`), replace placeholders with real, approved facts, and remove the "Unofficial concept" label and the `noindex` tags.
2. Its `vercel.json` must not turn off `main`, so merging to `main` makes the public production site.
3. If the client wants their own domain, they buy it and pay the domain company directly; then add it in Vercel under **Settings → Domains**.

## Current projects

| Vercel project | Root Directory | Preview of |
| :-- | :-- | :-- |
| `ali` | `samples/buzz-v3` | Buzz barber sample v3 (unofficial concept), clean preview name `buzz-barber-concept.vercel.app` |
| `sokar-concept` | `samples/sokar-concept` | Sokar Barbershop, Maadi (unofficial cinematic concept), branch `claude/project-thread-ggo324`, clean preview name `sokar-barber-concept.vercel.app` |
