/* compat.js: small stand-ins for things some phone browsers lack. Load it before the other scripts. */
(() => {
  const C = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (C && !C.roundRect) C.roundRect = function (x, y, w, h, r = 0) { // Safari before 16, Chrome before 99
    const q = (Array.isArray(r) ? r : [r]).map(v => Math.min(Math.abs(+v || 0), Math.abs(w) / 2, Math.abs(h) / 2)), a = q[0] || 0, b = q[1] === undefined ? a : q[1], c = q[2] === undefined ? a : q[2], d = q[3] === undefined ? b : q[3];
    this.moveTo(x + a, y); this.lineTo(x + w - b, y); this.quadraticCurveTo(x + w, y, x + w, y + b); this.lineTo(x + w, y + h - c); this.quadraticCurveTo(x + w, y + h, x + w - c, y + h); this.lineTo(x + d, y + h); this.quadraticCurveTo(x, y + h, x, y + h - d); this.lineTo(x, y + a); this.quadraticCurveTo(x, y, x + a, y); this.closePath();
  };
  if (!Element.prototype.getAnimations) { // remember what animate() started
    const live = new WeakMap(), an = Element.prototype.animate;
    if (an) Element.prototype.animate = function (...a) { const p = an.apply(this, a), l = live.get(this) || []; l.push(p); live.set(this, l); return p; };
    else Element.prototype.animate = () => ({ cancel() {}, finish() {} });
    Element.prototype.getAnimations = function () { const l = (live.get(this) || []).filter(p => p.playState !== 'finished' && p.playState !== 'idle'); live.set(this, l); return l.slice(); };
  }
})();
