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

## Adding a site (once per site)

1. In Vercel: **Add New… → Project → Import** the `ALI` repository.
2. **Root Directory → Edit →** choose the site folder (for example `samples/buzz-v3`).
3. Framework preset: **Other**. Leave build settings empty. Press **Deploy**.
   - If the folder is not on `main` yet, this first deploy fails. That is fine and expected: nothing goes public.
4. Previews then appear on the project's **Deployments** tab for each branch that changes that folder.

## When a client approves and pays

Only after written approval and full payment (see PROJECT-INSTRUCTIONS.md):

1. Copy the sample into its own client folder (for example `sites/<client>/`), replace placeholders with real, approved facts, and remove the "Unofficial concept" label and the `noindex` tags.
2. Its `vercel.json` must not turn off `main`, so merging to `main` makes the public production site.
3. If the client wants their own domain, they buy it and pay the domain company directly; then add it in Vercel under **Settings → Domains**.

## Current projects

| Vercel project | Root Directory | Preview of |
| :-- | :-- | :-- |
| `ali` | `samples/buzz-v3` | Buzz barber sample v3 (unofficial concept) |
