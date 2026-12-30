/* =========================================================
   Danny Store : boutique (catalogue, filtres, tailles, panier)
   Panier local, aucune donnée inventée hors catalogue fictif.
   ========================================================= */

(function () {
  'use strict';

  var PRODUCTS = typeof DANNY_PRODUCTS !== 'undefined' ? DANNY_PRODUCTS : [];
  var CATEGORIES = typeof DANNY_CATEGORIES !== 'undefined' ? DANNY_CATEGORIES : [];
  var byId = new Map(PRODUCTS.map(function (p) { return [p.id, p]; }));
  var STORAGE_KEY = 'danny-cart-v1';
  var MAX_QTY = 99;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ESCAPES[c]; });
  }
  function formatPrice(v) {
    return new Intl.NumberFormat('fr-FR').format(v).replace(/[\u202f\u00a0]/g, ' ') + ' FCFA';
  }

  var cart = [];
  var activeFilter = 'all';
  var toastTimer = 0;
  var lastCartTrigger = null;

  /* ---------- Toast ---------- */
  function showToast(message) {
    var toast = $('#toast');
    var msg = $('#toast-message');
    if (!toast || !msg) return;
    msg.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 2800);
  }

  /* ---------- Panier local ---------- */
  function loadCart() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      var merged = new Map();
      parsed.forEach(function (item) {
        if (!item || typeof item !== 'object') return;
        var product = byId.get(String(item.id || ''));
        if (!product) return;
        var size = String(item.size || product.defaultSize);
        if (product.sizes.indexOf(size) === -1) size = product.defaultSize;
        var qty = Math.min(MAX_QTY, Math.floor(Number(item.qty)) || 0);
        if (qty < 1) return;
        var key = product.id + '|' + size;
        merged.set(key, { id: product.id, size: size, qty: Math.min(MAX_QTY, (merged.get(key) || { qty: 0 }).qty + qty) });
      });
      return Array.from(merged.values());
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* mémoire seule */ }
  }

  function cartTotalQty() {
    return cart.reduce(function (t, l) { return t + l.qty; }, 0);
  }
  function cartSubtotal() {
    return cart.reduce(function (t, l) {
      var p = byId.get(l.id);
      return t + (p ? p.price * l.qty : 0);
    }, 0);
  }

  function bumpCounts() {
    $$('[data-cart-count]').forEach(function (el) {
      el.classList.remove('is-bumped');
      void el.offsetWidth;
      el.classList.add('is-bumped');
      window.setTimeout(function () { el.classList.remove('is-bumped'); }, 320);
    });
  }

  function addToCart(productId, size, sourceButton) {
    var product = byId.get(productId);
    if (!product) return;
    var chosen = size || product.defaultSize;
    var line = cart.find(function (l) { return l.id === productId && l.size === chosen; });
    if (line) {
      line.qty = Math.min(MAX_QTY, line.qty + 1);
    } else {
      cart.push({ id: productId, size: chosen, qty: 1 });
    }
    saveCart();
    renderCart();
    bumpCounts();
    if (sourceButton) pulseAddButton(sourceButton);
    showToast(product.name + ' (taille ' + chosen + ') ajouté au panier.');
    announceCart();
  }

  function pulseAddButton(button) {
    button.classList.add('is-added');
    var label = button.querySelector('.add-btn__label');
    var previous = label ? label.textContent : '';
    if (label) label.textContent = 'Ajouté';
    var timer = Number(button.dataset.resetTimer || 0);
    if (timer) window.clearTimeout(timer);
    button.dataset.resetTimer = String(window.setTimeout(function () {
      button.classList.remove('is-added');
      if (label) label.textContent = previous;
      delete button.dataset.resetTimer;
    }, 1300));
  }

  function announceCart() {
    var status = $('#cart-status');
    if (status) status.textContent = cartTotalQty() + ' article(s) dans le panier.';
  }

  function renderCart() {
    var qty = cartTotalQty();
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = String(qty);
      el.hidden = qty === 0;
    });

    var empty = $('#cart-empty');
    var filled = $('#cart-filled');
    var footer = $('#cart-footer');
    var items = $('#cart-items');
    if (empty) empty.hidden = cart.length > 0;
    if (filled) filled.hidden = cart.length === 0;
    if (footer) footer.hidden = cart.length === 0;
    if (!items) return;

    items.innerHTML = cart.map(function (line) {
      var p = byId.get(line.id);
      return '' +
        '<li class="cart-item" data-line-id="' + esc(line.id) + '" data-line-size="' + esc(line.size) + '">' +
          '<img class="cart-item__thumb" src="' + esc(p.image) + '" width="120" height="120" alt="" decoding="async">' +
          '<div class="cart-item__main">' +
            '<div class="cart-item__head">' +
              '<div><h3 class="cart-item__name">' + esc(p.name) + '</h3>' +
              '<p class="cart-item__meta">Taille ' + esc(line.size) + ' · ' + formatPrice(p.price) + '</p></div>' +
              '<button class="cart-item__remove" type="button" data-cart-remove aria-label="Retirer ' + esc(p.name) + ' taille ' + esc(line.size) + '">' +
                '<svg class="icon" aria-hidden="true"><use href="#icon-close"></use></svg></button>' +
            '</div>' +
            '<div class="cart-item__foot">' +
              '<div class="qty" role="group" aria-label="Quantité pour ' + esc(p.name) + '">' +
                '<button class="qty__btn" type="button" data-cart-dec aria-label="Diminuer la quantité"><svg class="icon" aria-hidden="true"><use href="#icon-minus"></use></svg></button>' +
                '<span class="qty__value" data-cart-qty-value>' + line.qty + '</span>' +
                '<button class="qty__btn" type="button" data-cart-inc aria-label="Augmenter la quantité"><svg class="icon" aria-hidden="true"><use href="#icon-plus"></use></svg></button>' +
              '</div>' +
              '<p class="cart-item__line-total">' + formatPrice(p.price * line.qty) + '</p>' +
            '</div>' +
          '</div>' +
        '</li>';
    }).join('');

    $$('[data-cart-subtotal]').forEach(function (el) {
      el.textContent = formatPrice(cartSubtotal());
    });
  }

  function changeQty(lineEl, delta) {
    var id = lineEl.getAttribute('data-line-id');
    var size = lineEl.getAttribute('data-line-size');
    var line = cart.find(function (l) { return l.id === id && l.size === size; });
    if (!line) return;
    line.qty = Math.min(MAX_QTY, Math.max(0, line.qty + delta));
    if (line.qty === 0) {
      cart = cart.filter(function (l) { return l !== line; });
    }
    saveCart();
    renderCart();
    announceCart();
  }

  function removeLine(lineEl) {
    var id = lineEl.getAttribute('data-line-id');
    var size = lineEl.getAttribute('data-line-size');
    cart = cart.filter(function (l) { return !(l.id === id && l.size === size); });
    saveCart();
    renderCart();
    announceCart();
  }

  /* ---------- Drawer panier ---------- */
  function syncScrollLock(dialog) {
    var open = dialog && dialog.open;
    document.body.classList.toggle('no-scroll', !!open);
  }

  function openCart() {
    var dialog = $('#cart-drawer');
    if (!dialog || dialog.open) return;
    lastCartTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    renderCart();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    syncScrollLock(dialog);
    window.requestAnimationFrame(function () {
      var btn = dialog.querySelector('[data-close-cart]');
      if (btn) btn.focus({ preventScroll: true });
    });
  }

  function closeCart() {
    var dialog = $('#cart-drawer');
    if (!dialog || !dialog.open) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    syncScrollLock(dialog);
    if (lastCartTrigger && document.contains(lastCartTrigger)) {
      lastCartTrigger.focus({ preventScroll: true });
    }
    lastCartTrigger = null;
  }

  /* ---------- Catalogue ---------- */
  function categoryLabel(id) {
    var c = CATEGORIES.find(function (x) { return x.id === id; });
    return c ? c.label : '';
  }

  function renderFilters() {
    var holder = $('#collection-filters');
    if (!holder) return;
    var options = [{ id: 'all', label: 'Tout', count: PRODUCTS.length }].concat(
      CATEGORIES.map(function (c) {
        return {
          id: c.id,
          label: c.label,
          count: PRODUCTS.filter(function (p) { return p.category === c.id; }).length
        };
      })
    );
    holder.innerHTML = options.map(function (o) {
      return '<button class="filter-btn' + (o.id === activeFilter ? ' is-active' : '') + '" type="button" data-filter="' + esc(o.id) + '" aria-pressed="' + (o.id === activeFilter) + '">' +
        '<span>' + esc(o.label) + '</span><span class="filter-btn__count">' + o.count + '</span></button>';
    }).join('');
  }

  function sizePills(product) {
    return '<div class="size-row" role="group" aria-label="Choisir la taille pour ' + esc(product.name) + '">' +
      product.sizes.map(function (size) {
        var selected = size === product.defaultSize;
        return '<button class="size-pill' + (selected ? ' is-selected' : '') + '" type="button" data-size="' + esc(size) + '" aria-pressed="' + selected + '">' + esc(size) + '</button>';
      }).join('') +
      '</div>';
  }

  function renderProducts() {
    var grid = $('#product-grid');
    if (!grid) return;
    grid.innerHTML = PRODUCTS.map(function (p) {
      var visible = activeFilter === 'all' || p.category === activeFilter;
      return '' +
        '<article class="product-card" data-product-id="' + esc(p.id) + '"' + (visible ? '' : ' hidden') + '>' +
          '<div class="product-card__media">' +
            '<img src="' + esc(p.image) + '" width="800" height="1000" alt="Photo d’illustration : ' + esc(p.name) + '" loading="lazy" decoding="async">' +
            (p.tag ? '<span class="product-card__tag">' + esc(p.tag) + '</span>' : '') +
          '</div>' +
          '<div class="product-card__body">' +
            '<p class="product-card__category">' + esc(categoryLabel(p.category)) + '</p>' +
            '<h3 class="product-card__name">' + esc(p.name) + '</h3>' +
            '<p class="product-card__desc">' + esc(p.description) + '</p>' +
            sizePills(p) +
            '<div class="product-card__foot">' +
              '<p class="price"><strong>' + formatPrice(p.price).replace(' FCFA', '') + '</strong><span>FCFA</span></p>' +
              '<button class="add-btn" type="button" data-add="' + esc(p.id) + '" aria-label="Ajouter ' + esc(p.name) + ' au panier">' +
                '<svg class="icon" aria-hidden="true"><use href="#icon-plus"></use></svg>' +
                '<span class="add-btn__label">Ajouter</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</article>';
    }).join('');

    var count = PRODUCTS.filter(function (p) {
      return activeFilter === 'all' || p.category === activeFilter;
    }).length;
    var countEl = $('#collection-count');
    if (countEl) countEl.textContent = String(count);
    var status = $('#collection-status');
    if (status) status.textContent = count + ' pièce(s) affichée(s).';

    /* Révélation douce des cartes visibles (si GSAP est chargé, motion.js
       prend le relais via les attributs data-reveal déjà présents). */
    if (window.ScrollTrigger && window.gsap) {
      window.ScrollTrigger.refresh();
    }
  }

  function applyFilter(id) {
    activeFilter = id;
    $$('#collection-filters [data-filter]').forEach(function (btn) {
      var on = btn.getAttribute('data-filter') === id;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    $$('.product-card').forEach(function (card) {
      var product = byId.get(card.getAttribute('data-product-id'));
      card.hidden = !(activeFilter === 'all' || (product && product.category === activeFilter));
    });
    var count = $$('.product-card:not([hidden])').length;
    var countEl = $('#collection-count');
    if (countEl) countEl.textContent = String(count);
    var status = $('#collection-status');
    if (status) status.textContent = count + ' pièce(s) affichée(s).';
    if (window.ScrollTrigger) window.setTimeout(function () { window.ScrollTrigger.refresh(); }, 60);
  }

  /* ---------- Navigation mobile / en-tête ---------- */
  function setupMobileNav() {
    var toggle = $('.nav-toggle');
    var nav = $('#mobile-nav');
    if (!toggle || !nav) return;
    function setOpen(open) {
      nav.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation');
    }
    toggle.addEventListener('click', function () { setOpen(nav.hidden); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !nav.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function setupHeader() {
    var header = $('#site-header');
    if (!header) return;
    var ticking = false;
    function update() {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  /* ---------- Le portant : rail défilant, glisser, balancement ---------- */
  function setupRail() {
    var viewport = $('#rail-viewport');
    if (!viewport) return;

    var fill = $('#rail-progress-fill');
    var items = $$('.rail-item', viewport);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dragging = false;
    var startX = 0;
    var startScroll = 0;
    var moved = 0;
    var suppressClick = false;
    var lastLeft = viewport.scrollLeft;
    var settleTimer = 0;
    var swayTos = [];

    function maxScroll() {
      return Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    }

    if (window.gsap && !reduce && items.length) {
      window.gsap.set(items, { transformOrigin: '50% 11px' });
      swayTos = items.map(function (item, i) {
        return window.gsap.quickTo(item, 'rotation', {
          duration: 0.55 + i * 0.03,
          ease: 'power3.out'
        });
      });
    }

    function updateProgress() {
      var max = maxScroll();
      var ratio = max > 0 ? viewport.scrollLeft / max : 0;
      if (fill) fill.style.transform = 'scaleX(' + Math.min(1, Math.max(0, ratio)).toFixed(4) + ')';
    }

    function isStory() {
      var s = viewport.closest('.railshop');
      return !!(s && s.classList.contains('is-story'));
    }

    function onScroll() {
      /* En mode story-scroll, c'est GSAP qui pilote progression et balancement. */
      if (isStory()) return;
      updateProgress();
      if (!swayTos.length) return;
      var velocity = viewport.scrollLeft - lastLeft;
      lastLeft = viewport.scrollLeft;
      var target = Math.max(-7, Math.min(7, velocity * 0.05));
      swayTos.forEach(function (to) { to(target); });
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(function () {
        swayTos.forEach(function (to) { to(0); });
      }, 140);
    }
    viewport.addEventListener('scroll', onScroll, { passive: true });
    updateProgress();

    /* Glisser pour faire défiler le rail. */
    viewport.addEventListener('pointerdown', function (e) {
      if (isStory()) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      moved = 0;
      startX = e.clientX;
      startScroll = viewport.scrollLeft;
      viewport.classList.add('is-dragging');
      try { viewport.setPointerCapture(e.pointerId); } catch (err) { /* pointeur déjà terminé */ }
    });
    viewport.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      viewport.scrollLeft = startScroll - dx;
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove('is-dragging');
      if (moved > 8) suppressClick = true;
    }
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    viewport.addEventListener('click', function (e) {
      if (suppressClick) {
        suppressClick = false;
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    /* Molette verticale convertie en défilement du rail, sauf aux extrémités. */
    viewport.addEventListener('wheel', function (e) {
      if (isStory()) return;
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta) return;
      var max = maxScroll();
      var atStart = viewport.scrollLeft <= 0 && delta < 0;
      var atEnd = viewport.scrollLeft >= max && delta > 0;
      if (atStart || atEnd) return;
      e.preventDefault();
      viewport.scrollLeft += delta;
    }, { passive: false });
  }

  /* ---------- Newsletter (démonstration) ---------- */
  function setupNewsletter() {
    var form = $('#newsletter-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = $('#newsletter-email', form);
      var status = $('#newsletter-status');
      var value = input ? input.value.trim() : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        if (status) status.textContent = 'Indiquez une adresse e-mail valide.';
        if (input) input.focus();
        return;
      }
      if (status) status.textContent = 'Merci ! Vous recevrez les nouveautés Danny Store.';
      showToast('Inscription enregistrée. Bienvenue chez Danny Store.');
      form.reset();
    });
  }

  /* ---------- Événements globaux ---------- */
  function setupEvents() {
    document.addEventListener('click', function (e) {
      var opener = e.target.closest('[data-open-cart]');
      if (opener) { e.preventDefault(); openCart(); return; }

      var closer = e.target.closest('[data-close-cart]');
      if (closer) { e.preventDefault(); closeCart(); return; }

      var sizeBtn = e.target.closest('.size-pill');
      if (sizeBtn) {
        var card = sizeBtn.closest('.product-card');
        if (card) {
          $$('.size-pill', card).forEach(function (b) {
            var on = b === sizeBtn;
            b.classList.toggle('is-selected', on);
            b.setAttribute('aria-pressed', String(on));
          });
        }
        return;
      }

      var addBtn = e.target.closest('[data-add]');
      if (addBtn) {
        var cardEl = addBtn.closest('.product-card');
        var selected = cardEl ? $('.size-pill.is-selected', cardEl) : null;
        addToCart(addBtn.getAttribute('data-add'), selected ? selected.getAttribute('data-size') : undefined, addBtn);
        return;
      }

      var filterBtn = e.target.closest('[data-filter]');
      if (filterBtn) {
        applyFilter(filterBtn.getAttribute('data-filter'));
        return;
      }
    });

    var dialog = $('#cart-drawer');
    if (dialog) {
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog) { closeCart(); return; }
        var lineEl = e.target.closest('.cart-item');
        if (!lineEl) return;
        if (e.target.closest('[data-cart-inc]')) changeQty(lineEl, 1);
        else if (e.target.closest('[data-cart-dec]')) changeQty(lineEl, -1);
        else if (e.target.closest('[data-cart-remove]')) removeLine(lineEl);
      });
      dialog.addEventListener('close', function () {
        document.body.classList.remove('no-scroll');
        if (lastCartTrigger && document.contains(lastCartTrigger)) {
          lastCartTrigger.focus({ preventScroll: true });
        }
        lastCartTrigger = null;
      });
    }

    var checkout = $('#checkout-btn');
    if (checkout) {
      checkout.addEventListener('click', function () {
        if (!cart.length) return;
        showToast('Merci ! Commande de ' + formatPrice(cartSubtotal()) + ' simulée (démo).');
      });
    }
  }

  function init() {
    cart = loadCart();
    var year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
    renderFilters();
    renderProducts();
    renderCart();
    setupMobileNav();
    setupHeader();
    setupRail();
    setupNewsletter();
    setupEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
