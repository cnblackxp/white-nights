"""
wn_kit - score helpers for the White Nights soundtrack, on top of the user's LMMS kit
(D:\\PROGRAMMINGS - CALUDE\\LMMS, imported and never modified).

What it adds:
  * any meter, honestly: LMMS gets a 6/4 (or 8/4) time signature at TWICE the tempo, so one
    musical bar is one LMMS bar and a quarter note is 96 ticks. The finer grid is what makes
    rolled chords and rubato possible (about 8 ms a tick instead of 16).
  * text phrases ("D4:1 A4:2 | Bb4:1.5 A4:.5 E4:1"), chord symbols and a voice-leading voicer
  * human playing: phrase arches, metric accents, rolled chords, pedal overlap, a rubato map
    shared by all players that returns to zero at each phrase end (so the loop stays exact)
  * mixing by measurement: every part is rendered solo once, and track volumes are solved from
    the wanted level of each part (levels.json keeps the measurements)
  * mastering: reverb tail folded onto the loop start, loudness, true peak, MP3 with a wrapped
    lead-in and lead-out (see LEAD_IN), seam check on the decoded file
"""
import itertools
import json
import math
import os
import random
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
LMMS_KIT = os.environ.get("LMMS_KIT", r"D:\PROGRAMMINGS - CALUDE\LMMS")
AUDIO = os.path.join(HERE, "..", "game", "audio")
TMP = os.environ.get("WN_TMP") or os.path.join(os.environ.get("TEMP", HERE), "white-nights-music")
os.makedirs(TMP, exist_ok=True)
os.makedirs(AUDIO, exist_ok=True)
os.environ["PATH"] = r"C:\ffmpeg\bin" + os.pathsep + os.environ["PATH"]
sys.dont_write_bytecode = True                      # leave no __pycache__ in the kit's folder
for p in ("kurozawa", "game_soundtrack", "."):
    sys.path.insert(0, os.path.join(LMMS_KIT, p))

import lmms_kit as lk  # noqa: E402
import numpy as np  # noqa: E402
from fm_kit import limit, lufs, read_audio, render_float  # noqa: E402
from lmms_kit import FxChannel, Part, Track, build_project, midi, save_project, sf2  # noqa: E402
from score_tools import GU, expression, hpf, lpf, space  # noqa: E402

SR = 44100
Q = 96                                              # ticks per quarter note (LMMS's 48, doubled)
lk.BEAT = Q
FRONT, MID, FAR, DEEP, WARM = 1, 2, 3, 4, 5
LEVELS = os.path.join(HERE, "levels.json")
# File layout: the last 0.150 s of the loop, the whole loop, the first 0.5 s again. The player loops
# from 0.15 to 0.15 + D, so a decoder that keeps the MP3 encoder's delay still lands inside wrapped audio.
LEAD_IN, LEAD_OUT = int(.150 * SR), int(.5 * SR)


def gu(patch, bank=0, gain=1.0):
    return lambda: sf2(GU, bank, patch, gain=gain)


# --- harmony ---------------------------------------------------------------------------------
QUAL = {"": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "maj7": (0, 4, 7, 11), "m7": (0, 3, 7, 10),
        "madd9": (0, 3, 7, 2), "add9": (0, 4, 7, 2), "m9": (0, 3, 10, 2), "maj9": (0, 4, 11, 2),
        "9": (0, 4, 10, 2), "6": (0, 4, 7, 9), "m6": (0, 3, 7, 9), "dim7": (0, 3, 6, 9),
        "m7b5": (0, 3, 6, 10), "7sus4": (0, 5, 7, 10), "9sus4": (0, 5, 10, 2), "7b9": (0, 4, 10, 1),
        "5": (0, 7), "69": (0, 4, 9, 2)}


