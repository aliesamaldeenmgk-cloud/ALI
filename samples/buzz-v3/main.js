(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var KEY = 'buzz-lang';

  function setLang(lang) {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'ar' ? 'Buzz · تصميم توضيحي غير رسمي' : 'Buzz · Unofficial concept';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }
  var fromUrl = null;
  try { fromUrl = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  setLang(fromUrl === 'en' || fromUrl === 'ar' ? fromUrl : (saved === 'en' ? 'en' : 'ar'));

  var toggle = document.getElementById('langToggle');
  if (toggle) toggle.addEventListener('click', function () { setLang(root.lang === 'ar' ? 'en' : 'ar'); });

  var bar = document.getElementById('bar');
  var ctas = document.getElementById('heroCtas');
  var items = document.querySelectorAll('.rv');

  if (!('IntersectionObserver' in window)) {
    root.classList.remove('js');
    if (bar) bar.classList.remove('is-hidden');
    return;
  }

  // Booking bar appears once the hero buttons scroll away
  if (bar && ctas) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('is-hidden', entries[0].isIntersecting || entries[0].boundingClientRect.top > 0);
    }).observe(ctas);
  }

  // Gentle reveal on scroll
  var reveal = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el, i) {
    var d = i % 4;
    if (d) el.classList.add('d' + d);
    reveal.observe(el);
  });
})();
