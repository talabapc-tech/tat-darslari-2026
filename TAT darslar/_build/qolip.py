# -*- coding: utf-8 -*-
"""19-25-darslar uchun umumiy qolip.

11-dars sahifasining CSS'i (ko'rinish bir xil bo'lishi uchun) + haqiqiy skrinshot figuralari,
qadamlar, mini-test va rasmni kattalashtirish oynasi.
Ishlatilishi:  from qolip import build_page, shot, step, callout, kc, ico
"""
import html
import os
import re
import urllib.parse
from pathlib import Path

import sys as _sys
_sys.path.insert(0, str(Path(__file__).resolve().parent / "ios"))
from ios import inject  # noqa: E402

HERE = Path(__file__).resolve().parent
TAT = HERE.parent
BASE = TAT / "11. Rasmlar, shakllar, WordArt va kolontitul" / "dars.html"

TZ_SCRIPT = """<script>
    try {
      if (localStorage.getItem('tat-role') === 'teacher') {
        document.documentElement.setAttribute('data-role', 'teacher');
      }
    } catch (e) {}
  </script>"""

EXTRA_CSS = """
.shot { margin: 1rem 0 1.4rem; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 14px; overflow: hidden; }
.shot img { display: block; width: 100%; height: auto; cursor: zoom-in; background: #fff; }
.shot figcaption { padding: 0.65rem 0.95rem; font-size: 0.86rem; color: var(--text-muted); border-top: 1px solid var(--border-color); line-height: 1.5; }
.shot figcaption b { color: var(--text-main); }
.shot-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
.shot-grid .shot { margin: 0.4rem 0 0.8rem; }
@media (max-width: 700px) { .shot-grid { grid-template-columns: 1fr; } }
.steps { list-style: none; counter-reset: st; padding: 0; margin: 0.6rem 0 1rem; }
.steps > li { counter-increment: st; position: relative; padding: 0.7rem 0.9rem 0.7rem 3.1rem; margin-bottom: 0.55rem; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; line-height: 1.6; }
.steps > li::before { content: counter(st); position: absolute; left: 0.8rem; top: 0.72rem; width: 1.7rem; height: 1.7rem; border-radius: 50%; background: var(--folder); color: #07090e; font-weight: 800; font-size: 0.85rem; display: flex; align-items: center; justify-content: center; }
.steps > li b { color: #fff; }
.crumb { display: inline-block; background: rgba(255,255,255,0.06); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.1rem 0.5rem; font-size: 0.9em; }
.crumb b { color: var(--folder); font-weight: 700; }
.ru { color: var(--text-subtle); font-size: 0.88em; }
.lb { position: fixed; inset: 0; background: rgba(4, 6, 10, 0.92); z-index: 9999; display: none; align-items: center; justify-content: center; padding: 1rem; cursor: zoom-out; }
.lb.on { display: flex; }
.lb img { max-width: 100%; max-height: 100%; border-radius: 8px; background: #fff; }
.quiz-q { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 14px; padding: 1rem 1.1rem; margin-bottom: 0.9rem; }
.quiz-q h4 { font-size: 1rem; margin-bottom: 0.7rem; line-height: 1.5; }
.quiz-o { display: block; width: 100%; text-align: left; padding: 0.6rem 0.8rem; margin-bottom: 0.4rem; border-radius: 10px; border: 1px solid var(--border-color); background: rgba(255,255,255,0.03); color: var(--text-main); font: inherit; cursor: pointer; line-height: 1.45; }
.quiz-o:hover { border-color: var(--folder); }
.quiz-q.done .quiz-o { cursor: default; }
.quiz-o.ok { background: rgba(16,185,129,0.15); border-color: rgba(16,185,129,0.55); }
.quiz-o.bad { background: rgba(244,63,94,0.14); border-color: rgba(244,63,94,0.5); }
.quiz-e { display: none; margin-top: 0.5rem; font-size: 0.9rem; color: var(--text-muted); line-height: 1.55; }
.quiz-q.done .quiz-e { display: block; }
.quiz-score { position: sticky; bottom: 0.6rem; margin-top: 1rem; padding: 0.75rem 1rem; border-radius: 12px; background: var(--bg-card-hover); border: 1px solid var(--border-accent); font-weight: 700; text-align: center; }
.dl-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.7rem; margin: 0.8rem 0; }
.dl-row a { display: flex; gap: 0.6rem; align-items: center; padding: 0.8rem 0.95rem; border-radius: 12px; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-main); text-decoration: none; font-weight: 600; }
.dl-row a:hover { border-color: var(--folder); }
.dl-row small { display: block; font-weight: 400; color: var(--text-muted); font-size: 0.78rem; }
.prompt-box { background: #0a0f18; border: 1px dashed var(--border-accent); border-radius: 12px; padding: 0.8rem 1rem; margin: 0.6rem 0 1rem; font-family: var(--font-mono); font-size: 0.86rem; line-height: 1.6; white-space: pre-wrap; color: #cfe3ff; }
.prompt-box b { color: var(--folder); }
"""

