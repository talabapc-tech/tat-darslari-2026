/* TAT darslari: iOS qatlami (rejim, navigatsiya paneli, katta sarlavha, bo'limlar varag'i).
   Manba: _build/ios/ios.js. Sahifaga <head> ichida inline joylanadi; sozlama window.TAT_IOS dan olinadi. */
(function () {
  var C = window.TAT_IOS || {};
  var d = document.documentElement;
  var KEY = 'tat-ios-theme';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  d.setAttribute('data-ios', '');
  if (C.pal) d.setAttribute('data-ios-pal', C.pal);  // sahifaning eski palitrasi (masalan 'slate': --bg, --card, --text)
  /* "faqat test" rejimi: URL'da ?test yoki #test bo'lsa va sahifada C.test sozlamasi bo'lsa.
     C.test: test bo'limi tanlovchisi ('#sec-quiz') yoki true (butun sahifa test).
     C.testClick: avval bosiladigan tab tugmasi ('#tab-quiz-btn' yoki 'text:Bilimni sinash'). */
  var TEST = !!C.test && (/[?&]test(?:[=&]|$)/.test(location.search) || location.hash === '#test');
  var tReady = false, who = null, tStarted = false;
  if (TEST) { d.setAttribute('data-ios-test', ''); d.setAttribute('data-ios-gate', ''); }

  function mode() { try { return localStorage.getItem(KEY) || 'system'; } catch (e) { return 'system'; } }
  function resolved() { var m = mode(); return m === 'system' ? (mq && mq.matches ? 'dark' : 'light') : m; }
  function apply() {
    var t = resolved();
    d.setAttribute('data-theme', t);
    d.classList.toggle('dark', t === 'dark');
    d.classList.toggle('light', t === 'light');
    d.style.colorScheme = t;
    /* Next.js darslari (1-4) va 5-dars o'z kalitini o'qiydi: ular ham shu rejimga moslanadi */
    try { localStorage.setItem('tat-theme', t); localStorage.setItem('tat_theme', t); } catch (e) {}
    return t;
  }
  apply();
  /* boshqa skript (yoki Next.js/React qayta chizishi) data-theme, data-ios yoki nav'ni o'chirsa, qaytariladi */
  var built = false, pending = 0;
  function ensure() {
    pending = 0;
    if (!d.hasAttribute('data-ios')) d.setAttribute('data-ios', '');
    if (C.pal && !d.hasAttribute('data-ios-pal')) d.setAttribute('data-ios-pal', C.pal);
    if (TEST && !d.hasAttribute('data-ios-test')) d.setAttribute('data-ios-test', '');
    if (TEST && !(tReady && who) && !d.hasAttribute('data-ios-gate')) d.setAttribute('data-ios-gate', '');
    if (d.getAttribute('data-theme') !== resolved()) apply();
    if (built && document.body && !C.noNav && !document.getElementById('ios-nav')) {
      document.querySelectorAll('#ios-lcover, #ios-head, .ios-dim, .ios-menu, .ios-sheet').forEach(function (x) { x.remove(); });
      build();
    }
    /* React (1-4-darslar) sahifani qayta chizganda muqova yo'qolishi mumkin: qaytadan qo'yamiz */
    var nv = document.getElementById('ios-nav');
    if (built && nv && !TEST && !C.noCover && !document.getElementById('ios-lcover') && document.querySelector('#splash, .splash-overlay, #tat-topic-cover')) lessonCover(nv);
  }
  [600, 1500, 3000].forEach(function (t) { setTimeout(ensure, t); });
  function later() { if (!pending) pending = setTimeout(ensure, 30); }
  if (window.MutationObserver) {
    new MutationObserver(later).observe(d, { attributes: true, attributeFilter: ['data-theme', 'data-ios'], childList: true });
  }

  var SVG = {
    back: '<svg viewBox="0 0 13 21" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="11 2 2.5 10.5 11 19"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>',
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>',
    check: '<svg class="ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
  };

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- kunduzgi rejimda o'qilmay qoladigan qattiq ranglarni tuzatish ---------- */
  var KEEP = '#ios-lcover, #ios-cover, .page, .sheet, .ww-page, .sample-doc, .a4-demo, .fmt-paper, .sel-paper, svg, img, video, canvas, iframe, #ios-nav, #ios-head, .ios-sheet, .ios-menu, [data-ios-keep]';
  function rgba(s) {
    var m = s && s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function lum(c) {
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function bgLum(n) {
    while (n && n.nodeType === 1) {
      var st = getComputedStyle(n), c = rgba(st.backgroundColor);
      if (c && c.a >= 0.5) return lum(c);
      if (/gradient/.test(st.backgroundImage)) {  // gradientli tugma: ranglarning o'rtachasi
        var cols = st.backgroundImage.match(/rgba?\([^)]+\)/g) || [], sum = 0, cnt = 0;
        cols.forEach(function (x) { var q = rgba(x); if (q && q.a >= 0.5) { sum += lum(q); cnt++; } });
        if (cnt) return sum / cnt;
      }
      n = n.parentElement;
    }
    return 1;
  }
  function unfix() {
    document.querySelectorAll('[data-ios-fx]').forEach(function (n) {
      n.style.removeProperty('color'); n.style.removeProperty('background-color'); n.style.removeProperty('background-image');
      n.removeAttribute('data-ios-fx');
    });
  }
  function fix() {
    unfix();
    if (C.noFix || d.getAttribute('data-theme') !== 'light' || !document.body) return;  // noFix: sahifaning o'z kunduzgi rejimi bor
    var all = document.body.getElementsByTagName('*');
    var i, n, cs, c;
    for (i = 0; i < all.length; i++) {
      n = all[i];
      if (n.closest(KEEP)) continue;
      cs = getComputedStyle(n);
      c = rgba(cs.backgroundColor);
      var darkBg = c && c.a >= 0.5 && lum(c) < 0.03;
      var darkGrad = /gradient/.test(cs.backgroundImage) && /rgba?\((?:[0-2]?\d|3[0-2]),\s*(?:[0-2]?\d|3[0-2]),\s*(?:[0-3]?\d|4[0-2])(?:,\s*0?\.[5-9]\d*|,\s*1)?\)/.test(cs.backgroundImage);
      if (darkBg || darkGrad) {
        n.style.setProperty('background-color', 'var(--ios-card)', 'important');
        if (darkGrad) n.style.setProperty('background-image', 'none', 'important');
        n.setAttribute('data-ios-fx', '');
      }
    }
    for (i = 0; i < all.length; i++) {
      n = all[i];
      if (n.closest(KEEP)) continue;
      var txt = false;
      for (var k = 0; k < n.childNodes.length; k++) {
        if (n.childNodes[k].nodeType === 3 && /\S/.test(n.childNodes[k].nodeValue)) { txt = true; break; }
      }
      if (!txt && n.tagName !== 'INPUT' && n.tagName !== 'TEXTAREA' && n.tagName !== 'SELECT') continue;
      c = rgba(getComputedStyle(n).color);
      if (c && lum(c) > 0.62 && bgLum(n) > 0.55) {
        n.style.setProperty('color', 'var(--ios-label)', 'important');
        n.setAttribute('data-ios-fx', '');
      }
    }
  }

  function setMode(m) {
    try { if (m === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, m); } catch (e) {}
    apply(); paintToggle(); fix();
  }
  var tbTheme, menu, dim, sheet;
  function paintToggle() {
    if (!tbTheme) return;
    var m = mode();
    tbTheme.innerHTML = m === 'system' ? SVG.auto : (m === 'dark' ? SVG.moon : SVG.sun);
    if (menu) menu.querySelectorAll('button').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-m') === m); });
  }
  function closeAll() { [menu, sheet, dim].forEach(function (x) { if (x) x.classList.remove('on'); }); }

  function sections() {
    var out = [];
    document.querySelectorAll(C.sections || 'section[id], .section-block[id]').forEach(function (s) {
      if (s.offsetParent === null && getComputedStyle(s).position !== 'fixed') return;
      var h = s.querySelector(C.sectionTitle || '.section-title, h2');
      if (!h) return;
      out.push({ id: s.id, t: h.textContent.trim(), n: String(out.length + 1) });
    });
    return out;
  }

  function build() {
    if (document.getElementById('ios-nav') || C.noNav) { fix(); return; }
    var b = document.body;
    if (!built && window.MutationObserver) new MutationObserver(later).observe(b, { childList: true });
    built = true;
    var title = TEST ? testTitle() : (C.title || (document.title || '').split(/[—|]/)[0]);
    var cap = TEST ? (C.title || '') : C.num;  // test rejimida: katta sarlavha "N-dars testi", ustida mavzu
    var nav = el('nav', { id: 'ios-nav', 'aria-label': 'Navigatsiya' });
    nav.innerHTML = '<div class="ios-in"><div class="ios-left">' + (TEST ? '' : '<a class="ios-back" href="' + esc(C.back || '../index.html') + '">' + SVG.back +
      '<span>' + esc(C.backLabel || 'Mundarija') + '</span></a>') + '</div><div class="ios-mid">' + esc(title) + '</div><div class="ios-right"></div></div>';
    var right = nav.querySelector('.ios-right');
    var secs = TEST ? [] : sections();
    if (secs.length > 1) {
      var tbList = el('button', { 'class': 'ios-tb', type: 'button', title: "Bo'limlar", 'aria-label': "Bo'limlar" }, SVG.list);
      right.appendChild(tbList);
      sheet = el('div', { 'class': 'ios-sheet', role: 'dialog', 'aria-label': "Bo'limlar" });
      sheet.innerHTML = '<div class="gr"></div><div class="hd"><b>Bo\'limlar</b><button type="button">Tayyor</button></div><ul>' +
        secs.map(function (s) { return '<li><a href="#' + esc(s.id) + '"><small>' + esc(s.n) + '</small>' + esc(s.t) + '</a></li>'; }).join('') + '</ul>';
      sheet.querySelector('.hd button').addEventListener('click', closeAll);
      sheet.addEventListener('click', function (e) { if (e.target.closest('a')) closeAll(); });
      tbList.addEventListener('click', function () { dim.classList.add('on'); sheet.classList.add('on'); });
    }
    tbTheme = el('button', { 'class': 'ios-tb', type: 'button', title: 'Kun / tun rejimi', 'aria-label': 'Kun / tun rejimi' });
    right.appendChild(tbTheme);
    menu = el('div', { 'class': 'ios-menu', role: 'menu' });
    menu.innerHTML = [['system', 'Avtomatik', SVG.auto], ['light', 'Kunduzgi', SVG.sun], ['dark', 'Tungi', SVG.moon]].map(function (x) {
      return '<button type="button" role="menuitemradio" data-m="' + x[0] + '"><span style="display:flex;gap:10px;align-items:center">' + SVG.check + x[1] + '</span>' + x[2] + '</button>';
    }).join('');
    menu.addEventListener('click', function (e) { var t = e.target.closest('button'); if (t) { setMode(t.getAttribute('data-m')); closeAll(); } });
    tbTheme.addEventListener('click', function () { var on = !menu.classList.contains('on'); closeAll(); if (on) { menu.classList.add('on'); dim.classList.add('on'); } });
    dim = el('div', { 'class': 'ios-dim' });
    dim.addEventListener('click', closeAll);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

    // noHead: sahifaning o'z katta sarlavhasi bor (masalan Excel tarqatma paneli), iOS sarlavhasi qo'shilmaydi
    var head = C.noHead ? null : el('header', { id: 'ios-head' });
    if (head) head.innerHTML = (cap ? '<p class="ios-cap">' + esc(cap) + '</p>' : '') + '<h1>' + esc(title) + '</h1>';
    var anchor = C.after ? document.querySelector(C.after) : null, first = head || nav;
    if (anchor) { anchor.parentNode.insertBefore(first, anchor.nextSibling); if (head) anchor.parentNode.insertBefore(nav, head); }
    else { b.insertBefore(first, b.firstChild); if (head) b.insertBefore(nav, head); }
    [dim, menu, sheet].forEach(function (x) { if (x) b.appendChild(x); });
    paintToggle();
    if (!TEST && !C.noCover && document.querySelector('#splash, .splash-overlay, #tat-topic-cover')) lessonCover(nav);

    var h1 = head ? head.querySelector('h1') : (document.querySelector(C.titleEl || 'h1') || nav);
    function onScroll() { nav.classList.toggle('on', h1.getBoundingClientRect().bottom < 52); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    // katta sarlavhani sahifadagi birinchi bo'lim sarlavhasi bilan bir chiziqqa tekislash
    function align() {
      if (!head) return;
      var t = null, hs = document.querySelectorAll('main h2, section h2, .section h2, h2');
      for (var i = 0; i < hs.length; i++) { if (!hs[i].closest('#ios-head, #ios-nav, .ios-sheet, .ios-menu') && hs[i].offsetParent) { t = hs[i]; break; } }
      head.style.paddingLeft = head.style.paddingRight = '';
      if (!t) return;
      var d = t.getBoundingClientRect().left - h1.getBoundingClientRect().left;
      if (Math.abs(d) > 1 && Math.abs(d) < 40) {
        var p = parseFloat(getComputedStyle(head).paddingLeft) + d;
        if (p >= 8) head.style.paddingLeft = head.style.paddingRight = p + 'px';
      }
    }
    align();
    window.addEventListener('resize', align);
    window.addEventListener('load', align);
    if (TEST) testMode(head || nav);
    else testLink();
    fix();
  }

  /* ---------- "faqat test" rejimi ---------- */
  var WHO = 'tat-talaba', GROUPS = ['26-02', '26-03', '26-04', '26-05', '26-06'];
  function testTitle() {
    var n = C.testTitle || C.num || '';
    return /test/i.test(n) ? n : (n ? n + ' testi' : 'Test');
  }
  function openGate() {
    if (tReady && who) { d.removeAttribute('data-ios-gate'); fix(); }
  }
  function hideLinks() {  // test ichidagi "darsga / mundarijaga qaytish" havolalari
    document.querySelectorAll('a[href]').forEach(function (a) {
      if (a.closest('#ios-nav, #ios-head')) return;
      var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { return; }
      if (u.origin === location.origin && /(\.html?|\/)$/.test(u.pathname) && u.pathname !== location.pathname) a.setAttribute('data-ios-hid', '');
    });
  }
  function isolate() {  // test bo'limidan body'gacha har bosqichdagi qo'shni elementlarni yashirish
    var root = C.test === true ? null : document.querySelector(C.test || 'main > :first-child');
    for (var n = root; n && n !== document.body && n.parentElement; n = n.parentElement) {
      var kids = n.parentElement.children;
      for (var i = 0; i < kids.length; i++) {
        var s = kids[i];
        if (s === n || /^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT)$/.test(s.tagName) ||
            s.matches('#ios-cover, #ios-nav, #ios-head, .ios-dim, .ios-menu, .ios-sheet')) continue;
        s.setAttribute('data-ios-hid', '');
      }
    }
    if (root) root.setAttribute('data-ios-testroot', '');
    hideLinks();
    tReady = true;
    openGate();
  }
  /* ---------- dars ichidagi test o'rniga alohida test sahifasiga havola ---------- */
  function testCard() {
    var href = C.testPage || (location.pathname + '?test');
    return el('div', { 'class': 'ios-testlink' },
      '<div><strong>Test alohida sahifada</strong><span>Savollar yangi sahifada ochiladi.</span></div>' +
      '<a href="' + esc(href) + '">Testni boshlash<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg></a>');
  }
  var tabWatch = false;
  function testLink() {
    if (C.testClick) { watchTab(); return; }  // Next.js darslari (1-4): test alohida tab
    var sel = C.testBox || (typeof C.test === 'string' ? C.test : null);
    var box = sel && document.querySelector(sel);
    if (!box || box.hasAttribute('data-ios-tl')) return;
    box.setAttribute('data-ios-tl', '');
    box.appendChild(testCard());
  }
  function watchTab() {
    function sync() {
      var btn = tabBtn(), main = document.querySelector('main');
      if (!btn || !main) return;
      var on = btn.classList.contains('text-white'), card = main.querySelector(':scope > .ios-testlink');
      if (on) {
        if (!main.hasAttribute('data-ios-tl')) main.setAttribute('data-ios-tl', '');
        if (!card) main.appendChild(testCard());
      } else {
        if (main.hasAttribute('data-ios-tl')) main.removeAttribute('data-ios-tl');
        if (card) card.remove();
      }
    }
    if (!tabWatch && window.MutationObserver) {
      tabWatch = true;
      new MutationObserver(sync).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    }
    sync();
  }

  function tabBtn() {
    var c = C.testClick;
    if (c.indexOf('text:') !== 0) return document.querySelector(c);
    var t = c.slice(5), bs = document.querySelectorAll('button, [role="tab"], a');
    for (var i = 0; i < bs.length; i++) if (bs[i].textContent.indexOf(t) >= 0 && !bs[i].closest('#ios-nav, #ios-head')) return bs[i];
    return null;
  }
  var tFirst = null;
  function openTab(tries) {  // Next.js darslari (1-4): test tabi bosiladi; gidratsiya tugaguncha bir necha marta qayta bosiladi
    var sel = C.test || 'main > :first-child', root = document.querySelector(sel), btn = tabBtn();
    if (tFirst === null) tFirst = root ? root.textContent.slice(0, 300) : '';
    if (btn) btn.click();  // tabni qayta bosish zararsiz
    setTimeout(function () {
      var now = document.querySelector(sel);
      var moved = btn && now && now.textContent.slice(0, 300) !== tFirst;
      if (moved && tries >= 3) { window.scrollTo(0, 0); isolate(); }
      else if (tries < 30) openTab(tries + 1);
      else isolate();
    }, 300);
  }
  function showWho(head) {
    var old = document.getElementById('ios-who'); if (old) old.remove();
    var dt = new Date(), p = function (x) { return (x < 10 ? '0' : '') + x; };
    var w = el('p', { id: 'ios-who' }, '<b>' + esc(who.ism) + '</b><span>' + esc(who.guruh) + '-guruh</span><span>' +
      p(dt.getDate()) + '.' + p(dt.getMonth() + 1) + '.' + dt.getFullYear() + ' ' + p(dt.getHours()) + ':' + p(dt.getMinutes()) + '</span>');
    head.appendChild(w);
  }
  function lessonColor() {
    if (C.color) return C.color;
    var m = String(C.num || '').match(/^(\d+)/);
    return (m && COLORS[+m[1]]) || ['#38bdf8', '#0369a1'];
  }
  function today() { var dt = new Date(); return dt.getDate() + '-' + OY[dt.getMonth()] + ', ' + dt.getFullYear() + '-yil'; }
  /* har dars mavzusining katta belgisi (chiziqli, lucide uslubida, viewBox 24) */
  var ICONS = {
    1: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>',
    2: '<rect x="14" y="14" width="4" height="6" rx="2"/><rect x="6" y="4" width="4" height="6" rx="2"/><path d="M6 20h4M14 10h4M6 14h2v6M14 4h2v6"/>',
    3: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    4: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M7 16h10"/>',
    5: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    6: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
    7: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><path d="M12 10v6M9 13h6"/>',
    8: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    9: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    10: '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"/>',
    11: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    12: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    13: '<path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/>',
    14: '<path d="M18 7V4H6l6 8-6 8h12v-3"/>',
    15: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17c2 0 2.8-1 2.8-2.8V10c0-2 1-3.3 3.2-3M9 11.2h5.7"/>',
    16: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    17: '<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>',
    18: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
    19: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    20: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10"/>',
    21: '<path d="M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5"/>',
    22: '<path d="M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5M8 12V9M12 12V7M16 12v-2"/>',
    23: '<path d="M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5"/><path d="m10 6.5 4 2.5-4 2.5z"/>',
    24: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    25: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
    office: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><circle cx="17.5" cy="17.5" r="3.5"/>'
  };
  /* dars boshidagi katta mavzu ekrani: eski #splash / #tat-topic-cover o'rniga.
     Qorong'i fon, chapda katta mavzu, sana va "Darsni boshlash"; o'ngda mavzuning katta belgisi.
     Nuqtali naqsh har darsda boshqacha: 8 xil naqsh, oraliq va yo'nalish dars raqamidan olinadi. */
  function lessonCover(nav) {
    var col = lessonColor(), m = String(C.num || '').match(/^(\d+)/), n = m ? +m[1] : 0;
    var icon = ICONS[C.icon] || ICONS[n] || '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>';
    var gap = 14 + (n * 7) % 16, ang = (n * 37) % 180;
    var cv = el('section', { id: 'ios-lcover', 'class': 'ios-pat-' + (n % 8), 'aria-label': 'Dars mavzusi',
      style: '--tc:' + col[0] + ';--tc2:' + col[1] + ';--g:' + gap + 'px;--ang:' + ang + 'deg' });
    cv.innerHTML = '<svg class="ios-lc-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icon + '</svg>' +
      '<div class="ios-lc-in"><h2>' + esc(C.title || document.title) + '</h2><p class="ios-lc-date">' + today() + '</p>' +
      '<button type="button" class="ios-lc-go">Darsni boshlash<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg></button></div>';
    cv.querySelector('.ios-lc-go').addEventListener('click', function () { window.scrollTo({ top: cv.offsetTop + cv.offsetHeight, behavior: 'smooth' }); });
    nav.parentNode.insertBefore(cv, nav);
  }

  /* dars kartasining ranglari (mundarija bilan bir xil): muqovaning chap paneli */
  var COLORS = { 1: ['#38bdf8', '#2563eb'], 2: ['#c084fc', '#7c3aed'], 3: ['#34d399', '#0d9488'], 4: ['#22d3ee', '#0284c7'],
    5: ['#fb923c', '#ea580c'], 6: ['#818cf8', '#4f46e5'], 7: ['#fbbf24', '#d97706'], 8: ['#f472b6', '#db2777'],
    9: ['#2dd4bf', '#0f766e'], 10: ['#38bdf8', '#0284c7'], 11: ['#a3e635', '#4d7c0f'], 12: ['#4ade80', '#107c41'],
    13: ['#2dd4bf', '#0f766e'], 14: ['#a3e635', '#4d7c0f'], 15: ['#facc15', '#a16207'], 16: ['#fb923c', '#c2410c'],
    17: ['#38bdf8', '#0369a1'], 18: ['#f472b6', '#be185d'], 19: ['#38bdf8', '#0369a1'], 20: ['#34d399', '#047857'],
    21: ['#fb923c', '#c2410c'], 22: ['#fb923c', '#c2410c'], 23: ['#fb923c', '#c2410c'], 24: ['#60a5fa', '#1d4ed8'],
    25: ['#a78bfa', '#6d28d9'] };
  var OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  function testMode(head) {
    if (who) { showWho(head); return; }  // nav qayta qurilganda
    if (document.getElementById('ios-cover')) return;
    var saved = {}; try { saved = JSON.parse(localStorage.getItem(WHO) || '{}') || {}; } catch (e) {}
    var m = String(C.num || '').match(/^(\d+)/), col = (m && COLORS[+m[1]]) || ['#38bdf8', '#0369a1'], dt = new Date();
    /* "Ikki qism" muqovasi: chapda dars rangida katta mavzu, o'ngda ism va guruh formasi */
    var cv = el('div', { id: 'ios-cover', role: 'dialog', 'aria-label': 'Testga kirish', style: '--tc:' + col[0] + ';--tc2:' + col[1] });
    cv.innerHTML = '<div class="ios-cv-l"><p class="ios-cv-cap">' + esc(testTitle()) + '</p><h2>' + esc(C.title || testTitle()) + '</h2>' +
      '<p class="ios-cv-date">' + dt.getDate() + '-' + OY[dt.getMonth()] + ', ' + dt.getFullYear() + '-yil</p></div>' +
      '<div class="ios-cv-r"><h3>Testga kirish</h3><p>Ism-familiya va guruhingizni yozing. Ular natija bilan birga ko‘rinib turadi.</p></div>';
    var f = el('form', { id: 'ios-who-form', autocomplete: 'on' });
    /* sahifaning o'z ro'yxatdan o'tish shakli bo'lsa (5, 7, 10-dars testlari), ism faqat shu yerda so'raladi va o'sha shaklga o'tkaziladi */
    var own = document.getElementById('inp-lastname'), ownG = document.getElementById('inp-group'), ownPc = document.getElementById('inp-pc');
    var field = function (label, html) { return '<label><span>' + label + '</span>' + html + '</label>'; };
    f.innerHTML = (own
        ? field('Familiya', '<input name="fam" required minlength="2" maxlength="40" autocomplete="family-name" placeholder="Masalan: Valiyev">') +
          field('Ism', '<input name="first" required minlength="2" maxlength="40" autocomplete="given-name" placeholder="Masalan: Ali">')
        : field('Ism va familiya', '<input name="ism" required minlength="3" maxlength="60" autocomplete="name" placeholder="Masalan: Aliyev Vali">')) +
      (own && ownG
        ? field('Guruh', '<select name="guruh" required>' + ownG.innerHTML + '</select>')
        : field('Guruh', '<input name="guruh" required maxlength="12" list="ios-guruhlar" autocomplete="off" placeholder="Masalan: 26-02">') +
          '<datalist id="ios-guruhlar">' + GROUPS.map(function (g) { return '<option value="' + g + '">'; }).join('') + '</datalist>') +
      (own && ownPc ? field('Kompyuter raqami', '<input name="pc" type="number" required min="1" max="99" step="1" placeholder="Masalan: 7">') : '') +
      '<button type="submit">Testni boshlash</button>';
    if (own) {
      var parts = String(saved.ism || '').split(' ');
      f.elements.fam.value = saved.fam || parts[0] || '';
      f.elements.first.value = saved.first || parts.slice(1).join(' ');
      if (ownPc) f.elements.pc.value = saved.pc || '';
      if (ownG) {
        var opt = Array.prototype.filter.call(f.elements.guruh.options, function (o) { return o.value && saved.guruh && (o.value === saved.guruh || o.value.slice(-saved.guruh.length) === saved.guruh); })[0];
        f.elements.guruh.value = opt ? opt.value : '';
      } else f.elements.guruh.value = saved.guruh || '';
    } else {
      f.elements.ism.value = saved.ism || '';
      f.elements.guruh.value = saved.guruh || '';
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = function (n) { return f.elements[n] ? f.elements[n].value.trim().replace(/\s+/g, ' ') : ''; };
      var g = val('guruh'), fam = val('fam'), first = val('first'), ism = own ? (fam + ' ' + first).trim() : val('ism');
      if (ism.length < 3 || !g || (own && (!fam || !first))) return;
      who = own ? { ism: ism, guruh: g, fam: fam, first: first, pc: val('pc') } : { ism: ism, guruh: g };
      try { localStorage.setItem(WHO, JSON.stringify(who)); } catch (er) {}
      cv.remove();
      showWho(document.getElementById('ios-head') || head);
      window.scrollTo(0, 0);
      openGate();
      if (own && own.form) {  // sahifaning o'z shaklini to'ldirib, testni darhol boshlaymiz
        var put = function (x, v) { if (x) { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } };
        put(own, fam); put(document.getElementById('inp-firstname'), first); put(ownG, g); put(ownPc, val('pc'));
        if (own.form.requestSubmit) own.form.requestSubmit(); else own.form.querySelector('[type="submit"]').click();
      }
    });
    cv.querySelector('.ios-cv-r').appendChild(f);
    document.body.appendChild(cv);
    if (tStarted) return;
    tStarted = true;
    if (C.test === true) { hideLinks(); tReady = true; }
    else if (C.testClick) { if (document.readyState === 'complete') openTab(0); else window.addEventListener('load', function () { openTab(0); }); }
    else isolate();
  }

  if (mq) {
    var onSys = function () { if (mode() === 'system') { apply(); paintToggle(); fix(); } };
    if (mq.addEventListener) mq.addEventListener('change', onSys); else if (mq.addListener) mq.addListener(onSys);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('load', function () { fix(); });
  window.TAT_IOS_FIX = fix;

  /* ---------- emoji va belgilar o'rniga SVG ---------- */
  /* React sahifalari buzilmasligi uchun asl matn tuguni joyida qoladi: SVG va qolgan matn uning yoniga qo'yiladi */
  (function () {
    var P = {
      down: '<path d="M5 8h14l-7 10z"/>', up: '<path d="M5 17h14L12 6z"/>', right: '<path d="M7 4.5v15l12-7.5z"/>', left: '<path d="M17 4.5v15L5 12z"/>',
      x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l5 5L19 7"/>',
      okc: '<circle cx="12" cy="12" r="9.5"/><path d="M7.5 12.5l3 3 6-6.5"/>', noc: '<circle cx="12" cy="12" r="9.5"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/>',
      warn: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
      full: '<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
      kbd: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12.5h.01M10 12.5h.01M14 12.5h.01M18 12.5h.01M7 16h10"/>',
      cut: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
      dot: '<circle cx="12" cy="12" r="6"/>', ring: '<circle cx="12" cy="12" r="7"/>',
      sq: '<rect x="4" y="4" width="16" height="16" rx="2"/>', sqin: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>',
      grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
      rows: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18"/>', cols: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18"/>',
      save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
      spark: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/>',
      zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>', enter: '<path d="m9 10-5 5 5 5"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/>',
      bksp: '<path d="M21 5H9l-7 7 7 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1zM18 9l-6 6M12 9l6 6"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
      file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
      adown: '<path d="M12 5v14M5 12l7 7 7-7"/>', aright: '<path d="M5 12h14M12 5l7 7-7 7"/>',
      target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
      pen: '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>', penline: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
      flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
      tag: '<path d="M12 2H2v10l9.3 9.3a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><path d="M7 7h.01"/>',
      link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
      letter: '<path d="M4 20 12 4l8 16M7 14h10"/>', mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
      palette: '<path d="M12 2a10 10 0 0 0 0 20c.9 0 1.6-.8 1.6-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1a1.6 1.6 0 0 1 1.6-1.6h2c3 0 5.6-2.5 5.6-5.5C22 6 17.5 2 12 2z"/><path d="M7.5 10.5h.01M11 7h.01M16 7.5h.01M7 14.5h.01"/>',
      pin: '<path d="M12 17v5M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V17h14v-1.8a2 2 0 0 0-1.1-1.7l-1.8-.9a2 2 0 0 1-1.1-1.8V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1z"/>',
      trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>', pie: '<path d="M21.2 15.9A10 10 0 1 1 8 2.8"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
      cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/>'
    };
    var MAP = { '▼': 'down!', '▲': 'up!', '▶': 'right!', '◀': 'left!', '▸': 'right!', '✕': 'x', '✗': 'x', '✓': 'check',
      '✅': 'okc#34c759', '❌': 'noc#ff3b30', '⚠': 'warn#ff9500', '⛶': 'full', '🔍': 'search', '⌨': 'kbd', '✂': 'cut',
      '●': 'dot!', '○': 'ring', '⚪': 'ring', '▢': 'sq', '☐': 'sq', '▣': 'sqin', '▦': 'grid', '▤': 'rows', '▥': 'cols',
      '💾': 'save', '✨': 'spark', '⚡': 'zap', '⏎': 'enter', '⌫': 'bksp', '📗': 'book', '📄': 'file',
      '⬇': 'adown', '➡': 'aright', '🎯': 'target', '✎': 'pen', '✍': 'penline', '⚑': 'flag', '🏷': 'tag',
      '🔗': 'link', '🅰': 'letter', '🖱': 'mouse', '⚙': 'gear', '🎨': 'palette', '📌': 'pin',
      '📈': 'trend', '🥧': 'pie', '☁': 'cloud' };
    var RE = new RegExp('(' + Object.keys(MAP).join('|') + ')\\uFE0F?');
    var SKIP = 'svg, style, script, textarea, select, option, title, [contenteditable="true"], [data-ios-noem]';
    var tpl = document.createElement('template');
    function icon(ch) {
      var m = MAP[ch].match(/^([a-z]+)(!?)(#\w+)?$/);
      tpl.innerHTML = '<svg class="ios-em" viewBox="0 0 24 24" fill="' + (m[2] ? 'currentColor' : 'none') + '" stroke="' + (m[3] || 'currentColor') +
        '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[m[1]] + '</svg>';
      return tpl.content.firstChild;
    }
    function drop(t) { if (t.__ex) { t.__ex.forEach(function (x) { if (x.parentNode) x.parentNode.removeChild(x); }); t.__ex = null; } }
    function swap(t) {
      var par = t.parentNode;
      if (!par || par.nodeType !== 1 || t.__own || t.__ex || !RE.test(t.nodeValue) || par.closest(SKIP)) return;
      var parts = t.nodeValue.split(new RegExp(RE.source, 'g')), flex = /flex|grid/.test(getComputedStyle(par).display), ex = [], i;
      for (i = 1; i < parts.length; i += 2) {
        var s = icon(parts[i]);
        if (flex && /\s$/.test(parts[i - 1])) s.style.marginLeft = '0.3em';
        if (flex && /^\s/.test(parts[i + 1])) s.style.marginRight = '0.3em';
        ex.push(s);
        if (parts[i + 1]) { var tx = document.createTextNode(parts[i + 1]); tx.__own = true; ex.push(tx); }
      }
      var ref = t.nextSibling;
      ex.forEach(function (x) { par.insertBefore(x, ref); });
      t.__v = parts[0]; t.__ex = ex; t.nodeValue = parts[0];
    }
    function walk(n) {
      if (n.nodeType === 3) { swap(n); return; }
      if (n.nodeType !== 1 || n.closest(SKIP)) return;
      var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), all = [], x;
      while ((x = w.nextNode())) all.push(x);
      all.forEach(swap);
    }
    function start() {
      if (!document.body) return;
      walk(document.body);
      if (!window.MutationObserver) return;
      new MutationObserver(function (list) {
        list.forEach(function (m) {
          if (m.type === 'characterData') {
            var t = m.target;
            if (t.__ex) { if (t.nodeValue === t.__v) return; drop(t); }
            if (!t.__own) swap(t);
            return;
          }
          Array.prototype.forEach.call(m.removedNodes, function (r) { if (r.nodeType === 3 && !r.parentNode) drop(r); });
          Array.prototype.forEach.call(m.addedNodes, function (a) { if (a.isConnected) walk(a); });
        });
      }).observe(document.body, { subtree: true, childList: true, characterData: true });
    }
    /* Next.js sahifalarida (1-4-darslar) React ulanib bo'lgandan keyin */
    if (document.querySelector('script[src*="_next/"]')) window.addEventListener('load', function () { setTimeout(start, 500); });
    else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  })();

  /* ---------- o'qilmaydigan ranglarni tuzatish (ikkala rejimda) ----------
     Matn fonidan ajralmasa (kontrast < 2.8), tusi saqlanib to'qroq yoki ochroq qilinadi. Dinamik o'zgarishlar ham tekshiriladi. */
  (function () {
    var cx, cache = {}, queue = [], timer = 0;
    function parse(s) {
      if (cache[s]) return cache[s];
      if (!cx) cx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      cx.clearRect(0, 0, 1, 1); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1);
      var p = cx.getImageData(0, 0, 1, 1).data;
      return (cache[s] = { r: p[0], g: p[1], b: p[2], a: p[3] / 255 });
    }
    function over(a, b) { return { r: a.r * a.a + b.r * (1 - a.a), g: a.g * a.a + b.g * (1 - a.a), b: a.b * a.a + b.b * (1 - a.a), a: 1 }; }
    function light(c) {
      function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
      return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
    }
    function contrast(a, b) { var x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    function backOf(n) {
      var stack = [];
      while (n && n.nodeType === 1) {
        var cs = getComputedStyle(n), g = cs.backgroundImage;
        if (/url\(/.test(g)) return null;
        if (/gradient/.test(g)) {
          var cols = (g.match(/(rgba?|color|oklch|oklab)\([^()]*\)/g) || []).map(parse).filter(function (c) { return c.a > 0.5; });
          if (cols.length) {
            var avg = { r: 0, g: 0, b: 0, a: 1 };
            cols.forEach(function (c) { avg.r += c.r / cols.length; avg.g += c.g / cols.length; avg.b += c.b / cols.length; });
            stack.push(avg); break;
          }
        }
        var bg = parse(cs.backgroundColor);
        if (bg.a > 0) { stack.push(bg); if (bg.a >= 0.99) break; }
        n = n.parentElement;
      }
      var acc = d.getAttribute('data-theme') === 'dark' ? { r: 0, g: 0, b: 0, a: 1 } : { r: 255, g: 255, b: 255, a: 1 };
      for (var i = stack.length - 1; i >= 0; i--) acc = over(stack[i], acc);
      return acc;
    }
    function shade(fg, bg) {
      var to = light(bg) > 0.3 ? 0 : 255, c = fg, i;
      for (i = 1; i <= 20; i++) {
        var k = i / 20;
        c = { r: fg.r + (to - fg.r) * k, g: fg.g + (to - fg.g) * k, b: fg.b + (to - fg.b) * k };
        if (contrast(c, bg) >= 4.5) break;
      }
      return 'rgb(' + Math.round(c.r) + ',' + Math.round(c.g) + ',' + Math.round(c.b) + ')';
    }
    function restore(e) {
      if (!e.__lc) return;
      if (e.__lc[0]) e.style.setProperty('color', e.__lc[0], e.__lc[1]); else e.style.removeProperty('color');
      e.style.removeProperty('-webkit-text-fill-color');
      e.__lc = null;
    }
    function check(e) {
      var field = /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName);
      if (field && /checkbox|radio|range|color|file|hidden/.test(e.type)) return;
      if (!field) {
        var has = false, k;
        for (k = 0; k < e.childNodes.length; k++) if (e.childNodes[k].nodeType === 3 && /[A-Za-z0-9À-ӿ]/.test(e.childNodes[k].nodeValue)) { has = true; break; }
        if (!has) return;
      }
      if (e.closest('svg, #ios-lcover, #ios-cover, script, style, noscript, button:disabled')) return;
      var cs = getComputedStyle(e);
      if (cs.webkitTextFillColor && parse(cs.webkitTextFillColor).a === 0) return;  // gradientli matn
      var bg = backOf(e);
      if (!bg) return;
      var fg = over(parse(cs.color), bg), ratio = contrast(fg, bg);
      if (ratio >= 2.8) return;
      var sat = Math.max(bg.r, bg.g, bg.b) - Math.min(bg.r, bg.g, bg.b);
      if (ratio >= 2.2 && light(fg) > 0.85 && sat > 80) return;  // rangli tugmadagi oq yozuv
      e.__lc = [e.style.getPropertyValue('color'), e.style.getPropertyPriority('color')];
      var col = shade(fg, bg);
      e.style.setProperty('color', col, 'important');
      if (field) e.style.setProperty('-webkit-text-fill-color', col, 'important');
    }
    function pass(root) {
      if (!root || !root.isConnected) return;
      var all = [root].concat(Array.prototype.slice.call(root.getElementsByTagName('*')));
      all.forEach(restore);
      all.forEach(check);
    }
    function flush() {
      timer = 0;
      var q = queue; queue = [];
      if (q.indexOf(document.body) >= 0 || q.length > 40) { pass(document.body); return; }
      q.forEach(pass);
    }
    function later(n) { if (queue.indexOf(n) < 0) queue.push(n); if (!timer) timer = setTimeout(flush, 250); }
    function start() {
      if (!document.body) return;
      pass(document.body);
      if (!window.MutationObserver) return;
      new MutationObserver(function (list) { list.forEach(function (m) { if (m.target.nodeType === 1) later(m.target); }); })
        .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'disabled'] });
      new MutationObserver(function () { setTimeout(function () { pass(document.body); }, 350); }).observe(d, { attributes: true, attributeFilter: ['data-theme'] });
    }
    window.addEventListener('load', function () { setTimeout(start, 500); setTimeout(function () { pass(document.body); }, 1800); });
  })();
})();
