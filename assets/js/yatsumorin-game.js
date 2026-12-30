/* ============================================================
   やつもりんと雪山へ！（pages/yatsumorin-game.html と simple版で共用）
   ------------------------------------------------------------
   ・物語（セリフ・返事・結末）は「const story」と「const finales」。
   ・文章の訳は、この下の TX に「"日本語": ["English", "繁體中文"]」で足す。
   ・言葉は、サイトで選んだもの（localStorage の yatsumori:lang）に合わせる。
     遊び方（？）の画面でも変えられる。
   ・絵は assets/img/yatsumorin-profile/ と、その中の game/ にある。
   ・続き・アルバム・スコアは localStorage の snowDays1 に入る。
   ============================================================ */
"use strict";
const BASE = document.currentScript.src.replace(/js\/[^/]*$/, "img/yatsumorin-profile/");
const FILES = {
  lodge: "game/lodge",
  mountain: "game/mountain",
  night: "night",
  sunset: "sunset",
  cover: "game/cover",
  logo: "game/logo",
  rider: "game/rider",
  ride: "slide2",
  rental: "rental",
  gear: "gear",
  kv: "kv",
  dusk: "dusk",
  chibi: "chibi",
  kv_f: "kv_f",
  night_f: "game/night_f",
  night_m: "game/night_m",
  stand: "stand",
  g_cabin: "gondola-cabin",
  g_lime: "gondola-lime",
  g_teal: "gondola-teal",
};
const art = (k) => BASE + FILES[k] + ".webp";
/* ── 訳：日本語 → [英語, 繁体字]。セリフを直したら、左側も同じ文に直すこと ── */
const TX = {
  "やつもりんと雪山へ！｜8つ森レンタル": ["To the snow with Yatsumorin! | Yatsumori Rental", "和 Yatsumorin 去雪山！｜8つ森租借"],
  // タイトル画面
  "← ページへもどる": ["← Back to page", "← 回到介紹頁"],
  やつもりんのページへもどる: ["Back to Yatsumorin's page", "回到 Yatsumorin 的介紹頁"],
  "やつもりんと雪山へ！": ["To the snow with Yatsumorin!", "和 Yatsumorin 去雪山！"],
  ストーリーを始める: ["Start the story", "開始故事"],
  つづきから: ["Continue", "繼續故事"],
  スノーボード: ["Snowboard", "單板滑雪"],
  アルバム: ["Album", "相簿"],
  記録: ["Records", "紀錄"],
  "ほら、置いてくよ！": ["Come on, I'll leave without you!", "快點，不等你囉！"],
  "ロープウェイ、もう動いてるよ。": ["The ropeway's already running.", "纜車已經開了喔。"],
  "……手袋、ちゃんとした？": ["…Got your gloves on?", "……手套有戴好嗎？"],
  "今日は、ぜんぶ新雪だよ。": ["It's all fresh snow today.", "今天全都是新雪喔。"],
  "一緒に滑る？　……いいけど。": ["Want to ride together? …Fine by me.", "要一起滑嗎？……也是可以啦。"],
  "転んだら、手くらい貸すよ。": ["If you fall, I'll lend you a hand.", "你跌倒的話，我會拉你一把啦。"],
  // ボタン
  遊び方: ["How to play", "玩法"],
  全画面: ["Full screen", "全螢幕"],
  全画面を終了: ["Exit full screen", "結束全螢幕"],
  タイトルに戻る: ["Back to title", "回到標題"],
  音を消す: ["Mute", "關閉聲音"],
  音を出す: ["Turn sound on", "開啟聲音"],
  閉じる: ["Close", "關閉"],
  つぎへ: ["Next", "繼續"],
  このブラウザーでは保存できません: ["This browser can't save your progress", "這個瀏覽器無法儲存進度"],
  全画面表示に対応していません: ["Full screen isn't available here", "這裡無法使用全螢幕"],
  // アルバム
  待ち合わせ: ["Meeting up", "碰面"],
  ブーツ合わせ: ["Boot fitting", "試穿雪靴"],
  お店で準備する: ["Get ready at the shop", "在店裡做準備"],
  "「8」の板": ["The number 8 board", "「8」的板子"],
  板を見せてもらう: ["See her board", "看看她的板子"],
  ロープウェイの朝: ["Morning at the ropeway", "纜車站的早晨"],
  ロープウェイ乗り場へ行く: ["Go to the ropeway station", "前往纜車站"],
  山頂の空: ["Sky at the summit", "山頂的天空"],
  山頂まで行く: ["Reach the summit", "登上山頂"],
  はじめの一本: ["First run", "第一趟"],
  一緒に滑る: ["Ride together", "一起滑"],
  "……見た？": ["…Did you see that?", "……你看到了？"],
  お手本を見せてもらう: ["Watch her show you how", "看她示範"],
  夕方のベンチ: ["Bench at dusk", "黃昏的長椅"],
  夕方まで一緒に過ごす: ["Stay together until evening", "一起待到傍晚"],
  "マシュマロ、三つ": ["Three marshmallows", "棉花糖，三顆"],
  好きなココアを覚えておく: ["Remember how she likes her cocoa", "記住她喜歡的熱可可"],
  流れ星の約束: ["A Promise on a Shooting Star", "流星之約"],
  話をちゃんと覚えておく: ["Remember what she tells you", "好好記住她說的話"],
  // 記録
  雪山の記録: ["Mountain records", "雪山紀錄"],
  "スノーボード　ベスト 5": ["Snowboard: top 5", "單板滑雪　前5名"],
  順位: ["Rank", "名次"],
  プレイ日: ["Date", "日期"],
  スコア: ["Score", "分數"],
  "@位": ["@", "第@名"],
  "まだ記録がありません。<br>星を集めてゲレンデを滑ろう！": ["No records yet.<br>Hit the slopes and collect some stars!", "還沒有紀錄。<br>去雪場收集星星吧！"],
  エンディング: ["Endings", "結局"],
  スノーボードで遊ぶ: ["Play the snowboard game", "玩單板滑雪"],
  // 遊び方
  ストーリー: ["Story", "故事"],
  "やつもりんと過ごす雪山の一日。画面を押すと、セリフが進みます。返事を選ぶと、その場で反応が返ってきます。やつもりんの話を覚えていると、いいことがあるかも。結末は3つ。途中でやめても、その場面の最初から続けられます。":
    [
      "A day in the snow with Yatsumorin. Tap the screen to move the conversation along, and choose your replies to see how she reacts. Good things may happen if you remember what she says. There are three endings. If you stop partway, you can pick up again from the start of that scene.",
      "和 Yatsumorin 一起度過的雪山一天。點一下畫面，對話就會前進。選擇回答後，她會馬上有反應。記住她說的話，也許會有好事發生。結局共有3種。中途離開的話，可以從那個場景的開頭繼續。",
    ],
  "画面をタップ、またはスペースキーでジャンプ。空中でもう一度跳べます。赤いコーンを避けて、30秒間で星を集めよう。星は1個50点、3回ぶつかると終了です。800点をこえると、やつもりんがほめてくれます。":
    [
      "Tap the screen or press Space to jump. You can jump once more in mid-air. Dodge the red cones and collect stars for 30 seconds. Each star is worth 50 points, and three crashes end the run. Score 800 or more and Yatsumorin will praise you.",
      "點一下畫面或按空白鍵跳躍，在空中還能再跳一次。避開紅色三角錐，在30秒內收集星星。每顆星50分，撞到3次就結束。拿到800分以上，Yatsumorin 會稱讚你。",
    ],
  アルバムと記録: ["Album and records", "相簿與紀錄"],
  "見つけた絵とベスト5のスコアは、このブラウザーに自動で保存されます。": [
    "The pictures you find and your top five scores are saved automatically in this browser.",
    "找到的圖片和前5名的分數，會自動儲存在這個瀏覽器。",
  ],
  // 会話の画面
  やつもりん: ["Yatsumorin", "Yatsumorin"],
  絆: ["Bond", "羈絆"],
  レンタルショップ: ["Rental shop", "租借店"],
  板の作業台: ["Workbench", "雪板工作檯"],
  ロープウェイ乗り場: ["Ropeway station", "纜車站"],
  山頂: ["The summit", "山頂"],
  白樺コース: ["Birch course", "白樺雪道"],
  山小屋のテラス: ["Lodge terrace", "山屋露台"],
  帰り道の前: ["Before heading home", "回家之前"],
  星の見える丘: ["Stargazing hill", "看得見星星的山丘"],
  // 1 待ち合わせ
  "……遅い。": ["…You're late.", "……好慢。"],
  "って、まだ約束の10分前か。\nわたしが早すぎただけ。": [
    "Oh. It's still ten minutes early.\nI'm just way too early.",
    "咦，離約定的時間還有10分鐘。\n是我來得太早了。",
  ],
  "べつに、楽しみで早起きしたとかじゃないから。": ["It's not like I got up early because I was excited or anything.", "我才不是因為太期待才早起的。"],
  "楽しみで、早く来ちゃった": ["I was excited, so I came early", "太期待，就提早來了"],
  "……ふーん。\nじゃあ、おそろいじゃん。": ["…Huh.\nThen we match.", "……哼嗯。\n那我們一樣嘛。"],
  "待たせて、ごめん": ["Sorry to keep you waiting", "抱歉，讓妳久等了"],
  "謝らなくていいってば。\n……来てくれたなら、それで。": ["You don't have to apologize.\n…You came. That's enough.", "就說不用道歉了啦。\n……你有來，就夠了。"],
  "あと10分、寝てくる": ["I'll go nap for ten more minutes", "那我再去睡10分鐘"],
  "ちょっと！　帰ろうとしないで。\n……冗談、だよね？": ["Hey! Don't you dare leave.\n…You're joking, right?", "喂！不要回去啦。\n……你是開玩笑的吧？"],
  // 2 ブーツ
  "はい、ブーツ。\nはいたら、かかとを床にトントンして。": [
    "Here, your boots.\nPut them on, then tap your heels on the floor.",
    "來，你的雪靴。\n穿上後，用腳跟在地板上敲幾下。",
  ],
  トントン: ["Tap, tap", "叩叩"],
  "そう、上手。\nかかとが浮かなければ、合格。": ["Yeah, like that.\nIf your heels don't lift, you pass.", "對，很好。\n腳跟不會浮起來就合格。"],
  "きつくない？　正直に言って。": ["Too tight? Be honest.", "會不會太緊？老實說。"],
  "右だけ、ちょっと痛い": ["Just the right one hurts a little", "只有右腳有點痛"],
  "言ってくれてよかった。\nがまんすると、一日だいなしだから。": [
    "Glad you said so.\nPutting up with it ruins the whole day.",
    "還好你有說。\n硬忍的話，一整天都會毀掉。",
  ],
  "こっちの一足は？　……ぴったり？\nふふ、さすがわたし。": ["How about this pair? …Perfect?\nHeh. I'm good.", "這雙呢？……剛剛好？\n呵呵，不愧是我。"],
  "緊張して、よくわからない": ["I'm too nervous to tell", "太緊張了，感覺不出來"],
  "じゃあ、一回座ろ。深呼吸。": ["Then let's sit down. Deep breath.", "那先坐下來。深呼吸。"],
  "……わたしも初日、左右逆にはいたし。\n内緒ね。": [
    "…On my first day, I put them on the wrong feet.\nThat's a secret, okay?",
    "……我第一天也把左右穿反了。\n要保密喔。",
  ],
  "だ、大丈夫……たぶん": ["I-I'm fine… probably", "沒、沒問題……大概"],
  "今の「たぶん」、聞こえたから。\nほら、もう一回見せて。": [
    "I heard that “probably.”\nCome on, show me again.",
    "剛剛那句「大概」，我聽到了。\n來，再讓我看一次。",
  ],
  // 3 板
  "見て。これ、わたしの板。\n「8」が入ってるの。": ["Look. This is my board.\nIt has an “8” on it.", "你看。這是我的板子。\n上面有「8」喔。"],
  "昨日の夜、みがいといた。\n……きみの分も。": ["I polished it last night.\n…Yours, too.", "昨天晚上保養好了。\n……你的也是。"],
  "ひとつだけ覚えて。\n板をつけるのは、前の足から。": ["Just remember one thing.\nStrap in your front foot first.", "只要記住一件事。\n穿板要從前腳開始。"],
  "前の足から、だね": ["Front foot first, got it", "從前腳開始，對吧"],
  "そう。\n……ちゃんと聞いてるじゃん。": ["Right.\n…So you do listen.", "對。\n……你有認真聽嘛。"],
  きれいな板だね: ["That's a beautiful board", "好漂亮的板子"],
  "でしょ。毎日、手入れしてるから。": ["Right? I take care of it every day.", "對吧。我每天都有保養。"],
  "……前の足から、だからね？": ["…Front foot first, okay?", "……要從前腳開始喔，知道嗎？"],
  // 4 ロープウェイ
  "静かでしょ。\nこの時間、けっこう好き。": ["Quiet, isn't it?\nI kind of like this time of day.", "很安靜吧。\n這個時間，我還滿喜歡的。"],
  "帰りは、ココア飲も。\nわたしのは、マシュマロ三つ。": [
    "Let's have cocoa on the way back.\nThree marshmallows in mine.",
    "回來的時候，喝熱可可吧。\n我的要三顆棉花糖。",
  ],
  "二つじゃ足りないし、四つだとあふれるの。\n……なに笑ってるの。": [
    "Two isn't enough, and four overflows.\n…What are you laughing at?",
    "兩顆不夠，四顆會滿出來。\n……你在笑什麼。",
  ],
  "ね、あの山のてっぺん。\n何の形に見える？": ["Hey, the top of that mountain.\nWhat does it look like to you?", "欸，那座山的山頂。\n你覺得像什麼？"],
  やつもりんの帽子: ["Your hat, Yatsumorin", "Yatsumorin 的帽子"],
  "ほんとだ、ポンポンまである。": ["You're right. It even has the pom-pom.", "真的耶，連毛球都有。"],
  "……わたしの帽子、\nそんなに見てたの？": ["…Were you really looking\nat my hat that much?", "……我的帽子，\n你看得那麼仔細啊？"],
  "おにぎり。お腹すいた": ["A rice ball. I'm hungry", "飯糰。我餓了"],
  "あはは！　もう？\n……あとで、わたしの半分あげる。": ["Ahaha! Already?\n…I'll give you half of mine later.", "啊哈哈！已經餓了？\n……等一下，我的分你一半。"],
  ただの山: ["Just a mountain", "就是一座山"],
  "夢がないなあ。\n……もう一回、よく見て。": ["No imagination at all.\n…Look again. Properly.", "真沒想像力。\n……再仔細看一次。"],
  // 5 山頂
  "着いた。\n……ね、来てよかったでしょ。": ["We're here.\n…See? Glad you came, right?", "到了。\n……欸，有來真好吧？"],
  "鼻、赤いよ。\n……わたしも？　うそ。": ["Your nose is red.\n…Mine too? No way.", "你的鼻子好紅。\n……我也是？騙人。"],
  "じゃあ準備。\n板は、どっちの足からつけるんだっけ？": ["Okay, let's gear up.\nWhich foot do you strap in first?", "那來準備吧。\n穿板是從哪隻腳開始？"],
  うしろの足から: ["The back foot", "從後腳"],
  "逆。前の足から。\n……ほら、つかまっていいから。": ["Other way. Front foot first.\n…Here, you can hold on to me.", "相反。從前腳開始。\n……來，你可以扶著我。"],
  前の足から: ["The front foot", "從前腳"],
  "正解。\n……言ったこと、覚えてたんだ。": ["Correct.\n…You remembered what I said.", "答對了。\n……我說的話，你有記得。"],
  "べつに、うれしくないけど。": ["Not that I'm happy about it.", "我才沒有很開心。"],
  "両足、いっぺんに": ["Both at once", "兩腳一起"],
  "それ、転ぶやつ。\nちょっと見てみたいけど。……前の足から、ね。": [
    "That's how you fall over.\nI'd kind of like to see it. …Front foot first, okay?",
    "那樣會跌倒啦。\n雖然我有點想看。……從前腳開始喔。",
  ],
  // 6 はじめの一本
  "転びそうになったら、手はグー。\nあと、足もとじゃなくて、前を見て。": [
    "If you're about to fall, make fists.\nAnd look ahead, not at your feet.",
    "快跌倒的時候，手要握拳。\n還有，不要看腳下，要看前面。",
  ],
  "あの青い旗まで。\n……どうする？": ["Down to that blue flag.\n…How do you want to do it?", "滑到那支藍色旗子。\n……你想怎麼滑？"],
  "隣で、一緒に滑ってほしい": ["Ride beside me", "想要妳在旁邊一起滑"],
  "し、しょうがないな。\n……ちょっとだけ、手かしてあげる。": [
    "F-fine, if I have to.\n…I'll hold your hand. Just a little.",
    "真、真拿你沒辦法。\n……手借你一下下喔。",
  ],
  "……ほら。もう、離してるよ。\n気づかなかった？": ["…See? I already let go.\nDidn't you notice?", "……你看。我早就放手了。\n你沒發現嗎？"],
  ひとりで行ってみる: ["I'll try it on my own", "我自己滑滑看"],
  "いいね、その顔。\n……行っておいで。": ["I like that look.\n…Go on, then.", "不錯嘛，這個表情。\n……去吧。"],
  "三回転んで、四回立った。\n見てたよ、ぜんぶ。": ["You fell three times and got up four.\nI saw it all.", "跌倒三次，站起來四次。\n我全都看到了喔。"],
  // 7 お手本
  "だいぶ慣れてきたね。\nじゃあ、お手本見せてあげる。": [
    "You're getting the hang of it.\nOkay, let me show you how it's done.",
    "你滑得越來越順了。\n那我示範給你看。",
  ],
  "いくよ。\n……ちゃんと、見ててよ？": ["Here I go.\n…Make sure you watch, okay?", "要滑囉。\n……要好好看著喔？"],
  "ほら、こうやって――": ["See? Like this—", "看，像這樣——"],
  "ぼふっ！": ["POOF!", "噗！"],
  "だまって、手を貸す": ["Quietly offer a hand", "默默伸出手"],
  "……ありがと。": ["…Thanks.", "……謝謝。"],
  "朝は、わたしが教える側だったのに。\n……変なの。": ["This morning, I was the one teaching you.\n…Weird.", "早上明明是我在教你的。\n……好奇怪。"],
  見てなかったことにする: ["Pretend you didn't see", "當作沒看到"],
  "……そういうの、\nやさしいって言うんだよ。": ["…You know,\nthat's what people call kind.", "……這種的，\n就叫做溫柔喔。"],
  "たぶん。": ["Probably.", "大概吧。"],
  笑ってしまう: ["Burst out laughing", "忍不住笑出來"],
  "わ、笑うなー！": ["D-don't laugh!", "不、不准笑啦！"],
  "……もう。\nでも、その顔が見られたから、いいや。": ["…Geez.\nBut I got to see you smile, so it's fine.", "……真是的。\n不過能看到你笑，就算了。"],
  // 8 テラス
  "あー、滑った、滑った。\n……足、ぷるぷるしてない？": ["Ahh, what a day of riding.\n…Aren't your legs shaking?", "啊，滑得好過癮。\n……你的腳有沒有在發抖？"],
  "おかわりのココア、買ってきてくれるの？": ["You're getting me another cocoa?", "你要幫我再買一杯熱可可嗎？"],
  "じゃあ……わたしの、覚えてる？": ["Then… do you remember how I like mine?", "那……我喜歡的口味，你記得嗎？"],
  マシュマロ二つ: ["Two marshmallows", "兩顆棉花糖"],
  "おしい。\n……でも、きみの一個もらうから、いい。": ["So close.\n…But I'll take one of yours, so it's fine.", "可惜。\n……不過我會拿走你的一顆，沒關係。"],
  マシュマロ三つ: ["Three marshmallows", "三顆棉花糖"],
  "……三つ。\nちゃんと三つ、のってる。": ["…Three.\nThere really are three.", "……三顆。\n真的有三顆。"],
  "朝の話、覚えてたんだ。\n……ずるいよ、そういうの。": [
    "You remembered what I said this morning.\n…That's not fair.",
    "早上說的話，你還記得啊。\n……這樣太犯規了啦。",
  ],
  にがいコーヒー: ["Bitter coffee", "苦咖啡"],
  "にっがい！\n……わざとでしょ。": ["So bitter!\n…You did that on purpose.", "好苦！\n……你是故意的吧。"],
  // 結末
  また明日: ["See You Tomorrow", "明天見"],
  ふたりの足あと: ["Two Sets of Footprints", "兩人的腳印"],
  "今日は、おつかれさま。": ["Good work today.", "今天辛苦了。"],
  "……次は、もうちょっと、\nわたしの話も覚えててよね。": ["…Next time, try to remember\na bit more of what I say, okay?", "……下次，\n也要多記得我說的話喔。"],
  "また明日。待ってるから。\n寝坊、しないで。": ["See you tomorrow. I'll be waiting.\nDon't oversleep.", "明天見。我會等你。\n不要睡過頭。"],
  "ね、あそこ。\n足あと、ずっと並んでる。": ["Hey, look over there.\nOur footprints, side by side the whole way.", "欸，你看那邊。\n腳印一直並排著。"],
  "朝は、ばらばらだったのにね。": ["They were all over the place this morning.", "早上明明還各走各的。"],
  "来年も、同じ所に並べに来よ。\n……約束。": [
    "Let's come back next year and line them up again.\n…Promise.",
    "明年也來同一個地方，再並排走一次吧。\n……約好了。",
  ],
  "しーっ。\n……空、見て。": ["Shh.\n…Look up.", "噓。\n……看天空。"],
  "次、流れるよ。\n見えたら、どこでもいいから押して。": ["Another one's coming.\nWhen you see it, tap anywhere.", "下一顆要來了。\n看到的時候，按哪裡都可以。"],
  "いま！": ["Now!", "就是現在！"],
  "まだ、まだ。\n……空、見てて。": ["Not yet.\n…Keep watching the sky.", "還沒，還沒。\n……看著天空。"],
  "間に合った？　お願いごと。": ["Did you make it in time? Your wish.", "來得及嗎？許願。"],
  "わたしはね……\n次の冬も、きみとここに来られますように。": [
    "As for me…\nI wished to come here with you again next winter.",
    "我啊……\n希望下個冬天，也能和你一起來這裡。",
  ],
  "……言ったら、叶わないんだっけ。\nじゃあ、忘れて。": [
    "…It won't come true if you say it, right?\nThen forget it.",
    "……說出來就不會實現了，對吧。\n那你忘掉吧。",
  ],
  "……やっぱり、覚えてて。": ["…Actually, remember it.", "……還是，記得好了。"],
  "……今の、見えた？": ["…Did you see that one?", "……剛剛的，你看到了嗎？"],
  "だいじょうぶ。\nきみの分も、わたしがお願いしといた。": ["Don't worry.\nI made a wish for you, too.", "沒關係。\n你的份，我也一起許了。"],
  "次の冬も、\nきみとここに来られますように、って。": ["That I can come here\nwith you again next winter.", "希望下個冬天，\n也能和你一起來這裡。"],
  "今日、仲よくなれた返事": ["Answers that brought you closer", "今天拉近距離的回答"],
  "次は、見つかるかも。": ["Maybe next time.", "下次也許會找到。"],
  "やつもりんの話を、ちゃんと覚えていてくれました。": ["You really did remember what Yatsumorin told you.", "Yatsumorin 說的話，你都好好記住了。"],
  "ヒント：やつもりんの話を覚えていると、結末が変わります。": [
    "Hint: remember what Yatsumorin says, and the ending changes.",
    "提示：記住 Yatsumorin 說的話，結局就會改變。",
  ],
  "もう一度、朝から": ["Start again from the morning", "從早晨再來一次"],
  アルバムを見る: ["View album", "看相簿"],
  // スノーボード
  "スノーボードコース。画面タップかスペースでジャンプ": ["Snowboard course. Tap the screen or press Space to jump", "單板滑雪賽道。點畫面或按空白鍵跳躍"],
  一時停止: ["Pause", "暫停"],
  ジャンプ: ["Jump", "跳躍"],
  "あと @ 回": ["@ left", "還剩 @ 次"],
  着地までに跳べる回数: ["Jumps left before landing", "著地前還能跳的次數"],
  "星を集めて、赤いコーンを跳び越えよう！<br>タップでジャンプ、空中でもう一度。": [
    "Collect stars and jump over the red cones!<br>Tap to jump, and once more in mid-air.",
    "收集星星，跳過紅色三角錐！<br>點一下跳躍，空中還能再跳一次。",
  ],
  スタート: ["Start", "開始"],
  "ちょっと、ひと休み。": ["Taking a little break.", "稍微休息一下。"],
  再開する: ["Resume", "繼續"],
  "ゴール！": ["You made it!", "抵達終點！"],
  "ドンマイ！": ["Nice try!", "別在意！"],
  "自己ベスト更新！": ["New personal best!", "刷新個人最佳！"],
  "ベスト @ pt": ["Best: @ pt", "最佳 @ pt"],
  "「……やるじゃん。わたしより、うまいかも」": ["“…Not bad. You might be better than me.”", "「……不錯嘛。搞不好比我還厲害」"],
  "「いい感じ。次は、800点ね」": ["“Looking good. Aim for 800 next time.”", "「感覺不錯。下次目標800分喔」"],
  "「大丈夫。わたしも最初は転んだから」": ["“Don't worry. I fell at first, too.”", "「沒關係。我一開始也會跌倒」"],
  もう一度: ["Try again", "再玩一次"],
};

