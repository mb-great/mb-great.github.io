// GST on an amount (added on top, the bill rounded to the rupee) and GST taken out of a total, CGST and SGST shown
exports.slug = 'gst-round-total'; exports.name = 'GST calculator'; exports.keepSource = /./; exports.listHead = 'Ready answers';
exports.room = 'gstsum'; exports.newRoom = { name: 'GST on an amount', c: '#5B2A4E', s: '#E8A6C8', chain: 'GST added on top of an amount, or taken out of a total, with the CGST, SGST and round off.' };
exports.api = require('../calc.js')({ kind: 'gst' });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'GST on Any Amount, Added or Taken Out'; exports.typedLede = 'Type an amount and see the GST on it, or the price before tax.';
exports.typedDesc = 'GST at 5%, 12%, 18% or 28% on any amount, or taken out of a total, with CGST, SGST, IGST and the round off.';
exports.values = [
  ...[100, 500, 1000, 1500, 2000, 2500, 5000, 10000, 25000, 50000, 100000].map(a => ({ a, r: 18, inc: false })),
  ...[5, 12, 28].flatMap(r => [1000, 10000].map(a => ({ a, r, inc: false }))),
  ...[118, 1180, 1500, 2000, 5000, 10000, 11800, 50000, 100000].map(a => ({ a, r: 18, inc: true })),
  ...[[105, 5], [1050, 5], [1120, 12], [1280, 28]].map(([a, r]) => ({ a, r, inc: true })),
];
