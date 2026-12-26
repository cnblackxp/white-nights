/* Reads the whole story the way the game does: every script named in js/game.js, in order. */
const fs = require('fs'), path = require('path'), at = p => path.join(__dirname, '..', p); global.window = {}; require('../js/game.js'); const GAME = global.window.GAME; delete global.window;
const files = GAME.scripts.map(s => [s + '.rpy', fs.readFileSync(at('game/' + s + '.rpy'), 'utf8')]);
module.exports = { fs, at, GAME, files, src: files.map(f => f[1]).join('\n'), prog: require('../js/rpy.js').parse(files) };
