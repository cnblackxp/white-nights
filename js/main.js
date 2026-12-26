/* main.js: the player. Text, choices, rollback, saves, menus, preferences, languages. */
(() => {
  const $ = i => document.getElementById(i), root = document.documentElement, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const store = { get(k, d) { try { const v = localStorage.getItem(GAME.key + '.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(GAME.key + '.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(GAME.key + '.' + k); } catch (e) { /* storage is blocked */ } } };
  const calmOS = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEF = { lang: (navigator.language || 'en').startsWith('ar') ? 'ar' : 'en', size: 1, font: 'story', spacing: 1, box: .72, solid: false, cps: 48, auto: 1, music: .7, sound: .7, mute: false, motion: !calmOS, speak: false, captions: false, meter: true, skipUnseen: false, skipAfter: false, quality: 'auto', touch: 'swipe' };
  const pref = { ...DEF, ...store.get('prefs', {}) };
  let vm, prog, TL = {}, playing = false, raw = null, typed = 0, full = '', typing = false, gen = 0, holdTill = 0, skip = false, auto = false, autoAt = 0, page = null, slotPage = 1, bareUI = false, spoken = true;
  const L = { ar: {} }, t = s => pref.lang === 'en' ? s : (L[pref.lang] || {})[s] || s;
  const num = n => pref.lang === 'ar' ? new Intl.NumberFormat('ar-EG').format(n) : n.toLocaleString('en');

  /* ---------- translations: the same old/new blocks Ren'Py generates ---------- */
  function readTL(src) { const o = {}; let old = null; const un = s => s.slice(1, -1).replace(/\\(.)/g, (_, c) => c === 'n' ? '\n' : c); for (const l of src.replace(/\r/g, '').split('\n')) { const m = /^\s*(old|new)\s+("(?:\\.|[^"\\])*")\s*$/.exec(l); if (!m) continue; if (m[1] === 'old') old = un(m[2]); else if (old !== null) { o[old] = un(m[2]); old = null; } } return o; }
  const nice = s => pref.lang === 'ar' ? s : s.replace(/(\. ?){3,4}(?=\s|["'?!]|$)/g, m => m.replace(/\s/g, '').split('').join('\u202f')).replace(/(^|[\s(\u2014])"/g, '$1\u201c').replace(/"/g, '\u201d').replace(/(^|\s|\u201c)'/g, '$1\u2018').replace(/'/g, '\u2019');
  const plain = s => s.replace(/\{\/?[a-z]+(=[^}]*)?\}/g, '');

  /* ---------- transitions ---------- */
  const snap = $('snap'), veil = $('veil'), calm = () => !pref.motion;
  /* the picture as it was before this beat's stage directions, including any dissolve still running */
  const kept = document.createElement('canvas'); let hasKept = false;
  function capture() {
    hasKept = false; if (skip || !playing) return;
    try { Stage.render(); const c = Stage.canvas, g = kept.getContext('2d'); kept.width = Math.min(1280, c.width); kept.height = Math.max(1, Math.round(kept.width * c.height / c.width)); g.drawImage(c, 0, 0, kept.width, kept.height); const o = snap.getAnimations().length && snap.width > 1 ? +getComputedStyle(snap).opacity : 0; if (o > .02) { g.globalAlpha = o; g.drawImage(snap, 0, 0, kept.width, kept.height); g.globalAlpha = 1; } hasKept = true; } catch (e) { /* no picture to keep */ }
  }
  function transition(tr) {
    const k = tr[0]; if (skip || !playing) return 0; if (k === 'flash') { if (!calm()) { veil.style.background = '#fff6df'; veil.animate([{ opacity: .85 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = () => veil.style.background = ''; } return 0; }
    if (!hasKept) capture(); if (!hasKept) return 0; snap.width = kept.width; snap.height = kept.height; snap.getContext('2d').drawImage(kept, 0, 0);
    snap.getAnimations().forEach(a => a.cancel()); if (k === 'fade') { snap.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 480 }); veil.animate([{ opacity: 0 }, { opacity: 1, offset: .36 }, { opacity: 1, offset: .45 }, { opacity: 0 }], { duration: 1300, easing: 'ease-in-out' }); holdTill = performance.now() + 900; } else { snap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease-in-out' }); holdTill = Math.max(holdTill, performance.now() + 260); } return 0;
  }
  const TUNES = GAME.tunes || {}, SOUNDS = GAME.sounds || {};
  let capT; const caption = s => { if (!pref.captions || skip) return; const c = $('caption'); c.textContent = s; c.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => c.classList.remove('on'), 4200); };
  function audio(a) { if (a[0] === 'stop') return Sound.stop(); if (a[1] === 'music') { if (Sound.now !== a[2]) caption('♪ ' + t(TUNES[a[2]] || a[2])); Sound.play(a[2]); } else { if (!skip) Sound.fx(a[2]); if (SOUNDS[a[2]]) caption(t(SOUNDS[a[2]])); } }

  /* ---------- what the VM asks of the page ---------- */
  const host = {
    stage: (a, tr) => Stage.cmd(a, tr && tr.length ? tr : null), getState: () => Stage.goal, setState: (g, how) => Stage.restore(g, how), label() {},
    attrs(who, at) { const c = prog.chars[who]; if (c && c.actor) Stage.attrs(c.actor, at); },
    say(c, text, seen) { gen++; Stage.beat(); hasKept = false; card(); raw = { who: c.who, text: c.text }; $('choices').hidden = true; showLine(c.who, text, seen); },
    menu(prompt, items, picked) { gen++; Stage.beat(); hasKept = false; raw = { who: null, text: vm.node.prompt || '' }; const b = $('choices'); b.hidden = false; showLine(null, prompt || '', true); b.innerHTML = items.map((x, i) => `<button data-i="${x.i}" class="${x.seen ? 'seen' : ''}" ${picked === x.i ? 'aria-current="true"' : ''}>${esc(nice(plain(x.text)))}</button>`).join(''); if (!pref.skipAfter) stopSkip(); auto && setAuto(false); if (kb) b.firstChild.focus(); },
    pause(s, click) { const my = ++gen; Stage.beat(); hasKept = false; Stage.talk(null); $('say').hidden = true; $('choices').hidden = true; full = ''; typing = false; if (s !== null) setTimeout(() => { if (my === gen && playing) resume(); }, skip ? 0 : s * 1000); void click; },
    end() { playing = false; stopSkip(); setAuto(false); transition(['fade']); toTitle(true); },
  };
  let kb = false, shown = null;
  /* the chapter's name, shown once as it opens */
  function card() { const ch = vm.store.chapter; if (!ch || ch === shown) return; shown = ch; const at = vm.cur > 0 && chapOf(vm.log[vm.cur - 1].at) === chapOf(vm.log[vm.cur].at); if (skip || at || !playing) return; const c = $('card'); c.textContent = t(ch); c.getAnimations().forEach(a => a.cancel()); c.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .72 }, { opacity: 0 }], { duration: 3400, easing: 'ease-in-out' }); holdTill = Math.max(holdTill, performance.now() + 1500); }
  function showLine(who, text, seen) {
    const c = who && prog.chars[who]; full = nice(plain(text)); typed = 0; $('say').hidden = false; $('who').textContent = c && c.name ? t(c.name) : ''; $('who').style.color = c && c.color || ''; $('line').scrollTop = 0;
    $('reader').textContent = (c && c.name ? t(c.name) + ': ' : '') + full; if (skip && !seen && !pref.skipUnseen) stopSkip(); if (skip || pref.cps >= 200) finish(); else { typing = true; paint(); Stage.talk(c && c.actor || null); } speak(full); quick(); meter(); if (playing) saveSoon();
  }
  function paint() { const n = Math.floor(typed), l = $('line'); if (n >= full.length) return finish(); let k = n; if (pref.lang === 'ar') { k = full.lastIndexOf(' ', n); if (k < 0) k = 0; } l.innerHTML = '<span>' + esc(full.slice(0, k)) + '</span><span class="off">' + esc(full.slice(k)) + '</span>'; }
  function finish() { typing = false; typed = full.length; $('line').innerHTML = esc(full) + (full && $('choices').hidden ? '<i class="end"></i>' : ''); Stage.talk(null); autoAt = performance.now() + 700 + full.length * 46 * pref.auto; }
  function speak(s) { spoken = true; if (!window.speechSynthesis) return; speechSynthesis.cancel(); if (!pref.speak || skip || !playing) return; const u = new SpeechSynthesisUtterance(s.replace(/[\u202f.]{4,}/g, '… ')); u.lang = pref.lang === 'ar' ? 'ar' : 'en-GB'; const v = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(pref.lang)); if (v) u.voice = v; u.rate = .96; spoken = false; u.onend = u.onerror = () => { spoken = true; }; speechSynthesis.speak(u); }

  /* ---------- moving through the story ---------- */
  function resume() { try { vm.advance(); } catch (e) { fail(e); } }
  function next() { if (!playing || page) return; if (bareUI) return bare(false); if (vm.waiting === 'menu') return typing && finish(); if (typing) return finish(); if (performance.now() < holdTill && !skip) return; resume(); }
  function choose(i) { if (vm.waiting !== 'menu') return; Sound.fx('tick'); try { vm.choose(i); } catch (e) { fail(e); } }
  function back() { if (!playing || page) return; stopSkip(); setAuto(false); if (!vm.back()) toast(t('This is the beginning')); quick(); }
  function forward() { if (!playing || page) return; vm.forward(); quick(); }
  function setAuto(v) { auto = v; autoAt = performance.now() + 900; quick(); }
  function setSkip(v) { skip = v; Stage.instant = v; if (v) { setAuto(false); holdTill = 0; } quick(); }
  const stopSkip = () => { if (skip) setSkip(false); };
  function bare(v) { bareUI = v; document.body.classList.toggle('bare', v); }
  let prev = 0, skipT = 0, footP = 0;
  function tick(now) {
    requestAnimationFrame(tick); const dt = Math.min(.1, (now - prev) / 1000); prev = now; if (!playing || page) return;
    if (typing && now > holdTill) { typed += dt * pref.cps; paint(); }
    if (skip && now - skipT > 65) { skipT = now; if (vm.waiting === 'menu') stopSkip(); else { typing = false; resume(); } } else if (auto && !typing && vm.waiting === 'say' && now > autoAt && spoken) next();
    const m = Object.keys(Stage.actors)[0], a = Stage.actors[m]; if (a && !skip) { const c = a.ch, r = { stroll: 5.2, dejected: 4.2, lightstep: 5.8, hurry: 9.4, armwalk: 4.4, ladywalk: 4.8, stagger: 4.4, lurch: 8.8, run: 9.6, ...GAME.steps }[c.anim]; if (r) { const p = Math.floor(c.time * r / Math.PI); if (p !== footP) { footP = p; Sound.step(.7); } } }
  }

  /* ---------- saves ---------- */
  const saves = () => store.get('slots', {});
  function thumb() { try { Stage.render(); const c = document.createElement('canvas'); c.width = 288; c.height = 162; const s = Stage.canvas, k = Math.max(288 / s.width, 162 / s.height); c.getContext('2d').drawImage(s, (288 - s.width * k) / 2, (162 - s.height * k) / 2, s.width * k, s.height * k); return c.toDataURL('image/jpeg', .72); } catch (e) { return ''; } }
  let shot = '';
  function saveTo(id, quiet) { const all = saves(); all[id] = { ...vm.save(), name: vm.store.save_name, time: Date.now(), img: page ? shot : thumb() }; const ok = store.set('slots', all); if (!quiet) toast(t(ok ? 'Saved' : 'This browser would not store the save')); return ok; }
  let sv; const saveSoon = () => { clearTimeout(sv); sv = setTimeout(() => { if (playing) { store.set('seen', [...vm.seen]); saveTo('auto', true); } }, 1500); };
  function loadFrom(id) { const s = saves()[id]; if (!s) return; begin(); try { if (!vm.load(s)) { toast(t('That save no longer matches the story')); toTitle(); } } catch (e) { fail(e); } }
  function begin() { close(); Sound.boot(); stopSkip(); setAuto(false); bare(false); clearTimeout(sv); playing = true; shown = null; $('title').hidden = true; if (window.speechSynthesis) speechSynthesis.cancel(); }
  function start(label) { begin(); try { Stage.reset(); vm.start(label || 'start'); quick(); } catch (e) { fail(e); } }
  const newest = () => Object.entries(saves()).sort((a, b) => b[1].time - a[1].time)[0];

  /* ---------- title ---------- */
  function toTitle(fromEnd) {
    gen++; clearTimeout(sv); playing = false; page = null; $('menu').hidden = true; $('say').hidden = true; $('choices').hidden = true; bare(false); Stage.talk(null); if (window.speechSynthesis) speechSynthesis.cancel(); Stage.reset();
    GAME.stage(innerWidth < innerHeight).forEach(l => Stage.cmd(l.split(' ')));
    const n = newest(); $('title').hidden = false; $('title').scrollTop = 0; const nt = n && t(n[1].name || ''); $('title').innerHTML = `<h1>${t(GAME.title)}</h1><p class="sub">${t(fromEnd ? GAME.ending : GAME.subtitle)}</p>${n ? `<button data-do="continue">${t('Continue')}<small>${esc(chapName(whereIs(n[1])))} · ${pc(whereIs(n[1]).all)}</small></button>` : ''}<button data-do="start">${t('Start')}</button><button data-do="chapters">${t('Chapters')}</button><button data-do="load">${t('Load')}</button><button data-do="prefs">${t('Preferences')}</button><button data-do="help">${t('Help')}</button><button data-page="about">${t('About')}</button><button data-do="lang" lang="${pref.lang === 'ar' ? 'en' : 'ar'}">${pref.lang === 'ar' ? 'English' : 'العربية'}</button><p class="foot">${t(GAME.credit)}</p>`; void nt;
  }

  /* ---------- menus ---------- */
  const NAV = [['history', 'History', 1], ['save', 'Save', 1], ['load', 'Load'], ['chapters', 'Chapters'], ['prefs', 'Preferences'], ['help', 'Help'], ['about', 'About']];
  function open(p) { if (!page) { if (playing) shot = thumb(); lastFocus = document.activeElement; } stopSkip(); setAuto(false); page = p; Stage.paused = true; const m = $('menu'); m.hidden = false; m.innerHTML = `<nav aria-label="${t('Menu')}"><button data-do="close">${t('Return')}</button>${NAV.filter(n => playing || !n[2]).map(([k, n]) => `<button data-page="${k}" ${k === p ? 'aria-current="page"' : ''}>${t(n)}</button>`).join('')}<span class="gap"></span>${playing ? `<button data-do="main">${t('Main menu')}</button>` : ''}</nav><div id="page" tabindex="-1">${PAGES[p]()}</div>`; const c = m.querySelector('[aria-current]'); if (c) { c.focus(); c.scrollIntoView({ inline: 'center', block: 'nearest' }); } if (p === 'history') $('page').scrollTop = 1e9; }
  let lastFocus; function close() { if (!page) return; page = null; Stage.paused = false; $('menu').hidden = true; if (playing) { autoAt = performance.now() + 1500; quick(); } if (document.activeElement) document.activeElement.blur(); if (lastFocus && lastFocus.isConnected && kb) lastFocus.focus(); }
  const when = ms => new Date(ms).toLocaleString(pref.lang === 'ar' ? 'ar-EG' : undefined, { dateStyle: 'medium', timeStyle: 'short' });
  function slots(kind) {
    const all = saves(), ids = slotPage === 'auto' ? ['auto', 'quick'] : [1, 2, 3, 4, 5, 6].map(i => (slotPage - 1) * 6 + i);
    return `<h2>${t(kind === 'save' ? 'Save' : 'Load')}</h2><div class="slots">${ids.map(i => { const s = all[i], nm = i === 'auto' ? t('Automatic save') : i === 'quick' ? t('Quick save') : t('Slot') + ' ' + num(i); return `<div class="slot"><button data-${kind}="${i}" ${kind === 'load' && !s || kind === 'save' && i === 'auto' ? 'disabled' : ''}>${s && /^data:image\//.test(s.img) ? `<img alt="" src="${esc(s.img)}">` : `<span class="empty">${s ? '' : t('Empty')}</span>`}<b>${s ? esc(t(s.name || '')) : nm}</b>${s ? pctBar(whereIs(s)) : ''}<small>${s ? nm + ' · ' + esc(when(s.time)) : '&nbsp;'}</small></button>${s ? `<button class="del" data-del="${i}" aria-label="${t('Delete')} ${nm}">${t('Delete')}</button>` : ''}</div>`; }).join('')}</div><div class="pages"><button data-sp="auto" ${slotPage === 'auto' ? 'aria-current="page"' : ''}>${t('Automatic')}</button>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-sp="${n}" ${slotPage === n ? 'aria-current="page"' : ''}>${num(n)}</button>`).join('')}</div>`;
  }
  const seg = (k, opts) => `<div class="seg" role="radiogroup">${opts.map(([v, n]) => `<button role="radio" data-pref="${k}" data-v='${JSON.stringify(v)}' aria-checked="${pref[k] === v}">${t(n)}</button>`).join('')}</div>`, onoff = k => seg(k, [[true, 'On'], [false, 'Off']]);
  const FMT = { size: v => num(Math.round(v * 100)) + '%', spacing: v => num(Math.round(v * 100)) + '%', box: v => num(Math.round(v * 100)) + '%', music: v => num(Math.round(v * 100)) + '%', sound: v => num(Math.round(v * 100)) + '%', cps: v => v >= 200 ? t('Instant') : num(v), auto: v => '×' + num(v) };
  const range = (k, a, b, s) => `<div class="val"><input type="range" id="p-${k}" data-range="${k}" min="${a}" max="${b}" step="${s}" value="${pref[k]}"><output for="p-${k}">${FMT[k](pref[k])}</output></div>`;
  const row = (n, c, h) => `<div class="row"><label ${/id="(p-\w+)"/.test(c) ? `for="${RegExp.$1}"` : ''}>${t(n)}${h ? `<small>${t(h)}</small>` : ''}</label>${c}</div>`;
  const PAGES = {
    history: () => { const s = vm.log.slice(0, vm.cur + 1); return `<h2>${t('History')}</h2><div class="log">${s.map((x, i) => { const c = prog.code[prog.index[x.at]]; if (!c || c.op === 'pause') return ''; const ch = c.who && prog.chars[c.who], tx = nice(plain(t(c.text || c.prompt || ''))), pk = c.op === 'menu' && x.pick !== undefined ? '<p><i>→ ' + esc(nice(t((c.items[x.pick] || {}).text || ''))) + '</i></p>' : ''; return `<button data-roll="${i}" title="${t('Go back to this line')}">${ch && ch.name ? `<b style="color:${esc(ch.color)}">${esc(t(ch.name))}</b>` : ''}<p>${esc(tx)}</p>${pk}</button>`; }).join('')}</div>`; },
    save: () => slots('save'), load: () => slots('load'),
    chapters: () => { const ws = words(), all = ws.total, [a, b] = PACE[pref.lang] || PACE.en; return `<h2>${t('Chapters')}</h2><p>${f(t('%1 words in all, about %2 of reading.'), num(all), span(all / b, all / a))}</p><div class="chaps">${chapters().map((c, i) => { const w = ws.by[i], r = c.says.filter(q => vm.seen.has(q.id)).length / (c.says.length || 1); return `<section class="chap"><button data-label="${c.label}"><b>${esc(t(c.name))}</b><small>${f(t('%1 words'), num(w))} · ${span(w / b, w / a)}</small></button>${bar(r, f(t('%1 read'), pc(r)))}<details><summary>${t('Scenes')}</summary><div class="scenes">${c.scenes.map(([l, n]) => `<button data-label="${l}">${esc(t(n))}</button>`).join('')}</div></details></section>`; }).join('')}</div>`; },
    prefs: () => `<h2>${t('Preferences')}</h2><p id="sample">${esc(nice(t(GAME.sample)))}</p>
      <h3>${t('Reading')}</h3>${row('Language', seg('lang', [['en', 'English'], ['ar', 'العربية']]))}${row('Text size', range('size', .8, 2, .05))}${row('Typeface', seg('font', [['story', 'Storybook'], ['clear', 'Easy to read'], ['system', 'System']]))}${row('Line spacing', range('spacing', .85, 1.6, .05))}${row('Text box', seg('solid', [[false, 'See-through'], [true, 'Solid, high contrast']]))}${row('Text box darkness', range('box', .3, 1, .05))}${row('Text speed', range('cps', 15, 200, 5), 'Characters per second')}${row('Auto-forward wait', range('auto', .4, 3, .1), 'How long Auto waits on each line')}
      <h3>${t('Accessibility')}</h3>${row('Read lines aloud', onoff('speak'), 'Uses a voice installed on your device')}${row('Sound captions', onoff('captions'), 'Describes music and sounds in words')}${row('Camera and background motion', onoff('motion'), 'Off also removes flashes and shaking')}
      <h3>${t('Sound')}</h3>${row('Music', range('music', 0, 1, .05))}${row('Sounds', range('sound', 0, 1, .05))}${row('Mute everything', onoff('mute'))}
      <h3>${t('Progress')}</h3>${row('Show progress while reading', onoff('meter'), 'Chapter name and how much of the book is behind you')}
      <h3>${t('Skipping')}</h3>${row('Skip unread text', onoff('skipUnseen'))}
      <h3>${t('Display')}</h3>${row('Picture quality', seg('quality', [['auto', 'Automatic'], ['high', 'High'], ['low', 'Low']]), 'Low turns off glow and saves battery')}${canFull ? row('Full screen', `<div class="seg"><button data-do="full">${t(isFull() ? 'Leave full screen' : 'Enter full screen')}</button></div>`) : ''}${row('Reset preferences', `<div class="seg"><button data-do="reset">${t('Reset')}</button></div>`)}`,
    help: () => `<h2>${t('Help')}</h2><dl>${[['Click, Space or Enter', 'Next line'], ['Scroll up or Page Up', 'Roll back'], ['Scroll down or Page Down', 'Roll forward again'], ['Swipe on a touch screen', 'Towards the end of the line: back. The other way: forward'], ['Hold Ctrl', 'Skip while held'], ['Tab', 'Turn skipping on or off'], ['A', 'Auto-forward'], ['H or middle click', 'Hide the text and see the picture'], ['F5 and F9', 'Quick save and quick load'], ['L', 'History'], ['V', 'Read lines aloud'], ['F', 'Full screen'], ['Escape or right click', 'Open or close this menu']].map(([a, b]) => `<dt>${t(a)}</dt><dd>${t(b)}</dd>`).join('')}</dl>`,
    about: () => { const n = words().total, [a, b] = PACE[pref.lang] || PACE.en, au = prog.code.reduce((s, c) => { if (c.op !== 'say') return s; const l = plain(t(c.text)).length; return s + l / Math.min(pref.cps, 2000) + .7 + l * .046 * pref.auto; }, 0) / 60; return `<h2>${t('About')}</h2><p>${t(GAME.about[0])}</p><h3>${t('How long it takes')}</h3><p>${f(t('The whole story is %1 words. Reading at an easy pace takes about %2.'), num(n), span(n / b, n / a))} ${f(t('Left on Auto at your present settings, it plays for about %1.'), one(au))} ${t('These are rough estimates; scrolling back, looking at the pictures and stopping to think are not counted.')}</p><table class="lens"><tbody>${chapters().map((c, i) => `<tr><th scope="row">${esc(t(c.name))}</th><td>${f(t('%1 words'), num(words().by[i]))}</td><td>${span(words().by[i] / b, words().by[i] / a)}</td></tr>`).join('')}</tbody></table>${GAME.about.slice(1).map(p => `<p>${t(p)}</p>`).join('')}`; },
  };
  /* ---------- chapters, word counts and progress: all worked out from the script itself ---------- */
  const f = (s, ...v) => s.replace(/%(\d)/g, (_, i) => v[i - 1]), PACE = { en: [180, 250], ar: [130, 180] }; // words a minute, slow and brisk
  const pc = r => new Intl.NumberFormat(pref.lang === 'ar' ? 'ar-EG' : 'en', { style: 'percent' }).format(r >= 1 ? 1 : Math.floor(r * 100) / 100);
  const one = m => { m = Math.max(1, m < 60 ? Math.round(m) : Math.round(m / 5) * 5); const h = Math.floor(m / 60), q = m % 60; return !h ? f(t('%1 min'), num(q)) : q ? f(t('%1 h %2 min'), num(h), num(q)) : f(t('%1 h'), num(h)); };
  const span = (a, b) => { a = one(a); b = one(b); return a === b ? a : a + '–' + b; };
  const bar = (r, label) => `<span class="meter" role="img" aria-label="${esc(label)}"><i style="width:${(r * 100).toFixed(1)}%"></i></span><small class="pct">${esc(label)}</small>`;
  let CH = null; const WC = {};
  function chapters() { // a chapter begins at the label that sets  $ chapter = "..."
    if (CH) return CH; CH = []; let lab = null, c = null;
    prog.code.forEach((k, i) => {
      if (k.op === 'label') lab = k.name; let m;
      if (k.op === 'set' && (m = /^chapter\s*=\s*"(.*)"$/.exec(k.src))) CH.push(c = { name: m[1], label: lab, from: i, says: [], scenes: [] });
      if (!c && k.op === 'say') CH.push(c = { name: GAME.title, label: 'start', from: 0, says: [], scenes: [] });
      if (c && k.op === 'set' && (m = /^save_name\s*=\s*"(.*)"$/.exec(k.src))) { const nx = prog.code.slice(i).find(x => x.op === 'say' || x.op === 'stage' && x.a[0] === 'scene'); if (nx && nx.op === 'stage') c.scenes.push([lab, m[1]]); }
      if (k.op === 'say') c.says.push(k);
    }); return CH;
  }
  const count = s => (plain(s).match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []).length;
  function words() { return WC[pref.lang] = WC[pref.lang] || (() => { let n = 0; const at = {}, by = chapters().map(c => { const a = n; c.says.forEach(k => { at[k.id] = n; n += count(t(k.text)); }); return n - a; }); return { total: n || 1, by, at }; })(); }
  const chapOf = id => { const i = prog.index[id] ?? 0; let n = 0; chapters().forEach((c, k) => { if (i >= c.from) n = k; }); return n; };
  function place(id) { const w = words(); let i = prog.index[id] ?? 0; const k = chapOf(id); while (i > 0 && w.at[prog.code[i].id] === undefined) i--; const n = w.at[(prog.code[i] || {}).id] || 0, base = w.by.slice(0, k).reduce((a, b) => a + b, 0); return { chapter: k, all: n / w.total, part: Math.max(0, n - base) / (w.by[k] || 1) }; }
  const whereIs = s => { const l = s && s.log && s.log[Math.min(s.cur, s.log.length - 1)]; return place(l ? l.at : ''); }, chapName = p => t((chapters()[p.chapter] || {}).name || '');
  const pctBar = p => bar(p.all, chapName(p) + ' · ' + pc(p.all));
  function meter() { if (!playing || !vm.node) return; const p = place(vm.node.id), m = $('meter'), n = f(t('%1 of this chapter, %2 of the book'), pc(p.part), pc(p.all)); m.title = n; m.innerHTML = `<span>${esc(chapName(p))}</span><span class="meter" role="img" aria-label="${esc(n)}"><i style="width:${(p.part * 100).toFixed(1)}%"></i></span><span>${pc(p.all)}</span>`; }
  function quick() { const q = $('quick'), h = [['back', 'Back', !vm.canBack], ['history', 'History'], ['skip', 'Skip', 0, skip], ['auto', 'Auto', 0, auto], ['save', 'Save'], ['qsave', 'Q.Save'], ['qload', 'Q.Load', !saves().quick], ['prefs', 'Prefs'], ['menu', 'Menu']].map(([k, n, off, on]) => `<button data-do="${k}" ${off ? 'disabled' : ''} ${on === undefined ? '' : `aria-pressed="${on}"`}>${t(n)}</button>`).join(''); if (q._h !== h) { const f = document.activeElement && document.activeElement.parentNode === q && document.activeElement.dataset.do; q.innerHTML = q._h = h; if (f) { const b = q.querySelector(`[data-do=${f}]`); b && b.focus(); } } }
  let tt; function toast(s) { const e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 1800); }
  function ask(q, yes) { const d = $('ask'); d.innerHTML = `${esc(q)}<div><button class="no">${t('No')}</button><button class="yes">${t('Yes')}</button></div>`; d.querySelector('.no').onclick = () => d.close(); d.querySelector('.yes').onclick = () => { d.close(); yes(); }; d.showModal(); d.querySelector('.yes').focus(); }
  function apply(save) {
    root.lang = pref.lang; root.dir = pref.lang === 'ar' ? 'rtl' : 'ltr'; root.dataset.font = pref.font; root.style.setProperty('--ts', pref.size); root.style.setProperty('--lh', (pref.lang === 'ar' ? 1.75 : 1.5) * pref.spacing); root.style.setProperty('--box', pref.box); document.body.classList.toggle('solid', pref.solid); document.body.classList.toggle('calm', !pref.motion); document.body.classList.toggle('nometer', !pref.meter); document.title = t(GAME.title);
    fullLabel(); Object.assign(Sound.vol, { music: pref.music, sound: pref.sound, mute: pref.mute }); Sound.level(); Stage.opt.motion = pref.motion; if (Stage.opt.quality !== pref.quality) { Stage.opt.quality = pref.quality; if (Stage.canvas) Stage.size(); } if (save) store.set('prefs', pref);
  }
  function relang() { apply(true); if (playing && raw) { const c = vm.node; full = nice(plain(vm.text(c.text || c.prompt || ''))); const ch = c.who && prog.chars[c.who]; $('who').textContent = ch && ch.name ? t(ch.name) : ''; finish(); meter(); if (c.op === 'menu') [...$('choices').children].forEach(b => b.textContent = nice(vm.text(c.items[+b.dataset.i].text))); quick(); } else toTitle(); }
  const fail = e => { console.error(e); stopSkip(); toast(t('The script stopped')); $('say').hidden = false; $('who').textContent = ''; $('line').textContent = e.message; };

  /* ---------- input ---------- */
  const DO = { back, menu: () => open('history'), history: () => open('history'), skip: () => setSkip(!skip), auto: () => setAuto(!auto), save: () => open('save'), qsave: () => { saveTo('quick'); quick(); }, qload: () => saves().quick && ask(t('Load the quick save? Unsaved progress will be lost.'), () => loadFrom('quick')), prefs: () => open('prefs'), load: () => { const n = newest(); if (n && !(+n[0] > 0) && !Object.keys(saves()).some(k => +k > 0)) slotPage = 'auto'; open('load'); }, chapters: () => open('chapters'), help: () => open('help'), close, start: () => start(), continue: () => { const n = newest(); n && loadFrom(n[0]); }, main: () => ask(t('Return to the main menu? Your place is kept in the automatic save.'), () => { saveTo('auto', true); close(); toTitle(); }), full: fullscreen, lang: () => { pref.lang = pref.lang === 'ar' ? 'en' : 'ar'; relang(); }, reset: () => { const l = pref.lang; Object.assign(pref, DEF, { lang: l }); apply(true); open('prefs'); } };
  /* Full screen. Older Safari uses the webkit names; iPhones and some embedded pages do not have it at all, and then the button is not shown. */
  const canFull = !!(root.requestFullscreen || root.webkitRequestFullscreen) && (document.fullscreenEnabled || document.webkitFullscreenEnabled) !== false && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function fullscreen() {
    const no = () => toast(t('Full screen is not available here')); if (!canFull) return no();
    try { const p = isFull() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (p && p.catch) p.catch(no); } catch (e) { no(); }
  }
  function fullLabel() { const b = $('full'), f = isFull(), s = t(f ? 'Leave full screen' : 'Enter full screen'); b.hidden = !canFull; b.setAttribute('aria-label', s); b.title = s; b.classList.toggle('on', f); const p = document.querySelector('#page [data-do=full]'); if (p) p.textContent = s; }
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, fullLabel);
  $('full').addEventListener('click', () => { if (!kb) $('full').blur(); });
  addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) { if (e.target.closest('#game') && !swiped) next(); return; } const d = b.dataset; Sound.boot(); if (!kb && e.detail) b.blur();
    if (d.i !== undefined) return choose(+d.i); if (d.do) return DO[d.do](); if (d.page) return open(d.page); if (d.label) return playing ? ask(t('Leave this scene and start from the one you chose?'), () => start(d.label)) : start(d.label);
    if (d.sp) { slotPage = d.sp === 'auto' ? 'auto' : +d.sp; return open(page); } if (d.save) { const go = () => { saveTo(d.save); open('save'); }; return saves()[d.save] ? ask(t('Replace this save?'), go) : go(); } if (d.load) return playing ? ask(t('Load this save? Unsaved progress will be lost.'), () => loadFrom(d.load)) : loadFrom(d.load);
    if (d.del) return ask(t('Delete this save?'), () => { const a = saves(); delete a[d.del]; store.set('slots', a); open(page); }); if (d.roll !== undefined) { const i = +d.roll; close(); while (vm.cur > i && vm.canBack) { vm.cur--; } vm.restore('back'); quick(); return; }
    if (d.pref) { pref[d.pref] = JSON.parse(d.v); const y = $('page').scrollTop; if (d.pref === 'lang') { const pl = playing; relang(); if (!pl) { /* title was rebuilt behind the menu */ } } else apply(true); open('prefs'); $('page').scrollTop = y; const q = $('page').querySelector(`[data-pref="${d.pref}"][aria-checked=true]`); q && q.focus({ preventScroll: true }); }
  });
  addEventListener('input', e => { const k = e.target.dataset.range; if (!k) return; pref[k] = +e.target.value; e.target.closest('.val').querySelector('output').textContent = FMT[k](pref[k]); apply(true); });
  let wheelAt = 0; addEventListener('wheel', e => { if (!playing || page || e.ctrlKey || $('ask').open) return; const l = $('line'); if (e.target.closest('#choices,#line')) { const q = e.target.closest('#choices,#line'); if (q.scrollHeight > q.clientHeight + 4) return; } void l; const n = performance.now(); if (n - wheelAt < 110 || Math.abs(e.deltaY) < 4) return; wheelAt = n; e.deltaY < 0 ? back() : vm.canForward && forward(); }, { passive: true });
  let sx = 0, sy = 0, swiped = false; addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiped = false; }, { passive: true }); addEventListener('touchend', e => { if (!playing || page) return; const q = e.changedTouches[0], dx = (q.clientX - sx) * (root.dir === 'rtl' ? -1 : 1), dy = q.clientY - sy; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) { swiped = true; dx > 0 ? back() : vm.canForward && forward(); setTimeout(() => swiped = false, 350); } }, { passive: true });
  $('game').addEventListener('click', () => {}); // iPhones only send clicks for taps on something that listens itself
  document.addEventListener('visibilitychange', () => Sound.sleep(document.hidden)); // no music from a pocket
  addEventListener('contextmenu', e => { if ($('ask').open) return; if (playing || page) { e.preventDefault(); page ? close() : open('save'); } }); addEventListener('auxclick', e => { if (e.button === 1 && playing && !page) { e.preventDefault(); bare(!bareUI); } }); addEventListener('pointerdown', () => { kb = false; }, true);
  let ctrl = false; addEventListener('keydown', e => {
    if ($('ask').open) return; kb = true; const k = e.key, inp = e.target.matches('input'), btn = e.target.closest('button'); if (k === 'Escape') { e.preventDefault(); return page ? close() : playing && open('save'); }
    if (page && ['ArrowDown', 'ArrowUp'].includes(k) && !inp) { const B = [...$('menu').querySelectorAll('button:not(:disabled),input')], i = B.indexOf(document.activeElement); const n = B[Math.max(0, Math.min(B.length - 1, i + (k === 'ArrowDown' ? 1 : -1)))]; if (n) { e.preventDefault(); n.focus(); } return; }
    if (!playing) { if (!page && ['ArrowDown', 'ArrowUp'].includes(k)) { const B = [...$('title').querySelectorAll('button')], i = B.indexOf(document.activeElement); e.preventDefault(); B[(i + (k === 'ArrowDown' ? 1 : B.length - 1) + B.length) % B.length].focus(); } return; } if (page) return;
    if (k === 'Control' && !e.repeat) { ctrl = true; return setSkip(true); } if (e.ctrlKey || e.metaKey || e.altKey) return; const ch = $('choices'), C = ch.hidden ? [] : [...ch.children];
    if (C.length) { if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); const i = C.indexOf(document.activeElement); return C[(i + (k === 'ArrowDown' ? 1 : C.length - 1 + (i < 0)) + C.length) % C.length].focus(); } if (/^[1-9]$/.test(k) && C[k - 1]) return choose(+C[k - 1].dataset.i); }
    if ((k === ' ' || k === 'Enter') && !btn) { e.preventDefault(); if (!e.repeat) next(); return; } if ((k === ' ' || k === 'Enter') && btn) return; const M = { PageUp: back, PageDown: () => vm.canForward && forward(), Tab: () => setSkip(!skip), a: DO.auto, h: () => bare(!bareUI), l: DO.history, f: fullscreen, v: () => { pref.speak = !pref.speak; apply(true); toast(t(pref.speak ? 'Reading aloud is on' : 'Reading aloud is off')); if (pref.speak) speak(full); }, F5: DO.qsave, F9: DO.qload }[k.length === 1 ? k.toLowerCase() : k];
    if (k === 'Tab' && (e.shiftKey || btn || C.length)) return; if (M) { e.preventDefault(); M(); }
  }); addEventListener('keyup', e => { if (e.key === 'Control' && ctrl) { ctrl = false; stopSkip(); } }); addEventListener('blur', () => { if (ctrl) { ctrl = false; stopSkip(); } });
  addEventListener('visibilitychange', () => { if (document.hidden && playing) { saveTo('auto', true); store.set('seen', [...vm.seen]); } });

  /* ---------- boot ---------- */
  async function boot() {
    const say = s => { const b = $('boot'); if (b) b.textContent = s; };
    if (!window.THREE) return say('The 3D library did not load. Check the connection and reload.');
    const get = async (u, j) => { const r = await fetch(u); if (!r.ok) throw Error(u + ': ' + r.status); return j ? r.json() : r.text(); };
    try { const tl = Object.entries(GAME.tl || {}), [lp, ...r] = await Promise.all([get('game/audio/loops.json', 1).catch(() => ({})), ...GAME.scripts.map(s => get('game/' + s + '.rpy')), ...tl.map(([, u]) => get(u).catch(() => ''))]); prog = RPY.parse(GAME.scripts.map((s, i) => [s + '.rpy', r[i]])); tl.forEach(([k], i) => L[k] = readTL(r[GAME.scripts.length + i])); Sound.loops = lp; } catch (e) { return say(location.protocol === 'file:' ? 'Open start.bat to play: a browser cannot read the script from a plain file.' : 'The story did not load. ' + e.message); }
    vm = new RPY.VM(prog, host); vm.tr = t; vm.seen = new Set(store.get('seen', [])); Object.assign(Stage.hooks, { transition, capture, audio, place: Sound.place, window: v => { $('say').hidden = v === 'hide'; } }); Stage.opt.quality = pref.quality; apply();
    try { await Promise.race([GAME.font ? document.fonts.load(...GAME.font) : 0, new Promise(r => setTimeout(r, 1500))]); Stage.init($('stage')); } catch (e) { return say('This browser could not start 3D graphics (WebGL), which the game needs.'); }
    const go = d => { toTitle(); Stage.start(); requestAnimationFrame(tick); if (d && d.save && d.save.log) { begin(); vm.load(d.save); } }; const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) { hot.snapshot(() => playing ? { save: vm.save() } : {}); hot.ready ? hot.ready(go) : go(hot.data || {}); } else go();
    window.VN = { vm, prog, next, back, start, open, close, pref, apply, relang, L, chapters, whereIs, words };
  }
  addEventListener('click', () => Sound.boot(), { once: true }); addEventListener('keydown', () => Sound.boot(), { once: true }); boot();
})();
