# WHITE NIGHTS: First Night, and the cast of the whole book
#
# Text: the complete chapter in Constance Garnett's 1918 translation of Dostoevsky (public domain).
# The lines below, read in order, are the book word for word: nothing added, nothing left out.
# node tools/compare.js  checks this against book/first-night-garnett-1918.txt.
# The language is explained in docs/SCRIPTING.md.

define d = Character("The Dreamer", color="#a9c8f0", actor="dreamer")
define g = Character("The girl", color="#f9d251", actor="girl")
define n = Character("Nastenka", color="#f9d251", actor="girl")
define nl = Character("Nastenka", color="#f9d251", actor="lodger")   # she tells the story, the lodger acts it
define ng = Character("Nastenka", color="#f9d251", actor="granny")
define df = Character("The Dreamer", color="#a9c8f0", actor="friend")
define l = Character("Nastenka", color="#f9d251")                     # her letter
define m = Character("Matrona", color="#e0b49a", actor="matrona")

default save_name = "First Night"
default chapter = ""

label start:

    $ chapter = "First Night"
    $ save_name = "It was a wonderful night"
    scene canal night with fade
    play music title
    dream .55
    show dreamer gaze tender at -9 1.5 facing 200
    camera at -9 2.1 1 az 42 el -4 dist 7.5 fov 40 drift 1 cut
    pause .8

    "It was a wonderful night, such a night as is only possible when we are young, dear reader."
    camera dreamer az 28 el -6 dist 4 y 1.7 fov 38 glide 5
    "The sky was so starry, so bright that, looking at it, one could not help asking oneself whether ill-humoured and capricious people could live under such a sky."
    show dreamer tender stand facing 20 look camera
    "That is a youthful question too, dear reader, very youthful, but may the Lord put it more frequently into your heart! . . ."

label lonely_day:

    $ save_name = "A strange despondency"
    scene canal day with fade
    play music lonely
    show dreamer dejected sad at 3 1.5 facing left wear hat top
    move dreamer along -.75 dejected
    camera dreamer az 24 el 5 dist 5.6 fov 34 y 1.05 cut

    "Speaking of capricious and ill-humoured people, I cannot help recalling my moral condition all that day."
    "From early morning I had been oppressed by a strange despondency. It suddenly seemed to me that I was lonely, that everyone was forsaking me and going away from me."
    camera dreamer az -32 el 3 dist 3.4 y 1.35 glide 5
    "Of course, anyone is entitled to ask who \"everyone\" was. For though I had been living almost eight years in Petersburg I had hardly an acquaintance."
    move dreamer stop
    show dreamer open worry look camera
    "But what did I want with acquaintances? I was acquainted with all Petersburg as it was;"
    show dreamer slump sad look down
    camera dreamer az -18 el 7 dist 8 y 1.6 glide 6
    "that was why I felt as though they were all deserting me when all Petersburg packed up and went to its summer villa."

    show gent stroll calm at -5.5 2.6 facing right
    show lady ladywalk smile at -6.2 2.6 facing right
    move gent lady along .9
    show dreamer stand worry look down
    camera dreamer az -26 el 3 dist 5 y 1.3 glide 4
    "I felt afraid of being left alone, and for three whole days I wandered about the town in profound dejection, not knowing what to do with myself."
    show dreamer stand sad look gent facing gent
    camera at -1 1.3 2 az 26 el 4 dist 6.5 glide 5
    "Whether I walked in the Nevsky, went to the Gardens or sauntered on the embankment, there was not one face of those I had been accustomed to meet at the same time and place all the year."
    show dreamer heart tender look camera
    camera dreamer az 12 el 2 dist 3.4 y 1.4 glide 5
    "They, of course, do not know me, but I know them. I know them intimately, I have almost made a study of their faces, and am delighted when they are gay, and downcast when they are under a cloud."

label old_man:

    $ save_name = "One old man"
    scene canal day with dissolve
    show dreamer stand neutral at 3 1.3 facing left wear hat top
    show oldman stand calm at -3.2 1.9 facing right
    move dreamer to .8 1.3 stroll .95
    move oldman to -.9 1.9 stroll .85
    camera at 0 1.15 1.6 az 6 el 4 dist 6 cut

    "I have almost struck up a friendship with one old man whom I meet every blessed day, at the same hour in Fontanka."
    show dreamer facing oldman look oldman
    show oldman gesture facing dreamer look aside
    camera at -.4 1.3 1.6 az 30 el 3 dist 3.6 glide 4
    "Such a grave pensive countenance; he is always whispering to himself and brandishing his left arm, while in his right hand he holds a long gnarled stick with a gold knob."
    show oldman stand calm look dreamer
    show dreamer tender
    "He even notices me and takes a warm interest in me."
    show oldman stand sad look sky
    "If I happen not to be at a certain time in the same spot in Fontanka, I am certain he feels disappointed."
    show oldman bow smile look dreamer
    show dreamer bow smile
    "That is how it is that we almost bow to each other, especially when we are both in good humour."
    show oldman tip smile
    show dreamer tip surprised
    camera at 0 1.4 1.6 az 8 el 2 dist 3 glide 2
    "The other day when we had not seen each other for two days and met on the third, we were actually touching our hats,"
    show oldman stand neutral look aside
    show dreamer stand shy blush look aside
    "but, realising in time, dropped our hands and passed each other with a look of interest."

