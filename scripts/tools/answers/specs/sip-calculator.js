// SIP by monthly amount and years, at the tool's default return (12%), with other returns in a table
exports.slug = 'sip-calculator'; exports.room = 'growth'; exports.name = 'SIP calculator';
exports.api = require('../money.js')({ kind: 'sip', r: 12 });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'SIP for any monthly amount and years'; exports.typedLede = 'Type the monthly amount and the years, and see what it could grow to.';
exports.typedDesc = 'What a monthly SIP could grow to for any amount and years, at 12% a year, with 8% to 15% beside it. The return is an assumption.';
exports.values = [
  ...[500, 1000, 2000, 3000, 5000, 10000, 15000, 20000, 25000, 50000].map(p => ({ p, y: 10 })),
  ...[1000, 5000, 10000].flatMap(p => [5, 15, 20, 25, 30].map(y => ({ p, y }))),
];
