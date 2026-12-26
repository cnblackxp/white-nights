/* cast.js: acting poses and costumes for White Nights, on top of turnaround.js.
 * Angles are radians. _s swings a limb forward, _a lifts it sideways, elb bends the elbow.
 * HANDS pins a wrist to a point measured from the pelvis: [x, y, z, down], +x is the character's left; down (optional) sets the elbow: 0 out to the side, 1 hanging. Left out, it drops as the hand rises. */
(() => {
  const { ANIM, HANDS, P } = Turnaround, { sin, cos, max, min, pow, PI } = Math;
  const breathe = (o, t, k = 1) => { const b = sin(t * 1.8); P(o, { che_x: -.02 - b * .016 * k, spi_x: -.01 + b * .006, hea_x: .02 + b * .01, arm0_a: .13 + b * .008, arm1_a: .13 + b * .008, arm0_s: .02, arm1_s: .02, elb0: .2, elb1: .2, curl0: .5, curl1: .5, leg0_a: .05, leg1_a: .05, leg0_t: .12, leg1_t: .12, wind: .06 }); };
  const def = (name, f, hands) => { ANIM[name] = f; if (hands) HANDS[name] = hands; };
  const step = (o, t, rate, leg, arm, lift) => { // one gait, several tempers
    const p = t * rate;
    for (const i of [0, 1]) { const h = p + i * PI, q = sin(h), c = cos(h);
      P(o, { ['leg' + i + '_s']: leg * q + .03, ['leg' + i + '_a']: -.02, ['kne' + i]: .07 + lift * pow(max(0, cos(h + .25)), 1.6), ['ank' + i]: .28 * max(0, -sin(h - .5)) * (c < .3 ? 1 : .4) - .1 * max(0, q), ['arm' + i + '_s']: -arm * q, ['arm' + i + '_a']: .13, ['elb' + i]: .28 - arm * .4 * q, ['curl' + i]: .5 }); }
    P(o, { px: -3 * cos(p), pel_y: -.1 * sin(p), pel_z: .05 * cos(p), spi_z: -.035 * cos(p), che_y: .12 * sin(p), che_x: -.01, hea_y: -.03 * sin(p), wind: .25 }); return p;
  };
  def('stand', (o, t) => breathe(o, t));
  def('stroll', (o, t) => step(o, t, 5.2, .33, .26, .62));
  def('dejected', (o, t) => { step(o, t, 4.2, .26, .1, .5); P(o, { spi_x: .1, che_x: .12, nec_x: .1, hea_x: .16, wind: .1 }); });
  def('lightstep', (o, t) => { const p = step(o, t, 5.8, .38, .42, .75); P(o, { hea_z: .07 * sin(p * .5), hea_x: -.1, che_x: -.06, che_z: .05 * sin(p) }); });
  def('hurry', (o, t) => { step(o, t, 9.4, .5, .5, 1.0); P(o, { spi_x: .09, che_x: .07, elb0: 1.25, elb1: 1.25, hea_x: .06, wind: .75 }); });
  def('stagger', (o, t) => { step(o, t, 4.4, .3, .2, .6); const q = sin(t * 1.9); P(o, { px: 14 * q, pel_z: .1 * q, spi_z: .13 * q, che_z: .1 * sin(t * 1.9 + .6), nec_z: -.12 * q, spi_x: .08, arm0_a: .5 + .2 * q, arm1_a: .45 - .2 * q, elb0: .5, elb1: .6 }); });
  def('lurch', (o, t) => { step(o, t, 8.8, .6, .4, 1); const q = sin(t * 4.4); P(o, { pel_z: .08 * q, spi_x: .2, che_x: .1, arm0_s: 1.25, arm1_s: 1.1, arm0_a: .25, arm1_a: .25, elb0: .4, elb1: .5, curl0: .1, curl1: .1, hea_x: -.12, wind: .6 }); });
  def('slump', (o, t) => { breathe(o, t); P(o, { spi_x: .13, che_x: .14, nec_x: .1, hea_x: .2 + .02 * sin(t), arm0_s: -.05, arm1_s: -.05 }); });
  def('think', (o, t) => { breathe(o, t); P(o, { hea_x: .1, hea_z: .1, che_x: .03, ik0: 1, ik1: 1, curl0: 1, curl1: .6 }); }, [[-26, 92, 46], [2, 176, 58]]);
  def('heart', (o, t) => { breathe(o, t); P(o, { hea_z: -.05, ik1: 1, curl1: .25 }); }, [null, [12, 118, 44]]);
  def('gesture', (o, t) => { breathe(o, t); const q = sin(t * 2.3); P(o, { arm1_s: .5 + .07 * q, arm1_a: .22, elb1: 1.3 + .14 * sin(t * 2.3 + 1), curl1: .2, che_y: .05, hea_z: .03 * q }); });
  def('open', (o, t) => { breathe(o, t); const q = sin(t * 2); P(o, { arm0_s: .42 + .05 * q, arm1_s: .42 - .05 * q, arm0_a: .42, arm1_a: .42, elb0: 1.05, elb1: 1.05 + .08 * q, curl0: .12, curl1: .12, che_x: -.05 }); });
  def('plead', (o, t) => { breathe(o, t, 1.6); const q = sin(t * 2.6); P(o, { spi_x: .08, che_x: .05, hea_x: -.05, ik0: 1, ik1: 1, curl0: .8, curl1: .8, px: q }); }, [[7, 122, 74], [-7, 118, 74]]);
  def('clasp', (o, t) => { breathe(o, t); P(o, { hea_x: .06, ik0: 1, ik1: 1, curl0: .8, curl1: .8 }); }, [[8, 52, 48], [-8, 47, 49]]);
  def('shy', (o, t) => { breathe(o, t); P(o, { hea_x: .2, hea_z: .09, hea_y: .12, che_y: -.07, ik0: 1, ik1: 1, curl0: .9, curl1: .9 }); }, [[8, 52, 48], [-8, 47, 49]]);
  def('giggle', (o, t) => { breathe(o, t); const q = sin(t * 13) * (.6 + .4 * sin(t * 1.7)); P(o, { che_x: .05 + .014 * q, hea_x: .06 + .014 * q, hea_z: .1, ik0: 1, ik1: 1, curl0: .8, curl1: .7 }); }, [[4, 62, 48], [-2, 196, 62]]);
  def('surprise', (o, t) => { breathe(o, t); P(o, { spi_x: -.08, che_x: -.07, arm0_s: .5, arm1_s: .5, arm0_a: .3, arm1_a: .3, elb0: 1.6, elb1: 1.6, curl0: .15, curl1: .15 }); });
  def('gaze', (o, t) => { breathe(o, t); P(o, { nec_x: -.14, hea_x: -.24, che_x: -.06, hea_y: .1 * sin(t * .3) }); });
  def('bow', (o, t) => { breathe(o, t); P(o, { spi_x: .22, che_x: .2, hea_x: .12, ik1: 1, curl1: .3 }); }, [null, [14, 104, 44]]);
  def('tip', (o, t) => { breathe(o, t); P(o, { hea_x: .1, spi_x: .05, ik0: 1, curl0: .4 }); }, [[44, 262, 36, 0], null]);
  def('rail', (o, t) => { breathe(o, t); P(o, { pel_x: .06, spi_x: .15, che_x: .13, nec_x: .06, hea_x: .14, ik0: 1, ik1: 1, curl0: .9, curl1: .9, leg0_s: -.02, leg1_s: .06, kne1: .18, wind: .12 }); }, [[8, 66, 76], [-10, 68, 78]]);
  def('sob', (o, t) => { const k = max(0, sin(t * 1.3)) * sin(t * 11); P(o, { pel_x: .06, spi_x: .15, che_x: .16 + .03 * k, nec_x: .08, hea_x: .2 + .035 * k, ik0: 1, ik1: 1, curl0: .9, curl1: .9, leg0_s: -.02, leg1_s: .06, kne1: .18, leg0_a: .05, leg1_a: .05, wind: .12 }); }, [[13, 176, 66, .8], [-13, 172, 66, .8]]);
  def('strike', (o, t) => { breathe(o, t); P(o, { arm1_s: 1.5, arm1_a: .35, elb1: 1.05, curl1: 1.3, leg0_s: .32, kne0: .25, leg1_s: -.2, che_y: .18, spi_x: .05, arm0_s: -.25, arm0_a: .35, wind: .5 }); });
  def('offer', (o, t) => { breathe(o, t); P(o, { arm0_s: .15, arm0_a: .3, elb0: 1.45, curl0: .7 }); });
  def('offerhand', (o, t) => { breathe(o, t); P(o, { arm1_s: .95, arm1_a: .05, elb1: .45, curl1: .12, spi_x: .04 }); });
  def('armwalk', (o, t) => { step(o, t, 4.4, .25, .16, .48); P(o, { arm0_s: .16, arm0_a: .2, elb0: 1.4, arm1_s: .1 * sin(t * 4.4), curl0: .7 }); });
  def('armstand', (o, t) => { breathe(o, t); P(o, { arm0_s: .16, arm0_a: .2, elb0: 1.4, curl0: .7 }); });
  def('ladywalk', (o, t) => step(o, t, 4.8, .25, .14, .46));
  def('joy', (o, t) => { const q = sin(t * 3); P(o, { air: 0, arm0_a: 1.75 + .1 * q, arm1_a: 1.75 - .1 * q, arm0_s: .1, arm1_s: .1, elb0: .25, elb1: .25, curl0: .1, curl1: .1, che_x: -.14, nec_x: -.1, hea_x: -.2, leg0_a: .08, leg1_a: .08, leg0_t: .15, leg1_t: .15, wind: .4 }); });
  def('scold', (o, t) => { breathe(o, t); const q = sin(t * 7); P(o, { arm1_s: 1.15 + .06 * q, arm1_a: .1, elb1: 1.1 + .16 * q, curl1: .9, ik0: 1, spi_x: .04 }); });
  def('stolid', (o, t) => { breathe(o, t, .5); P(o, { ik0: 1, ik1: 1, curl0: .9, curl1: .9 }); }, [[12, 66, 50], [-12, 62, 52]]);

  /* the later nights */
  def('embrace', (o, t) => { breathe(o, t); P(o, { spi_x: .05, hea_x: .14, hea_z: .12, ik0: 1, ik1: 1, curl0: .3, curl1: .3 }); }, [[17, 112, 92], [-19, 96, 90]]);
  def('neck', (o, t) => { breathe(o, t); P(o, { spi_x: .02, nec_x: -.05, hea_x: -.06, hea_z: -.14, ik0: 1, ik1: 1, curl0: .3, curl1: .3 }); }, [[22, 188, 88], [-22, 192, 86]]);
  def('lean', (o, t) => { breathe(o, t, .7); P(o, { spi_x: .06, che_x: .05, nec_x: .08, hea_x: .16, hea_z: .2, ik0: 1, ik1: 1, curl0: .8, curl1: .8 }); }, [[14, 126, 62], [-10, 120, 62]]);
  def('read', (o, t) => { breathe(o, t); P(o, { nec_x: .05, hea_x: .17 + .01 * sin(t * .9), hea_y: .05 * sin(t * .55), ik0: 1, ik1: 1, curl0: .9, curl1: .9 }); }, [[12, 118, 78], [-6, 120, 80]]);
  def('hold_out', (o, t) => { breathe(o, t); P(o, { ik1: 1, curl1: .9, spi_x: .05, che_y: .06 }); }, [null, [-8, 104, 108]]);
  def('knit', (o, t) => { breathe(o, t, .6); const q = sin(t * 5.2); P(o, { spi_x: .1, che_x: .08, hea_x: .08 + .01 * q, hea_y: .08 * sin(t * .4), ik0: 1, ik1: 1, curl0: 1, curl1: 1, han0: .12 * q, han1: -.12 * q }); }, [[14, 74, 62], [-14, 74, 62]]);
  def('smoke', (o, t) => { breathe(o, t); P(o, { spi_x: -.04, hea_x: -.04, ik1: 1, curl1: .9 }); }, [null, [-10, 158, 66]]);
  def('stoop', (o, t) => { breathe(o, t); P(o, { spi_x: .3, che_x: .22, nec_x: -.06, hea_x: .02, arm0_s: .2, arm1_s: .5, elb0: .5, elb1: .8 }); });
  def('bent', (o, t) => { breathe(o, t, .6); P(o, { spi_x: .34, che_x: .3, nec_x: .05, hea_x: .02 + .02 * sin(t * 2.2), arm0_s: .1, arm1_s: .1, elb0: .5, elb1: .5, kne0: .14, kne1: .14, leg0_s: .08, leg1_s: .08 }); });
  def('wipe', (o, t) => { breathe(o, t); const q = sin(t * 2.4); P(o, { hea_x: .12, hea_z: .07, ik1: 1, curl1: .9, che_y: .03 * q }); }, [null, [-11, 192, 62]]);
  def('hold_bundle', (o, t) => { breathe(o, t, 1.5); P(o, { spi_x: .03, hea_x: .08, ik0: 1, ik1: 1, curl0: .9, curl1: .9 }); }, [[24, 100, 62], [-24, 100, 62]]);
  def('count', (o, t) => { breathe(o, t, .6); P(o, { hea_x: -.06, hea_y: .28, hea_z: .1, ik1: 1, curl1: 1.1 }); }, [null, [-14, 150, 58]]);
  def('talk2', (o, t) => { breathe(o, t); const q = sin(t * 1.9); P(o, { arm0_s: .55 + .08 * q, arm0_a: .25, elb0: 1.25 + .1 * sin(t * 1.9 + 1), curl0: .2, che_y: -.05, hea_z: -.03 * q }); });
  def('rush', (o, t) => { step(o, t, 9, .5, .3, .9); P(o, { spi_x: .13, arm0_s: 1.05, arm1_s: 1.05, elb0: .35, elb1: .35, arm0_a: .2, arm1_a: .2, wind: .7 }); });

  const base = { plain: true, gloves: false, choker: false, earrings: false, mole: false, headset: 'none', eyewear: 'none', legwear: 'none', katana: false, muscle: .2 };
  const gent = { ...base, frame: 1, top: 'vest', outer: 'coat', bottom: 'slim', shoes: 'boots', second: '#f1ece2', hatc: '#2a2733' };
  const lady = { ...base, frame: 0, top: 'bodice', outer: 'none', bottom: 'gown', sleeves: true, shoes: 'boots', second: '#fbf6ea' };
  window.CAST = {
    dreamer: { ...gent, height: .99, waist: .9, shoulders: .93, muscle: 0, style: 'wolf', bangs: 'swept', length: .15, volume: 1.02, hair: '#5b4032', hair2: '#5b4032', skin: '#fbdccb', eye: '#4e7fa8', eyeSize: 1.08, eyeTilt: .03, expression: 'neutral', main: '#3d4a68', vest: '#7d6a58', pants: '#5a5560', accent: '#8c3a46' },
    girl: { ...lady, height: .9, head: 1.04, style: 'long', bangs: 'parted', length: .5, volume: 1.0, hair: '#2f2230', hair2: '#2f2230', skin: '#ffdfd0', eye: '#7a4a2c', eyeSize: 1.12, eyeTilt: .05, expression: 'neutral', lips: '#d4606c', main: '#8fa9c9', mantle: 'cape', mantlec: '#2b2836', hat: 'straw', hatc: '#f7c93a', band: '#2b2836', accent: '#f7c93a', stick: false },
    oldman: { ...gent, height: .93, waist: 1.12, shoulders: .9, head: 1.02, style: 'short', bangs: 'parted', hair: '#e6e4e2', hair2: '#e6e4e2', skin: '#f3cdb9', eye: '#5d7a80', eyeSize: .8, eyeTilt: -.1, expression: 'calm', main: '#54705f', vest: '#b98a4a', pants: '#6d6660', accent: '#4a3550', hat: 'top', hatc: '#4a4148', band: '#7d6a58', beard: true, stick: 'gold' },
    drunk: { ...gent, height: .97, waist: 1.42, hips: 1.1, shoulders: 1.02, chest: 1.15, style: 'short', bangs: 'parted', hair: '#6d5240', hair2: '#6d5240', skin: '#f6b9a3', eye: '#6a5a4a', eyeSize: .82, eyeTilt: -.08, expression: 'drunk', main: '#26232e', vest: '#f1ece2', pants: '#26232e', accent: '#f1ece2', hat: 'top', hatc: '#24212b', band: '#4b4555' },
    matrona: { ...lady, height: .88, waist: 1.5, hips: 1.25, shoulders: 1.12, chest: 1.15, head: 1.03, style: 'bob', bangs: 'parted', length: .1, hair: '#8c7f7a', hair2: '#8c7f7a', skin: '#f0c4ab', eye: '#6b5a48', eyeSize: .82, eyeTilt: -.06, expression: 'dull', lips: '#b9646a', main: '#7b5a4a', scarf: 'kerchief', scarfc: '#b9473f', accent: '#5a4038', apron: true, collar: false },
    lady: { ...lady, height: .9, style: 'long', bangs: 'swept', length: .3, hair: '#a8713f', hair2: '#a8713f', eye: '#4a7d6a', expression: 'smile', main: '#d98a94', accent: '#8a3f55', hat: 'straw', hatc: '#f3e6c8', band: '#c65a6e' },
    gent: { ...gent, height: 1, waist: 1.05, style: 'short', bangs: 'swept', hair: '#3a2c28', hair2: '#3a2c28', eye: '#5a6a4a', expression: 'smile', main: '#7a5a48', vest: '#d6c49a', pants: '#4d4a55', accent: '#35506a', hat: 'top', hatc: '#5d4a44', band: '#35506a' },
    /* the later nights */
    granny: { ...lady, height: .82, waist: 1.35, hips: 1.15, shoulders: .98, chest: 1.05, head: 1.04, style: 'bob', bangs: 'parted', length: .05, hair: '#eceae8', hair2: '#eceae8', skin: '#f3d2c0', eye: '#9aa4ac', eyeSize: .78, eyeTilt: -.1, expression: 'closed', lips: '#c07a78', main: '#5a4a62', accent: '#e6dcc8', scarf: 'kerchief', scarfc: '#efe6d2', collar: true, item: 'knitting' },
    lodger: { ...gent, height: 1.03, waist: .94, shoulders: 1.02, style: 'short', bangs: 'swept', hair: '#241d22', hair2: '#241d22', skin: '#f6d0bb', eye: '#3a4a5a', eyeSize: .98, expression: 'calm', main: '#2c3f3a', vest: '#8d7a4e', pants: '#4a4a50', accent: '#e8dcc0' },
    fekla: { ...lady, height: .9, waist: 1.3, hips: 1.2, shoulders: 1.05, style: 'bob', bangs: 'parted', length: .1, hair: '#a5724a', hair2: '#a5724a', skin: '#f2c3a8', eye: '#5a7a58', eyeSize: .9, expression: 'dull', main: '#5d7a58', scarf: 'kerchief', scarfc: '#e0a840', accent: '#7a4a38', apron: true, collar: false },
    friend: { ...gent, height: 1.07, waist: .82, shoulders: .92, style: 'wolf', bangs: 'swept', length: .05, hair: '#b0713a', hair2: '#b0713a', skin: '#fbd2bb', eye: '#5a8a5a', expression: 'joy', main: '#4d6a4a', vest: '#d9a441', pants: '#7a6a5a', accent: '#b9473f' },
    oldlady: { ...lady, height: .84, waist: 1.2, style: 'bob', bangs: 'parted', length: .05, hair: '#dcd8d4', hair2: '#dcd8d4', skin: '#f2cfba', eye: '#6a7a80', eyeSize: .8, expression: 'calm', main: '#4a5568', mantle: 'cape', mantlec: '#3a3040', hat: 'straw', hatc: '#8a7a6a', band: '#4a3a4a', accent: '#c9b89a' },
    child: { ...lady, height: .62, head: 1.3, style: 'twin', bangs: 'parted', length: .15, hair: '#c98f4f', hair2: '#c98f4f', eye: '#4a7aa0', eyeSize: 1.2, expression: 'laugh', main: '#d9717a', accent: '#fbf6ea' },
    ideal: { ...lady, height: .92, style: 'long', bangs: 'parted', length: .55, hair: '#1f1a26', hair2: '#1f1a26', skin: '#fbdccb', eye: '#33242c', eyeSize: 1.12, expression: 'sad', lips: '#c74a58', main: '#efe6f2', accent: '#c65a6e' },
    husband: { ...gent, height: .96, waist: 1.15, shoulders: .98, style: 'short', bangs: 'parted', hair: '#b9b4b0', hair2: '#b9b4b0', skin: '#e6c2ae', eye: '#4a4a55', eyeSize: .8, expression: 'fierce', main: '#2b2836', vest: '#4a3a44', pants: '#2b2836', accent: '#7a2f38', beard: true, stick: 'plain' },
    passer: { ...gent, height: 1, style: 'short', bangs: 'swept', hair: '#7a5a40', hair2: '#7a5a40', eye: '#5a6a4a', expression: 'neutral', main: '#5a5f70', vest: '#b9a888', pants: '#4a4650', accent: '#8a4a3a', hat: 'top', hatc: '#3a3844', band: '#5a4a44' },
    matronaold: { ...lady, height: .84, waist: 1.35, hips: 1.15, shoulders: .98, head: 1.03, style: 'bob', bangs: 'parted', length: .1, hair: '#d6d2ce', hair2: '#d6d2ce', skin: '#d9b8a6', eye: '#8a8a86', eyeSize: .68, eyeTilt: -.16, expression: 'dull', lips: '#a07a74', main: '#5d524a', scarf: 'kerchief', scarfc: '#7a5a52', accent: '#4a4038', apron: true, collar: false },
    dreamerold: { ...gent, height: .97, waist: 1, shoulders: .9, style: 'wolf', bangs: 'swept', length: .15, volume: .9, hair: '#a39c98', hair2: '#a39c98', skin: '#ecd0c0', eye: '#6a7f90', eyeSize: .92, expression: 'sad', main: '#4a4d58', vest: '#6a6258', pants: '#4d4a50', accent: '#6a4448' },
  };
})();