label houses:

    $ save_name = "I know the houses too"
    scene street day with fade
    play music houses
    dream .5
    show dreamer stand tender at -5 1 facing right wear hat top
    move dreamer to 0 1 lightstep 1.3
    camera at 2 3.3 -3 az -18 el 3 dist 24.4 fov 40 drift 1 cut

    "I know the houses too. As I walk along they seem to run forward in the streets to look out at me from every window, and almost to say:"
    effect greet all
    show dreamer joy joy
    "\"Good-morning! How do you do?"
    effect greet off
    show dreamer stand smile

    camera at -14.5 2.7 -5 az 22 el 0 dist 19 fov 40 glide 3
    move dreamer to -14 -.6 lightstep 3.4
    effect greet storey
    "I am quite well, thank God, and I am to have a new storey in May,\""
    camera at -28 2.7 -5 az 14 el 0 dist 19 fov 40 glide 3
    move dreamer to -27 -.6 lightstep 3.4
    effect greet b
    "or, \"How are you? I am being redecorated tomorrow\";"
    camera at 5.5 2.7 -5 az -20 el 0 dist 18 fov 40 cut with dissolve
    show dreamer surprise worry at 4 -.6 facing canal
    effect greet burnt
    "or, \"I was almost burnt down and had such a fright,\" and so on."
    show dreamer stand smile facing right
    move dreamer to 12 -.6 lightstep 2.4
    effect greet all
    camera at 14 3.3 -4 az 10 el 2 dist 23 fov 40 glide 4
    "I have my favourites among them, some are dear friends;"
    effect greet architect
    show dreamer heart worry facing canal
    camera at 16 2.5 -5 az 18 el 0 dist 18 fov 40 glide 3
    "one of them intends to be treated by an architect this summer. I shall go every day on purpose to see that the operation is not a failure. God forbid!"
    effect greet off

label pink_house:

    $ save_name = "A very pretty little house"
    scene street day with dissolve
    dream .45
    show dreamer stand tender at 33 .4 facing 160 wear hat top
    camera at 37 1.6 -5 az -16 el 1 dist 15.9 fov 38 drift 1 cut

    "But I shall never forget an incident with a very pretty little house of a light pink colour."
    effect greet pink
    show dreamer heart joy facing 160
    "It was such a charming little brick house, it looked so hospitably at me, and so proudly at its ungainly neighbours, that my heart rejoiced whenever I happened to pass it."
    effect greet off
    dream .1
    show dreamer stand neutral
    camera at 37.4 2.9 -6 az 12 el 1 dist 13.3 fov 38 glide 4
    "Suddenly last week I walked along the street, and when I looked at my friend I heard a plaintive,"
    effect yellow
    show dreamer surprise fright
    "\"They are painting me yellow!\""
    show dreamer plead cry
    camera dreamer az 20 el 1 dist 3.4 y 1.4 fov 34 glide 3
    "The villains! The barbarians! They had spared nothing, neither columns, nor cornices, and my poor little friend was as yellow as a canary. It almost made me bilious."
    show dreamer slump sad facing left
    camera at 36 1.3 -4 az -24 el 4 dist 15.9 fov 40 glide 6
    "And to this day I have not had the courage to visit my poor disfigured friend, painted the colour of the Celestial Empire."
    show dreamer stand tender look camera
    "So now you understand, reader, in what sense I am acquainted with all Petersburg."

label room:

    $ save_name = "A spider's web"
    scene room room with fade
    play music lonely
    dream .15
    show dreamer think dull at .1 -.1 facing 20
    camera at 0 1.55 -.8 az -10 el 4 dist 4.9 fov 44 drift 1 cut

    "I have mentioned already that I had felt worried for three whole days before I guessed the cause of my uneasiness."
    show dreamer slump sad look down
    "And I felt ill at ease in the street—this one had gone and that one had gone, and what had become of the other?—and at home I did not feel like myself either."
    show dreamer think dull look none
    "For two evenings I was puzzling my brains to think what was amiss in my corner; why I felt so uncomfortable in it."
    show dreamer gaze worry facing -140
    camera at -2.1 2.9 -1.6 az 16 el -9 dist 3.9 fov 48 glide 4
    "And in perplexity I scanned my grimy green walls, my ceiling covered with a spider's web, the growth of which Matrona has so successfully encouraged."
    effect chairs
    dream .9
    show dreamer open surprised facing 30
    camera at 0 1.5 -.9 az 6 el 6 dist 4.8 fov 48 glide 4
    "I looked over all my furniture, examined every chair, wondering whether the trouble lay there"
    "(for if one chair is not standing in the same position as it stood the day before, I am not myself)."
    show dreamer stand sad facing 175 look none
    camera at .1 1.6 -1 az 8 el 3 dist 3.6 fov 42 glide 4
    "I looked at the window, but it was all in vain. . . I was not a bit the better for it!"
    effect chairs off
    dream .1
    show dreamer stand worry facing right
    show matrona stolid dull at 3.1 .3 facing left
    move matrona to 1.35 .3 stroll 1
    camera at .6 1.3 0 az 4 el 3 dist 4 fov 40 glide 3
    "I even bethought me to send for Matrona,"
    show dreamer scold earnest look matrona facing matrona
    show matrona stolid dull look dreamer facing dreamer
    "and was giving her some fatherly admonitions in regard to the spider's web and sluttishness in general;"
    show dreamer stand shy
    camera matrona az -32 el 1 dist 2.3 y 1.35 fov 34 glide 2
    "but she simply stared at me in amazement"
    move matrona to 3.6 .5 stroll 1.1
    camera at .2 1.6 -.6 az -8 el 5 dist 4.9 fov 46 glide 4
    "and went away without saying a word, so that the spider's web is comfortably hanging in its place to this day."

