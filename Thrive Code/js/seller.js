/* Seller centre. Accounts, listings and messages are stored in this browser (localStorage).
   Connecting a server later would only need the load()/save() helpers to change. */
(function () {
  'use strict';
  var K_USERS = 'tt-sellers', K_SESSION = 'tt-seller-session', K_LIST = 'tt-seller-listings', K_MSGS = 'tt-seller-msgs', K_LOCK = 'tt-seller-lock';
  var REVIEWER = { email: 'helen.marsh@thrivetogether.example', password: 'Helen2026!' };
  var ACCENTS = [['#0f5a52', 'Teal'], ['#2457d6', 'Blue'], ['#7a2e8e', 'Plum'], ['#b3361f', 'Brick'], ['#1f6b2e', 'Green'], ['#8a4b00', 'Copper'], ['#c2185b', 'Berry'], ['#37474f', 'Slate']];
  var AV_COLORS = ['#d6ebe5', '#f3e2c4', '#e1e4f5', '#f5e0e0', '#e0f0d6', '#d8eef2'];
  var DEFAULT_QUICK = ['Yes, it is still available.', 'Sorry, this has now gone.', 'I can meet you in a public place. What time suits you?', 'Thanks for asking. Collection is from my porch after 5pm.'];
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function load(k, fb) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function uid() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function money(p) { return p === 0 ? 'Free' : '£' + p; }
  function ago(h) { return new Date(Date.now() - h * 3600000).toISOString(); }
  function day(offset) { return new Date(Date.now() - (offset || 0) * 86400000).toISOString().slice(0, 10); }
  function when(iso) {
    var s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) { return 'Just now'; } if (s < 3600) { return Math.floor(s / 60) + ' min ago'; }
    if (s < 86400) { return Math.floor(s / 3600) + ' hours ago'; } if (s < 172800) { return 'Yesterday'; }
    return Math.floor(s / 86400) + ' days ago';
  }
  /* colour helpers: keep every accent dark enough for white text (WCAG AA) */
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function lum(h) { var c = rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function contrastWhite(h) { return 1.05 / (lum(h) + 0.05); }
  function safeAccent(h) {
    if (!/^#[0-9a-f]{6}$/i.test(h)) { return '#0f5a52'; }
    var c = rgb(h), n = 0; while (contrastWhite('#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('')) < 4.6 && n < 40) { c = c.map(function (v) { return Math.round(v * 0.92); }); n++; }
    return '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
  }
  function readImage(file, maxDim, quality, ok, bad) {
    if (!file) { return; }
    if (file.type.indexOf('image/') !== 0) { bad('Please choose an image file (JPG or PNG).'); return; }
    if (file.size > 8 * 1024 * 1024) { bad('That photo is over 8 MB. Please choose a smaller one.'); return; }
    var rd = new FileReader();
    rd.onload = function () {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(1, maxDim / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', quality));
      };
      im.onerror = function () { bad('That file could not be read as a photo.'); };
      im.src = rd.result;
    };
    rd.readAsDataURL(file);
  }

  /* ---------- accounts ---------- */
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function hashPw(pw, salt) {
    if (window.crypto && crypto.subtle) {
      var enc = new TextEncoder();
      return crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']).then(function (key) {
        return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, key, 256);
      }).then(hex);
    }
    var h = 5381, s = salt + pw; for (var i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; }
    return Promise.resolve('weak' + h);
  }
  function users() { return load(K_USERS, []); }
  function findUser(email) { email = String(email).trim().toLowerCase(); return users().filter(function (u) { return u.email === email; })[0]; }
  function current() { var id = null; try { id = sessionStorage.getItem(K_SESSION); } catch (e) {} return id ? users().filter(function (u) { return u.id === id; })[0] : null; }
  function signIn(u) { try { sessionStorage.setItem(K_SESSION, u.id); } catch (e) {} }
  function signOut() { try { sessionStorage.removeItem(K_SESSION); } catch (e) {} location.href = 'seller-login.html'; }
  function newProfile(accent, interests) {
    return { tagline: '', about: '', accent: safeAccent(accent || '#0f5a52'), avatar: '', avatarColor: AV_COLORS[Math.floor(Math.random() * AV_COLORS.length)], banner: '', bannerStyle: 'color',
      showPhone: false, hours: 'Weekday evenings after 5pm, weekends 10am to 4pm', collect: { porch: true, pub: true, delivery: false, fee: 0 }, pay: { cash: true, bank: false, swap: false },
      autoReplyOn: false, autoReply: 'Thanks for your message! I will reply as soon as I can, usually within a few hours.', quick: DEFAULT_QUICK.slice(), notify: { msg: true, offer: true, weekly: false },
      defaults: { cond: 'Good', area: '' }, interests: interests || [], cardSize: 'medium' };
  }
  function profile(u) { var p = u.profile || (u.profile = newProfile()); var d = newProfile(); Object.keys(d).forEach(function (k) { if (p[k] === undefined) { p[k] = d[k]; } }); return p; }

  function seed(u) {
    var L = load(K_LIST, []), M = load(K_MSGS, []), area = u.area || 'Near E6';
    function mk(t, p, c, cond, desc, status, hrs, views, extra) { var l = { id: uid(), sellerId: u.id, t: t, p: p, c: c, cond: cond, a: area, desc: desc, status: status, created: ago(hrs), photo: '', photos: [], offers: false, qty: 1, pinned: false, views: views }; Object.keys(extra || {}).forEach(function (k) { l[k] = extra[k]; }); return l; }
    var a = mk('Solid oak coffee table', 20, 'Furniture', 'Good', 'Solid oak, 90 x 50 cm and 45 cm high. A few light ring marks on the top, otherwise sturdy. Fits in a hatchback with the seats down. From a smoke-free home.', 'live', 30, 48, { offers: true, pinned: true });
    var b = mk('Crime and thriller paperbacks', 0, 'Books', 'Good', 'About 15 crime and thriller paperbacks, mostly Ian Rankin and Val McDermid. Free to a good home, please take the whole box.', 'live', 70, 31, {});
    var c = mk('Ceramic plant pots (set of 3)', 6, 'Garden', 'Like new', 'Three glazed terracotta-blue pots with saucers: 15 cm, 20 cm and 25 cm. Never used outdoors.', 'sold', 200, 64, {});
    var d = mk('Kids’ balance bike', 18, 'Bikes and toys', 'Used', 'Red balance bike, suits ages 2 to 4. Seat adjusts from 30 to 40 cm and the tyres are puncture-proof foam. Some scuffs on the frame.', 'live', 100, 22, { offers: true, was: 22 });
    var e = mk('Vintage wool blanket', 14, 'Home and kitchen', 'Good', 'Heavy checked 100% wool blanket, about 150 x 200 cm. Freshly washed and aired, no moth damage.', 'hidden', 300, 9, {});
    L.push(a, b, c, d, e); save(K_LIST, L);
    M.push({ id: uid(), sellerId: u.id, buyer: 'Tom Keane', listingId: a.id, listingTitle: a.t, read: false, msgs: [{ from: 'buyer', text: 'Hi, is the coffee table still available? I could collect tomorrow evening.', at: ago(0.2) }] });
    M.push({ id: uid(), sellerId: u.id, buyer: 'Beth Rowley', listingId: a.id, listingTitle: a.t, read: false, msgs: [{ from: 'buyer', text: 'Lovely table. Would this work for me?', at: ago(2), offer: 15, status: 'pending' }] });
    M.push({ id: uid(), sellerId: u.id, buyer: 'Yvonne Adeyemi', listingId: b.id, listingTitle: b.t, read: true, msgs: [{ from: 'buyer', text: 'Are there any romance novels in the box?', at: ago(26) }, { from: 'seller', text: 'A few, yes. Happy for you to take them all.', at: ago(25) }] });
    M.push({ id: uid(), sellerId: u.id, buyer: 'Dev Mistry', listingId: d.id, listingTitle: d.t, read: true, msgs: [{ from: 'buyer', text: 'Does the seat go lower than the photo shows?', at: ago(50) }, { from: 'seller', text: 'Yes, about 3 cm lower. Easy to adjust.', at: ago(48) }, { from: 'buyer', text: 'Great, I will take it. Saturday morning?', at: ago(47) }] });
    save(K_MSGS, M);
    var all = users(); all.forEach(function (x) { if (x.id === u.id) { var p = profile(x); p.tagline = 'Tidy home finds, passed on locally'; p.about = 'I clear out something every few weeks and would rather see it used than binned. Everything is clean, honestly described and priced to go.'; x.traffic = {}; [12, 18, 9, 22, 31, 27, 19].forEach(function (n, i) { x.traffic[day(6 - i)] = n; }); } });
    save(K_USERS, all);
  }

  function field(input, ok) {
    var f = input.closest('.field'), m = f && f.querySelector('.field__error');
    if (m) { m.hidden = ok; } input.setAttribute('aria-invalid', String(!ok)); return ok;
  }
  function clearOnInput(form) {
    form.addEventListener('input', function (e) { if (e.target.getAttribute && e.target.getAttribute('aria-invalid') === 'true') { field(e.target, true); } });
  }
  function pwScore(p) { var s = 0; if (p.length >= 8) { s++; } if (p.length >= 12) { s++; } if (/[A-Z]/.test(p) && /[a-z]/.test(p)) { s++; } if (/\d/.test(p)) { s++; } if (/[^A-Za-z0-9]/.test(p)) { s++; } return Math.min(4, s); }
  function pwOk(p) { return p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p); }
  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function wireShow(btnId, inputIds) {
    var b = $(btnId); if (!b) { return; }
    b.addEventListener('click', function () {
      var show = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(show)); b.textContent = show ? 'Hide password' : 'Show password';
      inputIds.forEach(function (i) { $(i).type = show ? 'text' : 'password'; });
    });
  }
  function swatches(host, name, value, onPick) {
    host.innerHTML = '';
    ACCENTS.forEach(function (a, i) {
      var lab = el('label', 'swatch'), inp = el('input'); inp.type = 'radio'; inp.name = name; inp.value = a[0]; inp.checked = a[0] === value || (!value && i === 0);
      var dot = el('span', 'swatch__dot'); dot.style.background = a[0]; var t = el('span', 'visually-hidden', a[1]);
      inp.addEventListener('change', function () { onPick(a[0]); });
      lab.appendChild(inp); lab.appendChild(dot); lab.appendChild(t); host.appendChild(lab);
    });
  }

  /* ---------- register ---------- */
  function pageRegister() {
    if (current()) { location.replace('seller-dashboard.html'); return; }
    var f = $('reg-form'), accent = '#0f5a52'; clearOnInput(f); wireShow('reg-show', ['r-pw', 'r-pw2']);
    swatches($('r-swatches'), 'r-accent', accent, function (c) { accent = c; });
    $('r-pw').addEventListener('input', function () {
      var s = pwScore(this.value), bar = $('pw-bar'); bar.className = 'pw-meter__bar pw-meter__bar--' + (this.value ? s : 'none');
      $('pw-text').textContent = this.value ? ['Too weak', 'Weak', 'Okay', 'Good', 'Strong'][s] : 'Use 8+ characters with a letter and a number';
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('r-name'), shop = $('r-shop'), mail = $('r-email'), area = $('r-area'), pw = $('r-pw'), pw2 = $('r-pw2'), terms = $('r-terms');
      var oks = [field(name, name.value.trim().length > 1), field(shop, shop.value.trim().length > 1), field(mail, emailOk(mail.value.trim())), field(area, area.value.trim() !== ''), field(pw, pwOk(pw.value)), field(pw2, pw.value === pw2.value && pw2.value !== ''), field(terms, terms.checked)];
      var firstBad = [name, shop, mail, area, pw, pw2, terms][oks.indexOf(false)];
      if (firstBad) { firstBad.focus(); return; }
      if (findUser(mail.value)) { var m = mail.closest('.field').querySelector('.field__error'); m.textContent = 'There is already an account with this email. Try signing in.'; field(mail, false); mail.focus(); return; }
      var salt = uid(), interests = Array.prototype.map.call(f.querySelectorAll('input[name=interest]:checked'), function (i) { return i.value; });
      hashPw(pw.value, salt).then(function (h) {
        var u = { id: uid(), name: name.value.trim(), shop: shop.value.trim(), email: mail.value.trim().toLowerCase(), phone: $('r-phone').value.trim(), area: area.value.trim(), salt: salt, hash: h, created: new Date().toISOString(), profile: newProfile(accent, interests), traffic: {} };
        u.profile.defaults.area = u.area;
        var all = users(); all.push(u);
        if (!save(K_USERS, all)) { $('reg-status').textContent = 'Could not save your account in this browser. Check that storage is not blocked.'; $('reg-status').hidden = false; return; }
        signIn(u); location.href = 'seller-dashboard.html';
      });
    });
  }

  /* ---------- login ---------- */
  function pageLogin() {
    if (current()) { location.replace('seller-dashboard.html'); return; }
    var f = $('login-form'); clearOnInput(f); wireShow('login-show', ['l-pw']);
    var st = $('login-status');
    function lock() { return load(K_LOCK, { n: 0, until: 0 }); }
    function fail(msg) { st.textContent = msg; st.hidden = false; }
    f.addEventListener('submit', function (e) {
      e.preventDefault(); st.hidden = true;
      var mail = $('l-email'), pw = $('l-pw');
      var oks = [field(mail, emailOk(mail.value.trim())), field(pw, pw.value !== '')];
      if (oks.indexOf(false) !== -1) { (oks[0] ? pw : mail).focus(); return; }
      var lk = lock(); if (lk.until > Date.now()) { fail('Too many tries. Please wait ' + Math.ceil((lk.until - Date.now()) / 1000) + ' seconds and try again.'); return; }
      var u = findUser(mail.value);
      var check = u ? hashPw(pw.value, u.salt).then(function (h) { return h === u.hash; }) : Promise.resolve(false);
      check.then(function (ok) {
        if (ok) { save(K_LOCK, { n: 0, until: 0 }); signIn(u); location.href = 'seller-dashboard.html'; return; }
        lk.n += 1; if (lk.n >= 5) { lk = { n: 0, until: Date.now() + 30000 }; } save(K_LOCK, lk);
        fail('Email or password is not right. Please check them and try again.'); pw.value = ''; pw.focus();
      });
    });
    if (/[?&]reviewer/.test(location.search)) { $('reviewer-box').hidden = false; }
    $('demo-login').addEventListener('click', function () {
      var u = findUser(REVIEWER.email), go = function (x) { signIn(x); location.href = 'seller-dashboard.html'; };
      if (u) { go(u); return; }
      var salt = uid();
      hashPw(REVIEWER.password, salt).then(function (h) {
        u = { id: uid(), name: 'Helen Marsh', shop: 'Helen\u2019s Home Finds', email: REVIEWER.email, phone: '07700 900123', area: 'Manor Park, E12', salt: salt, hash: h, created: new Date().toISOString(), profile: newProfile('#7a2e8e'), traffic: {} };
        var all = users(); all.push(u); save(K_USERS, all); seed(u); go(u);
      });
    });
  }

  /* ---------- dashboard ---------- */
  function pageDashboard() {
    var me = current(); if (!me) { location.replace('seller-login.html'); return; }
    var lastOpener = null, openThread = null, prof = profile(me);
    var normalizeCategory = window.TTListingPhotos.normalizeCategory;
    if (Array.isArray(prof.interests)) { prof.interests = prof.interests.map(normalizeCategory); }
    function mine() {
      var listings = load(K_LIST, []).filter(function (l) { return l.sellerId === me.id; });
      listings.forEach(function (listing) { listing.c = normalizeCategory(listing.c); });
      return listings;
    }
    function myMsgs() { return load(K_MSGS, []).filter(function (m) { return m.sellerId === me.id; }); }
    function saveList(arr) { var other = load(K_LIST, []).filter(function (l) { return l.sellerId !== me.id; }); return save(K_LIST, other.concat(arr)); }
    function saveMsgs(arr) { var other = load(K_MSGS, []).filter(function (m) { return m.sellerId !== me.id; }); save(K_MSGS, other.concat(arr)); }
    function saveMe() { var U = users(); U.forEach(function (u, i) { if (u.id === me.id) { U[i] = me; } }); return save(K_USERS, U); }
    function last(m) { return m.msgs[m.msgs.length - 1]; }
    function live(msg) { $('d-live').textContent = ''; setTimeout(function () { $('d-live').textContent = msg; }, 30); }

    $('d-hello').textContent = me.shop;
    $('d-sub').textContent = 'Signed in as ' + me.name + ' (' + me.email + ')';
    $('d-signout').addEventListener('click', signOut);
    $('view-shop').href = 'seller-shop.html?s=' + encodeURIComponent(me.id); $('view-shop2').href = $('view-shop').href;

    /* tabs (vertical sidebar on wide screens) */
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.seller-tab')), panels = tabs.map(function (t) { return $(t.getAttribute('aria-controls')); });
    function showTab(i, focus) {
      tabs.forEach(function (t, j) { var on = i === j; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; panels[j].hidden = !on; });
      if (focus) { tabs[i].focus(); }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { showTab(i); });
      t.addEventListener('keydown', function (e) {
        var n = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? (i + 1) % tabs.length : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? (i + tabs.length - 1) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
        if (n > -1) { e.preventDefault(); showTab(n, true); }
      });
    });
    showTab(0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-goto]'), function (b) { b.addEventListener('click', function () { showTab(Number(b.getAttribute('data-goto')), true); }); });

    /* ---------- overview ---------- */
    function drawOverview() {
      var L = mine(), M = myMsgs();
      var unread = M.filter(function (m) { return !m.read; }).length;
      var pend = M.filter(function (m) { return m.msgs.some(function (x) { return x.offer && x.status === 'pending'; }); }).length;
      var earned = L.filter(function (l) { return l.status === 'sold'; }).reduce(function (s, l) { return s + l.p; }, 0);
      var views = L.reduce(function (s, l) { return s + (l.views || 0); }, 0);
      $('st-live').textContent = L.filter(function (l) { return l.status === 'live'; }).length;
      $('st-sold').textContent = L.filter(function (l) { return l.status === 'sold'; }).length;
      $('st-unread').textContent = unread; $('st-views').textContent = views; $('st-earned').textContent = '£' + earned;
      var b = $('tab-badge'); b.textContent = unread ? String(unread) : ''; b.hidden = !unread; b.setAttribute('aria-label', unread + ' unread');
      var ul = $('ov-msgs'); ul.innerHTML = '';
      M.slice().sort(function (a, b2) { return new Date(last(b2).at) - new Date(last(a).at); }).slice(0, 3).forEach(function (m) {
        var li = el('li', 'seller-mini' + (m.read ? '' : ' is-unread')); li.appendChild(el('strong', null, m.buyer)); li.appendChild(el('span', null, ' about ' + m.listingTitle));
        li.appendChild(el('p', 'sm', (last(m).offer ? 'Offer £' + last(m).offer + ': ' : '') + last(m).text)); ul.appendChild(li);
      });
      $('ov-empty').hidden = M.length !== 0;
      /* to-do list */
      var todo = [], p = prof;
      if (unread) { todo.push(['Reply to ' + unread + ' new message' + (unread > 1 ? 's' : ''), 2]); }
      if (pend) { todo.push(['Answer ' + pend + ' offer' + (pend > 1 ? 's' : ''), 2]); }
      var nophoto = L.filter(function (l) { return l.status === 'live' && !(l.photos && l.photos.length) && !l.photo; }).length;
      if (nophoto) { todo.push([nophoto + ' live listing' + (nophoto > 1 ? 's have' : ' has') + ' no photo. Photos sell items faster.', 1]); }
      if (!p.tagline || !p.about) { todo.push(['Add a tagline and “about” text to your shop', 3]); }
      if (!p.avatar) { todo.push(['Upload a shop picture or logo', 3]); }
      var td = $('ov-todo'); td.innerHTML = '';
      todo.forEach(function (t) { var li = el('li'); var bt = el('button', 'btn-text', t[0]); bt.type = 'button'; bt.addEventListener('click', function () { showTab(t[1], true); }); li.appendChild(bt); td.appendChild(li); });
      $('ov-todo-empty').hidden = todo.length !== 0;
      /* 7-day chart */
      var days = [], max = 1; for (var i = 6; i >= 0; i--) { var k = day(i), n = (me.traffic && me.traffic[k]) || 0; days.push([k, n]); if (n > max) { max = n; } }
      var svg = ['<svg viewBox="0 0 280 120" role="img" aria-label="Views of your listings in the last 7 days: ' + days.map(function (d) { return d[1]; }).join(', ') + '">'];
      days.forEach(function (d, i) { var h = Math.round(d[1] / max * 84); svg.push('<rect x="' + (i * 40 + 6) + '" y="' + (96 - h) + '" width="28" height="' + h + '" rx="4" fill="var(--teal)"/><text x="' + (i * 40 + 20) + '" y="' + (92 - h) + '" text-anchor="middle" font-size="11" fill="#1b2b2b">' + d[1] + '</text><text x="' + (i * 40 + 20) + '" y="114" text-anchor="middle" font-size="10" fill="#4a6060">' + new Date(d[0] + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short' }) + '</text>'); });
      svg.push('</svg>'); $('ov-chart').innerHTML = svg.join('');
    }

    /* ---------- listings ---------- */
    var lstate = { q: '', status: 'all', sort: 'new' }, selected = {}, undoBuf = null, undoTimer = null;
    function toast(msg, undo) {
      var t = $('toast'); $('toast-text').textContent = msg; $('toast-undo').hidden = !undo; t.hidden = false; live(msg);
      clearTimeout(undoTimer); undoTimer = setTimeout(function () { t.hidden = true; undoBuf = null; }, 9000);
    }
    $('toast-undo').addEventListener('click', function () {
      if (!undoBuf) { return; } var L = mine(); undoBuf.forEach(function (x) { L.push(x); }); saveList(L); undoBuf = null; $('toast').hidden = true; refresh(); live('Deleted listings restored');
    });
    $('toast-close').addEventListener('click', function () { $('toast').hidden = true; });
    function removeListings(ids) {
      var L = mine(); undoBuf = L.filter(function (x) { return ids.indexOf(x.id) !== -1; });
      saveList(L.filter(function (x) { return ids.indexOf(x.id) === -1; })); ids.forEach(function (id) { delete selected[id]; });
      refresh(); toast(undoBuf.length + (undoBuf.length === 1 ? ' listing deleted.' : ' listings deleted.'), true);
    }
    function applyPrice(l, np) {
      if (np < l.p) { l.was = Math.max(l.was || 0, l.p); } else if (l.was && np >= l.was) { l.was = 0; }
      l.p = np; if (np === 0) { l.offers = false; }
    }
    function priceValid(v) { var n = Number(v); return v !== '' && n >= 0 && n <= 999 && Math.floor(n) === n; }
    function filtered() { return mine().filter(function (l) { return (lstate.status === 'all' || l.status === lstate.status) && (!lstate.q || (l.t + ' ' + l.desc).toLowerCase().indexOf(lstate.q.toLowerCase()) !== -1); }); }
    function selIds() { return Object.keys(selected).filter(function (k) { return selected[k]; }); }
    function drawBulk() {
      var n = selIds().length, vis = filtered(); $('bulk-bar').hidden = n === 0; $('bulk-count').textContent = n + ' selected';
      var all = $('sel-all'); all.checked = vis.length > 0 && vis.every(function (l) { return selected[l.id]; }); all.indeterminate = n > 0 && !all.checked;
    }
    function drawListings() {
      var showListingPhoto = window.TTListingPhotos.renderer();
      var L = filtered();
      var ul = $('l-list'); ul.innerHTML = '';
      $('l-empty').hidden = mine().length !== 0; $('l-none').hidden = !(mine().length && !L.length);
      var counts = {}; myMsgs().forEach(function (m) { counts[m.listingId] = (counts[m.listingId] || 0) + 1; });
      L.sort(function (a, b) {
        if (a.pinned !== b.pinned) { return a.pinned ? -1 : 1; }
        if (lstate.sort === 'low') { return a.p - b.p; } if (lstate.sort === 'high') { return b.p - a.p; } if (lstate.sort === 'views') { return (b.views || 0) - (a.views || 0); }
        return new Date(b.created) - new Date(a.created);
      }).forEach(function (l) {
        var li = el('li', 'seller-listing' + (selected[l.id] ? ' is-selected' : ''));
        var sel = el('input', 'seller-listing__sel'); sel.type = 'checkbox'; sel.checked = !!selected[l.id]; sel.setAttribute('aria-label', 'Select ' + l.t);
        sel.addEventListener('change', function () { selected[l.id] = sel.checked; li.classList.toggle('is-selected', sel.checked); drawBulk(); });
        var img = el('img', 'seller-listing__img'); img.width = 96; img.height = 96; img.loading = 'lazy';
        var photoNote = el('p', 'seller-listing__meta', 'Example photo');
        showListingPhoto(img, l, photoNote);
        var info = el('div', 'seller-listing__info');
        var h = el('h3', 'seller-listing__title', l.t);
        if (l.pinned) { h.appendChild(el('span', 'seller-tag seller-tag--pin', 'Featured')); }
        if (l.was && l.was > l.p) { h.appendChild(el('span', 'seller-tag seller-tag--offer', 'Reduced')); }
        h.appendChild(el('span', 'seller-tag seller-tag--' + l.status, l.status === 'live' ? 'Live' : l.status === 'sold' ? 'Sold' : 'Hidden'));
        info.appendChild(h);
        info.appendChild(photoNote);
        info.appendChild(el('p', 'seller-listing__meta', l.c + ' · ' + l.a + (l.qty > 1 ? ' · ' + l.qty + ' available' : '') + (l.offers ? ' · accepts offers' : '')));
        info.appendChild(el('p', 'seller-listing__meta', (l.views || 0) + ' views · ' + (counts[l.id] || 0) + ' conversation' + ((counts[l.id] || 0) === 1 ? '' : 's') + ' · listed ' + when(l.created).toLowerCase()));
        /* quick price change */
        var pf = el('form', 'seller-price'); pf.noValidate = true;
        var pl = el('label', 'seller-price__label', 'Price £'); var pid = 'qp-' + l.id; pl.setAttribute('for', pid);
        var pi = el('input', 'input seller-price__input'); pi.id = pid; pi.type = 'number'; pi.min = '0'; pi.max = '999'; pi.step = '1'; pi.value = l.p; pi.inputMode = 'numeric';
        var pb = el('button', 'btn btn--sm btn--outline', 'Update price'); pb.type = 'submit'; pb.setAttribute('aria-label', 'Update price for ' + l.t);
        var pe = el('span', 'seller-price__err', 'Enter 0 to 999'); pe.setAttribute('role', 'alert'); pe.hidden = true;
        pf.appendChild(pl); pf.appendChild(pi); pf.appendChild(pb);
        if (l.was && l.was > l.p) { pf.appendChild(el('span', 'seller-price__was', 'was £' + l.was)); }
        pf.appendChild(pe);
        pf.addEventListener('submit', function (e) {
          e.preventDefault(); if (!priceValid(pi.value)) { pe.hidden = false; pi.setAttribute('aria-invalid', 'true'); pi.focus(); return; }
          var np = Number(pi.value), C = mine(), old = l.p; C.forEach(function (x) { if (x.id === l.id) { applyPrice(x, np); } }); saveList(C); refresh(); toast('Price changed from ' + money(old) + ' to ' + money(np) + '.');
        });
        pi.addEventListener('input', function () { pe.hidden = true; pi.setAttribute('aria-invalid', 'false'); });
        info.appendChild(pf);
        var acts = el('div', 'seller-listing__acts');
        function act(label, fn, cls) { var b = el('button', 'btn-text' + (cls ? ' ' + cls : ''), label); b.type = 'button'; b.setAttribute('aria-label', label + ': ' + l.t); b.addEventListener('click', function () { fn(b); }); acts.appendChild(b); return b; }
        act('Edit', function (b) { lastOpener = b; openForm(l); });
        act('Duplicate', function () { var C = mine(), c = JSON.parse(JSON.stringify(l)); c.id = uid(); c.t = l.t + ' (copy)'; c.status = 'hidden'; c.views = 0; c.pinned = false; c.created = new Date().toISOString(); C.push(c); saveList(C); refresh(); toast('Listing duplicated as a hidden copy.'); });
        act('Renew', function () { var C = mine(); C.forEach(function (x) { if (x.id === l.id) { x.created = new Date().toISOString(); } }); saveList(C); refresh(); toast('Listing renewed and moved to the top.'); });
        act(l.pinned ? 'Unfeature' : 'Feature', function () { var C = mine(); C.forEach(function (x) { if (x.id === l.id) { x.pinned = !x.pinned; } }); saveList(C); refresh(); toast(l.pinned ? 'Removed from featured.' : 'Featured at the top of your shop.'); });
        if (l.status === 'sold') { act('Relist', function () { setStatus(l.id, 'live', 'Relisted'); }); }
        else { act('Mark sold', function () { setStatus(l.id, 'sold', 'Marked as sold'); }); act(l.status === 'live' ? 'Hide' : 'Show', function () { setStatus(l.id, l.status === 'live' ? 'hidden' : 'live', l.status === 'live' ? 'Hidden from the marketplace' : 'Now live'); }); }
        act('Delete', function (b) {
          if (b.getAttribute('data-sure') !== '1') { b.setAttribute('data-sure', '1'); b.textContent = 'Confirm delete'; b.setAttribute('aria-label', 'Confirm delete: ' + l.t); setTimeout(function () { if (document.body.contains(b)) { b.removeAttribute('data-sure'); b.textContent = 'Delete'; b.setAttribute('aria-label', 'Delete: ' + l.t); } }, 5000); return; }
          removeListings([l.id]);
        }, 'is-danger');
        info.appendChild(acts); li.appendChild(sel); li.appendChild(img); li.appendChild(info); ul.appendChild(li);
      });
      drawBulk();
    }
    function setStatus(id, s, msg) { var L = mine(); L.forEach(function (l) { if (l.id === id) { l.status = s; } }); saveList(L); refresh(); toast(msg + '.'); }
    /* bulk actions */
    $('sel-all').addEventListener('change', function (e) { filtered().forEach(function (l) { selected[l.id] = e.target.checked; }); drawListings(); });
    $('bulk-clear').addEventListener('click', function () { selected = {}; drawListings(); });
    function bulkStatus(s, msg) { var ids = selIds(), L = mine(); L.forEach(function (l) { if (ids.indexOf(l.id) !== -1) { l.status = s; } }); saveList(L); refresh(); toast(ids.length + ' listing' + (ids.length === 1 ? '' : 's') + ' ' + msg + '.'); }
    $('bulk-sold').addEventListener('click', function () { bulkStatus('sold', 'marked as sold'); });
    $('bulk-hide').addEventListener('click', function () { bulkStatus('hidden', 'hidden'); });
    $('bulk-show').addEventListener('click', function () { bulkStatus('live', 'made live'); });
    $('bulk-price-form').addEventListener('submit', function (e) {
      e.preventDefault(); var mode = $('bulk-mode').value, v = $('bulk-val'), n = Number(v.value), ids = selIds();
      var ok = v.value !== '' && n >= 0 && (mode === 'set' ? n <= 999 && Math.floor(n) === n : n <= 90);
      $('bulk-err').hidden = ok; v.setAttribute('aria-invalid', String(!ok)); if (!ok) { v.focus(); return; }
      var L = mine(); L.forEach(function (l) { if (ids.indexOf(l.id) !== -1) { applyPrice(l, mode === 'set' ? n : Math.max(0, Math.round(l.p * (1 - n / 100)))); } });
      saveList(L); refresh(); toast('Prices updated for ' + ids.length + ' listing' + (ids.length === 1 ? '' : 's') + '.');
    });
    $('bulk-mode').addEventListener('change', function () { $('bulk-val-label').textContent = this.value === 'set' ? 'New price in pounds' : 'Reduce by percent'; $('bulk-val').max = this.value === 'set' ? '999' : '90'; });
    $('bulk-delete').addEventListener('click', function (e) {
      var b = e.currentTarget; if (b.getAttribute('data-sure') !== '1') { b.setAttribute('data-sure', '1'); b.textContent = 'Confirm: delete ' + selIds().length; setTimeout(function () { b.removeAttribute('data-sure'); b.textContent = 'Delete selected'; }, 5000); return; }
      b.removeAttribute('data-sure'); b.textContent = 'Delete selected'; removeListings(selIds());
    });
    $('l-export').addEventListener('click', function () {
      var rows = [['Title', 'Price', 'Was', 'Category', 'Condition', 'Area', 'Status', 'Quantity', 'Views', 'Accepts offers', 'Listed']];
      mine().forEach(function (l) { rows.push([l.t, l.p, l.was || '', l.c, l.cond, l.a, l.status, l.qty || 1, l.views || 0, l.offers ? 'yes' : 'no', l.created.slice(0, 10)]); });
      var csv = rows.map(function (r) { return r.map(function (c) { c = String(c); if (/^[=+\-@]/.test(c)) { c = "'" + c; } return '"' + c.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'my-listings.csv'; document.body.appendChild(a); a.click(); a.remove(); toast('Listings downloaded as a CSV file.');
    });
    $('l-q').addEventListener('input', function (e) { lstate.q = e.target.value.trim(); drawListings(); });
    $('l-status').addEventListener('change', function (e) { lstate.status = e.target.value; drawListings(); });
    $('l-sort').addEventListener('change', function (e) { lstate.sort = e.target.value; drawListings(); });

    /* ---------- add / edit listing ---------- */
    var dlg = $('l-dialog'), lf = $('l-form'), photos = [];
    clearOnInput(lf);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) { dlg.close(); } });
    dlg.addEventListener('close', function () { if (lastOpener && document.body.contains(lastOpener)) { lastOpener.focus(); } });
    Array.prototype.forEach.call(dlg.querySelectorAll('[data-close]'), function (b) { b.addEventListener('click', function () { dlg.close(); }); });
    function drawPhotos() {
      var host = $('f-thumbs'); host.innerHTML = '';
      photos.forEach(function (src, i) {
        var w = el('div', 'seller-thumb'); var im = el('img'); im.src = src; im.alt = 'Photo ' + (i + 1) + (i === 0 ? ' (main photo)' : '');
        var rm = el('button', 'btn-text', 'Remove'); rm.type = 'button'; rm.setAttribute('aria-label', 'Remove photo ' + (i + 1)); rm.addEventListener('click', function () { photos.splice(i, 1); drawPhotos(); });
        w.appendChild(im); if (i === 0) { w.appendChild(el('span', 'seller-tag seller-tag--live', 'Main')); } else { var mk = el('button', 'btn-text', 'Make main'); mk.type = 'button'; mk.addEventListener('click', function () { var p = photos.splice(i, 1)[0]; photos.unshift(p); drawPhotos(); }); w.appendChild(mk); }
        w.appendChild(rm); host.appendChild(w);
      });
      $('f-photo').disabled = photos.length >= 4; $('f-photo-count').textContent = photos.length + ' of 4 photos';
    }
    function openForm(l) {
      lf.reset(); photos = l ? (l.photos && l.photos.length ? l.photos.slice() : (l.photo ? [l.photo] : [])) : []; $('f-id').value = l ? l.id : '';
      $('l-dialog-title').textContent = l ? 'Edit listing' : 'Add a listing'; $('f-photo-err').hidden = true;
      if (l) { $('f-title').value = l.t; $('f-price').value = l.p; $('f-cat').value = l.c; $('f-cond').value = l.cond; $('f-area').value = l.a; $('f-desc').value = l.desc; $('f-offers').checked = !!l.offers; $('f-qty').value = l.qty || 1; $('f-pin').checked = !!l.pinned; $('f-status').value = l.status; }
      else { $('f-area').value = prof.defaults.area || me.area || ''; $('f-cond').value = prof.defaults.cond || 'Good'; $('f-status').value = 'live'; }
      drawPhotos(); dlg.showModal();
    }
    $('add-listing').addEventListener('click', function (e) { lastOpener = e.currentTarget; openForm(null); });
    $('l-add2').addEventListener('click', function (e) { lastOpener = e.currentTarget; openForm(null); });
    $('f-photo').addEventListener('change', function (e) {
      var files = Array.prototype.slice.call(e.target.files, 0, 4 - photos.length), err = $('f-photo-err'); err.hidden = true;
      files.forEach(function (file) { readImage(file, 800, 0.74, function (d) { if (photos.length < 4) { photos.push(d); drawPhotos(); } }, function (m) { err.textContent = m; err.hidden = false; }); });
      e.target.value = '';
    });
    lf.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = $('f-title'), p = $('f-price'), a = $('f-area'), q = $('f-qty'), price = Number(p.value), qty = Number(q.value);
      var oks = [field(t, t.value.trim() !== ''), field(p, p.value !== '' && price >= 0 && price <= 999 && Math.floor(price) === price), field(a, a.value.trim() !== ''), field(q, qty >= 1 && qty <= 99 && Math.floor(qty) === qty)];
      var bad = [t, p, a, q][oks.indexOf(false)]; if (bad) { bad.focus(); return; }
      var L = mine(), id = $('f-id').value, rec = id ? L.filter(function (x) { return x.id === id; })[0] : null;
      var data = { t: t.value.trim(), p: price, c: $('f-cat').value, cond: $('f-cond').value, a: a.value.trim(), desc: $('f-desc').value.trim() || 'No description added.', photos: photos.slice(), photo: photos[0] || '', offers: $('f-offers').checked && price > 0, qty: qty, pinned: $('f-pin').checked, status: $('f-status').value };
      if (rec) { var np2 = data.p; data.p = rec.p; Object.keys(data).forEach(function (k) { rec[k] = data[k]; }); applyPrice(rec, np2); }
      else { data.id = uid(); data.sellerId = me.id; data.created = new Date().toISOString(); data.views = 0; L.push(data); }
      if (!saveList(L)) { $('f-photo-err').textContent = 'Not enough storage for these photos. Remove one and try again.'; $('f-photo-err').hidden = false; return; }
      dlg.close(); refresh(); live(rec ? 'Listing updated' : data.status === 'live' ? 'Listing published to the marketplace' : 'Listing saved');
    });

    /* ---------- messages ---------- */
    function drawMessages() {
      var M = myMsgs().sort(function (a, b) { return new Date(last(b).at) - new Date(last(a).at); }), ul = $('m-list'); ul.innerHTML = '';
      $('m-empty').hidden = M.length !== 0;
      M.forEach(function (m) {
        var li = el('li'), b = el('button', 'seller-conv' + (m.read ? '' : ' is-unread') + (openThread === m.id ? ' is-open' : '')); b.type = 'button';
        b.setAttribute('aria-pressed', String(openThread === m.id));
        var pending = m.msgs.some(function (x) { return x.offer && x.status === 'pending'; });
        var top = el('strong', null, m.buyer); if (pending) { top.appendChild(el('span', 'seller-tag seller-tag--offer', 'Offer')); } b.appendChild(top);
        b.appendChild(el('span', 'seller-conv__item', m.listingTitle));
        b.appendChild(el('span', 'seller-conv__last', (last(m).from === 'seller' ? 'You: ' : '') + last(m).text)); b.appendChild(el('span', 'sm', when(last(m).at)));
        b.addEventListener('click', function () { openThread = m.id; var A = load(K_MSGS, []); A.forEach(function (x) { if (x.id === m.id) { x.read = true; } }); save(K_MSGS, A); refresh(); $('m-thread').scrollIntoView({ block: 'nearest' }); });
        li.appendChild(b); ul.appendChild(li);
      });
      var m = M.filter(function (x) { return x.id === openThread; })[0];
      if (!m) { $('m-thread').hidden = true; return; }
      $('m-thread').hidden = false; $('m-th-title').textContent = m.buyer; $('m-th-sub').textContent = 'About: ' + m.listingTitle;
      var ml = mine().filter(function (l) { return l.id === m.listingId; })[0], sb = $('m-sold');
      sb.hidden = !ml || ml.status === 'sold'; sb.onclick = function () { setStatus(m.listingId, 'sold', 'Marked as sold to ' + m.buyer); };
      var box = $('m-bubbles'); box.innerHTML = '';
      m.msgs.forEach(function (x, idx) {
        var d = el('div', 'seller-bubble seller-bubble--' + x.from);
        if (x.offer) { d.appendChild(el('p', 'seller-offer', 'Offer: £' + x.offer + (x.status && x.status !== 'pending' ? ' (' + x.status + ')' : ''))); }
        d.appendChild(el('p', null, x.text)); d.appendChild(el('span', 'sm', (x.from === 'seller' ? (x.auto ? 'Auto-reply' : 'You') : m.buyer) + ' · ' + when(x.at)));
        if (x.offer && x.status === 'pending') {
          var row = el('div', 'seller-offer-acts');
          [['Accept', 'accepted', 'Thanks, I am happy to accept £' + x.offer + '. When can you collect?'], ['Decline', 'declined', 'Sorry, I cannot go that low, but the asking price still stands.']].forEach(function (o) {
            var bt = el('button', 'btn btn--sm' + (o[1] === 'declined' ? ' btn--outline' : ''), o[0]); bt.type = 'button';
            bt.addEventListener('click', function () { var A = load(K_MSGS, []); A.forEach(function (z) { if (z.id === m.id) { z.msgs[idx].status = o[1]; z.msgs.push({ from: 'seller', text: o[2], at: new Date().toISOString() }); z.read = true; } }); save(K_MSGS, A); refresh(); live('Offer ' + o[1]); });
            row.appendChild(bt);
          }); d.appendChild(row);
        }
        box.appendChild(d);
      });
      box.scrollTop = box.scrollHeight;
      var q = $('m-quick'); q.innerHTML = '';
      prof.quick.forEach(function (t) { var b = el('button', 'seller-chip', t); b.type = 'button'; b.addEventListener('click', function () { $('m-reply').value = t; $('m-reply').focus(); }); q.appendChild(b); });
    }
    $('m-form').addEventListener('submit', function (e) {
      e.preventDefault(); var ta = $('m-reply'), txt = ta.value.trim();
      if (!txt) { field(ta, false); ta.focus(); return; } field(ta, true);
      var A = load(K_MSGS, []); A.forEach(function (x) { if (x.id === openThread) { x.msgs.push({ from: 'seller', text: txt, at: new Date().toISOString() }); x.read = true; } });
      save(K_MSGS, A); ta.value = ''; refresh(); live('Reply sent');
    });
    $('m-form').addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') { field(e.target, true); } });
    if (me.email !== REVIEWER.email) { $('m-sim').hidden = true; }
    $('m-sim').addEventListener('click', function () {
      var L = mine().filter(function (l) { return l.status === 'live'; }); if (!L.length) { live('Add a live listing first, then a buyer can message you.'); return; }
      var names = ['Nadia H.', 'Jack O.', 'Fatima B.', 'Callum W.'], texts = ['Hi, is this still available?', 'Could I collect on Saturday morning?', 'Is it OK to bring a friend when I collect?', 'Does it come from a smoke-free home?'];
      var l = L[Math.floor(Math.random() * L.length)], A = load(K_MSGS, []), msg = { from: 'buyer', text: texts[Math.floor(Math.random() * 4)], at: new Date().toISOString() };
      if (l.offers && Math.random() > 0.4) { msg.offer = Math.max(1, Math.round(l.p * 0.75)); msg.status = 'pending'; msg.text = 'Would you take this for it?'; }
      var thread = { id: uid(), sellerId: me.id, buyer: names[Math.floor(Math.random() * 4)], listingId: l.id, listingTitle: l.t, read: false, msgs: [msg] };
      if (prof.autoReplyOn) { thread.msgs.push({ from: 'seller', auto: true, text: prof.autoReply, at: new Date().toISOString() }); }
      A.push(thread); save(K_MSGS, A); refresh(); live('A new buyer message arrived');
    });

    /* ---------- my shop (customise) ---------- */
    var sf = $('s-form'); clearOnInput(sf);
    function fillShop() {
      $('s-shop').value = me.shop; $('s-tag').value = prof.tagline; $('s-about').value = prof.about; $('s-area').value = me.area || ''; $('s-phone').value = me.phone || ''; $('s-hours').value = prof.hours;
      $('s-showphone').checked = !!prof.showPhone; $('s-porch').checked = prof.collect.porch; $('s-pub').checked = prof.collect.pub; $('s-del').checked = prof.collect.delivery; $('s-fee').value = prof.collect.fee || 0;
      $('s-cash').checked = prof.pay.cash; $('s-bank').checked = prof.pay.bank; $('s-swap').checked = prof.pay.swap;
      $('s-banner-style').value = prof.bannerStyle; $('s-card').value = prof.cardSize; $('s-defcond').value = prof.defaults.cond; $('s-defarea').value = prof.defaults.area || '';
      $('s-custom').value = prof.accent;
      swatches($('s-swatches'), 's-accent', prof.accent, function (c) { prof.accent = safeAccent(c); $('s-custom').value = prof.accent; preview(); });
    }
    function preview() {
      var P = $('s-preview'); P.style.setProperty('--shop-accent', prof.accent);
      var banner = $('sp-banner'); banner.style.backgroundImage = prof.bannerStyle === 'image' && prof.banner ? 'url(' + prof.banner + ')' : ''; banner.classList.toggle('has-img', prof.bannerStyle === 'image' && !!prof.banner);
      var av = $('sp-avatar'); av.innerHTML = '';
      if (prof.avatar) { var im = el('img'); im.src = prof.avatar; im.alt = ''; av.appendChild(im); av.style.background = ''; }
      else { av.textContent = ($('s-shop').value || me.shop).trim().slice(0, 1).toUpperCase(); av.style.background = prof.avatarColor; }
      $('sp-name').textContent = $('s-shop').value || me.shop; $('sp-tag').textContent = $('s-tag').value || 'Your tagline appears here';
      var bits = []; if ($('s-porch').checked) { bits.push('Porch pick-up'); } if ($('s-pub').checked) { bits.push('Public meet-up'); } if ($('s-del').checked) { bits.push('Local delivery'); }
      $('sp-bits').textContent = bits.join(' · ') || 'Add how buyers can collect';
      $('s-banner-file-row').hidden = $('s-banner-style').value !== 'image';
    }
    sf.addEventListener('input', function (e) { if (e.target.id === 's-custom') { prof.accent = safeAccent(e.target.value); Array.prototype.forEach.call(document.querySelectorAll('input[name=s-accent]'), function (r) { r.checked = r.value === prof.accent; }); } if (e.target.id === 's-banner-style') { prof.bannerStyle = e.target.value; } preview(); });
    $('s-avatar-file').addEventListener('change', function (e) { var err = $('s-img-err'); err.hidden = true; readImage(e.target.files[0], 240, 0.8, function (d) { prof.avatar = d; preview(); }, function (m) { err.textContent = m; err.hidden = false; }); e.target.value = ''; });
    $('s-banner-file').addEventListener('change', function (e) { var err = $('s-img-err'); err.hidden = true; readImage(e.target.files[0], 1200, 0.7, function (d) { prof.banner = d; prof.bannerStyle = 'image'; $('s-banner-style').value = 'image'; preview(); }, function (m) { err.textContent = m; err.hidden = false; }); e.target.value = ''; });
    $('s-avatar-remove').addEventListener('click', function () { prof.avatar = ''; preview(); });
    $('s-avatar-colors').addEventListener('click', function () { prof.avatarColor = AV_COLORS[(AV_COLORS.indexOf(prof.avatarColor) + 1) % AV_COLORS.length]; prof.avatar = ''; preview(); });
    sf.addEventListener('submit', function (e) {
      e.preventDefault(); var n = $('s-shop'), a = $('s-area'), fee = Number($('s-fee').value);
      var oks = [field(n, n.value.trim().length > 1), field(a, a.value.trim() !== ''), field($('s-fee'), fee >= 0 && fee <= 20)];
      var bad = [n, a, $('s-fee')][oks.indexOf(false)]; if (bad) { bad.focus(); return; }
      me.shop = n.value.trim(); me.area = a.value.trim(); me.phone = $('s-phone').value.trim();
      prof.tagline = $('s-tag').value.trim(); prof.about = $('s-about').value.trim(); prof.hours = $('s-hours').value.trim(); prof.showPhone = $('s-showphone').checked;
      prof.collect = { porch: $('s-porch').checked, pub: $('s-pub').checked, delivery: $('s-del').checked, fee: fee }; prof.pay = { cash: $('s-cash').checked, bank: $('s-bank').checked, swap: $('s-swap').checked };
      prof.bannerStyle = $('s-banner-style').value; prof.cardSize = $('s-card').value; prof.defaults = { cond: $('s-defcond').value, area: $('s-defarea').value.trim() }; prof.accent = safeAccent($('s-custom').value);
      me.profile = prof;
      if (!saveMe()) { $('s-ok').textContent = 'Could not save: browser storage is full. Try a smaller banner or logo.'; $('s-ok').hidden = false; return; }
      $('d-hello').textContent = me.shop; $('s-ok').textContent = 'Shop saved. Your public shop page is updated.'; $('s-ok').hidden = false; live('Shop saved'); refresh();
    });

    /* ---------- settings ---------- */
    function fillSettings() {
      $('t-quick').value = prof.quick.join('\n'); $('t-auto').checked = prof.autoReplyOn; $('t-auto-text').value = prof.autoReply;
      $('t-n-msg').checked = prof.notify.msg; $('t-n-offer').checked = prof.notify.offer; $('t-n-weekly').checked = prof.notify.weekly; $('t-email').value = me.email;
    }
    $('t-form').addEventListener('submit', function (e) {
      e.preventDefault(); var q = $('t-quick').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 8);
      if (!q.length) { field($('t-quick'), false); $('t-quick').focus(); return; } field($('t-quick'), true);
      prof.quick = q; prof.autoReplyOn = $('t-auto').checked; prof.autoReply = $('t-auto-text').value.trim() || prof.autoReply; prof.notify = { msg: $('t-n-msg').checked, offer: $('t-n-offer').checked, weekly: $('t-n-weekly').checked };
      me.profile = prof; saveMe(); $('t-ok').hidden = false; live('Settings saved'); drawMessages();
    });
    $('pw-form').addEventListener('submit', function (e) {
      e.preventDefault(); var cur = $('pw-cur'), n1 = $('pw-new'), n2 = $('pw-new2'), st = $('pw-status'); st.hidden = true;
      var oks = [field(cur, cur.value !== ''), field(n1, pwOk(n1.value)), field(n2, n1.value === n2.value && n2.value !== '')]; var bad = [cur, n1, n2][oks.indexOf(false)]; if (bad) { bad.focus(); return; }
      hashPw(cur.value, me.salt).then(function (h) {
        if (h !== me.hash) { field(cur, false); cur.focus(); return; }
        var salt = uid(); return hashPw(n1.value, salt).then(function (nh) { me.salt = salt; me.hash = nh; saveMe(); $('pw-form').reset(); st.textContent = 'Password changed.'; st.hidden = false; live('Password changed'); });
      });
    });
    wireShow('pw-show', ['pw-cur', 'pw-new', 'pw-new2']);
    $('t-export').addEventListener('click', function () {
      var data = { account: { name: me.name, shop: me.shop, email: me.email, phone: me.phone, area: me.area, profile: prof }, listings: mine(), messages: myMsgs() };
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = 'my-shop-data.json'; document.body.appendChild(a); a.click(); a.remove(); live('Your data was downloaded');
    });
    $('p-delete').addEventListener('click', function (e) {
      var b = e.currentTarget; if (b.getAttribute('data-sure') !== '1') { b.setAttribute('data-sure', '1'); b.textContent = 'Press again to delete everything'; return; }
      save(K_USERS, users().filter(function (u) { return u.id !== me.id; })); save(K_LIST, load(K_LIST, []).filter(function (l) { return l.sellerId !== me.id; })); save(K_MSGS, load(K_MSGS, []).filter(function (m) { return m.sellerId !== me.id; })); signOut();
    });

    function refresh() { drawOverview(); drawListings(); drawMessages(); }
    fillShop(); fillSettings(); preview(); refresh();
  }

  var page = document.body.getAttribute('data-page');
  if (page === 'register') { pageRegister(); } else if (page === 'login') { pageLogin(); } else if (page === 'dashboard') { pageDashboard(); }
})();
