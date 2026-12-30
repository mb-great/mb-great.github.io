// GST or HST on a price, or taken out of a total, in a Canadian province. Rates from the CRA (see canada.js)
exports.slug = 'canada-gst-hst-calculator'; exports.name = 'Canada GST/HST calculator'; exports.keepSource = /./; exports.listHead = 'Ready answers';
exports.room = 'abroadtax'; exports.newRoom = { name: 'Sales tax abroad', c: '#7A2E1F', s: '#F2C9A0', chain: 'Sales tax on a bill abroad: GST and HST in Canadian provinces, and VAT in EU countries, added to a price or taken out of a total, with official rates.' };
exports.api = require('../canada.js');
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'GST/HST on Any Amount in Canada, Added or Taken Out'; exports.typedLede = 'Type an amount and a province and see the GST or HST on it, or the price before tax.';
exports.typedDesc = 'GST or HST on any amount in any Canadian province, or taken out of a total, with the federal and provincial parts. CRA rates.';
exports.values = [
  ...['on', 'ns', 'nb', 'ab', 'bc'].map(p => ({ a: 1000, p, inc: false })),
  ...[['on', 1130], ['ns', 1140], ['nb', 1150], ['ab', 1050]].map(([p, a]) => ({ a, p, inc: true })),
];
