"""Write README.md: fixed text plus the measured numbers from report.json."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
rep = json.load(open(os.path.join(HERE, "report.json")))
ABOUT = {
    "title": ("D minor", "piano, guitar, violins, cello, choir, celesta, bell", "The Dreamer on solo piano, the girl's mirror of it, then the romance on violins over a guitar; the choir closes with the Russian sixth"),
    "lonely": ("A minor, natural", "cor anglais, clarinet, cello, piano, strings, choir", "The empty city as a long song in five: one voice, a second voice below it, the cello's answer"),
    "houses": ("G minor / Bb", "musette accordion, domra, music box, clarinet, pizzicato, strings", "A clockwork waltz for the friendly houses; the inner line droops when one is painted yellow"),
    "exodus": ("E minor", "pizzicato, woodwinds, domra, horn, violins, choir, strings", "Everyone leaves: a walking bass gathers an orchestra and a choir, then is alone again"),
    "country": ("D major / B minor", "oboe, flute, clarinet, domra, harp, violins, choir, horn, strings", "One small shepherd's tune over changing backgrounds, a wide song in B minor, and the Russian sixth in the sun"),
    "canal": ("C minor", "celesta, cello, church bell, low choir, low strings, double bass", "Ten o'clock (the bell strikes exactly ten) over chant-like chords; the girl's phrase in broken pieces, whole only at the end"),
    "danger": ("D minor", "low piano, tremolo strings, cellos, violas, soft timpani", "A short chase: his theme running, three against two in the low piano"),
    "together": ("G major", "piano, violin, cello, flute, guitar, domra, bayan, strings", "Arm in arm: he alone, she alone, then both themes at once"),
    "tomorrow": ("D minor to D major", "piano, violins, cello, harp, celesta, oboe, choir, bells, strings", "Good night; the romance; then the Dreamer's theme in the major with bells at dawn. The last E never resolves"),
    "dreams": ("E minor and far keys", "solo violin, flute, clarinet, celesta, harp, choir, strings", "The Goddess of Fancy: a storyteller's waltz, major chords a third apart, and a bass that falls by whole tones"),
    "grandmother": ("A minor / C major", "balalaika, bayan, bassoon, clarinet, music box, guitar, pizzicato", "A dance tune as old as Grandmother: it stays the same while everything round it changes, and nods off once"),
    "opera": ("F major / D minor", "violins, cellos, flute, oboe, horn, harp, timpani, strings", "A polonaise for the opera house and the ball in the Italian palace"),
    "rain": ("F minor", "pizzicato drops, piano, cello, oboe, violas, strings", "Drops on the ledge, an inner voice that climbs and sinks, and the girl's theme in the minor"),
    "romance": ("E minor", "violin, guitar, cello, domra, choir, strings", "The romance in full, as a drawing-room song in four verses"),
    "farewell": ("B minor / D major", "piano, violins, cello, horn, flute, choir, bells, strings", "A line that cannot stop falling, then a quiet chorale: his blessing"),
}
rows = "\n".join(
    f"| {n} | {k} | {rep[n]['meter']}/4, {rep[n]['bpm']:g} | {rep[n]['bars']} | {rep[n]['seconds']:.2f} s | {rep[n]['lufs']:.1f} | {rep[n]['true_peak']:.1f} | {rep[n]['kb']} KB | {ins} | {what}. |"
    for n, (k, ins, what) in ABOUT.items())
open(os.path.join(HERE, "README.md"), "w", encoding="utf-8").write(f"""# White Nights: soundtrack

Fifteen seamless loops for piano, strings, woodwinds, choir, bells, guitar, domra, balalaika and bayan, with a little
Parisian musette left in `houses`. Original music, composed in Python on top of the kit in `D:\\PROGRAMMINGS - CALUDE\\LMMS`
and rendered with LMMS 1.2.2.

## The three themes

Everything grows from one four-bar waltz phrase and its mirror (D minor; a dash is one more beat).

