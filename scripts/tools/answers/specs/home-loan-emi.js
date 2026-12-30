// Home loan EMI: amount and years people search for, at the tool's own default rate (8.5%), with other rates in a table
const L = 1e5, C = 1e7;
exports.slug = 'home-loan-emi'; exports.room = 'emi'; exports.name = 'Home loan EMI';
exports.api = require('../money.js')({ kind: 'emi', r: 8.5, noun: 'home loan' });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Home loan EMI for any amount and years'; exports.typedLede = 'Type an amount and the years, and see the EMI and the interest.';
exports.typedDesc = 'The EMI, the interest and the total for any home loan amount and number of years, at 8.5% a year, with other rates beside it.';
exports.values = [
  ...[10, 15, 20, 25, 30, 35, 40, 50, 60, 75].map(x => ({ p: x * L, n: 20 })),
  { p: C, n: 20 }, { p: 2 * C, n: 20 },
  ...[20, 30, 50].map(x => ({ p: x * L, n: 15 })),
  ...[30, 50, 75].map(x => ({ p: x * L, n: 25 })),
  ...[30, 50].map(x => ({ p: x * L, n: 30 })), { p: C, n: 30 },
  ...[10, 20].map(x => ({ p: x * L, n: 10 })),
];
