// The hourly rate for a monthly take home, with the tool's own starting numbers: ₹15,000 costs, 15% tax, 6 weeks off, 40 hours, 60% billed
Object.assign(exports, require('./_getpaid.js'));
exports.slug = 'freelance-rate-calculator'; exports.name = 'Freelance hourly rate calculator';
exports.api = require('../fees.js')({ kind: 'rate', c: 15000, t: 15, off: 6, h: 40, b: 60, fx: 92.83 });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Freelance Hourly Rate for Any Monthly Income'; exports.typedLede = 'Type the take home you want each month and see the hourly and day rate it needs.';
exports.typedDesc = 'The hourly rate a freelancer needs for any monthly take home, counting tax, costs, time off and unbilled hours, in rupees and dollars.';
exports.values = [20000, 25000, 30000, 40000, 50000, 60000, 75000, 100000, 125000, 150000, 200000, 250000, 300000, 500000].map(i => ({ i }));
