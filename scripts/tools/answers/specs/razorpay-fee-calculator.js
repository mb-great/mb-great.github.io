// Razorpay fee and GST on an amount (2% for UPI and domestic cards, 3% international), and what to charge to receive an amount
Object.assign(exports, require('./_getpaid.js'));
exports.slug = 'razorpay-fee-calculator'; exports.name = 'Razorpay fee calculator';
exports.api = require('../fees.js')({ kind: 'rzp' });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Razorpay Fee on Any Amount, With GST'; exports.typedLede = 'Type an amount and see the Razorpay fee, the GST on it and what reaches your bank.';
exports.typedDesc = 'Razorpay fee and the 18% GST on it for any amount, by UPI, domestic card or international card, and what to charge to receive an exact amount.';
exports.values = [
  ...[100, 199, 299, 499, 500, 999, 1000, 1500, 2000, 2500, 3000, 5000, 7500, 10000, 15000, 20000, 25000, 50000, 75000, 100000, 200000, 500000].map(a => ({ a, r: 2, get: false })),
  ...[1000, 5000, 10000, 50000, 100000].map(a => ({ a, r: 3, get: false })),
  ...[500, 1000, 5000, 10000, 50000].map(a => ({ a, r: 2, get: true })),
];
