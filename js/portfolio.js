/* full photography portfolio */
(function () {
  'use strict';

  /* Album image files — and manifest.json itself — are served with
     immutable caching. Overwriting a file in place at the same name
     (e.g. replacing the people album) leaves the CDN and every
     visitor's browser serving the old bytes forever unless the URL
     itself changes. Bump this when album photo *content* changes
     without the filenames changing, or when manifest.json's contents
     change (counts, new/removed entries). */
  var ALBUM_IMG_V = '23';

  /* Per-album full-scroll pages (people, lifestyle, etc.) — one .pf-grid
     per page, built from a manifest carrying real pixel dimensions.
     Without width/height the browser balances the columns while lazy
     images are still zero-height, which leaves large gaps that never close. */
  function buildAlbumGrids(manifest) {
    document.querySelectorAll('.pf-grid[data-album-dir]').forEach(function (grid) {
      var dir = grid.dataset.albumDir;
      var list = (manifest && manifest[dir]) || [];
      var album = grid.closest('.pf-album');
      var nameEl = (album && album.querySelector('.pf-name')) || document.querySelector('.pf-title');
      var name = nameEl ? nameEl.textContent : '';
      var frag = document.createDocumentFragment();

      list.forEach(function (item, idx) {
        var img = document.createElement('img');
        img.src = '/images/albums/' + dir + '/' + item.f + '?v=' + ALBUM_IMG_V;
        img.alt = name + ' — photograph ' + (idx + 1);
        img.width = item.w;
        img.height = item.h;
        img.style.aspectRatio = item.w + ' / ' + item.h;
        // the first few are above the fold on most screens
        img.loading = idx < 3 ? 'eager' : 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', function () { this.remove(); });
        frag.appendChild(img);
      });

      grid.appendChild(frag);
      if (!list.length) album.remove();
    });
  }

  /* Photography landing page — one shared tile grid, filter tabs toggle
     which album's photos are visible, same pattern as the homepage's
     directing section (js/site.js's applyFilter). "all" shows every
     photo from every album, selects included. */
  var CATS = [
    { slug: 'selects',    dir: 'selects', label: 'selects' },
    { slug: 'people',     dir: 'commercialphotography', label: 'people' },
    { slug: 'lifestyle',  dir: 'all-yoga', label: 'lifestyle' },
    { slug: 'editorial',  dir: 'personal', label: 'editorial' },
    { slug: 'music',      dir: 'music', label: 'music' }
  ];

  /* Standalone project sections (home water, jvn grove, spirali
     bodywork) — each a fixed title + description + its own masonry
     grid, always visible rather than behind a filter tab. */
  function buildProjectGrids(manifest) {
    document.querySelectorAll('.pf-project-grid[data-album-dir]').forEach(function (grid) {
      var dir = grid.dataset.albumDir;
      var list = (manifest && manifest[dir]) || [];
      var section = grid.closest('.pf-project');
      var nameEl = section && section.querySelector('.pf-project-title');
      var name = nameEl ? nameEl.textContent : '';
      var frag = document.createDocumentFragment();

      list.forEach(function (item, idx) {
        var img = document.createElement('img');
        img.src = '/images/albums/' + dir + '/' + item.f + '?v=' + ALBUM_IMG_V;
        img.alt = name + ' — photograph ' + (idx + 1);
        img.width = item.w;
        img.height = item.h;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', function () { this.remove(); });
        frag.appendChild(img);
      });

      grid.appendChild(frag);
      if (!list.length && section) section.remove();
    });
  }

  function buildPhotoGrid(manifest) {
    var grid = document.getElementById('photo-grid');
    if (!grid) return;
    var frag = document.createDocumentFragment();

    CATS.forEach(function (cat) {
      var list = (manifest && manifest[cat.dir]) || [];
      list.forEach(function (item, idx) {
        var btn = document.createElement('button');
        btn.className = 'tile';
        btn.dataset.cat = cat.slug;
        var img = document.createElement('img');
        img.src = '/images/albums/' + cat.dir + '/' + item.f + '?v=' + ALBUM_IMG_V;
        img.alt = cat.label + ' — photograph ' + (idx + 1);
        img.width = item.w;
        img.height = item.h;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', function () { btn.remove(); });
        btn.appendChild(img);
        frag.appendChild(btn);
      });
    });

    grid.appendChild(frag);

    var filters = document.querySelectorAll('.filters .filter');

    function applyFilter(cat) {
      grid.querySelectorAll('.tile').forEach(function (t) {
        t.hidden = t.dataset.cat !== cat;
      });
    }

    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filters.forEach(function (b) {
          b.setAttribute('aria-selected', String(b === btn));
        });
        applyFilter(btn.dataset.filter);
      });
    });

    var initial = document.querySelector('.filters .filter[aria-selected="true"]');
    applyFilter(initial ? initial.dataset.filter : 'selects');

    /* Every tab groups its photos by color so similar tones sit
       together — sample each photo's average hue on an offscreen canvas
       (doesn't touch the lazy-loaded tile <img>s), then rank tiles by
       hue once every sample is in. Runs in the background per category;
       a tab's tiles reorder in the DOM the instant its own samples are
       ready (masonry columns don't honor CSS `order`, unlike grid/flex),
       with no layout before then beyond plain document order. */
    var canvas = document.createElement('canvas');
    canvas.width = 12; canvas.height = 12;
    var ctx = canvas.getContext('2d', { willReadFrequently: true });

    function averageHue(src) {
      return new Promise(function (resolve) {
        var probe = new Image();
        probe.crossOrigin = 'anonymous';
        probe.onload = function () {
          try {
            ctx.clearRect(0, 0, 12, 12);
            ctx.drawImage(probe, 0, 0, 12, 12);
            var data = ctx.getImageData(0, 0, 12, 12).data;
            var r = 0, g = 0, b = 0, n = data.length / 4;
            for (var i = 0; i < data.length; i += 4) {
              r += data[i]; g += data[i + 1]; b += data[i + 2];
            }
            r /= n; g /= n; b /= n;
            var max = Math.max(r, g, b), min = Math.min(r, g, b);
            var hue = 0;
            if (max !== min) {
              var d = max - min;
              if (max === r) hue = ((g - b) / d) % 6;
              else if (max === g) hue = (b - r) / d + 2;
              else hue = (r - g) / d + 4;
              hue *= 60;
              if (hue < 0) hue += 360;
            }
            var light = (max + min) / 2 / 255;
            resolve({ hue: hue, light: light, sat: max === min ? 0 : (max - min) / 255 });
          } catch (err) {
            resolve(null);
          }
        };
        probe.onerror = function () { resolve(null); };
        probe.src = src;
      });
    }

    /* Seeded PRNG (mulberry32) so the "loosen the gradient" shuffle below
       reads the same on every visit instead of re-rolling on each page
       load — a fixed seed per category, not Math.random(). */
    function seededRandom(seed) {
      var s = seed >>> 0;
      return function () {
        s = (s + 0x6D2B79F5) >>> 0;
        var t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function colorSortCategory(cat) {
      var tiles = Array.prototype.slice.call(grid.querySelectorAll('.tile[data-cat="' + cat + '"]'));
      var seed = 0;
      for (var si = 0; si < cat.length; si++) seed = (seed * 31 + cat.charCodeAt(si)) >>> 0;
      var rand = seededRandom(seed);
      return Promise.all(tiles.map(function (t) { return averageHue(t.querySelector('img').src); }))
        .then(function (colors) {
          var order = tiles.map(function (t, i) { return i; });
          order.sort(function (a, b) {
            var ca = colors[a], cb = colors[b];
            if (!ca && !cb) return 0;
            if (!ca) return 1;
            if (!cb) return -1;
            // greys/near-neutrals (low saturation) cluster at the end,
            // sorted by lightness; everything else sorts around the
            // color wheel, then by how saturated it is
            var na = ca.sat < 0.12, nb = cb.sat < 0.12;
            if (na !== nb) return na ? 1 : -1;
            if (na && nb) return ca.light - cb.light;
            if (Math.abs(ca.hue - cb.hue) > 1) return ca.hue - cb.hue;
            return cb.sat - ca.sat;
          });
          // Loosen the strict gradient — shuffle within small windows so
          // neighbors are still broadly similar in color without reading
          // as one smooth, overly matched sequence.
          var WINDOW = 4;
          for (var start = 0; start < order.length; start += WINDOW) {
            var end = Math.min(start + WINDOW, order.length);
            for (var i = end - 1; i > start; i--) {
              var j = start + Math.floor(rand() * (i - start + 1));
              var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
            }
          }
          // Masonry columns lay out in DOM order, so reorder the actual
          // nodes rather than relying on CSS `order` (grid/flex only).
          // insertionPoint is the node right after this category's block
          // (never one of the tiles being moved), so repeatedly inserting
          // before it in the desired sequence rebuilds the block in place.
          var insertionPoint = tiles[tiles.length - 1].nextSibling;
          order.forEach(function (tileIdx) {
            grid.insertBefore(tiles[tileIdx], insertionPoint);
          });
          document.dispatchEvent(new CustomEvent('photos:sorted', { detail: cat }));
        });
    }

    // the tab that's showing goes first; the others wait their turn, one at
    // a time, so they don't hold up the photos already on screen
    colorSortCategory(CATS[0].slug).then(function () {
      setTimeout(function () {
        CATS.slice(1).reduce(function (before, cat) {
          return before.then(function () { return colorSortCategory(cat.slug); });
        }, Promise.resolve());
      }, 1200);
    });
  }

  fetch('/images/albums/manifest.json?v=' + ALBUM_IMG_V)
    .then(function (r) { return r.json(); })
    .then(function (manifest) {
      buildAlbumGrids(manifest);
      buildPhotoGrid(manifest);
      buildProjectGrids(manifest);
    })
    .catch(function () {
      buildAlbumGrids(null);
      buildPhotoGrid(null);
      buildProjectGrids(null);
    })
    .then(function () { document.dispatchEvent(new Event('photos:built')); });   // for js/stagger.js
})();
