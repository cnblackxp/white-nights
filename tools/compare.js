/* node tools/compare.js : the scripts' lines, read in order, must be the 1918 book exactly, chapter by chapter,
 * down to the punctuation, with nothing added, left out or moved, and no choices. */
const { fs, at, prog: P, src } = require('./load.js'), flat = s => s.replace(/\s+/g, ' ').trim(), solid = s => s.replace(/\s/g, '');
const BOOK = [['First Night', 'first-night'], ['Second Night', 'second-night'], ["Nastenka's History", 'nastenkas-history'], ['Third Night', 'third-night'], ['Fourth Night', 'fourth-night'], ['Morning', 'morning']];
let bad = 0, cur = null, lines = 0, words = 0, whole = ''; const said = {}, order = [];
for (const c of P.code) { const m = c.op === 'set' && /^chapter\s*=\s*"(.*)"$/.exec(c.src); if (m) { cur = m[1]; said[cur] = []; order.push(cur); } if (c.op === 'say') said[cur].push(flat(c.text)); if (c.op === 'menu') { bad++; console.log(c.file + ':' + c.line + ' is a choice'); } }
if (order.join() !== BOOK.map(b => b[0]).join()) { bad++; console.log('chapters are out of order: ' + order); }
for (const [name, f] of BOOK) {
  let raw = fs.readFileSync(at('book/' + f + '-garnett-1918.txt'), 'utf8'); if (f === 'first-night') raw = raw.slice(raw.indexOf('It was a wonderful night')); const book = flat(raw); whole += ' ' + book.toLowerCase(); const L = said[name] || [], A = solid(L.join(' ')), B = solid(book);
  if (A !== B) { bad++; let i = 0; while (A[i] === B[i]) i++; console.log(name + ' differs after ' + i + ' characters\n  game: ' + A.slice(i - 30, i + 50) + '\n  book: ' + B.slice(i - 30, i + 50)); }
  const w = book.split(' ').length; lines += L.length; words += w; console.log(name.padEnd(20) + String(L.length).padStart(5) + ' lines' + String(w).padStart(7) + ' words');
}
for (const m of src.matchAll(/save_name = "(.*)"/g)) if (m[1] !== 'First Night' && !whole.includes(m[1].toLowerCase())) { bad++; console.log('scene title is not in the book: ' + m[1]); }
console.log(bad ? 'NOT the same as the book' : lines + ' lines, ' + words + ' words: identical to the book (two misprints put right: see book/README.md)'); process.exit(bad ? 1 : 0);
