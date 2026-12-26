# WHITE NIGHTS: Nastenka's History
#
# Constance Garnett's 1918 translation, complete and word for word (public domain).
# node tools/compare.js  checks these lines against the book.


label nastenkas_history:

    $ chapter = "Nastenka's History"
    $ save_name = "Half my story you know already"
    scene canal night with dissolve
    play music grandmother
    dream .15
    show dreamer sit clasp smile at -2.95 1.12 facing 25 look girl
    show girl sit gesture smile at -2.25 1.12 facing -22 look dreamer
    camera both az 8 el 3 dist 3.2 y 1 fov 35 glide 4
    n "\"Half my story you know already—that is, you know that I have an old grandmother. . . .\""
    d sit stand laugh "\"If the other half is as brief as that. . .\" I interrupted, laughing."
    camera girl az -20 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit gesture earnest "\"Be quiet and listen. First of all you must agree not to interrupt me, or else, perhaps I shall get in a muddle! Come, listen quietly."

label an_old_grandmother:

    $ save_name = "I have an old grandmother"
    scene parlor room with fade
    play music grandmother
    dream .15
    show granny sit knit closed at -.62 -.35 facing 20
    show girl sit read calm wear hat no wear mantle no wear item book at .32 -.35 facing -15
    camera at .1 1.4 -.4 az 10 el 4 dist 5.2 fov 42 drift 1 cut
    n "\"I have an old grandmother. I came into her hands when I was quite a little girl, for my father and mother are dead."
    n "It must be supposed that grandmother was once richer, for now she recalls better days. She taught me French, and then got a teacher for me."
    camera girl az 18 el 2 dist 2.6 y 1.1 fov 36 glide 5
    n "When I was fifteen (and now I am seventeen) we gave up having lessons."
    show girl sit shy shy blush wear item none look aside
    n "It was at that time that I got into mischief; what I did I won't tell you; it's enough to say that it wasn't very important."
    show girl rise shy worry noblush at .35 -.2 facing left look granny
    show granny sit gesture calm wear item none look girl
    camera both az 6 el 3 dist 3.6 y 1.05 fov 38 cut with dissolve
    n "But grandmother called me to her one morning and said that as she was blind she could not look after me;"
    show girl sit clasp sad at .32 -.35 facing -10 look granny
    n "she took a pin and pinned my dress to hers, and said that we should sit like that for the rest of our lives if, of course, I did not become a better girl."
    show granny sit knit closed wear item knitting look none
    show girl sit read dull wear item book look none
    camera at -.2 1.2 -.4 az -10 el 4 dist 3.8 fov 40 glide 5
    n "In fact, at first it was impossible to get away from her: I had to work, to read and to study all beside grandmother."
    hide girl
    show fekla sit stolid dull at .32 -.35 facing 0
    show granny sit slump closed wear item none
    camera at -.2 1.2 -.4 az 8 el 4 dist 3.8 fov 40 cut with dissolve
    n "I tried to deceive her once, and persuaded Fekla to sit in my place. Fekla is our charwoman, she is deaf."
    n "Fekla sat there instead of me; grandmother was asleep in her armchair at the time, and I went off to see a friend close by. Well, it ended in trouble."
    show granny sit gesture calm look fekla
    show fekla sit stand worry look granny
    n "Grandmother woke up while I was out, and asked some questions; she thought I was still sitting quietly in my place."
    show fekla rise surprise fright at .5 -.1 facing right look granny
    move fekla to 4.2 .4 hurry 3
    camera at .4 1.2 -.2 az 6 el 4 dist 4.6 fov 42 glide 2
    n "Fekla saw that grandmother was asking her something, but could not tell what it was; she wondered what to do, undid the pin and ran away. . . .\""
    scene canal night with dissolve
    dream .15
    show dreamer sit giggle laugh at -2.95 1.12 facing 25 look girl
    show girl sit giggle laugh at -2.25 1.12 facing -22 look dreamer
    camera both az 4 el 3 dist 3.2 y 1 fov 35 glide 4
    show girl sit clasp neutral
    "At this point Nastenka stopped and began laughing. I laughed with her. She left off at once."
    camera girl az -20 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit gesture earnest "\"I tell you what, don't you laugh at grandmother. I laugh because it is funny. . . ."
    n sit clasp smile "What can I do, since grandmother is like that; but yet I am fond of her in a way. Oh, well, I did catch it that time."
    n sit clasp sad "I had to sit down in my place at once, and after that I was not allowed to stir."

