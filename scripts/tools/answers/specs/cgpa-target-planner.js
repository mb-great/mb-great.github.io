// The SGPA needed in each semester left to raise a CGPA, on a 10 point scale with equal credits (the tool's own sum)
exports.slug = 'cgpa-target-planner'; exports.name = 'CGPA target planner'; exports.keepSource = /./; exports.listHead = 'Ready answers';
exports.room = 'cgpa'; exports.newRoom = { name: 'Raising your CGPA', c: '#1E4A6B', s: '#B8DDF2', chain: 'The SGPA you need in each semester left to reach the CGPA you want.' };
exports.api = require('../cgpa.js')({});
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Raise Any CGPA: SGPA Needed per Semester'; exports.typedLede = 'Type your CGPA, the one you want and the semesters left.';
exports.typedDesc = 'The SGPA you need in each semester left to raise your CGPA to the one you want, on a 10 point scale, and the best you can still reach.';
exports.values = [[6, 7, 4, 4], [6, 7, 2, 6], [6.5, 7, 4, 4], [6.5, 7.5, 4, 4], [6.5, 7.5, 2, 6], [7, 7.5, 2, 6], [7, 7.5, 4, 4], [7, 8, 4, 4], [7, 8, 2, 6], [7, 8, 6, 2], [7.5, 8, 4, 4], [7.5, 8, 2, 6], [7.5, 8.5, 4, 4], [8, 8.5, 4, 4], [8, 8.5, 2, 6], [8, 9, 4, 4], [8, 9, 6, 2], [8.5, 9, 4, 4], [8.5, 9, 2, 6], [6, 7, 1, 5], [7, 8, 1, 5], [5.5, 6.5, 4, 4]].map(([a, g, left, done]) => ({ a, g, left, done }));
