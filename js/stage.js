/* stage.js: the 2.5D theatre. Sets are painted cut-outs standing in real 3D space; characters are drawn
 * live for the exact angle between their heading and the camera, so the camera is free to move.
 * All direction arrives through Stage.cmd(words), and Stage.goal is plain JSON, which is what saves
 * and rollback store. */
window.Stage = (() => {
  const { sin, cos, atan2, hypot, PI, min, max, abs, exp, floor, sqrt, random, tan, round } = Math, RAD = PI / 180, TAU = PI * 2, U = 1 / 414;
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => a - TAU * floor((a + PI) / TAU), ease = (r, dt) => 1 - exp(-r * dt);
  const T3 = THREE, rgb = h => { const c = Art.hx(h); return new T3.Vector3(c[0] / 255, c[1] / 255, c[2] / 255); };
  const opt = { motion: true, quality: 'auto', mute: false };
  let captured = false, freshScene = true, soften = false, hardCut = false, R, cam, scene, canvas, W = 1, H = 1, dpr = 1, now = 0, set = null, rt, blurA, blurB, post, slow = 0, shake = 0, instant = false;
  const G = { uT: { value: 0 }, uDream: { value: 0 }, uFog: { value: new T3.Vector3() }, uFar: { value: 60 }, uS0: { value: new T3.Vector3() }, uS1: { value: new T3.Vector3() }, uS2: { value: new T3.Vector3() }, uS3: { value: new T3.Vector3() }, uSun: { value: new T3.Vector3() }, uSunDir: { value: new T3.Vector3(-1, .16, -.3).normalize() }, uStars: { value: 0 }, uWater: { value: new T3.Vector3() }, uCam: { value: new T3.Vector3() }, uClouds: { value: null }, uPx: { value: 1 }, uNear: { value: 0 } };

  /* ---------- shaders ---------- */
  const DREAM = `uniform float uT,uDream,uLean,uSway;
    vec3 dream(vec3 w){float h=max(0.,w.y>-1.5?w.y:-3.-w.y),k=h*h*.012*uDream; w.x+=sin(w.x*.16+uT*.32)*k*.9; w.z+=uLean*k*1.5; w.y*=1.+.045*uDream*sin(uT*.55+w.x*.21); w.x+=uSway*sin(uT*1.1+w.x*.8+w.z)*h*h*.012; return w;}
    vec4 toView(vec3 w){vec4 m=viewMatrix*vec4(w,1.); m.y-=m.z*m.z*.0011*uDream; return m;}`;
  const VS = DREAM + `varying vec2 vUv; varying float vD,vY; uniform vec4 uUV; void main(){vUv=uv*uUV.zw+uUV.xy; vec4 w=modelMatrix*vec4(position,1.); vec3 d=dream(w.xyz); vY=d.y; vec4 m=toView(d); vD=-m.z; gl_Position=projectionMatrix*m;}`;
  const FS = `uniform sampler2D map,map2; uniform vec3 uFog,uTint; uniform float uFar,uT,uWob,uMix,uAlpha,uAdd,uDream,uNear,uHide; varying vec2 vUv; varying float vD,vY;
    void main(){vec2 u=vUv; if(uWob>0.) u.x+=sin(u.y*70.+uT*1.7)*.0045*(1.+uDream)+sin(u.y*23.-uT*1.1)*.005; vec4 c=texture2D(map,u);
      if(uMix>0.){float e=1.18-uMix*1.5+.05*sin(u.x*41.)+.035*sin(u.x*97.+1.)+.02*sin(u.x*190.); float q=smoothstep(e-.004,e+.004,u.y); c=mix(c,texture2D(map2,u),q); c.rgb+=.12*q*(1.-smoothstep(e,e+.03,u.y));}
      float a=c.a; if(uHide>.5) {float nr=smoothstep(uNear-.6,uNear+.5,vD); if(uAdd>.5) c.rgb*=nr; else if(fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>nr) discard;} if(uAdd<.5&&uAlpha>=1.) {a=clamp((a-.5)/max(fwidth(a),.0001)+.5,0.,1.); if(a<.03) discard;}
      vec3 k=c.rgb*uTint; float f=1.-exp(-pow(vD/uFar,1.6)); k=uAdd>.5?k*(1.-f):mix(k,uFog,f); gl_FragColor=vec4(k,a*uAlpha);}`;
  const tex = (c, rep) => { const t = new T3.CanvasTexture(c); t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T3.RepeatWrapping; return t; };
  const V3 = (a, b, c) => new T3.Vector3(a, b, c);
  function mat(t, o = {}) {
    const m = new T3.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: T3.DoubleSide, extensions: { derivatives: true }, uniforms: { uT: G.uT, uDream: G.uDream, uFog: G.uFog, uFar: G.uFar, uNear: G.uNear, uHide: { value: o.hide || 0 }, map: { value: t }, map2: { value: o.map2 || t }, uTint: { value: o.tint || V3(1, 1, 1) }, uWob: { value: o.wob || 0 }, uMix: { value: 0 }, uAlpha: { value: o.alpha ?? 1 }, uAdd: { value: o.add ? 1 : 0 }, uLean: { value: o.lean || 0 }, uSway: { value: o.sway || 0 }, uUV: { value: new T3.Vector4(0, 0, ...(o.rep || [1, 1])) } } });
    if (o.add) { m.blending = T3.AdditiveBlending; m.transparent = true; m.depthWrite = false; } else if (o.alpha < 1) { m.transparent = true; m.depthWrite = false; } else m.alphaToCoverage = true; return m;
  }
  const plane = (w, h, m, x = 0, y = 0, z = 0, ry = 0, o = {}) => { const g = new T3.PlaneGeometry(w, h, o.sx || 1, o.sy || 1); if (!o.mid) g.translate(0, h / 2, 0); const q = new T3.Mesh(g, m); q.position.set(x, y, z); q.rotation.y = ry; if (o.flat) q.rotation.x = -PI / 2; if (o.order) q.renderOrder = o.order; return q; };
  const glowS = (x, y, z, s, col, k = 1) => { const m = plane(s, s, mat(glowT(), { add: 1, hide: 1, tint: rgb(col).multiplyScalar(k), alpha: .999 }), x, y, z, 0, { mid: 1, order: 5 }); m.userData.face = 1; return m; };
  let _glow, _shaft; const glowT = () => _glow || (_glow = tex(Art.glow)), shaftT = () => _shaft || (_shaft = tex(Art.shaft));

  /* ---------- sky, stars, water, drifting things ---------- */
  function sky() {
    const g = new T3.Group();
    const dome = new T3.Mesh(new T3.SphereGeometry(170, 40, 24), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, depthTest: false, uniforms: G, vertexShader: 'varying vec3 d; void main(){d=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
      fragmentShader: `varying vec3 d; uniform vec3 uS0,uS1,uS2,uS3,uSun,uSunDir; uniform float uT,uDream; uniform sampler2D uClouds;
      void main(){vec3 n=normalize(d); float y=abs(n.y); vec3 s=normalize(vec3(uSunDir.x,uSunDir.y,uSunDir.z)); vec3 v=vec3(n.x,y,n.z);
        vec3 c=mix(uS3,uS2,smoothstep(0.,.13,y)); c=mix(c,uS1,smoothstep(.09,.3,y)); c=mix(c,uS0,smoothstep(.24,.7,y));
        float a=acos(clamp(dot(v,s),-1.,1.)), r=.085+.025*uDream; c+=uSun*(exp(-a*6.)*.2+exp(-a*1.8)*.05);
        float disc=smoothstep(r,r-.006,a); vec3 q=mix(uSun,vec3(1.,.99,.95),.5)*(.93+.07*sin(v.y*60.+sin(v.x*30.)*2.)); c=mix(c,q*.93,disc*.92); c+=uSun*.22*exp(-max(0.,a-r)*22.)*(1.-disc);
        float ring=exp(-pow((a-r*2.6-.02*sin(uT*.4))*46.,2.)); c+=uSun*ring*.2*uDream;
        float az=atan(n.z,n.x)/6.28318; vec4 k=texture2D(uClouds,vec2(az*2.+uT*.0012,y*1.7)); vec4 k2=texture2D(uClouds,vec2(az*3.-uT*.0008+.3,y*2.6+.2));
        float cl=(k.a*.75+k2.a*.4)*smoothstep(.015,.1,y)*(1.-smoothstep(.4,.75,y)); c=mix(c,mix(uS3,uSun,.35)+.06,cl*.62); gl_FragColor=vec4(c,1.);}` })); dome.renderOrder = -10; dome.frustumCulled = false; g.add(dome);
    const N = 2600, p = new Float32Array(N * 3), a = new Float32Array(N * 2), r = Art.rng(77);
    for (let i = 0; i < N; i++) { const t = r() * TAU, y = .07 + .9 * Math.pow(r(), 1.7), q = sqrt(1 - y * y), s = i % 2 ? 1 : -1; p.set([cos(t) * q * 160, y * 160 * s, sin(t) * q * 160], i * 3); a.set([r() * TAU, Math.pow(r(), 6) * 3.6 + 1.25], i * 2); }
    const sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.BufferAttribute(p, 3)); sg.setAttribute('a', new T3.BufferAttribute(a, 2));
    const st = new T3.Points(sg, new T3.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T3.AdditiveBlending, uniforms: G, vertexShader: `attribute vec2 a; uniform float uT,uDream,uPx,uStars; varying float v,b; void main(){float t=uT*.01*uDream; mat2 m=mat2(cos(t),-sin(t),sin(t),cos(t)); vec3 p=position; p.xz=m*p.xz; v=(.55+.45*sin(uT*(.7+a.x*.25)+a.x*9.))*uStars*(position.y<0.?.8:1.); b=step(2.6,a.y); gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.); gl_PointSize=a.y*uPx*(1.+uDream*1.5*(.4+.6*sin(uT*.5+a.x)))*(b>0.?3.4:1.5);}`,
      fragmentShader: `varying float v,b; void main(){vec2 p=gl_PointCoord*2.-1.; float r=length(p),k=exp(-r*r*(b>0.?9.:4.)); if(b>0.) k+=.55*(exp(-abs(p.x)*26.)*exp(-abs(p.y)*3.4)+exp(-abs(p.y)*26.)*exp(-abs(p.x)*3.4))*(1.-r); gl_FragColor=vec4(vec3(.93,.94,1.)*k*v,1.);}` })); st.renderOrder = -9; st.frustumCulled = false; g.add(st); return g;
  }
  function drift(n, o) { // poplar fluff, sparks, petals: a box of motes that wraps around the camera
    const p = new Float32Array(n * 3), a = new Float32Array(n), r = Art.rng(o.seed || 5); for (let i = 0; i < n; i++) { p.set([r(), r(), r()], i * 3); a[i] = r(); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(p, 3)); g.setAttribute('a', new T3.BufferAttribute(a, 1)); const box = o.box || [22, 8, 18];
    const m = new T3.Points(g, new T3.ShaderMaterial({ transparent: true, depthWrite: false, blending: o.add ? T3.AdditiveBlending : T3.NormalBlending, uniforms: { ...G, uCol: { value: rgb(o.col) }, uBox: { value: V3(...box) }, uVel: { value: V3(...o.vel) }, uSize: { value: o.size }, uK: { value: 1 }, uY: { value: o.y || 0 } },
      vertexShader: `attribute float a; uniform float uT,uPx,uSize,uK,uY; uniform vec3 uBox,uVel,uCam; varying float v; void main(){vec3 p=position*uBox+uVel*uT*(.5+a); p.x+=sin(uT*.6+a*40.)*.5; p.y+=sin(uT*.5+a*70.)*.35; p.z+=cos(uT*.45+a*55.)*.4; vec3 o=vec3(uCam.x-uBox.x*.5,uY,uCam.z-uBox.z*.72); p=mod(p-o,uBox)+o; float e=(p.y-uY)/uBox.y; vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(46.,uSize*uPx*(.5+a)*9./max(.6,-m.z)); v=uK*smoothstep(0.,.1,e)*(1.-smoothstep(.75,1.,e))*smoothstep(.5,1.6,-m.z);}`,
      fragmentShader: `uniform vec3 uCol; varying float v; void main(){float r=length(gl_PointCoord*2.-1.); gl_FragColor=vec4(uCol,exp(-r*r*3.2)*(1.-smoothstep(.8,1.,r))*v);}` })); m.frustumCulled = false; m.renderOrder = 6; return m;
  }
  function water(w, d, z) {
    const m = new T3.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...G, uLean: { value: 0 }, uSway: { value: 0 } }, vertexShader: DREAM + 'varying vec3 p; void main(){vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; gl_Position=projectionMatrix*toView(w.xyz);}',
      fragmentShader: `varying vec3 p; uniform vec3 uWater,uSun,uCam,uS3,uSunDir; uniform float uT,uDream; float n(vec2 q){return sin(q.x*1.7+uT*.8+sin(q.y*2.3+uT*.5)*1.3)*sin(q.y*5.1-uT*.9+sin(q.x*.9)*1.6);}
      void main(){vec3 v=normalize(p-uCam); float gr=1.-abs(v.y), a=n(p.xz*vec2(.8,1.6)), b=n(p.xz*vec2(2.1,4.3)+7.); float line=smoothstep(.62,.9,a)*.5+smoothstep(.75,.95,b)*.35; vec3 r=reflect(v,normalize(vec3(a*.05,1.,b*.07))); float s=pow(max(0.,dot(r,normalize(uSunDir))),60.); vec3 c=uWater+uS3*line*.35+uSun*s*(.8+.8*line);
      float al=mix(.72,.36,pow(gr,2.))+line*.22+s*.5; gl_FragColor=vec4(c,al);}` });
    const q = plane(w, d, m, 0, -1.5, z, 0, { flat: 1, mid: 1, sx: 60, order: 2 }); q.frustumCulled = false; return q;
  }

  /* ---------- sets ---------- */
  const mirror = (mesh, k) => { const m = mesh.clone(); m.material = mesh.material.clone(); const u = m.material.uniforms, s = mesh.material.uniforms; for (const n of ['uT', 'uDream', 'uFog', 'uFar']) u[n] = s[n]; u.map.value = s.map.value; u.map2.value = s.map2.value; u.uWob.value = 1; u.uTint.value = u.uTint.value.clone().multiplyScalar(k); m.scale.y *= -1; m.position.y = -3 - mesh.position.y; return m; };
  const SETS = {}, FX = {}, extra = {};

  /* ---------- actors ---------- */
  const POSE = Turnaround.ANIM, EXPR = Turnaround.EXPR, BN = Turnaround.BONE, A = {};
  const AVS = 'varying vec2 vUv; varying float vD,vH; uniform vec2 uR; uniform float uBias; void main(){vH=(modelMatrix*vec4(position,1.)).y; vUv=vec2(uv.x*uR.x,1.-(1.-uv.y)*uR.y); vec4 m=modelViewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; vec4 q=projectionMatrix*vec4(m.xy,m.z+uBias,1.); gl_Position.z=q.z/q.w*gl_Position.w;}';
  const AFS = `uniform sampler2D map; uniform vec3 uFog,uCol,uRim; uniform float uFar,uFade; uniform vec2 uPix,uDir; varying vec2 vUv; varying float vD,vH;
    void main(){vec4 c=texture2D(map,vUv); if(c.a<.01) discard; float o=texture2D(map,vUv+uDir*uPix*7.).a, o2=texture2D(map,vUv+uDir*uPix*3.).a, r=clamp(c.a-(o*.5+o2*.5),0.,1.); vec3 k=c.rgb*uCol*mix(.66,1.05,smoothstep(-.1,1.45,vH)); k=mix(k,k*uRim*1.12,.35*smoothstep(.9,1.7,vH)); k+=uRim*r*.6*c.a; float f=1.-exp(-pow(vD/uFar,1.6)); k=mix(k,uFog*c.a,f); gl_FragColor=vec4(k,c.a)*uFade;}`;
  const seated = p => { const n = 'sit_' + p; if (!POSE[n]) { const f = POSE[p], H = Turnaround.HANDS[p]; POSE[n] = (o, t) => { f(o, t); Turnaround.sit(o); }; if (H) Turnaround.HANDS[n] = H.map((h, i) => h && h[1] < 80 ? [h[0] * 1.3, 40 - i * 4, 66] : h); } return n; };
  class Actor {
    constructor(name) {
      this.name = name; this.ch = new Turnaround.Character(CAST[name] || CAST.gent); this.x = this.y = this.z = this.h = 0; this.look = this.nod = 0; this.vis = 0; this.cv = []; this.tx = []; this.ph = random() * 9;
      for (const [w, h] of [[320, 480], [768, 1024]]) { const c = document.createElement('canvas'); c.width = w; c.height = h; this.cv.push(c.getContext('2d')); const t = new T3.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = T3.LinearFilter; t.premultiplyAlpha = true; this.tx.push(t); }
      this.m = new T3.ShaderMaterial({ vertexShader: AVS, fragmentShader: AFS, transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, uniforms: { map: { value: this.tx[0] }, uFog: G.uFog, uFar: G.uFar, uCol: { value: V3(1, 1, 1) }, uRim: { value: V3(1, 1, 1) }, uR: { value: new T3.Vector2(1, 1) }, uPix: { value: new T3.Vector2() }, uDir: { value: new T3.Vector2(-.6, .8) }, uFade: { value: 1 }, uBias: { value: 0 } } });
      this.mesh = new T3.Mesh(new T3.PlaneGeometry(1, 1), this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.blob = plane(1.05, .62, mat(glowT(), { alpha: .5, tint: V3(.09, .07, .2) }), 0, .02, 0, 0, { flat: 1, mid: 1, order: 1 }); scene.add(this.mesh, this.blob);
    }
    free() { scene.remove(this.mesh, this.blob); this.tx.forEach(t => t.dispose()); this.m.dispose(); }
    head(g) { const f = g.face; if (typeof f === 'number') return f * RAD; const o = f === 'camera' ? cam.position : A[f]; return o ? atan2((o.x ?? 0) - this.x, (o.z ?? 0) - this.z) : this.h; }
    snap(g) { this.x = g.x; this.z = g.z; this.h = this.head(g); this.fresh = 1; }
    update(dt, g) {
      const ch = this.ch; this.y = set && set.floor ? set.floor(this.x, this.z) : 0; let moving = 0, dx = g.x - this.x, dz = g.z - this.z, d = hypot(dx, dz), sp = g.speed || 1.1, run = g.gait || 'stroll';
      if (g.v) { this.x += g.v * dt; g.x = this.x; this.z += clamp(g.z - this.z, -dt * .5, dt * .5); moving = abs(g.v); }
      else if (d > .02) { const s = min(d, sp * dt); this.x += dx / d * s; this.z += dz / d * s; moving = sp; if (instant) { this.x = g.x; this.z = g.z; moving = 0; } }
      let h = g.v ? (g.v > 0 ? PI / 2 : -PI / 2) : moving && d > .12 ? atan2(dx, dz) : this.head(g); this.h += wrap(h - this.h) * ease(5.5, dt); if (this.fresh) { this.h = h; }
      const linked = g.link && A[g.link], arm = Object.values(goal.act).some(o => o.link === this.name && o.linkKind === 'arm');
      const base = { stroll: 1.25, dejected: .85, lightstep: 1.5, hurry: 3.4, stagger: .9, lurch: 3.3, armwalk: .8, ladywalk: .95, run: 4 }, gait = arm && moving ? 'armwalk' : run; ch.play(moving ? gait : g.sit ? seated(g.pose) : arm && g.pose === 'stand' ? 'armstand' : g.pose); ch.speed = moving ? clamp(moving / (base[gait] || 1.2), .5, 1.6) : 1;
      ch.cfg.expression = EXPR[g.expr] ? g.expr : 'neutral';
      const k = ease(4.5, dt), to = g.look === 'camera' ? cam.position : A[g.look]; let ly = 0, ln = 0;
      if (to) { const ex = to.x - this.x, ez = to.z - this.z, q = hypot(ex, ez), eye = 1.56 * ch.cfg.height, ty = g.look === 'camera' ? cam.position.y : 1.56 * to.ch.cfg.height; const lim = moving && (linked || arm) ? .42 : 1.05; ly = clamp(wrap(atan2(ex, ez) - this.h), -lim, lim); if (abs(wrap(atan2(ex, ez) - this.h)) > 2.2) ly = 0; ln = clamp(-atan2(ty - eye, max(.5, q)), -.3, .3); } else if (g.look === 'sky') ln = -.3; else if (g.look === 'down') ln = .26; else if (g.look === 'away') ly = .75; else if (g.look === 'aside') ly = -.7;
      this.look += (ly - this.look) * k; this.nod += (ln - this.nod) * k; ch.look = this.look; ch.nod = this.nod;
      ch.tear = lerp(ch.tear, g.tears ? 1 : 0, ease(3, dt)); ch.blush = lerp(ch.blush, g.blush ? .72 : .26, ease(3, dt)); ch.stickA = lerp(ch.stickA, g.raised ? 1 : 0, ease(9, dt));
      ch.talk = this.talking ? max(0, .5 + .5 * sin(now * 17 + this.ph) * sin(now * 7.3)) * 1.1 : lerp(ch.talk, 0, ease(14, dt));
      ch.grab = [null, null]; if (linked) { const o = A[g.link], B = o.ch.B, hs = o.ch.cfg.height; if (g.linkKind === 'arm') { const a = B[BN.FORE], b = B[BN.HAND], w = o.world((a[9] * .35 + b[9] * .65) * hs, (a[10] * .35 + b[10] * .65) * hs + 6, (a[11] * .35 + b[11] * .65) * hs); ch.grab[g.side || 1] = this.local(w); } else { const w = [(this.x + o.x) / 2, (this.y + o.y) / 2 + (g.sit ? .72 : .98), (this.z + o.z) / 2]; ch.grab[1] = this.local(w); o.ch.gk[1] = max(o.ch.gk[1], ch.gk[1] * .98); o.hand = o.local(w); } }
      if (this.hand) { ch.grab[1] = this.hand; this.hand = null; }
      const az = atan2(cam.position.x - this.x, cam.position.z - this.z), dist = hypot(cam.position.x - this.x, cam.position.z - this.z); ch.pitch = clamp(atan2(cam.position.y - this.y - 1.0, dist), -.12, .5); ch.yaw = ch.target = this.h - az; ch.yv = 0;
      if (this.fresh) { this.fresh = 0; this.look = ly; ch.look = ly; ch.mixT = 1; ch.settle(); } ch.update(dt);
    }
    world(x, y, z) { const s = sin(this.h), c = cos(this.h); return [this.x + (x * c + z * s) * U, this.y + y * U, this.z + (-x * s + z * c) * U]; }
    local(w) { const s = sin(this.h), c = cos(this.h), dx = (w[0] - this.x) / U, dz = (w[2] - this.z) / U, k = 1 / this.ch.cfg.height; return [(dx * c - dz * s) * k, (w[1] - this.y) / U * k, (dx * s + dz * c) * k]; }
    draw(shift) {
      const v = V3(this.x, this.y, this.z).applyMatrix4(cam.matrixWorldInverse), d = -v.z; this.mesh.visible = this.blob.visible = false; if (d < .35 || d > 60) return;
      const hh = d * tan(cam.fov * RAD / 2), hw = hh * cam.aspect, S = this.ch.cfg.height, top = this.ch.stickA > .05 ? 1020 : 880, x0 = max(-300 * S, (-hw - v.x) / U - 6), x1 = min(300 * S, (hw - v.x) / U + 6), y0 = max(-70, (-hh * (1 + 2 * shift) - v.y) / U - 6), y1 = min(top * S, (hh * (1 - 2 * shift) - v.y) / U + 6); if (x1 <= x0 || y1 <= y0) return;
      const ppu = H * dpr / (2 * hh) * U, big = (y1 - y0) * ppu > 480 || (x1 - x0) * ppu > 320 ? 1 : 0, c = this.cv[big], cw = c.canvas.width, chh = c.canvas.height, s = min(cw / (x1 - x0), chh / (y1 - y0), ppu * 1.15);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, chh); this.ch.draw(c, -x0 * s, y1 * s, s, { shadow: false, line: max(1.7, .85 / s) }); this.tx[big].needsUpdate = true;
      const M = Art.MODES[set.mode], u = this.m.uniforms; u.map.value = this.tx[big]; u.uR.value.set((x1 - x0) * s / cw, (y1 - y0) * s / chh); u.uPix.value.set(s / cw, s / chh); u.uCol.value.set(...M.char); u.uRim.value.copy(G.uRimC || rgb(M.rim)); const sv = G.uSunDir.value.clone().transformDirection(cam.matrixWorldInverse); u.uDir.value.set(sv.x, .55).normalize(); u.uFade.value = this.vis; u.uBias.value = goal.act[this.name].sit ? min(d * .5, .55 * max(0, cos(this.h - atan2(cam.position.x - this.x, cam.position.z - this.z)) + .35)) : 0;
      const m = this.mesh; m.visible = true; m.quaternion.copy(cam.quaternion); m.scale.set((x1 - x0) * U, (y1 - y0) * U, 1); m.position.set((x0 + x1) / 2 * U, (y0 + y1) / 2 * U, 0).applyQuaternion(cam.quaternion).add(V3(this.x, this.y, this.z)); m.renderOrder = 10 - d * .05;
      this.blob.visible = true; this.blob.position.set(this.x, this.y + .02, this.z); this.blob.material.uniforms.uAlpha.value = .5 * this.vis; const gown = this.ch.cfg.bottom === 'gown' ? 1.3 : 1; this.blob.scale.set(gown, gown, 1);
    }
  }

  /* ---------- the goal: everything the script has asked for ---------- */
  const CAM0 = { t: [0, 1, 0], az: 0, el: 5, dist: 5, fov: 34, y: 1.05, sx: 0, drift: 0, glide: 2.2 };
  const blank = () => ({ set: null, mode: 'day', dream: 0, cam: { ...CAM0 }, act: {}, fx: {}, music: null });
  let goal = blank(), C = { x: 0, y: 1, z: 0, az: 0, el: 5, dist: 5, fov: 34, t0: 0 }, cutCam = true; const cache = new Map();
  const HEAD = { right: 90, left: -90, camera: 'camera', canal: 180, away: 180, street: 0, front: 0 }, num = s => { const v = parseFloat(s); if (!isFinite(v)) throw Error('expected a number, got "' + s + '"'); return v; };
  const FLAG = { tears: ['tears', 1], notears: ['tears', 0], blush: ['blush', 1], noblush: ['blush', 0], raised: ['raised', 1], lowered: ['raised', 0], sit: ['sit', 1], rise: ['sit', 0] };
  function attrs(name, w) {
    const g = goal.act[name]; if (!g) return; let posed = 0; // some words are both a pose and an expression: only the first can be the pose
    for (let i = 0; i < w.length; i++) { const a = w[i]; let ok = 0; if (POSE[a] && !(posed && EXPR[a])) { g.pose = a; ok = posed = 1; } if (EXPR[a]) { g.expr = a; ok = 1; } if (FLAG[a]) { g[FLAG[a][0]] = FLAG[a][1]; ok = 1; }
      if (a === 'at') { g.x = num(w[++i]); g.z = num(w[++i]); g.put = 1; g.v = 0; g.gait = null; ok = 1; } else if (a === 'facing') { const f = w[++i]; g.face = f in HEAD ? HEAD[f] : CAST[f] ? f : num(f); ok = 1; } else if (a === 'look') { const f = w[++i]; g.look = f === 'none' ? null : f; ok = 1; } else if (a === 'arm') { g.link = w[++i]; g.linkKind = 'arm'; ok = 1; } else if (a === 'hold') { g.link = w[++i]; g.linkKind = 'hand'; ok = 1; } else if (a === 'letgo') { g.link = null; ok = 1; } else if (a === 'wear') { g.wear = { ...g.wear, [w[++i]]: w[++i] }; ok = 1; }
      if (!ok) throw Error('show ' + name + ': "' + a + '" is not a pose, an expression or an option'); }
  }
  const dress = (a, g) => { if (JSON.stringify(g.wear) !== a.worn) { a.worn = JSON.stringify(g.wear); a.ch.set({ ...CAST[a.name], ...Object.fromEntries(Object.entries(g.wear || {}).map(([k, v]) => [k, v === 'no' ? k === 'hat' || k === 'mantle' || k === 'item' ? 'none' : false : v])) }); a.ch.fresh = true; } };
  /* anything that would pop into or out of view in the middle of a shot is covered by a short dissolve */
  const inView = (x, z, h = 1.7) => { if (!cam || !set) return false; const f = set.floor ? set.floor(x, z) : 0; return [.2, h * .5, h].some(y => { const v = V3(x, y + f, z).project(cam); return v.z < 1 && abs(v.x) < 1.12 && v.y > -.55 && v.y < 1.05; }); };
  const pops = (x, z) => { if (!freshScene && !instant && inView(x, z)) soften = true; };
  const keep = () => { if (!captured && !instant && set) { captured = true; Stage.hooks.capture(); } };
  function beat() { if (soften && !hardCut && !instant) Stage.hooks.transition(['dissolve']); captured = soften = hardCut = freshScene = false; }
  function sync(snap) { // make the live actors match the goal
    for (const n in A) if (!goal.act[n]) { A[n].free(); delete A[n]; }
    for (const n in goal.act) { const g = goal.act[n]; let fresh = snap; if (!A[n]) { A[n] = new Actor(n); fresh = true; A[n].vis = instant ? 1 : 0; } dress(A[n], g); if (g.put) { fresh = true; delete g.put; } if (fresh) { A[n].x = g.x; A[n].z = g.z; } A[n]._f = fresh; }
    for (const n in A) if (A[n]._f) A[n].snap(goal.act[n]);
  }
  function mount() {
    const k = goal.set + '/' + goal.mode; if (set && set.key === k) return; if (set) scene.remove(set.g); let s = cache.get(k);
    if (!s) { if (!SETS[goal.set]) throw Error('there is no set called "' + goal.set + '"'); s = SETS[goal.set](goal.mode); s.key = k; if (!s.g.userData.sky) { s.g.userData.sky = 1; } if (s.fluff) { const f = drift(floor(150 * s.fluff), { col: goal.mode === 'day' || goal.mode === 'heat' ? '#ffffff' : '#e9e4ff', vel: [.22, -.07, .1], size: 2.9 }); s.g.add(f); } }
    cache.delete(k); cache.set(k, s); if (cache.size > 4) { const [o, d] = cache.entries().next().value; cache.delete(o); d.g.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) { for (const n of ['map', 'map2']) { const t = q.material.uniforms[n]; if (t && t.value && t.value !== _glow && t.value !== _shaft) t.value.dispose(); } q.material.dispose(); } }); }
    for (const n in extra) if (!goal.fx[n]) extra[n].k = 0; set = s; scene.add(s.g); const M = Art.MODES[s.mode]; G.uFog.value.copy(rgb(M.fog)); G.uFar.value = s.far; M.sky.forEach((c, i) => G['uS' + i].value.copy(rgb(c))); G.uSun.value.copy(rgb(M.sun)); G.uSunDir.value.set(...s.sun).normalize(); G.uStars.value = s.stars ?? M.stars; G.uWater.value.copy(rgb(M.water)); G.uRimC = rgb(M.rim); if (post) { post.uniforms.uBloom.value = M.bloom; post.uniforms.uExp.value = M.exp; }
  }
  /* returns seconds the script should wait */
  function cmd(a, tr) {
    const v = a[0], h = Stage.hooks; let wait = 0; keep(); if (tr) hardCut = true;
    if (v === 'scene') { if (tr) wait = h.transition(tr) || 0; goal.set = a[1]; goal.mode = a[2] || 'day'; goal.act = {}; goal.fx = {}; goal.cam = { ...CAM0 }; goal.dream = 0; mount(); sync(true); cutCam = freshScene = true; }
    else if (v === 'show') { const n = a[1]; if (!CAST[n]) throw Error('there is no actor called "' + n + '"'); if (tr) wait = h.transition(tr) || 0; if (!goal.act[n]) goal.act[n] = { pose: 'stand', expr: 'neutral', x: 0, z: 1.2, face: 0, look: null }; const o = A[n], ox = o && o.x, oz = o && o.z, worn = o && o.worn; attrs(n, a.slice(2)); const g = goal.act[n], jump = g.put && (!o || hypot(ox - g.x, oz - g.z) > .25); if (!o || jump) { pops(g.x, g.z); if (o) pops(ox, oz); } sync(false); if (o && A[n].worn !== worn) pops(o.x, o.z); }
    else if (v === 'hide') { if (tr) wait = h.transition(tr) || 0; for (const n of a.slice(1)) { if (A[n]) pops(A[n].x, A[n].z); delete goal.act[n]; for (const o of Object.values(goal.act)) if (o.link === n) o.link = null; } sync(false); }
    else if (v === 'move') { // move NAME.. to X Z [gait] [speed] | move NAME.. along SPEED [gait] | move NAME.. stop
      let i = 1; const who = []; while (goal.act[a[i]]) who.push(goal.act[a[i++]]); if (!who.length) throw Error('move: show the actor first'); const m = a[i++];
      if (m === 'stop') who.forEach(g => { g.v = 0; g.gait = null; }); else if (m === 'along') { const s = num(a[i++]), gt = a[i]; who.forEach(g => { g.v = s; if (gt) g.gait = gt; }); } else if (m === 'to') { const x = num(a[i++]), z = num(a[i++]); who.forEach(g => { g.v = 0; g.x = x; g.z = z; g.speed = 1.1; g.gait = null; }); for (; i < a.length; i++) who.forEach(g => { if (POSE[a[i]]) g.gait = a[i]; else g.speed = num(a[i]); }); } else throw Error('move: expected "to", "along" or "stop"');
    }
    else if (v === 'camera') { const c = goal.cam; let i = 1; if (a[1] && (a[1] === 'both' || CAST[a[1]])) { c.t = a[1]; i = 2; } else if (a[1] === 'at') { c.t = [num(a[2]), num(a[3]), num(a[4])]; i = 5; } for (; i < a.length; i++) { if (a[i] === 'cut') cutCam = hardCut = true; else if (a[i] in CAM0) c[a[i]] = num(a[++i]); else throw Error('camera: unknown word "' + a[i] + '"'); } C.t0 = now; if (tr) wait = h.transition(tr) || 0; }
    else if (v === 'dream') { goal.dream = num(a[1]); if (a[2]) goal.dreamT = num(a[2]); }
    else if (v === 'effect') { goal.fx[a[1]] = a[2] === undefined ? 1 : isNaN(a[2]) ? a[2] : +a[2]; if (a[1] === 'shake') { shake = 1; delete goal.fx.shake; } if (a[2] === 'off') delete goal.fx[a[1]]; if (set && set.pops && set.pops.includes(a[1]) && !freshScene) soften = true; }
    else if (v === 'light') { goal.mode = a[1]; if (tr) wait = h.transition(tr) || 0; mount(); }
    else if (v === 'play') { if (a[1] === 'music') goal.music = a[2]; h.audio(a); } else if (v === 'stop') { goal.music = null; h.audio(a); } else if (v === 'window') h.window(a[1]); else if (v === 'with') wait = h.transition(a.slice(1)) || 0;
    return wait;
  }
  function restore(g, how) { captured = false; const same = set && g.set === goal.set && g.mode === goal.mode, moved = same && (Object.keys(g.act).some(n => !A[n] || !g.act[n].v && hypot(A[n].x - g.act[n].x, A[n].z - g.act[n].z) > .4 || JSON.stringify(g.act[n].wear) !== A[n].worn) || Object.keys(A).some(n => !g.act[n])); if (!same || moved) { keep(); Stage.hooks.transition(['dissolve']); } const om = goal.music; goal = g; for (const n in goal.act) goal.act[n].put = 0; if (goal.set) { mount(); for (const n in goal.act) { const a = A[n], q = goal.act[n]; if (a && !q.v && hypot(a.x - q.x, a.z - q.z) > .4 || !same) q.put = 1; if (a && q.v) { q.x = a.x; } } sync(!same); } if (!same || how === 'load') cutCam = true; if (om !== goal.music || how === 'load') Stage.hooks.audio(goal.music ? ['play', 'music', goal.music] : ['stop', 'music']); }

  /* ---------- camera ---------- */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  /* On a tall screen nobody should be cut in half by the edge: step back until everyone near it fits, or else turn away so that they are wholly out. */
  const FIT = { k: 1, pan: 0 };
  function roomFor(c, x, z, dist, L) {
    const a0 = c.az * RAD, s = sin(a0), q = cos(a0), t = tan(c.fov * RAD / 2) * cam.aspect, B = .36; let k = 1, pan = 0;
    if (c.t === 'both' && L.length > 1 && c.dist < 4.6) { k = .74; for (const a of L) { const p = { u: Math.abs((a.x - x) * q - (a.z - z) * s), f: (a.x - x) * s + (a.z - z) * q }; k = max(k, ((p.u + B + .1) / t + p.f) / dist); } } // and come closer when there is room to spare
    const at = a => { const dx = a.x - x, dz = a.z - z; return { u: dx * q - dz * s, f: dx * s + dz * q }; };
    for (const a of L) { const p = at(a), w = dist - p.f; if (w < .5) continue; const h = w * t, u = abs(p.u); if (u - B < h && u + B > h || c.t === 'both' && u + B > h) k = max(k, ((u + B) / t + p.f) / dist); }
    const pair = L.some(a => goal.act[a.name].link), most = pair ? 2.1 : c.t === 'both' ? 1.7 : 1.4; // two who walk arm in arm stay together
    if (k <= most) return { k, pan };
    if (c.t === 'both') return { k: most, pan };
    for (const a of L) { const p = at(a), w = dist - p.f; if (w < .5 || a.name === c.t) continue; const h = w * t, u = abs(p.u); if (u - B < h && u + B > h) pan = -Math.sign(p.u) * min(h - (u - B), max(0, dist * t - .4)); }
    return { k: 1, pan };
  }
  function camera(dt) {
    const c = goal.cam; let x, y, z; const L = Object.values(A), av = f => L.reduce((s, a) => s + f(a), 0) / L.length;
    if (c.t === 'both' && L.length) { x = av(a => a.x); z = av(a => a.z); y = c.y + av(a => a.y); } else if (typeof c.t === 'string' && A[c.t]) { x = A[c.t].x; z = A[c.t].z; y = c.y + A[c.t].y; } else if (Array.isArray(c.t)) [x, y, z] = c.t; else { x = C.x; y = C.y; z = C.z; }
    const k = cutCam ? 1 : ease(3.2 / max(.2, c.glide), dt), kf = cutCam ? 1 : ease(L.some(a => goal.act[a.name].v) ? 9 : 5 / max(.5, c.glide), dt); C.x += (x - C.x) * kf; C.y += (y - C.y) * k; C.z += (z - C.z) * kf; let da = c.az - C.az; da = ((da + 180) % 360 + 360) % 360 - 180; C.az += da * k; C.el += (c.el - C.el) * k; C.fov += (c.fov - C.fov) * k; const wide = max(1, Math.pow(1.35 / cam.aspect, .62)), fit = cam.aspect < 1 ? roomFor(c, x, z, c.dist * wide, L) : FIT; C.dist += (c.dist * wide * fit.k - C.dist) * k; C.pan = lerp(C.pan || 0, fit.pan, k); C.sx = lerp(C.sx || 0, c.sx, k);
    if (cutCam) { C.t0 = now; cutCam = false; } const mo = opt.motion ? 1 : 0; mouse.sx += (mouse.x - mouse.sx) * ease(2.5, dt); mouse.sy += (mouse.y - mouse.sy) * ease(2.5, dt);
    const az = (C.az + mo * (mouse.sx * 4 + c.drift * 9 * sin((now - C.t0) * .09) + .5 * sin(now * .31))) * RAD, el = (C.el - mo * (mouse.sy * 1.6 + .35 * sin(now * .43))) * RAD, d0 = C.dist * (1 + mo * .006 * sin(now * .5)); let d = d0; if (set.maxZ && cos(az) > 0) d = min(d, (set.maxZ - C.z) / (cos(el) * cos(az))); shake *= exp(-dt * 4); const q = mo * shake * .05;
    const SX = C.sx * max(.15, min(1, (cam.aspect - .4) / .9)) + C.pan; // a sideways offset shrinks on a narrow screen
    cam.position.set(C.x + d * cos(el) * sin(az) + SX * cos(az) + q * sin(now * 61), max(.12, C.y + d * sin(el) + q * sin(now * 47)), C.z + d * cos(el) * cos(az) - SX * sin(az)); cam.lookAt(C.x + SX * cos(az), C.y, C.z - SX * sin(az)); cam.rotateZ(mo * sin(now * .2) * .004 * (1 + 3 * G.uDream.value)); cam.fov = min(75, 2 * atan2(tan(C.fov * RAD / 2) * d0 / d, 1) / RAD) * (1 + .03 * G.uDream.value * mo * sin(now * .25)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uCam.value.copy(cam.position); G.uNear.value = C.dist + .4;
  }

  /* ---------- frame ---------- */
  const SHIFT = .085; let skyG, lastSet;
  function step(dt) { if (set) Stage.hooks.place(goal.set, goal.fx.rain);
    now += dt; G.uT.value = now; if (!goal.set || !set) return; const sm = goal.dreamT || 4; G.uDream.value = instant ? goal.dream : G.uDream.value + (goal.dream - G.uDream.value) * ease(3 / sm, dt);
    if (set.period) for (const n in A) if (n === (typeof goal.cam.t === 'string' && goal.cam.t !== 'both' ? goal.cam.t : Object.keys(A)[0]) && goal.act[n].v && abs(A[n].x) > set.period / 2) { const s = -Math.sign(A[n].x) * set.period; for (const o in A) { A[o].x += s; goal.act[o].x += s; } C.x += s; break; } // step back one repeat, unseen
    camera(dt); const order = Object.keys(goal.act).sort((a, b) => (goal.act[a].link ? 1 : 0) - (goal.act[b].link ? 1 : 0)); for (const n of order) if (A[n]) { A[n].vis = min(1, A[n].vis + dt * 3); A[n].update(dt, goal.act[n]); }
    for (const n in FX) { const on = goal.fx[n]; let e = extra[n]; if (!on && !e) continue; if (!e) { e = extra[n] = FX[n](); e.k = freshScene || instant ? 1 : 0; scene.add(e.g); } e.k = instant ? (on ? 1 : 0) : clamp(e.k + (on ? 1 : -1) * dt / (e.fade || 1.4), 0, 1); e.g.visible = e.k > .002; if (e.g.visible) e.update(dt, now, e.k, cam, set, on); }
    set.update(dt, now, goal.fx); if (lastSet !== set) { lastSet = set; set.faces = []; set.g.traverse(m => { if (m.userData.face) set.faces.push(m); }); } for (const m of set.faces) m.quaternion.copy(cam.quaternion);
  }
  function render() {
    if (!set) { R.setRenderTarget(null); R.clear(); return; } cam.setViewOffset(W, H, 0, H * SHIFT, W, H); cam.updateMatrixWorld(); for (const n in A) A[n].draw(SHIFT);
    if (!rt) { R.setRenderTarget(null); R.render(scene, cam); return; }
    R.setRenderTarget(rt); R.render(scene, cam); const q = post.userData; q.pass(q.bright, rt.texture, blurA, 1 / rt.width, 1 / rt.height); q.pass(q.blur, blurA.texture, blurB, 1.4 / blurA.width, 0); q.pass(q.blur, blurB.texture, blurA, 0, 1.4 / blurA.height); q.pass(q.blur, blurA.texture, blurB, 3.4 / blurA.width, 0); q.pass(q.blur, blurB.texture, blurA, 0, 3.4 / blurA.height);
    post.uniforms.a.value = rt.texture; post.uniforms.b.value = blurA.texture; q.pass(post, rt.texture, null);
  }
  function makePost() {
    const S = f => new T3.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: null }, b: { value: null }, d: { value: new T3.Vector2() }, uT: G.uT, uDream: G.uDream, uBloom: { value: .5 }, uExp: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v; uniform sampler2D a,b; uniform vec2 d; uniform float uT,uDream,uBloom,uExp;' + f });
    const sc = new T3.Scene(), cm = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new T3.Mesh(new T3.PlaneGeometry(2, 2), null); q.frustumCulled = false; sc.add(q);
    post = S(`void main(){vec2 c=v-.5; float e=dot(c,c); vec3 k=texture2D(a,v).rgb; vec3 g=texture2D(b,v).rgb; k=k+g*uBloom*(.7+uDream*.35); vec3 soft=1.-(1.-k)*(1.-g*.5); k=mix(k,soft,.16+.14*uDream); k*=uExp; k=k/(1.+max(vec3(0.),k-.72)*.55); float l=dot(k,vec3(.3,.59,.11)); k=mix(vec3(l),k,1.08); k=mix(k,k*vec3(.55,.5,.78),smoothstep(.16,.62,e)*.72);
      float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uT*.7)*43758.5453); k+=(n-.5)*.022; gl_FragColor=vec4(k,1.);}`);
    post.userData = { bright: S('void main(){vec3 k=vec3(0.); for(int i=-1;i<2;i++) for(int j=-1;j<2;j++) k+=texture2D(a,v+vec2(float(i),float(j))*d*2.5).rgb; k/=9.; float l=max(k.r,max(k.g,k.b)); gl_FragColor=vec4(k*smoothstep(.62,1.05,l),1.);}'), blur: S('void main(){vec3 k=texture2D(a,v).rgb*.227; k+=(texture2D(a,v+d*1.38).rgb+texture2D(a,v-d*1.38).rgb)*.316; k+=(texture2D(a,v+d*3.23).rgb+texture2D(a,v-d*3.23).rgb)*.0703; gl_FragColor=vec4(k,1.);}'), pass(m, src, dst, x, y) { m.uniforms.a.value = src; if (x !== undefined) m.uniforms.d.value.set(x, y); q.material = m; R.setRenderTarget(dst); R.render(sc, cm); } };
  }
  function size() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; const cap = { low: 1, high: 2, auto: slow > 1 ? 1 : 1.5 }[opt.quality]; dpr = min(window.devicePixelRatio || 1, cap) * (opt.quality === 'auto' && slow > 2 ? .75 : 1); R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; G.uPx.value = dpr * H / 760;
    for (const t of [rt, blurA, blurB]) if (t) t.dispose(); rt = blurA = blurB = null; if (opt.quality !== 'low') { const w = max(2, round(W * dpr)), h = max(2, round(H * dpr)), o = { depthBuffer: true }; rt = R.capabilities.isWebGL2 ? new T3.WebGLMultisampleRenderTarget(w, h, o) : new T3.WebGLRenderTarget(w, h, o); if (rt.samples) rt.samples = 4; blurA = new T3.WebGLRenderTarget(w >> 2 || 1, h >> 2 || 1, { depthBuffer: false }); blurB = blurA.clone(); }
  }
  function init(cv) {
    canvas = cv; R = new T3.WebGLRenderer({ canvas, antialias: opt.quality === 'low', powerPreference: 'high-performance' }); R.autoClear = true; R.setClearColor(0x14163c, 1); scene = new T3.Scene(); cam = new T3.PerspectiveCamera(34, 1, .1, 400); G.uClouds.value = tex(Art.clouds, 1); skyG = sky(); scene.add(skyG); makePost(); size(); addEventListener('resize', size);
    addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  }
  let last = 0, acc = 0, frames = 0; const stats = { ms: 0, fps: 0 };
  function loop(t) { requestAnimationFrame(loop); if (Stage.paused) { last = t; return; } const dt = min(.1, (t - last) / 1000 || .016); last = t; const a = performance.now(); step(dt); render(); stats.ms = lerp(stats.ms, performance.now() - a, .05); acc += dt; if (++frames === 90) { stats.fps = 90 / acc; if (opt.quality === 'auto' && stats.fps < 38 && slow < 3 && !document.hidden) { slow++; size(); } frames = acc = 0; } }
  const Stage = { hooks: { transition: () => 0, capture() {}, audio() {}, window() {}, place() {} }, opt, stats, beat, init, size, step, render, cmd, attrs(n, w) { if (goal.act[n]) { attrs(n, w); sync(false); } }, blank, get goal() { return goal; }, restore, reset() { goal = blank(); sync(true); if (set) scene.remove(set.g); set = null; }, actors: A, talk(n) { for (const k in A) A[k].talking = k === n; }, shake(k) { shake = k; }, start() { requestAnimationFrame(loop); }, set instant(v) { instant = v; }, get instant() { return instant; }, get canvas() { return canvas; }, info: () => ({ calls: R.info.render.calls, tris: R.info.render.triangles, tex: R.info.memory.textures, dpr, slow }) , names: { POSE, EXPR, SETS, CAM0 },
    head(n) { const a = A[n]; if (!a) return null; const v = V3(a.x, a.y + (goal.act[n].sit ? 1.38 : 1.85) * a.ch.cfg.height, a.z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; } };
  /* A tall phone screen sees more floor in front and more wall above. These carry a set on, mirrored so the pattern meets itself; a wide screen never sees them. */
  const apron = (m, n = 2) => { const d = m.geometry.parameters.height, g = new T3.Group(); g.add(m); for (let i = 1; i <= n; i++) { const c = m.clone(); c.position.z += d * i; c.scale.y = i % 2 ? -1 : 1; g.add(c); } return g; };
  const above = m => { const c = m.clone(), g = new T3.Group(); c.position.y += 2 * m.geometry.parameters.height; c.scale.y = -1; g.add(m, c); return g; };
  const kit = { T3, G, U, tex, mat, plane, apron, above, V3, rgb, lerp, clamp, ease, wrap, glowS, glowT, shaftT, drift, water, mirror };
  Stage.sets = f => Object.assign(SETS, f(kit)); Stage.effects = f => Object.assign(FX, f(kit));
  return Stage;
})();