label three_windows:

    $ save_name = "A little wooden house with three windows"
    scene parlor room with dissolve
    show granny sit knit closed at -.62 -.35 facing 20
    show girl sit knit neutral wear hat no wear mantle no wear item knitting at .32 -.35 facing -10
    camera at 0 1.8 -1.4 az -8 el 5 dist 6 fov 44 drift 1 cut
    n "\"Oh, I forgot to tell you that our house belongs to us, that is to grandmother;"
    n "it is a little wooden house with three windows as old as grandmother herself, with a little upper storey; well, there moved into our upper storey a new lodger.\""
    scene canal night with dissolve
    show dreamer sit think neutral at -2.95 1.12 facing 25 look girl
    show girl sit clasp smile at -2.25 1.12 facing -22 look dreamer
    camera both az -4 el 3 dist 3.2 y 1 fov 35 glide 4
    d "\"Then you had an old lodger,\" I observed casually."
    camera girl az -22 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit gesture laugh "\"Yes, of course,\" answered Nastenka, \"and one who knew how to hold his tongue better than you do. In fact, he hardly ever used his tongue at all."
    n sit clasp neutral "He was a dumb, blind, lame, dried-up little old man, so that at last he could not go on living, he died;"
    n "so then we had to find a new lodger, for we could not live without a lodger—the rent, together with grandmother's pension, is almost all we have."
    scene stairs room with dissolve
    show lodger stroll calm at -.9 -.3 facing right wear hat top
    move lodger to 2 -.4 stroll .7
    camera at 1 1.7 -.4 az -8 el 3 dist 5.8 fov 42 cut
    n "But the new lodger, as luck would have it, was a young man, a stranger not of these parts."
    scene parlor room with dissolve
    show granny sit talk2 calm wear item none at -.62 -.35 facing 20 look girl
    show girl sit clasp neutral wear hat no wear mantle no at .32 -.35 facing -10 look granny
    camera both az 10 el 3 dist 3.4 y 1 fov 38 cut
    n "As he did not haggle over the rent, grandmother accepted him, and only afterwards she asked me: 'Tell me, Nastenka, what is our lodger like—is he young or old?'"
    n sit clasp shy "I did not want to lie, so I told grandmother that he wasn't exactly young and that he wasn't old."
    ng sit gesture calm "\"'And is he pleasant looking?' asked grandmother."
    n sit clasp worry "\"Again I did not want to tell a lie: 'Yes, he is pleasant looking, grandmother,' I said. And grandmother said: 'Oh, what a nuisance, what a nuisance!"
    camera granny az 16 el 2 dist 2.2 y 1 fov 34 glide 3
    ng sit gesture sad "I tell you this, grandchild, that you may not be looking after him. What times these are!"
    ng sit talk2 sad "Why a paltry lodger like this, and he must be pleasant looking too; it was very different in the old days!'\""
    camera both az -8 el 3 dist 3.4 y 1 fov 38 glide 5
    n "\"Grandmother was always regretting the old days—she was younger in old days, and the sun was warmer in old days, and cream did not turn so sour in old days—it was always the old days!"
    show granny sit knit closed wear item knitting look none
    camera girl az 20 el 1 dist 2 y 1.1 fov 33 glide 4
    n sit think neutral look aside "I would sit still and hold my tongue and think to myself: why did grandmother suggest it to me? Why did she ask whether the lodger was young and good-looking?"
    n sit knit calm wear item knitting look none "But that was all, I just thought it, began counting my stitches again, went on knitting my stocking, and forgot all about it."

