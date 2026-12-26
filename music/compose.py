"""
White Nights - looping pieces grown from one theme and its mirror. See also russia.py.

  THE DREAMER   | D4  A4-- | Bb4-. A4 E4 | G4-. F4 D4 | E4--- |
                a reach of a fifth, the b6-5 sigh, a fall, a second smaller sigh, and an open end on
                the 2nd degree.
  THE GIRL      | A4-- D4 | C#4 D4 G4 | E4 F4 A4 | G4--- |
                the Dreamer in the mirror, degree by degree (D<->A, Bb<->C#, E<->G, F stays put):
                every step he takes up she takes down, so the two always fit together.

  python compose.py measure title canal   render every part solo and store its level (levels.json)
  python compose.py render title canal    solve the mix, write the .mmp, render, master, verify
  python compose.py master title          redo only the last step from the kept WAV
  python compose.py notes                 print the harmony check only
  (no names = all tracks)
"""
import contextlib
import json
import time
import russia as ru
import wn_kit as wk
import sys
from concurrent.futures import ThreadPoolExecutor

from wn_kit import *  # noqa: F403
from wn_kit import DEEP, FAR, FRONT, HERE, MID, TMP, WARM, Song, Voicer, gu

PIANO, CELESTA, BOX, BELLS, MUSETTE = gu(0), gu(8), gu(10), gu(14, gain=1.6), gu(21, 8)
VIOLIN, CELLO, BASS, TREM, PIZZ, HARP, TIMP = gu(40), gu(42), gu(43), gu(44), gu(45), gu(46), gu(47)
STRINGS, SLOW, HORN, OBOE, BASSOON, CLAR, FLUTE = gu(48), gu(49), gu(60), gu(68), gu(70), gu(71), gu(73)

# The two themes in D minor, and in D major
DREAMER = "D4:1 A4:2 | Bb4:1.5 A4:.5 E4:1 | G4:1.5 F4:.5 D4:1 | E4:3"
DREAMER_MAJ = "D4:1 A4:2 | B4:1.5 A4:.5 E4:1 | G4:1.5 F#4:.5 D4:1 | E4:3"
GIRL = "A4:2 D4:1 | C#4:1 D4:1 G4:1 | E4:1 F4:1 A4:1 | G4:3"
GIRL_MAJ = "A4:2 D4:1 | C#4:1 D4:1 G4:1 | E4:1 F#4:1 A4:1 | G4:3"


# 1 -------------------------------------------------------------------------------------------
def title():
    s = Song("title", 76, 32, seed=11, rubato=.2, key="D minor")
    s.add("Piano melody", PIANO, FRONT, 0, -6, "lead")
    s.add("Piano left hand", PIANO, FRONT, -6, -12)
    s.add("Strings", SLOW, FAR, -9, 8)
    s.add("Violins", STRINGS, MID, -1, -10, "lead")
    s.add("Cello", CELLO, MID, -9, 20, "counter")
    s.add("Celesta", CELESTA, FAR, -3, 26, "lead")
    s.sections = [("Piano alone", 1), ("The girl, far off", 9), ("Strings", 17), ("Afterglow", 25)]
    # 1-8 the Dreamer, alone. The second phrase starts again and ends on an unresolved ninth.
    a = s.chords(1, "Dmadd9 Bbmaj7 Gm7 A7sus4 | Fmaj7 C9 A7b9/C# Dmadd9")
    s.sing("Piano melody", 1, DREAMER + "| D4:1 A4:2 | C5:1.5 Bb4:.5 A4:1 | G4:1 F4:1 E4:1 | F4:2 E4:1", 66)
    s.gymno("Piano left hand", 1, a, 47, Voicer(48, 62))
    # 9-16 celesta: her phrase, the mirror of his; the strings breathe in underneath
    b = s.chords(9, "Dm/F A7b9/C# Fmaj7/C C9 | Bbmaj7 Fmaj7/A Gm9 A7sus4+A7")
    s.sing("Celesta", 9, GIRL, 58, up=12, arch=.08)
    s.sing("Piano melody", 13, "F4:2 E4:1 | D5:1.5 C5:.5 A4:1 | Bb4:1 A4:1 G4:1 | A4:3", 64)
    s.gymno("Piano left hand", 9, b[:7] + ["A7sus4"], 46, Voicer(48, 62))
    s.pad("Strings", 9, b[:7] + ["A7sus4"], 56, Voicer(50, 67))
    # 17-24 violins sing it over the falling chromatic bass D C# C B Bb A (the Russian romance)
    c = s.chords(17, "Dm A7b9/C# C9sus4 E7/B | Bbmaj7 Fmaj7/A Em7b5/G A7")
    s.sing("Violins", 17, DREAMER + "| D4:1 A4:2 | C5:1.5 Bb4:.5 A4:1 | G4:1 F4:1 E4:1 | F4:2 E4:1", 72, up=12, over=10)
    s.arp("Piano left hand", 17, c, 40, Voicer(50, 65))
    s.sing("Cello", 17, "D3:3 | C#3:3 | C3:3 | B2:3 | Bb2:3 | A2:3 | G2:1.5 Bb2:1.5 | A2:3", 66, over=10)
    s.pad("Strings", 17, c, 60, Voicer(52, 69))
    s.sing("Celesta", 20, "r:1 E5:.5 G#5:.5 B5:1", 50)
    s.sing("Celesta", 24, "r:1 C#5:.5 E5:.5 A5:1", 48)
    # 25-32 minor plagal rocking (iv6 - i), then the dominant left hanging: back to the start
    d = s.chords(25, "Gm6 Dmadd9 Gm6 Dmadd9 | Bbmaj7 Gm9 Em7b5 A7sus4")
    s.sing("Piano melody", 25, "Bb4:2 A4:1 | F4:3 | Bb4:1.5 A4:.5 E4:1 | D4:3 | A4:2 F4:1 | C5:1 Bb4:1 A4:1 | G4:2 Bb4:1 | A4:2 r:1", 58)
    s.sing("Celesta", 28, "r:1 A5:1 D5:1", 48)
    s.sing("Celesta", 32, "D5:1 A5:2", 46)
    s.gymno("Piano left hand", 25, d, 43, Voicer(48, 63))
    s.pad("Strings", 25, d[:6], 50, Voicer(50, 67))
    s.swell("Strings", (1, .5), (9, .5), (12, .9), (16, .75), (18, 1), (22, 1.15), (25, .8), (29, .75), (32, .4), (33, .3))
    s.swell("Violins", (1, .8), (17, .8), (19, 1.05), (20.6, .85), (22, 1.15), (24, .85), (25, .5))
    return s