label exodus:

    $ save_name = "Going off to the summer villa"
    scene canal day with fade
    play music exodus
    effect exodus
    dream .4
    show dreamer stand worry at 0 1.5 facing street wear hat top
    show lady ladywalk smile at -5 2.5 facing right
    show gent stroll smile at -5.7 2.5 facing right
    move lady gent along 1
    camera at 0 1.7 2 az 158 el 6 dist 5.2 fov 42 drift 1 cut

    "I only at last this morning realised what was wrong. Aie! Why, they are giving me the slip and making off to their summer villas!"
    "Forgive the triviality of the expression, but I am in no mood for fine language. . . for everything that had been in Petersburg had gone or was going away for the holidays,"
    "for every respectable gentleman of dignified appearance who took a cab was at once transformed, in my eyes, into a respectable head of a household who after his daily duties were over, was making his way to the bosom of his family, to the summer villa;"
    hide lady gent
    show dreamer think dull facing canal
    camera at 0 -0.1 -3 az 8 el 5 dist 10.6 fov 40 glide 4
    "for all the passers-by had now quite a peculiar air which seemed to say to every one they met:"
    "\"We are only here for the moment, gentlemen, and in another two hours we shall be going off to the summer villa.\""
    show dreamer gaze tender facing street
    camera at -4 3.4 9 az 184 el -2 dist 8 fov 40 cut with dissolve
    "If a window opened after delicate fingers, white as snow, had tapped upon the pane, and the head of a pretty girl was thrust out, calling to a street-seller with pots of flowers—"
    "at once on the spot I fancied that those flowers were being bought not simply in order to enjoy the flowers and the spring in stuffy town lodgings, but because they would all be very soon moving into the country and could take the flowers with them."
    show dreamer think earnest at 0 1.5 facing street look none
    show gent stroll calm at -5 2.6 facing right
    show lady ladywalk smile at -5.8 2.6 facing right
    move gent lady along .9
    camera at 0 1.3 2.2 az 160 el 4 dist 5 fov 42 cut with dissolve
    "What is more, I made such progress in my new peculiar sort of investigation that I could distinguish correctly from the mere air of each in what summer villa he was living."
    show dreamer look gent
    "The inhabitants of Kamenny and Aptekarsky Islands or of the Peterhof Road were marked by the studied elegance of their manner, their fashionable summer suits, and the fine carriages in which they drove to town."
    "Visitors to Pargolovo and places further away impressed one at first sight by their reasonable and dignified air; the tripper to Krestovsky Island could be recognised by his look of irrepressible gaiety."
    hide gent lady
    show dreamer surprise surprised facing street
    camera at 0 1.5 3.4 az 190 el 5 dist 6 fov 48 glide 5
    "If I chanced to meet a long procession of waggoners walking lazily with the reins in their hands beside waggons loaded with regular mountains of furniture, tables, chairs, ottomans and sofas and domestic utensils of all sorts,"
    "frequently with a decrepit cook sitting on the top of it all, guarding her master's property as though it were the apple of her eye;"
    show dreamer stand worry facing canal
    camera at 0 1.7 -6 az -12 el 4 dist 12 fov 42 glide 4
    "or if I saw boats heavily loaded with household goods crawling along the Neva or Fontanka to the Black River or the Islands—the waggons and the boats were multiplied tenfold, a hundredfold, in my eyes."
    effect uproot
    dream 1 5
    show dreamer gaze fright
    camera at 0 2.2 -8 az 14 el 1 dist 15 fov 48 glide 5
    "I fancied that everything was astir and moving, everything was going in regular caravans to the summer villas. It seemed as though Petersburg threatened to become a wilderness,"
    show dreamer slump sad look down facing 20
    camera dreamer az -14 el 9 dist 6 y 1.2 fov 40 glide 5
    "so that at last I felt ashamed, mortified and sad that I had nowhere to go for the holidays and no reason to go away."
    show dreamer offerhand earnest
    "I was ready to go away with every waggon, to drive off with every gentleman of respectable appearance who took a cab;"
    effect exodus off
    dream 0
    show dreamer slump cry
    camera dreamer az 24 el 10 dist 7.6 y 1.5 fov 46 glide 7
    "but no one—absolutely no one—invited me; it seemed they had forgotten me, as though really I were a stranger to them!"