label pinned_to_grandmother:

    $ save_name = "Pinned to grandmother"
    scene parlor room with dissolve
    show granny sit knit closed at -.62 -.35 facing 20
    show girl sit knit neutral wear hat no wear mantle no wear item knitting at .32 -.35 facing 0
    show lodger stand calm at 3.6 .2 facing left
    move lodger to 1.75 .1 stroll .9
    camera at .5 1.3 -.2 az -6 el 3 dist 4.8 fov 42 cut
    n "\"Well, one morning the lodger came in to see us; he asked about a promise to paper his rooms. One thing led to another."
    show granny sit talk2 calm wear item none look girl
    ng "Grandmother was talkative, and she said: 'Go, Nastenka, into my bedroom and bring me my reckoner.'"
    show girl rise surprise fright blush wear item none at .55 -.1 facing right look granny
    move granny to -.3 -.35 .8
    effect shake
    n "I jumped up at once; I blushed all over, I don't know why, and forgot I was sitting pinned to grandmother; instead of quietly undoing the pin, so that the lodger should not see—I jumped so that grandmother's chair moved."
    show girl shy cry tears blush look down
    show lodger surprise surprised look girl
    camera girl az -14 el 1 dist 2.3 y 1.25 fov 34 glide 3
    n "When I saw that the lodger knew all about me now, I blushed, stood still as though I had been shot, and suddenly began to cry—I felt so ashamed and miserable at that minute, that I didn't know where to look!"
    show granny sit open worry
    n sob "Grandmother called out, 'What are you waiting for?' and I went on worse than ever."
    show lodger bow sad
    camera at .6 1.3 -.1 az 8 el 3 dist 4 fov 40 glide 3
    n "When the lodger saw, saw that I was ashamed on his account, he bowed and went away at once!"
    scene stairs dark with dissolve
    play music lonely
    show girl heart worry wear hat no wear mantle no at -1 -.3 facing right look none
    camera girl az -12 el 1 dist 3 y 1.3 fov 36 cut
    n "\"After that I felt ready to die at the least sound in the passage. 'It's the lodger,' I kept thinking; I stealthily undid the pin in case."
    scene parlor room with dissolve
    play music grandmother
    show granny sit talk2 calm wear item none at -.62 -.35 facing 20 look fekla
    show girl sit clasp smile wear hat no wear mantle no at .32 -.35 facing 0 look fekla
    show fekla stand dull wear item book at 1.5 -.1 facing left look granny
    camera at .3 1.2 -.2 az 6 el 3 dist 4.2 fov 40 cut
    n "But it always turned out not to be, he never came. A fortnight passed; the lodger sent word through Fyokla that he had a great number of French books,"
    n "and that they were all good books that I might read, so would not grandmother like me to read them that I might not be dull?"
    n "Grandmother agreed with gratitude, but kept asking if they were moral books, for if the books were immoral it would be out of the question, one would learn evil from them.\""
    hide fekla
    camera both az -8 el 3 dist 3.2 y 1.02 fov 37 cut with dissolve
    n sit clasp surprised look granny "\"'And what should I learn, grandmother? What is there written in them?'"
    ng sit scold earnest look girl "\"'Ah,' she said, 'what's described in them, is how young men seduce virtuous girls; how, on the excuse that they want to marry them, they carry them off from their parents' houses;"
    ng sit gesture sad "how afterwards they leave these unhappy girls to their fate, and they perish in the most pitiful way."
    camera granny az 14 el 2 dist 2 y 1.02 fov 33 glide 4
    ng sit talk2 joy "I read a great many books,' said grandmother, 'and it is all so well described that one sits up all night and reads them on the sly."
    ng sit scold earnest "So mind you don't read them, Nastenka,' said she. 'What books has he sent?'"

label walter_scott:

    $ save_name = "Walter Scott's novels"
    camera both az 6 el 3 dist 3.2 y 1.02 fov 37 glide 4
    n sit read smile wear item book "\"'They are all Walter Scott's novels, grandmother.'"
    ng sit scold worry "\"'Walter Scott's novels! But stay, isn't there some trick about it? Look, hasn't he stuck a love-letter among them?'"
    n sit read laugh "\"'No, grandmother,' I said, 'there isn't a love-letter.'"
    ng sit gesture fierce "\"'But look under the binding; they sometimes stuff it under the bindings, the rascals!'"
    n sit read smile "\"'No, grandmother, there is nothing under the binding.'"
    ng sit clasp calm "\"'Well, that's all right.'"
    show granny sit slump closed
    show girl sit read tender look none
    dream .5
    camera at .1 1.5 -.6 az -10 el 4 dist 4.8 fov 42 glide 6
    n "\"'So we began reading Walter Scott, and in a month or so we had read almost half. Then he sent us more and more."
    n "He sent us Pushkin, too; so that at last I could not get on without a book, and left off dreaming of how fine it would be to marry a Chinese Prince."