def parse_chord(sym):
    """'Gm6/Bb' -> (pitch classes, bass pitch class)"""
    sym, _, bass = sym.partition("/")
    root, qual = re.match(r"([A-G][#b]?)(.*)", sym).groups()
    r = midi(root + "4") % 12
    return [(r + i) % 12 for i in QUAL[qual]], (midi(bass + "4") % 12 if bass else r)


def low(pc, lo=33):
    """The bass note: the first `pc` at or above `lo` (33 = A1)."""
    return lo + (pc - lo) % 12


class Voicer:
    """Chord symbol -> notes, moving as little as possible from the previous chord."""

    def __init__(self, lo, hi, n=3):
        self.lo, self.hi, self.n, self.prev = lo, hi, n, None

    def __call__(self, sym):
        pcs, bass = parse_chord(sym)
        if len(pcs) > self.n:                       # leave out the bass note, then the plain fifth
            drop = [bass] + [(pcs[0] + 7) % 12]
            for d in drop:
                if len(pcs) > self.n and d in pcs:
                    pcs = [p for p in pcs if p != d]
        pcs = pcs[:max(self.n, 1)]
        best = None
        for notes in itertools.product(*[[m for m in range(self.lo, self.hi + 1) if m % 12 == p] for p in pcs]):
            v = sorted(notes)
            gaps = [b - a for a, b in zip(v, v[1:])]
            cost = sum(8 for g in gaps if g == 1) + sum(1.5 for g in gaps if g == 2) + sum(max(0, g - 7) for g in gaps)
            cost += abs(sum(v) / len(v) - (self.lo + self.hi) / 2) * .5
            if self.prev and len(self.prev) == len(v):
                cost += sum(abs(a - b) for a, b in zip(v, self.prev)) * .8
            if best is None or cost < best[0]:
                best = (cost, v)
        self.prev = best[1]
        return best[1]