label country:

    $ save_name = "The city gates"
    scene country heat with fade
    play music country
    dream .5
    show dreamer stand surprised at 9 .3 facing left wear hat top
    move dreamer along -1.05 stroll
    camera dreamer az 26 el 5 dist 6 y 1.3 fov 40 cut

    "I took long walks, succeeding, as I usually did, in quite forgetting where I was, when I suddenly found myself at the city gates."
    show dreamer joy
    move dreamer along -1.25 lightstep
    camera dreamer az -22 el 3 dist 4 y 1.35 glide 5
    "Instantly I felt lighthearted, and I passed the barrier and walked between cultivated fields and meadows, unconscious of fatigue, and feeling only all over as though a burden were falling off my soul."
    move dreamer stop
    show gent stroll smile at -14 .9 facing right look dreamer
    show lady ladywalk smile at -14.6 1.4 facing right look dreamer
    show dreamer stand joy at -9 .1 facing -30
    move gent to -10.4 1.1 stroll 1.1
    move lady to -11.1 1.6 stroll 1.1
    camera at -9.8 1.4 .6 az 12 el 3 dist 4.6 fov 38 cut with dissolve
    "All the passers-by gave me such friendly looks that they seemed almost greeting me, they all seemed so pleased at something. They were all smoking cigars, every one of them."
    hide gent lady
    dream .85
    show dreamer joy joy facing 150
    camera at -9 1.9 -1 az -6 el 0 dist 6.5 fov 42 glide 6
    "And I felt pleased as I never had before. It was as though I had suddenly found myself in Italy—so strong was the effect of nature upon a half-sick townsman like me, almost stifling between city walls."
    show dreamer stand tender facing 10 look sky
    camera dreamer az 34 el 2 dist 3.2 y 1.45 fov 36 glide 6
    "There is something inexpressibly touching in nature round Petersburg, when at the approach of spring she puts forth all her might, all the powers bestowed on her by Heaven,"
    "when she breaks into leaf, decks herself out and spangles herself with flowers. . . ."
    show dreamer heart tender
    "Somehow I cannot help being reminded of a frail, consumptive girl, at whom one sometimes looks with compassion, sometimes with sympathetic love, whom sometimes one simply does not notice;"
    "though suddenly in one instant she becomes, as though by chance, inexplicably lovely and exquisite,"
    dream 1
    show dreamer heart surprised look sky
    camera dreamer az 20 el 1 dist 2.8 y 1.5 fov 36 glide 5
    "and, impressed and intoxicated, one cannot help asking oneself what power made those sad, pensive eyes flash with such fire?"
    "What summoned the blood to those pale, wan cheeks? What bathed with passion those soft features? What set that bosom heaving?"
    show dreamer joy joy
    camera at -9 1.9 -1 az 8 el 0 dist 6 fov 42 glide 6
    "What so suddenly called strength, life and beauty into the poor girl's face, making it gleam with such a smile, kindle with such bright, sparkling laughter?"
    show dreamer stand worry look aside
    dream .4
    "You look round, you seek for some one, you conjecture. . . ."
    show dreamer slump sad look down
    "But the moment passes, and next day you meet, maybe, the same pensive and preoccupied look as before, the same pale face, the same meek and timid movements, and even signs of remorse, traces of a mortal anguish and regret for the fleeting distraction. . . ."
    show dreamer stand sad look down
    camera at -9 2.2 -2 az 0 el 4 dist 11 fov 42 glide 8
    dream .3
    "And you grieve that the momentary beauty has faded so soon never to return, that it flashed upon you so treacherously, so vainly, grieve because you had not even time to love her. . . ."

label canal_night:

    $ save_name = "The canal embankment"
    scene canal lonely with fade
    play music canal
    dream .2
    show dreamer stand tender at 12 1.6 facing left wear stick plain
    move dreamer along -.95 lightstep
    camera dreamer az 34 el 3 dist 6 y 1.3 fov 38 cut

    "And yet my night was better than my day! This was how it happened."
    "I came back to the town very late, and it had struck ten as I was going towards my lodgings. My way lay along the canal embankment, where at that hour you never meet a soul. It is true that I live in a very remote part of the town."
    show dreamer smile
    camera dreamer az -24 el 1 dist 3.4 y 1.45 glide 5
    "I walked along singing, for when I am happy I am always humming to myself like every happy man who has no friend or acquaintance with whom to share his joy."
    "Suddenly I had a most unexpected adventure."

