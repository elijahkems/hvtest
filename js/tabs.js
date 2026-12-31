/* Section tabs stick under the nav. Tapping one brings the start of its
   section up to them: always on phones, where they peek in under the landing
   film; on larger screens only when you're already further down the list. */
(function () {
  'use strict';
  var glide = !matchMedia('(prefers-reduced-motion: reduce)').matches ||
              /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var phone = matchMedia('(max-width: 767.98px)');
  document.addEventListener('click', function (e) {
    var tab = e.target.closest('.filters .filter');
    if (!tab) return;
    var tabs = tab.closest('.filters');
    var bar = document.querySelector('.nav').offsetHeight;
    // the wrapper doesn't stick, so it gives the tabs' real place on the page
    var top = tabs.parentElement.getBoundingClientRect().top +
              parseFloat(getComputedStyle(tabs.parentElement).paddingTop) +
              parseFloat(getComputedStyle(tabs).marginTop) - bar;
    if (!phone.matches && top > -1) return;
    window.scrollTo({ top: Math.ceil(window.scrollY + top), behavior: glide ? 'smooth' : 'instant' });
  });
})();
