(function () {
  var root = document.documentElement;
  var KEY = 'buzz-lang';
  function setLang(lang) {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'ar' ? 'Buzz · تصميم توضيحي غير رسمي' : 'Buzz barber shop · Unofficial concept';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }
  var fromUrl = new URLSearchParams(location.search).get('lang');
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var start = fromUrl === 'en' || fromUrl === 'ar' ? fromUrl : (saved === 'en' ? 'en' : 'ar');
  setLang(start);

  document.getElementById('langToggle').addEventListener('click', function () {
    setLang(root.lang === 'ar' ? 'en' : 'ar');
  });

  // Hide the sticky WhatsApp bar while the hero buttons are visible
  var bar = document.getElementById('waBar');
  var ctas = document.getElementById('heroCtas');
  if ('IntersectionObserver' in window && bar && ctas) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('is-hidden', entries[0].isIntersecting);
    }).observe(ctas);
  } else if (bar) {
    bar.classList.remove('is-hidden');
  }
})();
