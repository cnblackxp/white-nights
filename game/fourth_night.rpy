# WHITE NIGHTS: Fourth Night
#
# Constance Garnett's 1918 translation, complete and word for word (public domain).
# node tools/compare.js  checks these lines against the book.


label fourth_night:

    $ chapter = "Fourth Night"
    $ save_name = "How it has all ended"
    scene canal lonely with fade
    play music canal
    dream .15
    show girl rail sad at 0 .52 facing canal look none
    show dreamer stand tender at 6.5 1.7 facing left look girl
    move dreamer to 1.1 1.55 stroll 1.05
    camera at 1.6 1.3 1.2 az 20 el 3 dist 6.4 fov 41 cut
    "My God, how it has all ended! What it has all ended in! I arrived at nine o'clock. She was already there."
    camera girl az 34 el 2 dist 3.8 y 1.2 fov 38 glide 4
    "I noticed her a good way off; she was standing as she had been that first time, with her elbows on the railing, and she did not hear me coming up to her."
    d stand worry "\"Nastenka!\" I called to her, suppressing my agitation with an effort."
    show girl surprise surprised at .15 1.15 facing dreamer look dreamer
    camera both az 6 el 2 dist 3.6 y 1.32 fov 37 cut with dissolve
    "She turned to me quickly."
    n plead earnest "\"Well?\" she said. \"Well? Make haste!\""
    show dreamer stand worry
    "I looked at her in perplexity."
    show girl offerhand worry
    camera girl az 28 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n "\"Well, where is the letter? Have you brought the letter?\" she repeated clutching at the railing."
    camera dreamer az -26 el 1 dist 2.2 y 1.45 fov 33 glide 4
    d slump sad "\"No, there is no letter,\" I said at last. \"Hasn't he been to you yet?\" She turned fearfully pale and looked at me for a long time without moving."
    show girl clasp fright
    "I had shattered her last hope."
    camera girl az 24 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n stand sad look down "\"Well, God be with him,\" she said at last in a breaking voice; \"God be with him if he leaves me like that.\""
    show girl clasp cry
    "She dropped her eyes, then tried to look at me and could not. For several minutes she was struggling with her emotion."
    show girl sob cry tears at .1 .52 facing canal look none
    play sound sob
    camera girl az -140 el 4 dist 2.5 y 1.28 fov 35 cut with dissolve
    "All at once she turned away, leaning her elbows against the railing and burst into tears."
    camera both az 24 el 3 dist 4 y 1.25 fov 38 cut with dissolve
    d offerhand worry "\"Oh don't, don't!\" I began; but looking at her I had not the heart to go on, and what was I to say to her?"
    n "\"Don't try and comfort me,\" she said; \"don't talk about him; don't tell me that he will come, that he has not cast me off so cruelly and so inhumanly as he has."
    n "What for—what for? Can there have been something in my letter, that unlucky letter?\""
    show dreamer heart cry
    "At that point sobs stifled her voice; my heart was torn as I looked at her."
    show girl surprise cry at .15 1.15 facing dreamer look dreamer
    camera girl az 24 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n open cry "\"Oh, how inhumanly cruel it is!\" she began again. \"And not a line, not a line!"
    n plead cry "He might at least have written that he does not want me, that he rejects me—but not a line for three days!"
    n heart cry "How easy it is for him to wound, to insult a poor, defenceless girl, whose only fault is that she loves him! Oh, what I've suffered during these three days!"
    n "Oh, dear!"
    n shy cry look down "When I think that I was the first to go to him, that I humbled myself before him, cried, that I begged of him a little love! . . . and after that!"
    n gesture earnest notears look dreamer "Listen,\" she said, turning to me, and her black eyes flashed, \"it isn't so! It can't be so; it isn't natural."
    n plead worry "Either you are mistaken or I; perhaps he has not received the letter? Perhaps he still knows nothing about it?"
    n open worry "How could anyone—judge for yourself, tell me, for goodness' sake explain it to me, I can't understand it—how could any one behave with such barbarous coarseness as he has behaved to me?"
    n gesture sad "Not one word! Why, the lowest creature on earth is treated more compassionately."
    n surprise earnest "Perhaps he has heard something, perhaps some one has told him something about me,\" she cried, turning to me inquiringly: \"What do you think?\""
    camera both az 4 el 2 dist 3.3 y 1.32 fov 35 glide 4
    d heart earnest "\"Listen, Nastenka, I shall go to him tomorrow in your name.\""
    n clasp surprised "\"Yes?\""
    d gesture earnest "\"I will question him about everything; I will tell him everything.\""
    n plead surprised "\"Yes, yes?\""
    d open earnest "\"You write a letter. Don't say no, Nastenka, don't say no! I will make him respect your action, he shall hear all about it, and if——\""
    camera girl az 26 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n scold sad tears "\"No, my friend, no,\" she interrupted, \"Enough! Not another word, not another line from me—enough! I don't know him; I don't love him any more."
    n shy cry look down "I will . . . forget him.\""
    show girl sob cry
    "She could not go on."

