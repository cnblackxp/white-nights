# WHITE NIGHTS: Third Night
#
# Constance Garnett's 1918 translation, complete and word for word (public domain).
# node tools/compare.js  checks these lines against the book.


label third_night:

    $ chapter = "Third Night"
    $ save_name = "A gloomy, rainy day"
    scene room grey with fade
    play music rain
    play sound rain
    effect rain
    show dreamer sit slump sad at 1.5 -1.05 facing -30 look down
    camera at .5 1.5 -1 az -10 el 4 dist 5 fov 44 drift 1 cut
    "Today was a gloomy, rainy day without a glimmer of sunlight, like the old age before me."
    camera dreamer az -20 el 2 dist 2.8 y 1.12 fov 37 glide 6
    show dreamer sit think worry
    "I am oppressed by such strange thoughts, such gloomy sensations; questions still so obscure to me are crowding into my brain—and I seem to have neither power nor will to settle them."
    "It's not for me to settle all this!"
    scene canal lonely with dissolve
    dream .4
    show dreamer stand tender at -.35 1.5 facing right look girl
    show girl clasp worry at .35 1.55 facing left look sky
    camera both az 10 el 1 dist 5 y 1.6 fov 40 cut
    "Today we shall not meet. Yesterday, when we said good-bye, the clouds began gathering over the sky and a mist rose."
    camera girl az -26 el 1 dist 2.5 y 1.35 fov 35 glide 5
    show girl stand tender look none
    "I said that tomorrow it would be a bad day; she made no answer, she did not want to speak against her wishes; for her that day was bright and clear, not one cloud should obscure her happiness."
    n clasp neutral look dreamer "\"If it rains we shall not see each other,\" she said, \"I shall not come.\""
    scene room grey with dissolve
    effect rain
    show dreamer stand sad at .1 -1.3 facing 170 look none
    camera at .1 1.55 -1 az 10 el 3 dist 3.8 fov 42 cut
    "I thought that she would not notice today's rain, and yet she had not come."

label third_white_night:

    $ save_name = "Our third white night"
    scene canal night with fade
    play music together
    dream .5
    show dreamer offer tender at 1.2 1.45 facing left look girl
    show girl stand joy at 1.1 1.93 facing left arm dreamer look sky
    move dreamer girl along -.55
    camera both az -40 el 3 dist 4.6 y 1.4 fov 38 cut
    "Yesterday was our third interview, our third white night. . . ."
    "But how fine joy and happiness makes any one! How brimming over with love the heart is!"
    camera girl az -66 el 1 dist 2.4 y 1.34 fov 34 glide 5
    show girl laugh look dreamer
    "One seems longing to pour out one's whole heart; one wants everything to be gay, everything to be laughing. And how infectious that joy is!"
    show girl tender
    "There was such a softness in her words, such a kindly feeling in her heart towards me yesterday. . . ."
    show girl smile
    "How solicitous and friendly she was; how tenderly she tried to give me courage! Oh, the coquetry of happiness! While I. . ."
    camera dreamer az -60 el 1 dist 2.4 y 1.45 fov 34 glide 5
    show dreamer joy blush look girl
    "I took it all for the genuine thing, I thought that she. . . ."
    scene room grey with dissolve
    play music rain
    effect rain
    dream .1
    show dreamer slump worry at -.2 -.3 facing 25 look down
    camera dreamer az -8 el 3 dist 3.6 y 1.35 fov 40 cut
    "But, my God, how could I have thought it? How could I have been so blind, when everything had been taken by another already, when nothing was mine;"
    show dreamer heart sad
    "when, in fact, her very tenderness to me, her anxiety, her love. . . yes, love for me,"
    show dreamer slump sad
    "was nothing else but joy at the thought of seeing another man so soon, desire to include me, too, in her happiness? . . ."
    scene canal lonely with dissolve
    play music canal
    dream .2
    show dreamer stand worry at -.4 1.5 facing right look girl
    show girl clasp worry at .5 1.5 facing right look aside
    camera both az 12 el 3 dist 4.2 y 1.35 fov 38 cut
    "When he did not come, when we waited in vain, she frowned, she grew timid and discouraged. Her movements, her words, were no longer so light, so playful, so gay;"
    show girl hold dreamer worry facing left look dreamer
    "and, strange to say, she redoubled her attentiveness to me, as though instinctively desiring to lavish on me what she desired for herself so anxiously, if her wishes were not accomplished."
    camera girl az -26 el 1 dist 2.3 y 1.33 fov 34 glide 5
    show girl tender sad
    "My Nastenka was so downcast, so dismayed, that I think she realized at last that I loved her, and was sorry for my poor love."
    "So when we are unhappy we feel the unhappiness of others more; feeling is not destroyed but concentrated. . . ."

