/* ============================================================
   冒険モード ― ぬすまれた「8」の灯り
   （yatsumorin-snow.js のあとに読みこむ。滑る・跳ぶの動きは、スノーボードと同じものを使う）
   ------------------------------------------------------------
   ・地図でステージをえらぶ → 敵をよけたり、雪玉でたおしたりして進む → ボス → ゴール
   ・ステージは STAGES。layout() の中の部品（P.～）と foe("敵の名前") を並べて作る
   ・敵の動きは FOE、ボスの動きは BOSS と ATTACK
   ・記録は memory.quest = { clear: 進んだ数, best: {番号: 秒}, star, seen, v: 4 }
   ============================================================ */
(() => {
  "use strict";
  const K = window.SnowKit;
  if (!K) return;
  const { g, ui, IMG, CONF, ground, slope, clamp, lerp, rnd, num } = K;
  const q8 = () => {
    const d = (memory.quest ??= { clear: 0, best: {}, v: 4 });
    if (d.v !== 4) {
      // コースの数が変わったので、進んだ所を合わせる（はじめは4つ、つぎは11、それから8つに組みかえ）
      d.clear = { 2: [0, 0, 1, 1, 1, 1, 1, 2, 3, 3, 5, 7], 3: [0, 0, 1, 1, 2, 3, 3, 5, 7] }[d.v]?.[d.clear] ?? [0, 1, 1, 2, 3][d.clear] ?? 0;
      d.best = {};
      d.v = 4;
    }
    d.star ??= {}; // ステージの星（1 クリア・2 こけし・4 ノーミス）
    d.seen ??= {}; // もう見た会話
    return d;
  };

  /* ── ことば ── */
  const W = {
    title: L("ぬすまれた「8」の灯り", "The Stolen Light of 8", "被偷走的「8」之光"),
    go: L("出発", "Go", "出發"),
    again: L("もう一度", "Try again", "再試一次"),
    boss: L("ボスから", "From the boss", "從頭目開始"),
    mid: L("途中から", "From halfway", "從中途開始"),
    map: L("地図にもどる", "Back to map", "回到地圖"),
    next: L("つぎのステージへ", "Next stage", "前往下一關"),
    score: L("得点アタック", "Score attack", "得分挑戰"),
    skip: L("スキップ", "Skip", "跳過"),
    replay: L("会話", "Talk", "對話"),
    horde: L("うしろ！　ゾンビの大群！", "Behind you! Zombies!", "後面！殭屍大軍！"),
    koke: L("かくしこけし", "Hidden kokeshi", "隱藏木芥子"),
    kokeSay: L("こけし。……かわいい。", "A kokeshi doll. …Cute.", "木芥子。……好可愛。"),
    egg: L("温泉たまご", "Onsen egg", "溫泉蛋"),
    noHit: L("ノーミス", "No damage", "零失誤"),
    weak: L("弱点！", "Weak spot!", "弱點！"),
    back: L("はね返した！", "Sent it back!", "打回去了！"),
    home: L("おかえり！", "Welcome back!", "歡迎回來！"),
    wear: L("新しいウェア「@」がもらえた！", "New outfit: @!", "獲得新服裝「@」！"),
    fly: L("おしている間、うかぶよ。", "Hold to float.", "按住就會浮起來。"),
    toss: L("右クリックで、雪玉。", "Right-click to throw a snowball.", "右鍵丟雪球。"),
    tossTap: L("右をタップで、雪玉。", "Tap the right side to throw.", "點右邊丟雪球。"),
    guard: L("たてだ。大玉か、ふんづけて。", "It has a shield. Giant snowball, or stomp it.", "有盾牌。用大雪球，或是踩它。"),
    lever: L("レバー、雪玉でたおして。", "Hit the lever with a snowball.", "用雪球打倒拉桿。"),
    open: L("ひらいた！", "Open!", "開了！"),
    swing: L("低いのは跳ぶ。高いのは、そのまま。", "Jump the low ones. Ride under the high ones.", "低的跳過去，高的直接滑過去。"),
    empty: L("雪玉、まってて。", "Out of snowballs. Hang on.", "雪球沒了，等一下。"),
    ball: L("雪玉", "Snowball", "雪球"),
    jump: L("ジャンプ", "Jump", "跳躍"),
    clear: L("ステージクリア", "STAGE CLEAR", "過關"),
    lose: L("……まだ、やれる？", "…Still with me?", "……還行嗎？"),
    sp: L("必殺技", "Special", "必殺技"),
    spName: L("8つ森ブリザード", "Eight Forest Blizzard", "八森暴風雪"),
    spHow: L("必殺技が使える！（Cキー）", "Special ready! (C key)", "可以使用必殺技了！（C鍵）"),
    spTap: L("必殺技が使える！", "Special ready!", "可以使用必殺技了！"),
    slide: L("うしろ！　雪崩！", "Behind you! Avalanche!", "後面！雪崩！"),
    dark: L("まっくら……。はなれないで。", "It's pitch dark… Stay close.", "好暗……。別離開我。"),
    drip: L("つらら、落ちてくるよ。", "Icicles! Watch out.", "冰柱要掉下來了。"),
    bolt: L("光ったら、跳んで。", "Jump when it flashes.", "閃光時就跳。"),
    three: L("三つ玉", "Triple", "三連雪球"),
    heart: L("ハート回復", "Heart restored", "恢復愛心"),
    big: L("大玉", "Giant", "大雪球"),
    time: L("タイム", "Time", "時間"),
    beat: L("たおした敵", "Enemies", "打倒的敵人"),
    how: L("左でジャンプ、右で雪玉（長おしで大玉）", "Left: jump   Right: throw (hold for a giant one)", "左邊跳躍，右邊丟雪球（長按丟大雪球）"),
    howPc: L(
      "クリックでジャンプ、右クリックで雪玉（長おしで大玉）",
      "Click to jump, right-click to throw (hold for a giant one)",
      "點擊跳躍，右鍵丟雪球（長按丟大雪球）",
    ),
    warn: L("ボスがくる！", "BOSS!", "頭目來了！"),
    end: L("つづき", "Continue", "繼續"),
    fin: L("おしまい", "THE END", "全劇終"),
    fin2: L("「8」の灯りが、もどってきた。", "The light of 8 is back.", "「8」的燈光回來了。"),
    lock: L("まだ行けない", "Locked", "還不能去"),
  };

  /* ── ステージ ──
     8つの灯りのかけらを追う旅。1ステージに景色が2つ以上（scenes）。layout の中で scene(1) と書いた所から、次の景色になる。
     主役のしかけは、景色ごとに1つ。「安全な所で1回ためす → なれる → ほかの物と組み合わせ → 最後に大技」の順に並べる。
     layout の中で使える部品：P.～（スノーボードと同じ部品）、Q.～（冒険だけの部品。下の parts()）、foe("敵の名前", 高さ, 何秒おくれて)
     talk＝始まりの会話、meet＝ボスの前の会話（"b"＝ボス、"y"＝やつもりん）、after＝クリアのひとこと。どれも、とばせる */
  const Y = "y";
  const B = "b";
  const STAGES = [
    {
      name: L("雪山とロープウェイ", "Slopes and Ropeway", "雪山與纜車"),
      fast: 0.96,
      boss: "king",
      art: ["qFoe1", "qFoe5", "gLime", "gTeal", "gCabin"],
      scenes: [
        { name: L("はじめの雪山", "First Slope", "最初的雪山"), tod: 0, house: 1 },
        { name: L("ロープウェイ", "The Ropeway", "纜車"), tod: 1 },
      ],
      talk: [
        L("……店の「8」の灯りが、ない。\nぬすまれたの。", "…The shop's “8” light is gone.\nSomebody took it.", "……店裡「8」的燈不見了。\n被偷走了。"),
        L("割れて、あちこちに\n飛んでったみたい。", "It broke, and the pieces\nflew off all over the place.", "好像裂開了，\n碎片飛到各地去了。"),
        L(
          "とり返しに行く。\n……べつに、ひとりでも平気だけど。来る？",
          "I'm getting it back.\n…I'd be fine alone. But… coming?",
          "我要去拿回來。\n……我一個人也沒關係啦。要來嗎？",
        ),
      ],
      meet: [
        [B, L("この光、あったかい。\nわしのじゃ。", "This light is so warm.\nIt's mine now.", "這道光，好溫暖。\n是老夫的了。")],
        [Y, L("店のだから。\n……返して。", "It belongs to the shop.\n…Give it back.", "那是店裡的。\n……還給我。")],
      ],
      after: L("かけら、ひとつめ。\n……まあまあ、やるじゃん。", "That's one piece.\n…Not bad, I guess.", "第一片碎片。\n……還算不錯嘛。"),
      layout({ P, Q, foe, scene }) {
        P.flow(6);
        P.rock();
        P.rest(0.5);
        foe("zombie");
        P.rest(1.6);
        P.log(1);
        Q.pipe(0); // ハーフパイプ
        P.item("helmet");
        foe("mole");
        P.rest(1.5);
        Q.spring(); // ばね
        Q.spring({ pit: 0 }); // 谷をこえる
        P.rocks();
        foe("zombie");
        foe("bat", 120, 0.8);
        P.rest(1.9);
        Q.branch(
          [
            [1, 0.9],
            [2.1, 0.8, 50],
            [3.1, 1.1, 90],
          ],
          { kind: "cloud", spring: 1, rocks: [1.9], foes: [["zombie", 2.6]], prize: 1 },
        ); // 雲の上の道
        Q.pipe(1);
        scene(1);
        Q.hop("gondola", [
          [0.42, 0.62],
          [0.44, 0.56],
        ]); // ためす：止まっているゴンドラ
        foe("yeti");
        P.rest(1.7);
        Q.hop("gondola", [
          [0.42, 0.52],
          [0.46, 0.52, { amp: 34 }],
        ]); // 上下に動く
        P.item("?");
        foe("bat", 90);
        foe("zombie", 0, 0.9);
        P.rest(2);
        Q.hop("gondola", [
          [0.42, 0.48],
          [0.48, 0.46, { up: 34 }],
          [0.46, 0.46, { amp: 38, kokeshi: 1 }],
          [0.48, 0.46, { up: 24 }],
          [0.46, 0.5, { token: 1 }],
        ]); // 大技
        Q.egg();
      },
    },
    {
      name: L("暗い森と洞くつ", "Dark Woods", "暗森與洞窟"),
      fast: 0.99,
      boss: "yuki",
      scenes: [
        { name: L("まっくらの森", "Pitch-Dark Forest", "漆黑森林"), tod: 2, bg: "qForest", ridge: 0.48, trick: "dark" },
        {
          name: L("氷の洞くつ", "Ice Cavern", "冰之洞窟"),
          tod: 0,
          bg: "qCave",
          ridge: 0.5,
          plant: "ice",
          trick: "drip",
          veil: "#0b1836",
          say: L("……きれい。", "…It's beautiful.", "……好漂亮。"),
        },
      ],
      talk: [
        L("……なんか、寒くない？\nいや、雪山だけど。", "…Isn't it kind of cold?\nI know it's a snowy mountain, but.", "……是不是有點冷？\n雖然這裡是雪山。"),
        L("こわくないから。\n……手、はなさないで。", "I'm not scared.\n…Don't let go of my hand.", "我才不怕。\n……手不要放開。"),
      ],
      meet: [
        [B, L("ひさしぶりの、お客さま。\n……帰さないわ。", "A guest, after so long.\n…I won't let you leave.", "好久沒有客人了。\n……不讓你們走。")],
        [Y, L("え、困る。\n店、あるし。", "Um, that's a problem.\nI've got a shop to run.", "咦，這樣很困擾。\n我還要顧店。")],
      ],
      after: L(
        "雪女、「また来てね」だって。\n……さみしかったのかな。",
        "The Snow Woman said “come again.”\n…Maybe she was lonely.",
        "雪女說「再來玩喔」。\n……她是不是很寂寞啊。",
      ),
      layout({ P, Q, foe, scene }) {
        P.flow(6);
        foe("lamp", 120);
        P.rest(1.6);
        Q.door(70); // 雪玉でレバーをたおすと、門が開く
        foe("hop");
        P.rest(1.7);
        Q.branch(
          [
            [1, 0.9],
            [2.2, 0.9],
            [3.4, 0.9],
          ],
          { rocks: [1.7, 3], foes: [["zombie", 2.4]], spring: 1, kokeshi: 1 },
        ); // 上の道と、下の道
        foe("ghost", 60);
        foe("lamp", 130, 0.8);
        P.rest(2);
        P.item("?");
        Q.door(150);
        P.gap(220, true);
        foe("witch", 150);
        foe("ghost", 50, 1);
        P.rest(2.1);
        scene(1);
        Q.bridge(9); // くずれる橋
        foe("ski");
        P.rest(1.6);
        Q.bridge(14, { skip: [6, 7, 8] });
        P.item("?");
        foe("ski");
        foe("bat", 110, 0.8);
        P.rest(2);
        Q.bridge(16, { ahead: [8, 9, 10] }); // 目の前が、くずれる
        P.rock("rock2");
        Q.egg();
      },
    },
    {
      name: L("氷の城", "Ice Castle", "冰之城"),
      fast: 1.01,
      boss: "count",
      scenes: [
        { name: L("洞くつの奥", "Deeper In", "洞窟深處"), tod: 0, bg: "qCave", ridge: 0.5, plant: "ice" },
        { name: L("氷の城", "The Ice Castle", "冰之城"), tod: 1, storm: 0.3, bg: "qCastle", ridge: 0.44, trick: "bolt" },
      ],
      talk: [
        L("奥のほう、光ってる。\n……お城？", "Something's glowing back there.\n…A castle?", "裡面在發光。\n……城堡？"),
        L("趣味、わるい。\n……でも、ちょっと、きれい。", "What a tacky place.\n…But it's kind of pretty.", "品味真差。\n……不過，有點漂亮。"),
      ],
      meet: [
        [B, L("夜は、暗い。だから、\n灯りをもらった。", "Nights are dark.\nSo I helped myself to a light.", "夜晚很暗。\n所以我拿了燈。")],
        [Y, L("それ、もらったって\n言わない。", "That's not called\n“helping yourself.”", "那不叫做\n「拿了」。")],
      ],
      after: L(
        "「夜が暗くて、さみしかった」って。\n……ばか。そう言えばいいのに。",
        "“The night was dark and I was lonely.”\n…Idiot. You could have just said so.",
        "他說「晚上太暗，很寂寞」。\n……笨蛋。直接說不就好了。",
      ),
      layout({ P, Q, foe, scene }) {
        P.flow(6);
        Q.fly(3, []); // ためす：下からの風で、うかぶ
        foe("lump");
        P.rest(1.8);
        Q.fly(3.6, [
          [1.3, 130, 230],
          [2.6, 200, 230],
        ]);
        P.item("?");
        foe("dragon", 120);
        foe("ski", 0, 0.9);
        P.rest(2);
        Q.fly(
          4.8,
          [
            [1.2, 110, 205],
            [2.4, 210, 205],
            [3.6, 120, 205],
          ],
          { kokeshi: [3, 280] },
        );
        scene(1);
        Q.bar("low"); // 低い → 跳ぶ
        foe("wolf");
        P.rest(1.7);
        Q.bar("high"); // 高い → 跳ばない
        P.rest(0.4);
        foe("knight");
        P.rest(2.3);
        Q.cannon(); // 大砲
        P.item("?");
        foe("wolf");
        foe("bat", 130, 0.9);
        P.rest(2);
        Q.hop("ice", [
          [0.42, 0.55],
          [0.46, 0.55, { amp: 30 }],
        ]);
        Q.bar("low");
        Q.bar("high");
        Q.bar("low");
        Q.egg();
      },
    },
    {
      name: L("オバケの街", "Ghost Town", "鬼怪之街"),
      fast: 1.02,
      boss: "patch",
      horde: 1,
      art: ["qFoe1", "qFoe2", "qFoe5"],
      roof: "ghost",
      scenes: [
        { name: L("オバケの街の入り口", "Ghost Town Gate", "鬼怪之街入口"), tod: 2, bg: "qForest", ridge: 0.48, house: 1 },
        { name: L("大通り", "Main Street", "大街"), tod: 2, storm: 0.15, house: 1 },
      ],
      talk: [
        L("つぎは、オバケの街。\n……きみ、先に歩いて。", "Next is a ghost town.\n…You go first.", "接下來是鬼怪之街。\n……你先走。"),
        L(
          "ちがうから。迷わないように、\nうしろで見ててあげるの。",
          "It's not what you think. I'm watching\nyour back so you don't get lost.",
          "不是那樣。我是怕你迷路，\n才在後面看著你。",
        ),
      ],
      meet: [
        [B, L("いっしょに、あそぼ！", "Let's play together!", "一起玩吧！")],
        [Y, L("声、大きい。\n……あそんだら、返してくれる？", "You're loud.\n…If we play, will you give it back?", "聲音好大。\n……陪你玩的話，會還我嗎？")],
      ],
      after: L("……最後のほう、\nわたし、目つぶってたかも。", "…I might have had my eyes closed\nfor the last part.", "……最後那段，\n我可能一直閉著眼睛。"),
      layout({ P, Q, foe, scene }) {
        P.flow(6);
        foe("zombie");
        foe("zombie", 0, 0.7);
        P.rest(2);
        Q.hop("roof", [
          [0.36, 1],
          [0.4, 0.9],
        ]); // 屋根から屋根へ
        foe("ghost", 60);
        foe("hop", 0, 0.9);
        P.rest(2);
        P.item("?");
        Q.hop("roof", [
          [0.36, 0.8],
          [0.42, 0.75, { up: 40 }],
          [0.42, 0.75, { up: 70, foe: ["bat", 120] }],
          [0.42, 0.9, { up: 20 }],
        ]);
        foe("mummy");
        foe("witch", 150, 0.8);
        P.rest(2.1);
        P.monsters(2);
        scene(1);
        foe("mummy");
        foe("lamp", 130, 0.8);
        P.rest(2);
        Q.hop("roof", [
          [0.36, 0.7],
          [0.42, 0.62, { up: 50 }],
          [0.42, 0.6, { up: 100, kokeshi: 1 }],
          [0.42, 0.7, { up: 50 }],
        ]);
        P.item("?");
        // 大技：うしろから、ゾンビの大群
        Q.start();
        P.rest(0.8);
        P.rock();
        Q.hop("roof", [
          [0.36, 0.7],
          [0.42, 0.7],
          [0.42, 0.7, { up: 30 }],
        ]);
        P.log(1);
        P.rocks();
        Q.stop();
        Q.egg();
      },
    },
    {
      name: L("都会とAIの街", "Big City, AI City", "都會與AI之城"),
      fast: 1.03,
      boss: "ai",
      art: ["qFoe1", "qFoe3", "qFoe4"],
      roof: "city",
      scenes: [
        { name: L("都会", "The Big City", "都會"), tod: 1, bg: "qCity", ridge: 0.655, bare: 1, warm: 1 },
        {
          name: L("AIの街", "City of the Lonely AI", "AI之城"),
          tod: 2,
          bg: "qCity",
          ridge: 0.655,
          bare: 1,
          veil: "#8ff3ff",
          say: L("……あれ。だれも、いない。", "…Huh. There's nobody here.", "……咦。沒有人。"),
        },
      ],
      talk: [
        L(
          "都会、ひさしぶり。\n……人が多いの、苦手。",
          "I haven't been to the city in ages.\n…I don't do well with crowds.",
          "好久沒來都會了。\n……我不擅長人多的地方。",
        ),
        L(
          "はぐれたら困るから。\nそで、つかんでるだけ。",
          "I'm just holding your sleeve\nso we don't get separated.",
          "走散的話很麻煩。\n我只是抓著你的袖子而已。",
        ),
      ],
      meet: [
        [B, L("質問を、どうぞ。\n……質問を、どうぞ。", "Please ask a question.\n…Please ask a question.", "請提問。\n……請提問。")],
        [Y, L("……ずっと、ひとりで\n待ってたの？", "…Have you been waiting\nall alone this whole time?", "……你一直，\n一個人在等嗎？")],
      ],
      after: L(
        "「だれも、名前をよんでくれない」って。\n……わたしが、よぶ。たまになら。",
        "“Nobody ever calls my name,” it said.\n…I'll call it. Sometimes.",
        "它說「沒有人叫我的名字」。\n……我來叫。偶爾的話。",
      ),
      layout({ P, Q, foe, scene }) {
        P.flow(6);
        foe("tv");
        P.rest(1.7);
        Q.hop("roof", [
          [0.38, 0.9],
          [0.42, 0.8, { up: 40 }],
        ]); // ビルの屋上
        P.item("?");
        foe("plug");
        P.rest(1.8);
        Q.rails([
          [0.12, 1.1],
          [0.35, 1.5, 0, { up: 1, kokeshi: 1 }],
          [0.4, 1.1],
        ]); // 高架のレール
        foe("tv");
        foe("cam", 130, 0.9);
        P.rest(2.1);
        Q.hop("roof", [
          [0.38, 0.7],
          [0.42, 0.62, { up: 50 }],
          [0.42, 0.6, { up: 90 }],
          [0.42, 0.8, { up: 30 }],
        ]);
        P.log(1);
        scene(1);
        Q.hop("data", [
          [0.42, 0.62, { ghost: 1 }],
          [0.44, 0.6, { ghost: 1 }],
        ]); // 近づくと出る、光の板
        foe("robo");
        foe("robo", 0, 0.8);
        P.rest(2);
        Q.bar("low");
        P.item("?");
        foe("cam", 130);
        foe("plug", 0, 1);
        P.rest(2.1);
        Q.bar("high");
        Q.hop("data", [
          [0.42, 0.5, { ghost: 1 }],
          [0.46, 0.5, { ghost: 1, up: 30 }],
          [0.46, 0.48, { ghost: 1, up: 60 }],
          [0.46, 0.55, { ghost: 1, token: 1 }],
        ]);
        Q.bar("low");
        Q.egg();
      },
    },
    {
      name: L("雪の江戸", "Snowy Edo", "雪之江戶"),
      fast: 1.04,
      boss: "thunder",
      art: ["qFoe1", "qFoe2", "qFoe3", "qFoe4"],
      roof: "edo",
      scenes: [
        { name: L("AIの街", "City of the Lonely AI", "AI之城"), tod: 2, bg: "qCity", ridge: 0.655, bare: 1 },
        {
          name: L("雪の江戸", "Snowy Edo", "雪之江戶"),
          tod: 0,
          bg: "qSky",
          ridge: 0.665,
          bare: 1,
          portal: "time",
          say: L("……ほんとに、江戸だ。", "…It's really Edo.", "……真的是江戶。"),
        },
      ],
      talk: [
        L(
          "AIが、タイムマシーンを貸してくれた。\n……江戸に、かけらがあるって。",
          "The AI lent us a time machine.\n…It says there's a piece in old Edo.",
          "AI借了時光機給我們。\n……說江戶有一片碎片。",
        ),
        L(
          "着物、着てくればよかったかな。\n……いまの、ひとりごと。",
          "Maybe I should've worn a kimono.\n…I was talking to myself.",
          "早知道就穿和服來了。\n……剛剛是自言自語。",
        ),
      ],
      meet: [
        [B, L("へっ……\nくしょい！！", "Ah… ah…\nCHOO!!", "哈……\n啾！！")],
        [Y, L("くしゃみで、\n雷、落とさないで。", "Please don't drop lightning\nwhen you sneeze.", "不要一打噴嚏\n就打雷啦。")],
      ],
      after: L("雷さま、かぜだったみたい。\n……お大事に。", "The thunder god had a cold.\n…Get well soon.", "雷神好像感冒了。\n……請多保重。"),
      layout({ P, Q, foe, scene }) {
        P.flow(6);
        foe("robo");
        P.rest(1.7);
        P.rock();
        scene(1); // タイムマシーン
        foe("kappa");
        P.rest(1.7);
        Q.hop("roof", [
          [0.36, 0.9],
          [0.42, 0.8, { up: 30 }],
        ]); // 瓦屋根
        foe("lamp", 120);
        foe("teru", 90, 0.9);
        P.rest(2);
        P.item("?");
        Q.hop("arch", [
          [0.4, 0.8],
          [0.44, 0.7, { amp: 28 }],
        ]); // 太鼓橋
        foe("oni");
        P.rest(1.8);
        foe("wind");
        foe("frog", 160, 0.9);
        P.rest(2.1);
        Q.branch(
          [
            [1, 0.9],
            [2.1, 0.8, 50],
            [3.1, 0.8, 90],
            [4.1, 1, 60],
          ],
          { kind: "wood", spring: 1, rocks: [1.9], foes: [["kappa", 2.8]], kokeshi: 1 },
        );
        Q.roll(3); // ころがる玉（大だるま）
        P.item("?");
        foe("cloud", 330);
        foe("oni", 0, 1.1);
        P.rest(2.3);
        Q.hop("roof", [
          [0.36, 0.62],
          [0.42, 0.55, { up: 50 }],
          [0.42, 0.55, { up: 90 }],
          [0.44, 0.55, { up: 50, amp: 24 }],
          [0.42, 0.8, { token: 1 }],
        ]);
        Q.roll(1);
        Q.egg();
      },
    },
    {
      name: L("ロケットで月へ", "Rocket to the Moon", "搭火箭去月球"),
      fast: 1.05,
      boss: "moon",
      art: ["qFoe1", "qFoe4"],
      scenes: [
        { name: L("ロケットの発射台", "Launch Pad", "火箭發射台"), tod: 2 },
        {
          name: L("月", "The Moon", "月球"),
          tod: 2,
          bg: "qSpace",
          ridge: 0.645,
          bare: 1,
          grav: 0.74,
          veil: "#0b1836",
          say: L("……ふわふわする。", "…I feel all floaty.", "……輕飄飄的。"),
        },
      ],
      talk: [
        L(
          "雷さまが、ロケットに火をつけてくれた。\n……だいじょうぶ、だよね？",
          "The thunder god lit the rocket for us.\n…It'll be fine, right?",
          "雷神幫我們點燃了火箭。\n……應該沒問題吧？",
        ),
        L("宇宙って。\n……スノボで来るとこじゃ、ない。", "Space.\n…Not exactly a snowboarding spot.", "宇宙耶。\n……這不是滑雪板該來的地方。"),
      ],
      meet: [
        [B, L("もちをつくのに、\n灯りがいるのだ。", "I need a light\nto pound mochi by.", "搗麻糬的時候，\n需要燈光。")],
        [Y, L("店にも、いるの。\n……半分こ、できない？", "The shop needs it, too.\n…Can't we share?", "店裡也需要。\n……不能一人一半嗎？")],
      ],
      after: L(
        "おもち、くれた。\n……きみのぶんも、ちゃんとあるから。",
        "He gave us mochi.\n…Yes, there's some for you, too.",
        "他送了我們麻糬。\n……也有你的份啦。",
      ),
      layout({ P, Q, foe, scene }) {
        P.flow(6);
        foe("bat", 120);
        P.rest(1.4);
        P.rocks();
        foe("zombie");
        P.rest(1.5);
        Q.rocket(); // 打ち上げ
        scene(1);
        Q.hop("moon", [
          [0.62, 0.7],
          [0.66, 0.7],
        ]); // 高く跳べる
        foe("pen");
        P.rest(1.8);
        foe("meteor", 380);
        P.rest(1.3);
        Q.hop("moon", [
          [0.62, 0.55, { amp: 34 }],
          [0.66, 0.55, { up: 50, kokeshi: 1 }],
          [0.66, 0.55],
        ]);
        P.item("?");
        foe("ufo", 190);
        foe("octo", 100, 1);
        P.rest(2.2);
        Q.spring({ pit: 1 });
        foe("pen");
        foe("meteor", 380, 0.6);
        P.rest(2);
        P.item("?");
        Q.hop("moon", [
          [0.62, 0.5],
          [0.66, 0.46, { up: 40, crumble: 0.4 }],
          [0.68, 0.46, { up: 80, crumble: 0.4 }],
          [0.68, 0.46, { amp: 40, up: 40 }],
          [0.66, 0.6, { token: 1 }],
        ]);
        Q.egg();
      },
    },
    {
      name: L("遠刈田へ帰る", "Home to Togatta", "回到遠刈田"),
      fast: 1.05,
      art: ["qFoe3", "qFoe4", "qKing", "qYuki", "qCount", "qFoe2", "qAi", "qThunder", "qMoon"],
      scenes: [
        { name: L("宇宙", "Outer Space", "宇宙"), tod: 2, bg: "qSpace", ridge: 0.645, bare: 1, grav: 0.74 },
        { name: L("ワームホール", "The Wormhole", "蟲洞"), tod: 2, bg: "qSpace", ridge: 0.645, bare: 1, worm: 1, portal: "worm", veil: "#6a4fd0" },
        {
          name: L("江戸の空", "Skies of Edo", "江戶的天空"),
          tod: 0,
          bg: "qSky",
          ridge: 0.665,
          bare: 1,
          say: L(
            "ここ、まだ江戸だ。\nタイムマシーンで、帰ろ。",
            "This is still old Edo.\nLet's take the time machine home.",
            "這裡還是江戶。\n搭時光機回去吧。",
          ),
        },
        {
          name: L("今の遠刈田", "Togatta, Today", "現在的遠刈田"),
          tod: 1,
          house: 1,
          portal: "time",
          say: L("……みんな、いる。", "…Everyone's here.", "……大家都在。"),
        },
      ],
      talk: [
        L("かけら、7つ。\n……あと、ひとつ。どこだろ。", "Seven pieces.\n…One more. Where could it be?", "碎片有7片了。\n……還差一片。在哪裡呢。"),
        L("帰ろ。\n月から、スノボで。", "Let's go home.\nFrom the moon, by snowboard.", "回去吧。\n從月球，用滑雪板。"),
      ],
      after: L(
        "8つめ、店の前にあった。\n……ずっと、ここにあったんだ。",
        "The eighth piece was in front of the shop.\n…It was right here all along.",
        "第八片就在店門口。\n……原來一直都在這裡。",
      ),
      layout({ P, Q, foe, scene }) {
        P.flow(6);
        Q.hop("moon", [
          [0.62, 0.6],
          [0.66, 0.55, { up: 40 }],
        ]);
        foe("ufo", 190);
        P.rest(1.6);
        foe("meteor", 380);
        P.rest(1.2);
        P.kick(1);
        scene(1);
        Q.fly(
          5.6,
          [
            [1.3, 130, 220],
            [2.5, 210, 220],
            [3.8, 120, 215],
          ],
          { foes: [["octo", 4.7, 150]], kokeshi: [3.1, 285] },
        ); // ワームホールの中を、うかぶ
        scene(2);
        Q.hop("cloud", [
          [0.42, 0.6],
          [0.46, 0.55, { amp: 30 }],
          [0.46, 0.55, { crumble: 0.32 }],
        ]);
        P.item("?");
        foe("teru", 90);
        foe("frog", 170, 0.8);
        P.rest(2);
        Q.spring({ pit: 1, foes: [["teru", 1.5, 150]] });
        foe("cloud", 330);
        P.rest(1.8);
        Q.hop("cloud", [
          [0.42, 0.5],
          [0.46, 0.48, { up: 30, crumble: 0.32 }],
          [0.46, 0.48, { up: 60, crumble: 0.32 }],
          [0.46, 0.55, { token: 1 }],
        ]);
        scene(3); // タイムマシーンで、今の遠刈田へ
        P.flow(6);
        Q.cheer(["king", "yuki", "count", "patch", "ai", "thunder", "moon"]); // みんなが、手をふって待っている
        P.kick(1.2);
      },
    },
  ];
  STAGES.forEach((s, i) => (s.no = i));
  const kokeN = () => STAGES.filter((s) => (q8().star[s.no] || 0) & 2).length;

  /* ── 敵 ──
     cell＝絵の番号（qFoe1 と qFoe2 の、左上から 0〜5）。w・h＝あたりの大きさ。hp＝たおすのに必要な雪玉の数 */
  const V = () => K.r.v || 380;
  const FOE = {
    zombie: {
      art: ["qFoe1", 0],
      w: 26,
      h: 88,
      hp: 1,
      pt: 200,
      c: "#8fb6a4",
      move(o, dt) {
        // 雪の中から、もこっと出てくる
        o.up = clamp((o.up ?? 0) + dt * 2.6, 0, 1);
        if (o.up >= 1) o.x -= 55 * dt;
        o.sink = (1 - o.up) * 96;
        if (o.t < 0.5 && Math.random() < dt * 40) K.puff(o.x, ground(o.x), 2, 170);
        o.rot = Math.sin(o.t * 6) * 0.07;
      },
    },
    ski: {
      art: ["qFoe1", 1],
      w: 34,
      h: 84,
      hp: 1,
      pt: 250,
      c: "#eef4fa",
      move(o, dt) {
        o.x -= 210 * dt;
        o.rot = Math.atan(slope(o.x));
      },
    },
    hop: {
      art: ["qFoe1", 2],
      w: 26,
      h: 96,
      hp: 1,
      pt: 250,
      c: "#c77f5c",
      move(o, dt) {
        // ぴょん、ぴょん
        o.vy = (o.vy ?? 0) + 1500 * dt;
        o.h0 = Math.max(0, o.h0 - o.vy * dt);
        o.x -= 40 * dt;
        if (o.h0 <= 0 && o.vy > 0) {
          o.wait = (o.wait ?? 0.2) - dt;
          o.vy = 0;
          if (o.wait <= 0) {
            o.vy = -720;
            o.wait = 0.32;
            K.puff(o.x, ground(o.x), 5, 120);
          }
        }
      },
    },
    throw: {
      art: ["qFoe1", 3],
      w: 28,
      h: 92,
      hp: 2,
      pt: 300,
      c: "#e8c9a0",
      move(o, dt) {
        o.cd = (o.cd ?? 0.55) - dt;
        if (o.cd < 0 && o.x - K.r.x > 150) {
          o.cd = 1.15;
          lob(o.x - 10, foot(o) - 100, 0.95);
        }
        o.rot = o.cd > 0.9 ? -0.2 : 0;
      },
    },
    bat: {
      fly: 1,
      art: ["qFoe1", 4],
      size: 1.7,
      w: 28,
      h: 44,
      hp: 1,
      pt: 200,
      c: "#6a5a9e",
      move(o, dt) {
        o.x -= 120 * dt;
        o.h0 = o.base + Math.sin(o.t * 4.2 + o.seed) * 42;
        o.sq = Math.sin(o.t * 22) * 0.16;
      },
    },
    lamp: {
      fly: 1,
      art: ["qFoe1", 5],
      w: 26,
      h: 74,
      hp: 1,
      pt: 250,
      c: "#ff6b4a",
      glow: "255,150,90",
      move(o, dt) {
        o.h0 = o.base + Math.sin(o.t * 2.4) * 66;
        o.x -= 30 * dt;
        o.rot = Math.sin(o.t * 3) * 0.12;
      },
    },
    mummy: {
      art: ["qFoe2", 0],
      w: 40,
      h: 74,
      hp: 2,
      pt: 350,
      c: "#e9dfc6",
      move(o, dt) {
        o.x -= 300 * dt;
        o.rot = Math.atan(slope(o.x));
        if (Math.random() < dt * 30) K.puff(o.x + 30, ground(o.x + 30), 1, 120);
      },
    },
    wolf: {
      art: ["qFoe2", 1],
      w: 34,
      h: 78,
      hp: 2,
      pt: 350,
      c: "#8b93a8",
      move(o, dt) {
        const d = o.x - K.r.x;
        o.x -= (o.leap ? 330 : 150) * dt;
        if (!o.leap && d < 330) {
          o.leap = 1;
          o.vy = -640;
        }
        if (o.leap) {
          o.vy += 1300 * dt;
          o.h0 = Math.max(0, o.h0 - o.vy * dt);
          o.rot = clamp(o.vy / 1800, -0.4, 0.4) * -1;
        }
      },
    },
    kappa: {
      art: ["qFoe2", 3],
      w: 32,
      h: 78,
      hp: 2,
      pt: 300,
      c: "#6fc28d",
      move(o, dt) {
        // 近づくと、くるくる回って、すべってくる
        const d = o.x - K.r.x;
        if (d < 420) o.spin = 1;
        o.x -= (o.spin ? 260 : 20) * dt;
        o.rot = o.spin ? o.t * -9 : Math.sin(o.t * 30) * 0.03;
      },
    },
    ghost: {
      fly: 1,
      art: ["qFoe2", 4],
      size: 1.05,
      w: 28,
      h: 78,
      hp: 1,
      pt: 300,
      c: "#ffffff",
      move(o, dt) {
        // 消えたり、出たり。消えているあいだは、あたらない
        o.a = clamp(0.5 + Math.sin(o.t * 3 + o.seed) * 1.1, 0.12, 0.96);
        o.off = o.a < 0.42;
        o.x -= 70 * dt;
        o.h0 = o.base + Math.sin(o.t * 2) * 34;
      },
    },
    oni: {
      art: ["qFoe2", 5],
      w: 30,
      h: 92,
      hp: 3,
      pt: 450,
      c: "#e0533d",
      move(o, dt) {
        o.cd = (o.cd ?? 0.7) - dt;
        if (o.cd < 0 && o.x - K.r.x > 180) {
          o.cd = 1.5;
          spear(o.x - 20, foot(o) - (o.n = (o.n ?? 0) + 1) * 0 - (o.n % 2 ? 42 : 120));
        }
      },
    },
  };

  Object.assign(FOE, {
    // 空
    cloud: {
      art: ["qFoe3", 0],
      fly: 1,
      w: 44,
      h: 78,
      hp: 2,
      pt: 350,
      c: "#4a4a5e",
      move(o, dt) {
        o.h0 = o.base + Math.sin(o.t * 2) * 12;
        if (!o.shot && o.x - K.r.x < V() * 1.35 && !K.isHole(o.x)) {
          o.shot = 1;
          bad.push({ k: "bolt", x: o.x, y: ground(o.x), vx: 0, vy: 0, r: 26, t: 0, wait: 0.85, floor: 1 });
        }
      },
    },
    teru: {
      art: ["qFoe3", 1],
      fly: 1,
      w: 26,
      h: 74,
      hp: 1,
      pt: 250,
      c: "#ffffff",
      move(o, dt) {
        o.h0 = Math.max(6, o.base + Math.sin(o.t * 2.2 + o.seed) * 62);
        o.x -= 40 * dt;
        o.rot = Math.sin(o.t * 2.2) * 0.2;
      },
    },
    wind: {
      art: ["qFoe3", 2],
      w: 30,
      h: 92,
      hp: 3,
      pt: 450,
      c: "#5da25a",
      move(o, dt) {
        o.cd = (o.cd ?? 0.6) - dt;
        if (o.cd < 0 && o.x - K.r.x > 190) {
          o.cd = 1.5;
          bad.push({ k: "gale", x: o.x - 40, y: 0, vx: V() - 330, r: 30, t: 0, floor: 1 });
          K.snd.play("throw");
        }
        o.rot = o.cd > 1.25 ? -0.16 : 0;
      },
    },
    frog: {
      art: ["qFoe3", 3],
      fly: 1,
      w: 40,
      h: 58,
      hp: 1,
      pt: 300,
      c: "#7fc94a",
      move(o, dt) {
        o.x -= 170 * dt;
        o.h0 = Math.max(14, o.base - o.t * 48) + Math.sin(o.t * 3) * 10;
        o.rot = Math.sin(o.t * 3 + 1) * 0.1;
      },
    },
    // 雪山の新入り
    yeti: {
      art: ["qFoe5", 0],
      w: 58,
      h: 84,
      hp: 3,
      pt: 400,
      c: "#f2f6fb",
      move(o, dt) {
        // 雪玉を押してくる
        o.x -= 120 * dt;
        o.rot = Math.atan(slope(o.x)) + Math.sin(o.t * 9) * 0.03;
        if (Math.random() < dt * 14) K.puff(o.x - 40, ground(o.x - 40), 1, 100);
      },
    },
    dragon: {
      art: ["qFoe5", 1],
      fly: 1,
      size: 1.35,
      w: 42,
      h: 64,
      hp: 2,
      pt: 400,
      c: "#2aa7a5",
      move(o, dt) {
        o.x -= 70 * dt;
        o.h0 = o.base + Math.sin(o.t * 2.4) * 40;
        o.sq = Math.sin(o.t * 13) * 0.07;
        o.cd = (o.cd ?? 0.9) - dt;
        if (o.cd < 0 && !o.shot && o.x - K.r.x > 230) {
          // 氷の息を、1回だけ
          o.shot = 1;
          bad.push({ k: "flake", x: o.x - 40, y: foot(o) - 40, vx: V() - 300, vy: V() * 0.2 + 26, g: 0, r: 14, t: 0 });
          K.snd.play("throw");
        }
      },
    },
    knight: {
      art: ["qFoe5", 2],
      shield: 1, // ふつうの雪玉は、たてではね返す
      w: 34,
      h: 92,
      hp: 2,
      pt: 500,
      c: "#8fc4ec",
      move(o, dt) {
        o.x -= 70 * dt;
        o.rot = Math.sin(o.t * 7) * 0.05;
        o.guard = Math.max(0, (o.guard || 0) - dt);
      },
    },
    mole: {
      art: ["qFoe5", 3],
      size: 1.3,
      w: 30,
      h: 46,
      hp: 1,
      pt: 250,
      c: "#a97b56",
      move(o, dt) {
        // 雪の中から、ひょこっと顔を出す
        const near = o.x - K.r.x < V() * 1.5;
        o.up = clamp((o.up ?? 0) + (near ? dt * 4 : 0), 0, 1);
        o.off = o.up < 0.5;
        o.sink = (1 - o.up) * 58;
        if (near && o.up < 1) K.puff(o.x, ground(o.x), 1, 150);
        o.rot = Math.atan(slope(o.x));
      },
    },
    witch: {
      art: ["qFoe5", 4],
      fly: 1,
      size: 1.3,
      w: 42,
      h: 84,
      hp: 2,
      pt: 450,
      c: "#2c4aa8",
      move(o, dt) {
        o.h0 = o.base + Math.sin(o.t * 2) * 34;
        o.rot = Math.sin(o.t * 2 + 1) * 0.08;
        o.x += (o.x - K.r.x < 390 ? V() * 0.5 : 0) * dt;
        o.cd = (o.cd ?? 0.9) - dt;
        if (o.cd < 0 && o.x - K.r.x > 200 && (o.n = (o.n || 0) + 1) < 3) {
          o.cd = 1.6;
          lob(o.x - 20, foot(o) - 30, 1);
        }
      },
    },
    lump: {
      art: ["qFoe5", 5],
      size: 1.15,
      w: 54,
      h: 104,
      hp: 5,
      pt: 700,
      c: "#9ed3f5",
      move(o, dt) {
        // どっしり。ゆっくり
        o.x -= 26 * dt;
        o.sq = Math.sin(o.t * 4) * 0.03;
        o.rot = Math.sin(o.t * 2) * 0.03;
      },
    },
    // 江戸：ころがってくる大だるま
    daruma: {
      art: ["qDaruma", 0],
      w: 38,
      h: 76,
      hp: 3,
      pt: 350,
      c: "#d8392f",
      move(o, dt) {
        o.x -= 235 * dt;
        o.rot = -o.t * 6;
        if (Math.random() < dt * 22) K.puff(o.x + 34, ground(o.x + 34), 1, 120);
      },
    },
    // AIの街
    cam: {
      art: ["qFoe3", 4],
      fly: 1,
      w: 34,
      h: 66,
      hp: 2,
      pt: 350,
      c: "#e9edf2",
      move(o, dt) {
        o.h0 = o.base + Math.sin(o.t * 2.6) * 26;
        o.x += (o.x - K.r.x < 380 ? V() * 0.45 : 0) * dt;
        o.cd = (o.cd ?? 1) - dt;
        if (o.cd < 0 && o.x - K.r.x > 200 && (o.n = (o.n || 0) + 1) < 4) {
          o.cd = 1.7;
          bad.push({ k: "beam", x: o.x - 30, y: ground(o.x) - 44, vx: V() - 340, vy: V() * 0.2, g: 0, r: 12, t: 0 });
          K.snd.play("throw");
        }
        o.sq = Math.sin(o.t * 24) * 0.04;
      },
    },
    robo: {
      art: ["qFoe3", 5],
      size: 1.3,
      w: 40,
      h: 44,
      hp: 2,
      pt: 250,
      c: "#e9edf2",
      move(o, dt) {
        o.x -= 230 * dt;
        o.rot = Math.atan(slope(o.x));
      },
    },
    tv: {
      art: ["qFoe4", 0],
      w: 34,
      h: 88,
      hp: 2,
      pt: 300,
      c: "#efe6cf",
      move(o, dt) {
        o.x -= 85 * dt;
        o.h0 = Math.abs(Math.sin(o.t * 7)) * 7;
        o.rot = Math.sin(o.t * 7) * 0.08;
      },
    },
    plug: {
      art: ["qFoe4", 1],
      size: 1.35,
      w: 40,
      h: 56,
      hp: 1,
      pt: 300,
      c: "#3a3a4c",
      move(o, dt) {
        const d = o.x - K.r.x;
        o.x -= (o.leap ? 300 : 110) * dt;
        if (!o.leap && d < 320) {
          o.leap = 1;
          o.vy = -600;
        }
        if (o.leap) {
          o.vy += 1300 * dt;
          o.h0 = Math.max(0, o.h0 - o.vy * dt);
        } else o.sq = Math.sin(o.t * 12) * 0.07;
      },
    },
    // 宇宙
    octo: {
      art: ["qFoe4", 2],
      fly: 1,
      w: 34,
      h: 80,
      hp: 1,
      pt: 300,
      c: "#5bb8ef",
      move(o, dt) {
        const u = Math.sin(o.t * 2.4 + o.seed);
        o.h0 = Math.max(8, o.base + u * 60);
        o.sq = Math.cos(o.t * 2.4 + o.seed) * -0.1;
        o.x -= 50 * dt;
      },
    },
    ufo: {
      art: ["qFoe4", 3],
      fly: 1,
      size: 1.3,
      w: 46,
      h: 64,
      hp: 2,
      pt: 400,
      c: "#c9cedb",
      move(o, dt) {
        o.h0 = o.base + Math.sin(o.t * 2.8) * 18;
        o.x += (o.x - K.r.x < 340 ? V() * 0.5 : 0) * dt;
        o.cd = (o.cd ?? 0.8) - dt;
        if (o.cd < 0 && o.x - K.r.x > 220 && (o.n = (o.n || 0) + 1) < 2) {
          o.cd = 1.4;
          lob(o.x, foot(o) - 20, 0.95);
        }
      },
    },
    meteor: {
      art: ["qFoe4", 4],
      fly: 1,
      size: 1.25,
      w: 34,
      h: 62,
      hp: 2,
      pt: 350,
      c: "#55586e",
      glow: "255,150,60",
      move(o, dt) {
        // 落ちる場所のしるしが出て、2秒くらいで落ちる。落ちたあとは、その場に残る
        o.rot = -0.42;
        if (o.h0 > 0) {
          if (o.fall || o.x - K.r.x < V() * 2.1) o.fall = 1;
          else return;
          o.h0 -= (o.base / 1.45) * dt;
          if (o.h0 <= 0) {
            o.h0 = 0;
            K.puff(o.x, ground(o.x), 20, 340);
            K.snd.play("smash");
          }
        }
      },
    },
    pen: {
      art: ["qFoe4", 5],
      w: 30,
      h: 88,
      hp: 1,
      pt: 350,
      c: "#e9edf2",
      move(o, dt) {
        // 走って、ときどきジェットで跳ぶ
        o.vy = (o.vy ?? 0) + 900 * dt;
        o.h0 = Math.max(0, o.h0 - o.vy * dt);
        o.x -= 120 * dt;
        if (o.h0 <= 0 && o.vy > 0) {
          o.vy = 0;
          o.wait = (o.wait ?? 0.3) - dt;
          if (o.wait <= 0) {
            o.vy = -400;
            o.wait = 0.7;
            K.puff(o.x, ground(o.x), 8, 160);
          }
        }
        o.rot = Math.sin(o.t * 12) * 0.05;
      },
    },
  });

  /* ── ボス ── */
  const BOSS = {
    king: {
      name: L("樹氷の王さま", "The Frost King", "樹冰之王"),
      art: "qKing",
      size: 1.22,
      w: 74,
      h: 220,
      hp: 19,
      c: "#d7ecfb",
      set: ["lob", "wave", "lob", "wave2"],
      more: "lob3", // 体力が半分になると、ふえる攻撃
      tip: L("着地したあと、止まってる。今！", "He freezes after he lands. Now!", "他落地後會停住。就是現在！"),
      high: 0,
    },
    patch: {
      name: L("つぎはぎの大男", "The Patchwork Giant", "縫補巨人"),
      art: ["qFoe2", 2],
      size: 1.3,
      w: 70,
      h: 190,
      hp: 26,
      c: "#9bb08d",
      set: ["roll", "lob", "roll2", "wave"],
      more: "lob", // 体力が半分になると、ふえる攻撃
      tip: L("ころがる氷、急降下でくだいて。", "Dive onto the rolling ice.", "用急降撞碎滾過來的冰。"),
      high: 0,
    },
    yuki: {
      name: L("雪女", "The Snow Woman", "雪女"),
      art: "qYuki",
      w: 52,
      h: 190,
      hp: 28,
      c: "#bfe4ff",
      set: ["spears", "orb", "breath", "orb"],
      more: "rain", // 体力が半分になると、ふえる攻撃
      tip: L("青い氷、雪玉で打ち返せるよ。", "Hit the blue ice back with a snowball.", "藍色的冰，可以用雪球打回去。"),
      high: 46,
    },
    count: {
      name: L("ドラキュラ伯爵", "Count Dracula", "德古拉伯爵"),
      art: "qCount",
      w: 58,
      h: 200,
      hp: 28,
      c: "#4a3a5e",
      set: ["bats", "swoop", "spears", "swoop"],
      more: "rain", // 体力が半分になると、ふえる攻撃
      tip: L("低く来たら、上からふんで。", "When he flies low, stomp him.", "他低飛過來時，從上面踩他。"),
      high: 30,
    },
    thunder: {
      name: L("雷さま", "The Thunder God", "雷神"),
      art: "qThunder",
      size: 1.36,
      w: 66,
      h: 200,
      hp: 32,
      c: "#8f86c9",
      set: ["bolts", "sneeze", "bolts3", "lob"],
      more: "wave2", // 体力が半分になると、ふえる攻撃
      tip: L("太鼓が光ってる間が、チャンス。", "Strike while the drums glow.", "太鼓發光時就是機會。"),
      high: 26,
    },
    ai: {
      name: L("さみしいAI", "The Lonely AI", "寂寞的AI"),
      art: "qAi",
      size: 1.3,
      w: 64,
      h: 196,
      hp: 30,
      c: "#efe9e2",
      set: ["beams", "cams", "roll2", "beams"],
      more: "rain", // 体力が半分になると、ふえる攻撃
      tip: L("先に、バリアを4枚こわして。", "Break the four shields first.", "先打破4片護盾。"),
      high: 0,
    },
    moon: {
      name: L("月の王さま", "The Moon King", "月之王"),
      art: "qMoon",
      size: 1.36,
      w: 72,
      h: 210,
      hp: 32,
      c: "#ffffff",
      set: ["mochi", "wave", "meteors", "mochi"],
      more: "roll2", // 体力が半分になると、ふえる攻撃
      tip: L("落ちたおもち、上からふんで。", "Stomp the mochi on the ground.", "從上面踩掉在地上的麻糬。"),
      high: 0,
    },
  };

  /* ============================================================
     遊んでいるときの中身
     ============================================================ */
  let S = null; // いまのステージ
  let foes = [];
  let shots = []; // やつもりんの雪玉
  let bad = []; // 敵の弾
  let gifts = []; // 雪玉の強化
  let boss = null;
  let gun = null;
  let arena = 0;
  let beat = 0;
  let fromBoss = false;
  let half = false; // 真ん中より先まで来た
  let won = false; // ボスをたおした
  let shown = {};
  let dark = 0; // まっくらの濃さ
  let trickT = 0; // 次のつらら・雷まで
  let told = false;
  let cur = 0; // いまの景色（S.scenes の番号）
  const SC = () => S.scenes[Math.min(cur, S.scenes.length - 1)];
  const G = (i) => 1500 * (S.scenes[Math.min(i, S.scenes.length - 1)].grav || 1);
  const from = (i) => (i ? K.C.zones[i].x : 900); // 景色の始まりの場所
  const until = (i) => (i + 1 < S.scenes.length ? K.C.zones[i + 1].x : arena);
  let hint = {};
  const PERIOD = 4000; // ボスの場所は、この長さでくり返す
  const night = document.createElement("canvas");
  const foot = (o) => ground(o.x) - (o.h0 || 0) + (o.sink || 0) + (o.pit || 0);

  const lob = (x, y, T = 1, size = 17) => {
    // T秒後に、やつもりんのいる所へ落ちる
    const tx = K.r.x + V() * T * 0.98 + rnd(-30, 50);
    const ty = ground(tx) - 30;
    const G = 900;
    bad.push({ k: "ball", x, y, vx: (tx - x) / T, vy: (ty - y) / T - 0.5 * G * T, g: G, r: size, t: 0 });
  };
  const spear = (x, y, rel = 330) => bad.push({ k: "spear", x, y, vx: V() - rel, vy: V() * 0.2, g: 0, r: 13, t: 0 });
  const wave = (x) => bad.push({ k: "wave", x, y: 0, vx: V() - 330, r: 26, t: 0, floor: 1 });
  const roll = (x) => bad.push({ k: "block", x, y: 0, vx: V() - 350, r: 30, t: 0, floor: 1, hp: 2 });
  const drop = (d, wait) => bad.push({ k: "icicle", d, wait, x: K.r.x + d, y: 0, vx: 0, vy: 0, r: 15, t: 0 });
  const wait = (f, s) => boss.todo.push([s, f]);

  // ボスの攻撃。戻り値＝次の攻撃までの秒数
  const ATTACK = {
    lob: (b) => (lob(b.x - 40, b.y - b.d.h * 0.8), wait(() => lob(b.x - 40, b.y - b.d.h * 0.8), 0.6), 2),
    lob3: (b) => {
      for (let i = 0; i < 3; i++) wait(() => lob(b.x - 40, b.y - b.d.h * 0.8, 0.85 + i * 0.12), i * 0.42);
      return 2.5;
    },
    wave: (b) => (stomp(b), 1.9),
    wave2: (b) => (stomp(b), wait(() => stomp(b), 1), 2.9),
    roll: (b) => (roll(b.x - 60), 1.9),
    roll2: (b) => (roll(b.x - 60), wait(() => roll(b.x - 60), 0.95), 2.8),
    spears: (b) => {
      // 低い・高い・低い
      [42, 128, 42].forEach((h, i) => wait(() => spear(b.x - 50, ground(b.x) - h), i * 0.72));
      return 3;
    },
    breath: (b) => {
      for (let i = 0; i < 5; i++)
        wait(() => bad.push({ k: "flake", x: b.x - 40, y: b.y - b.d.h * 0.62, vx: V() - 340, vy: V() * 0.2 + (i - 2) * 46, g: 0, r: 13, t: 0 }), i * 0.13);
      return 2.4;
    },
    rain: () => {
      for (let i = 0; i < 5; i++) drop(rnd(-60, 330), 0.7 + i * 0.34);
      return 3.2;
    },
    bats: (b) => {
      [60, 140, 90].forEach((h, i) => wait(() => add("bat", b.x - 30, h), i * 0.4));
      return 3;
    },
    swoop: (b) => ((b.swoop = 0.001), 2.8),
    orb: (b) => {
      // 青く光る大きな氷。雪玉で打ち返せる
      bad.push({ k: "orb", x: b.x - 60, y: ground(b.x) - 62, vx: V() - 265, vy: V() * 0.2, g: 0, r: 30, t: 0 });
      K.snd.play("throw");
      return 2.7;
    },
    sneeze: (b) => {
      for (let i = 0; i < 2; i++)
        wait(() => {
          bad.push({ k: "gale", x: b.x - 60, y: 0, vx: V() - 340, r: 30, t: 0, floor: 1 });
          K.snd.play("wind");
        }, i * 1.1);
      return 3;
    },
    bolts: (b) => (zap(1.5), wait(() => (b.glow = 2.6), 0.9), 3),
    bolts3: (b) => {
      wait(() => (b.glow = 2.6), 2.9);
      for (let i = 0; i < 3; i++) zap(1.4 + i * 1.15, 0.8 + i * 0.95);
      return 5.6;
    },
    beams: (b) => {
      [44, 132, 44].forEach((h, i) =>
        wait(() => bad.push({ k: "beam", x: b.x - 50, y: ground(b.x) - h, vx: V() - 330, vy: V() * 0.2, g: 0, r: 12, t: 0 }), i * 0.72),
      );
      return 3;
    },
    cams: (b) => (wait(() => add("cam", b.x - 20, 150), 0.1), 2.6),
    mochi: (b) => {
      for (let i = 0; i < 2; i++)
        wait(() => {
          lob(b.x - 60, b.y - b.d.h * 0.8, 1.25, 25);
          const m = bad[bad.length - 1];
          m.k = "mochi";
          m.vx += (V() * 0.6) / 1.25; // 少し先に落ちる
        }, i * 1.3);
      return 3.4;
    },
    meteors: () => {
      for (let i = 0; i < 2; i++) wait(() => add("meteor", K.r.x + V() * 2.1, 330), i * 1.2);
      return 3.8;
    },
  };
  // 少し先に、雷を落とす
  const zap = (ahead, wait0 = 0.85) => bad.push({ k: "bolt", x: K.r.x + V() * ahead, y: 0, vx: 0, vy: 0, r: 28, t: 0, wait: wait0, floor: 1 });
  function stomp(b) {
    b.hop = 0.001;
    wait(() => {
      wave(b.x - 70);
      K.puff(b.x, ground(b.x), 24, 330);
      K.cam.shake = 13; // ボスが着地したとき
      K.snd.play("stomp");
      if (b.d === BOSS.king) b.stun = 1.5; // 王さまは、しばらく動けない
    }, 0.45);
  }

  const add = (kind, x, h = 0) => {
    const d = FOE[kind];
    foes.push({ kind, d, x, h0: h, base: h, hp: d.hp, t: 0, seed: rnd(0, 6), rot: 0 });
  };

  // ボスに当てる。weak＝弱点をついた
  function hitBoss(n, x, y, weak) {
    const b = boss;
    if (!b || b.hp <= 0) return;
    b.hp -= n;
    b.flash = 1;
    K.gain(weak ? 500 : 100, null);
    K.puff(x, y, weak ? 26 : 10, weak ? 420 : 240);
    if (weak) {
      K.burst(x, y, "#ffe27a", 22);
      K.stop = 0.06;
      K.snd.play("smash");
      if (b.t - (b.popT || -9) > 0.7) {
        b.popT = b.t;
        K.pop(W.weak, b.x, b.y - b.d.h - 24, 1);
      }
      b.used = 1;
    }
    K.snd.play("star", 1 + (b.hits = (b.hits || 0) + 1));
    if (b.hp <= 0) down();
  }
  /* 雪玉を投げる。6発までで、滑っているともどる。長おししてはなすと、大玉（3発ぶん） */
  const AMMO = 6;
  const full = () => (K.wear === "check" ? 8 : AMMO); // チェックのウェアは8発
  const free = () => gun.big > 0 || gun.three > 0; // 強化中は、へらない
  function fire(big) {
    if (K.mode !== "run" || (gun.cd > 0 && !big)) return;
    if (!free()) {
      if (gun.ammo < 1 || (big && gun.ammo < 2)) {
        if (big) return;
        gun.cd = 0.3;
        gun.dry = 0.4;
        K.snd.play("dry");
        if (!gun.told) {
          gun.told = 1;
          K.say(W.empty);
        }
        return;
      }
      gun.ammo -= big ? 2 : 1;
    }
    const r = K.r;
    memory.dash.tossed = 1;
    gun.cd = 0.24;
    gun.pose = 0.24;
    const y = r.y - 58;
    const hot = K.wear === "fire";
    const one = (vy, pow = 1, size = 11) =>
      shots.push({
        hot,
        x: r.x + 26,
        y,
        vx: Math.max(r.on ? r.v : r.vx, 300) + 640,
        vy: vy + (r.on ? r.v * slope(r.x) * 0.95 : r.vy * 0.25),
        r: size,
        pow,
        t: 0,
        hit: new Set(),
      });
    if (big || gun.big > 0) one(-40, 4, 24);
    else if (gun.three > 0) (one(-150), one(-20), one(110));
    else one(-20);
    K.snd.play(big ? "spring" : "throw");
  }
  function throwBack(b) {
    b.back = 1;
    b.dead = 0;
    b.floor = 0;
    b.g = 0;
    b.vx = V() + 640;
    b.vy = ((boss ? boss.y - boss.d.h * 0.5 : b.y) - b.y) / 0.7 + V() * 0.2;
    K.pop(W.back, b.x, b.y - 60, 1);
    K.burst(b.x, b.y, "#bfe9ff", 18);
    K.snd.play("pita", 3);
  }
  const reload = (n) => (gun.ammo = Math.min(full(), gun.ammo + n));
  const letGo = () => {
    if (gun.hold && gun.ht > 0.5) fire(true);
    gun.hold = 0;
    gun.ht = 0;
  };

  // 必殺技のゲージ：敵をたおす（半分）か、8のメダルを取る（1つ）と、たまる
  function charge(n) {
    const old = gun.sp;
    gun.sp = Math.min(8, gun.sp + n);
    K.r.tok = Math.floor(gun.sp);
    K.gauge();
    if (n >= 1) {
      K.snd.play("token", K.r.tok);
      reload(2);
    }
    if (gun.sp >= 8 && old < 8) {
      K.call(matchMedia("(hover: hover) and (pointer: fine)").matches ? W.spHow : W.spTap, "", "gold");
      K.snd.play("item");
    }
  }
  function special() {
    if (gun.sp < 8 || K.mode !== "run" || gun.use > 0) return;
    gun.sp = K.r.tok = 0;
    K.gauge();
    gun.use = 1.5;
    K.r.inv = Math.max(K.r.inv, 2.6);
    K.ts = 0.05;
    const e = $("qCut");
    e.hidden = false;
    e.classList.remove("go");
    void e.offsetWidth;
    e.classList.add("go");
    K.snd.play("fever");
    K.buzz(120);
    setTimeout(() => (e.hidden = true), 1300);
    setTimeout(() => {
      if (K.mode !== "run" || K.quest !== quest) return;
      K.ts = 0.6;
      K.flash("#ffffff", 0.8);
      K.cam.shake = 22;
      K.snd.play("boom");
      for (const o of foes) if (!o.dead) kill(o);
      for (const b of bad) {
        b.dead = 1;
        K.puff(b.x, b.y, 8, 260);
      }
      const { VW } = K.size;
      for (let i = 0; i < 9; i++) K.puff(K.r.x + i * VW * 0.09, ground(K.r.x + i * VW * 0.09), 9, 620);
      for (const o of K.near) if ((o.t === "monster" || o.t === "snowman") && !o.gone) K.smash(o, "");
      if (boss && boss.hp > 0) {
        boss.hp -= 10;
        boss.flash = 1;
        K.gain(1000, null);
        if (boss.hp <= 0) down();
      }
      gun.sp = K.r.tok = 0;
      K.gauge();
    }, 1050);
  }

  function harm() {
    if (K.r.inv > 0 || K.safe()) return;
    K.hurt(null);
  }
  function kill(o, how) {
    o.dead = 1;
    beat++;
    charge(0.5);
    K.chain();
    K.gain(o.d.pt, null, o.x, foot(o) - o.d.h);
    K.pop("+" + num(o.d.pt), o.x, foot(o) - o.d.h - 20, how === "stomp");
    K.puff(o.x, foot(o) - o.d.h / 2, 18, 300);
    K.burst(o.x, foot(o) - o.d.h / 2, "#e6ff7c", 12);
    K.snd.play(how === "stomp" ? "stomp" : "smash");
    if (how) reload(1);
    K.stop = 0.035;
    // ときどき、雪玉の強化を落とす
    if (!boss && beat % 5 === 0) gifts.push({ k: beat % 10 ? (K.r.hp < 3 ? "heart" : "three") : K.r.hp < 2 ? "heart" : "big", x: o.x, y: foot(o) - 60, t: 0 });
  }

  /* ── しかけ ── */
  function trick(dt, playing) {
    const { r } = K;
    const kind = SC().trick;
    const u = (r.x - from(cur)) / (until(cur) - from(cur));
    const on = playing && !boss && !won;
    const want = kind === "dark" && on && ((u > 0.18 && u < 0.52) || (u > 0.66 && u < 0.9)) ? 1 : 0;
    dark = clamp(dark + (want ? dt : -dt) * 1.1, 0, 1);
    const go = on && u > 0.12 && u < 0.93 && (kind === "drip" || kind === "bolt");
    if ((want || go) && !told) {
      told = true;
      K.say(W[kind]);
    }
    if (!go || (trickT -= dt) > 0) return;
    // どちらも、少し先の決まった場所に落ちて、しばらく残る。跳びこえるか、雪玉でこわす
    const ice = kind === "drip";
    const x = r.x + V() * (ice ? 1.75 : 1.4);
    const busy =
      K.near.some((o) => Math.abs(o.x - x) < 190 && !["star", "token", "foe", "item", "wind"].includes(o.t)) || foes.some((o) => o.x > x - 60 && o.x < x + 330);
    if (busy || K.isHole(x) || K.isHole(x + 60) || K.isHole(x - 60)) return void (trickT = 0.25);
    trickT = ice ? rnd(2.4, 4) : rnd(3.4, 5.2);
    if (ice) bad.push({ k: "stal", x, y: ground(x) - 520, vx: 0, vy: 0, r: 20, t: 0, wait: 0.7 });
    else bad.push({ k: "bolt", x, y: ground(x), vx: 0, vy: 0, r: 30, t: 0, wait: 0.85, floor: 1 });
  }

  /* ── 冒険だけの部品 ── */
  function parts(k) {
    const { P, run, X, V: v, at, ob, star, add: put } = k;
    const foeAt = (kind, x, h = 0) => ob.push({ t: "foe", kind, h, x, y: 0 });
    const coin = (t, x, y) => ob.push({ t, x, y });
    const deck = (kind, x, w, y, o = {}) => ob.push({ t: "deck", deck: 1, kind, k: 0, x, x2: x + w, y, ...o });
    return {
      // 谷をわたる足場。list = [[手前のすき間, 長さ, { up 高さ・amp 上下に動く・crumble 乗ると落ちる・ghost 近づくと出る・foe・token }]]（長さは秒）
      hop(kind, list) {
        const end = 0.4;
        const len = v() * (list.reduce((n, q) => n + q[0] + q[1], 0) + end);
        let x = P.pit(len);
        list.forEach(([gap, w, o = {}], i) => {
          x += v() * gap;
          const W0 = v() * w;
          const y = at(x + W0 * 0.4) - 4 - (o.up || 0);
          deck(kind, x, W0, y, { amp: o.amp, ph: o.ph, crumble: o.crumble, ghost: o.ghost, w: o.w, n: i });
          const lift = o.amp || 0;
          if (o.token) coin("token", x + W0 / 2, y - 58);
          else [0.25, 0.6].forEach((u) => coin("star", x + W0 * u, y - 52 - lift));
          coin("star", x - (v() * gap) / 2, y - 128);
          if (o.foe) foeAt(o.foe[0], x + W0, o.foe[1]);
          if (o.kokeshi) coin("kokeshi", x + W0 / 2, y - 215 - lift);
          x += W0;
        });
      },
      // 雪の橋。乗ると、うしろからくずれる。skip＝ない板、ahead＝目の前で落ちる板
      bridge(n, { skip = [], ahead = [], foes: list = [] } = {}) {
        const w = 62;
        const x = P.pit(n * w, 0.9, 0.85);
        for (let i = 0; i < n; i++) {
          if (skip.includes(i)) {
            if (!skip.includes(i - 1))
              [-0.1, 0.5, 1.1].forEach((u, j) => coin(j === 1 ? "token" : "star", x + (i + u * 2 + 0.5) * w, at(x + i * w) - (j === 1 ? 150 : 118)));
            continue;
          }
          deck("plank", x + i * w, w, at(x + i * w), { k: 0.2, crumble: 0.3, ahead: ahead.includes(i) ? 0.95 : 0, n: i });
          if (i % 2 && !ahead.includes(i)) coin("star", x + (i + 0.5) * w, at(x + (i + 0.5) * w) - 44);
        }
        for (const [kind, u] of list) foeAt(kind, x + n * w * u);
      },
      // 谷の上のレール。list = [[手前のすき間, 長さ, 高さの足し分, { up 上にもう1本・rock 岩の場所・foe・token }]]
      rails(list) {
        let x = P.pit(v() * (list.reduce((n, q) => n + q[0] + q[1], 0) + 0.3), 0.9, 0.9);
        for (const [gap, l, up = 0, o = {}] of list) {
          x += v() * gap;
          const len = v() * l;
          const line = (x0, n, h) => {
            const y = at(x0) - h;
            ob.push({ t: "rail", x: x0, x2: x0 + n, y, y2: y + n * 0.2, k: 0.2 });
          };
          line(x, len, 34 + up);
          for (let i = 1; i * 70 < len; i++) if (!o.rock || Math.abs(i * 70 - len * o.rock) > 60) coin("star", x + i * 70, at(x + i * 70) - 78 - up);
          if (o.up) {
            // 上のレール：点が高い
            const x0 = x + len * 0.26;
            line(x0, len * 0.7, 160 + up);
            for (let i = 1; i * 62 < len * 0.7; i++) coin(i === 3 ? "token" : "star", x0 + i * 62, at(x0 + i * 62) - 206 - up);
            if (o.kokeshi) coin("kokeshi", x0 + len * 0.45, at(x0 + len * 0.45) - 330 - up);
          }
          if (o.rock) put("rock1", x + len * o.rock, 28 + up, { low: 1 });
          if (o.foe) foeAt(o.foe[0], x + len, o.foe[1]);
          if (o.token) coin("token", x + len + 70, at(x + len) - 150);
          x += len;
        }
      },
      // ばね。pit＝すぐ先に谷を作る。数字は、谷の中のばねの数（0 なら、1回で飛びこえる）
      spring({ pit: n = -1, foes: list = [] } = {}) {
        const mid = ((2 * 930) / CONF.gravity) * 0.92; // 1回はねて進む長さ（秒）
        const pit = n < 0 ? 0 : mid * (n + 1) - 0.3;
        run(v() * 1, 0.2);
        const hopTo = (x0, y0) => {
          for (let i = 1; i < 8; i++) {
            const t = i * 0.15;
            coin(i === 4 ? "token" : "star", x0 + v() * t, y0 - 84 - 900 * t + 0.5 * CONF.gravity * t * t);
          }
        };
        const x = X() - v() * 0.14;
        put("spring", x);
        hopTo(x, at(x));
        if (!pit) return void run(v() * 1.7, 0.2);
        const x1 = P.pit(v() * pit, 0.04, 0.95, false);
        if (n)
          for (let q = x + v() * mid; q < x1 + v() * (pit - 0.5); q += v() * mid) {
            const w = v() * 0.62;
            deck("spring", q - w * 0.62, w, at(q), {});
            ob.push({ t: "spring", x: q, y: at(q) - 1, x2: q });
            hopTo(q, at(q));
          }
        for (const [kind, u, h] of list) foeAt(kind, x1 + v() * u, h);
      },
      // 上の道と下の道。list = [[始まり, 長さ, 高さの足し分]]（秒）
      branch(list, { kind = "wood", rocks = [], foes: low = [], spring = 0, prize = 0, kokeshi = 0 } = {}) {
        const a = X();
        const s = v();
        const end = Math.max(...list.map((q) => q[0] + q[1]));
        run(s * (end + 0.9), 0.2);
        k.deco.push({ t: "sign", x: a + s * 0.12, s: 1 });
        if (spring) {
          put("spring", a + s * 0.45, 0, { pow: 800 });
          [0.12, 0.24, 0.36].forEach((t) => coin("star", a + s * (0.45 + t), at(a + s * 0.45) - 80 - 780 * t + 750 * t * t));
        }
        list.forEach(([t, l, up = 0], i) => {
          const x = a + s * t;
          const y = at(x) - 158 - up;
          deck(kind, x, s * l, y, { k: 0.1, n: i });
          for (let u = 0.15; u < 1; u += 0.24) coin("star", x + s * l * u, y + s * l * u * 0.1 - 46);
          if (kokeshi && i === list.length - 1) coin("kokeshi", x + s * l * 0.5, y - 60);
          if (i === list.length - 1) prize ? put("item", x + s * l * 0.6, 0, { kind: "?", y: y - 60 }) : coin("token", x + s * l * 0.9, y - 50);
          else coin("token", x + s * (l + (list[i + 1][0] - t - l) / 2), y - 110);
        });
        for (const u of rocks) put("rock1", a + s * u);
        for (const [f, u, h] of low) foeAt(f, a + s * u, h);
      },
      // 上昇風：おしている間、うかぶ。gates = [[場所, すき間の真ん中の高さ, すき間の大きさ]]
      fly(len, gates, { foes: list = [], kokeshi } = {}) {
        const s = v();
        const x1 = P.pit(s * len, 0.9, 1, false);
        ob.push({ t: "fly", x: x1 - 50, x2: x1 + s * len + 30, y: 0 });
        const pts = [[0, 60], ...gates.map((q) => [q[0], q[1]]), [len, 120]];
        for (const [u, c, h] of gates) ob.push({ t: "gate", x: x1 + s * u, y: at(x1 + s * u) - c, h });
        for (let u = 0.35; u < len - 0.1; u += 0.2) {
          const i = pts.findLastIndex((q) => q[0] <= u);
          const [a, b] = [pts[i], pts[Math.min(i + 1, pts.length - 1)]];
          const w = b[0] > a[0] ? (u - a[0]) / (b[0] - a[0]) : 0;
          const e = w * w * (3 - 2 * w);
          const h = lerp(a[1], b[1], e) + (gates.length ? 0 : Math.sin(u * 2.6) * 60);
          coin(gates.some((q) => Math.abs(q[0] - u) < 0.1) || Math.abs(u - len / 2) < 0.1 ? "token" : "star", x1 + s * u, at(x1 + s * u) - h - 40);
        }
        for (const [f, u, h] of list) foeAt(f, x1 + s * u, h);
        if (kokeshi) coin("kokeshi", x1 + s * kokeshi[0], at(x1 + s * kokeshi[0]) - kokeshi[1] - 30);
      },
      // 回る氷のぼう。low＝跳ぶ、high＝跳ばない
      bar(kind) {
        const a = X();
        const s = v();
        run(s * 1.75, 0.2);
        const x = a + s * 0.98;
        const low = kind === "low";
        ob.push({ t: "bar", x, y: at(x) - (low ? 20 : 212), n: 3, w: (low ? -1 : 1) * 2.3, ph: k.R() * 6, low });
        for (let i = -3; i <= 3; i++) coin("star", x + i * 46, at(x + i * 46) - (low ? 178 - i * i * 7 : 42));
      },
      // 雪玉でレバーをたおすと開く門。開けられなくても、跳びこえられる
      door(h) {
        const a = X();
        const s = v();
        run(s * 2.7, 0.2);
        const x = a + s * 2.15;
        const door = put("door", x, 0, { h: 80 });
        const lx = a + s * 1.45;
        if (h > 90) deck("wood", lx - 52, 104, at(lx) - h + 34, {});
        ob.push({ t: "lever", x: lx, y: at(lx) - h + 34, door });
        for (let i = 1; i < 6; i++) coin(i === 5 ? "token" : "star", x + 20 + i * 44, at(x + 20 + i * 44) - 44);
      },
      // ハーフパイプ：くだって、のぼって、飛び出す
      pipe(big) {
        const s = v();
        const a = X();
        run(s * 0.5, 0.2);
        run(s * 0.55, 0.62 + big * 0.06);
        run(s * 0.5, 0.05);
        const x0 = X();
        run(s * 0.42, -0.5 - big * 0.05);
        const lip = X();
        const y0 = at(lip);
        ob.push({ t: "lip", x: lip, x0, y: y0, big: 0.3 + big * 0.5, snow: 1 });
        run(s * 0.34, 0.62);
        run(s * 0.62, 0.3);
        run(s * 0.7, 0.2);
        for (let q = a + s * 0.45; q < lip - 30; q += s * 0.15) coin("star", q, at(q) - 44);
        const vx = s * 0.95;
        const vy = s * 0.42 + 190 + (0.3 + big * 0.5) * 90;
        for (let i = 1; i < 8; i++) {
          const t = i * 0.12;
          const py = y0 - 46 - vy * t + 0.5 * CONF.gravity * t * t;
          if (py < at(lip + vx * t) - 30) coin(i === 4 ? "token" : "star", lip + vx * t, py);
        }
      },
      // 雪の大砲：入ると、谷の向こうまで飛ばしてくれる
      cannon() {
        const s = v();
        run(s * 1.1, 0.2);
        const x = X() - s * 0.2;
        put("cannon", x);
        const T = (2 * 780) / CONF.gravity;
        P.pit(s * 1.5 * T - s * 0.42, 0.04, 1.1, false);
        for (let i = 1; i < 10; i++) {
          const t = (i * T) / 10;
          coin(i === 5 ? "token" : "star", x + 40 + s * 1.5 * t, at(x) - 100 - 780 * t + 0.5 * CONF.gravity * t * t);
        }
      },
      // ロケット：乗ると、空へ打ち上がる。そのあいだに、次の景色へ
      rocket() {
        const s = v();
        run(s * 1.2, 0.2);
        const x = X() - s * 0.12;
        put("rocket", x);
        for (let i = 1; i < 5; i++) coin("star", x + 50 + s * i * 0.12, at(x) - 90 - i * 85);
      },
      // ころがってくる大だるま
      roll(n) {
        const a = X();
        const s = v();
        for (let i = 0; i < n; i++) foeAt("daruma", a + s * (1.1 + i * 1.05));
        run(s * (1.3 + n * 0.72), 0.2);
      },
      // 温泉たまご：必殺技が、すぐ使える。ボスの前に置く
      egg() {
        const a = X();
        run(v() * 1.5, 0.2);
        const x = a + v() * 0.9;
        coin("egg", x, at(x) - 74);
      },
      // 町で、手をふって待っているボスたち
      cheer(list) {
        const a = X();
        const s = v();
        list.forEach((key, i) => ob.push({ t: "cheer", key, x: a + s * (0.7 + i * 0.95), y: at(a), i }));
        run(s * (1.2 + list.length * 0.95), 0.2);
        for (const o of ob) if (o.t === "cheer") o.y = at(o.x);
        for (let i = 0; i < list.length * 5; i++)
          coin(i % 5 === 4 ? "token" : "star", a + s * (0.6 + i * 0.19), at(a + s * (0.6 + i * 0.19)) - 44 - Math.abs(Math.sin(i * 0.63)) * 60);
      },
      start: () => put("ballstart", X() + 60),
      stop() {
        const a = X();
        P.gap(230, true);
        put("ballend", a + v() + 60);
      },
    };
  }

  /* 部品の絵 */
  const INK = "#16304f";
  function round(x, y, w, h, rad) {
    g.beginPath();
    g.roundRect ? g.roundRect(x, y, w, h, rad) : g.rect(x, y, w, h);
  }
  // 部品の絵を、上のはしを y に合わせて描く。読めていなければ false
  function part(sheet, n, x, y, w, h) {
    const im = IMG[sheet];
    if (!im) return false;
    const [a, b, c, d] = CUT[sheet][n];
    g.drawImage(im, a, b, c, d, x, y, w, h ?? (w * d) / c);
    return true;
  }
  const DECK = {
    gondola(o, w) {
      const im = IMG[["gLime", "gTeal", "gCabin"][o.n % 3]];
      const s = w / 122;
      const y = -101 * s;
      if (im) g.drawImage(im, w / 2 - 88 * s, y, 177 * s, 256 * s);
      else {
        g.fillStyle = "#b9da4c";
        round(0, 0, w, 120, 18);
        g.fill();
      }
      g.strokeStyle = "#22384c";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(-600, y + 8 - 24);
      g.lineTo(w + 600, y + 8 + 24);
      g.globalCompositeOperation = "destination-over";
      g.stroke();
      g.globalCompositeOperation = "source-over";
      g.strokeStyle = "#ffffff";
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(8, 1);
      g.lineTo(w - 8, 1);
      g.stroke();
    },
    plank(o, w) {
      if (part("qPart1", o.ahead || o.wait > 0 || o.vy ? 1 : 0, -2, -3, w + 4, 30)) return;
      g.fillStyle = "#e6f3ff";
      g.strokeStyle = "#3d7fbd";
      g.lineWidth = 3.5;
      round(1.5, 0, w - 3, 26, 8);
      g.fill();
      g.stroke();
      g.strokeStyle = "#fff";
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(8, 3);
      g.lineTo(w - 8, 3);
      g.stroke();
      if (o.ahead || o.wait > 0) {
        g.strokeStyle = "#3d7fbd";
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(w * 0.42, 6);
        g.lineTo(w * 0.55, 13);
        g.lineTo(w * 0.44, 18);
        g.lineTo(w * 0.56, 25);
        g.stroke();
      }
    },
    cloud(o, w) {
      if (part("qPart1", 2, -10, -5, w + 20, 58)) {
        if (!o.crumble) return;
        // 乗ると落ちる雲は、うすむらさき
        g.globalAlpha *= 0.3;
        g.fillStyle = "#b45cd6";
        round(0, 2, w, 18, 9);
        g.fill();
        return;
      }
      g.fillStyle = "#ffffff";
      g.strokeStyle = o.crumble ? "#c58bd6" : "#7fa9de";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(4, 4);
      g.quadraticCurveTo(w * 0.5, -8, w - 4, 4);
      g.quadraticCurveTo(w + 26, 20, w - 8, 34);
      const n = Math.max(3, Math.round(w / 52));
      for (let i = 0; i < n; i++) {
        const a = w - 8 - ((w - 16) * i) / n;
        const b = w - 8 - ((w - 16) * (i + 1)) / n;
        g.quadraticCurveTo((a + b) / 2, 62 + (i % 2) * 10, b, 34);
      }
      g.quadraticCurveTo(-26, 20, 4, 4);
      g.fill();
      g.stroke();
      g.globalAlpha *= 0.55;
      g.fillStyle = o.crumble ? "#efd3f6" : "#cfe2fb";
      g.beginPath();
      g.ellipse(w * 0.5, 32, w * 0.4, 9, 0, 0, 7);
      g.fill();
    },
    ice(o, w) {
      const im = IMG.qPart1;
      if (im) {
        // くさりで、つり下がった氷
        const [a, b, c, d] = CUT.qPart1[3];
        const s = 0.62;
        for (let y = -118 * s - 66 * s * 2; y < -118 * s + 4; y += 66 * s)
          for (const [sx, x] of [
            [12, 8],
            [186, w - 26],
          ])
            g.drawImage(im, a + sx, b + 4, 30, 68, x, y, 30 * s, 68 * s);
        g.drawImage(im, a, b, c, d, -4, -118 * s - 2, w + 8, d * s);
        return;
      }
      const l = g.createLinearGradient(0, 0, 0, 40);
      l.addColorStop(0, "#f4fcff");
      l.addColorStop(0.4, "#a9e4ff");
      l.addColorStop(1, "#4fa9ea");
      g.fillStyle = l;
      g.strokeStyle = "#12386e";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(2, 2);
      g.lineTo(w - 2, 2);
      g.lineTo(w - 16, 28);
      g.lineTo(w * 0.66, 24);
      g.lineTo(w * 0.56, 50);
      g.lineTo(w * 0.42, 26);
      g.lineTo(w * 0.24, 38);
      g.lineTo(14, 24);
      g.closePath();
      g.lineJoin = "round";
      g.fill();
      g.stroke();
      g.strokeStyle = "#fff";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(10, 5);
      g.lineTo(w - 10, 5);
      g.stroke();
    },
    // 光の板：近づくと、固まる
    data(o, w) {
      const on = o.solid ? 1 : 0;
      g.setLineDash(on ? [] : [10, 9]);
      g.globalAlpha *= on ? 1 : 0.55 + Math.sin(K.clock * 6) * 0.2;
      g.fillStyle = on ? "#123a6e" : "#123a6e44";
      g.strokeStyle = on ? "#8ff3ff" : "#8ff3ffcc";
      g.lineWidth = 4;
      round(2, 1, w - 4, 26, 9);
      g.fill();
      g.stroke();
      g.setLineDash([]);
      if (!on) return;
      g.fillStyle = "#cefb42";
      for (let x = 16; x < w - 18; x += 22) g.fillRect(x, 11, 12, 6);
      K.glow(w / 2, 10, w * 0.7, "120,240,255", 0.28);
    },
    moon(o, w) {
      g.fillStyle = "#dfe3f4";
      g.strokeStyle = "#2b3566";
      g.lineWidth = 4;
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(3, 3);
      g.lineTo(w - 3, 3);
      g.lineTo(w - 14, 26);
      g.lineTo(w * 0.7, 36);
      g.lineTo(w * 0.5, 56);
      g.lineTo(w * 0.28, 38);
      g.lineTo(12, 26);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = "#a9b1d6";
      for (const [u, y, q] of [
        [0.25, 17, 8],
        [0.55, 24, 11],
        [0.8, 15, 6],
      ]) {
        g.beginPath();
        g.ellipse(w * u, y, q, q * 0.55, 0, 0, 7);
        g.fill();
      }
      g.strokeStyle = o.crumble ? "#ffd9a8" : "#ffffff";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(9, 5);
      g.lineTo(w - 9, 5);
      g.stroke();
    },
    // 街の屋根：下は、窓のある建物
    roof(o, w) {
      const kind = S.roof || "city";
      const C = {
        ghost: { wall: "#43356a", wall2: "#241a40", win: ["#c8ff5a", "#b98bff"], roof: "#5b4a8c" },
        city: { wall: "#33496f", wall2: "#17233f", win: ["#ffd98a", "#ffe9b8"], roof: "#26395c" },
        edo: { wall: "#efe3cb", wall2: "#b9a27c", win: ["#ffcf7a", "#ffe2a6"], roof: "#4d6186" },
      }[kind];
      const l = g.createLinearGradient(0, 20, 0, 520);
      l.addColorStop(0, C.wall);
      l.addColorStop(1, C.wall2);
      g.lineJoin = "round";
      g.lineWidth = 4.5;
      g.strokeStyle = INK;
      g.fillStyle = l;
      round(14, 18, w - 28, 900, 4);
      g.fill();
      g.stroke();
      const n = Math.max(1, Math.floor((w - 60) / 62));
      const gap = (w - 28) / n;
      for (let row = 0; row < 5; row++)
        for (let i = 0; i < n; i++) {
          const x = 14 + gap * (i + 0.5);
          const y = 66 + row * 92;
          const on = Math.sin(o.x * 0.013 + row * 2.1 + i * 3.7) > -0.35;
          g.fillStyle = on ? C.win[(i + row) % 2] : C.wall2;
          g.beginPath();
          if (kind === "ghost") {
            g.moveTo(x - 15, y + 44);
            g.lineTo(x - 15, y + 12);
            g.quadraticCurveTo(x, y - 12, x + 15, y + 12);
            g.lineTo(x + 15, y + 44);
            g.closePath();
          } else g.rect(x - 17, y, 34, 42);
          g.fill();
          g.lineWidth = 3.5;
          g.stroke();
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x, y + 43);
          if (kind === "edo") for (const q of [-9, 9]) (g.moveTo(x + q, y), g.lineTo(x + q, y + 42));
          g.stroke();
        }
      // 屋根
      const h = kind === "city" ? 20 : 40;
      g.lineWidth = 4.5;
      g.fillStyle = C.roof;
      g.beginPath();
      g.moveTo(4, 2);
      g.lineTo(w - 4, 2);
      g.lineTo(w + (kind === "city" ? 2 : 16), h);
      g.lineTo(kind === "city" ? -2 : -16, h);
      g.closePath();
      g.fill();
      g.stroke();
      if (kind !== "city") {
        g.lineWidth = 3;
        g.globalAlpha *= 0.45;
        for (let x = 18; x < w - 8; x += 22) {
          g.beginPath();
          g.moveTo(x, 12);
          g.lineTo(x + (x - w / 2) * 0.08, h - 3);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      // 雪
      g.fillStyle = "#ffffff";
      g.lineWidth = 3.5;
      g.strokeStyle = "#7fb2de";
      g.beginPath();
      g.moveTo(0, -2);
      g.lineTo(w, -2);
      g.quadraticCurveTo(w + 9, 6, w, 14);
      const m = Math.max(3, Math.round(w / 38));
      for (let i = 0; i < m; i++) g.quadraticCurveTo(w - (w * (i + 0.5)) / m, 21 + (i % 2) * 5, w - (w * (i + 1)) / m, 12);
      g.quadraticCurveTo(-9, 6, 0, -2);
      g.fill();
      g.stroke();
    },
    // 赤い太鼓橋（上は平ら）
    arch(o, w) {
      if (part("qPart4", 4, -6, -4, w + 12)) return;
      g.lineJoin = g.lineCap = "round";
      for (const [q, c] of [
        [17, INK],
        [10, "#d8392f"],
      ]) {
        g.lineWidth = q;
        g.strokeStyle = c;
        g.beginPath();
        g.moveTo(6, 12);
        g.lineTo(w - 6, 12);
        g.stroke();
        g.beginPath();
        g.moveTo(14, 54);
        g.quadraticCurveTo(w / 2, -2, w - 14, 54);
        g.stroke();
      }
      g.lineWidth = 7;
      g.strokeStyle = "#ffffff";
      g.beginPath();
      g.moveTo(8, 3);
      g.lineTo(w - 8, 3);
      g.stroke();
    },
    // 森の、木の橋
    wood(o, w) {
      g.fillStyle = "#8a5a38";
      g.strokeStyle = "#2a1b2e";
      g.lineWidth = 4;
      round(2, 3, w - 4, 24, 10);
      g.fill();
      g.stroke();
      g.strokeStyle = "#5e3a26";
      g.lineWidth = 3;
      for (let x = 36; x < w - 16; x += 44) {
        g.beginPath();
        g.moveTo(x, 9);
        g.lineTo(x, 25);
        g.stroke();
      }
      g.strokeStyle = "#ffffff";
      g.lineWidth = 8;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(8, 3);
      g.lineTo(w - 8, 3);
      g.stroke();
    },
    spring: (o, w) => DECK[SC().bg === "qSky" ? "cloud" : SC().bg === "qSpace" ? "moon" : "plank2"](o, w),
    plank2(o, w) {
      g.fillStyle = "#d3e8fb";
      g.strokeStyle = "#2f6fae";
      g.lineWidth = 4;
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(2, 2);
      g.lineTo(w - 2, 2);
      g.lineTo(w - 20, 44);
      g.lineTo(w * 0.5, 62);
      g.lineTo(20, 44);
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = "#fff";
      g.lineWidth = 9;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(9, 3);
      g.lineTo(w - 9, 3);
      g.stroke();
    },
  };
  function thing(o) {
    if (o.t === "kokeshi") {
      const y = o.y + Math.sin(K.clock * 2.6) * 6;
      const had = (q8().star[S.no] || 0) & 2; // もう見つけた物は、うすく
      K.glow(o.x, y, 66, "255,220,120", had ? 0.25 : 0.7);
      g.save();
      g.globalAlpha = had ? 0.45 : 1;
      g.translate(o.x, y);
      g.rotate(Math.sin(K.clock * 2) * 0.12);
      if (!part("qPart3", 0, -22, -36, 44, 72)) {
        g.strokeStyle = INK;
        g.lineWidth = 3.5;
        g.lineJoin = "round";
        g.fillStyle = "#f4d9a8";
        g.beginPath();
        g.moveTo(-12, -8);
        g.quadraticCurveTo(-19, 18, -14, 34);
        g.lineTo(14, 34);
        g.quadraticCurveTo(19, 18, 12, -8);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = "#d63a34";
        g.fillRect(-15, 22, 30, 5);
        g.beginPath();
        g.arc(0, 10, 6, 0, 7);
        g.fill();
        g.fillStyle = "#f8e3bb";
        g.beginPath();
        g.arc(0, -20, 18, 0, 7);
        g.fill();
        g.stroke();
        g.fillStyle = "#1d1a22";
        g.beginPath();
        g.arc(0, -23, 17, Math.PI * 1.02, Math.PI * 1.98);
        g.quadraticCurveTo(0, -20, -17, -23);
        g.fill();
        g.lineWidth = 2.2;
        for (const x of [-7, 7]) {
          g.beginPath();
          g.moveTo(x - 4, -16);
          g.quadraticCurveTo(x, -19, x + 4, -16);
          g.stroke();
        }
        g.fillStyle = "#d63a34";
        g.fillRect(-2, -10, 4, 2.5);
      }
      g.restore();
      return true;
    }
    if (o.t === "egg") {
      const y = o.y + Math.sin(K.clock * 3) * 5;
      K.glow(o.x, y, 78, "255,240,190", 0.65);
      if (part("qPart3", 1, o.x - 34, y - 30, 68)) return true;
      g.strokeStyle = INK;
      g.lineWidth = 3.5;
      g.fillStyle = "#fff6e6";
      for (const [dx, rot] of [
        [-11, -0.25],
        [11, 0.25],
      ]) {
        g.beginPath();
        g.ellipse(o.x + dx, y - 8, 13, 17, rot, 0, 7);
        g.fill();
        g.stroke();
      }
      g.fillStyle = "#c8924f";
      g.beginPath();
      g.moveTo(o.x - 32, y);
      g.lineTo(o.x + 32, y);
      g.lineTo(o.x + 23, y + 22);
      g.lineTo(o.x - 23, y + 22);
      g.closePath();
      g.fill();
      g.stroke();
      return true;
    }
    if (o.t === "cheer") {
      const d = BOSS[o.key];
      const [k, cell] = [d.art].flat();
      const im = IMG[k];
      const q = K.clock * 5 + o.i;
      g.save();
      g.translate(o.x, ground(o.x) + 4 - Math.abs(Math.sin(q)) * 14);
      g.rotate(Math.sin(q * 0.5) * 0.06);
      if (im) sprite(im, k, cell, d.h * (d.size || 1.2) * 0.72, 0);
      g.restore();
      if (!o.said && o.x - K.r.x < 330 && K.mode === "run") {
        o.said = 1;
        K.pop(o.i % 2 ? "♪" : W.home, o.x, ground(o.x) - d.h - 30, 1);
        K.burst(o.x, ground(o.x) - d.h * 0.8, "#ffe27a", 14);
      }
      return true;
    }
    if (o.t === "portal") {
      const time = o.kind === "time";
      const y = ground(o.x) - 118;
      K.glow(o.x, y, 210, time ? "255,214,110" : "150,120,255", 0.75);
      g.save();
      g.translate(o.x, y);
      if (!part("qPart4", time ? 1 : 3, -110, -140, 220)) {
        const l = g.createRadialGradient(0, 0, 10, 0, 0, 130);
        l.addColorStop(0, "#ffffff");
        l.addColorStop(0.6, time ? "#bff3ff" : "#b7a4ff");
        l.addColorStop(1, time ? "#4fb2e8" : "#5a36c8");
        g.fillStyle = l;
        g.beginPath();
        g.ellipse(0, 0, 74, 118, 0, 0, 7);
        g.fill();
        for (const [w, c] of [
          [22, INK],
          [13, time ? "#d9a441" : "#8f6bff"],
        ]) {
          g.lineWidth = w;
          g.strokeStyle = c;
          g.stroke();
        }
        g.lineWidth = 5;
        g.strokeStyle = time ? "#fff1bd" : "#d9ccff";
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 6.283 + (time ? K.clock * 0.5 : 0);
          g.beginPath();
          g.moveTo(Math.cos(a) * 84, Math.sin(a) * 128);
          g.lineTo(Math.cos(a) * 95, Math.sin(a) * 140);
          g.stroke();
        }
      }
      g.restore();
      return true;
    }
    if (o.t === "rocket") {
      const y = o.used ? o.y - 700 * (o.lift = (o.lift || 0) + 0.03) ** 2 : o.y;
      g.save();
      g.translate(o.x + 26, y + 6);
      if (o.used) K.glow(0, 20, 120, "255,170,60", 0.9);
      if (!part("qPart4", 0, -52, -170, 104)) {
        g.lineJoin = "round";
        g.lineWidth = 5;
        g.strokeStyle = INK;
        g.fillStyle = "#b9da4c";
        for (const q of [-1, 1]) {
          g.beginPath();
          g.moveTo(q * 26, -58);
          g.lineTo(q * 56, -8);
          g.lineTo(q * 26, -20);
          g.closePath();
          g.fill();
          g.stroke();
        }
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.moveTo(0, -172);
        g.quadraticCurveTo(48, -118, 34, -18);
        g.lineTo(-34, -18);
        g.quadraticCurveTo(-48, -118, 0, -172);
        g.fill();
        g.stroke();
        g.fillStyle = "#b9da4c";
        g.beginPath();
        g.moveTo(0, -172);
        g.quadraticCurveTo(22, -148, 31, -124);
        g.lineTo(-31, -124);
        g.quadraticCurveTo(-22, -148, 0, -172);
        g.fill();
        g.stroke();
        g.fillStyle = "#8fd8ff";
        g.beginPath();
        g.arc(0, -86, 16, 0, 7);
        g.fill();
        g.stroke();
      }
      if (o.used) {
        g.fillStyle = "#ff9d2e";
        g.beginPath();
        g.moveTo(-22, -14);
        g.lineTo(0, 60 + rnd(-10, 14));
        g.lineTo(22, -14);
        g.fill();
        g.fillStyle = "#fff3a0";
        g.beginPath();
        g.moveTo(-11, -14);
        g.lineTo(0, 30 + rnd(-6, 8));
        g.lineTo(11, -14);
        g.fill();
      }
      g.restore();
      return true;
    }
    if (o.t === "deck") {
      g.save();
      g.translate(o.x + (o.wait > 0 && !o.vy ? rnd(-1.6, 1.6) : 0), o.y);
      g.rotate(Math.atan(o.k));
      DECK[o.kind](o, o.x2 - o.x);
      g.restore();
      return true;
    }
    if (o.t === "spring") {
      // ばね雪だるま：ふまれると、つぶれて、のびる
      if (IMG.qPart1) {
        const hit = o.sq > 0.72;
        const u = o.sq ? Math.sin(o.sq * 16) * o.sq * 0.22 : Math.sin(K.clock * 3 + o.x) * 0.02;
        const [, , c, d] = CUT.qPart1[hit ? 5 : 4];
        const k = 0.46;
        g.save();
        g.translate(o.x, o.y + 6);
        g.rotate(Math.atan(slope(o.x)) * 0.5);
        g.scale(1 - u * 0.5, 1 + u);
        part("qPart1", hit ? 5 : 4, (-c * k) / 2 - 4, -d * k, c * k, d * k);
        g.restore();
        return true;
      }
      const q = o.sq ? Math.sin(o.sq * 14) * o.sq * 0.5 : Math.sin(K.clock * 3 + o.x) * 0.03;
      g.save();
      g.translate(o.x, o.y + 6);
      g.rotate(Math.atan(slope(o.x)) * 0.6);
      g.lineJoin = g.lineCap = "round";
      // ばね
      const top = -26 * (1 + q);
      g.strokeStyle = INK;
      for (const [w, c] of [
        [10, INK],
        [5, "#cefb42"],
      ]) {
        g.lineWidth = w;
        g.strokeStyle = c;
        g.beginPath();
        for (let i = 0; i <= 6; i++) g.lineTo(i % 2 ? 19 : -19, (top * i) / 6);
        g.stroke();
      }
      g.translate(0, top);
      g.scale(1 - q * 0.4, 1 + q * 0.6);
      g.fillStyle = "#ffffff";
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.beginPath();
      g.ellipse(0, -20, 36, 24, 0, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = "#ff7d9c";
      g.beginPath();
      g.ellipse(0, -39, 27, 8, 0, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = INK;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.ellipse(s * 11 - 3, -20, 3.2, o.sq ? 1.6 : 4.6, 0, 0, 7);
        g.fill();
      }
      g.fillStyle = "#ff9d3c";
      g.beginPath();
      g.moveTo(-3, -16);
      g.lineTo(-20, -11);
      g.lineTo(-3, -9);
      g.fill();
      g.restore();
      return true;
    }
    if (o.t === "bar") {
      const laser = SC().bg === "qCity";
      const a = K.clock * o.w + o.ph;
      const y0 = ground(o.x);
      g.lineCap = "round";
      for (const [w, c] of [
        [15, INK],
        [7, laser ? "#5b6f96" : "#8fb4dc"],
      ]) {
        g.lineWidth = w;
        g.strokeStyle = c;
        g.beginPath();
        g.moveTo(o.x, o.y);
        g.lineTo(o.x, o.low ? y0 + 4 : o.y - 1500);
        g.stroke();
      }
      for (let i = 0; i <= o.n; i++) {
        const x = o.x + Math.cos(a) * i * 27;
        const y = o.y + Math.sin(a) * i * 27;
        if (laser) K.glow(x, y, 34, "255,110,170", 0.5);
        g.fillStyle = i ? (laser ? "#ff8fbf" : "#d3f1ff") : "#ffe14a";
        g.strokeStyle = laser ? "#8a1f55" : "#12386e";
        g.lineWidth = 3.5;
        g.beginPath();
        g.arc(x, y, i ? 14.5 : 12, 0, 7);
        g.fill();
        g.stroke();
        if (!i) continue;
        if (i === o.n && !laser && IMG.qPart2) {
          // 先に、とげの玉
          const q = 27;
          g.save();
          g.translate(x, y);
          g.rotate(a * 1.5);
          part("qPart2", 1, -q, -q, q * 2, q * 2);
          g.restore();
          continue;
        }
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(x - 4, y - 5, 4, 0, 7);
        g.fill();
      }
      return true;
    }
    if (o.t === "gate") {
      const rock = SC().bg === "qSpace";
      const l = g.createLinearGradient(o.x - 34, 0, o.x + 34, 0);
      l.addColorStop(0, rock ? "#c3c9ea" : "#f2fbff");
      l.addColorStop(0.5, rock ? "#8d95c4" : "#a9e4ff");
      l.addColorStop(1, rock ? "#5a6197" : "#4fa9ea");
      g.fillStyle = l;
      g.strokeStyle = "#12386e";
      g.lineWidth = 4.5;
      g.lineJoin = "round";
      for (const s of [-1, 1]) {
        const tip = o.y + (s * o.h) / 2;
        g.beginPath();
        g.moveTo(o.x - 36, tip + s * 1500);
        g.lineTo(o.x - 31, tip + s * 74);
        g.lineTo(o.x - 17, tip + s * 40);
        g.lineTo(o.x - 5, tip);
        g.lineTo(o.x + 10, tip + s * 34);
        g.lineTo(o.x + 27, tip + s * 60);
        g.lineTo(o.x + 36, tip + s * 1500);
        g.closePath();
        g.fill();
        g.stroke();
      }
      return true;
    }
    if (o.t === "lever") {
      const im = IMG.qPart2;
      const [a, b, c, d] = CUT.qPart2[3];
      if (!o.on) K.glow(o.x, o.y - 34, 74, "255,206,58", 0.5 + Math.sin(K.clock * 7) * 0.2);
      g.save();
      g.translate(o.x, o.y + 4);
      if (o.on) g.scale(-1, 1); // たおれた
      const k = 0.4;
      if (im) g.drawImage(im, a, b, c, d, (-c * k) / 2, -d * k, c * k, d * k);
      else {
        g.fillStyle = "#e6293a";
        g.beginPath();
        g.arc(0, -50, 16, 0, 7);
        g.fill();
      }
      g.restore();
      return true;
    }
    if (o.t === "door") {
      const up = o.open || 0;
      const h = o.h;
      const y = o.y + 4;
      g.save();
      g.beginPath();
      g.rect(o.x - 60, y - h - 40, 120, h + 40);
      g.clip();
      g.translate(o.x, y + up * (h + 8));
      g.lineJoin = "round";
      g.lineWidth = 4;
      g.strokeStyle = INK;
      for (let i = 0; i < 3; i++) {
        const l = g.createLinearGradient(-24, 0, 24, 0);
        l.addColorStop(0, "#f2fbff");
        l.addColorStop(0.5, "#a9e4ff");
        l.addColorStop(1, "#4fa9ea");
        g.fillStyle = l;
        round(-24, -h + (i * h) / 3, 48, h / 3, 7);
        g.fill();
        g.stroke();
      }
      g.fillStyle = "#ffffff";
      round(-29, -h - 9, 58, 17, 8);
      g.fill();
      g.stroke();
      g.restore();
      return true;
    }
    if (o.t === "cannon") {
      const u = o.sq ? Math.sin(o.sq * 18) * o.sq * 0.12 : 0;
      const w = 172;
      const h = (w * 195) / 241;
      g.save();
      g.translate(o.x, o.y + 8);
      g.rotate(Math.atan(slope(o.x)) - 0.16);
      g.scale(1 - u, 1 + u);
      if (!part("qPart2", 4, -w / 2, -h, w, h)) {
        g.fillStyle = "#7cc4f0";
        round(-70, -90, 150, 80, 34);
        g.fill();
      }
      g.restore();
      return true;
    }
    if (o.t === "fly") {
      // 下から上へ流れる、風のしるし
      const y0 = (x) => ground(x);
      for (let x = o.x + 190; x < o.x2 - 100; x += 330) if (Math.abs(x - K.r.x) < 1500) part("qPart2", 2, x - 62, ground(x) + 88, 124);
      g.lineCap = g.lineJoin = "round";
      for (let i = 0, x = o.x + 40; x < o.x2 - 20; x += 92, i++) {
        if (Math.abs(x - K.r.x) > 1500) continue;
        const u = (K.clock * 0.62 + i * 0.37) % 1;
        const y = y0(x) + 60 - u * 360;
        g.globalAlpha = Math.sin(u * Math.PI) * 0.8;
        for (const [w, c] of [
          [9, "#2f8fd0"],
          [4.5, "#ffffff"],
        ]) {
          g.lineWidth = w;
          g.strokeStyle = c;
          g.beginPath();
          g.moveTo(x - 17, y + 12);
          g.lineTo(x, y - 6);
          g.lineTo(x + 17, y + 12);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
      return true;
    }
    return false;
  }

  const quest = {
    charge,
    thing,
    sign: (o) => part("qPart2", 5, o.x - 44, ground(o.x) - 106, 88),
    // 急降下の着地：まわりの敵をやっつける
    quake() {
      let n = 0;
      const { r } = K;
      for (const o of foes)
        if (!o.dead && (o.h0 || 0) < 46 && o.x - r.x < 185 && o.x - r.x > -80) {
          (o.hp -= 3) <= 0 ? kill(o, "stomp") : (o.flash = 1);
          n++;
        }
      for (const b of bad)
        if (b.k === "stal" && b.set && Math.abs(b.x - r.x) < 160) {
          b.dead = 1;
          n++;
        } else if (b.k === "block" && !b.back && b.x - r.x < 210 && b.x - r.x > -70) {
          throwBack(b);
          n++;
        }
      return n;
    },
    get fast() {
      return S?.fast || 1;
    },
    get plant() {
      return SC().plant;
    },
    get bare() {
      return SC().bare;
    },
    get chaseName() {
      return S.horde ? W.horde : W.slide;
    },
    // 雪崩：雪けむりの大きなかべ
    chase(b) {
      if (S.horde) {
        // ゾンビの大群
        const kinds = ["zombie", "mummy", "hop", "zombie", "wolf", "zombie", "hop"];
        for (let i = kinds.length - 1; i >= 0; i--) {
          const d = FOE[kinds[i]];
          const x = b.x + 50 - i * 46 - (i % 2) * 14;
          const im = IMG[d.art[0]];
          g.save();
          g.translate(x, ground(x) + 6 - Math.abs(Math.sin(K.clock * 9 + i * 1.7)) * 16 - (i % 3) * 10);
          g.scale(-1, 1); // やつもりんの方を向く
          g.rotate(Math.sin(K.clock * 9 + i) * 0.08);
          if (im) sprite(im, ...d.art, d.h * (d.size || 1.18) * 1.12, 0);
          g.restore();
        }
        return;
      }
      const x = b.x + 40;
      const y = ground(x) + 30;
      const T0 = K.clock;
      for (let i = 0; i < 34; i++) {
        const a = i / 33;
        const w = 1 + Math.sin(T0 * 7 + i * 2.3) * 0.12;
        const px = x - 330 + ((i * 97) % 340) + Math.sin(T0 * 5 + i) * 14;
        const py = y - ((i * 61) % 290) * (1 - ((px - x + 330) / 340) * 0.35) - 20;
        g.fillStyle = ["#a9cdf0", "#cfe6fb", "#eaf4fe", "#ffffff"][Math.floor(a * 3.99)];
        g.beginPath();
        g.arc(px, py, (46 + ((i * 37) % 40)) * w, 0, 7);
        g.fill();
      }
    },
    // いちばん手前に重ねるもの：まっくら
    over() {
      for (let i = 1; i < S.scenes.length && !boss; i++) {
        const d = 1 - Math.abs(K.r.x - K.C.zones[i].x) / (V() * 0.62);
        if (d <= 0) continue;
        g.globalAlpha = Math.min(1, d * 1.5) ** 1.3;
        g.fillStyle = S.scenes[i].veil || "#f4faff";
        g.fillRect(0, 0, K.size.VW, K.size.VH);
        g.globalAlpha = 1;
      }
      if (dark < 0.01) return;
      const { VW, VH, AY } = K.size;
      const { cam, r } = K;
      night.width = Math.ceil(VW / 3);
      night.height = Math.ceil(VH / 3);
      const n = night.getContext("2d");
      n.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0);
      n.fillStyle = `rgba(5,7,30,${0.93 * dark})`;
      n.fillRect(0, 0, VW, VH);
      n.globalCompositeOperation = "destination-out";
      const at = (x, y) => [cam.ax + cam.lead + (x - r.x) * cam.z, AY + (y - cam.y) * cam.z];
      const hole = (x, y, rad, a = 1) => {
        const [sx, sy] = at(x, y);
        const l = n.createRadialGradient(sx, sy, rad * 0.35, sx, sy, rad);
        l.addColorStop(0, `rgba(0,0,0,${a})`);
        l.addColorStop(1, "rgba(0,0,0,0)");
        n.fillStyle = l;
        n.fillRect(sx - rad, sy - rad, rad * 2, rad * 2);
      };
      hole(r.x + 90, r.y - 50, 300);
      for (const o of foes) if (o.kind === "lamp") hole(o.x, foot(o) - 40, 170);
      for (const o of shots) hole(o.x, o.y, o.hot ? 170 : 80, 0.8);
      for (const o of K.near) if (o.t === "token" && !o.gone) hole(o.x, o.y, 70, 0.7);
      g.drawImage(night, 0, 0, VW, VH);
      // やみの中で光る目
      for (const o of foes) {
        if (o.kind === "lamp" || o.up < 0.5) continue;
        const [sx, sy] = at(o.x, foot(o) - o.d.h * 0.68);
        g.globalAlpha = dark * (Math.sin(o.t * 3 + o.seed) > -0.94 ? 1 : 0);
        g.fillStyle = "#ffe14a";
        for (const s of [-8, 6]) {
          g.beginPath();
          g.ellipse(sx + s, sy, 4.2, 5.4, 0, 0, 7);
          g.fill();
        }
      }
      g.globalAlpha = 1;
    },
    get label() {
      return "STAGE " + (S.no + 1);
    },
    get scenes() {
      return S.scenes.length;
    },
    get course() {
      const a = [0, 1, 2, 3].map((i) => S.scenes[Math.min(i, S.scenes.length - 1)]);
      return { tod: a.map((c) => c.tod), storm: a.map((c) => c.storm || 0), zone: a.map((c) => c.name) };
    },
    // 投げているあいだのコマ（0 ふりかぶる・1 投げた・2 空中）
    get throwing() {
      if (!gun || K.mode !== "run") return -1;
      return gun.pose > 0 ? (K.r.on ? 1 : 2) : gun.hold && gun.ht > 0.2 && K.r.on ? 0 : -1;
    },
    layout(k) {
      k.open();
      const foe = (kind, h = 0, late = 0) => k.ob.push({ t: "foe", kind, h, x: k.X() + k.V() * (0.9 + late), y: 0 });
      CONF.gravity = G(0);
      const scene = (i) => {
        k.P.rest(0.45);
        CONF.gravity = G(i);
        k.next(i);
        const x = k.X() - k.V() * 0.9;
        if (S.scenes[i].portal) k.ob.push({ t: "portal", kind: S.scenes[i].portal, x, y: k.at(x) });
      };
      S.layout({ ...k, foe, scene, Q: parts(k) });
      // 使わない区切り。点の表示をこわさないように、場所だけ入れておく
      for (let i = S.scenes.length; i < 3; i++) k.next(i);
      k.P.rest(0.5);
      arena = k.X();
      CONF.gravity = G(0);
      if (S.boss) k.run(PERIOD * 2 + 1800, 0.2);
      else k.run(700, 0.16);
    },
    // 始めるとき
    ready() {
      foes = [];
      shots = [];
      bad = [];
      gifts = [];
      boss = null;
      won = false;
      beat = 0;
      shown = {};
      gun = { cd: 0, pose: 0, three: 0, big: 0, hold: 0, ht: 0, sp: 0, use: 0, ammo: full(), re: 0, dry: 0 };
      dark = 0;
      trickT = 1;
      told = false;
      hint = {};
      const C = K.C;
      // ボスの場所の景色を、くり返しにする
      const base = C.deco.filter((o) => o.x >= arena + 400 && o.x < arena + 400 + PERIOD);
      if (S.boss)
        C.deco = [
          ...C.deco.filter((o) => o.x < arena + 400 || o.x > C.goal - 1400),
          ...[0, 1, 2].flatMap((n) => base.map((o) => ({ ...o, x: o.x + n * PERIOD })).filter((o) => o.x < C.goal - 1400)),
        ].sort((a, b) => a.x - b.x);
      // 景色ごとに、道ばたの物を変える
      const sc = (x) =>
        S.scenes[
          clamp(
            C.zones.findLastIndex((z) => x >= z.x),
            0,
            S.scenes.length - 1,
          )
        ];
      C.deco = C.deco.filter((o) => !/^house/.test(o.t) || (sc(o.x).house && o.x > C.goal));
      const last = S.boss ? arena + 400 : C.goal;
      for (let x = 1500, i = 0; x < last; x += 620 + ((i * 137) % 260), i++) if (sc(x).house) C.deco.push({ t: "house" + ((i % 3) + 1), x, s: 0.86 });
      C.deco.sort((a, b) => a.x - b.x);
      C.deco = C.deco.filter((o) => !K.isHole(o.x) && !K.isHole(o.x - 50) && !K.isHole(o.x + 50));
      C.deco = C.deco.map((o) => (/^pine/.test(o.t) && sc(o.x).plant ? { ...o, t: sc(o.x).plant } : o));
      C.deco = C.deco.filter((o) => !(sc(o.x).bare && /^(pine|ice|flag|lamp)/.test(o.t)));
      half = fromBoss === "mid";
      if (fromBoss) {
        let x = half ? 900 + (arena - 900) * 0.5 : arena - 500;
        // 真ん中からのときは、じゃまな物のない所をさがす
        while (
          half &&
          (K.isHole(x) || K.isHole(x + 200) || C.ob.some((o) => !["star", "token", "item", "foe"].includes(o.t) && o.x < x + 420 && (o.x2 ?? o.x) > x - 90))
        )
          x += 60;
        K.r.x = x;
        K.r.y = ground(K.r.x);
        K.r.v = 380;
        K.cam.y = K.r.y;
        cur = clamp(
          C.zones.findLastIndex((z) => x >= z.x),
          0,
          S.scenes.length - 1,
        );
        K.st.zone = cur - 1;
        if (half) K.r.inv = 2;
      } else cur = 0;
      CONF.gravity = G(cur);
      hudOn(true);
    },
    step(dt) {
      const { r, C } = K;
      const playing = K.mode === "run";
      for (const k of ["cd", "pose", "three", "big", "use", "dry"]) gun[k] = Math.max(0, gun[k] - dt);
      if (gun.hold && playing) {
        gun.ht += dt;
        if (free()) fire();
      } else if ((gun.re += dt * (r.on ? 1 : 0.5)) > 0.72) {
        gun.re = 0;
        reload(1);
      }
      if (playing && !hint.toss && !memory.dash.tossed && foes.some((o) => o.x - r.x < 620)) {
        hint.toss = 1;
        K.say(matchMedia("(hover: hover) and (pointer: fine)").matches ? W.toss : W.tossTap);
      }
      if (playing)
        for (const [t, say] of [
          ["fly", W.fly],
          ["bar", W.swing],
          ["lever", W.lever],
        ])
          if (!hint[t] && K.near.some((o) => o.t === t && o.x > r.x && o.x - r.x < V() * 1.8)) {
            hint[t] = 1;
            K.say(say);
          }
      const W0 = K.size.VW;
      const now = clamp(
        C.zones.findLastIndex((z) => r.x >= z.x),
        0,
        S.scenes.length - 1,
      );
      if (now !== cur && !boss) {
        cur = now;
        CONF.gravity = G(cur);
        told = false;
        foes = foes.filter((o) => o.x > r.x - 60);
        const [text, at] = [SC().say, S];
        if (text) setTimeout(() => K.mode === "run" && S === at && K.say(text), 1500);
      }
      trick(dt, playing);
      if (r.x > 900 + (arena - 900) * 0.52) half = true;
      // 敵を出す
      if (playing && !boss)
        for (const o of C.ob)
          if (o.t === "foe" && !o.gone && o.x - r.x < W0 * 0.86 && o.x > r.x) {
            o.gone = 1;
            add(o.kind, o.x, o.h);
          }
      // 敵を動かす
      for (const o of foes) {
        o.t += dt;
        o.d.move(o, dt);
        // 地面を歩く敵は、谷に落ちる
        if (
          !o.d.fly &&
          (o.h0 || 0) < 5 &&
          (o.pit || (K.isHole(o.x) && !K.near.some((d) => d.t === "deck" && !d.gone && !(d.vy > 0) && o.x > d.x - 8 && o.x < d.x2 + 8)))
        ) {
          o.pv = (o.pv || 0) + 1500 * dt;
          o.pit = (o.pit || 0) + o.pv * dt;
          if (o.pit > 460) o.dead = 1;
        }
        o.flash = Math.max(0, (o.flash || 0) - dt * 6);
        const y = foot(o);
        const top = y - o.d.h;
        if (playing && !o.off && !o.dead && Math.abs(o.x - r.x) < o.d.w + 17 && r.y > top + 6 && r.y - 84 < y) {
          if (K.safe()) kill(o);
          else if (!r.on && r.vy > 60 && r.y < top + 44) {
            r.vy = -560;
            r.jumps = 1;
            r.crv = 6;
            const pow = r.dive ? 3 : 2;
            r.dive = 0;
            (o.hp -= pow) <= 0 ? kill(o, "stomp") : (o.flash = 1);
            K.snd.play("stomp");
          } else harm();
        }
        if (o.x < r.x - W0 * 0.45) o.dead = 1;
      }
      // 雪玉
      for (const s of shots) {
        s.t += dt;
        s.vy += 420 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        for (const o of foes)
          if (!o.dead && !o.off && !s.hit.has(o) && Math.abs(o.x - s.x) < o.d.w + s.r && s.y > foot(o) - o.d.h - s.r && s.y < foot(o) + s.r) {
            s.hit.add(o);
            if (o.d.shield && s.pow < 3 && s.x < o.x) {
              // カン！　はね返された
              s.dead = 1;
              o.guard = 0.2;
              K.puff(s.x, s.y, 5, 150);
              K.burst(s.x, s.y, "#ffffff", 6);
              K.snd.play("guard");
              if (!hint.guard) {
                hint.guard = 1;
                K.say(W.guard);
              }
              continue;
            }
            o.hp -= s.pow + (s.hot ? 0.5 : 0);
            o.flash = 1;
            K.puff(s.x, s.y, 7, 180);
            if (o.hp <= 0) kill(o);
            else K.snd.play("land", 0.3);
            if (s.pow < 3 && !(s.hot && o.hp <= 0)) s.dead = 1; // 火の玉は、たおした敵をつきぬける
          }
        for (const b of bad)
          if (b.k === "orb" && !b.back && !b.dead && Math.hypot(b.x - s.x, b.y - s.y) < b.r + s.r + 14) {
            // 打ち返す
            if (s.pow < 3) s.dead = 1;
            throwBack(b);
          } else if (
            !b.dead &&
            b.k !== "orb" &&
            b.k !== "mochi" &&
            b.k !== "gale" &&
            b.k !== "wave" &&
            b.k !== "bolt" &&
            !(b.wait > 0) &&
            Math.hypot(b.x - s.x, b.y - s.y) < b.r + s.r + 6
          ) {
            if (b.hp && (b.hp -= s.pow) > 0) (K.puff(s.x, s.y, 6, 160), (s.dead = s.pow < 3));
            else {
              b.dead = 1;
              if (s.pow < 3) s.dead = 1;
              K.puff(b.x, b.y, 12, 230);
              K.snd.play("star", 3);
            }
          }
        for (const o of K.near)
          if ((o.t === "monster" || o.t === "snowman") && !o.gone && Math.abs(o.x - s.x) < 34 && Math.abs(o.y - 50 - s.y) < 62) {
            K.smash(o, "");
            beat++;
            if (s.pow < 3) s.dead = 1;
          }
        for (const o of K.near)
          if (o.t === "lever" && !o.on && Math.abs(o.x - s.x) < 40 + s.r && Math.abs(o.y - 36 - s.y) < 48 + s.r) {
            o.on = 1;
            if (s.pow < 3) s.dead = 1;
            o.door.open = 0.001;
            K.gain(200, null);
            K.pop(W.open, o.x, o.y - 96, 1);
            K.burst(o.x, o.y - 40, "#e6ff7c", 16);
            K.snd.play("item");
          }
        if (boss && boss.hp > 0 && !s.hit.has(boss) && Math.abs(boss.x - s.x) < boss.d.w + s.r && s.y > boss.y - boss.d.h && s.y < boss.y + 10) {
          s.hit.add(boss);
          s.dead = s.pow < 3;
          const n = s.pow + (s.hot ? 0.25 : 0);
          if (boss.guard > 0) {
            // バリア：4枚こわすまで、少ししかきかない
            boss.guard -= s.pow >= 3 ? 2 : 1;
            K.burst(s.x, s.y, "#8ff3ff", 14);
            K.snd.play(boss.guard > 0 ? "guard" : "smash");
            if (boss.guard <= 0) {
              boss.open = 6;
              K.puff(boss.x, boss.y - boss.d.h / 2, 30, 420);
            }
            hitBoss(n * 0.4, s.x, s.y);
          } else {
            const weak = boss.stun > 0 || boss.glow > 0 || boss.open > 0;
            hitBoss(weak ? n * 2 : n, s.x, s.y, weak);
          }
        }
        if (s.t > 1.5 || s.y > ground(s.x)) {
          if (!s.dead && s.y > ground(s.x)) K.puff(s.x, ground(s.x), 5, 130);
          s.dead = 1;
        }
      }
      // 敵の弾
      for (const b of bad) {
        b.t += dt;
        if (b.k === "icicle") {
          if ((b.wait -= dt) > 0) {
            b.x = r.x + b.d; // 落ちる前は、影だけが追いかけてくる
            b.y = ground(b.x) - 430;
            continue;
          }
          b.vx ||= V() * 0.72;
          b.vy += 1500 * dt;
        }
        if (b.k === "stal") {
          if (b.wait > 0) b.wait -= dt;
          else if (!b.set) {
            b.vy += 2600 * dt;
            b.y += b.vy * dt;
            if (b.y > ground(b.x) - 24) {
              b.set = 1;
              b.y = ground(b.x) - 24;
              K.puff(b.x, ground(b.x), 14, 260);
              K.snd.play("smash");
            }
          }
          if (playing && !(b.wait > 0) && Math.abs(b.x - r.x) < b.r + 12 && r.y > b.y - 12 && r.y - 80 < b.y + 24) {
            harm();
            b.dead = 1;
            K.puff(b.x, b.y, 14, 260);
          }
          if (b.x < r.x - W0 * 0.45) b.dead = 1;
          continue;
        }
        if (b.k === "bolt") {
          b.y = ground(b.x);
          if (b.wait > 0 && (b.wait -= dt) <= 0) {
            K.flash("#e9e2ff", 0.45);
            K.snd.play("bolt");
            b.life = 1.1;
          }
          if (b.life) {
            if ((b.life -= dt) <= 0) b.dead = 1;
            else if (playing && Math.abs(b.x - r.x) < b.r + 10 && r.y > b.y - 16) harm();
          }
          if (b.x < r.x - W0 * 0.45) b.dead = 1;
          continue;
        }
        if (b.k === "mochi" && b.rest) {
          // 地面に落ちたおもち。上からふむと、はねて、ボスへ飛んでいく
          b.rest -= dt;
          b.y = ground(b.x) - b.r * 0.55;
          if (playing && !r.on && r.vy > 0 && Math.abs(b.x - r.x) < 52 && r.y > b.y - 26 && r.y < b.y + 40) {
            r.vy = -640;
            r.jumps = 1;
            r.dive = 0;
            r.crv = 6;
            K.snd.play("spring");
            throwBack(b);
            b.rest = 0;
          }
          if (b.rest <= 0 && !b.back) b.dead = 1;
          if (b.x < r.x - W0 * 0.45) b.dead = 1;
          continue;
        }
        if (b.back) {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (boss && boss.hp > 0 && b.x > boss.x - boss.d.w) {
            b.dead = 1;
            hitBoss(6, b.x, b.y, true);
          }
          if (b.t > 4) b.dead = 1;
          continue;
        }
        if (b.k === "mochi" && b.y > ground(b.x) - b.r) {
          b.rest = 3.2;
          K.puff(b.x, ground(b.x), 10, 200);
          K.snd.play("land", 0.6);
          continue;
        }
        if (b.k === "block" && r.dive && Math.abs(b.x - r.x) < 60 && r.y > b.y - 60) {
          K.puff(b.x, b.y, 16, 300);
          r.vy = -420;
          r.dive = 0;
          throwBack(b);
          continue;
        }
        b.vy = (b.vy || 0) + (b.g || 0) * dt;
        b.x += b.vx * dt;
        b.y = b.floor ? ground(b.x) - b.r : b.y + b.vy * dt;
        if (playing && Math.abs(b.x - r.x) < b.r + 15 && b.y + b.r > r.y - 80 && b.y - b.r * 0.8 < r.y) {
          if (b.k === "wave" || b.k === "gale" ? r.y > b.y - 4 : true) {
            harm();
            if (b.k !== "wave" && b.k !== "gale") b.dead = 1;
          }
        }
        if (b.x < r.x - W0 * 0.45 || (!b.floor && b.y > ground(b.x) + 6)) {
          if (!b.floor && b.x > r.x - W0 * 0.4) K.puff(b.x, ground(b.x), 8, 180);
          b.dead = 1;
        }
      }
      for (const o of K.near)
        if ((o.t === "kokeshi" || o.t === "egg") && !o.gone && playing && Math.abs(o.x - r.x) < 56 && Math.abs(o.y - r.y + 44) < 84) {
          o.gone = 1;
          K.burst(o.x, o.y, "#ffe27a", 24);
          K.snd.play("item");
          if (o.t === "egg") {
            K.call(W.egg, "", "gold");
            charge(8);
          } else {
            const d = q8();
            const old = d.star[S.no] || 0;
            d.star[S.no] = old | 2;
            persist();
            K.gain(2000, null);
            K.call(W.koke, kokeN() + " / " + STAGES.length, "gold");
            setTimeout(() => K.mode === "run" && K.quest === quest && K.say(W.kokeSay), 1300);
          }
        }
      for (const o of gifts) {
        o.t += dt;
        o.x += V() * 0.55 * dt;
        o.y += (ground(o.x) - 66 + Math.sin(o.t * 4) * 8 - o.y) * Math.min(1, dt * 4);
        if (Math.abs(o.x - r.x) < 50 && Math.abs(o.y - r.y + 44) < 90) {
          o.dead = 1;
          if (o.k === "heart") {
            r.hp++;
            K.hearts();
            K.call(W.heart, "", "gold");
          } else {
            gun.three = gun.big = 0;
            gun[o.k] = 12;
            K.call(o.k === "three" ? W.three : W.big, "", "gold");
          }
          K.burst(o.x, o.y, "#d8f55e", 20);
          K.snd.play("item");
        }
        if (o.x < r.x - W0 * 0.4) o.dead = 1;
      }
      if (boss) bossStep(dt);
      else if (S.boss && playing && !won && r.x > arena + 200) meet();
      foes = foes.filter((o) => !o.dead);
      shots = shots.filter((o) => !o.dead);
      bad = bad.filter((o) => !o.dead);
      gifts = gifts.filter((o) => !o.dead);
      // ボスとたたかっているあいだは、同じ場所をくり返す
      if (boss && boss.hp > 0 && r.x > arena + 1200 + PERIOD) shift(-PERIOD);
    },
    draw() {
      for (const o of gifts) orb(o);
      for (const o of foes) paint(o);
      if (boss) paintBoss();
      if (gun.hold && gun.ht > 0.18 && K.mode === "run" && !free()) {
        // 長おしの間、手の中で雪玉がふくらむ
        const u = clamp((gun.ht - 0.18) / 0.32, 0, 1);
        if (gun.ammo >= 2) {
          if (u === 1) K.glow(K.r.x + 8, K.r.y - 98, 60, "226,255,110", 0.6);
          snowball(K.r.x + 8, K.r.y - 98, 9 + u * 15 + (u === 1 ? Math.sin(K.clock * 24) * 1.5 : 0), K.clock * 6);
        }
      }
      for (const s of shots) s.hot ? fireball(s) : snowball(s.x, s.y, s.r, s.t * 14);
      for (const b of bad) paintBad(b);
    },
    far() {
      const c = SC();
      const im = c.bg && IMG[c.bg];
      if (!im) return false;
      const { VW, VH, HY } = K.size;
      const k = Math.max((HY * 1.03) / (im.height * c.ridge), (VW * 1.14) / im.width);
      const pan = clamp((K.r.x - from(cur)) / (until(cur) - from(cur) || 1), 0, 1);
      g.fillStyle = "#0b1836";
      g.fillRect(0, 0, VW, VH);
      g.drawImage(im, -(im.width * k - VW) * pan, HY - im.height * k * c.ridge, im.width * k, im.height * k);
      if (c.warm) {
        // 夕方の色
        const f = g.createLinearGradient(0, 0, 0, HY);
        f.addColorStop(0, "rgba(60,30,110,.35)");
        f.addColorStop(1, "rgba(255,140,70,.5)");
        g.fillStyle = f;
        g.fillRect(0, 0, VW, HY + 4);
      }
      if (c.worm) {
        // ワームホール：大きくて、ゆっくりした光の帯
        g.save();
        g.beginPath();
        g.rect(0, 0, VW, VH);
        g.clip();
        for (let i = 0; i < 6; i++) {
          const u = calm ? i / 6 : (i / 6 + K.clock * 0.03) % 1;
          const f = g.createRadialGradient(VW * 0.8, HY * 0.55, 0, VW * 0.8, HY * 0.55, VW * (0.12 + u * 1.1));
          f.addColorStop(0.72, "rgba(120,90,255,0)");
          f.addColorStop(0.86, ["rgba(110,220,255,", "rgba(150,110,255,", "rgba(110,255,220,"][i % 3] + (0.26 * Math.sin(u * Math.PI)).toFixed(3) + ")");
          f.addColorStop(1, "rgba(120,90,255,0)");
          g.fillStyle = f;
          g.fillRect(0, 0, VW, VH);
        }
        g.restore();
      }
      return true;
    },
    hud() {
      const set = (k, v, f) => {
        if (shown[k] !== v) f((shown[k] = v));
      };
      set("boss", boss ? Math.ceil((clamp(boss.hp / boss.d.hp, 0, 1) || 0) * 100) : -1, (v) => {
        $("qBoss").hidden = v < 0;
        if (v >= 0) $("qBossBar").style.transform = `scaleX(${v / 100})`;
      });
      set("ammo", free() ? "∞" : gun.ammo + (gun.dry > 0 ? "!" : ""), () => {
        const e = $("qAmmo");
        e.classList.toggle("free", free());
        e.classList.toggle("dry", gun.dry > 0);
        [...e.children].forEach((d, i) => ((d.hidden = i >= full()), d.classList.toggle("on", free() || i < gun.ammo)));
      });
      set("sp", gun.sp >= 8 && gun.use <= 0, (v) => ($("qSp").hidden = !v));
      set("gun", gun.big > 0 ? "big" : gun.three > 0 ? "three" : "", (v) => ($("qThrow").dataset.gun = v));
    },
    touch(e) {
      // マウスは、右クリックで雪玉。指は、画面の右半分で雪玉
      const right = e.pointerType === "mouse" ? e.button === 2 : e.clientX > innerWidth / 2;
      if (!right) return false;
      gun.hold = e.pointerId || "mouse";
      gun.ht = 0;
      fire();
      return true;
    },
    up(e) {
      if (!gun?.hold) return false;
      if (e.type === "keyup" ? /^Key[XK]$/.test(e.code) : e.pointerType === "mouse" ? e.button === 2 : e.pointerId === gun.hold) {
        letGo();
        return true;
      }
      return e.type === "keyup" && !["Space", "ArrowUp", "KeyW"].includes(e.code);
    },
    key(e) {
      if (/^Key[CL]$/.test(e.code) && K.mode === "run") {
        special();
        return true;
      }
      if (!/^Key[XK]$/.test(e.code) || K.mode !== "run") return false;
      e.preventDefault();
      if (!e.repeat) {
        gun.hold = -1;
        gun.ht = 0;
        fire();
      }
      return true;
    },
    end(goal) {
      K.st.goal = goal;
      hudOn(false);
      const t = K.st.time;
      const d = q8();
      const no = S.no;
      let wear = null;
      if (goal) {
        const before = d.clear;
        d.clear = Math.max(d.clear, no + 1);
        d.star[no] = (d.star[no] || 0) | 1 | (K.st.hits || fromBoss ? 0 : 4);
        if (!fromBoss) d.best[no] = Math.min(d.best[no] || 9999, +t.toFixed(1));
        wear = K.WEAR.find((w) => w.stage > before && w.stage <= d.clear && w.need > (memory.dash.done || 0));
        persist();
      }
      const last = no + 1 >= STAGES.length;
      const canBoss = !goal && (boss || fromBoss === true);
      const again = canBoss ? "boss" : half ? "mid" : "again";
      const star = d.star[no] || 0;
      ui.hidden = false;
      ui.className = "q-end";
      ui.innerHTML =
        `<div class="q-card ${goal ? "win" : ""}"><h2>${goal ? W.clear : W.lose}</h2>` +
        (goal
          ? `<p class="q-say">${S.after.replace(/\n/g, "<br>")}</p><ul class="q-star">${[
              [1, W.clear],
              [2, W.koke],
              [4, W.noHit],
            ]
              .map(([b, l]) => `<li class="${star & b ? "on" : ""}">${icon("star")}<span>${l}</span></li>`)
              .join("")}</ul><dl><div><dt>${W.time}</dt><dd>${t.toFixed(1)} s</dd></div><div><dt>${W.beat}</dt><dd>${beat}</dd></div></dl>` +
            (wear ? `<p class="q-wear"><i style="background-image:url(${BASE}game/riders-${wear.id}.webp)"></i>${W.wear.replace("@", T(wear.name))}</p>` : "")
          : "") +
        `<div class="q-btn">` +
        (goal
          ? last
            ? `<button class="big lime" data-q="ending" data-i="0">${W.end}</button>`
            : `<button class="big lime" data-q="play" data-n="${no + 1}">${W.next}</button>`
          : `<button class="big lime" data-q="${again}">${W[again]}</button>`) +
        (goal && last ? "" : `<button class="choice" data-q="map">${W.map}</button>`) +
        `</div></div>`;
      fromBoss = false;
    },
    leave() {
      ui.style.backgroundImage = "";
      hudOn(false);
      CONF.gravity = 1500;
      gun && (gun.hold = 0);
    },
  };

  /* ── ボス ── */
  function meet() {
    const d = BOSS[S.boss];
    boss = { d, x: K.r.x + 900, y: 0, h0: d.high, hp: d.hp, t: 0, cd: 2.4, n: 0, todo: [], flash: 0, inT: 0, guard: S.boss === "ai" ? 4 : 0 };
    foes = [];
    bad = [];
    $("qBossName").textContent = d.name;
    K.call(W.warn, "", "warn");
    K.snd.play("warn");
    K.buzz(120);
  }
  function bossStep(dt) {
    const b = boss;
    const { r } = K;
    b.t += dt;
    for (const k of ["stun", "glow", "open"]) if (b[k] > 0 && (b[k] -= dt) <= 0 && k === "open") b.guard = 4;
    // ボスの前の会話（はじめて会ったときだけ）
    if (b.inT >= 1 && !b.met) {
      b.met = 1;
      if (S.meet && !quick && !q8().seen["b" + S.no]) return void chat();
    }
    if (b.met && !b.told && !b.used && b.t > 5) {
      b.told = 1;
      K.say(b.d.tip);
    }
    b.flash = Math.max(0, b.flash - dt * 6);
    b.inT = Math.min(1, b.inT + dt / 1.4);
    const { VW, tall } = K.size;
    let ahead = lerp(VW * 1.1, tall ? VW * 0.6 : Math.min(540, VW * 0.52), 1 - (1 - b.inT) ** 3);
    let h = b.d.high + (b.d.high ? Math.sin(b.t * 2.1) * 22 : 0);
    if (b.hop) {
      b.hop += dt;
      const u = b.hop / 0.45;
      h += u < 1 ? Math.sin(u * Math.PI) * 120 : 0;
      if (u >= 1) b.hop = 0;
    }
    if (b.swoop) {
      // 低く飛んで、つっこんでくる → また前にもどる
      b.swoop += dt;
      const u = b.swoop;
      const go = u < 0.6 ? -0.12 * Math.sin((u / 0.6) * Math.PI) : u < 1.5 ? ((u - 0.6) / 0.9) ** 1.4 * 1.75 : 0;
      ahead = ahead * (1 - go);
      h = u < 0.6 ? h : u < 1.5 ? 6 : h;
      if (u >= 1.5) {
        b.swoop = 0;
        b.inT = 0;
      }
    }
    if (b.hp > 0) {
      if (!b.half && b.hp <= b.d.hp / 2) {
        b.half = 1;
        gifts.push({ k: r.hp < 3 ? "heart" : "three", x: r.x + VW * 0.5, y: ground(r.x) - 160, t: 0 });
      }
      b.x = r.x + ahead;
      b.h0 += (h - b.h0) * Math.min(1, dt * 14);
      b.y = ground(b.x) - b.h0;
      if (K.mode === "run") {
        for (const o of b.todo) o[0] -= dt;
        const now = b.todo.filter((o) => o[0] <= 0);
        b.todo = b.todo.filter((o) => o[0] > 0);
        now.forEach((o) => o[1]());
        if ((b.cd -= dt) <= 0 && b.inT >= 1) {
          const rage = b.hp < b.d.hp * 0.4 ? 0.78 : 1; // 弱ってくると、攻撃が早くなる
          const set = b.half ? [...b.d.set, b.d.more] : b.d.set;
          b.cd = ATTACK[set[b.n++ % set.length]](b) * rage;
        }
        if (Math.abs(b.x - r.x) < b.d.w + 24 && r.y > b.y - b.d.h + 6 && r.y - 80 < b.y) {
          if (b.swoop && !r.on && r.vy > 40 && r.y < b.y - b.d.h * 0.45) {
            // 低く飛んできたところを、ふむ
            r.vy = -660;
            r.jumps = 1;
            r.dive = 0;
            r.crv = 6;
            r.inv = Math.max(r.inv, 0.6);
            K.snd.play("stomp");
            hitBoss(7, r.x, r.y, true);
          } else if (Math.abs(b.x - r.x) < b.d.w + 10) harm();
        }
      }
    } else {
      // たおれる
      b.x += V() * 0.5 * dt;
      b.vy = (b.vy ?? -420) + 900 * dt;
      b.y += b.vy * dt;
      b.rot = (b.rot || 0) + dt * 4;
    }
  }
  function down() {
    won = true;
    boss.todo = [];
    bad.forEach((b) => (b.dead = 1));
    foes.forEach((o) => (o.dead = 1));
    beat++;
    K.gain(5000, null);
    K.puff(boss.x, boss.y - boss.d.h / 2, 60, 620);
    K.burst(boss.x, boss.y - boss.d.h / 2, "#ffe27a", 40);
    K.cam.shake = 20;
    K.ts = 0.25;
    K.flash("#ffffff", 0.9);
    K.snd.play("boom");
    K.snd.play("fever");
    K.r.inv = 9;
    setTimeout(() => {
      if (K.mode !== "run" || K.quest !== quest) return;
      K.flash("#ffffff", 1);
      shift(K.C.goal - 1500 - K.r.x);
      boss = null;
    }, 1500);
  }
  // まわりのものごと、場所をうつす
  function shift(dx) {
    const { r, cam } = K;
    const dy = ground(r.x + dx) - ground(r.x);
    r.x += dx;
    r.y += dy;
    cam.y += dy;
    for (const o of [...foes, ...shots, ...bad, ...gifts, ...K.fxs(), ...(boss ? [boss] : [])]) {
      o.x += dx;
      if (o.y !== undefined) o.y += dy;
    }
  }

  /* ============================================================
     絵
     ============================================================ */
  const ART = { chaser: "game/snow-chaser", qThrow: "quest/throw" };
  for (const k of ["Lime", "Teal", "Cabin"]) ART["g" + k] = "gondola-" + k.toLowerCase();
  for (const k of [
    "Foe1",
    "Foe2",
    "Foe3",
    "Foe4",
    "Foe5",
    "Part1",
    "Part2",
    "King",
    "Yuki",
    "Count",
    "Thunder",
    "Ai",
    "Moon",
    "Forest",
    "Cave",
    "Castle",
    "Sky",
    "City",
    "Space",
  ])
    ART["q" + k] = "quest/" + k.toLowerCase();
  // 敵の絵の中の位置 [左, 上, 幅, 高さ]
  const CUT = {
    qFoe1: [
      [0, 0, 266, 302],
      [272, 0, 315, 271],
      [593, 0, 239, 303],
      [0, 309, 248, 309],
      [254, 309, 361, 205],
      [621, 309, 291, 274],
    ],
    qFoe2: [
      [0, 0, 289, 262],
      [295, 0, 297, 271],
      [598, 0, 291, 318],
      [0, 324, 212, 253],
      [218, 324, 297, 216],
      [521, 324, 313, 271],
    ],
    qFoe3: [
      [0, 0, 267, 242],
      [273, 0, 214, 264],
      [493, 0, 360, 273],
      [0, 279, 284, 225],
      [290, 279, 307, 222],
      [603, 279, 277, 165],
    ],
    qFoe5: [
      [0, 0, 310, 253],
      [316, 0, 318, 213],
      [640, 0, 273, 273],
      [0, 279, 185, 150],
      [191, 279, 321, 287],
      [518, 279, 297, 253],
    ],
    // 部品1：板・ひび割れた板・雲・ゆれる氷・ばね雪だるま・ふまれた所　部品2：つらら・とげの玉・送風機・レバー・大砲・看板
    qPart1: [
      [0, 0, 231, 82],
      [237, 0, 231, 82],
      [474, 0, 239, 60],
      [0, 88, 227, 157],
      [233, 88, 126, 223],
      [365, 88, 127, 180],
    ],
    qPart2: [
      [0, 0, 158, 231],
      [164, 0, 228, 227],
      [398, 0, 244, 152],
      [0, 237, 194, 218],
      [200, 237, 241, 195],
      [447, 237, 190, 240],
    ],
    qFoe4: [
      [0, 0, 273, 273],
      [279, 0, 298, 211],
      [583, 0, 262, 263],
      [0, 279, 278, 186],
      [284, 279, 300, 173],
      [590, 279, 274, 256],
    ],
  };
  // そのステージで使う絵だけを読む
  const loadArt = () => {
    const boss = S.boss && [BOSS[S.boss].art].flat()[0];
    return Promise.all(
      ["qThrow", "qPart1", "qPart2", ...(S.art || ["qFoe1", "qFoe2", "qFoe5"]), ...S.scenes.map((c) => c.bg), boss]
        .filter((k, i, a) => k && !IMG[k] && a.indexOf(k) === i)
        .map(
          (k) =>
            new Promise((ok) => {
              const go = (n) => {
                const i = new Image();
                i.onload = () => ok((IMG[k] = i));
                i.onerror = () => (n < 4 ? setTimeout(go, 500 + n * 900, n + 1) : ok());
                i.src = BASE + ART[k] + ".webp" + (n ? "?r=" + n : "");
              };
              go(0);
            }),
        ),
    );
  };

  // 絵が読めなかったときの、色つきのかたまり
  function blob(w, h, c, flash) {
    g.fillStyle = flash > 0.3 ? "#ffffff" : c;
    g.strokeStyle = "#16304f";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-w, 0);
    g.bezierCurveTo(-w * 1.15, -h * 0.8, -w * 0.8, -h, 0, -h);
    g.bezierCurveTo(w * 0.8, -h, w * 1.15, -h * 0.8, w, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#16304f";
    for (const s of [-1, 1]) {
      g.beginPath();
      g.ellipse(-w * 0.25 + s * w * 0.3, -h * 0.68, w * 0.12, w * 0.2, 0, 0, 7);
      g.fill();
    }
  }
  function sprite(im, key, cell, h, flash) {
    const [x, y, w0, h0] = CUT[key]?.[cell] || [0, 0, im.width, im.height];
    const k = h / h0;
    const put = () => g.drawImage(im, x, y, w0, h0, (-w0 * k) / 2, -h, w0 * k, h);
    put();
    if (flash > 0.3) {
      // あたった瞬間、明るくする
      const a = g.globalAlpha;
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 0.7 * a;
      put();
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = a;
    }
  }
  function paint(o) {
    const y = foot(o);
    if (o.kind === "meteor" && o.h0 > 0) {
      g.globalAlpha = 0.4 + 0.35 * Math.abs(Math.sin(o.t * 9));
      g.fillStyle = "#ff5a3c";
      g.beginPath();
      g.ellipse(o.x, ground(o.x) + 3, 44, 9, Math.atan(slope(o.x)), 0, 7);
      g.fill();
      g.globalAlpha = 1;
    } else if (o.h0 > 4) {
      g.globalAlpha = 0.18;
      g.fillStyle = "#0d2550";
      g.beginPath();
      g.ellipse(o.x, ground(o.x) + 4, o.d.w, 6, Math.atan(slope(o.x)), 0, 7);
      g.fill();
      g.globalAlpha = 1;
    }
    if (o.d.glow) K.glow(o.x, y - o.d.h / 2, 110, o.d.glow, 0.55);
    g.save();
    if (o.sink > 0) {
      g.beginPath();
      g.rect(o.x - 120, ground(o.x) - 400, 240, 404);
      g.clip();
    }
    g.globalAlpha = o.a ?? 1;
    g.translate(o.x, y - o.d.h / 2);
    g.rotate(o.rot || 0);
    g.scale(1 + (o.sq || 0), 1 - (o.sq || 0));
    g.translate(0, o.d.h / 2);
    const im = IMG[o.d.art[0]];
    im ? sprite(im, ...o.d.art, o.d.h * (o.d.size || 1.18), o.flash) : o.kind === "daruma" ? daruma(o) : blob(o.d.w, o.d.h, o.d.c, o.flash);
    g.restore();
  }
  function daruma(o) {
    const R = o.d.w + 3;
    g.translate(0, -o.d.h / 2);
    g.lineWidth = 4.5;
    g.strokeStyle = INK;
    g.fillStyle = o.flash > 0.3 ? "#fff" : "#d8392f";
    g.beginPath();
    g.arc(0, 0, R, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = "#fbeed6";
    g.beginPath();
    g.ellipse(-4, -6, R * 0.66, R * 0.56, 0, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = INK;
    for (const x of [-15, 8]) {
      g.beginPath();
      g.arc(x, -7, 5, 0, 7);
      g.fill();
      g.fillRect(x - 9, -21, 18, 5);
    }
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-14, 9);
    g.quadraticCurveTo(-4, 4, 6, 9);
    g.stroke();
    g.strokeStyle = "#ffd23a";
    g.lineWidth = 4;
    for (const x of [-12, 0, 12]) {
      g.beginPath();
      g.moveTo(x, 23);
      g.lineTo(x * 1.1, 34);
      g.stroke();
    }
  }
  function paintBoss() {
    const b = boss;
    const [k, cell] = Array.isArray(b.d.art) ? b.d.art : [b.d.art, null];
    g.save();
    g.globalAlpha = 0.25;
    g.fillStyle = "#0d2550";
    g.beginPath();
    g.ellipse(b.x, ground(b.x) + 5, b.d.w * 1.2, 11, Math.atan(slope(b.x)), 0, 7);
    g.fill();
    g.globalAlpha = 1;
    g.translate(b.x, b.y - b.d.h / 2);
    g.rotate(b.rot || Math.sin(b.t * 2) * 0.03);
    g.translate(b.flash > 0.3 ? 6 : 0, b.d.h / 2);
    IMG[k] ? sprite(IMG[k], k, cell, b.d.h * (b.d.size || 1.2), b.flash) : blob(b.d.w, b.d.h, b.d.c, b.flash);
    g.restore();
    if (b.hp <= 0) return;
    const cy = b.y - b.d.h * 0.55;
    if (b.glow > 0) K.glow(b.x, cy - 30, 190, "255,214,60", 0.55 + Math.sin(K.clock * 14) * 0.25);
    if (b.stun > 0)
      for (let i = 0; i < 4; i++) {
        const a = K.clock * 5 + (i * Math.PI) / 2;
        g.fillStyle = "#ffd23a";
        g.font = "900 34px sans-serif";
        g.textAlign = "center";
        g.fillText("★", b.x + Math.cos(a) * 66, b.y - b.d.h * 1.12 + Math.sin(a) * 15);
      }
    if (b.open > 0) K.glow(b.x, cy, 150, "255,110,150", 0.4 + Math.sin(K.clock * 10) * 0.15);
    for (let i = 0; i < (b.guard > 0 ? b.guard : 0); i++) {
      // 光のバリア
      const a = K.clock * 1.5 + (i * Math.PI) / 2;
      const x = b.x - 40 + Math.cos(a) * 96;
      const y = cy + Math.sin(a) * 92;
      K.glow(x, y, 52, "120,240,255", 0.5);
      if (part("qPart3", 3, x - 30, y - 34, 60, 68)) continue;
      g.fillStyle = "rgba(143,243,255,.55)";
      g.strokeStyle = "#e9fdff";
      g.lineWidth = 4;
      g.beginPath();
      for (let j = 0; j < 6; j++) g.lineTo(x + Math.cos((j * Math.PI) / 3 + 0.52) * 29, y + Math.sin((j * Math.PI) / 3 + 0.52) * 32);
      g.closePath();
      g.fill();
      g.stroke();
    }
  }
  function snowball(x, y, rad, rot = 0) {
    g.fillStyle = "#fff";
    g.strokeStyle = "#2b66a8";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, rad, 0, 7);
    g.fill();
    g.stroke();
    g.strokeStyle = "#a9cff2";
    g.beginPath();
    g.arc(x, y, rad * 0.55, rot, rot + 1.7);
    g.stroke();
  }
  function fireball(o) {
    K.glow(o.x, o.y, o.r * 5, "255,150,40", 0.7);
    const n = calm ? 1 : 4;
    for (let i = n; i >= 0; i--) {
      const k = 1 - i / (n + 1.5);
      g.globalAlpha = 0.35 + 0.65 * k;
      g.fillStyle = ["#fff3a0", "#ffd22e", "#ff9d2e", "#ff6a1f", "#e6381c"][i];
      g.beginPath();
      g.arc(o.x - i * o.r * 0.85, o.y + Math.sin(o.t * 30 + i) * i * 1.6, o.r * (1.15 * k + 0.15), 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  function orb(o) {
    K.glow(o.x, o.y, 60, "226,255,110", 0.7);
    g.fillStyle = "#0f2a52";
    g.strokeStyle = "#d8f55e";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(o.x, o.y, 28, 0, 7);
    g.fill();
    g.stroke();
    if (o.k === "heart") {
      g.fillStyle = "#ff5a7c";
      g.font = "900 34px sans-serif";
      g.textAlign = "center";
      g.fillText("♥", o.x, o.y + 12);
    } else if (o.k === "big") snowball(o.x, o.y, 17);
    else
      for (const [a, b] of [
        [-10, 6],
        [10, 6],
        [0, -9],
      ])
        snowball(o.x + a, o.y + b, 8);
  }
  function paintBad(b) {
    if (b.k === "ball") return snowball(b.x, b.y, b.r, b.t * -9);
    if (b.k === "mochi") {
      const sq = b.rest ? 0.26 : 0;
      g.save();
      g.translate(b.x, b.y);
      if (b.rest) K.glow(0, 0, 62, "255,240,160", 0.5 + Math.sin(K.clock * 9) * 0.2);
      g.scale(1 + sq, 1 - sq);
      if (!part("qPart3", 4, -b.r * 1.15, -b.r, b.r * 2.3, b.r * 2)) {
        g.fillStyle = "#fffdf6";
        g.strokeStyle = INK;
        g.lineWidth = 4;
        g.beginPath();
        g.arc(0, 0, b.r, 0, 7);
        g.fill();
        g.stroke();
      }
      g.restore();
      return;
    }
    if (b.k === "orb" || (b.back && b.k === "block")) {
      K.glow(b.x, b.y, b.r * 2.4, b.back ? "230,255,120" : "90,190,255", 0.75);
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.t * 5);
      if (!part("qPart3", 2, -b.r * 1.1, -b.r * 1.1, b.r * 2.2, b.r * 2.2)) {
        g.fillStyle = "#6cc7ff";
        g.strokeStyle = "#12386e";
        g.lineWidth = 4;
        g.beginPath();
        for (let i = 0; i < 8; i++) g.lineTo(Math.cos(i * 0.785) * b.r * (i % 2 ? 0.92 : 1.05), Math.sin(i * 0.785) * b.r * (i % 2 ? 0.92 : 1.05));
        g.closePath();
        g.fill();
        g.stroke();
        g.strokeStyle = "#e9fbff";
        g.beginPath();
        g.arc(-3, -3, b.r * 0.55, 3.4, 5);
        g.stroke();
      }
      g.restore();
      return;
    }
    if (b.k === "stal") {
      const y0 = ground(b.x);
      g.save();
      if (!b.set) {
        g.globalAlpha = 0.4 + 0.4 * Math.abs(Math.sin(b.t * 12));
        g.fillStyle = "#ff5a6e";
        g.beginPath();
        g.ellipse(b.x, y0 + 3, 30, 8, Math.atan(slope(b.x)), 0, 7);
        g.fill();
        g.globalAlpha = 1;
      }
      g.translate(b.x + (b.wait > 0 ? rnd(-2, 2) : 0), b.y);
      if (part("qPart2", 0, -30, -58, 60, 90)) {
        g.restore();
        return;
      }
      g.lineJoin = "round";
      g.lineWidth = 4;
      g.strokeStyle = "#12386e";
      const l = g.createLinearGradient(-20, 0, 20, 0);
      l.addColorStop(0, "#f2fbff");
      l.addColorStop(0.45, "#a9e4ff");
      l.addColorStop(1, "#4fa9ea");
      g.fillStyle = l;
      g.beginPath();
      g.moveTo(-21, -42);
      g.lineTo(-7, -50);
      g.lineTo(6, -43);
      g.lineTo(21, -47);
      g.lineTo(6, 26);
      g.lineTo(-3, 30);
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = "#ffffffd9";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-10, -36);
      g.lineTo(-4, 6);
      g.stroke();
      g.restore();
      return;
    }
    if (b.k === "bolt") {
      const y0 = ground(b.x);
      g.save();
      g.lineCap = "round";
      if (b.wait > 0) {
        // 落ちる前の、しるし
        g.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(b.t * 14));
        g.fillStyle = "#c9a6ff";
        g.fillRect(b.x - 3, y0 - 700, 6, 700);
        g.fillStyle = "#ffe14a";
        g.beginPath();
        g.ellipse(b.x, y0 + 2, b.r + 8, 9, Math.atan(slope(b.x)), 0, 7);
        g.fill();
      } else {
        const zig = (x0, y1, y2, n, amp) => {
          g.beginPath();
          g.moveTo(x0, y1);
          for (let i = 1; i <= n; i++) g.lineTo(x0 + (i === n ? 0 : rnd(-amp, amp)), lerp(y1, y2, i / n));
        };
        if (b.life > 0.88)
          for (const [w, c] of [
            [22, "#a77bff"],
            [9, "#ffffff"],
          ]) {
            zig(b.x, y0 - 760, y0, 9, 34);
            g.lineWidth = w;
            g.strokeStyle = c;
            g.stroke();
          }
        K.glow(b.x, y0 - 8, 80, "190,150,255", 0.8);
        for (let i = 0; i < 5; i++) {
          g.beginPath();
          const x = b.x + rnd(-b.r, b.r);
          g.moveTo(x, y0);
          g.lineTo(x + rnd(-9, 9), y0 - rnd(8, 18));
          g.lineTo(x + rnd(-9, 9), y0 - rnd(18, 36));
          g.lineWidth = 3.5;
          g.strokeStyle = i % 2 ? "#ffe14a" : "#ffffff";
          g.stroke();
        }
      }
      g.restore();
      return;
    }
    g.save();
    g.lineJoin = "round";
    g.strokeStyle = "#12386e";
    g.fillStyle = "#bfe9ff";
    g.lineWidth = 3.5;
    if (b.k === "icicle") {
      const y0 = ground(b.x);
      // 落ちてくる場所のしるし
      g.globalAlpha = b.wait > 0 ? 0.35 + 0.4 * Math.abs(Math.sin(b.t * 12)) : 0.4;
      g.fillStyle = "#ff5a6e";
      g.beginPath();
      g.ellipse(b.x, y0 + 3, 26, 7, Math.atan(slope(b.x)), 0, 7);
      g.fill();
      g.globalAlpha = 1;
      g.fillStyle = "#bfe9ff";
      g.translate(b.x, b.y);
      if (b.wait > 0) g.translate(rnd(-1.5, 1.5), 0);
      g.beginPath();
      g.moveTo(-15, -40);
      g.lineTo(15, -40);
      g.lineTo(2, 22);
      g.lineTo(-2, 22);
      g.closePath();
    } else if (b.k === "spear") {
      g.translate(b.x, b.y);
      g.rotate(Math.PI + 0.2);
      g.beginPath();
      g.moveTo(34, 0);
      g.lineTo(-24, -11);
      g.lineTo(-14, 0);
      g.lineTo(-24, 11);
      g.closePath();
    } else if (b.k === "wave") {
      g.translate(b.x, ground(b.x) + 4);
      g.rotate(Math.atan(slope(b.x)));
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.moveTo(34, 0);
      g.quadraticCurveTo(24, -44, -12, -52 + Math.sin(b.t * 20) * 4);
      g.quadraticCurveTo(-2, -26, -30, 0);
      g.closePath();
    } else if (b.k === "gale") {
      // 風のかたまり
      g.translate(b.x, ground(b.x) - 30);
      g.strokeStyle = "#2f7a4a";
      for (const [w, c] of [
        [13, "#2f7a4a"],
        [6, "#e6ff9c"],
      ]) {
        g.lineWidth = w;
        g.strokeStyle = c;
        g.lineCap = "round";
        g.beginPath();
        for (let i = 0; i < 15; i++) {
          const a = i * 0.42 - b.t * 13;
          g.lineTo(Math.cos(a) * (4 + i * 1.75), Math.sin(a) * (4 + i * 1.75));
        }
        g.stroke();
      }
      g.restore();
      return;
    } else if (b.k === "beam") {
      K.glow(b.x, b.y, 46, "110,235,255", 0.75);
      g.translate(b.x, b.y);
      g.rotate(0.2);
      g.fillStyle = "#e9fdff";
      g.strokeStyle = "#1f86c9";
      g.lineWidth = 4;
      round(-30, -8, 60, 16, 8);
    } else if (b.k === "block") {
      g.translate(b.x, b.y);
      g.rotate(-b.t * 7);
      g.beginPath();
      g.rect(-24, -24, 48, 48);
    } else {
      g.translate(b.x, b.y);
      g.rotate(b.t * 5);
      g.strokeStyle = "#ffffff";
      g.lineWidth = 5;
      g.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        g.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
        g.lineTo(-Math.cos(a) * 14, -Math.sin(a) * 14);
      }
      g.stroke();
      g.restore();
      return;
    }
    g.fill();
    g.stroke();
    g.restore();
  }

  /* ============================================================
     地図・会話・画面の文字
     ============================================================ */
  $("runOverlay").insertAdjacentHTML(
    "beforebegin",
    `<div id="qHud" hidden><div id="qBoss" hidden><b id="qBossName"></b><i><u id="qBossBar"></u></i></div><button id="qSp" hidden>${icon("spark")}<b>${W.sp}</b></button><div id="qAmmo" aria-hidden="true">${"<i></i>".repeat(8)}</div><div id="qJump" aria-hidden="true">${W.jump}</div><div id="qThrow" aria-hidden="true"><i></i>${W.ball}</div></div>`,
  );
  $("sdCut").insertAdjacentHTML("afterend", `<div id="qCut" aria-hidden="true" hidden><div class="line"></div><img alt=""><b>${W.spName}</b></div>`);
  $("qSp").addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    special();
  });
  $("qSp").addEventListener("click", (e) => (e.stopPropagation(), special()));
  const hudOn = (on) => {
    if (on) $("qCut").querySelector("img").src = BASE + "quest/cutin.webp";
    $("qCut").hidden = true;
    $("qSp").hidden = true;
    $("qHud").hidden = !on;
    $("dash").classList.toggle("quest", on);
  };
  // 地図の点の場所 [左から%, 上から%]。たて長の画面と、横長の画面で変える
  const POS = () =>
    innerHeight > innerWidth * 1.05
      ? [
          [20, 86],
          [64, 80],
          [80, 61],
          [42, 63],
          [18, 48],
          [48, 38],
          [80, 29],
          [44, 17],
        ]
      : [
          [6, 78],
          [18.5, 44],
          [31, 76],
          [43.5, 40],
          [56, 74],
          [68.5, 38],
          [81, 70],
          [93.5, 40],
        ];
  function map() {
    K.rest();
    CONF.gravity = 1500;
    hudOn(false);
    const { clear, best, star, seen } = q8();
    const pos = POS();
    const at = clamp(clear, 0, STAGES.length - 1);
    ui.hidden = false;
    ui.className = "q-map";
    ui.innerHTML =
      `<h2>${W.title}</h2><div class="q-field"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pos.map((p) => p.join()).join(" ")}"/></svg>` +
      STAGES.map((s, i) => {
        const open = K.openAll || i <= clear;
        const got = star[i] || 0;
        const put = `left:${pos[i][0]}%;top:${pos[i][1]}%`;
        return (
          `<button style="${put}" class="stage${i < clear ? " done" : ""}${i === at ? " now" : ""}${s.boss ? " boss" : ""}" data-q="play" data-n="${i}"${open ? "" : " disabled"}><b>${open ? i + 1 : icon("lock")}</b><span>${s.name}</span>` +
          (got || best[i] ? `<small class="st">${[1, 2, 4].map((b) => `<i class="${got & b ? "on" : ""}">★</i>`).join("")}</small>` : "") +
          `</button>` +
          (seen["t" + i] ? `<button style="${put}" class="re" data-q="talk" data-n="${i}" aria-label="${W.replay}">${icon("chat")}</button>` : "")
        );
      }).join("") +
      `<img src="${art("c_ride")}" alt="" style="left:${pos[at][0]}%;top:${pos[at][1]}%"></div>` +
      `<p>${matchMedia("(hover: hover) and (pointer: fine)").matches ? W.howPc : W.how}</p><div class="q-foot">` +
      `<span class="koke">${W.koke} <b>${kokeN()} / ${STAGES.length}</b></span>` +
      `<button class="choice" data-action="dash">${icon("cup")}${W.score}</button><button class="choice" data-wear="open">${icon("gift")}${T("着がえ")}</button></div>`;
  }

  /* 会話：[だれ, 文] を順に出す。スキップで、全部とばす */
  let dlg = null;
  // ボスの絵を、1枚の画像にする
  const faces = {};
  function face(key) {
    if (faces[key]) return faces[key];
    const [k, cell] = [BOSS[key].art].flat();
    const im = IMG[k];
    if (!im) return "";
    const [x, y, w, h] = CUT[k]?.[cell] || [0, 0, im.width, im.height];
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    c.getContext("2d").drawImage(im, x, y, w, h, 0, 0, w, h);
    return (faces[key] = c.toDataURL());
  }
  function line() {
    const [who, text, pic] = dlg.list[dlg.i];
    const b = who === B;
    ui.hidden = false;
    ui.className = "q-talk" + (dlg.cls || "");
    ui.style.backgroundImage = dlg.bg ? `url(${dlg.bg})` : "";
    const src = b ? face(S.boss) : pic || art("stand");
    ui.innerHTML =
      (src ? `<img class="${b ? "foe" : pic ? "bust" : ""}" src="${src}" alt="">` : "") +
      `<div class="q-box"><button class="q-skip" data-q="skip">${W.skip}</button><button class="q-line" data-q="line"><b>${b ? BOSS[S.boss].name : T("やつもりん")}</b><span>${text.replace(/\n/g, "<br>")}</span><i></i></button></div>`;
  }
  function speak(list, done, more = {}) {
    dlg = { list, done, i: 0, ...more };
    line();
  }
  const nextLine = () => (++dlg.i < dlg.list.length ? line() : endTalk());
  function endTalk() {
    const d = dlg;
    dlg = null;
    ui.style.backgroundImage = "";
    d?.done();
  }
  // ステージの始まり。一度見たら、次からは出さない
  // ステージをえらぶ。前のコースの絵は、ここで止める
  function pick(n) {
    if (K.mode !== "title") K.mode = "off";
    S = STAGES[n];
  }
  function talk(n) {
    pick(n);
    speak(
      S.talk.map((t) => [Y, t]),
      () => {
        q8().seen["t" + n] = 1;
        persist();
        play(n);
      },
    );
  }
  // ボスの前：動きを止めて話す
  function chat() {
    const at = boss;
    letGo();
    K.mode = "paused";
    speak(
      S.meet,
      () => {
        q8().seen["b" + S.no] = 1;
        persist();
        ui.hidden = true;
        if (boss === at && K.mode === "paused") K.mode = "run";
      },
      { cls: " mid" },
    );
  }
  // ぜんぶ終わったあとの、お店の場面
  const ENDING = [
    ["joy", L("……ついた。\n「8」の灯り。", "…It's lit.\nThe light of 8.", "……亮了。\n「8」的燈。")],
    [
      "pout",
      L(
        "みんな、明日も来るって。\n伯爵は、夜の見はり番。……にぎやかすぎ。",
        "They're all coming again tomorrow.\nThe Count's our night watch. …Way too lively.",
        "大家說明天還要來。\n伯爵當夜間警衛。……太熱鬧了。",
      ),
    ],
    [
      "joy",
      L(
        "宇宙からでも、ちゃんと見えたよ。\nちっちゃかったけど。",
        "I could see it all the way from space.\nIt was tiny, though.",
        "從宇宙也看得到喔。\n雖然小小的。",
      ),
    ],
    [
      "tere",
      L(
        "……いちばん、きれいだった。\nきみと、見たから……かも。",
        "…It was the prettiest one.\nMaybe… because I saw it with you.",
        "……是最漂亮的。\n也許……是因為跟你一起看。",
      ),
    ],
    ["pout", L("いまの、なし。\n……なしだから。", "Forget I said that.\n…Forget it.", "剛剛的不算。\n……不算啦。")],
  ];
  function ending() {
    speak(
      ENDING.map(([p, t]) => [Y, t, art("in_" + p)]),
      () => {
        ui.className = "q-fin";
        ui.style.backgroundImage = `linear-gradient(#0b245059, #0b2450b3), url(${art("stove")})`;
        ui.innerHTML = `<p>${W.fin2}</p><h2>${W.fin}</h2><button class="big lime" data-q="map">${W.map}</button>`;
      },
      { bg: art("stove") },
    );
  }
  let quick = false; // 確認用：会話を出さない
  function play(n, boss0 = false) {
    pick(n);
    quick = false;
    fromBoss = boss0;
    const at = S;
    ui.className = "sd-load";
    ui.textContent = T("コースを読みこんでいます…");
    loadArt().then(() => {
      if (view !== "dash" || S !== at) return;
      K.quest = quest;
      CONF.gravity = G(0);
      K.begin();
      quest.ready();
    });
  }
  // 会話は、スペース・エンターで進めて、Esc でとばす。地図などでは、キーで滑り出さないようにする
  addEventListener(
    "keydown",
    (e) => {
      if (view !== "dash" || ui.hidden || !ui.className.startsWith("q-")) return;
      if (dlg && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        if (!e.repeat) nextLine();
      } else if (dlg && e.key === "Escape") endTalk();
      e.stopImmediatePropagation();
    },
    true,
  );
  ui.addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]");
    if (!b) return;
    const n = +b.dataset.n;
    const q = b.dataset.q;
    if (q === "line") return nextLine();
    if (q === "skip") return endTalk();
    ui.style.backgroundImage = "";
    if (q === "ending") return ending();
    if (q === "map") map();
    if (q === "play") q8().seen["t" + n] ? play(n) : talk(n);
    if (q === "talk") talk(n);
    if (q === "again") play(S.no);
    if (q === "boss") play(S.no, true);
    if (q === "mid") play(S.no, "mid");
  });
  window.SnowQuest = {
    map,
    ending,
    loadArt,
    play,
    // 確認用：すぐに始める
    play0(n, b = false) {
      S = STAGES[n];
      quick = true;
      fromBoss = b;
      CONF.gravity = G(0);
      K.quest = quest;
      K.begin();
      quest.ready();
    },
    STAGES,
    get now() {
      return { foes, shots, bad, boss, gun, beat, arena, S, won };
    },
    fire,
    special,
    charge,
  };
})();
