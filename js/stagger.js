/* Items fade up one after another: when a page loads, when they scroll into
   view, and when a tab changes what's showing. Runs in <head> so nothing
   flashes before its turn. Not for visitors who ask for reduced motion
   (a local copy always plays it). */
(function () {
  'use strict';
  var STEP = 70, TIME = 700, RISE = 18;   // ms between items, ms each, px travelled
  var ITEMS = ['.tagline > span', '#work-grid .tile', '#photo-grid .tile', '.photo-grid .photo-tile',
    '.pf-project-title', '.pf-project-desc', '.pf-project-grid img', '.pf-grid img',
    '.about-media', '.about-copy p', '.about-reach', '.film', '.err-main .wrap > *'].join(',');
  var ROWS = '.photo-grid, .pf-project-grid';   // sideways rows come in as one set
  var root = document.documentElement;
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  if (!('IntersectionObserver' in window) || !root.animate) return;
  if (!local && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var css = document.createElement('style');
  css.textContent = ':is(' + ITEMS + '):not([data-shown]){opacity:0}';
  document.head.appendChild(css);

  var turn = new WeakMap();   // item -> its current run, so a new tab cancels the old one

  function all(q, from) { return Array.prototype.slice.call((from || document).querySelectorAll(q)); }

  function reveal(items) {
    items.map(function (el) { return { el: el, r: el.getBoundingClientRect() }; })
      .sort(function (a, b) { return Math.round((a.r.top - b.r.top) / 40) || a.r.left - b.r.left; })
      .forEach(function (o, i) {
        var el = o.el, mine = {};
        turn.set(el, mine);
        function go() {
          if (turn.get(el) !== mine) return;
          turn.delete(el);
          el.dataset.shown = '';
          // no end frame: each settles at its own look (some photos rest slightly dimmed)
          el.animate([{ opacity: 0, transform: 'translateY(' + RISE + 'px)' }, {}],
            { duration: TIME, easing: 'cubic-bezier(.22,1,.36,1)' });
        }
        setTimeout(function () {
          // a photo still on its way fades in when it lands
          var img = el.matches('img') ? el : el.querySelector('img');
          if (!img || img.complete) return go();
          img.addEventListener('load', go, { once: true });
          img.addEventListener('error', go, { once: true });
        }, Math.min(i, 12) * STEP);
      });
  }

  var io = new IntersectionObserver(function (entries) {
    var batch = [];
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var row = e.target.closest(ROWS);
      (row ? all(ITEMS, row) : [e.target]).forEach(function (el) {
        io.unobserve(el);
        if (!('shown' in el.dataset) && !turn.has(el) && batch.indexOf(el) < 0) batch.push(el);
      });
    });
    if (batch.length) reveal(batch);
  }, { rootMargin: '0px 0px -4% 0px' });

  function watch(items) {
    items.forEach(function (el) {
      if (!('shown' in el.dataset) && !turn.has(el)) io.observe(el);
    });
  }

  function restart(items) {
    items.forEach(function (el) {
      turn.delete(el);
      io.unobserve(el);
      el.getAnimations().forEach(function (a) { if (!a.transitionProperty) a.cancel(); });
      delete el.dataset.shown;
    });
    watch(items);
  }

  // photos are built from a list and then sorted by colour; wait for the order to settle
  var sorted = false, opening = false, ready = false;
  function start() {
    if (!ready || opening) return;
    watch(all(ITEMS).filter(function (el) { return sorted || !el.closest('#photo-grid'); }));
  }
  function settle() { if (!sorted) { sorted = true; start(); } }

  document.addEventListener('photos:built', function () { start(); setTimeout(settle, 1000); });
  document.addEventListener('photos:sorted', function (e) { if (e.detail === 'selects') settle(); });

  document.addEventListener('DOMContentLoaded', function () {
    ready = true;
    if (root.dataset.ld) {
      // the opening brings in the name itself; the rest waits for it to finish
      opening = true;
      all('.tagline > span').forEach(function (el) { el.dataset.shown = ''; });
      new MutationObserver(function (m, mo) {
        if (root.dataset.ld) return;
        mo.disconnect();
        opening = false;
        start();
      }).observe(root, { attributes: true, attributeFilter: ['data-ld'] });
    }
    start();

    var current = document.querySelector('.filters .filter[aria-selected="true"]');
    document.addEventListener('click', function (e) {
      var tab = e.target.closest('.filters .filter');
      if (!tab || tab === current) return;
      current = tab;
      settle();
      restart(all('#work-grid .tile, #photo-grid .tile'));
    });
  });
})();
