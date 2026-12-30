/*! coupons.js: a ticket with discount codes for any website. One ticket at a time, the next one comes up from below
 *  and the letters of the code roll like the digits of a clock. No cookies, no ad network.
 *
 * Use on any page:
 *   <div data-mb-coupons></div>
 *   <script src="https://www.mokshbudhiraja.com/coupons.js" defer></script>
 *
 * Options on the box (all optional):
 *   data-topic="fitness"   only offers whose topics include this word
 *   data-limit="2"         at most this many tickets
 *   data-offer="id"        this one offer, in every country (for a page about that shop)
 *   data-mode="page"       full page: search box, country picker, a list of the codes, a line when nothing fits
 *   data-size="small"      one quiet row, for the end of an article or a tool
 *   data-rest="3"          show it on three page views, then leave this visitor alone for a week
 * Options on the script tag (optional):
 *   data-offers="https://.../coupons.json"   where the list lives (default: next to this script)
 *   data-country="IN"                       force one country
 * The visitor's country comes from, in order: ?country=XX in the address, a choice made in the picker,
 * data-country, the device time zone, the browser language. Nothing is sent anywhere to find it.
 * Which ticket comes first: tickets for topics this visitor cared about, kept in localStorage "mb-coupons-likes" as at most 8
 * topic words with a count (a page about fitness adds 1, a copied or opened code adds 3). It never leaves the browser.
 * A small box shows one ticket. A ticket I may earn from says it is an ad and its link is rel="sponsored nofollow"; a code the
 *  shop gives everyone ("ad": false) says that instead and its link is rel="nofollow".
 * Where the counter ginti runs on the page, it hears which ticket was seen, copied and opened. Not by whom.
 * On the full page it also hears what was searched: the words (cleaned, at most 40 letters), whether a code was found
 * and the country the browser picked, as one event "cs:hit|none:CC:words". Not who searched. Nothing that looks like
 * an email or a phone number is sent. scripts/coupons/top-searches.mjs reads them back.
 */
