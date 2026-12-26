/* rpy.js: a Ren'Py-style script language. parse() turns .rpy text into a flat program,
 * VM runs it, and every interaction is checkpointed so play can roll back and be saved.
 * Nothing here touches the page, so it also runs under Node (see tools/test.js). */
(function (root) {
  'use strict';
  /* ---------- expressions (the useful part of Python, without eval) ---------- */
  function lex(src) {
    const out = [], re = /\s*(?:(\d+\.?\d*|\.\d+)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|([A-Za-z_][\w.]*)|(==|!=|<=|>=|\+=|-=|\*=|\/=|[-+*\/%()<>=,\[\]]))/y;
    while (re.lastIndex < src.length) {
      if (/^\s*$/.test(src.slice(re.lastIndex))) break;
      const at = re.lastIndex, m = re.exec(src); if (!m) throw Error('cannot read "' + src.slice(at) + '"');
      if (m[1]) out.push({ n: parseFloat(m[1]) }); else if (m[2]) out.push({ s: unq(m[2]) }); else if (m[3]) out.push({ id: m[3] }); else out.push({ op: m[4] });
    }
    return out;
  }
  const unq = s => s.slice(1, -1).replace(/\\(.)/g, (_, c) => c === 'n' ? '\n' : c);
  const truth = v => Array.isArray(v) ? v.length > 0 : !!v;
  const LV = { or: 1, and: 2, '==': 4, '!=': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, in: 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
  function expr(src) { // compiles to a function of the store
    const T = lex(src); let i = 0;
    const is = (k, v) => T[i] && T[i][k] === v, need = v => { if (!is('op', v)) throw Error('expected ' + v + ' in "' + src + '"'); i++; };
    function atom() {
      const t = T[i++]; if (!t) throw Error('unfinished expression "' + src + '"');
      if ('n' in t) return () => t.n; if ('s' in t) return () => t.s;
      if (t.op === '(') { const e = bin(0); need(')'); return e; }
      if (t.op === '[') { const L = []; while (!is('op', ']')) { L.push(bin(0)); if (is('op', ',')) i++; } i++; return s => L.map(f => f(s)); }
      if (t.op === '-') { const e = bin(6); return s => -e(s); }
      if (t.id === 'not') { const e = bin(3); return s => !truth(e(s)); }
      if (t.id === 'True') return () => true; if (t.id === 'False') return () => false; if (t.id === 'None') return () => null;
      if (t.id) return s => { if (!(t.id in s)) throw Error("name '" + t.id + "' is not defined"); return s[t.id]; };
      throw Error('unexpected ' + t.op + ' in "' + src + '"');
    }
    function bin(min) {
      let a = atom();
      for (;;) {
        const t = T[i], o = t && (t.op || t.id), l = LV[o]; if (!l || l <= min) return a; i++; const x = a, y = bin(l);
        a = { or: s => { const v = x(s); return truth(v) ? v : y(s); }, and: s => { const v = x(s); return truth(v) ? y(s) : v; }, '==': s => x(s) === y(s), '!=': s => x(s) !== y(s), '<': s => x(s) < y(s), '>': s => x(s) > y(s), '<=': s => x(s) <= y(s), '>=': s => x(s) >= y(s), in: s => y(s).includes(x(s)), '+': s => x(s) + y(s), '-': s => x(s) - y(s), '*': s => x(s) * y(s), '/': s => x(s) / y(s), '%': s => x(s) % y(s) }[o];
      }
    }
    const f = bin(0); if (i < T.length) throw Error('did not understand "' + src + '"'); return f;
  }
  function assign(src) {
    const m = /^([A-Za-z_][\w.]*)\s*(\+|-|\*|\/)?=(?!=)\s*([\s\S]+)$/.exec(src.trim()); if (!m) { const f = expr(src); return s => { f(s); }; }
    const f = expr(m[3]), n = m[1], o = m[2]; return s => { const v = f(s); s[n] = !o ? v : o === '+' ? s[n] + v : o === '-' ? s[n] - v : o === '*' ? s[n] * v : s[n] / v; };
  }

  /* ---------- parser ---------- */
  const STAGE = ['scene', 'show', 'hide', 'camera', 'move', 'play', 'stop', 'with', 'light', 'dream', 'effect', 'window'];
  function words(s) { return s.match(/"(?:\\.|[^"\\])*"|[^\s]+/g) || []; }
  function parse(src, file = 'script.rpy') {
    const lines = []; let acc = null; // src is one script, or a list of [file name, script] read as one
    for (const [file, text_] of Array.isArray(src) ? src : [[src.file || arguments[1] || 'script.rpy', src]]) { text_.replace(/\r/g, '').split('\n').forEach((raw, n) => {
      let q = false, out = ''; const text = acc ? acc.text + '\n' + raw.trim() : raw; // a string may run over several lines
      for (let i = 0; i < text.length; i++) { const c = text[i]; if (c === '\\') { out += c + (text[++i] || ''); continue; } if (c === '"') q = !q; if (c === '#' && !q) break; out += c; }
      if (q) { acc = acc ? { n: acc.n, text: out } : { n: n + 1, text: out }; return; }
      const at = acc ? acc.n : n + 1; acc = null; if (!out.trim()) return;
      if (/^\s*\t/.test(out)) throw Error(file + ':' + at + ': use spaces, not tabs');
      lines.push({ f: file, n: at, d: out.match(/^ */)[0].length, t: out.trim().replace(/\s*\n\s*/g, ' ') });
    });
    if (acc) throw Error(file + ':' + acc.n + ': this string is never closed'); }
    const prog = { code: [], labels: {}, chars: {}, defaults: [], file }, code = prog.code; let label = '', k = 0, p = 0, uid = 0;
    const err = (l, m) => { throw Error(l.f + ':' + l.n + ': ' + m + '\n    ' + l.t); };
    const emit = (l, o) => { o.line = l.n; o.file = l.f; o.id = label + '+' + k++; code.push(o); return o; };
    function block(depth) { while (p < lines.length && lines[p].d >= depth) { if (lines[p].d > depth) err(lines[p], 'unexpected indentation'); stmt(lines[p]); } }
    function body(l) { if (p >= lines.length || lines[p].d <= l.d) err(l, 'expected an indented block'); block(lines[p].d); }
    function stmt(l) {
      p++; const t = l.t, w = t.split(/\s+/)[0].replace(/:$/, ''); let m;
      try {
        if (w === 'label') { if (!(m = /^label\s+(\w+)\s*:$/.exec(t))) err(l, 'expected "label name:"'); if (m[1] in prog.labels) err(l, 'label used twice'); label = m[1]; k = 0; prog.labels[label] = code.length; emit(l, { op: 'label', name: label }); return body(l); }
        if ((m = /^define\s+(\w+)\s*=\s*Character\((.*)\)$/.exec(t))) { const c = { id: m[1] }; const q = /^\s*("(?:\\.|[^"])*"|None)/.exec(m[2]); c.name = q && q[1] !== 'None' ? unq(q[1]) : null; for (const a of m[2].matchAll(/(\w+)\s*=\s*"([^"]*)"/g)) c[a[1]] = a[2]; prog.chars[m[1]] = c; return; }
        if ((m = /^(?:default|define)\s+([\w.]+)\s*=\s*(.+)$/.exec(t))) { prog.defaults.push([m[1], expr(m[2])]); return; }
        if (t[0] === '$') { emit(l, { op: 'set', f: assign(t.slice(1)), src: t.slice(1).trim() }); return; }
        if ((m = /^jump\s+(\w+)$/.exec(t))) { emit(l, { op: 'jump', to: m[1] }); return; }
        if ((m = /^call\s+(\w+)$/.exec(t))) { emit(l, { op: 'call', to: m[1] }); return; }
        if (t === 'return') { emit(l, { op: 'return' }); return; }
        if (t === 'pass') return;
        if ((m = /^pause(?:\s+([\d.]+))?$/.exec(t))) { emit(l, { op: 'pause', s: m[1] ? +m[1] : null }); return; }
        if ((m = /^while\s+(.+):$/.exec(t))) { const top = code.length, j = emit(l, { op: 'unless', f: expr(m[1]) }); body(l); emit(l, { op: 'goto', to: top }); j.to = code.length; return; }
        if ((m = /^if\s+(.+):$/.exec(t))) {
          const ends = []; let j = emit(l, { op: 'unless', f: expr(m[1]) }); body(l);
          while (p < lines.length && lines[p].d === l.d && (m = /^(?:elif\s+(.+)|else\s*):$/.exec(lines[p].t))) { const e = lines[p++]; ends.push(emit(e, { op: 'goto' })); if (j) j.to = code.length; j = m[1] ? emit(e, { op: 'unless', f: expr(m[1]) }) : null; body(e); }
          if (j) j.to = code.length; ends.forEach(e => e.to = code.length); return;
        }
        if (/^menu(\s+\w+)?\s*:$/.test(t)) {
          const nm = /^menu\s+(\w+)/.exec(t); if (nm) { prog.labels[nm[1]] = code.length; }
          const M = emit(l, { op: 'menu', prompt: null, items: [] }), ends = []; if (p >= lines.length || lines[p].d <= l.d) err(l, 'expected menu choices'); const d = lines[p].d;
          while (p < lines.length && lines[p].d === d) { const c = lines[p++]; if (!(m = /^("(?:\\.|[^"\\])*")(?:\s+if\s+(.+?))?(:)?$/.exec(c.t))) err(c, 'expected a quoted choice'); if (!m[3]) { M.prompt = unq(m[1]); continue; } const it = { text: unq(m[1]), f: m[2] ? expr(m[2]) : null, to: code.length }; M.items.push(it); body(c); ends.push(emit(c, { op: 'goto' })); }
          ends.forEach(e => e.to = code.length); return;
        }
        if (STAGE.includes(w)) { let a = words(t), tr = null; const wi = a.indexOf('with'); if (w === 'with') { emit(l, { op: 'stage', a }); return; } if (wi > 0) { tr = a.slice(wi + 1); a = a.slice(0, wi); } emit(l, { op: 'stage', a: a.map(x => x[0] === '"' ? unq(x) : x), tr }); return; }
        if ((m = /^(?:([A-Za-z_]\w*)((?:\s+[\w-]+)*)\s+)?("(?:\\.|[^"\\])*")$/.exec(t))) { if (m[1] && !prog.chars[m[1]]) err(l, "unknown character '" + m[1] + "'"); emit(l, { op: 'say', who: m[1] || null, at: words(m[2] || ''), text: unq(m[3]) }); return; }
      } catch (e) { if (/^\S+:\d+:/.test(e.message)) throw e; err(l, e.message); }
      err(l, 'did not understand this line');
    }
    block(0);
    for (const c of code) if ((c.op === 'jump' || c.op === 'call') && !(c.to in prog.labels)) throw Error(c.file + ':' + c.line + ": there is no label '" + c.to + "'");
    prog.index = {}; code.forEach((c, i) => prog.index[c.id] = i); return prog;
  }

  /* ---------- the machine ---------- */
  const copy = o => JSON.parse(JSON.stringify(o));
  class VM {
    /* host: stage(args, transition), say(node, text), menu(prompt, items), pause(seconds), getState(), setState(state, how), end(), changed() */
    constructor(prog, host) { this.p = prog; this.h = host; this.seen = new Set(); this.reset(); }
    reset() { this.store = {}; for (const [n, f] of this.p.defaults) this.store[n] = f(this.store); this.stack = []; this.pc = 0; this.log = []; this.cur = -1; this.running = false; this.waiting = null; }
    start(label = 'start') { this.reset(); this.pc = this.p.labels[label]; if (label !== 'start') this.lead(this.pc); this.run(); }
    /* starting in the middle: put the stage, the music and the simple variables where the story would have left them */
    lead(to) {
      const C = this.p.code, h = this.h; let from = to, music = null, own = false;
      for (let i = to; C[i] && !['say', 'menu', 'pause'].includes(C[i].op); i++) if (C[i].op === 'stage' && C[i].a[0] === 'scene') { own = true; break; }
      for (let i = 0; i < to; i++) { const c = C[i]; if (c.op === 'set' && /^\w+\s*=\s*("|'|-?[\d.]+$)/.test(c.src)) c.f(this.store); if (c.op === 'stage') { if (c.a[0] === 'scene') from = i; if (c.a[0] === 'play' && c.a[1] === 'music') music = c.a; if (c.a[0] === 'stop' && c.a[1] === 'music') music = null; } }
      if (music) h.stage(music, null); if (own || from === to) return;
      for (let i = from; i < to; i++) { const c = C[i]; if (c.op === 'stage' && c.a[0] !== 'play' && c.a[0] !== 'stop' && c.a[0] !== 'with') h.stage(c.a, null); else if (c.op === 'say' && c.at.length) h.attrs(c.who, c.at); }
      h.setState(copy(h.getState()), 'load');
    }
    tr(s) { return s; } // the host swaps in a translation here
    text(s) { return this.tr(s).replace(/\[\[/g, '\u0001').replace(/\[([^\]]+)\]/g, (_, e) => String(expr(e)(this.store))).replace(/\u0001/g, '['); }
    snap(node) { return { at: node.id, h: hash(node), store: copy(this.store), stack: this.stack.slice(), stage: copy(this.h.getState()) }; }
    checkpoint(node) { // keep the forward log when play is following it, as Ren'Py does
      const s = this.snap(node), nx = this.log[this.cur + 1];
      if (nx && nx.at === s.at && JSON.stringify(nx.store) === JSON.stringify(s.store)) { s.pick = nx.pick; this.log[++this.cur] = s; }
      else { this.log.length = this.cur + 1; this.log.push(s); this.cur++; if (this.log.length > 1000) { this.log.shift(); this.cur--; } }
    }
    run() {
      this.waiting = null; let guard = 0;
      for (;;) {
        if (++guard > 1e5) throw Error('the script loops without waiting for the player');
        const c = this.p.code[this.pc]; if (!c) return this.h.end();
        this.node = c;
        switch (c.op) {
          case 'label': this.h.label && this.h.label(c.name); this.pc++; break;
          case 'set': c.f(this.store); this.pc++; break;
          case 'goto': this.pc = c.to; break;
          case 'unless': this.pc = truth(c.f(this.store)) ? this.pc + 1 : c.to; break;
          case 'jump': this.pc = this.p.labels[c.to]; break;
          case 'call': this.stack.push(c.id); this.pc = this.p.labels[c.to]; break;
          case 'return': { const r = this.stack.pop(); if (r === undefined) return this.h.end(); this.pc = this.p.index[r] + 1; break; }
          case 'stage': { const w = this.h.stage(c.a, c.tr); this.pc++; if (w > 0) { this.waiting = 'pause'; return this.h.pause(w, false); } break; }
          case 'pause': if (c.s === null) this.checkpoint(c); this.waiting = 'pause'; return this.h.pause(c.s, c.s === null);
          case 'say': return this.interact(c);
          case 'menu': return this.interact(c);
        }
      }
    }
    interact(c) {
      this.checkpoint(c);
      if (c.op === 'say') { this.waiting = 'say'; const seen = this.seen.has(c.id); if (c.at.length) this.h.attrs(c.who, c.at); this.h.say(c, this.text(c.text), seen); this.seen.add(c.id); }
      else if (c.op === 'menu') { this.waiting = 'menu'; const L = c.items.map((it, i) => ({ i, text: this.text(it.text), ok: !it.f || truth(it.f(this.store)), seen: this.seen.has(c.id + '/' + i) })).filter(x => x.ok); if (!L.length) { this.pc++; return this.run(); } this.h.menu(c.prompt && this.text(c.prompt), L, this.log[this.cur].pick); }
      else { this.waiting = 'pause'; this.h.pause(null, true); }
    }
    advance() { if (this.waiting === 'say') { this.pc++; this.run(); return true; } if (this.waiting === 'pause') { if (this.node.op === 'pause') this.pc++; this.run(); return true; } return false; }
    choose(i) { if (this.waiting !== 'menu') return; const c = this.node, s = this.log[this.cur]; if (s.pick !== undefined && s.pick !== i) this.log.length = this.cur + 1; s.pick = i; this.seen.add(c.id + '/' + i); this.pc = c.items[i].to; this.run(); }
    restore(how) { const s = this.log[this.cur]; this.store = copy(s.store); this.stack = s.stack.slice(); this.pc = this.p.index[s.at]; this.node = this.p.code[this.pc]; this.h.setState(copy(s.stage), how); const c = this.node, keep = this.log, cur = this.cur; this.cur--; this.interact(c); void keep; void cur; }
    get canBack() { return this.cur > 0; }
    get canForward() { return this.cur < this.log.length - 1; }
    back() { if (!this.canBack) return false; this.cur--; this.restore('back'); return true; }
    forward() { if (!this.canForward) return false; this.cur++; this.restore('forward'); return true; }
    save(depth = 24) { const a = Math.max(0, this.cur - depth); return { v: 1, cur: this.cur - a, log: copy(this.log.slice(a, this.cur + 1)) }; }
    load(d) { // after a script edit, drop checkpoints whose line changed and fall back to the last good one
      const log = d.log.map(s => { let i = this.p.index[s.at]; if (i === undefined || hash(this.p.code[i]) !== s.h) { const L = s.at.split('+')[0]; i = this.p.code.findIndex(c => c.id.startsWith(L + '+') && hash(c) === s.h); } return i < 0 || i === undefined ? null : { ...s, at: this.p.code[i].id }; }).filter(Boolean);
      if (!log.length) return false; this.reset(); this.log = copy(log); this.cur = Math.min(d.cur, log.length - 1); for (const s of this.log) for (const [n, f] of this.p.defaults) if (!(n in s.store)) s.store[n] = f(s.store); this.restore('load'); return true;
    }
  }
  const hash = c => { const s = c.op + (c.text || '') + (c.items ? c.items.map(i => i.text).join() : ''); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h; };
  root.RPY = { parse, VM, expr };
  if (typeof module !== 'undefined') module.exports = root.RPY;
})(typeof window !== 'undefined' ? window : globalThis);