# 2 -------------------------------------------------------------------------------------------
def lonely():
    s = Song("lonely", 63, 28, seed=22, rubato=.18, key="A minor", lufs=-22.5)
    s.hall = 3.8
    s.add("Piano", PIANO, FRONT, 0, -8, "lead")
    s.add("Clarinet", CLAR, MID, -1.5, 14, "lead")
    s.add("Strings", SLOW, FAR, -10, 0)
    s.add("Bass", BASS, FAR, -11, 6)
    s.add("Cello", CELLO, MID, -3, 20, "lead")
    s.sections = [("Empty streets", 1), ("Neva", 9), ("Cello", 17), ("Unfinished", 25)]
    h = s.chords(1, """Amadd9 Amadd9 Fmaj7 Fmaj7 | Dm9 Dm6 E7sus4 E7 | Amadd9 Am7/G Fmaj7 Fmaj7 | Bbmaj7 Bbmaj7 E7sus4 E7sus4
                       | Dm9 Gm6/Bb Cmaj7 Cmaj7 | Fmaj7 Dm6 Amadd9/E Amadd9 | Fmaj7 Dm6 E7sus4 E7sus4""")
    # every entry is the head of the Dreamer; none of them gets past its second bar
    s.sing("Piano", 1, "A4:1 E5:2 | r:3 | A4:1 E5:2 | F5:1.5 E5:.5 r:1", 58)
    s.sing("Clarinet", 5, "A4:1 E5:2 | F5:1.5 E5:.5 B4:1 | r:3", 62, over=8)
    s.sing("Piano", 7, "r:3 | r:1 G#4:.5 B4:1.5", 50)
    s.sing("Clarinet", 9, "C5:3 | B4:1.5 A4:.5 E4:1", 60, over=8)
    s.sing("Piano", 12, "A4:1 E5:2", 56)
    s.sing("Clarinet", 13, "r:1 D5:2 | C5:1.5 A4:.5 F4:1 | E4:3", 62, over=8)
    s.sing("Cello", 17, "D3:1 A3:2 | Bb3:1.5 A3:.5 E3:1", 66, over=10)
    s.sing("Piano", 19, "r:1 G4:1 B4:1", 54)
    s.sing("Clarinet", 20, "r:1 E5:2 | r:1 C5:1 E5:1 | F5:1.5 E5:.5 B4:1", 58, over=8)
    s.sing("Piano", 23, "r:1 C5:1 B4:1 | B4:3 | A4:1 E5:2 | F5:1.5 E5:.5 r:1", 54)
    # the left hand: single low notes and a few open chords, mostly air
    lh = Voicer(48, 64)
    for bar, ring in ((1, 6), (3, 6), (7, 6), (9, 3), (11, 6), (15, 6), (19, 6), (23, 6), (25, 3), (27, 6)):
        c = h[bar - 1]
        s.note("Piano", bar, 0, ring, wk.low(wk.parse_chord(c)[1], 33), 44)
        for k, m in enumerate(lh(c)):
            s.note("Piano", bar, 1 + k * .05, ring - 1, m, 36 - k, jit=1)
    s.pad("Strings", 1, h, 52, Voicer(52, 71), spread=10)
    s.basses("Bass", 5, h[4:8], 48, 33)
    s.basses("Bass", 13, h[12:24], 48, 33)
    s.swell("Strings", (1, .55), (3, .9), (5, .7), (7, 1), (9, .65), (11, .95), (13, .75), (14.5, 1.15), (17, .7), (19, 1),
            (21, .75), (23, .95), (26, .8), (28, .5), (29, .5))
    return s


