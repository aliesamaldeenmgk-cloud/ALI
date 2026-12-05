"""Builds the one-page Creativity company profile (Arabic + English) as HTML.
Run:  python3 build.py   then   node render.js   (prints the PDFs)."""
import html

C = {
 "ar": dict(dir="rtl", title="Creativity — الملف التعريفي",
   brand="Creativity", tag="حلول رقمية وإدارية للشركات",
   headline="نساعد الشركات في السودان تعرف مخزونها وكاشها وديونها، كل يوم.",
   lede="بدل الدفاتر والملفات المتفرّقة والأرقام الما بتتطابق، نجهّز ليك نظام واضح ولوحة يومية تشوف منها شركتك على حقيقتها، وموقع وملف تعريفي يورّي شغلك بشكل محترف.",
   probT="مشاكل بنحلّها",
   probs=[("المخزون في الدفتر غير الموجود في المخزن","وبتكتشف الفرق متأخر، بعد ما يضيع فيه مال."),
          ("ما عارف عندك كم كاش اليوم","البيع كاش وآجل وتحويلات بنكية، والصورة الكاملة ما بتظهر إلا آخر الشهر."),
          ("ديون الزبائن بتطوّل","مافي تذكير ولا ترتيب، والدين القديم بيتنسى."),
          ("شركتك أقوى من صورتها","الشركاء والموردين بيسألوا عن موقع أو ملف تعريفي، ومافي حاجة تورّيهم.")],
   servT="ماذا نقدّم",
   servs=[("أنظمة المخزون والمبيعات والمصروفات","نجهّز نظام مجرّب ومعروف (Odoo) حسب طريقة شغلك: فروع، مخازن، كاش وآجل، جنيه ودولار."),
          ("لوحات متابعة وتقارير يومية","صفحة واحدة فيها الكاش والمبيعات والمخزون والديون، لكل فرع."),
          ("مواقع الشركات والملفات التعريفية","بالعربي والإنجليزي، تشتغل كويس في الموبايل، وتعطي صورة محترفة."),
          ("أدوات بسيطة تبدأ بيها","قوالب جاهزة للمخزون والكاش، ونماذج رقمية بدل الورق.")],
   howT="كيف نشتغل معاك",
   hows=[("مراجعة أولى مجانية","نفهم طريقة شغلك ونراجع المخزون والكاش، ونقول ليك بصراحة وين المشكلة."),
         ("نبدأ صغار","فرع واحد أو عملية واحدة أولاً، عشان تشوف النتيجة قبل ما تتوسّع."),
         ("تدريب ودعم بالعربي","نجهّز النظام وندرّب فريقك، ونفضل معاك بعد التشغيل.")],
   workT="شوف شغلنا قبل ما تقرّر",
   workL="نماذج تجريبية بأسماء وأرقام وهمية. اطلب الرابط ونورّيك ليها مباشرة.",
   w1="لوحة الشركة اليومية + نظام المخزون والمبيعات", w2="موقع شركة استيراد وتجارة (عربي وإنجليزي)",
   demo="نموذج تجريبي",
   priceL="مافي باقات ثابتة: بنتفق معاك على الشغل والتكلفة بعد ما نفهم احتياجك.",
   cta="تواصل معانا على واتساب", phone="+20 115 012 1267"),
 "en": dict(dir="ltr", title="Creativity — Company profile",
   brand="Creativity", tag="Digital & business solutions for companies",
   headline="We help companies in Sudan know their stock, cash and receivables, every day.",
   lede="Instead of notebooks, scattered files and numbers that never match, we set up a clear system and a daily dashboard that shows your company as it really is, plus a website and profile that present your work professionally.",
   probT="Problems we solve",
   probs=[("The stock book doesn't match the warehouse","And you find the gap late, after money is lost."),
          ("You don't know today's cash","Cash sales, credit and bank transfers mix, and the full picture only appears at month end."),
          ("Customer debts drag on","No reminders, no order, and old debts get forgotten."),
          ("Your company is stronger than its image","Partners and suppliers ask for a website or profile, and there is nothing to show.")],
   servT="What we do",
   servs=[("Stock, sales and expense systems","We set up a proven, widely used system (Odoo) around how you work: branches, warehouses, cash and credit, SDG and USD."),
          ("Dashboards and daily reports","One page with cash, sales, stock and debts, for every branch."),
          ("Company websites and profiles","Arabic and English, built for phones, with a professional image."),
          ("Simple tools to start with","Ready stock and cash templates, and digital forms instead of paper.")],
   howT="How we work with you",
   hows=[("A free first review","We learn how you work, look at stock and cash, and tell you honestly where the problem is."),
         ("Start small","One branch or one process first, so you see results before you expand."),
         ("Training and support in Arabic","We set it up, train your team, and stay with you after go-live.")],
   workT="See our work before you decide",
   workL="Demos with made-up names and numbers. Ask for the link and we will walk you through them live.",
   w1="Daily company dashboard + stock and sales system", w2="Website for an import & trading company (Arabic and English)",
   demo="Demo",
   priceL="No fixed packages: we agree the work and the cost with you after we understand your needs.",
   cta="Message us on WhatsApp", phone="+20 115 012 1267"),
}

CSS = open("profile.css", encoding="utf-8").read()

def page(l):
    c = C[l]; e = html.escape; sfx = '-en' if l == 'en' else ''
    probs = "".join(f"<li><strong>{e(a)}</strong><span>{e(b)}</span></li>" for a, b in c["probs"])
    servs = "".join(f"<li><strong>{e(a)}</strong><span>{e(b)}</span></li>" for a, b in c["servs"])
    hows = "".join(f'<li><b class="n">{i+1}</b><strong>{e(a)}</strong><span>{e(b)}</span></li>' for i, (a, b) in enumerate(c["hows"]))
    return f"""<!doctype html><html lang="{l}" dir="{c['dir']}"><head><meta charset="utf-8"><title>{e(c['title'])}</title><style>{CSS}</style></head><body>
<article class="sheet">
 <header class="top">
  <div class="brand"><span class="mark">C</span><div><b>{e(c['brand'])}</b><small>{e(c['tag'])}</small></div></div>
  <p class="wa"><span>{e(c['cta'])}</span><b class="num">{e(c['phone'])}</b></p>
 </header>
 <section class="hero"><h1>{e(c['headline'])}</h1><p>{e(c['lede'])}</p></section>
 <div class="cols">
  <section><h2>{e(c['probT'])}</h2><ul class="probs">{probs}</ul></section>
  <section><h2>{e(c['servT'])}</h2><ul class="servs">{servs}</ul></section>
 </div>
 <section class="how"><h2>{e(c['howT'])}</h2><ol>{hows}</ol></section>
 <section class="work"><div class="work-head"><h2>{e(c['workT'])}</h2><p>{e(c['workL'])}</p></div>
  <div class="shots">
   <figure><img src="thumb-dash{sfx}.jpg" alt=""><figcaption><em>{e(c['demo'])}</em>{e(c['w1'])}</figcaption></figure>
   <figure><img src="thumb-site{sfx}.jpg" alt=""><figcaption><em>{e(c['demo'])}</em>{e(c['w2'])}</figcaption></figure>
  </div></section>
 <footer class="bottom"><p>{e(c['priceL'])}</p><p class="wa2"><span>{e(c['cta'])}</span> <b class="num">{e(c['phone'])}</b></p></footer>
</article></body></html>"""

for l in C:
    open(f"profile-{l}.html", "w", encoding="utf-8").write(page(l))
print("ok")