label full_heart:

    $ save_name = "With a full heart"
    scene canal night with fade
    play music together
    dream .35
    show girl lightstep joy at .1 1.7 facing left look dreamer
    show dreamer stand tender at -4.6 1.6 facing right look girl
    move dreamer to -.75 1.6 lightstep 1.5
    show girl stand smile
    camera at -.8 1.35 1.6 az -8 el 3 dist 5.2 fov 40 cut
    "I went to meet her with a full heart, and was all impatience."
    show girl clasp smile
    "I had no presentiment that I should feel as I do now, that it would not all end happily. She was beaming with pleasure; she was expecting an answer."
    "The answer was himself. He was to come, to run at her call. She arrived a whole hour before I did."
    show girl giggle laugh
    show dreamer gesture smile
    "At first she giggled at everything, laughed at every word I said. I began talking, but relapsed into silence."
    camera girl az -26 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n heart joy "\"Do you know why I am so glad,\" she said, \"so glad to look at you?—why I like you so much today?\""
    d stand surprised "\"Well?\" I asked, and my heart began throbbing."
    n open smile "\"I like you because you have not fallen in love with me."
    n gesture joy "You know that some men in your place would have been pestering and worrying me, would have been sighing and miserable, while you are so nice!\""
    show girl hold dreamer laugh
    show dreamer surprise surprised
    "Then she wrung my hand so hard that I almost cried out. She laughed."
    n stand earnest "\"Goodness, what a friend you are!\" she began gravely a minute later. \"God sent you to me."
    n hold dreamer tender "What would have happened to me if you had not been with me now? How disinterested you are! How truly you care for me!"
    n heart tender letgo "When I am married we will be great friends, more than brother and sister; I shall care almost as I do for him. . . .\""
    camera dreamer az 26 el 1 dist 2.2 y 1.45 fov 33 glide 4
    show dreamer slump sad look down
    "I felt horribly sad at that moment, yet something like laughter was stirring in my soul."
    d think worry look girl "\"You are very much upset,\" I said; \"you are frightened; you think he won't come.\""
    camera both az 4 el 2 dist 3.3 y 1.32 fov 35 glide 4
    n surprise surprised "\"Oh dear!\" she answered; \"if I were less happy, I believe I should cry at your lack of faith, at your reproaches."
    n clasp smile "However, you have made me think and have given me a lot to think about; but I shall think later, and now I will own that you are right."
    n heart worry "Yes, I am somehow not myself; I am all suspense, and feel everything as it were too lightly. But hush! that's enough about feelings. . . .\""
    show passer stroll neutral at 7.6 2.3 facing left
    move passer to -9 2.4 stroll 1.15
    show girl surprise surprised facing right look passer
    show dreamer stand worry look passer
    camera at .6 1.35 1.8 az -16 el 3 dist 5.6 fov 42 cut with dissolve
    play music canal
    "At that moment we heard footsteps, and in the darkness we saw a figure coming towards us."
    show dreamer stand worry facing left
    "We both started; she almost cried out; I dropped her hand and made a movement as though to walk away. But we were mistaken, it was not he."
    n offerhand worry facing left look dreamer "\"What are you afraid of? Why did you let go of my hand?\" she said, giving it to me again. \"Come, what is it?"
    hide passer
    show dreamer facing right look girl
    show girl hold dreamer smile
    camera both az 8 el 2 dist 3.3 y 1.32 fov 35 glide 4
    play music together
    n "We will meet him together; I want him to see how fond we are of each other.\""