label sit_here:

    $ save_name = "Sit here, Nastenka"
    show girl sit clasp cry tears at -2.25 1.12 facing -15 look down
    show dreamer sit plead worry at -2.95 1.12 facing 25 look girl
    camera both az 8 el 3 dist 3.2 y 1 fov 35 glide 4
    d "\"Calm yourself, calm yourself! Sit here, Nastenka,\" I said, making her sit down on the seat."
    n sit wipe sad "\"I am calm. Don't trouble. It's nothing! It's only tears, they will soon dry."
    n sit clasp sad look dreamer "Why, do you imagine I shall do away with myself, that I shall throw myself into the river?\""
    camera dreamer az 18 el 1 dist 2 y 1.14 fov 33 glide 4
    show dreamer sit heart cry
    "My heart was full: I tried to speak, but I could not."
    show girl hold dreamer
    camera both az -4 el 3 dist 3.2 y 1 fov 35 glide 4
    n sad "\"Listen,\" she said taking my hand. \"Tell me: you wouldn't have behaved like this, would you?"
    n "You would not have abandoned a girl who had come to you of herself, you would not have thrown into her face a shameless taunt at her weak foolish heart?"
    camera girl az -20 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit letgo plead cry "You would have taken care of her? You would have realized that she was alone, that she did not know how to look after herself,"
    n sit sob cry "that she could not guard herself from loving you, that it was not her fault, not her fault—that she had done nothing . . . Oh dear, oh dear!\""
    camera dreamer az 20 el 1 dist 2 y 1.14 fov 33 glide 4
    d sit plead cry "\"Nastenka!\" I cried at last, unable to control my emotion. \"Nastenka, you torture me! You wound my heart, you are killing me, Nastenka! I cannot be silent!"
    d sit heart earnest "I must speak at last, give utterance to what is surging in my heart!\""
    show dreamer rise heart earnest at -3.35 1.65 facing 70 look girl
    show girl sit surprise surprised notears look dreamer
    camera at -2.8 1.25 1.3 az 10 el 3 dist 3.7 fov 38 cut with dissolve
    "As I said this I got up from the seat. She took my hand and looked at me in surprise."
    n sit clasp surprised "\"What is the matter with you?\" she said at last."