const LANG = (() => {
  const q = (location.search.match(/[?&]lang=(ja|en|zh)\b/) || [])[1];
  let saved;
  try {
    if (q) localStorage.setItem("yatsumori:lang", q);
    saved = localStorage.getItem("yatsumori:lang");
  } catch {}
  return ["en", "zh"].includes(q || saved) ? q || saved : "ja";
})();
document.documentElement.lang = { ja: "ja", en: "en", zh: "zh-Hant" }[LANG];
const T = (s) => {
  const o = LANG === "ja" ? s : (TX[s]?.[LANG === "en" ? 0 : 1] ?? s);
  return LANG === "en" ? o.replace(/…(?=[\w])/g, "…\u2060") : o; // 「…」のあとで改行しない
};
// 物語やアルバムのデータを、まるごと訳す
const TT = (x) =>
  typeof x === "string"
    ? T(x)
    : Array.isArray(x)
      ? x.map(TT)
      : x && typeof x === "object"
        ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, TT(v)]))
        : x;
// HTMLに書いてある文章
{
  document.title = T(document.title);
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) if (TX[n.nodeValue.trim()]) n.nodeValue = T(n.nodeValue.trim());
  for (const e of document.querySelectorAll("[alt],[aria-label],[title]"))
    for (const a of ["alt", "aria-label", "title"]) if (TX[e.getAttribute(a)]) e.setAttribute(a, T(e.getAttribute(a)));
}
// 絵を先に読んでおく。8秒たっても読めないときは、待たずに進む
const loading = {};
const load = (k) =>
  (loading[k] ??= new Promise((ok) => {
    const i = new Image();
    i.onload = i.onerror = ok;
    i.src = art(k);
    setTimeout(ok, 8000);
  }));
