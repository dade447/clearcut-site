/* ClearCut Web — interactions and motion.
   Everything works without GSAP (content is complete at rest); motion layers on top
   when GSAP is present and the visitor hasn't asked for reduced motion. */
(function () {
  'use strict';

  var d = document, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  if (!hasGSAP) root.classList.add('reduced');
  var reduced = root.classList.contains('reduced');
  var motion = hasGSAP && !reduced;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var WA = '27694890725';
  var smoother = null, recheckCursor = function () {};

  var currentYear = String(new Date().getFullYear());
  $$('.js-year, #year').forEach(function (el) { el.textContent = currentYear; });
  var spaced = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
  var commas = function (n) { return Math.round(n).toLocaleString('en-GB'); };
  var pad = function (n, l) { n = String(n); while (n.length < (l || 2)) n = '0' + n; return n; };

  if (motion) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.DrawSVGPlugin) gsap.registerPlugin(DrawSVGPlugin);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    if (window.ScrollSmoother) gsap.registerPlugin(ScrollSmoother);
    if (fine && window.ScrollSmoother) {
      smoother = ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 0.85, effects: true, smoothTouch: false });
      root.classList.add('has-smooth');
    }
  }

  /* ------------------------------------------------------------------
     Typing helper
     ------------------------------------------------------------------ */
  function typeInto(el, text, animate) {
    if (!el) return;
    clearInterval(el._t);
    if (!animate || !motion) { el.textContent = text; return; }
    var i = 0; el.textContent = '';
    el._t = setInterval(function () { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(el._t); }, 34);
  }

  /* ------------------------------------------------------------------
     Anchor navigation (works with or without smooth scrolling)
     ------------------------------------------------------------------ */
  var selectTradeFromLink = function () {};
  function goTo(hash) {
    var el = hash === '#top' ? d.body : d.querySelector(hash);
    if (!el) return;
    if (smoother) smoother.scrollTo(hash === '#top' ? 0 : el, true, 'top top');
    else if (hash === '#top') window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h.length < 2) return;
    if (a.dataset.plan) { var sel = $('#qPlan'); if (sel) sel.value = a.dataset.plan; }
    if (a.dataset.trade) selectTradeFromLink(a.dataset.trade);
    e.preventDefault();
    if (!menu.hidden) setMenu(false, false);
    goTo(h);
    if (h === '#contact') setTimeout(function () { var n = $('#qName'); if (n) n.focus({ preventScroll: true }); }, 900);
  });

  /* ------------------------------------------------------------------
     Menu (drawing register)
     ------------------------------------------------------------------ */
  var menuBtn = $('#menuBtn'), menu = $('#menu'), tb = $('.tb');
  function setMenu(open, restoreFocus) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('.nav__menu-label').textContent = open ? 'Close' : 'Menu';
    menu.hidden = !open;
    d.body.style.overflow = open ? 'hidden' : '';
    if (smoother) smoother.paused(open);
    tb.classList.toggle('is-away', open);
    if (open && motion) gsap.fromTo($$('.menu__list li', menu), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, stagger: .045, ease: 'expo.out' });
    if (open) { var first = $('a', menu); if (first) first.focus(); }
    else if (restoreFocus) { menuBtn.focus(); }
  }
  menuBtn.addEventListener('click', function () {
    var willOpen = menuBtn.getAttribute('aria-expanded') !== 'true';
    setMenu(willOpen, !willOpen);
  });
  d.addEventListener('keydown', function (e) {
    if (menu.hidden) return;
    if (e.key === 'Escape') { setMenu(false, true); return; }
    if (e.key === 'Tab') {
      var focusables = [menuBtn].concat($$('a[href], button:not([disabled])', menu));
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ------------------------------------------------------------------
     Buttons: fill grows from where the pointer enters
     ------------------------------------------------------------------ */
  $$('.btn').forEach(function (b) {
    function at(e) { var r = b.getBoundingClientRect(); b.style.setProperty('--x', ((e.clientX - r.left) / r.width * 100) + '%'); b.style.setProperty('--y', ((e.clientY - r.top) / r.height * 100) + '%'); }
    b.addEventListener('pointerenter', at); b.addEventListener('pointerleave', at);
  });

  /* ------------------------------------------------------------------
     Accordion
     ------------------------------------------------------------------ */
  $$('.acc__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.closest('.acc').classList.toggle('is-open', open);
      if (hasGSAP) setTimeout(function () { ScrollTrigger.refresh(); }, 650);
    });
  });

  /* ------------------------------------------------------------------
     Quotation: monthly vs annual (2 months free)
     ------------------------------------------------------------------ */
  var toggle = $('.toggle'), billingMode = 'mo';
  function setMode(mode) {
    billingMode = mode;
    $$('.toggle__btn', toggle).forEach(function (b) { var on = b.dataset.mode === mode; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    toggle.classList.toggle('is-yr', mode === 'yr');
    $$('.plan').forEach(function (plan) {
      var amt = $('.plan__amt', plan), to = +amt.dataset[mode];
      $('.plan__per', plan).textContent = mode === 'yr' ? '/yr' : '/mo';
      var setup = $('.plan__setup', plan); setup.textContent = setup.dataset[mode];
      if (motion) {
        var o = { v: +amt.textContent.replace(/\D/g, '') || 0 };
        gsap.to(o, { v: to, duration: 1, ease: 'expo.out', onUpdate: function () { amt.textContent = commas(o.v); } });
        gsap.fromTo(amt, { yPercent: mode === 'yr' ? 40 : -40, opacity: .2 }, { yPercent: 0, opacity: 1, duration: .7, ease: 'expo.out' });
      } else amt.textContent = commas(to);
    });
  }
  $$('.toggle__btn', toggle).forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });

  /* ------------------------------------------------------------------
     Quote form -> WhatsApp
     ------------------------------------------------------------------ */
  var form = $('#quoteForm'), err = $('#qErr');
  $$('#qName, #qPhone').forEach(function (input) {
    input.addEventListener('input', function () {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#qName').value.trim(), biz = $('#qBiz').value.trim(), phone = $('#qPhone').value.trim();
    var trade = (form.querySelector('input[name="trade"]:checked') || {}).value || '';
    var plan = $('#qPlan').value;
    $$('input', form).forEach(function (i) { i.classList.remove('is-invalid'); i.removeAttribute('aria-invalid'); });
    var missing = [];
    if (!name) { missing.push('your name'); $('#qName').classList.add('is-invalid'); $('#qName').setAttribute('aria-invalid', 'true'); }
    if (phone.replace(/\D/g, '').length < 9) { missing.push('a phone number we can reach you on'); $('#qPhone').classList.add('is-invalid'); $('#qPhone').setAttribute('aria-invalid', 'true'); }
    if (missing.length) { err.textContent = 'Please add ' + missing.join(' and ') + '.'; form.querySelector('.is-invalid').focus(); return; }
    err.textContent = '';
    var lines = ["Hi ClearCut Web! I'd like a free website quote.", '', 'Name: ' + name];
    if (biz) lines.push('Business: ' + biz);
    if (trade) lines.push('Trade: ' + trade);
    lines.push('Phone: ' + phone, 'Plan: ' + plan);
    if (billingMode === 'yr') lines.push('Billing: Annual (2 months free)');
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    var btn = form.querySelector('button[type="submit"]'), label = $('.btn__text', btn);
    btn.classList.add('is-sent'); label.textContent = 'Opening WhatsApp…';
    var w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
    setTimeout(function () { btn.classList.remove('is-sent'); label.textContent = 'Send on WhatsApp'; }, 3500);
  });

  /* ------------------------------------------------------------------
     Trades: technical drawings
     ------------------------------------------------------------------ */
  var tabs = $$('.trade-tab'), dsvg = $('.drawing__svg'), dpanel = $('#trade-panel');
  var userPicked = false, drawnOnce = false, currentTrade = 'fencing';
  function showTrade(key, animate) {
    if (!window.CCDrawings) return;
    var r = window.CCDrawings.render(key);
    dsvg.innerHTML = r.svg;
    dsvg.setAttribute('aria-label', 'Technical drawing: ' + r.label);
    $('.db-id').textContent = r.id; $('.db-title').textContent = r.title; $('.db-scale').textContent = r.scale;
    $('.trade-pages').textContent = r.info.pages;
    typeInto($('.trade-q'), r.info.q, animate);
    tabs.forEach(function (t) { var on = t.dataset.trade === key; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    dpanel.setAttribute('aria-labelledby', 'tab-' + key);
    currentTrade = key;
    if (animate && motion && window.DrawSVGPlugin) {
      gsap.fromTo($$('.dw', dsvg), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.3, ease: 'power2.inOut', stagger: { amount: 1 } });
      gsap.fromTo($$('.df', dsvg), { opacity: 0 }, { opacity: 1, duration: .6, delay: .8, stagger: { amount: .6 } });
      gsap.fromTo('.drawing__block b', { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, stagger: .07, ease: 'expo.out' });
    }
  }
  selectTradeFromLink = function (key) {
    if (!window.CCDrawings || window.CCDrawings.keys.indexOf(key) === -1) return;
    userPicked = true;
    showTrade(key, true);
    var tab = $('#tab-' + key);
    if (tab && tab.parentNode && window.innerWidth < 1000) tab.parentNode.scrollTo({ left: tab.offsetLeft - 20, behavior: 'smooth' });
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { userPicked = true; if (t.dataset.trade !== currentTrade) showTrade(t.dataset.trade, true); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (k === 'ArrowUp' || k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (k === 'Home') n = 0; else if (k === 'End') n = tabs.length - 1;
      if (n === null) return;
      e.preventDefault(); userPicked = true; tabs[n].focus(); showTrade(tabs[n].dataset.trade, true);
    });
  });
  showTrade('fencing', false);
  var tradesSec = $('#trades'), cycleTimer = null;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        clearInterval(cycleTimer);
        if (!en.isIntersecting) return;
        if (!drawnOnce) { drawnOnce = true; showTrade(currentTrade, true); }
        if (!motion) return;
        cycleTimer = setInterval(function () {
          if (userPicked) return clearInterval(cycleTimer);
          var i = window.CCDrawings.keys.indexOf(currentTrade);
          var next = window.CCDrawings.keys[(i + 1) % window.CCDrawings.keys.length];
          showTrade(next, true);
          var tab = $('#tab-' + next); if (tab && tab.scrollIntoView && window.innerWidth < 1000) tab.parentNode.scrollTo({ left: tab.offsetLeft - 20, behavior: 'smooth' });
        }, 5200);
      });
    }, { threshold: .3 }).observe(tradesSec);
  }

  /* ------------------------------------------------------------------
     Contour fields (WebGL)
     ------------------------------------------------------------------ */
  var heroField = null, contactField = null, heroSec = $('.hero'), contactSec = $('#contact');
  if (window.CCContours) {
    heroField = window.CCContours.mount($('.hero__gl'), { color: '#10B981', density: 24, seed: 0, still: !motion, wander: !fine, maxDpr: fine ? 1.5 : 1 });
    contactField = window.CCContours.mount($('.contact__gl'), { color: '#6EE7B7', density: 16, seed: 7.3, still: !motion, wander: true, timeOffset: 40, maxDpr: 1 });
    if (heroField && motion) { heroField.alpha = 0; heroField.alphaTarget = 0; }
    if (fine && motion) {
      window.addEventListener('pointermove', function (e) {
        if (heroField) { var r = heroSec.getBoundingClientRect(); heroField.pointer(e.clientX, e.clientY, e.clientY > r.top && e.clientY < r.bottom); }
        if (contactField) { var c = contactSec.getBoundingClientRect(); if (e.clientY > c.top && e.clientY < c.bottom) contactField.pointer(e.clientX, e.clientY, true); else contactField.liftTarget = 0; }
      }, { passive: true });
    }
  }

  /* ------------------------------------------------------------------
     Title block, nav state, section tracking
     ------------------------------------------------------------------ */
  var sheets = $$('[data-sheet]'), tbCur = $('.tb__cur'), tbTitle = $('.tb__cur-title'), tbBar = $('.tb__bar span');
  var navLinks = $$('.nav__links a'), nav = $('#nav'), footerEl = $('.footer');
  var activeSheet = '01';
  function setSheet(sec) {
    var n = sec.dataset.sheet, t = sec.dataset.title;
    if (n === activeSheet) return;
    var down = +n > +activeSheet; activeSheet = n;
    navLinks.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + sec.id); });
    if (motion) {
      gsap.to([tbCur, tbTitle], { yPercent: down ? -110 : 110, duration: .25, ease: 'power2.in', onComplete: function () {
        tbCur.textContent = n; tbTitle.textContent = t;
        gsap.fromTo([tbCur, tbTitle], { yPercent: down ? 110 : -110 }, { yPercent: 0, duration: .45, ease: 'expo.out' });
      } });
    } else { tbCur.textContent = n; tbTitle.textContent = t; }
  }
  function updateHudDock() {
    var vh = window.innerHeight || 0;
    var cRect = contactSec ? contactSec.getBoundingClientRect() : null;
    var fRect = footerEl ? footerEl.getBoundingClientRect() : null;
    var dock = (cRect && cRect.top < vh - 80 && cRect.bottom > 0) || (fRect && fRect.top < vh && fRect.bottom > 0);
    tb.classList.toggle('is-docked', !!dock);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) setSheet(en.target); }); }, { rootMargin: '-45% 0px -54% 0px' });
    sheets.forEach(function (s) { io.observe(s); });
  }
  var lastY = 0, tuckTimer = null;
  function onScrollState(y, max) {
    if (y > lastY + 2 && y > 300) { tb.classList.add('is-tucked'); clearTimeout(tuckTimer); tuckTimer = setTimeout(function () { tb.classList.remove('is-tucked'); }, 900); }
    else if (y < lastY - 2) tb.classList.remove('is-tucked');
    nav.classList.toggle('is-solid', y > 10);
    if (menu.hidden) nav.classList.toggle('is-hidden', y > lastY + 2 && y > 500);
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    lastY = y;
    tbBar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    updateHudDock();
    recheckCursor();
  }
  if (hasGSAP && motion) {
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (self) { onScrollState(self.scroll(), ScrollTrigger.maxScroll(window)); } });
  } else {
    window.addEventListener('scroll', function () { onScrollState(window.scrollY, d.documentElement.scrollHeight - window.innerHeight); }, { passive: true });
  }
  updateHudDock();
  window.addEventListener('resize', updateHudDock, { passive: true });
  nav.addEventListener('focusin', function () { nav.classList.remove('is-hidden'); });
  tb.addEventListener('focusin', function () { tb.classList.remove('is-tucked'); tb.classList.remove('is-docked'); });

  /* ------------------------------------------------------------------
     Custom cursor (survey crosshair with page coordinates)
     ------------------------------------------------------------------ */
  if (fine && motion) {
    var fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
    function syncCursorMode() { root.classList.toggle('has-cursor', fineMQ.matches && window.innerWidth >= 1024); }
    syncCursorMode();
    if (fineMQ.addEventListener) fineMQ.addEventListener('change', syncCursorMode);
    window.addEventListener('resize', syncCursorMode, { passive: true });
    window.addEventListener('touchstart', function () { root.classList.remove('has-cursor'); }, { passive: true });
    var cur = $('.cursor'), label = $('.cursor__label'), xy = $('.cursor__xy');
    var cx = gsap.quickTo(cur, 'x', { duration: .18, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .18, ease: 'power3' });
    var lastT = null, lastPX = -1, lastPY = -1;
    function inspect(t) {
      if (!t || t === lastT) return; lastT = t;
      var hot = t.closest && t.closest('a, button, [data-cursor], .chip-opt');
      var text = t.closest && t.closest('input, select, textarea');
      cur.classList.toggle('is-hover', !!hot && !text);
      cur.classList.toggle('is-text', !!text);
      var dc = hot ? (hot.dataset.cursor ? hot : hot.closest('[data-cursor]')) : null;
      var lab = dc ? dc.dataset.cursor : '';
      if (!lab && hot && hot.matches('a[target="_blank"]')) lab = 'Open';
      label.textContent = lab; label.style.display = lab ? '' : 'none';
      cur.classList.toggle('on-light', !!(t.closest && t.closest('.sheet--paper, .doc')));
    }
    recheckCursor = function () { if (lastPX < 0) return; inspect(d.elementFromPoint(lastPX, lastPY)); };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') { root.classList.remove('has-cursor'); return; }
      cx(e.clientX); cy(e.clientY); lastPX = e.clientX; lastPY = e.clientY;
      var sy = smoother ? smoother.scrollTop() : window.scrollY;
      xy.textContent = 'X ' + pad(Math.round(e.clientX), 4) + ' · Y ' + pad(Math.round(e.clientY + sy), 5);
      inspect(e.target);
    }, { passive: true });
    window.addEventListener('pointerdown', function () { cur.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { cur.classList.remove('is-down'); });
    d.addEventListener('mouseleave', function () { gsap.to(cur, { opacity: 0, duration: .2 }); });
    d.addEventListener('mouseenter', function () { gsap.to(cur, { opacity: 1, duration: .2 }); });

    // Magnetic buttons (clamped so wide block buttons never dodge pointer clicks)
    $$('[data-magnetic]').forEach(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3' }), my = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        mx(gsap.utils.clamp(-10, 10, (e.clientX - r.left - r.width / 2) * .15));
        my(gsap.utils.clamp(-6, 6, (e.clientY - r.top - r.height / 2) * .2));
      });
      el.addEventListener('pointerleave', function () { mx(0); my(0); });
    });
  }

  /* ------------------------------------------------------------------
     BoQ hover previews
     ------------------------------------------------------------------ */
  var PV = {
    design: '<div class="pv pv-design"><i></i><i></i><i></i><i></i></div>',
    mobile: '<div class="pv"><div class="pv-phone"><i></i><i></i><i></i><i></i></div></div>',
    hosting: '<div class="pv"><div class="pv-host"><span class="pv-lock"><svg><use href="#i-lock"/></svg>https:// · secure</span><span class="pv-uptime">' + new Array(19).join('<i></i>') + '</span></div></div>',
    updates: '<div class="pv"><div class="pv-updates"><span class="old">Open Mon–Fri</span><span class="new">Open Mon–Sat, 07:00–17:00</span></div></div>',
    domain: '<div class="pv"><span class="pv-url"><svg width="14" height="14"><use href="#i-lock"/></svg><b>yourbusiness.co.za</b></span></div>',
    whatsapp: '<div class="pv"><div class="pv-chat"><span class="in">Hi, do you do gate motors?</span><span class="out">Yes! When suits you?</span></div></div>',
    google: '<div class="pv-map"><span class="pin"><svg><use href="#i-pin"/></svg></span><span class="res"><b>Your Business</b>Open now · Midrand · Website</span></div>',
    gallery: '<div class="pv"><div class="pv-gallery"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>'
  };
  var boq = $('.boq'), prev = $('.boq-preview'), spec = $('#spec');
  if (motion && fine && boq && prev) {
    var inner = $('.boq-preview__inner'), cap = $('.boq-preview__cap');
    var px = gsap.quickTo(prev, 'x', { duration: .5, ease: 'power3' }), py = gsap.quickTo(prev, 'y', { duration: .5, ease: 'power3' });
    var shown = false;
    boq.addEventListener('pointermove', function (e) {
      if (window.innerWidth < 1000) return;
      var r = spec.getBoundingClientRect();
      px(e.clientX - r.left + 28); py(e.clientY - r.top - 120);
      if (!shown) { shown = true; gsap.set(prev, { x: e.clientX - r.left + 28, y: e.clientY - r.top - 120 }); gsap.to(prev, { autoAlpha: 1, scale: 1, duration: .35, ease: 'expo.out' }); }
    });
    boq.addEventListener('pointerleave', function () { shown = false; gsap.to(prev, { autoAlpha: 0, scale: .92, duration: .25 }); });
    $$('.boq__row').forEach(function (row) {
      row.addEventListener('pointerenter', function () {
        inner.innerHTML = PV[row.dataset.preview] || '';
        cap.textContent = row.querySelector('.boq__no').textContent + ' · ' + row.querySelector('h3').textContent;
        gsap.fromTo(inner, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .45, ease: 'expo.out' });
      });
    });
    gsap.set(prev, { scale: .92 });
  }

  /* ------------------------------------------------------------------
     Programme timeline builder
     ------------------------------------------------------------------ */
  var prog = $('#programme');
  function buildProgramme() {
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    var gantt = $('.gantt'), rows = $$('.gantt__row'), clockV = $('.clock__v');
    rows.forEach(function (row) {
      var cs = getComputedStyle(row), s = parseFloat(cs.getPropertyValue('--s')), e = parseFloat(cs.getPropertyValue('--e'));
      row._s = s;
      var ms = $('.gantt__ms', row), bar = $('.gantt__bar', row);
      if (ms) tl.fromTo(ms, { scale: 0 }, { scale: 1, duration: .8, ease: 'back.out(3)' }, s);
      else tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: e - s }, s);
    });
    tl.fromTo(gantt, { '--p': 0 }, { '--p': 1, duration: 48 }, 0);
    tl.fromTo('.dv--skel', { opacity: 0 }, { opacity: 1, duration: 1.5 }, .5);
    tl.fromTo('.dv--site', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 20, ease: 'power1.inOut' }, 8);
    tl.to('.dv--skel', { opacity: 0, duration: 2 }, 28);
    [['.note.n1', 31], ['.note.n2', 32.5], ['.note.n3', 34]].forEach(function (n) {
      tl.fromTo(n[0], { opacity: 0, y: 12, scale: .9 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'back.out(2)' }, n[1]);
      tl.fromTo(n[0] + ' b', { opacity: 0 }, { opacity: 1, duration: .6 }, n[1] + 4);
    });
    tl.to('.note', { opacity: 0, y: -8, duration: 1 }, 40.5);
    tl.fromTo('.url--draft', { opacity: 1 }, { opacity: 0, duration: .6 }, 42);
    tl.fromTo('.url--live', { opacity: 0 }, { opacity: 1, duration: .6 }, 42.4);
    tl.fromTo('.device__lock', { opacity: 0 }, { opacity: 1, duration: .6 }, 43);
    tl.fromTo('.gpin', { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 1.2, ease: 'back.out(2.2)' }, 44);
    tl.fromTo('.st--draft', { opacity: 1 }, { opacity: 0, duration: .5 }, 47.2);
    tl.fromTo('.st--live', { opacity: 0 }, { opacity: 1, duration: .5 }, 47.4);
    tl.fromTo('.toast', { opacity: 0, y: 26, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: 1.3, ease: 'back.out(1.8)' }, 48);
    tl.to({}, { duration: 2 }, 48.5);
    tl.eventCallback('onUpdate', function () {
      var t = Math.max(0, Math.min(48, tl.time()));
      clockV.textContent = pad(Math.floor(t)) + ':' + pad(Math.floor((t % 1) * 60));
      rows.forEach(function (r) { r.classList.toggle('is-on', t >= r._s); });
    });
    clockV.textContent = '00:00';
    return tl;
  }

  /* ==================================================================
     Motion
     ================================================================== */
  if (!motion) return;

  var mm = gsap.matchMedia();
  var ease = 'expo.out';

  // Parallax (smooth-scroll desktops)
  if (smoother) {
    smoother.effects('.hero__title', { speed: .82 });
    smoother.effects('.hero__gl', { speed: .6 });
    smoother.effects('.project:nth-child(2) .project__frame', { speed: 1.06 });
  }

  /* ---- Hero intro: measure twice, cut once ---- */
  var dims = $$('.dim');
  function dimWidth(dm) { return dm.parentElement.getBoundingClientRect().width; }
  gsap.set('.ht-w', { animation: 'none', y: 0, yPercent: 112 });
  var intro = gsap.timeline({ delay: .15, defaults: { ease: ease } });
  intro
    .from('.corners i', { scale: 0, opacity: 0, duration: .9, stagger: .06 }, 0)
    .from(nav, { opacity: 0, duration: 1, clearProps: 'opacity' }, 0)
    .from(tb, { opacity: 0, duration: 1, clearProps: 'opacity' }, .6)
    .from('.hero .sheet-head > *', { y: 14, opacity: 0, duration: .8, stagger: .08 }, .1)
    .from('.hero__kicker', { y: 16, opacity: 0, duration: .8 }, .2)
    .fromTo('.ht-w', { yPercent: 112, y: 0 }, { yPercent: 0, y: 0, duration: 1.3, stagger: .09 }, .25)
    .add(function () { if (heroField) heroField.alphaTarget = 1; }, .5);
  dims.forEach(function (dm, i) {
    var at = 1.15 + i * .6, lab = $('.dim__label', dm), o = { v: 0 };
    intro.set(dm, { opacity: 1 }, at)
      .fromTo($('.dim__line', dm), { scaleX: 0 }, { scaleX: 1, duration: .8, ease: 'power3.inOut' }, at)
      .fromTo(o, { v: 0 }, { v: 1, duration: .8, ease: 'power3.inOut', onUpdate: function () { lab.textContent = spaced(dimWidth(dm) * o.v) + ' px'; } }, at)
      .from(lab, { scale: .6, opacity: 0, duration: .5 }, at + .1);
  });
  function slice(tl, at) {
    tl.fromTo('.cw__blade', { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: .32, ease: 'power3.in' }, at)
      .to('.cw--a', { x: -12, y: -4, duration: .22, ease: 'power2.out' }, at + .3)
      .to('.cw--b', { x: 12, y: 4, duration: .22, ease: 'power2.out' }, at + .3)
      .to('.cw__blade', { opacity: 0, duration: .3 }, at + .4)
      .to(['.cw--a', '.cw--b'], { x: 0, y: 0, duration: .9, ease: 'elastic.out(1, .45)' }, at + .62);
    return tl;
  }
  slice(intro, 2.15);
  intro.from('.hero__foot > *', { y: 24, opacity: 0, duration: .85, stagger: .08 }, .45);
  var cutword = $('.cutword');
  if (fine) cutword.addEventListener('pointerenter', function () { if (!intro.isActive()) slice(gsap.timeline(), 0); });
  function syncDims() { dims.forEach(function (dm) { $('.dim__label', dm).textContent = spaced(dimWidth(dm)) + ' px'; }); }
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(syncDims, 150); });

  /* ---- Band marquee with velocity ---- */
  $$('.band__row').forEach(function (row, i) {
    var list = $('.band__list', row);
    row.appendChild(list.cloneNode(true)).setAttribute('aria-hidden', 'true');
    var loop = i === 0 ? gsap.to(row, { xPercent: -50, duration: 46, ease: 'none', repeat: -1 })
      : gsap.fromTo(row, { xPercent: -50 }, { xPercent: 0, duration: 60, ease: 'none', repeat: -1 });
    row._loop = loop;
  });
  var skewTo = gsap.quickTo('.band__row--a', 'skewX', { duration: .5, ease: 'power3' });
  ScrollTrigger.create({
    trigger: '.band', start: 'top bottom', end: 'bottom top',
    onUpdate: function (self) {
      var v = self.getVelocity();
      skewTo(gsap.utils.clamp(-8, 8, v / -220));
      $$('.band__row').forEach(function (row) { gsap.to(row._loop, { timeScale: 1 + Math.min(Math.abs(v) / 400, 5), duration: .2, overwrite: true }); gsap.to(row._loop, { timeScale: 1, duration: 1.4, delay: .25, ease: 'power2.out' }); });
    }
  });

  /* ---- Split headings ---- */
  if (window.SplitText) {
    $$('[data-split]').forEach(function (el) {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, { yPercent: 108, duration: 1.05, stagger: .08, ease: ease, scrollTrigger: { trigger: el, start: 'top 92%', once: true, fastScrollEnd: true } });
        }
      });
    });
  }

  /* ---- Brief: words light up as you read ---- */
  var brief = $('.brief__text');
  (function wrapWords(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
      if (ch.nodeType === 3) {
        var frag = d.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(d.createTextNode(part));
          else { var s = d.createElement('span'); s.className = 'word'; s.textContent = part; frag.appendChild(s); }
        });
        ch.parentNode.replaceChild(frag, ch);
      } else if (ch.nodeType === 1 && !ch.classList.contains('chip') && !ch.classList.contains('sr-only')) wrapWords(ch);
    });
  })(brief);
  gsap.fromTo($$('.word, .chip', brief), { opacity: .22 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: brief, start: 'top 82%', end: 'bottom 48%', scrub: .6 } });
  var chipTyped = $('.chip__typed', brief), chipText = chipTyped.textContent;
  chipTyped.textContent = '';
  ScrollTrigger.create({
    trigger: $('.chip', brief), start: 'top 80%', once: true,
    onEnter: function () { typeInto(chipTyped, chipText, true); },
    onLeave: function () { chipTyped.textContent = chipText; }
  });
  gsap.from($('.chip', brief), { scale: .7, rotate: -4, duration: 1, ease: 'elastic.out(1, .5)', scrollTrigger: { trigger: $('.chip', brief), start: 'top 80%', once: true, fastScrollEnd: true } });

  /* ---- Counters ---- */
  $$('[data-count]').forEach(function (el) {
    var end = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 92%', once: true,
      onEnter: function () { gsap.fromTo(o, { v: 0 }, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = o.v.toFixed(dec); } }); },
      onLeave: function () { el.textContent = end.toFixed(dec); }
    });
  });

  /* ---- Generic reveals ---- */
  function revealBatch(b) { gsap.to(b, { y: 0, opacity: 1, duration: .95, stagger: .06, ease: ease, overwrite: true }); }
  var revealSels = ['.fact', '.boq__row', '.project__meta', '.plan', '.acc', '.contact__lines li', '.footer__col', '.trade-info__row', '.sec-intro .lead', '.quote__side', '.accept', '.drawing'];
  var revealEls = [];
  revealSels.forEach(function (sel) {
    var els = $$(sel); if (!els.length) return;
    revealEls = revealEls.concat(els);
    gsap.set(els, { y: 36, opacity: 0 });
    ScrollTrigger.batch(els, { start: 'top 94%', once: true, onEnter: revealBatch, onEnterBack: revealBatch, onLeave: revealBatch });
  });
  gsap.from('.trade-tab', { x: -20, opacity: 0, duration: .8, stagger: .05, ease: ease, scrollTrigger: { trigger: '.trades__tabs', start: 'top 92%', once: true, fastScrollEnd: true } });
  $$('.sheet-head').forEach(function (h) {
    if (h.closest('.hero')) return;
    gsap.from(h.children, { y: 12, opacity: 0, duration: .8, stagger: .08, ease: ease, scrollTrigger: { trigger: h, start: 'top 94%', once: true, fastScrollEnd: true } });
  });

  /* ---- Work: frames open like a cut ---- */
  $$('.project__frame, .plot').forEach(function (f) {
    gsap.fromTo(f, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.25, ease: 'expo.inOut', scrollTrigger: { trigger: f, start: 'top 92%', once: true, fastScrollEnd: true } });
  });
  $$('.pm').forEach(function (pm) {
    gsap.fromTo(pm, { yPercent: 12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: pm.parentNode, start: 'top bottom', end: 'bottom 40%', scrub: true } });
  });

  /* ---- Quotation: document settles, stamp lands ---- */
  gsap.fromTo('.doc', { rotate: -2.4, y: 80 }, { rotate: 0, y: 0, ease: 'none', scrollTrigger: { trigger: '.doc', start: 'top 100%', end: 'top 40%', scrub: .8 } });
  gsap.fromTo('.stamp', { scale: 2.8, opacity: 0, rotate: -50 }, {
    scale: 1, opacity: .88, rotate: -14, duration: .5, ease: 'power4.in',
    scrollTrigger: { trigger: '.plan--rec', start: 'top 72%', once: true, fastScrollEnd: true },
    onComplete: function () { gsap.fromTo('.plan--rec', { x: -3 }, { x: 0, duration: .5, ease: 'elastic.out(1, .25)' }); }
  });

  /* ---- Programme: pinned scrub on desktop, scrub-through on smaller screens ---- */
  mm.add('(min-width: 1000px) and (min-height: 700px)', function () {
    prog.classList.add('is-pinned');
    var tl = buildProgramme();
    var st = ScrollTrigger.create({ trigger: prog, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * 2.4); }, pin: true, scrub: .7, animation: tl, anticipatePin: 1, invalidateOnRefresh: true });
    return function () { st.kill(); tl.progress(1).kill(); prog.classList.remove('is-pinned'); };
  });
  mm.add('(max-width: 999px), (max-height: 699px)', function () {
    var tl = buildProgramme();
    var st = ScrollTrigger.create({ trigger: '.gantt', start: 'top 80%', endTrigger: '.prog__right', end: 'bottom 70%', scrub: .7, animation: tl });
    return function () { st.kill(); tl.progress(1).kill(); };
  });

  /* ---- Notes: emulate sticky FAQ intro inside ScrollSmoother ---- */
  if (smoother) {
    mm.add('(min-width: 1000px)', function () {
      var st = ScrollTrigger.create({
        trigger: '.notes__intro', start: 'top 116px',
        endTrigger: '.notes__grid', end: 'bottom bottom',
        pin: true, pinSpacing: false, invalidateOnRefresh: true
      });
      return function () { st.kill(); };
    });
  }

  /* ---- Footer: letters get heavier near the pointer ---- */
  var word = $('.footer__word');
  if (word) {
    word.innerHTML = word.textContent.split('').map(function (ch) { return '<span class="fl">' + ch + '</span>'; }).join('');
    var letters = $$('.fl', word);
    gsap.from(letters, { yPercent: 70, opacity: 0, duration: 1.15, stagger: .05, ease: ease, scrollTrigger: { trigger: word, start: 'top 96%', once: true, fastScrollEnd: true } });
    if (fine) {
      var mix = gsap.utils.interpolate('#EDF2EE', '#10B981');
      var footer = $('.footer');
      footer.addEventListener('pointermove', function (e) {
        letters.forEach(function (l) {
          var r = l.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          var f = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy * .35) / 320);
          gsap.to(l, { fontVariationSettings: '"wght" ' + Math.round(500 + 400 * f), color: mix(f), duration: .5, ease: 'power3', overwrite: 'auto' });
        });
      });
      footer.addEventListener('pointerleave', function () { gsap.to(letters, { fontVariationSettings: '"wght" 500', color: '#EDF2EE', duration: .8, ease: 'power3' }); });
    }
  }

  /* ---- Safety net: ensure elements jumped into view programmatically never stay hidden ---- */
  if ('IntersectionObserver' in window) {
    var safeIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        safeIO.unobserve(t);
        if (t.matches('[data-split]')) {
          var lines = $$('.split-line', t);
          if (lines.length) gsap.to(lines, { yPercent: 0, opacity: 1, duration: .7, ease: ease, overwrite: true });
        } else if (t.matches('.project__frame, .plot')) {
          gsap.to(t, { clipPath: 'inset(0 0 0% 0)', duration: .8, ease: 'expo.out', overwrite: true });
        } else if (t.matches('.sheet-head')) {
          gsap.to(t.children, { y: 0, opacity: 1, duration: .6, ease: ease, overwrite: true });
        } else {
          gsap.to(t, { x: 0, y: 0, opacity: 1, duration: .65, ease: ease, overwrite: true });
        }
      });
    }, { rootMargin: '60px 0px 60px 0px', threshold: 0.01 });
    revealEls
      .concat($$('[data-split], .project__frame, .plot, .trade-tab'))
      .concat($$('.sheet-head').filter(function (h) { return !h.closest('.hero'); }))
      .forEach(function (el) { safeIO.observe(el); });
  }

  /* ---- Housekeeping ---- */
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ScrollTrigger.refresh(); syncDims(); updateHudDock(); });
  window.addEventListener('load', function () {
    ScrollTrigger.refresh();
    syncDims();
    updateHudDock();
    if (location.hash && location.hash.length > 1) setTimeout(function () { goTo(location.hash); }, 300);
  });
})();
