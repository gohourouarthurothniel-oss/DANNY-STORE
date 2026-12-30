/* =========================================================
   Danny Store : voile de chargement bref.
   Lève le voile sur site:ready pour l'entrée du héros,
   et au plus tard après 1,4 s quoi qu'il arrive.
   ========================================================= */

(function () {
  'use strict';

  var root = document.documentElement;
  var loader = document.getElementById('site-loader');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!loader) {
    root.classList.remove('is-loading');
    root.classList.add('is-ready');
    return;
  }

  var start = window.performance && window.performance.now ? window.performance.now() : Date.now();
  var minVisible = reduce ? 80 : 520;
  var maxVisible = reduce ? 320 : 1400;
  var finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    root.classList.remove('is-loading');
    root.classList.add('is-ready');
    loader.classList.add('is-done');
    document.dispatchEvent(new CustomEvent('site:ready'));
    window.setTimeout(function () {
      loader.hidden = true;
      loader.setAttribute('aria-hidden', 'true');
    }, reduce ? 40 : 450);
  }

  function schedule() {
    var elapsed = (window.performance && window.performance.now ? window.performance.now() : Date.now()) - start;
    window.setTimeout(finish, Math.max(0, minVisible - elapsed));
  }

  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule, { once: true });
  }
  window.setTimeout(finish, maxVisible);
})();
