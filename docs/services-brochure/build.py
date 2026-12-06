"""Builds the multi-page Creativity services brochure (Arabic + English) as HTML.
Run:  python3 build.py   then   node render.js <outDir>   (prints the PDFs).
Text lives in content.py, styles in brochure.css."""
import html, os
from content import C, PHONE, WA_LINK, DASH_LINK, SITE_LINK

HERE = os.path.dirname(os.path.abspath(__file__))
CSS = open(os.path.join(HERE, "brochure.css"), encoding="utf-8").read()
e = html.escape
TOTAL = 8


def svg(name):
    return open(os.path.join(HERE, "img", name), encoding="utf-8").read()


def ul(items, cls=""):
    return f'<ul class="{cls}">' + "".join(f"<li>{e(i)}</li>" for i in items) + "</ul>"


def foot(c, n, dark=False):
    return (f'<footer class="pf{" dark" if dark else ""}"><span><b>{e(c["brand"])}</b> · {e(c["run"])}</span>'
            f'<span class="num">{n:02d} / {TOTAL:02d}</span></footer>')


def service(c, s, n, figure):
    return f"""<section class="page svc">
 <header class="svc-head">
  <b class="big num">{s['n']}</b>
  <div><p class="kind">{e(c['o_kind'])}: {e(s['kind'])}</p><h2>{e(s['title'])}</h2></div>
 </header>
 <p class="lede">{e(s['lede'])}</p>
 {figure}
 <div class="two">
  <div><h3>{e(c['s_do'])}</h3>{ul(s['do'], 'ticks')}</div>
  <div><h3>{e(c['s_get'])}</h3>{ul(s['get'], 'dots')}</div>
 </div>
 <div class="meta">
  <div class="fit"><h3>{e(c['s_fit'])}</h3><p>{e(s['fit'])}</p></div>
  <div class="note"><h3>{e(c['s_note'])}</h3><p>{e(s['note'])}</p></div>
 </div>
 {foot(c, n)}
</section>"""


def shot(src, cap, demo, cls="shot"):
    return (f'<figure class="{cls}"><div class="frame"><i></i><i></i><i></i></div><img src="{src}" alt="">'
            f'<figcaption><em>{e(demo)}</em>{e(cap)}</figcaption></figure>')