label the_girl:

    $ save_name = "A very charming yellow hat"
    scene canal lonely with dissolve
    play music canal
    show girl rail sad at 0 .52 facing canal
    show dreamer stand surprised at 5.5 1.7 facing left look girl wear stick plain
    camera girl az 48 el 2 dist 4.4 y 1.2 sx .5 fov 36 cut

    "Leaning on the canal railing stood a woman with her elbows on the rail; she was apparently looking with great attention at the muddy water of the canal."
    camera girl az -140 el 5 dist 2.7 y 1.25 fov 34 glide .2 cut with dissolve
    "She was wearing a very charming yellow hat and a jaunty little black mantle."
    camera girl az 40 el 3 dist 5 y 1.2 sx .8 fov 36 cut with dissolve
    move dreamer to -1.7 1.9 stroll .95
    d "\"She's a girl, and I am sure she is dark,\" I thought."
    "She did not seem to hear my footsteps, and did not even stir when I passed by with bated breath and loudly throbbing heart."
    show dreamer stand worry facing left
    camera dreamer az -30 el 1 dist 2.9 y 1.45 fov 34 glide 2
    d "\"Strange,\" I thought; \"she must be deeply absorbed in something,\""
    show girl sob cry tears
    show dreamer surprise fright
    play sound sob
    pause .7
    "and all at once I stopped as though petrified. I heard a muffled sob."
    camera girl az -128 el 4 dist 2.3 y 1.3 fov 34 cut with dissolve
    "Yes! I was not mistaken, the girl was crying, and a minute later I heard sob after sob. Good Heavens! My heart sank."
    camera both az 22 el 3 dist 4.4 y 1.2 fov 36 cut with dissolve
    show dreamer heart worry facing girl
    "And timid as I was with women, yet this was such a moment! . . . I turned, took a step towards her,"
    move dreamer to -1.25 1.5 stroll .6

    show dreamer offerhand earnest
    "and should certainly have pronounced the word \"Madam!\" if I had not known that that exclamation has been uttered a thousand times in every Russian society novel."
    show dreamer stand shy blush
    "It was only that reflection stopped me."
    show dreamer think worry noblush
    "But while I was seeking for a word,"

label pursuit:

    $ save_name = "The excellent knotted stick"
    show girl surprise fright notears facing dreamer look dreamer
    camera girl az -30 el 1 dist 2.6 y 1.3 fov 34 cut
    "the girl came to herself, looked round, started, cast down her eyes"
    show girl shy worry look down
    move girl to 7 1.6 hurry 2.6
    camera at 3 1.2 1.6 az 14 el 5 dist 7 fov 40 glide 2
    "and slipped by me along the embankment."
    show dreamer stand worry facing right
    move girl to 13 6.6 hurry 2.4
    move dreamer to 6 2.4 stroll 1.5
    camera at 9 1.3 3.6 az 158 el 6 dist 8 fov 44 cut with dissolve
    "I at once followed her; but she, divining this, left the embankment, crossed the road and walked along the pavement."
    show dreamer heart worry facing girl look girl
    camera dreamer az -36 el 1 dist 2.7 y 1.45 fov 34 cut with dissolve
    "I dared not cross the street after her. My heart was fluttering like a captured bird. All at once a chance came to my aid."
    play music danger
    show drunk stagger drunk at 9 8.6 facing right
    show girl ladywalk fright at 14 7.6 facing right
    move girl to 18 7.6 ladywalk .7
    move drunk to 11 8.2 stagger .6
    camera at 13 1.3 7 az 162 el 4 dist 7 fov 40 cut with dissolve
    "Along the same side of the pavement there suddenly came into sight, not far from the girl, a gentleman in evening dress, of dignified years, though by no means of dignified carriage; he was staggering and cautiously leaning against the wall."
    "The girl flew straight as an arrow, with the timid haste one sees in all girls who do not want any one to volunteer to accompany them home at night, and no doubt the staggering gentleman would not have pursued her, if my good luck had not prompted him."
    show drunk drunk look girl
    move drunk to 17.4 7.8 lurch 3.5
    move girl to 19 7.5 hurry 2.4
    camera at 17 1.3 7.4 az 140 el 3 dist 5.6 fov 42 glide 2
    "Suddenly, without a word to any one, the gentleman set off and flew full speed in pursuit of my unknown lady."
    show girl surprise fright facing drunk
    show drunk offerhand drunk facing girl
    effect shake
    camera girl az 205 el 1 dist 2.7 y 1.3 fov 36 cut
    "She was racing like the wind, but the staggering gentleman was overtaking—overtook her. The girl uttered a shriek, and. . ."
    show dreamer strike fierce raised wear stick plain at 15.4 6.4 facing drunk look drunk
    move dreamer to 16.9 6.9 run 4.4
    show drunk surprise surprised facing dreamer look dreamer
    effect shake
    camera at 17.8 1.35 7.4 az 172 el 0 dist 4.4 fov 40 cut with flash
    "I bless my luck for the excellent knotted stick, which happened on that occasion to be in my right hand. In a flash I was on the other side of the street;"
    show dreamer strike fierce
    move drunk to 6 8.6 lurch 2.2
    camera at 16.8 1.3 7.2 az 150 el 3 dist 5.6 fov 42 glide 3
    "in a flash the obtrusive gentleman had taken in the position, had grasped the irresistible argument, fallen back without a word,"

    move dreamer to 17.6 7 stroll 1
    show dreamer stand smile lowered look girl facing girl
    show girl clasp worry look dreamer
    camera at 18.4 1.3 7.4 az 172 el 2 dist 4.6 fov 40 glide 3
    "and only when we were very far away protested against my action in rather vigorous language. But his words hardly reached us."

