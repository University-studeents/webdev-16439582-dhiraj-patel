/* Public seller shop page: shows the look the seller chose in their seller centre. */
(function () {
  'use strict';
  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  var listingPhotos = window.TTListingPhotos;
  var root = document.getElementById('shop-root');
  var id = new URLSearchParams(location.search).get('s');
  var u = load('tt-sellers').filter(function (x) { return x.id === id; })[0];
  if (!u) { root.innerHTML = ''; var p = el('div', 'container shop-missing'); p.appendChild(el('h1', 'h1', 'Shop not found')); p.appendChild(el('p', 'lead', 'This seller may have closed their shop, or the link is not right.')); var a = el('a', 'btn', 'Back to the marketplace'); a.href = 'marketplace.html'; p.appendChild(a); root.appendChild(p); return; }
  var pr = u.profile || {}, col = pr.collect || {}, pay = pr.pay || {};
  document.title = u.shop + ' | Thrive Together marketplace';
  root.style.setProperty('--shop-accent', pr.accent || '#0f5a52');
  var L = load('tt-seller-listings').filter(function (l) { return l.sellerId === u.id; });
  var liveL = L.filter(function (l) { return l.status === 'live'; }).sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || new Date(b.created) - new Date(a.created); });
  var sold = L.filter(function (l) { return l.status === 'sold'; }).length;

  root.innerHTML = '';
  var crumb = el('div', 'container shop-crumb'); crumb.innerHTML = '<p class="breadcrumb"><a href="index.html">Home</a> / <a href="marketplace.html">Marketplace</a> / Shop</p>'; root.appendChild(crumb);
  var banner = el('div', 'shop-banner'); if (pr.bannerStyle === 'image' && pr.banner) { banner.style.backgroundImage = 'url(' + pr.banner + ')'; banner.classList.add('has-img'); }
  root.appendChild(banner);
  var c = el('div', 'container shop-head');
  var av = el('div', 'shop-avatar'); if (pr.avatar) { var im = el('img'); im.src = pr.avatar; im.alt = ''; av.appendChild(im); } else { av.textContent = u.shop.slice(0, 1).toUpperCase(); av.style.background = pr.avatarColor || '#d6ebe5'; }
  var t = el('div', 'shop-head__text');
  t.appendChild(el('h1', 'shop-title', u.shop)); if (pr.tagline) { t.appendChild(el('p', 'shop-tag', pr.tagline)); }
  var st = el('ul', 'shop-stats'); [[liveL.length, 'items for sale'], [sold, 'sold'], [new Date(u.created).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }), 'member since'], [u.area || 'Local', 'pick-up area']].forEach(function (s) { var li = el('li'); li.appendChild(el('strong', null, String(s[0]))); li.appendChild(el('span', null, ' ' + s[1])); st.appendChild(li); });
  t.appendChild(st); c.appendChild(av); c.appendChild(t); root.appendChild(c);

  var info = el('div', 'container shop-info');
  var about = el('section', 'shop-box'); about.appendChild(el('h2', 'h3', 'About this seller')); about.appendChild(el('p', null, pr.about || 'This seller has not added an about section yet.')); info.appendChild(about);
  var how = el('section', 'shop-box'); how.appendChild(el('h2', 'h3', 'Collection and payment'));
  var ul = el('ul', 'tick-list');
  var items = []; if (col.porch) { items.push('Porch pick-up'); } if (col.pub) { items.push('Happy to meet in a public place'); } if (col.delivery) { items.push('Local delivery' + (col.fee ? ' (£' + col.fee + ')' : ' (free)')); }
  if (pay.cash) { items.push('Pay by cash on collection'); } if (pay.bank) { items.push('Bank transfer on request'); } if (pay.swap) { items.push('Open to swaps'); }
  if (pr.hours) { items.push('Usually available: ' + pr.hours); } if (pr.showPhone && u.phone) { items.push('Phone: ' + u.phone); }
  (items.length ? items : ['Ask the seller for details']).forEach(function (x) { ul.appendChild(el('li', null, x)); }); how.appendChild(ul); info.appendChild(how); root.appendChild(info);

  var sec = el('div', 'container shop-items'); sec.appendChild(el('h2', 'h2', 'Items for sale'));
  var grid = el('ul', 'shop-grid shop-grid--' + (pr.cardSize || 'medium'));
  var showListingPhoto = listingPhotos.renderer();
  liveL.forEach(function (l) {
    var li = el('li', 'shop-card'), a = el('a', 'shop-card__link'); a.href = 'marketplace.html?item=' + encodeURIComponent(l.id);
    a.setAttribute('aria-label', 'View ' + l.t + ', ' + (l.p === 0 ? 'free' : '£' + l.p));
    var img = el('img', 'shop-card__img'); img.loading = 'lazy';
    var photoNote = el('span', 'shop-card__meta', 'Example photo');
    showListingPhoto(img, l, photoNote);
    var b = el('span', 'shop-card__body'); if (l.pinned) { b.appendChild(el('span', 'shop-card__pin', 'Featured')); }
    var pr2 = el('span', 'shop-card__price', l.p === 0 ? 'Free' : '£' + l.p + (l.offers ? ' or offer' : '')); if (l.was && l.was > l.p) { pr2.appendChild(document.createTextNode(' ')); var w2 = el('s', 'market-card__was', '£' + l.was); w2.setAttribute('aria-label', 'reduced from £' + l.was); pr2.appendChild(w2); } b.appendChild(pr2); b.appendChild(el('span', 'shop-card__title', l.t)); b.appendChild(el('span', 'shop-card__meta', l.a + ' · ' + l.cond));
    b.appendChild(photoNote);
    a.appendChild(img); a.appendChild(b); li.appendChild(a); grid.appendChild(li);
  });
  sec.appendChild(grid); if (!liveL.length) { sec.appendChild(el('p', 'seller-empty', 'Nothing for sale right now. Check back soon.')); }
  root.appendChild(sec);
})();
