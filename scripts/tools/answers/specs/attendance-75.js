// Attendance: classes you can miss in a row, or must attend in a row, at the 75% most colleges ask for (two at 80%)
exports.slug = 'attendance-75'; exports.name = 'Attendance calculator'; exports.keepSource = /./; exports.listHead = 'Ready answers';
exports.room = 'attend'; exports.newRoom = { name: 'Class attendance', c: '#1F4E5A', s: '#9FD3C7', chain: 'Attended so many of so many classes: your share, and how many you can miss or must attend in a row.' };
exports.api = require('../calc.js')({ kind: 'att' });
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Attendance for Any Number of Classes'; exports.typedLede = 'Type classes attended and held, and see how many you can miss or must attend.';
exports.typedDesc = 'Your attendance for any classes attended and held, and how many you can miss or must attend in a row for 75% or any target.';
exports.values = [[20, 30], [25, 40], [30, 40], [35, 40], [40, 50], [45, 50], [45, 60], [50, 60], [55, 70], [60, 80], [65, 80], [70, 90], [75, 100], [80, 100], [85, 100], [90, 120], [100, 120], [100, 150], [120, 150], [150, 200], [160, 200], [180, 240]].map(([a, h]) => ({ a, h, t: 75 }))
  .concat([[40, 50], [70, 90]].map(([a, h]) => ({ a, h, t: 80 })));