JS = """
(function () {
  var now = new Date();
  var months = ['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentyabr','oktyabr','noyabr','dekabr'];
  var days = ['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
  var str = now.getFullYear() + '-yil ' + now.getDate() + '-' + months[now.getMonth()] + ', ' + days[now.getDay()];
  ['hero-live-date', 'splash-date-text'].forEach(function (id) { var el = document.getElementById(id); if (el) el.textContent = str; });
})();
function scrollToLesson() { var t = document.getElementById('lesson-start'); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
(function () {
  var lb = document.getElementById('lb'), im = lb.querySelector('img');
  document.querySelectorAll('.shot img').forEach(function (i) {
    i.addEventListener('click', function () { im.src = i.src; lb.classList.add('on'); });
  });
  lb.addEventListener('click', function () { lb.classList.remove('on'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('on'); });
})();
(function () {
  var box = document.getElementById('quiz');
  if (!box || typeof QUIZ === 'undefined') return;
  var correct = 0, answered = 0;
  var score = document.getElementById('quiz-score');
  function upd() { score.textContent = 'Natija: ' + correct + ' / ' + QUIZ.length + '  (javob berildi: ' + answered + ')'; }
  QUIZ.forEach(function (q, qi) {
    var card = document.createElement('div'); card.className = 'quiz-q';
    var h = document.createElement('h4'); h.textContent = (qi + 1) + '. ' + q.q; card.appendChild(h);
    q.o.forEach(function (t, oi) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-o'; b.textContent = t;
      b.addEventListener('click', function () {
        if (card.classList.contains('done')) return;
        card.classList.add('done'); answered++;
        if (oi === q.a) { b.classList.add('ok'); correct++; } else { b.classList.add('bad'); card.querySelectorAll('.quiz-o')[q.a].classList.add('ok'); }
        upd();
      });
      card.appendChild(b);
    });
    var e = document.createElement('div'); e.className = 'quiz-e'; e.textContent = q.e; card.appendChild(e);
    box.appendChild(card);
  });
  upd();
})();
"""


def ico(path, size=20, sw=2.2):
    return ('<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="%s" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>' % (size, size, sw, path))


I_CHECK = '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'
I_CLOCK = '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'
I_INFO = '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'
I_WARN = '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
I_FILE = '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>'
I_DL = '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'


def e(t):
    return html.escape(t, quote=True)


def kc(text):
    """'Ctrl + P' -> <span class=key-cap> ... """
    parts = [p.strip() for p in text.split("+")]
    return " + ".join('<span class="key-cap">%s</span>' % e(p) for p in parts)


def crumb(*parts):
    return '<span class="crumb">' + " › ".join("<b>%s</b>" % e(p) for p in parts) + "</span>"


def callout(kind, text):
    icon = {"warn": I_WARN, "danger": I_WARN, "good": I_CHECK, "": I_INFO}[kind]
    return '<div class="callout %s">%s<div>%s</div></div>' % (kind, ico(icon, 18), text)