addEventListener("load", async () => {
  if (navigator.connection?.saveData) return;
  for (const k of ["lodge", "rental", "gear", "stand", "mountain", "kv_f", "ride", "chibi", "cover", "dusk", "sunset", "night", "night_f", "night_m", "rider"])
    await load(k);
});

const $ = (id) => document.getElementById(id);
const icons = {
  book: '<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15"/>',
  album: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 18 5-5 3 3 5-6 5 6"/>',
  cup: '<path d="M6 3h12v5c0 9-12 9-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5M7 21h10"/>',
  spark: '<path fill="currentColor" stroke="none" d="M9 3Q10 12 18 13 10 14 9 23 8 14 0 13 8 12 9 3M18 0Q19 5 24 6 19 7 18 12 17 7 12 6 17 5 18 0"/>',
  board: '<path d="M3 15Q1 17 3 21q3 2 6 0L21 9q2-3 0-6-3-2-6 0Z"/><path d="m6 13 5 5m2-12 5 5M2 8l5-5m10 18 5-5"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3.2 3.2 0 1 1 5 2.6Q12 13 12 14m0 3h.01"/>',
  expand: '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6M4 14v6h6"/>',
  shrink: '<path d="M4 9h5V4m6 0v5h5m0 6h-5v5M9 20v-5H4"/>',
  home: '<path d="m2 11 10-9 10 9m-18-1v11h6v-7h4v7h6V10"/>',
  chat: '<path d="M3 17a10 9 0 1 1 5 3l-6 1Z"/><path d="M8 12h.1m4 0h.1m4 0h.1"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  heart: '<path fill="currentColor" d="M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12Z"/>',
  star: '<path fill="currentColor" d="m12 2 3 6.5 7 1-5 5 1 7-6-3.5L6 21l1-7-5-5 7-1Z"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3Zm13 1 5 5m0-5-5 5"/>',
  audio: '<path d="M3 9h4l5-5v16l-5-5H3Zm13 0q3 3 0 6m3-10q6 7 0 14"/>',
};
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
  icons[k] +
  "</svg>";
document.querySelectorAll("[data-icon]").forEach((n) => (n.innerHTML = icon(n.dataset.icon)));
$("caught").innerHTML = icon("star");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let memory = { pictures: [], scores: [], ends: [], save: null };
try {
  Object.assign(memory, JSON.parse(localStorage.getItem("snowDays1")));
} catch {}
if (memory.save?.v !== 2) memory.save = null; // 前の話の続きは、新しい話では使えない
function persist() {
  try {
    localStorage.setItem("snowDays1", JSON.stringify(memory));
  } catch {
    toast(T("このブラウザーでは保存できません"));
  }
}
function unlock(k) {
  if (memory.pictures.includes(k)) return false;
  memory.pictures.push(k);
  persist();
  return true;
}
let sound = false,
  ac,
  toastTimer;
