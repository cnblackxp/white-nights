/* node tools/test.js : checks the language and VM, then walks the whole story down every menu choice. */
const { parse, VM, expr } = require('../js/rpy.js');
let bad = 0; const ok = (n, c) => { if (!c) { bad++; console.log('FAIL', n); } };
const host = o => ({ st: { n: 0 }, out: [], stage(a) { this.st.n++; this.st.last = a.join(' '); return 0; }, attrs(w, a) { this.st.at = a.join(); }, say(c, t) { this.out.push(t); }, menu(p, L) { this.items = L; this.out.push('?' + L.map(x => x.text)); }, pause() { this.out.push('...'); }, getState() { return this.st; }, setState(s) { this.st = s; }, end() { this.done = true; }, ...o });
ok('precedence', expr('1 + 2 * 3 == 7 and not False')({}) === true); ok('names', expr('a.b + 1')({ 'a.b': 2 }) === 3); ok('in', expr('"x" in ["x", "y"]')({}));
const src = `
define d = Character("The [who]", color="#fff")
default who = "Dreamer"
default n = 0
label start:
    scene canal
    "One # not a comment"   # a comment
    d sad stand "Two [n]
        goes on"
    menu:
        "Which?"
        "A" if n == 0:
            $ n += 1
            "picked A"
        "B":
            call sub
    if n == 1:
        "n is one"
    elif n == 2:
        "n is two"
    else:
        "other"
    while n < 3:
        $ n += 1
    "end [n]"
    return
label sub:
    show dreamer
    "in sub"
    return
`;
let P = parse(src), h = host(), v = new VM(P, h); v.start(); v.advance(); ok('join + interpolate', h.out[1] === 'Two 0 goes on'); v.advance(); ok('menu', h.items.length === 2);
v.choose(0); v.advance(); ok('elif', h.out.at(-1) === 'n is one'); v.advance(); ok('while', h.out.at(-1) === 'end 3');
v.back(); v.back(); ok('rollback store', v.store.n === 1 && h.out.at(-1) === 'picked A'); v.back(); ok('rollback to menu', v.waiting === 'menu' && v.store.n === 0); ok('forward kept', v.canForward); v.forward(); ok('roll forward', h.out.at(-1) === 'picked A');
const sv = JSON.parse(JSON.stringify(v.save())); v.back(); v.choose(1); ok('other branch drops forward', !v.canForward && h.out.at(-1) === 'in sub'); v.advance(); ok('return', h.out.at(-1) === 'other');
const h2 = host(), v2 = new VM(P, h2); ok('load', v2.load(sv) && h2.out.at(-1) === 'picked A'); ok('rollback after load', v2.back() && v2.waiting === 'menu'); v2.choose(0); v2.advance(); v2.advance(); v2.advance(); ok('end', h2.done);
const P3 = parse(src.replace('scene canal\n', 'scene canal\n    "inserted line"\n')), v3 = new VM(P3, host()); ok('save survives an edit', v3.load(sv) && v3.node.text === 'picked A');
for (const [s, re] of [['label a:\n    jump b', /no label/], ['label a:\n    foo "x"', /unknown character/], ['label a:\n    "x', /never closed/], ['label a:\n"x"\n  "y"', /indent/]]) { let m = ''; try { parse(s); } catch (e) { m = e.message; } ok('error ' + re, re.test(m)); }
{ // depth-first over choices
  const G = require('./load.js').prog, hit = new Set(); let paths = 0;
  const go = picks => { const h = host(), v = new VM(G, h); let k = 0, steps = 0; v.start(); while (!h.done && steps++ < 2000) { hit.add(v.node.id); if (v.waiting === 'menu') { if (k < picks.length) v.choose(picks[k++]); else { const L = h.items; for (let i = 1; i < L.length; i++) if (paths < 400) go(picks.concat(L[i].i)); picks = picks.concat(L[0].i); v.choose(picks[k++]); } } else v.advance(); } paths++; ok('path ends', h.done); };
  go([]); const says = G.code.filter(c => c.op === 'say'); console.log(says.length + ' lines, ' + paths + ' routes'); const miss = says.filter(c => !hit.has(c.id)); ok('every line reachable ' + miss.map(c => c.line), !miss.length);
}
{ // several files, and the file named in an error
  const P = parse([['a.rpy', 'label start:\n    "one"\n    jump two'], ['b.rpy', 'label two:\n    "two"']]), h = host(), v = new VM(P, h); v.start(); v.advance(); ok('two files', h.out.join() === 'one,two'); let m = ''; try { parse([['a.rpy', 'label a:\n    "x"'], ['b.rpy', 'label b:\n    zz "x"']]); } catch (e) { m = e.message; } ok('error names its file', /^b\.rpy:2/.test(m));
}
{ // starting at a label in the middle of a scene builds the scene first
  const P = parse('label start:\n    $ chapter = "A"\n    play music x\n    scene s night\n    show a at 1 2\n    "one"\nlabel mid:\n    show a joy\n    "two"'), h = host(), v = new VM(P, h); const did = []; h.stage = a => { did.push(a.join(' ')); return 0; }; v.start('mid'); ok('lead-in', did.join('|') === 'play music x|scene s night|show a at 1 2|show a joy' && v.store.chapter === 'A' && !v.canBack);
}
console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
