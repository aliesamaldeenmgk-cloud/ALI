# Vendored libraries (copy the files a site needs into that site's folder)

| File | Library | Version | License |
|---|---|---|---|
| gsap.min.js, ScrollTrigger.min.js, SplitText.min.js, Flip.min.js, CustomEase.min.js | GSAP (GreenSock, owned by Webflow) | 3.15.1 | Standard "no charge" license, free for commercial client sites since April 2025: https://gsap.com/standard-license |
| lenis.min.js, lenis.css | Lenis smooth scroll (darkroom.engineering) | 1.3.30 | MIT, see LENIS-LICENSE.txt |

Taken unchanged from the official npm packages `gsap` and `lenis` on 2026-12-01.
Self-hosted on purpose: no CDN dependency, nothing loads from a third party, works on Vercel previews.

SHA-256:
```
2cf6fd7afab6c4b24b32d233430026c74748dc9af7f0f56b1959cd8a03598028  CustomEase.min.js
6e9434933eb2b67373947cdb30e70fdba59b68bb8fa480df4251917c71574199  Flip.min.js
b5bb360661f478f0ff6ffa11500d8ce5e2b6aaf6f7288237cdca3aac9548035a  ScrollTrigger.min.js
7b299a6b26b36fd5ce1c0712f31d6d25f98f9a9860778c2d3a78ce8f880f2edf  SplitText.min.js
3d1bea374ab1b703cc5c4105358eec63c4465efdc573931dc116e34a0a190c1b  gsap.min.js
757d08064852aba68727c35e04841d306fa912c47da24c59258141d85852800e  lenis.min.js
2f668ae84a668327f246faf8a770383a2bf69196d214290fbc4d5548910606c5  lenis.css
```