function fx(freq = 710, end = 940, seconds = 0.09) {
  if (!sound || !window.AudioContext) return;
  ac ??= new AudioContext();
  ac.resume();
  let o = ac.createOscillator(),
    v = ac.createGain(),
    t = ac.currentTime;
  o.frequency.value = freq;
  o.frequency.exponentialRampToValueAtTime(end, t + seconds);
  v.gain.setValueAtTime(0.045, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  o.connect(v).connect(ac.destination);
  o.start();
  o.stop(t + seconds);
}
function updateAudio() {
  $("sound").innerHTML = icon(sound ? "audio" : "mute");
  $("sound").setAttribute("aria-pressed", sound);
  $("sound").setAttribute("aria-label", ($("sound").title = sound ? T("音を消す") : T("音を出す")));
}
function toast(s) {
  $("toast").textContent = s;
  $("toast").style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").style.opacity = 0), 2000);
}
for (let i = 0; i < 56; i++) {
  let flake = document.createElement("i"),
    size = 1 + Math.random() ** 2 * 5;
  flake.style.cssText =
    "left:" +
    Math.random() * 115 +
    "%;width:" +
    size +
    "px;height:" +
    size +
    "px;opacity:" +
    (Math.random() * 0.55 + 0.22) +
    ";animation-duration:" +
    (18 - size * 1.9) +
    "s;animation-delay:-" +
    Math.random() * 20 +
    "s";
  $("snow").append(flake);
}
// 人物だけを切り分けた前景。ゴンドラや流れ星が、やつもりんの後ろを通る
const FRONT = { kv: "kv_f", night: "night_f" };
let zooms = [];
function scene(k) {
  const img = $("scene"),
    path = art(k),
    story = view === "story",
    old = img.getAttribute("src");
  if (old && old !== path && story && !calm) {
    const g = img.cloneNode();
    g.id = "";
    g.className = "ghost";
    $("world").insertBefore(g, $("rope"));
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480 }).onfinish = () => g.remove();
  }
  if (old !== path) img.src = path;
  const focus = ({ night: 34, lodge: 59, cover: 78, ride: 58, sunset: 51, rental: 80, kv: 70, dusk: 71, gear: 62 }[k] || 50) + "%",
    f = story && FRONT[k];
  for (const n of [img, $("front"), $("mid")]) {
    n.style.setProperty("--focus", focus);
    n.style.objectPosition = story ? "var(--focus) 36%" : "";
  }
  $("front").hidden = !f;
  if (f) $("front").src = art(f);
  $("snow").hidden = ["lodge", "rental", "gear"].includes(k) || view === "dash";
  zooms.forEach((a) => a.cancel());
  zooms = [];
  img.style.transformOrigin = "";
  if (story && !calm)
    zooms = [img, $("front"), $("mid")].map((n) =>
      n.animate([{ transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 9000, easing: "ease-out" }),
    );
}
let view = "home",
  q = 0;
$("logo").src = art("logo");
if (LANG !== "ja") {
  $("sub").textContent = T("やつもりんと雪山へ！");
  $("sub").hidden = false;
}
$("rope").innerHTML =
  '<svg viewBox="0 0 1000 10" preserveAspectRatio="none"><path d="M0 5H1000" stroke="#22384c" stroke-width="4"/></svg>' +
  ["lime", "cabin", "teal"].map((k, i) => '<img src="' + art("g_" + k) + '" alt="" style="animation-delay:-' + (i * 8 + 3) + "s,-" + i + 's">').join("");