# 3 -------------------------------------------------------------------------------------------
def houses():
    s = Song("houses", 132, 56, seed=33, rubato=.05, key="G minor / Bb major")
    s.hall = 2.2
    s.add("Accordion", MUSETTE, MID, 0, -12, "lead")
    s.add("Music box", BOX, MID, -2, 24, "lead")
    s.add("Clarinet", CLAR, MID, -1, 12, "lead")
    s.add("Pizzicato bass", PIZZ, FRONT, -6, 6)
    s.add("Pizzicato", PIZZ, FRONT, -10, -22)
    s.add("Accordion chords", MUSETTE, FAR, -13, -26)
    s.add("Strings", SLOW, FAR, -11, 0)
    s.sections = [("Good morning", 1), ("Again, with the box", 9), ("The yellow house", 17), ("Clockwork", 25),
                  ("Chatter", 33), ("One was repainted", 41), ("Good evening", 49)]
    A = "Gm Cm6 Cm7 D7 | Gm Bbmaj7 D7/A Gm".replace("|", "")
    V, W = Voicer(55, 70), Voicer(55, 69)

    def oompah(first, chords, vol=60, dry=False):
        for i, c in enumerate(chords):
            b = wk.low(wk.parse_chord(c)[1], 40)
            alt = i % 2 == 1 and "/" not in c                     # the fifth on alternate bars, like a left hand
            s.note("Pizzicato bass", first + i, 0, .8, b - 5 if alt and b - 5 >= 38 else b, vol, jit=1)
            for beat in (1, 2):
                if beat == 2 and (first + i) % 4 == 0:
                    continue                                      # a hiccup at each phrase end
                for k, m in enumerate(V(c)):
                    s.note("Pizzicato", first + i, beat + k * .012, .5, m, vol - (12 if beat == 1 else 17), jit=1)

    TUNE = "G4:1 D5<Eb5:2 | Eb5:1.5 D5:.5 A4:1 | C5:1.5 Bb4:.5 G4:1 | A4<Bb4:2 D4:1 | G4:1 D5:2 | F5:1.5 Eb5:.5 D5:1 | C5:1 Bb4:1 A4:1 | G4:2 r:1"
    a = s.chords(1, A)
    oompah(1, a)
    s.sing("Accordion", 1, TUNE, 66, over=2)
    # 9: the same tune, the music box chiming the ends of its lines
    a = s.chords(9, "Gm Cm6 Cm7 D7 Gm Bbmaj7 D7/A Gm")
    oompah(9, a, 62)
    s.sing("Accordion", 9, TUNE.replace("C5:1 Bb4:1 A4:1 | G4:2 r:1", "C5:1 D5:1 F#4:1 | G4:2 r:1"), 68, over=2)
    for bar, t in ((10, "r:2 A5:.5 C6:.5"), (12, "r:1 F#5:.5 A5:.5 C6:1"), (14, "r:2 D6:.5 Bb5:.5"), (16, "r:1 Bb5:.5 D6:.5 G6:1")):
        s.sing("Music box", bar, t, 52)
    # 17: the mirror tune, sliding into the major
    b = s.chords(17, "Gm/Bb D7/A Gm F7 Bbmaj7 Cm7 F7 Bb6")
    oompah(17, b, 60)
    s.sing("Accordion", 17, "D5:2 G4:1 | F#4:1 G4:1 C5:1 | A4:1 Bb4:1 D5:1 | C5:2 r:1 | F5:1 D5:1 Bb4:1 | Eb5<F5:1.5 D5:.5 C5:1 | D5:1 C5:1 A4:1 | Bb4:2 r:1", 66, over=2)
    s.sing("Music box", 20, "r:2 F5:.5 A5:.5 | r:3 | r:3 | r:3 | r:1 D5:.5 F5:.5 G5:1", 50)
    # 25: clockwork: the box alone over plucked strings
    c = s.chords(25, "Ebmaj7 Bbmaj7/D Cm7 D7 Ebmaj7 F7 Gm D7")
    oompah(25, c, 52)
    s.sing("Music box", 25, """G5:.5 Bb5:.5 D6:1 r:1 | F5:.5 Bb5:.5 D6:1 r:1 | Eb5:.5 G5:.5 C6:1 Bb5:1 | A5:2 r:1
                             | G5:.5 Bb5:.5 D6:1 r:1 | A5:.5 C6:.5 Eb6:1 r:1 | D6:1 Bb5:1 G5:1 | F#5:2 r:1""", 60)
    # 33: two houses talking: clarinet asks, accordion answers
    d = s.chords(33, "Gm/Bb D7/A Gm F7 Bbmaj7 Cm7 D7 Gm")
    oompah(33, d, 62)
    s.sing("Clarinet", 33, "D5:2 G4:1 | F#4:1 G4:1 C5:1 | A4:1 Bb4:1 D5:1 | C5:2 r:1", 66, over=4)
    s.sing("Accordion", 37, "F5:1 D5:1 Bb4:1 | Eb5:1.5 D5:.5 C5:1 | D5<Eb5:1 C5:1 A4:1 | G4:2 r:1", 66, over=2)
    s.sing("Accordion chords", 33, "r:3 | r:3 | r:3 | r:1 A4:.5 C5:.5 r:1", 54, gate=.6)
    # 41: 'they are painting me yellow!': the clock slows its breath, an inner line slips down by semitones
    e = s.chords(41, "Gm D7/F# Fmaj7 Em7b5 Ebmaj7 Bbmaj7/D Cm6 D7")
    for i, c in enumerate(e):
        s.note("Pizzicato bass", 41 + i, 0, 1, wk.low(wk.parse_chord(c)[1], 40), 50, jit=1)
        if i % 2:
            for k, m in enumerate(V(c)):
                s.note("Pizzicato", 41 + i, 1 + k * .03, .5, m, 40, jit=1)
    s.sing("Clarinet", 41, "G4:1 D5:2 | C5:1.5 A4:.5 F#4:1 | A4:1 C5:2 | Bb4:2 G4:1 | Bb4:1 D5:2 | F5:1.5 D5:.5 Bb4:1 | A4:1 C5:1 Eb5:1 | D5:2 r:1", 62, over=6)
    s.pad("Strings", 41, e, 52, Voicer(53, 69))
    s.sing("Music box", 48, "r:1 F#5:.5 A5:.5 D6:1", 48)
    # 49: the tune once more, box doubling it softly, home and round again
    f = s.chords(49, "Gm Cm6 Cm7 D7 Gm Bbmaj7 D7/A Gm")
    oompah(49, f, 62)
    s.sing("Accordion", 49, TUNE, 68, over=2)
    s.sing("Music box", 49, "G5:1 D6:2 | r:3 | C6:1.5 Bb5:.5 G5:1 | r:3 | G5:1 D6:2 | r:3 | r:3 | r:1 D6:.5 Bb5:.5 G5:1", 46)
    s.pad("Accordion chords", 49, f, 44, W)
    s.pad("Accordion chords", 9, a, 42, W)
    s.swell("Strings", (1, .7), (41, .7), (44, 1), (47, 1), (49, .5))
    return s