label on_the_stairs:

    $ save_name = "Meet our lodger on the stairs"
    scene stairs room with fade
    play music houses
    dream .15
    show girl clasp surprised blush wear hat no wear mantle no at .45 -.35 facing right look lodger
    show lodger stand surprised blush at 1.65 -.4 facing left look girl
    camera at 1 1.6 -.4 az 6 el 3 dist 4.4 fov 40 cut
    n "\"That's how things were when I chanced one day to meet our lodger on the stairs. Grandmother had sent me to fetch something."
    show lodger stand smile noblush
    n "He stopped, I blushed and he blushed; he laughed, though, said good-morning to me, asked after grandmother, and said: 'Well, have you read the books?' I answered that I had."
    show girl shy smile look aside
    camera both az -14 el 1 dist 3.3 y 1.65 fov 38 glide 4
    n "'Which did you like best?' he asked. I said, 'Ivanhoe, and Pushkin best of all,' and so our talk ended for that time."
    show lodger stand calm at 1.3 -.4
    show girl stand smile noblush at .25 -.35 look lodger
    camera at .8 1.5 -.4 az -10 el 3 dist 4 fov 40 cut with dissolve
    n "\"A week later I met him again on the stairs. That time grandmother had not sent me, I wanted to get something for myself."
    show lodger bow calm
    n "It was past two, and the lodger used to come home at that time. 'Good-afternoon,' said he. I said good-afternoon, too."
    camera lodger az -16 el 1 dist 2.7 y 1.4 fov 36 glide 4
    nl stand worry "\"'Aren't you dull,' he said, 'sitting all day with your grandmother?'"
    camera both az 14 el 1 dist 3.2 y 1.6 fov 38 glide 4
    n shy worry blush look down "\"When he asked that, I blushed, I don't know why; I felt ashamed, and again I felt offended—I suppose because other people had begun to ask me about that."
    n stand sad look aside "I wanted to go away without answering, but I hadn't the strength."
    camera both az 6 el 2 dist 3.8 y 1.45 fov 38 glide 4
    nl gesture earnest "\"'Listen,' he said, 'you are a good girl."
    nl heart earnest "Excuse my speaking to you like that, but I assure you that I wish for your welfare quite as much as your grandmother."
    nl stand tender "Have you no friends that you could go and visit?'"
    n clasp sad noblush look lodger "\"I told him I hadn't any, that I had had no friend but Mashenka, and she had gone away to Pskov."
    nl offerhand smile "\"'Listen,' he said, 'would you like to go to the theatre with me?'"
    n surprise surprised "\"'To the theatre. What about grandmother?'"
    nl stand calm "\"'But you must go without your grandmother's knowing it,' he said."
    n clasp earnest "\"'No,' I said, 'I don't want to deceive grandmother. Good-bye.'"
    nl bow neutral "\"'Well, good-bye,' he answered, and said nothing more."

label barber_of_seville:

    $ save_name = "The Barber of Seville"
    scene parlor eve with dissolve
    play music grandmother
    show granny sit talk2 calm wear item none at -.62 -.35 facing 25 look lodger
    show girl sit clasp neutral wear hat no wear mantle no at .32 -.35 facing 10 look lodger
    show lodger stand calm at 1.7 0 facing left look granny
    camera at .4 1.3 -.2 az -8 el 3 dist 4.6 fov 41 cut
    n "\"Only after dinner he came to see us; sat a long time talking to grandmother; asked her whether she ever went out anywhere, whether she had acquaintances, and suddenly said:"
    camera lodger az -18 el 1 dist 2.5 y 1.45 fov 35 glide 3
    nl gesture smile "'I have taken a box at the opera for this evening; they are giving The Barber of Seville."
    nl stand calm "My friends meant to go, but afterwards refused, so the ticket is left on my hands.'"
    ng sit open joy "'The Barber of Seville,' cried grandmother; 'why, the same they used to act in old days?'"
    show girl sit shy blush surprised
    n "\"'Yes, it's the same barber,' he said, and glanced at me. I saw what it meant and turned crimson, and my heart began throbbing with suspense."
    camera granny az 14 el 2 dist 2.2 y 1 fov 34 glide 4
    ng sit heart joy "\"'To be sure, I know it,' said grandmother; 'why, I took the part of Rosina myself in old days, at a private performance!'"
    nl stand smile look girl "\"'So wouldn't you like to go to-day?' said the lodger. 'Or my ticket will be wasted.'"
    camera at .4 1.3 -.2 az 8 el 3 dist 4.4 fov 41 glide 4
    ng sit gesture joy "\"'By all means let us go,' said grandmother; why shouldn't we? And my Nastenka here has never been to the theatre.'"
    show girl rise joy joy at .4 -.1
    n "\"My goodness, what joy! We got ready at once, put on our best clothes, and set off."
    n clasp tender look granny "Though grandmother was blind, still she wanted to hear the music; besides, she is a kind old soul, what she cared most for was to amuse me, we should never have gone of ourselves."

