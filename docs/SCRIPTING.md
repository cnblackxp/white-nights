# Writing scenes

The story lives in `game/*.rpy`, one file per chapter, read in the order given by `scripts` in `js/game.js`. The language follows Ren'Py: labels, `show`, `menu`, `jump`, `$ variables`. Save the file and reload the page to see a change. Saves survive edits to the script.

## Story

*White Nights* itself uses no menus. They are part of the language for other stories.

```renpy
define g = Character("The girl", color="#f9d251", actor="girl")
default met = False

label start:
    $ chapter = "First Night"           # starts a chapter: Chapters page, progress, word counts
    $ save_name = "A yellow hat"        # shown on save slots and on the Scenes page
    "Narration."
    g shy blush "A line, with a new expression first."
    menu:
        "What does he say?"
        "Madam!" if not met:
            $ met = True
            jump canal
        "Nothing":
            pass
    if met:
        "Again."
    call another_label
    pause 1.5
    return
```

Also: `elif`, `else`, `while`, `[variable]` inside text, and `pause` alone (waits for a click).

## Stage

Distances are in metres. x runs left to right, z runs towards the viewer, and 0 is the canal railing.

| Statement | Meaning |
|---|---|
| `scene canal night with fade` | Clears the stage and changes the set. Sets with their light: `canal` (`day night lonely dawn dusk rain`), `street` (`day lonely rain`), `room` (`room dark dawn eve grey old`), `country heat`, `parlor` (`room dark eve grey`), `stairs` (`room dark`), `lodging dark`, `opera dark`, `palace south`, `garden` (`dusk lonely storm`), `opposite` (`day rain`), `visions night` |
| `show girl shy smile at 1 1.5 facing left look dreamer` | Pose, expression, place, direction (a word, an angle or another actor) and gaze |
| `hide girl` | Takes an actor off |
| `show girl sit` / `rise` | Sits down (on the bench, a chair) or gets up |
| `move girl to 7 1.6 hurry 2.6` | Walk to a place: gait, then metres per second |
| `move dreamer girl along -.6` | Keep walking. The embankment never ends |
| `camera girl az 30 el 2 dist 2.2 y 1.3 fov 32 glide 4` | Orbit an actor, `both`, or `at X Y Z`. `az` turns round them, `el` is height, `cut` jumps there |
| `dream .8 6` | 0 is plain Petersburg. 1 is his imagination: houses lean, stars swell, sparks rise. The second number is seconds |
| `effect greet pink` (or `storey b burnt architect all`) / `yellow` / `uproot` / `exodus` / `chairs` / `shake` | Houses bow, paint runs, houses float, carts pass, chairs lift, the camera shakes. `off` ends one |
| `effect rain` | Rain, seen and heard; inside a room it stays behind the glass |
| `effect threads` / `bigweb` / `vision` / `kitten` / `cloud` / `moon` / `age` | Golden threads, a great web, pictures of a dream, the kitten under the chair, a cloud over the moon, the house growing old |
| `play music lonely`, `stop music`, `play sound sob` | Music loops from `game/audio`; sounds are `sob` and `bell` |
| `with dissolve`, `with fade`, `with flash` | Transitions, at the end of `scene`, `show`, `hide` or `camera` |

Extra words for `show`: `tears notears blush noblush raised lowered`, `arm dreamer` (take an arm), `hold dreamer` (take a hand), `letgo`, `wear hat top`.

Actors: `dreamer girl oldman drunk matrona lady gent` (`js/cast.js`, which also holds the poses).

## Translations

`game/tl/arabic.rpy` pairs every English line (`old`) with its Arabic (`new`). `node tools/strings.js` lists lines with no translation.

## Checks

- `node tools/test.js` tests the language, then walks every choice and makes sure every line can be reached.
- `node tools/compare.js` checks that the lines, read in order, are the 1918 book exactly, and that the story has no choices.
- `node tools/compare.js` checks that the lines are the 1918 book, letter for letter.
- `node tools/pdf.js` makes the English and Arabic PDFs in `book/`.