label how_fond_we_are:

    $ save_name = "How fond we are of each other"
    camera dreamer az 24 el 1 dist 2.2 y 1.45 fov 33 glide 4
    d stand worry "\"How fond we are of each other!\" I cried. (\"Oh, Nastenka, Nastenka,\" I thought, \"how much you have told me in that saying!"
    d slump sad look down "Such fondness at certain moments makes the heart cold and the soul heavy. Your hand is cold, mine burns like fire. How blind you are, Nastenka! . . ."
    d heart sad look girl "Oh, how unbearable a happy person is sometimes! But I could not be angry with you!\")"
    show dreamer plead sad
    "At last my heart was too full."
    camera both az 0 el 2 dist 3.3 y 1.32 fov 35 glide 4
    d open worry "\"Listen, Nastenka!\" I cried. \"Do you know how it has been with me all day?\""
    n surprise worry letgo "\"Why, how, how? Tell me quickly! Why have you said nothing all this time?\""
    d gesture sad "\"To begin with, Nastenka, when I had carried out all your commissions, given the letter, gone to see your good friends, then . . . then I went home and went to bed.\""
    n giggle laugh "\"Is that all?\" she interrupted, laughing."
    camera dreamer az 20 el 1 dist 2.2 y 1.45 fov 33 glide 4
    d slump smile tears look down "\"Yes, almost all,\" I answered restraining myself, for foolish tears were already starting into my eyes."
    d stand sad "\"I woke an hour before our appointment, and yet, as it were, I had not been asleep. I don't know what happened to me."
    dream .7
    d heart tender "I came to tell you all about it, feeling as though time were standing still, feeling as though one sensation, one feeling must remain with me from that time for ever;"
    d stand tender look sky "feeling as though one minute must go on for all eternity, and as though all life had come to a standstill for me. . . ."
    play music title
    d gaze tender "When I woke up it seemed as though some musical motive long familiar, heard somewhere in the past, forgotten and voluptuously sweet, had come back to me now."
    d heart earnest look girl "It seemed to me that it had been clamouring at my heart all my life, and only now. . . .\""
    dream .3
    play music together
    camera girl az -26 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n giggle surprised "\"Oh my goodness, my goodness,\" Nastenka interrupted, \"what does all that mean? I don't understand a word.\""
    camera dreamer az 26 el 1 dist 2.2 y 1.45 fov 33 glide 4
    d plead tender notears "\"Ah, Nastenka, I wanted somehow to convey to you that strange impression. . . .\""
    "I began in a plaintive voice, in which there still lay hid a hope, though a very faint one."
    camera girl az -26 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n scold smile "\"Leave off. Hush!\" she said, and in one instant the sly puss had guessed."
    show girl stand laugh at .1 1.93 facing left arm dreamer look dreamer
    show dreamer offer sad at .2 1.45 facing left look aside
    move dreamer girl along -.5
    camera both az -50 el 2 dist 3.4 y 1.3 fov 36 cut with dissolve
    "Suddenly she became extraordinarily talkative, gay, mischievous; she took my arm, laughed, wanted me to laugh too, and every confused word I uttered evoked from her prolonged ringing laughter. . . ."
    show dreamer fierce
    "I began to feel angry, she had suddenly begun flirting."
    camera girl az -70 el 1 dist 2.2 y 1.34 fov 33 glide 4
    n smile "\"Do you know,\" she began, \"I feel a little vexed that you are not in love with me? There's no understanding human nature!"
    n laugh "But all the same, Mr. Unapproachable, you cannot blame me for being so simple; I tell you everything, everything, whatever foolish thought comes into my head.\""