label the_opera:

    $ save_name = "What my impressions of The Barber of Seville were"
    scene opera dark with fade
    play music opera
    dream .4
    show granny sit clasp closed wear item none at -.95 -.05 facing 5
    show girl sit clasp joy blush wear hat no wear mantle no at 0 0 facing 0
    show lodger sit stand tender at .95 -.05 facing -25 look girl
    camera at 0 1.75 0 az 6 el 0 dist 4.2 fov 40 drift 1 cut
    n "\"What my impressions of The Barber of Seville were I won't tell you; but all that evening our lodger looked at me so nicely, talked so nicely,"
    camera girl az 14 el 0 dist 2.2 y 1.18 fov 34 glide 5
    n sit clasp tender look lodger "that I saw at once that he had meant to test me in the morning when he proposed that I should go with him alone. Well, it was joy!"
    scene parlor dark with dissolve
    dream .7
    show girl heart joy blush wear hat no wear mantle no at .1 .2 facing 10 look sky
    camera girl az -14 el 1 dist 3.2 y 1.35 fov 38 cut
    n "I went to bed so proud, so gay, my heart beat so that I was a little feverish, and all night I was raving about The Barber of Seville."

label red_as_a_cherry:

    $ save_name = "As red as a cherry"
    scene parlor grey with dissolve
    play music lonely
    dream .1
    show granny sit knit closed at -.62 -.35 facing 20
    show girl sit clasp sad wear hat no wear mantle no at .32 -.35 facing 30 look aside
    camera at .2 1.4 -.4 az -12 el 4 dist 5 fov 42 cut
    n "\"I expected that he would come and see us more and more often after that, but it wasn't so at all. He almost entirely gave up coming."
    n "He would just come in about once a month, and then only to invite us to the theatre. We went twice again."
    camera girl az 24 el 1 dist 2.2 y 1.1 fov 34 glide 5
    n sit slump sad look down "Only I wasn't at all pleased with that; I saw that he was simply sorry for me because I was so hardly treated by grandmother, and that was all."
    show girl rise think worry at .9 .1 facing 40 look none
    camera at .3 1.3 -.2 az 6 el 3 dist 4.4 fov 41 cut with dissolve
    n "As time went on, I grew more and more restless, I couldn't sit still, I couldn't read, I couldn't work; sometimes I laughed and did something to annoy grandmother, at another time I would cry."
    n slump sad "At last I grew thin and was very nearly ill. The opera season was over, and our lodger had quite given up coming to see us;"
    scene stairs dark with dissolve
    show girl clasp worry blush wear hat no wear mantle no at .9 -.3 facing right look lodger
    show lodger bow neutral at 1.75 -.5 facing left
    camera at 1 1.7 -.4 az -6 el 3 dist 4.6 fov 41 cut
    n "whenever we met—always on the same staircase, of course—he would bow so silently, so gravely, as though he did not want to speak, and go down to the front door,"
    move lodger to -1.4 .3 stroll .9
    n shy sad look down "while I went on standing in the middle of the stairs, as red as a cherry, for all the blood rushed to my head at the sight of him."