# --- the song --------------------------------------------------------------------------------
class Song:
    def __init__(self, name, bpm, bars, meter=3, seed=1, rubato=0.0, phrase=4, key="", lufs=-20.0):
        self.name, self.bpm, self.bars, self.meter, self.key, self.lufs = name, bpm, bars, meter, key, lufs
        self.lmms_bpm = int(round(bpm * 2))
        assert abs(self.lmms_bpm - bpm * 2) < 1e-9
        self.BAR = meter * Q
        self.ticks = bars * self.BAR
        exact = bars * meter * 60 / bpm * SR
        self.samples = int(round(exact))
        self.rng = random.Random(seed)
        self.rubato, self.phrase = rubato, phrase
        self.notes, self.info, self.swells, self.harmony, self.sections = {}, {}, {}, {}, []

    def add(self, key, instr, fx, level, pan=0, role="acc"):
        """level = wanted loudness in dB relative to the lead (0)."""
        self.notes[key] = []
        self.info[key] = dict(instr=instr, fx=fx, level=level, pan=pan, role=role)

    def t(self, bar, beat=0.0):
        return (bar - 1) * self.BAR + beat * Q

    def note(self, key, bar, beat, beats, m, vol, over=0, jit=2):
        """One note. over = extra ticks held into the next one; jit = timing looseness in ticks."""
        p = self.t(bar, beat) + self.rng.uniform(-jit, jit)
        self.notes[key].append([p, beats * Q + over, midi(m), vol + self.rng.uniform(-2.5, 2.5)])

    # .. melody ..
    def sing(self, key, bar, text, vol=70, up=0, arch=.13, over=4, jit=2, gate=1.0, slur=4):
        """A melody line. Every bar must add up; 'r' rests; 'D5<Eb5:2' = D5 with a grace note Eb5.
        Loudness follows the phrase (arch over `slur` bars), the contour and the barline."""
        bars = [b.split() for b in text.strip().strip("|").split("|")]
        ev = []
        for i, b in enumerate(bars):
            beat = 0.0
            for tok in b:
                n, d = tok.split(":")
                n, _, g = n.partition("<")
                d = float(d)
                if n != "r":
                    ev.append((i, beat, d, midi(n) + up, midi(g) + up if g else None))
                beat += d
            assert abs(beat - self.meter) < 1e-6, (self.name, key, bar + i, b)
        mean = sum(e[3] for e in ev) / len(ev)
        for k, (i, beat, d, m, g) in enumerate(ev):
            ph = ((i % slur) * self.meter + beat) / (slur * self.meter)
            v = vol * (1 - arch + 2 * arch * math.sin(math.pi * min(1, ph * 1.12)))
            v += .55 * max(-8, min(8, m - mean)) + (3 if beat == 0 else -2 if beat % 1 else 0)
            if g:
                self.note(key, bar + i, beat - .11, .12, g, v * .72, jit=1)
            self.note(key, bar + i, beat, d * gate, m, v, over=over if gate >= 1 else 0, jit=jit)

    # .. accompaniment ..
    def chords(self, first, text):
        """Register the harmony: one symbol per bar (or 'X+Y' for two)."""
        out = text.replace("|", " ").split()
        for i, c in enumerate(out):
            self.harmony[first + i] = c.split("+")
        return out

    def gymno(self, key, first, chords, vol=50, v=None, bass_lo=33, roll=3, echo=.0):
        """Satie's waltz: a low bass note, then a soft rolled chord on two that rings out the bar."""
        v = v or Voicer(50, 66)
        for i, c in enumerate(chords):
            _, b = parse_chord(c)
            shape = 1 + .06 * math.sin(math.pi * (i % 4) / 3)
            self.note(key, first + i, 0, self.meter, low(b, bass_lo), vol * 1.06 * shape, over=10)
            p = self.rng.uniform(0, 2)
            for k, m in enumerate(v(c)):
                self.note(key, first + i, 1 + (p + k * roll) / Q, self.meter - 1, m, vol * (.86 - .03 * k) * shape, over=4, jit=1)
            if echo and i % 2:
                self.note(key, first + i, 2.5, .5, v.prev[-1], vol * echo, over=8)

    def arp(self, key, first, chords, vol=50, v=None, bass_lo=33, shape=(0, 1, 2, 3, 2, 1), step=.5):
        """Flowing broken chords under the pedal: every note rings to the end of its bar."""
        v = v or Voicer(50, 66)
        for i, c in enumerate(chords):
            _, b = parse_chord(c)
            low_b = low(b, bass_lo)
            tones = [low_b] + v(c)
            for k in range(int(self.meter / step)):
                m = tones[shape[k % len(shape)] % len(tones)]
                beat = k * step
                acc = 1.1 if k == 0 else .92 if beat % 1 == 0 else .82
                acc *= 1 + .05 * math.sin(math.pi * k * step / self.meter)
                self.note(key, first + i, beat, self.meter - beat, m, vol * acc, over=6)

    def pad(self, key, first, chords, vol=60, v=None, bars_each=1, spread=6, tie=True):
        """Sustained voices. Common tones are held over the barline instead of re-bowed."""
        v = v or Voicer(50, 69)
        open_ = {}
        for i, c in enumerate(chords + [None]):
            now = v(c) if c else []
            bar = first + i * bars_each
            for m in [m for m in open_ if m not in now or not tie]:
                b0 = open_.pop(m)
                self.note(key, b0, 0, (bar - b0) * self.meter, m, vol, over=14, jit=spread)
            for m in now:
                open_.setdefault(m, bar)

    def basses(self, key, first, chords, vol=60, lo=33, over=10):
        """Held bass notes, tied when they repeat."""
        i = 0
        while i < len(chords):
            b = parse_chord(chords[i])[1]
            n = 1
            while i + n < len(chords) and parse_chord(chords[i + n])[1] == b and n < 4:
                n += 1
            self.note(key, first + i, 0, n * self.meter, low(b, lo), vol, over=over, jit=4)
            i += n

    def swell(self, key, *pts):
        """Expression (CC11): (bar, multiplier) points."""
        self.swells[key] = pts

    # .. checks ..
    def lint(self):
        """Report long melody notes on a beat that rub a semitone against the harmony."""
        out = []
        for key, info in self.info.items():
            if info["role"] not in ("lead", "counter"):
                continue
            for p, l, m, v in self.notes[key]:
                bar, beat = int((p + 8) // self.BAR) + 1, ((p + 8) % self.BAR) / Q
                h = self.harmony.get(bar)
                if l < .9 * Q or not h:
                    continue
                c = h[min(len(h) - 1, int(beat / self.meter * len(h)))]
                pcs, b = parse_chord(c)
                pcs = set(pcs) | {b}
                if m % 12 not in pcs and any((m + d) % 12 in pcs for d in (1, -1)):
                    out.append(f"  {key} bar {bar} beat {beat:.1f}: {m} over {c}")
        return out

    # .. output ..
    def warp(self, t):
        """Rubato: move on through the middle of a phrase, linger at its end; zero net drift."""
        n = self.phrase * self.BAR
        return t - self.rubato * Q * math.sin(math.pi * ((t % n) / n)) ** 1.3 if self.rubato else t

    def channels(self):
        d, pre = self.hall, 28
        return [FxChannel("Master", []),
                FxChannel("Front", [hpf(32), space(.22, decay=d, predelay=pre, treble=7000)]),
                FxChannel("Mid", [hpf(120), lpf(9000), space(.5, decay=d, predelay=pre, treble=7000)]),
                FxChannel("Far", [hpf(38), lpf(7500), space(.85, decay=d, predelay=pre, treble=6000)]),
                FxChannel("Deep", [hpf(60), lpf(3200), space(1.6, decay=d * 1.25, predelay=pre + 12, treble=4500)]),
                FxChannel("Warm", [hpf(60), lpf(1700), space(.5, decay=d, predelay=pre, treble=7000)])]   # leaves 1-3 kHz to a line above

    hall = 3.2

    def build(self, vols, only=None):
        lk.BAR = self.BAR                           # the kit's bar length: patterns and automation follow
        self.rng.seed(99)
        tracks = []
        for key, info in self.info.items():
            part = Part()
            for p, l, m, v in self.notes[key]:
                a, b = self.warp(max(0, p)) if p >= -2 else p + self.ticks, self.warp(max(0, p) + l)
                if p < -2:
                    b = a + l                       # a pickup before bar 1 is played at the loop's end
                part.notes.append((int(round(a)), max(2, int(round(b - a))), m, max(8, min(127, int(round(v))))))
            tracks.append(Track(key, part, info["instr"], info["fx"], round(vols.get(key, 100), 2), info["pan"]))
        proj = build_project(tracks, self.sections or [("Loop", 1)], self.channels(), self.lmms_bpm, tail_bars=0,
                             notes_text=f"White Nights - {self.name}. {self.key}, {self.meter}/4 at {self.bpm:g} BPM, "
                             f"{self.bars} bars, written as {self.meter * 2}/4 at {self.lmms_bpm} BPM (one bar = one LMMS bar).")
        end = Part()                                # a silent last note keeps the render going for the reverb tail
        tail_bars = math.ceil(11 / (self.meter * 60 / self.bpm))
        end.notes.append((self.ticks + tail_bars * self.BAR - 1, 1, 69, 1))
        extra = build_project([Track("(reverb tail)", end, lambda: lk.afp("drums/tom01.ogg"), 0, 0, 0)],
                              [("Tail", 1)], [], self.lmms_bpm, tail_bars=0)
        proj.find("song/trackcontainer").append(extra.find("song/trackcontainer/track"))
        proj.find("head").set("timesig_numerator", str(self.meter * 2))
        for key, pts in self.swells.items():
            expression(proj, key, [(self.t(b), m) for b, m in pts])
        if only:
            for tr in proj.iter("track"):
                if tr.get("type") == "0" and tr.get("name") not in (only, "(reverb tail)"):
                    tr.set("muted", "1")
        return proj

    def fold(self, x):
        """Fold everything after the loop point back onto the start (what a second pass would hear)."""
        body = np.zeros((self.samples, 2))
        for k in range(0, len(x), self.samples):
            seg = x[k:k + self.samples]
            body[:len(seg)] += seg
        return body


# --- measuring ------------------------------------------------------------------------------
def fast_n(n):
    """The next length made of small factors (an FFT of a prime length is very slow)."""
    while True:
        m = n
        for p in (2, 3, 5, 7):
            while m % p == 0:
                m //= p
        if m == 1:
            return n
        n += 1


def kweight(x):
    from fm_kit import _k_weight_mag
    n = fast_n(len(x))
    return np.fft.irfft(np.fft.rfft(x, n=n, axis=0) * _k_weight_mag(n)[:, None], n=n, axis=0)[:len(x)]


def frames_db(x, win=.2):
    n = int(win * SR)
    k = len(x) // n
    return 10 * np.log10((x[:k * n] ** 2).sum(axis=1).reshape(k, n).mean(axis=1) + 1e-14)


def active_db(x):
    """K-weighted level of a part while it is actually playing."""
    d = frames_db(kweight(x))
    on = d > d.max() - 18
    return float(10 * np.log10((10 ** (d[on] / 10)).mean()))


def band(x, lo, hi):
    n = fast_n(len(x))
    f = np.fft.rfftfreq(n, 1 / SR)
    X = np.fft.rfft(x, n=n, axis=0)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, n=n, axis=0)[:len(x)]


