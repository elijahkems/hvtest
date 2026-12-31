/* Slim scrollbar under each sideways photo row: a hairline track with a thumb
   to drag, or click anywhere along it. Looks the same in every browser. */
(function () {
  'use strict';
  document.querySelectorAll('#selects .photo-grid, .pf-project-grid').forEach(function (row) {
  var bar = document.createElement('div'), thumb = document.createElement('div');
  bar.className = 'row-bar';
  thumb.className = 'row-thumb';
  bar.setAttribute('aria-hidden', 'true');   // keyboard users tab through the photos
  bar.appendChild(thumb);
  row.insertAdjacentElement('afterend', bar);

  var travel = 0, max = 0, grab = null;
  function draw() {
    max = row.scrollWidth - row.clientWidth;
    bar.hidden = max < 2;
    if (bar.hidden) return;
    var w = Math.max(48, bar.clientWidth * row.clientWidth / row.scrollWidth);
    travel = bar.clientWidth - w;
    thumb.style.width = w + 'px';
    thumb.style.transform = 'translateX(' + travel * Math.min(1, Math.max(0, row.scrollLeft / max)) + 'px)';
  }
  bar.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    e.preventDefault();
    var t = thumb.getBoundingClientRect();
    // on the thumb: keep hold of that spot. On the track: centre the thumb there
    grab = e.clientX >= t.left && e.clientX <= t.right ? e.clientX - t.left : t.width / 2;
    bar.setPointerCapture(e.pointerId);
    bar.classList.add('is-held');
    move(e);
  });
  function move(e) {
    if (grab === null) return;
    row.scrollLeft = (e.clientX - grab - bar.getBoundingClientRect().left) / travel * max;
  }
  function drop() { grab = null; bar.classList.remove('is-held'); }
  bar.addEventListener('pointermove', move);
  bar.addEventListener('pointerup', drop);
  bar.addEventListener('pointercancel', drop);
  row.addEventListener('scroll', draw, { passive: true });
  window.addEventListener('resize', draw);
  window.addEventListener('load', draw);
  row.addEventListener('load', draw, true);   // each photo, as it arrives
  // project rows are filled in by portfolio.js after the page loads
  new MutationObserver(draw).observe(row, { childList: true });
  draw();
  });
})();
