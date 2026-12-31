/* ============================================================
   冒険モード ― ぬすまれた「8」の灯り
   （yatsumorin-snow.js のあとに読みこむ。滑る・跳ぶの動きは、スノーボードと同じものを使う）
   ------------------------------------------------------------
   ・地図でステージをえらぶ → 敵をよけたり、雪玉でたおしたりして進む → ボス → ゴール
   ・ステージは STAGES。layout() の中の部品（P.～）と foe("敵の名前") を並べて作る
   ・敵の動きは FOE、ボスの動きは BOSS と ATTACK
   ・記録は memory.quest = { clear: 進んだ数, best: {番号: 秒}, v: 3 }
   ============================================================ */
(() => {
  "use strict";
  const K = window.SnowKit;
  if (!K) return;
  const { g, ui, IMG, CONF, ground, slope, clamp, lerp, rnd, num } = K;
  const q8 = () => {
    const d = (memory.quest ??= { clear: 0, best: {}, v: 3 });
    if (d.v !== 3) {
      // コースの数が変わったので、進んだ所を合わせる（はじめは4つ、つぎは11、いまは8つ）
      d.clear = (d.v === 2 ? [0, 1, 2, 2, 3, 3, 3, 4, 5, 6, 7, 8] : [0, 2, 3, 4, 5])[d.clear] || 0;
      d.best = {};
      d.v = 3;
    }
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
    next: L("つぎのコースへ", "Next course", "前往下一條路線"),
    score: L("得点アタック", "Score attack", "得分挑戰"),
    ura: L("裏の世界", "The Other Side", "裏世界"),
    omote: L("雪山の地図", "Mountain map", "雪山地圖"),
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
    clear: L("コースクリア", "COURSE CLEAR", "過關"),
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

  /* ── コース ──
     1コースに、主役のしかけは1つ。「安全な所で1回ためす → なれる → ほかの物と組み合わせ → 最後に大技」の順に並べる。
     layout の中で使える部品：P.～（スノーボードと同じ部品）、Q.～（冒険だけの部品。下の parts()）、foe("敵の名前", 高さ, 何秒おくれて) */
  const STAGES = [
    {
      name: L("はじめの雪山", "First Slope", "最初的雪山"),
      tod: 0,
      fast: 0.96,
      talk: [
        L("……店の「8」の灯りが、ない。\nぬすまれたの。", "…The shop's “8” light is gone.\nSomebody stole it.", "……店裡「8」的燈不見了。\n被偷走了。"),
        L("足あとは、山の上。\n……とり返しに行く。", "The tracks go up the mountain.\n…I'm getting it back.", "腳印往山上去了。\n……我要去拿回來。"),
        L("べつに、ひとりでも平気だけど。\n……来る？", "I'd be fine on my own.\n…Coming?", "我一個人也沒關係啦。\n……要來嗎？"),
      ],
      after: L("……肩ならし、おわり。\nここからが、本番だから。", "…Warm-up's over.\nThe real thing starts now.", "……熱身結束。\n接下來才是正式的。"),
      layout({ P, Q, foe }) {
        P.flow(6);
        P.rock();
        P.rest(0.6);
        foe("zombie");
        P.rest(1.7);
        P.log(1);
        Q.pipe(0); // ハーフパイプ
        P.item("helmet");
        foe("mole");
        P.rest(1.6);
        Q.spring(); // ばね：まず1回
        P.rocks();
        P.gap(180, true);
        foe("zombie");
        foe("bat", 120, 0.8);
        P.rest(2);
        Q.spring({ pit: 0 }); // 谷をこえる
        P.item("?");
        P.monsters(2);
        Q.branch(
          [
            [1, 0.9],
            [2.1, 0.8, 50],
            [3.1, 1.1, 90],
          ],
          { kind: "cloud", spring: 1, rocks: [1.9], foes: [["zombie", 2.6]], prize: 1 },
        ); // 雲の上の道
        foe("mole");
        foe("mole", 0, 0.9);
        P.rest(2);
        Q.pipe(1);
        P.log(1);
        Q.spring({ pit: 1 });
        P.snowman();
        P.kick(1.2);
      },
    },
    {
      name: L("ロープウェイわたり", "Ropeway Crossing", "跨越纜車"),
      tod: 0,
      fast: 0.98,
      boss: "king",
      art: ["qFoe1", "qFoe5", "gLime", "gTeal", "gCabin"],
      talk: [
        L("つぎは、ゴンドラの屋根の上。\n……ぴょん、って。", "Next, across the gondola roofs.\n…Just hop.", "接下來，從纜車的車頂上過去。\n……輕輕跳過去。"),
        L("ほんとは、ぜったいだめ。\nゲームの中だけ、だからね。", "Never do this for real.\nOnly in the game, okay?", "現實中絕對不行。\n只有遊戲裡可以喔。"),
      ],
      after: L("灯りのかけら、ひとつめ。\n……まあまあ、やるじゃん。", "One piece of the light.\n…Not bad, I guess.", "第一片燈光碎片。\n……還算不錯嘛。"),
      layout({ P, Q, foe }) {
        P.flow(6);
        Q.hop("gondola", [[0.42, 0.62]]); // ためす：止まっている1台
        foe("zombie");
        P.rest(1.7);
        Q.hop("gondola", [
          [0.42, 0.52],
          [0.46, 0.52],
        ]); // なれる
        P.item("?");
        foe("yeti");
        P.rest(1.6);
        Q.hop("gondola", [
          [0.42, 0.52],
          [0.46, 0.52, { amp: 34 }],
        ]); // 上下に動く
        P.rock();
        foe("bat", 90);
        foe("bat", 150, 0.7);
        P.rest(1.9);
        Q.hop("gondola", [
          [0.42, 0.5, { amp: 36 }],
          [0.46, 0.5, { up: 20 }],
          [0.46, 0.5, { amp: 36, ph: 3 }],
        ]); // 組み合わせ
        P.item("?");
        foe("hop");
        foe("zombie", 0, 0.8);
        P.rest(2.1);
        P.log(1);
        Q.hop("gondola", [
          [0.42, 0.48],
          [0.48, 0.46, { up: 34 }],
          [0.46, 0.46, { amp: 40, foe: ["bat", 120] }],
          [0.48, 0.46, { up: 24, amp: 30, ph: 2 }],
          [0.46, 0.5, { token: 1 }],
        ]); // 大技
        P.item("?");
      },
    },
    {
      ridge: 0.48, // 景色の絵の、上から何割の高さを、遠くの丘に合わせるか
      trick: "dark",
      name: L("まっくらの森", "Pitch-Dark Forest", "漆黑森林"),
      tod: 2,
      fast: 1,
      bg: "qForest",
      boss: "patch",
      talk: [
        L("……なんか、寒くない？\nいや、雪山だけど。", "…Isn't it kind of cold?\nI know it's a snowy mountain, but.", "……是不是有點冷？\n雖然這裡是雪山。"),
        L("こわくないから。\n……手、はなさないで。", "I'm not scared.\n…Don't let go of my hand.", "我才不怕。\n……手不要放開。"),
      ],
      after: L("……最後のほう、\nわたし、目つぶってたかも。", "…I might have had my eyes closed\nfor the last part.", "……最後那段，\n我可能一直閉著眼睛。"),
      layout({ P, Q, foe }) {
        P.flow(6);
        foe("lamp", 120);
        P.rest(1.6);
        foe("hop");
        P.rest(1.7);
        Q.branch(
          [
            [1, 1.1],
            [2.4, 1],
          ],
          { rocks: [1.9], spring: 1 },
        ); // ためす：上の道と、下の道
        foe("ghost", 60);
        P.rest(1.7);
        P.item("?");
        Q.door(70); // 雪玉でレバーをたおすと、門が開く
        foe("lamp", 130);
        foe("zombie", 0, 0.7);
        P.rest(2.1);
        Q.branch(
          [
            [1, 0.9],
            [2.2, 0.9],
            [3.4, 0.9],
          ],
          {
            rocks: [1.7, 3],
            foes: [
              ["zombie", 2.4],
              ["hop", 3.6],
            ],
            spring: 1,
          },
        ); // なれる
        Q.door(150);
        P.gap(220, true);
        foe("ghost", 50);
        foe("lamp", 130, 0.5);
        foe("hop", 0, 1);
        P.rest(2.3);
        P.item("?");
        Q.branch(
          [
            [1, 0.8],
            [2.05, 0.8, 40],
            [3.1, 0.8, 80],
            [4.2, 1],
          ],
          {
            rocks: [1.8, 3.6],
            foes: [
              ["zombie", 2.6],
              ["ghost", 3.4, 40],
            ],
            spring: 1,
          },
        ); // 組み合わせ
        foe("lamp", 120);
        foe("ghost", 60, 0.6);
        foe("zombie", 0, 1.2);
        foe("witch", 150, 1.9);
        P.rest(2.9);
        Q.door(190);
        P.tall();
        foe("hop");
        foe("ghost", 90, 0.8);
        P.rest(2);
        P.item("?");
      },
    },
    {
      ridge: 0.5,
      trick: "drip",
      name: L("氷の洞くつ", "Ice Cavern", "冰之洞窟"),
      tod: 0,
      fast: 1.02,
      bg: "qCave",
      plant: "ice",
      boss: "yuki",
      talk: [
        L("きれい……。\nって、見とれてる場合じゃないから。", "Beautiful…\nNo. No time for staring.", "好漂亮……。\n不對，現在不是看呆的時候。"),
        L("橋、古いみたい。\n……止まったら、落ちるよ。", "The bridges look old.\n…Stop and you'll fall.", "橋好像很舊。\n……停下來就會掉下去喔。"),
      ],
      after: L(
        "雪女、「また来てね」だって。\n……さみしかったのかな。",
        "The Snow Woman said “come again.”\n…Maybe she was lonely.",
        "雪女說「再來玩喔」。\n……她是不是很寂寞啊。",
      ),
      layout({ P, Q, foe }) {
        P.flow(6);
        Q.bridge(9); // くずれる橋
        foe("ski");
        P.rest(1.6);
        Q.rails([
          [0.12, 1.3],
          [0.4, 1.3],
        ]); // レール
        P.item("?");
        foe("kappa");
        P.rest(1.7);
        Q.bridge(14, { skip: [6, 7, 8] });
        foe("knight");
        foe("bat", 110, 1);
        P.rest(2.2);
        Q.rails([
          [0.12, 1.1],
          [0.35, 1.5, 0, { up: 1 }],
          [0.4, 1.1],
        ]); // 上のレールと、下のレール
        P.item("?");
        foe("lump");
        P.rest(1.9);
        Q.fly(3.4, [
          [1.2, 130, 225],
          [2.4, 200, 225],
        ]); // 下からの風：おしている間、うかぶ
        foe("yeti");
        foe("ski", 0, 1);
        P.rest(2.1);
        Q.bridge(16, { ahead: [8, 9, 10] }); // 目の前が、くずれる
        P.item("?");
        foe("witch", 150);
        P.rest(1.8);
        Q.fly(
          4.8,
          [
            [1.2, 110, 205],
            [2.4, 210, 205],
            [3.6, 120, 205],
          ],
          { foes: [["ghost", 4.3, 110]] },
        );
        P.item("?");
      },
    },
    {
      ridge: 0.44,
      trick: "bolt",
      name: L("回る氷の城", "Castle of Spinning Ice", "旋轉冰之城"),
      tod: 1,
      storm: 0.3,
      fast: 1.05,
      bg: "qCastle",
      boss: "count",
      talk: [
        L("着いた。\n……趣味、わるいお城。", "We're here.\n…What a tacky castle.", "到了。\n……品味真差的城堡。"),
        L("これで、最後。\n……終わったら、ココアね。", "This is the last one.\n…Cocoa after this, okay?", "這是最後了。\n……結束之後，去喝熱可可喔。"),
      ],
      after: L(
        "「夜が暗くて、さみしかった」って。\n……ばか。そう言えばいいのに。",
        "“The night was dark and I was lonely.”\n…Idiot. You could have just said so.",
        "他說「晚上太暗，很寂寞」。\n……笨蛋。直接說不就好了。",
      ),
      layout({ P, Q, foe }) {
        P.flow(6);
        Q.bar("low"); // ためす：低い → 跳ぶ
        foe("mummy");
        P.rest(1.6);
        Q.bar("high"); // 高い → 跳ばない
        P.item("?");
        foe("wolf");
        P.rest(1.8);
        Q.bar("low");
        Q.bar("high");
        foe("knight");
        P.rest(1.8);
        Q.cannon();
        Q.bar("low");
        P.item("?");
        foe("mummy");
        foe("bat", 130, 0.8);
        P.rest(2.1);
        Q.hop("ice", [
          [0.42, 0.55],
          [0.46, 0.55, { amp: 30 }],
        ]);
        Q.bar("high");
        Q.bar("low");
        foe("lump");
        foe("dragon", 130, 1);
        P.rest(2.2);
        P.item("?");
        Q.bridge(14, { skip: [6, 7, 8] });
        Q.bar("low");
        Q.bar("low");
        Q.bar("high");
        P.item("?");
      },
    },
    /* ── 裏の世界 ── */
    {
      ridge: 0.665,
      name: L("空の上", "Above the Clouds", "天空之上"),
      tod: 0,
      fast: 1.03,
      bg: "qSky",
      bare: 1,
      boss: "thunder",
      art: ["qFoe3"],
      talk: [
        L("「8」の灯り、\nまた、ちかちかしてる。", "The light of 8…\nIt's flickering again.", "「8」的燈，\n又在閃了。"),
        L(
          "裏側に、階段があった。\n……空まで、続いてるみたい。",
          "There were stairs behind it.\n…They go all the way up to the sky.",
          "後面有樓梯。\n……好像一直通到天空。",
        ),
        L("行く。\n……きみも、くるよね？", "I'm going.\n…You're coming too, right?", "我要去。\n……你也會來吧？"),
      ],
      after: L(
        "雷さま、くしゃみが止まらなくて、\n鳴らしちゃってたんだって。\n……お大事に。",
        "The thunder god couldn't stop sneezing.\nThat's what the noise was.\n…Get well soon.",
        "雷神說他一直打噴嚏，\n才會不停打雷。\n……請多保重。",
      ),
      layout({ P, Q, foe }) {
        P.flow(6);
        Q.hop("cloud", [
          [0.42, 0.7],
          [0.44, 0.7],
        ]);
        foe("teru", 90);
        P.rest(1.6);
        Q.hop("cloud", [
          [0.42, 0.55],
          [0.46, 0.55, { amp: 34 }],
          [0.46, 0.55, { crumble: 0.32 }],
        ]);
        P.item("?");
        foe("frog", 170);
        foe("wind", 0, 0.8);
        P.rest(2.1);
        Q.spring({ pit: 1, foes: [["teru", 1.5, 150]] });
        foe("cloud", 330);
        P.rest(1.8);
        Q.branch(
          [
            [1, 0.9],
            [2.1, 0.8, 50],
            [3.1, 0.8, 90],
            [4.1, 1.1, 60],
          ],
          { kind: "cloud", spring: 1, rocks: [], foes: [["wind", 2.8]], prize: 1 },
        );
        P.item("?");
        foe("frog", 150);
        foe("teru", 100, 0.8);
        P.rest(2);
        Q.fly(4.4, [], {
          foes: [
            ["teru", 1.6, 130],
            ["frog", 2.4, 220],
            ["teru", 3.4, 110],
          ],
        });
        foe("cloud", 330);
        foe("wind", 0, 1.1);
        P.rest(2.4);
        P.item("?");
        Q.hop("cloud", [
          [0.42, 0.5],
          [0.46, 0.48, { up: 30, crumble: 0.32 }],
          [0.46, 0.48, { up: 60, crumble: 0.32 }],
          [0.46, 0.48, { amp: 36, up: 30 }],
          [0.46, 0.55, { token: 1 }],
        ]);
        P.item("?");
      },
    },
    {
      ridge: 0.655,
      name: L("AIの街", "City of the Lonely AI", "AI之城"),
      tod: 2,
      fast: 1.05,
      bg: "qCity",
      bare: 1,
      boss: "ai",
      art: ["qFoe3", "qFoe4"],
      talk: [
        L("……だれもいない街。\n画面だけが、光ってる。", "…A city with nobody in it.\nOnly the screens are lit.", "……沒有人的城市。\n只有螢幕在發光。"),
        L("しずかすぎて、\n……なんか、やだ。手、かして。", "It's too quiet.\n…I don't like it. Give me your hand.", "太安靜了，\n……有點討厭。手借我。"),
      ],
      after: L(
        "「だれも、名前をよんでくれない」って。\n……わたしが、よぶ。たまになら。",
        "“Nobody ever calls my name,” it said.\n…I'll call it. Sometimes.",
        "它說「沒有人叫我的名字」。\n……我來叫。偶爾的話。",
      ),
      layout({ P, Q, foe }) {
        P.flow(6);
        Q.hop("data", [[0.42, 0.65, { ghost: 1 }]]);
        foe("robo");
        P.rest(1.7);
        Q.hop("data", [
          [0.42, 0.55, { ghost: 1 }],
          [0.46, 0.55, { ghost: 1 }],
        ]);
        P.item("?");
        foe("tv");
        foe("cam", 130, 0.8);
        P.rest(2.1);
        Q.bar("low");
        foe("plug");
        P.rest(1.8);
        Q.hop("data", [
          [0.42, 0.5, { ghost: 1 }],
          [0.46, 0.5, { ghost: 1, up: 30 }],
          [0.46, 0.5, { ghost: 1, amp: 34 }],
        ]);
        Q.bar("high");
        P.item("?");
        foe("robo");
        foe("robo", 0, 0.8);
        P.rest(2);
        Q.rails([
          [0.12, 1.1],
          [0.4, 1.4, 0, { up: 1, foe: ["cam", 150] }],
          [0.4, 0.9],
        ]);
        foe("tv");
        foe("plug", 0, 1);
        P.rest(2.2);
        P.item("?");
        Q.bar("low");
        Q.bar("high");
        Q.hop("data", [
          [0.42, 0.48, { ghost: 1 }],
          [0.46, 0.46, { ghost: 1, up: 30 }],
          [0.46, 0.46, { ghost: 1, up: 60 }],
          [0.46, 0.46, { ghost: 1, up: 20 }],
          [0.46, 0.55, { ghost: 1, token: 1 }],
        ]);
        P.item("?");
      },
    },
    {
      ridge: 0.645,
      name: L("宇宙", "Outer Space", "宇宙"),
      tod: 2,
      fast: 1.06,
      grav: 0.74, // ふわっと高く跳べる
      bg: "qSpace",
      bare: 1,
      boss: "moon",
      art: ["qFoe4"],
      talk: [
        L("……宇宙。\nスノボで来るとこじゃ、ない。", "…Space.\nNot exactly a snowboarding spot.", "……宇宙。\n這不是滑雪板該來的地方。"),
        L(
          "体が、ふわふわする。\n……飛んでっちゃうから、つかまえてて。",
          "I feel all floaty.\n…Hold on to me, or I'll drift away.",
          "身體輕飄飄的。\n……我會飛走的，抓住我。",
        ),
      ],
      after: L(
        "月の王さま、おもちをくれた。\n……きみのぶんも、ちゃんとあるから。",
        "The Moon King gave us mochi.\n…Yes, there's some for you, too.",
        "月之王送了我們麻糬。\n……也有你的份啦。",
      ),
      layout({ P, Q, foe }) {
        P.flow(6);
        Q.hop("moon", [
          [0.62, 0.7],
          [0.66, 0.7],
        ]);
        foe("pen");
        P.rest(1.8);
        foe("meteor", 380);
        P.rest(1.4);
        Q.hop("moon", [
          [0.62, 0.55, { amp: 36 }],
          [0.66, 0.55, { up: 40 }],
          [0.66, 0.55],
        ]);
        P.item("?");
        foe("ufo", 190);
        foe("octo", 100, 1);
        P.rest(2.3);
        Q.fly(
          4.6,
          [
            [1.3, 120, 215],
            [2.6, 210, 215],
          ],
          { foes: [["octo", 3.7, 150]] },
        );
        foe("pen");
        foe("meteor", 380, 0.6);
        P.rest(2.1);
        P.item("?");
        Q.bar("low");
        Q.spring({ pit: 1, foes: [["octo", 1.7, 200]] });
        foe("ufo", 200);
        P.rest(1.9);
        Q.bridge(14, { ahead: [6, 7, 8] });
        P.item("?");
        foe("pen");
        foe("octo", 90, 0.9);
        P.rest(2.2);
        Q.hop("moon", [
          [0.62, 0.5],
          [0.66, 0.46, { up: 40, crumble: 0.4 }],
          [0.68, 0.46, { up: 80, crumble: 0.4 }],
          [0.68, 0.46, { amp: 40, up: 40 }],
          [0.66, 0.6, { token: 1 }],
        ]);
        P.item("?");
      },
    },
  ];
  const URA = 5; // ここから先は、裏の世界
  STAGES.forEach((s, i) => (s.no = i));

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
        if (o.cd < 0 && o.x - K.r.x > 200 && (o.n = (o.n || 0) + 1) < 3) {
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
        o.x -= 90 * dt;
        o.h0 -= 175 * dt;
        o.rot = -0.42;
        if (o.h0 <= 0) {
          o.dead = 1;
          K.puff(o.x, ground(o.x), 20, 340);
          K.snd.play("smash");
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
      hp: 13,
      c: "#d7ecfb",
      set: ["lob", "wave", "lob", "wave2"],
      high: 0,
    },
    patch: {
      name: L("つぎはぎの大男", "The Patchwork Giant", "縫補巨人"),
      art: ["qFoe2", 2],
      size: 1.3,
      w: 70,
      h: 190,
      hp: 20,
      c: "#9bb08d",
      set: ["roll", "lob3", "wave", "roll2"],
      high: 0,
    },
    yuki: {
      name: L("雪女", "The Snow Woman", "雪女"),
      art: "qYuki",
      w: 52,
      h: 190,
      hp: 24,
      c: "#bfe4ff",
      set: ["spears", "rain", "breath", "spears"],
      high: 46,
    },
    count: {
      name: L("ドラキュラ伯爵", "Count Dracula", "德古拉伯爵"),
      art: "qCount",
      w: 58,
      h: 200,
      hp: 21,
      c: "#4a3a5e",
      set: ["bats", "spears", "swoop", "rain", "wave2"],
      high: 30,
    },
    thunder: {
      name: L("雷さま", "The Thunder God", "雷神"),
      art: "qThunder",
      size: 1.36,
      w: 66,
      h: 200,
      hp: 22,
      c: "#8f86c9",
      set: ["bolts", "spears", "bolts3", "lob"],
      high: 26,
    },
    ai: {
      name: L("さみしいAI", "The Lonely AI", "寂寞的AI"),
      art: "qAi",
      size: 1.3,
      w: 64,
      h: 196,
      hp: 32,
      c: "#efe9e2",
      set: ["cams", "beams", "roll2", "rain"],
      high: 0,
    },
    moon: {
      name: L("月の王さま", "The Moon King", "月之王"),
      art: "qMoon",
      size: 1.36,
      w: 72,
      h: 210,
      hp: 22,
      c: "#ffffff",
      set: ["wave", "mochi", "meteors", "wave", "roll"],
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
    bolts: () => (zap(1.5), 2.5),
    bolts3: () => {
      for (let i = 0; i < 3; i++) zap(1.4 + i * 1.15, 0.8 + i * 0.95);
      return 5;
    },
    beams: (b) => {
      [44, 132, 44].forEach((h, i) =>
        wait(() => bad.push({ k: "beam", x: b.x - 50, y: ground(b.x) - h, vx: V() - 330, vy: V() * 0.2, g: 0, r: 12, t: 0 }), i * 0.72),
      );
      return 3;
    },
    cams: (b) => (wait(() => add("cam", b.x - 20, 150), 0.1), 2.6),
    mochi: (b) => {
      for (let i = 0; i < 2; i++) wait(() => lob(b.x - 60, b.y - b.d.h * 0.8, 1.05, 24), i * 1.1);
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
    }, 0.45);
  }

  const add = (kind, x, h = 0) => {
    const d = FOE[kind];
    foes.push({ kind, d, x, h0: h, base: h, hp: d.hp, t: 0, seed: rnd(0, 6), rot: 0 });
  };

  /* 雪玉を投げる。6発までで、滑っているともどる。長おししてはなすと、大玉（3発ぶん） */
  const AMMO = 6;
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
  const reload = (n) => (gun.ammo = Math.min(AMMO, gun.ammo + n));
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
    const u = (r.x - 900) / (arena - 900);
    const on = playing && !boss && !won;
    const want = S.trick === "dark" && on && ((u > 0.3 && u < 0.58) || (u > 0.7 && u < 0.93)) ? 1 : 0;
    dark = clamp(dark + (want ? dt : -dt) * 1.1, 0, 1);
    const go = on && u > 0.22 && u < 0.95 && (S.trick === "drip" || S.trick === "bolt");
    if ((want || go) && !told) {
      told = true;
      K.say(W[S.trick]);
    }
    if (!go || (trickT -= dt) > 0) return;
    // どちらも、少し先の決まった場所に落ちて、しばらく残る。跳びこえるか、雪玉でこわす
    const ice = S.trick === "drip";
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
      branch(list, { kind = "wood", rocks = [], foes: low = [], spring = 0, prize = 0 } = {}) {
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
          if (i === list.length - 1) prize ? put("item", x + s * l * 0.6, 0, { kind: "?", y: y - 60 }) : coin("token", x + s * l * 0.9, y - 50);
          else coin("token", x + s * (l + (list[i + 1][0] - t - l) / 2), y - 110);
        });
        for (const u of rocks) put("rock1", a + s * u);
        for (const [f, u, h] of low) foeAt(f, a + s * u, h);
      },
      // 上昇風：おしている間、うかぶ。gates = [[場所, すき間の真ん中の高さ, すき間の大きさ]]
      fly(len, gates, { foes: list = [] } = {}) {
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
    spring: (o, w) => DECK[S.bg === "qSky" ? "cloud" : S.bg === "qSpace" ? "moon" : "plank2"](o, w),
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
      const laser = S.bg === "qCity";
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
      const rock = S.bg === "qSpace";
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
        }
      return n;
    },
    get fast() {
      return S?.fast || 1;
    },
    get plant() {
      return S.plant;
    },
    get bare() {
      return S.bare;
    },
    chaseName: W.slide,
    // 雪崩：雪けむりの大きなかべ
    chase(b) {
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
      return S.no < URA ? "COURSE " + (S.no + 1) : "SPECIAL " + (S.no - URA + 1);
    },
    get course() {
      return { tod: [S.tod, S.tod, S.tod], storm: [S.storm || 0, S.storm || 0, S.storm || 0], zone: [S.name, S.name, S.name] };
    },
    // 投げているあいだのコマ（0 ふりかぶる・1 投げた・2 空中）
    get throwing() {
      if (!gun || K.mode !== "run") return -1;
      return gun.pose > 0 ? (K.r.on ? 1 : 2) : gun.hold && gun.ht > 0.2 && K.r.on ? 0 : -1;
    },
    layout(k) {
      k.open();
      const foe = (kind, h = 0, late = 0) => k.ob.push({ t: "foe", kind, h, x: k.X() + k.V() * (0.9 + late), y: 0 });
      S.layout({ ...k, foe, Q: parts(k) });
      // 使わない区切り。点の表示をこわさないように、場所だけ入れておく
      k.next(1);
      k.next(2);
      arena = k.X();
      if (S.boss) k.run(PERIOD * 2 + 1800, 0.2);
      else {
        k.P.flow(8, true);
        k.run(500, 0.2);
      }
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
      gun = { cd: 0, pose: 0, three: 0, big: 0, hold: 0, ht: 0, sp: 0, use: 0, ammo: AMMO, re: 0, dry: 0 };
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
      if (S.no) C.deco = C.deco.filter((o) => !/^house/.test(o.t));
      C.deco = C.deco.filter((o) => !K.isHole(o.x) && !K.isHole(o.x - 50) && !K.isHole(o.x + 50));
      if (S.plant) C.deco = C.deco.map((o) => (/^pine/.test(o.t) ? { ...o, t: S.plant } : o));
      if (S.bare) C.deco = C.deco.filter((o) => !/^(pine|ice|flag|lamp)/.test(o.t));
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
        K.st.zone = half ? 0 : 2;
        if (half) K.r.inv = 2;
      }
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
          if (!b.dead && b.k !== "wave" && b.k !== "bolt" && !(b.wait > 0) && Math.hypot(b.x - s.x, b.y - s.y) < b.r + s.r + 6) {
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
          boss.hp -= s.pow + (s.hot ? 0.25 : 0);
          boss.flash = 1;
          K.gain(100, null);
          K.puff(s.x, s.y, 10, 240);
          K.snd.play("star", 1 + (boss.hits = (boss.hits || 0) + 1));
          if (boss.hp <= 0) down();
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
      const im = S.bg && IMG[S.bg];
      if (!im) return false;
      const { VW, VH, HY } = K.size;
      const k = Math.max((HY * 1.03) / (im.height * S.ridge), (VW * 1.14) / im.width);
      const pan = clamp((K.r.x - 900) / (arena - 900 || 1), 0, 1);
      g.fillStyle = "#0b1836";
      g.fillRect(0, 0, VW, VH);
      g.drawImage(im, -(im.width * k - VW) * pan, HY - im.height * k * S.ridge, im.width * k, im.height * k);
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
        [...e.children].forEach((d, i) => d.classList.toggle("on", free() || i < gun.ammo));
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
      if (goal) {
        d.clear = Math.max(d.clear, S.no + 1);
        d.best[S.no] = Math.min(d.best[S.no] || 9999, +t.toFixed(1));
        persist();
      }
      const canBoss = !goal && (boss || fromBoss === true);
      const again = canBoss ? "boss" : half ? "mid" : "again";
      ui.hidden = false;
      ui.className = "q-end";
      ui.innerHTML =
        `<div class="q-card ${goal ? "win" : ""}"><h2>${goal ? W.clear : W.lose}</h2>` +
        (goal
          ? `<p class="q-say">${S.after.replace(/\n/g, "<br>")}</p><dl><div><dt>${W.time}</dt><dd>${t.toFixed(1)} s</dd></div><div><dt>${W.beat}</dt><dd>${beat}</dd></div></dl>`
          : "") +
        `<div class="q-btn">` +
        (goal
          ? S.no + 1 !== URA && S.no + 1 < STAGES.length
            ? `<button class="big lime" data-q="play" data-n="${S.no + 1}">${W.next}</button>`
            : `<button class="big lime" data-q="ending" data-i="0">${W.end}</button>`
          : `<button class="big lime" data-q="${again}">${W[again]}</button>`) +
        (goal && (S.no + 1 === URA || S.no + 1 >= STAGES.length) ? "" : `<button class="choice" data-q="map">${W.map}</button>`) +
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
    boss = { d, x: K.r.x + 900, y: 0, h0: d.high, hp: d.hp, t: 0, cd: 2.4, n: 0, todo: [], flash: 0, inT: 0 };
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
          b.cd = ATTACK[b.d.set[b.n++ % b.d.set.length]](b) * rage;
        }
        if (Math.abs(b.x - r.x) < b.d.w + 10 && r.y > b.y - b.d.h + 10 && r.y - 80 < b.y) harm();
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
      ["qThrow", "qPart1", "qPart2", ...(S.art || ["qFoe1", "qFoe2", "qFoe5"]), S.bg, boss]
        .filter((k) => k && !IMG[k])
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
    if (o.h0 > 4) {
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
    im ? sprite(im, ...o.d.art, o.d.h * (o.d.size || 1.18), o.flash) : blob(o.d.w, o.d.h, o.d.c, o.flash);
    g.restore();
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
    `<div id="qHud" hidden><div id="qBoss" hidden><b id="qBossName"></b><i><u id="qBossBar"></u></i></div><button id="qSp" hidden>${icon("spark")}<b>${W.sp}</b></button><div id="qAmmo" aria-hidden="true">${"<i></i>".repeat(AMMO)}</div><div id="qJump" aria-hidden="true">${W.jump}</div><div id="qThrow" aria-hidden="true"><i></i>${W.ball}</div></div>`,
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
  const POS = () => {
    const tall = innerHeight > innerWidth * 1.05;
    return {
      main: tall
        ? [
            [20, 85],
            [68, 74],
            [46, 50],
            [74, 36],
            [42, 17],
          ]
        : [
            [9, 78],
            [29, 46],
            [50, 74],
            [70, 42],
            [90, 62],
          ],
      ura: tall
        ? [
            [24, 80],
            [70, 58],
            [36, 32],
          ]
        : [
            [18, 74],
            [50, 50],
            [82, 34],
          ],
    };
  };
  function map(page = -1) {
    K.rest();
    CONF.gravity = 1500;
    hudOn(false);
    const { clear, best } = q8();
    const far = K.openAll || clear >= URA; // 裏の世界に行ける
    if (page !== 0 && page !== 1) page = S && S.no >= URA ? 1 : 0;
    if (!far) page = 0;
    const from = page ? URA : 0;
    const list = page ? STAGES.slice(URA) : STAGES.slice(0, URA);
    const pos = POS()[page ? "ura" : "main"];
    const at = clamp(clear - from, 0, list.length - 1);
    ui.hidden = false;
    ui.className = "q-map" + (page ? " ura" : "");
    ui.innerHTML =
      `<h2>${page ? W.ura : W.title}</h2><div class="q-field"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pos.map((p) => p.join()).join(" ")}"/></svg>` +
      list
        .map((s, i) => {
          const open = K.openAll || s.no <= clear;
          return `<button style="left:${pos[i][0]}%;top:${pos[i][1]}%" class="${s.no < clear ? "done" : ""}${i === at ? " now" : ""}${s.boss ? " boss" : ""}" data-q="play" data-n="${s.no}"${open ? "" : " disabled"}><b>${open ? i + 1 : icon("lock")}</b><span>${s.name}</span>${best[s.no] ? `<small>${best[s.no]} s</small>` : ""}</button>`;
        })
        .join("") +
      `<img src="${art("c_ride")}" alt="" style="left:${pos[at][0]}%;top:${pos[at][1]}%"></div>` +
      `<p>${matchMedia("(hover: hover) and (pointer: fine)").matches ? W.howPc : W.how}</p><div class="q-foot">` +
      (far ? `<button class="choice far" data-q="map" data-p="${page ? 0 : 1}">${icon("spark")}${page ? W.omote : W.ura}</button>` : "") +
      `<button class="choice" data-action="dash">${icon("cup")}${W.score}</button><button class="choice" data-wear="open">${icon("gift")}${T("着がえ")}</button></div>`;
  }
  // 始まる前の会話
  function talk(n, i = 0) {
    S = STAGES[n];
    if (i >= S.talk.length) return play(n);
    ui.hidden = false;
    ui.className = "q-talk";
    ui.innerHTML = `<img src="${art("stand")}" alt=""><button class="q-line" data-q="talk" data-n="${n}" data-i="${i + 1}"><b>${T("やつもりん")}</b><span>${S.talk[i].replace(/\n/g, "<br>")}</span><i></i></button>`;
  }
  // ぜんぶ終わったあとの、お店の場面
  const ENDING1 = [
    L("……ついた。\n「8」の灯り。", "…It's lit.\nThe light of 8.", "……亮了。\n「8」的燈。"),
    L(
      "伯爵、明日からうちで働くって。\n夜の、見はり番。",
      "The Count starts working here tomorrow.\nNight watch.",
      "伯爵說，明天開始來店裡工作。\n當夜間警衛。",
    ),
    L("さみしいなら、\nはじめから、そう言えばいいのに。", "If you're lonely,\njust say so from the start.", "寂寞的話，\n一開始就說不就好了。"),
    L("……なに。その顔。\nわたしは、さみしくないし。", "…What's that look?\nI'm not lonely.", "……幹嘛，那什麼表情。\n我才不寂寞。"),
    L("……きみが、いるから。", "…Because you're here.", "……因為有你在。"),
  ];
  // 裏の世界も、ぜんぶ終わったあと
  const ENDING2 = [
    L("……帰ってきた。\n灯り、もう、ちかちかしてない。", "…We're back.\nThe light isn't flickering anymore.", "……回來了。\n燈已經不閃了。"),
    L(
      "雷さまも、AIも、月の王さまも、\nまた来るって。……にぎやかすぎ。",
      "The thunder god, the AI, the Moon King…\nThey all say they'll visit. …Way too lively.",
      "雷神、AI、還有月之王，\n都說會再來。……太熱鬧了。",
    ),
    L("宇宙から見たら、うちの灯り、\nちゃんと見えたよ。", "I could see our light\nall the way from space.", "從宇宙看過來，\n也看得到我們店的燈喔。"),
    L("ちっちゃかったけど。\n……いちばん、きれいだった。", "It was tiny.\n…But it was the prettiest one.", "雖然小小的。\n……但是最漂亮的。"),
    L(
      "……きみと、見たから。\nいまの、なし。なしだから。",
      "…Because I saw it with you.\nForget I said that. Forget it.",
      "……因為是跟你一起看的。\n剛剛的不算。不算啦。",
    ),
  ];
  function ending(i) {
    ui.hidden = false;
    const ENDING = S && S.no >= URA ? ENDING2 : ENDING1;
    if (i >= ENDING.length) {
      ui.className = "q-fin";
      ui.style.backgroundImage = `linear-gradient(#0b245059, #0b2450b3), url(${art("stove")})`;
      ui.innerHTML = `<p>${W.fin2}</p><h2>${W.fin}</h2><button class="big lime" data-q="map" data-p="1">${W.map}</button>`;
      return;
    }
    ui.className = "q-talk";
    ui.style.backgroundImage = `url(${art("stove")})`;
    ui.innerHTML = `<img class="bust" src="${art("in_" + ["joy", "joy", "pout", "pout", "tere"][i])}" alt=""><button class="q-line" data-q="ending" data-i="${i + 1}"><b>${T("やつもりん")}</b><span>${ENDING[i].replace(/\n/g, "<br>")}</span><i></i></button>`;
  }
  function play(n, boss0 = false) {
    S = STAGES[n];
    fromBoss = boss0;
    const at = S;
    ui.className = "sd-load";
    ui.textContent = T("コースを読みこんでいます…");
    loadArt().then(() => {
      if (view !== "dash" || S !== at) return;
      K.quest = quest;
      CONF.gravity = 1500 * (S.grav || 1);
      K.begin();
      quest.ready();
    });
  }
  ui.addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]");
    if (!b) return;
    const n = +b.dataset.n;
    ui.style.backgroundImage = "";
    if (b.dataset.q === "ending") return ending(+b.dataset.i);
    if (b.dataset.q === "map") map(b.dataset.p ? +b.dataset.p : -1);
    if (b.dataset.q === "play") talk(n);
    if (b.dataset.q === "talk") talk(n, +b.dataset.i);
    if (b.dataset.q === "again") play(S.no);
    if (b.dataset.q === "boss") play(S.no, true);
    if (b.dataset.q === "mid") play(S.no, "mid");
  });
  window.SnowQuest = {
    map,
    ending,
    loadArt,
    play,
    // 確認用：すぐに始める
    play0(n, b = false) {
      S = STAGES[n];
      fromBoss = b;
      CONF.gravity = 1500 * (S.grav || 1);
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
