/* turnaround.js: a 2D character you can see from any angle.
 *
 * Every body part is a chain of elliptical rings hung on a 3D skeleton. Only the
 * silhouette of each ring is ever computed (closed form, no mesh), and the result
 * is painted as flat 2D shapes on a canvas.
 *
 *   const hero = new Turnaround.Character({ hair: '#ff4f7b', outer: 'coat' });
 *   hero.play('run');  hero.face(90);          // degrees, 0 = towards the camera
 *   hero.update(dt);   hero.draw(ctx, x, y, scale);
 *
 * This copy adds 1840s costume (gown, mantle, frock coat, hats, stick), hand targets, tears and
 * acting poses for the White Nights visual novel. New code is marked WN.
 *
 * Space: x right, y up, z towards the camera. Feet at y = 0, about 725 units tall.
 */
(function (root) {
  'use strict';
  const { sin, cos, atan2, asin, hypot, sqrt, PI, min, max, abs, floor, round, pow, exp } = Math;
  const TAU = PI * 2, RAD = PI / 180;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const wrap = a => a - TAU * floor((a + PI) / TAU);

  /* ---------- colour ---------- */
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const hex = c => '#' + c.map(v => clamp(round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return hex(a.map((v, i) => lerp(v, b[i], t))); };
  const mul = (a, b) => { a = rgb(a); b = rgb(b); return hex(a.map((v, i) => v * b[i] / 255)); };
  const lum = h => { const c = rgb(h); return (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255; };
  // base, shadow, light, line. Dark cloth gets a lifted light tone so its form still reads.
  const tones = (c, sh = '#a58fc4') => {
    const d = lum(c) < .22;
    return { b: c, s: d ? mix(mul(c, '#8a80b0'), '#07060f', .25) : mul(c, sh), l: d ? mix(c, '#aab6ff', .4) : mix(c, '#ffffff', .35), k: mix(mul(mul(c, sh), sh), '#140c1c', .62) };
  };

  /* ---------- 3x4 matrices, column order X Y Z T ---------- */
  function setRot(m, rx, ry, rz) { // Rz * Rx * Ry
    const sx = sin(rx), cx = cos(rx), sy = sin(ry), cy = cos(ry), sz = sin(rz), cz = cos(rz);
    const col = (o, x, y, z) => { const y1 = cx * y - sx * z, z1 = sx * y + cx * z; m[o] = cz * x - sz * y1; m[o + 1] = sz * x + cz * y1; m[o + 2] = z1; };
    col(0, cy, 0, -sy); col(3, 0, 1, 0); col(6, sy, 0, cy);
  }
  function mulInto(o, a, b) {
    for (let c = 0; c < 4; c++) {
      const x = b[c * 3], y = b[c * 3 + 1], z = b[c * 3 + 2], t = c === 3 ? 1 : 0;
      for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * x + a[3 + r] * y + a[6 + r] * z + a[9 + r] * t;
    }
  }

  /* ---------- bones ---------- */
  const PELVIS = 0, SPINE = 1, CHEST = 2, NECK = 3, HEAD = 4, ARM = 5, FORE = 7, HAND = 9, THIGH = 11, SHIN = 13, FOOT = 15, NB = 17;
  const PARENT = [-1, 0, 1, 2, 3, 2, 2, 5, 6, 7, 8, 0, 0, 11, 12, 13, 14];

  /* ---------- body tables: y, half width, front depth, back depth ---------- */
  const TORSO_F = [[626, 10, 9, 10], [600, 10.2, 9, 10.5], [586, 11, 9, 11], [577, 13.5, 9, 12], [569, 20, 10, 13], [562, 30, 11, 14], [554, 38, 13, 16], [545, 40, 16, 18], [532, 38.5, 21, 20], [518, 37.5, 27, 20], [505, 36.5, 29.5, 19], [492, 34, 25, 18], [478, 31, 18.5, 16], [460, 28, 15.5, 13.5], [445, 26.8, 14, 12.5], [430, 29, 14.5, 14], [412, 36.5, 16, 20], [395, 42.5, 17, 27], [378, 44, 16.5, 28], [364, 38, 14, 22], [352, 22, 9, 12]];
  const TORSO_M = [[626, 15.5, 12, 14], [600, 16, 12, 15], [586, 18, 12, 16], [577, 23, 13, 17], [569, 33, 14, 18], [562, 46.0, 15, 19], [554, 53.5, 18, 21], [545, 55.6, 22, 23], [532, 54.6, 25, 24], [518, 53.0, 26, 24], [505, 50.8, 25.5, 23], [492, 48.2, 23.5, 22], [478, 41.5, 21, 19.5], [460, 38, 19, 17], [445, 36, 18, 16], [430, 35.5, 17.5, 17], [412, 37, 17.5, 20], [395, 38.5, 17.5, 24], [378, 38.5, 17, 25], [364, 34, 15, 20], [352, 21, 10, 12]];
  const LEG = [[395, 12, 9, 10], [385, 16.5, 15, 18], [370, 21, 20, 23.5], [350, 23.6, 22, 23.5], [325, 24, 21.8, 22], [290, 21.5, 19.8, 19.5], [255, 17.6, 17, 16.5], [225, 14.6, 15, 14], [205, 13.6, 15, 12.8], [188, 13, 13, 14], [165, 14.6, 11.5, 19], [140, 14, 10.5, 18.4], [110, 11, 9.4, 13.5], [80, 8.6, 8.2, 9.8], [55, 7.6, 7.8, 8.8], [36, 8.4, 8.6, 9.6], [26, 8.6, 9, 10]];
  const ARMT = [[11, 3], [9, 7], [4, 10.4], [-4, 12.2], [-15, 12.2], [-30, 10.8], [-50, 9.4], [-68, 8.5], [-80, 8.5], [-92, 9], [-108, 8.4], [-125, 7.1], [-140, 6.1], [-151, 5.7]];
  // head space: 0 = chin, 105 = crown. y, half width, z front, z back, nose, cheek corrective
  const HEADT = [[105, 2, 3, 3, 0, 0], [102, 14, 14, 16, 0, 0], [95, 26, 27, 31, 0, 0], [85, 36, 36, 43, 0, 0], [75, 40.5, 40, 49, 0, 0], [65, 41.8, 40.5, 51, 0, 0], [57, 41.7, 38.6, 50, 0, -.6], [50, 41.2, 36.4, 47, 0, -1.8], [44, 40.4, 35.6, 43, 1, -1.6], [38, 39, 35.8, 38, 3.2, .4], [32, 36.8, 36, 30, 4.4, 2], [28.5, 35, 36, 25, 6.6, 2.4], [25.5, 33, 35.6, 20, 4.6, 2.2], [23, 31.2, 35.4, 14, 2.2, 1.8], [20, 28.8, 35.6, 8, 1.6, 1.2], [17.5, 26.6, 35.6, 4, 2, .7], [15, 24.2, 35.2, 0, .6, .3], [12.5, 21.6, 34.8, -4, 1.4, 0], [9.5, 18, 34, -8, .4, 0], [6, 13.4, 33.6, -13, 1, 0], [3, 9, 32.4, -17, .8, 0], [0.8, 4.6, 29, -21, 0, 0], [0, 1.5, 26, -23, 0, 0]];
  const SHELL = [[117, 1, 1, 1], [115.5, 13, 14, 18], [110.5, 26, 27, 35], [100, 38.5, 39, 49], [86, 46.5, 46, 58], [68, 49, 47, 61], [50, 47.5, 44, 58], [36, 44.5, 40, 52], [24, 41, 34, 44], [14, 37, 28, 36]];
  const SKIRTT = [[556, 38, 13, 16]]; // coat upper rows are taken from the torso

  function resample(T, sub) { // Catmull-Rom through the table rows
    const out = [], n = T.length;
    for (let i = 0; i < n - 1; i++) {
      const a = T[max(0, i - 1)], b = T[i], c = T[i + 1], d = T[min(n - 1, i + 2)];
      for (let k = 0; k < sub; k++) {
        const t = k / sub, t2 = t * t, t3 = t2 * t;
        out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    out.push(T[n - 1].slice()); return out;
  }
  function sample(T, y) { // rows ordered by falling y
    if (y >= T[0][0]) return T[0]; const n = T.length; if (y <= T[n - 1][0]) return T[n - 1];
    let i = 0; while (T[i + 1][0] > y) i++;
    const t = (T[i][0] - y) / (T[i][0] - T[i + 1][0]); return T[i].map((v, j) => lerp(v, T[i + 1][j], t));
  }

  /* ---------- the ring chain ---------- */
  class Chain {
    constructor(n) {
      this.n = n; const F = k => new Float32Array(n * k);
      this.y = F(1); this.rest = F(3); this.A = new Uint8Array(n); this.B = new Uint8Array(n); this.w = F(1);
      this.a = F(1); this.f = F(1); this.b = F(1);
      this.C = F(3); this.X = F(3); this.Z = F(3); this.p = F(2); this.mid = F(1); this.brk = 0; this.joint = 0;
    }
    at(y) { let b = 0, d = 1e9; for (let i = 0; i < this.n; i++) { const e = abs(this.y[i] - y); if (e < d) { d = e; b = i; } } return b; }
    pose(V, bind) { // linear blend skinning of ring frames
      const { n, rest, A, B, w, C, X, Z, p, mid } = this;
      for (let i = 0; i < n; i++) {
        const j = i * 3, k = w[i], u = 1 - k, ma = V[A[i]], mb = V[B[i]], oa = bind[A[i]], ob = bind[B[i]];
        const x = rest[j], y = rest[j + 1], z = rest[j + 2];
        const ax = x - oa[0], ay = y - oa[1], az = z - oa[2], bx = x - ob[0], by = y - ob[1], bz = z - ob[2];
        for (let r = 0; r < 3; r++) {
          C[j + r] = u * (ma[r] * ax + ma[3 + r] * ay + ma[6 + r] * az + ma[9 + r]) + k * (mb[r] * bx + mb[3 + r] * by + mb[6 + r] * bz + mb[9 + r]);
          X[j + r] = u * ma[r] + k * mb[r]; Z[j + r] = u * ma[6 + r] + k * mb[6 + r];
        }
        const lx = 1 / hypot(X[j], X[j + 1], X[j + 2]), lz = 1 / hypot(Z[j], Z[j + 1], Z[j + 2]);
        for (let r = 0; r < 3; r++) { X[j + r] *= lx; Z[j + r] *= lz; }
      }
      this.frame();
    }
    frame() { // screen-space normal of the centre line, and the azimuth that faces the camera
      const { n, C, X, Z, p, mid } = this; let px = 1, py = 0; const J = this.joint, d = (a, b) => [C[b * 3] - C[a * 3], C[b * 3 + 1] - C[a * 3 + 1]];
      this.brk = 0; if (J) { const u = d(0, J), v = d(J, n - 1), l = hypot(...u) * hypot(...v); if (u[0] * v[0] + u[1] * v[1] < l * -.1) this.brk = J; } // folded: treat as two tubes
      const k = this.brk;
      for (let i = 0; i < n; i++) {
        const a = max(k && i >= k ? k : 0, i - 1) * 3, b = min(k && i < k ? k : n - 1, i + 1) * 3, tx = C[b] - C[a], ty = C[b + 1] - C[a + 1], l = hypot(tx, ty), l3 = hypot(tx, ty, C[b + 2] - C[a + 2]);
        if (l > l3 * .12) { px = -ty / l; py = tx / l; }
        p[i * 2] = px; p[i * 2 + 1] = py; mid[i] = atan2(X[i * 3 + 2], Z[i * 3 + 2]);
      }
    }
  }

  /* silhouette azimuths of ring i, grown by o: the support function of two half ellipses */
  let sL = 0, sR = 0, ox = 0, oy = 0;
  function span(c, i, o) {
    const j = i * 3, px = c.p[i * 2], py = c.p[i * 2 + 1], X = c.X, Z = c.Z;
    const u = (px * X[j] + py * X[j + 1]) * (c.a[i] + o), v = px * Z[j] + py * Z[j + 1], m = c.mid[i];
    const f = c.f[i] + o, b = c.b[i] + o;
    sR = m + pos(atan2(u, v * (v > 0 ? f : b)) - m); sL = m - pos(m - atan2(-u, -v * (v > 0 ? b : f)));
  }
  const pos = a => a - TAU * floor(a / TAU);
  function pt(c, i, o, phi) {
    const j = i * 3, s = sin(phi) * (c.a[i] + o), k = cos(phi), t = k * ((k > 0 ? c.f[i] : c.b[i]) + o);
    ox = c.C[j] + c.X[j] * s + c.Z[j] * t; oy = -(c.C[j + 1] + c.X[j + 1] * s + c.Z[j + 1] * t);
  }

  function ptY(c, y, o, phi) {
    let i = 0; while (i < c.n - 2 && c.y[i + 1] > y) i++; const t = clamp((c.y[i] - y) / (c.y[i] - c.y[i + 1]), 0, 1);
    pt(c, i, o, phi); const x = ox, q = oy; pt(c, i + 1, o, phi); ox = lerp(x, ox, t); oy = lerp(q, oy, t);
  }

  /* ---------- hair ---------- */
  const shell = (phi, y, o, vol) => {
    const r = sample(SHELL, y), k = y < 60 ? vol : lerp(1, vol, .6), c = cos(phi);
    return [sin(phi) * (r[1] * k + o), y, c * ((c > 0 ? r[2] : r[3]) * k + o)];
  };
  function lock(grp, p0, y0, p1, y1, W, opt = {}) {
    const n = opt.n || 8, L = { grp, n, p: new Float32Array(n * 3), w: new Float32Array(n), phi: (p0 * .35 + p1 * .65) * RAD, dyn: opt.dyn || 99, round: opt.round || 0, tip: opt.tip || 0, lite: opt.lite || 0, s: null };
    const o0 = opt.o0 ?? 1, o1 = opt.o1 ?? 2, vol = opt.vol || 1, sharp = opt.sharp || .75;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), q = opt.pts;
      let P;
      if (q) { const f = t * (q.length - 1), a = min(q.length - 2, floor(f)), g = v => q[clamp(v, 0, q.length - 1)], u = f - a, A = g(a - 1), B = g(a), C = g(a + 1), D = g(a + 2); P = [0, 1, 2].map(j => .5 * (2 * B[j] + (C[j] - A[j]) * u + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * u * u + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * u * u * u)); }
      else { const e = opt.lin ? t : 1 - cos(t * PI / 2); P = shell(lerp(p0, p1, pow(t, opt.bend || .8)) * RAD, y0 + (y1 - y0) * e, lerp(o0, o1, t * t), vol); if (opt.wave) { const u = opt.wave * t * sin(t * 7.5 + opt.seed), a = lerp(p0, p1, t) * RAD; P[0] += cos(a) * u + sin(a) * u * .6; P[2] += -sin(a) * u + cos(a) * u * .6; } }
      L.p.set(P, i * 3);
      L.w[i] = W * (opt.fat ? pow(sin(PI * clamp(.12 + t * .88, 0, 1)), .55) * (t > .985 ? 0 : 1) : min(1, .32 + t * 2.6) * pow(1 - t, sharp) * 1.25);
    }
    L.w[n - 1] = 0; return L;
  }
  const BANGS = {
    swept: () => [[68, 76, 26, 13], [-70, -78, 24, 13], [54, 64, 40, 14], [-54, -66, 36, 15], [34, 41, 50, 14], [-34, -44, 45, 16], [18, 22, 55, 13], [-16, -27, 50, 16], [3, -8, 47, 14]],
    blunt: () => [[66, 72, 28, 13], [-66, -72, 28, 13], [46, 47, 53, 14], [-46, -47, 53, 14], [30, 31, 54, 14], [-30, -31, 54, 14], [15, 15.5, 53.5, 14], [-15, -15.5, 53.5, 14], [0, 0, 53, 14]].map(a => (a[4] = a[2] > 40 ? .42 : .7, a)),
    parted: () => [[18, 68, 22, 15], [-16, -68, 22, 15], [12, 60, 34, 16], [-10, -60, 34, 16], [7, 50, 46, 15], [-6, -50, 46, 15], [4, 36, 58, 10], [-3, -35, 58, 10]],
    spiky: () => [[64, 70, 34, 14], [-64, -72, 34, 14], [48, 58, 44, 16], [-48, -60, 42, 16], [30, 38, 46, 15], [-30, -20, 52, 16], [14, 26, 50, 13], [-12, 2, 44, 16], [2, 14, 60, 10]],
  };
  function buildHair(c) {
    const L = [], vol = c.volume, add = (...a) => L.push(lock(...a));
    const len = c.length, st = c.style;
    // flow from the crown around the back
    const R = [];
    for (let k = 0; k < 13; k++) R.push(90 + k * 15);
    const J = k => sin(k * 12.9898) * .5 + sin(k * 4.1) * .5;
    if (st === 'long') {
      R.forEach((p, k) => add('back', p, 113, p + J(k) * 3, lerp(-30, -185, len) + J(k + 3) * 46 - 26 * cos((p - 180) * RAD), 16.5, { n: 12, dyn: 4, vol: vol * 1.02, o1: 13 + J(k) * 9, bend: .35, sharp: .5, wave: 5 + J(k + 7) * 3, seed: k * 1.7, tip: k === 1 || k === 11 ? 1 : 0, lite: k % 3 === 1 }));
      for (const s of [1, -1]) add('side', 68 * s, 104, 80 * s, lerp(-6, -112, len), 10, { n: 11, dyn: 4, vol, o1: 2, bend: .4, tip: 1, wave: 5, seed: s * 1.2 });
    } else if (st === 'bob') {
      R.forEach((p, k) => add('back', p, 113, p + J(k) * 2, lerp(12, -26, len) + J(k) * 3, 17, { n: 9, dyn: 6, vol: vol * 1.06, o1: 8, bend: .35, sharp: .42 }));
      for (const s of [1, -1]) { add('side', 74 * s, 104, 90 * s, lerp(4, -34, len), 15, { n: 9, dyn: 6, vol: vol * 1.04, o1: 5, bend: .4, sharp: .5 }); add('side', 66 * s, 104, 78 * s, lerp(14, -22, len), 11, { n: 8, dyn: 6, vol, o1: 3, bend: .4, tip: 1 }); }
    } else if (st === 'wolf') {
      R.forEach((p, k) => { add('back', p, 113, p + J(k) * 8, lerp(14, -40, len) + J(k) * 12, 15, { n: 8, dyn: 5, vol: vol * 1.04, o1: 9 + J(k) * 6, bend: .4 }); if (k % 2) add('back', p, 108, p + J(k + 5) * 14, 52 + J(k) * 10, 15, { n: 7, vol: vol * 1.08, o1: 13, bend: .5 }); });
      for (const s of [1, -1]) { add('side', 74 * s, 100, 88 * s, 22, 14, { n: 8, vol: vol * 1.04, o1: 9 }); add('side', 66 * s, 104, 80 * s, 4, 10, { n: 8, dyn: 5, vol, o1: 4, tip: 1 }); }
    } else if (st === 'short') {
      R.forEach((p, k) => { add('back', p, 113, p + J(k) * 8, 22 + J(k) * 6, 15, { n: 7, vol, o1: 3, bend: .4 }); add('back', p + 7, 113, p + 7 + J(k + 5) * 16, 60 + J(k) * 12, 15, { n: 7, vol: vol * 1.1, o1: 12, bend: .5 }); });
      for (const s of [1, -1]) { add('side', 72 * s, 102, 84 * s, 36, 13, { n: 7, vol, o1: 4 }); add('side', 88 * s, 104, 98 * s, 56, 14, { n: 7, vol: vol * 1.06, o1: 10 }); }
    } else { // pony, twin: hair pulled tight to the tie
      const tie = st === 'pony' ? null : 1;
      R.forEach((p, k) => add('back', p, 113, p, 16, 13, { n: 7, vol, o1: 0, bend: .3, sharp: .3 }));
      for (const s of [1, -1]) add('side', 68 * s, 104, 80 * s, lerp(4, -46, len), 8.5, { n: 9, dyn: 5, vol, o1: 1, bend: .4, tip: 1 });
      const d = lerp(.55, 1.25, len);
      if (!tie) for (let k = 0; k < 5; k++) {
        const s = (k - 2) * 1.0, e = 1 - abs(s) * .09;
        add('tail', 180, 0, 180, 0, 13 - abs(s), { n: 11, dyn: 2, round: 1, fat: 1, pts: [[0, 88, -48], [s * 5, 104, -64], [s * 11, 98, -88], [s * 13, 62 * 1, -102 - s], [s * 14, 88 - 100 * d * e, -103 + s * 3], [s * 11, 88 - 165 * d * e, -96], [s * 5, 88 - 225 * d * e, -84 + s * 3]] });
      } else for (const m of [1, -1]) for (let k = 0; k < 3; k++) {
        const s = k - 1, e = 1 - abs(s) * .1;
        add('twin' + (m > 0 ? 'L' : 'R'), 100 * m, 0, 100 * m, 0, 13 - abs(s) * 2, { n: 11, dyn: 2, round: 1, fat: 1, pts: [[40 * m, 86, -22], [(57 + s * 3) * m, 96, -26 + s * 5], [(74 + s * 6) * m, 82, -28 + s * 9], [(82 + s * 8) * m, 40, -30 + s * 10], [(80 + s * 9) * m, 88 - 120 * d * e, -30 + s * 11], [(74 + s * 7) * m, 88 - 185 * d * e, -28 + s * 8], [(66 + s * 4) * m, 88 - 245 * d * e, -26 + s * 4]] });
      }
    }
    BANGS[c.bangs]().forEach(b => add('bang', b[0], 112, b[1], b[2], b[3], { n: 8, vol: 1, o0: 1.5, o1: 3.5, bend: .5, sharp: b[4] || .62 }));
    return L;
  }

  /* ---------- poses: every animation writes the same flat vector, so any two can be blended ---------- */
  const K = {}; let NK = 0;
  for (const k of 'px py air pel_x pel_y pel_z spi_x spi_y spi_z che_x che_y che_z nec_x nec_y nec_z hea_x hea_y hea_z arm0_s arm0_a arm0_t arm1_s arm1_a arm1_t elb0 elb1 han0 han1 leg0_s leg0_a leg0_t leg1_s leg1_a leg1_t kne0 kne1 ank0 ank1 ik0 ik1 curl0 curl1 wind seat'.split(' ')) K[k] = NK++;
  const P = (o, v) => { for (const k in v) o[K[k]] = v[k]; };
  const ANIM = {
    idle(o, t) {
      const b = sin(t * 1.9), s = sin(t * .8);
      P(o, { px: -7 + s, pel_z: -.085, pel_y: .1, spi_z: .06, spi_x: -.03 + b * .008, che_z: .075, che_x: -.05 - b * .018, nec_z: -.02, hea_z: -.055 + s * .015, hea_x: .03 + b * .01, hea_y: -.06, arm0_s: -.02 + b * .02, arm0_a: .2, elb0: .28, arm1_a: .5, elb1: 1.2, ik1: 1, leg1_a: .035, leg1_t: .1, leg0_a: .17, leg0_s: .16, leg0_t: .35, kne0: .3, kne1: 0, curl0: .4, curl1: .5, wind: .1 });
    },
    walk(o, t) {
      const p = t * 5.6;
      for (const i of [0, 1]) { const h = p + i * PI, s = i ? -1 : 1, q = sin(h), c = cos(h);
        P(o, { ['leg' + i + '_s']: .4 * q + .04, ['leg' + i + '_a']: -.045, ['kne' + i]: .08 + .85 * pow(max(0, cos(h + .25)), 1.6), ['ank' + i]: .32 * max(0, -sin(h - .5)) * (c < .3 ? 1 : .4) - .12 * max(0, q), ['arm' + i + '_s']: -.38 * q, ['arm' + i + '_a']: .15, ['elb' + i]: .32 - .18 * q, ['curl' + i]: .4 }); }
      P(o, { px: -4 * cos(p), pel_y: -.14 * sin(p), pel_z: .085 * cos(p), spi_z: -.06 * cos(p), che_y: .2 * sin(p), che_z: -.035 * cos(p), che_x: -.02, hea_y: -.06 * sin(p), wind: .45 });
    },
    run(o, t) {
      const p = t * 9.6;
      for (const i of [0, 1]) { const h = p + i * PI, q = sin(h);
        P(o, { ['leg' + i + '_s']: .82 * q + .2, ['leg' + i + '_a']: 0, ['kne' + i]: .3 + 1.45 * pow(max(0, cos(h + .45)), 1.2) + .2 * max(0, -q), ['ank' + i]: .55 * max(0, -q), ['arm' + i + '_s']: -.85 * q - .1, ['arm' + i + '_a']: .2, ['elb' + i]: 1.65 - .35 * q, ['curl' + i]: 1.15 }); }
      P(o, { air: 9 + 9 * cos(2 * p + .6), pel_x: .12, pel_y: -.16 * sin(p), pel_z: .04 * cos(p), spi_x: .09, che_x: .1, che_y: .34 * sin(p), nec_x: -.1, hea_x: -.13, hea_y: -.12 * sin(p), wind: 1 });
    },
    guard(o, t) {
      const b = sin(t * 5), c = sin(t * 2.5);
      P(o, { px: c * 3, pel_y: -.5, pel_x: .06, spi_x: .1, spi_y: .1, che_y: .12, che_x: .08 + b * .015, hea_y: .28, hea_x: -.08, arm0_s: .75 + b * .03, arm0_a: .16, elb0: 1.95, arm1_s: .35 - b * .03, arm1_a: .3, elb1: 2.2, curl0: 1.3, curl1: 1.3, leg0_s: .42, leg0_a: .22, leg0_t: .1, kne0: .62 + b * .04, leg1_s: -.2, leg1_a: .26, leg1_t: .5, kne1: .55 + b * .04, wind: .25 });
    },
    dance(o, t) {
      const p = t * 4.6, q = sin(p), c = cos(p), h = sin(p * .5), k = cos(p * .5);
      P(o, { px: 13 * q, pel_z: .17 * q, pel_y: .22 * h, spi_z: -.15 * q, che_z: -.1 * q, che_y: -.2 * h, che_x: -.05, nec_z: .05 * q, hea_z: .1 * q, hea_y: .1 * h, leg0_a: .13 - .1 * q, leg1_a: .13 + .1 * q, leg0_t: .3, leg1_t: .3, leg0_s: .12, leg1_s: .12, kne0: .22 + .24 * max(0, q) + .06 * c * c, kne1: .22 + .24 * max(0, -q) + .06 * c * c, arm0_a: 1.5 + .9 * h, arm0_s: .35, elb0: 1.1 + .4 * c, arm1_a: 1.5 - .9 * h, arm1_s: .35, elb1: 1.1 - .4 * c, curl0: .35, curl1: .35, wind: .3 });
    },
    victory(o, t) {
      const b = sin(t * 2.2);
      P(o, { px: 6, pel_z: .08, pel_y: -.25, spi_z: -.06, che_z: -.07, che_x: -.08 - b * .015, che_y: .08, hea_z: .1, hea_y: .15, hea_x: -.02, arm0_a: 2.45 + b * .03, arm0_s: .1, elb0: .35, curl0: 1.3, ik1: 1, arm1_a: .5, elb1: 1.2, curl1: .5, leg0_a: .05, leg1_a: .19, leg1_s: .1, leg1_t: .3, kne1: .22, wind: .3 });
    },
  };
  const sit = o => { o[K.px] = 0; o[K.air] = 0; o[K.pel_x] = o[K.pel_y] = o[K.pel_z] = 0; P(o, { leg0_s: 1.5, leg1_s: 1.46, leg0_a: .05, leg1_a: .05, leg0_t: .06, leg1_t: .06, kne0: 1.52, kne1: 1.4, ank0: 0, ank1: 0, wind: .04, seat: 1 }); }; // the same upper body, on a seat .43 m high
  const HANDS = {}; // WN: wrist targets in pelvis space, per animation: [left, right]
  const EXPR = { // eyes open, right eye, brow lift, brow slope, smile, mouth open, mouth width, smirk
    cool: [.82, 1, 0, .16, .22, 0, .85, .55], smile: [.92, 1, 1.5, -.05, .8, .32, 1.05, 0], fierce: [.86, 1, -2.4, .5, -.45, .22, .9, 0],
    wink: [.95, .04, 1.5, .02, .8, .25, .95, .4], calm: [.9, 1, .5, .02, .08, 0, .75, 0], surprised: [1.12, 1, 4, -.1, -.1, .55, .55, 0],
    // WN
    sad: [.72, 1, 1.6, -.55, -.5, 0, .7, 0], cry: [.26, 1, 2, -.8, -.8, .12, .8, 0], shy: [.7, 1, 2, -.3, .4, 0, .6, 0], worry: [1, 1, 2.5, -.55, -.35, .08, .6, 0],
    joy: [1.04, 1, 3, -.12, 1, .45, 1.05, 0], laugh: [.06, 1, 2.6, -.1, 1, .5, 1, 0], tender: [.8, 1, 1.2, -.18, .55, 0, .8, 0], earnest: [1.02, 1, 1.6, -.35, .08, .06, .7, 0],
    dull: [.6, 1, 0, -.18, -.28, 0, .7, 0], drunk: [.42, 1, 3, -.2, .45, .14, 1, .5], closed: [.04, 1, 1, -.15, .3, 0, .7, 0], neutral: [.95, 1, .6, -.05, .12, 0, .75, 0], fright: [1.16, 1, 4, -.55, -.5, .4, .6, 0],
  };

  const DEFAULTS = {
    frame: 0, height: 1, legs: 1, shoulders: 1, chest: 1, waist: 1, hips: 1, muscle: .3, head: 1,
    skin: '#ffdcc9', eye: '#e0355c', eyeSize: 1, eyeTilt: .12, lips: '#d9566a', ears: 'human', mole: true, expression: 'cool',
    style: 'long', bangs: 'swept', length: .55, volume: 1, hair: '#2b2436', hair2: '#e8355a',
    top: 'halter', bottom: 'shorts', legwear: 'high', shoes: 'boots', outer: 'bomber', gloves: true,
    choker: true, earrings: true, headset: 'none', eyewear: 'none', katana: false,
    plain: false, sleeves: false, mantle: 'none', hat: 'none', hatc: '#f2c230', stick: false, beard: false, scarf: 'none', apron: false, collar: true, // WN
    main: '#1d1a26', second: '#f4f0ee', accent: '#f03a4f', rim: true,
  };

  const SK = c => c.bottom === 'skirt' || c.bottom === 'gown'; // WN
  let ctx = null, ops = 0;
  const fill = c => { ctx.fillStyle = c; ctx.fill(); ops++; };
  const stroke = (c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); ops++; };

  /* Visible part of a surface patch: rings i0..i1, azimuth sector sec, optionally cut to the lit or shaded side.
     mode 0 all, 1 shadow, 2 rim. Emits one closed path (one per visible piece). */
  const EL = new Float32Array(160), ER = new Float32Array(160);
  function patch(c, i0, i1, o, sec, mode = 0, cut = .42, fold = 0, join = 0) {
    if (!join) ctx.beginPath(); let any = false;
    if (c.brk > i0 && c.brk < i1) { const k = c.brk; any = patch(c, i0, k - 1, o, sec, mode, cut, fold, 1); return patch(c, k, i1, o, sec, mode, cut, fold, 1) || any; }
    for (let k = sec ? -1 : 0; k <= (sec ? 1 : 0); k++) {
      let wide = 0, g0 = -1, g1 = -1;
      for (let i = i0; i <= i1; i++) {
        span(c, i, o); let l = sL, r = sR;
        if (mode) {
          const d = c.p[i * 2] * .94 - c.p[i * 2 + 1] * .34, m = (sL + sR) / 2, h = (sR - sL) / 2, f = fold ? fold * sin(i * .9 + c.n) : 0;
          if (mode === 1) { const q = clamp((cut + (1 - abs(d)) * .8 + f), -.95, .98); if (d >= 0) l = m + h * q; else r = m - h * q; }
          else { if (d >= 0) l = m + h * cut; else { l = r; } }
        }
        if (sec) { const s = typeof sec === 'function' ? sec(i) : sec, a = s[0] + k * TAU, b = s[1] + k * TAU; l = clamp(l, min(a, r), r); l = max(l, a); r = min(r, b); if (r < l) { const q = clamp((a > sR ? sR : b < sL ? sL : l), sL, sR); l = r = q; } }
        EL[i] = l; ER[i] = r; wide = max(wide, r - l); if (r - l > .004) { if (g0 < 0) g0 = i; g1 = i; }
      }
      if (wide < .02) continue; any = true; const j0 = max(i0, g0 - 1), j1 = min(i1, g1 + 1); // skip rings where the patch is out of sight
      for (let i = j0; i <= j1; i++) { pt(c, i, o, EL[i]); i === j0 ? ctx.moveTo(ox, oy) : ctx.lineTo(ox, oy); }
      for (let q = 1; q < 6; q++) { pt(c, j1, o, lerp(EL[j1], ER[j1], q / 6)); ctx.lineTo(ox, oy); }
      for (let i = j1; i >= j0; i--) { pt(c, i, o, ER[i]); ctx.lineTo(ox, oy); }
      for (let q = 5; q > 0; q--) { pt(c, j0, o, lerp(EL[j0], ER[j0], q / 6)); ctx.lineTo(ox, oy); }
      ctx.closePath();
    }
    return any;
  }
  function sides(c, i0, i1, o) { // open outline: no line where the part joins its parent
    ctx.beginPath();
    for (const s of [0, 1]) for (let i = i0; i <= i1; i++) { span(c, i, o); pt(c, i, o, s ? sR : sL); i === i0 || i === c.brk ? ctx.moveTo(ox, oy) : ctx.lineTo(ox, oy); }
  }
  function hem(c, i, o, sec) { span(c, i, o); let l = sL, r = sR; if (sec) { l = max(l, sec[0]); r = min(r, sec[1]); if (r <= l) return; } for (let q = 0; q <= 8; q++) { pt(c, i, o, lerp(l, r, q / 8)); q ? ctx.lineTo(ox, oy) : ctx.moveTo(ox, oy); } }

  /* convex solids: the outline is the 2D hull of the projected points */
  const HX = new Float32Array(64), HY = new Float32Array(64); let hn = 0;
  function hp(m, x, y, z) { HX[hn] = m[0] * x + m[3] * y + m[6] * z + m[9]; HY[hn++] = -(m[1] * x + m[4] * y + m[7] * z + m[10]); }
  function hull() {
    const id = []; for (let i = 0; i < hn; i++) id.push(i);
    id.sort((a, b) => HX[a] - HX[b] || HY[a] - HY[b]);
    const cr = (o, a, b) => (HX[a] - HX[o]) * (HY[b] - HY[o]) - (HY[a] - HY[o]) * (HX[b] - HX[o]), H = [];
    for (const i of id) { while (H.length > 1 && cr(H[H.length - 2], H[H.length - 1], i) <= 0) H.pop(); H.push(i); }
    const t = H.length + 1; for (let k = id.length - 2; k >= 0; k--) { const i = id[k]; while (H.length >= t && cr(H[H.length - 2], H[H.length - 1], i) <= 0) H.pop(); H.push(i); }
    H.pop(); hn = 0; const n = H.length; ctx.beginPath(); if (n < 3) return;
    const X = i => HX[H[i % n]], Y = i => HY[H[i % n]]; // soften corners: quadratic through edge midpoints
    ctx.moveTo((X(0) + X(1)) / 2, (Y(0) + Y(1)) / 2); for (let i = 1; i <= n; i++) ctx.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
    ctx.closePath();
  }
  function line3(m, pts) { ctx.beginPath(); for (let i = 0; i < pts.length; i++) { const [x, y, z] = pts[i], X = m[0] * x + m[3] * y + m[6] * z + m[9], Y = -(m[1] * x + m[4] * y + m[7] * z + m[10]); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } }

  class Character {
    constructor(cfg) {
      this.B = []; this.V = []; this.L = []; for (let i = 0; i < NB; i++) { this.B.push(new Float32Array(12)); this.V.push(new Float32Array(12)); this.L.push(new Float32Array(12)); }
      this.root = new Float32Array(12); this.pose = new Float32Array(NK); this.from = new Float32Array(NK); this.to = new Float32Array(NK);
      this.yaw = 0; this.target = 0; this.yv = 0; this.pitch = .07; this.time = 0; this.anim = 'idle'; this.mixT = 1; this.speed = 1;
      this.ex = EXPR.cool.slice(); this.blink = 2; this.eyeO = 1; this.sway = [0, 0, 0, 0]; this.acc = 0; this.look = 0; this.nod = 0; this.talk = 0; this.tear = 0; this.blush = .28; this.hT = [[60, 34, 7], [-60, 34, 7]]; this.grab = [null, null]; this.gk = [0, 0]; this.gT = [null, null]; this.up = 0; this.stickA = 0; this.dt = 1;
      this.set({ ...DEFAULTS, ...cfg }); this.ex = EXPR[this.cfg.expression].slice(); this.settle();
    }

    /* rebuild rest shapes; runs only when the look changes */
    set(c) {
      c = this.cfg = { ...DEFAULTS, ...this.cfg, ...c }; const m = c.frame, g = c.legs;
      const hipY = 385 * g, dy = hipY - 385, legY = y => y * (hipY / 385);
      this.dy = dy; this.hipY = hipY; this.shx = lerp(41, 58, m) * c.shoulders; this.hx = lerp(22, 20, m) * lerp(1, c.hips, .6);
      const ar = this.ar = lerp(1, 1.36, m) * lerp(.94, 1.12, c.muscle), al = this.al = lerp(1, 1.06, m), lr = lerp(1, .98, m) * lerp(.97, 1.05, c.muscle) * lerp(1, c.hips, .5);
      this.hs = c.head * lerp(1, .98, m);
      const chinY = 602 + dy;
      this.bind = [[0, hipY, 0], [0, 430 + dy, 0], [0, 482 + dy, 0], [0, 580 + dy, -4], [0, chinY + 20, 0]];
      for (const s of [1, -1]) this.bind.push([s * this.shx, 545 + dy, -2]); for (const s of [1, -1]) this.bind.push([s * this.shx, 545 + dy - 80 * al, -2]);
      for (const s of [1, -1]) this.bind.push([s * this.shx, 545 + dy - 152 * al, -2]);
      for (const y of [378 * g, legY(203), legY(28)]) for (const s of [1, -1]) this.bind.push([s * this.hx, y, 0]);
      // chain builders
      const mk = (T, sub, x, zc, joints, h) => {
        const R = resample(T, sub), c = new Chain(R.length);
        R.forEach((r, i) => {
          c.y[i] = r[0]; c.a[i] = max(.5, r[1]); c.f[i] = max(.5, r[2]); c.b[i] = max(.5, r[3]); c.rest.set([x, r[0], zc], i * 3);
          let A = joints[0][0], B = A, w = 0;
          for (const [b, y] of joints) { if (y === undefined) continue; const down = joints[0][2] < 0, k = down ? sstep(y + h, y - h, r[0]) : sstep(y - h, y + h, r[0]); if (k >= 1) { A = B = b; w = 0; } else if (k > 0) { B = b; w = k; break; } }
          c.A[i] = A; c.B[i] = B; c.w[i] = w;
        }); return c;
      };
      const ss = (a, b, y) => sstep(a, b, y);
      const torso = TORSO_F.map((r, i) => { const q = TORSO_M[i], y = r[0];
        const sh = lerp(1, c.shoulders, ss(500, 545, y) * (1 - ss(564, 580, y))), wa = lerp(1, c.waist, ss(395, 440, y) * (1 - ss(452, 495, y))), hi = lerp(1, c.hips, 1 - ss(395, 435, y)), ch = 1 + (c.chest - 1) * (ss(478, 505, y) * (1 - ss(512, 545, y))) * 1.1;
        return [y + dy, lerp(r[1], q[1], m) * sh * wa * hi * lerp(1, ch, .22), lerp(r[2], q[2], m) * lerp(1, wa, .6) * ch, lerp(r[3], q[3], m) * lerp(1, hi, .8)]; });
      this.torsoT = torso;
      this.torso = mk(torso, 3, 0, -2, [[PELVIS], [SPINE, 430 + dy], [CHEST, 482 + dy], [NECK, 582 + dy], [HEAD, chinY + 12]], 20);
      this.arms = [0, 1].map(i => mk(ARMT.map(r => [545 + dy + (r[0] < 0 ? r[0] * al : r[0]), r[1] * ar * (1 + (r[0] > -45 && r[0] < 5 ? c.muscle * .1 : 0)), r[1] * ar, r[1] * ar]), 3, i ? -this.shx : this.shx, -2, [[ARM + i, undefined, -1], [FORE + i, 545 + dy - 80 * al], [HAND + i, 545 + dy - 153 * al]], 9));
      for (const a of this.arms) a.joint = a.at(545 + dy - 80 * al);
      this.legs = [0, 1].map(i => mk(LEG.map(r => [legY(r[0]), r[1] * lr * (r[0] > 230 ? lerp(1, .93, m) : 1), r[2] * lr, r[3] * lr]), 3, i ? -this.hx : this.hx, 0, [[THIGH + i, undefined, -1], [SHIN + i, legY(203)], [FOOT + i, legY(22)]], 16));
      for (const l of this.legs) l.joint = l.at(legY(203));
      // coat / skirt chain: torso rows down to the hips, then a flared tube
      const top = torso.filter(r => r[0] >= 393 + dy && r[0] < 580 + dy), h = top[top.length - 1], cy = [];
      const gown = c.bottom === 'gown'; if (gown) for (let k = 1; k <= 12; k++) { const q = k / 12, e = pow(q, .62); cy.push([lerp(h[0], 10, q), h[1] + 80 * e, h[2] + 72 * e, h[3] + 84 * e]); } else for (let k = 1; k <= 9; k++) { const q = k / 9; cy.push([lerp(h[0], legY(118), q), h[1] + 20 * q + 3, h[2] + 12 * q + 3, h[3] + 12 * q]); }
      this.coat = mk(top.concat(cy), 2, 0, -2, [[PELVIS], [SPINE, 430 + dy], [CHEST, 482 + dy], [NECK, 600 + dy]], 20);
      this.coatA = this.coat.a.slice(); this.coatF = this.coat.f.slice(); this.coatB = this.coat.b.slice(); this.coatR = this.coat.rest.slice();
      if (c.mantle !== 'none') { // WN: a short cape hung from the shoulders
        const M = [[590, 13, 13, 15], [581, 19, 16, 19], [572, 31, 20, 23], [562, 45, 24, 27], [550, 54, 29, 31], [532, 59, 34, 34], [508, 62, 38, 36], [482, 65, 41, 39], [456, 69, 45, 43], [434, 73, 48, 47]].map(r => [r[0] + dy, r[1] * c.shoulders, r[2], r[3]]);
        this.cape = mk(M, 3, 0, -2, [[CHEST], [NECK, 588 + dy]], 14); this.capeA = this.cape.a.slice(); this.capeF = this.cape.f.slice(); this.capeB = this.cape.b.slice();
      }
      // head and hair shell
      const hd = (T, sub, off) => { const R = resample(T, sub), k = new Chain(R.length), S = this.hs; R.forEach((r, i) => { const y = r[0]; k.y[i] = y; const jaw = off ? 0 : m * 4.2 * ss(0, 8, y) * (1 - ss(30, 50, y));
        const cz = off ? 0 : (r[2] - r[3]) / 2 * (1 - ss(16, 38, y)); k.a[i] = max(.5, r[1] + jaw) * S; k.f[i] = max(.5, r[2] - cz) * S; k.b[i] = max(.5, r[3] + cz) * S; k.rest.set([0, chinY + y * S, (cz + 6) * 1], i * 3); k.A[i] = k.B[i] = HEAD; }); return [k, R]; };
      let R; [this.skull, R] = hd(HEADT, 3, 0); this.nose = R.map(r => max(0, r[4]) * this.hs * lerp(1, 1.15, m)); this.cheek = R.map(r => r[5] * this.hs * lerp(1, .5, m)); this.skullF = this.skull.f.slice();
      const v = c.volume; [this.cap] = hd(SHELL.map(r => [r[0], r[1] * (r[0] < 60 ? v : lerp(1, v, .6)), r[2], r[3] * (r[0] < 60 ? v : lerp(1, v, .6))]), 3, 1);
      // locks keep their simulation state when the style is unchanged
      const key = [c.style, c.bangs, c.length, c.volume].join(); if (key !== this.hairKey) { this.hairKey = key; this.locks = buildHair(c); this.fresh = true; }
      const T = this.T = {}; for (const k of ['main', 'second', 'accent']) T[k] = tones(c[k]); T.pants = tones(c.pants || c.main); T.vest = tones(c.vest || c.main); T.mantle = tones(c.mantlec || c.main); T.hat = tones(c.hatc, '#c9a08c'); T.band = tones(c.band || c.accent); T.scarf = tones(c.scarfc || c.accent);
      T.skin = tones(c.skin, lum(c.skin) > .5 ? '#eeb6bd' : '#c48b9c'); T.skin.k = mix(mul(c.skin, '#9a4a55'), '#2a1018', .45);
      T.hair = tones(c.hair, '#a892cc'); T.hair2 = tones(c.hair2, '#a892cc'); T.hair.m = mix(c.hair, '#ffffff', .07); T.hair2.m = T.hair2.b; T.hair.l = mix(c.hair, lum(c.hair) < .3 ? '#8fa6ff' : '#ffffff', lum(c.hair) < .3 ? .34 : .5);
      T.metal = tones('#c9ced8'); T.sole = tones(c.plain ? '#1d1920' : lum(c.main) < .3 ? '#efeae6' : '#24202c'); T.boot = tones(c.plain ? '#3a3036' : c.main);
      T.eye = { b: c.eye, d: mix(mul(c.eye, '#6a5090'), '#120818', .45), l: mix(c.eye, '#ffffff', .5) };
      return this;
    }

    play(name) { if (!ANIM[name] || name === this.anim) return this; this.from.set(this.pose); this.anim = name; this.mixT = 0; return this; }
    face(deg) { this.target = deg * RAD; return this; }
    turnTo(deg) { this.yaw = this.target = deg * RAD; this.yv = 0; return this; }

    update(dt) {
      dt = min(dt, .1); this.time += dt * this.speed; this.mixT = min(1, this.mixT + dt / .4); this.dt = dt;
      // critically damped turn along the shortest arc
      const w = 13, d = wrap(this.target - this.yaw), e = exp(-w * dt), x = -d, q = (this.yv + w * x) * dt;
      this.yaw += x * 1 + 0 - x + ((x + q) * e - x); this.yv = (this.yv - w * q) * e;
      this.sample(); this.bones();
      const E = EXPR[this.cfg.expression], k = 1 - exp(-dt * 12); for (let i = 0; i < 8; i++) this.ex[i] += (E[i] - this.ex[i]) * k;
      this.blink -= dt; if (this.blink < 0) this.blink = 2.2 + ((this.time * 7919) % 1) * 2.6; this.eyeO = this.blink < .16 ? abs(this.blink - .08) / .08 : 1;
      this.acc += dt; let n = 0; while (this.acc > 1 / 60 && n < 5) { this.acc -= 1 / 60; n++; this.simulate(); } if (n === 5) this.acc = 0;
    }
    settle() { this.sample(); this.bones(); this.fresh = true; this.simulate(); for (let i = 0; i < 12; i++) this.simulate(); return this; }

    sample() {
      const o = this.to; o.fill(0); ANIM[this.anim](o, this.time); const t = sstep(0, 1, this.mixT);
      for (let i = 0; i < NK; i++) this.pose[i] = lerp(this.from[i], o[i], t);
    }

    /* forward kinematics, foot grounding, hand-on-hip IK, then one matrix takes everything to view space */
    bones() {
      const { B, L, V, pose: p, bind } = this, g = k => p[K[k]];
      const local = (i, rx, ry, rz) => { const m = L[i], a = PARENT[i], b = bind[i], q = a < 0 ? [0, 0, 0] : bind[a]; setRot(m, rx, ry, rz); m[9] = b[0] - q[0]; m[10] = b[1] - q[1]; m[11] = b[2] - q[2]; if (a < 0) { m[9] += g('px'); B[i].set(m); } else mulInto(B[i], B[a], m); };
      local(0, g('pel_x'), g('pel_y'), g('pel_z')); local(1, g('spi_x'), g('spi_y'), g('spi_z')); local(2, g('che_x'), g('che_y'), g('che_z')); local(3, g('nec_x'), g('nec_y'), g('nec_z')); local(4, g('hea_x') + this.nod, g('hea_y') + this.look, g('hea_z'));
      let low = 1e9;
      for (const i of [0, 1]) {
        const s = i ? -1 : 1;
        local(ARM + i, -g('arm' + i + '_s'), 0, s * g('arm' + i + '_a')); local(FORE + i, -g('elb' + i), 0, 0); local(HAND + i, 0, s * .15, 0);
        local(THIGH + i, -g('leg' + i + '_s') - g('pel_x'), s * g('leg' + i + '_t'), s * g('leg' + i + '_a') - g('pel_z')); local(SHIN + i, g('kne' + i), 0, 0);
        local(FOOT + i, g('leg' + i + '_s') - g('kne' + i) + g('ank' + i), 0, -s * g('leg' + i + '_a') * .8);
        const f = B[FOOT + i], h = 28 * this.cfg.legs; for (const z of [-15, 30]) low = min(low, f[10] - f[4] * h + f[7] * z);
        const hp = HANDS[this.anim] && HANDS[this.anim][i]; if (hp) for (let r = 0; r < 3; r++) this.hT[i][r] += (hp[r] - this.hT[i][r]) * (1 - exp(-this.dt * 11));
        const ik = g('ik' + i); if (ik > .01) this.reach(i, ik);
        this.gk[i] += ((this.grab[i] ? 1 : 0) - this.gk[i]) * (1 - exp(-this.dt * 6)); if (this.grab[i]) this.gT[i] = this.grab[i].slice(); if (this.gk[i] > .01 && this.gT[i]) this.reach(i, this.gk[i], this.gT[i]);
      }
      const up = this.up = g('air') - low; for (const m of B) m[10] += up; this.lift = g('air');
      const R = this.root, cp = cos(this.pitch), sp = sin(this.pitch), cy = cos(this.yaw), sy = sin(this.yaw), S = this.cfg.height; // Rx(pitch) Ry(yaw)
      R[0] = cy * S; R[1] = sp * sy * S; R[2] = -cp * sy * S; R[3] = 0; R[4] = cp * S; R[5] = sp * S; R[6] = sy * S; R[7] = -sp * cy * S; R[8] = cp * cy * S;
      this.cp = cp; this.sp = sp; for (let i = 0; i < NB; i++) mulInto(V[i], R, B[i]);
    }
    reach(i, k, G) { // two-bone IK by the law of cosines, wrist to the hip bone
      const { B, bind } = this, s = i ? -1 : 1, S = B[ARM + i], W = B[HAND + i], H = B[PELVIS], T0 = this.torsoT, wide = sample(T0, 418 + this.dy)[1] + 9;
      const t = HANDS[this.anim] && HANDS[this.anim][i] ? this.hT[i] : [s * wide, 34, 7], T = [0, 1, 2].map(r => lerp(W[9 + r], G ? G[r] - (r === 1 ? this.up : 0) : H[r] * t[0] + H[3 + r] * t[1] + H[6 + r] * t[2] + H[9 + r], k));
      const a = 80 * this.al, b = 72 * this.al, d = [0, 1, 2].map(r => T[r] - S[9 + r]), D = clamp(hypot(...d), abs(a - b) + 1, a + b - .5), n = d.map(v => v / hypot(...d));
      const ca = (a * a + D * D - b * b) / (2 * a * D), sa = sqrt(max(0, 1 - ca * ca)), pin = !G && HANDS[this.anim] && HANDS[this.anim][i], up_ = pin && pin[3] !== undefined ? pin[3] : clamp((T[1] - S[10] - 12) / 26, 0, 1), pole = [s * lerp(1, .3, up_), lerp(.05, -1, up_), lerp(-.62, -.05, up_)], /* a raised hand lets its elbow drop */ pd = pole[0] * n[0] + pole[1] * n[1] + pole[2] * n[2], u = pole.map((v, r) => v - n[r] * pd), ul = hypot(...u);
      const E = [0, 1, 2].map(r => S[9 + r] + n[r] * a * ca + u[r] / ul * a * sa);
      const aim = (m, o, e, l) => { const y = [0, 1, 2].map(r => (o[r] - e[r]) / l), z0 = [H[6], H[7], H[8]], x = [y[1] * z0[2] - y[2] * z0[1], y[2] * z0[0] - y[0] * z0[2], y[0] * z0[1] - y[1] * z0[0]], xl = hypot(...x) || 1; for (let r = 0; r < 3; r++) { m[r] = x[r] / xl; m[3 + r] = y[r]; } m[6] = m[1] * m[5] - m[2] * m[4]; m[7] = m[2] * m[3] - m[0] * m[5]; m[8] = m[0] * m[4] - m[1] * m[3]; for (let r = 0; r < 3; r++) m[9 + r] = o[r]; };
      const so = [S[9], S[10], S[11]]; aim(S, so, E, a); aim(B[FORE + i], E, T, b);
      const w = B[HAND + i], f = B[FORE + i]; mulInto(w, f, this.L[HAND + i]); w[9] = T[0]; w[10] = T[1]; w[11] = T[2];
    }
    depth(m, y = 0) { return (m[11] + m[5] * y) * this.cp - (m[10] + m[4] * y) * this.sp; }

    /* hair: position-based chains in view space, so turning the body leaves the hair behind */
    simulate() {
      const H = this.V[HEAD], S = this.hs, C = this.V[CHEST], wind = this.pose[K.wind], fx = H[6], t = this.time, sc = this.cfg.height, thick = this.cfg.outer === 'none' ? 4 : 11;
      const wide = this.shx + 2, back = this.torsoT[8][3] + thick, front = this.torsoT[10][2] + thick;
      for (let li = 0; li < this.locks.length; li++) {
        const L = this.locks[li], n = L.n; let s = L.s; if (!s) { s = L.s = new Float32Array(n * 3); L.o = new Float32Array(n * 3); L.v = 1; }
        const R = L.p, fr = this.fresh;
        for (let i = 0; i < n; i++) {
          const j = i * 3, x = R[j] * S, y = R[j + 1] * S - 20, z = R[j + 2] * S + 6; // head-local
          let X = H[0] * x + H[3] * y + H[6] * z + H[9], Y = H[1] * x + H[4] * y + H[7] * z + H[10], Z = H[2] * x + H[5] * y + H[8] * z + H[11];
          if (i >= L.dyn) {
            const q = (i - L.dyn + 1) / (n - L.dyn), hang = q * q;
            X = lerp(X, H[9] + (X - H[9]) * .98, hang) - fx * wind * hang * 62 + sin(t * 2.3 + li * .7 + i * .45) * hang * (3 + wind * 6); Y += wind * hang * 34; Z -= H[8] * wind * hang * 62;
            if (!fr) {
              const k = lerp(.34, .045, pow(q, .6)), px = s[j], py = s[j + 1], pz = s[j + 2];
              X = px + (px - L.o[j]) * .87 + (X - px) * k; Y = py + (py - L.o[j + 1]) * .87 + (Y - py) * k; Z = pz + (pz - L.o[j + 2]) * .87 + (Z - pz) * k;
              L.o[j] = px; L.o[j + 1] = py; L.o[j + 2] = pz;
            } else { L.o[j] = X; L.o[j + 1] = Y; L.o[j + 2] = Z; }
            // keep out of the torso ellipse
            const dx = X - C[9], dy = Y - C[10], dz = Z - C[11], q2 = 1 / (sc * sc), ly = (C[3] * dx + C[4] * dy + C[5] * dz) * q2;
            if (ly < 74 && ly > -120) { let lx = (C[0] * dx + C[1] * dy + C[2] * dz) * q2, lz = (C[6] * dx + C[7] * dy + C[8] * dz) * q2; const b = lz < 0 ? back : front, sh = ly > 40 ? sstep(82, 46, ly) : 1, e = hypot(lx / (wide * sh + 1), lz / (b * sh + 1)); if (e < 1 && e > .01) { const g = (L.grp === 'side' ? min(1.5, 1 / e) : 1 / e) - 1; if (abs(lx) / wide < .9 || 1) { const ax = lx * g * .35, az = lz * g; X += (C[0] * ax + C[6] * az); Y += C[1] * ax + C[7] * az; Z += C[2] * ax + C[8] * az; } } }
            // length constraint to the previous node
            const a = j - 3, rl = hypot(R[j] - R[a], R[j + 1] - R[a + 1], R[j + 2] - R[a + 2]) * S * sc, ex = X - s[a], ey = Y - s[a + 1], ez = Z - s[a + 2], l = hypot(ex, ey, ez) || 1, f = rl / l; X = s[a] + ex * f; Y = s[a + 1] + ey * f; Z = s[a + 2] + ez * f;
          }
          s[j] = X; s[j + 1] = Y; s[j + 2] = Z;
        }
      }
      // coat hem: one damped spring, pushed by wind and by turning
      const w = this.sway, tx = -this.yv * 3 * 0, tz = -46 * wind * (wind > .4 ? 1 : 0) + 3 * sin(t * 3.1);
      w[2] = (w[2] + (tx + 4 * sin(t * 1.7) - w[0]) * .03) * .86; w[3] = (w[3] + (tz - w[1]) * .03) * .86; w[0] += w[2]; w[1] += w[3]; this.fresh = false;
    }

    drapeCoat() {
      const c = this.coat, B = this.B, H = B[PELVIS], hy = this.hipY, n = c.n, y1 = c.y[n - 1], J = [THIGH, SHIN, FOOT], seat = this.pose[K.seat], gown = this.cfg.bottom === 'gown', room = H[10] + 8 - (gown ? 7 : 34), tuck = lerp(1, min(1, room / (hy + 8 - y1)), seat), kz = (B[SHIN][11] + B[SHIN + 1][11]) / 2 - H[11]; // seated: the cloth is gathered up to the seat and laid over the lap
      for (let i = 0; i < n; i++) {
        const y = c.y[i], q = clamp((hy + 8 - y) / (hy + 8 - y1), 0, 1); let a = this.coatA[i], f = this.coatF[i], b = this.coatB[i];
        c.rest[i * 3 + 1] = q > 0 ? hy + 8 - (hy + 8 - y) * tuck : this.coatR[i * 3 + 1];
        if (q > 0) {
          const wy = H[10] + y - hy;
          if (seat > .05 && gown) { f = lerp(f, max(f * .6, (kz + 27) * sstep(0, .14, q)), seat); a = lerp(a, min(a, 62 + 14 * q), seat); b = lerp(b, min(b, 40), seat); }
          if (seat < .5) for (const s of [0, 1]) for (const k of [0, 1]) { const m = B[J[k] + s], e = B[J[k + 1] + s]; if (wy <= m[10] && wy > e[10] || k === 0 && wy <= m[10] && wy > e[10] - 20) { const u = clamp((m[10] - wy) / (m[10] - e[10] || 1), 0, 1), z = lerp(m[11], e[11], u) - H[11], x = lerp(m[9], e[9], u) - H[9], r = 26 - 6 * q; f = max(f, (z + r) * 1); b = max(b, (-z + r)); a = max(a, abs(x) + r); } }
          c.rest[i * 3] = this.sway[0] * q * q; c.rest[i * 3 + 2] = -2 + this.sway[1] * q * q; b += abs(this.sway[1]) * .25 * q;
        }
        c.a[i] = a; c.f[i] = f; c.b[i] = b;
      }
      for (let k = 0; k < 2; k++) for (const v of [c.a, c.f, c.b]) for (let i = 1; i < n - 1; i++) if (c.y[i] < hy + 10) v[i] = (v[i - 1] + v[i] * 2 + v[i + 1]) / 4;
    }

    /* ---------- painting ---------- */
    draw(g, x, y, scale = 1, opt = {}) {
      ctx = g; ops = 0; const { V, cfg: c, T, bind } = this; if (this.fresh) this.settle();
      this.torso.pose(V, bind); for (const i of [0, 1]) { this.arms[i].pose(V, bind); this.legs[i].pose(V, bind); }
      const long = c.outer === 'coat' || SK(c); if (long || c.outer !== 'none') { if (long) this.drapeCoat(); this.coat.pose(V, bind); }
      this.cap.pose(V, bind); if (c.mantle !== 'none') { this.drapeCape(); this.cape.pose(V, bind); }
      ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; this.lw = opt.line || 1.7; const lw = this.lw;
      if (opt.shadow !== false) { const k = 1 - min(.4, this.lift / 60); ctx.beginPath(); ctx.ellipse(V[0][9], 6, 78 * k, 15 * k, 0, 0, TAU); fill(opt.shadow || 'rgba(20,8,24,.28)'); }
      const H = V[HEAD], back = H[8] < 0, dz = i => this.depth(V[FORE + i], -30) * .6 + this.depth(V[HAND + i]) * .4 - this.depth(V[CHEST]);
      const vis = L => L.round ? this.lockDepth(L) : sin(L.phi) * H[2] + cos(L.phi) * H[8];
      const order = [0, 1].sort((a, b) => dz(a) - dz(b)), late = i => V[HAND + i][10] > H[10] - 12 && dz(i) > 12;
      const kat = c.katana ? this.depth(V[CHEST]) - (V[CHEST][11] * this.cp - V[CHEST][10] * this.sp) - V[CHEST][8] : 0;
      if (c.katana && V[CHEST][8] > 0) this.sword();
      // behind the body
      const Ls = this.locks.map(L => (L.v = vis(L), L)).sort((a, b) => a.v - b.v);
      patch(this.cap, 0, this.cap.n - 1, 0, null); stroke(T.hair.k, lw * 2); fill(T.hair.s);
      { const hs_ = this.hs, at_ = (yy, z) => { const Y_ = yy * hs_ - 20, Z_ = z * hs_ + 6; ox = H[3] * Y_ + H[6] * Z_ + H[9]; oy = -(H[4] * Y_ + H[7] * Z_ + H[10]); }; at_(129, -12); const tx = ox, ty = oy; at_(84, -8); const r = hypot(tx - ox, ty - oy) || 1, wv = c.volume; ctx.beginPath(); ctx.ellipse(ox, oy, r * .98 * wv, r * wv, Math.atan2(ty - oy, tx - ox) + PI / 2, 0, PI * 2); stroke(T.hair.k, lw * 1.6); fill(T.hair.s); } // the crown, so no gap shows at the parting
      for (const L of Ls) if (L.v < -.08) this.strand(L, L.grp[0] === 't' ? T.hair : T.hair2, L.grp[0] !== 't');
      patch(this.cap, 0, this.cap.at(62), 3, null); fill(T.hair.s);
      if (c.headset !== 'none') this.headset(-1);
      if (c.hat !== 'none') this.hat(-1);
      if (c.mantle !== 'none') this.capeBack();
      if (c.outer !== 'none') this.lining();
      if (SK(c)) this.skirt(0);
      // an arm on the far side goes behind the body, and only its forearm is painted again in front when it crosses over
      const D = i => this.depth(V[ARM + i]) - this.depth(V[CHEST], 63), E = i => this.depth(V[FORE + i]) - this.depth(V[ARM + i]), whole = [0, 1].map(i => D(i) > 17 || E(i) > 42), crosses = i => dz(i) > (D(i) < -17 ? 8 : -14);
      for (const i of order) if (!whole[i] || dz(i) < -14) this.arm(i);
      const ld = i => this.depth(V[SHIN + i], -40); for (const i of ld(0) < ld(1) ? [0, 1] : [1, 0]) this.leg(i);
      this.body(); if (c.outer !== 'none') this.jacket();
      if (c.katana && V[CHEST][8] <= 0) this.sword();
      for (const i of order) if (dz(i) >= -14 && !late(i) && (whole[i] || crosses(i))) this.arm(i, !whole[i], 1);
      if (c.outer !== 'none') this.collar();
      if (c.mantle !== 'none') { this.capeFront(); for (const i of order) if (dz(i) >= 6 && !late(i)) this.arm(i, 1); }
      this.head(Ls); if (c.hat !== 'none') this.hat(1);
      for (const i of order) if (dz(i) >= -14 && late(i)) this.arm(i, !whole[i], 1);
      if (c.item && c.item !== 'none') this.held(c.item); if (opt.rig) this.rig(); ctx.restore(); this.ops = ops; return this;
    }
    held(k) { // something carried in the right hand; a bundle takes both arms
      const { T, lw } = this, W = this.V[HAND + 1], w0 = this.V[HAND], Q = this.cfg.height, q = (x, y, z = 0) => { ox = W[0] * x + W[3] * (y - 15) + W[6] * z + W[9]; oy = -(W[1] * x + W[4] * (y - 15) + W[7] * z + W[10]); return [ox, oy]; }, box = (p, c, ink) => { ctx.beginPath(); p.forEach((v, i) => i ? ctx.lineTo(...v) : ctx.moveTo(...v)); ctx.closePath(); stroke(ink, lw * 1.8); fill(c); };
      q(0, 0); const x = ox, y = oy, face = this.V[CHEST][8] / Q, s = max(.35, abs(this.V[CHEST][0] / Q)), dir = this.V[CHEST][6] >= 0 ? 1 : -1;
      if (k === 'letter') { const a = 23 * s, b = 15; box([[x - a, y - b - 14], [x + a, y - b - 11], [x + a, y + 13 - 11], [x - a, y + 13 - 14]], '#fbf3df', '#6a5548'); if (face < 0) { ctx.beginPath(); ctx.moveTo(x - a, y - b - 14); ctx.lineTo(x, y - 9); ctx.lineTo(x + a, y - b - 11); stroke('#b9a58c', lw); ctx.beginPath(); ctx.arc(x, y - 8, 4, 0, TAU); fill('#b3323e'); } else { ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(x - a * .75, y - 22 + i * 5.5); ctx.lineTo(x + a * (.75 - (i % 2) * .3), y - 21 + i * 5.5); } stroke('#8d7a86', lw * .7); } }
      if (k === 'book') { const a = 26 * s; box([[x - a, y - 32], [x + a, y - 30], [x + a, y + 5], [x - a, y + 3]], '#8a3f45', '#3a1c26'); box([[x - a + 3, y - 30], [x + a - 2, y - 28], [x + a - 2, y + 1], [x - a + 3, y]], face > 0 ? '#8a3f45' : '#f6ecd4', '#3a1c26'); if (face > 0) { ctx.beginPath(); ctx.rect(x - a * .5, y - 24, a, 5); fill('#e6c36a'); } }
      if (k === 'pipe') { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14 * dir, y + 4, x + 30 * dir, y - 10); stroke('#2d1c1c', 6); stroke('#7a4a32', 3.4); ctx.beginPath(); ctx.ellipse(x, y - 5, 6.5, 9, 0, 0, TAU); stroke('#2d1c1c', lw * 1.6); fill('#8a5636'); }
      if (k === 'knitting') { const m = (x + w0[9]) / 2, n = y + 4; ctx.beginPath(); ctx.moveTo(m - 24, n - 20); ctx.lineTo(m + 20, n + 6); ctx.moveTo(m + 24, n - 20); ctx.lineTo(m - 20, n + 6); stroke('#d8d2c4', 2.6); ctx.beginPath(); ctx.moveTo(m - 13, n - 7); ctx.lineTo(m + 13, n - 7); ctx.quadraticCurveTo(m + 10, n + 22, m + 17, n + 34); ctx.quadraticCurveTo(m + 2, n + 42, m - 8, n + 31); ctx.quadraticCurveTo(m - 9, n + 14, m - 13, n - 7); ctx.closePath(); stroke('#4a5578', lw * 1.8); fill('#8fa3cf'); }
      if (k === 'bundle') { const m = (x + w0[9]) / 2, n = (y - w0[10]) / 2 - 4; ctx.beginPath(); ctx.moveTo(m - 42, n + 12); ctx.bezierCurveTo(m - 52, n - 26, m - 20, n - 34, m, n - 32); ctx.bezierCurveTo(m + 22, n - 34, m + 52, n - 26, m + 42, n + 12); ctx.bezierCurveTo(m + 34, n + 32, m - 34, n + 32, m - 42, n + 12); ctx.closePath(); stroke('#6b4a52', lw * 2); fill('#e9d9c4'); ctx.beginPath(); for (const [a, b] of [[-26, -6], [-8, 8], [14, -8], [28, 10], [-28, 14], [6, 22]]) { ctx.moveTo(m + a + 4, n + b); ctx.arc(m + a, n + b, 4, 0, TAU); } fill('#c56a74'); ctx.beginPath(); ctx.moveTo(m, n - 30); ctx.lineTo(m - 16, n - 48); ctx.lineTo(m - 4, n - 36); ctx.lineTo(m + 15, n - 50); ctx.lineTo(m + 5, n - 30); ctx.closePath(); stroke('#6b4a52', lw * 1.8); fill('#e9d9c4'); }
    }
    lockDepth(L) { const s = L.s, i = 9; return ((s[i + 2] - this.V[HEAD][11]) * this.cp - (s[i + 1] - this.V[HEAD][10]) * this.sp) / 60; }

    part(c, i0, i1, o, t, sec, fold = .05, cut = .42) { // closed garment or limb: line, base, shadow, rim
      if (!patch(c, i0, i1, o, sec)) return; stroke(t.k, this.lw * 2); fill(t.b);
      if (patch(c, i0, i1, o, sec, 1, cut, fold)) fill(t.s);
      if (this.cfg.rim && patch(c, i0, i1, o, sec, 2, .86)) fill(t.l);
    }
    limb(c, i0, i1, o, t, open, fold = .05, cut = .42) {
      const k = c.brk > i0 && c.brk < i1 ? c.brk : 0, ball = () => { ctx.beginPath(); ctx.arc(c.C[k * 3], -c.C[k * 3 + 1], c.a[k] + o - .3, 0, TAU); };
      sides(c, i0 + open, i1, o); stroke(t.k, this.lw * 2); if (k) { ball(); stroke(t.k, this.lw * 2); fill(t.b); } patch(c, i0, i1, o, null); fill(t.b); if (patch(c, i0, i1, o, null, 1, cut, fold)) fill(t.s);
      if (this.cfg.rim && patch(c, i0 + open, i1, o, null, 2, .86)) fill(t.l);
    }
    tone(c, i0, i1, o, col, sec) { if (patch(c, i0, i1, o, sec)) fill(col); }

    arm(i, fore, last) { // fore: from the elbow down only; last: the pass in front of the body, which brings the stick along
      const { T, cfg: c, V, ar } = this, a = this.arms[i], n = a.n - 1, base = 545 + this.dy, Y = y => a.at(base + y * this.al), s = i ? -1 : 1, W = V[HAND + i];
      const sleeve = c.outer !== 'none' || c.sleeves, skin = !sleeve;
      if (c.stick && i === 1 && (!fore || last)) this.stick();
      const fingers = this.hand.bind(this, i, W, s);
      const up = V[HAND + i][10] > V[FORE + i][10] + 20; if (!up) fingers();
      if (!sleeve || c.gloves) { this.limb(a, sleeve ? Y(-112) : fore ? Y(-78) : 0, n, 0, c.top === 'bodysuit' ? T.main : T.skin, sleeve ? 0 : 9, 0); }
      if (c.gloves) { this.part(a, Y(-118), n, 1.4, T.main, null, 0); this.tone(a, Y(-121), Y(-124), 1.8, T.accent.b); }
      if (!sleeve && c.top === 'tee') { sides(a, 7, Y(-42), 4); stroke(T.second.k, this.lw * 2); this.part(a, Y(-20), Y(-42), 4, T.second); patch(a, 0, Y(-42), 4, null); fill(T.second.b); if (patch(a, 3, Y(-42), 4, null, 1)) fill(T.second.s); }
      if (sleeve) {
        const o = c.outer === 'coat' ? 4.6 : c.sleeves ? 3.4 : 6.4, e = Y(-136), t = T.main, f0 = fore ? Y(-78) : 0;
        this.part(a, e - 3, min(n, e + 2), o - 1.6, c.plain ? T.second : c.outer === 'coat' ? T.accent : T.second, null, 0);
        this.limb(a, f0, e, o, t, fore ? 0 : 8, .16); const q = s > 0 ? PI / 2 : -PI / 2;
        if (!c.plain) this.tone(a, 6, e, o + .1, T.accent.b, [q - .2, q + .2]);
        if (!fore) {        ctx.beginPath(); for (const y of [-74, -82]) { const k = Y(y); span(a, k, o); const l = sL, r = sR; for (let u = 0; u < 5; u++) { pt(a, k, o, lerp(l, lerp(l, r, .55), u / 4)); u ? ctx.lineTo(ox, oy + u * .8) : ctx.moveTo(ox, oy); } } stroke(t.k, this.lw * .8); }
      }
      if (up) fingers();
    }
    hand(i, W, s) {
      const { T, cfg: c, ar, lw } = this, k = lerp(1, 1.16, c.frame), t = c.gloves ? T.main : T.skin, cu = this.pose[K['curl' + i]];
      const tube = (p, w, tt = T.skin) => { line3(W, p); stroke(tt.k, w + lw * 1.5); stroke(tt.b, w); };
      const F = [], z = [5.6, 1.9, -1.8, -5.3], len = [7.4, 8.3, 7.8, 6.2];
      for (let f = 3; f >= 0; f--) { let a = cu * .55 + f * .05, x = 0, y = -17, p = [[0, -13 * k, z[f] * k], [0, y * k, z[f] * k]]; for (let q = 0; q < 3; q++) { a += cu * .5; const l = len[f] * (1 - q * .17); x -= s * sin(a) * l; y -= cos(a) * l; p.push([x * k, y * k, z[f] * k * (1 - q * .06)]); } F.push(p); }
      const palmFront = W[2] * -s > 0; // is the palm towards us?
      const thumb = () => tube([[0, -2 * k, 5 * k], [-s * 3 * k, -9 * k, 10 * k], [-s * (4 + cu * 3) * k, -17 * k, (10.5 - cu * 3) * k]], 4.6 * k, t);
      if (!palmFront) thumb(); if (palmFront === false || cu < .8) F.forEach(p => tube(p, 4.3 * k));
      for (const y of [1, -16]) for (const x of [-3.1, 3.1]) for (const q of [-1, 1]) hp(W, x * k, y * k, q * (y > 0 ? 5 : 7.6) * k); hull(); stroke(t.k, lw * 2); fill(t.b);
      if (palmFront && cu >= .8) F.forEach(p => tube(p, 4.6 * k)); if (palmFront) thumb();
    }

    leg(i) {
      const { T, cfg: c, V } = this, l = this.legs[i], n = l.n - 1, g = this.cfg.legs, Y = y => l.at(y * g), s = i ? -1 : 1, F = V[FOOT + i], lw = this.lw;
      const tights = c.legwear === 'tights', pants = c.bottom === 'slim' || c.bottom === 'cargo';
      const shaft = c.shoes === 'knee' ? 214 : c.shoes === 'boots' ? 108 : 42;
      this.limb(l, 0, n, 0, tights ? T.main : T.skin, 8, 0, .4);
      if (!pants && !tights) { // knee mark
        const k = Y(200), m = l.mid[k]; if (cos(m) > .2) { ctx.beginPath(); for (let q = -2; q <= 2; q++) { pt(l, k, 0, q * .2 + .1); q === -2 ? ctx.moveTo(ox, oy - 2 + q * q * .8) : ctx.lineTo(ox, oy - 2 + q * q * .8); } stroke(T.skin.s, lw * 1.2); }
      }
      if (c.legwear === 'high' && !pants) { this.limb(l, Y(288), n, 1, T.main, 0, 0, .4); this.part(l, Y(290), Y(278), 2, T.accent, null, 0); }
      if (c.legwear === 'strap' && !pants && i === 0) { this.part(l, Y(302), Y(293), 1.8, T.main, null, 0); this.part(l, Y(282), Y(275), 1.8, T.main, null, 0); }
      if (pants) {
        const o = c.bottom === 'cargo' ? 5.5 : 1.8, e = c.shoes === 'sneakers' ? Y(46) : Y(shaft - 14), t = T.pants;
        this.limb(l, 0, e, o, t, 8, c.bottom === 'cargo' ? .16 : .06, .4); const q = s * PI / 2;
        if (!c.plain) this.tone(l, 4, e, o + .1, T.accent.b, [q - .13, q + .13]);
        if (c.bottom === 'cargo' && c.outer !== 'coat') { this.part(l, Y(262), Y(222), o + 4, t, [q - .75, q + .75], 0); this.part(l, Y(264), Y(252), o + 5, T.second, [q - .8, q + .8], 0); }
        ctx.beginPath(); for (const y of [212, 200]) { const k = Y(y); span(l, k, o); const a = sL, b = sR; for (let u = 0; u < 5; u++) { pt(l, k, o, lerp(b, lerp(a, b, .4), u / 4)); u ? ctx.lineTo(ox, oy - u) : ctx.moveTo(ox, oy); } } stroke(t.k, lw * .8);
      }
      if (c.bottom === 'shorts') { this.limb(l, 0, Y(330), 1.8, T.main, 8, .05, .4); this.tone(l, Y(335), Y(330), 2.1, T.accent.b); }
      // footwear: shaft is a ring patch, the foot is a convex hull
      const h = 28 * g, st = c.shoes === 'sneakers' ? T.second : T.boot, r = 1, sole = c.shoes === 'sneakers' ? 6 : 9;
      const O = [[-18, 7], [-14, 10], [0, 10], [14, 13], [27, 13], [36, 9.5], [40, 4]];
      for (const [z, w] of O) for (const x of [-w, w]) { hp(F, x, -h + sole - 2, z); hp(F, x * .9, -h + sole + (z > 24 ? 6 : 10), z * .97); } for (const x of [-8.5, 8.5]) for (const z of [-11, 9]) hp(F, x, 2, z); hp(F, -7, -8, 17); hp(F, 7, -8, 17);
      hull(); stroke(st.k, lw * 2); fill(st.b);
      // shaded half and toe cap
      for (const [z, w] of O) if (z > 12) for (const x of [-w, w]) { hp(F, x, -h + sole - 1, z); hp(F, x * .85, -h + sole + 7 - (z - 12) * .1, z * .96); } hull(); fill(c.shoes === 'sneakers' ? T.accent.b : st.l);
      for (const [z, w] of O) for (const x of [-w - 1, w + 1]) { hp(F, x, -h, z * 1.02); hp(F, x, -h + sole, z * 1.02); } hull(); stroke(T.sole.k, lw * 2); fill(T.sole.b);
      this.part(l, Y(shaft), Y(30), c.shoes === 'sneakers' ? 2.4 : 3.8, st, null, .04, .4);
      if (c.shoes !== 'sneakers' && !c.plain) {
        const o = 4.2; if (cos(l.mid[Y(60)]) > 0) { ctx.beginPath(); for (let y = shaft - 10; y > 34; y -= 11) { const k = Y(y); pt(l, k, o, -.42); ctx.moveTo(ox, oy); pt(l, k, o, .42); ctx.lineTo(ox, oy + 2); } stroke(T.second.b, lw); }
        this.part(l, Y(shaft + 2), Y(shaft - 7), 5.2, T.accent, null, 0); this.part(l, Y(50), Y(42), 5, T.second, null, 0);
      }
    }

    body() {
      const { T, cfg: c, dy, lw } = this, t = this.torso, n = t.n - 1, Y = y => t.at(y + dy), hd = this.V[HEAD];
      this.limb(t, 0, Y(374), 0, T.skin, 0, 0, .46);
      this.tone(t, 0, Y(596), 0, T.skin.s); this.tone(t, Y(598), Y(590), 0, T.skin.s, [-.5, 1.1]); // cast by the jaw
      const front = cos(t.mid[Y(500)]);
      if (front > .1) { // collar bones, navel, abdomen
        ctx.beginPath(); for (const s of [1, -1]) { pt(t, Y(571), 0, s * .3); ctx.moveTo(ox, oy); pt(t, Y(565), 0, s * .75); ctx.lineTo(ox, oy); } stroke(T.skin.s, lw * 1.1);
        ctx.beginPath(); pt(t, Y(426), 0, 0); ctx.moveTo(ox, oy - 2); ctx.lineTo(ox, oy + 2.4); stroke(T.skin.k, lw * .9);
        ctx.beginPath(); pt(t, Y(466), 0, 0); ctx.moveTo(ox, oy); pt(t, Y(438), 0, 0); ctx.lineTo(ox, oy);
        if (c.muscle > .25) for (const s of [1, -1]) { pt(t, Y(462), 0, s * .75); ctx.moveTo(ox, oy); pt(t, Y(440), 0, s * .62); ctx.lineTo(ox, oy); pt(t, Y(420), 0, s * .45); ctx.lineTo(ox, oy); }
        if (c.muscle > .6) for (const y of [462, 448]) { pt(t, Y(y), 0, -.45); ctx.moveTo(ox, oy); pt(t, Y(y), 0, .45); ctx.lineTo(ox, oy); } stroke(T.skin.s, lw * 1.1);
      } else { ctx.beginPath(); for (let y = 555; y > 425; y -= 13) { pt(t, Y(y), 0, PI); y === 555 ? ctx.moveTo(ox, oy) : ctx.lineTo(ox, oy); } if (front < -.1) stroke(T.skin.s, lw * 1.3); }
      const top = c.top, m = top === 'tee' || top === 'tank' ? T.second : top === 'vest' ? T.vest : T.main;
      // bottoms first, so a long top hangs over the waistband
      if (!SK(c)) { const P_ = T.pants, o = c.bottom === 'cargo' ? 4 : 2; sides(t, Y(414), Y(372), o); stroke(P_.k, lw * 2); patch(t, Y(414), n, o, null); fill(P_.b); if (patch(t, Y(414), Y(368), o, null, 1)) fill(P_.s); if (front > .1) { ctx.beginPath(); pt(t, Y(404), o, 0); ctx.moveTo(ox, oy); pt(t, Y(372), o, 0); ctx.lineTo(ox, oy); for (const s of [1, -1]) { pt(t, Y(402), o, s * .6); ctx.moveTo(ox, oy); pt(t, Y(390), o, s * 1.15); ctx.lineTo(ox, oy); } stroke(P_.k, lw * .8); } else if (front < -.1) { ctx.beginPath(); pt(t, Y(404), o, PI); ctx.moveTo(ox, oy); pt(t, Y(366), o, PI); ctx.lineTo(ox, oy); for (const s of [1, -1]) { pt(t, Y(394), o, PI + s * .35); ctx.moveTo(ox, oy); pt(t, Y(392), o, PI + s * .95); ctx.lineTo(ox, oy); pt(t, Y(376), o, PI + s * .85); ctx.lineTo(ox, oy); } stroke(P_.l, lw * .8); } }
      const R = { halter: [592, 468], bodysuit: [592, 356], tank: [560, 408], tee: [572, 396], vest: [574, 386], bodice: [578, 408] }[top], o = top === 'tee' ? 4 : 1.6;
      this.part(t, Y(R[0]), Y(R[1]), o, m, null, top === 'tee' ? .1 : .03, .46);
      if (top === 'tank' || top === 'tee') { // neckline and arm holes are skin painted back over the cloth
        const w = top === 'tank' ? 1.15 : .8, lo = top === 'tank' ? 531 : 556, i1 = Y(lo), i0 = Y(R[0]) - 1, sec = i => { const q = sqrt(max(0, (i1 - i) / (i1 - i0))); return [-w * q, w * q]; };
        if (patch(t, i0, i1, o + .3, sec)) { stroke(m.k, lw * 1.6); fill(T.skin.b); } this.tone(t, i0, i1, o + .3, T.skin.s, i => { const q = sec(i); return [max(q[0], .15), max(.15, q[1])]; });
        this.tone(t, i0 - 2, i0 + 1, o + 1.5, T.skin.b, [-w - .15, w + .15]);
        if (top === 'tank') { this.tone(t, i0, Y(548), o + .3, T.skin.b, [PI - 1.2, PI + 1.2]); }
      }
      if (top === 'vest') { // WN: shirt front, wing collar and a tied cravat
        const i0 = Y(R[0]) - 1, i1 = Y(512), sec = i => { const q = pow(max(0, (i1 - i) / (i1 - i0)), .8); return [-.75 * q, .75 * q]; };
        if (patch(t, i0, i1, o + .3, sec)) { stroke(m.k, lw * 1.6); fill(T.second.b); } this.tone(t, i0, i1, o + .3, T.second.s, i => { const q = sec(i); return [max(q[0], .18), max(.18, q[1])]; });
        this.part(t, Y(598), Y(578), 2.4, T.second, null, 0); this.part(t, Y(590), Y(576), 3.6, T.accent, null, 0);
        if (front > .05) { ctx.beginPath(); for (const s of [1, -1]) { pt(t, Y(581), 5, s * .02); const x = ox, y = oy; pt(t, Y(585), 7, s * .75); const x1 = ox, y1 = oy; pt(t, Y(570), 7, s * .6); ctx.moveTo(x, y - 2); ctx.quadraticCurveTo(x1, y1 - 4, x1, (y1 + oy) / 2); ctx.quadraticCurveTo(ox, oy + 3, x, y + 3); } stroke(T.accent.k, lw * 1.8); fill(T.accent.b); for (let y = 500; y > 400; y -= 20) { pt(t, Y(y), o + 1, 0); ctx.beginPath(); ctx.arc(ox, oy, 1.7, 0, TAU); fill(T.metal.b); } }
      }
      if (top === 'bodice' && c.collar) {
        this.part(t, Y(594), Y(570), 2.6, T.second, null, .03); if (front > .1) { pt(t, Y(574), 5, 0); ctx.beginPath(); ctx.ellipse(ox, oy, 3.6, 4.4, 0, 0, TAU); stroke(T.accent.k, 1.4); fill(T.accent.b); if (c.mantle === 'none') for (let y = 556; y > 425; y -= 17) { pt(t, Y(y), o + 1, 0); ctx.beginPath(); ctx.arc(ox, oy, 1.6, 0, TAU); fill(T.main.l); } }
      }
      if (front > -.2) { // shadow below the chest
        const b = Y(494), dp = lerp(1, .05, c.frame) * c.chest; ctx.beginPath(); for (const s of [1, -1]) { for (let q = 0; q <= 12; q++) { const u = q / 12; ptY(t, 500 + dy - 7 * sin(u * PI) - 2 * u, o, s * lerp(.06, 1.3, u)); q ? ctx.lineTo(ox, oy) : ctx.moveTo(ox, oy); } for (let q = 12; q >= 0; q--) { const u = q / 12; ptY(t, 500 + dy - (7 + 6.5 * dp) * sin(u * PI) - 2 * u, o, s * lerp(.06, 1.3, u)); ctx.lineTo(ox, oy); } } fill(m.s);
      }
      if (top === 'halter' || top === 'bodysuit') {
        this.tone(t, Y(594), Y(588), 2.2, T.accent.b); this.tone(t, Y(588), Y(R[1]), o + .2, T.accent.b, [-.045, .045]);
        this.tone(t, Y(474), Y(R[1]), o + .3, T.accent.b); if (top === 'bodysuit') for (const s of [1, -1]) this.tone(t, Y(466), Y(400), o + .2, T.accent.b, [s * 1.1 - .05, s * 1.1 + .05]);
      }
      if (top === 'tee' && front > 0) { this.tone(t, Y(526), Y(506), o + .2, T.accent.b, i => { const q = (i - Y(526)) / (Y(506) - Y(526)); return [-.5 + q * .5, .5 - q * .5 + .02]; }); }
      if (SK(c)) this.skirt(1);
      // belt
      if (top !== 'tee' && !SK(c) && !c.plain) { this.part(t, Y(416), Y(406), 3.6, T.second, null, 0); this.part(t, Y(418), Y(404), 4.6, T.accent, [-.2, .2], 0); }
      if (c.choker && top !== 'halter' && top !== 'bodysuit') { this.part(t, Y(597), Y(591), .8, T.main, null, 0); if (front > .1) { pt(t, Y(590), 1, 0); ctx.beginPath(); ctx.arc(ox, oy, 2.4, 0, TAU); stroke(T.accent.b, lw); } }
    }

    skirt(layer) {
      const { T, coat: k, dy, lw } = this, Y = y => k.at(y + dy), a = Y(420), gown = this.cfg.bottom === 'gown', b = gown ? k.n - 1 : k.at(this.legs[0].y[0] * .775), t = T.main, o = 2;
      if (!layer) { patch(k, a, b, o, null); stroke(t.k, lw * 2); fill(t.s); return; }
      this.part(k, a, b, o, t, null, .05); // pleats
      if (gown) { // WN: soft folds that widen to the hem, two tucks and a waistband
        for (let q = 0; q < 14; q++) { const p = q / 14 * TAU + sin(q * 5.3) * .1; this.tone(k, a + 4 + (q % 3) * 3, b, o + .1, q % 3 === 1 ? t.l : t.s, i => { const u = (i - a) / (b - a), w = .015 + .085 * u * u; return [p - w * .5, p + w * (q % 3 === 1 ? .3 : 1)]; }); }
        for (const u of [.8, .87]) { const j = round(lerp(a, b, u)); ctx.beginPath(); hem(k, j, o + .4); stroke(t.k, lw); } this.part(k, a, a + 2, 3, T.accent, null, 0);
        if (this.cfg.apron) { const w = i => { const u = (i - a) / (b - a); return [-.75 - .1 * u, .75 + .1 * u]; }; this.part(k, a, b - 5, o + 1.4, T.second, w, .04); }
        return;
      }
      for (let q = 0; q < 18; q++) { const p = q / 18 * TAU; this.tone(k, a + 3, b, o + .1, q % 2 ? t.s : t.l, i => { const w = .05 + .05 * (i - a) / (b - a); return [p - w * .5, p + w * (q % 2 ? 1 : .15)]; }); }
      this.tone(k, b - 1, b, o + .3, T.accent.b); this.part(k, a, a + 1, 3, T.second, null, 0);
    }

    /* open jacket: the same rings with a wedge of azimuth left out at the front */
    jrange() { const k = this.coat, c = this.cfg, Y = y => k.at(y + this.dy); return c.outer === 'coat' ? [Y(570), k.n - 1, 5] : [Y(570), Y(438), 7.5]; }
    gap(i) { const q = this.coat, y = q.y[i] - this.dy, w = this.cfg.outer === 'coat' ? lerp(.62, .95, sstep(540, 300, y)) : lerp(.6, .95, sstep(560, 440, y)); return [w, TAU - w]; }
    lining() {
      const { T, coat: k, lw } = this, [a, b, o] = this.jrange(); patch(k, a, b, o - 1, null); stroke(T.main.k, lw * 2); fill(this.cfg.outer === 'coat' ? T.accent.s : T.main.s);
      const t = this.torso, Y = y => t.at(y + this.dy); patch(t, Y(592), Y(566), 8, null); stroke(T.main.k, lw * 2); fill(T.main.s); // back of the collar
    }
    jacket() {
      const { T, coat: k, dy, lw, cfg: c } = this, [a, b, o] = this.jrange(), Y = y => k.at(y + dy), sec = i => this.gap(i), coat = c.outer === 'coat';
      this.part(k, a, b, o, T.main, sec, .09); const edge = w => i => { const g = this.gap(i); return [g[0], g[0] + w]; }, edge2 = w => i => { const g = this.gap(i); return [g[1] - w, g[1]]; };
      for (const e of c.plain ? [edge(.16), edge2(.16)] : [edge(.09), edge2(.09)]) this.tone(k, a + 2, c.plain ? Y(470) : b, o + .2, c.plain ? T.main.l : T.accent.b, e);
      if (coat && c.plain) { this.tone(k, Y(392), b, o + .2, T.main.k, [PI - .025, PI + .025]); for (const s of [1, -1]) { ctx.beginPath(); for (let y = 545; y > 425; y -= 12) { pt(k, Y(y), o + .3, PI + s * .55); y === 545 ? ctx.moveTo(ox, oy) : ctx.lineTo(ox, oy); } if (cos(k.mid[Y(490)]) < .1) stroke(T.main.k, lw * .7); } return; }
      if (coat) { this.tone(k, b - 2, b, o + .2, T.accent.b, sec); this.tone(k, Y(392), b, o + .2, T.main.k, [PI - .03, PI + .03]); this.part(k, Y(436), Y(424), o + 1, T.second, i => { const g = this.gap(i); return [g[0] + .25, g[1] - .25]; }, 0); }
      else this.part(k, b - 2, b, o + .6, T.second, sec, 0);
      const f = i => (i - Y(536)) / (Y(496) - Y(536)); // chevrons on the back
      for (const d of [0, 12]) { this.tone(k, Y(536 - d), Y(512 - d), o + .3, d ? T.second.b : T.accent.b, i => { const q = (k.y[i] - dy - 512 + d) / 24; return [PI - .62 * q - .12, PI - .62 * q + .1]; }); this.tone(k, Y(536 - d), Y(512 - d), o + .3, d ? T.second.b : T.accent.b, i => { const q = (k.y[i] - dy - 512 + d) / 24; return [PI + .62 * q - .1, PI + .62 * q + .12]; }); }
    }
    collar() { const { T, dy } = this, t = this.torso, Y = y => t.at(y + dy); this.part(t, Y(588), Y(566), 8.5, T.main, i => { const w = lerp(1.05, .75, (t.y[i] - dy - 566) / -22 + 1); return [w, TAU - w]; }, 0); if (!this.cfg.plain) this.tone(t, Y(588), Y(585), 8.8, T.accent.b, [1.05, TAU - 1.05]); }

    sword() {
      const M = this.V[CHEST], { T, lw } = this, z = -30 - (this.cfg.outer === 'none' ? 0 : 8), A = [-52, 118, z], B = [58, -118, z - 6], at = q => A.map((v, r) => lerp(v, B[r], q));
      const seg = (a, b, w, t) => { line3(M, [at(a), at(b)]); stroke(t.k, w + lw * 2); stroke(t.b, w); };
      seg(.26, 1, 9, T.main); seg(.4, .43, 9, T.accent); seg(.95, 1, 8, T.metal); seg(-.04, .22, 6, T.accent); line3(M, [at(.225), at(.24)]); stroke(T.metal.k, 19 + lw); stroke(T.metal.b, 18);
      ctx.beginPath(); stroke(T.main.k, 1);
    }

    /* one hair strand: a tapered ribbon along its simulated centre line */
    strand(L, t, dark) {
      const s = L.s, n = L.n, S = this.hs * this.cfg.height, lx = SX, ly = SY, g = L.round ? 1 : .5 + .5 * abs(L.v);
      let nx = 1, ny = 0;
      for (let i = 0; i < n; i++) {
        const a = max(0, i - 1) * 3, b = min(n - 1, i + 1) * 3, tx = s[b] - s[a], ty = -(s[b + 1] - s[a + 1]), l = hypot(tx, ty); if (l > .5) { nx = -ty / l; ny = tx / l; } if (nx > 0 && 0) nx = nx;
        const w = L.w[i] * S * g, x = s[i * 3], y = -s[i * 3 + 1]; lx[i] = x + nx * w; ly[i] = y + ny * w; lx[n + i] = x - nx * w; ly[n + i] = y - ny * w; lx[2 * n + i] = x; ly[2 * n + i] = y;
      }
      const run = (o, rev, first) => { for (let k = 0; k < n; k++) { const i = o + (rev ? n - 1 - k : k); if (!k) { first ? ctx.moveTo(lx[i], ly[i]) : ctx.lineTo(lx[i], ly[i]); } else if (k < n - 1) { const j = rev ? i - 1 : i + 1; ctx.quadraticCurveTo(lx[i], ly[i], (lx[i] + lx[j]) / 2, (ly[i] + ly[j]) / 2); } else ctx.lineTo(lx[i], ly[i]); } };
      const col = L.tip ? this.T.hair2 : t; ctx.beginPath(); run(0, 0, 1); run(n, 1, 0); ctx.closePath(); stroke(t.k, this.lw * 1.5); fill(dark ? col.s : L.lite && !L.tip ? t.m : col.b); if (dark) return;
      // shadow on the side away from the light
      const r = lx[(n >> 1)] > lx[n + (n >> 1)] ? 0 : n; for (let i = 0; i < n; i++) { lx[2 * n + i] = lerp(lx[2 * n + i], lx[r + i], .38); ly[2 * n + i] = lerp(ly[2 * n + i], ly[r + i], .38); }
      ctx.beginPath(); run(2 * n, 0, 1); run(r, 1, 0); ctx.closePath(); fill(col.s);
    }

    head(Ls) {
      const { T, cfg: c, V, lw, hs, skull: k } = this, H = V[HEAD], n = k.n, S = hs * c.height;
      const fx = H[6] / c.height, fz = H[8] / c.height, prof = sstep(.62, .97, abs(fx)) * (fz > -.5 ? 1 : 0), th = pow(2 * fx * fz, 2) * (fz > 0 ? 1 : 0), side = fx >= 0 ? 1 : -1;
      for (let i = 0; i < n; i++) k.f[i] = this.skullF[i] + this.nose[i] * prof; k.pose(V, this.bind);
      const P3 = (x, y, z) => { x *= hs; y = y * hs - 20; z = z * hs + 6; ox = H[0] * x + H[3] * y + H[6] * z + H[9]; oy = -(H[1] * x + H[4] * y + H[7] * z + H[10]); return (H[2] * x + H[5] * y + H[8] * z) * this.cp - (H[1] * x + H[4] * y + H[7] * z) * this.sp; };
      const ear = s => { // drawn behind the face, or on top of the hair when its side faces us
        const e = c.ears === 'elf', q = e ? [[0, 30, 2], [14, 42, -8], [36, 62, -26], [14, 54, -14], [2, 52, -6]] : [[0, 30, 3], [5, 33, -3], [9, 46, -9], [6, 53, -7], [0, 53, 0]];
        ctx.beginPath(); q.forEach((p, i) => { P3(s * (39 + p[0]), p[1], p[2] - 2); if (!i) ctx.moveTo(ox, oy); else { const x = ox, y = oy, r = q[min(i + 1, q.length - 1)]; P3(s * (39 + (p[0] + r[0]) / 2), (p[1] + r[1]) / 2, (p[2] + r[2]) / 2 - 2); ctx.quadraticCurveTo(x, y, ox, oy); } }); stroke(T.skin.k, lw * 1.8); fill(T.skin.b);
        ctx.beginPath(); P3(s * 42, 36, -2); ctx.moveTo(ox, oy); P3(s * (e ? 58 : 45), e ? 53 : 48, e ? -16 : -8); ctx.lineTo(ox, oy); stroke(T.skin.s, lw * 1.4);
        if (c.earrings) { P3(s * 42, 27, 0); const w = clamp(this.pose[K.wind] * 4, 0, 4) * -fx; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + w, oy + 9); stroke(T.metal.b, 1.2); ctx.beginPath(); ctx.moveTo(ox + w, oy + 8); ctx.lineTo(ox + w + 3, oy + 15); ctx.lineTo(ox + w, oy + 23); ctx.lineTo(ox + w - 3, oy + 15); ctx.closePath(); stroke(T.accent.k, 1.4); fill(T.accent.b); }
      };
      const es = s => s * H[2] / c.height; for (const s of [1, -1]) if (es(s) <= .12) ear(s);
      if (c.mask && fz > -.4) { const k = this.skull; if (patch(k, k.at(53), k.at(31), 3.2, i => { const w = 1.32 - .3 * abs(k.y[i] - 42) / 11; return [-w, w]; })) { stroke('#1a1026', lw * 2); fill('#4a2a66'); } }
      if (fz > -.45) this.faceFront(P3, H, fx, fz, th, side, Ls);
      // hair over the head: cap with a face-shaped opening, then strands by depth
      const cap = this.cap, open = i => { const y = cap.y[i], w = y > 95 ? 0 : y > 84 ? lerp(0, .85, (95 - y) / 11) : y > 60 ? lerp(.85, 1.3, (84 - y) / 24) : y > 34 ? lerp(1.3, 1.48, (60 - y) / 26) : lerp(1.48, 2.1, (34 - y) / 20); return [w, TAU - w]; };
      if (patch(cap, 0, cap.n - 1, 0, open)) { stroke(T.hair.k, lw * 1.6); fill(T.hair.b); }
      for (const s of [1, -1]) if (es(s) > .12 && c.ears === 'elf') ear(s);
      const G = { back: 0, side: 1, bang: 2 }, F = Ls.filter(L => L.v >= -.08 && L.grp[0] !== 't').sort((a, b) => fz < 0 ? a.v - b.v : G[a.grp] - G[b.grp] || a.v - b.v);
      for (const L of F) this.strand(L, T.hair); if (c.ears !== 'elf' && 'pony twin short'.includes(c.style)) for (const s of [1, -1]) if (es(s) > .12) ear(s);
      if (c.scarf !== 'none') { patch(cap, 0, cap.n - 1, 5, i => { const y = cap.y[i], w = y > 92 ? 0 : y > 60 ? lerp(.5, 1.25, (92 - y) / 32) : 1.3; return [w, TAU - w]; }); stroke(T.scarf.k, lw * 2); fill(T.scarf.b); }
      if (c.beard) this.beard(P3, k, fz);
      if (c.flowers) { const M = H, S = this.hs; for (let q = 0; q < 11; q++) { const a = q / 11 * TAU, x = sin(a) * 47 * S, y = (94 + 5 * cos(a * 3)) * S - 20, z = (cos(a) * 50 - 5) * S + 6, d = (M[2] * x + M[5] * y + M[8] * z) * this.cp - (M[1] * x + M[4] * y + M[7] * z) * this.sp; if (d < -4) continue; const X = M[0] * x + M[3] * y + M[6] * z + M[9], Y = -(M[1] * x + M[4] * y + M[7] * z + M[10]); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(X + cos(i / 5 * TAU) * 5, Y + sin(i / 5 * TAU) * 5, 4.6, 0, TAU); stroke('#8d5a70', lw); fill(q % 3 ? '#fff6f0' : '#ffc9d2'); } ctx.beginPath(); ctx.arc(X, Y, 3, 0, TAU); fill('#f2c14e'); } }
      if (c.hat === 'none' && c.scarf === 'none') this.shine(cap); if (fz > .05) this.brows(P3, H, fx, fz);
      if (c.eyewear !== 'none' && fz > -.35) this.eyewear(P3, H, fx, fz);
      if (c.headset !== 'none') this.headset(1);
      const tails = Ls.filter(L => L.grp[0] === 't' && L.v >= -.08); for (const L of tails) this.strand(L, T.hair);
      if (c.style === 'pony' || c.style === 'twin') for (const q of c.style === 'pony' ? [[0, 91, -53]] : [[46, 89, -23], [-46, 89, -23]]) { const d = P3(...q); if (d > -14) { ctx.beginPath(); ctx.ellipse(ox, oy, 8 * S, 6.5 * S, fx * .6, 0, TAU); stroke(T.accent.k, lw * 1.6); fill(T.accent.b); } }
    }
    shine(cap) { // the ring of light follows the camera, so it is placed by view angle
      const t = this.T.hair, y = 92, i = cap.at(y); span(cap, i, 6); const l = sL + .42, r = sR - .8, N = 9, top = [], bot = [];
      for (let q = 0; q <= N * 2; q++) { const u = q / N / 2, e = sin(u * PI); pt(cap, i, 6, lerp(l, r, u)); oy -= e * 6; top.push([ox, oy - e * 2]); bot.push([ox, oy + (q % 2 ? 1 + 2 * e : (q % 4 ? 12 : 7) * pow(e, .7))]); }
      ctx.beginPath(); top.forEach((p, q) => q ? ctx.lineTo(...p) : ctx.moveTo(...p));
      for (let q = N * 2; q > 0; q -= 2) { ctx.lineTo(...bot[q]); ctx.quadraticCurveTo(bot[q - 1][0], bot[q - 1][1] - 1, ...bot[q - 2]); } ctx.closePath(); ctx.globalAlpha = .6; fill(t.l); ctx.globalAlpha = 1;
    }

    /* affine frame for a flat feature lying on the face: u along the tangent, v down */
    frameAt(P3, H, x, y, z, slope, floor_) {
      const S = this.hs * this.cfg.height, h = this.cfg.height, tx = cos(slope), tz = -sin(slope), ux = (H[0] * tx + H[6] * tz) / h, uy = -(H[1] * tx + H[7] * tz) / h, nz = (H[2] * sin(slope) + H[8] * cos(slope)) / h;
      const l = abs(ux) || 1e-3, q = sstep(-.02, .22, nz), k = (floor_ + (1 - floor_) * l) * q / l; P3(x, y, z); const vx = -H[3] / h, vy = H[4] / h; ctx.save(); ctx.transform(ux * k * S, uy * q * S, vx * S, vy * S, ox, oy); return nz;
    }
    faceFront(P3, H, fx, fz, th, side, Ls) {
      const { T, cfg: c, lw, skull: k, ex } = this, n = k.n, m = c.frame, sk = T.skin;
      ctx.beginPath(); // silhouette with the three-quarter cheek corrective on the leading side
      for (let i = 0; i < n; i++) { span(k, i, 0); pt(k, i, 0, sL); if (side < 0) ox -= this.cheek[i] * th; i ? ctx.lineTo(ox, oy) : ctx.moveTo(ox, oy); }
      for (let i = n - 1; i >= 0; i--) { span(k, i, 0); pt(k, i, 0, sR); if (side > 0) ox += this.cheek[i] * th; ctx.lineTo(ox, oy); } ctx.closePath(); stroke(sk.k, lw * 1.9); fill(sk.b);
      ctx.save(); ctx.clip();
      if (patch(k, k.at(58), n - 1, 0, null, 1, .74 - .1 * abs(fx), 0)) fill(sk.s);
      // shadow the fringe throws on the forehead
      ctx.save(); ctx.translate(1.5, 5); ctx.beginPath(); const W = this.lw; this.lw = 0; for (const L of Ls) if ((L.grp === 'bang' || L.grp === 'side') && L.v > -.1) this.shadowStrand(L, sk.s); this.lw = W; ctx.restore();
      if (fz > -.3) {
        // blush
        for (const s of [1, -1]) { this.frameAt(P3, H, s * 23, 27.5, 27, s * .5, .1); ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 3.4, 0, 0, TAU); ctx.globalAlpha = this.blush; fill('#ff5a6e'); ctx.globalAlpha = 1; ctx.beginPath(); for (const q of [-3, 0, 3]) { ctx.moveTo(q + .9, -1.6); ctx.lineTo(q - .9, 1.6); } ctx.globalAlpha = .5; stroke('#e2506a', .8); ctx.restore(); }
        // nose: a tick from the front, a short bridge at three quarters
        if (abs(fx) < .93) { P3(0, 29, 43.5); const x = ox, y = oy; P3(0, 25.6, 38); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + side * .6, y + 2.6, lerp(ox, x, .3), oy); stroke(sk.k, 1.1); ctx.beginPath(); P3(side * -1, 33, 39); ctx.moveTo(ox, oy); ctx.lineTo(x, y); ctx.lineTo(ox - side * (.8 + 2 * abs(fx)), y + 1); fill(sk.s); if (m > .5 || abs(fx) > .3) { ctx.beginPath(); P3(0, 40, 37.5); ctx.moveTo(ox, oy); P3(0, 31, 42); ctx.lineTo(ox, oy); ctx.globalAlpha = clamp(abs(fx) * 1.4, .25, .8); stroke(sk.s, 1.3); ctx.globalAlpha = 1; } }
        this.mouth(P3, H, fx); for (const s of [1, -1]) this.eye(P3, H, s, fx);
        if (c.mole) { const d = this.frameAt(P3, H, -21, 31, 29, -.45, .1); ctx.beginPath(); ctx.arc(0, 0, .95, 0, TAU); if (d > .05) fill(sk.k); ctx.restore(); }
      }
      ctx.restore();
    }
    shadowStrand(L, col) { const s = L.s, n = L.n, S = this.hs * this.cfg.height * (.5 + .5 * abs(L.v)); ctx.beginPath(); for (let i = 0; i < n; i++) ctx[i ? 'lineTo' : 'moveTo'](s[i * 3] - L.w[i] * S, -s[i * 3 + 1]); for (let i = n - 1; i >= 0; i--) ctx.lineTo(s[i * 3] + L.w[i] * S, -s[i * 3 + 1]); fill(col); }

    eye(P3, H, s, fx) {
      const { T, cfg: c, ex, lw } = this, m = c.frame, Z = c.eyeSize, op = max(.0, ex[0] * (s < 0 ? ex[1] : 1) * (c.expression === 'wink' && s < 0 ? 1 : this.eyeO)), hw = 12.3 * Z, hh = lerp(10.6, 7.6, m) * Z;
      const nz = this.frameAt(P3, H, s * 19.2, 43.5, 31.5, s * .42, .3); if (nz < .02) { ctx.restore(); return; }
      ctx.transform(1, -s * c.eyeTilt * .9, 0, 1, 0, 0); const X = v => s * v * hw, up = -hh * op, lo = hh * .82, cl = (1 - min(1, op)) * hh * .5; // cl: lid drops to the lower lash line when shut
      const lid = () => { ctx.moveTo(X(-.98), 2.6 + cl * .6); ctx.bezierCurveTo(X(-.72), up * .92 + cl, X(-.05), up * 1.24 + cl, X(.58), up * .82 + cl); ctx.quadraticCurveTo(X(.92), up * .5 + cl, X(1.02), -.4 + cl * .8); };
      if (op > .12) {
        ctx.beginPath(); lid(); ctx.bezierCurveTo(X(.86), lo * .8, X(.3), lo * 1.08, X(-.25), lo); ctx.quadraticCurveTo(X(-.75), lo * .8, X(-.98), 2.6); ctx.closePath(); fill('#fffdfb'); ctx.save(); ctx.clip();
        const g = clamp(-this.look * 6 + fx * .6, -2, 2), ix = g - s * .8, r = 7.1 * Z, ry = lerp(9.9, 7.9, m) * Z, iy = -.6;
        ctx.beginPath(); ctx.ellipse(ix, iy, r, ry, 0, 0, TAU); fill(T.eye.d); ctx.beginPath(); ctx.ellipse(ix, iy + .5, r * .86, ry * .88, 0, 0, TAU); fill(T.eye.b);
        ctx.beginPath(); ctx.ellipse(ix, iy + ry * .5, r * .66, ry * .42, 0, 0, TAU); fill(T.eye.l); ctx.beginPath(); ctx.ellipse(ix, iy - ry * .5, r * .95, ry * .55, 0, 0, TAU); ctx.globalAlpha = .75; fill(T.eye.d); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.ellipse(ix, iy + .4, r * .36, ry * .42, 0, 0, TAU); fill('#160a18');
        ctx.beginPath(); ctx.ellipse(0, up - 1.4, hw * 1.1, hh * .62, 0, 0, TAU); ctx.globalAlpha = .3; fill('#5a3a6a'); ctx.globalAlpha = 1; // lid shadow
        ctx.beginPath(); ctx.ellipse(ix - r * .42, iy - ry * .42, r * .34, ry * .27, -.3, 0, TAU); ctx.ellipse(ix + r * .42, iy + ry * .42, r * .17, ry * .13, 0, 0, TAU); fill('#ffffff'); ctx.restore();
      }
      const ink = mix(c.hair, '#150a14', .82), w = lerp(1, .7, m); // upper lash: thin at the nose, heavy and winged outside
      ctx.beginPath(); lid(); ctx.lineTo(X(1.32), up * .62 + cl - 1.8 * w); ctx.quadraticCurveTo(X(.98), up * .85 + cl - 1.4 * w, X(.72), up * 1.0 + cl - 2.2 * w); ctx.bezierCurveTo(X(.1), up * 1.32 + cl - 2.9 * w, X(-.72), up * 1.05 + cl - 1.4 * w, X(-1.06), 3 + cl * .6); ctx.closePath(); fill(ink);
      if (m < .6) { ctx.beginPath(); ctx.moveTo(X(.8), up * .7 + cl); ctx.lineTo(X(1.28), up * 1.02 + cl); ctx.lineTo(X(.98), up * .45 + cl); fill(ink); }
      ctx.beginPath(); ctx.moveTo(X(.98), 0 + cl); ctx.quadraticCurveTo(X(.86), lo * .72, X(.3), lo * 1.02); stroke(ink, 1.1); ctx.beginPath(); ctx.moveTo(X(.3), lo * 1.02); ctx.lineTo(X(-.3), lo * 1.03); stroke(T.skin.k, .7);
      ctx.beginPath(); ctx.moveTo(X(-.6), up * 1.12 + cl - 3.6); ctx.quadraticCurveTo(X(.1), up * 1.32 + cl - 5.2, X(.82), up * .95 + cl - 4.2); stroke(T.skin.k, .8);
      if (this.tear > .02) { const q = (this.time * .45 + (s > 0 ? .5 : 0)) % 1, y = lo + 1 + q * q * 17; ctx.globalAlpha = min(1, this.tear) * (q > .8 ? (1 - q) * 5 : 1); ctx.beginPath(); ctx.moveTo(X(.25), y - 6); ctx.quadraticCurveTo(X(.25) + 4.4, y + 3.4, X(.25), y + 3.6); ctx.quadraticCurveTo(X(.25) - 4.4, y + 3.4, X(.25), y - 6); fill('#e4f3ff'); ctx.beginPath(); ctx.moveTo(X(-.6), lo * .95); ctx.quadraticCurveTo(0, lo * 1.3, X(.7), lo * .8); stroke('#e4f3ff', 1.8); ctx.globalAlpha = 1; }
      ctx.restore();
    }
    brows(P3, H, fx, fz) {
      const { cfg: c, ex } = this, m = c.frame, ink = mix(c.hair, '#1c0f1a', lum(c.hair) > .4 ? .45 : .6);
      for (const s of [1, -1]) { const nz = this.frameAt(P3, H, s * 19.5, 60.5 + ex[2] - m * 3, 35, s * .42, .3); if (nz > .06) { const X = v => s * v * 11.5, k = ex[3] * 6, w = lerp(1.5, 2.6, m); ctx.beginPath(); ctx.moveTo(X(-.86), k * .9 - w * .4); ctx.quadraticCurveTo(X(.1), -k * .55 - 3.2, X(1.08), -k * .35 + 1.4); ctx.quadraticCurveTo(X(.1), -k * .55 - 2.6 + w * 1.5, X(-.82), k * .9 + w); ctx.closePath(); ctx.globalAlpha = .92; fill(ink); ctx.globalAlpha = 1; } ctx.restore(); }
    }
    mouth(P3, H, fx) {
      const { T, cfg: c, ex } = this, sm = ex[4], op = max(ex[5] * (this.talk > .01 ? .6 : 1), 0) + this.talk * .3, w = 7.4 * ex[6], q = ex[7]; this.frameAt(P3, H, 0, 15.4, 35.4, 0, .5);
      const L = -sm * 2.2 + q * .9, R = -sm * 2.2 - q * 1.8, mid = sm * 1.6 - .2; // corner heights
      if (op > .04) { const h = op * 15; ctx.beginPath(); ctx.moveTo(-w, L); ctx.quadraticCurveTo(0, mid + .6, w, R); ctx.bezierCurveTo(w * .75, h * .9, -w * .75, h * .9, -w, L); ctx.closePath(); fill('#7a1f33'); ctx.save(); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, h * .82, w * .62, h * .34, 0, 0, TAU); fill('#ee7d86'); ctx.beginPath(); ctx.rect(-w, -4, w * 2, 5.2 + op); fill('#ffffff'); ctx.restore(); ctx.beginPath(); ctx.moveTo(-w, L); ctx.quadraticCurveTo(0, mid + .6, w, R); ctx.bezierCurveTo(w * .75, h * .9, -w * .75, h * .9, -w, L); stroke(T.skin.k, 1); }
      else { ctx.globalAlpha = lerp(.75, .22, c.frame); ctx.beginPath(); ctx.moveTo(-w * .72, L * .6); ctx.quadraticCurveTo(-w * .3, mid - 2.6, 0, mid - 1.4); ctx.quadraticCurveTo(w * .3, mid - 2.6, w * .72, R * .6); ctx.quadraticCurveTo(0, mid + 5.6, -w * .72, L * .6); fill(c.lips); ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(-w, L); ctx.quadraticCurveTo(0, mid * 2 + .8, w, R); stroke(T.skin.k, 1.25); ctx.beginPath(); ctx.ellipse(-1.4, mid + 1.9, 1.7, .6, 0, 0, TAU); ctx.globalAlpha = .6; fill('#ffffff'); ctx.globalAlpha = 1; }
      ctx.restore();
    }
    /* ---------- WN: period pieces ---------- */
    beard(P3, k, fz) {
      const t = this.T.hair, a = k.at(20), b = k.n - 1; if (fz < -.6) return;
      if (patch(k, a, b, 4.5, i => { const w = lerp(1.75, 1.2, (i - a) / (b - a)), g = k.y[i] > 9 ? .42 : 0; return [g, w]; })) { stroke(t.k, this.lw * 1.4); fill(t.b); }
      if (patch(k, a, b, 4.5, i => { const w = lerp(1.75, 1.2, (i - a) / (b - a)), g = k.y[i] > 9 ? .42 : 0; return [-w, -g]; })) { stroke(t.k, this.lw * 1.4); fill(t.b); }
      if (fz > -.1) for (const s of [1, -1]) { ctx.beginPath(); P3(0, 22, 42); ctx.moveTo(ox, oy); P3(s * 9, 22, 39); const x = ox, y = oy; P3(s * 17, 15, 30); ctx.quadraticCurveTo(x, y, ox, oy); P3(s * 8, 16.5, 40); ctx.lineTo(ox, oy); ctx.closePath(); stroke(t.k, this.lw); fill(t.b); }
    }
    hat(layer) { // brim: a ring of quads split into the halves behind and in front of the head; crown: a hull
      const { T, cfg: c, lw } = this, M = this.V[HEAD], S = this.hs, top = c.hat === 'top', t = T.hat, v = lerp(1, c.volume, .6), tilt = top ? .03 : -.1;
      const base = top ? 90 : 93, P = (x, y, z) => { const y1 = (y - base) * cos(tilt) - z * sin(tilt) + base, z1 = (y - base) * sin(tilt) + z * cos(tilt); return [x * S, y1 * S - 20, z1 * S + 6]; };
      const pr = q => { const [x, y, z] = q; ox = M[0] * x + M[3] * y + M[6] * z + M[9]; oy = -(M[1] * x + M[4] * y + M[7] * z + M[10]); return (M[2] * x + M[5] * y + M[8] * z) * this.cp - (M[1] * x + M[4] * y + M[7] * z) * this.sp; };
      const N = 40, w = top ? 15 : 30, rx = 47 * v, zc = -5, rz = 53 * v, Q = [];
      const ring = (u, k) => { const a = u / N * TAU, s = sin(a), k2 = cos(a), r = w * k, droop = top ? 5 * s * s * k : -(9 * s * s + 3 * (k2 < 0 ? k2 * k2 : 0)) * k; return P(s * (rx + r), base + droop, zc + k2 * (rz + r)); };
      for (let u = 0; u < N; u++) { const p = [ring(u, 0), ring(u + 1, 0), ring(u + 1, 1), ring(u, 1)]; let d = 0; const xy = p.map(q => { d += pr(q); return [ox, oy]; }); let A = 0; xy.forEach((a, i) => { const b = xy[(i + 1) % 4]; A += a[0] * b[1] - b[0] * a[1]; }); if ((d > 0 ? 1 : -1) === layer) Q.push([xy, A, d]); }
      const quads = f => { ctx.beginPath(); for (const [q, A] of Q) if (f(A)) { q.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); } };
      const below = M[5] * this.cp - M[4] * this.sp <= 0, brim = () => { quads(() => 1); stroke(t.k, lw * 2.4); quads(A => A > 0); stroke(t.s, .8); fill(t.s); quads(A => A <= 0); stroke(t.b, .8); fill(t.b); };
      if (layer < 0) return brim(); if (!below) brim(); // seen from below, the front of the brim comes before the crown
      const R = top ? [[base, 0], [base + 36, -1.5], [base + 74, 3]] : [[base, 0], [base + 22, -3], [base + 32, -11], [base + 37, -26]], hr = (i, f = 0) => { const [y, g] = R[i]; for (let q = 0; q < 16; q++) { const a = q / 16 * TAU; hp(M, ...P(sin(a) * (rx + g + f), y, zc + cos(a) * (rz + g + f))); } };
      const bh = top ? 13 : 12, ring2 = (y, f) => { for (let q = 0; q < 16; q++) { const a = q / 16 * TAU; hp(M, ...P(sin(a) * (rx + f), y, zc + cos(a) * (rz + f))); } };
      const crown = () => { ring2(base + bh, 0); R.forEach((_, i) => i && hr(i)); hull(); stroke(t.k, lw * 2); fill(t.b); ctx.save(); ctx.clip(); pr(P(0, base, 0)); ctx.beginPath(); ctx.rect(ox - 200, oy - 260, 400, 400); ctx.arc(ox - rx * .5, oy - (top ? 34 : 24), rx * (top ? 1.25 : 1.16), 0, TAU, true); ctx.fillStyle = t.s; ctx.fill('evenodd'); ctx.restore(); };
      const ribbon = () => { ring2(base + 1, 1.2); ring2(base + bh, 1.2); hull(); stroke(T.band.k, lw); fill(T.band.b); };
      if (M[5] * this.cp - M[4] * this.sp > 0) { ribbon(); crown(); } else { crown(); ribbon(); }
      if (!top) { const d = pr(P(rx * .8, base + 8, zc + rz * .72)); if (d > -8) { const x = ox, y = oy; for (const [a, r, col] of [[0, 9, T.second], [2.2, 7.5, T.band], [4.2, 7.5, T.second]]) { ctx.beginPath(); for (let q = 0; q <= 10; q++) { const e = a + q / 10 * TAU, rr = r * (q % 2 ? .55 : 1); ctx[q ? 'lineTo' : 'moveTo'](x + cos(a) * 7 + cos(e) * rr, y + sin(a) * 5 + sin(e) * rr); } ctx.closePath(); stroke(col.k, lw); fill(col.b); } } }
      if (below) brim();
    }
    drapeCape() { // grow the rings so the arms stay underneath
      const k = this.cape, B = this.B, C = B[CHEST], y0 = 482 + this.dy, E = [0, 1].map(i => { const p = B[FORE + i], d = [p[9] - C[9], p[10] - C[10], p[11] - C[11]]; return [0, 3, 6].map(r => C[r] * d[0] + C[r + 1] * d[1] + C[r + 2] * d[2]); }), W = this.sway;
      const X = max(abs(E[0][0]), abs(E[1][0])) + 13, F = max(E[0][2], E[1][2]) + 12, K_ = max(-E[0][2], -E[1][2]) + 12;
      for (let i = 0; i < k.n; i++) { const q = sstep(555 + this.dy, 470 + this.dy, k.y[i]), u = clamp((580 + this.dy - k.y[i]) / 140, 0, 1); k.a[i] = max(this.capeA[i], X * q); k.f[i] = max(this.capeF[i], F * q); k.b[i] = max(this.capeB[i], K_ * q) + abs(W[1]) * .3 * u; k.rest[i * 3] = W[0] * .5 * u * u; k.rest[i * 3 + 2] = -2 + W[1] * .5 * u * u; }
    }
    capeSec() { const k = this.cape; return i => { const w = lerp(.1, .5, sstep(585 + this.dy, 434 + this.dy, k.y[i])); return [w, TAU - w]; }; }
    capeBack() { const k = this.cape, t = this.T.mantle; patch(k, 0, k.n - 1, -1, null); stroke(t.k, this.lw * 2); fill(t.s); }
    capeFront() {
      const k = this.cape, t = this.T.mantle, sec = this.capeSec(), lw = this.lw, n = k.n - 1; this.part(k, 0, n, 0, t, sec, .07);
      for (let q = 0; q < 7; q++) { const p = .75 + q / 6 * (TAU - 1.5); this.tone(k, 9 + q % 2 * 4, n, .2, t.s, i => { const w = .05 * (i / n); return [p - w, p + w]; }); }
      this.tone(k, n - 2, n, .3, t.k, sec); this.part(k, 0, 3, 1.5, t, null, 0);
      if (cos(k.mid[3]) > .05) { pt(k, 4, 3, 0); const x = ox, y = oy, a = this.T.accent; ctx.beginPath(); for (const s of [1, -1]) { ctx.moveTo(x, y); ctx.bezierCurveTo(x + s * 8, y - 11, x + s * 17, y - 5, x + s * 14, y + 2); ctx.bezierCurveTo(x + s * 12, y + 7, x + s * 5, y + 4, x, y); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + s * 5, y + 12, x + s * 7 + this.sway[0] * .2, y + 26); ctx.lineTo(x + s * 2, y + 24); ctx.closePath(); } stroke(a.k, lw * 1.6); fill(a.b); }
    }
    stick() { // from the fist to the ground, or raised when stickA > 0
      const W = this.V[HAND + 1], R = this.root, k = this.stickA, { T, lw } = this, h = 14, x = W[9] - W[3] * h, y = W[10] - W[4] * h, len = 330;
      const by = (y + 0) / (this.cp * this.cfg.height), L = min(len, max(120, by)), d = [lerp(-14, -90, k), lerp(-L, 300, k), lerp(26, 60, k)], X = R[0] * d[0] + R[3] * d[1] + R[6] * d[2], Y_ = R[1] * d[0] + R[4] * d[1] + R[7] * d[2];
      const seg = (a, b, w, t) => { ctx.beginPath(); ctx.moveTo(x + X * a, -(y + Y_ * a)); ctx.lineTo(x + X * b, -(y + Y_ * b)); stroke(t.k, w + lw * 2); stroke(t.b, w); }, w = tones('#5d3d2c'), g = tones('#e3b13c');
      seg(-.06, 1, 6, w); for (const q of [.2, .42, .6, .8]) { ctx.beginPath(); ctx.arc(x + X * q, -(y + Y_ * q), 4.4, 0, TAU); fill(w.b); } ctx.beginPath(); ctx.arc(x - X * .07, -(y - Y_ * .07), 7, 0, TAU); stroke(g.k, lw * 2); fill(this.cfg.stick === 'gold' ? g.b : w.b);
    }
    eyewear(P3, H, fx, fz) {
      const { T, cfg: c } = this, vis = c.eyewear === 'visor';
      if (vis) { const k = this.skull, a = k.at(54), b = k.at(34); patch(k, a, b, 5, [-1.45, 1.45]); stroke(T.accent.k, 2.6); ctx.globalAlpha = .55; fill(T.accent.b); ctx.globalAlpha = .8; if (patch(k, k.at(52), k.at(47), 5.2, [-1.1, .2])) fill(T.accent.l); ctx.globalAlpha = 1; }
      else for (const s of [1, -1]) { const nz = this.frameAt(P3, H, s * 19.5, 41.5, 38, s * .3, .25); if (nz > .03) { ctx.beginPath(); ctx.roundRect(-13.5, -9.5, 27, 20, 7); ctx.globalAlpha = .16; fill('#ffffff'); ctx.globalAlpha = 1; stroke(T.accent.b, 1.9); } ctx.restore(); if (nz > .03) { P3(s * 33, 45, 34); ctx.beginPath(); ctx.moveTo(ox, oy); P3(s * 43, 47, 6); if (s * H[2] > 0) { ctx.lineTo(ox, oy); stroke(T.accent.b, 1.7); } if (s > 0) { P3(-6, 43, 40); ctx.beginPath(); ctx.moveTo(ox, oy); P3(6, 43, 40); ctx.lineTo(ox, oy); stroke(T.accent.b, 1.9); } } }
    }
    headset(layer) {
      const { T, cfg: c, lw } = this, M = this.V[HEAD], S = this.hs, v = lerp(1, c.volume, .7), cup = s => { const d = s * M[2]; if ((d > 0 ? 1 : -1) !== layer) return; for (const [x, r] of [[44 * v, 15], [55 * v, 13]]) for (let q = 0; q < 12; q++) hp(M, s * x * S, (44 + r * cos(q * TAU / 12)) * S - 20, (r * sin(q * TAU / 12) - 4) * S + 6); hull(); stroke(T.main.k, lw * 2); fill(T.main.b); for (let q = 0; q < 12; q++) hp(M, s * 55.5 * v * S, (44 + 9 * cos(q * TAU / 12)) * S - 20, (9 * sin(q * TAU / 12) - 4) * S + 6); hull(); fill(T.accent.b); };
      if (layer > 0) { const p = []; for (let q = 0; q <= 16; q++) { const a = (q / 16 - .5) * PI * 1.02; p.push([sin(a) * 51 * v * S, (52 + cos(a) * 63) * S - 20, 6]); } line3(M, p); stroke(T.main.k, 8 + lw); stroke(T.main.b, 7); stroke(T.main.l, 1.6);
        if (c.headset === 'cat') for (const s of [1, -1]) { for (const [a, b] of [[14, 113], [41, 98], [35, 141]]) for (const z of [-3, 3]) hp(M, s * a * S, b * S - 20, z + 6); hull(); stroke(T.main.k, lw * 2.4); fill(T.main.b); for (const [a, b] of [[21, 113], [37, 104], [33, 132]]) hp(M, s * a * S, b * S - 20, 10); hull(); if (M[8] > 0) fill(T.accent.b); } }
      for (const s of [1, -1]) cup(s);
    }

    rig() { // what the maths sees
      ctx.globalAlpha = .9; const V = this.V;
      for (const c of [this.torso, ...this.arms, ...this.legs, this.skull]) { ctx.beginPath(); for (let i = 0; i < c.n; i += 3) { for (let q = 0; q <= 16; q++) { pt(c, i, 0, q / 16 * TAU); q ? ctx.lineTo(ox, oy) : ctx.moveTo(ox, oy); } } stroke('rgba(255,255,255,.75)', .8); }
      ctx.beginPath(); for (const L of this.locks) if (L.dyn < 99) for (let i = L.dyn; i < L.n; i++) { ctx.moveTo(L.s[i * 3] + 1.6, -L.s[i * 3 + 1]); ctx.arc(L.s[i * 3], -L.s[i * 3 + 1], 1.6, 0, TAU); } fill('#ffe14a');
      ctx.beginPath(); for (let i = 1; i < NB; i++) { const p = V[PARENT[i]]; ctx.moveTo(p[9], -p[10]); ctx.lineTo(V[i][9], -V[i][10]); } stroke('#ffe14a', 2.4); ctx.beginPath(); for (const m of V) { ctx.moveTo(m[9] + 4, -m[10]); ctx.arc(m[9], -m[10], 4, 0, TAU); } fill('#ffe14a'); stroke('#1a1018', 1.2); ctx.globalAlpha = 1;
    }
  }
  const SX = new Float32Array(48), SY = new Float32Array(48);

  /* Bake angles x frames into one canvas. Drawing a baked character is a single drawImage. */
  function bake(cfg, { anim = 'walk', angles = 16, frames = 12, size = 128, period } = {}) {
    const ch = new Character(cfg), w = round(size * .8), cv = document.createElement('canvas'); cv.width = w * angles; cv.height = size * frames; const g = cv.getContext('2d'), T = period || { walk: TAU / 5.6, run: TAU / 9.6, dance: TAU / 2.3, guard: TAU / 2.5, idle: TAU / .8 }[anim] || TAU / 2.2, s = size / 800;
    ch.anim = anim; ch.mixT = 1; const step = (a, f) => { ch.turnTo(a * 360 / angles); ch.time = f / frames * T; ch.settle(); g.save(); g.beginPath(); g.rect(a * w, f * size, w, size); g.clip(); ch.draw(g, (a + .5) * w, (f + 1) * size - size * .045, s, { line: 2.2 }); g.restore(); };
    for (let a = 0; a < angles; a++) for (let f = 0; f < frames; f++) step(a, f);
    return { canvas: cv, w, h: size, angles, frames, period: T, draw(g, x, y, yawDeg, t, k = 1) { const a = ((round(yawDeg / 360 * angles) % angles) + angles) % angles, f = floor(t / T * frames) % frames; g.drawImage(cv, a * w, f * size, w, size, x - w * k / 2, y - size * k * .955, w * k, size * k); } };
  }

  root.Turnaround = { Character, bake, ANIM, EXPR, HANDS, P, sit, pose: K, BONE: { PELVIS, CHEST, HEAD, ARM, FORE, HAND }, DEFAULTS, ANIMATIONS: Object.keys(ANIM), EXPRESSIONS: Object.keys(EXPR) };
})(typeof window !== 'undefined' ? window : globalThis);
