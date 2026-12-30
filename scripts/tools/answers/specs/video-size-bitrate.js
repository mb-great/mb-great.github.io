// The bitrate and resolution that fit a clip of so many seconds under common size limits (the tool's own sum)
exports.slug = 'video-size-bitrate'; exports.name = 'Video size and bitrate'; exports.keepSource = /./; exports.listHead = 'Ready answers';
exports.room = 'vidsize'; exports.newRoom = { name: 'Videos under a size limit', c: '#5B2A4E', s: '#F2C4E4', chain: 'The bitrate and picture size that fit a clip under 8, 16, 25 or 100 MB.' };
exports.api = require('../video.js')({});
exports.inputs = exports.api.inputs; exports.have = []; exports.maxAlike = 0.8;
exports.typedTitle = 'Fit Any Video Under a Size Limit'; exports.typedLede = 'Type the size limit and the length, and see the bitrate and resolution to use.';
exports.typedDesc = 'The bitrate and resolution that fit a video of any length under a size limit in MB, with the sound, other limits and an ffmpeg command.';
exports.values = [[8, 30], [8, 60], [10, 30], [10, 60], [16, 30], [16, 60], [16, 90], [16, 120], [16, 180], [25, 60], [25, 120], [25, 300], [50, 60], [50, 180], [50, 300], [100, 120], [100, 300], [100, 600], [200, 600], [500, 1800]].map(([mb, s]) => ({ mb, s }));
