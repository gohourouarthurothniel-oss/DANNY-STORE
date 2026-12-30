/* =========================================================
   Danny Store : chorégraphie GSAP + Lenis
   - Défilement fluide Lenis (pointeur fin, mouvement autorisé)
   - Entrée du héros : lignes masquées, texte en flou doux,
     vêtement révélé par volet, parallaxe souris + sortie scroll
   - Lookbook : défilement horizontal épinglé (repli scroll natif sinon)
   - Révélations au scroll en cascade (stagger 0,06 s)
   - Boutons magnétiques du héros
   Tout est désactivé avec prefers-reduced-motion.
   ========================================================= */

(function () {
  'use strict';

  var gsap = window.gsap;
  if (!gsap) return;
  var ScrollTrigger = window.ScrollTrigger;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = reduceQuery.matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- Lenis + ancres ---------- */
  function setupLenis() {
    if (reduce || !finePointer || !window.Lenis) return null;
    var lenis = new window.Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      anchors: false,
      respectReducedMotion: true
    });
    if (ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (time) {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      };
      window.requestAnimationFrame(raf);
    }
    document.addEventListener('click', function (e) {
      var link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link || link.target === '_blank') return;
      var href = link.getAttribute('href');
      if (!href || href === '#') return;
      var target = href === '#top' ? document.body : document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      if (href === '#top') {
        lenis.scrollTo(0, { duration: 1.1 });
        return;
      }
      /* Le pin du lookbook déplace les sections suivantes pendant le trajet :
         après l'arrivée, on recale précisément sous l'en-tête. */
      lenis.scrollTo(target, {
        duration: 1.15,
        onComplete: function () {
          var top = target.getBoundingClientRect().top;
          var margin = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 88;
          var delta = top - margin;
          if (Math.abs(delta) > 4) {
            lenis.scrollTo(window.scrollY + delta, { duration: 0.45 });
          }
        }
      });
    });
    window.addEventListener('pagehide', function () { lenis.destroy(); }, { once: true });
    return lenis;
  }

  /* ---------- Entrée du héros ---------- */
  function setupHeroIntro() {
    var hero = $('.hero');
    if (!hero || reduce) return;

    var lines = $$('.hero-line__inner', hero);
    var fades = $$('[data-hero-fade]', hero);
    var garment = $('.hero__garment-wrap', hero);
    var garmentImg = $('.hero__garment', hero);
    var tag = $('.hero__tag', hero);
    var word = $('#hero-word', hero);

    if (lines.length) gsap.set(lines, { yPercent: 115 });
    if (fades.length) gsap.set(fades, { opacity: 0, y: 20, filter: 'blur(6px)' });
    if (garment) gsap.set(garment, { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' });
    if (garmentImg) gsap.set(garmentImg, { scale: 1.12 });
    if (tag) gsap.set(tag, { opacity: 0, y: 16, scale: 0.94 });
    if (word) gsap.set(word, { opacity: 0, xPercent: 4 });

    var ambient = false;
    function startAmbient() {
      if (ambient || reduce) return;
      ambient = true;
      if (garmentImg) {
        gsap.to(garmentImg, { y: -6, duration: 4.8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      }
    }

    var tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' }, onComplete: startAmbient });
    if (word) tl.to(word, { opacity: 1, xPercent: 0, duration: 1.5 }, 0);
    if (garment) {
      tl.to(garment, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'power4.out' }, 0.15);
    }
    if (garmentImg) tl.to(garmentImg, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0.15);
    if (lines.length) tl.to(lines, { yPercent: 0, duration: 1.05, stagger: 0.07, ease: 'power4.out' }, 0.3);
    if (fades.length) tl.to(fades, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.85, stagger: 0.06 }, 0.55);
    if (tag) tl.to(tag, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.6)' }, 0.95);

    var started = false;
    function start() {
      if (started) return;
      started = true;
      tl.play(0);
    }
    if (document.documentElement.classList.contains('is-loading')) {
      document.addEventListener('site:ready', start, { once: true });
      window.setTimeout(start, 2000);
    } else {
      window.requestAnimationFrame(start);
    }
  }

  /* ---------- Parallaxe souris du héros ---------- */
  function setupHeroParallax() {
    if (reduce || !finePointer) return;
    var hero = $('.hero');
    var visual = $('#hero-visual');
    if (!hero || !visual) return;
    gsap.set(visual, { transformPerspective: 1000 });

    var layers = $$('[data-depth]', hero).map(function (el) {
      return {
        depth: parseFloat(el.getAttribute('data-depth')) || 0,
        xTo: gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3.out' }),
        yTo: gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3.out' })
      };
    });

    hero.addEventListener('pointermove', function (e) {
      var rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      var ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      layers.forEach(function (layer) {
        layer.xTo(gsap.utils.clamp(-1, 1, nx) * layer.depth * 0.55);
        layer.yTo(gsap.utils.clamp(-1, 1, ny) * layer.depth * 0.4);
      });
    });
    hero.addEventListener('pointerleave', function () {
      layers.forEach(function (layer) { layer.xTo(0); layer.yTo(0); });
    });
  }

  /* ---------- Boutons magnétiques ---------- */
  function setupMagnetic() {
    if (reduce || !finePointer) return;
    $$('.is-magnetic').forEach(function (btn) {
      var xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
      var yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
      btn.addEventListener('pointermove', function (e) {
        var rect = btn.getBoundingClientRect();
        var dx = e.clientX - (rect.left + rect.width / 2);
        var dy = e.clientY - (rect.top + rect.height / 2);
        xTo(gsap.utils.clamp(-8, 8, dx * 0.14));
        yTo(gsap.utils.clamp(-6, 6, dy * 0.18));
      });
      btn.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
      btn.addEventListener('pointerdown', function () {
        gsap.to(btn, { scale: 0.97, duration: 0.14, ease: 'power3.out' });
      });
      btn.addEventListener('pointerup', function () {
        gsap.to(btn, { scale: 1, duration: 0.22, ease: 'power3.out' });
      });
    });
  }

  /* ---------- Révélations au scroll ---------- */
  function setupReveals() {
    if (reduce || !ScrollTrigger) return;

    $$('[data-reveal]').forEach(function (el) {
      gsap.fromTo(el,
        { opacity: 0, y: 26 },
        {
          opacity: 1, y: 0, duration: 0.85, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
    });

    /* Cartes produits : cascade courte à l’entrée dans la grille. */
    gsap.set('.product-card', { opacity: 0, y: 24 });
    ScrollTrigger.batch('.product-card', {
      start: 'top 92%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out', overwrite: true });
      }
    });

    /* Parallaxe interne de l’éditorial. */
    var inner = $('#editorial-media-inner img');
    if (inner) {
      gsap.fromTo(inner, { yPercent: -6 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: {
          trigger: '.editorial__media',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    }

    /* Sortie du héros : le mot géant glisse pendant le défilement. */
    var word = $('#hero-word');
    if (word) {
      gsap.to(word, {
        xPercent: -10, ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }
  }

  /* ---------- Campagne : story-scroll épinglé après le héros ----------
     Trois temps plein écran pilotés par le défilement vertical :
     1. titre géant sur image centrale + tuiles produits flottantes
     2. triptyque qui s'ouvre depuis le centre, titre par-dessus
     3. rangée de produits qui monte en cascade
     Sans mouvement autorisé, les trois temps restent empilés et lisibles. */
  function setupCampaign() {
    var section = $('#campagne');
    if (!section || reduce || !ScrollTrigger) return;

    var mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      section.classList.add('is-story');

      var centerMedia = $('.campaign__center-media', section);
      var centerImg = $('.campaign__center-media img', section);
      var tiles = $$('.campaign__tile', section);
      var title1 = $$('.campaign__beat--hero .c-line__inner', section);
      var cta1 = $('.campaign__cta1', section);
      var panels = $('.campaign__panels', section);
      var panelImgs = $$('.c-panel img', section);
      var title2 = $$('.campaign__beat--triptych .c-line__inner', section);
      var sub2 = $('.campaign__sub', section);
      var cta2 = $('.campaign__cta2', section);
      var beat2 = $('.campaign__beat--triptych', section);
      var beat3 = $('.campaign__beat--row', section);
      var title3 = $$('.campaign__title--row .c-line__inner', section);
      var cards = $$('.c-product', section);
      var fill = $('[data-campaign-fill]', section);
      var current = $('[data-campaign-current]', section);

      gsap.set(centerMedia, { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(centerImg, { scale: 1.18 });
      gsap.set(tiles, { autoAlpha: 0, scale: 0.85, y: 24 });
      gsap.set(title1, { yPercent: 115 });
      gsap.set(cta1, { autoAlpha: 0, y: 14 });
      gsap.set(panels, { clipPath: 'inset(50% 50% 50% 50%)' });
      gsap.set(title2, { yPercent: 115 });
      gsap.set([sub2, cta2], { autoAlpha: 0, y: 16 });
      gsap.set(beat3, { autoAlpha: 0 });
      gsap.set(title3, { yPercent: 115 });
      gsap.set(cards, { autoAlpha: 0, y: 36 });

      var tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=260%',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            if (fill) fill.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')';
            if (current) {
              var n = self.progress < 0.36 ? 1 : (self.progress < 0.72 ? 2 : 3);
              current.textContent = '0' + n;
            }
          }
        }
      });

      tl.to(centerMedia, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.inOut' }, 0)
        .to(centerImg, { scale: 1, duration: 1.5, ease: 'power2.out' }, 0)
        .to(title1, { yPercent: 0, duration: 0.7, stagger: 0.07, ease: 'power4.out' }, 0.25)
        .to(tiles, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, stagger: 0.06 }, 0.55)
        .to(cta1, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.85)
        .to(tiles, { y: -14, duration: 0.6, ease: 'sine.inOut' }, 1.1)
        .to(tiles, { autoAlpha: 0, y: -26, duration: 0.4, stagger: 0.03 }, 1.55)
        .to(title1, { yPercent: -115, duration: 0.45, stagger: 0.05 }, 1.55)
        .to(cta1, { autoAlpha: 0, duration: 0.3 }, 1.55)
        .to(panels, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.85, ease: 'power3.inOut' }, 1.8)
        .to(panelImgs, { scale: 1.05, duration: 1.3, ease: 'none' }, 2.0)
        .to(title2, { yPercent: 0, duration: 0.65, stagger: 0.07, ease: 'power4.out' }, 2.3)
        .to([sub2, cta2], { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08 }, 2.6)
        .to(title2, { yPercent: -115, duration: 0.45, stagger: 0.05 }, 3.35)
        .to([sub2, cta2], { autoAlpha: 0, y: -14, duration: 0.35 }, 3.35)
        .to(beat2, { autoAlpha: 0, scale: 0.985, duration: 0.5, ease: 'power2.inOut' }, 3.4)
        .to(beat3, { autoAlpha: 1, duration: 0.45 }, 3.45)
        .to(title3, { yPercent: 0, duration: 0.65, stagger: 0.07, ease: 'power4.out' }, 3.6)
        .to(cards, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.07 }, 3.85)
        .to({}, { duration: 0.3 });

      return function () {
        section.classList.remove('is-story');
        tl.scrollTrigger && tl.scrollTrigger.kill();
        tl.kill();
        gsap.set([centerMedia, panels], { clearProps: 'clipPath' });
        gsap.set([centerImg, tiles, title1, title2, title3, cta1, sub2, cta2, beat3, beat2, cards, panelImgs],
          { clearProps: 'transform,opacity,visibility,scale' });
        if (fill) fill.style.transform = 'scaleX(0)';
        if (current) current.textContent = '01';
      };
    });
  }

  /* ---------- Le portant : story-scroll vertical → horizontal épinglé ----------
     Le défilement vertical fait défiler tous les cintres ; ils se balancent
     selon la vitesse puis se stabilisent. Repli natif si mouvement réduit. */
  function setupRailStory() {
    var section = $('#portant');
    var track = $('#rail-track');
    var viewport = $('#rail-viewport');
    var fill = $('#rail-progress-fill');
    if (!section || !track || !viewport || reduce || !ScrollTrigger) return;

    var mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      section.classList.add('is-story');
      var items = $$('.rail-item', track);
      gsap.set(items, { transformOrigin: '50% 11px' });
      var swayTos = items.map(function (item, i) {
        return gsap.quickTo(item, 'rotation', { duration: 0.55 + i * 0.03, ease: 'power3.out' });
      });
      var settle = null;

      var getAmount = function () {
        return Math.max(0, track.scrollWidth - viewport.clientWidth);
      };

      var tween = gsap.to(track, {
        x: function () { return -getAmount(); },
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          /* Distance de défilement majorée : chaque pièce a le temps de passer au centre. */
          end: function () { return '+=' + getAmount() * 1.8; },
          pin: true,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            if (fill) fill.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')';
            var activeIndex = Math.round(self.progress * (items.length - 1));
            items.forEach(function (item, i) {
              item.classList.toggle('is-active', i === activeIndex);
            });
            var target = gsap.utils.clamp(-6, 6, -self.getVelocity() / 350);
            swayTos.forEach(function (to) { to(target); });
            if (settle) settle.kill();
            settle = gsap.delayedCall(0.16, function () {
              swayTos.forEach(function (to) { to(0); });
            });
          }
        }
      });

      return function () {
        section.classList.remove('is-story');
        if (settle) settle.kill();
        tween.scrollTrigger && tween.scrollTrigger.kill();
        tween.kill();
        gsap.set(track, { x: 0 });
        gsap.set(items, { clearProps: 'transform' });
        items.forEach(function (item) { item.classList.remove('is-active'); });
        if (fill) fill.style.transform = 'scaleX(0)';
      };
    });
  }

  /* ---------- Lookbook : story-scroll horizontal épinglé ----------
     Le défilement vertical pilote la traversée des panneaux, sur mobile
     comme sur bureau. Repli en scroll horizontal natif si mouvement réduit. */
  function setupLookbook() {
    var section = $('#lookbook');
    var track = $('#lookbook-track');
    var viewport = $('#lookbook-viewport');
    var progressFill = $('#lookbook-progress-fill');
    if (!section || !track || !viewport || reduce || !ScrollTrigger) return;

    var mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      viewport.classList.add('is-pinned');
      section.classList.add('is-pinned');
      var created = [];

      var getAmount = function () {
        return Math.max(0, track.scrollWidth - viewport.clientWidth);
      };
      var tween = gsap.to(track, {
        x: function () { return -getAmount(); },
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: function () { return '+=' + getAmount(); },
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            var current = document.querySelector('[data-look-current]');
            if (current) {
              var n = Math.min(3, Math.max(1, Math.ceil(self.progress * 3)));
              current.textContent = '0' + n;
            }
            if (progressFill) {
              progressFill.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')';
            }
          }
        }
      });
      created.push(tween.scrollTrigger);

      /* Parallaxe interne : chaque photo glisse dans son cadre. */
      $$('.look-photo', track).forEach(function (panel) {
        var img = $('img', panel);
        if (!img) return;
        gsap.set(img, { scale: 1.14 });
        var parallax = gsap.fromTo(img, { xPercent: -5 }, {
          xPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: panel,
            containerAnimation: tween,
            start: 'left right',
            end: 'right left',
            scrub: true
          }
        });
        created.push(parallax.scrollTrigger);
      });

      /* Légendes : fondu montant à l’entrée du panneau. */
      $$('.look-photo figcaption', track).forEach(function (caption) {
        var panel = caption.closest('.look-photo');
        var fade = gsap.fromTo(caption, { opacity: 0, y: 16 }, {
          opacity: 1, y: 0, duration: 0.55, ease: 'power3.out',
          scrollTrigger: {
            trigger: panel,
            containerAnimation: tween,
            start: 'left 65%',
            toggleActions: 'play none none reverse'
          }
        });
        created.push(fade.scrollTrigger);
      });

      /* Le panneau d’introduction se retire en douceur pendant la traversée. */
      var introInner = $$('.look-panel--intro > *', track);
      if (introInner.length) {
        var drift = gsap.to(introInner, {
          opacity: 0.18,
          y: -26,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: '.look-panel--intro',
            containerAnimation: tween,
            start: 'left 35%',
            end: 'right 35%',
            scrub: true
          }
        });
        created.push(drift.scrollTrigger);
      }

      /* Panneau final : montée douce à l’arrivée. */
      var endPanel = $('.look-panel--end', track);
      if (endPanel) {
        var endInner = $$('h3, .btn', endPanel);
        var endFade = gsap.fromTo(endInner, { opacity: 0, y: 26 }, {
          opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out',
          scrollTrigger: {
            trigger: endPanel,
            containerAnimation: tween,
            start: 'left 72%',
            toggleActions: 'play none none reverse'
          }
        });
        created.push(endFade.scrollTrigger);
      }

      return function () {
        viewport.classList.remove('is-pinned');
        section.classList.remove('is-pinned');
        created.forEach(function (trigger) { if (trigger) trigger.kill(); });
        tween.kill();
        gsap.set(track, { x: 0 });
        $$('.look-photo img', track).forEach(function (img) { gsap.set(img, { clearProps: 'transform' }); });
        $$('.look-photo figcaption, .look-panel--intro > *, .look-panel--end h3, .look-panel--end .btn', track)
          .forEach(function (el) { gsap.set(el, { clearProps: 'transform,opacity' }); });
        if (progressFill) progressFill.style.transform = 'scaleX(0)';
      };
    });
  }

  if (reduceQuery.addEventListener) {
    reduceQuery.addEventListener('change', function (e) {
      if (e.matches && window.ScrollTrigger) window.ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    });
  }

  function init() {
    if (reduce) return;
    setupLenis();
    setupHeroIntro();
    setupHeroParallax();
    setupMagnetic();
    setupCampaign();
    setupRailStory();
    setupReveals();
    setupLookbook();
    if (ScrollTrigger) {
      window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
