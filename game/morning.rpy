# WHITE NIGHTS: Morning
#
# Constance Garnett's 1918 translation, complete and word for word (public domain).
# node tools/compare.js  checks these lines against the book.


label morning:

    $ chapter = "Morning"
    $ save_name = "My night ended with the morning"
    scene canal rain with fade
    play music farewell
    play sound rain
    effect rain
    show dreamer dejected sad at 2 1.6 facing left look down
    move dreamer along -.45 dejected
    camera dreamer az 26 el 5 dist 6.4 y 1.5 fov 42 cut
    "My night ended with the morning. It was a wet day."
    scene room grey with dissolve
    effect rain
    show dreamer sit slump dull at 1.5 -1.05 facing -20 look down
    camera at .4 1.6 -1.2 az -8 el 4 dist 5 fov 44 drift 1 cut
    "The rain was falling and beating disconsolately upon my window pane; it was dark in the room and grey outside."
    camera dreamer az -16 el 2 dist 2.7 y 1.12 fov 37 glide 6
    show dreamer sit think dull
    "My head ached and I was giddy; fever was stealing over my limbs."
    show matrona stoop dull at .7 -.75 facing right look dreamer wear item letter
    camera at 1.1 1.25 -1 az -6 el 3 dist 3.4 fov 39 cut with dissolve
    m "\"There's a letter for you, sir; the postman brought it,\" Matrona said stooping over me."
    show dreamer rise surprise surprised at 1.75 -.75 facing left look matrona
    show matrona hold_out
    camera both az 6 el 3 dist 3.6 y 1.35 fov 39 cut with dissolve
    d "\"A letter? From whom?\" I cried, jumping from my chair."
    m "\"I don't know, sir, better look—maybe it is written there whom it is from.\""
    show matrona stolid dull wear item none
    show dreamer hold_out worry wear item letter look none
    camera dreamer az -20 el 1 dist 2.3 y 1.45 fov 34 cut with dissolve
    "I broke the seal. It was from her!"
    move matrona to -3.2 .4 stroll .8

label forgive_me:

    $ save_name = "Oh, forgive me, forgive me!"
    hide matrona
    show dreamer read worry
    dream .3
    l "\"Oh, forgive me, forgive me! I beg you on my knees to forgive me! I deceived you and myself. It was a dream, a mirage. . . ."
    l "My heart aches for you today; forgive me, forgive me!"
    scene canal night with dissolve
    dream .8
    show girl plead sad at 0 1.6 facing 10 look camera
    camera girl az 8 el 1 dist 3 y 1.36 fov 36 cut
    n "\"Don't blame me, for I have not changed to you in the least. I told you that I would love you, I love you now, I more than love you."
    n heart sad "Oh, my God! If only I could love you both at once! Oh, if only you were he!\""
    scene room grey with dissolve
    effect rain
    show dreamer heart cry wear item letter at 1.75 -.75 facing -25 look none
    camera dreamer az -14 el 1 dist 2.3 y 1.45 fov 34 cut
    "(\"Oh, if only he were you,\" echoed in my mind. I remembered your words, Nastenka!)"
    show dreamer read sad
    l "\"God knows what I would do for you now! I know that you are sad and dreary."
    l "I have wounded you, but you know when one loves, a wrong is soon forgotten. And you love me."
    scene canal night with dissolve
    play music romance
    dream .9
    show dreamer sit clasp tender at -2.95 1.12 facing 25 look girl
    show girl sit clasp tender at -2.25 1.12 facing -22 look dreamer
    camera both az 10 el 3 dist 4.4 y 1.1 fov 38 cut
    n "\"Thank you, yes, thank you for that love! For it will live in my memory like a sweet dream which lingers long after awakening;"
    camera both az -14 el 2 dist 3.2 y 1 fov 36 glide 7
    n sit heart tender "for I shall remember for ever that instant when you opened your heart to me like a brother and so generously accepted the gift of my shattered heart to care for it, nurse it, and heal it . . ."
    n "If you forgive me, the memory of you will be exalted by a feeling of everlasting gratitude which will never be effaced from my soul. . . ."
    n "I will treasure that memory: I will be true to it, I will not betray it, I will not betray my heart: it is too constant."
    show lodger stand calm at .9 1.7 facing left look girl
    show girl rise clasp tender at .2 1.65 facing right look lodger
    show dreamer sit stand sad look girl
    camera at -.8 1.3 1.5 az 6 el 3 dist 5.2 fov 40 cut with dissolve
    n "It returned so quickly yesterday to him to whom it has always belonged."
    scene parlor room with dissolve
    dream .6
    show granny sit knit closed at -.62 -.35 facing 20
    show lodger stand smile at 1.5 .1 facing left look dreamer
    show girl offerhand smile wear hat no wear mantle no at .9 .3 facing left look dreamer
    show dreamer bow smile at -.05 .3 facing right look girl
    camera at .3 1.3 0 az 4 el 3 dist 4.8 fov 41 cut
    n "\"We shall meet, you will come to us, you will not leave us, you will be for ever a friend, a brother to me."
    n hold dreamer tender "And when you see me you will give me your hand. . . . yes? You will give it to me, you have forgiven me, haven't you?"
    n "You love me as before?"
    n "\"Oh, love me, do not forsake me, because I love you so at this moment, because I am worthy of your love, because I will deserve it . . . my dear!"
    n letgo heart smile look lodger "Next week I am to be married to him. He has come back in love, he has never forgotten me, You will not be angry at my writing about him."
    n smile look dreamer "But I want to come and see you with him; you will like him, won't you?"
    scene room grey with fade
    play music farewell
    effect rain
    dream .2
    show dreamer read cry tears wear item letter at .1 -.9 facing 10 look none
    camera dreamer az -10 el 2 dist 3 y 1.4 fov 38 cut
    l "\"Forgive me, remember and love your"
    l "\"Nastenka.\""
    show dreamer sit sob cry wear item none at -.55 -1.55 facing 25 look down
    camera at -.4 1.1 -1.4 az 8 el 4 dist 3.4 fov 40 cut with dissolve
    "I read that letter over and over again for a long time; tears gushed to my eyes. At last it fell from my hands and I hid my face."