function show(v) {
  if (view === "story") clearStory();
  if (view === "dash" && v !== "dash") stopRun();
  view = v;
  $("world").dataset.view = v;
  for (let x of ["home", "dash", "story"]) $(x).hidden = v !== x;
  $("brand").hidden = v === "story";
  $("location").hidden = v !== "story";
  $("homeBtn").hidden = v === "home";
  $("startLabel").textContent = memory.save ? T("つづきから") : T("ストーリーを始める");
  if (v !== "story") scene(v === "home" ? "kv" : "mountain");
  if (v === "dash") setupRun();
}
const lines = TT([
  "ほら、置いてくよ！",
  "ロープウェイ、もう動いてるよ。",
  "……手袋、ちゃんとした？",
  "今日は、ぜんぶ新雪だよ。",
  "一緒に滑る？　……いいけど。",
  "転んだら、手くらい貸すよ。",
]);
const photos = TT({
  lodge: ["待ち合わせ", "ストーリーを始める"],
  rental: ["ブーツ合わせ", "お店で準備する"],
  gear: ["「8」の板", "板を見せてもらう"],
  mountain: ["ロープウェイの朝", "ロープウェイ乗り場へ行く"],
  kv: ["山頂の空", "山頂まで行く"],
  ride: ["はじめの一本", "一緒に滑る"],
  cover: ["……見た？", "お手本を見せてもらう"],
  dusk: ["夕方のベンチ", "夕方まで一緒に過ごす"],
  sunset: ["マシュマロ、三つ", "好きなココアを覚えておく"],
  night: ["流れ星の約束", "話をちゃんと覚えておく"],
});
const modal = $("modal");
function popup(title, html, photo = false) {
  if (view === "dash") pauseRun();
  modal.className = photo ? "photo" : "";
  $("inside").innerHTML =
    '<div class="mhead"><h2 id="mTitle">' +
    title +
    '</h2><button class="circle" aria-label="' +
    T("閉じる") +
    '" data-action="' +
    (photo ? "album" : "close") +
    '">' +
    icon("close") +
    "</button></div>" +
    html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function album() {
  popup(
    T("アルバム") + "　" + Object.keys(photos).filter((k) => memory.pictures.includes(k)).length + " / " + Object.keys(photos).length,
    '<div class="cards">' +
      Object.entries(photos)
        .map(([k, [name, hint]]) =>
          memory.pictures.includes(k)
            ? '<button class="card" data-action="photo" data-key="' + k + '"><img src="' + art(k) + '" alt="">' + name + "</button>"
            : '<button class="card" disabled><span class="lock">' + icon("lock") + "</span>" + hint + "</button>",
        )
        .join("") +
      "</div>",
  );
}
function scores() {
  popup(
    T("雪山の記録"),
    "<h3>" +
      T("スノーボード　ベスト 5") +
      "</h3>" +
      (memory.scores.length
        ? "<table><tr><th>" +
          T("順位") +
          "</th><th>" +
          T("プレイ日") +
          "</th><th>" +
          T("スコア") +
          "</th></tr>" +
          memory.scores
            .map(([score, date], i) => "<tr><td>" + T("@位").replace("@", i + 1) + "</td><td>" + date + "</td><td><strong>" + score + "</strong> pt</td></tr>")
            .join("") +
          "</table>"
        : "<p>" + T("まだ記録がありません。<br>星を集めてゲレンデを滑ろう！") + "</p>") +
      "<h3>" +
      T("エンディング") +
      "　" +
      memory.ends.length +
      " / 3</h3><p>" +
      endings.map((n, i) => (memory.ends.includes(i) ? n : "？？？")).join("　／　") +
      '</p><button class="cta" data-action="dash">' +
      T("スノーボードで遊ぶ") +
      "</button>",
  );
}
function help() {
  const sec = (h, p) => "<h3>" + T(h) + "</h3><p>" + T(p) + "</p>";
  popup(
    T("遊び方"),
    sec(
      "ストーリー",
      "やつもりんと過ごす雪山の一日。画面を押すと、セリフが進みます。返事を選ぶと、その場で反応が返ってきます。やつもりんの話を覚えていると、いいことがあるかも。結末は3つ。途中でやめても、その場面の最初から続けられます。",
    ) +
      sec(
        "スノーボード",
        "画面をタップ、またはスペースキーでジャンプ。空中でもう一度跳べます。赤いコーンを避けて、30秒間で星を集めよう。星は1個50点、3回ぶつかると終了です。800点をこえると、やつもりんがほめてくれます。",
      ) +
      sec("アルバムと記録", "見つけた絵とベスト5のスコアは、このブラウザーに自動で保存されます。") +
      '<h3>Language / 語言</h3><div class="langs">' +
      [
        ["ja", "日本語"],
        ["en", "English"],
        ["zh", "繁體中文"],
      ]
        .map(([k, n]) => '<button class="choice" data-action="lang" data-key="' + k + '" aria-pressed="' + (k === LANG) + '">' + n + "</button>")
        .join("") +
      "</div>",
  );
}
const endings = TT(["また明日", "ふたりの足あと", "流れ星の約束"]);
const FULL = 8;
let part = 0,
  bond = 0,
  picks = [],
  typing = 0,
  queue = [],
  after = null,
  typed = "",
  tapGame = null,
  run = 0,
  stopTap = null;
// 1場面 = 絵・時刻・場所・セリフ・返事。返事は [文, 絆, 反応のセリフ, 反応の絵]
const story = TT([
  {
    pic: "lodge",
    time: "07:50",
    place: "レンタルショップ",
    say: ["……遅い。", "って、まだ約束の10分前か。\nわたしが早すぎただけ。", "べつに、楽しみで早起きしたとかじゃないから。"],
    ask: [
      ["楽しみで、早く来ちゃった", 1, ["……ふーん。\nじゃあ、おそろいじゃん。"]],
      ["待たせて、ごめん", 1, ["謝らなくていいってば。\n……来てくれたなら、それで。"]],
      ["あと10分、寝てくる", 0, ["ちょっと！　帰ろうとしないで。\n……冗談、だよね？"]],
    ],
  },
  {
    pic: "rental",
    time: "08:00",
    place: "レンタルショップ",
    say: ["はい、ブーツ。\nはいたら、かかとを床にトントンして。"],
    tap: "boots",
    more: ["そう、上手。\nかかとが浮かなければ、合格。", "きつくない？　正直に言って。"],
    ask: [
      ["右だけ、ちょっと痛い", 1, ["言ってくれてよかった。\nがまんすると、一日だいなしだから。", "こっちの一足は？　……ぴったり？\nふふ、さすがわたし。"]],
      ["緊張して、よくわからない", 1, ["じゃあ、一回座ろ。深呼吸。", "……わたしも初日、左右逆にはいたし。\n内緒ね。"]],
      ["だ、大丈夫……たぶん", 0, ["今の「たぶん」、聞こえたから。\nほら、もう一回見せて。"]],
    ],
  },
  {
    pic: "gear",
    time: "08:20",
    place: "板の作業台",
    cut: 1,
    say: ["見て。これ、わたしの板。\n「8」が入ってるの。", "昨日の夜、みがいといた。\n……きみの分も。", "ひとつだけ覚えて。\n板をつけるのは、前の足から。"],
    ask: [
      ["前の足から、だね", 1, ["そう。\n……ちゃんと聞いてるじゃん。"]],
      ["きれいな板だね", 1, ["でしょ。毎日、手入れしてるから。", "……前の足から、だからね？"]],
    ],
  },
  {
    pic: "mountain",
    time: "09:20",
    place: "ロープウェイ乗り場",
    rope: 1,
    stand: 1,
    say: [
      "静かでしょ。\nこの時間、けっこう好き。",
      "帰りは、ココア飲も。\nわたしのは、マシュマロ三つ。",
      "二つじゃ足りないし、四つだとあふれるの。\n……なに笑ってるの。",
      "ね、あの山のてっぺん。\n何の形に見える？",
    ],
    ask: [
      ["やつもりんの帽子", 1, ["ほんとだ、ポンポンまである。", "……わたしの帽子、\nそんなに見てたの？"]],
      ["おにぎり。お腹すいた", 1, ["あはは！　もう？\n……あとで、わたしの半分あげる。"]],
      ["ただの山", 0, ["夢がないなあ。\n……もう一回、よく見て。"]],
    ],
  },
  {
    pic: "kv",
    time: "10:00",
    place: "山頂",
    rope: 1,
    say: ["着いた。\n……ね、来てよかったでしょ。", "鼻、赤いよ。\n……わたしも？　うそ。", "じゃあ準備。\n板は、どっちの足からつけるんだっけ？"],
    ask: [
      ["うしろの足から", 0, ["逆。前の足から。\n……ほら、つかまっていいから。"]],
      ["前の足から", 1, ["正解。\n……言ったこと、覚えてたんだ。", "べつに、うれしくないけど。"]],
      ["両足、いっぺんに", 0, ["それ、転ぶやつ。\nちょっと見てみたいけど。……前の足から、ね。"]],
    ],
  },
  {
    pic: "ride",
    time: "10:20",
    place: "はじめの一本",
    say: ["転びそうになったら、手はグー。\nあと、足もとじゃなくて、前を見て。", "あの青い旗まで。\n……どうする？"],
    ask: [
      ["隣で、一緒に滑ってほしい", 1, ["し、しょうがないな。\n……ちょっとだけ、手かしてあげる。", "……ほら。もう、離してるよ。\n気づかなかった？"]],
      ["ひとりで行ってみる", 1, ["いいね、その顔。\n……行っておいで。", "三回転んで、四回立った。\n見てたよ、ぜんぶ。"]],
    ],
  },
  {
    pic: "ride",
    time: "14:30",
    place: "白樺コース",
    say: ["だいぶ慣れてきたね。\nじゃあ、お手本見せてあげる。", "いくよ。\n……ちゃんと、見ててよ？"],
    fall: 1,
    more: ["……見た？"],
    ask: [
      ["だまって、手を貸す", 1, ["……ありがと。", "朝は、わたしが教える側だったのに。\n……変なの。"], "cover"],
      ["見てなかったことにする", 1, ["……そういうの、\nやさしいって言うんだよ。", "たぶん。"], "cover"],
      ["笑ってしまう", 1, ["わ、笑うなー！", "……もう。\nでも、その顔が見られたから、いいや。"], "cover"],
    ],
  },
  {
    pic: "dusk",
    time: "16:40",
    place: "山小屋のテラス",
    say: ["あー、滑った、滑った。\n……足、ぷるぷるしてない？", "おかわりのココア、買ってきてくれるの？", "じゃあ……わたしの、覚えてる？"],
    ask: [
      ["マシュマロ二つ", 0, ["おしい。\n……でも、きみの一個もらうから、いい。"]],
      ["マシュマロ三つ", 1, ["……三つ。\nちゃんと三つ、のってる。", "朝の話、覚えてたんだ。\n……ずるいよ、そういうの。"], "sunset"],
      ["にがいコーヒー", 0, ["にっがい！\n……わざとでしょ。"]],
    ],
  },
]);
// card は、結末のカードを出す側（やつもりんの顔をかくさない側）
const finales = TT([
  {
    pic: "dusk",
    time: "17:10",
    place: "帰り道の前",
    card: "l",
    say: ["今日は、おつかれさま。", "……次は、もうちょっと、\nわたしの話も覚えててよね。", "また明日。待ってるから。\n寝坊、しないで。"],
  },
  {
    pic: "sunset",
    time: "17:10",
    place: "山小屋のテラス",
    card: "r",
    say: ["ね、あそこ。\n足あと、ずっと並んでる。", "朝は、ばらばらだったのにね。", "来年も、同じ所に並べに来よ。\n……約束。"],
  },
  {
    pic: "night",
    time: "19:30",
    place: "星の見える丘",
    card: "r",
    say: ["しーっ。\n……空、見て。"],
    tap: "star",
    more: [
      "間に合った？　お願いごと。",
      "わたしはね……\n次の冬も、きみとここに来られますように。",
      "……言ったら、叶わないんだっけ。\nじゃあ、忘れて。",
      "……やっぱり、覚えてて。",
    ],
    miss: [
      "……今の、見えた？",
      "だいじょうぶ。\nきみの分も、わたしがお願いしといた。",
      "次の冬も、\nきみとここに来られますように、って。",
      "……言ったら、叶わないんだっけ。\nじゃあ、忘れて。",
      "……やっぱり、覚えてて。",
    ],
  },
]);
const nextBtn = () => document.querySelector(".next"),
  row = () => document.querySelector(".choices");
// 途中でタイトルに戻ったとき、前の場面の続きが動かないようにする
const later = (f, ms) => {
  const id = run;
  setTimeout(() => {
    if (id === run) f();
  }, ms);
};
function playStory(fresh = false) {
  const s = !fresh && memory.save?.v === 2 ? memory.save : null;
  part = s?.part || 0;
  bond = s?.bond || 0;
  picks = (s?.picks || []).slice();
  $("story").innerHTML = "";
  show("story");
  openScene();
}
const hearts = () =>
  "<i>" + icon("heart") + "</i><span>" + T("絆") + '</span> <progress max="' + FULL + '" value="' + bond + '"></progress><b>' + bond + " / " + FULL + "</b>";
function openScene() {
  const done = part >= story.length,
    kind = bond >= 7 ? 2 : bond >= 4 ? 1 : 0,
    s = done ? finales[kind] : story[part];
  memory.save = done ? null : { v: 2, part, bond, picks: picks.slice() };
  if (done && !memory.ends.includes(kind)) memory.ends.push(kind);
  unlock(s.pic);
  persist();
  wipe(s, () => {
    $("mid").hidden = true;
    if (s.tap === "star") {
      $("mid").src = art("night_m");
      $("mid").hidden = false;
    }
    scene(s.pic);
    $("tumble").hidden = true;
    $("rope").hidden = !s.rope;
    $("stand").hidden = !s.stand;
    $("cutin").hidden = !s.cut;
    if (s.stand) $("stand").src = art("stand");
    if (s.cut) $("cutin").firstElementChild.src = art("stand");
    $("location").innerHTML = "<b>" + s.time + "</b> " + s.place;
    $("location").style.visibility = "";
    $("story").className = "";
    $("story").innerHTML =
      '<div class="paper"><div class="speaker"><div class="tag"><i>' +
      icon("spark") +
      '</i><span id="who">' +
      T("やつもりん") +
      '</span></div><div class="bond">' +
      hearts() +
      '</div></div><p id="words" aria-live="polite"></p><div class="choices"></div><button class="next" data-next aria-label="' +
      T("つぎへ") +
      '">' +
      T("つぎへ") +
      "<i></i></button></div>" +
      (done
        ? ""
        : '<ol class="steps" aria-label="' +
          (part + 1) +
          " / " +
          story.length +
          '">' +
          story.map((_, i) => '<li class="' + (i < part ? "ok" : i === part ? "now" : "") + '"></li>').join("") +
          "</ol>");
    const finish = () => (done ? card(kind, s) : choose(s)),
      rest = () => speak(s.more || [], finish);
    speak(s.say, () =>
      s.tap === "boots" ? boots(rest) : s.tap === "star" ? catchStar((ok) => speak(ok ? s.more : s.miss, finish)) : s.fall ? fall(rest) : finish(),
    );
  });
}
// 場面の切れ目：斜めの帯が、時刻と場所を見せて通りすぎる
function wipe(s, mid) {
  const id = run,
    ready = need(s);
  if (calm) {
    ready.then(() => {
      if (id === run) mid();
    });
    return;
  }
  const w = $("wipe"),
    ms = 1250;
  w.querySelector("b").textContent = s.time;
  w.querySelector("span").textContent = s.place;
  w.hidden = false;
  if (!$("story").innerHTML) $("location").style.visibility = "hidden";
  const band = w.animate(
    [
      { transform: "translateX(-118%) skewX(-14deg)", easing: "cubic-bezier(.3,0,.1,1)" },
      { transform: "translateX(0) skewX(-14deg)", offset: 0.36, easing: "linear" },
      { transform: "translateX(0) skewX(-14deg)", offset: 0.66, easing: "cubic-bezier(.8,0,.6,1)" },
      { transform: "translateX(118%) skewX(-14deg)" },
    ],
    { duration: ms, fill: "both" },
  );
  fx(240, 120, 0.25);
  // 絵がまだ読めていないときは、帯で隠したまま待つ
  later(() => {
    band.pause();
    ready.then(() => {
      if (id !== run) return;
      band.play();
      mid();
      later(() => {
        w.hidden = true;
      }, ms * 0.5);
    });
  }, ms * 0.5);
}
// その場面で使う絵
const need = (s) =>
  Promise.all(
    [
      s.pic,
      FRONT[s.pic],
      s.tap === "star" && "night_m",
      (s.stand || s.cut) && "stand",
      ...(s.rope ? ["g_lime", "g_cabin", "g_teal"] : []),
      ...(s.fall ? ["mountain", "chibi"] : []),
    ]
      .filter(Boolean)
      .map(load),
  );
function speak(lines, then) {
  queue = lines.slice();
  after = then;
  nextLine();
}
function nextLine() {
  clearInterval(typing);
  typing = 0;
  if (!queue.length) {
    const f = after;
    after = null;
    f?.();
    return;
  }
  typed = queue.shift();
  const w = $("words"),
    n = nextBtn();
  w.textContent = "";
  n.hidden = false;
  n.classList.remove("ready");
  // 読み上げには全文を渡し、画面には1文字ずつ出す
  w.setAttribute("aria-label", typed);
  if (calm) {
    w.textContent = typed;
    n.classList.add("ready");
    return;
  }
  let i = 0;
  typing = setInterval(
    () => {
      i++;
      w.textContent = typed.slice(0, i);
      if (i % 3 === 1) fx(520, 560, 0.03);
      if (i >= typed.length) full();
    },
    LANG === "en" ? 16 : 34,
  );
}
function full() {
  clearInterval(typing);
  typing = 0;
  $("words").textContent = typed;
  nextBtn()?.classList.add("ready");
}
function advance() {
  if (tapGame || !after) return;
  typing ? full() : nextLine();
}
function choose(s) {
  nextBtn().hidden = true;
  const r = row();
  r.innerHTML = "";
  s.ask.forEach(([text, up, react, pic], i) => {
    const b = document.createElement("button");
    b.className = "choice";
    b.textContent = text;
    b.style.animationDelay = i * 0.07 + "s";
    b.onclick = () => {
      if (!r.children.length) return;
      r.innerHTML = "";
      picks.push([part, i]);
      if (up) {
        bond = Math.min(FULL, bond + up);
        const h = document.querySelector(".bond");
        h.innerHTML = hearts();
        h.classList.remove("up");
        void h.offsetWidth;
        h.classList.add("up");
        heartsUp();
        fx(850, 1450, 0.25);
      }
      if (pic) {
        scene(pic);
        unlock(pic);
        endTumble();
      }
      speak(react, () => {
        part++;
        openScene();
      });
    };
    r.append(b);
  });
}
function burst(kind, x, y, n, spread, up) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const h = document.createElement("i"),
      a = (i / n) * 6.283;
    h.className = "puff " + kind;
    h.innerHTML = icon(kind === "gold" ? "star" : "heart");
    h.style.left = x + (up ? (Math.random() - 0.5) * 110 : 0) + "px";
    h.style.top = y + "px";
    $("world").append(h);
    h.animate(
      [
        { transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
        {
          transform: up
            ? "translate(" + (Math.random() * 80 - 40) + "px," + (-90 - Math.random() * 90) + "px) scale(1.2)"
            : "translate(" + Math.cos(a) * spread + "px," + Math.sin(a) * spread + "px) scale(1)",
          opacity: 0,
        },
      ],
      { duration: 900 + Math.random() * 500, easing: "ease-out" },
    ).onfinish = () => h.remove();
  }
}
function heartsUp() {
  const r = document.querySelector(".bond").getBoundingClientRect(),
    o = $("world").getBoundingClientRect();
  burst("", r.left - o.left + r.width / 2, r.top - o.top, 7, 0, true);
}
// 触る場面1：かかとをトントン
function boots(then) {
  let n = 0;
  tapGame = "boots";
  nextBtn().hidden = true;
  row().innerHTML = '<button class="big lime tapper">' + T("トントン") + " <span>●●●</span></button>";
  const b = row().firstChild;
  b.onclick = () => {
    if (n >= 3) return;
    n++;
    fx(150, 70, 0.12);
    b.querySelector("span").textContent = "○".repeat(n) + "●".repeat(3 - n);
    if (!calm) $("scene").animate([{ translate: "0 0" }, { translate: "0 9px" }, { translate: "0 0" }], { duration: 170 });
    if (n === 3)
      later(() => {
        tapGame = null;
        row().innerHTML = "";
        then();
      }, 420);
  };
}
// 絵の中の位置（1672×941）を、画面の位置に直す
function spot(X, Y) {
  const o = $("world").getBoundingClientRect(),
    r = $("scene").getBoundingClientRect(),
    k = Math.max(r.width / 1672, r.height / 941),
    [px, py] = getComputedStyle($("scene"))
      .objectPosition.split(" ")
      .map((v) => parseFloat(v) / 100);
  return [r.left - o.left + (r.width - 1672 * k) * px + X * k, r.top - o.top + (r.height - 941 * k) * py + Y * k, k];
}
// 触る場面2：流れ星。やつもりんの後ろを通る。どこを押してもよく、3回逃したら、やつもりんが代わりにお願いしてくれる
function catchStar(then) {
  let pass = 0,
    live = false,
    done = false,
    down = 0,
    fly = null;
  const star = $("shoot");
  tapGame = "star";
  nextBtn().hidden = true;
  const tell = (t) => {
    $("words").textContent = t;
    $("words").setAttribute("aria-label", t);
  };
  tell(T("次、流れるよ。\n見えたら、どこでもいいから押して。"));
  row().innerHTML = '<button class="big lime tapper">' + T("いま！") + "</button>";
  const end = (ok) => {
    if (done) return;
    done = true;
    stopTap();
    stopTap = null;
    row().innerHTML = "";
    if (ok) {
      const o = $("world").getBoundingClientRect(),
        h = star.firstChild.getBoundingClientRect(),
        [px, py] = spot(822, 372),
        c = $("caught");
      fx(1100, 2100, 0.5);
      tell("……！");
      c.hidden = false;
      c.style.left = px + "px";
      c.style.top = py + "px";
      if (!calm)
        c.animate(
          [
            { transform: "translate(" + (h.left - o.left - px) + "px," + (h.top - o.top - py) + "px) scale(.5)" },
            { transform: "translate(0,0) scale(1.5)", offset: 0.75 },
            { transform: "none" },
          ],
          { duration: 720, easing: "cubic-bezier(.4,0,.2,1)" },
        );
      later(() => burst("gold", px, py, 12, 120), calm ? 0 : 560);
    }
    fly?.cancel();
    star.hidden = true;
    // ごほうびに、空いっぱいの流れ星が見える
    if (!calm) $("mid").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: "forwards" });
    later(
      () => {
        $("mid").hidden = true;
        $("mid")
          .getAnimations()
          .forEach((a) => a.cancel());
      },
      calm ? 0 : 900,
    );
    later(
      () => {
        tapGame = null;
        then(ok);
      },
      ok && !calm ? 1150 : 300,
    );
  };
  const go = () => {
    if (done) return;
    pass++;
    live = true;
    star.hidden = false;
    const w = $("world").clientWidth,
      tall = innerWidth / innerHeight < 1,
      [l, , k] = spot(0, 0),
      right = (w - l) / k,
      deg = tall ? 48 : 33,
      t = (deg * Math.PI) / 180,
      x0 = Math.min(tall ? 1672 : 1500, right + (tall ? -30 : 60)),
      len = tall ? 520 : 1000,
      [ax, ay] = spot(x0, -30),
      [bx, by] = spot(x0 - len * Math.cos(t), -30 + len * Math.sin(t));
    star.style.setProperty("--deg", -deg + "deg");
    if (calm) {
      const [cx, cy] = spot(Math.min(1200, right - 90), 150);
      star.style.transform = "translate(" + cx + "px," + cy + "px)";
      return;
    }
    fly = star.animate([{ transform: "translate(" + ax + "px," + ay + "px)" }, { transform: "translate(" + bx + "px," + by + "px)" }], {
      duration: 1700,
      fill: "both",
    });
    fx(1500, 900, 0.5);
    later(() => {
      if (done) return;
      live = false;
      star.hidden = true;
      pass >= 3 ? end(false) : later(go, 1000);
    }, 2300);
  };
  const press = () => {
    if (done) return;
    live ? end(true) : tell(T("まだ、まだ。\n……空、見てて。"));
  };
  const pd = (e) => {
      if (e.target.closest("header")) return;
      down = performance.now();
      press();
    },
    kd = (e) => {
      if ((e.key === "Enter" || e.code === "Space") && !e.repeat && !e.target.closest("header")) {
        e.preventDefault();
        press();
      }
    };
  // 指が触れた瞬間に反応する。読み上げソフトなどの「押す」も受ける
  row().firstChild.onclick = () => {
    if (performance.now() - down > 800) press();
  };
  $("world").addEventListener("pointerdown", pd);
  addEventListener("keydown", kd, true);
  stopTap = () => {
    $("world").removeEventListener("pointerdown", pd);
    removeEventListener("keydown", kd, true);
  };
  later(go, 1300);
}
// お手本で転ぶ：ちびやつもりんが滑ってきて、跳んで、雪に頭からつっこむ
const surf = (u) => 0.42 + 0.12 * u - 0.07 * Math.exp(-(((u - 0.5) / (u < 0.5 ? 0.11 : 0.03)) ** 2));
let redraw = null;
function fall(then) {
  const id = run,
    st = $("tumble");
  tapGame = "fall";
  nextBtn().hidden = true;
  const tell = (t) => {
    $("words").textContent = t;
    $("words").setAttribute("aria-label", t);
  };
  st.innerHTML =
    '<div class="ch"><img src="' +
    art("chibi") +
    '" alt=""><i class="cap"></i><i class="cap b"></i><i class="cap c"></i><svg class="sweat" viewBox="0 0 24 30"><path d="M12 2C12 2 3 14 3 20a9 9 0 0 0 18 0C21 14 12 2 12 2Z" fill="#8fdcff" stroke="#092457" stroke-width="2.4"/><path d="M8 20q0 4 4 5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg></div><svg class="hill" preserveAspectRatio="none"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#e9f4fd"/><stop offset="1" stop-color="#a9cdec"/></linearGradient></defs><path class="snow" fill="url(#hg)"/><path class="track" fill="none" stroke="#8dbbe3" stroke-width="5" stroke-linecap="round"/></svg><i class="mound"></i><b class="sfx">' +
    T("ぼふっ！") +
    "</b>";
  const ch = st.querySelector(".ch"),
    hill = st.querySelector(".hill"),
    track = st.querySelector(".track"),
    mound = st.querySelector(".mound"),
    sfx = st.querySelector(".sfx");
  const U = 0.72;
  let W,
    H,
    S,
    pose = "ride",
    len = 0;
  // 足もとの真ん中を (x,y) に合わせて置く
  const put = (x, y, deg) => {
    ch.style.transform = "translate(" + (x - S * 0.426) + "px," + (y - S * 0.985) + "px) rotate(" + deg + "deg)";
  };
  const slope = (u) => Math.atan2((surf(u + 0.01) - surf(u - 0.01)) * H, 0.02 * W) * 57.3;
  // up: 0 = 雪の中、1 = 胸まで出ている
  const settle = (deg, up = 1) => {
    const x = U * W,
      y = surf(U) * H;
    pose === "stuck" ? put(x, y + S * 0.5, deg) : put(x, y + S * (0.985 - 0.73 * up), deg);
  };
  const size = () => {
    W = st.clientWidth;
    H = st.clientHeight;
    S = Math.min(H * 0.3, W * 0.46);
    ch.style.width = S * 0.852 + "px";
    ch.style.height = S + "px";
    hill.setAttribute("viewBox", "0 0 " + W + " " + H);
    const pts = [];
    for (let i = 0; i <= 120; i++) pts.push(((i / 120) * W).toFixed(1) + " " + (surf(i / 120) * H).toFixed(1));
    hill.querySelector(".snow").setAttribute("d", "M" + pts.join("L") + "V" + H + "H0Z");
    track.setAttribute(
      "d",
      "M" +
        pts
          .slice(0, 61)
          .map((p) => {
            const [a, b] = p.split(" ");
            return a + " " + (+b + S * 0.035);
          })
          .join("L"),
    );
    len = track.getTotalLength();
    track.style.strokeDasharray = len;
    mound.style.cssText = "left:" + (U * W - S * 0.62) + "px;top:" + (surf(U) * H - S * 0.1) + "px;width:" + S * 1.24 + "px;height:" + S * 0.34 + "px";
    sfx.style.left = Math.max(8, Math.min(U * W - S * 0.2, W - sfx.offsetWidth - W * 0.03 - 10)) + "px";
    sfx.style.top = surf(U) * H - S * 0.62 - sfx.offsetHeight * 1.25 + "px";
  };
  const flakes = (x, y, n, v) => {
    for (let i = 0; i < n; i++) {
      const f = document.createElement("i"),
        r = S * (0.02 + Math.random() * 0.055),
        a = -Math.PI * (0.12 + 0.76 * Math.random()),
        d = v * (0.4 + Math.random() * 0.8);
      f.className = "flake";
      f.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + r * 2 + "px;height:" + r * 2 + "px";
      st.append(f);
      f.animate(
        [
          { transform: "translate(0,0)", opacity: 1 },
          { transform: "translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d + "px)", opacity: 1, offset: 0.4, easing: "ease-in" },
          { transform: "translate(" + Math.cos(a) * d * 1.7 + "px," + (Math.sin(a) * d + d * 0.95) + "px)", opacity: 0 },
        ],
        { duration: 700 + Math.random() * 500, easing: "ease-out" },
      ).onfinish = () => f.remove();
    }
  };
  scene("mountain");
  $("story").classList.add("bright");
  st.hidden = false;
  st.className = "";
  size();
  redraw = () => {
    size();
    if (pose !== "ride") {
      track.style.strokeDashoffset = 0;
      settle(pose === "stuck" ? 180 : 0);
    }
  };
  const stuck = () => {
    pose = "stuck";
    st.classList.add("in", "hit");
    track.style.strokeDashoffset = 0;
    settle(180);
    tell("…………。");
    fx(300, 60, 0.4);
  };
  const up = () => {
    pose = "up";
    st.classList.add("up");
  };
  const done = () => {
    tapGame = null;
    then();
  };
  if (calm) {
    stuck();
    later(() => {
      up();
      settle(0);
      later(done, 700);
    }, 1100);
    return;
  }
  tell(T("ほら、こうやって――"));
  track.style.strokeDashoffset = len;
  put(-S, surf(0) * H, 0);
  let t0 = 0,
    puff = 0;
  const RIDE = 1450,
    AIR = 820,
    DOWN = 1250,
    RISE = 420;
  const tick = (now) => {
    if (id !== run) return;
    t0 ||= now;
    let t = now - t0;
    if (t < RIDE) {
      const k = t / RIDE,
        u = -0.14 + 0.64 * k ** 1.3;
      put(u * W, surf(Math.max(0, u)) * H, slope(Math.max(0.02, Math.min(0.49, u))) * 0.8 + Math.sin(k * 17) * 5);
      track.style.strokeDashoffset = len * (1 - Math.max(0, u) / 0.5);
      if (now - puff > 70 && u > 0) {
        puff = now;
        flakes(u * W - S * 0.3, surf(u) * H - S * 0.03, 2, S * 0.3);
      }
    } else if ((t -= RIDE) < AIR) {
      if (pose === "ride") {
        pose = "air";
        fx(260, 900, 0.3);
      }
      const k = t / AIR,
        x = (0.5 + (U - 0.5) * k) * W,
        y = (surf(0.5) + (surf(U) - surf(0.5)) * k) * H - H * 0.17 * 4 * k * (1 - k);
      put(x, y + S * 0.5 * k * k, -8 + 548 * k);
      if (k > 0.8) st.classList.add("in");
    } else if ((t -= AIR) < DOWN) {
      if (pose === "air") {
        stuck();
        flakes(U * W, surf(U) * H, 34, S * 1.05);
        $("world").animate([{ translate: "0 0" }, { translate: "0 12px" }, { translate: "0 -6px" }, { translate: "0 0" }], { duration: 320 });
      }
      settle(180 + (t > 420 ? Math.sin((t - 420) / 62) * 9 * Math.max(0, 1 - (t - 420) / 760) : 0));
    } else if ((t -= DOWN) < RISE) {
      if (pose === "stuck") {
        up();
        flakes(U * W, surf(U) * H, 14, S * 0.7);
        fx(240, 620, 0.18);
      }
      const k = t / RISE;
      settle(0, 1 + 0.16 * Math.sin(k * Math.PI) - (1 - k) ** 3);
    } else if ((t -= RISE) < 520) {
      settle(Math.sin(t / 34) * 3.2 * (1 - t / 520));
    } else {
      settle(0);
      done();
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
addEventListener("resize", () => {
  if (!$("tumble").hidden) redraw?.();
});
function endTumble() {
  const n = $("tumble");
  if (n.hidden) return;
  $("story").classList.remove("bright");
  const f = () => {
    n.hidden = true;
    n.innerHTML = "";
    redraw = null;
  };
  calm ? f() : (n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420 }).onfinish = f);
}
function card(kind, s) {
  nextBtn().hidden = true;
  $("caught").hidden = true;
  $("location").innerHTML = "<b>END</b> <span>" + endings[kind] + "</span>";
  const best = picks
    .filter(([p, i]) => story[p]?.ask[i][1])
    .slice(-3)
    .map(([p, i]) => "<li><b>" + story[p].time + "</b><span>" + story[p].ask[i][0] + "</span></li>")
    .join("");
  $("story").className = "fin " + s.card;
  document.querySelector(".paper").classList.add("end");
  $("words").removeAttribute("aria-label");
  $("words").innerHTML = '<span class="endname">' + endings[kind] + "</span>";
  row().insertAdjacentHTML(
    "beforebegin",
    '<div class="recap"><img src="' +
      art("chibi") +
      '" alt=""><div><h3>' +
      T("今日、仲よくなれた返事") +
      "</h3><ul>" +
      (best || "<li>" + T("次は、見つかるかも。") + "</li>") +
      '</ul></div></div><p class="tip">' +
      (kind === 2 ? T("やつもりんの話を、ちゃんと覚えていてくれました。") : T("ヒント：やつもりんの話を覚えていると、結末が変わります。")) +
      "</p>",
  );
  row().innerHTML =
    '<button class="cta" data-action="again">' +
    T("もう一度、朝から") +
    '</button><button class="choice" data-action="album">' +
    T("アルバムを見る") +
    '</button><button class="choice" data-action="home">' +
    T("タイトルに戻る") +
    "</button>";
  // 真ん中にいる絵は、カードと反対側へ寄せる
  if (s.pic === "sunset" && innerWidth / innerHeight > 1.25) {
    zooms.forEach((a) => a.cancel());
    const i = $("scene");
    i.style.transformOrigin = "100% 30%";
    zooms = [
      i.animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }], { duration: calm ? 1 : 1100, easing: "cubic-bezier(.3,0,.1,1)", fill: "forwards" }),
    ];
  }
}
function clearStory() {
  run++;
  clearInterval(typing);
  typing = 0;
  after = null;
  queue = [];
  tapGame = null;
  stopTap?.();
  stopTap = null;
  $("tumble").innerHTML = "";
  redraw = null;
  for (const i of ["rope", "stand", "cutin", "front", "mid", "shoot", "caught", "tumble", "wipe"]) {
    const n = $(i);
    n.hidden = true;
    n.getAnimations().forEach((a) => a.cancel());
  }
  $("location").style.visibility = "";
  $("story").className = "";
  document.querySelectorAll(".puff").forEach((n) => n.remove());
}
$("story").addEventListener("click", (e) => {
  if (e.target.closest(".choices")) return;
  advance();
});
addEventListener("keydown", (e) => {
  if (view !== "story" || modal.open || e.repeat) return;
  if ((e.key === "Enter" || e.code === "Space") && !e.target.closest("button")) {
    e.preventDefault();
    advance();
  }
});
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.close();
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  const a = b.dataset.action,
    k = b.dataset.key;
  if (a !== "jump") fx();
  if (["story", "again", "home", "dash", "close"].includes(a)) modal.close();
  switch (a) {
    case "home":
      show("home");
      break;
    case "story":
      playStory();
      break;
    case "again":
      playStory(true);
      break;
    case "dash":
      show("dash");
      break;
    case "sound":
      sound = !sound;
      updateAudio();
      fx();
      break;
    case "help":
      help();
      break;
    case "lang":
      try {
        localStorage.setItem("yatsumori:lang", k);
        location.replace(location.pathname);
      } catch {
        location.search = "?lang=" + k;
      }
      break;
    case "album":
      album();
      break;
    case "scores":
      scores();
      break;
    case "photo":
      if (memory.pictures.includes(k)) popup(photos[k][0], '<img src="' + art(k) + '" alt="' + photos[k][0] + '">', true);
      break;
    case "talk":
      $("line").textContent = lines[++q % lines.length];
      break;
    case "full":
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        toast(T("全画面表示に対応していません"));
      }
      break;
    case "run":
      startRun();
      break;
    case "pause":
      pauseRun();
      break;
    case "resume":
      resumeRun();
      break;
    case "jump":
      jump();
      break;
  }
});
if (!document.fullscreenEnabled) $("full").hidden = true;
document.addEventListener("fullscreenchange", () => {
  $("full").innerHTML = icon(document.fullscreenElement ? "shrink" : "expand");
  $("full").setAttribute("aria-label", ($("full").title = document.fullscreenElement ? T("全画面を終了") : T("全画面")));
});
updateAudio();
show("home");

