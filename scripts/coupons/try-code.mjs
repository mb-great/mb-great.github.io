// Try discount codes in a shop's own cart, the way I tested the codes on /coupons. Shopify shops only. Buys nothing:
// one product goes into a fresh cart, each code is put on, the cart says if it applies and how much comes off,
// and the cart is emptied at the end. One shop at a time, a pause between requests, so no shop gets hammered.
//   node scripts/coupons/try-code.mjs sleepyowl.co SPL10 WELCOME10        (any number of codes)
//   node scripts/coupons/try-code.mjs --list codes.txt                     (lines: shop code [code ...])
// Run it from your own computer. Add a code to public/coupons.json only when it says "applies".
import { readFileSync } from "node:fs";

const PAUSE = 2500, UA = "Mozilla/5.0 (coupon check, one cart, nothing bought)";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// the money a code took off, from Shopify's /cart.js answer (all amounts are in paise or cents)
export function read(cart, code) {
  const c = (cart.discount_codes || []).find((x) => x.code.toUpperCase() === code.toUpperCase());
  return { code, applies: !!(c && c.applicable), before: cart.original_total_price / 100, after: cart.total_price / 100, off: (cart.original_total_price - cart.total_price) / 100, currency: cart.currency };
}
// a product that costs something and can be bought, from /products.json (free gifts and sold out ones skipped)
export function pick(products) {
  const v = products.flatMap((p) => p.variants.filter((x) => x.available && +x.price > 0).map((x) => ({ id: x.id, price: +x.price, title: p.title })));
  v.sort((a, b) => a.price - b.price);
  return v[Math.floor(v.length / 2)] || null;
}

export async function tryShop(shop, codes, f = fetch) {
  const jar = new Map(), base = "https://" + shop.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const go = async (path, opt = {}) => {
    await wait(f === fetch ? PAUSE : 0);
    const r = await f(base + path, { ...opt, redirect: "follow", headers: { "user-agent": UA, cookie: [...jar].map(([k, v]) => k + "=" + v).join("; "), ...(opt.headers || {}) } });
    for (const s of (r.headers.getSetCookie ? r.headers.getSetCookie() : [])) { const [kv] = s.split(";"); const i = kv.indexOf("="); jar.set(kv.slice(0, i), kv.slice(i + 1)); }
    if (r.status === 429) throw new Error(shop + " says too many requests, try again later");
    return r;
  };
  const prod = pick((await (await go("/products.json?limit=30")).json()).products || []);
  if (!prod) return { shop, error: "no product to try, or not a Shopify shop" };
  await go("/cart/add.js", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: [{ id: prod.id, quantity: 1 }] }) });
  const out = [];
  for (const code of codes) {
    const cart = await (await go("/cart/update.js", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ discount: code }) })).json();
    out.push(read(cart, code));
  }
  await go("/cart/clear.js", { method: "POST" });
  return { shop, product: prod.title, price: prod.price, results: out };
}

if (import.meta.url === "file://" + process.argv[1]) {
  const i = process.argv.indexOf("--list"), jobs = i > 0
    ? readFileSync(process.argv[i + 1], "utf8").split(/\r?\n/).map((l) => l.trim().split(/\s+/)).filter((x) => x.length > 1 && !x[0].startsWith("#"))
    : [process.argv.slice(2)];
  for (const [shop, ...codes] of jobs) {
    try {
      const r = await tryShop(shop, codes);
      if (r.error) { console.log(shop + ": " + r.error); continue; }
      for (const x of r.results) console.log(`${shop} ${x.code}: ${x.applies ? `applies, ${x.off} off (${x.before} to ${x.after} ${x.currency})` : "does not apply"} on ${r.product} at ${r.price}`);
    } catch (e) { console.log(shop + ": " + e.message); }
  }
}
