# Engine changes

What changed in the shared engine (`js/main.js`, `stage.js`, `rpy.js`, `audio.js`, `turnaround.js`, `css/game.css`) while the whole of *White Nights* was staged, and the symptom each change cures. Newest first. Search the named function in the named file to port one change at a time.

## Glitches fixed

| Symptom | Cure | Where |
|---|---|---|
| Starting from the chapter or scene list shows an empty stage, or the wrong music | `VM.start(label)` calls `lead(to)`: it finds the last `scene` before the label, replays the stage commands and poses since then, the music, and simple `$ name = value` lines | `rpy.js` `start`, `lead` |
| Two people who walked together stand one behind the other afterwards, or keep walking on the spot | `at X Z` in `show` cancels a running `move … along` and its gait | `stage.js`, the `show` command |
| `gaze joy` spreads the arms: a word that is both a pose and an expression set both | Only the first such word in a line is the pose; later ones are expressions | `stage.js` `attrs` |
| Lamps, windows and other glows turn into a dot pattern when the camera passes close | Things drawn with additive light fade smoothly near the camera; only solid things use the dot pattern | `stage.js`, material shader |
| The top hat's crown is split by a hard vertical line | Its shade is a soft curved gradient | `turnaround.js`, hat crown |
| **Phone: tapping Start hides the menu and nothing happens** | `begin()` read `speechSynthesis` directly, which some phone and in-app browsers lack; it now asks for `window.speechSynthesis` | `main.js` `begin` |
| Phone: Start dies where sound is blocked | `boot` wraps `open` in a try; the game goes on silently | `audio.js` `boot`, `open` |
| Older phone browsers never show the menu | Stand-ins for `roundRect` and `getAnimations` | new `js/compat.js`, loaded first |
| iPhone: taps on the picture may not count | `#game` listens for clicks itself, and has `cursor:pointer` on touch screens | `main.js`, `game.css` |
| Music goes on when the phone is locked or the tab is hidden | `Sound.sleep(hidden)` | `audio.js`, `main.js` |
| Phone on its side: the top of the title menu cannot be reached | `safe center`, and a compact layout under 480px high | `game.css` |
| Phone: eight wrapping buttons, tabs that scroll away, text under a notch | One row (Back, Skip, Auto, Save, Menu), a Return that stays, 48px targets, safe areas on every side | `game.css` last block, `main.js` `quick`, `DO.menu` |
| Phone upright: sky shows under the floor or over the wall | `kit.apron(floor, n)` and `kit.above(wall)` carry a set on with mirrored copies that a wide screen never sees | `stage.js` kit, `sets.js`, `places.js` |
| Phone upright: people cut in half by the edge, or too small | `roomFor` steps back, turns away or comes closer. Only when the screen is taller than wide | `stage.js` `roomFor`, `camera` |
| The far arm's shoulder is painted over the chest (from *Tofaha*) | The upper arm goes behind the body and only the forearm in front; the stick comes along in the last pass | `turnaround.js` `draw`, `arm` |
| A hand raised to the face sticks its elbow out sideways (from *Tofaha*) | The elbow drops as the hand rises. A fourth number in a wrist entry of `HANDS` sets it by hand: 0 out (tipping a hat), 1 hanging (`sob` uses .8) | `turnaround.js` `reach`, `cast.js` |
| Background can show through at the hair parting (from *Tofaha*) | A crown is painted behind the front hair | `turnaround.js` `draw` |
| An outstretched arm can be cut at a straight edge (from *Tofaha*) | The drawing area is 300 units each side, not 245 | `stage.js` `Actor.draw` |
| A sideways camera offset can push people out of a phone's picture (from *Tofaha*) | `sx` shrinks as the screen narrows | `stage.js`, `SX` |
| Seen from below, the front of a hat's brim vanishes | From that side the brim is painted after the crown | `turnaround.js` `hat` |
| People and objects pop in and out | A small dissolve is made automatically when a line shows, hides or moves something without its own transition | `stage.js` `keep`, `beat`; `main.js` `capture` |
| Rolling back or loading jumps hard between two pictures | The old picture is kept and dissolved | `stage.js` `restore` |
| Motion is stiffer or looser at other frame rates | Smoothing uses elapsed time, not frames | `stage.js`, `turnaround.js` |
| The moon turns into a leaning egg when the world bends | It faces the camera and ignores the `dream` bend | `sets.js`, moon material |
| Feet sink into or float over raised floors | A set can give its floor height | `stage.js`, `floor` in a set |

## New abilities

- **Sitting:** `sit` / `rise` in `show`, with a seated pose and head height; objects can be held in the hand. `stage.js`, `turnaround.js`.
- **Rain you can hear:** `effect rain` also starts a rain sound, sharp outdoors and dull behind glass; wind follows the set. `Stage.hooks.place(set, rain)` is called each frame and `Sound.place` acts only on a change. `INDOORS` in `audio.js` names the indoor sets.
- **Wreath and eye mask** as clothing. `turnaround.js`.
- **Sets and effects live outside the engine:** `Stage.sets(kit => ({…}))` and `Stage.effects(kit => ({…}))`. No story names remain in the engine files; they are in `js/game.js` (`window.GAME`).
- **Several script files:** `GAME.scripts` is read in order as one story, and an error message names the file.
- **Chapters page** from the main menu, with words, reading time and how much is read. A chapter starts where the script says `$ chapter = "…"`.
- **Progress line** while reading (can be switched off), a percentage on every save slot, and reading times in About worked out from the script itself. Speeds are in `PACE` in `main.js` (English 180 to 250 words a minute, Arabic 130 to 180).

## Staging lessons

- `az` above 0 puts the camera on the right of its target. To see the face of someone facing left, use a negative `az`; facing right, a positive one.
- After a walk, place people with `at` and a dissolve rather than trusting where the walk ended.
- Keep hats, sticks and other props the same through a whole scene, and set them again after each `scene`.
- `tools/compare.js` checks the script against the book letter for letter; `tools/strings.js` lists untranslated text; `tools/pdf.js` makes a PDF from the game's own text.
