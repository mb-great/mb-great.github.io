/*! coupons.js: country-wise coupon box for any website. No cookies, no tracking of its own.
 *
 * Use on any page:
 *   <div data-mb-coupons></div>
 *   <script src="https://www.mokshbudhiraja.com/coupons.js" defer></script>
 *
 * Options on the box (all optional):
 *   data-topic="fitness"   only offers whose topics include this word
 *   data-limit="2"         at most this many cards
 *   data-mode="page"       full page: shows a country picker and a line when nothing fits
 * Options on the script tag (optional):
 *   data-offers="https://.../coupons.json"   where the list lives (default: next to this script)
 *   data-country="IN"                       force one country
 * The visitor's country comes from, in order: ?country=XX in the address, a choice made in the picker,
 * data-country, the device time zone, the browser language. Nothing is sent anywhere to find it.
 */
(function () {
  "use strict";
  var me = document.currentScript || (function () { var s = document.querySelectorAll("script[src*='coupons.js']"); return s[s.length - 1]; })();
  var SRC = (me && me.src) || location.href;
  var LIST = (me && me.getAttribute("data-offers")) || new URL("coupons.json", SRC).href;
  var FORCED = me && me.getAttribute("data-country");
  var KEY = "mb-coupons-country";

  // time zone -> country, for the places most visitors come from. Unknown zones fall back to the browser language.
  var TZ = {
    "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Karachi": "PK", "Asia/Dhaka": "BD", "Asia/Kathmandu": "NP", "Asia/Colombo": "LK",
    "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Asia/Qatar": "QA", "Asia/Singapore": "SG", "Asia/Kuala_Lumpur": "MY", "Asia/Jakarta": "ID",
    "Asia/Manila": "PH", "Asia/Bangkok": "TH", "Asia/Tokyo": "JP", "Asia/Hong_Kong": "HK", "Asia/Shanghai": "CN",
    "Europe/London": "GB", "Europe/Dublin": "IE", "Europe/Berlin": "DE", "Europe/Paris": "FR", "Europe/Madrid": "ES", "Europe/Rome": "IT",
    "Europe/Amsterdam": "NL", "Europe/Warsaw": "PL", "Europe/Stockholm": "SE", "Europe/Zurich": "CH",
    "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Phoenix": "US", "America/Los_Angeles": "US",
    "America/Anchorage": "US", "Pacific/Honolulu": "US", "America/Detroit": "US",
    "America/Toronto": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Winnipeg": "CA", "America/Halifax": "CA",
    "America/Sao_Paulo": "BR", "America/Mexico_City": "MX", "Africa/Lagos": "NG", "Africa/Nairobi": "KE", "Africa/Johannesburg": "ZA",
    "Pacific/Auckland": "NZ"
  };
  var code2 = function (v) { v = String(v || "").trim().toUpperCase(); return /^[A-Z]{2}$/.test(v) ? v : ""; };
  var pick = function (v) { v = String(v || "").trim().toUpperCase(); return v === "ALL" ? v : code2(v); };
  var guess = function () {
    var q = pick(new URLSearchParams(location.search).get("country"));
    if (q) return q;
    try { var saved = pick(localStorage.getItem(KEY)); if (saved) return saved; } catch (e) {}
    if (code2(FORCED)) return code2(FORCED);
    try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (TZ[z]) return TZ[z]; if (/^Australia\//.test(z)) return "AU"; } catch (e) {}
    var langs = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < langs.length; i++) { var m = /-([A-Za-z]{2})$/.exec(langs[i] || ""); if (m) return m[1].toUpperCase(); }
    return "";
  };
  var nameOf = function (c) {
    if (c === "ALL") return "every country";
    try { return new Intl.DisplayNames(["en"], { type: "region" }).of(c) || c; } catch (e) { return c; }
  };
  var safeLink = function (u) { return /^https:\/\/[^\s"'<>]+$/.test(u || "") ? u : ""; };
  var valid = function (o) { return o && o.brand && o.code && safeLink(o.link) && Array.isArray(o.countries) && o.countries.length; };
  var fits = function (o, c) { return o.countries.indexOf("ALL") >= 0 || (c && o.countries.indexOf(c) >= 0); };

  var CSS = ".mbc{font:inherit;color:inherit}.mbc-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}" +
    ".mbc-card{border:1px solid rgba(127,127,127,.35);padding:14px;display:flex;flex-direction:column;gap:6px;background:transparent}" +
    ".mbc-tag{font-size:11px;letter-spacing:.06em;text-transform:uppercase;opacity:.7}.mbc-card h3{margin:0;font-size:18px}" +
    ".mbc-card p{margin:0;font-size:14px;opacity:.85}.mbc-deal{font-weight:600;opacity:1!important}" +
    ".mbc-code{display:flex;gap:8px}.mbc-code span{flex:1;border:1px dashed currentColor;padding:7px 9px;font-family:ui-monospace,monospace;letter-spacing:.05em}" +
    ".mbc button,.mbc-go{font:inherit;font-size:13px;border:1px solid currentColor;background:transparent;color:inherit;padding:8px 10px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;min-height:38px}" +
    ".mbc-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px;font-size:14px;opacity:.85}.mbc-bar select{font:inherit;padding:4px 6px}" +
    ".mbc-none{opacity:.7;font-size:15px}";

  var render = function (box, all) {
    var mode = box.getAttribute("data-mode"), topic = (box.getAttribute("data-topic") || "").toLowerCase(), limit = +box.getAttribute("data-limit") || 0;
    var country = box.__mbcCountry || guess();
    var pool = all.filter(function (o) { return !topic || (o.topics || []).indexOf(topic) >= 0; });
    var list = country === "ALL" ? pool.slice() : pool.filter(function (o) { return fits(o, country); });
    if (limit) list = list.slice(0, limit);
    box.textContent = ""; box.className = (box.className.replace(/\bmbc\b/g, "") + " mbc").trim();
    if (mode === "page") {
      var have = {}; pool.forEach(function (o) { o.countries.forEach(function (c) { if (c !== "ALL") have[c] = 1; }); });
      var bar = document.createElement("div"); bar.className = "mbc-bar";
      var lab = document.createElement("label"); lab.textContent = "Showing offers for ";
      var sel = document.createElement("select"); sel.setAttribute("aria-label", "Country");
      var opts = Object.keys(have).sort(); if (country && country !== "ALL" && opts.indexOf(country) < 0) opts.unshift(country); opts.push("ALL");
      opts.forEach(function (c) { var op = document.createElement("option"); op.value = c; op.textContent = c === "ALL" ? "All countries" : nameOf(c); if (c === (country || "ALL")) op.selected = true; sel.appendChild(op); });
      sel.addEventListener("change", function () { try { localStorage.setItem(KEY, sel.value); } catch (e) {} box.__mbcCountry = sel.value; render(box, all); });
      lab.appendChild(sel); bar.appendChild(lab); box.appendChild(bar);
    }
    if (!list.length) {
      if (mode === "page") { var n = document.createElement("p"); n.className = "mbc-none"; n.textContent = "No codes for " + (country ? nameOf(country) : "your country") + " right now. Pick another country above to see the rest."; box.appendChild(n); box.hidden = false; }
      else box.hidden = true;
      return;
    }
    box.hidden = false;
    var grid = document.createElement("div"); grid.className = "mbc-grid"; box.appendChild(grid);
    list.forEach(function (o) {
      var card = document.createElement("article"); card.className = "mbc-card";
      var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; card.appendChild(e); return e; };
      var where = o.countries.indexOf("ALL") >= 0 ? "Works everywhere" : "Works in " + o.countries.map(nameOf).join(", ");
      el("div", "mbc-tag", "Ad · " + where);
      el("h3", "", o.brand);
      if (o.what) el("p", "", o.what);
      if (o.deal) el("p", "mbc-deal", o.deal);
      var row = document.createElement("div"); row.className = "mbc-code"; card.appendChild(row);
      var c = document.createElement("span"); c.textContent = o.code; row.appendChild(c);
      var b = document.createElement("button"); b.type = "button"; b.textContent = "Copy"; b.setAttribute("data-act", "copy"); b.setAttribute("data-offer", o.id || o.code);
      b.addEventListener("click", function () {
        var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(o.code).then(done, function () {});
        else { var r = document.createRange(); r.selectNodeContents(c); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      });
      row.appendChild(b);
      var a = document.createElement("a"); a.className = "mbc-go"; a.textContent = "Open the shop"; a.href = safeLink(o.link); a.target = "_blank"; a.rel = "sponsored noopener"; card.appendChild(a);
      if (o.note) el("p", "", o.note);
      grid.appendChild(card);
    });
  };

  var boxes = document.querySelectorAll("[data-mb-coupons]");
  if (!boxes.length) return;
  if (!document.getElementById("mbc-css")) { var st = document.createElement("style"); st.id = "mbc-css"; st.textContent = CSS; document.head.appendChild(st); }
  fetch(LIST, { credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    var all = ((d && d.offers) || []).filter(valid);
    for (var i = 0; i < boxes.length; i++) render(boxes[i], all);
  }).catch(function () {
    for (var i = 0; i < boxes.length; i++) { if (boxes[i].getAttribute("data-mode") === "page") { boxes[i].textContent = "The coupon list did not load. Please try again later."; } else boxes[i].hidden = true; }
  });
  window.MBCoupons = { guess: guess, fits: fits, valid: valid, render: render };
})();
