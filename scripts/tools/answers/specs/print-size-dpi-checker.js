// The biggest sharp print for common camera and phone resolutions, by viewing distance (the tool's own one arc minute rule)
exports.slug = 'print-size-dpi-checker'; exports.name = 'Print size and DPI checker'; exports.keepSource = /./; exports.listHead = 'Ready answers';
exports.room = 'printpx'; exports.newRoom = { name: 'Photo print sizes', c: '#3B3A6B', s: '#C9C4F2', chain: 'How big a photo of so many pixels prints sharp, in the hand, on a desk and on a wall.' };
exports.api = require('../print.js')({});
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Print Size for Any Number of Pixels'; exports.typedLede = 'Type the pixels of your photo and see how big it prints sharp.';
exports.typedDesc = 'How big a photo of any number of pixels prints sharp, held in the hand or on a wall, with the DPI it gets on 4x6, A4 and A3.';
exports.values = [[1280, 720], [1920, 1080], [2048, 1536], [2560, 1440], [3000, 2000], [3840, 2160], [4000, 3000], [4032, 3024], [4608, 3456], [5472, 3648], [6000, 4000], [6720, 4480], [8064, 6048], [8192, 6144], [9248, 6936], [12000, 9000]].map(([w, h]) => ({ w, h }));
