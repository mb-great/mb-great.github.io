// A dollar invoice in rupees after PayPal or a flat fee service, at the RBI reference rate of 24 December 2026 (92.83, read on msei.in)
Object.assign(exports, require('./_getpaid.js'));
exports.slug = 'usd-invoice-fee-calculator'; exports.name = 'Dollar invoice in rupees';
exports.api = require('../fees.js')({ kind: 'usd', mid: 92.83, day: '24 December 2026' });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Any Dollar Invoice in Rupees After Fees'; exports.typedLede = 'Type the invoice in dollars and see what reaches you in rupees by each route.';
exports.typedDesc = 'What a dollar invoice pays you in rupees after PayPal fees and its rate margin, against a flat fee service, at the RBI reference rate.';
exports.values = [100, 200, 250, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 7500, 10000].map(u => ({ u }));
