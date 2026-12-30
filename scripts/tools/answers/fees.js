// Ready answers for getting paid: Razorpay fee on an amount, what a dollar invoice brings in rupees after fees,
// and the hourly rate for a monthly income. Same few functions as money.js; core() also runs in the browser.
// The sums copy the tools' own (public/tools/<tool>.html, TK.boot run), and the builder checks every number on a page
// against what the tool shows, so a change in a tool shows up as a failed build, not as a wrong page.
function core(K) {
  const round = (t, e) => { const n = Math.pow(10, e || 0); return Math.round((t + (t >= 0 ? 1 : -1) * 1e-9) * n) / n; };
  const inr = (t, e) => { e = e == null ? 2 : e; const n = round(Math.abs(t), e); return (t < 0 && n > 0 ? '-' : '') + '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: e, minimumFractionDigits: n % 1 && e ? e : 0 }); };
  const usd = t => { const e = round(Math.abs(t), 2); return (t < 0 && e > 0 ? '-' : '') + '$' + e.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: e % 1 ? 2 : 0 }); };
  const amt = p => p >= 1e7 && p % 1e6 === 0 ? (p / 1e7) + ' crore' : p >= 1e5 && p % 1e4 === 0 ? (p / 1e5) + ' lakh' : p.toLocaleString('en-IN');
  const amtSlug = p => amt(p).replace(/,/g, '').replace('.', '-').replace(' ', '-');
  const amtParse = s => { const m = /^(\d{1,8})(?:-(\d{1,2}))?(?:-(lakh|crore))?$/.exec(s); if (!m) return 0; const n = +(m[1] + (m[2] ? '.' + m[2] : '')); return Math.round(n * (m[3] === 'crore' ? 1e7 : m[3] === 'lakh' ? 1e5 : 1)); };
  // Razorpay: fee on the payment, 18% GST on the fee only
  const rzp = (a, r) => { const f = round(a * r / 100, 2), g = round(f * 0.18, 2); return { a, fee: f, gst: g, net: round(a - f - g, 2) }; };
  const rzpGet = (want, r) => { let t = round(want / (1 - r / 100 * 1.18), 2); while (rzp(t, r).net < want) t = round(t + 0.01, 2); return rzp(t, r); };
  // dollar invoice: fee % + fixed fee in dollars, GST on the fee, and a margin on the rate
  const route = (u, mid, p, f, m, g) => { const r = 1 - m / 100, o = u * p / 100 + f; return { fee: o * mid, gst: o * g / 100 * mid, fx: (u - o) * mid * (1 - r), net: (u - o) * mid * r - o * g / 100 * mid }; };
  // hourly rate: (take home x 12 grossed up for tax + costs x 12) over billable hours
  const rate = (inc, c, t, off, h, b) => { const need = inc * 12 / (1 - t / 100) + c * 12, hrs = (52 - off) * h * b / 100; return { need, hrs, r: need / hrs }; };
  const kinds = {
    rzp: {
      slug: v => (v.get ? 'charge-to-receive-' : 'fee-on-') + amtSlug(v.a) + (v.r === 3 ? '-international' : ''),
      parse: s => { const m = /^(fee-on|charge-to-receive)-(.+?)(-international)?$/.exec(s); if (!m) return null; const a = amtParse(m[2]); return a >= 10 && a <= 1e8 ? { a, r: m[3] ? 3 : 2, get: m[1] === 'charge-to-receive' } : null; },
      label: v => (v.get ? 'Receive ' : '') + '₹' + amt(v.a) + (v.r === 3 ? ', international card' : ''),
      words: v => { const A = '₹' + amt(v.a), how = v.r === 3 ? 'an international card' : 'UPI or a domestic card';
        if (v.get) { const o = rzpGet(v.a, v.r);
          return { kw: 'Razorpay charge to receive ' + amt(v.a), title: 'Charge ' + inr(o.a) + ' to Receive ' + A + ' on Razorpay', desc: 'To receive ' + A + ' in your bank through Razorpay at ' + v.r + '%, charge ' + inr(o.a) + '. That covers the ' + inr(o.fee) + ' fee and ' + inr(o.gst) + ' GST on it, so nothing is short.',
            h1: 'Charge ' + inr(o.a) + ' to receive ' + A + ' on Razorpay', lede: 'At ' + v.r + '% for ' + how + ', plus 18% GST on the fee. Then ' + inr(o.net) + ' reaches your bank.', chip: 'Receive ' + A, show: [inr(o.a)] }; }
        const o = rzp(v.a, v.r);
        return { kw: 'Razorpay fee on ' + amt(v.a) + (v.r === 3 ? ' international' : ''), title: 'Razorpay Fee on ' + A + (v.r === 3 ? ' by International Card' : '') + ': ' + inr(o.fee + o.gst) + ' With GST',
          desc: 'The Razorpay fee on ' + A + ' is ' + inr(o.fee) + ' plus ' + inr(o.gst) + ' GST by ' + how + ', so ' + inr(o.net) + ' reaches your bank. With the rate for other methods.',
          h1: 'Razorpay fee on ' + A + (v.r === 3 ? ' by international card' : ''), lede: 'You receive ' + inr(o.net) + '. The fee is ' + v.r + '% for ' + how + ' and GST is 18% of the fee only.', chip: 'Fee on ' + A + (v.r === 3 ? ', international' : ''), show: [inr(o.net), inr(o.fee), inr(o.gst)] }; },
      inputs: v => ({ mode: v.get ? 'get' : 'pay', a: v.a, m: String(v.r), c: 1.75, n: 200 }),
    },
    usd: {
      slug: v => v.u + '-dollars-in-rupees',
      parse: s => { const m = /^(\d{1,7})-dollars?-in-rupees$/.exec(s); if (!m) return null; const u = +m[1]; return u >= 10 && u <= 1e6 ? { u } : null; },
      label: v => usd(v.u),
      words: v => { const P = route(v.u, K.mid, 4.4, 0.3, 3, 18), W = route(v.u, K.mid, 0, 19, 0, 18), U = usd(v.u), best = W.net > P.net;
        return { kw: U + ' invoice in rupees', title: U + ' Invoice in Rupees: ' + inr(P.net, 0) + ' After PayPal Fees',
          desc: 'A ' + U + ' invoice in rupees is ' + inr(v.u * K.mid, 0) + ' at ₹' + K.mid + '. After PayPal fees and its rate margin you get ' + inr(P.net, 0) + ', with a $19 flat fee service ' + inr(W.net, 0) + '.',
          h1: 'What a ' + U + ' invoice pays you in rupees', lede: (best ? 'A $19 flat fee route' : 'PayPal') + ' leaves you ' + inr(Math.abs(W.net - P.net), 0) + ' more on this invoice, at the RBI rate of ₹' + K.mid + ' on ' + K.day + '.', chip: U + ' invoice', show: [inr(P.net, 0), inr(W.net, 0)] }; },
      inputs: v => ({ usd: v.u, mid: K.mid, na: 'PayPal', pa: 4.4, fa: 0.3, ma: 3, nb: 'Flat fee service', pb: 0, fb: 19, mb: 0, g: 18 }),
    },
    rate: {
      slug: v => amtSlug(v.i) + '-a-month',
      parse: s => { const m = /^(.+)-a-month$/.exec(s); if (!m) return null; const i = amtParse(m[1]); return i >= 5000 && i <= 5e7 ? { i } : null; },
      label: v => '₹' + amt(v.i) + ' a month',
      words: v => { const o = rate(v.i, K.c, K.t, K.off, K.h, K.b), r = Math.ceil(o.r), A = '₹' + amt(v.i);
        return { kw: 'freelance hourly rate for ' + amt(v.i) + ' a month', title: 'Freelance Hourly Rate for ' + A + ' a Month: ' + inr(r, 0) + ' an Hour',
          desc: 'To take home ' + A + ' a month, set a freelance hourly rate of about ' + inr(r, 0) + ', ' + usd(Math.ceil(r / K.fx)) + ' at ₹' + K.fx + '. It counts tax, costs, time off and hours nobody pays for.',
          h1: 'Freelance hourly rate to take home ' + A + ' a month', lede: inr(r, 0) + ' an hour, ' + inr(Math.ceil(o.r * 8), 0) + ' for an 8 hour day, with ' + Math.round(o.hrs) + ' billable hours a year.', chip: 'Rate for ' + A + ' a month', show: [inr(r, 0)] }; },
      inputs: v => ({ inc: v.i, c: K.c, t: K.t, off: K.off, h: K.h, b: K.b, fx: K.fx }),
    },
  };
  return Object.assign({ round, inr, usd, amt, rzp, rzpGet, route, rate }, kinds[K.kind]);
}
module.exports = function (K) {
  const C = core(K), key = v => v.a || v.u || v.i, grp = v => (v.get ? 'g' : '') + (v.r || '');
  const dist = (a, b) => Math.abs(Math.log(key(a) / key(b))) + (grp(a) === grp(b) ? 0 : 3);
  return Object.assign(C, {
    client: () => 'var MBW=(' + core.toString() + ')(' + JSON.stringify(K) + ');',
    near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
    nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
    sections: (v, all, spec, esc) => sections(C, K, v, esc),
  });
};
function sections(C, K, v, esc) {
  const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  const I = C.inr, q = []; let html = '';
  if (K.kind === 'rzp') {
    const A = '₹' + C.amt(v.a);
    if (v.get) {
      html += tbl(`To receive ${A} by other methods`, 'The rate depends on how the customer pays. Your dashboard shows the rate on your own account.', ['Method', 'Charge', 'Fee and GST'], [[1, 'International bank transfer'], [2, 'UPI, domestic cards, net banking'], [3, 'International cards, Amex, EMI']].map(([r, n]) => { const o = C.rzpGet(v.a, r); return [n + ', ' + r + '%', I(o.a), I(o.fee + o.gst)]; }));
      const o = C.rzpGet(v.a, v.r);
      q.push([`Why not just add ${v.r}% to ${A}?`, `${I(v.a * (1 + v.r / 100))} falls short, because the fee is taken on the bigger amount and GST comes on top. ${I(o.a)} is the smallest amount that leaves ${A}.`]);
      q.push(['Can I pass the fee to the customer?', 'Yes, many businesses show it as a convenience fee at checkout. Say so before the customer pays, and keep it equal to the real cost.']);
    } else {
      html += tbl(`Razorpay fee on ${A} by method`, 'Standard rates from Razorpay\'s published pricing, checked in December 2026.', ['Method', 'Fee with GST', 'You receive'], [[1, 'International bank transfer'], [2, 'UPI, domestic cards, net banking'], [3, 'International cards, Amex, EMI']].map(([r, n]) => { const o = C.rzp(v.a, r); return [n + ', ' + r + '%', I(o.fee + o.gst), I(o.net)]; }));
      const o = C.rzp(v.a, v.r);
      html += tbl(`${A} payments in a month`, 'What the fee adds up to over a month.', ['Payments', 'Fee and GST', 'You receive'], [10, 50, 100, 500].map(n => [String(n), I((o.fee + o.gst) * n, 0), I(o.net * n, 0)]));
      q.push([`Is GST charged on the whole ${A}?`, `No. The 18% GST is on the fee only: ${I(o.gst)} on a fee of ${I(o.fee)}.`]);
      q.push(['Can I claim the GST back?', 'If you are registered for GST you can usually claim it as input credit, so your real cost is close to the fee alone.']);
      const g = C.rzpGet(v.a, v.r);
      q.push([`What should I charge to receive the full ${A}?`, `${I(g.a)}. The fee is then taken on the bigger amount and ${I(g.net)} reaches you.`]);
    }
  } else if (K.kind === 'usd') {
    const U = C.usd(v.u), P = C.route(v.u, K.mid, 4.4, 0.3, 3, 18), W = C.route(v.u, K.mid, 0, 19, 0, 18), T = C.route(v.u, K.mid, 1, 0, 0.5, 18);
    html += tbl(`${U} by three routes`, `At the RBI reference rate of ₹${K.mid} for a dollar on ${K.day}. Check your own account for its fees.`, ['Route', 'Fees, GST and rate loss', 'You receive'],
      [['PayPal, 4.4% + $0.30 and 3% on the rate', P], ['A flat $19 for each payment', W], ['1% fee and 0.5% on the rate', T]].map(([n, o]) => [n, I(v.u * K.mid - o.net, 0), I(o.net, 0)]));
    q.push([`How much is lost on the rate for ${U}?`, `With PayPal's 3% margin about ${I(P.fx, 0)}. That cost is easy to miss, because it is not listed as a fee.`]);
    q.push(['Do I pay GST on an export of services?', 'Usually not on the invoice itself, if you file a LUT. The 18% GST here is only on the fee the payment service charges you.']);
    q.push(['What do I need to keep?', 'The FIRA or FIRC for every payment. It shows the money as export income.']);
  } else {
    const A = '₹' + C.amt(v.i);
    html += tbl(`Hourly rate for ${A} a month by billable share`, `With ${C.inr(K.c, 0)} a month in costs, ${K.t}% set aside for tax, ${K.off} weeks off and ${K.h} hours a week.`, ['You bill', 'An hour', 'In dollars'],
      [40, 50, 60, 70, 80].map(b => { const o = C.rate(v.i, K.c, K.t, K.off, K.h, b); return [b + '% of hours', I(Math.ceil(o.r), 0), C.usd(Math.ceil(o.r / K.fx))]; }));
    const o = C.rate(v.i, K.c, K.t, K.off, K.h, K.b);
    q.push([`Why not ${A} divided by 160 hours?`, `That gives ${I(v.i / 160, 0)} an hour and leaves out tax, costs, time off and the hours spent finding work. It is ${Math.round((1 - v.i / 160 / o.r) * 100)}% too low.`]);
    q.push(['What should a day cost?', `${I(Math.ceil(o.r * 8), 0)} for 8 hours. Clients who want a fixed price get the hours times this rate.`]);
    q.push(['How much do I need to bill in a year?', `${I(o.need, 0)} over ${Math.round(o.hrs).toLocaleString('en-IN')} billable hours.`]);
  }
  return { html, faq: q };
}