label arm_in_arm:

    $ save_name = "Give me your arm"
    scene canal night with fade
    play music together
    dream .25
    show dreamer offer tender at 0 1.45 facing left wear stick plain look girl
    show girl shy worry at -.75 2 facing dreamer look down
    camera both az 10 el 2 dist 3.3 y 1.3 fov 34 cut

    d "\"Give me your arm,\" I said to the girl. \"And he won't dare to annoy us further.\""
    show girl shy shy at .1 1.93 facing left look down arm dreamer
    move dreamer girl along -.62
    camera both az -60 el 2 dist 3.2 y 1.28 fov 34 glide 4
    "She took my arm without a word, still trembling with excitement and terror. Oh, obtrusive gentleman! How I blessed you at that moment!"
    show dreamer look girl shy
    "I stole a glance at her, she was very charming and dark—I had guessed right."
    show girl tears tender look down
    camera girl az -74 el 0 dist 1.9 y 1.38 fov 30 glide 4
    "On her black eyelashes there still glistened a tear—from her recent terror or her former grief—I don't know. But there was already a gleam of a smile on her lips."
    show girl notears blush shy look dreamer
    "She too stole a glance at me, faintly blushed and looked down."
    show girl look down
    camera both az -58 el 3 dist 3 y 1.32 fov 34 glide 4
    d earnest "\"There, you see; why did you drive me away? If I had been here, nothing would have happened. . .\""
    g worry look dreamer noblush "\"But I did not know you; I thought that you too. . .\""
    d tender "\"Why, do you know me now?\""
    g smile "\"A little! Here, for instance, why are you trembling?\""
    d shy blush look camera "\"Oh, you are right at the first guess!\" I answered, delighted that my girl had intelligence; that is never out of place in company with beauty."
    camera dreamer az -66 el 1 dist 2.2 y 1.45 fov 32 glide 4
    d earnest look girl "\"Yes, from the first glance you have guessed the sort of man you have to do with. Precisely; I am shy with women, I am agitated, I don't deny it, as much so as you were a minute ago when that gentleman alarmed you. I am in some alarm now."
    d tender "It's like a dream, and I never guessed even in my sleep that I should ever talk with any woman.\""
    camera both az -50 el 3 dist 3 y 1.3 fov 34 glide 4
    g surprised "\"What? Really?. . .\""
    d worry noblush "\"Yes; if my arm trembles, it is because it has never been held by a pretty little hand like yours. I am a complete stranger to women; that is, I have never been used to them. You see, I alone. . . I don't even know how to talk to them."
    d shy "Here, I don't know now whether I have not said something silly to you! Tell me frankly; I assure you beforehand that I am not quick to take offence?. . .\""
    camera girl az -74 el 1 dist 2.1 y 1.34 fov 31 glide 4
    g smile "\"No, nothing, nothing, quite the contrary. And if you insist on my speaking frankly, I will tell you that women like such timidity;"
    g shy blush look down "and if you want to know more, I like it too, and I won't drive you away till I get home.\""
    dream .6
    d joy blush "\"You will make me,\" I said, breathless with delight, \"lose my timidity, and then farewell to all my chances. . . .\""
    camera both az -62 el 3 dist 2.9 y 1.32 fov 34 glide 3
    g worry noblush look dreamer "\"Chances! What chances—of what? That's not so nice.\""
    d fright "\"I beg your pardon, I am sorry, it was a slip of the tongue; but how can you expect one at such a moment to have no desire. . . .\""
    g wink "\"To be liked, eh?\""

label confession:

    $ save_name = "With no one, with an ideal"
    dream .75
    camera both az -46 el 4 dist 4.2 y 1.4 fov 36 glide 6
    d earnest "\"Well, yes; but do, for goodness' sake, be kind. Think what I am! Here, I am twenty-six and I have never seen any one."
    d tender noblush "How can I speak well, tactfully, and to the point? It will seem better to you when I have told you everything openly. . . . I don't know how to be silent when my heart is speaking,"
    d sad "Well, never mind. . . . Believe me, not one, woman, never, never! No acquaintance of any sort!"
    camera dreamer az -66 el 0 dist 2.1 y 1.46 fov 31 glide 5
    d tender look sky "And I do nothing but dream every day that at last I shall meet someone. Oh, if only you knew how often I have been in love in that way. . .\""
    g surprised "\"How? With whom? . . .\""
    effect uproot .55
    dream 1 6
    camera both az -30 el 2 dist 5.4 y 1.9 fov 42 glide 7
    d joy look sky "\"Why, with no one, with an ideal, with the one I dream of in my sleep. I make up regular romances in my dreams. Ah you don't know me!"
    d laugh look girl "It's true, of course, I have met two or three women, but what sort of women were they? They were all landladies, that. . ."
    camera both az -58 el 2 dist 3 y 1.32 fov 34 glide 5
    d earnest "But I shall make you laugh if I tell you that I have several times thought of speaking, just simply speaking, to some aristocratic lady in the street, when she is alone, I need hardly say; speaking to her, of course, timidly, respectfully, passionately;"
    d worry "telling her that I am perishing in solitude, begging her not to send me away;"
    d plead worry "saying that I have no chance of making the acquaintance of any woman; impressing upon her that it is a positive duty for a woman not to repulse so timid a prayer from such a luckless man as me."
    d earnest "That, in fact, all I ask is, that she should say two or three sisterly words with sympathy, should not repulse me at first sight; should take me on trust and listen to what I say; should laugh at me if she likes, encourage me,"
    show girl laugh
    d sad "say two words to me, only two words, even though we never meet again afterwards! . . . But you are laughing; however, that is why I am telling you. . . .\""
    camera girl az -74 el 1 dist 2.1 y 1.34 fov 31 glide 4
    g tender "\"Don't be vexed; I am only laughing at your being your own enemy, and if you had tried you would have succeeded, perhaps, even though it had been in the street; the simpler the better. . . ."
    g smile "No kind-hearted woman, unless she were stupid or, still more, vexed about something at the moment, could bring herself to send you away without those two words which you ask for so timidly. . . ."
    g wink "But what am I saying? Of course she would take you for a madman. I was judging by myself; I know a good deal about other people's lives.\""
    camera both az -60 el 3 dist 3 y 1.32 fov 34 glide 4
    d joy blush "\"Oh, thank you,\" I cried; \"you don't know what you have done for me now!\""

