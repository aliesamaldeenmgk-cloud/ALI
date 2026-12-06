/* Concept site for a fictional company. Built by Creativity. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var html = document.documentElement;

  // ---------- language toggle (Arabic in markup, English in data-en) ----------
  var nodes = document.querySelectorAll("[data-en]");
  nodes.forEach(function (el) { el.setAttribute("data-ar", el.textContent); });
  var ariaNodes = document.querySelectorAll("[data-en-aria]");
  ariaNodes.forEach(function (el) { el.setAttribute("data-ar-aria", el.getAttribute("aria-label")); });
  var altNodes = document.querySelectorAll("[data-en-alt]");
  altNodes.forEach(function (el) { el.setAttribute("data-ar-alt", el.getAttribute("alt")); });
  var svgText = document.querySelectorAll("svg text[data-en]");

  function setLang(l) {
    html.lang = l; html.dir = l === "ar" ? "rtl" : "ltr";
    nodes.forEach(function (el) { el.textContent = el.getAttribute(l === "ar" ? "data-ar" : "data-en"); });
    ariaNodes.forEach(function (el) { el.setAttribute("aria-label", el.getAttribute(l === "ar" ? "data-ar-aria" : "data-en-aria")); });
    altNodes.forEach(function (el) { el.setAttribute("alt", el.getAttribute(l === "ar" ? "data-ar-alt" : "data-en-alt")); });
    var b = document.getElementById("lang"); b.textContent = l === "ar" ? "English" : "العربية"; b.lang = l === "ar" ? "en" : "ar";
    document.title = l === "ar" ? "بوابة توتي للتجارة والاستيراد — موقع تجريبي" : "Tuti Gate Trading & Import — concept site";
    try { localStorage.setItem("tg-lang", l); } catch (e) {}
  }
  document.getElementById("lang").addEventListener("click", function () { setLang(html.lang === "ar" ? "en" : "ar"); });
  var q = new URLSearchParams(location.search).get("lang"), saved = null;
  try { saved = localStorage.getItem("tg-lang"); } catch (e) {}
  if (q === "en" || (!q && saved === "en")) setLang("en");

  // ---------- reveals ----------
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 0.07 + "s"; io.observe(el); });
    var vault = document.querySelector(".vault");
    new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { vault.classList.add("open"); o.disconnect(); } }); }, { threshold: 0.35 }).observe(vault);
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    document.querySelector(".vault").classList.add("open");
  }

  // ---------- route: draw the road with scroll ----------
  var route = document.getElementById("route"), road = document.getElementById("road"), truck = document.getElementById("truck");
  var len = road.getTotalLength();
  var stops = document.querySelectorAll(".stop"), pins = document.querySelectorAll(".pin");
  // where each city sits along the road (fraction of length)
  var marks = [0, 0, 1];
  (function () {
    var target = { x: 299, y: 318 }, best = 1e9;
    for (var i = 0; i <= 200; i++) { var p = road.getPointAtLength(len * i / 200), d = Math.hypot(p.x - target.x, p.y - target.y); if (d < best) { best = d; marks[1] = i / 200; } }
  })();
  road.style.strokeDasharray = len; road.style.strokeDashoffset = len;

  function drawRoute() {
    var r = route.getBoundingClientRect(), total = r.height - window.innerHeight;
    var p = Math.min(1, Math.max(0, -r.top / total));
    var drawn = reduce ? 1 : Math.min(1, p * 1.15);
    road.style.strokeDashoffset = len * (1 - drawn);
    var pt = road.getPointAtLength(len * drawn);
    truck.setAttribute("transform", "translate(" + pt.x + " " + (pt.y - 14) + ")");
    var active = drawn >= 0.999 ? 2 : drawn >= marks[1] ? 1 : 0;
    if (reduce) active = -1;
    stops.forEach(function (s, i) { s.classList.toggle("is-on", reduce || i === active); });
    pins.forEach(function (pn, i) { pn.classList.toggle("on", reduce || drawn >= marks[i] - 0.001); });
  }

  // ---------- hero depth: planes move at different speeds ----------
  var planes = reduce ? [] : document.querySelectorAll(".hero [data-depth]");
  function depth() {
    var y = window.scrollY; if (y > window.innerHeight * 1.2) return;
    planes.forEach(function (el) { el.style.translate = "0 " + (y * parseFloat(el.getAttribute("data-depth"))) + "px"; });
  }

  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { drawRoute(); depth(); ticking = false; }); }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  drawRoute();

  // ---------- demo form ----------
  document.getElementById("quote").addEventListener("submit", function (e) {
    e.preventDefault();
    document.getElementById("formMsg").textContent = html.lang === "ar" ? "ده نموذج تجريبي، ما اترسل أي طلب." : "This is a demo form; nothing was sent.";
  });
  document.querySelectorAll('[aria-disabled="true"]').forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); }); });
})();