label in_may:

    $ save_name = "Just a year ago, in May"
    scene parlor room with fade
    play music canal
    show granny sit clasp calm wear item none at -.62 -.35 facing 25 look lodger
    show girl stand worry wear hat no wear mantle no at .55 -.3 facing 20 look lodger
    show lodger stand sad at 1.9 .1 facing left look granny
    camera at .5 1.35 -.2 az 6 el 3 dist 4.4 fov 41 cut
    n "\"Now the end is near."
    n "Just a year ago, in May, the lodger came to us and said to grandmother that he had finished his business here, and that he must go back to Moscow for a year."
    show girl sit slump cry
    n "When I heard that, I sank into a chair half dead; grandmother did not notice anything; and having informed us that he should be leaving us, he bowed and went away."
    show lodger bow sad look girl
    scene parlor dark with dissolve
    show granny sit slump closed wear item none at -.62 -.35 facing 20
    show girl stand worry wear hat no wear mantle no at .9 .2 facing 30 look none
    camera girl az -10 el 1 dist 3 y 1.35 fov 37 cut
    n think worry "\"What was I to do? I thought and thought and fretted and fretted, and at last I made up my mind."
    n stand earnest "Next day he was to go away, and I made up my mind to end it all that evening when grandmother went to bed. And so it happened."
    show girl hold_bundle worry wear item bundle
    n "I made up all my clothes in a parcel—all the linen I needed—and with the parcel in my hand, more dead than alive, went upstairs to our lodger."
    scene stairs dark with dissolve
    play music danger
    show girl hold_bundle fright wear hat no wear mantle no wear item bundle at .3 -.35 facing right look none
    move girl to 3.9 -.4 ladywalk .32
    camera girl az -14 el 2 dist 4 y 1.4 fov 40 cut
    n "I believe I must have stayed an hour on the staircase. When I opened his door he cried out as he looked at me."
    scene lodging dark with dissolve
    show lodger surprise fright at 1.1 -.2 facing left look girl
    show girl hold_bundle fright wear hat no wear mantle no wear item bundle at -.4 .1 facing right look lodger
    camera both az 6 el 3 dist 4 y 1.35 fov 40 cut
    n "He thought I was a ghost, and rushed to give me some water, for I could hardly stand up."
    camera girl az -16 el 1 dist 2.3 y 1.3 fov 34 glide 4
    n "My heart beat so violently that my head ached, and I did not know what I was doing."
    show girl sit sob cry tears wear item none at -1.2 -.95 facing 25 look down
    show lodger stand sad at .2 -.6 facing -110 look girl
    play sound sob
    camera at -.5 1.2 -.8 az 8 el 4 dist 4 fov 40 cut with dissolve
    n "When I recovered I began by laying my parcel on his bed, sat down beside it, hid my face in my hands and went into floods of tears."
    n "I think he understood it all at once, and looked at me so sadly that my heart was torn."

label my_dear_good_nastenka:

    $ save_name = "My dear good Nastenka"
    play music canal
    camera lodger az -42 el 1 dist 2.8 y 1.45 fov 36 glide 4
    nl gesture sad "\"'Listen,' he began, 'listen, Nastenka, I can't do anything; I am a poor man, for I have nothing, not even a decent berth."
    nl open sad "How could we live, if I were to marry you?'"
    camera at -.5 1.15 -.8 az -10 el 3 dist 3.6 fov 39 glide 4
    n sit plead cry "\"'We talked a long time; but at last I got quite frantic, I said I could not go on living with grandmother, that I should run away from her,"
    n sit open cry "that I did not want to be pinned to her, and that I would go to Moscow if he liked, because I could not live without him."
    n sit sob cry "Shame and pride and love were all clamouring in me at once, and I fell on the bed, almost in convulsions, I was so afraid of a refusal."
    show lodger sit slump sad at -.45 -.95 facing -10 look down
    camera at -.8 1.1 -.9 az 6 el 3 dist 3.4 fov 38 cut with dissolve
    n "\"He sat for some minutes in silence, then got up, came up to me and took me by the hand."
    show girl sit clasp cry look lodger
    show lodger sit hold girl earnest facing -30 look girl
    nl "\"'Listen, my dear good Nastenka, listen; I swear to you that if I am ever in a position to marry, you shall make my happiness."
    camera both az -10 el 2 dist 2.8 y 1.05 fov 36 glide 5
    nl tender "I assure you that now you are the only one who could make me happy."
    nl earnest "Listen, I am going to Moscow and shall be there just a year; I hope to establish my position."
    show girl notears tender
    nl tender "When I come back, if you still love me, I swear that we will be happy."
    nl sad "Now it is impossible, I am not able, I have not the right to promise anything."
    nl earnest "Well, I repeat, if it is not within a year it will certainly be some time; that is, of course, if you do not prefer anyone else, for I cannot and dare not bind you by any sort of promise.'"
    hide lodger
    show girl sit clasp sad look down
    camera at -.8 1.3 -1 az 4 el 4 dist 5 fov 42 cut with dissolve
    n "\"That was what he said to me, and next day he went away. We agreed together not to say a word to grandmother: that was his wish."

