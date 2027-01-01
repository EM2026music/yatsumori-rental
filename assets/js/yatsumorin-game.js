/* ============================================================
   やつもりんと雪山へ！（pages/yatsumorin-game.html と simple版で共用）
   ------------------------------------------------------------
   ・物語（セリフ・返事・結末）は、別のファイル yatsumorin-stories.js。5つの中からランダム。
   ・物語の中の小さなゲーム（さがす・じゃんけん・線を引く など）は yatsumorin-play.js。
   ・クリアのごほうびの壁紙は yatsumorin-gift.js。
   ・スノーボードのゲームは yatsumorin-snow.js。
   ・ボタンなどの文章の訳は、この下の TX に「"日本語": ["English", "繁體中文"]」で足す。
   ・言葉は、サイトで選んだもの（localStorage の yatsumori:lang）に合わせる。
     遊び方（？）の画面でも変えられる。
   ・絵は assets/img/yatsumorin-profile/ と、その中の game/・story/ にある。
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
  ride: "slide2",
  rental: "rental",
  gear: "gear",
  kv: "kv",
  dusk: "dusk",
  kv_f: "kv_f",
  night_f: "game/night_f",
  night_m: "game/night_m",
  stand: "stand",
  snowman: "snowman",
  hanami: "hanami",
  tanabata: "tanabata",
  cover_f: "story/cover_f",
  sunset_f: "story/sunset_f",
  rental_n: "story/rental_n",
  cover_n: "story/cover_n",
  lodge_n: "story/lodge_n",
  sunset_n: "story/sunset_n",
  lodge_f: "story/lodge_f",
  lodge_storm: "story/lodge_storm",
  rental_storm: "story/rental_storm",
  lodge_dark: "story/lodge_dark",
  lodge_lamp: "story/lodge_lamp",
  stove: "story/stove",
  juhyo: "story/juhyo",
  juhyo_fog: "story/juhyo_fog",
  juhyo_m: "story/juhyo_m",
  togatta: "story/togatta",
  togatta_n: "story/togatta_n",
  moko: "story/moko",
  moko_scarf: "story/moko_scarf",
  ebi: "story/ebi",
  slope: "story/slope",
  onsen: "story/onsen",
  kokeshi: "story/kokeshi",
  cg_found: "story/cg_found",
  cg_storm: "story/cg_storm",
  cg_hush: "story/cg_hush",
  cg_half: "story/cg_half",
  cg_promise: "story/cg_promise",
  stand_d: "story/stand_d",
  stand_n: "story/stand_n",
  stand_w: "story/stand_w",
  face: "story/face",
  face_d: "story/face_d",
  face_n: "story/face_n",
  face_w: "story/face_w",
  in_tere: "story/in_tere",
  in_pout: "story/in_pout",
  in_joy: "story/in_joy",
  riders: "game/riders",
  legs: "chibi/legs-snow",
  c_ride: "chibi/ride",
  c_nap: "chibi/nap",
  c_snowman: "chibi/snowman",
  c_ball: "chibi/ball",
  c_cocoa: "chibi/cocoa",
  c_hi: "chibi/hi",
  c_stars: "chibi/stars",
  g_cabin: "gondola-cabin",
  g_lime: "gondola-lime",
  g_teal: "gondola-teal",
};
const redo = {}; // 読み直した絵の、いまの名前（下の retry）
const art = (k) => redo[BASE + FILES[k] + ".webp"] || BASE + FILES[k] + ".webp";
/* ── 訳：日本語 → [英語, 繁体字]。セリフを直したら、左側も同じ文に直すこと ── */
const TX = {
  "ステージ@クリア": ["Clear stage @", "通過第@關"],
  地図: ["Map", "地圖"],
  // スノーボードの技
  "グラブを@回": ["Do @ grabs", "抓板@次"],
  "急降下で@こ こわす": ["Smash @ things with a dive", "用急降撞碎@個"],
  "ためジャンプを@回": ["Do @ charged jumps", "蓄力跳@次"],
  "ふわりを@回": ["Do @ float jumps", "輕飄飄跳@次"],
  ドスン: ["Slam", "咚"],
  ためジャンプ: ["Charged jump", "蓄力跳"],
  グラブ: ["Grab", "抓板"],
  ため: ["Charge", "蓄力"],
  ふわり: ["Float", "輕飄飄"],
  "はなすのが、おそい": ["Let go sooner", "太晚放開了"],
  "いちばん高い所でもう1回、ふわり": ["Press again at the very top to float", "在最高點再按一次，輕飄飄"],
  "さらに1回おすと、急降下": ["Press once more to dive", "再按一次，急降"],
  "右クリックを長おし、はなすと大ジャンプ": ["Hold right-click, let go for a big jump", "長按右鍵再放開，大跳躍"],
  "右下のボタンを長おし、はなすと大ジャンプ": ["Hold the lower-right button, let go for a big jump", "長按右下按鈕再放開，大跳躍"],
  "長く押すほど、高く跳べます。スピードが出ていると、もっと高く。技もふやそう。いちばん高い所でもう一度押すと「ふわり」とさらに高く。2段ジャンプのあとにもう一度押すと、急降下して岩もこわせます。右クリック（Xキー、スマホは右下のボタン）は、地面で長おししてはなすと大ジャンプ、空中で長おしするとグラブ。グラブは、着地の前にはなしてね。":
    [
      "The longer you press, the higher you jump. Speed takes you even higher. More tricks: press again at the very top of a jump to float even higher. After a double jump, press once more to dive and smash rocks. Right-click (X key, or the lower-right button on a phone): hold on the ground and let go for a big jump, or hold in the air to grab. Let go of the grab before you land.",
      "按得越久，跳得越高，速度快的話還能更高。更多技巧：在跳躍最高點再按一次，會輕飄飄跳得更高。二段跳之後再按一次，會急速下降，連岩石都能撞碎。右鍵（X鍵，手機是右下按鈕）：在地面長按再放開是大跳躍，在空中長按是抓板。抓板要在落地前放開喔。",
    ],
  "やつもりんと雪山へ！｜8つ森レンタル": ["To the snow with Yatsumorin! | Yatsumori Rental", "和 Yatsumorin 去雪山！｜8つ森租借"],
  // タイトル画面
  "← ページへもどる": ["← Back to page", "← 回到介紹頁"],
  やつもりんのページへもどる: ["Back to Yatsumorin's page", "回到 Yatsumorin 的介紹頁"],
  "やつもりんと雪山へ！": ["To the snow with Yatsumorin!", "和 Yatsumorin 去雪山！"],
  ストーリーを始める: ["Start the story", "開始故事"],
  ストーリーのつづき: ["Continue the story", "繼續故事"],
  スノーボード: ["Snowboard", "單板滑雪"],
  冒険: ["Quest", "冒險"],
  スノボ: ["Ride", "單板"],
  モード: ["", "模式"],
  冒険モード: ["Adventure", "冒險模式"],
  スノボモード: ["Snowboard", "單板模式"],
  敵とボスの旅: ["Foes and bosses", "打倒敵人和頭目"],
  技で点をねらう: ["Tricks for points", "用招式挑戰高分"],
  "嵐で飛んでいった「8」の灯りを、集めて帰ってくるモード。滑りながら、雪玉で敵をたおして進みます。スマホは、画面の左がジャンプ、右が雪玉。パソコンは、クリックかスペースでジャンプ、Xキーか右クリックで雪玉。雪玉は6発までで、滑っていると少しずつもどります。長おししてはなすと、大玉（3発ぶん）。敵は、上からふんづけてもOK。敵をたおすか「8」のメダルを取ると、必殺技がたまります。雪玉の投げ方と必殺技は、ウェアで変わります。ステージは8つ。地図で「前のステージ」をえらぶと、もう8コース遊べます。ボスは、丸い的に雪玉を当てて氷をわり、合図に合わせて技を1回きめると勝ち。はずしても、雪玉を当てれば勝てます。かくしこけしは、各ステージに1つ。ハートの数は、地図でえらべます。負けても、旗からやり直せます。":
    [
      "A storm blew the light of 8 away. Gather the pieces and bring them home. Ride and knock out enemies with snowballs. On a phone, the left side of the screen jumps and the right side throws. On a computer, click or press Space to jump, and press X or right-click to throw. You can carry six snowballs, and they come back as you ride. Hold and let go to throw a giant one (uses three). You can stomp enemies from above, too. Beat enemies or grab “8” medals to charge your special move (button or C key). Your throw and special move change with your outfit. There are eight stages, plus eight classic courses on the second page of the map. To beat a boss, hit the round target with snowballs to break the ice, then land one move on cue. If you miss, a snowball will finish it. One kokeshi doll is hidden in each stage. Choose how many hearts you have on the map. If you wipe out, you restart from the last flag.",
      "把被暴風雪吹走的「8」之光收集回來的模式。一邊滑，一邊用雪球打倒敵人前進。手機：畫面左邊跳躍，右邊丟雪球。電腦：點擊或空白鍵跳躍，X鍵或右鍵丟雪球。雪球最多6顆，滑行時會慢慢恢復。長按再放開，會丟出大雪球（用3顆）。從上方踩敵人也可以。打倒敵人或拿「8」獎章，就能累積必殺技（按鈕或C鍵）。丟雪球的方式和必殺技，會隨服裝改變。共有8關，在地圖選「之前的關卡」，還能再玩8條路線。打頭目時，先用雪球丟圓靶把冰打破，再照提示使出1次招式就能獲勝。沒打中也沒關係，丟中雪球就贏。每一關都藏著1個木芥子。愛心數量可以在地圖上選。輸了也可以從旗子重新開始。",
    ],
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
  友だちと雪だるま: ["Building a snowman with a friend", "和朋友堆雪人"],
  スノーボードでゴールする: ["Reach the snowboard goal", "在單板滑雪抵達終點"],
  一目千本桜でお花見: ["Blossoms at Hitome Senbonzakura", "一目千本櫻賞花"],
  スノーボードでAランク: ["Get grade A in snowboard", "在單板滑雪拿到A"],
  仙台七夕まつり: ["Sendai Tanabata Festival", "仙台七夕祭"],
  スノーボードでSランク: ["Get grade S in snowboard", "在單板滑雪拿到S"],
  // 本音をのぞく
  本音をのぞく: ["Peek inside", "偷看真心話"],
  本音: ["True feelings", "真心話"],
  "……さっきから、\nなに、のぞいてるの。": ["…Hey.\nWhat are you peeking at?", "……你從剛剛開始，\n就在偷看什麼。"],
  "本音　@": ["Feelings  @", "真心話　@"],
  やつもりんの本音ノート: ["Yatsumorin's true feelings", "Yatsumorin 的真心話筆記"],
  "まだ、のぞいていない本音": ["Not seen yet", "還沒偷看到的真心話"],
  "お話の中で「本音をのぞく」が光ったら、押してみて。心の声が聞こえます。1話につき、新しい本音は3つまで。一度見た本音は、何回でも見られます。": [
    "When “Peek inside” lights up in a story, press it to hear what she's really thinking. You can uncover three new ones per playthrough. Ones you've already seen can be viewed as often as you like.",
    "故事中「偷看真心話」亮起時，按下去就能聽到她的心聲。每看一次故事，最多可以發現3句新的真心話。看過的可以重複看。",
  ],
  "空中で長おしして、着地の瞬間に指をはなすと「ピタッ」。点が入って、少し速くなります。足もとの輪が重なったときが、合図。いつも3つ、挑戦が出ています。コースは6つ。":
    [
      "Hold in the air and let go the moment you land for a Perfect: you get points and a burst of speed. Let go when the rings on the snow line up. There are always three challenges to try, and six runs to choose from.",
      "在空中長按，落地瞬間放開，就是「完美落地」。可以得分，還會稍微加速。雪地上的圓圈重疊時，就是放開的時機。隨時都有3個挑戰，賽道共有6條。",
    ],
  // 記録
  雪山の記録: ["Mountain records", "雪山紀錄"],
  "スノーボード　ベスト 5": ["Snowboard: top 5", "單板滑雪　前5名"],
  順位: ["Rank", "名次"],
  プレイ日: ["Date", "日期"],
  ランク: ["Grade", "評價"],
  スコア: ["Score", "分數"],
  "@位": ["@", "第@名"],
  "まだ記録がありません。<br>星を集めてゲレンデを滑ろう！": ["No records yet.<br>Hit the slopes and collect some stars!", "還沒有紀錄。<br>去雪場收集星星吧！"],
  スノーボードで遊ぶ: ["Play the snowboard game", "玩單板滑雪"],
  // 遊び方
  ストーリー: ["Story", "故事"],
  "やつもりんと過ごす雪山の一日。お話は5つあって、始めるたびにランダムで変わります。画面を押すと、セリフが進みます。返事を選ぶと、その場で反応が返ってきます。やつもりんの話を覚えていると、いいことがあるかも。結末は、それぞれ3つ。途中でやめても、その場面の最初から続けられます。":
    [
      "A day in the snow with Yatsumorin. There are five stories, and a random one starts each time. Tap the screen to move the conversation along, and choose your replies to see how she reacts. Good things may happen if you remember what she says. Each story has three endings. If you stop partway, you can pick up again from the start of that scene.",
      "和 Yatsumorin 一起度過的雪山一天。故事共有5個，每次開始都會隨機出現。點一下畫面，對話就會前進。選擇回答後，她會馬上有反應。記住她說的話，也許會有好事發生。每個故事各有3種結局。中途離開的話，可以從那個場景的開頭繼續。",
    ],
  "お話を最後まで見ると、スマホの壁紙が1枚もらえます。5つ全部見ると、特別な1枚。スノーボードのメダルを3つ集めると、ホーム画面用の1枚がもらえます。冒険モードでは、3枚もらえます。":
    [
      "Finish a story to get a phone wallpaper. See all five for a special one, and collect all three snowboard medals for a home-screen wallpaper. There are three more in Adventure mode.",
      "把故事看完，就能得到一張手機桌布。5個全部看完，會有特別的一張。集滿3個單板滑雪獎章，還能得到主畫面用的桌布。冒險模式還有3張。",
    ],
  "山頂から温泉街まで、1分ちょっとで滑りおりるゲーム。画面をタップ、またはスペースキーでジャンプ。空中でもう一度押すと2段ジャンプ、長く押すとくるっと回ります。岩や丸太はよけて、モンスターは上からふんづけよう。「8」のメダルを8つ集めると、フィーバー。ハートが3つなくなると終わりです。":
    [
      "Ride from the summit to the onsen town in a little over a minute. Tap the screen or press Space to jump. Press again in mid-air for a double jump, or hold to flip. Dodge the rocks and logs, and stomp the monsters from above. Collect eight “8” medals to start FEVER. The run ends when you lose all three hearts.",
      "從山頂滑到溫泉街，1分多鐘的遊戲。點一下畫面或按空白鍵跳躍。在空中再按一次可以二段跳，長按就會翻轉。避開岩石和圓木，從上方踩扁怪物吧。集滿8個「8」獎章，就會進入 FEVER。3顆愛心都沒了就結束。",
    ],
  "アイテム：ヘルメット（1回守ってくれる）、ゴーグル（点が2倍）、ワックス（スピードアップ。ぶつかっても平気）、じしゃく（星が集まる）、ココア（ハートが1つ回復）。":
    [
      "Items: helmet (protects you once), goggles (double points), wax (speed up and smash through), magnet (stars come to you) and cocoa (restores one heart).",
      "道具：安全帽（保護你一次）、護目鏡（分數變2倍）、滑雪蠟（加速，撞到也沒關係）、磁鐵（星星會飛過來）、熱可可（恢復1顆愛心）。",
    ],
  アルバムと記録: ["Album and records", "相簿與紀錄"],
  "見つけた絵とベスト5のスコアは、このブラウザーに自動で保存されます。": [
    "The pictures you find and your top five scores are saved automatically in this browser.",
    "找到的圖片和前5名的分數，會自動儲存在這個瀏覽器。",
  ],
  // 会話の画面
  やつもりん: ["Yatsumorin", "Yatsumorin"],
  絆: ["Bond", "羈絆"],
  // 2 ブーツ
  トントン: ["Tap, tap", "叩叩"],
  // 7 お手本
  "ほら、こうやって――": ["See? Like this—", "看，像這樣——"],
  "ぼふっ！": ["POOF!", "噗！"],
  // 結末
  "次、流れるよ。\n見えたら、どこでもいいから押して。": ["Another one's coming.\nWhen you see it, tap anywhere.", "下一顆要來了。\n看到的時候，按哪裡都可以。"],
  "いま！": ["Now!", "就是現在！"],
  "まだ、まだ。\n……空、見てて。": ["Not yet.\n…Keep watching the sky.", "還沒，還沒。\n……看著天空。"],
  "今日、仲よくなれた返事": ["Answers that brought you closer", "今天拉近距離的回答"],
  "次は、見つかるかも。": ["Maybe next time.", "下次也許會找到。"],
  "やつもりんの話を、ちゃんと覚えていてくれました。": ["You really did remember what Yatsumorin told you.", "Yatsumorin 說的話，你都好好記住了。"],
  "ヒント：やつもりんの話を覚えていると、結末が変わります。": [
    "Hint: remember what Yatsumorin says, and the ending changes.",
    "提示：記住 Yatsumorin 說的話，結局就會改變。",
  ],
  アルバムを見る: ["View album", "看相簿"],
  // スノーボード
  "スノーボードコース。画面タップかスペースでジャンプ": ["Snowboard course. Tap the screen or press Space to jump", "單板滑雪賽道。點畫面或按空白鍵跳躍"],
  一時停止: ["Pause", "暫停"],
  // 5つの話
  今日のお話: ["Today's story", "今天的故事"],
  ちがうお話を見る: ["See another story", "看別的故事"],
  "もう一度、最初から": ["Replay this story", "從頭再看一次"],
  "お話　@ / 5": ["Stories  @ / 5", "故事　@ / 5"],
  "このお話の結末　@ / 3": ["Endings in this story  @ / 3", "這個故事的結局　@ / 3"],
  もう一度見る: ["Replay", "再看一次"],
  まだ見ていないお話: ["A story you haven't seen", "還沒看過的故事"],
  "ストーリーを始めると、ランダムで出てきます。": ["Start the story to see one at random.", "開始故事後，會隨機出現。"],
  // ごほうび
  ごほうび: ["Rewards", "獎勵"],
  ごほうびの壁紙: ["Reward wallpapers", "獎勵桌布"],
  ごほうびの壁紙をもらう: ["Get your wallpaper", "領取獎勵桌布"],
  ごほうびの壁紙を見る: ["View wallpaper", "看獎勵桌布"],
  "5つ全部見た、特別なごほうび": ["All five seen: a special reward", "5個全看完的特別獎勵"],
  このお話の壁紙を見る: ["View this story's wallpaper", "看這個故事的桌布"],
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
const glue = (s) => (LANG === "en" ? s.replace(/…(?=[\w])/g, "…\u2060") : s); // 「…」のあとで改行しない
const T = (s) => glue(LANG === "ja" ? s : (TX[s]?.[LANG === "en" ? 0 : 1] ?? s));
// 日英繁を、ならべて書いた文
const L = (ja, en, zh) => glue(LANG === "en" ? en : LANG === "zh" ? zh : ja);
const STORIES = YATSUMORI_STORIES(L);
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
// 電波が悪いと、絵の読み込みはよく失敗する。画像マーク（こわれた絵のしるし）は出さずに、少し待って読み直す。
// iPhone では、同じ名前のまま読み直すと失敗したままになることがあるので、うしろに番号（?r=1）を付けて読む
const WAIT = [700, 1500, 3000, 5000, 8000, 12000, 20000];
const retry = (url) => {
  const [, base, n] = url.match(/^(.*?)(?:[?&]r=(\d+))?$/);
  if (!redo[base] || redo[base] === url) redo[base] = base + (base.includes("?") ? "&" : "?") + "r=" + (+(n || 0) + 1);
  return redo[base];
};
const again = (im) => {
  const n = +(im.dataset.miss || 0),
    src = im.src;
  im.style.visibility = "hidden";
  if (n >= WAIT.length || im.dataset.wait === src) return;
  im.dataset.miss = n + 1;
  im.dataset.wait = src;
  setTimeout(() => {
    if (im.dataset.wait === src) delete im.dataset.wait;
    if (im.src === src) im.src = retry(src);
  }, WAIT[n]);
};
document.addEventListener("error", (e) => e.target instanceof HTMLImageElement && again(e.target), true);
// load は window まで届かないので、document で受ける
document.addEventListener(
  "load",
  (e) => {
    if (!e.target.dataset?.miss) return;
    e.target.style.visibility = "";
    delete e.target.dataset.miss;
  },
  true,
);
for (const im of document.images) if (im.complete && im.getAttribute("src") && !im.naturalWidth) again(im);
// 絵を先に読んでおく。8秒たっても読めないときは、待たずに進む
const loading = {};
const load = (k) =>
  (loading[k] ??= new Promise((ok) => {
    const go = (n) => {
      const i = new Image();
      i.onload = ok;
      i.onerror = () => {
        if (n < WAIT.length) return setTimeout(() => (retry(i.src), go(n + 1)), WAIT[n]);
        delete loading[k]; // つぎに使うときに、また読む
        ok();
      };
      i.src = art(k);
    };
    go(0);
    setTimeout(ok, 8000);
  }));
addEventListener("load", async () => {
  if (navigator.connection?.saveData) return;
  // つぎに始まる話の絵から、順に読んでおく
  const s = storyOf(memory.save?.id || upNext());
  await load("c_" + s.chibi);
  for (const x of [...s.scenes.slice(memory.save?.part || 0), ...s.finales]) for (const k of keysOf(x)) await load(k);
  for (const k of ["riders", "legs"]) await load(k);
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
  eye: '<path d="M2 12q10-14 20 0-10 14-20 0Z"/><circle cx="12" cy="12" r="3.200" fill="currentColor"/>',
  sword: '<path d="M20 3v4L9 18l-3-3L17 4Zm-15 11 5 5m-3-2-4 4"/>',
  check: '<path stroke-width="4" d="m4 13 5 5L20 6"/>',
  kokeshi: '<path fill="currentColor" d="M8 11h8l2 11H6Z"/><circle cx="12" cy="7" r="5" fill="currentColor"/>',
  heart: '<path fill="currentColor" d="M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12Z"/>',
  star: '<path fill="currentColor" d="m12 2 3 6.5 7 1-5 5 1 7-6-3.5L6 21l1-7-5-5 7-1Z"/>',
  gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M2 9h20v4H2ZM12 9v12M12 9C8 9 6 7 7 4.500 8 2.500 12 4 12 9ZM12 9c4 0 6-2 5-4.500-1-2-5-.5-5 4.500"/>',
  again: '<path d="M4 12a8 8 0 1 0 2.500-5.800L3 9M3 3v6h6"/>',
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
// runs＝スノーボードの記録 [点, 日付, ランク]、dash＝スノーボードのメダルと案内の表示ずみ、
// honne＝のぞいた本音 {話: [番号]}、clear＝見た結末 {話: [0,1,2]}、bag＝これから出る話の順番、last＝最後に出た話、got＝ひらいた壁紙
let memory = { pictures: [], runs: [], dash: {}, clear: {}, bag: [], last: "", got: [], honne: {}, save: null };
try {
  Object.assign(memory, JSON.parse(localStorage.getItem("snowDays1")));
} catch {}
// こわれた記録があっても、止まらないように
for (const k of ["pictures", "runs", "bag", "got"]) if (!Array.isArray(memory[k])) memory[k] = [];
for (const k of ["dash", "clear", "honne"]) if (typeof memory[k] !== "object" || !memory[k]) memory[k] = {};
if (memory.ends?.length) memory.clear.first = [...new Set([...(memory.clear.first || []), ...memory.ends])]; // 話が1つだったころの記録
delete memory.ends;
if (memory.save?.v === 2) memory.save = { ...memory.save, v: 3, id: "first", vars: {} };
if (memory.save?.v !== 3 || !STORIES.some((s) => s.id === memory.save.id)) memory.save = null;
function persist() {
  try {
    localStorage.setItem("snowDays1", JSON.stringify(memory));
  } catch {
    toast(T("このブラウザーでは保存できません"));
  }
}
function unlock(k) {
  if (!k || memory.pictures.includes(k)) return false;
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
const SE = {
  bell() {
    fx(1760, 1740, 0.5);
    setTimeout(() => fx(2637, 2620, 0.7), 90);
  },
  up() {
    [784, 988, 1319].forEach((f, i) => setTimeout(() => fx(f, f * 1.01, 0.32), i * 80));
  },
  down() {
    fx(420, 48, 0.7);
  },
  pop() {
    fx(420, 980, 0.14);
  },
  soft() {
    fx(190, 90, 0.14);
  },
};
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
// スマホで、絵の左右どこを見せるか（0＝左はし、100＝右はし）
const FOCUS = {
  night: 34,
  lodge: 59,
  cover: 78,
  ride: 58,
  sunset: 51,
  rental: 80,
  kv: 70,
  dusk: 71,
  gear: 62,
  lodge_storm: 59,
  lodge_dark: 59,
  lodge_lamp: 59,
  rental_storm: 80,
  kokeshi: 22,
  onsen: 40,
  cover_f: 78,
  cover_n: 78,
  sunset_f: 51,
  sunset_n: 51,
  lodge_n: 59,
  lodge_f: 59,
  rental_n: 80,
  night_f: 34,
  kv_f: 70,
};
const INDOOR = ["lodge", "rental", "gear", "lodge_storm", "rental_storm", "lodge_dark", "lodge_lamp", "stove", "slope", "kokeshi"];
let zooms = [];
// k＝絵、front＝手前の人物、cg＝見せ場のたて長の絵（横長の画面では右に大きく出し、左に会話を出す）
// zoom＝[横%, たて%, 倍率]：その場所に寄る
function scene(k, { front = FRONT[k], focus, cg = false, zoom } = {}) {
  const img = $("scene"),
    path = art(k),
    story = view === "story",
    old = img.getAttribute("src"),
    was = $("world").classList.contains("cg");
  if (old && old !== path && story && !calm && !cg && !was) {
    const g = img.cloneNode();
    g.id = "";
    g.className = "ghost";
    $("world").insertBefore(g, $("rope"));
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480 }).onfinish = () => g.remove();
  }
  if (old !== path) img.src = path;
  $("world").classList.toggle("cg", cg);
  $("world").dataset.cg = cg ? k : "";
  $("world").dataset.pic = k;
  const f = story && (cg ? k : front),
    at = (focus ?? FOCUS[front] ?? FOCUS[k] ?? 50) + "%";
  for (const n of [img, $("front"), $("mid"), $("rope")]) {
    n.style.setProperty("--focus", n === $("front") ? (FOCUS[front] ?? FOCUS[k] ?? 50) + "%" : at);
    n.style.objectPosition = story && !cg ? "var(--focus) 36%" : "";
  }
  const fresh = $("front").hidden || $("front").getAttribute("src") !== (f && art(f));
  $("front").hidden = !f;
  if (f) $("front").src = art(f);
  if (f && fresh && story && !calm && !FRONT[k] && !cg) $("front").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
  $("snow").hidden = INDOOR.includes(k) || cg || view === "dash";
  zooms.forEach((a) => a.cancel());
  zooms = [];
  img.style.transformOrigin = zoom ? zoom[0] + "% " + zoom[1] + "%" : "";
  img.style.scale = zoom?.[2] || "";
  $("front").style.transformOrigin = "";
  if (story && !calm && !cg)
    zooms = [img, $("front"), $("mid"), $("rope")].map((n) =>
      n.animate([{ transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 9000, easing: "ease-out" }),
    );
  if (!$("rope").hidden) rope(true);
}
// ロープウェイ：前に重ねる人物と、ゴンドラの絵が、全部読めてから出す
// （人物の前を通ったり、画像マークのまま動いたりしないように）
let roping = 0;
function rope(on) {
  const r = $("rope"),
    id = ++roping;
  r.hidden = true;
  if (!on) return;
  const check = (late) => {
    if (id !== roping) return;
    const need = [...r.querySelectorAll("img"), $("scene")];
    if (!$("front").hidden) need.push($("front"));
    if (!$("stand").hidden) need.push($("stand").querySelector("img"));
    if (need.some((i) => !i.complete || !i.naturalWidth)) return setTimeout(check, 200, true);
    r.hidden = false;
    if (late) r.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
  };
  check();
}
let view = "home",
  q = 0;
// ロゴは、読めてから見せる（data-miss が付いた絵は、読めたときに出てくる）
$("logo").dataset.miss = 0;
$("logo").style.visibility = "hidden";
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
  $("startLabel").textContent = memory.save ? T("ストーリーのつづき") : T("ストーリーを始める");
  if (v !== "story") scene(v === "home" ? "kv" : "mountain");
  if (v === "home") window.giftDot?.();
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
  promise: [
    L("小指の約束", "Pinky promise", "打勾勾"),
    L("「はじめての雪山」で、話を覚えておく", "Remember what she says in “First Day on the Snow”", "在「第一次的雪山」記住她說的話"),
    "cg_promise",
  ],
  found: [L("見つけた「8」", "Found the 8!", "找到「8」了"), L("「8をさがせ」を最後まで見る", "Finish “Where's My 8?”", "看完「尋找「8」」"), "cg_found"],
  storm: [L("ストーブの部屋で", "By the wood stove", "在暖爐房"), L("「ふぶきの日」を最後まで見る", "Finish “Snowed In”", "看完「暴風雪的日子」"), "cg_storm"],
  lodge_lamp: [
    L("停電の日", "The blackout", "停電那天"),
    L("「ふぶきの日」でランタンをさがす", "Find the lantern in “Snowed In”", "在「暴風雪的日子」找到提燈"),
  ],
  moko: [
    L("いちばん小さい樹氷", "The littlest snow monster", "最小的樹冰"),
    L("「樹氷のひみつ」で名前をつける", "Name it in “The Snow Monsters' Secret”", "在「樹冰的祕密」取名字"),
    "moko_scarf",
  ],
  hush: [
    L("夜明けのひみつ", "A secret at dawn", "黎明的祕密"),
    L("「樹氷のひみつ」で、話を覚えておく", "Remember what she says in “The Snow Monsters' Secret”", "在「樹冰的祕密」記住她說的話"),
    "cg_hush",
  ],
  kokeshi: [L("そっくりなこけし", "A familiar kokeshi", "很像的木芥子"), L("「夜の温泉街」を見る", "See “Onsen Town at Night”", "看「夜晚的溫泉街」")],
  town: [
    L("雪のふる温泉街", "Snow over the onsen town", "下雪的溫泉街"),
    L("「夜の温泉街」を見る", "See “Onsen Town at Night”", "看「夜晚的溫泉街」"),
    "onsen",
    "night_f",
  ],
  half: [
    L("半分、あげる", "You can have half", "分你一半"),
    L("「夜の温泉街」で、話を覚えておく", "Remember what she says in “Onsen Town at Night”", "在「夜晚的溫泉街」記住她說的話"),
    "cg_half",
  ],
  sunset: ["マシュマロ、三つ", "好きなココアを覚えておく"],
  night: ["流れ星の約束", "話をちゃんと覚えておく"],
  snowman: ["友だちと雪だるま", "スノーボードでゴールする"],
  hanami: ["一目千本桜でお花見", "スノーボードでAランク"],
  tanabata: ["仙台七夕まつり", "スノーボードでSランク"],
});
const modal = $("modal");
// cls＝見た目の種類、back＝×を押したときに戻る先
function popup(title, html, cls = "", back = "close") {
  if (view === "dash") pauseRun();
  modal.className = cls;
  $("inside").innerHTML =
    '<div class="mhead"><h2 id="mTitle">' +
    title +
    '</h2><button class="circle" aria-label="' +
    T("閉じる") +
    '" data-action="' +
    back +
    '">' +
    icon("close") +
    "</button></div>" +
    html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
// ごほうびの壁紙と同じ絵は、その話を最後まで見た人だけが、アルバムで見られる（途中でやめた人には、まだ見せない）
const AFTER = { promise: "first", found: "eight", storm: "storm", hush: "juhyo", half: "onsen" };
const inAlbum = (k) => memory.pictures.includes(k) && (!AFTER[k] || !!memory.clear[AFTER[k]]?.length);
// アルバムの絵。人物を重ねる絵もある
const shot = (k) => {
  const [name, , file = k, front] = photos[k],
    im = (f, c) => '<img class="' + c + '" src="' + art(f) + '" alt="' + (c ? "" : name) + '">';
  return '<span class="shot' + (file.startsWith("cg_") ? " tall" : "") + '">' + im(file, "") + (front ? im(front, "over") : "") + "</span>";
};
function album() {
  popup(
    T("アルバム") + "　" + Object.keys(photos).filter(inAlbum).length + " / " + Object.keys(photos).length,
    '<div class="cards">' +
      Object.entries(photos)
        .map(([k, [name, hint]]) =>
          inAlbum(k)
            ? '<button class="card" data-action="photo" data-key="' + k + '">' + shot(k) + name + "</button>"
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
      (memory.runs.length
        ? "<table><tr><th>" +
          T("順位") +
          "</th><th>" +
          T("プレイ日") +
          "</th><th>" +
          T("ランク") +
          "</th><th>" +
          T("スコア") +
          "</th></tr>" +
          memory.runs
            .map(
              ([score, date, rank], i) =>
                "<tr><td>" +
                T("@位").replace("@", i + 1) +
                "</td><td>" +
                date +
                "</td><td><b>" +
                rank +
                "</b></td><td><strong>" +
                score.toLocaleString("en-US") +
                "</strong> pt</td></tr>",
            )
            .join("") +
          "</table>"
        : '<div class="none"><img src="' + art("c_ride") + '" alt=""><p>' + T("まだ記録がありません。<br>星を集めてゲレンデを滑ろう！") + "</p></div>") +
      '<button class="cta" data-action="dash">' +
      T("スノーボードで遊ぶ") +
      "</button><h3>" +
      T("お話　@ / 5").replace("@", seen()) +
      '</h3><ul class="tales">' +
      STORIES.map((s) => {
        const e = memory.clear[s.id];
        return e?.length
          ? "<li><b>" +
              s.title +
              "</b><span>" +
              s.endings.map((n, i) => (e.includes(i) ? "<i>" + n + "</i>" : "<u>？？？</u>")).join("") +
              "</span><em>" +
              T("本音　@").replace("@", peeked(s).length + " / " + honneOf(s).length) +
              '</em><button class="choice" data-action="replay" data-key="' +
              s.id +
              '">' +
              icon("again") +
              T("もう一度見る") +
              "</button></li>"
          : '<li class="yet"><b>' + icon("lock") + T("まだ見ていないお話") + "</b></li>";
      }).join("") +
      "</ul><p>" +
      T("ストーリーを始めると、ランダムで出てきます。") +
      '</p><button class="cta honne" data-action="honne">' +
      icon("eye") +
      T("やつもりんの本音ノート") +
      "</button>",
  );
}
// のぞいた本音を、読み返す
function honneNote() {
  popup(
    T("やつもりんの本音ノート"),
    "<p>" +
      T("お話の中で「本音をのぞく」が光ったら、押してみて。心の声が聞こえます。1話につき、新しい本音は3つまで。一度見た本音は、何回でも見られます。") +
      "</p>" +
      STORIES.map((s) => {
        const all = honneOf(s),
          got = peeked(s);
        return (
          "<h3>" +
          (memory.clear[s.id]?.length || got.length ? s.title : "？？？") +
          "　" +
          got.length +
          " / " +
          all.length +
          '</h3><ul class="note">' +
          all
            .map(([said, inner], i) => (got.includes(i) ? "<li><span>" + flat(said) + "</span><b>" + icon("heart") + flat(inner) + "</b></li>" : ""))
            .join("") +
          (got.length < all.length ? '<li class="yet">' + icon("lock") + T("まだ、のぞいていない本音") + " × " + (all.length - got.length) + "</li>" : "") +
          "</ul>"
        );
      }).join(""),
    "note",
    "scores",
  );
}
function help() {
  const sec = (h, p) => "<h3>" + T(h) + "</h3><p>" + T(p) + "</p>";
  popup(
    T("遊び方"),
    (view === "dash" && window.openQuest
      ? sec(
          L("冒険のコツと雪山だより", "Adventure & postcards", "冒險與雪山明信片"),
          L(
            "画面下の絵を選んで「出発」。左タップかスペースでジャンプ、右タップかXで雪玉。必殺技がたまったら、ボタンかCで発動！　ボス戦では画面上の合図が黄色になったら反撃のチャンス。各面の★の目標を達成してゴールすると「雪山だより」が届きます。出発の横から何度でも読めます。",
            "Choose a picture and press Go. Jump with a left tap or Space. Throw with a right tap or X. When charged, use the special button or C. Watch for the yellow boss cue. Meet the star goal and finish the stage for a postcard. Read it again next to Go.",
            "選擇下方圖片並出發。左側或空白鍵跳躍，右側或X丟雪球。集滿後按必殺技或C。頭目戰的黃色提示是反擊機會。達成星星目標並過關可取得明信片，從出發旁可再次閱讀。",
          ),
        )
      : "") +
      sec(
        "ストーリー",
        "やつもりんと過ごす雪山の一日。お話は5つあって、始めるたびにランダムで変わります。画面を押すと、セリフが進みます。返事を選ぶと、その場で反応が返ってきます。やつもりんの話を覚えていると、いいことがあるかも。結末は、それぞれ3つ。途中でやめても、その場面の最初から続けられます。",
      ) +
      sec(
        "本音をのぞく",
        "お話の中で「本音をのぞく」が光ったら、押してみて。心の声が聞こえます。1話につき、新しい本音は3つまで。一度見た本音は、何回でも見られます。",
      ) +
      sec(
        "ごほうびの壁紙",
        "お話を最後まで見ると、スマホの壁紙が1枚もらえます。5つ全部見ると、特別な1枚。スノーボードのメダルを3つ集めると、ホーム画面用の1枚がもらえます。冒険モードでは、3枚もらえます。",
      ) +
      sec(
        "スノボモード",
        "山頂から温泉街まで、1分ちょっとで滑りおりるゲーム。画面をタップ、またはスペースキーでジャンプ。空中でもう一度押すと2段ジャンプ、長く押すとくるっと回ります。岩や丸太はよけて、モンスターは上からふんづけよう。「8」のメダルを8つ集めると、フィーバー。ハートが3つなくなると終わりです。",
      ) +
      "<p>" +
      T(
        "アイテム：ヘルメット（1回守ってくれる）、ゴーグル（点が2倍）、ワックス（スピードアップ。ぶつかっても平気）、じしゃく（星が集まる）、ココア（ハートが1つ回復）。",
      ) +
      "</p><p>" +
      T(
        "長く押すほど、高く跳べます。スピードが出ていると、もっと高く。技もふやそう。いちばん高い所でもう一度押すと「ふわり」とさらに高く。2段ジャンプのあとにもう一度押すと、急降下して岩もこわせます。右クリック（Xキー、スマホは右下のボタン）は、地面で長おししてはなすと大ジャンプ、空中で長おしするとグラブ。グラブは、着地の前にはなしてね。",
      ) +
      "</p><p>" +
      T(
        "空中で長おしして、着地の瞬間に指をはなすと「ピタッ」。点が入って、少し速くなります。足もとの輪が重なったときが、合図。いつも3つ、挑戦が出ています。コースは6つ。",
      ) +
      "</p>" +
      sec(
        "冒険モード",
        "嵐で飛んでいった「8」の灯りを、集めて帰ってくるモード。滑りながら、雪玉で敵をたおして進みます。スマホは、画面の左がジャンプ、右が雪玉。パソコンは、クリックかスペースでジャンプ、Xキーか右クリックで雪玉。雪玉は6発までで、滑っていると少しずつもどります。長おししてはなすと、大玉（3発ぶん）。敵は、上からふんづけてもOK。敵をたおすか「8」のメダルを取ると、必殺技がたまります。雪玉の投げ方と必殺技は、ウェアで変わります。ステージは8つ。地図で「前のステージ」をえらぶと、もう8コース遊べます。ボスは、丸い的に雪玉を当てて氷をわり、合図に合わせて技を1回きめると勝ち。はずしても、雪玉を当てれば勝てます。かくしこけしは、各ステージに1つ。ハートの数は、地図でえらべます。負けても、旗からやり直せます。",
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
// ── 物語 ──
const storyOf = (id) => STORIES.find((s) => s.id === id) || STORIES[0];
const seen = () => STORIES.filter((s) => memory.clear[s.id]?.length).length;
let story = STORIES[0], // いまの話
  vars = {}, // 返事や遊びで決まったこと（樹氷の名前など）
  part = 0,
  bond = 0,
  picks = [],
  typing = 0,
  queue = [],
  after = null,
  typed = "",
  tapGame = null,
  run = 0,
  stopTap = null;
// 本音：話ごとに [元のセリフ, 本音] を集めておく。番号は、出てくる順
const honneOf = (s) =>
  (s.honne ??= (() => {
    const o = new Map();
    const walk = (x) => {
      if (Array.isArray(x)) {
        if (typeof x[0] === "string" && x[1]?.in) o.has(x[1].in) || o.set(x[1].in, x[0]);
        else x.forEach(walk);
      } else if (x && typeof x === "object") Object.values(x).forEach(walk);
    };
    walk([s.scenes, s.finales]);
    return [...o].map(([i, t]) => [t, i]);
  })());
const peeked = (s) => (Array.isArray(memory.honne[s.id]) ? memory.honne[s.id] : []);
const flat = (t) => t.replace(/\{\w+\}/g, "……").replace(/\n/g, LANG === "en" ? " " : "");
const PEEK = 3; // 1話で、新しくのぞける数
let inner = null; // いまのセリフの本音
$("stand").insertAdjacentHTML("afterend", '<img id="heartArt" alt="" aria-hidden="true" hidden>');
const PLAY = {}; // 話の中の小さなゲーム（中身は yatsumorin-play.js）
// つぎに出る話。全部出るまで、同じ話は出ない
function upNext() {
  memory.bag = (memory.bag || []).filter((id) => STORIES.some((s) => s.id === id));
  if (!memory.bag.length) {
    const b = STORIES.map((s) => s.id);
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    if (b[0] === memory.last) b.push(b.shift());
    memory.bag = b;
  }
  return memory.bag[0];
}
const nextBtn = () => document.querySelector(".next"),
  row = () => document.querySelector(".choices"),
  val = (x) => (typeof x === "function" ? x(vars) : x || []),
  fill = (t) => t.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
// 途中でタイトルに戻ったとき、前の場面の続きが動かないようにする
const later = (f, ms) => {
  const id = run;
  setTimeout(() => {
    if (id === run) f();
  }, ms);
};
// id がないときは、続き。続きもないときは、ランダム
function playStory(id) {
  const s = id ? null : memory.save;
  story = storyOf(s?.id || id || upNext());
  memory.bag = (memory.bag || []).filter((x) => x !== story.id);
  memory.last = story.id;
  part = s?.part || 0;
  bond = s?.bond || 0;
  picks = (s?.picks || []).slice();
  vars = { ...s?.vars };
  $("story").innerHTML = "";
  show("story");
  openScene(!s?.part);
}
const hearts = () =>
  "<i>" +
  icon("heart") +
  "</i><span>" +
  T("絆") +
  '</span> <progress max="' +
  story.scenes.length +
  '" value="' +
  bond +
  '"></progress><b>' +
  bond +
  " / " +
  story.scenes.length +
  "</b>";
function openScene(first = false) {
  const { scenes, finales } = story,
    done = part >= scenes.length,
    kind = bond >= scenes.length - 1 ? 2 : bond >= scenes.length / 2 ? 1 : 0,
    s = done ? finales[kind] : scenes[part];
  memory.save = done ? null : { v: 3, id: story.id, part, bond, picks: picks.slice(), vars };
  let fresh = false;
  if (done) {
    const c = (memory.clear[story.id] ??= []);
    fresh = !c.length;
    if (!c.includes(kind)) c.push(kind);
  }
  unlock(s.album || s.pic);
  persist();
  wipe(
    s,
    () => {
      $("mid").hidden = true;
      if (s.tap === "star") {
        $("mid").src = art("night_m");
        $("mid").hidden = false;
      }
      clearPlay();
      waiting = null;
      $("world").classList.remove("fin");
      $("tumble").hidden = true;
      stage({ front: undefined, stand: 0, cut: 0, rope: 0, fx: "", ...s, pic: s.cg ? undefined : s.pic }, true);
      $("location").innerHTML = "<b>" + s.time + "</b> <span>" + s.place + "</span>";
      $("location").style.visibility = "";
      $("story").className = "";
      $("story").innerHTML =
        '<div class="paper"><div class="speaker"><div class="tag"><i>' +
        icon("spark") +
        '</i><span id="who">' +
        T("やつもりん") +
        '</span></div><div class="bond">' +
        hearts() +
        '</div></div><button class="peek" hidden></button><p id="words" aria-live="polite"></p><div class="choices"></div><button class="next" data-next aria-label="' +
        T("つぎへ") +
        '">' +
        T("つぎへ") +
        "<i></i></button></div>" +
        (done
          ? ""
          : '<ol class="steps" aria-label="' +
            (part + 1) +
            " / " +
            scenes.length +
            '">' +
            scenes.map((_, i) => '<li class="' + (i < part ? "ok" : i === part ? "now" : "") + '"></li>').join("") +
            "</ol>");
      if (s.track) PLAY.track?.();
      const finish = () => (done ? card(kind, s, fresh) : choose(s)),
        rest = () => speak(val(s.more), finish);
      speak(s.say, () =>
        s.tap === "star" ? catchStar((ok) => speak(ok ? s.more : s.miss, finish)) : s.fall ? fall(rest) : PLAY[s.tap] ? PLAY[s.tap](rest, s) : rest(),
      );
      // つぎの場面の絵を、いまのうちに読んでおく
      if (!done) keysOf(scenes[part + 1] || {}).forEach(load);
    },
    first && story.title,
  );
}
/* ── 立ち絵の表情 ──
   face.webp は、顔だけの部品を縦に8つ並べた絵（照れ・おどろき・ジト目・笑顔・まばたき・開いた口・笑った口・閉じた口）。
   立ち絵の顔の上に重ねるので、体の絵は1枚ですむ。_d＝夕方、_n＝夜、_w＝ストーブの部屋 の明るさ。
   セリフの face： tere＝照れ、wow＝おどろき、sad＝ジト目・しょんぼり、joy＝笑顔、nico＝にっこり。書かなければ、いつもの顔。
   セリフの near： 1 にすると、その間だけ背景をぼかして、顔に寄る（人物が描きこまれた絵でも使える） */
const TONE = { togatta: "_d", togatta_n: "_n", dusk: "_d", sunset: "_d", night: "_n", onsen: "_n", kokeshi: "_n", stove: "_w", lodge_lamp: "_w" };
const MARK = {
  wow: '<path d="M15 5h10l-2 20h-6ZM20 30a4.200 4.200 0 1 1 0 8.400 4.200 4.200 0 0 1 0-8.400Z"/>',
  joy: '<path d="M14 9 33 5v22a6 5 0 1 1-4-4.700V13l-11 2.300V31a6 5 0 1 1-4-4.700Z"/>',
  tere: '<path d="M8 27 15 9M18 30l7-18M28 27l7-18" class="s"/>',
  sad: '<path d="M8 20a3.600 3.600 0 1 0 .1 0ZM20 20a3.600 3.600 0 1 0 .1 0ZM32 20a3.600 3.600 0 1 0 .1 0Z"/>',
};
MARK.nico = MARK.joy;
let standing = false; // この場面に、立ち絵が出ているか
function girl(n, face, tone, fresh) {
  const img = n.querySelector("img"),
    src = art("stand" + tone);
  if (img.getAttribute("src") !== src) {
    img.src = src;
    n.querySelectorAll("i").forEach((i) => (i.style.backgroundImage = "url(" + art("face" + tone) + ")"));
  }
  if ((n.dataset.face || "") === face) return;
  n.dataset.face = face;
  n.querySelector("b")?.remove();
  if (!face || calm || fresh || !n.offsetHeight) return;
  // 気持ちのマークと、小さな動き
  n.insertAdjacentHTML("beforeend", '<b class="mark ' + face + '"><svg viewBox="0 0 40 44">' + MARK[face] + "</svg></b>");
  const y = { wow: [0, -2.6, 0], joy: [0, -1.7, 0, -1, 0], nico: [0, -0.9, 0], tere: [0, 0.5, 0], sad: [0, 1.2, 0.8, 0] }[face];
  n.animate(
    y.map((v) => ({ translate: "0 " + v + "%" })),
    { duration: { wow: 260, joy: 520, nico: 420, tere: 700, sad: 900 }[face], easing: "ease-out" },
  );
}
function mood(c = {}) {
  const w = $("world"),
    n = $("stand"),
    near = !!c.near && !w.classList.contains("cg"),
    tone = TONE[w.dataset.pic] || "",
    face = c.face || "",
    turn = near !== w.classList.contains("near");
  let fresh = false;
  if (turn) {
    w.classList.toggle("near", near);
    if (near && !tapGame) clearPlay("soft"); // 遊び終わった道具が、顔にかからないように
    zooms.forEach((a) => (near ? a.pause() : a.play()));
    n.hidden = !near && !standing;
    if (!n.hidden && !calm)
      n.animate(
        [
          { opacity: near && !standing ? 0 : 1, scale: near ? 0.94 : 1.05 },
          { opacity: 1, scale: 1 },
        ],
        { duration: 260, easing: "cubic-bezier(.2,.9,.3,1)" },
      );
  } else if (standing && n.dataset.on !== "1") {
    // 場面のはじめに、横から入ってくる
    fresh = true;
    if (!calm)
      n.animate(
        [
          { opacity: 0, translate: "46vw 0" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 700, delay: 250, fill: "backwards", easing: "cubic-bezier(.2,.9,.3,1)" },
      );
  }
  n.dataset.on = standing ? "1" : "";
  if (!n.hidden) girl(n, face, tone, fresh);
  if (!$("cutin").hidden && !$("cutin").className) girl($("cutin").firstElementChild, face, "");
}
// 画面をかえる。場面の初めと、セリフごとの指示（{pic, stand, fx…}）の両方で使う
function stage(c, whole = false) {
  const go = () => {
    if (c.cg) {
      if (!whole) clearPlay();
      $("caught").hidden = true;
      scene(c.cg, { cg: true });
    } else if (c.pic) scene(c.pic, { front: "front" in c ? (c.front ?? FRONT[c.pic]) || undefined : FRONT[c.pic], focus: c.focus, zoom: c.zoom });
    else if ("front" in c && !whole) front(c.front);
    if ("stand" in c || c.cg) {
      standing = !!c.stand;
      if (whole) $("stand").dataset.on = "";
      $("stand").hidden = !standing;
    }
    if ("cut" in c || c.cg || c.pic) {
      $("cutin").hidden = !c.cut;
      if (c.cut) {
        $("cutin").className = c.cut === "stand" ? "" : "flat";
        if (c.cut !== "stand") $("cutin").lastElementChild.src = art(c.cut);
      }
    }
    if ("rope" in c || c.cg) rope(!!c.rope);
    mood(c);
  };
  const cut = !whole && !calm && (c.cg || c.wipe || (c.pic && $("world").classList.contains("cg")));
  // 幕のとちゅうで次のセリフに進んでも、順番どおりに切りかわるようにする
  waiting ? waiting.push(go) : cut ? curtain(go) : go();
  if ("fx" in c) effect(c.fx);
  if (c.item) PLAY.item?.(c.item);
  if (c.album) unlock(c.album);
  if (c.se) SE[c.se]?.();
  if (c.shake && !calm)
    $("world").animate([{ translate: "0 0" }, { translate: "-9px 5px" }, { translate: "8px -5px" }, { translate: "-5px 3px" }, { translate: "0 0" }], {
      duration: 340,
    });
}
// 手前の人物だけを、ふわっと出す
function front(k) {
  const f = $("front");
  f.hidden = !k;
  if (!k) return;
  f.src = art(k);
  f.style.setProperty("--focus", (FOCUS[k] ?? 50) + "%");
  f.style.objectPosition = "var(--focus) 36%";
  if (!calm)
    f.animate(
      [
        { opacity: 0, translate: "0 18px" },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 480, easing: "ease-out" },
    );
}
// 見せ場の絵に入るときの幕
let waiting = null;
function curtain(mid) {
  const n = $("curtain");
  waiting = [];
  n.hidden = false;
  n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, fill: "both", easing: "ease-in" });
  later(() => {
    const more = waiting || [];
    waiting = null;
    mid();
    more.forEach((f) => f());
    n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 620, fill: "both", easing: "ease-out" });
    later(() => (n.hidden = true), 620);
  }, 250);
}
// 霧・湯気・きらきら
function effect(k) {
  const n = $("fx");
  n.className = k || "";
  n.innerHTML = !k
    ? ""
    : k === "shine"
      ? Array.from({ length: 34 }, () => {
          const s = 6 + Math.random() * 20;
          return (
            '<i style="left:' +
            Math.random() * 100 +
            "%;top:" +
            Math.random() * 74 +
            "%;width:" +
            s +
            "px;height:" +
            s +
            "px;animation-delay:-" +
            Math.random() * 3 +
            's"></i>'
          );
        }).join("")
      : "<b></b><b></b><b></b>";
}
// 場面の切れ目：斜めの帯が、時刻と場所を見せて通りすぎる
function wipe(s, mid, title) {
  const id = run,
    ready = title ? Promise.all([need(s), load("c_" + story.chibi)]) : need(s);
  if (calm) {
    ready.then(() => {
      if (id === run) mid();
    });
    return;
  }
  const w = $("wipe"),
    ms = title ? 2300 : 1250; // 話の初めは、題名を見せる
  w.className = title ? "title" : "";
  w.style.setProperty("--chibi", title ? "url(" + new URL(art("c_" + story.chibi), document.baseURI) + ")" : "none");
  w.querySelector("b").textContent = title || s.time;
  w.querySelector("span").textContent = title ? T("今日のお話") : s.place;
  w.hidden = false;
  if (!$("story").innerHTML) $("location").style.visibility = "hidden";
  const band = w.animate(
    [
      { transform: "translateX(-118%) skewX(-14deg)", easing: "cubic-bezier(.3,0,.1,1)" },
      { transform: "translateX(0) skewX(-14deg)", offset: title ? 0.2 : 0.36, easing: "linear" },
      { transform: "translateX(0) skewX(-14deg)", offset: title ? 0.8 : 0.66, easing: "cubic-bezier(.8,0,.6,1)" },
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
const keysOf = (s) => {
  const o = new Set([s.pic, s.cg, FRONT[s.pic], s.front, s.stand, s.cut, ...(s.also || [])]);
  if (s.tap === "star") o.add("night_m");
  if (s.fall) o.add("mountain").add("riders").add("legs");
  if (s.tap === "line" || s.track) o.add("riders");
  // セリフや返事でかわる絵
  const at = new Set([s.pic]);
  for (const l of [...(s.say || []), ...(Array.isArray(s.more) ? s.more : [])])
    if (Array.isArray(l)) for (const k of ["pic", "front", "stand", "cg", "cut"]) o.add(l[1][k]);
  for (const a of s.ask || []) o.add(a[3]?.pic);
  // 立ち絵と、顔の部品（場所の明るさに合わせた物）
  if (o.has("stand") || /near"?:/.test(JSON.stringify([s.say, s.more, s.ask]) + s.more)) {
    for (const k of o) if (k in TONE) at.add(k);
    for (const k of at) for (const q of ["stand", "face"]) o.add(q + (TONE[k] || ""));
  }
  return [...o].filter((k) => FILES[k]);
};
const need = (s) => Promise.all(keysOf(s).map(load));
function speak(lines, then) {
  queue = lines.slice();
  after = then;
  nextLine();
}
function nextLine() {
  clearInterval(typing);
  typing = 0;
  unpeek();
  if (!queue.length) {
    const f = after;
    after = null;
    f?.();
    return;
  }
  const one = queue.shift();
  Array.isArray(one) ? stage(one[1]) : waiting ? waiting.push(() => mood()) : mood();
  offer(Array.isArray(one) ? one[1] : {});
  type(fill(Array.isArray(one) ? one[0] : one));
}
// このセリフに本音があれば、「本音をのぞく」を光らせる
let own = {};
function offer(c) {
  const b = document.querySelector(".peek");
  own = c;
  inner = c.in || null;
  if (!b) return;
  b.hidden = !inner;
  if (!inner) return;
  load("in_" + (c.how || "tere"));
  const known = peeked(story).includes(honneOf(story).findIndex(([, t]) => t === inner)),
    left = PEEK - (vars.peek || 0);
  b.disabled = !known && left < 1;
  b.className = "peek" + (known ? " known" : "");
  b.innerHTML =
    icon("eye") +
    "<span>" +
    T("本音をのぞく") +
    "</span>" +
    (known
      ? ""
      : "<i>" +
        icon("heart").repeat(Math.max(0, left)) +
        icon("heart")
          .repeat(PEEK - Math.max(0, left))
          .replace(/<svg/g, '<svg class="off"') +
        "</i>");
  b.onclick = (e) => {
    e.stopPropagation();
    peek();
  };
}
function peek() {
  if (!inner || tapGame || waiting) return;
  const n = honneOf(story).findIndex(([, t]) => t === inner),
    got = (memory.honne[story.id] = peeked(story)),
    t = inner;
  let last = false;
  if (!got.includes(n)) {
    if ((vars.peek || 0) >= PEEK) return;
    vars.peek = (vars.peek || 0) + 1;
    last = vars.peek === PEEK;
    got.push(n);
    persist();
  }
  inner = null;
  document.querySelector(".peek").hidden = true;
  $("world").classList.add("peeking");
  $("who").textContent = T("本音");
  mood({ near: 1, face: own.face === "sad" ? "sad" : "tere" });
  // 本音のときだけの、アップの絵。まだ読めていないときは、いつもの立ち絵のまま
  const im = $("heartArt"),
    pic = "in_" + (own.how || "tere");
  load(pic).then(() => {
    if (!$("world").classList.contains("peeking") || $("world").classList.contains("cg")) return;
    im.src = art(pic);
    im.hidden = false;
    $("world").classList.add("bust");
    if (!calm)
      im.animate(
        [
          { opacity: 0, translate: "0 5%", scale: 0.95 },
          { opacity: 1, translate: "0 0", scale: 1 },
        ],
        { duration: 300, easing: "cubic-bezier(.2,.9,.3,1)" },
      );
  });
  fx(620, 1240, 0.3);
  setTimeout(() => fx(930, 1860, 0.35), 90);
  const o = $("world").getBoundingClientRect(),
    q = document.querySelector(".paper").getBoundingClientRect();
  burst("", q.left - o.left + q.width * 0.5, q.top - o.top, 9, 0, true);
  if (last) queue.unshift([T("……さっきから、\nなに、のぞいてるの。"), { face: "sad", near: 1 }]);
  type((LANG === "en" ? "(" : "（") + fill(t) + (LANG === "en" ? ")" : "）"));
}
function unpeek() {
  const b = document.querySelector(".peek");
  inner = null;
  if (b) b.hidden = true;
  if (!$("world").classList.contains("peeking")) return;
  $("world").classList.remove("peeking", "bust");
  $("heartArt").hidden = true;
  if ($("who")) $("who").textContent = T("やつもりん");
  if (!queue.length) mood(own);
}
function type(text) {
  clearInterval(typing);
  typing = 0;
  typed = text;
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
  const beat = LANG === "en" ? 7 : 3;
  typing = setInterval(
    () => {
      i++;
      w.textContent = typed.slice(0, i);
      talk(!/[\s…。、.,—―！？!?]/.test(typed[i - 1]) && Math.floor(i / beat) % 2 === 0);
      if (i % 3 === 1) fx(520, 560, 0.03);
      if (i >= typed.length) full();
    },
    LANG === "en" ? 16 : 34,
  );
}
const talk = (on) => $("world").classList.toggle("talk", on);
function full() {
  clearInterval(typing);
  typing = 0;
  talk(false);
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
  s.ask.forEach(([text, up, react, then = {}], i) => {
    const b = document.createElement("button");
    b.className = "choice";
    b.textContent = fill(text);
    b.style.animationDelay = i * 0.07 + "s";
    b.onclick = () => {
      if (!r.children.length) return;
      r.innerHTML = "";
      picks.push([part, i]);
      if (up) {
        bond = Math.min(story.scenes.length, bond + up);
        const h = document.querySelector(".bond");
        h.innerHTML = hearts();
        h.classList.remove("up");
        void h.offsetWidth;
        h.classList.add("up");
        heartsUp();
        fx(850, 1450, 0.25);
      }
      if (then.name) vars.name = then.name;
      clearPlay("soft");
      if (then.pic) {
        stage(then);
        unlock(then.pic);
        endTumble();
      }
      // 返事のあいだは、寄ったままにする
      const near = react.some((l) => l[1]?.near === 1);
      speak(near ? react.map((l) => (!Array.isArray(l) ? [l, { near: 1 }] : l[1].pic || l[1].cg ? l : [l[0], { ...l[1], near: 1 }])) : react, () => {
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
PLAY.boots = boots;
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
    '<div class="ch" style="background-image:url(' +
    art("riders") +
    ')"></div><img class="legs" src="' +
    art("legs") +
    '" alt=""><svg class="hill" preserveAspectRatio="none"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#e9f4fd"/><stop offset="1" stop-color="#a9cdec"/></linearGradient></defs><path class="snow" fill="url(#hg)"/><path class="track" fill="none" stroke="#8dbbe3" stroke-width="5" stroke-linecap="round"/></svg><i class="mound"></i><b class="sfx">' +
    T("ぼふっ！") +
    "</b>";
  const ch = st.querySelector(".ch"),
    legs = st.querySelector(".legs"),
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
  // 6ポーズの絵（game/riders）の、どれを見せるか
  const frame = (k) => (ch.style.backgroundPosition = { land: "0 0", grab: "50% 0", tuck: "100% 0", sit: "50% 100%" }[k]);
  // 板の底の真ん中を (x,y) に合わせて置く。mid＝体の真ん中を軸に回す
  const put = (x, y, deg, mid) => {
    ch.style.transformOrigin = mid ? "50% 58%" : "50% 93.75%";
    ch.style.transform = "translate(" + (x - S * 0.649) + "px," + (y - S * 1.169) + "px) rotate(" + deg + "deg)";
  };
  const slope = (u) => Math.atan2((surf(u + 0.01) - surf(u - 0.01)) * H, 0.02 * W) * 57.3;
  // 雪にささった足／すわった姿。up: 0 = 雪の中、1 = 雪の上
  const settle = (deg, up = 1) => {
    const x = U * W,
      y = surf(U) * H;
    if (pose === "stuck")
      legs.style.transform = "translate(" + (x - S * 0.6) + "px," + (y - S * 0.82) + "px) rotate(" + deg + "deg) scale(" + (0.6 + 0.4 * up) + ")";
    else put(x, y + S * (0.1 + 0.5 * (1 - up)), deg);
  };
  const size = () => {
    W = st.clientWidth;
    H = st.clientHeight;
    S = Math.min(H * 0.3, W * 0.46);
    ch.style.width = S * 1.2987 + "px";
    ch.style.height = S * 1.2468 + "px";
    legs.style.width = S * 1.2 + "px";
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
    mound.style.cssText = "left:" + (U * W - S * 0.68) + "px;top:" + (surf(U) * H - S * 0.02) + "px;width:" + S * 1.36 + "px;height:" + S * 0.34 + "px";
    sfx.style.left = Math.max(8, Math.min(U * W - S * 0.2, W - sfx.offsetWidth - W * 0.03 - 10)) + "px";
    sfx.style.top = surf(U) * H - S * 0.86 - sfx.offsetHeight * 1.2 + "px";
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
      settle(0);
    }
  };
  const stuck = () => {
    pose = "stuck";
    st.classList.add("hit");
    track.style.strokeDashoffset = 0;
    settle(0);
    tell("…………。");
    fx(300, 60, 0.4);
  };
  const up = () => {
    pose = "up";
    frame("sit");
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
  frame("land");
  put(-S * 1.2, surf(0) * H, 0);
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
        u = -0.18 + 0.68 * k ** 1.3;
      put(u * W, surf(Math.max(0, u)) * H, slope(Math.max(0.02, Math.min(0.49, u))) * 0.8 + Math.sin(k * 17) * 5);
      track.style.strokeDashoffset = len * (1 - Math.max(0, u) / 0.5);
      if (now - puff > 70 && u > 0) {
        puff = now;
        flakes(u * W - S * 0.3, surf(u) * H - S * 0.03, 2, S * 0.3);
      }
    } else if ((t -= RIDE) < AIR) {
      if (pose === "ride") {
        pose = "air";
        frame("grab");
        fx(260, 900, 0.3);
      }
      const k = t / AIR,
        x = (0.5 + (U - 0.5) * k) * W,
        y = (surf(0.5) + (surf(U) - surf(0.5)) * k) * H - H * 0.17 * 4 * k * (1 - k);
      if (k > 0.2) frame("tuck");
      put(x, y + S * 0.3 * k * k, k < 0.2 ? -14 : -14 + 554 * ((k - 0.2) / 0.8), true);
    } else if ((t -= AIR) < DOWN) {
      if (pose === "air") {
        stuck();
        flakes(U * W, surf(U) * H, 34, S * 1.05);
        $("world").animate([{ translate: "0 0" }, { translate: "0 12px" }, { translate: "0 -6px" }, { translate: "0 0" }], { duration: 320 });
      }
      settle(
        t > 420 ? Math.sin((t - 420) / 62) * 7 * Math.max(0, 1 - (t - 420) / 760) : 0,
        Math.min(1, t / 130) + 0.18 * Math.sin(Math.min(1, t / 260) * Math.PI),
      );
    } else if ((t -= DOWN) < RISE) {
      if (pose === "stuck") {
        up();
        flakes(U * W, surf(U) * H, 14, S * 0.7);
        fx(240, 620, 0.18);
      }
      const k = t / RISE;
      settle(0, 1 + 0.22 * Math.sin(k * Math.PI) - (1 - k) ** 3);
    } else if ((t -= RISE) < 520) {
      settle(Math.sin(t / 34) * 2.6 * (1 - t / 520));
    } else {
      settle(0);
      done();
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
addEventListener("resize", () => redraw?.());
// 話の中のゲームの画面を片づける。soft＝ふわっと消す
function clearPlay(soft) {
  const n = $("play");
  if (soft && n.classList.contains("keep")) return; // 雪に引いた線は、場面が変わるまで残す
  redraw = $("tumble").hidden ? null : redraw;
  if (!n.innerHTML) return;
  if (soft && !calm) {
    const c = n.cloneNode(true);
    c.id = "";
    c.className += " play leaving";
    n.before(c);
    c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320 }).onfinish = () => c.remove();
  }
  n.innerHTML = "";
  n.className = "";
  n.onclick = null;
}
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
function card(kind, s, fresh) {
  const ends = memory.clear[story.id],
    { scenes, endings } = story;
  nextBtn().hidden = true;
  $("caught").hidden = true;
  mood();
  if (!s.track) clearPlay("soft");
  $("location").innerHTML = "<b>END</b> <span>" + story.title + "</span>";
  const best = picks
    .filter(([p, i]) => scenes[p]?.ask[i]?.[1])
    .slice(-3)
    .map(([p, i]) => "<li><b>" + scenes[p].time + "</b><span>" + fill(scenes[p].ask[i][0]) + "</span></li>")
    .join("");
  $("story").className = "fin " + s.card;
  $("world").classList.add("fin");
  document.querySelector(".paper").classList.add("end");
  $("words").removeAttribute("aria-label");
  $("words").innerHTML = '<span class="endname">' + endings[kind] + "</span>";
  row().insertAdjacentHTML(
    "beforebegin",
    '<div class="recap">' +
      (vars.doll ? '<span class="doll">' + (PLAY.doll?.(vars.doll) || "") + "</span>" : '<img src="' + art("c_" + story.chibi) + '" alt="">') +
      "<div><h3>" +
      T("今日、仲よくなれた返事") +
      "</h3><ul>" +
      (best || "<li>" + T("次は、見つかるかも。") + "</li>") +
      '</ul></div></div><p class="tip">' +
      (kind === 2 ? T("やつもりんの話を、ちゃんと覚えていてくれました。") : T("ヒント：やつもりんの話を覚えていると、結末が変わります。")) +
      '</p><p class="count"><span>' +
      T("このお話の結末　@ / 3").replace("@", ends.length) +
      "</span><span>" +
      T("お話　@ / 5").replace("@", seen()) +
      "</span><span>" +
      T("本音　@").replace("@", peeked(story).length + " / " + honneOf(story).length) +
      "</span></p>",
  );
  // 5つ全部見たら、特別な1枚（「……遅い。」）を先に出す
  const all = seen() === STORIES.length && !memory.got?.includes("all");
  row().innerHTML =
    '<button class="cta gift' +
    (all ? " all" : "") +
    '" data-action="gift" data-key="' +
    (all ? "all" : story.id) +
    '">' +
    icon("gift") +
    T(all ? "5つ全部見た、特別なごほうび" : fresh ? "ごほうびの壁紙をもらう" : "ごほうびの壁紙を見る") +
    '</button><button class="choice more" data-action="' +
    (all ? 'gift" data-key="' + story.id : "other") +
    '">' +
    T(all ? "このお話の壁紙を見る" : "ちがうお話を見る") +
    '</button><button class="choice" data-action="again">' +
    T("もう一度、最初から") +
    '</button><button class="choice" data-action="home">' +
    T("タイトルに戻る") +
    "</button>";
  // 真ん中にいる絵は、カードと反対側へ寄せる
  if ((s.track || (s.front || s.pic || "").startsWith("sunset")) && innerWidth / innerHeight > 1.25) {
    zooms.forEach((a) => a.cancel());
    $("scene").style.scale = "";
    zooms = [$("scene"), $("front")].map((n) => {
      n.style.transformOrigin = (s.card === "r" ? "100%" : "0%") + (s.track ? " 66%" : " 30%");
      return n.animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }], {
        duration: calm ? 1 : 1100,
        easing: "cubic-bezier(.3,0,.1,1)",
        fill: "forwards",
      });
    });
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
  clearPlay();
  effect("");
  waiting = null;
  $("world").classList.remove("cg", "fin", "near", "talk", "peeking", "bust");
  $("heartArt").hidden = true;
  inner = null;
  standing = false;
  $("stand").dataset.on = "";
  redraw = null;
  rope(false);
  for (const i of ["rope", "stand", "cutin", "front", "mid", "shoot", "caught", "tumble", "wipe", "curtain"]) {
    const n = $(i);
    n.hidden = true;
    n.getAnimations().forEach((a) => a.cancel());
  }
  $("location").style.visibility = "";
  $("story").className = "";
  document.querySelectorAll(".puff").forEach((n) => n.remove());
}
$("story").addEventListener("click", (e) => {
  if (e.target.closest(".choices,.peek")) return;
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
  fx();
  if (["story", "again", "other", "replay", "home", "dash", "close"].includes(a)) modal.close();
  switch (a) {
    case "home":
      show("home");
      break;
    case "story":
      playStory();
      break;
    case "again":
      playStory(story.id);
      break;
    case "replay":
      playStory(k);
      break;
    case "other":
      memory.save = null;
      playStory();
      break;
    case "gifts":
      gifts();
      break;
    case "gift":
      gift(k, b.dataset.from);
      break;
    case "quest":
      window.openQuest = true;
      show("dash");
      break;
    case "dash":
      window.openQuest = false;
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
        location.replace(location.pathname + (view === "dash" && window.openQuest ? "#adventure" : ""));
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
    case "honne":
      honneNote();
      break;
    case "photo":
      if (inAlbum(k)) popup(photos[k][0], shot(k), "photo", "album");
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
  }
});
if (!document.fullscreenEnabled) $("full").hidden = true;
document.addEventListener("fullscreenchange", () => {
  $("full").innerHTML = icon(document.fullscreenElement ? "shrink" : "expand");
  $("full").setAttribute("aria-label", ($("full").title = document.fullscreenElement ? T("全画面を終了") : T("全画面")));
});
updateAudio();
show("home");
