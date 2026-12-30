// How many labels of a size fit on an A4 sheet with the tool's own spacing (5 mm edges, 2 mm gaps)
exports.slug = 'label-sheet-planner'; exports.name = 'Label sheet planner'; exports.keepSource = /./; exports.listHead = 'Ready answers';
exports.room = 'labels'; exports.newRoom = { name: 'Labels on a sheet', c: '#2E5A3A', s: '#BFE6C9', chain: 'How many labels of a size fit on an A4 sheet, and how many sheets an order needs.' };
exports.api = require('../labels.js')({});
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Labels of Any Size on an A4 Sheet'; exports.typedLede = 'Type the label size in mm and see how many fit on a sheet.';
exports.typedDesc = 'How many labels of any size in mm fit on an A4 sheet with printer margins and gaps, on other sheets too, and how many sheets an order needs.';
exports.values = [[25, 25], [38, 25], [38.1, 21.2], [40, 30], [50, 25], [50, 30], [50, 50], [60, 40], [63.5, 38.1], [70, 37], [75, 50], [99.1, 38.1], [100, 50], [100, 70], [150, 100]].map(([w, h]) => ({ w, h }));