def load_levels():
    return json.load(open(LEVELS)) if os.path.exists(LEVELS) else {}


def true_peak_db(x):
    """Peak at 4x oversampling (circular)."""
    n = len(x)
    X = np.fft.rfft(x, axis=0)
    Y = np.zeros((n * 2 + 1, 2), complex)
    Y[:len(X)] = X
    return 20 * math.log10(np.abs(np.fft.irfft(Y, n=n * 4, axis=0)).max() * 4)


def solve_volumes(song, levels):
    """Track volumes that put each part at its wanted level, from the solo measurements at vol 100."""
    return {k: min(200.0, 100 * 10 ** ((-24 + i["level"] - levels[k]) / 20)) for k, i in song.info.items()}


def write_mmp(song, path, vols, only=None):
    song.warned = [f"{k}: volume capped" for k, v in vols.items() if v >= 200 and not only]
    save_project(path, song.build(vols, only))


def master(song, wav, kbps=112, ceiling=-2.0):
    x = song.fold(read_audio(wav))
    n = fast_n(len(x) + SR)                                             # circular padding, so filters see a loop
    pad = (n - len(x)) // 2
    f = np.fft.rfftfreq(n, 1 / SR)
    g = 1 / np.sqrt(1 + (30 / np.maximum(f, 1)) ** 8)                   # nothing useful below 30 Hz
    w = np.take(x, np.arange(-pad, n - pad), axis=0, mode="wrap")
    x = np.fft.irfft(np.fft.rfft(w, axis=0) * g[:, None], n=n, axis=0)[pad:pad + len(x)]
    mp3 = os.path.join(AUDIO, song.name + ".mp3")
    limited, target = 0.0, song.lufs
    for _ in range(5):
        y = x * 10 ** ((target - lufs(x)) / 20)
        if true_peak_db(y) > ceiling:
            z = limit(y, ceiling - .4)
            limited = float(20 * np.log10(np.abs(y).max() / np.abs(z).max()))
            y = z * 10 ** ((target - lufs(z)) / 20)
        out = np.vstack([y[-LEAD_IN:], y, y[:LEAD_OUT]])
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-",
                        "-c:a", "libmp3lame", "-b:a", f"{kbps}k", "-joint_stereo", "1", "-map_metadata", "-1",
                        "-metadata", f"title=White Nights - {song.name}", mp3],
                       input=out.astype(np.float32).tobytes(), check=True)
        res = verify(song, mp3, y, limited)
        off = song.lufs - res["lufs"]                                   # trust the meter on the decoded file
        if res["true_peak"] < -1.5 and abs(off) <= .15:
            break
        target += off
        ceiling -= .5 * (res["true_peak"] >= -1.5)
    return res