| | bar 1 | bar 2 | bar 3 | bar 4 |
|---|---|---|---|---|
| **The Dreamer** | D4, A4 - | Bb4 (dotted), A4, E4 | G4 (dotted), F4, D4 | E4 - - |
| **The girl** | A4 -, D4 | C#4, D4, G4 | E4, F4, A4 | G4 - - |

He reaches up a fifth, sighs from the flat sixth to the fifth, falls, and stops on the open second
degree. Her line turns his upside down degree by degree (D/A, Bb/C#, E/G swap, F stays), so the two fit
together whenever they are heard at once: `together` bars 21-28 and 29-36, `tomorrow` bars 9-12, and more freely in 17-24.

The third theme is the **romance**, first heard in `title` bars 17-24 and sung in full in `romance`: a leap up of a sixth and
a stepwise fall, repeated a step lower each time (D minor: A F, E D Bb / G E, D C A / F D, C Bb G / E C#, D) over the chords
Dm Gm C7 F Bb Gm6 A7 Dm.

## What makes it Russian

All melodies are original. These habits of the style are borrowed, not any tune:

- **The romance** of Glinka's and Varlamov's drawing rooms: sixths, sighs, falling fifths, a guitar.
- **The Russian sixth** (a voice climbing 5, b6, 6, b6 over a still bass), common from Glinka to Tchaikovsky and the Five: `title`, `country`, `dreams`, `rain`.
- **The long song** (protyazhnaya): uneven bars, natural minor leaning into its relative major, a second voice that closes on the unison: `lonely`.
- **Changing backgrounds**, as in Glinka's *Kamarinskaya*: `grandmother`, `country`.
- **Fairy-tale harmony**: major chords a third apart and a whole-tone bass: `dreams`.
- **Chant, bells and choir**: `canal`, `tomorrow`, `farewell`.

## Tracks

| Track | Key | Metre, BPM | Bars | Loop | LUFS | True peak | File | Instruments | |
|---|---|---|---|---|---|---|---|---|---|
{rows}

## Files and looping

`../game/audio/<name>.mp3` holds: the last 0.150 s of the loop, the whole loop, the first 0.5 s again.
Play from 0.15 s and loop between 0.15 and 0.15 + D, where D is in `../game/audio/loops.json`
(samples / 44100). The reverb tail is folded back onto the start, so the repeat sounds like a second pass.
`report.json` has the full checks, including the loop point measured as a normal decoder plays it and as one
that keeps the MP3 encoder's 25 ms delay.

## Editing and rendering

Open any `.mmp` in LMMS (the SoundFont is referenced by its absolute path in the kit folder). Each musical bar is one LMMS bar, but a quarter note is written as a half note at
twice the tempo (3/4 at 76 BPM appears as 6/4 at 152): the finer grid carries the rolled chords and rubato.
A hidden "(reverb tail)" track only keeps the render going after the last bar.

```bash
python compose.py notes            # bar counts and a harmony check
python compose.py measure title    # solo-render each part (after changing notes or instruments)
python analyze.py title            # part levels and masking per 4 bars; --pitch checks tuning
python compose.py render title     # solve the mix, write the .mmp, render, master, verify
python make_readme.py              # refresh this file
```

`russia.py` holds the Russian helpers and the newer pieces. Leave the name out to do all fifteen; several groups can run side by side. Python 3.13 with numpy, ffmpeg in `C:\\ffmpeg\\bin`. Working WAVs go to
`%TEMP%\\white-nights-music`, or to `WN_TMP` if set. `levels.json` stores the solo measurements that set the
track volumes. A project edited by hand in LMMS is overwritten by the next `render`.

## Licences

- **Instruments:** all from GeneralUser GS 2.0.3 by S. Christian Collins. Its licence allows any use, private or
  commercial. The author notes that he cannot trace the origin of every sample in the bank.
- **Effects:** plugins bundled with LMMS (Calf Reverb, Butterworth filters).
- **Not used:** ArabTurk, m3, MFA packs or any quoted melody.
""")