label i_love_you:

    $ save_name = "It's impossible, but I love you"
    camera dreamer az 16 el 1 dist 2.4 y 1.46 fov 34 glide 4
    d stand earnest "\"Listen,\" I said resolutely. \"Listen to me, Nastenka! What I am going to say to you now is all nonsense, all impossible, all stupid!"
    d plead worry "I know that this can never be, but I cannot be silent. For the sake of what you are suffering now, I beg you beforehand to forgive me!\""
    camera girl az -14 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit wipe surprised "\"What is it? What is it?\" she said drying her eyes and looking at me intently, while a strange curiosity gleamed in her astonished eyes. \"What is the matter?\""
    play music romance
    dream .5 5
    camera dreamer az 20 el 0 dist 2 y 1.5 fov 32 glide 5
    d heart cry blush "\"It's impossible, but I love you, Nastenka! There it is! Now everything is told,\" I said with a wave of my hand."
    d stand sad look aside "\"Now you will see whether you can go on talking to me as you did just now, whether you can listen to what I am going to say to you.\" . . ."
    camera girl az -16 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit shy worry blush look aside "\"Well, what then?\" Nastenka interrupted me. \"What of it? I knew you loved me long ago, only I always thought that you simply liked me very much. . . . Oh dear, oh dear!\""
    camera at -2.8 1.25 1.3 az 6 el 3 dist 3.7 fov 38 glide 4
    d open cry look girl "\"At first it was simply liking, Nastenka, but now, now! I am just in the same position as you were when you went to him with your bundle."
    d heart sad "In a worse position than you, Nastenka, because he cared for no one else as you do.\""
    n sit surprise surprised look dreamer "\"What are you saying to me! I don't understand you in the least."
    n sit think worry "But tell me, what's this for; I don't mean what for, but why are you . . . so suddenly. . . . Oh dear, I am talking nonsense!"
    n sit shy shy look down "But you . . .\""
    "And Nastenka broke off in confusion. Her cheeks flamed; she dropped her eyes."
    camera dreamer az 14 el 1 dist 2.6 y 1.45 fov 35 glide 4
    d open worry noblush "\"What's to be done, Nastenka, what am I to do? I am to blame. I have abused your . . ."
    d heart earnest "But no, no, I am not to blame, Nastenka; I feel that, I know that, because my heart tells me I am right, for I cannot hurt you in any way, I cannot wound you!"
    d stand cry tears "I was your friend, but I am still your friend, I have betrayed no trust. Here my tears are falling, Nastenka. Let them flow, let them flow—they don't hurt anybody. They will dry, Nastenka.\""
    camera at -2.8 1.25 1.3 az 14 el 3 dist 3.6 fov 38 glide 4
    n sit offerhand worry look dreamer "\"Sit down, sit down,\" she said, making me sit down on the seat. \"Oh, my God!\""
    d gesture cry "\"No, Nastenka, I won't sit down; I cannot stay here any longer, you cannot see me again; I will tell you everything and go away."
    d slump sad look down "I only want to say that you would never have found out that I loved you. I should have kept my secret."
    d stand sad "I would not have worried you at such a moment with my egoism. No!"
    d open sad look girl "But I could not resist it now; you spoke of it yourself, it is your fault, your fault and not mine."
    d "You cannot drive me away from you. . . .\""
    n sit shy worry "\"No, no, I don't drive you away, no!\" said Nastenka, concealing her confusion as best she could, poor child."
    d bow sad "\"You don't drive me away? No! But I meant to run from you myself."
    camera dreamer az 18 el 1 dist 2.4 y 1.46 fov 34 glide 5
    d heart sad "I will go away, but first I will tell you all, for when you were crying here I could not sit unmoved, when you wept,"
    d open cry "when you were in torture at being—at being—I will speak of it, Nastenka—at being forsaken, at your love being repulsed, I felt that in my heart there was so much love for you, Nastenka, so much love!"
    d heart cry "And it seemed so bitter that I could not help you with my love, that my heart was breaking and I . . ."
    d plead cry "I could not be silent, I had to speak, Nastenka, I had to speak!\""
    camera girl az -16 el 1 dist 2 y 1.1 fov 32 glide 4
    n sit open tender noblush look dreamer "\"Yes, yes! tell me, talk to me,\" said Nastenka with an indescribable gesture. \"Perhaps you think it strange that I talk to you like this, but . . . speak!"
    n "I will tell you afterwards! I will tell you everything.\""
    camera at -2.8 1.25 1.3 az 8 el 3 dist 3.6 fov 38 glide 5
    d slump tender notears "\"You are sorry for me, Nastenka, you are simply sorry for me, my dear little friend! What's done can't be mended. What is said cannot be taken back."
    d gesture sad "Isn't that so? Well, now you know. That's the starting-point. Very well. Now it's all right, only listen."
    d think worry "When you were sitting crying I thought to myself (oh, let me tell you what I was thinking!), I thought, that (of course it cannot be, Nastenka), I thought that you . . ."
    d "I thought that you somehow . . . quite apart from me, had ceased to love him."
    d heart earnest "Then—I thought that yesterday and the day before yesterday, Nastenka—then I would—I certainly would—have succeeded in making you love me; you know, you said yourself, Nastenka, that you almost loved me."
    d stand sad look aside "Well, what next?"
    d heart tender look girl "Well, that's nearly all I wanted to tell you; all that is left to say is how it would be if you loved me, only that, nothing more!"
    d bow tender "Listen, my friend—for any way you are my friend—I am, of course, a poor, humble man, of no great consequence;"
    camera dreamer az 22 el 0 dist 2.2 y 1.48 fov 33 glide 6
    d open tender "but that's not the point (I don't seem to be able to say what I mean, Nastenka, I am so confused), only I would love you, I would love you so,"
    d heart tender "that even if you still loved him, even if you went on loving the man I don't know, you would never feel that my love was a burden to you."
    d heart cry tears "You would only feel every minute that at your side was beating a grateful heart, a warm heart ready for your sake. . . . Oh Nastenka, Nastenka!"
    d "What have you done to me?\""

