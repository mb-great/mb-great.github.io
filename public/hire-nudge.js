// Three quiet nudges for people reading the site, all closed with one click and all leading to /contact:
// a corner card after 60% of the page or 45 seconds, one line after a few minutes on a page, and a line for visitors
// from a country with its own page. Nothing covers the page, nothing redirects, and a closed nudge stays away for a day.
(function () {
  if (/^\/(contact|hire)/.test(location.pathname)) return;
  var DAY = 864e5, get = function (k) { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }, put = function (k) { try { localStorage.setItem(k, Date.now()); } catch (e) {} };
  if (Date.now() - get('mb-asked') < 30 * DAY) return;
  var css = '.mbn{position:fixed;z-index:50;right:16px;bottom:16px;max-width:320px;background:#171614;color:#FBFAF7;border-radius:6px;padding:14px 44px 14px 16px;font:15px/1.45 Georgia,serif;box-shadow:0 6px 24px rgba(0,0,0,.18)}' +
    '.mbn a{color:#FBFAF7;font-weight:600;text-decoration:underline;text-underline-offset:3px}.mbn button{position:absolute;top:4px;right:4px;width:44px;height:44px;border:0;background:none;color:#FBFAF7;font-size:22px;cursor:pointer}' +
    '.mbn.thin{left:16px;right:auto;max-width:360px}@media(max-width:480px){.mbn{left:12px;right:12px;max-width:none}}@media(prefers-reduced-motion:no-preference){.mbn{animation:mbn .25s ease-out}}@keyframes mbn{from{opacity:0;transform:translateY(8px)}}';
  var open = null, show = function (key, html, thin) {
    if (open || Date.now() - get(key) < DAY) return false;
    if (!document.getElementById('mbn-css')) { var s = document.createElement('style'); s.id = 'mbn-css'; s.textContent = css; document.head.appendChild(s); }
    var d = document.createElement('div'); d.className = 'mbn' + (thin ? ' thin' : ''); d.setAttribute('role', 'complementary'); d.setAttribute('aria-label', 'Hire Moksh');
    d.innerHTML = html + '<button type="button" aria-label="Close">\u00d7</button>';
    d.querySelector('button').onclick = function () { put(key); d.remove(); open = null; };
    d.querySelector('a').addEventListener('click', function () { put(key); });
    document.body.appendChild(d); open = d; return true;
  };
  var card = function () { show('mb-card', 'Need something built or fixed? <a href="/contact">Contact me</a>.'); };
  var t = setTimeout(card, 45e3), seen = false;
  addEventListener('scroll', function () { if (seen) return; var h = document.documentElement; if ((h.scrollTop + innerHeight) / h.scrollHeight >= 0.6) { seen = true; clearTimeout(t); card(); } }, { passive: true });
  if (!get('mb-egg')) setTimeout(function () { if (show('mb-egg', 'Still here? You would be a good client. <a href="/contact">Say hello</a>.', true)) put('mb-egg'); }, 240e3);
  var PAGE = { US: ['usa', 'the US'], GB: ['uk', 'the UK'], CA: ['canada', 'Canada'], AU: ['australia', 'Australia'] }, EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE';
  if (Date.now() - get('mb-where') < DAY || /^\/hire\/remote-developer-/.test(location.pathname)) return;
  // The country line waits until the visitor has scrolled a third of the page, so it never covers the first screen.
  var asked = false, where = function () { if (asked) return; var h = document.documentElement; if ((h.scrollTop + innerHeight) / h.scrollHeight < 0.35) return; asked = true; removeEventListener('scroll', where);
    fetch('https://contact.mokshbudhiraja.workers.dev/cc').then(function (r) { return r.json(); }).then(function (j) {
      var p = PAGE[j.cc] || (EU.indexOf(j.cc) >= 0 && j.cc.length === 2 ? ['europe', 'the EU'] : null); if (!p) return;
      show('mb-where', 'Hiring from ' + p[1] + '? <a href="/hire/remote-developer-' + p[0] + '">See how I work with teams there</a>.', true);
    }).catch(function () {});
  };
  addEventListener('scroll', where, { passive: true });
})();
