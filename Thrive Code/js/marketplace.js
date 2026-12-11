/* Community Marketplace: listings, filters, saved items, item dialog, post an item.
   Saved items and your own listings are kept in this browser (localStorage). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var grid = $('market-grid'); if (!grid) { return; }
  var listingPhotos = window.TTListingPhotos;

  var SAMPLE = [
    { id:1, t:'Wooden dining chair', p:0, c:'Furniture', a:'Near CV1', d:1, img:'chair', photoFile:'images/market/dining-chair.jpg', who:'Helen', cond:'Good', desc:'Sturdy oak chair, a few scuffs. Collect from my porch any weekday after 5pm.' },
    { id:2, t:'Kettle and four mugs', p:5, c:'Home and kitchen', a:'Near CV2', d:2, img:'mug', photoFile:'images/market/kettle-and-mugs.jpg', who:'Omar', cond:'Used, works well', desc:'Moving out. Kettle is 1.7 litres. Mugs are matching, no chips.' },
    { id:3, t:'Warm winter coat, size M', p:8, c:'Clothing', a:'Near CV3', d:2, img:'coat', photoFile:'images/market/winter-coat.jpg', who:'Priya', cond:'Like new', desc:'Navy padded coat, worn twice. Hood and two deep pockets.' },
    { id:4, t:'Box of paperback novels', p:0, c:'Books', a:'Near CV1', d:3, img:'books', photoFile:'images/market/paperback-books.jpg', who:'Dan', cond:'Good', desc:'About 20 novels, mixed genres. Happy for you to take the whole box.' },
    { id:5, t:'Spider plant in pot', p:3, c:'Garden', a:'Near CV4', d:4, img:'plant', photoFile:'images/market/spider-plant.jpg', who:'Grace', cond:'Healthy', desc:'Easy to care for. Rooted cutting in a terracotta pot.' },
    { id:6, t:'Adult bicycle, 21 gears', p:45, c:'Bikes and toys', a:'Near CV5', d:4, img:'bike', photoFile:'images/market/bicycle.jpg', who:'Sam', cond:'Used, serviced', desc:'Recently serviced, new brake pads. Helmet not included.' },
    { id:7, t:'Wooden building blocks', p:6, c:'Bikes and toys', a:'Near CV2', d:5, img:'blocks', photoFile:'images/market/building-blocks.jpg', who:'Aisha', cond:'Good', desc:'Set of 60 blocks in a cloth bag. Suitable for ages 2 and up.' },
    { id:8, t:'Yoga mat and strap', p:10, c:'Marketplace', a:'Near CV3', d:5, img:'mat', photoFile:'images/market/yoga-mat.jpg', who:'Lee', cond:'Like new', desc:'Non-slip mat, 6mm thick. Used a handful of times.' },
    { id:9, t:'Small bedside table', p:12, c:'Furniture', a:'Near CV1', d:6, img:'chair', photoFile:'images/market/bedside-table.jpg', who:'Marta', cond:'Good', desc:'One drawer, white finish. Easy to carry in a car.' },
    { id:10, t:'Knitting wool and needles', p:0, c:'Marketplace', a:'Near CV4', d:7, img:'yarn', photoFile:'images/market/knitting-wool.jpg', who:'Joan', cond:'New', desc:'Assorted wool and needles. Would love it to go to a craft morning.' },
    { id:11, t:'Frying pan set', p:7, c:'Home and kitchen', a:'Near CV2', d:8, img:'mug', photoFile:'images/market/frying-pans.jpg', who:'Ravi', cond:'Used', desc:'Three non-stick pans, 20, 24 and 28cm. Still in good condition.' },
    { id:12, t:'Child’s scooter', p:15, c:'Bikes and toys', a:'Near CV5', d:9, img:'bike', photoFile:'images/market/scooter.jpg', who:'Nia', cond:'Good', desc:'Folds flat. Suits ages 5 to 8. Adjustable handlebar.' }
  ];
  /* Neighbour profiles shown on listings */
  var SELLERS = {
    Helen:{full:'Helen Marsh',since:'Mar 2025',rating:4.9,swaps:14,reply:'within an hour',color:'#d6ebe5'},
    Omar:{full:'Omar Rahman',since:'Jan 2026',rating:4.7,swaps:6,reply:'within a few hours',color:'#f3e2c4'},
    Priya:{full:'Priya Nair',since:'Aug 2025',rating:5.0,swaps:9,reply:'within an hour',color:'#e1e4f5'},
    Dan:{full:'Dan Whitfield',since:'Oct 2024',rating:4.8,swaps:22,reply:'within a day',color:'#f5e0e0'},
    Grace:{full:'Grace Okoye',since:'Feb 2026',rating:4.6,swaps:3,reply:'within a few hours',color:'#e0f0d6'},
    Sam:{full:'Sam Burrows',since:'Jun 2025',rating:4.9,swaps:11,reply:'within an hour',color:'#d8eef2'},
    Aisha:{full:'Aisha Khan',since:'Apr 2025',rating:4.8,swaps:8,reply:'within a few hours',color:'#f6efc9'},
    Lee:{full:'Lee Chen',since:'Sep 2025',rating:4.5,swaps:5,reply:'within a day',color:'#eadff2'},
    Marta:{full:'Marta Kowalska',since:'Nov 2025',rating:4.9,swaps:7,reply:'within an hour',color:'#d6ebe5'},
    Joan:{full:'Joan Pritchard',since:'May 2024',rating:5.0,swaps:31,reply:'within a few hours',color:'#f5e0e0'},
    Ravi:{full:'Ravi Patel',since:'Dec 2025',rating:4.4,swaps:2,reply:'within a day',color:'#e1e4f5'},
    Nia:{full:'Nia Campbell',since:'Jul 2025',rating:4.8,swaps:10,reply:'within an hour',color:'#f3e2c4'},
    You:{full:'You',since:'today',rating:0,swaps:0,reply:'',color:'#dcefec'}
  };
  /* Questions and answers on listings, keyed by listing id */
  var QA = {
    1:[{b:'Tom K.',q:'Is this still available? Could I collect on Thursday?',a:'Yes, any weekday after 5pm works.',w:'Yesterday'}],
    2:[{b:'Beth R.',q:'Does the kettle have a limescale filter?',a:'Yes, it is removable and clean.',w:'1 day ago'},{b:'Karim S.',q:'Would you take £3 for the set?',a:'Sorry, £5 please. Still a bargain!',w:'2 days ago'}],
    3:[{b:'Yvonne A.',q:'Is it water resistant?',a:'Yes, it kept me dry in a few storms.',w:'1 day ago'}],
    4:[{b:'Chris D.',q:'Are there any crime novels in the box?',a:'About six, plus some romance and sci-fi.',w:'2 days ago'}],
    6:[{b:'Dev M.',q:'What size is the frame?',a:'Medium, suits about 5ft 7 to 6ft.',w:'3 days ago'},{b:'Laura P.',q:'Can I try it before buying?',a:'Of course, a short ride round the block is fine.',w:'3 days ago'}],
    8:[{b:'Zainab F.',q:'Is the strap included in the price?',a:'Yes, it comes with the mat.',w:'4 days ago'}],
    12:[{b:'Mark T.',q:'Does it have a rear brake?',a:'Yes, a foot brake over the back wheel.',w:'6 days ago'}]
  };
  var KEY_L = 'tt-seller-listings', KEY_U = 'tt-sellers', KEY_SAVED = 'tt-market-saved', KEY_MINE = 'tt-market-mine', KEY_INBOX = 'tt-market-inbox';
  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var saved = load(KEY_SAVED), mine = load(KEY_MINE);
  mine.forEach(function (item) { item.c = listingPhotos.normalizeCategory(item.c); });
  var state = { q:'', cat:'all', price:'any', savedOnly:false, sort:'new' };
  var lastOpener = null, showListingPhoto;

  function sellerLive() {
    var L = load('tt-seller-listings'), U = load('tt-sellers'), out = [];
    L.forEach(function (l) {
      if (l.status !== 'live') { return; }
      var u = U.filter(function (x) { return x.id === l.sellerId; })[0];
      out.push({ id: l.id, t: l.t, p: l.p, c: listingPhotos.normalizeCategory(l.c), a: l.a, d: Math.floor((Date.now() - new Date(l.created).getTime()) / 86400000), photo: l.photo, photos: l.photos, who: u ? u.shop : 'Local seller', cond: l.cond, desc: l.desc, sellerId: l.sellerId, offers: !!l.offers, qty: l.qty || 1, pinned: !!l.pinned, was: l.was || 0, shop: u || null });
    });
    return out;
  }
  function all() { return mine.concat(sellerLive(), SAMPLE); }
  function avatar(name, size) {
    var s = SELLERS[name] || { full: name, color: '#dcefec' };
    var a = el('span', 'market-avatar' + (size ? ' market-avatar--' + size : ''), s.full.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase());
    a.style.background = s.color; a.setAttribute('aria-hidden', 'true'); return a;
  }
  function priceText(p) { return p === 0 ? 'Free' : '£' + p; }
  function ago(d) { return d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function isSaved(id) { return saved.indexOf(id) !== -1; }
  function toggleSaved(id) {
    var i = saved.indexOf(id); if (i === -1) { saved.push(id); } else { saved.splice(i, 1); }
    save(KEY_SAVED, saved);
  }

  function match(it) {
    if (state.cat !== 'all' && it.c !== state.cat) { return false; }
    if (state.price === 'free' && it.p !== 0) { return false; }
    if (state.price !== 'any' && state.price !== 'free' && it.p > Number(state.price)) { return false; }
    if (state.savedOnly && !isSaved(it.id)) { return false; }
    if (state.q) {
      var hay = (it.t + ' ' + it.desc).toLowerCase();
      if (hay.indexOf(state.q.toLowerCase()) === -1) { return false; }
    }
    return true;
  }

  function card(it) {
    var li = el('li', 'market-card');
    var open = el('button', 'market-card__open'); open.type = 'button';
    open.setAttribute('aria-label', 'View ' + it.t + ', ' + priceText(it.p) + ', ' + it.a);
    var img = el('img', 'market-card__img'); img.width = 400; img.height = 400; img.loading = 'lazy';
    var photoNote = el('span', 'market-card__meta', 'Example photo');
    showListingPhoto(img, it, photoNote);
    var body = el('span', 'market-card__body');
    var price = el('span', 'market-card__price' + (it.p === 0 ? ' is-free' : ''), priceText(it.p));
    var title = el('span', 'market-card__title', it.t);
    var meta = el('span', 'market-card__meta', it.a + ' · ' + ago(it.d));
    if (it.was && it.was > it.p) { var was = el('s', 'market-card__was', '£' + it.was); was.setAttribute('aria-label', 'reduced from £' + it.was); price.appendChild(document.createTextNode(' ')); price.appendChild(was); }
    body.appendChild(price); body.appendChild(title); body.appendChild(meta); body.appendChild(photoNote);
    open.appendChild(img); open.appendChild(body);
    open.addEventListener('click', function () { lastOpener = open; openItem(it); });
    var heart = el('button', 'market-heart'); heart.type = 'button';
    function paint() {
      heart.setAttribute('aria-pressed', String(isSaved(it.id)));
      heart.setAttribute('aria-label', (isSaved(it.id) ? 'Remove from saved: ' : 'Save: ') + it.t);
    }
    paint();
    heart.addEventListener('click', function () { toggleSaved(it.id); paint(); if (state.savedOnly) { render(); } });
    heart.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9-9.3C2 8 4 5.5 6.8 5.5c1.9 0 3.4 1 5.2 3 1.8-2 3.3-3 5.2-3 2.8 0 4.8 2.5 3.8 5.7-1.5 4.7-9 9.3-9 9.3z" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    li.appendChild(open); li.appendChild(heart);
    return li;
  }

  function render() {
    showListingPhoto = listingPhotos.renderer();
    var list = all().filter(match);
    list.sort(function (a, b) {
      if (state.sort === 'low') { return a.p - b.p; }
      if (state.sort === 'high') { return b.p - a.p; }
      if (!!a.pinned !== !!b.pinned) { return a.pinned ? -1 : 1; }
      if (a.p === 0 && b.p !== 0) { return -1; } if (b.p === 0 && a.p !== 0) { return 1; }
      return a.d - b.d;
    });
    grid.innerHTML = '';
    list.forEach(function (it) { grid.appendChild(card(it)); });
    $('m-count').textContent = list.length + (list.length === 1 ? ' item' : ' items') + (state.savedOnly ? ' saved' : ' near you');
    $('m-empty').hidden = list.length !== 0;
    $('market-title').textContent = state.cat === 'all' ? 'Today’s picks' : state.cat;
  }

  /* ---------- filters ---------- */
  $('m-search').addEventListener('input', function (e) { state.q = e.target.value.trim(); render(); });
  $('m-price').addEventListener('change', function (e) { state.price = e.target.value; render(); });
  $('m-sort').addEventListener('change', function (e) { state.sort = e.target.value; render(); });
  $('m-saved').addEventListener('change', function (e) { state.savedOnly = e.target.checked; render(); });
  var catBtns = Array.prototype.slice.call(document.querySelectorAll('.market-cat'));
  catBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      state.cat = b.getAttribute('data-cat');
      catBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      render();
    });
  });
  $('m-reset').addEventListener('click', function () {
    state = { q:'', cat:'all', price:'any', savedOnly:false, sort:'new' };
    $('m-search').value = ''; $('m-price').value = 'any'; $('m-sort').value = 'new'; $('m-saved').checked = false;
    catBtns.forEach(function (x, i) { x.setAttribute('aria-pressed', String(i === 0)); });
    render();
  });

  /* ---------- dialogs ---------- */
  function wireDialog(dlg) {
    dlg.addEventListener('click', function (e) { if (e.target === dlg) { dlg.close(); } });  // click on the backdrop
    dlg.addEventListener('close', function () { if (lastOpener && document.body.contains(lastOpener)) { lastOpener.focus(); } });
  }
  var itemDlg = $('item-dialog'), sellDlg = $('sell-dialog');
  wireDialog(itemDlg); wireDialog(sellDlg);
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (b) {
    b.addEventListener('click', function () { b.closest('dialog').close(); });
  });

  function countView(it) {
    if (!it.sellerId) { return; }
    var L = load(KEY_L), U = load(KEY_U), d = new Date().toISOString().slice(0, 10);
    L.forEach(function (l) { if (l.id === it.id) { l.views = (l.views || 0) + 1; } });
    U.forEach(function (u) { if (u.id === it.sellerId) { u.traffic = u.traffic || {}; u.traffic[d] = (u.traffic[d] || 0) + 1; } });
    save(KEY_L, L); save(KEY_U, U);
  }
  function openItem(it) {
    countView(it);
    var body = $('item-body'); body.innerHTML = '';
    var head = el('div', 'market-dialog__head');
    var h = el('h2', 'market-dialog__h', it.t); h.id = 'd-title';
    var x = el('button', 'btn-text', 'Close'); x.type = 'button'; x.addEventListener('click', function () { itemDlg.close(); });
    head.appendChild(h); head.appendChild(x);
    var img = el('img', 'market-dialog__img');
    var photoNote = el('p', 'sm', 'Example photo');
    var photoAlt = 'Picture of ' + it.t.toLowerCase();
    showListingPhoto(img, it, photoNote, null, photoAlt);
    var price = el('p', 'market-dialog__price' + (it.p === 0 ? ' is-free' : ''), priceText(it.p));
    var dl = el('dl', 'market-dialog__rows');
    [['Category', it.c], ['Condition', it.cond], ['Pick-up', it.a], ['Posted', ago(it.d)], ['Shared by', it.who]].forEach(function (r) {
      var row = el('div', 'summary__row'); row.appendChild(el('dt', null, r[0])); row.appendChild(el('dd', null, r[1])); dl.appendChild(row);
    });
    var desc = el('p', 'market-dialog__desc', it.desc);
    var sl = SELLERS[it.who];
    var seller = el('div', 'market-seller');
    seller.appendChild(avatar(it.who));
    var si = el('div', 'market-seller__info');
    si.appendChild(el('p', 'market-seller__name', sl ? sl.full : it.who));
    si.appendChild(el('p', 'market-seller__meta', sl && sl.rating ? 'Rated ' + sl.rating.toFixed(1) + ' out of 5 \u00B7 ' + sl.swaps + ' swaps \u00B7 Member since ' + sl.since : 'Member since ' + (sl ? sl.since : 'today')));
    if (sl && sl.reply) { si.appendChild(el('p', 'market-seller__meta', 'Usually replies ' + sl.reply)); }
    if (it.sellerId) {
      var sh = it.shop, pr = (sh && sh.profile) || {};
      if (pr.tagline) { si.appendChild(el('p', 'market-seller__meta', pr.tagline)); }
      si.appendChild(el('p', 'market-seller__meta', 'Member since ' + new Date(sh ? sh.created : Date.now()).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })));
      var lk = el('a', 'btn-text', 'Visit this shop'); lk.href = 'seller-shop.html?s=' + encodeURIComponent(it.sellerId); si.appendChild(lk);
    }
    seller.appendChild(si);
    var qa = el('div', 'market-qa'), qs = QA[it.id] || [];
    if (qs.length) {
      qa.appendChild(el('h3', 'market-qa__h', 'Questions from buyers'));
      qs.forEach(function (x) {
        var row = el('div', 'market-qa__row');
        row.appendChild(avatar(x.b, 'sm'));
        var t = el('div', 'market-qa__text');
        t.appendChild(el('p', 'market-qa__q', x.b + ': ' + x.q));
        t.appendChild(el('p', 'market-qa__a', (sl ? sl.full.split(' ')[0] : 'Seller') + ': ' + x.a));
        t.appendChild(el('p', 'market-qa__w', x.w));
        row.appendChild(t); qa.appendChild(row);
      });
    }

    var form = el('form', 'market-msg'); form.noValidate = true;
    var f1 = el('div', 'field'); var l1 = el('label', 'field__label', 'Send ' + it.who + ' a message'); l1.setAttribute('for', 'msg-text');
    var ta = el('textarea', 'textarea'); ta.id = 'msg-text'; ta.rows = 3; ta.value = 'Hello, is this still available?';
    var er = el('span', 'field__error', 'Please write a short message.'); er.setAttribute('role', 'alert'); er.hidden = true; er.id = 'msg-err';
    f1.appendChild(l1); f1.appendChild(ta); f1.appendChild(er);
    var nameIn = null;
    if (it.sellerId) {
      var fn = el('div', 'field'), ln = el('label', 'field__label', 'Your name'); ln.setAttribute('for', 'msg-name');
      nameIn = el('input', 'input'); nameIn.id = 'msg-name'; nameIn.type = 'text'; nameIn.maxLength = 30; nameIn.autocomplete = 'name';
      fn.appendChild(ln); fn.appendChild(nameIn); f1.insertBefore(fn, f1.firstChild);
    }
    var offerIn = null;
    if (it.sellerId && it.offers && it.p > 0) {
      var fo = el('div', 'field'), lo = el('label', 'field__label', 'Make an offer in pounds (optional)'); lo.setAttribute('for', 'msg-offer');
      offerIn = el('input', 'input'); offerIn.id = 'msg-offer'; offerIn.type = 'number'; offerIn.min = '1'; offerIn.max = String(it.p); offerIn.step = '1'; offerIn.placeholder = 'e.g. ' + Math.max(1, Math.round(it.p * 0.8));
      fo.appendChild(lo); fo.appendChild(offerIn); f1.insertBefore(fo, ta.parentNode === f1 ? ta : null);
    }
    var send = el('button', 'btn', 'Send message'); send.type = 'submit';
    var ok = el('p', 'form-status', 'Message sent. Replies will appear in your messages. Remember to meet in a public place.'); ok.setAttribute('role', 'status'); ok.hidden = true;
    form.appendChild(f1); form.appendChild(send); form.appendChild(ok);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = ta.value.trim() === ''; er.hidden = !bad; ta.setAttribute('aria-invalid', String(bad)); if (bad) { ta.setAttribute('aria-describedby', 'msg-err'); ta.focus(); return; }
      if (it.sellerId) {
        if (nameIn.value.trim() === '') { nameIn.setAttribute('aria-invalid', 'true'); nameIn.focus(); return; }
        var A = load('tt-seller-msgs'), first = { from: 'buyer', text: ta.value.trim(), at: new Date().toISOString() };
        var ov = offerIn && offerIn.value !== '' ? Number(offerIn.value) : 0; if (ov > 0 && ov <= it.p) { first.offer = ov; first.status = 'pending'; }
        var th = { id: 'b' + Date.now(), sellerId: it.sellerId, buyer: nameIn.value.trim(), listingId: it.id, listingTitle: it.t, read: false, msgs: [first] };
        var pf = (it.shop && it.shop.profile) || {}; if (pf.autoReplyOn && pf.autoReply) { th.msgs.push({ from: 'seller', auto: true, text: pf.autoReply, at: new Date().toISOString() }); }
        A.push(th);
        save('tt-seller-msgs', A); ok.textContent = 'Your message was sent to the seller. You will see their reply here once they respond. Remember to meet in a public place.';
      }
      ok.hidden = false;
    });
    var tip = el('p', 'sm market-dialog__tip', 'Tip: meet in a public place and never send money before you see the item.');

    var left = el('div', 'market-dialog__media'); left.appendChild(img); left.appendChild(photoNote);
    var album = listingPhotos.album(it);
    if (album.length > 1) {
      var th = el('div', 'market-thumbs');
      album.forEach(function (src, i) {
        var button = el('button', 'market-thumb');
        button.type = 'button';
        button.setAttribute('aria-label', 'Show photo ' + (i + 1));
        var thumbnail = el('img');
        thumbnail.alt = '';
        thumbnail.onerror = function () { button.hidden = true; };
        thumbnail.src = src;
        button.appendChild(thumbnail);
        button.addEventListener('click', function () {
          showListingPhoto(img, it, photoNote, src, photoAlt);
        });
        th.appendChild(button);
      });
      left.appendChild(th);
    }
    var right = el('div', 'market-dialog__info'); [price, dl, desc, seller, qa, form, tip].forEach(function (n) { right.appendChild(n); });
    var cols = el('div', 'market-dialog__cols'); cols.appendChild(left); cols.appendChild(right);
    body.appendChild(head); body.appendChild(cols);
    itemDlg.showModal();
  }

  $('open-sell').addEventListener('click', function () { lastOpener = $('open-sell'); $('sell-form').reset(); sellDlg.showModal(); });
  var sForm = $('sell-form');
  sForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = $('s-title'), p = $('s-price'), a = $('s-area'), bad = null;
    function chk(input, ok) { var m = input.closest('.field').querySelector('.field__error'); m.hidden = ok; input.setAttribute('aria-invalid', String(!ok)); if (!ok && !bad) { bad = input; } }
    var price = Number(p.value);
    chk(t, t.value.trim() !== ''); chk(p, p.value !== '' && price >= 0 && price <= 999 && Math.floor(price) === price); chk(a, a.value.trim() !== '');
    if (bad) { bad.focus(); return; }
    var item = { id: Date.now(), t:t.value.trim(), p:price, c:$('s-cat').value, a:a.value.trim(), d:0, who:'You', cond:'Listed by you', desc:$('s-desc').value.trim() || 'No description added.' };
    mine.unshift(item); save(KEY_MINE, mine);
    sellDlg.close(); render();
    setTimeout(function () { box.unshift({ b:NEWBUYERS[Math.floor(Math.random() * NEWBUYERS.length)], item:item.t, m:'Hi, is this still available?', w:'Just now', read:false, reply:'' }); persistBox(); badge(); }, 2500);
    $('m-count').textContent = 'Your item was added. ' + $('m-count').textContent;
  });
  sForm.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') { e.target.setAttribute('aria-invalid', 'false'); var m = e.target.closest('.field').querySelector('.field__error'); if (m) { m.hidden = true; } } });

  /* ---------- inbox ---------- */
  var BUYERS = [
    { b:'Tom K.', item:'Wooden dining chair', m:'Hi, is the chair still available? I can collect tomorrow evening.', w:'10 min ago' },
    { b:'Beth R.', item:'Warm winter coat', m:'Would you take £6? I can pick up today.', w:'1 hour ago' },
    { b:'Karim S.', item:'Spider plant in pot', m:'Lovely plant. Is the pot included?', w:'Yesterday' },
    { b:'Yvonne A.', item:'Yoga mat and strap', m:'Thanks, I will take it. Is Saturday morning OK?', w:'2 days ago' }
  ];
  function inbox() { var v = load(KEY_INBOX); return v.length ? v : BUYERS.map(function (x) { return { b:x.b, item:x.item, m:x.m, w:x.w, read:false, reply:'' }; }); }
  var box = inbox();
  function persistBox() { save(KEY_INBOX, box); }
  function badge() {
    var n = box.filter(function (x) { return !x.read; }).length, bd = $('inbox-badge');
    bd.textContent = n ? String(n) : ''; bd.hidden = !n; bd.setAttribute('aria-label', n + ' unread messages');
  }
  function drawInbox() {
    var ul = $('inbox-list'); ul.innerHTML = '';
    box.forEach(function (c, i) {
      var li = el('li', 'market-inbox__item' + (c.read ? '' : ' is-unread'));
      li.appendChild(avatar(c.b));
      var t = el('div', 'market-inbox__text');
      t.appendChild(el('p', 'market-inbox__name', c.b + ' \u00B7 ' + c.item));
      t.appendChild(el('p', 'market-inbox__msg', c.m));
      if (c.reply) { t.appendChild(el('p', 'market-inbox__reply', 'You: ' + c.reply)); }
      t.appendChild(el('p', 'market-qa__w', c.w));
      if (!c.reply) {
        var b = el('button', 'btn-text', 'Reply with \u201CYes, still available\u201D'); b.type = 'button';
        b.addEventListener('click', function () { c.reply = 'Yes, still available. When suits you?'; c.read = true; persistBox(); drawInbox(); badge(); });
        t.appendChild(b);
      }
      li.appendChild(t); ul.appendChild(li);
    });
  }
  var inboxDlg = $('inbox-dialog'); wireDialog(inboxDlg);
  Array.prototype.forEach.call(inboxDlg.querySelectorAll('[data-close]'), function (b) { b.addEventListener('click', function () { inboxDlg.close(); }); });
  $('open-inbox').addEventListener('click', function () {
    lastOpener = $('open-inbox'); drawInbox(); inboxDlg.showModal();
    box.forEach(function (c) { c.read = true; }); persistBox(); badge();
  });
  var NEWBUYERS = ['Nadia H.', 'Jack O.', 'Fatima B.', 'Callum W.'];
  badge();

  render();
  var want = new URLSearchParams(location.search).get('item');
  if (want) { var f = all().filter(function (x) { return String(x.id) === want; })[0]; if (f) { openItem(f); } }
})();