label the_slow_chime:

    $ save_name = "The slow chime of a bell"
    play sound bell
    play music canal
    show dreamer stand worry at -.4 1.5 facing right look sky
    show girl letgo stand worry at .4 1.55 facing 20 look sky
    camera both az 8 el 1 dist 3.8 y 1.42 fov 38 cut with dissolve
    d stand worry look sky "\"Listen! That's eleven, I believe,\" I said as the slow chime of a bell rang out from a distant tower. She suddenly stopped, left off laughing and began to count."
    show girl count worry
    play sound bell
    camera girl az 6 el 0 dist 2.2 y 1.34 fov 33 glide 3
    n clasp sad look down "\"Yes, it's eleven,\" she said at last in a timid, uncertain voice."
    camera dreamer az 26 el 1 dist 2.6 y 1.44 fov 35 glide 4
    show dreamer heart sad facing girl look girl
    "I regretted at once that I had frightened her, making her count the strokes, and I cursed myself for my spiteful impulse; I felt sorry for her, and did not know how to atone for what I had done."
    show girl facing dreamer look dreamer
    camera both az -10 el 2 dist 3.3 y 1.32 fov 35 glide 4
    show dreamer gesture earnest
    "I began comforting her, seeking for reasons for his not coming, advancing various arguments, proofs."
    "No one could have been easier to deceive than she was at that moment; and, indeed, any one at such a moment listens gladly to any consolation, whatever it may be, and is overjoyed if a shadow of excuse can be found."
    d open earnest "\"And indeed it's an absurd thing,\" I began, warming to my task and admiring the extraordinary clearness of my argument, \"why, he could not have come;"
    camera dreamer az 30 el 1 dist 2.2 y 1.45 fov 33 glide 4
    d gesture smile "you have muddled and confused me, Nastenka, so that I too, have lost count of the time. . . ."
    d open earnest "Only think: he can scarcely have received the letter; suppose he is not able to come, suppose he is going to answer the letter, could not come before tomorrow."
    d heart earnest "I will go for it as soon as it's light tomorrow and let you know at once."
    d gesture smile "Consider, there are thousands of possibilities; perhaps he was not at home when the letter came, and may not have read it even now! Anything may happen, you know.\""
    camera girl az -24 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n gesture worry look dreamer "\"Yes, yes!\" said Nastenka. \"I did not think of that."
    n stand sad look aside "Of course anything may happen?\" she went on in a tone that offered no opposition, though some other far-away thought could be heard like a vexatious discord in it."
    n gesture earnest look dreamer "\"I tell you what you must do,\" she said, \"you go as early as possible tomorrow morning, and if you get anything let me know at once."
    n "You know where I live, don't you?\""
    show girl clasp neutral
    "And she began repeating her address to me."
    show girl hold dreamer tender
    "Then she suddenly became so tender, so solicitous with me."
    show girl letgo stand sad look aside
    "She seemed to listen attentively to what I told her; but when I asked her some question she was silent, was confused, and turned her head away."
    show girl shy cry tears look down
    "I looked into her eyes—yes, she was crying."
    camera both az 6 el 2 dist 3.3 y 1.32 fov 35 glide 4
    d open tender "\"How can you? How can you? Oh, what a baby you are! what childishness! . . . Come, come!\""
    show girl wipe tears smile
    "She tried to smile, to calm herself, but her chin was quivering and her bosom was still heaving."

label comparing_you_two:

    $ save_name = "I was comparing you two"
    camera girl az -22 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n clasp tender look dreamer "\"I was thinking about you,\" she said after a minute's silence. \"You are so kind that I should be a stone if I did not feel it."
    n heart sad notears "Do you know what has occurred to me now? I was comparing you two. Why isn't he you?"
    n "He is not as good as you, though I love him more than you.\""
    camera dreamer az 28 el 1 dist 2.2 y 1.45 fov 33 glide 4
    show dreamer stand sad look down
    "I made no answer. She seemed to expect me to say something."
    camera girl az -26 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n think neutral look aside "\"Of course, it may be that I don't understand him fully yet."
    n clasp worry "You know I was always as it were afraid of him; he was always so grave, as it were so proud."
    n heart tender "Of course I know it's only that he seems like that, I know there is more tenderness in his heart than in mine. . ."
    scene lodging dark with dissolve
    dream .5
    show lodger stand sad at 1 -.1 facing left look girl
    show girl hold_bundle worry wear hat no wear mantle no wear item bundle at -.6 .1 facing right look lodger
    camera both az 4 el 3 dist 4.2 y 1.35 fov 40 cut
    n "I remember how he looked at me when I went in to him—do you remember?—with my bundle; but yet I respect him too much, and doesn't that show that we are not equals?\""
    scene canal night with dissolve
    dream .25
    show dreamer heart tender at -.4 1.5 facing right look girl
    show girl clasp neutral at .3 1.55 facing left look dreamer
    camera both az 4 el 2 dist 3.3 y 1.32 fov 35 glide 4
    d "\"No, Nastenka, no,\" I answered, \"it shows that you love him more than anything in the world, and far more than yourself.\""
    n surprised "\"Yes, supposing that is so,\" answered Nastenka naïvely. \"But do you know what strikes me now?"
    camera girl az -26 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n think neutral look aside "Only I am not talking about him now, but speaking generally; all this came into my mind some time ago."
    n open earnest look dreamer "Tell me, how is it that we can't all be like brothers together?"
    n gesture sad "Why is it that even the best of men always seem to hide something from other people and to keep something back?"
    n open worry "Why not say straight out what is in one's heart, when one knows that one is not speaking idly?"
    n heart sad "As it is every one seems harsher than he really is, as though all were afraid of doing injustice to their feelings, by being too quick to express them.\""
    camera dreamer az 28 el 1 dist 2.2 y 1.45 fov 33 glide 4
    d stand sad look down "\"Oh, Nastenka, what you say is true; but there are many reasons for that,\" I broke in, suppressing my own feelings at that moment more than ever."
    camera both az -4 el 2 dist 3.3 y 1.32 fov 35 glide 4
    n plead earnest "\"No, no!\" she answered with deep feeling. \"Here you, for instance, are not like other people! I really don't know how to tell you what I feel;"
    camera girl az -24 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n shy tender blush "but it seems to me that you, for instance. . . at the present moment. . . it seems to me that you are sacrificing something for me,\" she added timidly, with a fleeting glance at me."
    n "\"Forgive me for saying so, I am a simple girl you know."
    n wipe smile tears "I have seen very little of life, and I really sometimes don't know how to say things,\" she added in a voice that quivered with some hidden feeling, while she tried to smile;"
    n heart tender "\"but I only wanted to tell you that I am grateful, that I feel it all too … Oh, may God give you happiness for it!"
    show dreamer look girl
    n gesture tender notears "What you told me about your dreamer is quite untrue now—that is, I mean, it's not true of you."
    n clasp tender "You are recovering, you are quite a different man from what you described. If you ever fall in love with some one, God give you happiness with her!"
    n "I won't wish you anything for her, for she will be happy with you."
    n stand tender noblush "I know, I am a woman myself, so you must believe me when I tell you so.\""
    show girl hold dreamer tender
    camera both az 0 el 2 dist 3.3 y 1.32 fov 35 glide 4
    show dreamer tears tender
    "She ceased speaking, and pressed my hand warmly. I too could not speak without emotion. Some minutes passed."

