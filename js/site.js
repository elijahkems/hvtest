/* hannah varnell — no framework, no build step */
(function () {
  'use strict';

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------
     Hard scroll lock, but release it on any section taller than the
     viewport. Without this a phone gets trapped: mandatory snap keeps
     yanking back to the section start and the overflow is unreachable.
  --------------------------------------------------------------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('.sec'));

  function measureTall() {
    var vh = window.innerHeight;
    sections.forEach(function (s) {
      s.classList.remove('is-tall');
      if (s.scrollHeight > vh + 4) s.classList.add('is-tall');
    });
  }

  var rt;
  function onResize() { clearTimeout(rt); rt = setTimeout(measureTall, 150); }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measureTall);
  }
  window.addEventListener('load', measureTall);
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  measureTall();

  /* ---------------------------------------------------------------
     Directing filter
  --------------------------------------------------------------- */
  var filters = document.querySelectorAll('.filter');
  var tiles = document.querySelectorAll('#work-grid .tile');
  var workTitle = document.getElementById('work-title');

  // the heading belongs to the category, not to the section
  var TITLES = {
    commercial: 'brand films + campaigns',
    artist: 'artist films',
    documentary: 'documentary'
  };

  // "all" (labeled "selects" in the tab) isn't literally every tile — it's
  // Hannah's curated picks, in this order. Matched by data-spot rather than
  // data-cat, since these span commercial, artist and (the as-yet-uncredited)
  // anamnesis. square and veneration dropped from selects specifically —
  // both still show up under their own tabs (commercial, artist).
  var ALL_SPOTS = ['beats', 'pg', 'tamalitoz', 'metanoia', 'anamnesis', 'priorwaste'];

  function applyFilter(cat) {
    tiles.forEach(function (t) {
      if (cat === 'all') {
        t.hidden = ALL_SPOTS.indexOf(t.dataset.spot) === -1;
      } else {
        // space-separated, not a single value — the cinematography page's
        // Anthony & Sylvan Pools tile is data-cat="commercial social" since
        // the old site lists it under both categories; split() on a plain
        // single-category value is just a one-element array, so this is a
        // no-op for every other tile.
        t.hidden = (t.dataset.cat || '').split(' ').indexOf(cat) === -1;
      }
    });
    if (workTitle && TITLES[cat]) workTitle.textContent = TITLES[cat];
    measureTall();
  }

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filters.forEach(function (b) {
        b.setAttribute('aria-selected', String(b === btn));
      });
      applyFilter(btn.dataset.filter);
    });
  });

  /* ---------------------------------------------------------------
     Pop-out overlays
  --------------------------------------------------------------- */
  var ov = document.getElementById('ov');
  var ovBody = document.getElementById('ov-body');
  var ovTitle = document.getElementById('ov-title');
  var lastFocus = null;

  var ALBUMS = {
    people:    { title: 'people',    dir: 'commercialphotography', n: 16 },
    lifestyle: { title: 'lifestyle', dir: 'all-yoga',              n: 12 },
    editorial: { title: 'editorial', dir: 'personal',              n: 12 },
    music:     { title: 'music',     dir: 'music',                 n: 12 }
  };

  /* Credits as given in the revamp notes, plus real copy pulled directly from
     the still-live old Squarespace pages for beats/battleground/metanoia/
     veneration/reverie (2026-10-15) — not invented. Anything not listed here
     shows an honest placeholder rather than fabricated credits.
     `vimeo` embeds, `video` is self-hosted (used where no Vimeo copy exists). */
  var CREDITS = {
    beats: {
      role: 'campaign film',
      video: '/images/spot-beats.mp4',
      blurb: 'Campaign for Powerbeats Pro.',
      rows: [
        ['cinematographer', 'Ima Leupp'],
        ['editor', 'Joe Hassage'],
        ['photos', 'Hannah Varnell · Ima Leupp']
      ]
    },
    dell: {
      role: 'campaign film',
      vimeo: '751439070',
      blurb: 'Collaboration with choreographers and ATX dancers to show features of the Dell remote workspace setup.',
      rows: [
        ['agency', 'Dell Blue'],
        ['production company', 'BL&S'],
        ['producers', 'Mase Kerwick · Dan Leyendecker'],
        ['dp', 'Taylor Camarot']
      ]
    },
    heb: {
      role: 'brand spot',
      video: '/images/spot-heb.mp4',
      blurb: 'H-E-B campaign film — same project as HEB Tamalitoz, a different vignette from the same spot.'
    },
    hebspellingbee: {
      role: 'brand spot — "HEB Spelling Bee"',
      video: '/images/spot-hebspellingbee.mp4',
      rows: [
        ['client', 'H-E-B'],
        ['agency', 'Plot Twist Creativity'],
        ['production company', 'Big Spring Media'],
        ['producers', 'Alex Penrose · Juliet Robb'],
        ['dp', 'Joey Hunt'],
        ['post', 'Recess Editorial']
      ]
    },
    square: { role: 'founder portrait', video: '/images/spot-square.mp4' },
    tamalitoz: { role: 'branded doc — “HEB Tamalitoz”', video: '/images/spot-tamalitoz.mp4' },
    pg: { role: 'branded film' },
    bite: {
      role: 'brand documentary',
      rows: [
        ['production company', 'HV Films'],
        ['editor', 'Michael Zumaya']
      ]
    },
    missbitch:   { role: 'artist film', vimeo: '490553313' },
    veneration: {
      role: 'annual fashion film · 2023',
      video: '/images/spot-veneration.mp4',
      blurb: 'The second installment of Bloodbath Studio’s multimedia fashion experience, featuring independent designers DASHE, FLAMER, and ALIVE by Benjamin. Shot on 16mm in Lockhart, Texas — a multisensory introduction to the show.',
      rows: [
        ['cinematographer', 'Joey Hunt'],
        ['score + sound design', 'Lydia Froncek'],
        ['editor', 'Nvstalgic'],
        ['film developed by', 'Kodak Atlanta']
      ]
    },
    metanoia: {
      role: 'annual fashion film · 2024',
      video: '/images/spot-metanoia.mp4',
      blurb: 'The third installment of Bloodbath Studio’s multimedia fashion experience, featuring independent designers DASHE, FLAMER, and Alive by Benjamin. Shot over two days in a custom-built bathhouse and rain rig, and underwater, at Katala Kotelo studio.',
      rows: [
        ['cinematographers', 'Angela Herr · Andrew Barrera'],
        ['score + sound design', 'Carla Saul'],
        ['editors', 'Jessica Lund · Jeremy Steinberger']
      ]
    },
    anamnesis: {
      role: 'annual fashion film · 2025',
      video: '/images/spot-anamnesis.mp4',
      blurb: 'Opening night runway, December 5, 2025 — the fourth installment of Bloodbath Studio’s annual fashion film series.'
    },
    battleground: {
      role: 'documentary — texas portion',
      vimeo: '843949761',
      blurb: 'Directed the remote portions of Cynthia Lowen’s Battleground documentary.',
      rows: [
        ['dp', 'Ivy Chiu']
      ]
    },
    bbdoc:       { role: 'brand documentary', vimeo: '1148190938' },
    sxsw: {
      role: 'documentary · SXSW 2025',
      video: '/images/spot-sxsw.mp4',
      rows: [
        ['agency', 'The Working Party']
      ]
    },
    reverie: {
      role: 'cinematography',
      vimeo: '1108601370',
      rows: [
        ['director + editor', 'Michael Zumaya'],
        ['b camera', 'Emily'],
        ['gaffer', 'De Randle'],
        ['color', 'Arthur Garibay']
      ]
    },
    itshershot:  { role: 'cinematography — nike x dick’s', vimeo: '1110067333' },
    priorwaste:  { role: 'cinematography', vimeo: '1103270118' },
    babidoll:    { role: 'cinematography', vimeo: '792120738' },
    ineedspace:  { role: 'multi-year hybrid documentary, in production' },

    /* Cinematography page — commercial/music/social, pulled 2026-10-31
       from the old site's own category listings (commercialcinematography,
       musiccinematography, social). Self-hosted clips were pulled from
       Squarespace's video CDN (HLS playlist → mp4, same source quality the
       old site itself streams); no vimeo id means there wasn't a richer
       credited cut to link to, same convention as `square`/`anamnesis`
       above. Role copy is just client + project — no crew credits to
       report since the old site's category pages don't list any. */
    hebafia:     { role: 'cinematography — heb afia foods', video: '/images/spot-hebafia.mp4' },
    indeed:      { role: 'cinematography — indeed idea center', video: '/images/spot-indeed.mp4' },
    fetch:       { role: 'cinematography — fetch', video: '/images/spot-fetch.mp4' },
    sylvanpools: { role: 'cinematography — anthony & sylvan pools', video: '/images/spot-sylvanpools.mp4' },
    girlslikeus: { role: 'cinematography — “girls like us” by p1nkstar', vimeo: '1107452065' },
    fostergrant: { role: 'cinematography — foster grant eyewear', video: '/images/spot-fostergrant.mp4' },
    selfedge:    { role: 'cinematography — self edge boutique', video: '/images/spot-selfedge.mp4' },
    usaa:        { role: 'cinematography — usaa', video: '/images/spot-usaa.mp4' },
    allyoga:     { role: 'cinematography — all yoga', video: '/images/spot-allyoga.mp4' },
    ford:        { role: 'cinematography — ford', video: '/images/spot-ford.mp4' },
    tipico:      { role: 'cinematography — tipico', video: '/images/spot-tipico.mp4' },
    sonos:       { role: 'cinematography — sonos', video: '/images/spot-sonos.mp4' }
  };

  // the poster covers the moment before the first frame arrives
  function videoTag(src) {
    return '<div class="ov-video"><video src="' + src + '" poster="' + src.replace(/\.mp4$/, '-poster.jpg') +
           '" muted autoplay playsinline preload="auto" tabindex="0"></video></div>';
  }

  /* Players start muted and clean. Clicking the film pauses it and brings up
     the controls (sound, scrubbing, fullscreen); playing hides them again. */
  function setUpPlayer(still) {
    var v = ovBody.querySelector('.ov-video video');
    if (v) {
      v.muted = true;
      v.addEventListener('play', function () { v.controls = false; });
      v.addEventListener('pause', function () { v.controls = true; });
      v.addEventListener('click', function () { if (!v.controls) v.pause(); });
      v.addEventListener('keydown', function (e) {
        if (e.key !== ' ' || v.controls) return;
        e.preventDefault();
        v.pause();
      });
      var p = v.play();
      // autoplay refused (low power mode, say): offer the controls instead
      if (p && p.catch) p.catch(function () { if (v.paused) v.controls = true; });
      return v;
    }

    // Vimeo's own controls appear on hover, so while the film plays a clear
    // layer sits over it; a click there pauses and hands the player back
    var frame = ovBody.querySelector('.ov-video iframe');
    if (!frame) return null;
    var cover = document.createElement('button');
    cover.setAttribute('aria-label', 'pause and show controls');
    cover.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;padding:0;' +
                          'background:none;cursor:pointer;outline-offset:-2px';
    // the cover image fills the wait, as the poster does for the other films
    if (still) cover.style.background = '#000 url("' + still + '") center / contain no-repeat';
    frame.parentNode.style.position = 'relative';
    frame.parentNode.appendChild(cover);
    function send(method, value) {
      frame.contentWindow.postMessage(JSON.stringify({ method: method, value: value }), 'https://player.vimeo.com');
    }
    cover.addEventListener('click', function () { send('pause'); cover.hidden = true; });
    // not started after a while: Vimeo may be showing a message or asking the
    // visitor to verify, so get out of its way (a later 'play' brings it back)
    var late = setTimeout(function () { cover.hidden = true; }, 6000);
    onVimeo = function (e) {
      if (e.origin !== 'https://player.vimeo.com' || e.source !== frame.contentWindow) return;
      var d = e.data;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch (err) { return; } }
      if (d.event === 'ready') ['play', 'pause', 'ended', 'finish'].forEach(function (n) { send('addEventListener', n); });
      else if (d.event === 'play') {
        clearTimeout(late);
        cover.style.background = 'none';
        cover.hidden = false;
        // keep Escape and Tab working on the page
        if (document.activeElement === frame) cover.focus({ preventScroll: true });
      }
      else if (d.event === 'pause' || d.event === 'ended' || d.event === 'finish') cover.hidden = true;
    };
    window.addEventListener('message', onVimeo);
    return cover;
  }
  var onVimeo = null, closing;

  function playerFor(c) {
    if (c.vimeo) {
      return '<div class="ov-video"><iframe src="https://player.vimeo.com/video/' + c.vimeo +
             '?dnt=1&title=0&byline=0&portrait=0&autoplay=1&muted=1&unmute_button=0" allow="autoplay; fullscreen; picture-in-picture" ' +
             'allowfullscreen title="Vimeo player"></iframe></div>';
    }
    if (c.video) return videoTag(c.video);
    return '';
  }

  function creditsFor(slug) {
    var c = CREDITS[slug];
    if (!c) return '<p class="label">stills + credits to come.</p>';
    var html = playerFor(c);
    if (c.role) html += '<p class="label ov-role">' + c.role + '</p>';
    if (c.blurb) html += '<p class="ov-blurb">' + c.blurb + '</p>';
    if (c.rows && c.rows.length) {
      html += '<dl class="credits">' + c.rows.map(function (r) {
        return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>';
      }).join('') + '</dl>';
    }
    return html;
  }

  var PRESS = [
    { pub: 'glaze magazine',      head: 'Bloodbath Studio', url: '#' },
    { pub: 'qwear fashion',       head: "Bloodbath Studio's METANOIA Brought the Queer Fashion Experience to Austin", url: '#' },
    { pub: 'culture map',         head: 'Bloodbath Studio', url: '#' },
    { pub: 'future front texas',  head: 'Future Front Texas', url: '#' }
  ];

  function openOv(title, html, still) {
    clearTimeout(closing);
    lastFocus = document.activeElement;
    ovTitle.textContent = title;
    ovBody.innerHTML = html;
    ov.hidden = false;
    var player = setUpPlayer(still);
    void ov.offsetWidth;   // lets the fade-in run
    ov.dataset.open = 'true';
    document.body.classList.add('ov-open');
    (player || ov.querySelector('[data-close]')).focus({ preventScroll: true });
  }

  function closeOv() {
    // stop playback now — the node isn't removed until the fade ends, and
    // otherwise the audio keeps running for half a second after it vanishes
    ovBody.querySelectorAll('video').forEach(function (v) { v.pause(); v.controls = false; });
    ovBody.querySelectorAll('.ov-video iframe').forEach(function (f) {
      f.contentWindow.postMessage('{"method":"pause"}', 'https://player.vimeo.com');
    });
    if (onVimeo) { window.removeEventListener('message', onVimeo); onVimeo = null; }
    ov.dataset.open = 'false';
    document.body.classList.remove('ov-open');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
    closing = setTimeout(function () {
      ov.hidden = true;
      ovBody.innerHTML = '';
    }, 500);
  }

  // anywhere that isn't the film, its credits or a link goes back to the list
  ov.addEventListener('click', function (e) {
    if (ov.dataset.open !== 'true' || String(getSelection())) return;
    if (!e.target.closest('.ov-video,.ov-role,.ov-blurb,.credits,.label,img,a,button')) closeOv();
  });

  document.addEventListener('click', function (e) {
    var close = e.target.closest('[data-close]');
    if (close) { closeOv(); return; }

    var reel = e.target.closest('[data-reel]');
    if (reel) {
      openOv('directing reel', videoTag('/images/reel-directing.mp4'));
      return;
    }

    var press = e.target.closest('[data-press]');
    if (press) {
      openOv('press', '<div class="press-grid">' + PRESS.map(function (p) {
        return '<a class="press-card" href="' + p.url + '" rel="noopener" target="_blank">' +
               '<div class="press-pub">' + p.pub + '</div>' +
               '<div class="press-head">' + p.head + '</div>' +
               '<div class="press-go">read ↗</div></a>';
      }).join('') + '</div>');
      return;
    }

    var album = e.target.closest('[data-album]');
    if (album) {
      var a = ALBUMS[album.dataset.album];
      if (!a) return;
      var imgs = '';
      for (var i = 1; i <= a.n; i++) {
        var nn = i < 10 ? '0' + i : '' + i;
        imgs += '<img src="/images/albums/' + a.dir + '/' + nn + '.jpg?v=5" alt="" loading="lazy">';
      }
      openOv(a.title, '<div class="ov-grid">' + imgs + '</div>');
      return;
    }

    var spot = e.target.closest('[data-spot]');
    if (spot) {
      // data-name covers caption-less tiles (the main homepage, post
      // directive to remove on-thumbnail text); .tile-name is the fallback
      // for pages that still show a visible caption, e.g. hvfilms.
      var nameEl = spot.querySelector('.tile-name');
      var name = spot.dataset.name || (nameEl && nameEl.textContent);
      var still = spot.querySelector('img,video');
      openOv(name || 'work', creditsFor(spot.dataset.spot), still && (still.poster || (still.tagName === 'IMG' && still.src)));
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && ov.dataset.open === 'true') closeOv();
    // trap focus inside the overlay
    if (e.key === 'Tab' && ov.dataset.open === 'true') {
      var f = ov.querySelectorAll('a[href],button:not([disabled]):not([hidden]),video,iframe');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------------------------------------------------------
     Tile video: plays while you hover (or tab to) a tile, then returns to
     its cover. Tiles whose film only exists on Vimeo use a silent,
     control-free Vimeo player in the same way. Touch screens have no hover,
     so there a tile plays while it's on screen instead.
  --------------------------------------------------------------- */
  var VIMEO = 'https://player.vimeo.com';
  var canHover = matchMedia('(hover: hover)').matches;

  function videoClip(v) {
    return {
      // fetch just enough up front that playing starts without a wait
      ready: function () { if (v.preload === 'none') v.preload = 'metadata'; },
      play: function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); },
      stop: function () {
        v.pause();
        if (canHover) v.load();   // back to the cover image
      }
    };
  }

  function vimeoClip(tile, id, moving) {
    var still = tile.querySelector('img');
    var frame = null, live = false, wanted = false, w = 0, h = 0;
    still.classList.add('tile-still');
    function send(method, value) {
      frame.contentWindow.postMessage(JSON.stringify({ method: method, value: value }), VIMEO);
    }
    // fill the tile whatever the film's shape, like object-fit:cover
    function fit() {
      if (!w || !h || !tile.clientWidth) return;
      var k = Math.max(tile.clientWidth / w, tile.clientHeight / h);
      frame.style.width = Math.ceil(w * k) + 2 + 'px';
      frame.style.height = Math.ceil(h * k) + 2 + 'px';
    }
    function mount() {
      if (frame) return;
      frame = document.createElement('iframe');
      frame.className = 'tile-vimeo';
      frame.src = VIMEO + '/video/' + id + '?dnt=1&background=1&autoplay=0&muted=1&loop=1';
      frame.allow = 'autoplay';
      frame.tabIndex = -1;
      frame.title = 'preview';
      frame.setAttribute('aria-hidden', 'true');
      still.before(frame);
      window.addEventListener('resize', fit);
      window.addEventListener('message', function (e) {
        if (e.origin !== VIMEO || e.source !== frame.contentWindow) return;
        var d = e.data;
        if (typeof d === 'string') { try { d = JSON.parse(d); } catch (err) { return; } }
        if (d.event === 'ready') {
          live = true;
          send('addEventListener', 'play');
          send('addEventListener', 'timeupdate');
          send('getVideoWidth');
          send('getVideoHeight');
          if (wanted) send('play');
        }
        else if (d.method === 'getVideoWidth') { w = d.value; fit(); }
        else if (d.method === 'getVideoHeight') { h = d.value; fit(); }
        else if (d.event === 'play' && !wanted) send('pause');
        else if (d.event === 'timeupdate' || d.event === 'playProgress') moving();
      });
    }
    return {
      ready: mount,
      play: function () { wanted = true; mount(); fit(); if (live) send('play'); },
      stop: function () { wanted = false; if (live) { send('pause'); send('setCurrentTime', 0); } }
    };
  }

  var clips = new Map();
  document.querySelectorAll('.tile').forEach(function (tile) {
    var v = tile.querySelector('video');
    var c = CREDITS[tile.dataset.spot];
    if (!v && !(c && c.vimeo && tile.querySelector('img'))) return;
    var on = false;
    function moving() { if (on) tile.classList.add('is-playing'); }
    var clip = v ? videoClip(v) : vimeoClip(tile, c.vimeo, moving);
    function start() { on = true; clip.play(); }
    function stop() {
      on = false;
      tile.classList.remove('is-playing');
      clip.stop();
    }
    clips.set(tile, { ready: clip.ready, start: start, stop: stop });
    if (!canHover) return;
    function leave() {
      if (!tile.matches(':hover') && !tile.matches(':focus-visible')) stop();
    }
    tile.addEventListener('mouseenter', start);
    tile.addEventListener('mouseleave', leave);
    tile.addEventListener('focus', function () { if (tile.matches(':focus-visible')) start(); });
    tile.addEventListener('blur', leave);
  });
  if ('IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var clip = clips.get(e.target);
        if (e.isIntersecting) clip.ready();
        if (canHover || reduced) return;
        if (e.isIntersecting) clip.start(); else clip.stop();
      });
    }, { threshold: 0.25 });
    clips.forEach(function (clip, tile) { vo.observe(tile); });
  }

  /* ---------------------------------------------------------------
     In-page anchors have to move the scroller, not the window.
  --------------------------------------------------------------- */
  var scroller = document.getElementById('scroller');
  document.addEventListener('click', function (e) {
    if (!scroller) return;
    // homepage scrolls the page itself, so the browser handles its anchors
    if (getComputedStyle(scroller).overflowY === 'visible') return;
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    scroller.scrollTo({
      top: target.offsetTop,
      behavior: reduced ? 'auto' : 'smooth'
    });
  });
})();