def shot(fname, caption, folder="images/shots"):
    return ('<figure class="shot"><img loading="lazy" src="%s/%s" alt="%s"><figcaption>%s</figcaption></figure>'
            % (folder, fname, e(re.sub("<[^>]+>", "", caption)), caption))


def shots(*items):
    return '<div class="shot-grid">%s</div>' % "".join(shot(f, c) for f, c in items)


def steps(*items):
    return '<ol class="steps">%s</ol>' % "".join("<li>%s</li>" % i for i in items)


def section(sid, num, title, desc, body, teacher=False, last=False):
    cls = "section-block" + (" teacher-only" if teacher else "")
    st = ' style="margin-bottom: 1rem;"' if last else ""
    return ('<section id="%s" class="%s"%s>\n<div class="section-head">\n<span class="section-num">%s</span>\n'
            '<h2 class="section-title">%s</h2>\n<p class="section-desc">%s</p>\n</div>\n%s\n</section>\n'
            % (sid, cls, st, num, title, desc, body))


def table(head, rows):
    h = "".join("<th>%s</th>" % c for c in head)
    r = "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % c for c in row) for row in rows)
    return '<div class="table-container"><table class="ext-table"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (h, r)


def downloads(items):
    out = []
    for href, title, sub in items:
        out.append('<a href="%s" target="_blank" rel="noopener">%s<span>%s<small>%s</small></span></a>'
                   % (urllib.parse.quote(href, safe="/.-_()'"), ico(I_DL, 20), e(title), e(sub)))
    return '<div class="dl-row">%s</div>' % "".join(out)


def _base_css():
    s = BASE.read_text(encoding="utf8")
    a = s.index("<style>")
    b = s.index("</style>", a) + len("</style>")
    return s[a:b]


def _cover_css(c1, icon_path):
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="0.6" '
           'stroke-linecap="round" stroke-linejoin="round" opacity="0.6">%s</svg>' % (c1, icon_path))
    uri = urllib.parse.quote(svg, safe="/:")
    r, g, b = int(c1[1:3], 16), int(c1[3:5], 16), int(c1[5:7], 16)
    return """<style id="tat-cover-theme">
#splash.splash-overlay {
  background-color: #07090e !important;
  background-image: url("data:image/svg+xml,%s"),
    radial-gradient(circle at 78%% 30%%, rgba(%d,%d,%d, 0.40) 0%%, transparent 45%%),
    radial-gradient(circle at 12%% 88%%, rgba(%d,%d,%d, 0.2) 0%%, transparent 45%%),
    radial-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1.5px) !important;
  background-size: min(40vw, 520px) auto, 100%% 100%%, 100%% 100%%, 22px 22px !important;
  background-position: 92%% 50%%, center, center, center !important;
  background-repeat: no-repeat, no-repeat, no-repeat, repeat !important;
  background-attachment: scroll !important;
  border-bottom-color: rgba(%d,%d,%d, 0.4) !important;
  align-items: flex-start !important;
  padding-left: 6vw !important;
}
#splash.splash-overlay::before { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; background: linear-gradient(90deg, rgba(7,9,14,0.7) 0%%, rgba(7,9,14,0.2) 65%%, rgba(7,9,14,0.05) 100%%) !important; }
#splash .splash-content { text-align: left !important; max-width: 52vw !important; padding-left: 0 !important; }
@media (max-width: 768px) {
  #splash.splash-overlay { background-size: 80vw auto, 100%% 100%%, 100%% 100%%, 22px 22px !important; background-position: center 85%%, center, center, center !important; align-items: center !important; padding-left: 1rem !important; }
  #splash .splash-content { text-align: center !important; max-width: none !important; padding-left: 0.85rem !important; }
}
</style>""" % ((uri, r, g, b, r, g, b, r, g, b))


