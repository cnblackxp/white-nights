"""
The Russian half of the White Nights score: helpers, the romance theme and ten pieces.
Imported by compose.py. All melodies are original; what is borrowed is the grammar of the style:

  romance        a leap up of a sixth, then a stepwise fall, repeated a step lower over falling fifths
                 (i iv VII III VI iv V i): the drawing-room song of Glinka's and Varlamov's day
  Russian sixth  an inner voice that climbs 5 b6 6 b6 over a bass that does not move
  long song      protyazhnaya: slow, uneven bars, natural minor drifting into its relative major,
                 one voice alone, then others in thirds closing on a unison
  background     a short tune repeated unchanged while everything around it changes (Kamarinskaya's way)
  fairy tale     major chords a third apart, and a bass falling by whole tones (Ruslan's sorcerer)
  colours        choir, church bells, seven-string-style guitar, domra and balalaika tremolo, bayan
"""
import wn_kit as wk
from lmms_kit import midi
from wn_kit import DEEP, FAR, FRONT, MID, WARM, Q, Song, Voicer, gu

PIANO, CELESTA, BOX, BELLS, MUSETTE = gu(0), gu(8), gu(10), gu(14, 8, gain=1.4), gu(21, 8)
VIOLIN, VIOLA, CELLO, BASS, TREM, PIZZ, HARP, TIMP = gu(40), gu(41), gu(42), gu(43), gu(44), gu(45), gu(46), gu(47)
STRINGS, SLOW, CHOIR, HORN, OBOE, COR, BASSOON, CLAR, FLUTE = gu(48), gu(49), gu(52), gu(60), gu(68), gu(69), gu(70), gu(71), gu(73)
BAYAN, GUITAR, DOMRA = gu(21), gu(24), gu(25, 16)

DREAMER = "D4:1 A4:2 | Bb4:1.5 A4:.5 E4:1 | G4:1.5 F4:.5 D4:1 | E4:3"
GIRL = "A4:2 D4:1 | C#4:1 D4:1 G4:1 | E4:1 F4:1 A4:1 | G4:3"
# The romance, D minor. Chords: Dm Gm C7 F | Bb Gm6 A7 Dm
ROMANCE = ("A4:1 F5:2 | E5:1.5 D5:.5 Bb4:1 | G4:1 E5:2 | D5:1.5 C5:.5 A4:1 | "
           "F4:1 D5:2 | C5:1.5 Bb4:.5 G4:1 | E4:1 C#5:2 | D5:3")
FIFTHS = "Dm Gm C7 F Bb Gm6 A7 Dm"
NAMES = "C C# D Eb E F F# G Ab A Bb B".split()