label the_cobwebs:

    $ save_name = "All the cobwebs off the ceiling"
    show matrona stolid dull at .62 -1.2 facing dreamer look dreamer
    camera at .1 1.3 -1.2 az -8 el 4 dist 4 fov 42 cut with dissolve
    m "\"Dearie! I say, dearie——\" Matrona began."
    d sit slump dull notears look matrona "\"What is it, Matrona?\""
    camera matrona az -34 el 2 dist 2.6 y 1.35 fov 36 glide 3
    m gesture calm "\"I have taken all the cobwebs off the ceiling; you can have a wedding or give a party.\""
    show matrona stolid dull
    "I looked at Matrona."
    camera matrona az -38 el 1 dist 2 y 1.36 fov 33 glide 5
    hide matrona
    show matronaold bent dull at .62 -1.2 facing dreamer look dreamer
    camera matronaold az -38 el 1 dist 2 y 1.22 fov 34 cut with dissolve
    "She was still a hearty, youngish, old woman, but I don't know why all at once I suddenly pictured her with lustreless eyes, a wrinkled face, bent, decrepit. . . ."

label my_room_grown_old:

    $ save_name = "My room grown old"
    scene room old with fade
    effect rain
    dream .5
    show matronaold bent dull at 1.1 -.1 facing -30 look none
    show dreamer sit slump worry at -.55 -1.55 facing 30 look matronaold
    camera at .2 1.7 -.9 az 6 el 4 dist 5 fov 45 cut
    "I don't know why I suddenly pictured my room grown old like Matrona. The walls and the floors looked discoloured, everything seemed dingy; the spiders' webs were thicker than ever."
    scene opposite day with dissolve
    effect rain
    camera at 0 .35 0 az -4 el 1 dist 3.1 fov 44 drift .4 cut
    "I don't know why, but when I looked out of the window it seemed to me that the house opposite had grown old and dingy too,"
    effect age
    "that the stucco on the columns was peeling off and crumbling, that the cornices were cracked and blackened, and that the walls, of a vivid deep yellow, were patchy."
    scene opposite rain with dissolve
    effect rain
    effect age
    camera at 0 .35 0 az 4 el 1 dist 3.1 fov 44 cut
    "Either the sunbeams suddenly peeping out from the clouds for a moment were hidden again behind a veil of rain, and everything had grown dingy again before my eyes;"
    scene room old with dissolve
    effect rain
    dream .6
    show dreamerold sit slump sad at 1.5 -1.05 facing -30 look down
    show matronaold bent dull at -.6 -.4 facing right look dreamerold
    camera at .3 1.6 -1 az -8 el 4 dist 5 fov 44 cut
    "or perhaps the whole vista of my future flashed before me so sad and forbidding, and I saw myself just as I was now,"
    camera dreamerold az -18 el 2 dist 2.8 y 1.12 fov 37 glide 6
    "fifteen years hence, older, in the same room, just as solitary, with the same Matrona grown no cleverer for those fifteen years."

label bear_you_a_grudge:

    $ save_name = "To imagine that I should bear you a grudge"
    scene room dawn with fade
    play music tomorrow
    dream .4
    show dreamer stand tender wear item letter at .1 -1.1 facing 10 look none
    camera dreamer az -14 el 1 dist 3.4 y 1.42 fov 38 cut
    "But to imagine that I should bear you a grudge, Nastenka!"
    camera dreamer az 12 el 0 dist 2.5 y 1.46 fov 35 glide 6
    show dreamer heart earnest wear item none
    "That I should cast a dark cloud over your serene, untroubled happiness; that by my bitter reproaches I should cause distress to your heart,"
    "should poison it with secret remorse and should force it to throb with anguish at the moment of bliss;"
    scene garden dusk with dissolve
    dream 1
    show girl clasp smile wear hat no wear mantle no wear flowers yes at .3 .6 facing left look lodger
    show lodger stand tender at -.35 .55 facing right look girl
    camera both az 8 el 1 dist 4 y 1.45 fov 38 cut
    "that I should crush a single one of those tender blossoms which you have twined in your dark tresses when you go with him to the altar. . . ."
    scene canal dawn with dissolve
    play music tomorrow
    dream 1
    effect uproot .6
    show dreamer gaze tender at 0 1.5 facing canal look none
    camera at 0 2.4 -3 az 10 el -2 dist 9.4 fov 46 drift 1 cut
    "Oh never never!, May your sky be clear, may your sweet smile be bright and untroubled, and may you be blessed for that moment of blissful happiness which you gave to another, lonely and grateful heart!"
    camera at 0 3.6 -6 az -4 el -6 dist 13 fov 48 glide 12
    "My God, a whole moment of happiness! Is that too little for the whole of a man's life?"
    pause 2.4

    return
