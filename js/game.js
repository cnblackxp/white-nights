/* game.js: what the player engine (main.js) needs to know about White Nights.
 * main.js, stage.js, rpy.js, audio.js and turnaround.js hold no story content, so another book can use them unchanged. */
window.GAME = {
  key: 'wn', // prefix for saves and preferences in the browser
  title: 'White Nights',
  subtitle: 'A sentimental story from the diary of a dreamer',
  ending: 'The End',
  credit: 'Fyodor Dostoevsky, 1848. English text by Constance Garnett, 1918.',
  scripts: ['script', 'second_night', 'nastenkas_history', 'third_night', 'fourth_night', 'morning'], // game/*.rpy, read in this order
  tl: { ar: 'game/tl/arabic.rpy' },
  tunes: { title: 'A slow waltz: piano, then a Russian romance', lonely: 'A long, lonely folk song', houses: 'A clockwork waltz with accordion and domra', exodus: 'A walking song that gathers a choir', country: 'A shepherd’s tune and a round dance', canal: 'Low choir and a distant bell', danger: 'Urgent, trembling strings', together: 'Two melodies waltz together over a guitar', tomorrow: 'The romance, then bells at dawn',
    dreams: 'A fairy-tale waltz: violin, harp and celesta', grandmother: 'An old dance on balalaika and bayan', opera: 'A polonaise from the opera house', rain: 'Slow drops and a cello', romance: 'A romance for violin and guitar', farewell: 'A falling melody, then a quiet chorale' },
  sounds: { sob: '[a muffled sob]', bell: '[a bell strikes]', rain: '[rain]' },
  stage: narrow => ['scene canal night', 'dream .8', 'effect uproot .42', 'show dreamer gaze tender at 1.1 .75 facing 215', 'show girl stand tender at .1 .7 facing 150 look sky', 'camera at ' + (narrow ? '.15' : '-1.7') + ' 2 0 az 27 el -1 dist 7 fov 40 drift 1 cut', 'play music title'],
  sample: 'The sky was so starry, so bright that, looking at it, one could not help asking oneself whether ill-humoured and capricious people could live under such a sky.',
  font: ['17px "Old Standard TT"', 'ЧАЙ'],
  about: ['A visual novel of White Nights by Fyodor Dostoevsky, first published in 1848. All four nights and the morning are here, complete and unabridged, and nothing has been added to the text.',
    'The English text is Constance Garnett’s translation of 1918, which is in the public domain in the United States. The Arabic text is a machine translation made for this game and has not been reviewed by a human translator.',
    'Characters are drawn live by the turnaround engine; streets, skies and light are painted in code. The music was composed for this game in LMMS.'],
};
