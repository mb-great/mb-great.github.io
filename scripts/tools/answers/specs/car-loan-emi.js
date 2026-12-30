// Car loan EMI at the tool's default rate (9.5%)
const L = 1e5;
exports.slug = 'car-loan-emi'; exports.room = 'emi'; exports.name = 'Car and bike loan EMI';
exports.api = require('../money.js')({ kind: 'emi', r: 9.5, noun: 'car loan' });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Car loan EMI for any amount and years'; exports.typedLede = 'Type an amount and the years, and see the EMI and the interest.';
exports.typedDesc = 'The EMI, the interest and the total for any car loan amount and number of years, at 9.5% a year, with other rates beside it.';
exports.values = [
  ...[3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map(x => ({ p: x * L, n: 5 })),
  ...[5, 10].map(x => ({ p: x * L, n: 7 })), { p: 5 * L, n: 3 },
];