label the_end_of_it:

    $ save_name = "Just a year has past"
    scene canal night with fade
    play music canal
    dream .2
    show dreamer sit clasp worry at -2.95 1.12 facing 25 look girl
    show girl sit clasp sad at -2.25 1.12 facing -22 look down
    camera both az 6 el 3 dist 3.2 y 1 fov 35 glide 4
    n "Well, my history is nearly finished now. Just a year has past. He has arrived; he has been here three days, and—and——\""
    d sit gesture worry "\"And what?\" I cried, impatient to hear the end."
    camera girl az -20 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit clasp worry look dreamer "\"And up to now has not shown himself!\" answered Nastenka, as though screwing up all her courage. \"There's no sign or sound of him.\""
    show girl sit sob cry tears look down
    play sound sob
    "Here she stopped, paused for a minute, bent her head, and covering her face with her hands broke into such sobs that it sent a pang to my heart to hear them."
    camera both az -6 el 3 dist 3.2 y 1 fov 35 glide 4
    show dreamer sit surprise worry
    "I had not in the least expected such a dénouement."
    d sit plead worry "\"Nastenka,\" I began timidly in an ingratiating voice, \"Nastenka! For goodness' sake don't cry! How do you know? Perhaps he is not here yet. . . .\""
    camera girl az -22 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit gesture cry look dreamer "\"He is, he is,\" Nastenka repeated. \"He is here, and I know it."
    n sit clasp cry look aside "We made an agreement at the time, that evening, before he went away: when we said all that I have told you, and had come to an understanding, then we came out here for a walk on this embankment."
    n "It was ten o'clock; we sat on this seat. I was not crying then; it was sweet to me to hear what he said. . . ."
    n "And he said that he would come to us directly he arrived, and if I did not refuse him, then we would tell grandmother about it all."
    n sit plead cry look dreamer "Now he is here, I know it, and yet he does not come!\""
    show girl sit sob cry look down
    "And again she burst into tears."
    show dreamer rise surprise worry at -3.4 1.7 facing 60 look girl
    camera at -2.8 1.25 1.3 az 12 el 3 dist 3.8 fov 38 cut with dissolve
    d "\"Good God, can I do nothing to help you in your sorrow?\" I cried, jumping up from the seat in utter despair."
    d gesture earnest "\"Tell me, Nastenka, wouldn't it be possible for me to go to him?\""
    n sit clasp surprised look dreamer "\"Would that be possible?\" she asked suddenly, raising her head."

label write_a_letter:

    $ save_name = "Write a letter"
    play music together
    d think shy "\"No, of course not,\" I said pulling myself up; \"but I tell you what, write a letter.\""
    camera girl az -16 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit shy sad look down "\"No, that's impossible, I can't do that,\" she answered with decision, bending her head and not looking at me."
    camera dreamer az 14 el 1 dist 2.7 y 1.45 fov 36 glide 4
    d gesture earnest "\"How impossible—why is it impossible?\" I went on, clinging to my idea. \"But, Nastenka, it depends what sort of letter; there are letters and letters and. . . ."
    d open smile "Ah, Nastenka, I am right; trust to me, trust to me, I will not give you bad advice. It can all be arranged! You took the first step—why not now?\""
    n sit clasp worry look dreamer "\"I can't. I can't! It would seem as though I were forcing myself on him. . . .\""
    d heart smile "\"Ah, my good little Nastenka,\" I said, hardly able to conceal a smile; \"no, no, you have a right to, in fact, because he made you a promise."
    d gesture earnest "Besides, I can see from everything that he is a man of delicate feeling; that he behaved very well,\" I went on, more and more carried away by the logic of my own arguments and convictions."
    show dreamer sit gesture earnest at -2.95 1.12 facing 25 look girl
    camera both az 4 el 3 dist 3.2 y 1 fov 35 glide 4
    d "\"How did he behave?"
    d sit open earnest "He bound himself by a promise: he said that if he married at all he would marry no one but you; he gave you full liberty to refuse him at once. . . ."
    d "Under such circumstances you may take the first step; you have the right; you are in the privileged position—if, for instance, you wanted to free him from his promise. . . .\""
    camera girl az -22 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit clasp neutral notears "\"Listen; how would you write?\""
    d sit stand smile "\"Write what?\""
    n sit gesture neutral "\"This letter.\""
    camera dreamer az 22 el 1 dist 2 y 1.14 fov 33 glide 4
    d sit think earnest "\"I tell you how I would write: 'Dear Sir'. . .\""
    n sit clasp surprised "\"Must I really begin like that, 'Dear Sir'?\""
    d sit think shy "\"You certainly must! Though, after all, I don't know, I imagine. . . .\""
    n sit clasp smile "\"Well, well, what next?\""
    camera both az -2 el 3 dist 3.2 y 1 fov 35 glide 4
    d sit gesture earnest "\"'Dear Sir,—I must apologise for——' But, no, there's no need to apologise; the fact itself justifies everything. Write simply:—"
    dream .5
    camera dreamer az 18 el 1 dist 2 y 1.14 fov 33 glide 4
    d sit heart tender "\"'I am writing to you."
    d "Forgive me my impatience; but I have been happy for a whole year in hope; am I to blame for being unable to endure a day of doubt now?"
    d "Now that you have come, perhaps you have changed your mind. If so, this letter is to tell you that I do not repine, nor blame you."
    d "I do not blame you because I have no power over your heart, such is my fate!"
    d sit gesture tender "\"'You are an honourable man. You will not smile or be vexed at these impatient lines."
    d "Remember they are written by a poor girl; that she is alone; that she has no one to direct her, no one to advise her, and that she herself could never control her heart."
    d sit heart tender "But forgive me that a doubt has stolen—if only for one instant—into my heart."
    d "You are not capable of insulting, even in thought, her who so loved and so loves you.'\""
    camera girl az -20 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit heart joy "\"Yes, yes; that's exactly what I was thinking!\" cried Nastenka, and her eyes beamed with delight. \"Oh, you have solved my difficulties: God has sent you to me! Thank you, thank you!\""
    d sit open joy "\"What for? What for? For God's sending me?\" I answered, looking delighted at her joyful little face."
    n sit clasp laugh "\"Why, yes; for that too.\""
    camera both az 6 el 3 dist 3.2 y 1 fov 35 glide 4
    d sit heart tender blush "\"Ah, Nastenka!"
    d "Why, one thanks some people for being alive at the same time with one; I thank you for having met me, for my being able to remember you all my life!\""
    camera girl az -22 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit gesture smile "\"Well, enough, enough!"
    show dreamer noblush
    n "But now I tell you what, listen: we made an agreement then that as soon as he arrived he would let me know, by leaving a letter with some good simple people of my acquaintance who know nothing about it;"
    n "or, if it were impossible to write a letter to me, for a letter does not always tell everything, he would be here at ten o'clock on the day he arrived, where we had arranged to meet."
    n sit clasp worry "I know he has arrived already; but now it's the third day, and there's no sign of him and no letter."
    n "It's impossible for me to get away from grandmother in the morning."
    n sit gesture earnest "Give my letter tomorrow to those kind people I spoke to you about: they will send it on to him, and if there is an answer you bring it tomorrow at ten o'clock.\""
    d sit open surprised "\"But the letter, the letter! You see, you must write the letter first! So perhaps it must all be the day after tomorrow.\""
    n sit shy shy blush look down "\"The letter. . .\" said Nastenka, a little confused, \"the letter. . . but. . .\""
    "But she did not finish."

