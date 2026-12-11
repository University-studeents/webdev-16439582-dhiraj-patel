/* Shows Sign in / Register, or the signed-in seller, in the strip at the top of every page. */
(function () {
  'use strict';
  var host = document.getElementById('account-actions'), text = document.getElementById('account-text');
  if (!host) { return; }
  var id = null, user = null;
  try { id = sessionStorage.getItem('tt-seller-session'); var all = JSON.parse(localStorage.getItem('tt-sellers')) || []; user = all.filter(function (u) { return u.id === id; })[0]; } catch (e) {}
  if (!user) { return; }
  text.textContent = 'Signed in as ' + user.shop;
  host.innerHTML = '';
  var a = document.createElement('a'); a.className = 'btn btn--sm btn--yellow'; a.href = 'seller-dashboard.html'; a.textContent = 'My seller centre';
  var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn--sm btn--ghost-light'; b.textContent = 'Sign out';
  b.addEventListener('click', function () { try { sessionStorage.removeItem('tt-seller-session'); } catch (e) {} location.href = 'seller-login.html'; });
  host.appendChild(a); host.appendChild(b);
})();