label drying_her_tears:

    $ save_name = "Come along, get up, come with me"
    show girl rise offerhand tender at -2.25 1.7 facing left look dreamer
    show dreamer facing right look girl
    camera both az 6 el 2 dist 3.3 y 1.32 fov 35 glide 4
    n "\"Don't cry; I don't want you to cry,\" said Nastenka, getting up quickly from the seat."
    show girl wipe tender
    n "\"Come along, get up, come with me, don't cry, don't cry,\" she said, drying her tears with her handkerchief; \"let us go now; maybe I will tell you something. . . ."
    show dreamer offer cry notears at 3.4 1.45 facing left look girl
    show girl stand sad at 3.3 1.93 facing left arm dreamer look down
    move dreamer girl along -.5
    camera both az -44 el 2 dist 3.6 y 1.32 fov 37 cut with dissolve
    n "If he has forsaken me now, if he has forgotten me, though I still love him (I do not want to deceive you) . . . but listen, answer me."
    n look dreamer "If I were to love you, for instance, that is, if I only. . . . Oh my friend, my friend!"
    n worry "To think, to think how I wounded you, when I laughed at your love, when I praised you for not falling in love with me. Oh dear!"
    n sad "How was it I did not foresee this, how was it I did not foresee this, how could I have been so stupid? But . . ."
    n earnest "Well, I have made up my mind, I will tell you.\""
    show girl letgo clasp worry at .35 1.55 facing left look dreamer
    show dreamer stand sad at -.35 1.5 facing right look girl
    camera both az 10 el 2 dist 3.5 y 1.34 fov 37 cut with dissolve
    camera both az 12 el 2 dist 3.3 y 1.32 fov 35 glide 4
    d gesture sad "\"Look here, Nastenka, do you know what? I'll go away, that's what I'll do. I am simply tormenting you."
    d heart sad "Here you are remorseful for having laughed at me, and I won't have you . . . in addition to your sorrow. . . ."
    d bow sad "Of course it is my fault, Nastenka, but good-bye!\""
    n plead earnest "\"Stay, listen to me: can you wait?\""
    d surprise surprised "\"What for? How?\""
    camera girl az -24 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n heart sad "\"I love him; but I shall get over it, I must get over it, I cannot fail to get over it; I am getting over it, I feel that. . . ."
    n gesture fierce "Who knows? Perhaps it will all end today, for I hate him, for he has been laughing at me, while you have been weeping here with me,"
    n heart tender "for you have not repulsed me as he has, for you love me while he has never loved me, for in fact, I love you myself. . . ."
    n open tender tears "Yes, I love you!"
    n plead tender "I love you as you love me; I have told you so before, you heard it yourself—I love you because you are better than he is, because you are nobler than he is, because, because he——\""
    show dreamer embrace tender blush at -.17 1.5
    show girl lean cry at .17 1.52
    play sound sob
    camera both az 14 el 1 dist 2.8 y 1.36 fov 35 glide 4
    "The poor girl's emotion was so violent that she could not say more; she laid her head upon my shoulder, then upon my bosom, and wept bitterly."
    "I comforted her, I persuaded her, but she could not stop crying; she kept pressing my hand, and saying between her sobs: \"Wait, wait, it will be over in a minute!"
    n "I want to tell you . . . you mustn't think that these tears—it's nothing, it's weakness, wait till it's over.\" . . ."
    show dreamer offer worry noblush at 3.4 1.45 facing left look girl
    show girl stand sad notears at 3.3 1.93 facing left arm dreamer look down
    move dreamer girl along -.45
    camera both az -40 el 3 dist 4 y 1.34 fov 38 cut with dissolve
    "At last she left off crying, dried her eyes and we walked on again. I wanted to speak, but she still begged me to wait."
    "We were silent. . . . At last she plucked up courage and began to speak."

