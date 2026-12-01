/*
 * Creativity motion starter: the restrained, "expensive" motion layer.
 * Load after vendor/gsap.min.js, vendor/ScrollTrigger.min.js, vendor/SplitText.min.js
 * and (optional) vendor/lenis.min.js + vendor/lenis.css. Copy into the site and trim.
 *
 * Markup hooks (all optional):
 *   data-reveal            fade + rise when scrolled into view
 *   data-reveal-stagger    reveal direct children one after another
 *   data-split             headline that reveals line by line (words for Arabic, never letters)
 *   data-parallax="0.15"   image/plane drifts at a fraction of scroll speed
 *   data-magnetic          button leans toward the pointer (desktop only)
 *
 * Rules baked in:
 *   - prefers-reduced-motion: no smooth scroll, no parallax, content shown at once.
 *   - Arabic/RTL: split by WORDS or LINES only. Splitting Arabic into letters breaks
 *     the joined script (letters lose their connected forms). Never do it.
 *   - Content is visible without JavaScript: the hidden start state is set by JS,
 *     so a slow or failed script never leaves a blank page.
 */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const rtl = document.documentElement.dir === "rtl";
  if (!window.gsap) return;
  gsap.registerPlugin(...[window.ScrollTrigger, window.SplitText].filter(Boolean));
  if (reduce) return; // everything already visible; stop here

  // 1. Smooth scroll (Lenis) driven by GSAP's ticker, so ScrollTrigger stays in sync.
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true }); // touch keeps native scrolling
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const el = document.querySelector(a.getAttribute("href"));
        if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -80 }); }
      }));
  }

  const ease = "expo.out"; // one easing family for the whole site reads as intentional

  // 2. Reveals
  gsap.utils.toArray("[data-reveal]").forEach((el) =>
    gsap.from(el, { y: 28, autoAlpha: 0, duration: 1.1, ease,
      scrollTrigger: { trigger: el, start: "top 85%", once: true } }));
  gsap.utils.toArray("[data-reveal-stagger]").forEach((el) =>
    gsap.from(el.children, { y: 24, autoAlpha: 0, duration: 0.9, ease, stagger: 0.08,
      scrollTrigger: { trigger: el, start: "top 85%", once: true } }));

  // 3. Split headlines (wait for fonts so line breaks are measured with the real font)
  if (window.SplitText) document.fonts.ready.then(() => {
    gsap.utils.toArray("[data-split]").forEach((el) => {
      const arabic = rtl || /[؀-ۿ]/.test(el.textContent);
      const split = SplitText.create(el, { type: arabic ? "lines" : "lines,words", mask: "lines", autoSplit: true,
        onSplit: (s) => gsap.from(arabic ? s.lines : s.words, { yPercent: 110, duration: 1.2, ease, stagger: arabic ? 0.12 : 0.04,
          scrollTrigger: { trigger: el, start: "top 88%", once: true } }) });
      el._split = split;
    });
  });

  // 4. Parallax planes
  gsap.utils.toArray("[data-parallax]").forEach((el) => {
    const k = parseFloat(el.dataset.parallax) || 0.15;
    gsap.fromTo(el, { yPercent: -k * 50 }, { yPercent: k * 50, ease: "none",
      scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // 5. Magnetic buttons (desktop pointer only)
  if (fine) document.querySelectorAll("[data-magnetic]").forEach((b) => {
    const x = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" });
    const y = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.25);
    });
    b.addEventListener("pointerleave", () => { x(0); y(0); });
  });
})();