# 4 -------------------------------------------------------------------------------------------
def exodus():
    s = Song("exodus", 92, 28, meter=4, seed=44, rubato=.06, key="E minor")
    s.hall = 2.6
    s.add("Pizzicato bass", PIZZ, FRONT, -5, 8)
    s.add("Pizzicato", PIZZ, FRONT, -9, -20)
    s.add("Bassoon", BASSOON, MID, -7.5, 16, "counter")
    s.add("Clarinet", CLAR, MID, -1, 10, "lead")
    s.add("Oboe", OBOE, MID, -1, -14, "lead")
    s.add("Flute", FLUTE, MID, -6, -24, "counter")
    s.add("Violins", STRINGS, MID, 0, -8, "lead")
    s.add("Strings", SLOW, FAR, -8, 4)
    s.add("Horn", HORN, FAR, -9, 14)
    s.sections = [("Carts", 1), ("The Dreamer watches", 5), ("Neighbours", 13), ("Everyone", 21)]
    V = Voicer(57, 72)

    def walk(first, chords, vol, inner=True):
        """Walking pizzicato: root, fifth, octave, and a step that leads to the next root."""
        for i, c in enumerate(chords):
            pcs, b = wk.parse_chord(c)
            r = wk.low(b, 38)
            nxt = wk.low(wk.parse_chord(chords[(i + 1) % len(chords)])[1], 38)
            fifth = r + ((pcs[2] - r) % 12 if len(pcs) > 2 and pcs[2] != b else 7)
            lead = nxt + (2 if nxt <= r else -1 if (nxt - 1) % 12 in (3, 6, 11) else -2)
            for beat, m in enumerate((r, fifth, r + 12, lead)):
                s.note("Pizzicato bass", first + i, beat, .7, m, vol - (0, 8, 5, 9)[beat], jit=1.5)
            if inner:
                v = V(c)
                for beat, k in ((.5, 0), (1.5, 1), (2.5, 2), (3.5, 1)):
                    if (i + int(beat)) % 5 != 3:
                        s.note("Pizzicato", first + i, beat, .4, v[k % len(v)], vol - 16, jit=1.5)

    a = s.chords(1, "Em Em Am6/C B7sus4")
    walk(1, a[:2], 54, inner=False)
    walk(3, a[2:], 56)
    s.sing("Bassoon", 3, "r:2 E3:1 G3:1 | F#3:3 r:1", 58, over=6)
    b = s.chords(5, "Em Am6 Am7 B7sus4 Cmaj7 G/B B7 Em")
    walk(5, b, 58)
    s.sing("Clarinet", 5, "E4:1 B4:3 | C5:1.5 B4:.5 F#4:2 | A4:1.5 G4:.5 E4:2 | F#4:4 | E4:1 B4:3 | D5:1.5 C5:.5 B4:2 | A4:1 G4:1 F#4:1 D#4:1 | E4:3 r:1", 66, over=6)
    s.sing("Bassoon", 9, "G3:2 E3:2 | D3:2 G3:2 | F#3:2 B2:2 | E3:1 G3:1 B3:2", 58, over=6)
    c = s.chords(13, "Em Am7 G Cmaj7 Am7 Em/G F#m7b5 B7")
    walk(13, c, 60)
    s.sing("Oboe", 13, "G4:1.5 A4:.5 B4:2 | A4:1.5 B4:.5 C5:2 | B4:1.5 C5:.5 D5:2 | E5:3 D5:1 | C5:2 B4:1 A4:1 | B4:2 G4:2 | A4:1.5 G4:.5 F#4:2 | F#4:2 D#4:2", 66, over=6)
    s.sing("Flute", 13, "r:4 | r:2 E5:1.5 D5:.5 | D5:2 r:2 | r:2 G5:1.5 F#5:.5 | E5:2 r:2 | r:2 B5:1.5 A5:.5 | A5:2 E5:2 | D#5:2 r:2", 58, over=6)
    s.pad("Strings", 13, c, 54, Voicer(52, 69))
    s.sing("Bassoon", 17, "A3:2 E3:2 | G3:2 B3:2 | C4:2 A3:2 | B3:3 r:1", 58, over=6)
    d = s.chords(21, "Em Am6 Am7 B7sus4 Cmaj7 G/B B7sus4 B7sus4")
    walk(21, d[:7], 64)
    s.sing("Violins", 21, "E5:1 B5:3 | C6:1.5 B5:.5 F#5:2 | A5:1.5 G5:.5 E5:2 | F#5:4 | E5:1 B5:3 | D6:1.5 C6:.5 B5:2 | A5:2 F#5:2 | E5:3 r:1", 70, over=10)
    s.pad("Strings", 21, d, 60, Voicer(50, 67))
    s.sing("Horn", 21, "B3:4 | C4:4 | A3:4 | B3:4 | C4:4 | B3:2 D4:2 | E4:4", 58, over=8)
    s.sing("Clarinet", 21, "r:2 G4:1 F#4:1 | E4:2 A4:2 | r:2 C5:1 B4:1 | A4:2 E4:2 | r:2 G4:1 A4:1 | B4:2 D5:2 | r:4 | r:4", 56, over=6)
    for beat, m in enumerate(("B2", "F#3", "B3", "D#3")):                 # last bar: the ostinato alone again
        s.note("Pizzicato bass", 28, beat, .7, m, 56 - 2 * beat)
    s.swell("Strings", (1, .6), (13, .6), (16, .9), (20, .9), (24, 1.1), (26, 1.15), (28, .6), (29, .35))
    s.swell("Violins", (1, .8), (21, .85), (24, 1), (26, 1.12), (28, .8), (29, .5))
    return s