label why_me:

    $ save_name = "On the other side"
    scene canal night with dissolve
    dream .5
    show dreamer stand tender at 15.4 1.55 facing left look girl wear stick plain
    show girl clasp tender at 14.5 1.7 facing dreamer look dreamer
    camera both az 5 el 2 dist 3 y 1.32 fov 34 cut
    g gesture smile "\"I am glad! I am glad! But tell me how did you find out that I was the sort of woman with whom. . . well, whom you think worthy. . . of attention and friendship. . . in fact, not a landlady as you say? What made you decide to come up to me?\""

    d surprised "\"What made me? . . ."
    d gesture worry "But you were alone; that gentleman was too insolent; it's night. You must admit that it was a duty. . . .\""
    g gesture earnest "\"No, no; I mean before, on the other side—you know you meant to come up to me.\""
    d shy fright "\"On the other side? Really I don't know how to answer; I am afraid to. . . ."

    show girl clasp neutral
    camera dreamer az -30 el 1 dist 2.1 y 1.46 fov 32 glide 4
    d heart tender "Do you know I have been happy today? I walked along singing; I went out into the country; I have never had such happy moments."
    d heart worry "You. . . perhaps it was my fancy. . . . Forgive me for referring to it; I fancied you were crying, and I. . . could not bear to hear it. . . it made my heart ache. . . ."
    show girl sad look down
    d plead earnest "Oh, my goodness! Surely I might be troubled about you? Surely there was no harm in feeling brotherly compassion for you. . . ."
    d shy worry look aside "I beg your pardon, I said compassion. . . . Well, in short, surely you would not be offended at my involuntary impulse to go up to you? . . .\""
    show dreamer look girl
    camera girl az 34 el 1 dist 2 y 1.33 fov 31 glide 4
    show girl tender hold dreamer look down
    g "\"Stop, that's enough, don't talk of it,\""
    "said the girl, looking down, and pressing my hand."
    show girl look dreamer
    g tender "\"It's my fault for having spoken of it; but I am glad I was not mistaken in you. . . ."
    show girl letgo clasp neutral look aside
    camera both az 9 el 3 dist 3.5 y 1.3 fov 34 glide 4
    g neutral "But here I am home; I must go down this turning, it's two steps from here. . . . Good-bye, thank you! . . .\""

label farewell:

    $ save_name = "Only two words"
    dream .15 3
    d offerhand fright "\"Surely. . . surely you don't mean. . . that we shall never see each other again? . . . Surely this is not to be the end?\""
    g giggle laugh look dreamer "\"You see,\" said the girl, laughing, \"at first you only wanted two words, and now. . . However, I won't say anything. . . perhaps we shall meet. . . .\""
    camera dreamer az -30 el 1 dist 2.2 y 1.45 fov 32 glide 3
    d plead earnest "\"I shall come here tomorrow,\" I said. \"Oh, forgive me, I am already making demands. . . .\""
    g clasp smile "\"Yes, you are not very patient. . . you are almost insisting.\""
    dream .8 6
    d plead earnest "\"Listen, listen!\" I interrupted her. \"Forgive me if I tell you something else. . . . I tell you what, I can't help coming here tomorrow, I am a dreamer; I have so little real life that I look upon such moments as this now, as so rare, that I cannot help going over such moments again in my dreams."
    d heart tender "I shall be dreaming of you all night, a whole week, a whole year."
    camera both az -12 el 2 dist 3.6 y 1.4 fov 36 glide 6
    d gesture tender "I shall certainly come here tomorrow, just here to this place, just at the same hour, and I shall be happy remembering today. This place is dear to me already. I have already two or three such places in Petersburg."
    show girl sad look down
    d heart tender "I once shed tears over memories. . . like you. . . . Who knows, perhaps you were weeping ten minutes ago over some memory. . . ."
    d shy worry "But, forgive me, I have forgotten myself again; perhaps you have once been particularly happy here. . . .\""
    camera girl az 34 el 1 dist 2.2 y 1.33 fov 32 glide 4
    g clasp neutral look aside "\"Very good,\" said the girl, \"perhaps I will come here tomorrow, too, at ten o'clock. I see that I can't forbid you. . . ."
    g gesture earnest look dreamer "The fact is, I have to be here; don't imagine that I am making an appointment with you; I tell you beforehand that I have to be here on my own account."
    g clasp shy blush look down "But. . . well, I tell you straight out, I don't mind if you do come."

