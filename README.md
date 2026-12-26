# White Nights

A visual novel of Dostoevsky's *White Nights*, complete, in English and Arabic. The English is the whole book, word for word, with no choices.

**Play it:** https://cnblackxp.github.io/white-nights/

**To run it on your computer:** double-click `start.bat` (needs Node.js), or run `node tools/serve.js` and open http://localhost:8123. The first load needs the internet for the 3D library and fonts.

| Where | What |
|---|---|
| `game/*.rpy` | The story and all the direction, one file per chapter (`script.rpy` is the First Night) |
| `game/tl/arabic.rpy` | The Arabic text |
| `game/audio/` | The finished music loops |
| `music/` | LMMS projects and the program that writes them |
| `book/` | The source text, as PDF and plain text |
| `docs/SCRIPTING.md` | How to write scenes |
| `docs/ENGINE-CHANGES.md` | What changed in the engine, for other games built on it |
| `js/` | Player, stage, painted sets, characters, script language |

English text: Constance Garnett, 1918 (public domain in the United States). Arabic text: a machine translation made for this game, not yet reviewed by a human translator.
