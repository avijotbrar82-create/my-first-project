/* Nurtured Bloom PDP theme - vanilla JS, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Drawers (menu + cart) ---------- */
  var overlay = $('[data-overlay]');
  var openDrawer = null;
  function setDrawer(el, on) {
    if (!el) return;
    el.classList.toggle('is-open', on);
    el.setAttribute('aria-hidden', on ? 'false' : 'true');
    $$('[data-open="' + el.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
    overlay.hidden = false;
    requestAnimationFrame(function () { overlay.classList.toggle('is-on', on); });
    if (!on) setTimeout(function () { if (!openDrawer) overlay.hidden = true; }, 300);
    document.body.classList.toggle('nb-lock', on);
    openDrawer = on ? el : null;
    if (on) { var f = $('button,a', el); if (f) f.focus(); }
  }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (o) { var d = document.getElementById(o.getAttribute('data-open')); if (d) { e.preventDefault(); setDrawer(d, true); } return; }
    if (e.target.closest('[data-close]') || e.target === overlay) { if (openDrawer) setDrawer(openDrawer, false); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (openDrawer) setDrawer(openDrawer, false);
    var m = $('.nb-modal:not([hidden])'); if (m) closeModal(m);
  });

  /* ---------- Cart (Section Rendering API) ---------- */
  function refreshCart(openAfter) {
    return fetch(window.location.pathname + '?sections=cart-drawer', { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var html = new DOMParser().parseFromString(data['cart-drawer'], 'text/html');
        var fresh = $('[data-cart-drawer]', html); var cur = $('[data-cart-drawer]');
        if (fresh && cur) { cur.innerHTML = fresh.innerHTML; }
        return fetch('/cart.js').then(function (r) { return r.json(); });
      })
      .then(function (cart) {
        $$('[data-cart-count]').forEach(function (c) { c.textContent = cart.item_count; c.hidden = cart.item_count === 0; });
        if (openAfter) setDrawer($('[data-cart-drawer]'), true);
      });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-qty-change]'); if (!b) return;
    b.disabled = true;
    fetch('/cart/change.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ line: +b.getAttribute('data-qty-change'), quantity: +b.getAttribute('data-qty') }) })
      .then(function () { return refreshCart(false); });
  });

  /* ---------- Accordions (buy box + FAQ) ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-acc-btn]'); if (!b) return;
    var item = b.closest('[data-acc]'); var on = !item.classList.contains('is-open');
    item.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
  });

  /* ---------- Gallery ---------- */
  $$('[data-gallery]').forEach(function (g) {
    var track = $('[data-gallery-track]', g), thumbs = $$('[data-gallery-thumb]', g);
    function go(i) { var s = $('[data-gallery-slide="' + i + '"]', g); if (s) track.scrollTo({ left: s.offsetLeft, behavior: 'smooth' }); }
    thumbs.forEach(function (t) { t.addEventListener('click', function () { go(+t.getAttribute('data-gallery-thumb')); }); });
    track.addEventListener('scroll', function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      thumbs.forEach(function (t, n) { t.classList.toggle('is-active', n === i); });
      var a = thumbs[i]; if (a && a.parentNode.scrollTo) a.parentNode.scrollTo({ left: a.offsetLeft - 12, behavior: 'smooth' });
    }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') track.scrollBy({ left: track.clientWidth, behavior: 'smooth' });
      if (e.key === 'ArrowLeft') track.scrollBy({ left: -track.clientWidth, behavior: 'smooth' });
    });
  });

  /* ---------- Product form: offers, selling plans, add to cart ---------- */
  $$('[data-product-section]').forEach(function (sec) {
    var form = $('[data-product-form]', sec); if (!form) return;
    var atc = $('[data-atc]', form), label = $('[data-atc-label]', form), prices = $('[data-atc-prices]', form);
    var atcPrice = $('[data-atc-price]', form), atcCmp = $('[data-atc-compare]', form);
    var topPrice = $('[data-price]', sec), topCmp = $('[data-compare]', sec), err = $('[data-form-error]', form);
    var planInput = $('[data-selling-plan-input]', form);
    var addText = sec.getAttribute('data-add-label') || 'ADD TO CART';
    var soldOut = sec.getAttribute('data-sold-label') || 'SOLD OUT';

    function current() {
      return $('input[name="id"]:checked', form) || $('input[name="id"][data-single-variant]', form);
    }
    function render() {
      var c = current(); if (!c) return;
      var cmp = c.getAttribute('data-has-compare') === 'true', avail = c.getAttribute('data-available') === 'true';
      topPrice.textContent = atcPrice.textContent = c.getAttribute('data-price');
      [topCmp, atcCmp].forEach(function (el) { if (!el) return; el.textContent = c.getAttribute('data-compare'); el.hidden = !cmp; });
      atc.disabled = !avail; label.textContent = avail ? addText : soldOut; prices.hidden = !avail;
      $$('[data-offer]', form).forEach(function (o) { o.classList.toggle('is-selected', $('input', o).checked); });
      $$('[data-plans-for]', sec).forEach(function (g) { g.hidden = g.getAttribute('data-plans-for') !== c.value; });
      var once = $('[data-plan-radio][value=""]', sec); if (once) { once.checked = true; if (planInput) planInput.value = ''; }
      // keep the shareable URL in sync with the selected variant
      if (history.replaceState && c.value) { var u = new URL(location.href); u.searchParams.set('variant', c.value); history.replaceState({}, '', u); }
    }
    form.addEventListener('change', function (e) {
      if (e.target.matches('input[name="id"]')) render();
      if (e.target.matches('[data-plan-radio]') && planInput) planInput.value = e.target.value;
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = current(); if (!c || atc.disabled) return;
      var payload = { id: +c.value, quantity: 1 };
      if (planInput && planInput.value) payload.selling_plan = +planInput.value;
      err.hidden = true; atc.disabled = true; var prev = label.textContent; label.textContent = sec.getAttribute('data-adding-label') || 'ADDING…';
      fetch('/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
        .then(function () { return refreshCart(true); })
        .catch(function (j) { err.textContent = (j && (j.description || j.message)) || 'Could not add to cart.'; err.hidden = false; })
        .then(function () { atc.disabled = false; label.textContent = prev; });
    });
  });

  /* ---------- Delivery estimate (range or single date) ---------- */
  $$('[data-delivery]').forEach(function (el) {
    var min = +el.getAttribute('data-days'), max = +el.getAttribute('data-days-max') || min;
    var skip = el.getAttribute('data-skip-weekends') === 'true', loc = el.getAttribute('data-locale') || undefined;
    function add(n) { var d = new Date(), c = 0; while (c < n) { d.setDate(d.getDate() + 1); if (!skip || (d.getDay() % 6 !== 0)) c++; } return d; }
    var f = function (d) { try { return d.toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return d.toDateString(); } };
    var a = add(min), b = add(max);
    $('[data-delivery-date]', el).textContent = min === max ? f(a) : f(a) + ' and ' + f(b);
  });

  /* ---------- Countdown ---------- */
  $$('[data-countdown]').forEach(function (el) {
    var raw = el.getAttribute('data-countdown').trim().replace(' ', 'T'), tz = el.getAttribute('data-tz-offset') || '+00:00';
    var end = new Date(raw + ':00' + tz); if (isNaN(end)) { el.hidden = true; return; }
    var q = function (k) { return $('[data-cd="' + k + '"]', el); };
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    (function tick() {
      var s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      q('days').textContent = pad(Math.floor(s / 86400)); q('hrs').textContent = pad(Math.floor(s % 86400 / 3600));
      q('min').textContent = pad(Math.floor(s % 3600 / 60)); q('sec').textContent = pad(s % 60);
      if (s > 0) setTimeout(tick, 1000);
    })();
  });

  /* ---------- Read more (testimonial cards) ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-readmore-btn]'); if (!b) return; e.preventDefault();
    var p = b.closest('[data-readmore]'), full = $('[data-full]', p), short = $('[data-short]', p), open = full.hidden;
    full.hidden = !open; short.hidden = open; b.textContent = open ? 'Show less' : 'Read more';
  });

  /* ---------- Video + text modals ---------- */
  function closeModal(m) { m.hidden = true; var b = $('[data-video-body]', m); if (b) b.innerHTML = ''; }
  document.addEventListener('click', function (e) {
    var v = e.target.closest('[data-video-open]');
    if (v) {
      var tpl = document.getElementById(v.getAttribute('data-video-open')), m = $('[data-video-modal]');
      $('[data-video-body]', m).appendChild(tpl.content.cloneNode(true)); m.hidden = false; return;
    }
    var o = e.target.closest('[data-modal-open]');
    if (o) { document.getElementById(o.getAttribute('data-modal-open')).hidden = false; return; }
    if (e.target.closest('[data-video-close],[data-modal-close]')) closeModal(e.target.closest('.nb-modal'));
    else if (e.target.classList && e.target.classList.contains('nb-modal')) closeModal(e.target);
  });

  /* ---------- Reviews: show more + reverse order ---------- */
  $$('[data-reviews]').forEach(function (r) {
    var list = $('[data-reviews-list]', r), more = $('[data-reviews-more]', r), sort = $('[data-reviews-sort]', r);
    var shown = +r.getAttribute('data-initial') || 10, step = +r.getAttribute('data-step') || 10;
    function apply() {
      var items = $$('[data-review]', list);
      items.forEach(function (it, i) { it.hidden = i >= shown; });
      if (more) more.hidden = shown >= items.length;
    }
    if (more) more.addEventListener('click', function () { shown += step; apply(); });
    if (sort) sort.addEventListener('click', function () {
      $$('[data-review]', list).reverse().forEach(function (it) { list.appendChild(it); }); apply();
    });
    apply();
  });
})();