const canvas = $("course"),
  ctx = canvas.getContext("2d"),
  overlay = $("runOverlay");
const rider = new Image();
const hill = new Image();
let mode = "off",
  frame = 0,
  last = 0,
  seconds = 0,
  dist = 0,
  life,
  score,
  height,
  velocity,
  jumps,
  blink,
  items,
  dust,
  sw = 1000,
  ground = 400;
const px = 128;
function setupRun() {
  rider.src ||= art("rider");
  hill.src ||= art("mountain");
  stopRun();
  mode = "ready";
  resetRun();
  fit();
  panel("SNOW DASH", T("星を集めて、赤いコーンを跳び越えよう！<br>タップでジャンプ、空中でもう一度。"), "run", T("スタート"));
}
function fit() {
  if (view !== "dash") return;
  const narrow = matchMedia("(max-aspect-ratio:4/5),(max-width:620px) and (orientation:portrait)").matches;
  sw = narrow ? Math.max(520, Math.min(860, Math.round((790 * innerWidth) / innerHeight))) : 1000;
  canvas.width = sw * 2;
  canvas.height = 1000;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  paint();
}
function resetRun() {
  life = 3;
  score = height = velocity = jumps = blink = seconds = dist = 0;
  dust = [];
  items = [];
  for (let n = 0; n < 53; n++) {
    const x = 490 + 220 * n,
      t = n % 10;
    if (n > 0 && [2, 6, 9].includes(t)) items.push({ x, cone: true, h: 0 }, { x, h: 165 });
    else items.push({ x, h: [40, 55, 165, 60, 50, 95, 165, 235, 55, 165][t] });
  }
  hud();
}
function hud() {
  $("points").textContent = score + " pt";
  $("clock").textContent = Math.max(0, Math.ceil(30 - seconds)) + " s";
  $("lives").textContent = "♥".repeat(life) + "♡".repeat(3 - life);
  $("jumpCount").textContent = T("あと @ 回").replace("@", 2 - jumps);
  $("jumpCount").title = T("着地までに跳べる回数");
}
function panel(title, copy, action, label) {
  overlay.hidden = false;
  overlay.innerHTML = "<h2>" + title + "</h2><p>" + copy + '</p><button class="big lime" data-action="' + action + '">' + label + "</button>";
  $("pause").hidden = true;
  $("pad").style.visibility = "hidden";
}
function stopRun() {
  cancelAnimationFrame(frame);
  mode = "off";
}
function startRun() {
  resetRun();
  resumeRun();
}
function resumeRun() {
  if (mode === "running") return;
  mode = "running";
  overlay.hidden = true;
  $("pause").hidden = false;
  $("pad").style.visibility = "visible";
  last = performance.now();
  frame = requestAnimationFrame(loop);
}
function pauseRun() {
  if (mode !== "running") return;
  stopRun();
  mode = "paused";
  panel("PAUSE", T("ちょっと、ひと休み。"), "resume", T("再開する"));
}
function finish() {
  mode = "ended";
  let best = score > (memory.scores[0]?.[0] ?? 0);
  memory.scores.push([score, new Date().toLocaleDateString("ja-JP")]);
  memory.scores.sort((a, b) => b[0] - a[0]);
  memory.scores.length = Math.min(5, memory.scores.length);
  let reward = score >= 800;
  persist();
  fx(life ? 550 : 400, life ? 1480 : 140, 0.4);
  panel(
    score + " pt",
    T(life ? "ゴール！" : "ドンマイ！") +
      "　" +
      (best ? T("自己ベスト更新！") : T("ベスト @ pt").replace("@", memory.scores[0][0])) +
      "<br>" +
      (reward ? T("「……やるじゃん。わたしより、うまいかも」") : score >= 400 ? T("「いい感じ。次は、800点ね」") : T("「大丈夫。わたしも最初は転んだから」")),
    "run",
    T("もう一度"),
  );
  overlay.insertAdjacentHTML("beforeend", '<button data-action="album">' + T("アルバムを見る") + "</button>");
}
function jump() {
  if (mode !== "running" || jumps >= 2) return;
  jumps++;
  velocity = jumps === 1 ? 680 : 565;
  fx(260, 830, 0.22);
  spray(12, px, ground - height, "#fff");
  hud();
}
function spray(n, x, y, color) {
  for (let i = 0; i < n; i++)
    dust.push({ x, y, vx: -Math.random() * 210 - 40, vy: -Math.random() * 180 - 30, ttl: 0.3 + Math.random() * 0.3, color, r: Math.random() * 4 + 2 });
}
function step(dt) {
  seconds += dt;
  const speed = 290 + seconds * 6;
  dist += speed * dt;
  blink = Math.max(0, blink - dt);
  velocity -= 1750 * dt;
  height += velocity * dt;
  if (height <= 0) {
    if (jumps) spray(18, px, ground, "white");
    height = velocity = jumps = 0;
  }
  if (!height && Math.random() < 0.45) spray(1, px - 40, ground - 3, "#fff");
  for (let o of items) {
    const x = o.x - dist;
    if (o.dead || Math.abs(x - px) > (o.cone ? 36 : 48)) continue;
    if (o.cone) {
      if (height < 45 && blink <= 0) {
        o.dead = true;
        life--;
        blink = 1;
        fx(190, 55, 0.3);
        spray(20, x, ground - 35, "#ff554a");
      }
    } else if (Math.abs(o.h - height - 43) < 59) {
      score += 50;
      o.dead = true;
      spray(18, x, ground - o.h, "#ffdb23");
      fx(1020, 1580, 0.16);
      dust.push({ x, y: ground - o.h - 20, ttl: 0.55, vx: 0, vy: -140, txt: true });
    }
  }
  for (let f of dust) {
    f.ttl -= dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (!f.txt) f.vy += 480 * dt;
  }
  dust = dust.filter((f) => f.ttl > 0);
}
function loop(now) {
  if (mode !== "running") return;
  let dt = Math.min(0.09, (now - last) / 1000);
  last = now;
  while (dt > 0 && life && seconds < 30) {
    let chunk = Math.min(1 / 120, dt);
    step(chunk);
    dt -= chunk;
  }
  paint();
  hud();
  if (!life || seconds >= 30) {
    finish();
    return;
  }
  frame = requestAnimationFrame(loop);
}
function path(coords, fill, stroke, width = 2) {
  ctx.beginPath();
  coords.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}
