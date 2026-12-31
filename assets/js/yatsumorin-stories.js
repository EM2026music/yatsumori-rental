/* ============================================================
   やつもりんの物語（5つ）　pages/yatsumorin-game.html で使う
   ------------------------------------------------------------
   ・はじめるたびに、この中から1つがランダムで選ばれる（全部見るまで同じ話は出ない）。
   ・文章は L("日本語", "English", "繁體中文") の形。3つとも直すこと。
   ・1つの話 = 題名(title)・結末の名前(endings)・場面(scenes)・結末(finales)
   ・場面：pic＝絵、front＝手前に重ねる人物、stand＝立ち絵、cut＝ななめの差しこみ、
           cg＝見せ場の たて長の絵、rope＝ゴンドラ、fx＝霧や湯気、tap＝手で遊ぶ所、
           focus＝スマホで絵のどこを見せるか（左0〜右100）、zoom＝[横%, たて%, 倍率] で寄る
   ・本音：セリフに in: L(…) を付けると、「本音をのぞく」で見られる心の声になる（1話に3回まで。見たものは記録に残る）。
           how: "pout"＝すねた顔、"joy"＝うれしいのをかくす顔、書かなければ照れた顔
   ・甘くしすぎない：やつもりんは、恋人ではなく「口のわるい、店の子」。すぐに照れたり、「きみと一緒がいい」と言ったりしない。
     心の声は、雪・道具・食べもの・見栄のおかしな本音を中心に。あたたかい一言は、1話に1か所くらい（いちばん良い結末）。
   ・返事：[ 文, 絆がふえる数, [反応のセリフ], 反応の絵や おぼえておく言葉 ]
   ・セリフ：文だけ、または [文, { pic, front, stand, cg, fx, se, item, album, shake, focus, face, near }]
     ＝そのセリフのときに、絵や音をかえる。{name} は、返事で決まった名前に入れかわる。
     face＝立ち絵の表情（tere 照れ・wow おどろき・sad ジト目やしょんぼり・joy 笑顔・nico にっこり）、
     near: 1＝その間だけ、背景をぼかして顔に寄る。chibi＝題名と結末に出る、ちびやつもりん
   ・結末は、絆がほぼ満点 → 3つめ、半分以上 → 2つめ、それ以外 → 1つめ。
   ============================================================ */