label compact:
    g clasp worry noblush look aside "To begin with, something unpleasant might happen as it did today, but never mind that. . . . In short, I should simply like to see you. . . to say two words to you."

    $ save_name = "A compact"
    camera both az 12 el 2 dist 3 y 1.32 fov 34 glide 4
    g gesture worry noblush look dreamer "Only, mind, you must not think the worse of me now! Don't think I make appointments so lightly. . . . I shouldn't make it except that. . . But let that be my secret! Only a compact beforehand. . .\""
    d gesture joy "\"A compact! Speak, tell me, tell me all beforehand; I agree to anything, I am ready for anything,\" I cried delighted. \"I answer for myself, I will be obedient, respectful. . . you know me. . . .\""
    g giggle laugh "\"It's just because I do know you that I ask you to come tomorrow,\" said the girl, laughing. \"I know you perfectly."
    camera girl az 34 el 0 dist 1.9 y 1.36 fov 30 glide 4
    g gesture earnest "But mind you will come on the condition, in the first place (only be good, do what I ask—you see, I speak frankly), you won't fall in love with me. . . . That's impossible, I assure you."
    show girl hold dreamer
    camera both az 4 el 1 dist 2.7 y 1.28 fov 33 glide 4
    g tender "I am ready for friendship; here's my hand. . . . But you mustn't fall in love with me, I beg you!\""
    d fierce blush "\"I swear,\" I cried, gripping her hand. . . ."
    g laugh "\"Hush, don't swear, I know you are ready to flare up like gunpowder. Don't think ill of me for saying so. If only you knew. . . ."
    show girl letgo clasp sad look down
    camera girl az 34 el 1 dist 2.1 y 1.33 fov 31 glide 5
    g clasp sad "I, too, have no one to whom I can say a word, whose advice I can ask. Of course, one does not look for an adviser in the street; but you are an exception."
    g tender look dreamer "I know you as though we had been friends for twenty years. . . . You won't deceive me, will you? . . .\""
    show dreamer noblush
    d heart earnest "\"You will see. . . the only thing is, I don't know how I am going to survive the next twenty-four hours.\""
    camera both az 8 el 2 dist 3.1 y 1.32 fov 34 glide 4
    g smile "\"Sleep soundly. Good-night, and remember that I have trusted you already."
    g gesture tender look dreamer "But you exclaimed so nicely just now, 'Surely one can't be held responsible for every feeling, even for brotherly sympathy!' Do you know, that was so nicely said, that the idea struck me at once, that I might confide in you?\""
    show dreamer clasp blush
    d plead earnest "\"For God's sake do; but about what? What is it?\""
    g wink "\"Wait till tomorrow. Meanwhile, let that be a secret. So much the better for you; it will give it a faint flavour of romance."
    g clasp smile "Perhaps I will tell you tomorrow, and perhaps not. . . . I will talk to you a little more beforehand; we will get to know each other better. . . .\""
    d joy blush "\"Oh yes, I will tell you all about myself tomorrow! But what has happened?"
    dream .9 6
    camera dreamer az -30 el 0 dist 2.2 y 1.47 fov 32 glide 5
    d gesture joy blush "It is as though a miracle had befallen me. . . . My God, where am I?"
    d plead tender "Come, tell me aren't you glad that you were not angry and did not drive me away at the first moment, as any other woman would have done?"
    d heart tender "In two minutes you have made me happy for ever. Yes, happy; who knows, perhaps, you have reconciled me with myself, solved my doubts! . . ."
    d gesture joy "Perhaps such moments come upon me. . . . But there I will tell you all about it tomorrow, you shall know everything, everything. . . .\""
    show dreamer clasp tender
    camera both az 2 el 2 dist 3.4 y 1.32 fov 34 glide 4
    g clasp tender "\"Very well, I consent; you shall begin. . .\""
    d tender "\"Agreed.\""
    g smile "\"Good-bye till tomorrow!\""
    move girl to 20.5 15 ladywalk 1.2
    show dreamer facing girl look girl
    camera at 17.6 1.35 5 az 196 el 5 dist 7.4 fov 42 glide 2.4
    d joy "\"Till tomorrow!\""

label dawn:

    $ save_name = "Tomorrow!"
    scene canal dawn with fade
    play music tomorrow
    dream 1
    effect uproot .7
    show dreamer stand tender at 4 1.5 facing left
    move dreamer along -.9 lightstep
    camera dreamer az 40 el 1 dist 7 y 1.8 fov 42 drift 1 cut

    "And we parted. I walked about all night; I could not make up my mind to go home."
    camera dreamer az -20 el -2 dist 3.4 y 1.55 fov 38 glide 6
    show dreamer joy
    "I was so happy. . . ."
    move dreamer stop
    show dreamer joy joy facing 25
    camera dreamer az 30 el -3 dist 8 y 2.4 fov 44 glide 6
    "Tomorrow!"
    pause 2.5
