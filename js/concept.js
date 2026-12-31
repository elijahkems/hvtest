/* concept prototype — click a poster to play its video in place */
(function () {
  'use strict';

  document.querySelectorAll('.cx-video').forEach(function (block) {
    var btn = block.querySelector('.cx-play');
    btn.addEventListener('click', function () {
      if (block.querySelector('video')) return; // already built
      var v = document.createElement('video');
      v.src = block.dataset.video;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      block.appendChild(v);
      block.classList.add('is-playing');
      v.play().catch(function () {});
    });
  });
})();