"use strict";
const YATSUMORI_STORIES = (L) => [
  {
    id: "first",
    chibi: "hi",
    title: L("はじめての雪山", "First Day on the Snow", "第一次的雪山"),
    endings: [
      L("また明日", "See You Tomorrow", "明天見"),
      L("ふたりの足あと", "Two Sets of Footprints", "兩人的腳印"),
      L("流れ星の約束", "A Promise on a Shooting Star", "流星之約"),
    ],
    scenes: [
      {
        pic: "lodge",
        time: "07:50",
        place: L("レンタルショップ", "Rental shop", "租借店"),
        say: [
          L("……遅い。", "…You're late.", "……好慢。"),
          [
            L(
              "って、まだ約束の10分前か。\nわたしが早すぎただけ。",
              "Oh. It's still ten minutes early.\nI'm just way too early.",
              "咦，離約定的時間還有10分鐘。\n是我來得太早了。",
            ),
            { in: L("ほんとは、30分前からいた。\n……言わない。", "I've been here for thirty minutes.\n…Not telling.", "其實我30分鐘前就到了。\n……才不說。") },
          ],
          [
            L(
              "べつに、楽しみで早起きしたとかじゃないから。",
              "It's not like I got up early because I was excited or anything.",
              "我才不是因為太期待才早起的。",
            ),
            {
              in: L(
                "4時に、目がさめた。\n新雪の日は、いつもこう。",
                "I woke up at 4.\nI always do when there's fresh snow.",
                "4點就醒了。\n下新雪的日子總是這樣。",
              ),
              how: "joy",
              face: "nico",
              near: 1,
            },
          ],
        ],
        ask: [
          [
            L("楽しみで、早く来ちゃった", "I was excited, so I came early", "太期待，就提早來了"),
            1,
            [[L("……ふーん。\nやる気、あるじゃん。", "…Huh.\nSo you're serious about this.", "……哦。\n很有幹勁嘛。"), { face: "joy", near: 1 }]],
          ],
          [
            L("待たせて、ごめん", "Sorry to keep you waiting", "抱歉，讓妳久等了"),
            1,
            [
              [
                L(
                  "謝らなくていいってば。\n……まだ、10分前だし。",
                  "You don't have to apologize.\n…You're still ten minutes early.",
                  "就說不用道歉了。\n……現在還早10分鐘啦。",
                ),
                { face: "nico", near: 1 },
              ],
            ],
          ],
          [
            L("あと10分、寝てくる", "I'll go nap for ten more minutes", "那我再去睡10分鐘"),
            0,
            [
              [
                L(
                  "ちょっと！　帰ろうとしないで。\n……冗談、だよね？",
                  "Hey! Don't you dare leave.\n…You're joking, right?",
                  "喂！不要回去啦。\n……你是開玩笑的吧？",
                ),
                { face: "wow", near: 1 },
              ],
            ],
          ],
        ],
      },
      {
        pic: "rental",
        time: "08:00",
        place: L("レンタルショップ", "Rental shop", "租借店"),
        say: [
          L(
            "はい、ブーツ。\nはいたら、かかとを床にトントンして。",
            "Here, your boots.\nPut them on, then tap your heels on the floor.",
            "來，你的雪靴。\n穿上後，用腳跟在地板上敲幾下。",
          ),
        ],
        tap: "boots",
        more: [
          L("そう、上手。\nかかとが浮かなければ、合格。", "Yeah, like that.\nIf your heels don't lift, you pass.", "對，很好。\n腳跟不會浮起來就合格。"),
          L("きつくない？　正直に言って。", "Too tight? Be honest.", "會不會太緊？老實說。"),
        ],
        ask: [
          [
            L("右だけ、ちょっと痛い", "Just the right one hurts a little", "只有右腳有點痛"),
            1,
            [
              [
                L(
                  "言ってくれてよかった。\nがまんすると、一日だいなしだから。",
                  "Glad you said so.\nPutting up with it ruins the whole day.",
                  "還好你有說。\n硬忍的話，一整天都會毀掉。",
                ),
                { face: "nico", near: 1 },
              ],
              [
                L(
                  "こっちの一足は？　……ぴったり？\nふふ、さすがわたし。",
                  "How about this pair? …Perfect?\nHeh. I'm good.",
                  "這雙呢？……剛剛好？\n呵呵，不愧是我。",
                ),
                { face: "joy", near: 1 },
              ],
            ],
          ],
          [
            L("緊張して、よくわからない", "I'm too nervous to tell", "太緊張了，感覺不出來"),
            1,
            [
              L("じゃあ、一回座ろ。深呼吸。", "Then let's sit down. Deep breath.", "那先坐下來。深呼吸。"),
              [
                L(
                  "……わたしも初日、左右逆にはいたし。\n内緒ね。",
                  "…On my first day, I put them on the wrong feet.\nThat's a secret, okay?",
                  "……我第一天也把左右穿反了。\n要保密喔。",
                ),
                { face: "nico", near: 1 },
              ],
            ],
          ],
          [
            L("だ、大丈夫……たぶん", "I-I'm fine… probably", "沒、沒問題……大概"),
            0,
            [
              [
                L(
                  "今の「たぶん」、聞こえたから。\nほら、もう一回見せて。",
                  "I heard that “probably.”\nCome on, show me again.",
                  "剛剛那句「大概」，我聽到了。\n來，再讓我看一次。",
                ),
                { face: "sad", near: 1 },
              ],
            ],
          ],
        ],
      },
      {
        pic: "gear",
        time: "08:20",
        place: L("板の作業台", "Workbench", "雪板工作檯"),
        cut: "stand",
        say: [
          [
            L("見て。これ、わたしの板。\n「8」が入ってるの。", "Look. This is my board.\nIt has an “8” on it.", "你看。這是我的板子。\n上面有「8」喔。"),
            { face: "joy" },
          ],
          [
            L("昨日の夜、みがいといた。\n……きみの分も。", "I polished it last night.\n…Yours, too.", "昨天晚上保養好了。\n……你的也是。"),
            {
              in: L(
                "きみのほうが、ぴかぴかになった。\n……ちょっと、くやしい。",
                "Yours came out shinier.\n…That's a little annoying.",
                "你那塊擦得比較亮。\n……有點不甘心。",
              ),
              how: "pout",
              face: "nico",
            },
          ],
          L(
            "ひとつだけ覚えて。\n板をつけるのは、前の足から。",
            "Just remember one thing.\nStrap in your front foot first.",
            "只要記住一件事。\n穿板要從前腳開始。",
          ),
        ],
        ask: [
          [
            L("前の足から、だね", "Front foot first, got it", "從前腳開始，對吧"),
            1,
            [[L("そう。\n……ちゃんと聞いてるじゃん。", "Right.\n…So you do listen.", "對。\n……你有認真聽嘛。"), { face: "nico" }]],
          ],
          [
            L("きれいな板だね", "That's a beautiful board", "好漂亮的板子"),
            1,
            [
              [L("でしょ。毎日、手入れしてるから。", "Right? I take care of it every day.", "對吧。我每天都有保養。"), { face: "joy" }],
              [L("……前の足から、だからね？", "…Front foot first, okay?", "……要從前腳開始喔，知道嗎？"), { face: "sad" }],
            ],
          ],
        ],
      },
      {
        pic: "mountain",
        time: "09:20",
        place: L("ロープウェイ乗り場", "Ropeway station", "纜車站"),
        rope: 1,
        stand: "stand",
        say: [
          L("静かでしょ。\nこの時間、けっこう好き。", "Quiet, isn't it?\nI kind of like this time of day.", "很安靜吧。\n這個時間，我還滿喜歡的。"),
          [
            L(
              "帰りは、ココア飲も。\nわたしのは、マシュマロ三つ。",
              "Let's have cocoa on the way back.\nThree marshmallows in mine.",
              "回來的時候，喝熱可可吧。\n我的要三顆棉花糖。",
            ),
            {
              in: L("三つは、ゆずれない。\n……テストに出すよ。", "Three. Non-negotiable.\n…This will be on the test.", "三顆，不能讓步。\n……考試會考喔。"),
              how: "pout",
              face: "nico",
            },
          ],
          [
            L(
              "二つじゃ足りないし、四つだとあふれるの。\n……なに笑ってるの。",
              "Two isn't enough, and four overflows.\n…What are you laughing at?",
              "兩顆不夠，四顆會滿出來。\n……你在笑什麼。",
            ),
            { face: "sad" },
          ],
          L("ね、あの山のてっぺん。\n何の形に見える？", "Hey, the top of that mountain.\nWhat does it look like to you?", "欸，那座山的山頂。\n你覺得像什麼？"),
        ],
        ask: [
          [
            L("やつもりんの帽子", "Your hat, Yatsumorin", "Yatsumorin 的帽子"),
            1,
            [
              [L("ほんとだ、ポンポンまである。", "You're right. It even has the pom-pom.", "真的耶，連毛球都有。"), { face: "joy" }],
              [
                L(
                  "……山が、帽子に似てるのか。\n帽子が、山に似てるのか。",
                  "…Does the mountain look like my hat,\nor my hat like the mountain?",
                  "……是山像帽子，\n還是帽子像山呢。",
                ),
                { face: "nico" },
              ],
            ],
          ],
          [
            L("おにぎり。お腹すいた", "A rice ball. I'm hungry", "飯糰。我餓了"),
            1,
            [
              [
                L(
                  "あはは！　もう？\n……あとで、わたしの半分あげる。",
                  "Ahaha! Already?\n…I'll give you half of mine later.",
                  "啊哈哈！已經餓了？\n……等一下，我的分你一半。",
                ),
                { face: "joy" },
              ],
            ],
          ],
          [
            L("ただの山", "Just a mountain", "就是一座山"),
            0,
            [
              [
                L("夢がないなあ。\n……もう一回、よく見て。", "No imagination at all.\n…Look again. Properly.", "真沒想像力。\n……再仔細看一次。"),
                { face: "sad" },
              ],
            ],
          ],
        ],
      },
      {
        pic: "kv",
        time: "10:00",
        place: L("山頂", "The summit", "山頂"),
        rope: 1,
        say: [
          L("着いた。\n……ね、来てよかったでしょ。", "We're here.\n…See? Glad you came, right?", "到了。\n……欸，有來真好吧？"),
          [L("鼻、赤いよ。\n……わたしも？　うそ。", "Your nose is red.\n…Mine too? No way.", "你的鼻子好紅。\n……我也是？騙人。"), { face: "wow", near: 1 }],
          L(
            "じゃあ準備。\n板は、どっちの足からつけるんだっけ？",
            "Okay, let's gear up.\nWhich foot do you strap in first?",
            "那來準備吧。\n穿板是從哪隻腳開始？",
          ),
        ],
        ask: [
          [
            L("うしろの足から", "The back foot", "從後腳"),
            0,
            [
              [
                L(
                  "逆。前の足から。\n……ほら、つかまっていいから。",
                  "Other way. Front foot first.\n…Here, you can hold on to me.",
                  "相反。從前腳開始。\n……來，你可以扶著我。",
                ),
                { face: "nico", near: 1 },
              ],
            ],
          ],
          [
            L("前の足から", "The front foot", "從前腳"),
            1,
            [
              [
                L("正解。\n……言ったこと、覚えてたんだ。", "Correct.\n…You remembered what I said.", "答對了。\n……我說的話，你有記得。"),
                { face: "nico", near: 1 },
              ],
              [
                L("べつに、うれしくないけど。", "Not that I'm happy about it.", "我才沒有很開心。"),
                {
                  in: L("……わたし、教えるの、\n天才かもしれない。", "…I might be\na genius teacher.", "……我搞不好是\n教學天才。"),
                  how: "joy",
                  face: "joy",
                  near: 1,
                },
              ],
            ],
          ],
          [
            L("両足、いっぺんに", "Both at once", "兩腳一起"),
            0,
            [
              [
                L(
                  "それ、転ぶやつ。\nちょっと見てみたいけど。……前の足から、ね。",
                  "That's how you fall over.\nI'd kind of like to see it. …Front foot first, okay?",
                  "那樣會跌倒啦。\n雖然我有點想看。……從前腳開始喔。",
                ),
                { face: "sad", near: 1 },
              ],
            ],
          ],
        ],
      },
      {
        pic: "ride",
        time: "10:20",
        place: L("はじめの一本", "First run", "第一趟"),
        say: [
          L(
            "転びそうになったら、手はグー。\nあと、足もとじゃなくて、前を見て。",
            "If you're about to fall, make fists.\nAnd look ahead, not at your feet.",
            "快跌倒的時候，手要握拳。\n還有，不要看腳下，要看前面。",
          ),
          [
            L("あの青い旗まで。\n……どうする？", "Down to that blue flag.\n…How do you want to do it?", "滑到那支藍色旗子。\n……你想怎麼滑？"),
            {
              in: L(
                "わたしは、はじめての日、\nあの旗まで、5回転んだ。",
                "On my first day, I fell five times\nbefore that flag.",
                "我第一次滑的那天，\n到那面旗子前摔了5次。",
              ),
              how: "pout",
            },
          ],
        ],
        ask: [
          [
            L("最初だけ、手を貸して", "Give me a hand to start", "一開始扶我一下"),
            1,
            [
              [L("しょうがないな。\n……最初だけ、だからね。", "Fine.\n…Just to start, okay?", "真拿你沒辦法。\n……只有一開始喔。"), { face: "nico", near: 1 }],
              [
                L("……ほら。もう、離してるよ。\n気づかなかった？", "…See? I already let go.\nDidn't you notice?", "……你看。我早就放手了。\n你沒發現嗎？"),
                { face: "joy", near: 1 },
              ],
            ],
          ],
          [
            L("ひとりで行ってみる", "I'll try it on my own", "我自己滑滑看"),
            1,
            [
              [L("いいね、その顔。\n……行っておいで。", "I like that look.\n…Go on, then.", "不錯嘛，這個表情。\n……去吧。"), { face: "nico", near: 1 }],
              [
                L(
                  "三回転んで、四回立った。\n見てたよ、ぜんぶ。",
                  "You fell three times and got up four.\nI saw it all.",
                  "跌倒三次，站起來四次。\n我全都看到了喔。",
                ),
                { face: "joy", near: 1 },
              ],
            ],
          ],
        ],
      },
      {
        pic: "ride",
        time: "14:30",
        place: L("白樺コース", "Birch course", "白樺雪道"),
        say: [
          L(
            "だいぶ慣れてきたね。\nじゃあ、お手本見せてあげる。",
            "You're getting the hang of it.\nOkay, let me show you how it's done.",
            "你滑得越來越順了。\n那我示範給你看。",
          ),
          [
            L("いくよ。\n……ちゃんと、見ててよ？", "Here I go.\n…Make sure you watch, okay?", "要滑囉。\n……要好好看著喔？"),
            { how: "joy", in: L("かっこいいとこ、見せるんだから。", "I'm going to look so cool.", "我要讓你看看我帥氣的樣子。") },
          ],
        ],
        fall: 1,
        more: [L("……見た？", "…Did you see that?", "……你看到了？")],
        ask: [
          [
            L("だまって、手を貸す", "Quietly offer a hand", "默默伸出手"),
            1,
            [
              [L("……ありがと。", "…Thanks.", "……謝謝。"), { face: "tere", near: 1 }],
              [
                L("朝は、わたしが教える側だったのに。\n……変なの。", "This morning, I was the one teaching you.\n…Weird.", "早上明明是我在教你的。\n……好奇怪。"),
                { face: "sad", near: 1 },
              ],
            ],
            { pic: "cover" },
          ],
          [
            L("見てなかったことにする", "Pretend you didn't see", "當作沒看到"),
            1,
            [
              [
                L("……そういうの、\nやさしいって言うんだよ。", "…You know,\nthat's what people call kind.", "……這種的，\n就叫做溫柔喔。"),
                { face: "nico", near: 1 },
              ],
              [L("たぶん。", "Probably.", "大概吧。"), { face: "nico", near: 1 }],
            ],
            { pic: "cover" },
          ],
          [
            L("笑ってしまう", "Burst out laughing", "忍不住笑出來"),
            1,
            [
              [L("わ、笑うなー！", "D-don't laugh!", "不、不准笑啦！"), { face: "wow", near: 1 }],
              [
                L("……もう。\n次は、ぜったい転ばないから。", "…Geez.\nI won't fall next time. No way.", "……真是的。\n下次我絕對不會摔倒。"),
                { face: "nico", near: 1 },
              ],
            ],
            { pic: "cover" },
          ],
        ],
      },
      {
        pic: "dusk",
        time: "16:40",
        place: L("山小屋のテラス", "Lodge terrace", "山屋露台"),
        say: [
          L(
            "あー、滑った、滑った。\n……足、ぷるぷるしてない？",
            "Ahh, what a day of riding.\n…Aren't your legs shaking?",
            "啊，滑得好過癮。\n……你的腳有沒有在發抖？",
          ),
          [
            L("おかわりのココア、買ってきてくれるの？", "You're getting me another cocoa?", "你要幫我再買一杯熱可可嗎？"),
            {
              in: L("ほんとは、わたしの足も、ぷるぷる。\n……立てない。", "My legs are jelly, too.\n…I can't stand up.", "其實我的腳也在抖。\n……站不起來。"),
              how: "pout",
            },
          ],
          L("じゃあ……わたしの、覚えてる？", "Then… do you remember how I like mine?", "那……我喜歡的口味，你記得嗎？"),
        ],
        ask: [
          [
            L("マシュマロ二つ", "Two marshmallows", "兩顆棉花糖"),
            0,
            [
              [
                L(
                  "おしい。\n……でも、きみの一個もらうから、いい。",
                  "So close.\n…But I'll take one of yours, so it's fine.",
                  "可惜。\n……不過我會拿走你的一顆，沒關係。",
                ),
                { face: "nico", near: 1 },
              ],
            ],
          ],
          [
            L("マシュマロ三つ", "Three marshmallows", "三顆棉花糖"),
            1,
            [
              [L("……三つ。\nちゃんと三つ、のってる。", "…Three.\nThere really are three.", "……三顆。\n真的有三顆。"), { face: "wow", near: 1 }],
              [
                L("朝の話、ちゃんと聞いてたんだ。\n……合格。", "So you were listening this morning.\n…You pass.", "早上說的話，你有好好聽嘛。\n……合格。"),
                { face: "nico", near: 1 },
              ],
            ],
            { pic: "sunset" },
          ],
          [
            L("にがいコーヒー", "Bitter coffee", "苦咖啡"),
            0,
            [[L("にっがい！\n……わざとでしょ。", "So bitter!\n…You did that on purpose.", "好苦！\n……你是故意的吧。"), { face: "wow", near: 1 }]],
          ],
        ],
      },
    ],
    finales: [
      {
        pic: "togatta",
        album: "dusk",
        stand: "stand",
        time: "17:10",
        place: L("帰り道の前", "Before heading home", "回家之前"),
        card: "l",
        say: [
          L("今日は、おつかれさま。", "Good work today.", "今天辛苦了。"),
          [
            L(
              "……次は、もうちょっと、\nわたしの話も覚えててよね。",
              "…Next time, try to remember\na bit more of what I say, okay?",
              "……下次，\n也要多記得我說的話喔。",
            ),
            { face: "sad", near: 1 },
          ],
          [
            L("じゃ、また明日。\n寝坊、しないで。", "See you tomorrow, then.\nDon't oversleep.", "那就明天見。\n別睡過頭喔。"),
            {
              in: L(
                "明日は、5分前でいいや。\n……たぶん、30分前に来る。",
                "Five minutes early is enough tomorrow.\n…I'll probably come thirty.",
                "明天早5分鐘到就好。\n……大概又會早30分鐘。",
              ),
              how: "pout",
              face: "nico",
              near: 1,
            },
          ],
        ],
      },
      {
        pic: "sunset",
        time: "17:10",
        place: L("山小屋のテラス", "Lodge terrace", "山屋露台"),
        card: "r",
        say: [
          L("ね、あそこ。\n足あと、ずっと並んでる。", "Hey, look over there.\nOur footprints, side by side the whole way.", "欸，你看那邊。\n腳印一直並排著。"),
          [
            L("朝は、ばらばらだったのにね。", "They were all over the place this morning.", "早上明明還各走各的。"),
            {
              in: L(
                "わたしの足あとのほうが、まっすぐ。\n……ここ、大事。",
                "My footprints are straighter.\n…That's important.",
                "我的腳印比較直。\n……這點很重要。",
              ),
              how: "joy",
            },
          ],
          L("来年は、もっと長いの、\n並べに来よ。", "Let's come back next year\nand make a longer line.", "明年再來，\n排一條更長的吧。"),
        ],
      },
      {
        pic: "night",
        time: "19:30",
        place: L("星の見える丘", "Stargazing hill", "看得見星星的山丘"),
        card: "l",
        also: ["cg_promise"],
        say: [L("しーっ。\n……空、見て。", "Shh.\n…Look up.", "噓。\n……看天空。")],
        tap: "star",
        more: [
          L("間に合った？　お願いごと。", "Did you make it in time? Your wish.", "來得及嗎？許願。"),
          L("わたしはね……\n次の冬も、いい雪が降りますように。", "Mine was…\n“Please send good snow next winter, too.”", "我的是……\n希望下個冬天也會下好雪。"),
          [
            L(
              "……言ったら、叶わないんだっけ。\nじゃあ、忘れて。",
              "…It won't come true if you say it, right?\nThen forget it.",
              "……說出來就不會實現了，對吧。\n那你忘掉吧。",
            ),
            {
              in: L(
                "雪だけは、ほんとに降って。\n……お店も、こまる。",
                "But please, really do snow.\n…The shop needs it.",
                "雪真的要下啊。\n……不然店裡也很傷腦筋。",
              ),
              how: "pout",
            },
          ],
          L("……やっぱり、きみも\nお願いしといて。", "…Actually, you wish\nfor it, too.", "……還是你也\n一起許願好了。"),
          [
            L("……ほら、小指。\n次の冬も、滑りに来る約束。", "…Here, pinky.\nPromise you'll come ride next winter.", "……來，小指。\n約好下個冬天也要來滑。"),
            { cg: "cg_promise", album: "promise", wipe: 1 },
          ],
        ],
        miss: [
          L("……今の、見えた？", "…Did you see that one?", "……剛剛的，你看到了嗎？"),
          L("だいじょうぶ。\nきみの分も、わたしがお願いしといた。", "Don't worry.\nI made a wish for you, too.", "沒關係。\n你的份，我也一起許了。"),
          L("次の冬も、\nいい雪が降りますように、って。", "I wished for\ngood snow next winter, too.", "希望下個冬天，\n也會下好雪。"),
          [
            L(
              "……言ったら、叶わないんだっけ。\nじゃあ、忘れて。",
              "…It won't come true if you say it, right?\nThen forget it.",
              "……說出來就不會實現了，對吧。\n那你忘掉吧。",
            ),
            {
              in: L(
                "雪だけは、ほんとに降って。\n……お店も、こまる。",
                "But please, really do snow.\n…The shop needs it.",
                "雪真的要下啊。\n……不然店裡也很傷腦筋。",
              ),
              how: "pout",
            },
          ],
          L("……やっぱり、きみも\nお願いしといて。", "…Actually, you wish\nfor it, too.", "……還是你也\n一起許願好了。"),
          [
            L("……ほら、小指。\n次の冬も、滑りに来る約束。", "…Here, pinky.\nPromise you'll come ride next winter.", "……來，小指。\n約好下個冬天也要來滑。"),
            { cg: "cg_promise", album: "promise", wipe: 1 },
          ],
        ],
      },
    ],
  },
  {
    id: "eight",
    chibi: "snowman",
    title: L("8をさがせ", "Where's My 8?", "尋找「8」"),
    endings: [L("なくしもの、ゼロ", "Nothing Lost", "失物歸零"), L("8の音", "The Sound of 8", "「8」的聲音"), L("ふたつめの8", "A Second 8", "第二個「8」")],
    scenes: [
      {
        pic: "lodge",
        time: "08:10",
        place: L("レンタルショップ", "Rental shop", "租借店"),
        say: [
          L("……あ。おはよ。", "…Oh. Morning.", "……啊。早安。"),
          [
            L("べつに、さがし物とか、してないから。", "I'm not looking for anything, okay?", "我才沒有在找東西喔。"),
            { how: "pout", in: L("だれか、いっしょにさがして……。", "Somebody help me look…", "誰來陪我一起找……。") },
          ],
          [
            L(
              "……うそ。「8」が、ないの。\nいつも持ってる、キーホルダー。",
              "…That was a lie. My “8” is gone.\nThe key charm I always carry.",
              "……騙你的。「8」不見了。\n我平常都帶在身上的鑰匙圈。",
            ),
            { face: "sad", near: 1 },
          ],
        ],
        ask: [
          [
            L("いっしょに、さがすよ", "I'll help you look", "我陪妳一起找"),
            1,
            [
              [L("……いいの？\n滑りに来たんでしょ。", "…Are you sure?\nYou came here to ride.", "……可以嗎？\n你是來滑雪的吧。"), { face: "wow", near: 1 }],
              [L("……ありがと。\nじゃあ、たよりにしてる。", "…Thanks.\nThen I'm counting on you.", "……謝謝。\n那就靠你了。"), { face: "nico", near: 1 }],
            ],
          ],
          [
            L("どんなの？", "What does it look like?", "長什麼樣子？"),
            1,
            [
              L("「8」の形で、黄緑で、\nこれくらいの。", "Shaped like an 8. Lime green.\nAbout this big.", "「8」的形狀，黃綠色，\n大概這麼大。"),
              [
                L("……見つけたら、すぐ教えて。\nすぐ、だよ。", "…If you find it, tell me right away.\nRight away, okay?", "……找到的話，馬上告訴我。\n馬上喔。"),
                { face: "sad", near: 1 },
              ],
            ],
          ],
          [
            L("新しいの、買えば？", "Why not buy a new one?", "買新的不就好了？"),
            0,
            [
              [L("……そういうことじゃ、ないの。", "…That's not the point.", "……不是那個問題啦。"), { face: "sad", near: 1 }],
              L("あれじゃないと、だめ。\n……いっしょに、さがして。", "It has to be that one.\n…Help me look. Please.", "一定要那一個才行。\n……陪我一起找。"),
            ],
          ],
        ],
      },
      {
        pic: "gear",
        time: "08:25",
        place: L("板の作業台", "Workbench", "雪板工作檯"),
        cut: "stand",
        say: [
          [L("昨日の夜、ここで板をみがいたの。", "I was polishing boards here last night.", "昨天晚上，我在這裡保養板子。"), { face: "sad" }],
          L(
            "落としたなら、この辺。\n……光ってる所、押してみて。",
            "If I dropped it, it's around here.\n…Try tapping anything that shines.",
            "如果掉了，應該就在這附近。\n……發亮的地方，按按看。",
          ),
        ],
        tap: "search",
        // 光る場所（1672×941の絵の中の位置）と、見つかる物
        finds: [
          [
            832,
            176,
            "candy",
            L("あめだ。……いつのだろ。\n食べちゃ、だめ。", "A candy. …How old is that?\nDon't eat it.", "是糖果。……什麼時候的啊。\n不可以吃喔。"),
          ],
          [
            1172,
            300,
            "glove",
            L(
              "片っぽの手袋！\n先月、さがしてたやつ。……今日じゃない。",
              "My other glove! I was looking for that\nlast month. …Just not today.",
              "另一隻手套！我上個月在找的。\n……可是今天要找的不是它。",
            ),
          ],
          [968, 452, "wax", L("それは、ワックス。\n……いいにおいだけど、ちがう。", "That's wax.\n…Smells nice, but no.", "那是滑雪蠟。\n……很香，但不是。")],
        ],
        more: [
          [L("……ここには、ないみたい。", "…I guess it's not here.", "……好像不在這裡。"), { face: "sad" }],
          [
            L(
              "レジの下も見たし、\nブーツの中も、ぜんぶ見たし……。",
              "I checked under the register,\nand inside every single boot…",
              "收銀台下面看過了，\n雪靴裡面也全都看過了……",
            ),
            { how: "pout", in: L("朝の5時から、さがしてた。", "I've been looking since five this morning.", "我從早上5點就在找了。"), face: "sad" },
          ],
        ],
        ask: [
          [
            L("昨日は、どこを滑ったの？", "Where did you ride yesterday?", "妳昨天在哪裡滑？"),
            1,
            [
              L(
                "山頂から、下まで。\n……じゃあ、上かも。",
                "From the summit, all the way down.\n…So maybe it's up there.",
                "從山頂滑到最下面。\n……那可能在上面。",
              ),
              L("行こ。\nロープウェイ、もう動いてる。", "Let's go.\nThe ropeway's already running.", "走吧。\n纜車已經開了。"),
            ],
          ],
          [
            L("だいじょうぶ、見つかるよ", "Don't worry, we'll find it", "沒問題，一定找得到"),
            1,
            [
              [L("……なんで、言いきれるの。", "…How can you be so sure?", "……你怎麼能這麼肯定。"), { face: "wow" }],
              [
                L(
                  "でも、ちょっと元気でた。\n次は、山の上、見てみよ。",
                  "But that cheered me up a little.\nLet's check up on the mountain next.",
                  "不過，我有點打起精神了。\n接下來去山上看看吧。",
                ),
                { face: "nico" },
              ],
            ],
          ],
          [
            L("あめ、もらっていい？", "Can I have the candy?", "糖果可以給我嗎？"),
            0,
            [
              [L("だめだってば！", "I said no!", "就說不行了！"), { face: "wow" }],
              [
                L("……食いしんぼう。\nほら、上、さがしに行くよ。", "…Glutton.\nCome on, we're searching up top.", "……貪吃鬼。\n走了，去上面找。"),
                { face: "sad" },
              ],
            ],
          ],
        ],
      },
      {
        pic: "mountain",
        time: "09:20",
        place: L("ロープウェイ乗り場", "Ropeway station", "纜車站"),
        rope: 1,
        stand: "stand",
        say: [
          [
            L("あれね、自分で買ったの。", "I bought it myself, you know.", "那個啊，是我自己買的。"),
            { in: L("ここ、ちゃんと覚えててほしい。", "I want you to remember this part.", "這裡，希望你好好記住。"), face: "nico" },
          ],
          [
            L(
              "はじめて、一回も転ばないで\n下まで滑れた日に。",
              "On the first day I made it\nall the way down without falling.",
              "就在我第一次一次都沒跌倒，\n滑到最下面的那天。",
            ),
            { face: "joy" },
          ],
          [
            L("だから、お守りみたいなもの。\n……笑わないでよ。", "So it's like a lucky charm.\n…Don't laugh.", "所以，就像護身符一樣。\n……不准笑喔。"),
            { face: "tere" },
          ],
          [
            L(
              "昨日は風が強かったから、\nちゃんと、しまったんだけどな……。",
              "It was windy yesterday, so I put it\nsomewhere safe. …I know I did.",
              "昨天風很大，我明明\n有好好收起來的啊……",
            ),
            { face: "sad" },
          ],
        ],
        ask: [
          [
            L("それは、見つけなきゃ", "Then we have to find it", "那一定要找到才行"),
            1,
            [
              [L("……うん。", "…Yeah.", "……嗯。"), { face: "nico" }],
              [L("話したら、ちょっと\n落ちついた。", "I feel a bit calmer\nnow that I've said it.", "說出來之後，\n稍微冷靜一點了。"), { face: "nico" }],
            ],
          ],
          [
            L("今日も、転ばないで滑れる？", "Can you do it without falling today?", "今天也能不跌倒嗎？"),
            1,
            [
              [L("あたりまえ。", "Obviously.", "當然。"), { face: "joy" }],
              [L("……今ので、ちょっと\n緊張してきた。", "…Now you're making me nervous.", "……被你這麼一說，\n有點緊張了。"), { face: "sad" }],
            ],
          ],
          [
            L("自分へのごほうびなんだ", "A present to yourself, huh?", "是給自己的獎勵啊"),
            1,
            [
              [L("な、なに。悪い？", "W-what? Is that bad?", "怎、怎樣。不行嗎？"), { face: "tere" }],
              [
                L(
                  "がんばった日は、自分でほめるの。\n大事なことだよ。",
                  "On days you work hard, praise yourself.\nIt's important.",
                  "努力的日子，就要稱讚自己。\n這很重要喔。",
                ),
                { face: "nico" },
              ],
            ],
          ],
        ],
      },
      {
        pic: "ride",
        time: "10:10",
        place: L("昨日と同じコース", "Yesterday's course", "昨天的路線"),
        say: [
          [
            L(
              "昨日と、同じ所を滑るよ。\n下、よく見ててね。",
              "We'll ride the same line as yesterday.\nKeep your eyes on the snow.",
              "我們滑昨天的同一條路。\n要好好看著地上喔。",
            ),
            {
              how: "joy",
              in: L(
                "さがし物なのに、ちょっと楽しい。\n……ごめんね、8。",
                "We're supposed to be searching, but it's kind of fun.\n…Sorry, 8.",
                "明明是在找東西，卻有點開心。\n……對不起喔，8。",
              ),
            },
          ],
          [L("……って、前！　前見て！　木！", "…Wait, ahead! Look ahead! Tree!", "……喂，前面！看前面！有樹！"), { face: "wow", near: 1 }],
        ],
        ask: [
          [
            L("あそこ、何か光った！", "Something shined over there!", "那邊有東西在發亮！"),
            1,
            [
              [L("どこ！？", "Where!?", "哪裡！？"), { face: "wow", near: 1 }],
              [L("……つらら。\nきれいだけど、ちがう。", "…An icicle.\nIt's pretty, but no.", "……是冰柱。\n很漂亮，但不是。"), { face: "sad", near: 1 }],
              [L("でも、よく見つけたね。\nありがと。", "Good eye, though.\nThanks.", "不過，你眼睛真利。\n謝謝。"), { face: "nico", near: 1 }],
            ],
          ],
          [
            L("ゆっくり行こう", "Let's take it slow", "慢慢滑吧"),
            1,
            [
              [
                L("……そうだね。\nあせると、見落とすし。", "…You're right.\nIf we rush, we'll miss it.", "……說得也是。\n太急的話會漏看。"),
                { face: "nico", near: 1 },
              ],
              [
                L("きみって、さがし物の才能、\nあるかも。", "You might have a talent\nfor finding things.", "你說不定很有\n找東西的天分。"),
                { face: "joy", near: 1 },
              ],
            ],
          ],
          [
            L("下まで競争しよう！", "Race you to the bottom!", "比賽誰先到下面！"),
            0,
            [
              [L("さがしてるんだってば！", "We're SEARCHING, remember!?", "就說我們在找東西了！"), { face: "wow", near: 1 }],
              [L("……一回だけだからね。\nよーい、どん！", "…Just once, okay?\nReady, set, go!", "……只比一次喔。\n預備，開始！"), { face: "joy", near: 1 }],
            ],
          ],
        ],
      },
      {
        pic: "mountain",
        zoom: [98, 58, 1.5],
        time: "12:40",
        place: L("コースのとちゅう", "Halfway down", "雪道途中"),
        stand: "stand",
        say: [
          [L("……ないね。", "…It's not here.", "……沒有耶。"), { face: "sad" }],
          [L("もう、いいや。\nたかが、キーホルダーだし。", "Forget it.\nIt's only a key charm.", "算了。\n不過就是個鑰匙圈。"), { face: "sad" }],
          [
            L("きみの一日、つぶしちゃったし。\n……帰ろ。", "I've used up your whole day, too.\n…Let's go back.", "還浪費了你一整天。\n……回去吧。"),
            { in: L("ほんとは、あきらめたくない。\n……とめて。", "I don't really want to give up.\n…Stop me.", "其實我不想放棄。\n……阻止我。"), face: "sad" },
          ],
        ],
        ask: [
          [
            L("友だちがくれた物なんでしょ？", "A friend gave it to you, right?", "那是朋友送的吧？"),
            0,
            [
              [
                L("……ちがう。自分で買ったの。\n話、聞いてた？", "…No. I bought it myself.\nWere you listening?", "……不對。是我自己買的。\n你有在聽嗎？"),
                { face: "sad" },
              ],
              [L("でも……ありがと。\nもう一回だけ、さがす。", "But… thanks.\nI'll look one more time.", "不過……謝謝。\n我再找一次就好。"), { face: "nico" }],
            ],
          ],
          [
            L("転ばないで滑れた日の、お守りでしょ", "It's from the day you didn't fall", "那是沒跌倒那天的護身符吧"),
            1,
            [
              [
                L("……そうだった。\n「たかが」じゃ、ないよね。", "…You're right.\nIt's not “only” a key charm.", "……對耶。\n才不是「不過就是」。"),
                { face: "wow" },
              ],
              [L("もう一回だけ。\nいちばん上から、さがす。", "One more time.\nFrom the very top.", "再一次就好。\n從最上面開始找。"), { face: "nico" }],
            ],
          ],
          [
            L("そうだね、帰ろう", "Yeah, let's go back", "嗯，回去吧"),
            0,
            [
              [L("……うん。", "…Yeah.", "……嗯。"), { face: "sad" }],
              [
                L("……ごめん、うそ。\nもう一回だけ、つきあって。", "…Sorry, I lied.\nCome with me one more time.", "……對不起，騙你的。\n再陪我一次。"),
                { face: "nico" },
              ],
            ],
          ],
        ],
      },
      {
        pic: "kv",
        time: "13:20",
        place: L("山頂", "The summit", "山頂"),
        say: [
          L("風、つよ……。\nね、帽子、雪だらけじゃない？", "So windy…\nHey, is my hat covered in snow?", "風好強……\n欸，我的帽子是不是都是雪？"),
          [
            L("自分じゃ、見えないの。\n……はらってくれる？", "I can't see it myself.\n…Could you brush it off?", "我自己看不到。\n……可以幫我撥掉嗎？"),
            {
              in: L("はらうの、強い。\n……ポンポン、とれる。", "You're brushing too hard.\n…My pom-pom's coming off.", "拍太大力了。\n……毛球要掉了。"),
              how: "pout",
            },
          ],
        ],
        tap: "hat",
        more: [
          [L("……え。", "…Huh?", "……咦？"), { face: "wow", near: 1 }],
          [L("あった……。\nあったーーっ！！", "There it is…\nTHERE IT IS!!", "有了……\n找到了——！！"), { cg: "cg_found", album: "found", se: "bell" }],
          [L("…………帽子の、折り返し。", "…………In the fold of my hat.", "…………在帽子的反摺裡。"), { pic: "kv" }],
          [
            L(
              "落とさないように、昨日、\n自分で、入れたんだった……。",
              "I put it there myself yesterday…\nso I wouldn't drop it.",
              "為了不要弄掉，\n昨天我自己放進去的……",
            ),
            {
              in: L("穴があったら、入りたい。\n雪でもいい。", "I want to crawl into a hole.\nSnow is fine too.", "好想找個洞鑽進去。\n雪堆也可以。"),
              face: "sad",
              near: 1,
            },
          ],
        ],
        ask: [
          [
            L("見つかって、よかった！", "I'm so glad we found it!", "找到了，太好了！"),
            1,
            [
              [L("……うん。……うん！", "…Yeah. …Yeah!", "……嗯。……嗯！"), { face: "joy", near: 1 }],
              [L("見つけたの、きみだよ。", "You're the one who found it.", "是你找到的喔。"), { face: "nico", near: 1 }],
            ],
          ],
          [
            L("笑っても、いい？", "Can I laugh?", "我可以笑嗎？"),
            1,
            [
              [L("……3秒だけなら。", "…Three seconds. That's it.", "……只能笑3秒。"), { face: "tere", near: 1 }],
              [
                L(
                  "いち、に、さん。\nはい、おしまい！　笑いすぎ！",
                  "One, two, three.\nOkay, stop! You're laughing too much!",
                  "一、二、三。\n好，結束！笑太多了啦！",
                ),
                { face: "wow", near: 1 },
              ],
            ],
          ],
          [
            L("ずっと、頭の上に……", "It was on your head all along…", "一直都在妳頭上……"),
            1,
            [
              [L("言わないで。", "Don't say it.", "不要說。"), { face: "tere", near: 1 }],
              [
                L("お店のみんなには、内緒ね。\n……ぜったいだよ。", "Don't tell anyone at the shop.\n…I mean it.", "要對店裡的大家保密喔。\n……絕對喔。"),
                { face: "sad", near: 1 },
              ],
            ],
          ],
        ],
      },
      {
        pic: "dusk",
        time: "16:30",
        place: L("山小屋のテラス", "Lodge terrace", "山屋露台"),
        say: [
          L("今日は、滑るより、\nさがしてたね。", "We spent more time searching\nthan riding today.", "今天比起滑雪，\n我們都在找東西呢。"),
          [
            L("……つまんなかった？", "…Was it boring?", "……會很無聊嗎？"),
            {
              how: "pout",
              in: L("「うん」って言われたら、\nどうしよう。", "What do I do\nif the answer is yes?", "如果你說「嗯」，\n我該怎麼辦。"),
              face: "sad",
              near: 1,
            },
          ],
        ],
        ask: [
          [
            L("宝さがしみたいで、楽しかった", "It was fun, like a treasure hunt", "像尋寶一樣，很好玩"),
            1,
            [
              [L("……ふーん。\nわたしは、もう、こりごり。", "…Huh.\nWell, I've had enough of it.", "……哦。\n我可是受夠了。"), { face: "nico", near: 1 }],
              [L("もう、ぜったい、なくさない。", "I'm never losing it again.", "我絕對不會再弄丟了。"), { face: "joy", near: 1 }],
            ],
          ],
          [
            L("思い出すと、笑っちゃう", "I can't stop laughing about it", "一想起來就想笑"),
            1,
            [
              [
                L("もう！\n……わたしも、ちょっと、おかしいけど。", "Hey!\n…Okay, it's a little funny to me, too.", "真是的！\n……雖然我也覺得有點好笑。"),
                { face: "joy", near: 1 },
              ],
            ],
          ],
          [
            L("足が、ぱんぱん……", "My legs are killing me…", "腿好痠……"),
            0,
            [
              [L("あれだけ歩いたら、そうだよね。", "After all that walking, sure.", "走了那麼多路，當然啊。"), { face: "nico", near: 1 }],
              [
                L("……ココア、おごる。\n今日だけ、特別。", "…Cocoa's on me.\nJust for today.", "……我請你喝熱可可。\n只有今天，特別的。"),
                { face: "nico", near: 1 },
              ],
            ],
          ],
        ],
      },
    ],
    finales: [
      {
        pic: "togatta",
        album: "dusk",
        stand: "stand",
        time: "17:00",
        place: L("帰り道の前", "Before heading home", "回家之前"),
        card: "l",
        say: [
          L("今日は、ありがと。\nなくしもの、ゼロ。", "Thanks for today.\nNothing lost.", "今天謝謝你。\n失物歸零。"),
          [
            L("次は、ふつうに滑ろ。\n……さがし物、なしで。", "Next time, let's just ride.\n…No searching.", "下次我們好好滑雪吧。\n……不找東西。"),
            {
              in: L("よく考えたら、今日、\n二本しか滑ってない。", "Come to think of it,\nI only did two runs today.", "仔細想想，\n今天只滑了兩趟。"),
              how: "pout",
            },
          ],
          [L("だから、また来てよね。", "So come again, okay?", "所以，要再來喔。"), { face: "nico", near: 1 }],
        ],
      },
      {
        pic: "sunset",
        time: "17:00",
        place: L("山小屋のテラス", "Lodge terrace", "山屋露台"),
        card: "r",
        say: [
          [L("ね、聞いて。\n……チャリン、って。", "Hey, listen.\n…Jingle.", "欸，你聽。\n……叮鈴。"), { se: "bell" }],
          L("ファスナーに、つけたの。\n歩くと、鳴る。", "I put it on my zipper.\nIt jingles when I walk.", "我把它掛在拉鍊上了。\n走路就會響。"),
          [
            L("これなら、落としても、\n音で、すぐ気づく。", "Now if I drop it,\nI'll hear it right away.", "這樣就算掉了，\n聽聲音馬上就會發現。"),
            { in: L("……静かなお店だと、\nけっこう、うるさい。", "…It's pretty loud\nin a quiet shop.", "……在安靜的店裡，\n其實滿吵的。"), how: "pout" },
          ],
        ],
      },
      {
        pic: "rental",
        time: "08:00",
        place: L("次の日のお店", "The shop, next morning", "隔天早上的店裡"),
        card: "l",
        say: [
          L("……遅い。\nはい、手、出して。", "…You're late.\nHere, hold out your hand.", "……好慢。\n來，手伸出來。"),
          [
            L("ふたつめの「8」。\nお店の奥に、あったの。", "A second “8.”\nIt was in the back of the shop.", "第二個「8」。\n在店裡的最裡面找到的。"),
            {
              in: L("ほんとは、昨日の夜、\nずーっとさがしてた。", "The truth is, I spent\nall last night looking for it.", "其實昨天晚上，\n我找了好久好久。"),
              item: "eight",
              se: "bell",
            },
          ],
          L("わたしのと、きみのと。\nならべると、88。", "Mine and yours.\nTogether, they make 88.", "我的和你的。\n排在一起就是88。"),
          [
            L(
              "きみがなくしたら、今度は、\nわたしが、さがしてあげる。",
              "If you ever lose yours,\nI'll be the one to look for it.",
              "如果你弄丟了，\n這次換我幫你找。",
            ),
            { face: "nico", near: 1 },
          ],
        ],
      },
    ],
  },
  {
    id: "storm",
    chibi: "cocoa",
    title: L("ふぶきの日", "Snowed In", "暴風雪的日子"),
    endings: [
      L("また、晴れた日に", "Until a Sunny Day", "等天晴的日子"),
      L("停電のココア", "Blackout Cocoa", "停電時的熱可可"),
      L("雪の上の8", "An 8 in the Snow", "雪上的「8」"),
    ],
    scenes: [
      {
        pic: "lodge_storm",
        time: "09:00",
        place: L("レンタルショップ", "Rental shop", "租借店"),
        say: [
          L("……見て、外。\nまっしろ。", "…Look outside.\nIt's all white.", "……你看外面。\n一片白。"),
          L("ロープウェイ、今日は\n動かないって。", "They say the ropeway\nisn't running today.", "聽說纜車\n今天不開。"),
          [
            L("せっかく来たのに。\n……ついてないね、きみ。", "And you came all this way.\n…Bad luck, huh?", "你難得來一趟。\n……運氣真差耶。"),
            {
              in: L(
                "わたしも、ついてない。\n新しいワックス、ためしたかった。",
                "I'm out of luck, too.\nI wanted to try my new wax.",
                "我也很倒楣。\n本來想試試新的蠟。",
              ),
              how: "pout",
              face: "sad",
              near: 1,
            },
          ],
        ],
        ask: [
          [
            L("ふぶき、はじめて見た！", "I've never seen a blizzard!", "我第一次看到暴風雪！"),
            1,
            [
              [L("……なんで、うれしそうなの。", "…Why do you look so happy?", "……你怎麼一臉開心。"), { face: "sad", near: 1 }],
              [L("変なの。\n……でも、ちょっと、わかる。", "You're weird.\n…But I kind of get it.", "好奇怪。\n……不過，我有點懂。"), { face: "nico", near: 1 }],
            ],
          ],
          [
            L("お店、手伝おうか？", "Want some help with the shop?", "要我幫忙顧店嗎？"),
            1,
            [
              [L("え。お客さんなのに？", "Huh? But you're a customer.", "咦？可是你是客人耶。"), { face: "wow", near: 1 }],
              [
                L("……じゃあ、お願い。\nほんとは、手が足りなかったの。", "…Okay, please.\nHonestly, I could use the help.", "……那就拜託了。\n其實人手不夠。"),
                { face: "nico", near: 1 },
              ],
            ],
          ],
          [
            L("じゃあ、帰ろうかな", "Guess I'll head home", "那我回去好了"),
            0,
            [
              [L("この雪で！？\nあぶないって。", "In this snow!?\nThat's dangerous.", "這種雪！？\n很危險啦。"), { face: "wow", near: 1 }],
              [
                L("やむまで、いなよ。\n……ひまだし。わたしが。", "Stay until it stops.\n…I'm bored, okay?", "待到雪停吧。\n……反正我很無聊。"),
                { face: "nico", near: 1 },
              ],
            ],
          ],
        ],
      },
      {
        pic: "rental_storm",
        time: "09:20",
        place: L("レンタルショップ", "Rental shop", "租借店"),
        say: [
          L(
            "じゃあ、バイトさん。\nゴーグルのくもり、とってくれる？",
            "Okay, new helper.\nCan you clear the fog off these goggles?",
            "那麼，工讀生。\n可以幫我把護目鏡的霧氣弄掉嗎？",
          ),
          L(
            "内側は、こすっちゃだめ。\n布を、ぽんぽんって当てるだけ。",
            "Never rub the inside.\nJust dab it with a cloth.",
            "內側不可以用擦的。\n只要用布輕輕按壓就好。",
          ),
          [
            L("くもり止めが、とれちゃうから。\n……大事なとこ。", "Or the anti-fog coating comes off.\n…That's important.", "不然防霧塗層會掉。\n……這很重要。"),
            { how: "joy", in: L("ここ、あとで聞くからね。", "I'm going to quiz you on this later.", "這裡，等一下會考你喔。") },
          ],
        ],
        tap: "goggles",
        more: [
          L("……じょうず。\nくもり、ゼロ。", "…Nice work.\nZero fog.", "……很厲害嘛。\n零霧氣。"),
          [
            L("うちで、働く？\n時給は……ココア一杯。", "Want to work here?\nThe pay is… one cocoa an hour.", "要不要在我們店工作？\n時薪是……一杯熱可可。"),
            { face: "joy", near: 1 },
          ],
        ],
        ask: [
          [
            L("働く！", "I'm in!", "我要！"),
            1,
            [
              [L("即答……。", "That was fast…", "秒答……"), { face: "wow", near: 1 }],
              [
                L(
                  "じゃあ、今日は仲間ね。\nよろしく、バイトさん。",
                  "Then we're a team today.\nWelcome aboard, helper.",
                  "那今天我們就是夥伴了。\n請多指教，工讀生。",
                ),
                { face: "joy", near: 1 },
              ],
            ],
          ],
          [
            L("マシュマロも、つけて", "With marshmallows, please", "還要加棉花糖"),
            1,
            [
              [L("……交渉、うまいじゃん。", "…You drive a hard bargain.", "……你很會談條件嘛。"), { face: "sad", near: 1 }],
              [L("いいよ。\nとくべつに、三つ。", "Fine.\nThree. Special deal.", "好吧。\n特別給你三顆。"), { face: "nico", near: 1 }],
            ],
          ],
          [
            L("もう、つかれた……", "I'm already tired…", "我已經累了……"),
            0,
            [
              [L("まだ、一個目！", "That was the first one!", "這才第一個耶！"), { face: "wow", near: 1 }],
              [
                L("……しょうがないな。\nじゃあ、ちょっと休けい。", "…Can't be helped.\nTake a little break, then.", "……真拿你沒辦法。\n那休息一下吧。"),
                { face: "nico", near: 1 },
              ],
            ],
          ],
        ],
      },
      {
        pic: "lodge_storm",
        time: "11:10",
        place: L("レンタルショップ", "Rental shop", "租借店"),
        also: ["lodge_dark", "lodge_lamp"],
        say: [
          L(
            "あ、電気がチカチカしてる。\n……なんか、いやな予感。",
            "Oh, the lights are flickering.\n…I have a bad feeling.",
            "啊，燈一閃一閃的。\n……有種不好的預感。",
          ),
          [L("――っ！？", "――!?", "——！？"), { pic: "lodge_dark", se: "down", shake: 1 }],
          L("……て、停電だ。", "…A b-blackout.", "……停、停電了。"),
          [
            L(
              "べつに、こわくないけど。\n……いるよね？　そこに。",
              "I'm not scared or anything.\n…You're still there, right?",
              "我才不怕呢。\n……你在吧？在那裡吧？",
            ),
            {
              in: L("こわいこわいこわい。\n……いま、なにか動いた。", "Scary scary scary.\n…Something just moved.", "好可怕好可怕好可怕。\n……剛剛有東西動了。"),
            },
          ],
          L(
            "ランタンが、どこかにあるはず。\nスマホの光で、さがして。",
            "There should be a lantern somewhere.\nUse your phone's light to look.",
            "應該有一盞提燈。\n用手機的光找找看。",
          ),
        ],
        tap: "lantern",
        more: [L("……ついた。", "…It's on.", "……亮了。"), L("……ふう。\nやっと、見えた。", "…Phew.\nI can finally see you.", "……呼。\n終於看得到你了。")],
        ask: [
          [
            L("こわかった？", "Were you scared?", "妳剛才害怕嗎？"),
            1,
            [
              [L("……ちょっとだけ。\nひとりだったら、もっと。", "…A little.\nIt'd be worse alone.", "……一點點。\n一個人的話會更怕。"), { face: "sad", near: 1 }],
              [L("いまの、内緒だからね。", "Keep that a secret, okay?", "剛剛那個要保密喔。"), { face: "tere", near: 1 }],
            ],
          ],
          [
            L("ずっと、ここにいたよ", "I was here the whole time", "我一直都在這裡喔"),
            1,
            [
              [L("……うん。知ってる。", "…Yeah. I know.", "……嗯。我知道。"), { face: "nico", near: 1 }],
              [
                L("でも、ずっと静かだと、\nちょっと、あせる。", "But when it's quiet that long,\nI get a little nervous.", "不過一直沒聲音，\n我會有點慌。"),
                { face: "joy", near: 1 },
              ],
            ],
          ],
          [
            L("わっ！（おどろかす）", "Boo!", "哇！（嚇她）"),
            0,
            [
              [L("ひゃあっ！！", "Eek!!", "呀啊！！"), { face: "wow", near: 1, shake: 1 }],
              [L("……ココア、没収。", "…I'm confiscating your cocoa.", "……熱可可，沒收。"), { face: "sad", near: 1 }],
            ],
          ],
        ],
      },
      {
        pic: "stove",
        front: "lodge_f",
        time: "11:40",
        place: L("ストーブの部屋", "The stove room", "暖爐房"),
        also: ["cg_storm"],
        say: [
          L(
            "この部屋は、まきストーブ。\n停電でも、あったかいの。",
            "This room has a wood stove.\nIt stays warm even in a blackout.",
            "這個房間有柴火暖爐。\n停電也很溫暖。",
          ),
          L(
            "着がえてくるから、待ってて。\n……雪かきで、びしょぬれ。",
            "Wait here, I'm going to change.\n…I got soaked shoveling snow.",
            "我去換個衣服，等我一下。\n……剛剛鏟雪，全身都濕了。",
          ),
          [
            L("あ、その前に。\n負けたほうが、ココアをつくる係ね。", "Oh, but first.\nLoser makes the cocoa.", "啊，在那之前。\n輸的人負責泡熱可可喔。"),
            {
              in: L("台所、寒いんだよね。\n……ぜったい、勝つ。", "The kitchen's freezing.\n…I have to win this.", "廚房很冷耶。\n……我一定要贏。"),
              how: "joy",
            },
          ],
        ],
        tap: "janken",
        more: (v) => [
          v.win
            ? [L("……負けた。\nつくってくる。待ってて。", "…I lost.\nI'll go make it. Wait here.", "……輸了。\n我去泡。等我一下。"), { face: "sad", near: 1 }]
            : [
                L("やった！　よろしくね。\nマシュマロは、三つ。", "Yes! It's all yours.\nThree marshmallows, please.", "太好了！交給你囉。\n棉花糖要三顆。"),
                { face: "joy", near: 1 },
              ],
          [L("……おまたせ。", "…Sorry to keep you waiting.", "……讓你久等了。"), { cg: "cg_storm", album: "storm", wipe: 1 }],
          L("……なに。\n帽子ぬいでるの、そんなにめずらしい？", "…What?\nIs it that rare to see me without a hat?", "……怎樣。\n我沒戴帽子，有這麼稀奇嗎？"),
        ],
        ask: [
          [
            L("そのセーター、似合ってる", "That sweater suits you", "那件毛衣很適合妳"),
            1,
            [
              L("……ふーん。", "…Huh.", "……哼嗯。"),
              L("……ありがと。\nちょっと、ちくちくするけど。", "…Thanks.\nIt's a little itchy, though.", "……謝謝。\n不過有點刺刺的。"),
            ],
          ],
          [
            L("べつの人みたい", "You look like someone else", "好像變了一個人"),
            1,
            [
              L("べつの人じゃ、ないから。", "I'm the same person, okay?", "我才沒有變。"),
              L(
                "帽子がないと、だれも気づかないの。\n……店長も。",
                "Nobody recognizes me without the hat.\n…Not even the manager.",
                "沒戴帽子就沒人認得我。\n……連店長也是。",
              ),
            ],
          ],
          [
            L("ココア、こぼれてるよ", "You're spilling your cocoa", "妳的熱可可灑出來了"),
            0,
            [
              L("えっ、うそ、どこ！？", "What, no, where!?", "咦，騙人，哪裡！？"),
              L("……こぼれてないじゃん！\nもう！", "…There's nothing!\nGeez!", "……根本沒有啊！\n真是的！"),
            ],
          ],
        ],
      },
      {
        cg: "cg_storm",
        time: "13:40",
        place: L("ストーブの部屋", "The stove room", "暖爐房"),
        say: [
          L(
            "ふぶきのあとってね、\nだれも滑ってない雪になるの。",
            "After a blizzard, you know,\nthe snow is completely untouched.",
            "暴風雪過後啊，\n會變成沒有人滑過的雪。",
          ),
          L(
            "昨日までの線が、ぜんぶ消えて、\nまっさらになる。",
            "All of yesterday's tracks disappear.\nIt's a blank page.",
            "昨天為止的痕跡全都消失，\n變得一片全新。",
          ),
          [
            L("だから……ふぶきの日も、\nほんとは、きらいじゃない。", "So… honestly,\nI don't hate snowstorm days.", "所以……暴風雪的日子，\n其實我並不討厭。"),
            {
              in: L(
                "明日のいちばんのりは、わたし。\n……もう、決めてる。",
                "I'm getting first tracks tomorrow.\n…I've already decided.",
                "明天第一個滑的是我。\n……我已經決定了。",
              ),
              how: "joy",
            },
          ],
          L(
            "あ、ゴーグル、もう一個。\n……内側は、どうするんだっけ？",
            "Oh, one more pair of goggles.\n…How do you clean the inside again?",
            "啊，還有一副護目鏡。\n……內側要怎麼弄呢？",
          ),
        ],
        ask: [
          [
            L("ごしごし、みがく", "Scrub it hard", "用力擦"),
            0,
            [
              L("だめ！\nくもり止め、とれちゃう！", "No!\nYou'll take the coating off!", "不行！\n防霧塗層會掉！"),
              L("ぽんぽん、だってば。\n……もう、新人さんめ。", "Dab, remember?\n…Geez, rookie.", "就說要輕輕按壓了。\n……真是的，你這個新人。"),
            ],
          ],
          [
            L("ぽんぽんって、当てるだけ", "Just dab it gently", "輕輕按壓就好"),
            1,
            [
              L("……正解。", "…Correct.", "……答對了。"),
              L(
                "ちゃんと、覚えてるじゃん。\n……いいバイトさん、見つけたかも。",
                "You really remembered.\n…I may have found a good helper.",
                "你有好好記住嘛。\n……我好像找到一個好工讀生了。",
              ),
            ],
          ],
          [
            L("息を、はーっとかける", "Breathe on it", "對著它哈氣"),
            0,
            [
              L("よけい、くもるでしょ！", "That makes it worse!", "那樣會更霧啦！"),
              L("ふふ。……見て、まっしろ。\n今日の外みたい。", "Heh. …Look, all white.\nJust like outside today.", "呵呵。……你看，一片白。\n就像今天的外面。"),
            ],
          ],
        ],
      },
      {
        pic: "lodge_lamp",
        time: "15:50",
        place: L("お店の外", "Outside the shop", "店外"),
        also: ["mountain", "stand"],
        say: [
          [
            L("……ね。\n音が、しなくなった。", "…Hey.\nIt's gone quiet.", "……欸。\n聲音停了。"),
            {
              in: L(
                "この、音が消えるしゅんかん、\nいつも、わくわくする。",
                "When the sound drops away like this,\nI always get excited.",
                "聲音消失的這一刻，\n每次都讓人好興奮。",
              ),
              how: "joy",
            },
          ],
          [L("見て！", "Look!", "你看！"), { pic: "mountain", se: "up" }],
          [
            L("やんだ……。\n見わたすかぎり、まっさら。", "It stopped…\nUntouched snow, as far as you can see.", "停了……\n一望無際，全新的雪。"),
            { face: "wow", stand: "stand" },
          ],
          [
            L("ロープウェイも、動いた！\n一本だけなら、間に合う。", "The ropeway's running, too!\nWe can make one run.", "纜車也開了！\n還來得及滑一趟。"),
            { face: "joy", rope: 1 },
          ],
        ],
        ask: [
          [
            L("行こう！", "Let's go!", "走吧！"),
            1,
            [[L("うん！\n……あ、転ばないでよ！", "Yeah!\n…Hey, don't trip!", "嗯！\n……啊，不要跌倒喔！"), { face: "joy" }]],
          ],
          [
            L("お店番は、いいの？", "What about the shop?", "不用顧店嗎？"),
            1,
            [
              [L("店長が、行ってこいって。", "The boss said to go.", "店長說可以去。"), { face: "joy" }],
              [L("……ほんとは、わたしが\nたのみこんだんだけど。", "…Okay, I begged.\nA little.", "……其實是我\n一直拜託的啦。"), { face: "nico" }],
            ],
          ],
          [
            L("くつ下、かわかしてて……", "My socks are still drying…", "我的襪子還在晾……"),
            0,
            [
              [L("はいて！　今すぐ！", "Put them on! Now!", "穿上！馬上！"), { face: "wow" }],
              [L("……半がわきでも、行くの！", "…Half dry is fine, we're going!", "……沒全乾也要去！"), { face: "joy" }],
            ],
          ],
        ],
      },
      {
        pic: "slope",
        stand: "stand",
        time: "16:20",
        place: L("まっさらなゲレンデ", "The untouched slope", "全新的雪坡"),
        say: [
          [L("ここ、まだ、だれも滑ってない。", "Nobody's ridden here yet.", "這裡還沒有人滑過。"), { face: "nico" }],
          [
            L(
              "最初の線、きみが引いて。\n今日、いちばん働いたから。",
              "You draw the first line.\nYou worked the hardest today.",
              "第一條線，由你來畫。\n因為你今天最努力。",
            ),
            {
              in: L("……わたしも、いちばんに\n滑りたかった。がまん。", "…I wanted to go first, too.\nBut I held back.", "……我也想第一個滑。\n忍耐。"),
              how: "pout",
              face: "sad",
            },
          ],
        ],
        tap: "line",
        more: [
          L("……ね。\nふたりの線、よく見て。", "…Hey.\nLook closely at our lines.", "……欸。\n仔細看我們兩個的線。"),
          L("「8」に、なってる。", "They make an “8.”", "變成「8」了。"),
          L(
            "パウダーエイト、っていうの。\n……ふたりじゃないと、描けないんだよ。",
            "It's called powder eights.\n…You can't draw it alone.",
            "這叫做粉雪「8」字。\n……一個人是畫不出來的喔。",
          ),
        ],
        ask: [
          [
            L("もう一回、描こう！", "Let's draw it again!", "再畫一次吧！"),
            1,
            [L("言うと思った。\n……わたしも、言おうとしてた。", "I knew you'd say that.\n…I was about to say it, too.", "我就知道你會這麼說。\n……我也正想說。")],
          ],
          [
            L("ふたりの、8だね", "That's our 8", "這是我們的「8」"),
            1,
            [
              L("……うん。\n明日には、消えちゃうけど。", "…Yeah.\nIt'll be gone tomorrow, though.", "……嗯。\n雖然明天就會消失。"),
              L("だから、ちゃんと見といて。", "So take a good look.", "所以，要好好看清楚。"),
            ],
          ],
          [
            L("ぐにゃぐにゃになった……", "Mine came out all wobbly…", "我的線歪七扭八的……"),
            1,
            [L("いいの。\nまっすぐだと、8にならないから。", "That's fine.\nStraight lines don't make an 8.", "沒關係。\n太直的話，就變不成「8」了。")],
          ],
        ],
      },
    ],
    finales: [
      {
        pic: "togatta",
        album: "dusk",
        stand: "stand",
        time: "17:00",
        place: L("帰り道の前", "Before heading home", "回家之前"),
        card: "l",
        say: [
          L("ふぶき、すごかったね。", "That was some blizzard.", "好強的暴風雪呢。"),
          [
            L(
              "次は、晴れた日に来なよ。\n……ふぶきでも、いいけど。",
              "Come on a sunny day next time.\n…Or a snowy one. Either's fine.",
              "下次在天晴的日子來吧。\n……暴風雪也可以啦。",
            ),
            { face: "nico", near: 1 },
          ],
          [
            L("バイトさんの席、\nあけておくから。", "I'll keep your spot\nat the shop open.", "工讀生的位子，\n我會幫你留著。"),
            {
              in: L("時給は、ココア一杯のまま。\n……二杯は、むり。", "The pay's still one cocoa.\n…Two is too much.", "時薪還是一杯熱可可。\n……兩杯不行。"),
              how: "joy",
              face: "nico",
              near: 1,
            },
          ],
        ],
      },
      {
        pic: "stove",
        front: "sunset_f",
        time: "17:00",
        place: L("ストーブの部屋", "The stove room", "暖爐房"),
        card: "r",
        say: [
          L("電気、もどったね。", "The power's back.", "電來了呢。"),
          L(
            "でも、ふしぎ。\n停電のときのココアのほうが、おいしかった。",
            "It's strange, though.\nThe cocoa tasted better in the blackout.",
            "不過好奇怪。\n停電時喝的熱可可，比較好喝。",
          ),
          [
            L("……ね。今度、わざと電気、\n消してみる？", "…Hey. Want to turn the lights off\non purpose next time?", "……欸。下次要不要\n故意關燈試試看？"),
            { in: L("……店長に、おこられるやつ。", "…The manager would yell at me.", "……會被店長罵的那種。"), how: "joy" },
          ],
        ],
      },
      {
        pic: "slope",
        track: 1,
        time: "16:40",
        place: L("ふたりの線の前", "In front of our lines", "兩人的線前"),
        card: "l",
        say: [
          L(
            "この線、明日には消えるよ。\nまた雪が降って、まっさらになる。",
            "These lines will be gone tomorrow.\nNew snow will cover everything.",
            "這些線明天就會消失。\n會再下雪，變回全新的。",
          ),
          L("そしたら、また描きに来よ。", "So let's come back and draw again.", "到時候，再來畫吧。"),
          [
            L(
              "何回消えても、何回でも。\n……ひとりだと、8にならないし。",
              "However many times it disappears.\n…You can't make an 8 alone, after all.",
              "不管消失幾次，都再來畫。\n……一個人畫不出8嘛。",
            ),
            {
              in: L(
                "さっきの8、ちょっと、ゆがんでた。\n……次は、もっときれいに描く。",
                "That 8 was a little crooked.\n…I'll draw a better one next time.",
                "剛才的8有點歪。\n……下次要畫得更漂亮。",
              ),
              how: "pout",
            },
          ],
        ],
      },
    ],
  },
  {
    id: "juhyo",
    chibi: "ball",
    title: L("樹氷のひみつ", "The Snow Monsters' Secret", "樹冰的祕密"),
    endings: [
      L("白い友だち", "White Friends", "白色的朋友"),
      L("エビのしっぽ", "Shrimp Tails", "蝦尾巴"),
      L("春までの約束", "A Promise Until Spring", "直到春天的約定"),
    ],
    scenes: [
      {
        pic: "mountain",
        time: "07:40",
        place: L("ロープウェイ乗り場", "Ropeway station", "纜車站"),
        rope: 1,
        stand: "stand",
        say: [
          [L("今日は、いいもの見せてあげる。", "I'm going to show you something good today.", "今天給你看個好東西。"), { face: "nico" }],
          L("……怪物。", "…Monsters.", "……怪物。"),
          [
            L("なに、その顔。\nほんとに、いるんだってば。", "What's with that face?\nThey're real, I'm telling you.", "那是什麼表情。\n真的有啦。"),
            { in: L("ふふ。信じてない、\n信じてない。", "Heh. You don't believe me.\nNot one bit.", "呵呵。你不信，\n完全不信。"), how: "joy", face: "sad" },
          ],
        ],
        ask: [
          [
            L("こ、こわくないし", "I-I'm not scared", "我、我才不怕"),
            1,
            [[L("ふーん。\n……声、うらがえってるけど。", "Huh.\n…Your voice just cracked.", "哼嗯。\n……你的聲音都變調了。"), { face: "joy" }]],
          ],
          [
            L("どんな怪物？", "What kind of monsters?", "什麼樣的怪物？"),
            1,
            [
              L("白くて、大きくて、\nいっぱい、いる。", "White, huge,\nand there are tons of them.", "白白的，很大隻，\n而且有很多。"),
              [L("あと、しゃべらない。\n……たぶん。", "And they don't talk.\n…Probably.", "還有，他們不會說話。\n……大概。"), { face: "nico" }],
            ],
          ],
          [
            L("帰っていい？", "Can I go home?", "我可以回去嗎？"),
            0,
            [[L("だめ。\nもう、券、買っちゃった。", "Nope.\nI already bought our tickets.", "不行。\n票都已經買了。"), { face: "joy" }]],
          ],
        ],
      },
      {
        pic: "juhyo",
        time: "08:10",
        place: L("樹氷の原", "Snow monster field", "樹冰原"),
        also: ["stand"],
        say: [
          L("ほら。", "See?", "你看。"),
          [
            L("樹氷。\nスノーモンスター、とも言うの。", "Juhyo. Frost-covered trees.\nPeople call them snow monsters.", "這是樹冰。\n也叫做雪怪。"),
            { face: "nico", stand: "stand" },
          ],
          [
            L(
              "中に、木が入ってるんだよ。\n雪と氷がくっついて、こうなるの。",
              "There's a tree inside each one.\nSnow and ice cling on until they look like this.",
              "裡面其實有樹喔。\n雪和冰不斷黏上去，就變成這樣。",
            ),
            {
              in: L(
                "昨日の夜、\nこの説明、いっぱい練習した。",
                "I practiced this explanation\nso many times last night.",
                "昨天晚上，\n這段說明我練習了好多次。",
              ),
            },
          ],
        ],
        ask: [
          [
            L("生きてるみたい", "They look alive", "好像活的一樣"),
            1,
            [[L("でしょ。\n……わたしも、そう思ってる。", "Right?\n…I think so, too.", "對吧。\n……我也這麼覺得。"), { face: "nico" }]],
          ],
          [
            L("何体いるの？", "How many are there?", "總共有幾隻？"),
            1,
            [
              [L("数えたこと、ある。", "I counted once.", "我有數過。"), { face: "tere" }],
              [L("八十八で、あきた。", "I got bored at eighty-eight.", "數到八十八就膩了。"), { face: "nico" }],
            ],
          ],
          [
            L("ただの雪でしょ？", "It's just snow, right?", "只是雪吧？"),
            0,
            [
              L("しーっ。\n……聞こえてるよ。", "Shh.\n…They can hear you.", "噓。\n……他們聽得到喔。"),
              [L("ほら、あの子。\nちょっと、しょんぼりした。", "See, that one.\nIt looks a bit sad now.", "你看，那一隻。\n有點沮喪了。"), { face: "sad" }],
            ],
          ],
        ],
      },
      {
        pic: "slope",
        zoom: [12, 12, 1.25],
        time: "08:40",
        place: L("樹氷の原", "Snow monster field", "樹冰原"),
        cut: "ebi",
        stand: "stand",
        say: [
          [L("これ、見て。\n「エビのしっぽ」。", "Look at this.\nWe call it a “shrimp tail.”", "你看這個。\n叫做「蝦尾巴」。"), { face: "nico" }],
          L("樹氷の、赤ちゃんみたいなもの。", "It's like a baby snow monster.", "就像樹冰的寶寶。"),
          [
            L("風が、吹いてくるほうに、\nのびていくんだよ。", "It grows toward\nwhere the wind comes from.", "它會朝著\n風吹來的方向生長。"),
            {
              how: "joy",
              in: L("ここ、問題に出すから。\n……ちゃんと、覚えててね。", "This will be on the quiz.\n…Remember it, okay?", "這裡會考。\n……要好好記住喔。"),
            },
          ],
          [
            L(
              "……逃げないで、向かっていくの。\nえらいよね。",
              "…It doesn't run away. It faces the wind.\nPretty brave, huh?",
              "……不逃避，迎著風前進。\n很了不起吧。",
            ),
            { face: "nico" },
          ],
        ],
        ask: [
          [
            L("かっこいいね", "That's cool", "好帥喔"),
            1,
            [[L("うん。\n……ちょっと、見習ってる。", "Yeah.\n…I try to be like that.", "嗯。\n……我有在向它學習。"), { face: "nico" }]],
          ],
          [
            L("エビフライ、食べたい", "Now I want fried shrimp", "好想吃炸蝦"),
            1,
            [
              [L("……言うと思った。", "…I knew you'd say that.", "……我就知道你會這麼說。"), { face: "sad" }],
              [L("わたしも、毎年、思う。", "I think that every year, too.", "我也每年都這麼想。"), { face: "joy" }],
            ],
          ],
          [
            L("さわったら、折れちゃった", "I touched it and it broke", "我一碰就斷了"),
            0,
            [
              [L("あっ……！", "Ah…!", "啊……！"), { face: "wow" }],
              [
                L("……だいじょうぶ。\nまた、のびるから。……ね？", "…It's okay.\nIt'll grow back. …Right?", "……沒關係。\n還會再長出來的。……對吧？"),
                { face: "sad" },
              ],
            ],
          ],
        ],
      },
      {
        pic: "juhyo",
        time: "09:10",
        place: L("いちばん小さい樹氷", "The littlest one", "最小的樹冰"),
        stand: "stand",
        also: ["moko", "moko_scarf"],
        say: [
          [L("あれが、ゴンザブロウ。\nとなりが、ヨシエ。", "That one's Gonzaburo.\nNext to him is Yoshie.", "那隻叫權三郎。\n旁邊的是芳江。"), { face: "joy" }],
          [
            L("……なに。\n名前つけちゃ、だめ？", "…What?\nI'm not allowed to name them?", "……怎樣。\n不可以取名字嗎？"),
            { how: "pout", in: L("笑われたら、泣く。", "If you laugh, I'll cry.", "你要是笑我，我會哭。"), face: "tere" },
          ],
          [
            L("この、いちばん小さい子だけ、\nまだ、名前がないの。", "Only this littlest one\ndoesn't have a name yet.", "只有這隻最小的，\n還沒有名字。"),
            { pic: "moko", stand: 0 },
          ],
          [
            L("……つけて。\nいい名前ね。", "…You name it.\nMake it a good one.", "……你來取吧。\n要好聽的喔。"),
            { in: L("「エビ」だけは、やめてね。", "Just not “Shrimp,” please.", "只有「蝦子」不行喔。"), how: "pout" },
          ],
        ],
        // 4つめは、おぼえておく言葉（あとのセリフの {name} に入る）
        ask: [
          [
            L("モコ", "Moko", "莫可"),
            1,
            [
              L("……{name}。", "…{name}.", "……{name}。"),
              L("うん。\n{name}って顔、してる。", "Yeah.\nIt has a {name} kind of face.", "嗯。\n牠有一張{name}的臉。"),
              [
                L("これ、巻いてあげる。\n……寒そうだから。", "I'll give it my scarf.\n…It looks cold.", "這個幫牠圍上。\n……看起來很冷。"),
                { pic: "moko_scarf", album: "moko", se: "up" },
              ],
              L("……寒いほうが、いいんだっけ。\nまあ、いっか。", "…Wait, is cold better for it?\nOh well.", "……咦，牠是不是冷一點比較好？\n算了，沒差。"),
            ],
            { name: L("モコ", "Moko", "莫可") },
          ],
          [
            L("しろまる", "Snowball", "白丸"),
            1,
            [
              L("{name}……ふふ。\nそのまんまだね。", "{name}… Heh.\nThat's exactly what it is.", "{name}……呵呵。\n真的就是那樣。"),
              [
                L("これ、巻いてあげる。\n……寒そうだから。", "I'll give it my scarf.\n…It looks cold.", "這個幫牠圍上。\n……看起來很冷。"),
                { pic: "moko_scarf", album: "moko", se: "up" },
              ],
              L("……寒いほうが、いいんだっけ。\nまあ、いっか。", "…Wait, is cold better for it?\nOh well.", "……咦，牠是不是冷一點比較好？\n算了，沒差。"),
            ],
            { name: L("しろまる", "Snowball", "白丸") },
          ],
          [
            L("おもち", "Mochi", "麻糬"),
            1,
            [
              L("……お腹、すいてる？\nでも、にあう。{name}。", "…Are you hungry?\nIt suits it, though. {name}.", "……你肚子餓了嗎？\n不過很適合。{name}。"),
              [
                L("これ、巻いてあげる。\n……寒そうだから。", "I'll give it my scarf.\n…It looks cold.", "這個幫牠圍上。\n……看起來很冷。"),
                { pic: "moko_scarf", album: "moko", se: "up" },
              ],
              L("……寒いほうが、いいんだっけ。\nまあ、いっか。", "…Wait, is cold better for it?\nOh well.", "……咦，牠是不是冷一點比較好？\n算了，沒差。"),
            ],
            { name: L("おもち", "Mochi", "麻糬") },
          ],
        ],
      },
      {
        pic: "juhyo_fog",
        album: "juhyo",
        time: "10:20",
        place: L("霧の中", "In the fog", "霧中"),
        stand: "stand",
        say: [
          [L("……待って。\n霧が、出てきた。", "…Wait.\nFog's coming in.", "……等一下。\n起霧了。"), { face: "wow", fx: "fog" }],
          L("動かないで。\nこういうときは、止まって待つの。", "Don't move.\nWhen this happens, we stop and wait.", "不要動。\n這種時候，要停下來等。"),
          [
            L("8つ、数えるよ。\n……画面にも、さわらないで。", "I'll count to eight.\n…Don't touch the screen, either.", "我數到八。\n……也不要碰螢幕喔。"),
            { in: L("……いま、いくつだっけ。\n数えるの、わすれてた。", "…What number was I on?\nI forgot to count.", "……現在數到幾了？\n我忘了數。") },
          ],
        ],
        tap: "still",
        more: [
          [L("……晴れた。", "…It cleared.", "……放晴了。"), { pic: "juhyo", fx: "shine", se: "up" }],
          [
            L("見て、光ってる。\n……待ってて、よかったでしょ。", "Look, it's sparkling.\n…Glad we waited, right?", "你看，在發光。\n……有等真好吧。"),
            { face: "joy" },
          ],
        ],
        ask: [
          [
            L("きれい……", "It's beautiful…", "好漂亮……"),
            1,
            [[L("……うん。\nこれを、見せたかったの。", "…Yeah.\nThis is what I wanted to show you.", "……嗯。\n我就是想給你看這個。"), { face: "nico" }]],
          ],
          [
            L("霧の中で、{name}が動いたよ", "{name} moved in the fog", "剛剛在霧裡，{name}動了喔"),
            1,
            [
              [L("……うそ。", "…No way.", "……騙人。"), { face: "wow" }],
              [L("ずるい。\nわたしも、見たかった。", "No fair.\nI wanted to see it, too.", "太狡猾了。\n我也想看。"), { face: "sad" }],
            ],
          ],
          [
            L("くしゃみ、がまんしてた", "I was holding in a sneeze", "我一直忍著不打噴嚏"),
            0,
            [
              [L("……して、いいよ。", "…You can let it out now.", "……可以打了喔。"), { face: "nico" }],
              [L("っくしゅん！\n……わたしが、出ちゃった。", "Achoo!\n…That was me.", "哈啾！\n……結果是我打了。"), { face: "wow", shake: 1 }],
            ],
          ],
        ],
      },
      {
        pic: "juhyo",
        zoom: [52, 48, 1.5],
        front: "cover_f",
        time: "11:30",
        place: L("樹氷の道", "The snow monster trail", "樹冰小徑"),
        say: [
          [
            L(
              "木のそばは、歩かないでね。\n雪の下に、深い穴があるから。",
              "Don't walk close to the trees.\nThere are deep holes under the snow.",
              "不要走在樹旁邊喔。\n雪下面有很深的洞。",
            ),
            {
              in: L(
                "わたしは昔、片足だけ、落ちた。\n……ほんとに、深いの。",
                "I fell in once, just one leg.\n…It's really deep.",
                "我以前有一隻腳掉進去過。\n……真的很深。",
              ),
              how: "pout",
            },
          ],
          L("……よし。じゃあ、ここで問題。", "…Okay. Quiz time.", "……好。那麼，問題來了。"),
          L("エビのしっぽは、\nどっちに、のびるんだっけ？", "Which way do\nshrimp tails grow?", "蝦尾巴是\n朝哪邊生長的？"),
        ],
        ask: [
          [
            L("太陽の、あるほう", "Toward the sun", "有太陽的那一邊"),
            0,
            [
              [L("ぶー。それは、ひまわり。", "Bzzt. That's sunflowers.", "叭叭。那是向日葵。"), { face: "joy", near: 1 }],
              [
                L(
                  "風が、吹いてくるほう。\n……逃げない子、なんだから。",
                  "Toward the wind.\n…They don't run away, remember?",
                  "是風吹來的方向。\n……它們可是不會逃避的。",
                ),
                { face: "nico", near: 1 },
              ],
            ],
          ],
          [
            L("風が、吹いてくるほう", "Toward the wind", "風吹來的方向"),
            1,
            [
              [L("……正解。", "…Correct.", "……答對了。"), { face: "nico", near: 1 }],
              [
                L(
                  "ちゃんと、聞いてたんだ。\n……{name}も、よろこんでる。",
                  "You really were listening.\n…{name} is happy, too.",
                  "你有認真聽啊。\n……{name}也很高興。",
                ),
                { face: "joy", near: 1 },
              ],
            ],
          ],
          [
            L("風に、流されるほう", "Away from the wind", "被風吹走的方向"),
            0,
            [
              [L("ざんねん、反対。", "Nope, the opposite.", "可惜，相反。"), { face: "joy", near: 1 }],
              [
                L(
                  "みんな、そう思うよね。\n……わたしも、最初は、そう思った。",
                  "Everyone thinks that.\n…So did I, at first.",
                  "大家都會這麼想。\n……我一開始也是。",
                ),
                { face: "nico", near: 1 },
              ],
            ],
          ],
        ],
      },
      {
        pic: "dusk",
        time: "16:00",
        place: L("山小屋のテラス", "Lodge terrace", "山屋露台"),
        say: [
          L("{name}ね。\n春になったら、とけちゃうの。", "You know, {name}…\nwill melt when spring comes.", "{name}啊……\n到了春天就會融化。"),
          [
            L(
              "毎年、名前をつけて、\n毎年、さよならするんだ。",
              "Every year I give them names,\nand every year I say goodbye.",
              "我每年都幫他們取名字，\n每年都要說再見。",
            ),
            {
              in: L("この話をすると、いつも、\n鼻が、つんとする。", "My nose always stings\nwhen I talk about this.", "每次說到這個，\n鼻子就酸酸的。"),
              face: "sad",
              near: 1,
            },
          ],
        ],
        ask: [
          [
            L("冬になったら、また会えるよ", "You'll meet again next winter", "到了冬天，還會再見面的"),
            1,
            [
              L("……うん。\n同じ場所に、また立ってる。", "…Yeah.\nIt'll be standing in the same place.", "……嗯。\n會再站在同樣的地方。"),
              [
                L("そしたら、また、\nマフラー、巻いてあげよ。", "And then I'll give it\nmy scarf again.", "到時候，再幫牠\n圍上圍巾吧。"),
                { face: "nico", near: 1 },
              ],
            ],
          ],
          [
            L("とけたら、どこに行くの？", "Where does it go when it melts?", "融化之後會去哪裡？"),
            1,
            [
              [L("川になって、町に行くの。", "It becomes a river and flows to town.", "會變成河，流到鎮上。"), { face: "nico", near: 1 }],
              [
                L(
                  "……じゃあ、いつも飲んでる水、\n{name}の、おじいちゃんかも。",
                  "…So the water we drink\nmight be {name}'s grandpa.",
                  "……那我們平常喝的水，\n說不定是{name}的爺爺。",
                ),
                { face: "wow", near: 1 },
              ],
            ],
          ],
          [
            L("さみしいね……", "That's sad…", "好寂寞喔……"),
            1,
            [
              [L("……うん。ちょっとだけ。", "…Yeah. A little.", "……嗯。有一點。"), { face: "sad", near: 1 }],
              [
                L(
                  "でも、今年は、きみも知ってるから。\n……さみしさ、半分こ。",
                  "But this year, you know it, too.\n…So we each carry half.",
                  "不過今年，你也認識牠了。\n……寂寞一人一半。",
                ),
                { face: "nico", near: 1 },
              ],
            ],
          ],
        ],
      },
    ],
    finales: [
      {
        pic: "togatta",
        album: "dusk",
        stand: "stand",
        time: "17:00",
        place: L("帰り道の前", "Before heading home", "回家之前"),
        card: "l",
        say: [
          L("また、会いに行ってあげて。", "Go and see them again sometime.", "要再去看看他們喔。"),
          L("名前を呼ぶと、よろこぶから。\n……たぶん。", "They like it when you call their names.\n…Probably.", "叫名字的話，他們會很高興。\n……大概。"),
          [
            L("わたしが、通訳してあげる。\n……樹氷語の。", "I'll translate for you.\n…I speak snow monster.", "我來幫你翻譯。\n……樹冰語。"),
            {
              in: L("……なに言ってるか、\nほんとは、わかんない。", "…I have no idea\nwhat they're saying.", "……其實我聽不懂\n他們在說什麼。"),
              how: "joy",
              face: "nico",
              near: 1,
            },
          ],
        ],
      },
      {
        pic: "juhyo_m",
        album: "juhyo",
        front: "cover_f",
        time: "08:30",
        place: L("次の日の樹氷の原", "The field, next morning", "隔天早上的樹冰原"),
        card: "l",
        say: [
          L("見て。しっぽ、\nひと晩で、こんなにのびた。", "Look. The tail grew this much\nin just one night.", "你看，尾巴\n一個晚上就長了這麼多。"),
          L("……負けてられないね、\nわたしたちも。", "…We can't lose to them,\ncan we?", "……我們也\n不能輸呢。"),
          [
            L("行こ。\n向かい風のほうに。", "Let's go.\nInto the wind.", "走吧。\n迎著風。"),
            {
              in: L("向かい風、ほんとは寒い。\n……言わないけど。", "The headwind is freezing.\n…I won't say it, though.", "迎風其實好冷。\n……不過我不說。"),
              how: "pout",
            },
          ],
        ],
      },
      {
        cg: "cg_hush",
        album: "hush",
        time: "06:50",
        place: L("夜明けの樹氷の原", "The field at dawn", "黎明的樹冰原"),
        card: "l",
        say: [
          L("しーっ。\n……起こさないように、ね。", "Shh.\n…Don't wake them up.", "噓。\n……不要吵醒他們喔。"),
          L("おはよ、{name}。", "Morning, {name}.", "早安，{name}。"),
          L(
            "春に、とけちゃっても、\n冬になったら、また会いに来るから。",
            "Even if you melt in spring,\nI'll come see you again next winter.",
            "就算春天融化了，\n冬天我會再來看你。",
          ),
          [
            L(
              "……ね。きみも、来るでしょ？\n約束。……三人の。",
              "…Hey. You're coming, too, right?\nIt's a promise. …Between the three of us.",
              "……欸。你也會來吧？\n約好了。……我們三個。",
            ),
            {
              in: L(
                "三人めは、雪の子。\n……ちゃんと、数に入れてるの。",
                "The third one is the snow kid.\n…They count, too.",
                "第三個是雪孩子。\n……有好好算進去喔。",
              ),
              how: "joy",
            },
          ],
        ],
      },
    ],
  },
  {
    id: "onsen",
    chibi: "stars",
    title: L("夜の温泉街", "Onsen Town at Night", "夜晚的溫泉街"),
    endings: [
      L("おやすみ、また明日", "Good Night, See You Tomorrow", "晚安，明天見"),
      L("湯気のむこう", "Beyond the Steam", "熱氣的另一頭"),
      L("ちょうちんの下で", "Under the Lanterns", "燈籠下"),
    ],
    scenes: [
      {
        pic: "dusk",
        time: "17:20",
        place: L("お店の前", "In front of the shop", "店門口"),
        say: [
          L("おつかれ。\n……足、ぱんぱんでしょ。", "Good work today.\n…Your legs are beat, right?", "辛苦了。\n……腿很痠吧。"),
          [
            L("いいとこ、連れてってあげる。", "I'll take you somewhere nice.", "我帶你去個好地方。"),
            { in: L("……おまんじゅう、まだ、\n残ってるかな。", "…I wonder if there are\nany manju left.", "……不知道饅頭\n還有沒有剩。"), how: "joy" },
          ],
          [L("歩ける？\n……おんぶは、しないからね。", "Can you walk?\n…I'm not carrying you.", "走得動嗎？\n……我可不揹你喔。"), { face: "sad", near: 1 }],
        ],
        ask: [
          [
            L("歩ける！", "I can walk!", "走得動！"),
            1,
            [[L("元気じゃん。\n……よし、ついてきて。", "You're full of energy.\n…Okay, follow me.", "很有精神嘛。\n……好，跟我來。"), { face: "joy", near: 1 }]],
          ],
          [
            L("どこに行くの？", "Where are we going?", "要去哪裡？"),
            1,
            [
              [L("ひみつ。", "It's a secret.", "祕密。"), { face: "nico", near: 1 }],
              [
                L(
                  "……って言うほどでも、ないか。\n温泉街。夜が、いいの。",
                  "…Well, not really.\nThe onsen town. It's best at night.",
                  "……其實也沒什麼好保密的。\n是溫泉街。晚上最棒了。",
                ),
                { face: "nico", near: 1 },
              ],
            ],
          ],
          [
            L("おんぶ……", "Carry me…", "揹我……"),
            0,
            [
              [L("しない。", "No.", "不要。"), { face: "sad", near: 1 }],
              [
                L("……荷物なら、持ってあげる。\nほら、貸して。", "…I'll carry your bag, though.\nHere, give it.", "……行李的話可以幫你拿。\n來，給我。"),
                { face: "nico", near: 1 },
              ],
            ],
          ],
        ],
      },
      {
        pic: "togatta",
        album: "onsen",
        focus: 50,
        time: "17:50",
        place: L("夕ぐれの温泉街", "The onsen town", "傍晚的溫泉街"),
        also: ["rental_n"],
        say: [
          L("着いた。", "We're here.", "到了。"),
          [
            L("ここの名前、読める？\n……「遠刈田」。", "Can you read this town's name?\n…“遠刈田.”", "這裡的地名，日文怎麼念？\n……「遠刈田」。"),
            {
              in: L(
                "ヒント。「ん」は、入らない。\n……あまいかな、わたし。",
                "Hint: there's no “n” in it.\n…Am I being too easy on you?",
                "提示：裡面沒有「n」的音。\n……我是不是太寵你了。",
              ),
              front: "rental_n",
            },
          ],
        ],
        ask: [
          [
            L("えんかりた？", "“Enkarita”?", "「Enkarita」？"),
            0,
            [
              [L("ふふ。\nみんな、最初はそう読むの。", "Heh.\nEveryone says that at first.", "呵呵。\n大家一開始都這樣念。"), { face: "joy", near: 1 }],
              L("「とおがった」だよ。\n……もう、読めるね。", "It's “Togatta.”\n…Now you can read it.", "是「Togatta」喔。\n……現在你會念了。"),
            ],
          ],
          [
            L("とおがった", "“Togatta”", "「Togatta」"),
            1,
            [
              [L("……正解。", "…Correct.", "……答對了。"), { face: "nico", near: 1 }],
              [L("すごい。\n地元の人、みたい。", "Impressive.\nYou're like a local.", "好厲害。\n好像當地人。"), { face: "wow", near: 1 }],
            ],
          ],
          [
            L("とおくで、借りた？", "“Rented far away”?", "「在遠處租的」？"),
            0,
            [
              [
                L(
                  "……レンタル屋だけに？\nちょっと、うまいけど。",
                  "…Because we're a rental shop?\nOkay, that's a little clever.",
                  "……因為我們是租借店？\n有點好笑啦。",
                ),
                { face: "sad", near: 1 },
              ],
              L("「とおがった」だよ。\nはい、もう一回。", "It's “Togatta.”\nCome on, say it with me.", "是「Togatta」喔。\n來，再念一次。"),
            ],
          ],
        ],
      },
      {
        pic: "onsen",
        focus: 91,
        zoom: [90, 42, 1.55],
        time: "18:10",
        place: L("足湯", "The footbath", "足湯"),
        also: ["sunset_n"],
        say: [
          [L("足湯、あるよ。\nここは、だれでも入れるの。", "There's a footbath.\nAnyone can use it.", "這裡有足湯喔。\n誰都可以泡。"), { fx: "steam" }],
          [
            L("くつ下、ぬいで。\n……そーっと、だからね。", "Take off your socks.\n…Go in slowly, okay?", "把襪子脫掉。\n……要慢慢放進去喔。"),
            { in: L("……あつい。\nでも、顔には出さない。", "…It's hot.\nBut I won't let it show.", "……好燙。\n但是我不會表現出來。"), how: "pout" },
          ],
        ],
        tap: "ashiyu",
        more: [
          [L("……はぁー……。", "…Haaah…", "……呼啊……"), { front: "sunset_n" }],
          [
            L(
              "ここの温泉ね、四百年以上も前から、\nずっと、わいてるんだって。",
              "This hot spring has been flowing\nfor over four hundred years.",
              "聽說這裡的溫泉，\n從四百多年前就一直湧出來。",
            ),
            { how: "joy", in: L("四百年、だよ。\n……あとで、聞くから。", "Four hundred years.\n…I'll ask you later.", "是四百年喔。\n……等一下會問你。") },
          ],
        ],
        ask: [
          [
            L("四百年前の人も、入ったのかな", "Did people bathe here back then?", "四百年前的人也泡過嗎"),
            1,
            [
              L(
                "入ったと思う。\n……同じ所で、あったかいねって。",
                "I bet they did.\n…Saying “so warm,” right here.",
                "我想有喔。\n……在同樣的地方，說著「好溫暖」。",
              ),
            ],
          ],
          [
            L("もう、動けない……", "I can't move anymore…", "我動不了了……"),
            1,
            [L("わかる。\n……あと、5分。", "I know.\n…Five more minutes.", "我懂。\n……再5分鐘。"), L("…………あと、10分。", "…………Ten more.", "…………再10分鐘。")],
          ],
          [
            L("泳いでいい？", "Can I swim?", "我可以游泳嗎？"),
            0,
            [
              [L("足湯だよ！？", "It's a FOOTbath!", "這是足湯耶！？"), { face: "wow", near: 1 }],
              [L("……足だけで、どうやって泳ぐの。", "…How would you swim with just your feet?", "……只有腳要怎麼游啊。"), { face: "sad", near: 1 }],
            ],
          ],
        ],
      },
      {
        pic: "kokeshi",
        focus: 22,
        album: "kokeshi",
        time: "18:40",
        place: L("こけし屋さん", "The kokeshi shop", "木芥子店"),
        say: [
          L(
            "見て、こけし。\nこの町の、昔からのおもちゃ。",
            "Look, kokeshi dolls.\nThey're an old toy from this town.",
            "你看，是木芥子娃娃。\n這個小鎮從以前就有的玩具。",
          ),
          [
            L("……ねえ。右の子。\nわたしに、似てない？", "…Hey. The one on the right.\nDoesn't it look like me?", "……欸。右邊那個。\n不覺得很像我嗎？"),
            {
              in: L("この子、わたしより、\n笑うの、うまい。", "This one's better\nat smiling than I am.", "這孩子比我\n還會笑。"),
              how: "pout",
            },
          ],
          L(
            "いつ作ったんだろ……。\nあ、顔、かかせてくれるって。",
            "When did they make that…?\nOh, they say we can paint a face.",
            "什麼時候做的啊……\n啊，說可以讓我們畫臉。",
          ),
        ],
        tap: "kokeshi",
        more: (v) => [
          v.doll?.[0] === 1 && v.doll?.[1] === 1
            ? L("……この、目つき。", "…Those eyes.", "……這個眼神。")
            : v.doll?.[0] === 0
              ? L("……いい顔。\nつられて、笑っちゃう。", "…Nice face.\nIt makes me smile, too.", "……好臉。\n害我也跟著笑了。")
              : L("ふふっ。\n……なに、この顔。", "Pfft.\n…What is this face?", "噗。\n……這什麼臉啊。"),
          L("で、これ、だれ？", "So, who is this?", "所以，這是誰？"),
        ],
        ask: [
          [
            L("やつもりん", "It's you", "是妳"),
            1,
            [
              [L("……わたし、こんな顔？", "…Do I look like this?", "……我長這樣嗎？"), { face: "sad", near: 1 }],
              [
                L("……ふーん。\nまあ、かわいいから、いいけど。", "…Huh.\nWell, it's cute, so okay.", "……哼嗯。\n算了，很可愛，就原諒你。"),
                { face: "tere", near: 1 },
              ],
            ],
          ],
          [
            L("じぶん", "It's me", "是我自己"),
            1,
            [
              [
                L("あ、にてる。\nこの、眉毛のあたり。", "Oh, it does look like you.\nAround the eyebrows.", "啊，很像。\n這個眉毛的地方。"),
                { face: "joy", near: 1 },
              ],
              [L("じゃあ、お店の棚に、\nかざっとくね。", "Then I'll put it\non the shop shelf.", "那我把它\n擺在店裡的架子上。"), { face: "nico", near: 1 }],
            ],
          ],
          [
            L("新しい店員さん", "The shop's new clerk", "新來的店員"),
            1,
            [[L("……採用。\nレジ、まかせた。", "…Hired.\nYou're on register.", "……錄取。\n收銀台交給你了。"), { face: "joy", near: 1 }]],
          ],
        ],
      },
      {
        pic: "onsen",
        front: "lodge_n",
        zoom: [34, 40, 1.3],
        time: "19:10",
        place: L("おまんじゅう屋さん", "The manju shop", "溫泉饅頭店"),
        say: [
          L("温泉まんじゅう、ください。\n……え。最後の、一個？", "One onsen manju, please.\n…Huh? It's the last one?", "請給我溫泉饅頭。\n……咦？最後一個？"),
          [L("…………。", "…………", "…………"), { face: "sad", near: 1 }],
          [
            L("きみ、食べる？\n……わたしは、べつに、いいけど。", "Do you want it?\n…I don't really mind.", "你要吃嗎？\n……我沒差啦。"),
            { how: "pout", in: L("食べたい。\n半分で、いいから。", "I want it.\nEven just half.", "好想吃。\n一半也好。"), face: "tere", near: 1 },
          ],
        ],
        ask: [
          [
            L("半分こしよう", "Let's split it", "一人一半吧"),
            1,
            [
              [L("……いいの？", "…Really?", "……可以嗎？"), { face: "wow", near: 1 }],
              [L("はい。\n大きいほう、あげる。", "Here.\nYou get the bigger half.", "給你。\n大的那半給你。"), { face: "nico", near: 1 }],
            ],
          ],
          [
            L("やつもりんが、食べて", "You have it", "妳吃吧"),
            1,
            [
              [L("……ほんとに？", "…Are you sure?", "……真的嗎？"), { face: "wow", near: 1 }],
              [
                L(
                  "……やっぱり、半分。\n見られてると、食べにくい。",
                  "…No, half for you.\nIt's hard to eat with you watching.",
                  "……還是一人一半。\n被盯著看很難吃耶。",
                ),
                { face: "sad", near: 1 },
              ],
            ],
          ],
          [
            L("いただきます！", "Thanks, I'll take it!", "我要開動了！"),
            0,
            [
              [L("あーっ！！", "AAAH!!", "啊——！！"), { face: "wow", near: 1, shake: 1 }],
              [
                L("……いいって言ったけど。\n言ったけど！", "…I said I didn't mind.\nI said it, but still!", "……我是說沒差。\n是這麼說了沒錯！"),
                { face: "sad", near: 1 },
              ],
            ],
          ],
        ],
      },
      {
        pic: "togatta_n",
        album: "onsen",
        front: "cover_n",
        time: "19:40",
        place: L("山の見える通り", "Street with a mountain view", "看得見山的街道"),
        say: [
          [
            L("わたしね、この町の夜が、好き。", "You know, I love this town at night.", "我啊，喜歡這個小鎮的夜晚。"),
            { in: L("ここ、もっとみんなに\n知ってほしいんだよね。", "I wish more people\nknew about this place.", "真希望更多人\n知道這裡。"), how: "joy" },
          ],
          L(
            "雪の日は、音がぜんぶ消えて、\nお湯の音だけ、聞こえるの。",
            "On snowy days, every sound fades,\nand you only hear the water.",
            "下雪的日子，所有聲音都會消失，\n只聽得到溫泉水的聲音。",
          ),
          L("ここのお湯、何年前から\nわいてるんだっけ？", "How long has this hot spring\nbeen flowing again?", "這裡的溫泉，\n是從多久以前開始湧出來的？"),
        ],
        ask: [
          [
            L("四十年", "Forty years", "四十年"),
            0,
            [
              [L("けたが、ちがう！", "You're off by a digit!", "位數不對！"), { face: "wow", near: 1 }],
              [
                L(
                  "四百年以上、ね。\n……足湯で、寝てたでしょ。",
                  "Over four hundred.\n…You dozed off in the footbath, didn't you?",
                  "是四百多年喔。\n……你在足湯睡著了吧。",
                ),
                { face: "sad", near: 1 },
              ],
            ],
          ],
          [
            L("四百年以上", "Over four hundred years", "四百多年"),
            1,
            [
              [L("……うん。覚えてたんだ。", "…Yeah. You remembered.", "……嗯。你還記得啊。"), { face: "nico", near: 1 }],
              [
                L(
                  "四百年後も、わいてるといいな。\nだれかが、また、あったかいねって。",
                  "I hope it's still flowing in 400 years.\nSomeone will say “so warm” again.",
                  "希望四百年後也還在湧。\n會有人再說「好溫暖」。",
                ),
                { face: "joy", near: 1 },
              ],
            ],
          ],
          [
            L("八千八百年", "Eight thousand eight hundred", "八千八百年"),
            0,
            [
              [L("8をつければ、\nいいってもんじゃないの。", "You can't just add 8s to everything.", "不是加上「8」就好了啦。"), { face: "sad", near: 1 }],
              [L("……でも、そういうの、\nきらいじゃない。", "…I don't hate that, though.", "……不過，\n我不討厭這種的。"), { face: "nico", near: 1 }],
            ],
          ],
        ],
      },
      {
        pic: "onsen",
        front: "night_f",
        album: "town",
        time: "20:10",
        place: L("温泉街の帰り道", "On the way back", "溫泉街的歸途"),
        say: [
          L("……あ。雪。", "…Oh. Snow.", "……啊。下雪了。"),
          [
            L(
              "明日は、新雪だよ。\n……いい一日だったね、今日。",
              "It'll be fresh snow tomorrow.\n…Today was a good day.",
              "明天會是新雪喔。\n……今天真是美好的一天。",
            ),
            {
              in: L(
                "新雪の日は、4時に目がさめる。\n……今日は、早く寝よ。",
                "I wake up at 4 on fresh-snow days.\n…Early to bed tonight.",
                "下新雪的日子我4點就會醒。\n……今天早點睡吧。",
              ),
              how: "joy",
            },
          ],
        ],
        ask: [
          [
            L("この町、好きになった", "I love this town now", "我喜歡上這個小鎮了"),
            1,
            [
              [L("……ほんと？", "…Really?", "……真的？"), { face: "wow", near: 1 }],
              [
                L("うれしい。\n……いまのは、ほんとに、うれしい。", "I'm happy.\n…I really am.", "好開心。\n……剛剛那句，我真的很開心。"),
                { face: "joy", near: 1 },
              ],
            ],
          ],
          [
            L("明日も、滑ろう", "Let's ride tomorrow, too", "明天也一起滑吧"),
            1,
            [
              [
                L("決まり。\n……寝坊したら、置いてくから。", "Deal.\n…Oversleep and I'm leaving without you.", "就這麼說定了。\n……睡過頭的話，我就不等你了。"),
                { face: "joy", near: 1 },
              ],
            ],
          ],
          [
            L("さ、さむい……", "S-so cold…", "好、好冷……"),
            0,
            [
              [
                L("もう。ほら、カイロ。\n片方、貸してあげる。", "Geez. Here, a hand warmer.\nYou can borrow one.", "真是的。來，暖暖包。\n借你一個。"),
                { face: "nico", near: 1 },
              ],
            ],
          ],
        ],
      },
    ],
    finales: [
      {
        pic: "togatta_n",
        album: "onsen",
        front: "cover_n",
        zoom: [62, 60, 1.3],
        time: "20:40",
        place: L("宿の前", "In front of the inn", "旅館前"),
        card: "l",
        say: [
          L("じゃあ、ここで。\n湯ざめ、しないようにね。", "Well, this is it for tonight.\nDon't catch a chill, okay?", "那就到這裡囉。\n小心不要著涼。"),
          L("おやすみ。……また、明日。", "Good night. …See you tomorrow.", "晚安。……明天見。"),
          [
            L("……あ、今日は、ありがと。\n楽しかった。", "…Oh, and thanks for today.\nIt was fun.", "……啊，今天謝謝你。\n我很開心。"),
            {
              in: L("……寒い。\nもう一回、足湯、入って帰ろ。", "…It's cold.\nOne more footbath, then home.", "……好冷。\n再泡一次足湯再回家吧。"),
              how: "joy",
              face: "nico",
              near: 1,
            },
          ],
        ],
      },
      {
        pic: "onsen",
        front: "sunset_n",
        zoom: [92, 42, 1.4],
        time: "20:40",
        place: L("足湯のそば", "By the footbath", "足湯旁"),
        card: "r",
        say: [
          [L("はい、ココア。ふたつ。", "Here, cocoa. Two of them.", "來，熱可可。兩杯。"), { fx: "steam" }],
          L("今度は、一個ずつ。\n……冷めないうちに、ね。", "One each this time.\n…Drink it before it gets cold.", "這次一人一杯。\n……趁熱喝喔。"),
          [
            L("湯気で、前、見えないや。\n……ふふ。", "I can't see through the steam.\n…Heh.", "熱氣好多，都看不到前面了。\n……呵呵。"),
            {
              in: L(
                "……舌、やけどした。\nばれてない、ばれてない。",
                "…I burned my tongue.\nNobody noticed. Nobody noticed.",
                "……燙到舌頭了。\n沒被發現，沒被發現。",
              ),
              how: "pout",
            },
          ],
        ],
      },
      {
        pic: "onsen",
        focus: 12,
        also: ["cg_half"],
        time: "20:40",
        place: L("ちょうちんの下", "Under the lanterns", "燈籠下"),
        card: "l",
        say: [
          L("ちょっと、待ってて。\n……着がえてくる。", "Wait here a second.\n…I'm going to change.", "等我一下。\n……我去換個衣服。"),
          [
            L("……おまたせ。\nはい。半分、あげる。", "…Sorry to keep you waiting.\nHere. You can have half.", "……讓你久等了。\n來，分你一半。"),
            { cg: "cg_half", album: "half", wipe: 1 },
          ],
          [
            L(
              "お店の人が、とっておいてくれたの。\n……今日の、お礼。",
              "The shop saved one for us.\n…It's to thank you for today.",
              "是店裡的人幫我們留的。\n……今天的謝禮。",
            ),
            {
              how: "joy",
              in: L("ほんとは、わたしが\nたのんで、とっといてもらった。", "The truth is, I asked them\nto save it for us.", "其實是我拜託人家\n幫忙留的。"),
            },
          ],
          L("……おいしいね。\n冬になったら、また来なよ。", "…It's good, isn't it?\nCome back again next winter.", "……很好吃呢。\n冬天到了，要再來喔。"),
        ],
      },
    ],
  },
];
