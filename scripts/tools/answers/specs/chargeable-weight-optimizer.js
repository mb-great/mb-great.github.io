// Volumetric weight of a box in cm at the divisor of 5,000 that Indian couriers use (Shiprocket and ClickPost calculators, read 24 Dec 2026)
Object.assign(exports, require('./_packing.js'));
exports.slug = 'chargeable-weight-optimizer'; exports.name = 'Volumetric weight calculator';
exports.api = require('../pack.js')({ kind: 'vol', div: 5000, a: 0.5, r: 40 });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Volumetric Weight of Any Box in cm'; exports.typedLede = 'Type the box size in cm and see its volumetric weight and the weight you are billed for.';
exports.typedDesc = 'Volumetric weight of any box from its length, width and height in cm, at the divisor of 5,000, with 4,000 and 6,000 beside it and the billed slab.';
exports.values = [[10, 10, 10], [15, 15, 15], [20, 15, 10], [20, 20, 20], [25, 20, 15], [25, 25, 25], [30, 20, 10], [30, 25, 20], [30, 30, 20], [30, 30, 30], [35, 25, 15], [40, 30, 20], [40, 30, 30], [40, 40, 40], [45, 35, 25], [50, 40, 30], [50, 40, 40], [50, 50, 50], [60, 40, 40], [60, 60, 60], [70, 50, 50], [100, 50, 50]].map(([l, w, h]) => ({ l, w, h }));
