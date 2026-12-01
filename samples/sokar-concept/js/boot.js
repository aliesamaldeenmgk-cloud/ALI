/* Runs before first paint: picks language and turns on motion styles. */
(function () {
  var d = document.documentElement;
  d.classList.add("js");
  try {
    var q = new URLSearchParams(location.search).get("lang");
    var l = q || localStorage.getItem("sokar-lang");
    if (l === "en") { d.lang = "en"; d.dir = "ltr"; }
  } catch (e) {}
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) d.classList.add("m");
})();
