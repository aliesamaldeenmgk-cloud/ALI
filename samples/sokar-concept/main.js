/* Sokar concept: motion + language toggle.
   Everything is readable without this file. Motion only runs when html.m is set
   (boot.js sets it unless the visitor asked for reduced motion). */
(() => {
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motion = doc.classList.contains("m") && window.gsap && window.ScrollTrigger;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Language ---------- */
  const altAr = new Map();
  $$("img[data-alt-en]").forEach((img) => altAr.set(img, img.alt));
  function applyLang(l) {
    doc.lang = l; doc.dir = l === "ar" ? "rtl" : "ltr";
    document.title = l === "ar" ? "Sokar Barbershop، المعادي (تصميم تجريبي)" : "Sokar Barbershop, Maadi (design concept)";
    altAr.forEach((ar, img) => { img.alt = l === "ar" ? ar : img.dataset.altEn; });
    try { localStorage.setItem("sokar-lang", l); } catch (e) {}
  }
  applyLang(doc.lang === "en" ? "en" : "ar");

  /* ---------- Dock (phone booking button) ---------- */
  const dock = $(".dock"), hero = $(".hero"), visit = $(".visit");
  if (dock && "IntersectionObserver" in window) {
    let pastHero = false, atVisit = false;
    const set = () => dock.classList.toggle("on", pastHero && !atVisit);
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; set(); }).observe(hero);
    new IntersectionObserver(([e]) => { atVisit = e.isIntersecting; set(); }, { rootMargin: "0px 0px -30% 0px" }).observe(visit);
  }

  if (!motion) {
    $("[data-lang-toggle]").addEventListener("click", () => applyLang(doc.lang === "ar" ? "en" : "ar"));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const ease = "expo.out";

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const el = document.querySelector(a.getAttribute("href"));
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: a.getAttribute("href") === "#top" ? 0 : -40 }); }
    }));
  }

  /* ---------- Split statement into words (both languages; never letters for Arabic) ---------- */
  $$("[data-read] > span").forEach((p) => {
    const words = p.textContent.trim().split(/\s+/);
    p.textContent = "";
    words.forEach((w, i) => {
      const s = document.createElement("span"); s.className = "w"; s.textContent = w;
      p.append(s, i < words.length - 1 ? " " : "");
    });
  });

  /* ---------- Opening title ---------- */
  const intro = $(".intro");
  let seen = false;
  try { seen = sessionStorage.getItem("sokar-intro") === "1"; sessionStorage.setItem("sokar-intro", "1"); } catch (e) {}
  const heroIn = gsap.timeline({ paused: true })
    .from(".hero__media", { scale: 1.25, duration: 2.4, ease }, 0)
    .from(".hero__word span", { yPercent: 100, opacity: 0, duration: 1.6, ease, stagger: 0.07 }, 0.15)
    .from(".hero__place, .hero__title .ln, .hero__actions", { y: 40, opacity: 0, duration: 1.3, ease, stagger: 0.1 }, 0.45)
    .from(".bar", { opacity: 0, y: -20, duration: 1, ease }, 0.6);
  if (seen) { intro.classList.add("done"); heroIn.progress(0.55).play(); }
  else {
    gsap.timeline({ onComplete: () => intro.classList.add("done") })
      .to(".intro__line", { scaleX: 1, duration: 0.8, ease: "power3.inOut" })
      .fromTo(".intro__mark", { opacity: 0, letterSpacing: "0.5em" }, { opacity: 1, letterSpacing: "0.1em", duration: 0.9, ease }, 0.15)
      .to(".intro__mark", { opacity: 0, duration: 0.35 }, 1.05)
      .to(".intro__half--top", { yPercent: -101, duration: 1.1, ease: "expo.inOut" }, 1.15)
      .to(".intro__half--bottom", { yPercent: 101, duration: 1.1, ease: "expo.inOut" }, 1.15)
      .to(".intro__line", { opacity: 0, duration: 0.4 }, 1.3)
      .add(() => heroIn.play(), 1.35);
  }

  /* ---------- Pointer depth in hero (desktop) ---------- */
  if (fine) {
    const mx = gsap.quickTo(".hero__media", "x", { duration: 1.2, ease: "power3" });
    const my = gsap.quickTo(".hero__media", "y", { duration: 1.2, ease: "power3" });
    const wx = gsap.quickTo(".hero__word", "x", { duration: 1.2, ease: "power3" });
    hero.addEventListener("pointermove", (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      mx(nx * -28); my(ny * -18); wx(nx * 36);
    });
    $$("[data-magnetic]").forEach((b) => {
      const x = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" });
      const y = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.3);
      });
      b.addEventListener("pointerleave", () => { x(0); y(0); });
    });
  }

  /* ---------- Scroll scenes (rebuilt when the language flips direction) ---------- */
  let ctx;
  function build() {
    const rtl = doc.dir === "rtl";
    ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Hero exit: letters drift apart, photo sinks, copy lifts away.
      gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
        .to(".hero__media img", { yPercent: 10, scale: 1.08, ease: "none" }, 0)
        .to(".hero__copy", { yPercent: -30, opacity: 0, ease: "none" }, 0)
        .to(".hero__word span", { x: (i) => (i - 2) * 60, yPercent: -20, opacity: 0.4, ease: "none" }, 0);

      // Statement: words light up as you read.
      $$("[data-read] > span").forEach((p) => {
        if (getComputedStyle(p).display === "none") return;
        gsap.to($$(".w", p), { color: "#ece5d8", ease: "none", stagger: 0.1,
          scrollTrigger: { trigger: p, start: "top 78%", end: "bottom 45%", scrub: true } });
      });

      // The clipper pass.
      const sharp = $(".pass__sharp"), blade = $(".pass__blade"), bladeBody = $(".pass__blade span");
      const st = { p: 0 };
      const draw = () => {
        const v = (1 - st.p) * 100;
        sharp.style.clipPath = rtl ? `inset(0 0 0 ${v}%)` : `inset(0 ${v}% 0 0)`;
        blade.style.left = (rtl ? v : 100 - v) + "%";
      };
      draw();
      gsap.timeline({ scrollTrigger: { trigger: ".pass", start: "top top", end: "bottom bottom", scrub: 0.6 } })
        .to(st, { p: 1, ease: "none", onUpdate: draw, duration: 1 }, 0.08)
        .fromTo(".pass__rough", { scale: 1.12 }, { scale: 1.02, ease: "none", duration: 1.1 }, 0)
        .fromTo(".pass__copy", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" }, 0)
        .to(".pass__hint", { opacity: 0, duration: 0.15 }, 0.85);
      // a little buzz on the clipper while it moves
      ScrollTrigger.create({ trigger: ".pass", start: "top top", end: "bottom bottom",
        onUpdate: (s) => gsap.to(bladeBody, { rotation: gsap.utils.clamp(-6, 6, s.getVelocity() / 300), duration: 0.2, overwrite: true }) });

      // Services: a strip of film slides sideways on big screens, frames rise in elsewhere.
      mm.add("(min-width: 1000px)", () => {
        const track = $(".reel__track");
        const dist = () => Math.max(0, track.scrollWidth - innerWidth);
        gsap.to(track, { x: () => (rtl ? dist() : -dist()), ease: "none",
          scrollTrigger: { trigger: ".reel", pin: ".reel__pin", start: "top top", end: () => "+=" + dist(), scrub: 0.8, invalidateOnRefresh: true } });
        gsap.from(".reel__head > *", { y: 40, opacity: 0, duration: 1.1, ease, stagger: 0.1, scrollTrigger: { trigger: ".reel", start: "top 70%", once: true } });
      });
      mm.add("(max-width: 999px)", () => {
        $$(".frame").forEach((f) => gsap.from(f, { y: 60, opacity: 0, duration: 1.1, ease, scrollTrigger: { trigger: f, start: "top 88%", once: true } }));
        $$(".frame img").forEach((img) => gsap.fromTo(img, { clipPath: "inset(12% 0 12% 0)" }, { clipPath: "inset(0% 0 0% 0)", ease: "none",
          scrollTrigger: { trigger: img, start: "top 95%", end: "top 45%", scrub: true } }));
      });

      // The door: the name is a window into the shop; scroll walks you through it.
      const word = $(".door__word"), mask = $(".door__mask");
      const zoom = { k: 1 };
      const fit = () => {
        const W = mask.clientWidth, H = mask.clientHeight;
        const s = Math.min((0.82 * W) / 2459, (0.36 * H) / 820) * zoom.k;
        word.setAttribute("transform", `translate(${W / 2} ${H / 2}) scale(${s}) translate(-1254.5 400)`);
      };
      fit();
      gsap.timeline({ scrollTrigger: { trigger: ".door", start: "top top", end: "bottom bottom", scrub: 0.8, onRefresh: fit } })
        .to(zoom, { k: 26, ease: "power2.in", duration: 0.7, onUpdate: fit }, 0)
        .to(".door__sheet", { opacity: 0, ease: "power1.in", duration: 0.25 }, 0.45)
        .to(".door__mask", { opacity: 0, ease: "none", duration: 0.05 }, 0.7)
        .fromTo(".door__title", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, 0.7)
        .to({}, { duration: 0.1 });

      // Visit: the big title and details settle in.
      gsap.from(".visit__title", { yPercent: 25, opacity: 0, duration: 1.4, ease, scrollTrigger: { trigger: ".visit", start: "top 75%", once: true } });
      gsap.from(".visit__item, .visit .btn", { y: 30, opacity: 0, duration: 1, ease, stagger: 0.08, scrollTrigger: { trigger: ".visit__grid", start: "top 85%", once: true } });
    });
  }
  document.fonts.ready.then(() => { build(); ScrollTrigger.refresh(); });

  $("[data-lang-toggle]").addEventListener("click", () => {
    const y = scrollY;
    ctx && ctx.revert();
    applyLang(doc.lang === "ar" ? "en" : "ar");
    $$(".say .w").forEach((w) => (w.style.color = ""));
    build();
    ScrollTrigger.refresh();
    lenis ? lenis.scrollTo(Math.min(y, document.body.scrollHeight), { immediate: true }) : scrollTo(0, y);
  });
})();