label like_this:

    $ save_name = "It's like this"
    show girl letgo clasp sad at .35 1.55 facing left look dreamer
    show dreamer stand worry at -.35 1.5 facing right look girl
    camera both az 8 el 2 dist 3.4 y 1.34 fov 36 cut with dissolve
    camera girl az -26 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n "\"It's like this,\" she began in a weak and quivering voice, in which, however, there was a note that pierced my heart with a sweet pang;"
    n plead earnest "\"don't think that I am so light and inconstant, don't think that I can forget and change so quickly."
    n heart earnest "I have loved him for a whole year, and I swear by God that I have never, never, even in thought, been unfaithful to him. . . ."
    n clasp sad tears "He has despised me, he has been laughing at me—God forgive him! But he has insulted me and wounded my heart. I . . ."
    n stand earnest "I do not love him, for I can only love what is magnanimous, what understands me, what is generous; for I am like that myself and he is not worthy of me—well, that's enough of him."
    n gesture sad "He has done better than if he had deceived my expectations later, and shown me later what he was. . . . Well, it's over!"
    camera both az 6 el 2 dist 3.3 y 1.32 fov 35 glide 4
    show girl hold dreamer
    n notears tender "But who knows, my dear friend,\" she went on pressing my hand, \"who knows, perhaps my whole love was a mistaken feeling, a delusion—perhaps it began in mischief, in nonsense, because I was kept so strictly by grandmother?"
    n "Perhaps I ought to love another man, not him, a different one, who would have pity on me and . . . and . . ."
    n shy "But don't let us say any more about that,\" Nastenka broke off, breathless with emotion, \"I only wanted to tell you . . ."
    camera girl az -22 el 1 dist 2.1 y 1.34 fov 33 glide 4
    n letgo heart earnest "I wanted to tell you that if, although I love him (no, did love him), if, in spite of this you still say. . . ."
    n plead earnest "If you feel that your love is so great that it may at last drive from my heart my old feeling—if you will have pity on me—if you do not want to leave me alone to my fate,"
    n heart tender tears "without hope, without consolation—if you are ready to love me always as you do now—I swear to you that gratitude . . . that my love will be at last worthy of your love. . . ."
    dream .7 5
    n offerhand tender "Will you take my hand?\""
    show girl hold dreamer
    show dreamer cry tears
    camera both az 0 el 2 dist 3.3 y 1.32 fov 35 glide 4
    d "\"Nastenka!\" I cried breathless with sobs. \"Nastenka, oh Nastenka!\""
    n letgo wipe laugh "\"Enough, enough! Well, now it's quite enough,\" she said, hardly able to control herself. \"Well, now all has been said, hasn't it? Hasn't it? You are happy—I am happy too."
    n heart smile "Not another word about it, wait; spare me . . . talk of something else, for God's sake.\""
    d heart joy "\"Yes, Nastenka, yes! Enough about that, now I am happy. I——Yes, Nastenka, yes, let us talk of other things, let us make haste and talk. Yes! I am ready.\""
    show girl notears smile
    show dreamer notears

