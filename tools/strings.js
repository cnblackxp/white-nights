/* node tools/strings.js [language] : lists the lines of the script and of the menus that have no translation yet. */
const { fs, at, GAME, src, prog: P } = require('./load.js');
const un = s => s.replace(/\\(.)/g, '$1');
function all() {
  const o = new Set(); for (const m of src.matchAll(/(?:save_name|chapter) = "(.+)"/g)) o.add(m[1]); for (const c of Object.values(P.chars)) if (c.name) o.add(c.name);
  for (const c of P.code) if (c.op === 'say') o.add(c.text); else if (c.op === 'menu') { if (c.prompt) o.add(c.prompt); c.items.forEach(i => o.add(i.text)); }
  const n = o.size, ui = fs.readFileSync(at('js/main.js'), 'utf8'); for (const m of ui.matchAll(/\bt\('((?:\\.|[^'\\])*)'\)/g)) o.add(un(m[1]));
  const take = (re) => { for (const m of ui.matchAll(re)) for (const q of m[0].matchAll(/'((?:\\.|[^'\\])*)'/g)) { const s = un(q[1]); if (/^[A-Z\[%]/.test(s) && !/[<>{}]/.test(s)) o.add(s); } };
  for (const s of [GAME.title, GAME.subtitle, GAME.ending, GAME.credit, GAME.sample, ...GAME.about, ...Object.values(GAME.tunes), ...Object.values(GAME.sounds)]) o.add(s); take(/const NAV = .*/g); take(/const seg = .*/g); take(/row\('.*/g); take(/help: \(\) => .*/g); take(/function quick\(\).*/g); take(/function toTitle[\s\S]*?\n  }/g); take(/\bt\([^()]*\)/g); take(/\bt\('(?:%1|These|The whole|Left)[^\n]*?'\)/g); return { list: [...o], n };
}
module.exports = all;
if (require.main === module) { const { list, n } = all(), f = at('game/tl/' + (process.argv[2] || 'arabic') + '.rpy'), have = new Set(fs.existsSync(f) ? [...fs.readFileSync(f, 'utf8').matchAll(/old "((?:\\.|[^"\\])*)"/g)].map(m => un(m[1])) : []); const miss = list.filter(s => !have.has(s)); miss.forEach(s => console.log(list.indexOf(s) + '\t' + s)); console.log(list.length + ' strings (' + n + ' from the story), ' + miss.length + ' untranslated'); process.exit(miss.length ? 1 : 0); }