def name(m):
    return NAMES[m % 12] + str(m // 12 + 5 - midi("C5") // 12)


def up(text, n):
    """Transpose a phrase or a chord line by n semitones."""
    out = []
    for tok in text.replace("|", " | ").split():
        if ":" in tok and not tok.startswith("r"):
            p, d = tok.split(":")
            out.append(name(midi(p) + n) + ":" + d)
        elif tok != "|" and ":" not in tok:
            r = 2 if len(tok) > 1 and tok[1] in "#b" else 1
            head, _, bass = tok.partition("/")
            sh = lambda s: NAMES[(midi(s + "4") + n) % 12]  # noqa: E731
            out.append(sh(head[:r]) + head[r:] + ("/" + sh(bass) if bass else ""))
        else:
            out.append(tok)
    return " ".join(out)


def under(s, first, text, scale, unison_end=True):
    """The second voice of a folk song: a third below in the scale (or the nearest chord note on long
    and strong notes), closing on the unison. The chords of those bars must be registered already."""
    pcs = {midi(n + "4") % 12 for n in scale.split()}
    out = []
    for i, bar in enumerate(text.strip().strip("|").split("|")):
        beat, line = 0.0, []
        for t in bar.split():
            p, d = t.split(":")
            h = s.harmony[first + i]
            chord = set(wk.parse_chord(h[min(len(h) - 1, int(beat / s.meter * len(h)))])[0])
            if p != "r":
                strong = float(d) >= 1 or beat % 1 == 0
                ok = chord if strong else pcs
                p = name(next(midi(p) - k for k in (3, 4, 5, 6, 7, 8, 9) if (midi(p) - k) % 12 in ok))
            line.append(p + ":" + d)
            beat += float(d)
        out.append(line)
    if unison_end:
        last = text.replace("|", " ").split()[-1]
        if last[0] != "r":
            out[-1][-1] = last
    return " | ".join(" ".join(b) for b in out)


def tremolo(s, key, per_s=11.5):
    """Turn a plucked line into domra or balalaika playing: long notes become quick repeated strokes."""
    out = []
    for p, l, m, v in s.notes[key]:
        n = int(round(l / Q * 60 / s.bpm * per_s))
        if l < .9 * Q or n < 4:
            out.append([p, l, m, v])
            continue
        n -= n % 2
        for k in range(n):
            sh = .78 + .22 * wk.math.sin(wk.math.pi * (k + 1) / (n + 1))
            out.append([p + k * l / n, l / n + 3, m, v * sh * (1 if k % 2 == 0 else .82) * (1.12 if k == 0 else 1)])
    s.notes[key] = out


def sixth(s, key, bar, tonic, vol, times=1, each=1):
    """The Russian sixth: 5 b6 6 b6 above the tonic, one step every `each` bars."""
    for k in range(4 * times):
        s.note(key, bar + k * each, 0, s.meter * each, midi(tonic) + (7, 8, 9, 8)[k % 4], vol, over=16, jit=4)


def strum(s, key, first, chords, vol=50, v=None, lo=40):
    """Drawing-room guitar: a bass note with the thumb, then the chord twice; the bass alternates."""
    v = v or Voicer(52, 67)
    for i, c in enumerate(chords):
        pcs, b = wk.parse_chord(c)
        r = wk.low(b, lo)
        s.note(key, first + i, 0, s.meter, r, vol * 1.08, over=8)
        notes = v(c)
        for beat in range(1, s.meter):
            for k, m in enumerate(notes):
                s.note(key, first + i, beat + k * .03, 1, m, vol * (.8 if beat % 2 else .72) - k, over=6, jit=1)


# ---------------------------------------------------------------------------------------------
def title():
    s = Song("title", 76, 32, seed=11, rubato=.2, key="D minor")
    s.add("Piano melody", PIANO, FRONT, 0, -6, "lead")
    s.add("Piano left hand", PIANO, FRONT, -6, -12)
    s.add("Guitar", GUITAR, FRONT, -6, 16)
    s.add("Choir", CHOIR, FAR, -9, 0)
    s.add("Strings", SLOW, FAR, -10, 8)
    s.add("Violins", STRINGS, MID, 0, -10, "lead")
    s.add("Cello", CELLO, MID, -7, 20, "counter")
    s.add("Celesta", CELESTA, FAR, -3, 26, "lead")
    s.add("Bell", BELLS, DEEP, -13, -22)
    s.sections = [("Piano alone", 1), ("The girl, far off", 9), ("Romance", 17), ("The Russian sixth", 25)]
    a = s.chords(1, "Dm Gm6/Bb Gm A7 | Dm D7/F# Gm6 Dm")
    s.sing("Piano melody", 1, DREAMER + "| D4:1 A4:2 | C5:1.5 Bb4:.5 A4:1 | G4:1 F4:1 E4:1 | F4:2 E4:1", 66)
    s.gymno("Piano left hand", 1, a, 47, Voicer(48, 62))
    s.pad("Choir", 5, a[4:], 48, Voicer(50, 65))
    b = s.chords(9, "Dm A7/C# F C7 | Bb F/A Gm A7")
    s.sing("Celesta", 9, GIRL, 58, up=12, arch=.08)
    s.sing("Piano melody", 13, "F4:2 E4:1 | D5:1.5 C5:.5 A4:1 | Bb4:1 A4:1 G4:1 | A4:3", 64)
    s.gymno("Piano left hand", 9, b, 46, Voicer(48, 62))
    s.pad("Strings", 9, b, 56, Voicer(50, 67))
    c = s.chords(17, FIFTHS)
    s.sing("Violins", 17, ROMANCE, 72, over=10)
    strum(s, "Guitar", 17, c, 52)
    s.sing("Cello", 17, "D3:2 F3:1 | G3:3 | C4:1.5 Bb3:.5 G3:1 | A3:3 | F3:2 Bb3:1 | G3:3 | A3:2 G3:1 | F3:1 E3:1 D3:1", 64, over=10)
    s.pad("Strings", 17, c, 58, Voicer(52, 69))
    d = s.chords(25, "Dm Bb/D G/D Bb/D | Dm Gm6/Bb A7 A7")
    sixth(s, "Choir", 25, "D4", 58)
    s.note("Choir", 25, 0, 12, "D4", 50, over=20)
    s.pad("Choir", 29, d[4:], 48, Voicer(50, 65))
    s.sing("Piano melody", 25, "A4:3 | D5:1.5 C5:.5 Bb4:1 | B4:2 D5:1 | Bb4:1 A4:1 G4:1 | F4:2 A4:1 | G4:1.5 F4:.5 E4:1 | C#4:1 E4:1 G4:1 | A4:2 r:1", 58)
    s.sing("Celesta", 28, "r:1 F5:1 D5:1", 46)
    s.gymno("Piano left hand", 25, d, 43, Voicer(48, 63))
    s.pad("Strings", 25, d, 48, Voicer(50, 67))
    for bar in (1, 25, 27):
        s.note("Bell", bar, 0, 6, "D3", 48)
    s.swell("Strings", (1, .5), (9, .5), (12, .9), (16, .75), (18, 1), (22, 1.15), (25, .7), (32, .4), (33, .3))
    s.swell("Violins", (1, .8), (17, .85), (19, 1.05), (20.6, .9), (22, 1.15), (24, .85), (25, .5))
    s.swell("Choir", (1, .5), (5, .6), (8, .9), (9, .5), (25, .8), (27, 1.1), (29, .8), (32, .6), (33, .4))
    return s


def lonely():
    """A long song in five: one voice, then two, then the cello's answer; the streets are empty."""
    s = Song("lonely", 66, 16, meter=5, seed=22, rubato=.2, key="A minor, natural", lufs=-22.5)
    s.hall = 3.8
    s.add("Cor anglais", COR, MID, 0, 10, "lead")
    s.add("Clarinet", CLAR, MID, -4, -14, "counter")
    s.add("Cello", CELLO, MID, 0, 18, "lead")
    s.add("Piano", PIANO, FRONT, -3, -8, "lead")
    s.add("Strings", SLOW, FAR, -11, 0)
    s.add("Choir", CHOIR, FAR, -12, 0)
    s.add("Bass", BASS, FAR, -12, 6)
    s.sections = [("One voice", 1), ("Two voices", 5), ("The cello answers", 9), ("Unfinished", 13)]
    A = "A4:1.5 C5:.5 D5:1 E5:2 | D5:1 C5:.5 D5:.5 B4:1 A4:2 | G4:1 A4:.5 C5:.5 B4:1 G4:2 | A4:3 E4:2"
    B = "C5:1 D5:.5 E5:.5 G5:1 E5:2 | D5:1 E5:.5 D5:.5 C5:1 G4:2 | A4:1 C5:.5 D5:.5 E5:1 D5:.5 C5:.5 A4:1 | B4:1 G4:1 A4:3"
    a = s.chords(1, "Am Am G Am")
    s.sing("Cor anglais", 1, A, 64, over=8)
    for bar in (1, 3):                                         # an open fifth, like a hurdy-gurdy far away
        for m in ("A2", "E3"):
            s.note("Strings", bar, 0, 10, m, 46, over=20)
    b = s.chords(5, "C G Am Am")
    s.sing("Cor anglais", 5, B, 66, over=8)
    s.sing("Clarinet", 5, under(s, 5, B, "C D E F G A B"), 58, over=8)
    s.pad("Strings", 5, b, 52, Voicer(50, 67), spread=10)
    c = s.chords(9, "Am Dm G Am")
    s.sing("Cello", 9, up(A, -12), 70, over=10)
    s.sing("Clarinet", 9, "E4:5 | F4:3 D4:2 | D4:3 B3:2 | C4:3 B3:2", 54, over=8)
    s.pad("Strings", 9, c, 52, Voicer(52, 69), spread=10)
    s.pad("Choir", 9, c, 50, Voicer(50, 66), spread=10)
    s.basses("Bass", 9, c, 48, 33)
    d = s.chords(13, "F C Dm Am")
    s.sing("Piano", 13, "A4:1 E5:4 | E5:1.5 D5:.5 G4:3 | F4:1 A4:1.5 D5:.5 F5:2 | E5:5", 58)
    s.sing("Cor anglais", 15, "r:3 A4:2 | A4:2 E4:3", 56, over=8)
    lh = Voicer(48, 64)
    for i, ch in enumerate(d):
        s.note("Piano", 13 + i, 0, 5, wk.low(wk.parse_chord(ch)[1], 33), 44)
        for k, m in enumerate(lh(ch)):
            s.note("Piano", 13 + i, 2 + k * .06, 3, m, 36 - k, jit=1)
    s.pad("Strings", 13, d, 48, Voicer(52, 69), spread=10)
    s.basses("Bass", 13, d, 46, 33)
    s.swell("Strings", (1, .6), (5, .7), (7, 1), (9, .8), (11, 1.1), (13, .75), (16, .5), (17, .5))
    s.swell("Choir", (1, .5), (9, .5), (11, 1.1), (12.8, .5), (17, .5))
    return s


def houses(base):
    """The clockwork waltz, now with a domra trembling over the second and last strains."""
    s = base()
    s.add("Domra", DOMRA, MID, -4, 20, "counter")
    T = "G4:1 D5:2 | Eb5:1.5 D5:.5 A4:1 | C5:1.5 Bb4:.5 G4:1 | A4:2 D4:1 | G4:1 D5:2 | F5:1.5 Eb5:.5 D5:1 | "
    s.sing("Domra", 9, T + "C5:1 D5:1 F#4:1 | G4:2 r:1", 60, over=0)
    s.sing("Domra", 49, T + "C5:1 Bb4:1 A4:1 | G4:2 r:1", 60, over=0)
    s.sing("Domra", 37, under(s, 37, "F5:1 D5:1 Bb4:1 | Eb5:1.5 D5:.5 C5:1 | D5:1 C5:1 A4:1 | G4:2 r:1", "G A Bb C D Eb F"), 56, over=0)
    tremolo(s, "Domra", 13)
    return s


def exodus(base):
    """The walking song: choir and domra gather with the crowd."""
    s = base()
    s.add("Domra", DOMRA, MID, -6, 24, "counter")
    s.add("Choir", CHOIR, FAR, -9, 0)
    s.sing("Domra", 13, "G4:1.5 A4:.5 B4:2 | A4:1.5 B4:.5 C5:2 | B4:1.5 C5:.5 D5:2 | E5:3 D5:1 | C5:2 B4:1 A4:1 | B4:2 G4:2 | A4:1.5 G4:.5 F#4:2 | F#4:2 D#4:2", 58, over=0)
    T = "E4:1 B4:3 | C5:1.5 B4:.5 F#4:2 | A4:1.5 G4:.5 E4:2 | F#4:4 | E4:1 B4:3 | D5:1.5 C5:.5 B4:2 | A4:2 F#4:2 | E4:3 r:1"
    s.sing("Domra", 21, T, 60, over=0)
    tremolo(s, "Domra")
    s.sing("Choir", 21, "E3:4 | E3:4 | E3:4 | D#3:4 | E3:4 | D3:4 | D#3:4 | E3:3 r:1", 58, over=14)
    s.sing("Choir", 21, "B3:4 | C4:4 | C4:4 | B3:4 | G3:4 | G3:4 | B3:4 | B3:3 r:1", 58, over=14)
    s.swell("Choir", (1, .7), (21, .75), (24, 1), (26, 1.15), (28, .7), (29, .5))
    return s


def country():
    s = Song("country", 92, 36, seed=55, rubato=.1, key="D major and B minor")
    s.hall = 2.8
    s.add("Flute", FLUTE, MID, 0, -12, "lead")
    s.add("Oboe", OBOE, MID, -1, 12, "lead")
    s.add("Clarinet", CLAR, MID, -5, -4, "counter")
    s.add("Violins", STRINGS, MID, -1, -6, "lead")
    s.add("Domra", DOMRA, MID, -5, 24, "counter")
    s.add("Harp", HARP, FRONT, -6, 22)
    s.add("Strings", SLOW, FAR, -10, 0)
    s.add("Choir", CHOIR, FAR, -9, 0)
    s.add("Basses", BASS, FAR, -10, 8)
    s.add("Horn", HORN, FAR, -9, -16)
    s.sections = [("Past the gate", 1), ("Shepherd's tune", 5), ("Round dance", 13), ("Wide fields", 21), ("Sun", 29)]
    fig = (0, 1, 2, 3, 2, 1)
    T = "D5:1 E5:.5 F#5:.5 E5:1 | D5:1 B4:.5 D5:.5 A4:1 | B4:1 D5:.5 E5:.5 D5:1 | A4:3"     # one small tune, four backgrounds
    T2 = "D5:1 E5:.5 F#5:.5 A5:1 | G5:1 F#5:.5 E5:.5 D5:1 | E5:1 F#5:.5 E5:.5 B4:1 | D5:3"
    a = s.chords(1, "D D/A G/D D")
    s.arp("Harp", 1, a, 54, Voicer(54, 71), 38, fig)
    s.sing("Horn", 1, "A3:3 | D4:3 | D4:2 B3:1 | A3:3", 56, over=10)
    b = s.chords(5, "D Bm G D | D G A7 D")
    s.sing("Oboe", 5, T + "|" + T2, 66, over=6)
    s.sing("Clarinet", 9, under(s, 9, T2, "D E F# G A B C#"), 58, over=6)
    s.arp("Harp", 5, b, 50, Voicer(54, 69), 38, fig)
    s.pad("Strings", 5, b, 50, Voicer(50, 66))
    c = s.chords(13, "Bm F#m G D | Bm Em A7 D")
    s.sing("Flute", 13, T + "|" + T2, 68, up=0, over=6)
    s.sing("Domra", 13, under(s, 13, T + "|" + T2, "D E F# G A B C#"), 60, over=0)
    s.arp("Harp", 13, c, 52, Voicer(54, 69), 38, fig)
    s.pad("Strings", 13, c, 56, Voicer(52, 69))
    s.basses("Basses", 13, c, 56, 35)
    d = s.chords(21, "Bm Bm A F#m | Bm D A A7")
    W = "F#4:1 B4:1 C#5:1 | D5:2 C#5:.5 B4:.5 | A4:1 B4:.5 C#5:.5 A4:1 | F#4:3 | B4:1 D5:1 E5:1 | F#5:2 E5:.5 D5:.5 | C#5:1 E5:.5 D5:.5 C#5:1 | A4:3"
    s.sing("Violins", 21, W, 70, over=10)
    s.sing("Clarinet", 21, under(s, 21, W, "B C# D E F# G A"), 58, over=8)
    s.arp("Harp", 21, d, 52, Voicer(53, 69), 35, fig)
    s.pad("Strings", 21, d, 56, Voicer(50, 65))
    s.pad("Choir", 25, d[4:], 52, Voicer(50, 66))
    s.basses("Basses", 21, d, 56, 35)
    s.sing("Horn", 21, "D4:3 | D4:3 | C#4:3 | A3:3 | D4:3 | D4:3 | C#4:3 | G3:3", 54, over=10)
    e = s.chords(29, "D Bb/D G/D Gm/D | D G A7 D")
    s.sing("Flute", 29, "D5:1 A5:2 | Bb5:1.5 A5:.5 F5:1 | B5:1.5 A5:.5 G5:1 | Bb5:2 G5:1 |" + T2, 66, over=6)
    s.sing("Violins", 33, T2, 58, over=10)
    s.sing("Domra", 33, up(T2, -12), 60, over=0)
    sixth(s, "Choir", 29, "D4", 58)
    s.pad("Choir", 33, e[4:], 50, Voicer(50, 66))
    s.arp("Harp", 29, e, 54, Voicer(54, 69), 38, fig)
    s.pad("Strings", 29, e, 56, Voicer(52, 67))
    s.basses("Basses", 29, e, 56, 38)
    tremolo(s, "Domra")
    s.swell("Strings", (1, .6), (5, .7), (12, .8), (16, 1), (20, .85), (24, 1.1), (28, .9), (31, 1.1), (35, .8), (37, .6))
    s.swell("Violins", (1, .8), (21, .85), (26, 1.12), (28, .85), (33, .8), (37, .6))
    s.swell("Choir", (1, .6), (25, .7), (27, 1), (29, .9), (31, 1.15), (35, .8), (37, .5))
    return s


def canal(base):
    """The same dark water; a low choir now chants under the ten strokes."""
    s = base()
    s.info["Bell"]["instr"] = BELLS
    s.add("Choir", CHOIR, DEEP, -8, 0)
    # plain chant-like chords in close men's voices, 9-12 and 17-20
    for bar, line in ((9, "C3:3 | C3:3 | C3:3 | B2:3"), (9, "Eb3:3 | F3:3 | F3:3 | F3:3"), (9, "G3:3 | Ab3:3 | Ab3:3 | G3:3"),
                      (17, "C3:3 | C3:3 | C3:3 | C3:3"), (17, "Eb3:3 | F3:3 | Eb3:3 | D3:3"), (17, "G3:3 | Ab3:3 | G3:3 | G3:3")):
        s.sing("Choir", bar, line, 56, over=16, jit=4)
    s.swell("Choir", (1, .6), (9, .7), (11, 1.05), (13, .5), (17, .7), (19, 1.1), (21, .4), (25, .4))
    return s


def together(base):
    """Arm in arm: a guitar keeps the step and a domra trembles behind her answer."""
    s = base()
    s.info["Accordion"]["instr"] = BAYAN
    s.add("Guitar", GUITAR, FRONT, -8, 20)
    s.add("Domra", DOMRA, MID, -7, 26, "counter")
    for first in (13, 21, 29):
        strum(s, "Guitar", first, [s.harmony[first + i][0] for i in range(8)], 48, Voicer(55, 69), 43)
    s.sing("Domra", 17, under(s, 17, "B4:1 D5:1 G5:1 | D5:1 B4:1 A4:1 | E5:1 D5:1 F#4:1 | G4:2 A4:1", "G A B C D E F#"), 56, over=0)
    s.sing("Domra", 25, "D4:1 B4:2 | F#4:1 D4:2 | C5:1 A4:2 | B4:3", 54, over=0)
    tremolo(s, "Domra")
    return s


def tomorrow(base):
    """The romance now stands in the middle; choir and bells open the dawn."""
    s = base()
    for key in ("Violins", "Cello", "Piano left hand", "Strings", "Basses"):       # clear bars 9-16
        s.notes[key] = [n for n in s.notes[key] if not s.t(9) - 8 <= n[0] < s.t(17) - 8]
    s.add("Choir", CHOIR, FAR, -9, 0)
    s.add("Bell", BELLS, DEEP, -12, -20)
    b = s.chords(9, FIFTHS[:-2] + "A7sus4")
    b = s.chords(9, "Dm Gm C7 F Bb Gm6 A7 Dm")
    s.sing("Violins", 9, ROMANCE, 68, over=10)
    s.sing("Cello", 9, "D3:2 A3:1 | Bb3:2 G3:1 | C4:1.5 Bb3:.5 G3:1 | A3:3 | F3:2 D3:1 | Bb3:1.5 A3:.5 G3:1 | A3:2 C#3:1 | D3:3", 64, over=10)
    s.arp("Piano left hand", 9, b, 38, Voicer(50, 65))
    s.pad("Strings", 9, b, 50, Voicer(50, 65))
    s.basses("Basses", 9, b, 52, 33)
    s.pad("Choir", 17, ["D", "G", "Em", "A7", "Bm", "Gm6", "D/A", "A7"], 54, Voicer(50, 66))
    s.note("Choir", 25, 0, 12, "D4", 46, over=20)
    for k, m in enumerate(("A3", "Bb3", "A3", "Bb3")):
        s.note("Choir", 25 + k, 0, 3, m, 48, over=16)
    for bar, m in ((17, "D3"), (19, "D3"), (21, "D3"), (25, "D3")):
        s.note("Bell", bar, 0, 6, m, 50)
    s.swell("Choir", (1, .5), (17, .7), (19, .9), (22, 1.2), (25, .8), (28.8, .4), (33, .4))
    return s


# -- new for the rest of the book --------------------------------------------------------------
def dreams():
    """Second Night: 'the Goddess of Fancy'. An eastern-tinted waltz that keeps opening magic doors."""
    s = Song("dreams", 100, 40, seed=101, rubato=.12, key="E minor and elsewhere")
    s.hall = 3.4
    s.add("Violin", VIOLIN, MID, 0, -10, "lead")
    s.add("Violins", STRINGS, MID, 0, -8, "lead")
    s.add("Flute", FLUTE, MID, 0, 10, "lead")
    s.add("Clarinet", CLAR, MID, -5, 16, "counter")
    s.add("Celesta", CELESTA, FAR, -2, 24, "lead")
    s.add("Harp", HARP, FRONT, -5, 18)
    s.add("Cello", CELLO, MID, -5, 20, "counter")
    s.add("Strings", SLOW, FAR, -9, 0)
    s.add("Choir", CHOIR, FAR, -11, 0)
    s.sections = [("The storyteller", 1), ("Doors", 9), ("The Dreamer enters", 17), ("Everyone in the tale", 25), ("The sorcerer's scale", 33)]
    TALE = ("B4:2 C5:.5 B4:.5 | A#4:.5 B4:.5 G4:2 | E4:1 G4:1 B4:1 | C5:1.5 B4:.25 A4:.25 G4:1 | F#4:1 G4:.5 F#4:.5 E4:1 | "
            "A4:1.5 C5:.5 B4:1 | D#5:1 C5:.5 B4:.5 A4:1 | G4:1 F#4:.5 D#4:.5 E4:1")
    CH = "Em Em Em/G Am Am6 Am B7 Em"
    fig = (0, 1, 2, 3, 2, 1)
    a = s.chords(1, CH)
    s.sing("Violin", 1, TALE, 68, over=6)
    s.arp("Harp", 1, a, 54, Voicer(52, 68), 40, fig)
    sixth(s, "Strings", 1, "E4", 46)
    s.pad("Strings", 5, a[4:], 48, Voicer(52, 67))
    b = s.chords(9, "C Ab E G | C Am6 B7 B7")
    s.sing("Celesta", 9, "E5:1 G5:1 C6:1 | C6:1.5 Ab5:.5 Eb5:1 | E5:1 G#5:1 B5:1 | B5:1.5 G5:.5 D5:1 | E5:1 G5:1 E6:1 | C6:1 A5:1 F#5:1 | D#5:1 F#5:1 B5:1 | A5:3", 58, over=14)
    s.arp("Harp", 9, b, 50, Voicer(52, 68), 40, fig)
    s.pad("Strings", 9, b, 54, Voicer(52, 69))
    s.pad("Choir", 9, b, 50, Voicer(55, 70))
    c = s.chords(17, "Em Am6/C Am B7 | Em E7/G# Am6 Em")
    s.sing("Flute", 17, up(DREAMER, 14) + " | E5:1 B5:2 | D6:1.5 C6:.5 B5:1 | A5:1 G5:1 F#5:1 | G5:3", 64, over=6)
    s.sing("Clarinet", 17, "B3:2 E4:1 | F#4:2 E4:1 | C4:1 E4:1 A4:1 | D#4:3 | G4:2 B4:1 | G#4:2 D4:1 | C4:1 E4:1 F#4:1 | E4:3", 58, over=8)
    s.arp("Harp", 17, c, 50, Voicer(52, 68), 40, fig)
    s.pad("Strings", 17, c, 52, Voicer(52, 67))
    d = s.chords(25, CH)
    s.sing("Violins", 25, TALE, 72, over=8)
    s.sing("Clarinet", 25, under(s, 25, TALE, "E F# G A B C D#"), 60, over=6)
    s.sing("Cello", 25, "E3:1.5 F#3:.5 G3:1 | B3:3 | G3:1 E3:2 | A3:1.5 B3:.5 C4:1 | A3:2 F#3:1 | E3:2 A3:1 | F#3:1 A3:1 B3:1 | E3:3", 66, over=10)
    s.arp("Harp", 25, d, 54, Voicer(52, 68), 40, fig)
    s.pad("Strings", 25, d, 58, Voicer(52, 69))
    e = s.chords(33, "E D C Bb | Ab F# B7 B7")
    s.sing("Celesta", 33, "G#5:1 B5:2 | F#5:1 A5:2 | E5:1 G5:2 | D5:1 F5:2 | C5:1 Eb5:2 | A#4:1 C#5:2 | B4:1 D#5:1 F#5:1 | A5:2 F#5:1", 60, over=14)
    s.sing("Cello", 33, "E3:3 | D3:3 | C3:3 | Bb2:3 | Ab2:3 | F#2:3 | B2:3 | B2:3", 64, over=14)
    s.arp("Harp", 33, e, 52, Voicer(55, 70), 40, fig)
    s.pad("Strings", 33, e, 54, Voicer(54, 70))
    s.pad("Choir", 33, e, 50, Voicer(55, 70))
    s.swell("Strings", (1, .6), (8, .8), (12, 1), (17, .7), (25, .9), (30, 1.15), (33, .8), (36, 1), (40, .7), (41, .6))
    s.swell("Choir", (1, .5), (9, .7), (13, 1.1), (16.8, .4), (33, .8), (37, 1.1), (40, .7), (41, .5))
    return s


def grandmother():
    """Nastenka's History: a dance tune as old as Grandmother, never changing while all around it does."""
    s = Song("grandmother", 104, 32, meter=4, seed=102, rubato=.04, key="A minor / C major")
    s.hall = 2.0
    s.add("Balalaika", DOMRA, FRONT, 0, -12, "lead")
    s.add("Bayan", BAYAN, MID, 0, 14, "lead")
    s.add("Bassoon", BASSOON, MID, 0, 8, "lead")
    s.add("Clarinet", CLAR, MID, -2, -10, "lead")
    s.add("Music box", BOX, MID, -5, 26, "counter")
    s.add("Pizzicato bass", PIZZ, FRONT, -5, 4)
    s.add("Guitar", GUITAR, FRONT, -8, -22)
    s.add("Bayan chords", BAYAN, FAR, -13, 24)
    s.sections = [("Balalaika", 1), ("Bayan", 5), ("Better days", 9), ("Both", 13), ("Grandmother nods", 17), ("Better days again", 21), ("All together", 25)]
    T = "A4:1 E5:.5 D5:.5 C5:1 B4:1 | C5:.5 D5:.5 E5:.5 C5:.5 B4:1 G4:1 | A4:1 C5:.5 B4:.5 A4:1 G#4:1 | A4:1 E4:1 A4:2"
    M = "G4:1 C5:.5 D5:.5 E5:1 C5:1 | D5:.5 E5:.5 F5:.5 D5:.5 B4:1 G4:1 | A4:1 C5:.5 D5:.5 E5:1 A4:1 | B4:1 G#4:1 E4:2"
    CT, CM = "Am C+G Am+E Am", "C G Am E"
    SC = "A B C D E F G"
    V = Voicer(54, 69)

    def polka(first, text, vol, off=True):
        for i, c in enumerate(s.chords(first, text)):
            two = c.split("+") if "+" in c else [c, c]
            for h, ch in enumerate(two):
                pcs, b = wk.parse_chord(ch)
                r = wk.low(b, 40)
                if two[0] == two[1] and h:
                    r = r - 5 if r - 5 >= 40 else r + 7                  # root, then fifth
                s.note("Pizzicato bass", first + i, h * 2, .8, r, vol, jit=1)
                if off:
                    for k, m in enumerate(V(ch)):
                        s.note("Guitar", first + i, h * 2 + 1 + k * .02, .6, m, vol - 14, jit=1)

    polka(1, CT, 58)
    s.sing("Balalaika", 1, T, 66, over=0)
    polka(5, CT, 60)
    s.sing("Bayan", 5, T, 66, over=2)
    s.sing("Balalaika", 5, "r:4 | r:4 | r:4 | r:2 A5:.5 E5:.5 A5:1", 52, over=0)
    polka(9, CM, 60)
    s.sing("Balalaika", 9, M, 66, over=0)
    s.sing("Clarinet", 9, under(s, 9, M, SC), 60, over=2)
    polka(13, CT, 62)
    s.sing("Bayan", 13, T, 66, over=2)
    s.sing("Balalaika", 13, under(s, 13, T, "A B C D E F G#"), 62, over=0)
    # 17: she drops off in her chair: bassoon, a music box, the bass only now and then
    polka(17, "Am C+G Dm+E Am", 46, off=False)
    s.sing("Bassoon", 17, up(T.replace("A4:1 C5:.5 B4:.5 A4:1 G#4:1", "A4:1 F4:.5 A4:.5 G#4:1 B4:1"), -24), 64, over=2)
    s.sing("Music box", 17, "r:2 E5:1 C5:1 | r:2 D5:1 B4:1 | r:2 E5:1 D5:1 | C5:2 r:2", 56)
    polka(21, CM, 60)
    s.sing("Clarinet", 21, M, 66, over=2)
    s.sing("Bassoon", 21, "C3:2 G3:2 | B3:2 G3:2 | A3:2 C3:2 | E3:2 B3:2", 58, over=2)
    polka(25, CT, 62)
    polka(29, CT, 62)
    s.sing("Balalaika", 25, T + "|" + T, 68, over=0)
    s.sing("Bayan", 25, under(s, 25, T + "|" + T, "A B C D E F G#"), 62, over=2)
    s.sing("Bassoon", 25, "A3:2 E3:2 | E3:2 D3:2 | C3:2 B2:2 | A2:2 A3:2 | A3:1 G3:1 F3:1 E3:1 | E3:2 D3:2 | C3:1 D3:1 E3:2 | A2:4", 58, over=2)
    s.sing("Music box", 29, "A5:2 r:2 | r:2 D6:1 B5:1 | r:4 | r:2 E6:.5 C6:.5 A5:1", 50)
    s.pad("Bayan chords", 29, ["Am", "C", "Am", "Am"], 44, Voicer(52, 67))
    tremolo(s, "Balalaika", 13)
    return s


def opera():
    """The opera house, and the ball in the Dreamer's Italian palace: a polonaise with a minor heart."""
    s = Song("opera", 100, 40, seed=103, rubato=.04, key="F major / D minor")
    s.hall = 2.6
    s.add("Violins", STRINGS, MID, 0, -10, "lead")
    s.add("Cellos", CELLO, MID, 0, 18, "lead")
    s.add("Flute", FLUTE, MID, -1, -4, "lead")
    s.add("Oboe", OBOE, MID, -2, 10, "counter")
    s.add("Horn", HORN, FAR, -6, -16, "counter")
    s.add("Polonaise", STRINGS, FAR, -8, 6)
    s.add("Basses", BASS, FRONT, -5, 8)
    s.add("Harp", HARP, FRONT, -8, 24)
    s.add("Timpani", TIMP, FAR, -12, -6)
    s.sections = [("Curtain", 1), ("Again", 9), ("Behind the fan", 17), ("From the box", 25), ("Curtain", 33)]
    A = ("C5:1 F5:1.5 E5:.5 | D5:.75 E5:.25 F5:1 A5:1 | G5:1 E5:1.5 D5:.5 | C5:.75 D5:.25 E5:1 C5:1 | C5:1 A5:1.5 G5:.5 | "
         "F5:.75 G5:.25 A5:1 D5:1 | C5:.5 Bb4:.5 A4:1 G4:1 | F4:3")
    CA = "F Dm C7 C7 F Dm C7 F"
    V = Voicer(53, 69)

    def step(first, text, vol):
        ch = s.chords(first, text)
        for i, c in enumerate(ch):
            s.note("Basses", first + i, 0, .7, wk.low(wk.parse_chord(c)[1], 38), vol + 4, jit=1)
            notes = V(c)
            for beat, d, acc in ((0, .5, 4), (.5, .25, -6), (.75, .25, -4), (1, .5, 0), (1.5, .5, -5), (2, .5, -1), (2.5, .5, -5)):
                for m in notes:
                    s.note("Polonaise", first + i, beat, d * .55, m, vol - 6 + acc, jit=1)
        return ch

    step(1, CA, 58)
    s.sing("Violins", 1, A, 70, over=2)
    step(9, CA, 62)
    s.sing("Violins", 9, A, 72, over=2)
    s.sing("Flute", 9, under(s, 9, A, "F G A Bb C D E", False), 58, up=12, over=2)
    s.sing("Horn", 9, "F3:1 A3:2 | D4:3 | C4:3 | Bb3:3 | A3:1 C4:2 | D4:3 | E4:2 C4:1 | A3:3", 60, over=6)
    b = s.chords(17, "Dm A7 Gm6 A7 Dm Gm A7 Dm")
    s.sing("Cellos", 17, "A3:1 F4:1.5 E4:.5 | D4:1 C#4:1 A3:1 | Bb3:1 G4:1.5 F4:.5 | E4:3 | F4:1 D4:1 A3:1 | Bb3:1.5 A3:.5 G3:1 | A3:1 C#4:1 E4:1 | D4:3", 70, over=8)
    s.arp("Harp", 17, b, 54, Voicer(55, 70), 38)
    s.sing("Oboe", 20, "r:1 A4:1 C#5:1 | r:3 | r:3 | r:3 | r:1 F5:1 D5:1", 56, over=6)
    c = s.chords(25, "Bb F7 Bb F7 Eb Bb F7 Bb")
    s.sing("Flute", 25, "D5:1 Bb4:2 | C5:1 A4:2 | D5:.5 Eb5:.5 F5:1 D5:1 | C5:3 | Eb5:1 G5:1 F5:1 | D5:1 F5:1 D5:1 | C5:.5 Bb4:.5 A4:1 C5:1 | Bb4:3", 66, over=4)
    s.sing("Oboe", 25, "Bb4:1 F4:2 | A4:1 F4:2 | Bb4:.5 C5:.5 D5:1 Bb4:1 | A4:3 | G4:1 Bb4:1 A4:1 | Bb4:1 D5:1 Bb4:1 | A4:.5 G4:.5 F4:1 Eb4:1 | D4:3", 58, over=4)
    s.arp("Harp", 25, c, 52, Voicer(55, 70), 38)
    step(33, CA, 62)
    s.sing("Violins", 33, A, 74, over=2)
    s.sing("Horn", 33, "F3:1 A3:2 | D4:3 | C4:3 | Bb3:3 | A3:1 C4:2 | D4:3 | E4:2 C4:1 | A3:3", 62, over=6)
    s.sing("Oboe", 33, under(s, 33, A, "F G A Bb C D E"), 60, over=2)
    for bar in (1, 9, 33):
        s.note("Timpani", bar, 0, 1, "F2", 56)
    for bar in (8, 32, 40):
        s.note("Timpani", bar, 1, 1, "C2", 46)
        s.note("Timpani", bar, 2, 1, "C2", 48)
    s.swell("Violins", (1, .9), (9, 1), (16, 1.05), (33, 1.05), (39, 1.1), (41, .9))
    return s


def rain():
    """Third Night: a gloomy, rainy day. Drops on the ledge, and the inner voice that climbs and sinks."""
    s = Song("rain", 60, 24, seed=104, rubato=.14, key="F minor", lufs=-22)
    s.hall = 3.6
    s.add("Drops", PIZZ, MID, -7, 20)
    s.add("Piano", PIANO, FRONT, -4, -12)
    s.add("Cello", CELLO, MID, 0, 10, "lead")
    s.add("Oboe", OBOE, MID, 0, -12, "lead")
    s.add("Violas", VIOLA, MID, -7, -4, "counter")
    s.add("Strings", SLOW, FAR, -10, 0)
    s.add("Basses", BASS, FAR, -12, 8)
    s.sections = [("Drops", 1), ("Cello", 5), ("Her tune, in the rain", 13), ("Drops", 21)]
    PED = "Fm Db/F Dm7b5/F Db/F"

    def drops(first, chords, vol):
        v = Voicer(65, 80)
        for i, c in enumerate(chords):
            n = v(c)
            for beat, k in ((0, 2), (.75, 0), (1.5, 1), (2, 2), (2.75, 0)) if i % 2 == 0 else ((.5, 1), (1, 2), (1.75, 0), (2.5, 1)):
                s.note("Drops", first + i, beat, .5, n[k], vol - (0 if beat == 0 else 6), jit=6)

    a = s.chords(1, PED)
    drops(1, a, 54)
    sixth(s, "Violas", 1, "F3", 60)
    s.gymno("Piano", 1, a, 44, Voicer(48, 63), 29 + 12)
    b = s.chords(5, "Fm Bbm Eb7 Ab Db Bbm6 C7 Fm")
    s.sing("Cello", 5, "C4:1.5 Db4:.5 C4:1 | Bb3:2 F3:1 | G3:1.5 Ab3:.5 Bb3:1 | C4:3 | F3:1 Ab3:1 Db4:1 | Bb3:1.5 C4:.5 Db4:1 | C4:1 Bb3:1 G3:1 | F3:3", 70, over=10)
    drops(5, b, 48)
    s.gymno("Piano", 5, b, 42, Voicer(48, 63), 34)
    s.pad("Strings", 5, b, 50, Voicer(52, 68), spread=10)
    c = s.chords(13, "Fm C7/E Fm/Ab Eb7 Db Ab/C Bbm C7")
    s.sing("Oboe", 13, up(GIRL, 3) + " | Ab4:2 F4:1 | F5:1.5 Eb5:.5 C5:1 | Db5:1 C5:1 Bb4:1 | C5:3", 62, over=8)
    s.sing("Violas", 13, "F3:3 | G3:3 | Ab3:3 | Bb3:2 G3:1 | F3:2 Ab3:1 | Eb4:2 Ab3:1 | F3:2 Db4:1 | E4:3", 58, over=10)
    s.arp("Piano", 13, c, 38, Voicer(50, 65), 34)
    s.pad("Strings", 13, c, 54, Voicer(52, 68), spread=10)
    s.basses("Basses", 13, c, 50, 29 + 5)
    d = s.chords(21, "Fm Db/F Dm7b5/F C7")
    drops(21, d, 52)
    sixth(s, "Violas", 21, "F3", 58)
    s.notes["Violas"][-1][2] = midi("Bb3")
    s.gymno("Piano", 21, d, 42, Voicer(48, 63), 34)
    s.swell("Strings", (1, .5), (5, .6), (8, 1), (12, .75), (15, 1), (18, 1.15), (21, .5), (25, .5))
    return s


def romance():
    """Fourth Night: the romance itself, as it would be sung in a drawing room, violin for voice."""
    s = Song("romance", 80, 32, seed=105, rubato=.2, key="E minor")
    s.hall = 2.8
    s.add("Violin", VIOLIN, MID, 0, -8, "lead")
    s.add("Guitar", GUITAR, FRONT, -5, 14)
    s.add("Cello", CELLO, MID, 0, 18, "lead")
    s.add("Violins", STRINGS, MID, -1, -10, "lead")
    s.add("Domra", DOMRA, MID, -7, 26, "counter")
    s.add("Strings", SLOW, FAR, -10, 0)
    s.add("Choir", CHOIR, FAR, -11, 0)
    s.sections = [("Verse", 1), ("Refrain", 9), ("Cello", 17), ("Verse, everyone", 25)]
    R, CR = up(ROMANCE, 2), up(FIFTHS, 2)
    REF = "B4:1 D5:1 G5:1 | F#5:1.5 E5:.5 D5:1 | C5:1 E5:1 A5:1 | G5:1.5 F#5:.5 E5:1 | D#5:1 F#5:1 B5:1 | A5:1.5 G5:.5 E5:1 | C5:1 B4:1 A4:1 | B4:3"
    a = s.chords(1, CR)
    strum(s, "Guitar", 1, a, 54)
    s.sing("Violin", 1, R, 68, over=8)
    b = s.chords(9, "G D7 Am Em B7 Em Am6 B7")
    strum(s, "Guitar", 9, b, 54)
    s.sing("Violin", 9, REF, 72, over=8)
    s.pad("Strings", 9, b, 52, Voicer(52, 69))
    s.sing("Cello", 9, "G3:3 | A3:2 F#3:1 | E3:2 C4:1 | B3:3 | A3:2 D#3:1 | E3:3 | F#3:2 E3:1 | D#3:3", 58, over=10)
    c = s.chords(17, CR)
    strum(s, "Guitar", 17, c, 50)
    s.sing("Cello", 17, up(R, -12), 72, over=10)
    s.sing("Violin", 17, "r:3 | D5:1 G5:2 | F#5:3 | r:1 E5:1 F#5:1 | G5:3 | E5:2 C5:1 | B4:1 A4:1 F#4:1 | G4:3", 56, over=10)
    s.pad("Strings", 17, c, 50, Voicer(55, 70))
    d = s.chords(25, CR)
    strum(s, "Guitar", 25, d, 54)
    s.sing("Violins", 25, R, 72, over=10)
    s.sing("Domra", 25, under(s, 25, R, "E F# G A B C D"), 58, over=0)
    tremolo(s, "Domra")
    s.sing("Cello", 25, "E3:1 B3:2 | C4:1.5 B3:.5 A3:1 | F#3:1 D4:2 | B3:3 | G3:1 E3:2 | A3:1.5 G3:.5 F#3:1 | B3:1 A3:1 F#3:1 | E3:3", 62, over=10)
    s.pad("Strings", 25, d, 56, Voicer(52, 69))
    s.pad("Choir", 25, d, 50, Voicer(52, 67))
    s.swell("Strings", (1, .6), (9, .7), (13, 1.1), (17, .75), (25, .85), (30, 1.15), (32, .8), (33, .6))
    s.swell("Violins", (1, .8), (25, .9), (30, 1.15), (32, .9), (33, .7))
    s.swell("Choir", (1, .5), (25, .7), (30, 1.1), (32.7, .5), (33, .5))
    return s


def farewell():
    """The end of the Fourth Night and the Morning: a falling line that cannot stop falling, then peace."""
    s = Song("farewell", 63, 20, meter=4, seed=106, rubato=.2, key="B minor / D major", lufs=-21)
    s.hall = 4.0
    s.add("Piano", PIANO, FRONT, 0, -8, "lead")
    s.add("Violins", STRINGS, MID, 0, -10, "lead")
    s.add("Cello", CELLO, MID, -5, 18, "counter")
    s.add("Flute", FLUTE, MID, -2, 10, "lead")
    s.add("Horn", HORN, FAR, -7, -14, "counter")
    s.add("Strings", SLOW, FAR, -8, 4)
    s.add("Choir", CHOIR, FAR, -8, 0)
    s.add("Basses", BASS, FAR, -10, 8)
    s.add("Bell", BELLS, DEEP, -11, -20)
    s.sections = [("After", 1), ("Falling", 5), ("God bless you", 13), ("The room", 17)]
    a = s.chords(1, "Bm Em/B Bm F#7/A#")
    s.sing("Piano", 1, "B4:1 F#5:3 | G5:1.5 F#5:.5 E5:2 | E5:1.5 D5:.5 B4:2 | C#5:4", 60)
    lh = Voicer(47, 62)

    def low_chords(first, ch, vol):
        for i, c in enumerate(ch):
            s.note("Piano", first + i, 0, 4, wk.low(wk.parse_chord(c)[1], 33), vol, over=8)
            for k, m in enumerate(lh(c)):
                s.note("Piano", first + i, 2 + k * .05, 2, m, vol - 9, jit=1)
    low_chords(1, a, 46)
    s.pad("Choir", 1, a, 46, Voicer(47, 62))
    b = s.chords(5, "Bm Em6 F#7 Bm G Em Bm/F# F#7")
    s.sing("Violins", 5, "F#5:1.5 E5:.5 D5:1 C#5:1 | B4:1 G4:1 E5:2 | E5:1.5 C#5:.5 A#4:1 F#4:1 | B4:3 D5:1 | "
                         "G5:1.5 F#5:.5 E5:1 D5:1 | C#5:1 B4:1 G5:2 | F#5:2 D5:1 B4:1 | D5:1 C#5:1 A#4:2", 72, over=12)
    s.sing("Cello", 5, "B2:2 F#3:2 | G3:2 E3:2 | F#3:2 C#4:2 | D4:3 B3:1 | B3:2 G3:2 | E3:2 B3:2 | B3:2 F#3:2 | E3:2 C#3:2", 64, over=12)
    s.sing("Horn", 9, "D4:4 | B3:4 | B3:4 | A#3:4", 58, over=10)
    s.pad("Strings", 5, b, 58, Voicer(50, 67))
    s.basses("Basses", 5, b, 56, 33)
    # the blessing: a plagal chorale, the inner voice rising and sinking by semitones
    c = s.chords(13, "D G/D Gm/D D")
    s.sing("Flute", 13, "A4:1 D5:3 | D5:1.5 C5:.5 B4:2 | Bb4:1 D5:1 G5:2 | F#5:4", 62, over=10)
    for line in ("D3:16",):
        s.note("Choir", 13, 0, 16, "D3", 54, over=10)
    for k, (x, y) in enumerate((("F#3", "A3"), ("G3", "B3"), ("G3", "Bb3"), ("F#3", "A3"))):
        s.note("Choir", 13 + k, 0, 4, x, 54, over=14)
        s.note("Choir", 13 + k, 0, 4, y, 56, over=14)
    s.pad("Strings", 13, c, 52, Voicer(54, 69))
    s.basses("Basses", 13, c, 50, 33)
    for bar in (13, 14, 15, 16):
        s.note("Bell", bar, 0, 4, "D3", 50)
    d = s.chords(17, "Bm Em6 F#7 F#7")
    s.sing("Piano", 17, "F#5:1.5 E5:.5 D5:1 C#5:1 | B4:1 G4:1 E5:2 | E5:1.5 C#5:.5 A#4:2 | C#5:4", 54)
    low_chords(17, d, 42)
    s.pad("Strings", 17, d, 46, Voicer(50, 66))
    s.swell("Strings", (1, .5), (5, .7), (7, 1), (9, 1.05), (11, 1.2), (13, .8), (17, .7), (20, .45), (21, .4))
    s.swell("Violins", (1, .7), (5, .85), (8, .95), (10, 1.18), (12, .95), (13, .7), (21, .7))
    s.swell("Choir", (1, .6), (4, .8), (5, .4), (13, .85), (15, 1.1), (16.9, .5), (21, .5))
    return s
