/* Homepage opening. Runs in <head> so the page never flashes first.
   Plays when the homepage is opened or refreshed, not when switching to it
   from another page here or following a link to a section, and not
   for visitors who ask for reduced motion (a local copy always plays it).
   It follows what the first screen needs (fonts, cover, enough film to play)
   and never waits much past MAX. */
(function () {
  'use strict';
  var FIRST = 450, EACH = 160;        // ms on the first still, then on each one after
  var MAX = 4000;                     // longest wait for a slow connection
  var WORDS = 900;                    // name and menu follow this long after the window starts opening
  var STILLS = ['beats', 'pg', 'veneration', 'square', 'anamnesis', 'dell'];   // the reel itself comes last
  var root = document.documentElement;
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  /* true once the first screen has what it needs */
  function watch(video) {
    var left = 3;
    function one() { left--; }
    document.fonts.ready.then(one);
    var cover = new Image();
    cover.onload = cover.onerror = one;
    cover.src = video.poster;
    if (video.readyState >= 3) one();
    else video.addEventListener('canplay', one, { once: true });
    return function () { return left <= 0; };
  }

  function play() {
    var media = document.querySelector('.hero-media');
    var ready = watch(media.querySelector('video'));
    var box = document.createElement('div');
    box.className = 'ld-stills';
    box.setAttribute('aria-hidden', 'true');
    var imgs = STILLS.map(function (s) {
      var i = new Image();
      i.alt = '';
      i.src = '/images/work-' + s + '-cover.jpg';
      box.appendChild(i);
      return i;
    });
    media.appendChild(box);
    root.dataset.ld = 'run';

    var t0 = performance.now();
    function words() {
      root.dataset.ld = 'in';
      setTimeout(function () { delete root.dataset.ld; }, 850);
    }
    function show(n) {
      imgs.forEach(function (i, k) { i.classList.toggle('is-on', k === n); });
      if (n === imgs.length) {
        box.remove();                 // the reel is underneath, already playing
        root.dataset.ld = 'open';
        setTimeout(words, WORDS);
        return;
      }
      setTimeout(function next() {
        // stay on this one until the next has arrived
        var ok = n + 1 < imgs.length ? imgs[n + 1].complete : ready();
        if (ok || performance.now() - t0 > MAX) show(n + 1);
        else setTimeout(next, 30);
      }, n ? EACH : FIRST);
    }
    show(0);
  }

  // a refresh counts as a fresh load; a link from another page here, or back/forward, doesn't
  var nav = performance.getEntriesByType('navigation')[0];
  var how = nav ? nav.type : 'navigate';
  var inside = document.referrer.indexOf(location.origin + '/') === 0;
  if (how === 'back_forward' || (how !== 'reload' && inside)) return;
  if (location.hash && location.hash !== '#hero') return;   // headed for a section further down
  if (!local && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  root.dataset.ld = 'cover';
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
    addEventListener('load', function () { setTimeout(function () { history.scrollRestoration = 'auto'; }, 0); });
  }
  document.addEventListener('DOMContentLoaded', play);

})();