# 5 -------------------------------------------------------------------------------------------
def country():
    s = Song("country", 92, 36, seed=55, rubato=.12, key="D major (Bb in the middle)")
    s.hall = 2.8
    s.add("Flute", FLUTE, MID, 0, -12, "lead")
    s.add("Oboe", OBOE, MID, -1, 12, "lead")
    s.add("Violins", STRINGS, MID, -1, -6, "lead")
    s.add("Harp", HARP, FRONT, -6, 22)
    s.add("Strings", SLOW, FAR, -10, 0)
    s.add("Basses", BASS, FAR, -10, 8)
    s.add("Cello", CELLO, MID, -6, 18, "counter")
    s.add("Horn", HORN, FAR, -9, -16)
    s.sections = [("Past the gate", 1), ("Oboe", 5), ("Flute", 13), ("Fields", 21), ("Sun", 29)]
    up = (0, 1, 2, 3, 2, 1)
    a = s.chords(1, "Dadd9 Gmaj7/D Dadd9 A7sus4")
    s.arp("Harp", 1, a, 56, Voicer(54, 71), 38, up)
    s.pad("Strings", 1, a, 54, Voicer(54, 71))
    s.sing("Oboe", 3, "r:1 A4:1 F#4:1 | E4:3", 58, over=6)
    b = s.chords(5, "Dadd9 Gmaj7 Em7 A7sus4 Bm7 Gmaj7 A9 Dadd9")
    s.sing("Oboe", 5, DREAMER_MAJ + "| D4:1 A4:2 | D5:1.5 C#5:.5 B4:1 | A4:1 G4:1 E4:1 | F#4:2 r:1", 66, over=6)
    s.arp("Harp", 5, b, 52, Voicer(54, 69), 38, up)
    s.pad("Strings", 5, b, 52, Voicer(50, 66))
    s.sing("Cello", 9, "D3:1 F#3:2 | G3:2 B3:1 | C#4:1 B3:1 A3:1 | A3:3", 60, over=8)
    c = s.chords(13, "Dadd9 Gmaj7 Em7 A7sus4 Bm7 Gmaj7 A9 Dadd9")
    s.sing("Flute", 13, DREAMER_MAJ + "| D4:1 A4:2 | D5:1.5 C#5:.5 B4:1 | A4:1 C#5:1 E5:1 | D5:2 r:1", 66, up=12 - 0, over=6)
    s.arp("Harp", 13, c, 54, Voicer(54, 69), 38, up)
    s.pad("Strings", 13, c, 58, Voicer(52, 69))
    s.basses("Basses", 13, c, 56, 38)
    s.sing("Cello", 13, "F#3:2 E3:1 | D3:3 | E3:1 G3:1 B3:1 | A3:3 | F#3:3 | G3:2 B3:1 | C#4:2 G3:1 | F#3:3", 60, over=8)
    # 21: a third down without warning: B flat, a cloud's shadow crossing the grass (Ravel's kind of light)
    d = s.chords(21, "Bbmaj7 Gm7 Cadd9 Fmaj7 Gmaj7 F#m7 Em9 A7sus4")
    s.sing("Violins", 21, "A4:1 D5:2 | F5:1.5 D5:.5 Bb4:1 | E5:2 D5:1 | C5:2 A4:1 | B4:1 D5:1 F#5:1 | E5:1.5 C#5:.5 A4:1 | G4:1 B4:1 D5:1 | E5:2 r:1", 68, over=10)
    s.arp("Harp", 21, d, 54, Voicer(53, 69), 38, up)
    s.pad("Strings", 21, d, 56, Voicer(50, 65))
    s.basses("Basses", 21, d, 56, 38)
    s.sing("Horn", 21, "D4:3 | D4:3 | C4:3 | C4:3 | B3:3 | A3:3 | B3:3 | A3:3", 54, over=10)
    # 29: his theme on the flute, hers on the violins, too new to be recognised yet
    e = s.chords(29, "Dadd9 Gmaj7 Em7 A7sus4 Bm7 Gm6 Dadd9/A A7sus4")
    s.sing("Flute", 29, DREAMER_MAJ + "| D4:1 A4:2 | Bb4:1 A4:1 D5:1 | A4:1 F#4:1 E4:1 | E4:2 r:1", 68, up=12, over=6)
    s.sing("Violins", 29, "A4:2 D4:1 | B3:1 D4:1 G4:1 | E4:1 G4:1 B4:1 | G4:3 | F#4:3 | G4:3 | F#4:2 A4:1 | G4:3", 52, over=10)
    s.arp("Harp", 29, e, 56, Voicer(54, 69), 38, up)
    s.pad("Strings", 29, e, 58, Voicer(52, 67))
    s.basses("Basses", 29, e, 56, 38)
    s.swell("Strings", (1, .6), (4, .85), (6, .7), (12, .8), (16, 1), (20, .85), (24, 1.15), (28, .9), (31, 1.1), (35, .8), (37, .6))
    s.swell("Violins", (1, .8), (21, .8), (24, 1.1), (28, .85), (29, .7), (33, .8), (37, .6))
    return s


# 6 -------------------------------------------------------------------------------------------
def canal():
    s = Song("canal", 54, 24, seed=66, rubato=.15, key="C minor", lufs=-23)
    s.hall = 4.2
    s.add("Low strings", SLOW, DEEP, -8, 0)
    s.add("Basses", BASS, FAR, -14, 6)
    s.add("Bell", BELLS, DEEP, -9, -24)
    s.add("Celesta", CELESTA, FAR, -1, 22, "lead")
    s.add("Cello", CELLO, MID, 0, 8, "lead")
    s.sections = [("Water", 1), ("At the rail", 9), ("He listens", 17), ("Her song", 21)]
    h = s.chords(1, """Cmadd9 Cmadd9 Cmadd9 Cmadd9 Abmaj7 Abmaj7 G7b9/B G7b9/B | Cm/Eb Fm6 Fm6 G7sus4 Abmaj7 Abmaj7 Dbmaj7 Dbmaj7
                       | Cm Fm6/Ab Cm/G G7sus4 | Cmadd9 G7b9/B Cm/Eb G7sus4""")
    # ten o'clock: ten strokes from a far tower
    for k in range(10):
        s.note("Bell", 3 + 2 * k, .02, 4, "C3", 62 - (k % 2) * 6)
    # the girl's phrase, broken by breaths; it is whole only in the last four bars
    P = 10                                                               # her theme sits a tone lower here, an octave up
    for bar, t in ((3, "A4:2 D4:1"), (6, "A4:2 D4:1"), (7, "C#4:1 D4:1 G4:1"), (13, "A4:2 D4:1"), (14, "C4:1 D4:1 F4:1"),
                   (15, "r:1 G4:1 Bb4:1"), (21, GIRL)):
        s.sing("Celesta", bar, t, 52, up=P, arch=.08, over=20)
    s.sing("Cello", 9, "C3:1 G3:2 | Ab3:2 G3:1 | r:3 | D3:3", 62, over=10)
    s.sing("Cello", 16, "F3:2 Ab3:1 | G3:3 | Ab3:1.5 G3:.5 D3:1 | F3:1.5 Eb3:.5 C3:1 | D3:3", 62, over=10)
    s.pad("Low strings", 1, h, 50, Voicer(43, 60), spread=12)
    s.basses("Basses", 1, h, 48, 31)
    s.swell("Low strings", (1, .6), (4, .85), (6, .6), (8, .95), (10, .7), (13, .9), (15.5, 1.15), (18, .75), (20, .95), (22, .6), (24, .8), (25, .6))
    return s