label like_children:

    $ save_name = "We were like children"
    scene canal night with fade
    play music romance
    dream .7
    show dreamer offer joy at 3 1.45 facing left look girl
    show girl stand laugh at 2.9 1.93 facing left arm dreamer look dreamer
    move dreamer girl along -.8 lightstep
    camera both az -34 el 3 dist 5 y 1.45 fov 40 cut
    "And we did not know what to say: we laughed, we wept, we said thousands of things meaningless and incoherent;"
    camera both az -20 el 4 dist 6.4 y 1.6 fov 42 glide 6
    "at one moment we walked along the pavement, then suddenly turned back and crossed the road; then we stopped and went back again to the embankment; we were like children."
    camera dreamer az -64 el 1 dist 2.4 y 1.44 fov 34 cut with dissolve
    d smile "\"I am living alone now, Nastenka,\" I began, \"but tomorrow! Of course you know, Nastenka, I am poor, I have only got twelve hundred roubles, but that doesn't matter.\""
    camera girl az -66 el 1 dist 2.3 y 1.34 fov 34 glide 4
    n smile "\"Of course not, and granny has her pension, so she will be no burden. We must take granny.\""
    camera both az -52 el 2 dist 3.2 y 1.32 fov 36 glide 4
    d joy "\"Of course we must take granny. But there's Matrona.\""
    n laugh "\"Yes, and we've got Fyokla too!\""
    d smile "\"Matrona is a good woman, but she has one fault: she has no imagination, Nastenka, absolutely none; but that doesn't matter.\""
    n smile "\"That's all right—they can live together; only you must move to us tomorrow.\""
    d surprised "\"To you? How so? All right, I am ready.\""
    n joy "\"Yes, hire a room from us. We have a top floor, it's empty."
    n smile "We had an old lady lodging there, but she has gone away; and I know granny would like to have a young man."
    camera girl az -70 el 1 dist 2.2 y 1.34 fov 33 glide 4
    n laugh "I said to her, 'Why a young man?' And she said, 'Oh, because I am old; only don't you fancy, Nastenka, that I want him as a husband for you.'"
    n shy blush "So I guessed it was with that idea.\""
    d joy "\"Oh, Nastenka!\""
    show girl laugh noblush
    "And we both laughed."
    show girl letgo stand smile at .35 1.55 facing left look dreamer
    show dreamer stand smile at -.35 1.5 facing right look girl
    camera both az -10 el 2 dist 3.4 y 1.33 fov 36 cut with dissolve
    n "\"Come, that's enough, that's enough. But where do you live? I've forgotten.\""
    d gesture smile "\"Over that way, near X bridge, Barannikov's Buildings.\""
    n surprised "\"It's that big house?\""
    d smile "\"Yes, that big house.\""
    n clasp smile "\"Oh, I know, a nice house; only you know you had better give it up and come to us as soon as possible.\""
    d heart joy "\"Tomorrow, Nastenka, tomorrow; I owe a little for my rent there, but that doesn't matter. I shall soon get my salary.\""
    n open joy "\"And do you know I will perhaps give lessons; I will learn something myself and then give lessons.\""
    d open joy "\"Capital! And I shall soon get a bonus.\""
    n clasp laugh "\"So by tomorrow you will be my lodger.\""
    d gesture joy "\"And we will go to The Barber of Seville, for they are soon going to give it again.\""
    n stand smile "\"Yes, we'll go,\" said Nastenka, \"but better see something else and not The Barber of Seville.\""
    d surprise shy "\"Very well, something else. Of course that will be better, I did not think——\""

label delirium:

    $ save_name = "A sort of delirium"
    scene canal night with dissolve
    dream .95
    effect uproot .5
    show dreamer offer tender at 6 1.45 facing left look girl
    show girl stand tender at 5.9 1.93 facing left arm dreamer look sky
    move dreamer girl along -.6
    camera both az -26 el 2 dist 6 y 1.8 fov 42 cut
    "As we talked like this we walked along in a sort of delirium, a sort of intoxication, as though we did not know what was happening to us."
    camera both az -40 el 1 dist 3.6 y 1.4 fov 38 glide 7
    "At one moment we stopped and talked for a long time at the same place; then we went on again, and goodness knows where we went; and again tears and again laughter."
    "All of a sudden Nastenka would want to go home, and I would not dare to detain her but would want to see her to the house;"
    effect uproot off
    dream .4 4
    show dreamer stand tender at -3.5 1.7 facing right look girl
    show girl letgo stand sad at -1.7 1.8 facing left look down
    camera at -2.6 1.3 1.5 az 6 el 3 dist 4.4 fov 39 cut with dissolve
    "we set off, and in a quarter of an hour found ourselves at the embankment by our seat."
    show girl clasp sad tears
    show dreamer stand worry
    "Then she would sigh, and tears would come into her eyes again; I would turn chill with dismay. . . ."
    show girl hold dreamer smile notears at -2.75 1.75
    show dreamer tender
    "But she would press my hand and force me to walk, to talk, to chatter as before."
    camera both az 8 el 2 dist 3.3 y 1.32 fov 35 glide 4
    n letgo stand smile "\"It's time I was home at last; I think it must be very late,\" Nastenka said at last. \"We must give over being childish.\""
    d heart joy "\"Yes, Nastenka, only I shan't sleep tonight; I am not going home.\""
    n smile "\"I don't think I shall sleep either; only see me home.\""
    d bow smile "\"I should think so!\""
    n scold laugh "\"Only this time we really must get to the house.\""
    d gesture smile "\"We must, we must.\""
    n scold smile "\"Honour bright? For you know one must go home some time!\""
    d bow laugh "\"Honour bright,\" I answered laughing."
    n offerhand joy "\"Well, come along!\""

