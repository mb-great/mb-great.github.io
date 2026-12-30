// VAT at a country's standard rate on a price, or taken out of a total. One country per standard rate (see eu.js)
exports.slug = 'eu-vat-calculator'; exports.name = 'EU VAT calculator'; exports.keepSource = /./; exports.listHead = 'Ready answers';
exports.room = 'abroadtax'; exports.newRoom = { name: 'Sales tax abroad', c: '#7A2E1F', s: '#F2C9A0', chain: 'Sales tax on a bill abroad: GST and HST in Canadian provinces, and VAT in EU countries, added to a price or taken out of a total, with official rates.' };
exports.api = require('../eu.js');
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'VAT on Any Amount in an EU Country, Added or Taken Out'; exports.typedLede = 'Type an amount and a country and see the VAT on it at the standard rate, or the price before VAT.';
exports.typedDesc = 'VAT at the standard rate of any EU country on any amount, or taken out of a total. Rates from the European Commission.';
exports.values = [
  ...['de', 'fr', 'nl', 'it', 'ie', 'se', 'fi', 'hu', 'lu', 'mt', 'ee'].map(c => ({ a: 1000, c, inc: false })),
  ...[['de', 1190], ['fr', 1200], ['nl', 1210], ['ie', 1230]].map(([c, a]) => ({ a, c, inc: true })),
];
