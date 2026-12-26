// What an amount is worth after some years of inflation, at the tool's default 6%
const L = 1e5, C = 1e7;
exports.slug = 'inflation-calculator'; exports.room = 'growth'; exports.name = 'Inflation calculator India';
exports.api = require('../money.js')({ kind: 'infl', f: 6 });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Value of any amount after inflation'; exports.typedLede = 'Type an amount and the years, and see what it will be worth.';
exports.typedDesc = 'What any amount will be worth after some years of 6% inflation, and what the same things will cost then, with 4% to 8% beside it.';
exports.values = [{ p: C, y: 20 }, { p: C, y: 10 }, { p: C, y: 30 }, { p: L, y: 10 }, { p: L, y: 20 }, { p: 10 * L, y: 10 }, { p: 10 * L, y: 20 }, { p: 50 * L, y: 20 }];
