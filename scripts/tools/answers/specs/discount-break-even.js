// How many more pieces to sell after a discount, by margin and discount (the tool's own sum, on a ₹1,000 price and 100 pieces)
exports.slug = 'discount-break-even'; exports.name = 'Discount break even'; exports.keepSource = /./; exports.listHead = 'Ready answers';
exports.room = 'discount'; exports.newRoom = { name: 'Discounts and sales', c: '#6B4A1E', s: '#F2DDB8', chain: 'How many more pieces a discount needs you to sell to keep the same profit.' };
exports.api = require('../discount.js')({});
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Any Discount at Any Margin: Sales Needed'; exports.typedLede = 'Type the discount and your margin, and see how many more pieces you must sell.';
exports.typedDesc = 'How many more pieces a discount makes you sell to keep the same profit, for any discount and margin, with the profit per piece before and after.';
exports.values = [[5, 20], [5, 30], [10, 20], [10, 25], [10, 30], [10, 40], [10, 50], [15, 30], [15, 40], [20, 30], [20, 40], [20, 50], [25, 40], [25, 50], [30, 50], [30, 60], [40, 60], [50, 70]].map(([d, g]) => ({ d, g }));
