/* ==========================================================================
   Thrive Together – small bits of interactivity
   1. Mobile menu toggle
   2. Find support: filter the results
   3. Events: filter chips
   4. Forms: friendly validation and confirmation messages
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- 1. Mobile menu ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('span').textContent = open ? 'Close' : 'Menu';
    toggle.querySelector('img').src = 'images/icons/' + (open ? 'xmark-16' : 'hamburger-16') + '.svg';
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
  }

  /* ---------- helpers for forms ---------- */
  function showError(input, show) {
    var field = input.closest('.field');
    var msg = field && field.querySelector('.field__error');
    input.setAttribute('aria-invalid', show ? 'true' : 'false');
    if (msg) {
      msg.hidden = !show;
      if (show) { input.setAttribute('aria-describedby', msg.id || (msg.id = input.id + '-error')); }
    }
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
  // Loose UK postcode check, e.g. CV1 5FB, SW1A 1AA, M1 1AE
  function validPostcode(v) { return /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(v.trim()); }

  function wireForm(form, rules, statusEl) {
    if (!form) { return; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      rules.forEach(function (r) {
        var input = form.querySelector(r.selector);
        if (!input) { return; }
        var ok = r.test(input.value);
        showError(input, !ok);
        if (!ok && !firstBad) { firstBad = input; }
      });
      if (statusEl) { statusEl.hidden = true; }
      if (firstBad) { firstBad.focus(); return; }
      if (statusEl) { statusEl.hidden = false; }
      form.reset();
    });
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true') { showError(e.target, false); }
    });
  }

  var notEmpty = function (v) { return v.trim().length > 0; };

  wireForm(document.getElementById('newsletter'),
    [{ selector: '#news-email', test: validEmail }],
    document.getElementById('news-status'));

  var vForm = document.getElementById('volunteer-form');
  wireForm(vForm,
    [{ selector: '#v-name', test: notEmpty }, { selector: '#v-email', test: validEmail }],
    vForm && vForm.querySelector('.form-status'));

  var cForm = document.getElementById('contact-form');
  wireForm(cForm,
    [{ selector: '#c-name', test: notEmpty }, { selector: '#c-email', test: validEmail }, { selector: '#c-message', test: notEmpty }],
    cForm && cForm.querySelector('.form-status'));

  /* ---------- 2. Find support filters ---------- */
  var list = document.getElementById('result-list');
  if (list) {
    var cards = Array.prototype.slice.call(list.querySelectorAll('.result-card'));
    var typeSelect = document.getElementById('support-type');
    var checks = Array.prototype.slice.call(document.querySelectorAll('#filters input[type="checkbox"]'));
    var count = document.getElementById('result-count');
    var none = document.getElementById('no-results');

    var applyFilters = function () {
      var type = typeSelect.value;
      var needed = checks.filter(function (c) { return c.checked; }).map(function (c) { return c.name; });
      var shown = 0;
      cards.forEach(function (card) {
        var flags = card.getAttribute('data-flags').split(' ');
        var okType = type === 'all' || card.getAttribute('data-type') === type;
        var okFlags = needed.every(function (n) { return flags.indexOf(n) !== -1; });
        card.hidden = !(okType && okFlags);
        if (!card.hidden) { shown += 1; }
      });
      count.textContent = 'Showing ' + shown + ' result' + (shown === 1 ? '' : 's');
      none.hidden = shown !== 0;
    };

    checks.forEach(function (c) { c.addEventListener('change', applyFilters); });
    typeSelect.addEventListener('change', applyFilters);

    var searchForm = document.getElementById('search-form');
    var postcode = document.getElementById('postcode');
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      // Postcode is optional; if typed, check the format.
      var value = postcode.value;
      var ok = value.trim() === '' || validPostcode(value);
      showError(postcode, !ok);
      if (!ok) { postcode.focus(); return; }
      applyFilters();
    });
    postcode.addEventListener('input', function () { showError(postcode, false); });
    applyFilters();
  }

  /* ---------- 3. Events filter chips ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var eventCards = Array.prototype.slice.call(document.querySelectorAll('.event-card'));
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      eventCards.forEach(function (card) {
        card.hidden = !(f === 'all' || card.getAttribute('data-category') === f);
      });
    });
  });

  /* ---------- 4. Gentle scroll reveal (skipped for reduced motion) ---------- */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var targets = Array.prototype.slice.call(document.querySelectorAll(
      '.hero__text, .hero__photo, .card, .five__item, .step, .newsletter, .callout, .cta__inner, .section__head, .h2, .form-card'));
    document.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    targets.forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--d', Math.min(sibs, 4) * 0.08 + 's');
      el.classList.add('reveal'); io.observe(el);
    });
  }
})();
