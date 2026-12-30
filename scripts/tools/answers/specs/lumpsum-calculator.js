// Lumpsum by amount and years, at the tool's default return (12%)
const L = 1e5;
exports.slug = 'lumpsum-calculator'; exports.room = 'growth'; exports.name = 'Lumpsum calculator';
exports.api = require('../money.js')({ kind: 'lump', r: 12 });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Lumpsum for any amount and years'; exports.typedLede = 'Type the amount and the years, and see what it could grow to.';
exports.typedDesc = 'What a one time investment could grow to for any amount and years, at 12% a year, with 6% to 15% beside it. The return is an assumption.';
exports.values = [
  ...[1, 2, 5, 10, 25, 50].map(x => ({ p: x * L, y: 10 })),
  ...[5, 15, 20].map(y => ({ p: L, y })), { p: 10 * L, y: 20 }, { p: 10 * L, y: 5 },
];