function oval(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}
function star(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.14 * Math.sin(seconds * 6 + x * 0.01));
  ctx.lineJoin = "round";
  let p = Array.from({ length: 10 }, (_, i) => {
    let a = (i * Math.PI) / 5,
      r = i % 2 ? 11 : 21;
    return [Math.sin(a) * r, -Math.cos(a) * r];
  });
  path(p, "#ffc30e", "#fff", 7);
  path(p, "#ffdb23", "#e88b02", 2.3);
  path(
    [
      [0, -15],
      [3, -5],
      [12, -4],
      [-4, 3],
      [-10, -3],
      [-4, -5],
    ],
    "#fff89d",
  );
  ctx.restore();
}
function cone(x) {
  ctx.save();
  ctx.translate(x, ground);
  ctx.lineJoin = "round";
  oval(4, 2, 31, 5, "#27559550");
  path(
    [
      [-21, -5],
      [-5, -55],
      [5, -55],
      [21, -5],
    ],
    "#ff523c",
    "#9f2441",
    3,
  );
  path(
    [
      [-13, -30],
      [13, -30],
      [16, -20],
      [-16, -20],
    ],
    "#fff7ec",
  );
  path(
    [
      [-25, -7],
      [25, -7],
      [27, 0],
      [-27, 0],
    ],
    "#d72d3e",
    "#91243c",
  );
  ctx.restore();
}
function paint() {
  ctx.clearRect(0, 0, sw, 500);
  if (hill.naturalWidth) {
    let w = Math.max(1090, sw + 85);
    ctx.drawImage(hill, -(w - sw) / 2 - Math.sin(dist / 2200) * 35, 0, w, 500);
  }
  for (let i = 0; i < sw / 180 + 2; i++) {
    let x = i * 180 - ((dist * 0.63) % 180);
    ctx.fillStyle = "#e3444b";
    ctx.fillRect(x, 328, 4, 36);
    path(
      [
        [x, 329],
        [x + 26, 336],
        [x, 344],
      ],
      i % 2 ? "#1e85d1" : "#fc4851",
      "#fff",
      1,
    );
  }
  let g = ctx.createLinearGradient(0, ground, 0, 500);
  g.addColorStop(0, "#fff");
  g.addColorStop(1, "#b4daf9");
  ctx.fillStyle = g;
  ctx.fillRect(0, ground - 3, sw, 103);
  for (let i = 0; i < 24; i++) {
    let x = ((i * 337 - dist + 12000) % 1200) - 100;
    oval(x, 412 + ((i * 17) % 88), 15 + ((i * 7) % 44), 1.6, i % 2 ? "#ffffffbf" : "#619dd044");
  }
  for (let o of items) {
    let x = o.x - dist;
    if (x < -40 || x > sw + 40 || o.dead) continue;
    if (o.cone) cone(x);
    else star(x, ground - o.h + Math.sin(seconds * 5 + x / 60) * 3);
  }
  oval(px, ground + 2, 52 - height * 0.08, 7, "#16438150");
  ctx.save();
  ctx.translate(px, ground - height - 41);
  ctx.rotate(-velocity * 0.00033 + Math.sin(seconds * 10) * 0.02);
  if (blink && Math.floor(blink * 12) % 2) ctx.globalAlpha = 0.4;
  if (rider.naturalWidth) ctx.drawImage(rider, -57, -52, 114, 96);
  ctx.restore();
  for (let f of dust) {
    ctx.globalAlpha = Math.min(1, f.ttl * 4);
    if (f.txt) {
      ctx.font = "900 24px Arial";
      ctx.fillStyle = "#143478";
      ctx.lineWidth = 5;
      ctx.strokeStyle = "white";
      ctx.strokeText("+50", f.x, f.y);
      ctx.fillText("+50", f.x, f.y);
    } else oval(f.x, f.y, f.r, f.r, f.color);
  }
  ctx.globalAlpha = 1;
}
rider.onload = hill.onload = () => {
  if (view === "dash") paint();
};
canvas.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  jump();
});
addEventListener("keydown", (e) => {
  if (modal.open || view !== "dash") return;
  if (e.key === "Escape") {
    if (mode === "paused") resumeRun();
    else pauseRun();
    return;
  }
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    if (e.repeat) return;
    if (mode === "running") jump();
    else if (mode === "paused") resumeRun();
    else startRun();
  }
});
addEventListener("resize", fit);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseRun();
});