def build_page(L):
    """L: dict(n, title, cover_html, hero_badge, hero_title, hero_desc, color, icon, sections=[...], quiz=[...], chips=[(id,label)])"""
    c1 = L["color"]
    r, g, b = int(c1[1:3], 16), int(c1[3:5], 16), int(c1[5:7], 16)
    css = _base_css()
    chips = "".join('<a href="#%s" class="hero-chip%s">%s %s</a>' % (cid, " teacher-only" if t else "", ico(L["icon"], 16), e(lab))
                    for cid, lab, t in L["chips"])
    secs = "".join(L["sections"])
    quiz_sec = section("sec-quiz", L["quiz_num"], "Bilimingizni tekshiring: 10 ta savol",
                       "Variantni bosing: to'g'ri javob yashil, xato javob qizil rangda ko'rinadi. Pastda tushuntirish chiqadi.",
                       '<div id="quiz"></div><div class="quiz-score" id="quiz-score"></div>', last=True)
    quiz_js = "var QUIZ = %s;" % __import__("json").dumps(L["quiz"], ensure_ascii=False)
    title = "%d-Dars: %s — Tibbiyotda Axborot Texnologiyalari" % (L["n"], L["title"])
    page = """<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  {tz}
  {css}
  <style>:root {{ --folder: {c1}; }} .nav-logo-box {{ background: rgba({r},{g},{b},0.14); border-color: rgba({r},{g},{b},0.4); padding: 7px; }} {extra}</style>
  {cover_css}
</head>
<body>
  <div class="splash-overlay" id="splash" onclick="scrollToLesson()">
    <div class="splash-content">
      <h1 class="splash-title">{cover_title}</h1>
      <p class="splash-date" id="splash-date-text">Bugun</p>
    </div>
  </div>

  <header class="top-nav" id="lesson-start">
    <div class="container">
      <div class="nav-inner">
        <a href="../index.html" class="nav-brand" title="Bosh Mundarijaga qaytish">
          <div class="nav-logo-box">{icon20}</div>
          <div class="nav-title-block">
            <h1>{n}-Dars: {short}</h1>
            <p>Shahrisabz Tibbiyot Texnikumi • Hamshiralik ishi</p>
          </div>
        </a>
        <div class="nav-actions">
          <a href="../index.html" class="nav-btn">{back}<span>Mundarija</span></a>
          <a href="#sec-quiz" class="nav-btn nav-btn-primary"><span>Test</span>{fwd}</a>
        </div>
      </div>
    </div>
  </header>

  <div class="hero">
    <div class="container">
      <div class="hero-badge-row">
        <span class="hero-badge">{icon13} {badge}</span>
        <span class="hero-date" id="hero-live-date">Bugun</span>
      </div>
      <h1 class="hero-title">{hero_title}</h1>
      <p class="hero-desc">{hero_desc}</p>
      <div class="hero-quick-links">{chips}</div>
    </div>
  </div>

  <main>
    <div class="container">
{secs}
{quiz_sec}
    </div>
  </main>

  <div class="lb" id="lb"><img alt=""></div>

  <footer>
    <div class="container">
      <div class="footer-inner">
        <div><strong>Shahrisabz Tibbiyot Texnikumi</strong> — Tibbiyotda axborot texnologiyalari fani</div>
        <div><span>100% Offline rejim • {n}-Dars</span> • <a href="../index.html">Mundarija</a></div>
      </div>
    </div>
  </footer>

  <script>
{quiz_js}
{js}
  </script>
</body>
</html>
""".format(title=e(title), desc=e(L["desc"]), tz=TZ_SCRIPT, css=css, c1=c1, r=r, g=g, b=b, extra=EXTRA_CSS,
           cover_css=_cover_css(c1, L["icon"]), cover_title=L["cover"], icon20=ico(L["icon"], 20), n=L["n"], short=e(L["short"]),
           back=ico('<polyline points="15 18 9 12 15 6"/>', 15, 2.5), fwd=ico('<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>', 15, 2.5),
           icon13=ico(L["icon"], 13, 2.5), badge=e(L["badge"]), hero_title=L["hero_title"], hero_desc=L["hero_desc"],
           chips=chips, secs=secs, quiz_sec=quiz_sec, quiz_js=quiz_js, js=JS)
    # iOS qatlami: kun/tun rejimi, katta sarlavha, navigatsiya paneli (_build/ios)
    return inject(page, num="%d-dars" % L["n"], title=L["title"], back="../index.html", test="#sec-quiz")
