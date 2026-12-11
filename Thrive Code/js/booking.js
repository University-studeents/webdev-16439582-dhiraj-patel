/* Booking page: choose an event or service, pick a slot, reserve.
   Bookings are kept in this browser (localStorage) so you can see them again. */
(function () {
  'use strict';
  var ITEMS = [
    { id:'walk-and-talk', group:'Events', title:'Walk and talk', when:'Every Wednesday, 6pm', where:'Elm Gardens Park, main gate (CV1 9ZY)', photo:'walk', days:[3], time:'18:00', label:'6pm',
      expect:['A gentle walk of about 45 minutes','All paces welcome, with stops for a rest','Tea afterwards if you fancy it'] },
    { id:'coffee-and-craft', group:'Events', title:'Coffee and craft morning', when:'Saturdays, 10am', where:'Thrive Together, Main Hall, 24 Elm Gardens, CV1 9ZZ', photo:'craft', days:[6], time:'10:00', label:'10am',
      expect:['Materials and refreshments provided','Bring your own project or try something new','No experience needed'] },
    { id:'money-drop-in', group:'Events', title:'Money worries drop-in', when:'First Monday each month, 2pm', where:'Thrive Together, Main Hall, 24 Elm Gardens, CV1 9ZZ', photo:'advice', days:[1], time:'14:00', label:'2pm', firstMonday:true,
      expect:['Free, friendly advice on bills, benefits and budgeting','A private chat if you prefer','Bring any letters you are worried about'] },
    { id:'evening-chat-circle', group:'Events', title:'Evening chat circle', when:'Thursdays, 7pm, online', where:'Online (link sent by email)', photo:'online-tall', days:[4], time:'19:00', label:'7pm',
      expect:['A small, friendly video chat','Cameras on or off, your choice','You can leave whenever you like'] },
    { id:'listening-service', group:'Services', title:'Community Listening Service', when:'Weekday evenings', where:'Thrive Together, 24 Elm Gardens, CV1 9ZZ', photo:'listening-tall', days:[1,2,3,4,5], time:'18:30', label:'6:30pm',
      expect:['A friendly person to talk to, in confidence','No judgement and no pressure to say more than you want','About 30 minutes'] },
    { id:'friday-friends', group:'Services', title:'Friday Friends Social Club', when:'Fridays, 2pm', where:'Thrive Together, 24 Elm Gardens, CV1 9ZZ', photo:'friends', days:[5], time:'14:00', label:'2pm',
      expect:['Games, tea and chat','Step-free access','Come on your own or bring a friend'] },
    { id:'money-advice', group:'Services', title:'Money Advice Drop-in', when:'Tuesdays and Thursdays, 10am', where:'Thrive Together, 24 Elm Gardens, CV1 9ZZ', photo:'support', days:[2,4], time:'10:00', label:'10am',
      expect:['Help with budgeting, debt and benefits','Trained advisers','No referral needed'] },
    { id:'carers-coffee', group:'Services', title:'Carers Coffee Morning', when:'Monthly, first Saturday, 10:30am', where:'Thrive Together, 24 Elm Gardens, CV1 9ZZ', photo:'gathering', days:[6], time:'10:30', label:'10:30am', firstSaturday:true,
      expect:['A relaxed meet-up for people looking after someone else','Tea, cake and company','Step-free access'] }
  ];
  var byId = {}; ITEMS.forEach(function (i) { byId[i.id] = i; });
  var $ = function (id) { return document.getElementById(id); };
  var form = $('booking-form'); if (!form) { return; }
  var select = $('item'), slots = $('slots'), STORE = 'tt-bookings';

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fmt(d, it) {
    return d.toLocaleDateString('en-GB', { weekday:'short', day:'numeric', month:'short' }) + ', ' + it.label;
  }
  function dates(it) {
    var out = [], d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1);
    for (var n = 0; n < 90 && out.length < 4; n++, d.setDate(d.getDate() + 1)) {
      if (it.days.indexOf(d.getDay()) === -1) { continue; }
      if ((it.firstMonday || it.firstSaturday) && d.getDate() > 7) { continue; }
      out.push(new Date(d));
    }
    return out;
  }
  function load() { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(STORE, JSON.stringify(a)); } catch (e) {} }

  /* populate select */
  ['Events', 'Services'].forEach(function (g) {
    var og = document.createElement('optgroup'); og.label = g;
    ITEMS.filter(function (i) { return i.group === g; }).forEach(function (i) {
      var o = document.createElement('option'); o.value = i.id; o.textContent = i.title; og.appendChild(o);
    });
    select.appendChild(og);
  });
  var q = new URLSearchParams(location.search).get('item');
  if (q && byId[q]) { select.value = q; }

  function current() { return byId[select.value]; }
  function chosenSlot() { var r = form.querySelector('input[name="slot"]:checked'); return r ? r.value : ''; }

  function renderSlots() {
    var it = current(); slots.innerHTML = '';
    dates(it).forEach(function (d, i) {
      var lab = document.createElement('label'); lab.className = 'slot';
      var inp = document.createElement('input'); inp.type = 'radio'; inp.name = 'slot'; inp.value = fmt(d, it) + '|' + iso(d) + 'T' + it.time;
      var sp = document.createElement('span'); sp.textContent = fmt(d, it);
      lab.appendChild(inp); lab.appendChild(sp); slots.appendChild(lab);
      if (i === 0) { /* leave unselected so the user makes a choice */ }
    });
    $('slot-error').hidden = true;
  }
  function renderSummary() {
    var it = current();
    $('summary-photo').src = 'images/' + it.photo + '.jpg';
    $('summary-type').textContent = it.group === 'Events' ? 'Event' : 'Service';
    $('summary-title').textContent = it.title;
    var s = chosenSlot();
    $('sum-when').textContent = s ? s.split('|')[0] : it.when;
    $('sum-where').textContent = it.where;
    var n = $('places').value; $('sum-places').textContent = n + (n === '1' ? ' place' : ' places');
    var ul = $('sum-expect'); ul.innerHTML = '';
    it.expect.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
  }
  select.addEventListener('change', function () { renderSlots(); renderSummary(); });
  slots.addEventListener('change', function () { $('slot-error').hidden = true; renderSummary(); });
  $('places').addEventListener('change', renderSummary);

  /* validation */
  function err(input, show) {
    var f = input.closest('.field'), m = f && f.querySelector('.field__error');
    input.setAttribute('aria-invalid', show ? 'true' : 'false');
    if (m) { m.hidden = !show; if (show) { m.id = m.id || input.id + '-error'; input.setAttribute('aria-describedby', m.id); } }
  }
  var okEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); };
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') { err(e.target, false); } });
  $('b-consent').addEventListener('change', function () { $('consent-error').hidden = true; });

  function row(dt, dd) {
    var d = document.createElement('div'); d.className = 'summary__row';
    var a = document.createElement('dt'); a.textContent = dt;
    var b = document.createElement('dd'); b.textContent = dd;
    d.appendChild(a); d.appendChild(b); return d;
  }
  var last = null;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null, name = $('b-name'), email = $('b-email');
    var n1 = name.value.trim() !== '', e1 = okEmail(email.value);
    err(name, !n1); err(email, !e1);
    if (!n1) { bad = bad || name; } if (!e1) { bad = bad || email; }
    var slot = chosenSlot(); $('slot-error').hidden = !!slot;
    if (!slot) { bad = form.querySelector('input[name="slot"]') || bad; }
    var consent = $('b-consent').checked; $('consent-error').hidden = consent;
    if (!consent) { bad = bad || $('b-consent'); }
    if (bad) { (slot ? bad : (form.querySelector('input[name="slot"]') || bad)).focus(); return; }

    var it = current(), parts = slot.split('|');
    last = { ref:'TT-' + Math.random().toString(36).slice(2, 8).toUpperCase(), id:it.id, title:it.title, when:parts[0], start:parts[1],
      where:it.where, places:$('places').value, name:name.value.trim(), email:email.value.trim() };
    var all = load(); all.push(last); save(all);

    $('conf-email').textContent = last.email; $('conf-ref').textContent = last.ref;
    var rows = $('conf-rows'); rows.innerHTML = '';
    rows.appendChild(row('What', last.title)); rows.appendChild(row('When', last.when));
    rows.appendChild(row('Where', last.where));
    rows.appendChild(row('Places', last.places)); rows.appendChild(row('Name', last.name));
    form.hidden = true; $('summary').hidden = true; $('confirmation').hidden = false;
    renderMine(); $('conf-title').focus(); window.scrollTo(0, 0);
  });

  function showForm() {
    form.reset(); form.hidden = false; $('summary').hidden = false; $('confirmation').hidden = true;
    renderSlots(); renderSummary(); select.focus();
  }
  $('book-another').addEventListener('click', showForm);

  /* calendar download */
  $('add-calendar').addEventListener('click', function () {
    if (!last) { return; }
    var s = last.start.replace(/[-:]/g, '') + '00', hr = parseInt(last.start.slice(11, 13), 10) + 1;
    var end = last.start.slice(0, 10).replace(/-/g, '') + 'T' + pad(hr) + last.start.slice(14, 16).replace(':', '') + '00';
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Thrive Together//EN', 'BEGIN:VEVENT', 'UID:' + last.ref + '@thrive-together',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + s, 'DTEND:' + end,
      'SUMMARY:' + last.title, 'LOCATION:' + last.where, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type:'text/calendar' }));
    a.download = last.ref + '.ics'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
  });

  /* my reservations */
  function renderMine() {
    var all = load(), box = $('my-bookings'), ul = $('my-bookings-list');
    box.hidden = all.length === 0; ul.innerHTML = '';
    all.forEach(function (b) {
      var li = document.createElement('li');
      var w = document.createElement('div');
      var t = document.createElement('p'); t.className = 'my-bookings__what'; t.textContent = b.title + ' (' + b.places + (b.places === '1' ? ' place)' : ' places)');
      var d = document.createElement('p'); d.className = 'my-bookings__when'; d.textContent = b.when + ' · Ref ' + b.ref;
      w.appendChild(t); w.appendChild(d);
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn-text'; btn.textContent = 'Cancel';
      btn.setAttribute('aria-label', 'Cancel reservation: ' + b.title + ', ' + b.when);
      btn.addEventListener('click', function () {
        save(load().filter(function (x) { return x.ref !== b.ref; }));
        var s = $('cancel-status'); s.textContent = 'Cancelled ' + b.title + ' (' + b.ref + ').'; s.hidden = false;
        renderMine(); if (!$('my-bookings').hidden) { s.hidden = false; }
      });
      li.appendChild(w); li.appendChild(btn); ul.appendChild(li);
    });
  }
  renderSlots(); renderSummary(); renderMine();
})();