# 7 -------------------------------------------------------------------------------------------
def danger():
    s = Song("danger", 150, 32, seed=77, key="D minor")
    s.hall = 2.0
    s.add("Low piano", PIANO, FRONT, -5, -6)
    s.add("Tremolo", TREM, MID, -9, 10)
    s.add("Cellos", CELLO, MID, 0, 14, "lead")
    s.add("Violas", STRINGS, MID, -.5, -14, "lead")
    s.add("Basses", BASS, FAR, -7, 0)
    s.add("Timpani", TIMP, FAR, -8, -8)
    s.add("Piano octaves", PIANO, FRONT, -2, -12, "lead")
    s.sections = [("Steps behind", 1), ("His theme, running", 9), ("Closer", 17), ("The stick", 25)]
    a = s.chords(1, "Dm Dm Dm Dm Ebmaj7/D Ebmaj7/D Dm Dm")
    b = s.chords(9, "Dm A7b9/C# Dm/C Bm7b5 Bbmaj7 Bbmaj7 A7b9 A7b9")
    c = s.chords(17, "Gm6 Gm6 Dm/F Dm/F Em7b5 Em7b5 C#dim7 C#dim7")
    d = s.chords(25, "Dm Dm Ebmaj7 Ebmaj7 Gm6/Bb Gm6/Bb A7b9 A7b9")
    for i, ch in enumerate(a + b + c + d):                   # six quavers, three against two from bar to bar
        pcs, bass = wk.parse_chord(ch)
        r = wk.low(bass, 36)
        other = r + min((p - r) % 12 for p in pcs if (p - r) % 12 >= 5)
        fig = (r, other, r + 12) * 2 if i % 2 else (r, r + 12, other) * 2
        for k, m in enumerate(fig):
            if (i % 8 == 7 and k > 3) or (i >= 24 and i % 2 and k in (1, 4)):
                continue                                      # holes: a caught breath
            acc = {0: 8, 3: 3} if i % 2 else {0: 8, 2: 3, 4: 2}
            s.note("Low piano", 1 + i, k / 2, .55, m, 60 + acc.get(k, -4) + (4 if 8 <= i < 24 else 0), jit=1)
    s.pad("Tremolo", 1, a + b, 56, Voicer(55, 69), spread=2)
    s.pad("Tremolo", 17, c + d, 56, Voicer(57, 74), spread=2)
    s.sing("Violas", 3, "r:3 | r:1 A4:.5 Bb4:.5 A4:1 | r:3 | r:1 Bb4:.5 A4:.5 G4:1 | A4:3", 62, over=4)
    s.sing("Cellos", 9, "D3:1 A3:2 | Bb3:1.5 A3:.5 E3:1 | G3:1.5 F3:.5 D3:1 | F3:3 | D3:1 A3:2 | D4:1.5 C4:.5 Bb3:1 | A3:1 G3:1 E3:1 | C#3:3", 72, over=5)
    s.sing("Violas", 17, "G4:1 D5:2 | E5:1.5 D5:.5 Bb4:1 | A4:1 D5:2 | F5:1.5 E5:.5 D5:1 | Bb4:1 E5:2 | G5:1.5 E5:.5 D5:1 | C#5:1 E5:1 G5:1 | Bb5:2 r:1", 70, over=5)
    s.sing("Cellos", 17, "G3:3 | Bb3:3 | A3:3 | F3:3 | E3:3 | G3:3 | Bb3:3 | G3:2 r:1", 62, over=5)
    s.sing("Piano octaves", 25, "D4:1 A4:2 | r:3 | Eb4:1 Bb4:2 | r:3 | D4:1 Bb4:2 | G4:1.5 E4:.5 D4:1 | C#4:3 | r:3", 64)
    s.sing("Piano octaves", 25, "D3:1 A3:2 | r:3 | Eb3:1 Bb3:2 | r:3 | D3:1 Bb3:2 | G3:1.5 E3:.5 D3:1 | C#3:3 | r:3", 60)
    s.sing("Violas", 31, "r:3 | r:1 Bb4:.5 A4:.5 G4:1", 60, over=4)
    s.basses("Basses", 5, a[4:] + b + c, 62, 33)
    for bar, n in ((8, "D2"), (24, "A2")):                    # two soft rolls, nothing louder
        for k in range(12):
            s.note("Timpani", bar, k / 4, .3, n, 34 + 2.2 * k, jit=.5)
        s.note("Timpani", bar + 1, 0, 2, "D2" if bar == 8 else "G2", 60)
    s.swell("Tremolo", (1, .5), (5, .9), (8, .7), (13, 1), (17, .8), (24, 1.25), (25, .65), (29, .9), (31.5, 1), (33, .5))
    return s