def seam(y, start, n):
    """The jump a player makes when it loops [start, start + n) of the decoded audio.
    Returns the sample step there, the ordinary steps around it, and the >6 kHz energy of a 3 ms
    window across it against all other such windows within half a second (a click is broadband)."""
    ring = np.vstack([y[start + n - SR // 2:start + n], y[start:start + SR // 2]])
    c, w = SR // 2, 128
    d = np.abs(np.diff(ring, axis=0)).max(axis=1)
    step, ordinary = float(d[c - 1]), float(max(d[c - 1323:c - 1].max(), d[c:c + 1323].max()))
    hp = band(ring, 6000, 20000) * np.minimum(1, np.minimum(np.arange(len(ring)), np.arange(len(ring))[::-1]) / 2000)[:, None]
    db = lambda v: float(10 * np.log10((v ** 2).mean() + 1e-14))  # noqa: E731
    at = db(hp[c - w // 2:c + w // 2])
    others = [db(hp[k:k + w]) for k in range(2000, len(hp) - 2000 - w, w) if abs(k + w // 2 - c) > w]
    k = int(.1 * SR)
    return dict(step=round(step, 5), ordinary=round(ordinary, 5), click_db=round(at, 1), around_db=round(max(others), 1),
                level_step_db=round(db(ring[c:c + k]) - db(ring[c - k:c]), 1),
                ok=bool(step <= ordinary and at <= max(others)))


def verify(song, mp3, src, limited=0.0):
    """Decode the finished file and check its layout, length, loudness, peak and the loop point."""
    y = read_audio(mp3)
    n = song.samples
    want = n + LEAD_IN + LEAD_OUT
    # does the decoded loop line up with the master? (lag found by cross-correlation, in samples)
    m = 1 << 17
    a, b = y[LEAD_IN:LEAD_IN + m].sum(axis=1), np.zeros(m)
    b[:] = src[:m].sum(axis=1)
    xc = np.fft.irfft(np.fft.rfft(a) * np.conj(np.fft.rfft(b)))
    lag = int(xc.argmax())
    lag = lag - m if lag > m // 2 else lag
    loop = y[LEAD_IN:LEAD_IN + n]
    r = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-af",
                        "ebur128=peak=true", "-f", "null", "-"], input=loop.astype(np.float32).tobytes(),
                       capture_output=True).stderr.decode("utf-8", "replace")
    tail = r[r.rfind("Summary:"):]
    late = np.vstack([np.zeros((1105, 2)), y])                          # a decoder that keeps the 25 ms encoder delay
    s0, s1 = seam(y, LEAD_IN, n), seam(late, LEAD_IN, n)
    return dict(track=song.name, seconds=round(n / SR, 6), loop_samples=n, bars=song.bars, bpm=song.bpm, meter=song.meter,
                file_samples=len(y), layout_ok=bool(len(y) >= want - 1 and lag == 0), lag=lag,
                lufs=float(re.search(r"I:\s+(-?[\d.]+)", tail).group(1)),
                true_peak=float(re.search(r"Peak:\s+(-?[\d.]+)", tail).group(1)),
                kb=round(os.path.getsize(mp3) / 1024), limited_db=round(limited, 1), seam=s0, seam_late_decoder=s1,
                seam_ok=s0["ok"] and s1["ok"])
