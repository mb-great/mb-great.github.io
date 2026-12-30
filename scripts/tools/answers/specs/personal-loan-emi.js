// Personal loan EMI at the tool's default rate (13%)
const L = 1e5;
exports.slug = 'personal-loan-emi'; exports.room = 'emi'; exports.name = 'Personal loan EMI';
exports.api = require('../money.js')({ kind: 'emi', r: 13, noun: 'personal loan' });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Personal loan EMI for any amount and years'; exports.typedLede = 'Type an amount and the years, and see the EMI and the interest.';
exports.typedDesc = 'The EMI, the interest and the total for any personal loan amount and number of years, at 13% a year, with other rates beside it.';
exports.values = [
  { p: 50000, n: 1 }, { p: 50000, n: 2 }, { p: L, n: 1 }, { p: L, n: 2 }, { p: L, n: 3 },
  ...[2, 3, 5, 7, 10, 15, 20].map(x => ({ p: x * L, n: 3 })),
  ...[5, 10].map(x => ({ p: x * L, n: 5 })), { p: 5 * L, n: 2 },
];
