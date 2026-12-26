"""
Read the solo renders left by `compose.py measure` and report what nobody could listen for:
  * loudness of each part in each 4-bar block, at its mixed volume (dB, K-weighted)
  * how far the leading line sits above everything else, overall and in the 1-3 kHz region
  * --pitch: does each part sound at the written pitch and octave?
Usage: python analyze.py [--pitch] title canal ...      (no names = all)
"""
import sys

import numpy as np

import wn_kit as wk
from compose import SONGS, stem_path

SR = wk.SR


def table(name, levels):
    s = SONGS[name]()
    vols = wk.solve_volumes(s, levels[name])
    bl = int(4 * s.meter * 60 / s.bpm * SR)
    k = s.bars // 4
    stems = {}
    for i, key in enumerate(s.info):
        stems[key] = wk.read_audio(stem_path(name, i))[:s.samples] * vols[key] / 100
    print(f"\n{name}: 4-bar blocks" + "".join(f"{b * 4 + 1:7d}" for b in range(k)))

    def rms(x):
        return [10 * np.log10((x[b * bl:(b + 1) * bl] ** 2).sum(axis=1).mean() + 1e-14) for b in range(k)]
    for key, x in stems.items():
        print(f"  {s.info[key]['role'][:4]:5}{key:18}" + "".join(f"{v:7.1f}" if v > -75 else "      ." for v in rms(wk.kweight(x)))
              + f"   vol {vols[key]:.0f}")
    print(f"  {'':5}{'MIX':18}" + "".join(f"{v:7.1f}" for v in rms(wk.kweight(sum(stems.values())))))
    # lead against the rest, only while a lead is sounding, in 0.2 s frames
    leads = [k_ for k_ in stems if s.info[k_]["role"] == "lead"]
    for lab, lo, hi in (("all bands", 60, 16000), ("1-3 kHz", 1000, 3000)):
        fr = {key: wk.frames_db(wk.band(x, lo, hi)) for key, x in stems.items()}
        full = {key: wk.frames_db(wk.kweight(x)) for key, x in stems.items()}
        out = []
        for b in range(k):
            f0, f1 = int(b * bl / (.2 * SR)), int((b + 1) * bl / (.2 * SR))
            lv = {key: full[key][f0:f1].max() for key in leads}
            top = max(lv, key=lv.get)
            on = full[top][f0:f1] > lv[top] - 12
            rest = sum(10 ** (fr[key][f0:f1] / 10) for key in stems if key != top)
            d = fr[top][f0:f1] - 10 * np.log10(rest + 1e-14)
            out.append(float(np.median(d[on])))
        print(f"  lead over the rest, {lab:10}" + "".join(f"{v:7.1f}" for v in out).rjust(0))


def pitch(name):
    """Compare each isolated note's strongest harmonic series with the written pitch."""
    s = SONGS[name]()
    for i, key in enumerate(s.info):
        x = wk.read_audio(stem_path(name, i)).sum(axis=1)
        res = []
        on = sorted((p, l, m) for p, l, m, v in s.notes[key])
        for j, (p, l, m) in enumerate(on):
            if sum(1 for q, l2, _ in on if q < p + l and q + l2 > p + 20) > 2 or l < wk.Q * .4:
                continue
            a = int((s.warp(max(0, p)) / wk.Q * 60 / s.bpm + .06) * SR)
            seg = x[a:a + int(min(.7, l / wk.Q * 60 / s.bpm) * SR)]
            if len(seg) < 4000:
                continue
            X = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 18)) ** 2
            f = np.fft.rfftfreq(1 << 18, 1 / SR)
            def score(mm):
                f0 = 440 * 2 ** ((mm - 69) / 12)
                return sum(X[(f > h * f0 * .985) & (f < h * f0 * 1.015)].sum() / h for h in range(1, 7))
            cand = {d: score(m + d) for d in (-12, -1, 0, 1, 12)}
            f0 = 440 * 2 ** ((m - 69) / 12)
            w = (f > f0 * .96) & (f < f0 * 1.04)
            cents = 1200 * np.log2(f[w][X[w].argmax()] / f0)
            res.append((max((c for c in cand if c in (-1, 0, 1)), key=cand.get), 10 * np.log10(X[(f > f0 * .97) & (f < f0 * 1.03)].sum() / X.sum() + 1e-9), cents))
        if res:
            r = np.array(res)
            print(f"  {name:9}{key:18} notes checked {len(r):3d}  semitone off: {int((r[:, 0] != 0).sum()):2d}  "
                  f"median cents {np.median(r[:, 2]):+5.0f}  fundamental share {np.median(r[:, 1]):6.1f} dB")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")] or list(SONGS)
    lv = wk.load_levels()
    for n in args:
        pitch(n) if "--pitch" in sys.argv else table(n, lv)