label till_tomorrow:

    $ save_name = "Till tomorrow"
    show girl letgo
    show dreamer notears
    camera both az 10 el 2 dist 3.8 y 1.36 fov 38 glide 5
    n stand sad look aside "\"Yes, it's clear he won't come tonight,\" she said at last raising her head. \"It's late.\""
    d stand earnest "\"He will come tomorrow,\" I said in the most firm and convincing tone."
    n stand smile look dreamer "\"Yes,\" she added with no sign of her former depression. \"I see for myself now that he could not come till tomorrow. Well, good-bye, till tomorrow."
    n gesture neutral "If it rains perhaps I shall not come. But the day after tomorrow, I shall come."
    n heart smile "I shall come for certain, whatever happens; be sure to be here, I want to see you, I will tell you everything.\""
    show girl hold dreamer tender
    camera girl az -24 el 1 dist 2.1 y 1.34 fov 33 glide 4
    "And then when we parted she gave me her hand and said, looking at me candidly: \"We shall always be together, shan't we?\""
    scene room grey with fade
    play music rain
    effect rain
    dream .1
    show dreamer sit slump cry at 1.5 -1.05 facing -20 look down
    camera dreamer az -14 el 3 dist 3.4 y 1.15 fov 38 cut
    "Oh, Nastenka, Nastenka! If only you knew how lonely I am now!"

label in_spite_of_the_weather:

    $ save_name = "In spite of the weather"
    scene canal rain with dissolve
    effect rain
    show dreamer dejected sad at 3.6 1.7 facing left look down
    move dreamer to -1.4 1.7 dejected .9
    camera at 0 1.4 1.6 az 14 el 4 dist 6.4 fov 42 cut
    "As soon as it struck nine o'clock I could not stay indoors, but put on my things, and went out in spite of the weather."
    show dreamer sit slump sad at -2.6 1.12 facing 5 look down
    camera at -2.5 1.4 1 az -12 el 4 dist 5.4 fov 40 cut with dissolve
    "I was there, sitting on our seat."
    scene street rain with dissolve
    effect rain
    show dreamer slump worry at 13 -1 facing canal look none
    camera at 13 2.6 -4 az 16 el 3 dist 14 fov 42 cut
    "I went to her street, but I felt ashamed, and turned back without looking at their windows, when I was two steps from her door."
    move dreamer along -.7 dejected
    "I went home more depressed than I had ever been before. What a damp, dreary day! If it had been fine I should have walked about all night. . ."
    scene room dark with fade
    play music lonely
    dream .2
    show dreamer stand tender at .1 -1.3 facing 175 look none
    camera at .1 1.55 -1 az -8 el 3 dist 4.2 fov 43 cut
    "But tomorrow, tomorrow! Tomorrow she will tell me everything. The letter has not come today, however. But that was to be expected. They are together by now. . . ."