# 8 -------------------------------------------------------------------------------------------
def together():
    s = Song("together", 84, 36, seed=88, rubato=.14, key="G major")
    s.hall = 2.8
    s.add("Piano melody", PIANO, FRONT, 0, -6, "lead")
    s.add("Piano left hand", PIANO, FRONT, -7, -12)
    s.add("Violin", VIOLIN, MID, -1.5, -18, "lead")
    s.add("Cello", CELLO, MID, -1.5, 18, "lead")
    s.add("Flute", FLUTE, MID, 0, -10, "lead")
    s.add("Strings", SLOW, FAR, -10, 0)
    s.add("Accordion", MUSETTE, FAR, -10, 28)
    s.sections = [("Arm in arm", 1), ("He speaks", 5), ("She answers", 13), ("Both", 21), ("Along the embankment", 29)]
    G = 5                                                                 # D -> G
    LOW = -7                                                              # the same, an octave down, for the cello
    HE2 = "G3:1 D4:2 | F#4:1.5 E4:.5 D4:1 | C4:1 B3:1 A3:1 | B3:3"
    SHE2 = "B4:1 D5:1 G5:1 | D5:1 B4:1 A4:1 | E5:1 D5:1 F#4:1 | G4:2 A4:1"
    i_ = s.chords(1, "Gadd9 Cmaj7/G Gadd9 D9sus4")
    s.gymno("Piano left hand", 1, i_, 50, Voicer(52, 66), 38)
    s.sing("Piano melody", 1, "r:3 | r:2 B4:1 | A4:2 D5:1 | C5:3", 56)
    prog = "Gadd9 D9/A C6 D9sus4 Em7 Bm7 D9 Gadd9"
    a = s.chords(5, prog)
    s.sing("Piano melody", 5, DREAMER_MAJ + "| D4:1 A4:2 | C#5:1.5 B4:.5 A4:1 | G4:1 F#4:1 E4:1 | F#4:3", 64, up=G)
    s.gymno("Piano left hand", 5, a, 48, Voicer(52, 66), 36, echo=.55)
    s.pad("Strings", 9, a[4:], 46, Voicer(52, 67))
    b = s.chords(13, prog)
    s.sing("Violin", 13, GIRL_MAJ, 64, up=G, over=8)
    s.sing("Violin", 17, SHE2, 64, over=8)
    s.arp("Piano left hand", 13, b, 41, Voicer(52, 66), 36)
    s.pad("Accordion", 13, b, 46, Voicer(55, 69))
    s.sing("Piano melody", 16, "r:1 E4:1 G4:1 | r:3 | r:3 | r:3 | r:1 D5:1 B4:1", 48)
    # 21: at last the two phrases at once: his in the cello, hers above it in the piano
    c = s.chords(21, prog)
    s.sing("Cello", 21, DREAMER_MAJ, 70, up=LOW, over=8)
    s.sing("Cello", 25, HE2, 70, over=8)
    s.sing("Piano melody", 21, GIRL_MAJ, 66, up=G)
    s.sing("Piano melody", 25, SHE2, 66)
    s.arp("Piano left hand", 21, c, 44, Voicer(55, 67), 36)
    s.pad("Strings", 21, c, 52, Voicer(55, 71))
    # 29: once more, higher and lighter, turned aside by a minor subdominant; the last chord walks on
    d = s.chords(29, "Gadd9 D9/A C6 D9sus4 Em7 Cm6/Eb Gadd9/D D9sus4")
    s.sing("Flute", 29, GIRL_MAJ, 62, up=G, over=6)
    s.sing("Flute", 33, "B4:1 D5:1 G5:1 | G5:1.5 Eb5:.5 C5:1 | D5:2 B4:1 | A4:2 r:1", 62, over=6)
    s.sing("Cello", 29, DREAMER_MAJ, 60, up=LOW, over=8)
    s.sing("Cello", 33, "G3:1 D4:2 | Eb4:1.5 D4:.5 A3:1 | B3:1 A3:1 G3:1 | A3:3", 60, over=8)
    s.gymno("Piano left hand", 29, d, 43, Voicer(52, 66), 36, echo=.5)
    s.pad("Strings", 29, d, 50, Voicer(53, 69))
    s.pad("Accordion", 29, d, 42, Voicer(55, 69))
    s.swell("Strings", (1, .7), (9, .7), (12, .9), (21, .8), (26, 1.12), (29, .85), (34, 1.1), (36, .7), (37, .6))
    s.swell("Accordion", (1, .7), (13, .7), (18, 1.05), (21, .7), (29, .7), (33, 1), (36.5, .5), (37, .5))
    return s


# 9 -------------------------------------------------------------------------------------------
def tomorrow():
    s = Song("tomorrow", 69, 32, seed=99, rubato=.2, key="D minor to D major")
    s.hall = 3.6
    s.add("Piano melody", PIANO, FRONT, 0, -6, "lead")
    s.add("Piano left hand", PIANO, FRONT, -6, -12)
    s.add("Violins", STRINGS, MID, -1.5, -10, "lead")
    s.add("Cello", CELLO, WARM, -3, 18, "lead")
    s.add("Strings", SLOW, FAR, -8, 4)
    s.add("Basses", BASS, FAR, -11, 8)
    s.add("Harp", HARP, FAR, -10, 24)
    s.add("Celesta", CELESTA, FAR, -7, 28, "counter")
    s.add("Oboe", OBOE, MID, -4, 10, "counter")
    s.sections = [("Good night", 1), ("Walking", 9), ("Dawn", 17), ("Tomorrow", 25)]
    a = s.chords(1, "Dmadd9 Gm6/Bb C9sus4 A7sus4 | Bbmaj7 Fmaj7/A Gm9 A7sus4")
    s.sing("Piano melody", 1, DREAMER + "| D4:1 A4:2 | C5:1.5 Bb4:.5 A4:1 | G4:1 A4:1 Bb4:1 | A4:3", 62)
    s.gymno("Piano left hand", 1, a, 44, Voicer(48, 62))
    # 9: the two themes in the minor, mirror against mirror
    b = s.chords(9, "Dm A7b9/C# Fadd9/C C9 | Bbmaj7 Gm7 Em7b5 A7")
    s.sing("Cello", 9, "D3:1 A3:2 | Bb3:1.5 A3:.5 E3:1 | G3:1.5 F3:.5 D3:1 | E3:3 | D3:1 A3:2 | C4:1.5 Bb3:.5 A3:1 | G3:1 F3:1 E3:1 | F3:2 E3:1", 68, over=8)
    s.sing("Violins", 9, GIRL, 60, over=8)
    s.sing("Violins", 13, "D5:1 F5:2 | D5:1 Bb4:1 F5:1 | Bb4:1 D5:1 G4:1 | A4:2 C#5:1", 64, over=8)
    s.arp("Piano left hand", 9, b, 38, Voicer(50, 65))
    s.pad("Strings", 9, b, 50, Voicer(50, 65))
    s.basses("Basses", 9, b, 52, 33)
    # 17: the light changes: the whole theme, in the major, and this time it reaches its octave
    c = s.chords(17, "Dadd9 Gmaj7 Em7 A7sus4 | Bm7 Gm6 Dadd9/A A7sus4")
    s.sing("Violins", 17, DREAMER_MAJ + "| D4:1 A4:2 | Bb4:1 A4:1 D5:1 | F#5:1.5 E5:.5 A4:1 | E5:3", 70, up=0, over=10)
    s.sing("Piano melody", 17, DREAMER_MAJ + "| D4:1 A4:2 | Bb4:1 A4:1 D5:1 | F#5:1.5 E5:.5 A4:1 | E5:3", 64, up=0)
    s.sing("Cello", 17, "A3:2 D3:1 | B2:1 D3:1 G3:1 | E3:1 G3:1 B3:1 | G3:3 | F#3:2 D3:1 | G3:2 E3:1 | A3:2 F#3:1 | G3:3", 64, over=8)
    s.arp("Harp", 17, c, 52, Voicer(57, 74), 45)
    s.arp("Piano left hand", 17, c, 45, Voicer(50, 64))
    s.pad("Strings", 17, c, 58, Voicer(52, 69))
    s.basses("Basses", 17, c, 54, 33)
    # 25: he is home; the ninth (E) stays in the air
    d = s.chords(25, "Dadd9 Gm6/D Dadd9 Gm6/D | Bbmaj7 Cadd9 Dadd9 Dadd9")
    s.sing("Piano melody", 25, "D5:3 | r:3 | r:3 | r:3 | D4:1 A4:2 | G4:2 E4:1 | F#4:2 E4:1 | E4:3", 60)
    s.sing("Celesta", 26, "Bb5:1.5 A5:.5 E5:1 | A5:2 D5:1", 52, over=20)
    s.sing("Oboe", 27, "r:1 F#4:1 A4:1 | Bb4:1.5 A4:.5 G4:1 | F4:3", 58, over=6)
    s.gymno("Piano left hand", 25, d[:7], 42, Voicer(50, 66), 38)
    s.pad("Strings", 25, d, 54, Voicer(50, 66))
    s.basses("Basses", 25, d, 50, 38)
    s.sing("Celesta", 31, "r:1 A5:1 D6:1 | E6:3", 46, over=30)
    s.swell("Strings", (1, .6), (9, .6), (13, .9), (16, .8), (18, 1), (22, 1.2), (25, 1), (28, .8), (31, .85), (32.7, .45), (33, .4))
    s.swell("Violins", (1, .7), (9, .75), (13, .95), (16, .8), (17, .85), (20.5, .95), (23, 1.15), (24.9, .7), (25, .6))
    return s


