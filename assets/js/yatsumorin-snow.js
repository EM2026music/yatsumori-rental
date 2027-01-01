/* ============================================================
   SNOW DASH ― やつもりんのスノーボード
   （yatsumorin-game.html の「スノーボード」。yatsumorin-game.js のあとに読みこむ）
   ------------------------------------------------------------
   ・山頂 → 夕焼けの森 → 夜の温泉街 を、約1分で滑りおりる
   ・コースは3つ（COURSE）。build() の中の「部品」を並べて作る。並べ方は毎回少し変わる
   ・挑戦（いつも3つ出ている目標）は GOALS。できると次が出て、できた数でコースが開く
   ・着地「ピタッ」は pita()。空中で長おしして、着地の瞬間にはなすと成功
   ・点の付け方は POINT、ランクの線は RANK、速さや重さは CONF
   ・絵は assets/img/yatsumorin-profile/game/snow-*.webp。位置の表が ATLAS
   ・記録は localStorage の snowDays1（memory.runs と memory.dash）
   ============================================================ */
(() => {
  "use strict";

  /* ── 訳：日本語 → [英語, 繁体字] ── */
  Object.assign(TX, {
    "山頂から、温泉街まで。": ["Summit to onsen town.", "從山頂，一路滑到溫泉街。"],
    タップでジャンプ: ["Tap to jump", "點一下跳躍"],
    クリックでジャンプ: ["Click to jump", "點一下跳躍"],
    "クリックか、スペースキーでジャンプ": ["Click or press Space to jump", "點一下或按空白鍵跳躍"],
    "空中で長おし、くるっと回る": ["Hold in the air to flip", "在空中長按，翻轉一圈"],
    "「8」を8つで、フィーバー": ["Collect eight 8s for FEVER", "集滿8個「8」，進入 FEVER"],
    "コースを読みこんでいます…": ["Loading the course…", "賽道載入中…"],
    "うまく読みこめませんでした。": ["Something didn't load.", "載入失敗。"],
    もう一度ためす: ["Try again", "再試一次"],
    滑る: ["Ride", "開始滑"],
    ベスト: ["Best", "最佳"],
    音を出して遊ぶ: ["Play with sound", "開啟聲音"],
    "音：オン": ["Sound: on", "聲音：開"],
    ゴール: ["Goal", "抵達終點"],
    フィーバー2回: ["2 FEVERs", "FEVER 2次"],
    ノーミス: ["No damage", "零失誤"],
    樹氷の尾根: ["Frost Monster Ridge", "樹冰稜線"],
    夕焼けの森: ["Sunset Forest", "夕陽森林"],
    夜の温泉街: ["Onsen Town at Night", "夜晚的溫泉街"],
    ヘルメット: ["Helmet", "安全帽"],
    "1回だけ、守ってくれる": ["Protects you once", "可以保護你一次"],
    ゴーグル: ["Goggles", "護目鏡"],
    点が2倍: ["Double points", "分數變2倍"],
    ワックス: ["Wax", "滑雪蠟"],
    "スピードアップ。ぶつかっても平気": ["Speed up! Smash right through", "加速！撞到也沒關係"],
    じしゃく: ["Magnet", "磁鐵"],
    星が集まってくる: ["Stars come to you", "星星會自動飛過來"],
    ココア: ["Cocoa", "熱可可"],
    ハートが1つ回復: ["Restores one heart", "恢復1顆愛心"],
    "ハートは満タン。+500": ["Hearts are full. +500", "愛心已滿。+500"],
    "1回転": ["Flip", "翻1圈"],
    "2回転！": ["Double flip!", "翻2圈！"],
    "3回転！！": ["Triple flip!!", "翻3圈！！"],
    "とんでもない回転！！": ["Unreal spin!!", "超誇張翻轉！！"],
    ナイスジャンプ: ["Nice jump", "漂亮起跳"],
    おっとっと: ["Whoa!", "哇，好險"],
    ふみっ: ["Stomp", "踩！"],
    ギリギリ: ["Close call", "千鈞一髮"],
    レール: ["Rail", "滑桿"],
    丸太: ["Log", "圓木"],
    バキッ: ["Smash", "撞碎！"],
    "にげきった！": ["You outran it!", "成功逃脫！"],
    "守った！": ["Protected!", "擋住了！"],
    "うしろ！　樹氷モンスター！": ["Behind you! Frost Monster!", "後面！樹冰怪物！"],
    着がえ: ["Outfits", "換裝"],
    ウェアをえらぶ: ["Choose an outfit", "選擇服裝"],
    着る: ["Wear", "穿上"],
    "新しいウェア「@」": ["New outfit: @", "新服裝「@」"],
    着てる: ["Wearing", "穿著中"],
    もどる: ["Back", "返回"],
    いつもの: ["Classic", "平常的"],
    チェック: ["Checkered", "格紋"],
    こぐま: ["Bear Cub", "小熊"],
    夜空: ["Night Sky", "夜空"],
    炎: ["Fire", "火焰"],
    金: ["Gold", "金色"],
    にじ: ["Rainbow", "彩虹"],
    冬の私服: ["Winter Casual", "冬日便服"],
    星の点が2倍: ["Double points for stars", "星星分數2倍"],
    "空中で、もう1回跳べる": ["One more jump in midair", "空中可以再跳一次"],
    フィーバーが長い: ["Longer FEVER", "FEVER更久"],
    レールの点が2倍: ["Double rail points", "滑桿分數2倍"],
    ピタッの点が2倍: ["Double points for perfect landings", "完美落地分數2倍"],
    難しさ: ["Difficulty", "難度"],
    雪玉: ["Throw", "雪球"],
    必殺: ["Special", "必殺"],
    まっすぐ雪玉: ["Straight shot", "直球"],
    "3連発": ["Triple burst", "3連發"],
    ころがる雪玉: ["Rolling ball", "滾動雪球"],
    ねらう星: ["Homing star", "追蹤之星"],
    火の玉: ["Fireball", "火球"],
    "3方向": ["Three-way shot", "3方向"],
    はねる玉: ["Bouncing ball", "彈跳球"],
    もどる雪玉: ["Boomerang ball", "迴旋雪球"],
    大なだれ: ["Avalanche", "大雪崩"],
    雪玉連射: ["Snowball Storm", "雪球連射"],
    くまの大雪玉: ["Giant Bear Ball", "小熊大雪球"],
    流れ星の雨: ["Meteor Shower", "流星雨"],
    炎のダッシュ: ["Flame Dash", "火焰衝刺"],
    黄金ラッシュ: ["Gold Rush", "黃金狂潮"],
    にじの空: ["Rainbow Sky", "彩虹天空"],
    ひと休み: ["Little Break", "小憩一下"],
    やつもりんの定番: ["Her usual look", "Yatsumorin 的招牌"],
    レールと丸太の点が2倍: ["Double points on rails and logs", "滑桿和圓木分數2倍"],
    ハートが1つ多い: ["One extra heart", "多1顆愛心"],
    星が集まりやすい: ["Pulls stars closer", "星星更容易靠過來"],
    "うしろ！　大雪玉！": ["Behind you! Giant snowball!", "後面！大雪球！"],
    "あと @ m": ["@ m to go", "還有 @ m"],
    "ついてきて。": ["Follow me.", "跟我來。"],
    "……今の、見た？": ["…Did you see that?", "……剛剛的，你看到了嗎？"],
    "調子いいじゃん。": ["You're on a roll.", "狀態不錯嘛。"],
    "いたっ。": ["Ow.", "好痛。"],
    "へ、平気だし。": ["I-I'm fine.", "我、我沒事。"],
    "……ここから、慎重に。": ["…Careful from here.", "……接下來要小心。"],
    "……むぐぐ。": ["…Mmmph.", "……唔唔。"],
    "いくよ！": ["Here we go!", "要上囉！"],
    "……街の灯り。もうすぐ。": ["…Town lights. Almost there.", "……看到城鎮的燈光了。快到了。"],
    "……着いた。ココア、飲も。": ["…We made it. Let's get cocoa.", "……到了。去喝熱可可吧。"],
    距離: ["Distance", "距離"],
    タイム: ["Time", "時間"],
    星: ["Stars", "星星"],
    回転: ["Flips", "翻轉"],
    モンスター: ["Stomps", "踩扁怪物"],
    最大コンボ: ["Best combo", "最大連擊"],
    ハート: ["Hearts", "愛心"],
    "自己ベスト！": ["New best!", "個人最佳！"],
    "ゴール！": ["GOAL!", "抵達終點！"],
    リタイア: ["So close", "可惜"],
    "「……すご。ちょっと、くやしい。」": ["“…Wow. I'm a little jealous.”", "「……好厲害。有點不甘心。」"],
    "「やるじゃん。……となり、座っていいよ。」": ["“Not bad. …You can sit next to me.”", "「不錯嘛。……可以坐我旁邊喔。」"],
    "「いい感じ。次は、もっと回ってみて。」": ["“Looking good. Try more flips next time.”", "「感覺不錯。下次多翻幾圈看看。」"],
    "「ゴールできたら、まずは合格。」": ["“You reached the goal. That's a pass.”", "「能滑到終點，就先算你合格。」"],
    "「大丈夫。わたしも最初は、転んでばっかりだった。」": ["“It's okay. I fell all the time at first, too.”", "「沒關係。我一開始也一直跌倒。」"],
    "アルバムに、新しい絵が入りました": ["A new picture was added to the album", "相簿裡多了一張新圖片"],
    もう一度滑る: ["Ride again", "再滑一次"],
    "ちょっと、ひと休み。": ["Taking a little break.", "稍微休息一下。"],
    続ける: ["Resume", "繼續"],
    酔いにくく: ["Reduce motion", "減少晃動"],
    "酔いにくく：オン": ["Reduce motion: on", "減少晃動：開"],
    やめる: ["Quit", "結束"],
    ピタッ: ["Perfect", "完美落地"],
    はやい: ["Early", "太早"],
    おそい: ["Late", "太晚"],
    "着地の瞬間にはなすと、ピタッ": ["Let go as you land", "落地瞬間放開"],
    追い風: ["Tailwind", "順風"],
    挑戦: ["Challenges", "挑戰"],
    "クリア @": ["Cleared: @", "已完成 @"],
    "できた！": ["Done!", "完成！"],
    山頂コース: ["Summit Run", "山頂賽道"],
    ナイターコース: ["Night Run", "夜間賽道"],
    ふぶきコース: ["Blizzard Run", "暴風雪賽道"],
    大がけコース: ["Big Cliff Run", "大懸崖賽道"],
    夜の街コース: ["Night City Run", "夜之城市賽道"],
    お城コース: ["Castle Run", "城堡賽道"],
    "挑戦 あと@つ": ["@ more to unlock", "再完成@個挑戰"],
    "「@」が、開いた": ["Unlocked: @", "「@」開放了"],
    ナイターゲレンデ: ["Floodlit Slope", "夜間雪場"],
    レールの森: ["Rail Forest", "滑桿森林"],
    星空ジャンプ台: ["Starlight Jumps", "星空跳台"],
    ふぶきの尾根: ["Blizzard Ridge", "暴風雪稜線"],
    まっしろな谷: ["Whiteout Valley", "白茫山谷"],
    夕焼けの晴れ間: ["Clear Sunset", "放晴的夕陽"],
    "……今の、きれい。": ["…That was clean.", "……剛剛的，好漂亮。"],
    "……どうやったの、それ。": ["…How did you do that?", "……你怎麼做到的。"],
    "夜の雪も、わるくないでしょ。": ["Night snow isn't bad, right?", "晚上的雪也不錯吧。"],
    "……見えにくい。はなれないで。": ["…Hard to see. Stay close.", "……看不清楚。別離開我。"],
    "……やんだ。ほら、見て。": ["…It stopped. Look.", "……停了。你看。"],
    "ピタッと着地を@回": ["Land perfectly ×@", "完美落地@次"],
    "回転を@回": ["Do @ flips", "翻轉@圈"],
    "星を@こ取る": ["Collect @ stars", "收集@顆星星"],
    ゴールまで滑る: ["Reach the goal", "滑到終點"],
    "モンスターを@体ふむ": ["Stomp @ monsters", "踩扁@隻怪物"],
    "フィーバーを@回": ["Get FEVER ×@", "進入FEVER @次"],
    "ギリギリを@回": ["@ close calls", "千鈞一髮@次"],
    "アイテムを@こ取る": ["Grab @ items", "拿到@個道具"],
    "2回転を@回": ["Double flips ×@", "翻2圈@次"],
    "3回転を@回": ["Triple flips ×@", "翻3圈@次"],
    "レールか丸太に@回乗る": ["Grind @ rails or logs", "滑上滑桿或圓木@次"],
    "コンボを×@にする": ["Reach a ×@ combo", "連擊達到×@"],
    "@点を取る": ["Score @", "拿到@分"],
    "追い風に@回乗る": ["Ride the tailwind ×@", "乘上順風@次"],
    "ピタッを@回つづける": ["@ perfects in a row", "連續完美落地@次"],
    ぶつからずにゴール: ["Finish with no damage", "零碰撞抵達終點"],
    "「…………。わたしより、うまいじゃん。……もう一回、見せて。」": [
      "“……You're better than me. …Show me one more time.”",
      "「…………。你滑得比我還好嘛。……再讓我看一次。」",
    ],
    ナイターでゴール: ["Finish the Night Run", "滑完夜間賽道"],
    ふぶきでゴール: ["Finish the Blizzard Run", "滑完暴風雪賽道"],
  });

  /* ── 数字の決まり ── */
  const CONF = { gravity: 1500, jump: 525, jump2: 500, speed: [405, 535], fever: 7, item: 9, boost: 5, hearts: 3 };
  const POINT = {
    star: 50,
    token: 100,
    item: 100,
    flip: [0, 300, 800, 1600, 2600],
    lip: 200,
    stomp: 200,
    near: 100,
    grind: 18,
    smash: 200,
    ball: 1000,
    heart: 1000,
    clean: 2000,
    pita: [0, 100, 130, 160, 190, 220],
  };
  const PITA = { before: 0.15, after: 0.095, hold: 0.22, air: 0.42 }; // 着地の何秒前から何秒あとまでに、はなせばよいか
  const RANK = [
    ["SS", 280000],
    ["S", 130000],
    ["A", 85000],
    ["B", 45000],
    ["C", 0],
  ];
  const ATLAS = {
    pineA: [0, 0, 344, 584, 215, 365],
    gate: [348, 0, 595, 499, 340, 285],
    start: [0, 588, 595, 499, 340, 285],
    house3: [599, 588, 420, 439, 290, 303],
    ball: [1023, 588, 425, 425, 250, 250],
    pineD: [0, 1091, 277, 403, 170, 247],
    house1: [281, 1091, 478, 396, 330, 273],
    monster: [763, 1091, 230, 300, 96, 125],
    house2: [997, 1091, 362, 299, 250, 206],
    pineE: [0, 1498, 151, 281, 103, 191],
    snowman: [155, 1498, 189, 264, 82, 115],
    ice: [348, 1498, 323, 262, 170, 138],
    lamp: [675, 1498, 92, 240, 46, 120],
    rock2: [771, 1498, 192, 230, 80, 96],
    bubble: [967, 1498, 202, 202, 92, 92],
    flagR: [1173, 1498, 92, 178, 46, 89],
    flagB: [1269, 1498, 92, 178, 46, 89],
    warn: [1365, 1498, 116, 174, 58, 87],
    arrow: [0, 1783, 156, 166, 78, 83],
    rock1: [160, 1783, 230, 163, 96, 68],
    token: [394, 1783, 140, 140, 52, 52],
    cocoa: [538, 1783, 139, 139, 58, 58],
    helmet: [681, 1783, 149, 132, 62, 55],
    log: [834, 1783, 363, 131, 158, 57],
    wax: [1201, 1783, 120, 130, 50, 54],
    magnet: [1325, 1783, 125, 130, 52, 54],
    star: [0, 1953, 115, 115, 46, 46],
    heart: [119, 1953, 96, 90, 30, 28],
    goggles: [219, 1953, 178, 74, 74, 31],
  };
  const DX = 10;
  const OPEN_ALL = true; // おためし中：全コース・全ステージを開けておく。ふつうに戻すときは false にする
  /* コース：need＝開くまでに必要な挑戦の数、tod＝景色（0 朝・1 夕・2 夜）、storm＝ふぶきの強さ、rank＝ランクの線の倍率 */
  // lv＝むずかしさ（1〜5）。自動プレイ（hards.py）で、なくすハートの数を測って決めた
  const COURSE = [
    { name: "山頂コース", lv: 1, need: 0, zone: ["樹氷の尾根", "夕焼けの森", "夜の温泉街"], tod: [0, 1, 2], storm: [0, 0, 0], rank: 1 },
    { name: "ナイターコース", lv: 2, need: 3, zone: ["ナイターゲレンデ", "レールの森", "星空ジャンプ台"], tod: [2, 2, 2], storm: [0, 0, 0], rank: 1 },
    { name: "ふぶきコース", lv: 4, need: 8, zone: ["ふぶきの尾根", "まっしろな谷", "夕焼けの晴れ間"], tod: [0, 0, 1], storm: [0.7, 1, 0], rank: 1 },
    // ここから下は、形と景色が yatsumorin-quest.js の SCORE にある
    { name: "大がけコース", lv: 2, need: 4, zone: [], tod: [], storm: [], rank: 0.85 },
    { name: "夜の街コース", lv: 3, need: 9, zone: [], tod: [], storm: [], rank: 0.75 },
    { name: "お城コース", lv: 3, need: 14, zone: [], tod: [], storm: [], rank: 1 },
  ];
  /* 挑戦：[文, 数, いまの数の数え方]。上から順に出る。最後まで行ったら、LOOP 番目からくり返す */
  const GOALS = [
    ["ピタッと着地を@回", 1, (t) => t.pita],
    ["回転を@回", 3, (t) => t.flips],
    ["星を@こ取る", 60, (t) => t.stars],
    ["ゴールまで滑る", 1, (t) => +!!t.goal],
    ["モンスターを@体ふむ", 3, (t) => t.stomps],
    ["ピタッと着地を@回", 3, (t) => t.pita],
    ["フィーバーを@回", 1, (t) => t.fevers],
    ["ナイターでゴール", 1, (t) => +(!!t.goal && course % 3 === 1)],
    ["追い風に@回乗る", 2, (t) => t.winds],
    ["2回転を@回", 1, (t) => t.spin2],
    ["アイテムを@こ取る", 4, (t) => t.items],
    ["レールか丸太に@回乗る", 4, (t) => t.grinds],
    ["ギリギリを@回", 3, (t) => t.nears],
    ["ふぶきでゴール", 1, (t) => +(!!t.goal && course % 3 === 2)],
    ["コンボを×@にする", 8, (t) => t.maxCombo],
    ["@点を取る", 50000, (t) => t.score],
    ["ピタッを@回つづける", 3, (t) => t.pitaBest],
    ["回転を@回", 10, (t) => t.flips],
    ["ぶつからずにゴール", 1, (t) => +(!!t.goal && !t.hits)],
    ["モンスターを@体ふむ", 7, (t) => t.stomps],
    ["ピタッと着地を@回", 8, (t) => t.pita],
    ["フィーバーを@回", 2, (t) => t.fevers],
    ["3回転を@回", 1, (t) => t.spin3],
    ["星を@こ取る", 120, (t) => t.stars],
    ["@点を取る", 90000, (t) => t.score],
    ["ピタッを@回つづける", 6, (t) => t.pitaBest],
    ["2回転を@回", 4, (t) => t.spin2],
    ["@点を取る", 130000, (t) => t.score],
    ["グラブを@回", 3, (t) => t.grabs],
    ["急降下で@こ こわす", 3, (t) => t.dives],
    ["ためジャンプを@回", 3, (t) => t.bigs],
    ["ふわりを@回", 3, (t) => t.floats],
  ];
  const LOOP = 16;
  /* ウェア：note＝いつもの効果、ball・sp＝冒険の雪玉と必殺技（動きは yatsumorin-quest.js の THROW と BONUS）。need＝もらえるまでに必要な挑戦の数。絵は game/riders-名前.webp（riders.webp と同じ6コマ） */
  const WEAR = [
    { id: "", name: "いつもの", note: "やつもりんの定番", ball: "まっすぐ雪玉", sp: "大なだれ", need: 0 },
    { id: "check", name: "チェック", note: "レールの点が2倍", ball: "3連発", sp: "雪玉連射", need: 2, stage: 1 },
    { id: "bear", name: "こぐま", note: "ハートが1つ多い", ball: "ころがる雪玉", sp: "くまの大雪玉", need: 5, stage: 2 },
    { id: "star", name: "夜空", note: "星が集まりやすい", ball: "ねらう星", sp: "流れ星の雨", need: 10, stage: 3 },
    { id: "fire", name: "炎", note: "フィーバーが長い", ball: "火の玉", sp: "炎のダッシュ", need: 15, stage: 5 },
    { id: "gold", name: "金", note: "星の点が2倍", ball: "3方向", sp: "黄金ラッシュ", need: 99, stage: 6 },
    { id: "rainbow", name: "にじ", note: "空中で、もう1回跳べる", ball: "はねる玉", sp: "にじの空", need: 99, stage: 7 },
    { id: "plain", name: "冬の私服", note: "ピタッの点が2倍", ball: "もどる雪玉", sp: "ひと休み", need: 99, stage: 8 },
  ];
  // むずかしさの山（1〜5）
  const pips = (n) => `<span class="lv l${n}" role="img" aria-label="${T("難しさ")} ${n} / 5">${"<i></i>".repeat(5)}</span>`;
  let wear = "";
  const maxFever = () => CONF.fever + (wear === "fire" ? 4 : 0);
  // 冒険のハートの数。life：0＝しなない、5、3（地図でえらぶ）。普通のスノーボードは、いつも3つ
  const life = () => (quest ? (memory.dash.life ?? 5) : CONF.hearts);
  const maxHp = () => (life() || 5) + (wear === "bear" ? 1 : 0);
  let course = 0;
  let quest = null; // 冒険モード（yatsumorin-quest.js）で遊んでいるとき
  let dress = null; // 普通のスノーボードのコース（形と景色は yatsumorin-quest.js の SCORE）
  const kit = () => quest || dress;
  const START = 900; // 滑り始める場所
  const WIND = 0.42; // 追い風の中の重さ

  /* ── 酔わないための決まり ──
     ・細かいゆれは出さない。大きな場面（ぶつかった・ボス・必殺技）だけ、ゆっくり上下にゆれる
     ・ズームと上下の追いかけは、ゆっくり小さく。光は弱く。流れる線は少なく
     ・「酔いにくく」をオンにすると、ゆれ・ズーム・光・線を全部なくして、少しゆっくり滑る */
  const softer = () => calm || !!memory.dash.soft;
  const soft = () => softer() || !!quest; // 冒険は、いつも酔いにくい見せ方（ズーム・流れる線・手前の速い木をひかえる）

  /* ── 小さな道具 ── */
  $("sdTip").insertAdjacentHTML("afterend", '<div id="sdDoneGoal" aria-hidden="true" hidden></div>');
  const cv = $("course");
  const g = cv.getContext("2d");
  const ui = $("runOverlay");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const wrap = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const p = hex(a);
    const q = hex(b);
    return "rgb(" + p.map((v, i) => Math.round(lerp(v, q[i], t))).join() + ")";
  };
  const num = (n) => Math.round(n).toLocaleString("en-US");

  /* ============================================================
     絵の用意
     ============================================================ */
  const IMG = {};
  const FILE = {
    atlas: "game/snow-atlas",
    day: "game/snow-day",
    dusk: "game/snow-dusk",
    night: "game/snow-night",
    riders: "game/riders",
    legs: "chibi/legs-snow",
    air: "quest/air",
    down: "quest/fall",
    go: "quest/go",
    chaser: "game/snow-chaser",
  };
  let ready = null;
  const loadArt = () =>
    (ready ??= Promise.all(
      Object.entries(FILE).map(
        ([k, f]) =>
          new Promise((ok) => {
            setTimeout(ok, 20000); // 返事が来ないときは、あきらめて「もう一度ためす」を出す
            // 電波が悪いときは、少し待って読み直す
            const go = (n) => {
              const i = new Image();
              i.onload = () => ok((IMG[k] = i));
              i.onerror = () => (n < 5 ? setTimeout(go, 400 + n * 800, n + 1) : ok());
              i.src = BASE + f + ".webp" + (n ? "?r=" + n : k === "riders" || k === "legs" ? "" : "?v=1");
            };
            go(0);
          }),
      ),
    )
      .then(() => document.fonts?.load("800 20px SD").catch(() => {}))
      .then(makeTints));

  // 遠くの木や家は、時間と遠さに合わせて色をかぶせておく（朝・夕・夜 × 遠い・中・近い）
  const TINT = {};
  function makeTints() {
    if (!IMG.atlas) return;
    const veil = [
      [
        ["#a9cdf0", 0.55],
        ["#c5def5", 0.22],
        ["#ffffff", 0],
      ],
      [
        ["#7d5b9e", 0.62],
        ["#6c4f93", 0.42],
        ["#8a5f97", 0.2],
      ],
      [
        ["#16305f", 0.78],
        ["#132a57", 0.6],
        ["#17336a", 0.42],
      ],
    ];
    const scale = [0.55, 0.8, 1];
    for (const k of ["pineA", "pineD", "pineE", "ice", "house1", "house2", "house3"]) {
      const [x, y, w, h] = ATLAS[k];
      TINT[k] = veil.map((row, t) =>
        row.map(([color, a], d) => {
          const c = document.createElement("canvas");
          c.width = Math.ceil(w * scale[d]);
          c.height = Math.ceil(h * scale[d]);
          const q = c.getContext("2d");
          q.drawImage(IMG.atlas, x, y, w, h, 0, 0, c.width, c.height);
          if (a) {
            q.globalCompositeOperation = "source-atop";
            q.globalAlpha = k[0] === "h" ? a * 0.45 : a;
            q.fillStyle = color;
            q.fillRect(0, 0, c.width, c.height);
            // 夕方は、光の当たる側をオレンジに
            if (t === 1) {
              const l = q.createLinearGradient(0, 0, c.width, 0);
              l.addColorStop(0, "#ff9d6b");
              l.addColorStop(0.6, "#ff9d6b00");
              q.globalAlpha = 0.3;
              q.fillStyle = l;
              q.fillRect(0, 0, c.width, c.height);
            }
          }
          return c;
        }),
      );
    }
  }
  const spr = (k, x, y, s = 1, rot = 0, ay = 1) => {
    const a = ATLAS[k];
    const w = a[4] * s;
    const h = a[5] * s;
    if (rot) {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.drawImage(IMG.atlas, a[0], a[1], a[2], a[3], -w / 2, -h * ay, w, h);
      g.restore();
    } else g.drawImage(IMG.atlas, a[0], a[1], a[2], a[3], x - w / 2, y - h * ay, w, h);
  };

  /* ============================================================
     コース作り
     ============================================================ */
  let C = null;
  const speedAt = (p) =>
    (quest ? 0.82 * (1 + (quest.fast - 1) * 0.35) : 1) *
    (memory.dash.soft ? 0.92 : 1) *
    lerp(CONF.speed[0], CONF.speed[1], clamp(p, 0, 1) * (quest ? 0.35 : 1)) *
    (tall ? 0.95 : 1); // たて長の画面は先が見えにくいので、少しゆっくり
  const LENGTH = 27600; // だいたいの長さ。速さの上がり方に使う

  function build(seed, no = course) {
    let s = seed >>> 0;
    const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    const pick = (a) => a[Math.floor(R() * a.length)];
    const gy = [];
    const hole = [];
    const ob = [];
    const deco = [];
    const zones = [];
    let y = 0;
    let k = 0.12;
    const X = () => (gy.length - 1) * DX;
    const V = () => speedAt(X() / LENGTH);
    const put = () => (gy.push(y), hole.push(0));
    const at = (x) => {
      const i = clamp(x / DX, 0, gy.length - 1.001);
      const j = Math.floor(i);
      return lerp(gy[j], gy[Math.min(j + 1, gy.length - 1)], i - j);
    };
    // 長さ, 終わりの傾き, うねりの大きさ, うねりの数
    const run = (len, to = 0.2, amp = 0, n = 1) => {
      const c = Math.max(2, Math.round(len / DX));
      const from = k;
      for (let i = 1; i <= c; i++) {
        const u = i / c;
        k = lerp(from, to, smooth(u)) + amp * Math.sin(u * Math.PI * 2 * n);
        y += k * DX;
        put();
      }
      k = to;
    };
    put();
    // がけ：h だけ、まっすぐ落ちる
    const cliff = (h) => {
      const n = Math.max(2, Math.ceil(h / 44));
      for (let i = 0; i < n; i++) ((y += h / n), put());
      k = 0.5;
    };
    // f の中で作った地面を、まるごと谷にする
    const chasm = (f) => {
      const x1 = X();
      f();
      for (let i = Math.round(x1 / DX) + 1; i < gy.length - 1; i++) hole[i] = 1;
      ob.push({ t: "gap", x: x1, x2: X(), y, wide: 1 });
      return x1;
    };
    const add = (t, x, h = 0, o = {}) => (ob.push({ t, x, y: at(x) - h, ...o }), ob[ob.length - 1]);
    const star = (x, h) => add("star", x, h);
    // ジャンプの通り道に、星を並べる
    const arc = (x0, vy, n, token, h0 = 44) => {
      const v = V();
      const y0 = at(x0) - h0;
      const T = (2 * vy) / CONF.gravity + 0.1;
      for (let i = 0; i <= n; i++) {
        const t = (T * i) / n;
        const py = y0 - vy * t + 0.5 * CONF.gravity * t * t;
        const px = x0 + v * t;
        const mid = i === Math.round(n / 2);
        ob.push({ t: token && mid ? "token" : "star", x: px, y: Math.min(py, at(px) - 34) });
      }
    };
    const tree = (x, kind, sc) => deco.push({ t: kind || pick(["pineD", "pineE", "pineD", "pineE", "pineA"]), x, s: sc || 0.55 + R() * 0.5 });

    /* 部品 */
    const P = {
      rest: (t = 0.7) => run(V() * t, 0.2),
      flow(n = 10, token) {
        const a = X();
        run(V() * (0.5 + n * 0.17), 0.2, 0.17, Math.max(1, Math.round(n / 5)));
        for (let i = 0; i < n; i++) token && i === n - 1 ? add("token", a + V() * (0.4 + i * 0.16), 48) : star(a + V() * (0.4 + i * 0.16), 44);
      },
      rock(kind = "rock1", token) {
        const a = X();
        run(V() * 1.95, 0.2, 0.05);
        const x = a + V() * 1.08;
        add(kind, x);
        arc(x - V() * 0.42, kind === "rock2" ? 700 : 590, 6, token);
      },
      rocks() {
        const a = X();
        run(V() * 3.2, 0.2, 0.05, 2);
        add("rock1", a + V() * 1.05);
        add(pick(["rock1", "snowman"]), a + V() * 2.3);
        arc(a + V() * 0.63, 590, 6);
        arc(a + V() * 1.88, 590, 6, true);
      },
      tall() {
        const a = X();
        run(V() * 2.1, 0.2);
        const x = a + V() * 1.1;
        add("rock2", x);
        add("rock1", x + 74);
        add("token", x + 30, 235);
        for (const d of [-60, -15, 75, 120]) star(x + d, 215 - Math.abs(d - 30) * 0.35);
      },
      snowman() {
        const a = X();
        run(V() * 1.95, 0.2, 0.05);
        const x = a + V() * 1.08;
        add("snowman", x);
        arc(x - V() * 0.42, 600, 6, true);
      },
      monsters(n) {
        const a = X();
        run(V() * (1.75 + n * 0.78), 0.2, 0.04, n);
        for (let i = 0; i < n; i++) {
          const x = a + V() * (1.1 + i * 0.78);
          add("monster", x, 0, { ph: R() * 6 });
          if (i) add(i === n - 1 ? "token" : "star", x - V() * 0.39, 225);
          else arc(x - V() * 0.42, 610, 5);
        }
      },
      kick(big = 0, token = true) {
        deco.push({ t: "arrow", x: X() + V() * 0.35, s: 0.9 });
        run(V() * 0.85, 0.34);
        const w = 180 + big * 50;
        const x0 = X();
        run(w, -0.46 - big * 0.08);
        const lip = X();
        const y0 = y;
        ob.push({ t: "lip", x: lip, x0, y: y0, big });
        for (let i = 0; i < 4; i++) ((y += 24 + big * 9), put());
        k = 0.5;
        run(V() * (0.95 + big * 0.3), 0.3);
        run(V() * 0.75, 0.2);
        // 台から飛んだときの通り道
        const v = V();
        const vx = v * 0.9;
        const vy = v * 0.42 + 190 + big * 90;
        const n = 8 + big * 3;
        for (let i = 1; i <= n; i++) {
          const t = i * 0.115;
          const px = lip + vx * t;
          const py = y0 - 46 - vy * t + 0.5 * CONF.gravity * t * t;
          if (py < at(px) - 30) ob.push({ t: token && (i === Math.round(n * 0.45) || (big && i === n)) ? "token" : "star", x: px, y: py });
        }
      },
      rail(len, rocks) {
        const a = X();
        run(V() * 1.15 + len + V() * 0.65, 0.2, 0.03, 2);
        const x1 = a + V() * 1.12;
        const x2 = x1 + len;
        ob.push({ t: "rail", x: x1, x2, y: at(x1) - 60, y2: at(x2) - 66, k: (at(x2) - at(x1) - 6) / len });
        const n = Math.floor(len / 62);
        for (let i = 1; i < n; i++) star(x1 + i * 62, 60 + 44);
        add("token", x2 + 60, 150);
        if (rocks) for (let x = x1 + 150; x < x2 - 60; x += 190) add("rock1", x, -6, { low: 1 });
      },
      log(n = 1) {
        const a = X();
        run(V() * (1.75 + (n - 1) * 1.05), 0.2, 0.03);
        for (let i = 0; i < n; i++) {
          const x = a + V() * (1.08 + i * 1.05);
          add("log", x);
          star(x - 34, 100);
          star(x + 10, 100);
          i === n - 1 ? add("token", x + 66, 108) : star(x + 54, 100);
        }
      },
      gap(w, token) {
        const a = X();
        deco.push({ t: "warn", x: a + V() * 0.35, s: 0.9 });
        run(V() * 1.0, 0.2);
        const x1 = X();
        run(w, 0.2);
        for (let i = Math.round(x1 / DX) + 1; i < gy.length - 1; i++) hole[i] = 1;
        ob.push({ t: "gap", x: x1, x2: X(), y });
        run(V() * 0.85, 0.2);
        arc(x1 - V() * 0.12, 590, 7, token);
      },
      // 深い谷（冒険モード）。上に、足場・レール・上昇風などを置く。戻り値＝谷の始まりの場所
      pit(len, before = 0.9, after = 0.85, sign = true, tilt = 0.2) {
        if (sign) deco.push({ t: "warn", x: X() + V() * Math.max(0.1, before - 0.65), s: 0.9 });
        run(V() * before, 0.2);
        const x1 = X();
        run(len, tilt);
        for (let i = Math.round(x1 / DX) + 1; i < gy.length - 1; i++) hole[i] = 1;
        ob.push({ t: "gap", x: x1, x2: X(), y, wide: len > 420 });
        run(V() * after, 0.2);
        return x1;
      },
      // 追い風：この中で跳ぶと、ふわっと長く飛べる
      wind(len = 900, token = true) {
        const a = X();
        deco.push({ t: "flagB", x: a + V() * 0.7, s: 1 });
        run(V() * 0.95 + len + V() * 0.75, 0.2, 0.04, 2);
        const x1 = a + V() * 0.8;
        const x2 = x1 + len;
        ob.push({ t: "wind", x: x1, x2, y: at(x1) });
        const v = V();
        const x0 = x1 + 70;
        const y0 = at(x0) - 46;
        const G = CONF.gravity * WIND;
        const T = Math.min((2 * CONF.jump) / G, (len - 40) / v);
        const n = Math.round(T / 0.13);
        for (let i = 0; i <= n; i++) {
          const t = (T * i) / n;
          const px = x0 + v * t;
          ob.push({
            t: token && (i === Math.round(n / 2) || i === n) ? "token" : "star",
            x: px,
            y: Math.min(y0 - CONF.jump * t + 0.5 * G * t * t, at(px) - 40),
          });
        }
      },
      item(kind) {
        const a = X();
        run(V() * 1.6, 0.2, 0.09);
        const x = a + V() * 0.95;
        add("item", x, 118, { kind });
        star(x - V() * 0.26, 62);
        star(x - V() * 0.14, 96);
      },
      ball() {
        add("ballstart", X() + 60);
        P.rest(0.7);
        P.rock();
        P.log();
        pick([() => P.snowman(), () => P.rocks()])();
        P.rest(0.3);
        const a = X();
        P.gap(230, true);
        add("ballend", a + V() * 1.0 + 60);
      },
    };
    const zone = (n) => zones.push({ x: X(), n, tod: (kit()?.course || COURSE[no]).tod[n], storm: (kit()?.course || COURSE[no]).storm[n] });

    const shuffle = (a) => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(R() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      a.forEach((f) => f());
    };

    const open = () => (run(START + 270, 0.16), run(V() * 1.1, 0.2), zone(0));
    const next = (n) => (P.rest(0.4), zone(n), P.rest(0.9));
    const LAY = [
      /* 山頂コース */
      () => {
        // 1 樹氷の尾根（やさしい）
        open();
        P.flow(6, true);
        P.rock();
        P.item("helmet");
        P.kick();
        shuffle([() => pick([P.snowman, P.rock])(), () => P.flow(8, true), () => pick([P.rocks, () => (P.snowman(), P.rock("rock1", true))])()]);
        P.rail(430);
        P.item("?");
        // 2 夕焼けの森（モンスターと、大雪玉）
        next(1);
        shuffle([() => P.log(1), () => P.monsters(2), () => P.gap(210, true), () => P.wind(900)]);
        P.kick(0);
        P.item("?");
        P.ball();
        P.rail(520, true);
        P.kick(1);
        // 3 夜の温泉街（むずかしい）
        next(2);
        P.monsters(3);
        P.item("?");
        shuffle([P.tall, () => P.gap(250, true), () => P.log(2)]);
        P.kick(0);
        P.rail(640, true);
        P.item("?");
        P.monsters(2);
        P.flow(8, true);
        P.kick(1.5);
      },
      /* ナイターコース：レールとジャンプ台 */
      () => {
        open();
        P.flow(6, true);
        P.rock();
        P.item("helmet");
        P.rail(400);
        P.kick();
        shuffle([() => P.wind(900), () => P.log(2), P.rocks]);
        P.item("?");
        next(1);
        P.rail(460);
        P.rail(560, true);
        shuffle([() => P.kick(1), () => P.gap(230, true), () => P.log(2)]);
        P.item("?");
        P.monsters(2);
        P.rail(620, true);
        P.wind(1000);
        P.item("?");
        next(2);
        P.kick(1);
        shuffle([P.tall, () => P.rail(520, true), () => P.monsters(2)]);
        P.item("?");
        P.wind(1050);
        P.kick(1);
        P.rail(700, true);
        P.flow(8, true);
        P.kick(1.5);
      },
      /* ふぶきコース：モンスターが多くて、見えにくい。最後に晴れる */
      () => {
        open();
        P.flow(6, true);
        P.snowman();
        P.item("helmet");
        P.monsters(2);
        shuffle([() => P.wind(900), () => P.rock("rock1", true), () => P.gap(200, true)]);
        P.monsters(3);
        P.item("?");
        next(1);
        shuffle([() => P.monsters(3), () => P.gap(230, true), () => P.log(1), P.snowman]);
        P.item("?");
        P.ball();
        P.monsters(4);
        P.item("?");
        next(2);
        P.wind(1100);
        P.kick(1);
        shuffle([() => P.monsters(3), () => P.rail(520, true), P.tall]);
        P.item("?");
        P.monsters(3);
        P.flow(8, true);
        P.kick(1.5);
      },
    ];
    kit() ? kit().layout({ P, run, cliff, chasm, zone, zones, open, next, add, star, X, V, at, ob, deco, R, pick, shuffle }) : LAY[no]();
    const goal = X() + 60;
    run(260, 0.1);
    run(700, 0.02);
    run(2600, 0);

    /* 飾り */
    deco.push({ t: "start", x: START + 78, s: 0.92 });
    deco.push({ t: "gate", x: goal, s: 1 });
    for (let x = 60; x < goal - 200;) {
      if (Math.abs(x - START - 60) < 330) {
        x += 120;
        continue;
      }
      const z =
        zones[
          Math.max(
            0,
            zones.findLastIndex((q) => q.x <= x),
          )
        ].tod;
      if (R() < 0.72) tree(x, z === 0 && R() < 0.4 ? "ice" : null, 0.6 + R() * 0.5);
      if (z === 2 && R() < 0.5) deco.push({ t: "lamp", x: x + 90, s: 0.95 });
      if (z === 0 && R() < 0.35) deco.push({ t: pick(["flagR", "flagB"]), x: x + 120, s: 0.8 });
      x += 190 + R() * 330;
    }
    for (let i = 0; i < 9; i++) deco.push({ t: "lamp", x: goal + 170 + i * 210, s: 0.95 });
    deco.push({ t: "house1", x: goal + 620, s: 1 }, { t: "house3", x: goal + 1010, s: 0.95 }, { t: "house2", x: goal + 1400, s: 1.05 });
    ob.sort((a, b) => a.x - b.x);
    deco.sort((a, b) => a.x - b.x);
    return { gy, hole, ob, deco, zones, goal, end: X(), at, no };
  }
  const ground = (x) => C.at(x);
  const slope = (x) => (C.at(x + 9) - C.at(x - 9)) / 18;
  const isHole = (x) => C.hole[clamp(Math.round(x / DX), 0, C.hole.length - 1)] === 1;

  /* ============================================================
     すべる人
     ============================================================ */
  let mode = "off"; // off / title / count / run / paused / goal / dead / result
  let r = null;
  let st = null;
  let cam = null;
  let ts = 1; // 時間の速さ（決めの場面で、ゆっくりにする）
  let stop = 0; // ぶつかった瞬間の止め
  let hold = false;
  let fxs = [];
  let trail = [];
  let ball = null;
  let tod = 0; // 0 朝 1 夕 2 夜
  let todTo = 0;
  let gust = 0;
  let storm = 0; // ふぶきの強さ
  let clock = 0;

  function reset(seed) {
    dress = !quest && window.SnowQuest?.dress ? SnowQuest.dress(course) : null;
    C = build(seed ?? (Math.random() * 1e9) | 0);
    dress?.ready();
    r = {
      x: START,
      y: 0,
      v: 60,
      vx: 0,
      vy: 0,
      on: "g",
      rail: null,
      ang: 0,
      w: 0,
      base: 0,
      spin: 0,
      jumps: 0,
      air: 0,
      holdT: 9,
      buf: 0,
      coy: 0,
      inv: 0,
      hp: maxHp(),
      shield: 0,
      boost: 0,
      gog: 0,
      mag: 0,
      fever: 0,
      tok: 0,
      combo: 1,
      comboT: 0,
      cr: 0.1,
      crv: 0,
      bend: 0,
      bev: 0,
      wob: 0,
      oops: 0,
      yay: 0,
      sit: 0,
      tip: 0,
      piv: 0,
      grindT: 0,
      grindS: 0,
      lipT: 0,
      trick: 0,
      same: 0,
      len: 0, // 最後に押していた長さ
      rel: 9, // はなしてからの時間
      late: 0, // 着地のあと、はなすのを待つ時間
      land: 9, // あと何秒で着地か
      gust: 0, // 追い風の中
      pita: 0,
      kick: 0, // ピタッの加速
    };
    r.y = ground(r.x);
    st = {
      score: 0,
      stars: 0,
      flips: 0,
      maxCombo: 1,
      hits: 0,
      fevers: 0,
      time: 0,
      zone: -1,
      stomps: 0,
      starRow: 0,
      starT: 0,
      items: 0,
      pita: 0,
      pitaRow: 0,
      pitaBest: 0,
      spin2: 0,
      spin3: 0,
      grinds: 0,
      nears: 0,
      winds: 0,
      grabs: 0,
      dives: 0,
      bigs: 0,
      floats: 0,
      hint: 0,
      done: [],
    };
    cam = { y: r.y, z: 1, ax: 0, shake: 0, lead: 0 };
    fxs = [];
    trail = [];
    ball = null;
    tod = todTo = C.zones[0].tod;
    gust = 0;
    storm = C.zones[0].storm;
    ts = 1;
    stop = 0;
    hold = false;
  }
  const mult = () => r.combo * (r.gog > 0 ? 2 : 1) * (r.fever > 0 ? 2 : 1);
  function gain(n, label, x, y, big) {
    const p = n * mult();
    st.score += p;
    if (label !== null) pop((label ? label + " " : "") + "+" + num(p), x ?? r.x, y ?? r.y - 90, big);
    return p;
  }
  function chain(n = 1) {
    r.combo = Math.min(8, r.combo + n);
    r.comboT = 5;
    if (r.combo > st.maxCombo) {
      st.maxCombo = r.combo;
      if (r.combo === 5) say("調子いいじゃん。");
    }
  }
  const safe = () => r.fever > 0 || r.boost > 0;

  /* ── 操作 ── */
  function press() {
    if (mode !== "run") return;
    hold = true;
    r.holdT = 0;
    if (quest?.riding || quest?.ramp()) return; // 移動のミニゲーム中と、大ジャンプ台の「光る板」
    quest?.onJump();
    if (r.fly) return void (r.vy > -120 && snd.play("lift"));
    if (r.on || r.coy > 0) jump();
    else if (r.lipT > 0) bigAir();
    else if (r.jumps < 2) {
      r.third = 0;
      jump2();
    } else if (wear === "rainbow" && !r.third && !r.dive) {
      // にじのウェア：3段ジャンプ
      r.third = 1;
      jump2();
      for (let i = 0; i < 6; i++) burst(r.x - 24 + i * 9, r.y - 10, ["#ff5a5a", "#ffa63d", "#ffe14a", "#6fdc6a", "#5ab4ff", "#a07bff"][i], 3);
    } else if (r.land > 0.17 && !r.spin && !r.dive) dive();
    else r.buf = 0.14;
    tipDone(1);
  }
  function release() {
    if (hold && r) {
      r.len = r.holdT;
      r.rel = 0;
      if (r.late > 0 && r.on && mode === "run") pita();
      r.late = 0;
    }
    hold = false;
  }
  // 着地の瞬間に、指をはなせた
  function pita() {
    st.pita++;
    st.pitaRow++;
    st.pitaBest = Math.max(st.pitaBest, st.pitaRow);
    chain(1);
    const n = gain(POINT.pita[Math.min(5, st.pitaRow)] * (wear === "plain" ? 2 : 1), null);
    fxs.push({ k: "text", text: T("ピタッ") + (st.pitaRow > 1 ? " ×" + st.pitaRow : "!") + " +" + num(n), x: r.x + 6, y: r.y - 150, t: 0, life: 1.1, big: 2 });
    fxs.push({ k: "ring", x: r.x, y: r.y - 8, t: 0, life: 0.4, big: 1 }, { k: "pita", x: r.x, y: r.y - 2, t: 0, life: 0.36 });
    burst(r.x, r.y - 10, "#e6ff7c", 16);
    if (r.pita)
      r.kick = 95; // 着地の計算がすんでから足す
    else r.v = Math.min(r.v + 95, 900);
    r.crv = 3;
    r.late = 0;
    stop = 0.05;
    flash("#f1ffb4", 0.2);
    snd.play("pita", st.pitaRow);
    buzz(18);
    tipDone(3);
    const t = st.pita === 1 ? "……今の、きれい。" : st.pitaRow === 4 ? "……どうやったの、それ。" : "";
    if (t) setTimeout(() => mode === "run" && say(t), 950); // 「ピタッ」の文字が消えてから
  }
  // 跳ぶ強さ：速いほど、高く跳べる（ふつうの速さで 525。ころんだ後などの、おそい時は低い）
  const power = () => CONF.jump + (quest ? 15 : 0) + clamp((r.v / speedAt(0) - 1) * 150, -35, 150);
  function jump() {
    const th = Math.atan(r.on === "r" ? r.rail.k : slope(r.x));
    if (r.on === "r") endGrind();
    r.vx = r.v * Math.cos(th);
    r.vy = r.v * Math.sin(th) * 0.5 - power();
    takeoff();
    r.jumps = 1;
    r.rise = hold ? 1 : 0; // おしている間、高くのびる
    r.crv = -5.2;
    puff(r.x - 14, r.y, 9, 150);
    snd.play("jump");
  }
  function bigAir() {
    r.lipT = 0;
    r.pull = 1.6; // タイミングが合うと、コースの星が集まってくる（高く飛びすぎて取れない、をなくす）
    r.vy -= 250;
    r.crv = -6;
    fxs.push({ k: "ring", x: r.x, y: r.y - 6, t: 0, life: 0.4, big: 1 });
    gain(POINT.lip, T("ナイスジャンプ"), r.x, r.y - 110, 1);
    snd.play("jump2");
  }
  // 急降下：岩も敵も、上からこわせる
  function dive() {
    r.dive = 1;
    r.grab = 0;
    r.vy = Math.max(r.vy, 380);
    r.crv = 5;
    fxs.push({ k: "ring", x: r.x, y: r.y - 40, t: 0, life: 0.3 });
    snd.play("dive");
    tipDone(5);
  }
  function thud() {
    r.dive = 0;
    let n = 0;
    for (const o of near)
      if (BOX[o.t] && !o.gone && o.x - r.x < 175 && o.x - r.x > -70 && Math.abs(o.y - r.y) < 120) {
        smash(o, "");
        n++;
      }
    n += quest?.quake?.() || 0;
    puff(r.x + 40, r.y, 22, 420);
    fxs.push({ k: "ring", x: r.x, y: r.y - 6, t: 0, life: 0.4, big: 1 });
    cam.shake = Math.max(cam.shake, n ? 12 : 9);
    r.v = Math.min(r.v + 40, 900);
    snd.play("stomp");
    if (n) {
      st.dives += n;
      chain();
      gain(150 * n, T("ドスン"), r.x, r.y - 110, 1);
    }
  }
  /* もう1つのボタン（スノーボードだけ。右クリック・Xキー・スマホは右下のボタン）
     地面：ためて、はなすと大ジャンプ　空中：グラブ。着地の前にはなす */
  function alt() {
    if (mode !== "run" || quest || r.alt) return;
    r.alt = 1;
    r.on ? (r.charge = 0.001) : !r.dive && (r.grab = 0.001);
    if (r.grab) snd.play("lift");
  }
  function altUp() {
    if (!r?.alt) return;
    r.alt = 0;
    const c = r.charge;
    r.charge = 0;
    if (mode !== "run") return void (r.grab = 0);
    if (r.on && c) {
      const k = clamp((c - 0.1) / 0.5, 0, 1);
      jump();
      if (k > 0.3) {
        r.vy -= 420 * k; // ためきると、ふつうの3倍くらいの高さ
        r.crv = -7;
        st.bigs++;
        chain();
        gain(Math.round(k * 3) * 50, T("ためジャンプ"), r.x, r.y - 110, 1);
        puff(r.x, r.y, 16, 260);
        fxs.push({ k: "ring", x: r.x, y: r.y - 6, t: 0, life: 0.4, big: 1 });
        snd.play("spring");
      }
      tipDone(6);
    } else if (r.grab > 0.18) {
      st.grabs++;
      chain();
      r.trick = 0;
      gain(Math.min(20, Math.round(r.grab * 10)) * 40, T("グラブ"), r.x, r.y - 110, 1);
      burst(r.x, r.y - 40, "#e6ff7c", 10);
      snd.play("trick", 1);
      tipDone(6);
    }
    r.grab = 0;
  }
  function jump2() {
    r.jumps = 2;
    r.rise = 0;
    if (Math.abs(r.vy) < 170 && !r.gust) {
      // いちばん高い所でおすと、もっと高く「ふわり」
      r.vy = -CONF.jump2 * 1.16;
      r.crv = -5;
      r.twist = 0.46;
      st.floats++;
      chain();
      gain(100, T("ふわり"), r.x, r.y - 110, 1);
      burst(r.x, r.y - 30, "#bfe9ff", 14);
      fxs.push({ k: "ring", x: r.x, y: r.y - 6, t: 0, life: 0.4, big: 1 });
      snd.play("float");
      tipDone(4);
      return;
    }
    r.vy = Math.min(r.vy, 0) * 0.3 - CONF.jump2;
    r.crv = -4.2;
    fxs.push({ k: "ring", x: r.x, y: r.y - 6, t: 0, life: 0.34 });
    puff(r.x, r.y - 4, 7, 130);
    snd.play("jump2");
  }
  function takeoff() {
    r.rise = 0;
    r.on = null;
    r.rail = null;
    r.coy = 0;
    r.air = 0;
    r.base = r.ang;
    r.w = 0;
    r.spin = 0;
    r.late = 0;
    r.dive = 0;
    r.twist = 0;
    if (r.charge && r.alt) r.grab = 0.001; // ためたまま飛び出したら、グラブになる
    r.charge = 0;
    st.maxH = 0;
  }

  /* ── 動く足場（冒険モード） ──
     deck：上にだけ乗れる。amp・w・ph＝上下に動く大きさ・速さ・ずれ、crumble＝乗ってから落ちるまでの秒、
           ahead＝乗る前に落ちる（この時間だけ手前で）、ghost＝近づくと、固まって乗れるようになる */
  const live2 = (o) => !o.gone && !(o.vy > 0) && !(o.ghost && !o.solid);
  function decks(dt) {
    for (const o of near) {
      if (o.t !== "deck") continue;
      o.y0 ??= o.y;
      const riding = r.on === "r" && r.rail === o;
      if (o.cart) {
        // トロッコ：乗ると、線路の上をいっしょに走る。跳んでも、下でついてくる
        if (riding) o.go = 1;
        if (o.go) {
          o.x = clamp(r.x - 60, o.x, o.end);
          o.x2 = o.x + 122;
        }
        o.k = slope(o.x + 61);
        o.y = ground(o.x + 61) - 12 - 61 * o.k;
        continue;
      }
      if (o.train) {
        // 電車：乗ると、走り出す
        if (riding) o.train.go = 1;
        if (o.train.go && o.train.left > 0) {
          const d = r.v * 0.4 * dt;
          if (!o.n) o.train.left -= d;
          o.x += d;
          o.x2 += d;
          o.y += d * o.k;
        }
        continue;
      }
      if (o.wheel) {
        // 水車：円をえがいて回る
        const a = clock * o.wheel.w + o.ph;
        const x = o.wheel.x + Math.cos(a) * o.wheel.r - o.wheel.l / 2;
        if (riding) r.x += x - o.x;
        o.x = x;
        o.x2 = x + o.wheel.l;
        o.y = o.wheel.y + Math.sin(a) * o.wheel.r;
        continue;
      }
      if (o.amp && !o.vy) o.y = o.y0 + o.amp * Math.sin(clock * (o.w || 1.9) + (o.ph || 0));
      if (o.ghost && !o.solid && o.x - r.x < r.v * (o.pal ? 0.95 : 1.15) && !(r.x < o.pal)) {
        o.solid = 1;
        snd.play("star", 2);
      }
      const on = r.on === "r" && r.rail === o;
      if (o.crumble && on) o.wait ??= o.crumble;
      if (o.ahead && o.x - r.x < r.v * o.ahead) o.wait ??= 0.4;
      if (o.wait > 0 && (o.wait -= dt) <= 0) {
        o.vy = 30;
        puff((o.x + o.x2) / 2, o.y + 10, 5, 120);
      }
      if (o.vy) {
        o.vy += 1300 * dt;
        o.y += o.vy * dt;
        if (o.y > o.y0 + 900) o.gone = 1;
        if (on) {
          r.vx = r.v;
          r.vy = 0;
          takeoff();
          r.coy = 0.14;
        }
      }
    }
  }
  const grinding = () => r.on === "r" && !r.rail.deck; // 足場ではなく、レールの上

  /* ── 1こま進める ── */
  function step(dt) {
    clock += dt;
    if (mode === "run" && quest?.trip(dt)) return; // ロケットやワームホールで、移動している間
    if (kit()) decks(dt);
    const p = quest ? r.x / LENGTH : clamp(r.x / C.goal, 0, 1);
    let cruise = speedAt(p) * (r.boost > 0 ? (quest ? 1.2 : 1.4) : r.fever > 0 ? (quest ? 1.08 : 1.18) : 1);
    if (mode === "run") st.time += dt;
    if (mode === "goal") cruise = 0;
    const strong = safe();
    for (const k of ["inv", "boost", "gog", "mag", "fever", "buf", "coy", "lipT", "pull"]) if (r[k] > 0) r[k] = Math.max(0, r[k] - dt);
    if (strong && !safe()) r.inv = Math.max(r.inv, 1.1); // 無敵が切れた直後は、少しだけ守る
    if (r.comboT > 0 && (r.comboT -= dt) <= 0) r.combo = 1;
    if (st.starT > 0 && (st.starT -= dt) <= 0) st.starRow = 0;
    r.holdT += dt;
    r.rel += dt;
    if (r.twist > 0) r.twist = Math.max(0, r.twist - dt);
    if (r.charge) r.charge += dt;
    if (r.grab) {
      r.grab += dt;
      if (Math.random() < dt * 40) burst(r.x - 20, r.y - 30, "#e6ff7c", 1);
    }
    if (r.late > 0 && (r.late -= dt) <= 0) missPita("おそい");
    r.gust = near.some((o) => o.t === "wind" && r.x > o.x && r.x < o.x2) ? 1 : 0;
    const wind = near.find((o) => o.t === "wind" && !o.used && r.x > o.x && r.x < o.x2 - 120);
    if (wind && !r.on && r.vy < -200) {
      wind.used = 1;
      st.winds++;
      pop(T("追い風"), r.x, r.y - 110, 1);
      snd.play("wind");
    }
    // 上昇風：おしている間、うかぶ
    const lift = kit() && mode === "run" && near.some((o) => o.t === "fly" && r.x > o.x && r.x < o.x2);
    if (lift && !r.fly) {
      if (r.on) {
        if (r.on === "r") endGrind();
        r.vx = r.v;
        r.vy = -330;
        takeoff();
        puff(r.x, r.y, 18, 260);
      }
      r.jumps = 1;
      snd.play("wind");
    }
    if (!lift && r.fly) r.jumps = 1;
    r.fly = lift ? 1 : 0;
    storm += clamp(C.zones[Math.max(0, st.zone)].storm - storm, -dt * 0.55, dt * 0.55);
    for (const k of ["oops", "yay", "sit"]) if (r[k] > 0 && (k !== "sit" || r.on)) r[k] = Math.max(0, r[k] - dt);
    r.tip += ((r.on || r.spin ? 0 : clamp(r.vy / 1000, -0.34, 0.04)) - r.tip) * Math.min(1, dt * 9); // 空中で、板の先を上げる

    if (r.on) {
      const rail = r.on === "r";
      const th = Math.atan(rail ? r.rail.k : slope(r.x));
      const c = Math.cos(th);
      const n = Math.sin(th);
      if (mode === "goal") r.v = Math.max(0, r.v - 250 * dt);
      else
        r.v = clamp(
          r.v + ((cruise - r.v) * (r.v < 300 ? 2.4 : 1.25) + (rail && !r.rail.cart ? 0 : (n - 0.19) * (quest ? 250 : 460))) * dt,
          40,
          quest ? 600 : 980,
        );
      const nx = r.x + r.v * c * dt;
      if (rail) {
        r.x = nx;
        r.y = r.rail.y + (nx - r.rail.x) * r.rail.k;
        r.grindT += dt;
        if (r.rail.deck) {
          if (r.grindT > 0.05) {
            r.grindT = 0;
            puff(r.x - 24, r.y, 1, 90);
          }
        } else if (r.grindT > 0.09) {
          r.grindT = 0;
          r.grindS += gain(POINT.grind * (wear === "check" ? 2 : 1), null);
          for (let i = 0; i < 3; i++)
            fxs.push({ k: "spark", x: r.x - 20 + rnd(-8, 8), y: r.y, vx: -rnd(60, 260), vy: -rnd(20, 200), t: 0, life: rnd(0.18, 0.4), c: "#ffe27a" });
        }
        if (nx > r.rail.x2) {
          const old = r.rail;
          // となりに、つながった足場があれば、そのまま進む
          const next = old.deck && near.find((o) => o.t === "deck" && o !== old && live2(o) && Math.abs(o.x - old.x2) < 6 && Math.abs(o.y - r.y) < 12);
          if (next) {
            r.rail = next;
            r.y = next.y;
          } else if (old.deck && !isHole(nx) && Math.abs(ground(nx) - r.y) < 16) {
            r.on = "g";
            r.rail = null;
            r.y = ground(nx);
          } else {
            endGrind();
            r.vx = r.v * c;
            r.vy = old.deck ? 0 : -170;
            takeoff();
            if (old.deck) r.coy = 0.12;
          }
        }
      } else {
        const vy = r.v * n;
        const look = 0.12;
        let step1;
        const lip = C.lip && nx >= C.lip.x && r.x < C.lip.x + 40;
        const over = ground(nx + r.v * c * look) - (r.y + vy * look + 0.5 * CONF.gravity * look * look);
        if (lip) {
          r.x = nx;
          r.y = Math.min(ground(nx), C.lip.y);
          r.vx = r.v * c;
          r.vy = Math.min(vy, -r.v * 0.38) - 190 - C.lip.big * 90;
          C.lip.done = 1;
          takeoff();
          r.lipT = 0.16;
          r.crv = -5;
          puff(r.x, r.y, 16, 240);
          snd.play("jump");
          tip(2);
        } else if (kit() && isHole(nx) && (step1 = near.find((o) => o.t === "deck" && live2(o) && nx >= o.x - 12 && nx < o.x2 && Math.abs(o.y - r.y) < 16))) {
          // 地面から、つながった橋へ
          r.x = nx;
          r.on = "r";
          r.rail = step1;
          r.y = step1.y;
        } else if (isHole(nx) || (over > 11 && !C.lip)) {
          r.x = nx;
          r.y += vy * dt;
          r.vx = r.v * c;
          r.vy = vy;
          takeoff();
          r.coy = 0.11;
        } else {
          r.x = nx;
          r.y = ground(nx);
        }
      }
      r.ang += wrap(th - r.ang) * Math.min(1, dt * 16);
      if (r.on && r.buf > 0 && mode === "run") {
        r.buf = 0;
        jump();
      }
    } else {
      // 空中
      r.air += dt;
      // 長くおすほど、高く跳ぶ（1回目のジャンプは、0.09〜0.37秒のおしている間だけ のびる）
      if (!hold) r.rise = 0;
      const up = hold && r.vy < 0 && (r.rise ? r.air > 0.09 && r.air < 0.37 : r.holdT < 0.22) ? (r.rise ? 0.26 : 0.48) : 1;
      const G = CONF.gravity * (r.gust ? WIND : 1);
      if (r.fly) {
        const tilt = (slope(r.x) - 0.2) * r.vx; // 上り坂・下り坂に合わせる
        r.vy = clamp(r.vy + (hold ? -1500 : 950) * dt, -330 + tilt, 290 + tilt);
        const gy = ground(r.x);
        if (r.y > gy - 26) r.vy = Math.min(r.vy, -150 + tilt);
        if (r.y < gy - 330) r.vy = Math.max(r.vy, 60 + tilt);
        r.vx += (r.v - r.vx) * Math.min(1, dt * 3);
        if (Math.random() < dt * 26) puff(r.x - 10, r.y + 14, 1, 90);
      } else if (r.dive) {
        r.vy = Math.min(r.vy + 5200 * dt, 1080);
        if (Math.random() < dt * 60) puff(r.x - 12, r.y - 70, 1, 60);
      } else r.vy += G * (r.gust ? 1 : up) * dt;
      if (mode === "goal") r.vx *= 1 - 0.5 * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      // あと何秒で着くか
      let land = 1.2;
      for (let t = 0.05; t < 1.2; t += 0.05) {
        const fx = r.x + r.vx * t;
        const fy = r.y + r.vy * t + 0.5 * G * t * t;
        const step2 =
          kit() &&
          r.vy + G * t > 0 &&
          near.find((o) => ((o.t === "deck" && live2(o)) || o.t === "rail") && fx > o.x && fx < o.x2 && Math.abs(fy - (o.y + (fx - o.x) * o.k)) < 30);
        if (step2 || fy > ground(fx)) {
          land = t;
          break;
        }
      }
      r.land = land;
      const to = r.fly ? clamp(r.vy / 1500, -0.2, 0.2) : Math.atan(slope(r.x + r.vx * land));
      if (r.air > 0.3 && land > 0.5 && memory.dash.tip2 && mode === "run") tip(3);
      if (memory.dash.tip1 && mode === "run" && !r.fly && !r.spin) {
        if (r.jumps === 1 && r.vy > -260 && r.vy < -90 && land > 0.35) tip(4);
        else if (r.jumps === 2 && r.vy > -40 && land > 0.4 && memory.dash.tip4) tip(5);
      }
      // 長おしで回る。回り始めたら、着地までに必ず1周する（間に合わないときは、回り始めない）
      if (hold && r.holdT > (r.rise ? 0.4 : 0.19) && !r.spin && !r.fly && !r.dive && land > 0.5 && mode === "run") {
        r.spin = 1;
        snd.play("spin");
        tipDone(2);
      }
      if (r.spin) {
        const end = to - Math.PI * 2 * r.spin;
        const left = r.ang - end;
        const want = clamp(left / Math.max(0.05, land - 0.08), 10.4, 17);
        if (left > 0.3) r.w += (-want - r.w) * Math.min(1, dt * 15);
        else if (hold && land > 0.52) {
          r.spin++;
          snd.play("spin");
        } else r.w = clamp((end - r.ang) * 12, -13.5, 13.5);
      } else r.w = clamp((to - r.ang) * 10, -13.5, 13.5);
      r.ang += r.w * dt;
      st.maxH = Math.max(st.maxH || 0, ground(r.x) - r.y);
      // レールに乗る
      if (r.vy > 0 && mode === "run")
        for (const o of near) {
          if ((o.t !== "rail" && o.t !== "log" && !(o.t === "deck" && live2(o))) || r.x < (o.x1 ?? o.x) - 6 || r.x > o.x2) continue;
          const ry = o.y + (r.x - (o.x1 ?? o.x)) * o.k;
          if (r.y >= ry - 2 && r.y - r.vy * dt <= ry + 14 && (o.deck || Math.abs(wrap(r.ang - Math.atan(o.k))) < 1.25)) {
            landing(Math.atan(o.k));
            r.on = "r";
            r.v += r.kick;
            r.kick = 0;
            if (!o.deck) st.grinds++;
            r.rail = o.t !== "log" ? o : { x: o.x1, x2: o.x2, y: o.y, k: o.k, log: 1 };
            r.y = ry;
            r.grindS = 0;
            if (!o.deck) snd.play("rail");
            break;
          }
        }
      if (!r.on && r.y >= ground(r.x)) {
        if (isHole(r.x)) {
          if (r.y > ground(r.x) + 46) fall();
        } else if (r.y > ground(r.x) + 60 && r.vx > 0 && isHole(r.x - 40)) fall();
        else {
          r.y = ground(r.x);
          const th = Math.atan(slope(r.x));
          if (landing(th)) {
            r.v = Math.max(200, r.vx * Math.cos(th) + r.vy * Math.sin(th) * 0.55) + r.kick;
            r.kick = 0;
            r.on = "g";
          }
        }
      }
    }
    if (mode === "dead") return;
    r.piv += ((r.on ? 0 : 1) - r.piv) * Math.min(1, dt * 14);

    if (
      !quest &&
      r.on === "g" &&
      mode === "run" &&
      memory.dash.tip1 &&
      st.time > 5 &&
      !memory.dash.tip6 &&
      !near.some((o) => o.x > r.x && o.x < r.x + 500 && !["star", "token"].includes(o.t))
    )
      tip(6);
    objects(dt);
    if (ball) rollBall(dt);

    // 体のばね（しゃがみ・しなり・よろけ）
    const sit = r.charge
      ? 0.3 + clamp(r.charge / 0.6, 0, 1) * 0.4
      : grinding()
        ? 0.34
        : r.on
          ? 0.1 + clamp((r.v - 380) / 900, 0, 0.2)
          : r.vy < 0
            ? -0.04
            : 0.24;
    r.crv += ((sit - r.cr) * 190 - r.crv * 25) * dt;
    r.cr = clamp(r.cr + r.crv * dt, -0.32, 0.8);
    const lean = r.on ? clamp((r.v - 430) / 520, -0.3, 0.5) : clamp(-r.vy / 900, -0.6, 0.6);
    r.bev += ((lean - r.bend) * 120 - r.bev * 22) * dt;
    r.bend += r.bev * dt;
    r.wob = Math.max(0, r.wob - dt * 1.7);

    // 場所ごとの出来事
    const z = C.zones.findLastIndex((q) => r.x >= q.x);
    if (z > st.zone && mode === "run") enter(z);
    if (!kit() && tod !== todTo) tod = Math.min(todTo, tod + dt / 1.1);
    if (r.x >= C.goal && mode === "run") goalIn();
    quest ? quest.step(dt) : dress?.step(dt);
    const mark = trail[trail.length - 1];
    if (r.on === "g" && (!mark || r.x - mark[0] > 39)) trail.push([r.x - 26, ground(r.x - 26)]);
    else if (!r.on && mark) trail.push(null);
    if (trail.length > 150) trail.splice(0, 30);
    if (r.on === "g" && r.v > 200 && Math.random() < dt * (40 + r.v * 0.09))
      fxs.push({ k: "snow", x: r.x - 44, y: r.y - 2, vx: -rnd(40, 220), vy: -rnd(30, 190), r: rnd(2, 5.5), t: 0, life: rnd(0.3, 0.6) });
    if ((r.boost > 0 || r.fever > 0) && Math.random() < dt * 60)
      fxs.push({
        k: "spark",
        x: r.x - 50,
        y: r.y - rnd(0, 80),
        vx: -rnd(200, 520),
        vy: rnd(-40, 40),
        t: 0,
        life: rnd(0.2, 0.45),
        c: Math.random() < 0.5 ? "#d8f55e" : "#fff",
      });

    // カメラ（足場の上下の動きには、ついていかない）
    const gr = ground(r.x);
    const fy =
      quest?.high > 0.02 || quest?.zoom
        ? r.y
        : r.fly
          ? lerp(gr - 60, r.y, 0.45)
          : r.on === "r" && r.rail.deck
            ? lerp(gr, r.y, 0.55)
            : r.on
              ? r.y
              : lerp(Math.min(gr, r.y + 420), r.y, 0.42);
    cam.y += (fy - cam.y) * Math.min(1, dt * (r.on ? 8 : 5.5));
    cam.y = Math.min(cam.y, r.y - 132 + (AY() - 14) / cam.z); // 高く跳んでも、画面の上に出ない
    const zt = quest?.zoom ? quest.zoom : soft() ? 1 : 1 - clamp((gr - r.y - 170) / 1300, 0, 0.13);
    cam.z += (zt - cam.z) * Math.min(1, dt * 1.7);
    cam.lead += (clamp((r.v - 460) * 0.05, -10, 24) - cam.lead) * Math.min(1, dt * 2);
    cam.ax += ((quest?.back ? (tall ? 0.45 : 0.42) : ball ? 0.36 : tall ? 0.21 : 0.25) * VW - cam.ax) * Math.min(1, dt * 1.8);
    cam.shake = Math.max(0, cam.shake - dt * 34);
    gust = Math.max(0, gust - dt * 0.9);
  }

  function endGrind() {
    if (r.grindS > 0) {
      pop(T(r.rail.log ? "丸太" : "レール") + " +" + num(r.grindS), r.x, r.y - 96, 1);
      r.trick = 0;
      chain();
    }
    r.grindS = 0;
  }

  // 着地。向きが合っていれば true
  function landing(th) {
    const off = Math.abs(wrap(r.ang - th));
    const flips = Math.round((r.base - r.ang + wrap(r.ang - th)) / (Math.PI * 2));
    r.ang = th + wrap(r.ang - th);
    r.w = 0;
    r.jumps = 0;
    const hard = clamp(r.vy / 900, 0, 1);
    r.crv += 3 + hard * 7;
    puff(r.x, r.y, 5 + hard * 16, 120 + hard * 170);
    snd.play("land", hard);
    if (mode !== "run") return true;
    // ピタッ：長おししていた指を、着地の瞬間にはなしたか
    if (off <= 0.75 && r.air > PITA.air) {
      if (hold && r.holdT > PITA.hold) r.late = PITA.after;
      else if (!hold && r.len > PITA.hold && r.rel < 0.36) r.rel < PITA.before ? (r.pita = 1) : missPita("はやい");
    }
    if (off > 1.5) {
      hurt(null);
      r.v = 230;
      r.on = "g";
      return mode === "run";
    }
    if (r.dive) thud();
    if (r.grab > 0.12 && mode === "run") {
      // 着地の前にはなせなかった
      pop(T("はなすのが、おそい"), r.x, r.y - 100);
      r.v *= 0.8;
      r.wob = 0.7;
      r.oops = 0.5;
    }
    r.grab = 0;
    if (r.alt && !quest && r.on !== "r") r.charge = 0.001;
    if (flips > 0) {
      const f = Math.min(flips, 4);
      st.flips += flips;
      if (flips > 1) st.spin2++;
      if (flips > 2) st.spin3++;
      chain(f);
      r.same = r.trick === f ? Math.min(3, r.same + 1) : 0;
      r.trick = f;
      call(
        T(["", "1回転", "2回転！", "3回転！！", "とんでもない回転！！"][f]),
        "+" + num(gain(POINT.flip[f] * [1, 0.7, 0.5, 0.3][r.same], null)),
        f > 1 ? "gold" : "",
      );
      r.v += 30;
      if (st.flips === flips) say("……今の、見た？");
      snd.play("trick", f);
    }
    if (off > 0.75) {
      pop(T("おっとっと"), r.x, r.y - 100);
      r.v *= 0.75;
      r.wob = 0.7;
      r.oops = 0.5;
      r.combo = 1;
      st.pitaRow = 0;
    }
    if (r.pita) {
      pita();
      r.pita = 0;
    }
    return true;
  }
  function missPita(t) {
    st.pitaRow = 0;
    if (st.hint++ < 4) pop(T(t), r.x, r.y - 100);
  }

  /* ── ぶつかった ── */
  function hurt(o) {
    if (r.inv > 0 || mode !== "run" || quest?.zoom) return; // 空の旅の間は、あたらない
    if (r.shield) {
      r.shield = 0;
      r.inv = 1.1;
      call(T("守った！"), "", "");
      burst(r.x, r.y - 46, "#d8f55e", 18);
      snd.play("guard");
      stop = 0.06;
      cam.shake = 7;
      return;
    }
    if (quest?.won)
      st.hits--; // ボスに勝ったあとは、へらない
    else if (life()) r.hp--;
    st.hits++;
    st.pitaRow = 0;
    r.inv = quest ? 2.5 : 1.9;
    r.combo = 1;
    r.comboT = 0;
    r.v *= 0.55;
    r.vx *= 0.6;
    r.wob = 1;
    r.oops = 0.8;
    stop = 0.1;
    cam.shake = 15;
    flash("#ff5a6e", 0.3);
    puff(r.x + 16, r.y - 24, 20, 260);
    for (let i = 0; i < 6; i++) fxs.push({ k: "star", x: r.x, y: r.y - 50, vx: rnd(-260, 200), vy: -rnd(160, 420), t: 0, life: 0.8, s: 0.6, spin: rnd(-9, 9) });
    snd.play("hit");
    buzz(60);
    hearts();
    if (r.hp <= 0) {
      dead();
      return;
    }
    say(r.hp === 1 ? "……ここから、慎重に。" : st.hits === 1 ? "いたっ。" : "へ、平気だし。");
  }
  function fall() {
    // 割れ目に落ちた：雪ごとはね上げられて、向こう側へ
    const again = kit() && r.grace > clock; // 助けてもらった直後に、また落ちた
    const saved = r.shield || safe() || again;
    r.inv = 0;
    if (safe() || again) snd.play("jump2");
    else hurt(null);
    if (mode !== "run") return;
    const g2 = near.find((o) => o.t === "gap" && r.x > o.x - 40 && r.x < o.x2 + 80);
    // 谷に足場があれば、つぎの足場の上へもどす
    const step2 =
      kit() &&
      near.find((o) => ((o.t === "deck" && !o.ahead && !(o.vy > 0)) || o.t === "rail") && o.x2 - o.x > 90 && o.x + Math.min(90, (o.x2 - o.x) / 2) > r.x + 170);
    const x2 = step2 && (!g2 || step2.x < g2.x2) ? step2.x + Math.min(110, (step2.x2 - step2.x) * 0.45) : (g2 ? g2.x2 : r.x) + 120;
    if (step2) step2.solid = 1;
    r.vy = -900;
    r.vx = Math.max(260, (x2 - r.x) / 1.05);
    r.base = r.ang;
    r.jumps = 2;
    puff(r.x, ground(r.x) + 10, 26, 420);
    if (!saved) {
      r.inv = 2.3;
      r.oops = 1.2;
      r.sit = 0.75;
    }
    r.grace = clock + 2;
  }
  function smash(o, label = "バキッ") {
    o.gone = 1;
    const top = o.y - (ATLAS[o.t]?.[5] || 60) * 0.5;
    puff(o.x, top, 20, 330);
    for (let i = 0; i < 9; i++)
      fxs.push({
        k: "chunk",
        x: o.x + rnd(-24, 24),
        y: top + rnd(-24, 24),
        vx: rnd(-160, 420),
        vy: -rnd(120, 520),
        r: rnd(5, 13),
        t: 0,
        life: rnd(0.6, 1),
        c: /rock/.test(o.t) ? "#7488a4" : o.t === "log" ? "#9a653b" : "#e3f1ff",
        spin: rnd(-8, 8),
      });
    if (label) gain(POINT.smash, T(label), o.x, top - 40);
    snd.play("smash");
    cam.shake = Math.max(cam.shake, 6);
  }

  /* ── 物とのあたり ── */
  let near = [];
  const p0 = () => r.x / LENGTH;
  const BOX = { rock1: [33, 46], rock2: [22, 74], snowman: [23, 92], monster: [27, 98], log: [70, 46] };
  function gather() {
    near = [];
    for (const o of C.ob) {
      if ((o.x2 ?? o.x) < r.x - VW * 0.5 - 160) continue;
      if (o.x > r.x + VW * 1.15 + 200) break;
      if (!o.gone) near.push(o);
    }
  }
  function objects(dt) {
    gather();
    const mid = r.y - 44;
    for (const o of near) {
      const dx = o.x - r.x;
      if (o.t === "star" || o.t === "token") {
        const reach = r.pull > 0 ? 430 : r.fever > 0 || r.mag > 0 || quest?.song ? 270 : wear === "star" ? 135 : 0;
        const d = Math.hypot(dx, o.y - mid);
        if (reach && d < reach && dx > -120) {
          const k = Math.min(1, dt * ((r.pull > 0 ? 15 : 10) + (reach - d) * 0.05));
          o.x += (r.x + 12 - o.x) * k;
          o.y += (mid - o.y) * k;
        }
        if (Math.abs(dx) < 46 && Math.abs(o.y - mid) < 62) {
          o.gone = 1;
          if (o.t === "star") {
            st.stars++;
            st.starRow++;
            quest?.star?.();
            st.starT = 1.1;
            if (r.combo > 1) r.comboT = Math.min(5, r.comboT + 0.3);
            gain(POINT.star * (wear === "gold" ? 2 : 1), null);
            burst(o.x, o.y, "#ffe27a", 6);
            quest?.tune ? snd.play("note", quest.tune[(st.starRow - 1) % quest.tune.length]) : snd.play("star", st.starRow);
          } else {
            gain(POINT.token, null);
            burst(o.x, o.y, "#d8f55e", 12);
            if (r.fever <= 0) {
              if (!quest) r.tok++;
              if (quest) quest.charge(1);
              else if (r.tok >= 8) fever();
              else snd.play("token", r.tok);
            } else {
              r.fever = Math.min(maxFever(), r.fever + 0.8);
              snd.play("token", 8);
            }
            gauge();
          }
        }
      } else if (o.t === "item") {
        if (o.kind === "?" && dx < 700) o.kind = choose();
        if (Math.abs(dx) < 58 && Math.abs(o.y - mid) < 84) take(o);
      } else if (BOX[o.t]) {
        const lo = o.low ? 0.72 : 1;
        if (r.dive && Math.abs(dx) < BOX[o.t][0] + 24 && r.y > o.y - BOX[o.t][1] - 10) {
          smash(o, "");
          st.dives++;
          chain();
          gain(150, null);
          continue;
        }
        const w = BOX[o.t][0] * lo;
        const h = BOX[o.t][1] * lo;
        if (o.t === "log") {
          if (o.x1 === undefined) {
            o.x1 = o.x - 66;
            o.x2 = o.x + 66;
            const a = ground(o.x1);
            o.k = (ground(o.x2) - a) / 132;
            o.gy = o.y;
            o.y = a - 46;
          }
          if (r.on === "r" && r.rail.log) continue;
          if (Math.abs(dx) < w + 12 && r.y > o.y + (r.x - o.x1) * o.k + 13) hitOn(o);
          continue;
        }
        const top = o.y - h;
        if (Math.abs(dx) < w + 15) {
          const stompable = o.t === "monster" || o.t === "snowman";
          if (r.y > top + 7) {
            // 上から落ちてきたら、ふめる
            if (stompable && !r.on && r.vy > 60 && r.y < top + 46) {
              o.gone = 1;
              r.vy = -CONF.jump2 - (hold ? 110 : 30);
              r.jumps = 1;
              r.crv = 6;
              st.stomps++;
              r.trick = 0;
              chain();
              smash(o, "");
              gain(POINT.stomp, T("ふみっ"), o.x, top - 34, 1);
              snd.play("stomp");
              stop = 0.045;
            } else if (r.y > top + 14) hitOn(o);
          } else if (!o.passed && r.y > top - 26 && dx < 8) {
            o.passed = 1;
            st.nears++;
            r.trick = 0;
            chain();
            gain(POINT.near, T("ギリギリ"), o.x, top - 50);
          }
        }
      } else if (o.t === "spring") {
        // ばね：乗っても、上から落ちても、高くはねる
        o.sq = Math.max(0, (o.sq || 0) - dt * 2.2);
        if (Math.abs(dx) < 44 && r.y > o.y - (o.ramp ? 300 : 52) && (r.on || r.vy > 0 || o.ramp) && !(o.ramp && o.used) && mode === "run") {
          if (o.ramp) o.used = 1;
          if (r.on === "r") endGrind();
          r.vx = r.v;
          takeoff();
          r.y = Math.min(r.y, o.y - 40);
          r.vy = -(o.pow || 930) * (o.ramp ? quest.power(o) : 1);
          r.jumps = 1;
          r.crv = -6;
          r.v = Math.max(r.v, speedAt(p0()) * 0.96);
          r.vx = Math.max(r.vx, r.v);
          o.sq = 1;
          chain();
          puff(o.x, o.y, 12, 220);
          fxs.push({ k: "ring", x: o.x, y: o.y - 30, t: 0, life: 0.35, big: 1 });
          snd.play("spring");
        }
      } else if (o.t === "cannon") {
        o.sq = Math.max(0, (o.sq || 0) - dt * 1.6);
        if (Math.abs(dx) < 34 && r.y > o.y - 96 && !o.used && mode === "run") {
          o.used = 1;
          if (r.on === "r") endGrind();
          takeoff();
          r.x = o.x + 40;
          r.y = o.y - 60;
          r.v = Math.max(r.v, speedAt(p0()));
          r.vx = speedAt(p0()) * 1.5;
          r.vy = -780;
          r.jumps = 1;
          r.inv = Math.max(r.inv, 0.5);
          o.sq = 1;
          chain();
          puff(o.x + 80, o.y - 70, 26, 420);
          fxs.push({ k: "ring", x: o.x + 80, y: o.y - 70, t: 0, life: 0.4, big: 1 });
          cam.shake = Math.max(cam.shake, 11);
          snd.play("boom");
        }
      } else if (o.t === "door") {
        if (o.open) o.open = Math.min(1, o.open + dt * 3);
        else if (Math.abs(dx) < 36 && r.y > o.y - o.h + 8) {
          smash(o, "");
          if (!safe() && !r.dive) hurt(null);
        }
      } else if (o.t === "bar") {
        // 回る氷のぼう
        const a = clock * o.w + o.ph;
        for (let i = 1; i <= o.n; i++) {
          const bx = o.x + Math.cos(a) * i * 27;
          const by = o.y + Math.sin(a) * i * 27;
          if (Math.abs(bx - r.x) < 26 && by > r.y - 88 && by < r.y + 6) {
            if (!safe()) hurt(null);
            break;
          }
        }
      } else if (o.t === "gate") {
        // 上と下の氷の柱。すき間を通る
        if (Math.abs(dx) < 30 && (r.y - 74 < o.y - o.h / 2 || r.y > o.y + o.h / 2)) {
          if (safe()) o.gone = 1;
          else hurt(null);
        } else if (!o.passed && dx < -30) {
          o.passed = 1;
          chain();
          gain(POINT.near, null);
          snd.play("star", 4);
        }
      } else if (o.t === "ballstart" && dx < 0) {
        o.gone = 1;
        ball = { x: r.x - 620, d: 620, rot: 0, t: 0 };
        call(quest ? quest.chaseName : T(C.no % 3 === 2 && IMG.chaser ? "うしろ！　樹氷モンスター！" : "うしろ！　大雪玉！"), "", "warn");
        snd.play("warn");
        buzz(120);
      } else if (o.t === "lip" && dx < 120 && dx > -60) {
        if (!o.done) C.lip = o;
      }
    }
    if (C.lip && (C.lip.done || r.x > C.lip.x + 40)) C.lip = null;
  }
  function hitOn(o) {
    if (r.inv > 0 && !safe()) return;
    if (safe()) smash(o);
    else {
      if (o.t !== "rock1" && o.t !== "rock2") smash(o, "");
      else o.gone = 0;
      hurt(o);
    }
  }
  function choose() {
    if (r.hp < maxHp() && Math.random() < 0.65) return "cocoa";
    const a = ["goggles", "wax", "magnet"];
    if (!r.shield) a.push("helmet");
    return a[Math.floor(Math.random() * a.length)];
  }
  const ITEM = {
    helmet: ["ヘルメット", "1回だけ、守ってくれる"],
    goggles: ["ゴーグル", "点が2倍"],
    wax: ["ワックス", "スピードアップ。ぶつかっても平気"],
    magnet: ["じしゃく", "星が集まってくる"],
    cocoa: ["ココア", "ハートが1つ回復"],
  };
  function take(o) {
    o.gone = 1;
    st.items++;
    let note = ITEM[o.kind][1];
    if (o.kind === "helmet") r.shield = 1;
    if (o.kind === "goggles") r.gog = CONF.item;
    if (o.kind === "wax") {
      r.boost = CONF.boost;
      r.v = Math.max(r.v, 640);
    }
    if (o.kind === "magnet") r.mag = CONF.item;
    if (o.kind === "cocoa") {
      if (r.hp < maxHp()) r.hp++;
      else {
        gain(500, null);
        note = "ハートは満タン。+500";
      }
      hearts();
    }
    gain(POINT.item, null);
    call(T(ITEM[o.kind][0]), T(note), "item", o.kind);
    burst(o.x, o.y, "#d8f55e", 22);
    fxs.push({ k: "ring", x: o.x, y: o.y, t: 0, life: 0.45, big: 1 });
    snd.play("item");
  }
  function fever() {
    r.tok = 0;
    r.yay = 0.9;
    r.fever = maxFever();
    st.fevers++;
    chain(1);
    cutin();
    ts = 0.22;
    snd.play("fever");
    flash("#e9ff8b", 0.5);
    buzz(90);
    $("sdSay").hidden = true;
    setTimeout(() => mode === "run" && say("いくよ！"), 1000);
  }
  function rollBall(dt) {
    ball.t += dt;
    const near2 = tall ? 178 : 236;
    const want = ball.end ? 60 : r.inv > 0.6 ? near2 * 0.72 : near2 + Math.sin(ball.t * 1.3) * 26;
    ball.d += (want - ball.d) * Math.min(1, dt * (ball.d > near2 + 80 ? 1.9 : 2.4));
    const px = ball.x;
    ball.x = r.x - ball.d;
    ball.rot += (ball.x - px) / 118;
    ball.y = ground(ball.x) - 112;
    if (Math.random() < dt * 40)
      fxs.push({
        k: "snow",
        x: ball.x - 60 + rnd(-20, 20),
        y: ground(ball.x - 60),
        vx: rnd(-60, 160),
        vy: -rnd(60, 300),
        r: rnd(4, 11),
        t: 0,
        life: rnd(0.4, 0.8),
      });
    if (!ball.end && C.ob.some((o) => o.t === "ballend" && r.x > o.x + 190)) ball.end = ball.t;
    if (ball.end && isHole(ball.x)) {
      for (let i = 0; i < 46; i++)
        fxs.push({
          k: i % 3 ? "snow" : "chunk",
          x: ball.x + rnd(-90, 90),
          y: ball.y + rnd(-60, 90),
          vx: rnd(-320, 520),
          vy: -rnd(120, 780),
          r: rnd(6, 20),
          t: 0,
          life: rnd(0.7, 1.3),
          c: "#eaf3fd",
          spin: rnd(-6, 6),
        });
      ball = null;
      cam.shake = 20;
      snd.play("boom");
      chain(2);
      call(T("にげきった！"), "+" + num(gain(POINT.ball, null)), "gold");
    } else if (ball.end && ball.t - ball.end > 3) ball = null;
  }
  function enter(z) {
    st.zone = z;
    todTo = C.zones[z].tod;
    if (z && !kit()) gust = 1;
    if (!z || !quest || z < quest.scenes) zoneName(z);
    const t = dress
      ? dress.say[z]
      : [
          ["ついてきて。", 0, "……街の灯り。もうすぐ。"],
          ["夜の雪も、わるくないでしょ。", 0, 0],
          ["……見えにくい。はなれないで。", 0, "……やんだ。ほら、見て。"],
        ][C.no][z];
    if (t && !quest) z ? setTimeout(() => mode === "run" && say(t), 1500) : say(t);
    snd.zone(todTo);
  }
  function goalIn() {
    mode = "goal";
    st.goalT = 0;
    r.fever = r.boost = r.gog = r.mag = 0;
    hud.classList.remove("fever");
    ts = 0.35;
    const left = r.hp * POINT.heart;
    st.bonus = left + (st.hits ? 0 : POINT.clean);
    st.score += st.bonus;
    call(T("ゴール！"), "+" + num(st.bonus), "goal");
    $("sdSay").hidden = true;
    setTimeout(() => mode === "goal" && say("……着いた。ココア、飲も。"), 1250); // 「ゴール！」が消えてから
    snd.play("goal");
    flash("#ffffff", 0.6);
    hudOff();
  }
  function dead() {
    mode = "dead";
    st.deadT = 0;
    ts = 0.5;
    // ぶつかった物からは、うしろへはね返る。谷では、そのまま落ちる
    const wall = near.some((o) => (BOX[o.t] || o.t === "door") && !o.gone && o.x > r.x - 20 && o.x - r.x < 120 && Math.abs(o.y - r.y) < 130);
    const pit = isHole(r.x) && r.y > ground(r.x) + 10;
    r.vx = pit ? r.vx * 0.3 : wall ? -110 : Math.max(60, (r.on ? r.v : r.vx) * 0.42);
    r.vy = pit ? Math.max(r.vy, 60) : r.on || r.y > ground(r.x) - 40 ? -430 : Math.min(r.vy, -120);
    r.on = null;
    r.rail = null;
    r.spin = r.grab = r.dive = r.fly = r.charge = 0;
    st.down = 0; // 1 雪にささった・2 谷に落ちた
    puff(r.x, r.y, 18, 260);
    snd.play("lose");
    hudOff();
    $("sdZone").hidden = true;
  }
  // やられたあとの動き：転がって、雪にささる（谷なら、下へ落ちていく）
  function tumble(dt) {
    if (st.down) return;
    r.oops = 1;
    r.vy += CONF.gravity * dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.ang += (r.vx < 0 ? -5 : 7) * dt;
    const gy = ground(r.x);
    if (isHole(r.x) || (r.y > gy + 60 && r.vy > 0)) {
      if (r.y < gy + 430) return;
      st.down = 2;
      puff(r.x, gy + 120, 30, 420);
      snd.play("land", 1);
    } else if (r.y >= gy && r.vy > 0) {
      r.y = gy;
      st.down = 1;
      puff(r.x, r.y, 40, 380);
      snd.play("stomp");
      say("……むぐぐ。");
    } else return;
    st.downT = st.deadT;
  }

  /* ============================================================
     効果（雪けむり・きらきら・文字）
     ============================================================ */
  function puff(x, y, n, v) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * rnd(0.05, 0.95);
      const q = v * rnd(0.3, 1);
      fxs.push({ k: "snow", x: x + rnd(-14, 14), y: y - rnd(0, 6), vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.8, r: rnd(3, 9), t: 0, life: rnd(0.35, 0.8) });
    }
  }
  function burst(x, y, c, n) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + rnd(-0.2, 0.2);
      const q = rnd(90, 260);
      fxs.push({ k: "spark", x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, life: rnd(0.25, 0.5), c });
    }
  }
  let popT = -1;
  let popN = 0;
  function pop(text, x, y, big) {
    popN = clock - popT < 0.4 ? (popN + 1) % 4 : 0;
    popT = clock;
    fxs.push({ k: "text", text, x: r.x + 6, y: Math.min(y, r.y - 116) - popN * 31, t: 0, life: 1, big });
  }
  let flashC = "";
  let flashA = 0;
  const flash = (c, a) => ((flashC = c), (flashA = a * (softer() ? 0.15 : quest ? 0.25 : 0.6)));
  const buzz = (ms) => {
    try {
      navigator.vibrate?.(ms);
    } catch {}
  };
  function moveFx(dt) {
    let n = 0;
    for (const f of fxs) {
      f.t += dt;
      if (f.t >= f.life) continue;
      if (f.k === "text") f.x += (r.on ? r.v : r.vx) * 0.8 * dt;
      if (f.vx !== undefined) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += (f.k === "spark" ? 240 : f.k === "fire" ? 150 : 760) * dt;
        if (f.k === "fire") {
          f.vx *= 1 - 1.5 * dt;
          f.vy *= 1 - 1.5 * dt;
        }
      }
      fxs[n++] = f;
    }
    fxs.length = n;
    if (n > 420) fxs.splice(0, n - 420);
    flashA = Math.max(0, flashA - dt * 1.4);
  }

  /* ============================================================
     画面
     ============================================================ */
  let VW = 1000; // 画面の幅・高さ（ゲームの中の単位）
  let VH = 600;
  let S = 1; // 1単位が何pxか
  let tall = false;
  let HY = 300;
  function fit() {
    if (view !== "dash") return;
    const w = cv.clientWidth || innerWidth;
    const h = cv.clientHeight || innerHeight;
    tall = w / h < 0.95;
    VW = tall ? 670 : (w / h) * (h < 480 ? 500 : 650); // パソコンは、少し引いて見せる（やつもりんが大きすぎないように。先も見やすい）
    const css = w / VW;
    VH = h / css;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2600000 / (w * h))) * quality;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    S = css * dpr;
    HY = VH * (tall ? 0.44 : 0.47);
    if (cam) cam.ax ||= VW * 0.25;
    $("dash").style.setProperty("--u", css + "px");
  }
  const AY = () => VH * (tall ? (mode === "title" ? 0.5 : 0.63) : 0.62);

  const PAL = {
    haze: ["#d9edfd", "#f0a58f", "#2b5a92"],
    hill1: ["#d3e7fa", "#9a78b4", "#1b3a70"],
    hill1b: ["#b4d3f1", "#7c5fa0", "#142c5a"],
    hill2: ["#eaf4fe", "#c79cc0", "#2a5191"],
    hill2b: ["#bcd9f4", "#9674ac", "#1a3a70"],
    snow: ["#ffffff", "#fff1ec", "#e2edff"],
    snow2: ["#cfe6fb", "#e6bcd2", "#94b6e8"],
    snow3: ["#8fc0ec", "#a988c4", "#3c66ac"],
    line: ["#a9cff2", "#cf9fc6", "#6d93d2"],
    shade: ["#6fa6dc", "#8a69ad", "#1d3f7c"],
    ice: ["#2c66a8", "#4a3a7c", "#0d2550"],
  };
  let pal = {};
  let palAt = -1;
  function colors() {
    if (kit()) tod = kit().tod;
    const t = Math.round(tod * 40) / 40;
    if (t === palAt) return;
    palAt = t;
    const i = Math.min(1, Math.floor(t));
    for (const k in PAL) pal[k] = mix(PAL[k][i], PAL[k][i + 1], t - i);
  }
  // 時間の境目では、2枚を重ねて少しずつ変える
  const layers = (f) => {
    const i = Math.min(2, Math.floor(tod));
    const t = tod - i;
    f(i, 1);
    if (t > 0.01) f(i + 1, t);
  };

  // 遠くの絵：hz＝山すその位置（px）、sky＝その上に見せたい空の高さ（px）
  const PAINT = [
    { k: "day", hz: 405, sky: [400, 405], top: "#0a63d2", flip: 0 },
    { k: "dusk", hz: 800, sky: [500, 780], top: "#33468f", flip: 1 },
    { k: "night", hz: 1190, sky: [650, 1100], top: "#050d24", flip: 1 },
  ];
  function paintFar() {
    if (!kit()) return paintSky();
    kit().far(paintSky); // paintSky＝いつもの雪山の絵
  }
  function paintSky() {
    layers((i, a) => {
      const P = PAINT[i];
      const im = IMG[P.k];
      if (!im) {
        g.globalAlpha = a;
        g.fillStyle = P.top;
        g.fillRect(0, 0, VW, VH);
        g.globalAlpha = 1;
        return;
      }
      const k = Math.max(HY / lerp(P.sky[0], P.sky[1], tall ? 1 : 0), (VW * 1.1) / (im.width * (P.flip ? 2 : 1)));
      const w = im.width * k;
      const h = im.height * k;
      const y = HY - P.hz * k;
      const z0 = C.zones.find((q) => q.tod === i)?.x ?? 0;
      const z1 = C.zones.find((q) => q.tod > i)?.x ?? C.goal + 1500;
      const pan = clamp((r.x - z0) / (z1 - z0), 0, 1);
      const x = -(w * (P.flip ? 2 : 1) - VW) * (P.flip ? pan * 0.45 : 0.1 + pan * 0.6);
      g.globalAlpha = a;
      if (y > 0) {
        g.fillStyle = P.top;
        g.fillRect(0, 0, VW, y + 2);
      }
      g.drawImage(im, x, y, w + 0.6, h);
      if (P.flip && x + w < VW) {
        g.save();
        g.translate(x + w * 2, 0);
        g.scale(-1, 1);
        g.drawImage(im, 0, y, w + 0.6, h);
        g.restore();
      }
      g.globalAlpha = 1;
    });
    const l = g.createLinearGradient(0, HY - 60, 0, HY + 90);
    l.addColorStop(0, pal.haze.replace("rgb", "rgba").replace(")", ",0)"));
    l.addColorStop(1, pal.haze);
    g.globalAlpha = 0.75;
    g.fillStyle = l;
    g.fillRect(0, HY - 60, VW, VH);
    g.globalAlpha = 1;
  }

  // 中くらいの丘と木。d＝0 遠い 1 近い
  const HILL = [
    { p: 0.07, y: () => HY + 26, k: 0.05, a: [14, 0.004, 9, 0.011], gap: 27, s: [0.24, 0.4], c: ["hill1", "hill1b"] },
    { p: 0.24, y: () => lerp(HY, AY(), 0.55) + 6, k: 0.13, a: [16, 0.003, 8, 0.009], gap: 74, s: [0.42, 0.78], c: ["hill2", "hill2b"] },
  ];
  const hash = (n) => {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  function hills() {
    if (kit()?.inside || kit()?.sky) return; // 建物の中・空の上
    const lift = clamp((ground(r.x) - cam.y) * 0.05, -6, 26); // 高く飛ぶと、遠くの丘が下がる
    HILL.forEach((L, d) => {
      const off = r.x * L.p;
      const top = (sx) => L.y() + (sx - VW * 0.3) * L.k + Math.sin((sx + off) * L.a[1]) * L.a[0] + Math.sin((sx + off) * L.a[3] + 2) * L.a[2] + lift * (d + 1);
      const n0 = Math.floor((off - 90) / L.gap);
      const n1 = Math.ceil((off + VW + 90) / L.gap);
      for (let n = n0; n <= n1; n++) {
        const h = hash(n + d * 977);
        const sx = n * L.gap - off + (hash(n * 3 + d) - 0.5) * L.gap * 0.8;
        if (h < 0.12) continue;
        const h2 = hash(n * 7 + d * 31);
        layers((t, a) => {
          let kind = kit()?.plant ? kit().plant : h2 < 0.4 ? "pineD" : h2 < 0.75 ? "pineE" : "pineA";
          let s = lerp(L.s[0], L.s[1], hash(n * 13));
          if (t === 0 && h2 > 0.62) kind = "ice";
          if (d === 1 && t === 2 && h > 0.55 && !kit()) {
            kind = h2 < 0.4 ? "house2" : h2 < 0.7 ? "house1" : "house3";
            s = 0.4 + h2 * 0.12;
          }
          if (kind === "pineA") s *= 0.7;
          const im = TINT[kind]?.[t][d];
          if (!im || (kit() && kit().trees < 0.01)) return;
          const w = ATLAS[kind][4] * s;
          const q = ATLAS[kind][5] * s;
          g.globalAlpha = kit() ? a * kit().trees : a;
          g.drawImage(im, sx - w / 2, top(sx) - q + 5 * s + 3, w, q);
        });
      }
      g.globalAlpha = 1;
      const y0 = L.y() - 20;
      const f = g.createLinearGradient(0, y0, 0, y0 + 190);
      f.addColorStop(0, pal[L.c[0]]);
      f.addColorStop(1, pal[L.c[1]]);
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(0, VH);
      for (let x = 0; x <= VW + 24; x += 24) g.lineTo(x, top(x));
      g.lineTo(VW, VH);
      g.fill();
    });
  }

  function world() {
    const z = cam.z;
    // 小さいゆれは出さない。大きいときだけ、ゆっくり上下に
    const sh = softer() ? 0 : Math.max(0, cam.shake - (quest ? 17 : 7)) * 0.62 * Math.sin(clock * 34);
    const ax = cam.ax + cam.lead;
    const ay = AY() + sh;
    const x0 = r.x - ax / z - 60;
    const x1 = r.x + (VW - ax) / z + 80;
    const bottom = cam.y + (VH - ay) / z + 30;
    g.save();
    g.translate(ax, ay);
    g.scale(z, z);
    g.translate(-r.x, -cam.y);

    // うしろの飾り
    for (const o of C.deco) {
      if (o.t === "sign" || o.t === "grave" || o.t === "shop") {
        if (Math.abs(o.x - r.x) < 1700) kit()?.sign(o);
        continue;
      }
      if (o.x < x0 - 260) continue;
      if (o.x > x1 + 260) break;
      const y = ground(o.x) + 10;
      if (o.t[0] === "h" && tod > 1) glow(o.x, y - 80, 230, "255,196,110", 0.42 * (tod - 1));
      if (TINT[o.t]) {
        layers((t, a) => {
          g.globalAlpha = a;
          const w = ATLAS[o.t][4] * o.s;
          const h = ATLAS[o.t][5] * o.s;
          g.drawImage(TINT[o.t][t][2], o.x - w / 2, y - h + 6 * o.s, w, h);
        });
        g.globalAlpha = 1;
      } else {
        if (o.t === "lamp" && tod > 1) glow(o.x, y - 96 * o.s, 78, "255,214,120", 0.6 * (tod - 1));
        spr(o.t, o.x, y, o.s);
      }
    }
    if ((mode === "dead" || (mode === "result" && !st.goal)) && st.down === 1) stuck();
    // 追い風：流れる線
    for (const o of near) {
      if (o.t !== "wind") continue;
      g.lineCap = "round";
      for (let i = 0; i < 26; i++) {
        const sp = calm ? 0 : 420 + hash(i * 5) * 380;
        const L = o.x2 - o.x + 200;
        const u = (hash(i * 3 + 1) * L + clock * sp) % L;
        const x = o.x - 60 + u;
        const h = 24 + hash(i * 11) * 290;
        const len = 60 + hash(i * 7) * 110;
        const fade = Math.sin(clamp(u / L, 0, 1) * Math.PI);
        g.globalAlpha = 0.85 * fade;
        g.strokeStyle = i % 4 ? (tod < 0.6 ? "#4aa3ea" : "#ffffff") : "#d8f55e";
        g.lineWidth = i % 4 ? 3 : 5;
        const y = ground(x) - h;
        g.beginPath();
        g.moveTo(x - len, y + len * -0.12);
        g.quadraticCurveTo(x - len * 0.4, y - 12 - len * 0.05, x, y);
        g.stroke();
      }
      g.globalAlpha = 1;
    }

    // 割れ目の中
    const i0 = Math.max(0, Math.floor(x0 / DX));
    const i1 = Math.min(C.gy.length - 1, Math.ceil(x1 / DX));
    for (const o of near) {
      if (o.t !== "gap") continue;
      if (o.wide && kit()) {
        // 広い谷：うしろの景色が、下へいくほど、かすんで見える（坂のかたむきに合わせる）
        const a = ground(o.x);
        const k = (ground(o.x2) - a) / (o.x2 - o.x);
        const f = g.createLinearGradient(0, 14, 0, 420);
        const c = pal.ice.replace("rgb", "rgba");
        f.addColorStop(0, c.replace(")", ",0)"));
        f.addColorStop(0.45, c.replace(")", ",.5)"));
        f.addColorStop(1, c.replace(")", ",.92)"));
        g.save();
        g.transform(1, k, 0, 1, o.x, a);
        g.fillStyle = f;
        g.fillRect(-10, 14, o.x2 - o.x + 20, 1400);
        g.restore();
        continue;
      }
      const a = ground(o.x);
      const b = ground(o.x2);
      const f = g.createLinearGradient(0, a, 0, a + 300);
      f.addColorStop(0, pal.shade);
      f.addColorStop(0.3, pal.ice);
      f.addColorStop(1, "#050d22");
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(o.x - 24, a + 20);
      g.lineTo(o.x2 + 24, b + 20);
      g.lineTo(o.x2 + 24, bottom + 40);
      g.lineTo(o.x - 24, bottom + 40);
      g.fill();
      // 奥の氷の壁と、つらら
      g.fillStyle = pal.snow3;
      for (let i = 0; i < 9; i++) {
        const u = (i + 0.5) / 9;
        const x = lerp(o.x - 10, o.x2 + 10, u);
        const h = 26 + hash(i + o.x) * 62;
        g.globalAlpha = 0.5;
        g.beginPath();
        g.moveTo(x - 17, lerp(a, b, u) + 18);
        g.lineTo(x + 17, lerp(a, b, u) + 18);
        g.lineTo(x + 2, lerp(a, b, u) + 18 + h);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    // 雪の地面
    const f = g.createLinearGradient(0, cam.y - 40, 0, cam.y + 330);
    f.addColorStop(0, pal.snow);
    f.addColorStop(0.3, pal.snow2);
    f.addColorStop(1, pal.snow3);
    let open = false;
    const line = [];
    const body = () => {
      if (!open) return;
      open = false;
      const last = line[line.length - 1];
      g.lineTo(last[0] + (last[2] ? 8 : 0), last[1] + 26);
      g.lineTo(last[0] - (last[2] ? 10 : 0), bottom + 40);
      g.closePath();
      g.fillStyle = f;
      g.fill();
    };
    for (let i = i0; i <= i1; i++) {
      const x = i * DX;
      const y = C.gy[i];
      if (C.hole[i]) {
        if (open) line[line.length - 1][2] = 1;
        body();
        continue;
      }
      if (!open) {
        open = true;
        const cut = i > i0;
        g.beginPath();
        g.moveTo(x + (cut ? 12 : 0), bottom + 40);
        g.lineTo(x - (cut ? 8 : 0), y + 26);
        line.push([x, y, 0, 1]);
      } else line.push([x, y, 0, 0]);
      g.lineTo(x, y);
    }
    body();
    for (const o of near) {
      if (o.t !== "gap") continue;
      for (const [x, d] of [
        [o.x - 1, -1],
        [o.x2 + 1, 1],
      ]) {
        const y = ground(x);
        const f2 = g.createLinearGradient(x, 0, x + d * 24, 0);
        f2.addColorStop(0, pal.shade);
        f2.addColorStop(1, pal.shade.replace("rgb", "rgba").replace(")", ",0)"));
        g.globalAlpha = 0.45;
        g.fillStyle = f2;
        g.fillRect(Math.min(x, x + d * 24), y + 24, 24, bottom - y);
        g.globalAlpha = 1;
      }
    }
    // 表面の光と、中の筋
    const path = (dy) => {
      g.beginPath();
      for (const q of line) q[3] ? g.moveTo(q[0], q[1] + dy) : g.lineTo(q[0], q[1] + dy);
    };
    g.lineJoin = g.lineCap = "round";
    g.lineWidth = 7;
    g.strokeStyle = pal.snow;
    path(2);
    g.stroke();
    g.strokeStyle = pal.line;
    for (const [dy, w, a] of [
      [24, 3.5, 0.55],
      [62, 3, 0.34],
      [120, 3, 0.22],
      [200, 3, 0.14],
    ]) {
      g.globalAlpha = a;
      g.lineWidth = w;
      path(dy);
      g.stroke();
    }
    g.globalAlpha = 1;
    quest?.surface(line);
    // 雪のきらめき
    g.fillStyle = "#fff";
    for (let n = Math.floor(x0 / 74); n < x1 / 74; n++) {
      const w = Math.max(0, Math.sin(clock * 2.6 + hash(n) * 40)) ** 8;
      if (w < 0.05) continue;
      const x = (n + hash(n * 3)) * 74;
      if (isHole(x)) continue;
      const y = ground(x) + 16 + hash(n * 9) ** 2 * 250;
      const q = (4 + hash(n * 5) * 7) * w;
      g.globalAlpha = w;
      g.beginPath();
      g.moveTo(x, y - q);
      g.quadraticCurveTo(x, y, x + q, y);
      g.quadraticCurveTo(x, y, x, y + q);
      g.quadraticCurveTo(x, y, x - q, y);
      g.quadraticCurveTo(x, y, x, y - q);
      g.fill();
    }
    g.globalAlpha = 1;
    // 滑った跡
    g.strokeStyle = pal.shade;
    g.globalAlpha = 0.5;
    g.lineWidth = 4;
    g.beginPath();
    let pen = false;
    for (const q of trail) {
      if (!q) {
        pen = false;
        continue;
      }
      if (q[0] < x0) continue;
      pen ? g.lineTo(q[0], q[1] + 2.5) : g.moveTo(q[0], q[1] + 2.5);
      pen = true;
    }
    if (pen && r.on === "g") g.lineTo(r.x - 40, ground(r.x - 40) + 2.5);
    g.stroke();
    g.globalAlpha = 1;

    // 物
    // 建物は、道の上の物より先にかく
    // 雲の上にいる間は、下の地面の物をかかない
    const low = quest?.high > 0.25 ? r.y + 330 : Infinity;
    for (const o of near) if (o.kind === "roof" && !o.gone && o.y < low) thing(o);
    for (const o of near) if (o.kind !== "roof" && !o.gone && o.y < low) thing(o);
    if (ball) {
      g.globalAlpha = 0.3;
      g.fillStyle = pal.ice;
      g.beginPath();
      g.ellipse(ball.x, ground(ball.x) + 6, 96, 13, Math.atan(slope(ball.x)), 0, 7);
      g.fill();
      g.globalAlpha = 1;
      if (quest) quest.chase(ball);
      else if (C.no % 3 === 2 && IMG.chaser) {
        // ふぶきコースは、樹氷モンスターが走って追いかけてくる
        const im = IMG.chaser;
        const run = clock * 11;
        const h = 268;
        const w = (h * im.width) / im.height;
        g.save();
        g.translate(ball.x, ball.y + 122 - Math.abs(Math.sin(run)) * 20);
        g.rotate(Math.atan(slope(ball.x)) + Math.sin(run) * 0.07);
        g.scale(1 + Math.sin(run * 2) * 0.025, 1 - Math.sin(run * 2) * 0.025);
        g.drawImage(im, -w * 0.52, -h, w, h);
        g.restore();
      } else spr("ball", ball.x, ball.y, 0.95, ball.rot, 0.5);
    }
    if (mode !== "back" && !(st.down && (mode === "dead" || (mode === "result" && !st.goal)))) person();
    quest?.draw();
    effects();
    g.restore();
  }
  function glow(x, y, rad, rgb, a) {
    const q = g.createRadialGradient(x, y, 0, x, y, rad);
    q.addColorStop(0, `rgba(${rgb},${a})`);
    q.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = q;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  function thing(o) {
    if (quest?.special(o)) return; // 冒険の、面ごとの遊びの物
    const bob = Math.sin(clock * 3 + o.x * 0.013) * 5;
    if (o.t === "star") {
      const w = Math.cos(clock * 3.4 + o.x * 0.01);
      const a = ATLAS.star;
      g.save();
      g.translate(o.x, o.y + bob * 0.6);
      g.scale(0.35 + Math.abs(w) * 0.65, 1);
      g.drawImage(IMG.atlas, a[0], a[1], a[2], a[3], -20, -20, 40, 40);
      g.restore();
    } else if (o.t === "token") {
      glow(o.x, o.y + bob, 46, "216,245,94", 0.6 + Math.sin(clock * 6) * 0.15);
      spr("token", o.x, o.y + bob, 0.94 + Math.sin(clock * 5) * 0.05, 0, 0.5);
    } else if (o.t === "item") {
      const k = o.kind === "?" ? "token" : o.kind;
      glow(o.x, o.y + bob, 86, "233,255,160", 0.55);
      spr(k, o.x, o.y + bob, k === "goggles" ? 0.92 : 1, Math.sin(clock * 2 + 1) * 0.1, 0.5);
      spr("bubble", o.x, o.y + bob, 1 + Math.sin(clock * 4) * 0.025, 0, 0.5);
    } else if (o.t === "rail") rail(o);
    else if (kit()?.thing(o)) return;
    else if (o.t === "lip") o.snow || board(o);
    else if (o.t === "monster") {
      // よたよた動く
      const q = Math.sin(clock * 6 + (o.ph || 0));
      const a = ATLAS.monster;
      shadow(o.x, 42);
      g.save();
      g.translate(o.x, o.y + 6);
      g.rotate(q * 0.05);
      g.scale(1 + q * 0.03, 1 - q * 0.035);
      g.drawImage(IMG.atlas, a[0], a[1], a[2], a[3], -a[4] / 2, -a[5], a[4], a[5]);
      g.restore();
    } else if (BOX[o.t]) {
      const y = o.t === "log" ? (o.gy ?? o.y) : o.y;
      shadow(o.x, o.t === "log" ? 80 : 44);
      if (!(o.t === "rock1" && quest?.block(o, y + 9))) spr(o.t, o.x, y + (o.t === "log" ? 7 : 9), o.low ? 0.72 : 1, o.t === "log" ? Math.atan(slope(o.x)) : 0);
    }
  }
  function shadow(x, w) {
    g.globalAlpha = 0.26;
    g.fillStyle = pal.ice;
    g.beginPath();
    g.ellipse(x + 8, ground(x) + 5, w, 8, Math.atan(slope(x)), 0, 7);
    g.fill();
    g.globalAlpha = 1;
  }
  function rail(o) {
    const n = Math.max(2, Math.round((o.x2 - o.x) / 150));
    g.lineCap = "round";
    for (const [w, c] of [
      [13, "#16304f"],
      [6, "#6b8fc2"],
    ]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      for (let i = 0; i <= n; i++) {
        const x = lerp(o.x + 16, o.x2 - 16, i / n);
        const y = o.y + (x - o.x) * o.k;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, ground(x) + (isHole(x) ? 700 : 6));
        g.stroke();
      }
    }
    for (const [w, c, d] of [
      [19, "#16304f", 0],
      [11, "#b9da4c", 0],
      [3.5, "#f3ffc4", -2.6],
    ]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      g.moveTo(o.x, o.y + 6 + d);
      g.lineTo(o.x2, o.y + (o.x2 - o.x) * o.k + 6 + d);
      g.stroke();
    }
  }
  // ジャンプ台の板
  function board(o) {
    const y0 = ground(o.x0 + 40);
    g.beginPath();
    g.moveTo(o.x0 + 40, y0 + 2);
    for (let x = o.x0 + 40; x <= o.x; x += 10) g.lineTo(x, ground(x));
    g.lineTo(o.x + 4, o.y - 2);
    g.lineTo(o.x + 4, o.y + 92);
    g.lineTo(o.x0 + 90, y0 + 70);
    g.closePath();
    g.fillStyle = "#1b3556";
    g.fill();
    g.lineWidth = 7;
    g.strokeStyle = "#16304f";
    g.stroke();
    g.save();
    g.clip();
    g.strokeStyle = "#b9da4c";
    g.lineWidth = 12;
    g.lineJoin = "miter";
    for (let x = o.x0 + 70; x < o.x; x += 38) {
      const y = ground(x) + 40;
      g.beginPath();
      g.moveTo(x - 9, y + 20);
      g.lineTo(x + 9, y);
      g.lineTo(x - 9, y - 20);
      g.stroke();
    }
    g.restore();
    g.lineJoin = "round";
    g.lineWidth = 10;
    g.strokeStyle = "#ffffff";
    g.beginPath();
    for (let x = o.x0; x <= o.x; x += 10) x === o.x0 ? g.moveTo(x, ground(x) + 1) : g.lineTo(x, ground(x) + 1);
    g.stroke();
  }

  /* ── やつもりん：6つのポーズを、動きに合わせて切りかえる ──
     game/riders.webp は 500×480 が6コマ（板の底の真ん中が、どのコマも (250,450) にある）。
     横に細く切って描いて、しゃがみ・しなりも付ける */
  const POSE = { land: [0, 0], grab: [1, 0], tuck: [2, 0], wow: [0, 1], sit: [1, 1], yay: [2, 1] };
  const CW = 500;
  const CH = 480;
  const RU = 112 / 385; // 絵の1ドット → コースの長さ
  const RS = 2.4;
  const rc = document.createElement("canvas");
  rc.width = Math.ceil((CW * RU + 40) * RS);
  rc.height = Math.ceil((CH * RU + 40) * RS);
  const rg = rc.getContext("2d");
  let posed = "land";
  let forced = null;
  function choosePose() {
    if (forced) return forced;
    if (mode === "goal" || mode === "result" || (quest?.joy && r.on)) return "yay";
    if (r.on) {
      if (r.sit > 0) return "sit"; // 割れ目から放り出されて、しりもち
      if (r.oops > 0) return "wow";
      if (r.yay > 0) return "yay";
      return r.on === "g" && (r.boost > 0 || r.fever > 0) ? "grab" : "land";
    }
    if (r.oops > 0) return "wow";
    if (r.spin || r.grab || r.dive) return "tuck";
    return r.air > 0.07 && r.vy < 150 ? "grab" : "land";
  }
  function detail(k) {
    const at = (key, n) => (IMG[key] ? [key, n] : null);
    if (r.sit > 0) return at("down", 1);
    if (r.oops > 0) return at("down", 0);
    if (k === "yay" && (mode === "goal" || mode === "result") && r.on && r.v < 60) return at("go", 5);
    if (!r.on && r.grab > 0.05) return at("air", [0, 1, 3][(st.grabs || 0) % 3]);
    return null;
  }
  function pose() {
    let im = IMG["riders-" + wear] || IMG.riders;
    if (!im) return;
    let k = choosePose();
    // 冒険モードで、雪玉を投げているとき（着がえているときは、いつもの絵の近いポーズで）
    const th = quest && r.oops <= 0 && !forced ? quest.throwing : -1;
    const dress = quest?.suit ? "space" : wear;
    const own = th >= 0 && IMG["qThrow" + (dress && "-" + dress)];
    if (th >= 0 && !own) k = th === 2 ? "grab" : "land";
    // いつものウェアだけ：グラブ・着地のしゃがみ・ころぶ・ゴールの、くわしい絵がある
    const fine = !dress && !own && !forced ? detail(k) : null;
    if (k !== posed) {
      posed = k;
      r.crv += k === "tuck" ? 4 : 2; // 切りかわりを、体のばねでなじませる
    }
    let [cx, cy] = own ? [th % 3, th > 2 ? 1 : 0] : POSE[k];
    if (own) im = own;
    else if (fine) {
      im = IMG[fine[0]];
      cx = fine[1] % 3;
      cy = fine[1] > 2 ? 1 : 0;
    } else if (quest?.suit && IMG.qSuit) {
      // 月と宇宙では、宇宙服
      im = IMG.qSuit;
      [cx, cy] = POSE[k];
    }
    rg.setTransform(1, 0, 0, 1, 0, 0);
    rg.clearRect(0, 0, rc.width, rc.height);
    rg.setTransform(RS, 0, 0, RS, 20 * RS, 34 * RS);
    const soft = k === "tuck" || k === "sit" ? 0.45 : 1;
    const c = r.cr * soft;
    const N = 12;
    const LEG = 68; // 足（ちぢむ所）の高さ。下は板とくつ、上は体
    const KNEE = 362;
    for (let sy = 0; sy < CH; sy += N) {
      const legs = sy >= KNEE - LEG && sy < KNEE;
      const y = sy >= KNEE ? sy : legs ? KNEE - (KNEE - sy) * (1 - c) : sy + LEG * c;
      const h = N * (legs ? 1 - c : 1);
      const up = Math.max(0, KNEE - sy) / 350;
      const x = r.bend * up * up * 14 * soft; // 頭がゆらゆらしないように、波うたせない
      rg.drawImage(im, cx * CW, cy * CH + sy, CW, Math.min(N + 1, CH - sy), x, y * RU, CW * RU, h * RU + 0.7);
    }
  }
  // 画面の好きな場所に、やつもりんを描く（移動の場面用）
  function rider(x, y, ang, s, p) {
    forced = p;
    pose();
    forced = null;
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.scale(s, s);
    g.drawImage(rc, -250 * RU - 20, -450 * RU - 34, rc.width / RS, rc.height / RS);
    g.restore();
  }
  const ghosts = [];
  function person() {
    const joy = (mode === "goal" || mode === "result") && r.v < 90 && r.on;
    // 影
    const gr = ground(r.x);
    const far = clamp((gr - r.y) / 420, 0, 1);
    if (!isHole(r.x)) {
      g.globalAlpha = 0.34 * (1 - far);
      g.fillStyle = pal.ice;
      g.beginPath();
      g.ellipse(r.x, gr + 5, 52 * (1 - far * 0.5), 8, Math.atan(slope(r.x)), 0, 7);
      g.fill();
      g.globalAlpha = 1;
    }
    if (r.fever > 0) {
      const k = r.fever < 1.5 ? (Math.sin(clock * 24) > 0 ? 1 : 0.4) : 1;
      glow(r.x, r.y - 50, 150 + Math.sin(clock * 9) * 12, "226,255,110", 0.75 * k);
    }
    if (r.charge > 0.1) {
      // ためた分だけ、足もとが光る
      const k = clamp((r.charge - 0.1) / 0.5, 0, 1);
      glow(r.x, r.y - 14, 60 + 70 * k, "216,245,94", 0.35 + 0.45 * k + (k === 1 ? Math.sin(clock * 22) * 0.15 : 0));
      if (k === 1 && r.full !== 1) snd.play("star", 5);
      r.full = k === 1 ? 1 : 0;
    } else r.full = 0;
    if (r.boost > 0) glow(r.x - 20, r.y - 40, 120, "255,255,255", 0.5);
    // 着地の場所に、ちぢむ輪。重なったときが、はなす合図
    if (!r.on && hold && r.land < 0.55 && r.holdT > 0.15 && mode === "run" && !isHole(r.x + r.vx * r.land)) {
      const lx = r.x + r.vx * r.land;
      const ly = ground(lx) + 2;
      const now2 = r.land < PITA.before;
      const w = 46 + Math.max(0, r.land - 0.06) * 210;
      g.save();
      g.translate(lx, ly);
      g.rotate(Math.atan(slope(lx)));
      g.lineWidth = 9;
      g.strokeStyle = "#0f2a5266";
      g.beginPath();
      g.ellipse(0, 0, w, w * 0.3, 0, 0, 7);
      g.stroke();
      g.lineWidth = now2 ? 7 : 4.5;
      g.strokeStyle = now2 ? "#e6ff7c" : "#ffffff";
      g.stroke();
      g.globalAlpha = 0.75;
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(0, 0, 46, 14, 0, 0, 7);
      g.stroke();
      g.restore();
    }
    pose();
    const wob = joy ? Math.sin(clock * 5) * 0.05 : Math.sin(clock * 26) * r.wob * 0.42;
    const hop = joy ? Math.abs(Math.sin(clock * 5)) * 16 : 0; // ゴールしたら、はねてよろこぶ
    const put = (x, y, ang, piv, a) => {
      g.save();
      g.globalAlpha = a;
      g.translate(x, y - 46 * piv);
      g.rotate(ang);
      if (r.twist > 0) g.scale(Math.cos((1 - r.twist / 0.46) * Math.PI * 2), 1);
      g.translate(0, 46 * piv);
      g.drawImage(rc, -250 * RU - 20, -450 * RU - 34, rc.width / RS, rc.height / RS);
      g.restore();
    };
    if (r.fever > 0 || r.boost > 0) {
      ghosts.push([r.x, r.y, r.ang + r.tip, r.piv]);
      if (ghosts.length > 9) ghosts.shift();
      for (let i = 0; i < ghosts.length; i += 3) put(...ghosts[i], 0.12 + i * 0.022);
    } else ghosts.length = 0;
    const blink = r.inv > 0 && mode === "run" && !quest?.won && Math.floor(clock * 15) % 2;
    put(r.x, r.y + 2 - hop, r.ang + r.tip + wob - (r.grab && !r.spin ? Math.min(0.3, r.grab * 1.6) : 0), r.piv, blink ? 0.4 : 1);
    if (r.shield) {
      g.save();
      g.translate(r.x, r.y - 48);
      g.lineWidth = 2.5;
      g.strokeStyle = "rgba(226,255,130,.6)";
      g.fillStyle = "rgba(216,245,94,.07)";
      g.beginPath();
      g.arc(0, 0, 72 + Math.sin(clock * 6) * 2, 0, 7);
      g.fill();
      g.stroke();
      g.strokeStyle = "#ffffffc0";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(0, 0, 63, 3.7, 4.5);
      g.stroke();
      g.restore();
    }
  }
  // リタイア：頭から雪にささる
  function stuck() {
    const im = IMG.legs;
    if (!im) return;
    const h = 118;
    const w = (h * im.width) / im.height;
    const t = (st.deadT || 0) - (st.downT || 0);
    const k = Math.min(1, t / 0.14) + 0.2 * Math.sin(Math.min(1, t / 0.3) * Math.PI);
    g.save();
    g.translate(r.x, ground(r.x) + 14);
    g.rotate(Math.atan(slope(r.x)) * 0.6 + Math.sin(t * 15) * 0.13 * Math.max(0, 1 - t));
    g.scale(k, k);
    g.drawImage(im, -w / 2, -h * 0.94, w, h);
    g.restore();
  }

  function effects() {
    for (const f of fxs) {
      const q = f.t / f.life;
      if (f.k === "snow") {
        g.globalAlpha = (1 - q) * 0.95;
        g.fillStyle = tod > 1.5 ? "#dbe8ff" : "#fff";
        g.beginPath();
        g.arc(f.x, f.y, f.r * (1 + q * 0.7), 0, 7);
        g.fill();
      } else if (f.k === "spark" || f.k === "fire") {
        g.globalAlpha = 1 - q * q;
        g.strokeStyle = f.c;
        g.lineWidth = f.k === "fire" ? 4.5 * (1 - q * 0.6) : 4 * (1 - q);
        g.beginPath();
        g.moveTo(f.x, f.y);
        g.lineTo(f.x - f.vx * 0.045, f.y - f.vy * 0.045);
        g.stroke();
      } else if (f.k === "pita") {
        // 足もとから、光の線がひろがる
        g.globalAlpha = 1 - q;
        g.strokeStyle = "#f1ffb4";
        g.lineCap = "round";
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI * (0.04 + 0.115 * i);
          const d0 = 34 + smooth(q) * 70;
          const d1 = d0 + (i % 2 ? 26 : 44) * (1 - q);
          g.lineWidth = 6 * (1 - q) + 1;
          g.beginPath();
          g.moveTo(f.x + Math.cos(a) * d0 * 1.25, f.y + Math.sin(a) * d0);
          g.lineTo(f.x + Math.cos(a) * d1 * 1.25, f.y + Math.sin(a) * d1);
          g.stroke();
        }
      } else if (f.k === "ring") {
        g.globalAlpha = 1 - q;
        g.lineWidth = 6 * (1 - q);
        g.strokeStyle = f.big ? "#e9ff8b" : "#fff";
        g.beginPath();
        f.big ? g.arc(f.x, f.y, 40 + q * 90, 0, 7) : g.ellipse(f.x, f.y, 14 + q * 52, 5 + q * 13, 0, 0, 7);
        g.stroke();
      } else if (f.k === "star") {
        g.globalAlpha = 1 - q;
        spr("star", f.x, f.y, f.s, f.t * f.spin, 0.5);
      } else if (f.k === "chunk") {
        g.save();
        g.globalAlpha = 1 - q * q;
        g.translate(f.x, f.y);
        g.rotate(f.t * f.spin);
        g.fillStyle = f.c;
        g.strokeStyle = "#16304f";
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(-f.r, -f.r * 0.5);
        g.lineTo(f.r * 0.2, -f.r);
        g.lineTo(f.r, f.r * 0.1);
        g.lineTo(-f.r * 0.1, f.r * 0.9);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      } else if (f.k === "text") {
        const u = Math.min(1, f.t / 0.13);
        g.globalAlpha = q > 0.65 ? (1 - q) / 0.35 : 1;
        g.save();
        g.translate(f.x, f.y - 34 * smooth(q));
        const k = (0.6 + 0.4 * u + Math.sin(u * 3.14) * 0.22) * (f.big === 2 ? 1.4 : f.big ? 1.12 : 1);
        g.scale(k, k);
        g.font = "900 23px " + FONT;
        g.textAlign = "center";
        g.lineJoin = "round";
        g.lineWidth = 7;
        g.strokeStyle = "#0f2a52";
        g.strokeText(f.text, 0, 0);
        g.fillStyle = f.big ? "#e6ff7c" : "#fff";
        g.fillText(f.text, 0, 0);
        g.restore();
      }
    }
    g.globalAlpha = 1;
  }
  const FONT = 'SD,"Hiragino Maru Gothic ProN","PingFang TC","Yu Gothic",Meiryo,"Noto Sans CJK JP",system-ui,sans-serif';

  // 画面の手前：ふる雪・速い線・光
  const flakes = Array.from({ length: 74 }, () => ({ x: Math.random(), y: Math.random(), d: Math.random() ** 2 }));
  function front(dt) {
    const v = mode === "run" || mode === "goal" ? r.v : 60;
    g.fillStyle = "#fff";
    for (const f of kit()?.inside ? [] : flakes) {
      const p = 0.35 + f.d * 1.5;
      f.x -= ((v * p * 0.9 + 30) * dt) / VW;
      f.y += ((46 + f.d * 90 - (r.vy && !r.on ? r.vy * 0.12 : 0)) * dt) / VH;
      if (f.x < -0.03) ((f.x = 1.03), (f.y = Math.random()));
      if (f.y > 1.03) f.y = -0.03;
      if (f.y < -0.04) f.y = 1.02;
      g.globalAlpha = 0.45 + f.d * 0.4;
      const q = 1.2 + f.d * 3.4;
      g.beginPath();
      g.ellipse(f.x * VW, f.y * VH, q * (1 + Math.abs(v) * p * 0.0011), q, 0.08, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    if (storm > 0.01) {
      // ふぶき：先のほうが、白くかすむ
      const l = g.createLinearGradient(0, 0, VW, 0);
      l.addColorStop(0, `rgba(214,229,243,${0.3 * storm})`);
      l.addColorStop(tall ? 0.45 : 0.36, `rgba(222,235,247,${0.16 * storm})`);
      l.addColorStop(tall ? 0.8 : 0.68, `rgba(228,240,250,${0.62 * storm})`);
      l.addColorStop(1, `rgba(236,245,252,${0.86 * storm})`);
      g.fillStyle = l;
      g.fillRect(0, 0, VW, VH);
      if (!soft()) {
        g.strokeStyle = "#fff";
        g.lineCap = "round";
        for (let i = 0; i < 26; i++) {
          const sp = 0.9 + hash(i * 3) * 1.3;
          const x = (1.2 - ((hash(i * 7) + clock * sp) % 1.4)) * VW;
          const y = ((hash(i * 13) + clock * 0.16 * sp) % 1) * VH;
          g.globalAlpha = storm * (0.35 + hash(i) * 0.5);
          g.lineWidth = 1.5 + hash(i * 5) * 3;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + 26 + hash(i * 9) * 60, y - 9);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
    }
    if (gust > 0) {
      // 地ふぶき：景色の変わり目をかくす
      const a = Math.sin(clamp(gust, 0, 1) * Math.PI) ** 0.8;
      const l = g.createLinearGradient(0, 0, VW, 0);
      l.addColorStop(0, "rgba(255,255,255," + 0.72 * a + ")");
      l.addColorStop(0.5, "rgba(240,248,255," + 0.9 * a + ")");
      l.addColorStop(1, "rgba(255,255,255," + 0.72 * a + ")");
      g.fillStyle = l;
      g.fillRect(0, 0, VW, VH);
    }
    const fast = Math.max(r.boost > 0 ? 1 : 0, r.fever > 0 ? 0.7 : 0);
    if (fast && !soft()) {
      g.strokeStyle = r.fever > 0 ? "#f1ffb4" : "#ffffff";
      for (let i = 0; i < 9; i++) {
        const y = hash(i * 7) * VH;
        const x = (1.15 - ((hash(i * 3) + clock * (0.7 + hash(i) * 0.5)) % 1.4)) * VW;
        const edge = Math.abs(y / VH - 0.5) * 2;
        g.globalAlpha = 0.26 * fast * edge;
        g.lineWidth = 2 + edge * 3;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 130 + edge * 170, y);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    if (r.fever > 0) {
      // 画面のふちが光る
      const end = Math.min(1, r.fever / 0.6);
      const l = g.createRadialGradient(VW / 2, VH / 2, Math.hypot(VW, VH) * 0.3, VW / 2, VH / 2, Math.hypot(VW, VH) * 0.52);
      l.addColorStop(0, "rgba(190,255,60,0)");
      l.addColorStop(1, "rgba(190,255,60," + (0.4 + Math.sin(clock * 8) * 0.1) * end + ")");
      g.globalCompositeOperation = "lighter";
      g.fillStyle = l;
      g.fillRect(0, 0, VW, VH);
      g.globalCompositeOperation = "source-over";
    }
    if (flashA > 0) {
      g.globalAlpha = flashA;
      g.fillStyle = flashC;
      g.fillRect(0, 0, VW, VH);
      g.globalAlpha = 1;
    }
  }
  // たて長の画面だけ：いちばん手前の木と雪（速く流れて、奥行きが出る）
  function foreground() {
    if (!tall || quest?.high > 0.98) return;
    const off = r.x * 1.32;
    const away = (quest?.high || 0) * 300; // 雲の上では、手前の雪が下へ消える
    const top = (sx) =>
      VH - 128 + away + Math.sin((sx + off) * 0.0046) * 24 + Math.sin((sx + off) * 0.0113 + 1) * 11 + clamp((ground(r.x) - cam.y) * 0.3, -20, 150);
    const gap = soft() ? 1400 : 620; // 手前を速く通る木は、少なめに
    for (let n = Math.floor((off - 200) / gap); n <= Math.ceil((off + VW + 200) / gap); n++) {
      const h = hash(n * 5 + 3);
      if (h < 0.3 || kit()?.bare) continue;
      const sx = n * gap - off + (hash(n * 11) - 0.5) * 150;
      const kind = kit()?.plant ? kit().plant : h < 0.65 ? "pineD" : "pineE";
      const s2 = 0.75 + hash(n * 17) * 0.35;
      const w = ATLAS[kind][4] * s2;
      const q = ATLAS[kind][5] * s2;
      layers((t, a) => {
        g.globalAlpha = a;
        g.drawImage(TINT[kind][t][2], sx - w / 2, top(sx) - q + 22, w, q);
      });
    }
    g.globalAlpha = 1;
    const f = g.createLinearGradient(0, VH - 160, 0, VH);
    f.addColorStop(0, pal.snow);
    f.addColorStop(1, pal.snow2);
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(0, VH + 460);
    for (let x = 0; x <= VW + 25; x += 25) g.lineTo(x, top(x));
    g.lineTo(VW, VH + 460);
    g.fill();
  }
  function draw(dt) {
    if (!IMG.atlas || !C) return;
    colors();
    g.setTransform(S, 0, 0, S, 0, 0);
    if (quest?.away) return void quest.over();
    paintFar();
    hills();
    kit()?.wall();
    world();
    foreground();
    front(dt);
    kit()?.over();
  }

  /* ============================================================
     画面の文字（HTML）
     ============================================================ */
  addEventListener("load", () => setTimeout(() => navigator.connection?.saveData || loadArt(), 2500)); // 遊ぶ前に読んでおく
  const hud = $("sdHud");
  const setHtml = (id, h) => {
    const e = $(id);
    if (e.dataset.h !== h) {
      e.dataset.h = h;
      e.innerHTML = h;
    }
  };
  const icon2 = (k, h) => {
    const a = ATLAS[k];
    const s = h / a[3];
    return `<i class="sd-i" style="width:${(a[2] * s).toFixed(1)}px;height:${h}px;background-position:${(-a[0] * s).toFixed(1)}px ${(-a[1] * s).toFixed(1)}px;background-size:${(IMG.atlas.width * s).toFixed(1)}px auto"></i>`;
  };
  const hearts = () =>
    setHtml(
      "sdHearts",
      !life()
        ? `<span>${icon2("heart", 26)}</span><b class="sd-inf">∞</b>`
        : Array.from({ length: maxHp() }, (_, i) => `<span class="${i < r.hp ? "" : "off"}">${icon2("heart", 26)}</span>`).join(""),
    );
  const gauge = () => setHtml("sdGauge", Array.from({ length: 8 }, (_, i) => `<i class="${r.fever > 0 || i < r.tok ? "on" : ""}"></i>`).join(""));
  let shown = 0;
  function updateHud(dt) {
    shown += (st.score - shown) * Math.min(1, dt * 11);
    if (st.score - shown < 2) shown = st.score;
    $("sdScore").textContent = num(shown);
    const c = $("sdCombo");
    c.hidden = mult() < 2;
    if (!c.hidden) {
      setHtml("sdMult", "×" + mult());
      $("sdComboBar").style.transform = "scaleX(" + clamp(r.comboT / 5, 0, 1).toFixed(3) + ")";
    }
    const far = (clamp((r.x - START) / (C.goal - START), 0, 1) * 100).toFixed(2) + "%";
    $("sdMark").style.left = far;
    $("sdDone").style.width = far;
    const on = [];
    if (r.shield) on.push(["helmet", 1]);
    if (r.gog > 0) on.push(["goggles", r.gog / CONF.item]);
    if (r.mag > 0) on.push(["magnet", r.mag / CONF.item]);
    if (r.boost > 0) on.push(["wax", r.boost / CONF.boost]);
    setHtml("sdItems", on.map(([k]) => `<span>${icon2(k, k === "goggles" ? 17 : 26)}<b></b></span>`).join(""));
    on.forEach(([, v], i) => ($("sdItems").children[i].lastChild.style.transform = "scaleX(" + v.toFixed(3) + ")"));
    hud.classList.toggle("fever", r.fever > 0);
    if (r.fever > 0) $("sdFeverBar").style.transform = "scaleX(" + (r.fever / maxFever()).toFixed(3) + ")";
    if (r.fever <= 0 && hud.dataset.f === "1") gauge();
    hud.dataset.f = r.fever > 0 ? "1" : "0";
  }
  const hudOff = () => hud.classList.add("out");

  let callT;
  function call(main, sub, cls = "", kind) {
    if (!$("sdCut").hidden && cls !== "goal" && cls !== "warn") return; // 差しこみの間は出さない
    const e = $("sdCall");
    e.className = "sd-call " + cls;
    e.innerHTML = (kind ? icon2(kind, kind === "goggles" ? 30 : 48) : "") + "<div><b>" + main + "</b>" + (sub ? "<span>" + sub + "</span>" : "") + "</div>";
    e.hidden = false;
    void e.offsetWidth;
    e.classList.add("go");
    clearTimeout(callT);
    callT = setTimeout(() => (e.hidden = true), cls === "item" || cls === "warn" ? 1700 : 1250);
  }
  let sayT;
  let sayAt = 0;
  function say(s) {
    const e = $("sdSay");
    e.textContent = T(s);
    e.hidden = false;
    sayAt = performance.now();
    clearTimeout(sayT);
    sayT = setTimeout(() => (e.hidden = true), 1900);
  }
  function placeSay() {
    const e = $("sdSay");
    if (e.hidden) return;
    const k = cv.clientWidth / VW;
    if (quest?.sayAt)
      return void (e.style.transform = `translate(${Math.round(innerWidth / 2)}px,${Math.round(innerHeight * quest.sayAt)}px) translate(-50%,0)`);
    const x = (cam.ax + cam.lead + 30) * k;
    const y = (AY() + (r.y - 122 - cam.y) * cam.z) * k;
    e.style.transform = `translate(${Math.round(x)}px,${Math.round(Math.max(96, y))}px) translateY(-100%)`;
  }
  function zoneName(z) {
    const e = $("sdZone");
    e.innerHTML = "<small>" + (quest ? quest.label : "AREA " + (z + 1)) + "</small><b>" + T((kit()?.course || COURSE[C.no]).zone[z]) + "</b>";
    e.hidden = false;
    e.classList.remove("go");
    void e.offsetWidth;
    e.classList.add("go");
    setTimeout(() => (e.hidden = true), 2600);
  }
  function cutin() {
    if (calm) return;
    $("sdCall").hidden = $("sdZone").hidden = true; // ほかの文字と重ねない
    const e = $("sdCut");
    e.hidden = false;
    e.classList.remove("go");
    void e.offsetWidth;
    e.classList.add("go");
    setTimeout(() => (e.hidden = true), 1050);
  }
  /* 最初だけ出る、操作の案内 */
  const HOW = !matchMedia("(hover: hover) and (pointer: fine)").matches
    ? "タップでジャンプ"
    : innerWidth < 900
      ? "クリックでジャンプ"
      : "クリックか、スペースキーでジャンプ";
  const HOW2 = matchMedia("(hover: hover) and (pointer: fine)").matches ? "右クリックを長おし、はなすと大ジャンプ" : "右下のボタンを長おし、はなすと大ジャンプ";
  let tipNow = 0;
  function tip(n) {
    if (quest) return;
    const d = memory.dash;
    if (d["tip" + n] || tipNow === n) return;
    if (n > 3) {
      if (tipNow) return;
      d.seen ??= {};
      if ((d.seen[n] = (d.seen[n] || 0) + 1) > 4) d["tip" + n] = 1; // 何回か出したら、もう出さない
    }
    tipNow = n;
    const e = $("sdTip");
    e.innerHTML =
      "<i></i>" +
      T([0, HOW, "空中で長おし、くるっと回る", "着地の瞬間にはなすと、ピタッ", "いちばん高い所でもう1回、ふわり", "さらに1回おすと、急降下", HOW2][n]);
    e.className = "sd-tip t" + n;
    e.hidden = false;
    if (n > 1) setTimeout(() => tipNow === n && ((e.hidden = true), (tipNow = 0)), 2200);
  }
  function tipDone(n) {
    if (tipNow !== n) return;
    memory.dash["tip" + n] = 1;
    persist();
    tipNow = 0;
    $("sdTip").hidden = true;
  }

  /* ── 挑戦：いつも3つ ── */
  const goalNow = () => {
    const d = memory.dash;
    if (!Array.isArray(d.goals) || d.goals.length !== 3 || d.goals.some((i) => !GOALS[i])) {
      d.goals = [0, 1, 2];
      d.goalNext = 3;
    }
    d.done ||= 0;
    return d.goals;
  };
  const goalText = (i) => T(GOALS[i][0]).replace("@", num(GOALS[i][1]));
  const goalGot = (i) => clamp(Math.floor(GOALS[i][2](st)), 0, GOALS[i][1]);
  function checkGoals() {
    for (const i of goalNow())
      if (!st.done.includes(i) && goalGot(i) >= GOALS[i][1]) {
        st.done.push(i);
        const e = $("sdDoneGoal");
        e.innerHTML = icon("star") + `<div><b>${T("できた！")}</b><span>${goalText(i)}</span></div>`;
        e.hidden = false;
        e.classList.remove("go");
        void e.offsetWidth;
        e.classList.add("go");
        clearTimeout(checkGoals.t);
        checkGoals.t = setTimeout(() => (e.hidden = true), 2400);
        snd.play("done");
      }
  }
  // できた挑戦を、次のものと入れかえる
  function nextGoals() {
    const d = memory.dash;
    d.goals = goalNow().map((i) => {
      if (!st.done.includes(i)) return i;
      d.done++;
      let n = d.goalNext ?? 3;
      while (n >= GOALS.length || d.goals.includes(n)) n = n >= GOALS.length ? LOOP : n + 1;
      d.goalNext = n + 1;
      return n;
    });
  }
  const goalList = (list, old) =>
    `<div class="sd-goals"><h3>${T("挑戦")}<small>${T("クリア @").replace("@", memory.dash.done)}</small></h3><ul>` +
    list
      .map((i, k) => {
        const ok = !old && st.done.includes(i) && mode === "result";
        const n = GOALS[i][1];
        const got = mode === "result" && (!old || old[k] === i) ? goalGot(i) : 0;
        return `<li class="${ok ? "ok" : ""}${old && old[k] !== i ? " new" : ""}">${icon("star")}<span>${goalText(i)}</span><b>${ok ? T("できた！") : n > 1 && got ? num(got) + " / " + num(n) : ""}</b></li>`;
      })
      .join("") +
    "</ul></div>";
  const isOpen = (n) => OPEN_ALL || (memory.dash.done || 0) >= COURSE[n].need;
  const pickCourse = () => (course = isOpen(memory.dash.course || 0) ? memory.dash.course || 0 : 0);
  const courseList = () =>
    `<div class="sd-course">` +
    COURSE.map((c, n) =>
      isOpen(n)
        ? `<button data-course="${n}" aria-pressed="${n === course}"><b>${T(c.name)}</b>${pips(c.lv)}<small>${bestOf(n) ? T("ベスト") + " " + num(bestOf(n)) : "NEW"}</small></button>`
        : `<button disabled>${icon("lock")}<b>${T(c.name)}</b><small>${T("挑戦 あと@つ").replace("@", c.need - (memory.dash.done || 0))}</small></button>`,
    ).join("") +
    "</div>";
  // ステージをクリアするともらえる（前の「挑戦」でもらった人も、そのまま使える）
  const wearOpen = (w) => OPEN_ALL || !w.need || (memory.quest?.clear || 0) >= w.stage || (memory.dash.done || 0) >= w.need;
  const loadWear = (id) =>
    !id || IMG["riders-" + id]
      ? Promise.resolve()
      : new Promise((ok) => {
          const i = new Image();
          i.onload = () => ok((IMG["riders-" + id] = i));
          i.onerror = () => ok();
          i.src = BASE + "game/riders-" + id + ".webp";
        });
  const pickWear = () => {
    const w = WEAR.find((q) => q.id === memory.dash.wear);
    wear = w && wearOpen(w) ? w.id : "";
    return loadWear(wear);
  };
  function wardrobe() {
    ui.className = "sd-wear";
    ui.innerHTML =
      `<h2>${T("ウェアをえらぶ")}</h2><div class="sd-rack">` +
      WEAR.map((w) => {
        const on = wearOpen(w);
        return `<button data-wear="${w.id}" aria-pressed="${w.id === wear}"${on ? "" : " disabled"}><i style="background-image:url(${BASE}game/riders${w.id && "-" + w.id}.webp)"></i><b>${T(w.name)}</b>${on ? `<span class="sd-art"><em>${T("雪玉")}</em>${T(w.ball)}</span><span class="sd-art sp"><em>${T("必殺")}</em>${T(w.sp)}</span>` : ""}<small>${on ? T(w.note) : icon("lock") + T("ステージ@クリア").replace("@", w.stage)}</small></button>`;
      }).join("") +
      `</div><button class="big lime" data-wear="back">${T("もどる")}</button>`;
  }
  ui.addEventListener("click", (e) => {
    const b = e.target.closest("[data-wear]");
    if (!b) return;
    const id = b.dataset.wear;
    if (id === "open") return wardrobe();
    if (id !== "back") {
      memory.dash.wear = id;
      persist();
      if (b.dataset.new) {
        b.disabled = true;
        b.lastChild.textContent = T("着てる");
      }
      pickWear().then(() => {
        if (view === "dash" && mode === "title" && ui.className === "sd-wear") wardrobe();
      });
      return;
    }
    if (window.openQuest && window.SnowQuest) return SnowQuest.map();
    mode === "title" ? title() : setupRun();
  });
  const bestOf = (n) => memory.dash.best?.[n] ?? (n ? 0 : (memory.runs?.find((q) => !q[3])?.[0] ?? 0));
  ui.addEventListener("click", (e) => {
    const b = e.target.closest("[data-course]");
    if (!b) return;
    memory.dash.course = +b.dataset.course;
    pickCourse();
    persist();
    reset();
    cam.ax = VW * 0.25;
    mode = "title";
    title();
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  });

  /* ── はじめの画面 ── */
  const MEDAL = [
    ["goal", "ゴール"],
    ["fever", "フィーバー2回"],
    ["clean", "ノーミス"],
  ];
  const medals = (d, fresh = []) =>
    '<ul class="sd-medals">' +
    MEDAL.map(([k, n]) => `<li class="${d["m_" + k] ? "on" : ""}${fresh.includes(k) ? " new" : ""}">${icon("star")}${T(n)}</li>`).join("") +
    "</ul>";
  const live = (on) => {
    $("world").classList.toggle("sd-on", on);
    $("world").classList.toggle("sd-end", mode === "result");
    $("pause").hidden = !on;
  };
  // 冒険モードとスノボモードの切りかえ。どちらの画面にも、同じ場所に出す
  const modes = (now) =>
    `<div class="sd-mode" role="group">${[
      ["quest", "sword", "冒険"],
      ["dash", "board", "スノボ"],
    ]
      .map(([k, i, t]) => `<button ${k === now ? 'aria-current="true"' : `data-action="${k}"`}>${icon(i)}<span>${T(t)}<em>${T("モード")}</em></span></button>`)
      .join("")}</div>`;
  function title() {
    window.SnowQuest?.dress?.(course)?.load();
    ui.hidden = false;
    ui.className = "sd-title";
    ui.innerHTML =
      modes("dash") +
      `<div class="sd-logo"><b>SNOW</b><b>DASH</b><span>${T("山頂から、温泉街まで。")}</span></div>` +
      courseList() +
      (memory.runs?.length
        ? goalList(goalNow())
        : `<ul class="sd-how"><li><i class="h1"></i>${T(HOW)}</li><li><i class="h2"></i>${T("空中で長おし、くるっと回る")}</li><li><i class="h3">${icon2("token", 34)}</i>${T("「8」を8つで、フィーバー")}</li></ul>`) +
      `<button class="big lime" data-action="run">${T("滑る")}</button>` +
      `<div class="sd-foot">${medals(memory.dash)}</div>` +
      `<div class="sd-row"><button class="sd-sound dress" data-wear="open"><i style="background-image:url(${BASE}game/riders${wear && "-" + wear}.webp)"></i>${T("着がえ")}</button><button class="sd-sound" data-action="sound"></button><button class="sd-sound" data-soft></button></div>`;
    soundLabel();
    live(false);
  }
  function softLabel() {
    const e = ui.querySelector("[data-soft]");
    if (e) e.innerHTML = icon("eye") + T(memory.dash.soft ? "酔いにくく：オン" : "酔いにくく");
    if (e) e.setAttribute("aria-pressed", !!memory.dash.soft);
  }
  ui.addEventListener("click", (e) => {
    if (!e.target.closest("[data-soft]")) return;
    memory.dash.soft = memory.dash.soft ? 0 : 1;
    persist();
    softLabel();
  });
  function soundLabel() {
    softLabel();
    const e = ui.querySelector(".sd-sound[data-action=sound]");
    if (e) e.innerHTML = icon(sound ? "audio" : "mute") + T(sound ? "音：オン" : "音を出して遊ぶ");
  }
  // 本体（yatsumorin-game.js）が音を切りかえたあとに呼ばれる
  document.addEventListener("click", (e) => {
    if (!e.target.closest('[data-action="sound"]')) return;
    soundLabel();
    if (view === "dash") snd.wake();
  });

  /* ── 結果 ── */
  function result(goal) {
    if (quest) {
      mode = "result";
      live(false);
      return quest.end(goal);
    }
    st.goal = goal;
    checkGoals();
    $("sdDoneGoal").hidden = true;
    mode = "result";
    const score = Math.round(st.score);
    const rank = goal ? RANK.find(([, n]) => score >= n * COURSE[course].rank)[0] : "D";
    const d = memory.dash;
    const fresh = [];
    const got = { goal, fever: st.fevers >= 2, clean: goal && !st.hits };
    for (const [k] of MEDAL)
      if (got[k] && !d["m_" + k]) {
        d["m_" + k] = 1;
        fresh.push(k);
      }
    const old = bestOf(course);
    d.best = { ...d.best, [course]: Math.max(old, score) };
    const was = goalNow().slice();
    const shut = COURSE.map((_, n) => !isOpen(n));
    const kept = WEAR.filter((w) => !wearOpen(w));
    const goals = goalList(was);
    nextGoals();
    const newCourse = COURSE.findIndex((_, n) => shut[n] && isOpen(n));
    const newWear = kept.filter(wearOpen).pop();
    memory.runs = [...(memory.runs || []), [score, new Date().toLocaleDateString("ja-JP"), goal ? rank : "–", course]].sort((a, b) => b[0] - a[0]).slice(0, 5);
    const pics = [];
    if (goal) pics.push("snowman");
    if (rank === "A" || rank[0] === "S") pics.push("hanami");
    if (rank[0] === "S") pics.push("tanabata");
    const opened = pics.filter((k) => unlock(k));
    persist();
    const m = Math.round((r.x - START) / 10);
    const face = { SS: "night", S: "sunset", A: "dusk", B: "kv", C: "rental", D: "lodge" }[rank];
    const line = {
      SS: "「…………。わたしより、うまいじゃん。……もう一回、見せて。」",
      S: "「……すご。ちょっと、くやしい。」",
      A: "「やるじゃん。……となり、座っていいよ。」",
      B: "「いい感じ。次は、もっと回ってみて。」",
      C: "「ゴールできたら、まずは合格。」",
      D: "「大丈夫。わたしも最初は、転んでばっかりだった。」",
    }[rank];
    const rows = goal
      ? [
          ["タイム", st.time.toFixed(1) + " s"],
          ["星", st.stars],
          ["回転", st.flips],
          ["ピタッ", st.pita],
          ["モンスター", st.stomps],
          ["最大コンボ", "×" + st.maxCombo],
        ]
      : [
          ["距離", m + " m"],
          ["星", st.stars],
          ["回転", st.flips],
          ["ピタッ", st.pita],
        ];
    if (newWear) loadWear(newWear.id);
    ui.hidden = false;
    ui.className = "sd-result r" + rank[0] + (rank[1] ? " rSS" : "");
    ui.innerHTML =
      `<div class="sd-board"><div class="sd-face" style="background-image:url(${art(face)})">${goal ? `<b class="sd-rank">${rank}</b>` : ""}<p>${T(line)}</p></div>` +
      `<div class="sd-info"><p class="sd-head">${T(goal ? "ゴール！" : "リタイア")}${goal ? "" : `<small>${T("あと @ m").replace("@", Math.max(1, Math.round((C.goal - r.x) / 10)))}</small>`}${score > old && old ? `<em>${T("自己ベスト！")}</em>` : ""}</p>` +
      `<p class="sd-pt"><b id="sdPt">0</b>pt</p>` +
      `<dl>${rows.map(([a, b]) => `<div><dt>${T(a)}</dt><dd${/♥/.test(b) ? ' class="h"' : ""}>${b}</dd></div>`).join("")}</dl>${fresh.length ? medals(d, fresh) : ""}${goals}` +
      (newCourse > 0
        ? `<button class="sd-new course" data-course="${newCourse}">${icon("board")}${T("「@」が、開いた").replace("@", T(COURSE[newCourse].name))}</button>`
        : "") +
      (newWear
        ? `<button class="sd-new wear" data-wear="${newWear.id}" data-new="1"><i style="background-image:url(${BASE}game/riders-${newWear.id}.webp)"></i><span>${T("新しいウェア「@」").replace("@", T(newWear.name))}<small>${T(newWear.note)}</small></span><b>${T("着る")}</b></button>`
        : "") +
      (fresh.length && MEDAL.every(([k]) => d["m_" + k])
        ? `<button class="sd-new" data-action="gift" data-key="dash">${icon("gift")}${T("ごほうびの壁紙をもらう")}</button>`
        : "") +
      (opened.length && newCourse < 0 && !newWear
        ? `<button class="sd-new" data-action="photo" data-key="${opened[opened.length - 1]}">${icon("album")}${T("アルバムに、新しい絵が入りました")}</button>`
        : "") +
      `<div class="sd-btn"><button class="cta" data-action="run">${T("もう一度滑る")}</button><button class="choice" data-action="album">${T("アルバムを見る")}</button><button class="choice" data-action="home">${T("タイトルに戻る")}</button></div></div></div>`;
    ui.scrollTop = 0;
    live(false);
    // できた挑戦は、少し見せてから、次の挑戦に入れかえる
    if (st.done.length) {
      const now = st;
      setTimeout(() => {
        const e = ui.querySelector(".sd-goals");
        if (e && mode === "result" && now === st) e.outerHTML = goalList(d.goals, was);
      }, 3200);
    }
    const t0 = performance.now();
    const roll = (now) => {
      const e = $("sdPt");
      if (!e || mode !== "result") return;
      const k = clamp((now - t0 - 250) / 1100, 0, 1);
      e.textContent = num(score * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(roll);
      else snd.play(goal ? "rank" : "land", 0.5);
    };
    requestAnimationFrame(roll);
  }

  /* ============================================================
     動かす
     ============================================================ */
  let raf = 0;
  let last = 0;
  let lag = 0.016;
  let quality = 1;
  let acc = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (mode === "run") {
      lag += (dt - lag) * 0.03;
      if (lag > 0.025 && quality > 0.5) {
        quality *= 0.8;
        lag = 0.016;
        fit();
      }
    }
    if (mode === "paused" || mode === "off") return;
    if (mode === "title") {
      if (ui.classList.contains("q-atlas") || ui.classList.contains("q-talk")) return;
      // スタートの前で待っている
      clock += dt;
      r.ang = Math.atan(slope(r.x));
      cam.y = r.y;
      cam.ax = VW * (tall ? 0.42 : 0.2);
      cam.z = tall ? 1.24 : 1.06;
      objects(0);
      draw(dt);
      return;
    }
    if (stop > 0) {
      stop -= dt;
      dt *= 0.06;
    }
    ts += (1 - ts) * Math.min(1, dt * (mode === "dead" ? 1.2 : 2.6));
    const sim = dt * ts;
    if (mode !== "count" && mode !== "result" && mode !== "back") {
      acc += sim;
      while (acc > 1 / 120) {
        acc -= 1 / 120;
        if (mode === "run" || mode === "goal") step(1 / 120);
      }
    } else clock += sim;
    moveFx(sim);
    if (mode === "dead") {
      st.deadT += sim;
      clock += sim;
      cam.shake = Math.max(0, cam.shake - sim * 30);
      for (let left = sim; left > 0; left -= 1 / 120) tumble(Math.min(left, 1 / 120));
      gather();
      cam.y += (Math.min(r.y, ground(r.x)) - cam.y) * Math.min(1, sim * 5);
      cam.z += ((soft() ? 1 : 1.08) - cam.z) * Math.min(1, sim * 2.4);
      if (st.down && st.deadT - st.downT > 0.75) result(false);
    }
    if (mode === "back") {
      const b = st.back;
      b.t = Math.min(1, b.t + dt / b.T);
      r.x = lerp(b.from, b.to, smooth(b.t));
      r.y = ground(r.x);
      cam.y += (r.y - cam.y) * Math.min(1, dt * 9);
      cam.z += (1 - cam.z) * Math.min(1, dt * 4);
      gather();
      if (b.t >= 1) {
        mode = "run";
        r.v = 300;
        r.y -= 120; // 上から、ぽすっとおりてくる
        r.on = null;
        r.vx = 300;
        r.vy = 0;
        r.jumps = 1;
        r.ang = r.base = 0;
        r.inv = 2.2;
        r.crv = -4;
        snd.play("jump2");
        hud.classList.remove("out");
        b.done?.();
      }
    }
    if (mode === "goal") {
      st.goalT += sim;
      if (Math.random() < sim * 3.4) firework();
      if (st.goalT > 2.9 && r.on) result(true);
    }
    if (mode === "result" && st.goal && Math.random() < dt * 1.5) firework();
    draw(dt);
    if (mode === "run") {
      updateHud(dt);
      quest ? quest.hud() : checkGoals();
    }
    placeSay();
    snd.tick();
  }
  function firework() {
    const x = r.x + rnd(-VW * 0.2, VW * 0.62);
    const y = cam.y - rnd(VH * 0.18, VH * 0.52);
    const c = ["#e6ff7c", "#ffd22e", "#ff8fb0", "#8fe3ff", "#ffffff"][Math.floor(rnd(0, 5))];
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * 6.283;
      const q = rnd(150, 330);
      fxs.push({ k: "fire", x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, life: rnd(0.8, 1.3), c });
    }
    snd.play("fire");
  }

  /* ほかのプログラムから呼ばれるところ */
  function setupRun() {
    cancelAnimationFrame(raf);
    ui.hidden = false;
    ui.className = "sd-load";
    ui.textContent = T("コースを読みこんでいます…");
    hud.classList.add("out");
    live(false);
    $("sdCut").querySelector("img").src = art("cover");
    for (const i of ["sdCall", "sdSay", "sdZone", "sdCut", "sdTip", "sdDoneGoal"]) $(i).hidden = true;
    loadArt().then(() => {
      if (view !== "dash") return;
      if (!IMG.atlas || !IMG.riders) {
        ready = null;
        ui.innerHTML = `<div><p>${T("うまく読みこめませんでした。")}</p><button class="big lime" data-action="${window.openQuest ? "quest" : "dash"}">${T("もう一度ためす")}</button></div>`;
        return;
      }
      fit();
      pickCourse();
      pickWear();
      reset();
      cam.ax = VW * 0.25;
      mode = "title";
      window.openQuest && window.SnowQuest ? SnowQuest.map() : title();
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    });
  }
  function startRun(seed) {
    if (!IMG.atlas) return;
    // 普通のスノーボード：そのコースの絵が、まだ読めていなければ、少しだけ待つ
    const look = !quest && window.SnowQuest?.dress?.(course);
    if (look && !look.loaded && !look.waited) {
      look.waited = true;
      ui.className = "sd-load";
      ui.textContent = T("コースを読みこんでいます…");
      const n = course;
      Promise.race([look.load(), new Promise((ok) => setTimeout(ok, 6000))]).then(() => view === "dash" && !quest && course === n && startRun(seed));
      return;
    }
    fit();
    reset(typeof seed === "number" ? seed : undefined);
    cam.ax = VW * 0.25;
    shown = 0;
    acc = 0;
    ui.hidden = true;
    ui.innerHTML = "";
    hud.classList.remove("out");
    hud.classList.remove("fever");
    hearts();
    gauge();
    updateHud(0);
    live(true);
    mode = "run";
    tipNow = 0;
    for (const id of ["sdSay", "sdTip", "sdZone", "sdCall"]) $(id).hidden = true;
    if (!quest) tip(1);
    snd.start();
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }
  function pauseRun() {
    if (mode !== "run") return;
    mode = "paused";
    hold = false;
    snd.hush();
    ui.hidden = false;
    ui.className = "sd-pause";
    if (quest) quest.up({ type: "keyup", code: "KeyX" });
    ui.innerHTML = `<img class="nap" src="${art("c_nap")}" alt=""><h2>PAUSE</h2><p>${T("ちょっと、ひと休み。")}</p><button class="big lime" data-action="resume">${T("続ける")}</button><button class="sd-sound" data-soft></button>${quest ? `<div class="re-route"><button data-q="restart">${L("最初から", "Restart", "重玩")}</button><button data-q="exit">${L("ステージ選択", "Stages", "選關")}</button></div>` : ""}<button class="sd-quit" data-action="home">${T("やめる")}</button>`;
    softLabel();
    live(false);
  }
  function resumeRun() {
    if (mode !== "paused") return;
    ui.hidden = true;
    live(true);
    mode = "run";
    last = performance.now();
    snd.go();
  }
  function stopRun() {
    quest?.leave();
    quest = null;
    cancelAnimationFrame(raf);
    mode = "off";
    hold = false;
    live(false);
    snd.hush();
  }
  Object.assign(window, { setupRun, startRun, pauseRun, resumeRun, stopRun });

  /* 操作：画面のどこを押してもよい */
  const area = $("dash");
  // マウスは mousedown で受ける（左をおしたまま右をおすと、pointerdown は出ないため）
  const down = (e) => {
    if (e.button === 1 || e.target.closest("button,a")) return;
    if (mode === "run") {
      e.preventDefault();
      if (quest) quest.touch(e) || e.button === 2 || press();
      else e.button === 2 ? alt() : press();
    }
  };
  const mouse = (e) => ({
    pointerType: "mouse",
    button: e.button,
    type: e.type,
    target: e.target,
    clientX: e.clientX,
    preventDefault: () => e.preventDefault(),
  });
  area.addEventListener("pointerdown", (e) => e.pointerType === "mouse" || down(e));
  area.addEventListener("mousedown", (e) => touched > performance.now() - 900 || down(mouse(e)));
  // 指で押したあとに、ブラウザーが出す「マウスのまね」は使わない
  let touched = -1e9;
  for (const n of ["pointerdown", "pointerup"]) addEventListener(n, (e) => e.pointerType !== "mouse" && (touched = performance.now()), true);
  addEventListener("mouseup", (e) => {
    if (touched > performance.now() - 900) return;
    if (quest) return void (quest.up(mouse(e)) || (e.button === 0 && release()));
    e.button === 2 ? altUp() : e.button === 0 && release();
  });
  addEventListener("blur", () => {
    if (mode !== "run") return;
    quest?.up({ pointerType: "mouse", button: 2, type: "mouseup" });
    altUp();
    release();
  });
  for (const n of ["pointerup", "pointercancel", "pointerleave"])
    addEventListener(n, (e) => {
      if (e.pointerType === "mouse") return;
      if (quest) return quest.up(e) || release();
      if (e.pointerId === trickId) ((trickId = -1), altUp());
      else release();
    });
  // スマホの、もう1つのボタン
  let trickId = -1;
  $("sdHud").insertAdjacentHTML("afterend", `<div id="sdTrick" aria-hidden="true"><i></i><b>${T("ため")}</b><b>${T("グラブ")}</b></div>`);
  $("sdTrick").addEventListener("pointerdown", (e) => {
    if (mode !== "run" || quest) return;
    e.preventDefault();
    e.stopPropagation();
    trickId = e.pointerId;
    alt();
  });
  addEventListener("contextmenu", (e) => view === "dash" && e.preventDefault());
  addEventListener("keydown", (e) => {
    if (view !== "dash" || modal.open) return;
    if (quest?.key(e)) return;
    if (e.key === "Escape" || e.key === "p") {
      mode === "paused" ? resumeRun() : pauseRun();
      return;
    }
    if (mode === "run" && !e.repeat && (e.code === "ArrowDown" || e.code === "KeyS")) {
      if (!r.on && !r.dive && !r.spin && !r.fly) dive();
      return e.preventDefault();
    }
    if (mode === "run" && !quest && /^(Key[XK]|Shift(Left|Right))$/.test(e.code)) return e.repeat || alt();
    if (e.code !== "Space" && e.code !== "ArrowUp" && e.code !== "KeyW") return;
    if (e.target.closest?.("button") && mode !== "run") return;
    e.preventDefault();
    if (e.repeat) return;
    if (mode === "run") press();
    else if (mode === "paused") resumeRun();
    else if (mode === "title" || (!quest && mode === "result" && $("sdPt")?.textContent === num(st.score))) startRun();
  });
  addEventListener("keyup", (e) => (quest ? quest.up(e) || release() : /^(Key[XK]|Shift(Left|Right))$/.test(e.code) ? altUp() : release()));
  addEventListener("resize", () => {
    fit();
    if (cam && (mode === "paused" || mode === "title" || mode === "result")) draw(0);
  });
  document.addEventListener("visibilitychange", () => document.hidden && pauseRun());

  /* ============================================================
     音：曲も効果音も、その場で作って鳴らす（最初は音なし。ボタンで出す）
     ============================================================ */
  const snd = (() => {
    let ac, out, music, echo, noise, wind, windG, next, beat, playing, zoneNow;
    const init = () => {
      if (ac) return ac;
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      ac = new A();
      // 全体：大きすぎる音をおさえてから、ちょうどよい大きさに上げる
      out = ac.createDynamicsCompressor();
      out.threshold.value = -24;
      out.ratio.value = 7;
      out.attack.value = 0.004;
      out.release.value = 0.16;
      const all = ac.createGain();
      all.gain.value = 1.9;
      out.connect(all).connect(ac.destination);
      music = ac.createGain();
      music.gain.value = 0;
      music.connect(out);
      // やまびこ（メロディーだけ）
      echo = ac.createGain();
      const wait = ac.createDelay(1);
      const back = ac.createGain();
      const wet = ac.createGain();
      wait.delayTime.value = (60 / 150) * 0.75;
      back.gain.value = 0.3;
      wet.gain.value = 0.26;
      echo.connect(music);
      echo.connect(wait).connect(back).connect(wait);
      wait.connect(wet).connect(music);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // 滑る音
      wind = ac.createBufferSource();
      wind.buffer = noise;
      wind.loop = true;
      const f = ac.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 900;
      f.Q.value = 0.6;
      windG = ac.createGain();
      windG.gain.value = 0;
      wind.connect(f).connect(windG).connect(out);
      wind.f = f;
      wind.start();
      return ac;
    };
    const tone = (f0, f1, len, vol, type = "triangle", at = 0, to = out) => {
      const t = ac.currentTime + at;
      const o = ac.createOscillator();
      const v = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
      v.gain.setValueAtTime(0.0001, t);
      v.gain.exponentialRampToValueAtTime(vol, t + 0.008);
      v.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(v).connect(to);
      o.start(t);
      o.stop(t + len + 0.02);
    };
    const hiss = (freq, len, vol, type = "lowpass", at = 0, to = out, q = 0.7) => {
      const t = ac.currentTime + at;
      const s = ac.createBufferSource();
      const f = ac.createBiquadFilter();
      const v = ac.createGain();
      s.buffer = noise;
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      v.gain.setValueAtTime(vol, t);
      v.gain.exponentialRampToValueAtTime(0.0001, t + len);
      s.connect(f).connect(v).connect(to);
      s.start(t, Math.random() * 0.5);
      s.stop(t + len + 0.02);
    };
    const N = (n) => 440 * 2 ** ((n - 69) / 12);
    const FX = {
      jump: () => (tone(260, 620, 0.16, 0.12), hiss(1800, 0.14, 0.1, "highpass")),
      jump2: () => tone(420, 900, 0.16, 0.11),
      spin: () => hiss(1200, 0.4, 0.09, "bandpass", 0, out, 1.6),
      land: (v) => (tone(150, 60, 0.13, 0.12 + v * 0.16, "sine"), hiss(700, 0.2, 0.1 + v * 0.18)),
      note: (k) => {
        tone(N(76 + k), N(76 + k), 0.2, 0.085, "triangle");
        tone(N(88 + k), N(88 + k), 0.13, 0.03, "sine", 0.01);
      },
      star: (n) => {
        const s = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, (n - 1) % 11)];
        tone(N(76 + s), N(76 + s), 0.13, 0.075, "sine");
        tone(N(88 + s), N(88 + s), 0.09, 0.03, "sine", 0.02);
      },
      token: (n) => [0, 4, 7].forEach((k, i) => tone(N(71 + n + k), N(71 + n + k), 0.2, 0.08, "triangle", i * 0.05)),
      item: () => [0, 4, 7, 12, 16].forEach((k, i) => tone(N(69 + k), N(69 + k), 0.18, 0.09, "square", i * 0.055)),
      trick: (n) => [0, 7, 12, 19].slice(0, n + 1).forEach((k, i) => tone(N(74 + k), N(74 + k), 0.22, 0.08, "triangle", i * 0.07)),
      stomp: () => (tone(300, 760, 0.13, 0.15, "square"), hiss(900, 0.16, 0.16)),
      bolt: () => (hiss(3200, 0.5, 0.3, "highpass"), hiss(300, 0.9, 0.4), tone(90, 40, 0.6, 0.25, "sawtooth")),
      throw: () => (tone(520, 260, 0.09, 0.06, "sine"), hiss(2600, 0.08, 0.07, "highpass")),
      rail: () => hiss(4200, 0.3, 0.1, "bandpass", 0, out, 5),
      guard: () => [0, 5].forEach((k, i) => tone(N(81 + k), N(81 + k), 0.3, 0.1, "sine", i * 0.06)),
      smash: () => (hiss(1100, 0.26, 0.24), tone(180, 70, 0.16, 0.12, "square")),
      hit: () => (tone(210, 60, 0.3, 0.22, "sawtooth"), hiss(500, 0.34, 0.3)),
      pita: (n) => [0, 7, 12].forEach((k, i) => tone(N(79 + k + Math.min(5, n)), N(79 + k + Math.min(5, n)), 0.26, 0.1, "triangle", i * 0.035)),
      dry: () => tone(300, 200, 0.07, 0.05, "square"),
      dive: () => tone(900, 160, 0.2, 0.1, "triangle"),
      float: () => (tone(520, 1040, 0.3, 0.09, "sine"), tone(780, 1560, 0.34, 0.05, "sine", 0.05)),
      spring: () => (tone(180, 900, 0.26, 0.13, "sine"), tone(240, 1250, 0.3, 0.05, "triangle", 0.03)),
      lift: () => hiss(1300, 0.22, 0.05, "bandpass", 0, out, 1.4),
      whale: () => (tone(150, 66, 1.5, 0.2, "sine"), tone(300, 190, 1.1, 0.06, "sine", 0.12), tone(226, 340, 0.9, 0.05, "sine", 0.9)),
      roofride: () => (tone(210, 190, 0.12, 0.2), hiss(500, 0.3, 0.16), tone(280, 620, 1.6, 0.06, "sine", 0.3)),
      spout: () => (hiss(1500, 0.9, 0.26, "bandpass", 0, out, 0.8), tone(220, 980, 0.6, 0.12, "sine")),
      wind: () => (hiss(900, 0.7, 0.16, "bandpass", 0, out, 1.2), tone(330, 880, 0.5, 0.05, "sine")),
      done: () => [0, 4, 7, 12].forEach((k, i) => tone(N(76 + k), N(76 + k), 0.26, 0.09, "square", i * 0.07)),
      warn: () => [0, 1, 2].forEach((i) => tone(660, 520, 0.16, 0.12, "square", i * 0.2)),
      boom: () => (tone(110, 34, 0.7, 0.34, "sine"), hiss(420, 0.9, 0.42)),
      fever: () => [0, 4, 7, 11, 14, 19].forEach((k, i) => tone(N(69 + k), N(69 + k), 0.5, 0.085, "sawtooth", i * 0.045)),
      goal: () => [0, 4, 7, 12, 7, 12, 16].forEach((k, i) => tone(N(72 + k), N(72 + k), 0.34, 0.11, "square", i * 0.11)),
      rank: () => [0, 7, 12].forEach((k) => tone(N(76 + k), N(76 + k), 0.7, 0.08, "triangle")),
      lose: () => [7, 5, 3, 0].forEach((k, i) => tone(N(62 + k), N(62 + k), 0.26, 0.11, "triangle", i * 0.16)),
      fire: () => (hiss(1600, 0.5, 0.07, "lowpass"), tone(900, 200, 0.12, 0.03, "sine")),
    };
    // 曲：8小節 × 2種類（A・B）のくり返し。TYPE の 3 はマイナー
    const SONG = [
      {
        ch: [57, 59, 56, 61, 57, 59, 52, 59],
        type: [0, 0, 3, 3, 0, 0, 0, 0],
        lead: [
          [73, 76, 0, 78, 80, 0, 76, 0],
          [75, 78, 0, 80, 83, 0, 78, 0],
          [71, 75, 0, 80, 78, 0, 75, 0],
          [76, 0, 73, 0, 71, 73, 76, 0],
          [73, 76, 0, 81, 80, 0, 76, 78],
          [80, 0, 78, 0, 75, 78, 83, 0],
          [80, 0, 76, 0, 71, 76, 80, 83],
          [85, 0, 83, 0, 80, 78, 75, 0],
        ],
      },
      {
        ch: [57, 59, 56, 61, 54, 59, 52, 52],
        type: [0, 0, 3, 3, 3, 0, 0, 0],
        lead: [
          [81, 0, 80, 76, 0, 78, 80, 0],
          [78, 0, 75, 71, 0, 75, 78, 0],
          [80, 0, 78, 75, 0, 71, 75, 0],
          [76, 0, 73, 0, 76, 78, 80, 0],
          [81, 0, 80, 78, 0, 76, 78, 0],
          [83, 0, 81, 80, 0, 78, 75, 0],
          [76, 0, 0, 71, 76, 80, 83, 0],
          [88, 0, 83, 0, 80, 0, 0, 0],
        ],
      },
    ];
    const BPM = 150;
    const note = (n, t, len, vol, type, cut, to = music) => {
      const o = ac.createOscillator();
      const v = ac.createGain();
      const f = ac.createBiquadFilter();
      o.type = type;
      o.frequency.value = N(n);
      f.type = "lowpass";
      f.frequency.value = cut;
      v.gain.setValueAtTime(0.0001, t);
      v.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      v.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(f).connect(v).connect(to);
      o.start(t);
      o.stop(t + len + 0.02);
    };
    const drum = (t, freq, len, vol, type) => {
      const s = ac.createBufferSource();
      const f = ac.createBiquadFilter();
      const v = ac.createGain();
      s.buffer = noise;
      f.type = type;
      f.frequency.value = freq;
      v.gain.setValueAtTime(vol, t);
      v.gain.exponentialRampToValueAtTime(0.0001, t + len);
      s.connect(f).connect(v).connect(music);
      s.start(t, 0.1);
      s.stop(t + len + 0.02);
    };
    const seq = (i, t) => {
      const loop = Math.floor(i / 64);
      const part = SONG[loop < 2 ? 0 : loop % 2 === 0 ? 1 : 0];
      const bar = Math.floor(i / 8) % 8;
      const e = i % 8;
      const root = part.ch[bar];
      const third = part.type[bar] || 4;
      const hot = r?.fever > 0;
      const night = zoneNow === 2;
      const len = 60 / BPM / 2;
      // ベース
      note(root - 12 + (e % 4 === 3 ? 12 : 0), t, len * 0.92, 0.17, "sawtooth", 520);
      // ドラム
      if (e % 4 === 0) {
        const k = ac.createOscillator();
        const v = ac.createGain();
        k.frequency.setValueAtTime(150, t);
        k.frequency.exponentialRampToValueAtTime(42, t + 0.12);
        v.gain.setValueAtTime(0.36, t);
        v.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
        k.connect(v).connect(music);
        k.start(t);
        k.stop(t + 0.2);
      } else if (e % 4 === 2) drum(t, 1700, 0.13, 0.2, "bandpass");
      drum(t, 7500, e % 2 ? 0.05 : 0.03, e % 2 ? 0.075 : 0.045, "highpass");
      if (bar === 7 && e > 5) drum(t + len / 2, 1500, 0.08, 0.13, "bandpass");
      // きざみ
      const ar = [0, third, 7, 12, 7, third, 7, 12][e];
      note(root + 12 + ar, t, len * 0.8, night ? 0.07 : 0.05, night ? "triangle" : "square", 2300, echo);
      if (hot) note(root + 24 + ar, t + len / 2, len * 0.6, 0.04, "square", 3600);
      // メロディー（はじめの4小節は休み）
      const m = part.lead[bar][e];
      if (m && i > 31) {
        const long = part.lead[bar][(e + 1) % 8] ? 1 : 1.9;
        note(m + (hot ? 12 : 0), t, len * long, night ? 0.17 : 0.115, night ? "triangle" : "square", night ? 4200 : 2600, echo);
        if (night) note(m - 12, t, len * long, 0.03, "sawtooth", 1500, echo);
      }
      // 和音
      if (e === 0) for (const c of [0, third, 7]) note(root + 12 + c, t, len * 7.4, 0.03, "sawtooth", 900 + zoneNow * 350);
    };
    return {
      play(k, v) {
        if (!sound || !init()) return;
        ac.resume();
        FX[k]?.(v);
      },
      // 押した瞬間に呼ぶ（iPhoneは、押したときしか音を始められない）
      wake() {
        if (sound && init()) ac.resume();
      },
      go() {
        playing = true;
        next = 0;
        this.wake();
      },
      start() {
        playing = true;
        this.wake();
        beat = 0;
        next = 0;
        zoneNow = 0;
      },
      zone(z) {
        zoneNow = z;
      },
      hush() {
        playing = false;
        if (ac) {
          setTimeout(() => playing || ac.suspend(), 500);
          music.gain.setTargetAtTime(0, ac.currentTime, 0.08);
          windG.gain.setTargetAtTime(0, ac.currentTime, 0.05);
        }
      },
      tick() {
        const on = sound && playing && ["run", "goal", "dead", "result"].includes(mode);
        if (!on) {
          if (ac) {
            music.gain.setTargetAtTime(0, ac.currentTime, 0.08);
            windG.gain.setTargetAtTime(0, ac.currentTime, 0.05);
          }
          next = 0;
          return;
        }
        if (!init()) return;
        ac.resume();
        const t = ac.currentTime;
        music.gain.setTargetAtTime(mode === "run" ? 0.66 : mode === "dead" ? 0.06 : 0.3, t, 0.12);
        const slide = r.on && (mode === "run" || mode === "goal") ? clamp(r.v / 900, 0, 0.9) : 0;
        windG.gain.setTargetAtTime(slide * (grinding() ? 0.03 : 0.05), t, 0.05);
        wind.f.frequency.setTargetAtTime(grinding() ? 3600 : 500 + r.v * 1.1, t, 0.05);
        if (!next || next < t - 0.2) next = t + 0.05;
        while (next < t + 0.12) {
          seq(beat++, next);
          next += 60 / BPM / 2;
        }
      },
    };
  })();

  // 冒険モードが使う道具
  window.SnowKit = {
    openAll: OPEN_ALL,
    WEAR,
    get r() {
      return r;
    },
    get st() {
      return st;
    },
    get C() {
      return C;
    },
    get cam() {
      return cam;
    },
    get mode() {
      return mode;
    },
    set mode(v) {
      mode = v;
    },
    get clock() {
      return clock;
    },
    get size() {
      return { VW, VH, HY, AY: AY(), tall };
    },
    get near() {
      return near;
    },
    get wear() {
      return wear;
    },
    gauge,
    pips,
    hearts,
    maxHp,
    set stop(v) {
      stop = v;
    },
    set ts(v) {
      ts = v;
    },
    set quest(v) {
      quest = v;
    },
    get quest() {
      return quest;
    },
    g,
    ui,
    IMG,
    CONF,
    modes,
    rider,
    person,
    spr,
    soft,
    gather,
    speed: () => speedAt(r.x / LENGTH),
    get hold() {
      return hold;
    },
    // 乗り物に乗る：地面やレールから、はなす
    board() {
      if (r.on === "r") endGrind();
      takeoff();
      r.fly = r.grab = 0;
    },
    ground,
    slope,
    isHole,
    hurt,
    gain,
    pop,
    puff,
    burst,
    smash,
    flash,
    buzz,
    say,
    call,
    snd,
    glow,
    safe,
    chain,
    fxs: () => fxs,
    clamp,
    lerp,
    rnd,
    num,
    begin(seed) {
      fit();
      course = 0;
      startRun(seed ?? (Math.random() * 1e9) | 0);
    },
    // from から to まで、画面をもどしてから滑り出す
    rewind(from, to, done) {
      const d = Math.abs(from - to);
      st.back = { from, to, t: 0, T: soft() ? 0.02 : clamp(d / 1100, 0.45, 1.15), done };
      r.x = from;
      r.y = ground(from);
      r.on = "g";
      st.down = 0;
      stop = 0;
      ts = 1;
      ui.hidden = true;
      mode = "back";
      hud.classList.remove("out");
      live(true);
      $("sdSay").hidden = $("sdCall").hidden = $("sdZone").hidden = true;
    },
    // 地図にもどる：うしろは、スタートの前の景色にしておく
    rest() {
      quest = null;
      pickCourse();
      reset();
      cam.ax = VW * 0.25;
      mode = "title";
      hudOff();
      live(false);
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    },
  };

  // 確認用（自動で滑らせて、むずかしさを調べるときに使う）
  window.SnowDash = {
    get r() {
      return r;
    },
    get st() {
      return st;
    },
    get C() {
      return C;
    },
    get mode() {
      return mode;
    },
    set mode(v) {
      mode = v;
    },
    get near() {
      return near;
    },
    get ball() {
      return ball;
    },
    get cam() {
      return cam;
    },
    get view() {
      return { VW, VH, AY: AY() };
    },
    snd,
    press,
    release,
    alt,
    altUp,
    step,
    reset,
    ground,
    slope,
    isHole,
    objects,
    result,
    RANK,
    COURSE,
    GOALS,
    WEAR,
    wear: pickWear,
    set course(n) {
      course = n;
    },
    get storm() {
      return storm;
    },
  };
})();
