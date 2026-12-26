# The source text

- `White Nights - complete (Garnett 1918).pdf`: the complete original English text used in the game.
- `White Nights - complete (Arabic).pdf`: the Arabic text of the game, paragraph for paragraph.
- `*-garnett-1918.txt`: the same English text, one file per chapter.
- `White Nights - First Night (Garnett 1918).pdf`: the earlier PDF of the first chapter only.

The English is Constance Garnett's translation from *White Nights and Other Stories* (1918), transcribed by Wikisource. The Arabic is a machine translation made for this game from that English; no human translator has reviewed it yet.

`node tools/compare.js` checks that the game says exactly this text, letter for letter. `node tools/pdf.js` makes both PDFs again from the game's text.

## Two misprints put right

| Chapter | As transcribed | Here |
|---|---|---|
| Nastenka's History | `hr` | `her` |
| Fourth Night | `wth` | `with` |

Nothing else was changed.
