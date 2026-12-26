// Pay per hour, month and year: the values people type into search, one page each.
// cur: usd eur gbp aed inr, per: h an hour, d a day, w a week, m a month, y a year.
const V = (cur, per, list) => list.map(a => ({ a, cur, per }));
exports.slug = 'pay-per-hour-month-year';
exports.room = 'pay';
// pages that are already there, written by hand: kept as they are
exports.have = [{ a: 5, cur: 'usd', per: 'h' }, { a: 100, cur: 'usd', per: 'm' }, { a: 1, cur: 'eur', per: 'h' }, { a: 15, cur: 'eur', per: 'h' }, { a: 2000, cur: 'aed', per: 'm' }];
exports.values = [
  ...V('usd', 'h', [7.25, 8, 10, 12, 15, 18, 20, 22, 25, 30, 35, 40, 45, 50, 60, 75, 100]),
  ...V('usd', 'd', [10, 15, 20, 30, 50, 100, 150, 200]),
  ...V('usd', 'w', [500, 1000]),
  ...V('usd', 'm', [500, 1000, 1500, 2000, 3000, 4000, 5000, 10000]),
  ...V('usd', 'y', [30000, 50000, 60000, 75000, 100000, 120000, 150000]),
  ...V('eur', 'h', [10, 12, 13, 14, 20, 25, 30]),
  ...V('eur', 'd', [100, 150]),
  ...V('eur', 'm', [1000, 2000, 3000, 4000, 5000]),
  ...V('eur', 'y', [40000, 50000, 60000]),
  ...V('gbp', 'h', [10, 12, 13, 15, 20, 25]),
  ...V('gbp', 'd', [100, 150]),
  ...V('gbp', 'y', [30000, 40000, 50000]),
  ...V('aed', 'm', [1500, 3000, 4000, 5000, 8000, 10000, 15000]),
  ...V('inr', 'h', [100, 200, 300, 500, 1000]),
  ...V('inr', 'd', [300, 500, 800, 1000, 1500, 2000]),
  ...V('inr', 'm', [10000, 15000, 20000, 25000, 30000, 50000]),
  ...V('inr', 'y', [300000, 500000, 1000000]),
];
// typed values that got visits, added by promote.js
try { exports.values.push(...require('./pay-per-hour-month-year.promoted.json')); } catch (e) { /* none yet */ }
exports.name = 'Pay per hour, month and year';
exports.inputs = v => ({ a: v.a, cur: v.cur, per: v.per });
// two pages may share at most this much of their text (runs of five words); above it they read as one page twice
exports.maxAlike = 0.8;