label what_a_blue_sky:

    $ save_name = "What a blue sky, what a moon"
    scene canal night with dissolve
    dream .5
    effect moon
    show dreamer offer joy at .1 1.45 facing canal look none
    show girl stand tender at -.42 1.5 facing canal look none
    camera at 0 2.6 -4 az 6 el -4 dist 10.4 fov 46 cut
    d "\"Come along! Look at the sky, Nastenka. Look! Tomorrow it will be a lovely day; what a blue sky, what a moon!"
    effect cloud
    d "Look; that yellow cloud is covering it now, look, look! No, it has passed by. Look, look!\""
    effect cloud off
    play music canal
    show girl stand fright facing right look none
    show dreamer stand worry facing left look girl
    show lodger stand neutral at 9 2.7 facing left wear hat top
    move lodger to 2 2.7 stroll 1.35
    camera girl az 16 el 2 dist 3.2 y 1.38 fov 37 cut with dissolve
    "But Nastenka did not look at the cloud; she stood mute as though turned to stone; a minute later she huddled timidly close up to me."
    show girl hold dreamer worry at -.3 1.5
    "Her hand trembled in my hand; I looked at her. She pressed still more closely to me."
    show lodger look girl
    camera at .6 1.35 1.9 az -14 el 3 dist 5.4 fov 41 glide 3
    "At that moment a young man passed by us. He suddenly stopped, looked at us intently, and then again took a few steps on. My heart began throbbing."
    camera dreamer az -30 el 1 dist 2.2 y 1.45 fov 33 glide 4
    d stand worry "\"Who is it, Nastenka?\" I said in an undertone."
    camera girl az 20 el 1 dist 2.1 y 1.34 fov 33 cut with dissolve
    n fright "\"It's he,\" she answered in a whisper, huddled up to me, still more closely, still more tremulously. . . . I could hardly stand on my feet."
    show lodger offerhand surprised facing girl look girl
    camera at .8 1.35 1.9 az -10 el 3 dist 5 fov 40 cut with dissolve
    "\"Nastenka, Nastenka! It's you!\" I heard a voice behind us and at the same moment the young man took several steps towards us."

label he_took_her:

    $ save_name = "Utterly crushed"
    play music danger
    show girl letgo surprise surprised at -.1 1.7 facing lodger look lodger
    move girl to 1.62 2.65 rush 3.4
    show lodger open tender facing girl
    show dreamer stand fright facing right look girl
    camera at .8 1.35 1.9 az -20 el 3 dist 5 fov 40 glide 2
    "My God, how she cried out! How she started! How she tore herself out of my arms and rushed to meet him! I stood and looked at them, utterly crushed."
    show lodger embrace tender at 1.98 2.68 facing left look girl
    show girl lean closed at 1.64 2.66 facing right look none
    camera both az -16 el 2 dist 4.6 y 1.36 fov 39 glide 3
    "But she had hardly given him her hand, had hardly flung herself into his arms, when she turned to me again,"
    play music romance
    show lodger stand surprised look girl
    show girl neck tender tears at .08 1.62 facing dreamer look dreamer
    show dreamer embrace cry tears at -.26 1.5 facing girl look girl
    camera girl az 24 el 1 dist 2.6 y 1.42 fov 35 cut with dissolve
    "was beside me again in a flash, and before I knew where I was she threw both arms round my neck and gave me a warm, tender kiss."
    show dreamer offerhand cry facing right look girl
    show girl notears stand tender facing lodger
    move girl to 1.6 2.6 run 3.6
    camera at 1 1.35 2 az -14 el 3 dist 5 fov 40 cut with dissolve
    "Then, without saying a word to me, she rushed back to him again, took his hand, and drew him after her."
    show girl facing right hold lodger look lodger
    show lodger facing right look girl
    move lodger girl to 16 3 stroll 1.15
    show dreamer stand cry facing right look none
    play music farewell
    dream .2 5
    camera at 0 1.7 1.5 az -26 el 4 dist 7.4 fov 43 glide 8
    "I stood a long time looking after them. At last the two vanished from my sight."
