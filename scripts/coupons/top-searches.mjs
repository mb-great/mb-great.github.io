// What people search on /coupons, read back from the counter (Ginti). For the weekly report and the affiliate radar.
//   GINTI_URL=https://ginti.example.dev GINTI_KEY=... node scripts/coupons/top-searches.mjs [--days 7] [--site mokshbudhiraja.com] [--json]
//   node scripts/coupons/top-searches.mjs --file stats.json     (a saved answer of /api/stats, for tests)
// The key stays in the environment, never in this repo. Each search is one event "cs:hit|none:CC:words" (see public/coupons.js).
import { readFileSync } from "node:fs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : true; };
const days = +arg("days", 7), site = arg("site", "mokshbudhiraja.com"), file = arg("file"), asJson = arg("json", false) === true;

async function load() {
  if (file) return JSON.parse(readFileSync(file, "utf8"));
  const url = process.env.GINTI_URL, key = process.env.GINTI_KEY;
  if (!url || !key) { console.error("Set GINTI_URL and GINTI_KEY in the environment."); process.exit(2); }
  const to = new Date(Date.now() + 330 * 6e4), from = new Date(to - (days - 1) * 864e5), d = (x) => x.toISOString().slice(0, 10);
  const r = await fetch(`${url.replace(/\/$/, "")}/api/stats?site=${encodeURIComponent(site)}&from=${d(from)}&to=${d(to)}`, { headers: { authorization: "Bearer " + key } });
  if (!r.ok) { console.error("Ginti answered " + r.status); process.exit(1); }
  return r.json();
}

export function tally(stats) {
  const rows = [];
  for (const e of stats.events || []) {
    const m = /^cs:(hit|none):([A-Z]{2,3}):(.+)$/.exec(e.key || ""); if (!m) continue;
    rows.push({ found: m[1] === "hit", cc: m[2], words: m[3], times: +e.views || 0, people: +e.visitors || 0 });
  }
  const add = (map, k, r) => { const x = map.get(k) || { words: r.words, times: 0, people: 0, found: false, countries: {} }; x.times += r.times; x.people += r.people; x.found ||= r.found; x.countries[r.cc] = (x.countries[r.cc] || 0) + r.times; map.set(k, x); };
  const all = new Map(), byCc = new Map();
  for (const r of rows) { add(all, r.words, r); if (!byCc.has(r.cc)) byCc.set(r.cc, new Map()); add(byCc.get(r.cc), r.words, r); }
  const top = (m, n = 20) => [...m.values()].sort((a, b) => b.times - a.times || a.words.localeCompare(b.words)).slice(0, n);
  return {
    from: stats.from, to: stats.to, searches: rows.reduce((s, r) => s + r.times, 0),
    top: top(all), missing: top(new Map([...all].filter(([, v]) => !v.found))),
    byCountry: Object.fromEntries([...byCc].sort((a, b) => [...b[1].values()].reduce((s, x) => s + x.times, 0) - [...a[1].values()].reduce((s, x) => s + x.times, 0)).map(([cc, m]) => [cc, top(m, 10)])),
  };
}

function markdown(t) {
  const line = (x) => `| ${x.words} | ${x.times} | ${x.people} | ${x.found ? "yes" : "no"} | ${Object.entries(x.countries).sort((a, b) => b[1] - a[1]).map(([c, n]) => c + " " + n).join(", ")} |`;
  const table = (l) => l.length ? ["| Words | Searches | People | Code found | Countries |", "|---|---|---|---|---|", ...l.map(line)].join("\n") : "Nothing yet.";
  return [`# Coupon searches, ${t.from} to ${t.to}`, "", `${t.searches} searches in all.`, "", "## Most searched", table(t.top), "", "## Searched, no code yet (shops to add or join)", table(t.missing), "",
    ...Object.entries(t.byCountry).flatMap(([cc, l]) => [`## ${cc}`, table(l), ""])].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t = tally(await load());
  console.log(asJson ? JSON.stringify(t, null, 2) : markdown(t));
}
