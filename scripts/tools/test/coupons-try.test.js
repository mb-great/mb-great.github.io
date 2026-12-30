// The cart check reads Shopify's own answers right, and empties the cart it filled
const test = require('node:test'), assert = require('node:assert');

test('a code that applies and one that does not, read from cart answers, and the cart is emptied', async () => {
  const { tryShop, pick } = await import('../../coupons/try-code.mjs');
  assert.strictEqual(pick([{ title: 'Gift', variants: [{ id: 1, price: '0.00', available: true }] }]), null); // free gifts are no test
  const calls = [];
  const cart = (code) => ({ original_total_price: 119900, total_price: code === 'SPL10' ? 107910 : 119900, currency: 'INR', discount_codes: [{ code, applicable: code === 'SPL10' }] });
  const f = async (url, opt) => {
    calls.push(url.replace('https://sleepyowl.co', '') + (opt.body ? ' ' + opt.body : ''));
    const json = /products\.json/.test(url) ? { products: [{ title: 'Frother', variants: [{ id: 7, price: '1199.00', available: true }] }] } : /update\.js/.test(url) ? cart(JSON.parse(opt.body).discount) : {};
    return { status: 200, headers: { getSetCookie: () => ['cart=abc; path=/'] }, json: async () => json };
  };
  const r = await tryShop('sleepyowl.co', ['SPL10', 'NOPE'], f);
  assert.deepStrictEqual(r.results.map((x) => [x.code, x.applies, x.off]), [['SPL10', true, 119.9], ['NOPE', false, 0]]);
  assert.match(calls[calls.length - 1], /^\/cart\/clear\.js/);
  assert.strictEqual(calls.filter((c) => /\/cart\/add\.js/.test(c)).length, 1); // one product, nothing more
});