(function () {
  "use strict";
  /* ---------- what this visitor cared about, kept in this browser only ---------- */
  // topic words of tickets shown on pages about that topic, and of tickets copied or opened. At most 8, no text typed.
  function bump(L, topics, n) {
    var o = {}; Object.keys(L || {}).forEach(function (k) { o[k] = L[k]; });
    (topics || []).forEach(function (t) { t = String(t || "").toLowerCase(); if (/^[a-z][a-z-]{1,23}$/.test(t)) o[t] = Math.min(99, (o[t] || 0) + n); });
    var keep = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).slice(0, 8), r = {}; keep.forEach(function (k) { r[k] = o[k]; }); return r;
  }
  // tickets for topics this visitor cared about come first; equal ones keep the order of the list
  function rank(list, L) {
    var score = function (o) { return (o.topics || []).reduce(function (s, t) { return s + ((L || {})[t] || 0); }, 0); };
    return list.map(function (o, i) { return [o, score(o), i]; }).sort(function (a, b) { return b[1] - a[1] || a[2] - b[2]; }).map(function (x) { return x[0]; });
  }
  if (typeof document === "undefined") { if (typeof module !== "undefined") module.exports = { rank: rank, bump: bump }; return; }
  var d = document, w = window;
  var me = d.currentScript || (function () { var s = d.querySelectorAll("script[src*='coupons.js']"); return s[s.length - 1]; })();
  var SRC = (me && me.src) || location.href;
  var LIST = (me && me.getAttribute("data-offers")) || new URL("coupons.json", SRC).href;
  var FORCED = me && me.getAttribute("data-country");
  var KEY = "mb-coupons-country", SEEN = "mb-coupons-seen", LIKES = "mb-coupons-likes", WEEK = 7 * 864e5, EVERY = 5000;

  /* ---------- which country ---------- */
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
  function code2(v) { v = String(v || "").trim().toUpperCase(); return /^[A-Z]{2}$/.test(v) ? v : ""; }
  function pick(v) { v = String(v || "").trim().toUpperCase(); return v === "ALL" ? v : code2(v); }
  function guess() {
    var q = pick(new URLSearchParams(location.search).get("country"));
    if (q) return q;
    try { var saved = pick(localStorage.getItem(KEY)); if (saved) return saved; } catch (e) {}
    if (code2(FORCED)) return code2(FORCED);
    try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (TZ[z]) return TZ[z]; if (/^Australia\//.test(z)) return "AU"; } catch (e) {}
    var langs = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < langs.length; i++) { var m = /-([A-Za-z]{2})$/.exec(langs[i] || ""); if (m) return m[1].toUpperCase(); }
    return "";
  }
  function nameOf(c) {
    if (c === "ALL") return "every country";
    try { return new Intl.DisplayNames(["en"], { type: "region" }).of(c) || c; } catch (e) { return c; }
  }
  function safeLink(u) { return /^https:\/\/[^\s"'<>]+$/.test(u || "") ? u : ""; }
  function valid(o) { return !!(o && o.brand && /^[A-Za-z0-9_-]{2,16}$/.test(o.code || "") && safeLink(o.link) && Array.isArray(o.countries) && o.countries.length); }
  function fits(o, c) { return o.countries.indexOf("ALL") >= 0 || !!(c && o.countries.indexOf(c) >= 0); }

  /* ---------- how it looks ---------- */
  var INK = [["#4a1a10", "#f7c9a9"], ["#123d2b", "#b9dcc4"], ["#12354d", "#bcd9ec"], ["#3f2e00", "#f5da85"]];
  var CSS = [
    ".mbc{--mbc-bg:#fbfaf7;--mbc-text:#171614;--mbc-soft:#5c5a54;--mbc-line:#cfcbc0;--mbc-hot:#c8102e;--mbc-mono:'IBM Plex Mono',ui-monospace,Menlo,Consolas,monospace;container-type:inline-size;color:var(--mbc-text);font-family:inherit;font-size:17px;line-height:1.5;text-align:left}",
    ".mbc[hidden]{display:none}.mbc *,.mbc *::before,.mbc *::after{box-sizing:border-box}.mbc p,.mbc ul,.mbc .mbc-name{margin:0;padding:0;max-width:none}",
    ".mbc-roll{display:grid;gap:14px}.mbc-do{display:flex;gap:10px}",
    // the window: all tickets lie in one cell, so it is as tall as the tallest and nothing below it moves
    ".mbc-win{display:grid;overflow:hidden;border-radius:4px}",
    ".mbc-card{grid-area:1/1;display:grid;grid-template-columns:clamp(92px,28cqw,104px) minmax(0,1fr);background:var(--c2);color:var(--c1);visibility:hidden}",
    ".mbc-card.on{visibility:visible}",
    ".mbc-off{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px 12px;text-align:center;line-height:1}",
    ".mbc-off b{font-size:40px;font-weight:600;letter-spacing:-.03em;font-variant-numeric:lining-nums tabular-nums}.mbc-off span{font-size:20px;margin-top:4px}",
    // the tear line with its two half holes
    ".mbc-say{position:relative;padding:16px 16px 16px 18px;border-left:2px dashed;border-color:color-mix(in srgb,var(--c1) 45%,transparent);display:flex;flex-direction:column;justify-content:center;gap:8px}",
    ".mbc-say::before,.mbc-say::after{content:'';position:absolute;left:-10px;width:18px;height:18px;border-radius:50%;background:var(--mbc-hole,var(--mbc-bg))}.mbc-say::before{top:-9px}.mbc-say::after{bottom:-9px}",
    ".mbc .mbc-name{font-size:24px;font-weight:600;line-height:1.15;letter-spacing:-.015em;color:inherit}",
    ".mbc .mbc-say p{color:inherit}.mbc-ad{align-self:flex-start;font-size:14px;line-height:1;font-weight:600;padding:5px 8px 4px;border-radius:3px;background:var(--c1);color:var(--c2)}",
    ".mbc .mbc-say .mbc-fine{font-size:15px;line-height:1.4}",
    // the clock, with the two buttons that turn it beside it
    ".mbc-side{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;align-content:center;min-width:0}",
    ".mbc-row{display:flex;gap:10px;align-items:stretch}.mbc-clock{container-type:inline-size;flex:1;min-width:0;max-width:calc(var(--n)*96px)}",
    ".mbc-wheels{display:grid;height:96px;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:5px}",
    ".mbc-w{position:relative;display:block;overflow:hidden;border-radius:4px;background:linear-gradient(#0b0a09,#38352f 45%,#38352f 55%,#0b0a09);color:#fbfaf7}",
    ".mbc-w::after{content:'';position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.5);box-shadow:0 1px rgba(255,255,255,.1)}",
    ".mbc-s{position:absolute;inset:0;display:block}.mbc-s b{position:absolute;inset:0;display:grid;place-items:center;transform:translateY(calc(var(--k)*100%));font-family:var(--mbc-mono);font-weight:500;font-size:min(56px,calc(100cqw/var(--n)*.72));line-height:1}",
    ".mbc-nav{display:grid;gap:4px;flex:none;width:46px}.mbc-do>*{flex:1 1 auto}.mbc-do .mbc-stop{flex:none;width:48px}",
    ".mbc button,.mbc a.mbc-go{appearance:none;display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin:0;padding:0 6px;border:1px solid var(--mbc-text);border-radius:2px;font-family:var(--mbc-mono);font-size:clamp(13px,4.3cqw,15px);font-weight:500;letter-spacing:0;line-height:1.2;text-align:center;text-transform:none;text-decoration:none;white-space:nowrap;cursor:pointer;color:var(--mbc-text);background:transparent;transition:background .15s,color .15s}",
    ".mbc button.mbc-copy{background:var(--mbc-text);color:var(--mbc-bg)}.mbc button:hover,.mbc a.mbc-go:hover{background:var(--mbc-hot);border-color:var(--mbc-hot);color:#fff}",
    ".mbc button:focus-visible,.mbc a:focus-visible,.mbc select:focus-visible{outline:2px solid var(--mbc-hot);outline-offset:2px}",
    ".mbc-nav button{min-height:46px;padding:0;border-color:var(--mbc-line)}.mbc-stop{border-color:var(--mbc-line)!important}.mbc svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".mbc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}",
    // page mode: every code in sight, and the picker under them
    ".mbc ul.mbc-all{list-style:none;display:grid;gap:6px}.mbc-all button{width:100%;justify-content:flex-start;gap:12px;min-height:50px;padding:6px 14px;border-color:var(--mbc-line);text-align:left;white-space:normal}.mbc-all button b{font-weight:500}.mbc-all button span{font-family:Newsreader,Georgia,serif;font-size:17px;font-weight:400}",
    ".mbc-all button[aria-current=true]{border-color:var(--mbc-text);box-shadow:inset 4px 0 var(--mbc-hot)}",
    ".mbc-note{margin:8px 0 0;font-size:.8em;color:var(--mbc-soft)}.mbc-bar{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin:16px 0 0;color:var(--mbc-soft)}.mbc-bar label{display:contents;font:inherit;color:inherit}.mbc-bar select{width:auto;min-height:46px;padding:0 10px;border:1px solid var(--mbc-line);border-radius:2px;background:#fff;color:var(--mbc-text);font:inherit;font-size:16px}",
    ".mbc-none{font-size:18px}",
    ".mbc-find{margin:0 0 16px}.mbc-find input{width:100%;min-height:48px;padding:0 14px;border:1px solid var(--mbc-line);border-radius:2px;background:#fff;color:#171614;font:inherit;font-size:17px}.mbc .mbc-hint{margin-top:6px;color:var(--mbc-soft)}",
    // side by side as soon as the box, not the screen, is wide enough
    "@container (min-width:620px){.mbc-roll{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:24px}.mbc-card{grid-template-columns:172px minmax(0,1fr)}.mbc-off b{font-size:60px}.mbc-off span{font-size:24px}.mbc-say{padding:26px 28px 26px 30px}.mbc .mbc-name{font-size:28px}}",
    // the quiet row
    ".mbc-small .mbc-roll{gap:10px 18px;grid-template-columns:minmax(0,1fr)}.mbc-small .mbc-off{padding:10px 8px}.mbc-small .mbc-off b{font-size:28px}.mbc-small .mbc-off span{font-size:15px;margin-top:2px}.mbc.mbc-small .mbc-card{grid-template-columns:78px minmax(0,1fr)}.mbc-small .mbc-say{padding:12px 16px 12px 18px;gap:4px}.mbc.mbc-small .mbc-name{font-size:18px}.mbc.mbc-small .mbc-say p{font-size:15px;line-height:1.4}.mbc-small .mbc-tested{display:none}",
    ".mbc-small .mbc-side{display:flex;flex-wrap:wrap;gap:8px}.mbc-small .mbc-clock{width:calc(var(--n)*36px);flex:none}.mbc-small .mbc-wheels{gap:3px;height:44px}.mbc-small button,.mbc-small a.mbc-go{min-height:44px;padding:0 14px;font-size:14px}.mbc-small .mbc-nav{display:flex;width:auto}.mbc-small .mbc-nav button{width:44px;min-height:44px;padding:0}.mbc-small .mbc-do{flex-wrap:wrap;gap:8px}.mbc-small .mbc-do>*{flex:none}.mbc-small .mbc-do .mbc-stop{width:44px;padding:0}",
    "@container (min-width:620px){.mbc-small .mbc-roll{grid-template-columns:minmax(0,1fr) auto;gap:18px}.mbc-small .mbc-side{width:312px;align-content:center}}",
    // on a dark ground
    ".mbc[data-on=dark]{--mbc-text:#fbfaf7;--mbc-bg:#171614;--mbc-soft:#d5d2c8;--mbc-line:#8d897e;--mbc-hot:#ffd76a}.mbc[data-on=dark] button:hover,.mbc[data-on=dark] a.mbc-go:hover{color:#171614}",
    "@media(prefers-reduced-motion:reduce){.mbc *{transition:none!important}}"
  ].join("\n");

  /* ---------- small helpers ---------- */
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function icon(path) { var s = d.createElementNS("http://www.w3.org/2000/svg", "svg"), p = d.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", path); s.appendChild(p); return s; }
  var UP = "M5 15l7-7 7 7", DOWN = "M5 9l7 7 7-7", PAUSE = "M9 6v12M15 6v12", PLAY = "M8 5l11 7-11 7z";
  function calm() { return !!(w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches) || !Element.prototype.animate; }
  // the counter may arrive after this script, so what happened before is told as soon as it is there
  var wait = [], told = {};
  function flush() { var g = w.ginti; if (!g) return false; if (g.send) wait.forEach(function (x) { g.send(x); }); wait = []; return true; }
  function tell(kind, id) { var k = kind + ":" + id; if (kind === "show" && told[k]) return; told[k] = 1; wait.push({ k: kind, n: id }); if (!flush() && wait.length === 1) { var n = 0, t = setInterval(function () { if (flush() || ++n > 20) clearInterval(t); }, 500); } }

  /* ---------- one wheel of the clock ---------- */
  var RING = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  function letter(ch, k) { var b = el("b", "", ch); b.style.setProperty("--k", k); return b; }
  function wheel() { var o = el("span", "mbc-w"), s = el("span", "mbc-s"); o.appendChild(s); return { at: "", box: o, strip: s, run: null }; }
  function still(x, ch) { x.strip.textContent = ""; x.strip.appendChild(letter(ch, 0)); x.at = ch; }
  function turn(x, to, dir, i) {
    if (x.run) { x.run.onfinish = null; x.run.cancel(); x.run = null; }
    if (calm() || !x.at) return still(x, to);
    var n = 6 + i, at = RING.indexOf(to), k; x.strip.textContent = ""; x.strip.appendChild(letter(x.at, 0)); x.at = to;
    // the letters that come before the new one pass by, as on a real wheel
    for (k = 1; k < n; k++) x.strip.appendChild(letter(at < 0 ? "" : RING[(at - dir * (n - k) + 36 * 9) % 36], dir * k)); x.strip.appendChild(letter(to, dir * n));
    x.run = x.strip.animate([{ transform: "translateY(0)" }, { transform: "translateY(" + -dir * n * 100 + "%)" }], { duration: 620 + i * 130, easing: "cubic-bezier(.3,.05,.2,1)" });
    x.run.onfinish = function () { x.run = null; still(x, to); };
  }

  /* ---------- the ticket ---------- */
  function ticket(o, i, head) {
    var c = el("article", "mbc-card"), off = el("div", "mbc-off"), say = el("div", "mbc-say"), ink = INK[(o.__i || i) % INK.length], m = /^(\S*\d\S*)\s+(.+)$/.exec(o.deal || "");
    c.style.setProperty("--c1", ink[0]); c.style.setProperty("--c2", ink[1]);
    off.appendChild(el("b", "", m ? m[1] : o.deal || "Code")); if (m) off.appendChild(el("span", "", m[2]));
    say.appendChild(el("span", "mbc-ad", "Ad")); say.appendChild(el(head, "mbc-name", o.brand));
    if (o.what) say.appendChild(el("p", "", o.what)); if (o.tested) say.appendChild(el("p", "mbc-fine mbc-tested", o.tested)); say.appendChild(el("p", "mbc-fine", o.note || "I may earn a commission when you buy with it."));
    c.appendChild(off); c.appendChild(say); return c;
  }

  function roller(box, list, head) {
    var root = el("div", "mbc-roll"), win = el("div", "mbc-win"), side = el("div", "mbc-side"), clock = el("div", "mbc-clock"), row = el("div", "mbc-wheels"), sr = el("p", "mbc-sr"), does = el("div", "mbc-do"), copy = el("button", "mbc-copy"), go = el("a", "mbc-go"), nav = el("div", "mbc-nav"), line = el("div", "mbc-row");
    var at = 0, moving = [], many = list.length > 1, held = !many || calm(), over = false, seen = false, timer = 0, back = 0, L = Math.max.apply(null, list.map(function (o) { return o.code.length; })), wheels = [], cards = list.map(function (o, i) { return ticket(o, i, head); }), marks = [];
    root.setAttribute("role", "group"); root.setAttribute("aria-label", many ? "Discount codes, " + list.length + " tickets" : "Discount code");
    cards.forEach(function (c) { win.appendChild(c); }); clock.style.setProperty("--n", L); clock.setAttribute("aria-hidden", "true"); for (var i = 0; i < L; i++) { wheels.push(wheel()); row.appendChild(wheels[i].box); } clock.appendChild(row);
    copy.type = "button"; go.target = "_blank"; go.rel = o.ad === false ? "nofollow noopener" : "sponsored nofollow noopener"; go.textContent = "Open the shop"; does.appendChild(copy); does.appendChild(go); line.appendChild(clock); side.appendChild(line); side.appendChild(sr); side.appendChild(does);
    function text(o) { sr.textContent = "Code " + o.code + " for " + o.brand; copy.textContent = "Copy " + o.code; go.setAttribute("aria-label", "Open " + (o.site || o.brand) + " with the code " + o.code + " put in, in a new tab"); go.href = safeLink(o.link); }
    function show(to, dir, quiet) {
      to = (to + list.length) % list.length; var from = at, a = cards[from], b = cards[to]; at = to; clearTimeout(back); moving.forEach(function (m) { m.onfinish = null; m.cancel(); }); moving = [];
      cards.forEach(function (c, i) { var on = i === to; c.classList.toggle("on", on || (!quiet && i === from && !calm())); c.toggleAttribute("inert", !on); }); marks.forEach(function (m, i) { m.setAttribute("aria-current", i === to); });
      if (!quiet && a !== b && !calm()) { var how = { duration: 760, easing: "cubic-bezier(.65,0,.2,1)" }; moving = [a.animate([{ transform: "translateY(0)" }, { transform: "translateY(" + -dir * 100 + "%)" }], how), b.animate([{ transform: "translateY(" + dir * 100 + "%)" }, { transform: "translateY(0)" }], how)]; moving[0].onfinish = function () { a.classList.remove("on"); moving = []; }; }
      var o = list[to]; wheels.forEach(function (x, i) { quiet ? still(x, o.code[i] || "") : turn(x, (o.code[i] || "").toUpperCase(), dir, i); }); text(o); if (seen) tell("show", o.id || o.code);
    }
    function tick() { clearInterval(timer); timer = 0; if (!held && !over && seen && !d.hidden) timer = setInterval(function () { show(at + 1, 1); }, EVERY); }
    function hold(v) { held = v; if (pause) { pause.textContent = ""; pause.appendChild(icon(v ? PLAY : PAUSE)); pause.setAttribute("aria-label", v ? "Let the tickets roll" : "Stop the tickets"); } tick(); }
    var pause = null; function btn(ic, name, fn, to) { var b = el("button"); b.type = "button"; b.setAttribute("aria-label", name); b.appendChild(icon(ic)); b.addEventListener("click", fn); to.appendChild(b); return b; }
    if (many) { btn(UP, "Ticket before", function () { hold(true); show(at - 1, -1); }, nav); btn(DOWN, "Next ticket", function () { hold(true); show(at + 1, 1); }, nav); line.appendChild(nav); if (!calm()) { pause = btn(PAUSE, "Stop the tickets", function () { hold(!held); }, does); pause.className = "mbc-stop"; } }
    // what is copied is what stood there when the finger went down
    var down = null; [copy, go].forEach(function (b) { b.addEventListener("pointerdown", function () { down = at; over = true; tick(); }); });
    copy.addEventListener("click", function () {
      if (down !== null && down !== at) show(down, -1, true); down = null; var o = list[at]; hold(true); tell("code", o.id || o.code);
      function done(t) { copy.textContent = t; clearTimeout(back); back = setTimeout(function () { copy.textContent = "Copy " + list[at].code; }, 1800); }
      function byHand() { var r = d.createRange(); sr.className = ""; sr.textContent = o.code; r.selectNodeContents(sr); var s = getSelection(); s.removeAllRanges(); s.addRange(r); done("Marked, now copy"); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(o.code).then(function () { done(o.code + " copied"); }, byHand); else byHand();
    });
    go.addEventListener("click", function () { down = null; hold(true); tell("click", list[at].id || list[at].code); });
    root.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { over = true; tick(); } }); root.addEventListener("pointerleave", function () { over = false; tick(); }); root.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) { over = true; tick(); } }); root.addEventListener("focusout", function () { over = false; tick(); });
    d.addEventListener("visibilitychange", tick);
    root.appendChild(win); root.appendChild(side); box.appendChild(root); show(0, 1, true);
    function inView(v) { var first = v && !seen; seen = v; if (first) { tell("show", list[at].id || list[at].code); if (!moving.length) wheels.forEach(function (x, i) { turn(x, (list[at].code[i] || "").toUpperCase(), 1, i); }); } tick(); }
    if (w.IntersectionObserver) new IntersectionObserver(function (e) { inView(e[e.length - 1].isIntersecting); }, { threshold: 0.6 }).observe(win); else inView(true);
    return { side: side, show: show, hold: hold, marks: marks, state: function () { return { at: at, held: held, code: list[at].code }; } };
  }

  /* ---------- the box ---------- */
  function rested(box) {
    var n = +box.getAttribute("data-rest"); if (!n) return false; var s = {}; try { s = JSON.parse(localStorage.getItem(SEEN) || "{}") || {}; } catch (e) {}
    var now = Date.now(); if (s.t && now - s.t > WEEK) s = {}; if ((s.n || 0) >= n) return true;
    try { localStorage.setItem(SEEN, JSON.stringify({ n: (s.n || 0) + 1, t: now })); } catch (e) {} return false;
  }
  /* ---------- search, full page only ---------- */
  // what people search shows which shops to add next. Only the cleaned words go out, never anything that looks like a person
  function words(q) {
    var s = String(q || "").normalize("NFKC").toLowerCase();
    if (/@/.test(s) || /\d{5,}/.test(s.replace(/[\s.-]/g, ""))) return "";
    s = s.replace(/[^a-z0-9 .-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40).trim();
    return s.length >= 2 ? s : "";
  }
  function matches(o, q) {
    var t = String(q || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").split(" ").filter(Boolean); if (!t.length) return true;
    var hay = [o.brand, o.what, o.code, o.site, (o.topics || []).join(" "), o.deal].join(" ").toLowerCase();
    return t.every(function (x) { return hay.indexOf(x) >= 0; });
  }
  function logSearch(box) {
    var term = words(box.__mbcQuery); if (!term) return; box.__mbcLogged = box.__mbcLogged || {};
    var cc = code2(box.__mbcCC) || (box.__mbcCC === "ALL" ? "ALL" : "XX"), name = "cs:" + (box.__mbcLast ? "hit" : "none") + ":" + cc + ":" + term;
    if (box.__mbcLogged[name]) return; box.__mbcLogged[name] = 1;
    wait.push({ k: "event", n: name, v: box.__mbcLast || 0 }); if (!flush()) { var n = 0, t = setInterval(function () { if (flush() || ++n > 20) clearInterval(t); }, 500); }
  }
  function finder(box, all) {
    if (box.__mbcFind) return box.__mbcFind;
    var f = el("form", "mbc-find"), lab = el("label", "mbc-sr", "Search the coupons"), inp = el("input"), t = 0;
    f.setAttribute("role", "search"); f.action = location.pathname; f.method = "get";
    inp.type = "search"; inp.name = "q"; inp.id = "mbc-q"; lab.htmlFor = "mbc-q"; inp.maxLength = 60; inp.autocomplete = "off"; inp.placeholder = "Search a shop or a thing, like whey or tees";
    f.appendChild(lab); f.appendChild(inp); f.appendChild(el("p", "mbc-fine mbc-hint", "Searches are counted without who searched, so I know which shops to add."));
    if (box.__mbcQuery) { inp.value = box.__mbcQuery; setTimeout(function () { logSearch(box); }, 0); }
    function keep() { var q = inp.value.trim(); try { history.replaceState(null, "", q ? location.pathname + "?q=" + encodeURIComponent(q) : location.pathname); } catch (e) {} }
    inp.addEventListener("input", function () { var a = inp.selectionStart, b = inp.selectionEnd; box.__mbcQuery = inp.value; render(box, all); inp.focus(); try { inp.setSelectionRange(a, b); } catch (e) {} clearTimeout(t); t = setTimeout(function () { keep(); logSearch(box); }, 1500); });
    f.addEventListener("submit", function (e) { e.preventDefault(); clearTimeout(t); keep(); logSearch(box); });
    inp.addEventListener("blur", function () { if (t) { clearTimeout(t); t = 0; keep(); logSearch(box); } });
    box.__mbcFind = f; return f;
  }

  function render(box, all) {
    var mode = box.getAttribute("data-mode"), topic = (box.getAttribute("data-topic") || "").toLowerCase(), limit = +box.getAttribute("data-limit") || 0, small = box.getAttribute("data-size") === "small";
    var only = box.getAttribute("data-offer"), country = only ? "ALL" : box.__mbcCountry || guess(), pool = all.filter(function (o) { return only ? o.id === only : !topic || (o.topics || []).indexOf(topic) >= 0; });
    if (mode === "page" && box.__mbcQuery == null) box.__mbcQuery = (new URLSearchParams(location.search).get("q") || "").slice(0, 60);
    var q = mode === "page" ? box.__mbcQuery || "" : ""; if (q.trim()) pool = pool.filter(function (o) { return matches(o, q); });
    var list = country === "ALL" ? pool.slice() : pool.filter(function (o) { return fits(o, country); });
    var L = {}; try { L = JSON.parse(localStorage.getItem(LIKES) || "{}") || {}; } catch (e) {}
    if (topic && mode !== "page" && !only && !box.__mbcNoted) { box.__mbcNoted = 1; L = bump(L, [topic], 1); try { localStorage.setItem(LIKES, JSON.stringify(L)); } catch (e) {} }
    if (mode !== "page" && !only) list = rank(list, L);
    if (limit) list = list.slice(0, limit); else if (small) list = list.slice(0, 1); // a small box shows one ticket: the best fit
    box.__mbcLast = list.length; box.__mbcCC = country;
    if (only && !list.length) return null; // the words on the page stay as they are
    if (mode !== "page" && (!list.length || rested(box))) { box.hidden = true; return null; }
    box.textContent = ""; box.hidden = false; box.classList.add("mbc"); box.classList.toggle("mbc-small", small);
    if (mode === "page") box.appendChild(finder(box, all));
    if (mode === "page") {
      var have = {}; pool.forEach(function (o) { o.countries.forEach(function (c) { if (c !== "ALL") have[c] = 1; }); });
      var bar = el("div", "mbc-bar"), lab = el("label"), sel = el("select"), opts = Object.keys(have).sort(); lab.appendChild(el("span", "", "Codes for")); if (country && country !== "ALL" && opts.indexOf(country) < 0) opts.unshift(country); opts.push("ALL");
      opts.forEach(function (c) { var op = el("option", "", c === "ALL" ? "all countries" : nameOf(c)); op.value = c; if (c === (country || "ALL")) op.selected = true; sel.appendChild(op); });
      sel.addEventListener("change", function () { try { localStorage.setItem(KEY, sel.value); } catch (e) {} box.__mbcCountry = sel.value; render(box, all); var s = box.querySelector("select"); if (s) s.focus(); });
      lab.appendChild(sel); bar.appendChild(lab);
      if (!list.length) { box.appendChild(el("p", "mbc-none", q.trim() ? "No code for \u201c" + q.trim() + "\u201d" + (country && country !== "ALL" ? " in " + nameOf(country) : "") + " yet. Searches like this tell me which shop to add next." : "No code for " + (country ? nameOf(country) : "your country") + " yet. Pick another country to see what is there.")); box.appendChild(bar); return null; }
    }
    var r = roller(box, list, mode === "page" || only ? "h2" : "h3");
    var ads = list.filter(function (o) { return o.ad !== false; }).length; // a code the shop gives everyone is no ad, and says so
    box.appendChild(el("p", "mbc-note", ads === list.length ? "Ad: I may earn a small fee if you buy with this code." : ads ? "Some of these are ads: I may earn a small fee from those. The rest are codes the shops give everyone." : "Not an ad: the shop gives this code to everyone, and I earn nothing from it."));
    box.__mbcList = list;
    if (!box.__mbcHeard) { box.__mbcHeard = 1; box.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("a[rel~=nofollow], button"); if (!t || !box.__mbc || !(t.rel || /^Copy /.test(t.textContent))) return; var o = box.__mbcList[box.__mbc.state().at]; if (!o) return; var M = {}; try { M = JSON.parse(localStorage.getItem(LIKES) || "{}") || {}; localStorage.setItem(LIKES, JSON.stringify(bump(M, o.topics, 3))); } catch (e2) {} }); }
    if (mode === "page" && list.length > 1) {
      var ul = el("ul", "mbc-all"); ul.setAttribute("aria-label", "All codes");
      list.forEach(function (o, i) { var li = el("li"), b = el("button"); b.type = "button"; b.appendChild(el("b", "", o.code)); b.appendChild(el("span", "", o.brand + (o.deal ? ", " + o.deal : ""))); b.setAttribute("aria-current", i === 0); b.addEventListener("click", function () { r.hold(true); var a = r.state().at; if (a !== i) r.show(i, i > a ? 1 : -1); }); r.marks.push(b); li.appendChild(b); ul.appendChild(li); });
      r.side.appendChild(ul);
    }
    if (bar) box.appendChild(bar);
    box.__mbc = r; return r;
  }

  w.MBCoupons = { guess: guess, fits: fits, valid: valid, render: render };
  var boxes = d.querySelectorAll("[data-mb-coupons]");
  if (!boxes.length) return;
  fetch(LIST, { credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (x) {
    var all = ((x && x.offers) || []).filter(valid); all.forEach(function (o, i) { o.__i = i; });
    if (!d.getElementById("mbc-css")) { var st = el("style", "", CSS); st.id = "mbc-css"; d.head.appendChild(st); }
    [].forEach.call(boxes, function (b) { render(b, all); });
  }).catch(function () {
    // the page has the codes as plain text already, a box elsewhere simply stays away
    [].forEach.call(boxes, function (b) { if (b.getAttribute("data-mode") !== "page") b.hidden = true; });
  });
})();
