// CBM of a carton and how many fit in 20 ft, 40 ft and 40 ft high cube containers at the tool's 85% packing
Object.assign(exports, require('./_packing.js'));
exports.slug = 'cbm-container-calculator'; exports.name = 'CBM calculator';
exports.api = require('../pack.js')({ kind: 'cbm', fill: 85 });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'CBM of Any Carton in cm'; exports.typedLede = 'Type the carton size in cm and see its CBM and how many fit in a container.';
exports.typedDesc = 'CBM and cubic feet of any carton from its size in cm, and how many fit in a 20 ft, 40 ft or high cube container.';
exports.values = [[30, 20, 20], [30, 30, 30], [40, 30, 30], [40, 40, 40], [45, 35, 30], [50, 40, 30], [50, 40, 40], [50, 50, 50], [60, 40, 30], [60, 40, 40], [60, 50, 40], [60, 60, 60], [70, 50, 50], [80, 60, 50], [100, 50, 50], [120, 80, 100]].map(([l, w, h]) => ({ l, w, h }));
