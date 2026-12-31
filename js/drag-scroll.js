/* Sideways photo rows have no visible scrollbar, so let a mouse drag them.
   Touch and trackpads already scroll natively and are left alone. */
(function () {
  'use strict';
  document.querySelectorAll('#selects .photo-grid, .pf-project-grid').forEach(function (row) {
    var startX = 0, startLeft = 0, down = false, moved = false;

    // rows without buttons inside need to be focusable for arrow keys
    if (!row.querySelector('button,a')) row.tabIndex = 0;

    row.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || row.scrollWidth <= row.clientWidth) return;
      down = true; moved = false; startX = e.clientX; startLeft = row.scrollLeft;
    });
    window.addEventListener('mousemove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true;
      row.classList.add('is-dragging');
      row.scrollLeft = startLeft - dx;
    });
    window.addEventListener('mouseup', function () {
      if (!down) return;
      down = false;
      row.classList.remove('is-dragging');
      // cleared after the click event that follows a drag
      setTimeout(function () { moved = false; }, 0);
    });
    // a drag shouldn't also open the photo
    row.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    row.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });
})();