label rosina:

    $ save_name = "Rosina!"
    show girl sit shy shy look away blush
    "At first she turned her little face away from me, flushed like a rose, and suddenly I felt in my hand a letter which had evidently been written long before, all ready and sealed up."
    show dreamer sit hold_out surprised wear item letter look none
    "A familiar sweet and charming reminiscence floated through my mind."
    play music opera
    camera dreamer az 20 el 1 dist 2 y 1.14 fov 33 glide 4
    d sit hold_out joy look girl "\"R, o—Ro; s, i—si; n, a—na,\" I began."
    camera both az 0 el 3 dist 3.2 y 1 fov 35 glide 4
    n sit giggle laugh tears look dreamer "\"Rosina!\" we both hummed together; I almost embracing her with delight, while she blushed as only she could blush, and laughed through the tears which gleamed like pearls on her black eyelashes."
    show girl rise notears clasp smile at -1.7 1.6 facing -70 look dreamer
    show dreamer rise stand tender at -2.7 1.6 facing 70 look girl
    camera both az 8 el 2 dist 3.6 y 1.3 fov 37 cut with dissolve
    n gesture smile noblush "\"Come, enough, enough! Good-bye now,\" she said, speaking rapidly. \"Here is the letter, here is the address to which you are to take it. Good-bye, till we meet again! Till tomorrow!\""
    show girl hold dreamer tender at -2.05 1.6
    pause .8
    show girl letgo stand smile facing right
    move girl to 6 2.2 run 4
    camera at -.6 1.35 1.8 az -14 el 3 dist 5.6 fov 42 glide 2
    "She pressed both my hands warmly, nodded her head, and flew like an arrow down her side street. I stood still for a long time following her with my eyes."
    show dreamer stand tender facing 50 look sky
    dream .6 5
    camera dreamer az -20 el 0 dist 4 y 1.6 fov 40 glide 6
    "\"Till tomorrow! till tomorrow!\" was ringing in my ears as she vanished from my sight."