def build(l):
    c = C[l]
    pages = []
    # 1 cover
    pages.append(f"""<section class="page cover">
 <div class="cover-img"></div>
 <header class="cover-top">
  <div class="brand"><span class="mark">C</span><div><b>{e(c['brand'])}</b><small>{e(c['tag'])}</small></div></div>
  <p class="kicker">{e(c['cover_kicker'])}</p>
 </header>
 <div class="cover-body">
  <h1>{e(c['cover_title'])}<span>{e(c['cover_title2'])}</span></h1>
  <p class="lede">{e(c['cover_lede'])}</p>
  <ol class="cover-list">{''.join(f'<li><b class="num">{o[0]}</b>{e(o[1])}</li>' for o in c['over'])}</ol>
 </div>
 <footer class="cover-foot">
  <p class="cities">{e(c['cover_cities'])}</p>
  <p class="wa"><span>{e(c['cover_cta'])}</span><b class="num">{e(PHONE)}</b></p>
 </footer>
</section>""")
    # 2 problems
    probs = "".join(f'<li><b class="num">{i+1:02d}</b><strong>{e(a)}</strong><span>{e(b)}</span></li>'
                    for i, (a, b) in enumerate(c['probs']))
    inds = "".join(f"<li>{e(x)}</li>" for x in c['inds'])
    pages.append(f"""<section class="page probs-p">
 <p class="kicker">{e(c['p_kicker'])}</p>
 <h2 class="ph">{e(c['p_title'])}</h2>
 <p class="lede">{e(c['p_lede'])}</p>
 <ol class="probs">{probs}</ol>
 <div class="insight"><p>{e(c['insight'])}</p></div>
 <div class="inds"><h3>{e(c['ind_title'])}</h3><ul>{inds}</ul></div>
 {foot(c, 2)}
</section>""")
    # 3 overview
    over = "".join(f'<li><b class="num">{n}</b><div><strong>{e(t)}</strong><span>{e(d)}</span></div><em>{e(k)}</em></li>'
                   for n, t, d, k in c['over'])
    pages.append(f"""<section class="page over-p">
 <p class="kicker">{e(c['o_kicker'])}</p>
 <h2 class="ph">{e(c['o_title'])}</h2>
 <p class="lede">{e(c['o_lede'])}</p>
 <ol class="over">{over}</ol>
 <aside class="custom"><h3>{e(c['o_custom_t'])}</h3><p>{e(c['o_custom'])}</p></aside>
 {foot(c, 3)}
</section>""")
    # 4-6 services
    pages.append(service(c, c['s1'], 4, shot(f"img/dash-stock-{l}.jpg", c['s1']['cap'], c['demo'])))
    pages.append(service(c, c['s2'], 5, shot(f"img/dash-dashboard-{l}.jpg", c['s2']['cap'], c['demo'])))
    s3 = c['s3']
    fig3 = ('<div class="pair">' + shot(f"img/site-{l}.jpg", s3['cap1'], c['demo']) +
            shot(f"img/site-phone-{l}.jpg", s3['cap2'], c['demo'], "shot phone") + "</div>")
    pages.append(service(c, s3, 6, fig3))
    # 7 start here
    hs = "".join(f'<li><b class="num">{i+1}</b><strong>{e(a)}</strong><span>{e(b)}</span></li>'
                 for i, (a, b) in enumerate(c['h_steps']))
    th = "".join(f"<th>{e(x)}</th>" for x in c['sheet_cols'])
    tr = "".join(f'<tr><td>{e(a)}</td><td>{e(w)}</td><td class="n">{q}</td><td class="n">{r}</td><td>{"<span class=low>"+e(c["low"])+"</span>" if lo else ""}</td></tr>'
                 for a, w, q, r, lo in c['sheet_rows'])
    sheet = (f'<div class="sheetmock"><div class="bar"><span>{e(c["sheet_t"])}</span><span>{e(c["sheet_note"])}</span></div>'
             f'<table><tr>{th}</tr>{tr}</table></div>')
    pages.append(f"""<section class="page start-p">
 <div class="hc">
  <p class="kicker">{e(c['h_kicker'])} · <span class="num">05</span></p>
  <h2 class="ph">{e(c['h_title'])}</h2>
  <p class="lede">{e(c['h_lede'])}</p>
  <ol class="hsteps">{hs}</ol>
  <p class="free">{e(c['h_free'])}</p>
 </div>
 <div class="tpl">
  <div class="tpl-t"><b class="big num">{c['t_n']}</b><div><p class="kind">{e(c['o_kind'])}: {e(c['t_kind'])}</p><h2>{e(c['t_title'])}</h2></div></div>
  <p>{e(c['t_lede'])}</p>{ul(c['t_items'], 'ticks cols2')}
  {sheet}
 </div>
 <div class="small-start"><h3>{e(c['c_title'])}</h3><p>{e(c['c_lede'])}</p></div>
 {foot(c, 7)}
</section>""")
    # 8 how + contact
    ws = "".join(f'<li><b class="num">{i+1}</b><strong>{e(a)}</strong><span>{e(b)}</span></li>'
                 for i, (a, b) in enumerate(c['w_steps']))
    faq = "".join(f"<div><dt>{e(q)}</dt><dd>{e(a)}</dd></div>" for q, a in c['faq'])
    pr = "".join(f"<li>{e(p)}</li>" for p in c['promises'])
    pages.append(f"""<section class="page end-p">
 <p class="kicker">{e(c['w_kicker'])}</p>
 <ol class="wsteps">{ws}</ol>
 <div class="promise"><h3>{e(c['promise_t'])}</h3><ul>{pr}</ul></div>
 <div class="faq"><h3>{e(c['faq_t'])}</h3><dl>{faq}</dl></div>
 <div class="see"><h3>{e(c['see_t'])}</h3><p>{e(c['see_l'])}</p>
  <div class="qrs">
   <div class="q"><div class="qr">{svg('qr-dash.svg')}</div><div><em>{e(c['demo'])}</em><strong>{e(c['see1'])}</strong><span class="num link">{DASH_LINK}</span></div></div>
   <div class="q"><div class="qr">{svg('qr-site.svg')}</div><div><em>{e(c['demo'])}</em><strong>{e(c['see2'])}</strong><span class="num link">{SITE_LINK}</span></div></div>
  </div>
 </div>
 <div class="contact">
  <div><h2>{e(c['end_t'])}</h2><p>{e(c['end_l'])}</p>
   <p class="wa"><span>WhatsApp</span><b class="num">{e(PHONE)}</b><span class="num link">{WA_LINK}</span></p></div>
  <div class="qr big-qr">{svg('qr-wa.svg')}<small>{e(c['scan'])}</small></div>
 </div>
 {foot(c, 8, dark=True)}
</section>""")
    body = "\n".join(pages)
    return (f'<!doctype html><html lang="{l}" dir="{c["dir"]}"><head><meta charset="utf-8">'
            f'<title>{e(c["title"])}</title><style>{CSS}</style></head><body>{body}</body></html>')


if __name__ == "__main__":
    for l in C:
        open(os.path.join(HERE, f"brochure-{l}.html"), "w", encoding="utf-8").write(build(l))
    print("ok")