# The first versions of title, lonely and country above are kept for reference; russia.py holds the ones in the game,
# adds to five of the others, and has the six pieces written for the rest of the book.
SONGS = dict(title=ru.title, lonely=ru.lonely, houses=lambda: ru.houses(houses), exodus=lambda: ru.exodus(exodus),
             country=ru.country, canal=lambda: ru.canal(canal), danger=danger, together=lambda: ru.together(together),
             tomorrow=lambda: ru.tomorrow(tomorrow), dreams=ru.dreams, grandmother=ru.grandmother, opera=ru.opera,
             rain=ru.rain, romance=ru.romance, farewell=ru.farewell)


def stem_path(name, i):
    return wk.os.path.join(TMP, f"{name}_{i:02d}.wav")


def measure(names, jobs=4):
    """Render every part solo at volume 100, store its active level and its own audio for analysis."""
    todo = []
    for n in names:
        s = SONGS[n]()
        for i, key in enumerate(s.info):
            mmp = stem_path(n, i)[:-3] + "mmp"
            wk.write_mmp(s, mmp, {}, only=key)
            todo.append((n, key, mmp, stem_path(n, i)))
    with ThreadPoolExecutor(jobs) as ex:
        list(ex.map(lambda j: wk.render_float(j[2], j[3]), todo))
    store(names)


@contextlib.contextmanager
def lock():
    """One writer at a time: several copies of this program may run side by side."""
    path = wk.os.path.join(TMP, "write.lock")
    for _ in range(600):
        try:
            wk.os.close(wk.os.open(path, wk.os.O_CREAT | wk.os.O_EXCL))
            break
        except FileExistsError:
            time.sleep(.1)
    try:
        yield
    finally:
        wk.os.remove(path)


def store(names):
    """Work out the levels from the solo renders and save them."""
    new = {n: {k: round(wk.active_db(wk.read_audio(stem_path(n, i))), 2) for i, k in enumerate(SONGS[n]().info)} for n in names}
    with lock():
        levels = wk.load_levels()
        levels.update(new)
        json.dump(levels, open(wk.LEVELS, "w"), indent=1)
    print(*new.items(), sep="\n")


def render(names, jobs=4, remaster=False):
    levels = wk.load_levels()
    songs = [SONGS[n]() for n in names]

    def one(s):
        vols = wk.solve_volumes(s, levels[s.name])
        mmp = wk.os.path.join(HERE, s.name + ".mmp")
        wk.write_mmp(s, mmp, vols)
        wav = wk.os.path.join(TMP, s.name + ".wav")
        if not remaster:
            wk.render_float(mmp, wav)
        return dict(wk.master(s, wav), warnings=s.warned)
    with ThreadPoolExecutor(jobs) as ex:
        res = list(ex.map(one, songs))
    path = wk.os.path.join(HERE, "report.json")
    loops = {n: f().samples / wk.SR for n, f in SONGS.items()}          # D, the exact loop length in seconds
    with lock():
        rep = json.load(open(path)) if wk.os.path.exists(path) else {}
        for r in res:
            rep[r["track"]] = r
            print(r)
        json.dump({n: rep[n] for n in SONGS if n in rep}, open(path, "w"), indent=1)
        json.dump(loops, open(wk.os.path.join(wk.AUDIO, "loops.json"), "w"), indent=1)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "notes"
    names = sys.argv[2:] or list(SONGS)
    if cmd == "notes":
        for n in names:
            s = SONGS[n]()
            print(n, f"{s.bars} bars, {s.samples / 44100:.3f} s, exact {s.bars * s.meter * 60 / s.bpm * 44100:.3f} samples,",
                  sum(len(v) for v in s.notes.values()), "notes", *s.lint(), sep="\n" if s.lint() else " ")
    else:
        dict(measure=measure, levels=store, render=render, master=lambda n: render(n, remaster=True))[cmd](names)
