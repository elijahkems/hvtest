/* Photo viewer: click any photo to open it, then swipe, drag, scroll sideways
   or use the arrow keys to move through the rest of the same row or tab.
   A click anywhere outside the photo closes it. */
(function () {
  'use strict';
  var PHOTOS = '#selects .photo-grid img, #photo-grid img, .pf-project-grid img, .pf-grid img';
  var glide = !matchMedia('(prefers-reduced-motion: reduce)').matches ||
              /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  var ov = document.createElement('div');
  ov.className = 'ov gal';
  ov.hidden = true;
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'Photographs');
  ov.innerHTML =
    '<div class="ov-bar"><span class="ov-title" aria-live="polite"></span>' +
    '<span class="gal-nav"><button class="ov-close" data-step="-1" aria-label="previous photo">←</button>' +
    '<button class="ov-close" data-step="1" aria-label="next photo">→</button>' +
    '<button class="ov-close" data-gal-close>close ✕</button></span></div>' +
    '<div class="gal-track" tabindex="0"></div>';
  document.body.appendChild(ov);

  var track = ov.querySelector('.gal-track');
  var count = ov.querySelector('.ov-title');
  var steps = ov.querySelectorAll('[data-step]');
  var opener = null, at = 0, timer, snapTimer;

  function show(i) {
    at = i;
    count.textContent = (i + 1) + ' / ' + track.children.length;
    steps[0].disabled = i === 0;
    steps[1].disabled = i === track.children.length - 1;
    // this photo and its neighbours; the rest load as you get to them
    [i, i + 1, i - 1].forEach(function (n) {
      var img = track.children[n] && track.children[n].firstChild;
      if (img && !img.src) img.src = img.dataset.src;
    });
  }
  function go(i, instant) {
    i = Math.max(0, Math.min(track.children.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: glide && !instant ? 'smooth' : 'instant' });
    show(i);
  }

  function open(img) {
    var set = img.closest('.photo-grid, #photo-grid, .pf-project-grid, .pf-grid');
    var imgs = Array.prototype.filter.call(set.querySelectorAll('img'), function (m) {
      return m.offsetParent;   // skips photos under other tabs
    });
    clearTimeout(timer);
    opener = img.closest('button') || document.activeElement;
    track.textContent = '';
    imgs.forEach(function (m) {
      var slide = document.createElement('div'), big = document.createElement('img');
      var tile = m.closest('[data-photo]');
      big.dataset.src = tile ? tile.dataset.photo : m.src;
      big.alt = m.alt;
      big.width = m.getAttribute('width') || m.naturalWidth;
      big.height = m.getAttribute('height') || m.naturalHeight;
      big.draggable = false;
      slide.className = 'gal-slide';
      slide.appendChild(big);
      track.appendChild(slide);
    });
    ov.hidden = false;
    go(imgs.indexOf(img), true);
    void ov.offsetWidth;   // lets the fade-in run
    ov.dataset.open = 'true';
    document.body.classList.add('ov-open');
    track.focus({ preventScroll: true });
  }
  function close() {
    ov.dataset.open = 'false';
    document.body.classList.remove('ov-open');
    if (opener) opener.focus({ preventScroll: true });
    timer = setTimeout(function () { ov.hidden = true; track.textContent = ''; }, 500);
  }

  document.addEventListener('click', function (e) {
    var img = e.target.closest(PHOTOS);
    // keyboard: Enter on a photo's button
    if (!img && e.detail === 0 && e.target.matches('.photo-tile, #photo-grid .tile')) img = e.target.querySelector('img');
    if (img) open(img);
  });

  track.addEventListener('scroll', function () {
    if (ov.dataset.open !== 'true' || !track.clientWidth) return;
    var i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== at && track.children[i] && !track.classList.contains('is-gliding')) show(i);
  }, { passive: true });
  window.addEventListener('resize', function () { if (!ov.hidden) go(at, true); });

  /* mouse drag; touch and trackpads swipe natively */
  var down = false, moved = false, x0 = 0, left0 = 0;
  function glideTo(i) {
    clearTimeout(snapTimer);
    track.classList.add('is-gliding');   // snapping off until it lands
    go(i);
    snapTimer = setTimeout(function () {
      go(at, true);   // land exactly, even if the glide was cut short
      track.classList.remove('is-gliding');
    }, 700);
  }
  track.addEventListener('mousedown', function (e) {
    if (e.button !== 0) return;
    down = true; moved = false; x0 = e.clientX; left0 = track.scrollLeft;
  });
  window.addEventListener('mousemove', function (e) {
    if (!down || (!moved && Math.abs(e.clientX - x0) < 6)) return;
    moved = true;
    clearTimeout(snapTimer);
    track.classList.add('is-gliding', 'is-dragging');
    track.scrollLeft = left0 - (e.clientX - x0);
  });
  window.addEventListener('mouseup', function (e) {
    if (!down) return;
    down = false;
    if (!moved) return;
    var dx = e.clientX - x0;
    track.classList.remove('is-dragging');
    glideTo(Math.abs(dx) > 50 ? at + (dx < 0 ? 1 : -1) : at);
    setTimeout(function () { moved = false; }, 0);   // after the click a drag ends in
  });

  ov.addEventListener('click', function (e) {
    if (moved) return;
    var step = e.target.closest('[data-step]');
    if (step) glideTo(at + Number(step.dataset.step));
    else if (e.target.closest('[data-gal-close]') || !e.target.closest('img')) close();
  });
  document.addEventListener('keydown', function (e) {
    if (ov.dataset.open !== 'true') return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      glideTo(at + (e.key === 'ArrowRight' ? 1 : -1));
    } else if (e.key === 'Tab') {
      var f = ov.querySelectorAll('button:not([disabled]), .gal-track');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
