/* ============================================================
   冒険モード ― 「8」の灯りを、さがしに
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
    // お話を書き直したので、前に見た人にも、もう一度出す
    if (d.story !== 2) {
      for (const k of Object.keys(d.seen)) if (/^[tbm]\d/.test(k)) delete d.seen[k];
      d.story = 2;
    }
    return d;
  };

  /* ── ことば ── */
  const W = {
    title: L("「8」の灯りを、さがしに", "In Search of the Light of 8", "尋找「8」的燈光"),
    go: L("出発", "Go", "出發"),
    again: L("もう一度", "Try again", "再試一次"),
    boss: L("ボスのつづきから", "Continue the boss fight", "從頭目戰繼續"),
    here: L("旗から、もう一回", "Again from the flag", "從旗子再來一次"),
    first: L("さいしょから", "From the start", "從頭開始"),
    flag: L("旗が立った！", "Checkpoint!", "旗子立起來了！"),
    flagSay: L("やられても、ここから。", "If you wipe out, you start here.", "就算摔倒，也從這裡開始。"),
    life: L("ハート", "Hearts", "愛心"),
    life0: L("しなない", "No game over", "不會失敗"),
    life5: L("♥5つ", "5 hearts", "5顆愛心"),
    life3: L("♥3つ", "3 hearts", "3顆愛心"),
    map: L("地図にもどる", "Back to map", "回到地圖"),
    next: L("つぎのステージへ", "Next stage", "前往下一關"),
    score: L("スノーボード", "Snowboard", "單板滑雪"),
    trip: L("旅の8ステージ", "The 8-stage journey", "旅程8關"),
    classic: L("前のステージ", "Classic courses", "之前的關卡"),
    skip: L("スキップ", "Skip", "跳過"),
    replay: L("会話", "Talk", "對話"),
    horde: L("うしろ！　ゾンビの大群！", "Behind you! Zombies!", "後面！殭屍大軍！"),
    koke: L("かくしこけし", "Hidden kokeshi", "隱藏木芥子"),
    kokeSay: L("こけし。……かわいい。", "A kokeshi doll. …Cute.", "木芥子。……好可愛。"),
    egg: L("温泉たまご", "Onsen egg", "溫泉蛋"),
    noHit: L("ノーミス", "No damage", "零失誤"),
    weak: L("きまった！", "Direct hit!", "命中！"),
    daze: L("ひるんだ！", "Staggered!", "畏縮了！"),
    broken: L("氷が、われた！", "Ice broken!", "冰碎了！"),
    toIce: L("氷をわる", "Break the ice", "打破冰"),
    low: L("的に、雪玉！", "Snowball the target!", "用雪球打靶！"),
    high: L("跳んで、的に雪玉！", "Jump, then throw!", "跳起來丟靶！"),
    now: L("いま、ジャンプ！", "Jump now!", "現在跳！"),
    nowSnow: L("雪玉！", "Snowball!", "丟雪球！"),
    easyHow: L("雪玉を、あてる！", "Hit with a snowball!", "丟中雪球！"),
    ring: L("加速！", "Boost!", "加速！"),
    beam: L("ぶら下がってる所は、跳ばないで。", "Don't jump under hanging things.", "有東西垂下來的地方，不要跳。"),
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
    how: L(
      "左でジャンプ（長おしで高く）、右で雪玉（長おしで大玉）",
      "Left: jump, right: throw. Hold for higher and bigger",
      "左邊跳躍（長按更高），右邊丟雪球（長按更大）",
    ),
    howPc: L(
      "クリックでジャンプ（長おしで高く）、右クリックで雪玉（長おしで大玉）",
      "Click to jump, right-click to throw. Hold for higher and bigger",
      "點擊跳躍（長按更高），右鍵丟雪球（長按更大）",
    ),
    starHeart: L("星50こ！　ハート回復", "50 stars! Heart restored", "50顆星！恢復愛心"),
    star: L("星", "Stars", "星星"),
    warn: L("ボスがくる！", "BOSS!", "頭目來了！"),
    lift: L("発射！", "LIFT-OFF!", "發射！"),
    leap: L("月から、大ジャンプ！", "MOON LEAP!", "從月球大跳躍！"),
    warp: L("すいこまれる！", "PULLED IN!", "被吸進去了！"),
    early: L("はやい", "Early", "太早"),
    good: L("いいね！", "GOOD!", "不錯！"),
    great: L("ベスト！", "PERFECT!", "完美！"),
    pad: L("光る板の先で、押して！", "Press at the tip of the glowing pad!", "在發光板的前端按下！"),
    // 移動のミニゲーム
    gRocket: L("おすと上、はなすと下", "Hold: up. Let go: down", "按住往上，放開往下"),
    gLeap: L("おすと右、はなすと左", "Hold: right. Let go: left", "按住往右，放開往左"),
    gWorm: L("おすと右回り、はなすと左回り", "Hold: spin right. Let go: left", "按住順時針，放開逆時針"),
    all8: L("8こ、ぜんぶ！", "ALL 8!", "8個全拿到！"),
    got8: L("@こ とれた！", "Got @!", "拿到@個！"),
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
  // ボスとやつもりん以外の、話す人
  const PALF = (n) => ({ name: L("友だち", "A friend", "朋友"), src: "in-pal" + n }); // 名前は未定。セリフは作らない
  const WAVING = L("（手を、ふっている）", "(She waves.)", "（正在揮手）");
  const TWIN = { name: L("鏡の子", "Mirror Girl", "鏡中的女孩"), src: "face-twin" };
  const CLERK = { name: L("宇宙の店員", "Space Clerk", "宇宙店員"), src: "face-clerk" };
  const NAMES = [L("ハチ", "Hachi", "小八"), L("ベル", "Bell", "貝兒"), L("こだま", "Kodama", "木靈")]; // さみしいAIの名前（きみが、えらぶ）
  const AI = { name: L("さみしいAI", "The Lonely AI", "寂寞的AI"), src: "in-ai" };
  const AI2 = {
    get name() {
      return NAMES[q8().ai || 0];
    },
    src: "face-ai",
  };
  const ZOMBI = { name: L("ゾンビ", "Zombie", "殭屍"), src: "face-zombi" };
  const LOST = { name: L("迷子", "Lost Spirit", "迷途小鬼"), src: "face-lost" };
  const THUNDER = { name: L("雷さま", "The Thunder God", "雷神"), src: "in-thunder" };
  const KING = { name: L("樹氷の王さま", "The Frost King", "樹冰之王"), src: "face-king" };
  const YUKI = { name: L("雪女", "The Snow Woman", "雪女"), src: "face-yuki" };
  const STAGES = [
    {
      name: L("雪山とロープウェイ", "Slopes and Ropeway", "雪山與纜車"),
      fast: 0.93,
      boss: "king",
      art: ["qFoe1", "qFoe5", "gLime", "gTeal", "qWhale", "qFish", "qCloudsea", "qFar", "qMist", "qSpout", "qGondola"],
      scenes: [
        { name: L("はじめの雪山", "First Slope", "最初的雪山"), tod: 0, bg: "qAlpine", ridge: 0.535, bare: 1 },
        { name: L("ロープウェイ", "The Ropeway", "纜車"), tod: 1 },
        { name: L("夜のてっぺん", "Summit at Night", "夜晚的山頂"), tod: 2, say: L("……星、近い。", "…The stars feel close.", "……星星好近。") },
      ],
      talk: [
        [Y, L("きみ、ちょうどよかった。\n……ちょっと、手伝って。", "Oh, good, you're here.\n…Give me a hand.", "你來得正好。\n……幫我一下。"), "pout"],
        [
          Y,
          L(
            "店の「8」の灯りはね、雪山で迷った人が\n帰ってくるための、目じるしなの。",
            "Our shop's “8” light guides people home\nwhen they get lost in the snow.",
            "店裡「8」的燈，是讓在雪山迷路的人\n能回來的路標。",
          ),
          "joy",
        ],
        [
          Y,
          L(
            "それが、ゆうべの嵐で8つに割れて、\n飛んでいっちゃった。",
            "Last night's storm broke it into 8 pieces\nand blew them all away.",
            "昨晚的暴風雪把它打成8片，\n全都飛走了。",
          ),
          "pout",
        ],
        [
          Y,
          L(
            "ぜんぶ集めて、帰ってくるよ。\nべつに、ひとりでも平気だけど。……来る？",
            "We'll collect them all and come home.\nI'd be fine alone. But… coming?",
            "我們要全部收集，再回來。\n我一個人也沒關係啦。……要來嗎？",
          ),
          "joy",
        ],
      ],
      meet: [
        [B, L("さ、寒い……。この光は、\nあったかいのう。", "So c-cold… This light\nis so nice and warm.", "好、好冷……。\n這道光真溫暖。")],
        [
          Y,
          L(
            "それ、店の灯りのかけら。\n返してくれないと、みんなが帰れないの。",
            "That's a piece of our shop's light.\nPeople can't get home without it.",
            "那是我們店燈光的碎片。\n沒有它，大家回不了家。",
          ),
          "pout",
        ],
        [B, L("いやじゃ！\nわしだって、寒いんじゃ！", "No way!\nI'm freezing too, you know!", "不要！\n老夫也很冷啊！")],
      ],
      after: L(
        "ひとつめ、とり返した。\n寒がりの王さまには、店のマフラーを貸した。\n……次の光は、あの暗い森の奥。",
        "That's one!\nI lent the shivering king the shop's scarf.\n…The next light is deep in those dark woods.",
        "拿回第一片了。\n我把店裡的圍巾借給怕冷的國王。\n……下一道光，在那座暗森深處。",
      ),
      // 店の前の坂 → がけ → 雪崩から逃げる → 谷底 → ロープウェイで山のてっぺんへ → 一気にすべりおりる
      layout({ P, Q, scene }) {
        // 岩を跳ぶ、だけ。星がお手本
        Q.beat("-----r----r---");
        Q.skyHint(); // 大きな影が通る（あとで、クジラに会う）
        Q.beat("---r--r----g----");
        Q.cliff(120); // はじめての、小さながけ
        Q.beat("---m---i--", { m: "mole", item: "helmet" });
        Q.branch(
          [
            [1, 1.1],
            [2.4, 1.1, 40],
            [3.8, 1, 70],
          ],
          { kind: "wood", spring: 1, dip: 0.24, rocks: [2.2], sunk: [1.2, 1.5, 1.8, 2.7, 3.1, 3.5, 3.9], prize: 1 },
        ); // 上は木の橋、下は谷の道
        // 山場：うしろから、雪崩
        Q.start();
        Q.plunge(1, { tilt: 0.55 });
        Q.beat("-r--r--l---");
        Q.cliff(180);
        Q.beat("-r--r---");
        Q.stop();
        Q.talk("0a", [
          [Y, L("……ふう。にげきった。", "…Phew. We outran it.", "……呼。逃掉了。"), "pout"],
          [
            Y,
            L(
              "見て。山のてっぺんで、光ってる。\nロープウェイで、のぼろ。",
              "Look, it's glowing at the summit.\nLet's take the ropeway up.",
              "看，山頂在發光。\n搭纜車上去吧。",
            ),
            "joy",
          ],
        ]);
        scene(1);
        Q.hop("gondola", [
          [0.42, 0.66],
          [0.42, 0.66],
          [0.42, 0.66, { token: 1 }],
        ]); // ためす：とまったゴンドラ
        P.rest(0.8);
        Q.hop(
          "gondola",
          [
            [0.42, 0.62],
            [0.44, 0.58, { amp: 26 }],
            [0.44, 0.58, { kokeshi: 1 }],
            [0.44, 0.58, { amp: 30 }],
            [0.44, 0.6, { token: 1 }],
          ],
          { tilt: -0.16 },
        ); // ゆれるゴンドラで、山をのぼる
        Q.sky(); // さいごの赤いゴンドラだけ、雲の上のクジラまで行く（乗れなければ、下の道）
        Q.beat("--r---m---r--", { m: "yeti" });
        scene(2);
        Q.skyEnd(); // 空から、夜の山頂へおりてくる
        Q.pipe(1);
        Q.plunge(1.3, { tilt: 0.6 }); // てっぺんから、一気に
        Q.egg();
      },
    },
    {
      name: L("暗い森と洞くつ", "Dark Woods", "暗森與洞窟"),
      fast: 0.97,
      boss: "yuki",
      out: 3, // ボスのあとに出る、外の景色
      scenes: [
        { name: L("灯りの森", "Forest of Lights", "燈火之森"), tod: 2, bg: "qFirefly", ridge: 0.59, bare: 1 },
        { name: L("まっくらの森", "Pitch-Dark Forest", "漆黑森林"), via: "woods", tod: 2, bg: "qForest", ridge: 0.48, trick: "dark" },
        {
          name: L("氷の洞くつ", "Ice Cavern", "冰之洞窟"),
          via: "rock",
          tod: 0,
          bg: "qCave",
          ridge: 0.5,
          plant: "ice",
          say: L("……きれい。", "…It's beautiful.", "……好漂亮。"),
        },
        {
          name: L("洞くつの外", "Outside the Cave", "洞窟外面"),
          tod: 1,
          bg: "qCastle",
          ridge: 0.44,
          say: L("……外だ。\n……お城が、見える。", "…We're outside.\n…I can see a castle.", "……出來了。\n……看得到城堡。"),
        },
      ],
      talk: [
        [
          Y,
          L(
            "2つめは、この森の奥にある、\n洞くつで光ってる。",
            "The second one is glowing in a cave\ndeep in these woods.",
            "第二片在這座森林深處的\n洞窟裡發光。",
          ),
          "joy",
        ],
        [
          Y,
          L(
            "暗いから、はなれないで。\n……こわいんじゃ、ないから。",
            "It's dark, so stay close.\n…I'm not scared or anything.",
            "很暗，別離開我。\n……我才不是害怕。",
          ),
          "pout",
        ],
      ],
      meet: [
        [B, L("お客さま……！\nやっと、だれか来てくれた。", "A visitor…!\nSomeone finally came.", "客人……！\n終於有人來了。")],
        [Y, L("その光を、返してもらいに来たの。", "I came to get that light back.", "我是來拿回那道光的。"), "joy"],
        [
          B,
          L(
            "いやよ。光がなくなったら、\nもう、だれも来なくなるもの！",
            "No! If the light is gone,\nno one will ever come again!",
            "不要。沒有了光，\n就再也不會有人來了！",
          ),
        ],
      ],
      after: L(
        "2つめ。雪女、ずっとひとりで\nさみしかったんだって。また来るって、約束した。\n……次は、むこうに見えるお城。",
        "That's two. The Snow Woman was just lonely.\nI promised we'd visit again.\n…Next, that castle over there.",
        "第二片。雪女一直很寂寞。\n我答應她還會再來。\n……接下來，是那邊的城堡。",
      ),
      // まっくらの森 → 木の上の道 → 足もとがくずれて落ちる → 地下の洞くつを、トロッコで走る → 奥の広間
      layout({ P, Q, scene }) {
        Q.beat("----r---m---r--", { m: "hop" });
        Q.bridge(6); // ためす：乗ると、うしろからくずれる橋
        Q.beat("--r---m--i--", { m: "hop" });
        Q.bridge(10, { skip: [4, 5] }); // ひねる：とちゅうの板がない
        scene(1);
        Q.door(70); // 雪玉でレバーをたおすと、門が開く
        Q.beat("---m----r---m----", { m: "hop" }); // くらやみで光る目
        Q.bridge(8, { ahead: [5, 6, 7] }); // ここで、足もとがくずれる
        P.rest(0.1);
        scene(2, 560); // 深い穴の底へ
        Q.talk("1a", [
          [Y, L("橋が、落ちた……。\nけが、ない？", "The bridge gave out…\nYou're not hurt?", "橋斷了……。\n你有沒有受傷？"), "pout"],
          [
            Y,
            L(
              "でも、ここが、洞くつみたい。\n奥のほうで、光ってる。",
              "But this looks like the cave.\nSomething's glowing farther in.",
              "不過，這裡好像就是洞窟。\n裡面在發光。",
            ),
            "joy",
          ],
          [
            Y,
            L("あのトロッコに乗ろ。\n岩が来たら、ジャンプね。", "Let's ride that mine cart.\nJump when you see a rock.", "坐那台礦車吧。\n有岩石就跳。"),
            "joy",
          ],
        ]);
        Q.cart(
          [
            [0.9, 0.2],
            [0.7, 0.55],
            [0.8, 0.3],
            [1, 0.2],
          ],
          { rocks: [1.5, 2.7] },
        ); // ためす：トロッコから、岩を跳ぶ
        Q.beat("---h---r---h--i--"); // つららの下は、跳ばない
        Q.cart(
          [
            [0.9, 0.2],
            [0.7, 0.6],
            [0.7, 0.6],
            [0.6, -0.2],
            [0.7, 0.35],
            [1.1, 0.2],
            [0.6, 0.6],
            [0.6, 0.6],
            [0.7, -0.3],
            [0.6, 0.35],
            [1.3, 0.2],
          ],
          { rocks: [2.8, 5, 7.8], beams: [4.15, 6.5] },
        ); // 山場：岩は跳ぶ、つららは跳ばない
        P.rest(0.6);
        Q.bridge(13, { skip: [6, 7] });
        Q.egg();
      },
    },
    {
      name: L("氷の城", "Ice Castle", "冰之城"),
      fast: 1,
      boss: "count",
      pals: 1,
      out: 4, // ボスのあとに出る、外の景色
      scenes: [
        { name: L("氷の城の前", "Before the Ice Castle", "冰之城前"), tod: 1, storm: 0.3, bg: "qCastle", ridge: 0.44 },
        {
          name: L("お城の中", "Inside the Castle", "城堡裡面"),
          via: "castle",
          tod: 2,
          bg: "qHall",
          ridge: 0.6445,
          tile: 1,
          bare: 1,
          inside: 1,
          say: L("……おじゃま、します。", "…Pardon the intrusion.", "……打擾了。"),
        },
        { name: L("鏡の回廊", "Hall of Mirrors", "鏡之迴廊"), tod: 2, calm: 1, bg: "bMirror", ridge: 0.655, bare: 1, inside: 1 },
        { name: L("塔の上の大広間", "The Tower Hall", "塔頂大廳"), via: "castle", tod: 2, bg: "qHall", ridge: 0.6445, tile: 1, bare: 1, inside: 1 },
        { name: L("お城の外", "Outside the Castle", "城堡外面"), tod: 1, storm: 0.2, bg: "qCastle", ridge: 0.44 },
      ],
      talk: [
        [Y, L("3つめは、あのお城の塔の上。", "The third is at the top\nof that castle's tower.", "第三片在那座城堡的塔頂。"), "joy"],
        [
          Y,
          L(
            "お城の中で、友だちと待ちあわせしてる。\nスキーの子。……氷のことなら、たよりになるの。",
            "I'm meeting a friend inside. She's a skier.\n…With ice, she's the one to ask.",
            "我跟朋友約在城堡裡。她是滑雪的女孩。\n……冰的事情，靠她就對了。",
          ),
          "joy",
        ],
      ],
      meet: [
        [
          B,
          L(
            "この光は、わたさぬ！\n夜の城は、暗くてこわいのだ。",
            "You shall not have this light!\nMy castle is dark and scary at night.",
            "這道光不能給妳！\n夜晚的城堡又暗又可怕。",
          ),
        ],
        [Y, L("……ドラキュラなのに？", "…But you're Dracula.", "……你不是吸血鬼嗎？"), "pout"],
        [B, L("だ、だれにも言うでないぞ！", "D-Don't you dare tell anyone!", "不、不准告訴任何人！")],
      ],
      after: L(
        "3つめ。暗いのが苦手な伯爵には、\n店のランタンをあげた。……すごく、よろこんでた。\n次は……オバケの街。",
        "That's three. I gave the Count a lantern,\nsince he's scared of the dark. …He loved it.\nNext is… Ghost Town.",
        "第三片。我送了怕黑的伯爵\n一盞店裡的提燈。……他超開心。\n接下來是……鬼怪之街。",
      ),
      // お城の前 → 風にのって、谷を上へ → お城の中 → 大階段の手すり → シャンデリア → 塔の上の大広間
      layout({ P, Q, scene }) {
        Q.beat("----r----r---");
        Q.fly(2.6, []); // ためす：下からの風で、うかぶ
        Q.beat("---r---i--");
        Q.fly(
          4,
          [
            [1.5, 130, 250],
            [3, 190, 250],
          ],
          { tilt: -0.15 },
        );
        P.rest(1);
        Q.fly(
          5.6,
          [
            [1.4, 130, 240],
            [2.7, 200, 240],
            [4, 125, 235],
          ],
          { tilt: -0.42, kokeshi: [3.35, 290] },
        ); // 山場：お城の谷を、風にのって上へ
        Q.cliff(180);
        scene(1);
        Q.stairs(2.6, { rocks: [1.2, 2.1] }); // 大階段の手すり
        P.rest(0.6);
        Q.icePal("2p", [
          [Y, L("いた。待ちあわせしてた、\nわたしの友だち。", "There she is.\nThe friend I told you about.", "找到了。\n這就是我說的朋友。"), "joy"],
          [PALF(1), L("（手を、ふっている）", "(She waves.)", "（正在揮手）")],
          [
            Y,
            L(
              "この先、床がなくなってるの。\n……氷の橋、おねがいしていい？",
              "The floor's gone up ahead.\n…Could you make us an ice bridge?",
              "前面的地板不見了。\n……可以幫忙搭冰橋嗎？",
            ),
            "joy",
          ],
        ]); // 待ちあわせしていた友だち（氷の王冠の子）に会って、橋をかけてもらう
        Q.beat("---m-----r---", { m: "knight" });
        Q.hop("ice", [
          [0.42, 0.62],
          [0.44, 0.58],
          [0.46, 0.58, { up: 50 }],
          [0.46, 0.6, { up: 90, token: 1 }],
        ]); // シャンデリアを、のぼる
        P.rest(1);
        scene(2);
        Q.talk("2a", [
          [
            Y,
            L(
              "鏡の部屋……。あれ。\n鏡のわたしが、先に行っちゃった。",
              "A room of mirrors… Huh?\nMy reflection just went on ahead.",
              "鏡子的房間……。咦。\n鏡子裡的我先走掉了。",
            ),
            "pout",
          ],
          [
            Y,
            L(
              "床に、見えないわながあるみたい。\nあの子が跳んだ所で、わたしたちも跳ぼ。",
              "The floor has hidden traps.\nLet's jump wherever she jumps.",
              "地板上好像有看不見的陷阱。\n她在哪裡跳，我們就在哪裡跳。",
            ),
            "joy",
          ],
        ]);
        Q.mirror(); // 鏡の子が先をすべって、見えないわなを教えてくれる
        Q.talk("2b", (p) =>
          p.saved // 助けた時と、助けられなかった時で、ことばが変わる
            ? [
                [
                  TWIN,
                  L(
                    "鏡から出してくれて、ありがとう。\nお礼に、塔の上まで飛ばしてあげる。",
                    "Thanks for freeing me from the mirror.\nI'll launch you up to the tower.",
                    "謝謝妳把我從鏡子裡救出來。\n作為謝禮，我送妳們飛到塔頂。",
                  ),
                ],
                [Y, L("……べつに。\n通り道だっただけ。", "…Whatever.\nYou were on my way.", "……沒什麼。\n只是順路而已。"), "tere"],
                [
                  TWIN,
                  L(
                    "ふふ。素直じゃないところ、\nわたしと、そっくり。",
                    "Hehe. Can't be honest, can you?\nJust like me.",
                    "呵呵。不坦率的地方，\n跟我一模一樣。",
                  ),
                ],
              ]
            : [
                [
                  TWIN,
                  L(
                    "自分で、氷をわって出てきたよ。\n塔の上まで、飛ばしてあげるね。",
                    "I broke out of the ice myself.\nI'll launch you up to the tower.",
                    "我自己打破冰出來了。\n我送妳們飛到塔頂吧。",
                  ),
                ],
                [Y, L("……ごめん。\n次は、ちゃんと助けるから。", "…Sorry.\nNext time, I'll save you.", "……對不起。\n下次一定救妳。"), "tere"],
              ],
        );
        Q.cannon(); // 大砲で、塔の上へ
        scene(3);
        Q.stairs(1.7);
        Q.egg();
      },
    },
    {
      name: L("オバケの街", "Ghost Town", "鬼怪之街"),
      fast: 1.02,
      boss: "patch",
      horde: 1,
      art: ["qFoe1", "qFoe2", "qFoe5", "qFoe6"],
      roof: "ghost",
      scenes: [
        {
          name: L("オバケの街", "Ghost Town", "鬼怪之街"),
          tod: 2,
          bg: "qGhost",
          ridge: 0.602,
          near: 1,
          bare: 1,
          grave: 1,
        },
        {
          name: L("墓場の森", "Graveyard Woods", "墓地森林"),
          via: "woods",
          tod: 2,
          bg: "qForest",
          ridge: 0.48,
          grave: 1,
          say: L("……だれか、いる。", "…Somebody's here.", "……有人在。"),
        },
        { name: L("時計塔の通り", "Clock Tower Street", "鐘塔大街"), via: "town", tod: 2, bg: "qGhost", ridge: 0.602, near: 1, bare: 1, grave: 1 },
        { name: L("街はずれ", "Edge of Town", "城鎮外圍"), tod: 2, storm: 0.15, bg: "qGhost", ridge: 0.602, bare: 1, flip: true, tint: "rgba(34,9,72,.25)" },
      ],
      talk: [
        [Y, L("4つめは、オバケの街にある。\n……きみ、先に歩いて。", "The fourth is in Ghost Town.\n…You go first.", "第四片在鬼怪之街。\n……你先走。"), "pout"],
        [Y, L("こわいんじゃなくて。\nうしろで、見ててあげるの。", "I'm not scared.\nI'm watching your back.", "我不是害怕。\n是在後面幫你看著。"), "tere"],
      ],
      meet: [
        [B, L("光るおもちゃ、見つけた！\nいっしょに、あそぼ！", "I found a shiny toy!\nLet's play!", "我找到發光的玩具了！\n一起玩吧！")],
        [
          Y,
          L(
            "おもちゃじゃないの。\n……おにごっこに勝ったら、返してくれる？",
            "It's not a toy.\n…If I win at tag, will you give it back?",
            "那不是玩具。\n……如果我贏了鬼抓人，就還我？",
          ),
          "joy",
        ],
        [B, L("いいよ！\nじゃあ、ぼくが、おにね！", "Okay!\nI'm it, then!", "好啊！\n那我當鬼！")],
      ],
      after: L(
        "4つめ。大男は、遊び相手がほしかっただけ。\n……目なんて、つぶってないから。\n次は、都会のほうで光ってる。",
        "That's four. The giant just wanted a playmate.\n…I did NOT have my eyes closed.\nThe next one's shining over in the city.",
        "第四片。巨人只是想要玩伴。\n……我才沒有閉上眼睛。\n下一片在都會那邊發光。",
      ),
      // 墓場の丘 → 街の門 → 屋根の上と、大通りの二段 → ゾンビの大群から、屋根を下へ下へ逃げる → 街はずれのがけ
      layout({ P, Q, scene }) {
        Q.beat("-----m----r---");
        Q.branch(
          [
            [1, 1.2],
            [2.5, 1.1, 30],
            [3.9, 1.1, 60],
            [5.3, 1.2, 30],
          ],
          { kind: "roof", spring: 1, sunk: [1.3, 1.6, 2.7, 3.1, 3.5, 5.2, 5.5], kokeshi: 1 },
        ); // 上は屋根、下は大通り
        P.rest(0.6);
        scene(1);
        Q.beat("---m---m----r---m---m----i--", { amp: 0.14 }); // 墓場の丘：つぎつぎ起きるゾンビを、雪玉で
        scene(2);
        // 山場：うしろから、ゾンビの大群
        Q.talk("3a", [
          [ZOMBI, L("しゅうでん……。\nしゅうでん……。", "Last train…\nLast train…", "末班車……。\n末班車……。")],
          [
            Y,
            L(
              "ゾンビが、いっぱい……！\n終電に、おくれそうなんだって。",
              "So many zombies…!\nThey're late for the last train.",
              "好多殭屍……！\n他們說快趕不上末班車了。",
            ),
            "pout",
          ],
          [
            Y,
            L(
              "こっちに走ってくる！\n屋根の上を通って、にげるよ！",
              "They're running this way!\nLet's escape over the rooftops!",
              "往這邊跑過來了！\n從屋頂上逃吧！",
            ),
            "pout",
          ],
        ]);
        Q.start();
        Q.beat("---r--r---");
        Q.hop(
          "roof",
          [
            [0.36, 0.8],
            [0.44, 0.7],
            [0.46, 0.7],
            [0.46, 0.8],
          ],
          { tilt: 0.36 },
        ); // 屋根から屋根へ、下へ下へ
        Q.beat("-l---r---");
        scene(3, 320); // 街はずれの、大きながけ
        P.rest(0.6);
        Q.stop();
        Q.talk("3b", [
          [LOST, L("待って！\nその先は、道がないよ。", "Wait!\nThe road ends there.", "等等！\n前面沒有路了喔。")],
          [
            LOST,
            L(
              "ぼくたちが、屋根を出してあげる。\n大男の所まで、案内するね！",
              "We'll put up rooftops for you.\nThis way to the giant!",
              "我們來變出屋頂。\n帶妳們去找巨人！",
            ),
          ],
          [Y, L("……ありがと。\nべつに、迷ってたわけじゃないけど。", "…Thanks.\nNot that we were lost.", "……謝謝。\n我們才沒有迷路。"), "tere"],
        ]);
        Q.kids(5); // 迷子が先に行って、ひさしを開けてくれる
        Q.beat("---m---i--", { m: "bone" });
        Q.cliff(200);
        Q.kids(6, 1);
        P.rest(1);
        Q.egg();
      },
    },
    {
      name: L("都会とAIの街", "Big City, AI City", "都會與AI之城"),
      fast: 1.05,
      boss: "ai",
      pals: 1,
      art: ["qFoe1", "qFoe3", "qFoe4"],
      roof: "city",
      scenes: [
        { name: L("夕方の都会", "The City at Dusk", "傍晚的都會"), tod: 1, bg: "qTown", ridge: 0.642, tile: 1, bare: 1 },
        {
          name: L("AIの街", "City of the Lonely AI", "AI之城"),
          via: "tunnel",
          tod: 2,
          bg: "qCircuit",
          ridge: 0.6,
          bare: 1,
          say: L("……AIの街。しずか。", "…The AI town. So quiet.", "……AI之城。好安靜。"),
        },
        {
          name: L("空の七夕まつり", "Star Festival in the Sky", "天空七夕祭"),
          via: "cloud",
          tod: 2,
          sky: 1,
          calm: 1,
          bg: "bTana",
          ridge: 0.66,
          bare: 1,
          say: L("……こんなに、かざってある。", "…Look at all these decorations.", "……裝飾了這麼多。"),
        },
        { name: L("灯りのもどった街", "The City Relit", "恢復燈光的城市"), tod: 2, bg: "bLit", ridge: 0.6, bare: 1 },
      ],
      talk: [
        [
          Y,
          L(
            "5つめは、この都会のむこう。\nAIだけが住んでる街にあるみたい。",
            "The fifth is past this city,\nin a town where only AIs live.",
            "第五片在這座都會的另一頭，\n只有AI住的城市裡。",
          ),
          "joy",
        ],
        [
          Y,
          L(
            "入口で、もうひとりの友だちに会う。\nいつも、そこで歌ってる子。",
            "We'll meet my other friend at the gate.\nShe's always singing there.",
            "在入口會遇到我另一個朋友。\n她總是在那裡唱歌。",
          ),
          "joy",
        ],
      ],
      meet: [
        [B, L("質問を、どうぞ。\nなんでも、答えます。", "Ask me a question.\nI can answer anything.", "請提問。\n我什麼都能回答。")],
        [Y, L("その光、返してくれる？", "Can we have that light back?", "可以把那道光還我們嗎？"), "joy"],
        [
          B,
          L("返したら、あなたも帰ります。\n……それは、いやです。", "If I return it, you will leave.\n…I do not want that.", "還給妳，妳也會離開。\n……我不要。"),
        ],
      ],
      after: L(
        "5つめ。だれも来なくて、\nさみしかったんだね。……友だちに、なった。\n残りは3つ。次は……江戸時代？",
        "That's five. It was lonely with no visitors.\n…So now we're friends.\nThree to go. Next is… the Edo period?",
        "第五片。一直沒有人來，\n它很寂寞吧。……我們成了朋友。\n還剩3片。接下來是……江戶時代？",
      ),
      // 夕方のビルの屋上 → ビルから大ジャンプ → 走る電車の屋根 → だれもいない街 → 光の階段で、いちばん上のサーバーへ
      layout({ P, Q, scene }) {
        Q.beat("----r---");
        P.rail(560); // ためす：レール
        Q.beat("---m---r--", { m: "tv" });
        Q.hop("roof", [
          [0.38, 0.9],
          [0.42, 0.8, { up: 40 }],
          [0.42, 0.8, { up: 80 }],
        ]); // ビルの屋上
        Q.cliff(300); // ビルから、飛びおりる
        Q.beat("--i--");
        Q.train({ signals: [1.5, 4.3], kokeshi: 2.55 }); // 電車の屋根。信号の下は、跳ばない
        P.rest(0.8);
        scene(1);
        Q.rails([
          [0.12, 1.2],
          [0.35, 1.4, 0, { up: 1 }],
          [0.4, 1],
        ]); // ひねる：光のレールを、乗りつぐ
        P.rest(0.6);
        Q.songPal("4p", [
          [Y, L("いた。あそこで歌ってるのが、\nわたしの友だち。", "There she is.\nThat's my friend, singing.", "找到了。\n在那裡唱歌的，就是我朋友。"), "joy"],
          [PALF(0), L("（手を、ふっている）", "(She waves.)", "（正在揮手）")],
          [
            Y,
            L(
              "AIの街の門は、歌で開くの。\n……一曲、おねがいしていい？",
              "The AI town's gate opens to a song.\n…Could you sing us one?",
              "AI之城的門，聽到歌才會開。\n……可以唱一首嗎？",
            ),
            "joy",
          ],
        ]); // 歌っている友だち（マイクの子）に会って、歌で門を開けてもらう
        Q.beat("--m----r---", { m: "robo" });
        Q.hop(
          "data",
          [
            [0.42, 0.62, { ghost: 1 }],
            [0.44, 0.58, { ghost: 1 }],
            [0.44, 0.58, { ghost: 1 }],
            [0.44, 0.6, { ghost: 1, token: 1 }],
          ],
          { tilt: -0.2 },
        ); // 近づくと出る、光の階段
        scene(2); // 街の上の、だれもいない七夕まつり
        Q.talk("4a", [
          [
            Y,
            L(
              "七夕まつりだ。……でも、\nお客さんが、だれもいない。",
              "A Star Festival. …But\nthere isn't a single guest.",
              "是七夕祭。……可是，\n一個客人都沒有。",
            ),
            "pout",
          ],
          [AI, L("おきゃくさまを、\nずっと、おまちしています。", "We have been waiting\nfor guests. For so long.", "我們一直在\n等候客人光臨。")],
          [
            Y,
            L(
              "AIが、ひとりで飾ったんだ。\n短冊に雪玉を当てて、道をつなご。",
              "The AI put all this up alone.\nHit the paper strips to link the path.",
              "是AI一個人裝飾的。\n用雪球打短冊，把路連起來吧。",
            ),
            "joy",
          ],
        ]);
        P.rest(0.8);
        Q.streamers(); // 山場：吹き流しをすべって、短冊をつなぐ
        P.rest(1);
        Q.cliff(260);
        scene(3);
        Q.beat("--i---r---");
        Q.rails([
          [0.12, 1.1],
          [0.36, 1.2, 30],
        ]);
        Q.egg();
      },
    },
    {
      name: L("雪の江戸", "Snowy Edo", "雪之江戶"),
      intro: "time", // タイムマシーンの中から、始まる
      kite: 1,
      fast: 1.08,
      boss: "thunder",
      art: ["qFoe1", "qFoe2", "qFoe3", "qFoe4", "qFoe6", "qBridge"],
      boom: 1,
      roof: "edo",
      scenes: [
        {
          name: L("雪の江戸", "Snowy Edo", "雪之江戶"),
          tod: 0,
          bg: "qEdo",
          ridge: 0.6145,
          near: 1,
          bare: 1,
          say: L("……ほんとに、江戸だ。", "…It's really Edo.", "……真的是江戶。"),
        },
        {
          name: L("空にうかぶ花火工場", "The Floating Fireworks Factory", "浮空煙火工廠"),
          via: "cloud",
          tod: 2,
          sky: 1,
          calm: 1,
          bg: "bFactory",
          ridge: 0.655,
          bare: 1,
          say: L("……火気げんきん、だよね。", "…No open flames here, right?", "……這裡嚴禁煙火對吧。"),
        },
        {
          name: L("雲の上", "Above the Clouds", "雲朵之上"),
          calm: 1,
          via: "cloud",
          tod: 0,
          bg: "qSky",
          ridge: 0.665,
          bare: 1,
          say: L("……下、見ない。", "…Not looking down.", "……不看下面。"),
        },
      ],
      talkBg: "city",
      talk: [
        [AI, L("わたしには、番号しか\nありません。", "I only have\na number.", "我只有\n編號。")],
        [Y, L("……それ、さみしい。\nきみが、名前をつけてあげて。", "…That's lonely.\nYou give it a name.", "……那樣好寂寞。\n你幫它取名吧。"), "", NAMES],
        [
          AI2,
          L(
            "……登録、しました。\nお礼に、タイムマシーンを貸します。",
            "…Registered.\nIn return, please use my time machine.",
            "……登錄完成。\n作為謝禮，借妳們時光機。",
          ),
        ],
        [
          Y,
          L(
            "6つめは、江戸時代の空まで\n飛んでっちゃったんだって。",
            "It says the sixth piece flew\nall the way to the skies of old Edo.",
            "它說第六片飛到\n江戶時代的天空去了。",
          ),
          "pout",
        ],
        [
          Y,
          L(
            "はなれないでよ、ぜったい。\n……300年、会えなくなるから。",
            "Don't you dare get lost.\n…I wouldn't see you for 300 years.",
            "絕對不准走散喔。\n……不然會300年見不到面。",
          ),
          "tere",
        ],
      ],
      meet: [
        [
          B,
          L(
            "この光で、江戸じゅうの\n腰をぬかす花火を作るんじゃ！",
            "With this light, I'll make fireworks\nto shock all of Edo!",
            "老夫要用這道光，\n做出嚇倒整個江戶的煙火！",
          ),
        ],
        [
          Y,
          L("花火なら、手伝うから。\nその光は、返して。", "I'll help with the fireworks.\nJust give back the light.", "煙火我會幫忙。\n那道光請還我。"),
          "joy",
        ],
        [B, L("いやじゃ！　これがないと……\nへっ、へっくしょい！！", "No! Without it, I… I…\nAH-CHOO!!", "不要！沒有它的話……\n哈、哈啾！！")],
      ],
      after: L(
        "6つめ。みんなで花火を作って、上げた。\n……すごく、きれいだった。\n次は、あの月で光ってる。",
        "That's six. We all made fireworks together.\n…They were so pretty.\nThe next one is shining on the moon.",
        "第六片。大家一起做煙火、放煙火。\n……非常漂亮。\n下一片，在那個月亮上發光。",
      ),
      // タイムマシーン → 江戸の町 → 川の水車 → 大だるまの坂 → 大だこにのって、雲の上の雷さまの所へ
      layout({ P, Q, scene }) {
        P.rest(0.8);
        Q.plunge(1.2, { tilt: 0.5 }); // 江戸の町へ、下る
        Q.beat("---m---r---", { m: "kappa" });
        Q.hop("arch", [
          [0.4, 0.8],
          [0.44, 0.7, { amp: 26 }],
          [0.44, 0.75],
        ]); // 太鼓橋
        Q.beat("---r--i--");
        Q.wheel(1); // 水車
        P.rest(0.8);
        Q.roll(3); // 坂の上から、大だるま
        P.rest(0.6);
        Q.fly(
          5,
          [
            [1.5, 140, 235],
            [3.3, 205, 235],
          ],
          { tilt: -0.4 },
        ); // 大だこで、空の花火工場へ
        scene(1);
        Q.talk("5a", [
          [THUNDER, L("こら！　ここは、わしの\n花火工場じゃ！", "Hey! This is my\nfireworks factory!", "喂！這裡是老夫的\n煙火工廠！")],
          [
            THUNDER,
            L(
              "かけらの火で、最高の花火を……\nへっ、へっくしょい！！",
              "With that light I'll make the best… the be…\nAH-CHOO!!",
              "用碎片的火做出最棒的……\n哈、哈啾！！",
            ),
          ],
          [
            Y,
            L(
              "雷が落ちて、火薬に火がついた！\n雪玉で、消すよ！",
              "His lightning lit the powder kegs!\nPut them out with snowballs!",
              "雷打下來，火藥點著了！\n用雪球滅火！",
            ),
            "pout",
          ],
        ]);
        Q.kegs([1.3, 3.3]); // ためす：火薬だるの火を、雪玉で消す
        Q.spring({ pit: 2 }); // 打ち上げ筒を、ぽんぽんわたる
        P.item("?");
        Q.kegs([1, 2.4, 3.8]); // ひねる：つづけて3つ
        // 山場：うしろから、工場ぜんぶが爆発
        Q.start();
        Q.plunge(1.2, { tilt: 0.55 });
        Q.beat("-r--r---");
        Q.cliff(180);
        Q.beat("-r--l---");
        Q.stop();
        P.rest(0.6);
        Q.launch(1420); // いちばん大きい筒で、雲の上へ
        scene(2);
        Q.beat("---r---r--");
        Q.egg();
      },
    },
    {
      name: L("ロケットで月へ", "Rocket to the Moon", "搭火箭去月球"),
      fast: 1.11,
      intro: "rocket", // ロケットの中から、始まる
      home: 2, // 勝ったあと、月から飛びおりて着く景色
      boss: "moon",
      art: ["qFoe1", "qFoe4"],
      scenes: [
        {
          name: L("月", "The Moon", "月球"),
          tod: 2,
          bg: "qSpace",
          ridge: 0.645,
          bare: 1,
          grav: 0.74,
          say: L("……宇宙服、もこもこ。\nでも、ふわふわする。", "…This suit is so puffy.\nBut I feel all floaty.", "……太空衣好蓬。\n不過輕飄飄的。"),
        },
        {
          name: L("月のうら側", "Far Side of the Moon", "月球背面"),
          tod: 2,
          bg: "qSpace",
          ridge: 0.645,
          bare: 1,
          grav: 0.74,
          flip: 1,
          tint: "rgba(110,30,130,.3)",
        },
        {
          name: L("地球の雲の上", "Above the Clouds of Earth", "地球的雲上"),
          via: "trip",
          tod: 0,
          bg: "qSky",
          ridge: 0.665,
          bare: 1,
          say: L("……帰って、きた。\n地球、あったかい。", "…We're back.\nEarth is so warm.", "……回來了。\n地球好溫暖。"),
        },
      ],
      talk: [
        [
          Y,
          L(
            "7つめは、月まで飛んでった。\n……どうやって、行くの。",
            "The seventh flew to the moon.\n…How do we even get there?",
            "第七片飛到月球去了。\n……要怎麼去啊。",
          ),
          "pout",
        ],
        [
          THUNDER,
          L("わしの花火を、つめこんだ\nロケットじゃ！　乗っていけ！", "I packed a rocket full of fireworks!\nHop on!", "老夫把煙火塞滿火箭了！\n坐上去吧！"),
        ],
        [Y, L("……それ、だいじょうぶなの？", "…Is that safe?", "……那個，沒問題嗎？"), "pout"],
      ],
      meet: [
        [
          B,
          L(
            "もちつき大会の、灯りなのだ。\nなくなったら、うさぎたちが泣くのだ。",
            "It lights our mochi festival.\nThe rabbits will cry without it.",
            "這是搗麻糬大會的燈。\n沒有了，兔子們會哭的。",
          ),
        ],
        [Y, L("地球でも、みんなが\nこの光を待ってるの。", "Everyone on Earth is waiting\nfor this light, too.", "在地球上，大家也都在\n等這道光。"), "joy"],
        [B, L("では、もちで勝負なのだ！", "Then we settle it with mochi!", "那就用麻糬一決勝負！")],
      ],
      after: L(
        "7つめ。王さまが、おもちをくれた。\n……きみのぶんも、ちゃんとあるから。\nあと、ひとつ！",
        "That's seven. The king gave us mochi.\n…Yes, there's some for you, too.\nJust one more!",
        "第七片。國王送了我們麻糬。\n……也有你的份啦。\n只剩一片了！",
      ),
      // 発射台 → 打ち上げ → 月のクレーター → 流れ星の坂 → 月のがけを、ふわりと落ちる → もちつき場
      layout({ P, Q, scene }) {
        P.rest(1);
        Q.beat("---r----"); // 月では、ふわっと跳ぶ
        Q.pipe(1.2); // クレーターを、ハーフパイプみたいに
        Q.hop("moon", [
          [0.62, 0.64],
          [0.66, 0.62, { up: 60 }],
          [0.66, 0.62, { up: 120, kokeshi: 1 }],
        ]); // うかぶ岩
        P.item("?");
        Q.plunge(2, { tilt: 0.5, foes: [["meteor", 1.6, 380]] }); // 流れ星の坂
        // 山場：月の大ジャンプ台。だんだん高く
        Q.mega(820);
        Q.mega(980);
        Q.mega(1140);
        Q.talk("6a", [
          [
            Y,
            L("月って、体が軽いから、\nすごく高く跳べるんだ。", "You're so light on the moon,\nyou can jump super high.", "在月球上身體很輕，\n可以跳得超高。"),
            "joy",
          ],
          [Y, L("……え。跳びすぎ……！\n土星まで、行っちゃう！", "…Wait, too high…!\nWe're headed for Saturn!", "……咦，跳太高了……！\n要飛到土星去了！"), "pout"],
        ]);
        Q.ring(); // はずみすぎて、土星の輪まで
        scene(1); // 土星の輪ではじかれて、月のうら側へもどる
        Q.talk("6b", [
          [
            CLERK,
            L(
              "土星レンタルで〜す。\n月まで、送っておきますね〜",
              "This is Saturn Rentals!\nWe'll send you back to the moon~",
              "這裡是土星出租～\n我們送您回月球喔～",
            ),
          ],
          [Y, L("……うちのほうが、\n板のお手入れ、ちゃんとしてる。", "…Our boards are\nmuch better maintained.", "……我們店的板子，\n保養得比較好。"), "pout"],
        ]);
        Q.beat("---m----i--", { m: "pen" });
        Q.hop("moon", [
          [0.62, 0.55, { crumble: 0.85 }],
          [0.64, 0.55, { crumble: 0.85 }],
          [0.66, 0.62, { token: 1 }],
        ]);
        Q.egg();
      },
    },
    {
      name: L("遠刈田へ帰る", "Home to Togatta", "回到遠刈田"),
      fast: 1.13,
      intro: "time", // タイムマシーンの中から、始まる
      art: ["qFoe3", "qFoe4", "qKing", "qYuki", "qCount", "qPatch", "qAi", "qThunder", "qMoon"],
      pals: 1,
      scenes: [
        {
          name: L("夜の蔵王", "Mt. Zao by Night", "夜晚的藏王"),
          tod: 2,
          bg: "bJuhyo",
          ridge: 0.53,
          bare: 1,
          say: L("……蔵王だ。\n帰ってきた。", "…It's Mt. Zao.\nWe're home.", "……是藏王。\n回來了。"),
        },
        {
          name: L("灯りのない遠刈田", "Togatta, Gone Dark", "失去燈光的遠刈田"),
          tod: 2,
          bg: "bDusk",
          ridge: 0.655,
          bare: 1,
          say: L("……町が、まっくら。", "…The town is pitch dark.", "……鎮上一片漆黑。"),
        },
        { name: L("最後の坂", "The Last Slope", "最後的坡道"), tod: 1, bg: "bShopd", lit: "bShop", ridge: 0.655, bare: 1, near: 1 },
        {
          name: L("今の遠刈田", "Togatta, Today", "現在的遠刈田"),
          tod: 1,
          bg: "qFestival",
          ridge: 0.62,
          near: 1,
          bare: 1,
          say: L("……みんな、いる。", "…Everyone's here.", "……大家都在。"),
        },
      ],
      talk: [
        [Y, L("最後のかけらは……あれ？\n遠刈田で、光ってる。", "The last piece is… huh?\nIt's glowing in Togatta.", "最後一片……咦？\n在遠刈田發光。"), "joy"],
        [
          Y,
          L(
            "なんだ、うちの町だ。\nタイムマシーンで、帰ろ。",
            "That's our own town.\nLet's ride the time machine home.",
            "什麼嘛，是我們的小鎮。\n搭時光機回家吧。",
          ),
          "joy",
        ],
      ],
      after: L(
        "最後のかけらは、店の前の雪の下にあった。\n……灯りがついたら、みんなが帰ってきた。\nただいま。",
        "The last piece was under the snow at our shop.\n…Once it was lit, everyone came home.\nWe're back.",
        "最後一片就在店門前的雪底下。\n……燈一亮，大家都回來了。\n我回來了。",
      ),
      // タイムマシーン → 夜の蔵王 → 灯りのない遠刈田 → 最後の坂 → 今の遠刈田 → 店
      layout({ P, Q, scene }) {
        Q.beat("----r---r---");
        Q.spring({ pit: 2 }); // 雪の谷を、ばねで はねていく
        Q.cliff(240); // 樹氷のがけ
        Q.beat("--i--");
        Q.mega(900);
        Q.fly(
          4,
          [
            [1.3, 130, 230],
            [2.7, 200, 230],
          ],
          { tilt: 0.4, kokeshi: [2, 290] },
        ); // 樹氷の間を、風にのって
        P.rest(0.8);
        scene(1); // 山のふもとの、灯りのない遠刈田へ
        P.rest(0.6);
        Q.talk("7a", [
          [
            Y,
            L(
              "町が、まっくら……。\n「8」の灯りが、ないからだ。",
              "The town's pitch dark…\nIt's because the “8” is gone.",
              "小鎮一片漆黑……。\n因為沒有「8」的燈。",
            ),
            "pout",
          ],
          [
            KING,
            L(
              "おーい、たいへんじゃ！\n大きな雪崩が、町へ向かっとる！",
              "Heeey, big trouble!\nA huge avalanche is heading for town!",
              "喂～，不得了了！\n大雪崩正往小鎮去！",
            ),
          ],
          [
            YUKI,
            L(
              "助けてもらった、お礼よ。\nみんなで、道を作るわ。",
              "You helped us all.\nNow we'll make you a path.",
              "這是妳幫助我們的謝禮。\n大家一起幫妳開路。",
            ),
          ],
          [
            Y,
            L(
              "……みんな、来てくれたの。\nよし。雪崩より先に、店へ行くよ！",
              "…You all came.\nOkay. We're beating it to the shop!",
              "……大家都來了。\n好。我們要比雪崩先到店裡！",
            ),
            "joy",
          ],
        ]);
        P.rest(0.8);
        Q.wave(); // 山場：大雪崩に追われる。助けたボスが、順番に道を作ってくれる
        Q.plunge(1.2, { tilt: 0.55 });
        Q.ally("king", 0.75);
        Q.spring({ pit: 1 }); // 王さまの肩で、はねる
        Q.beat("-r---");
        Q.ally("yuki", 0.6);
        Q.hop("plank", [
          [0.36, 0.78, { ghost: 1 }],
          [0.36, 0.78, { ghost: 1 }],
          [0.36, 0.78, { ghost: 1, token: 1 }],
          [0.36, 0.78, { ghost: 1 }],
        ]); // 雪女が、こおらせた道
        P.rest(0.6);
        Q.ally("patch", 0.5);
        Q.cannon(); // 大男が、なげる
        P.rest(0.6);
        Q.ally("thunder", 0.3);
        Q.rocks(6); // 雷が、岩をくだく
        scene(2);
        Q.cliff(220);
        Q.ally("ai", 0.4);
        Q.hop("data", [
          [0.38, 0.74, { ghost: 1 }],
          [0.38, 0.74, { ghost: 1, up: 30 }],
          [0.38, 0.74, { ghost: 1, up: 60 }],
          [0.38, 0.74, { ghost: 1, up: 30, token: 1 }],
        ]); // AIの、光の道
        Q.beat("--l---");
        Q.ally("count", 0.5);
        Q.fly(4, [
          [1.3, 140, 230],
          [2.7, 200, 230],
        ]); // 伯爵のコウモリが、はこぶ
        P.rest(0.8);
        Q.ally("moon", 0.7);
        Q.spring({ pit: 2 }); // 月のおもちで、はねる
        Q.plunge(1.1, { tilt: 0.55 });
        P.item("?");
        P.rest(0.8);
        Q.last(); // みんなの雪玉で、雪崩を止める
        scene(3); // 灯りが、もどる
        P.kick(0.6);
        Q.cheer(["king", "yuki", "crown", "count", "patch", "mic", "ai", "thunder", "moon"]); // みんなが、手をふって待っている
        P.kick(1.2);
      },
    },
  ];
  /* むずかしさ：[地図に出す数（1〜5）, すき間に足す岩と敵の間かく（秒。小さいほど多い。0＝足さない）, ボスの攻撃の間かく（倍）]
     数は、腕前をかえた自動プレイ（hard.py）で、なくすハートの数を測って決めた */
  const LEVEL = [
    [1, 0, 1.12],
    [2, 0, 1.06],
    [3, 0.96, 1],
    [3, 0, 1.12],
    [3, 1, 0.95],
    [4, 0.6, 0.78],
    [4, 1.08, 0.84],
    [5, 0.72, 1],
  ];
  STAGES.forEach((s, i) => ((s.no = i), ([s.lv, s.more, s.pace] = LEVEL[i])));

  /* ── 前のステージ ──
     8ステージの旅に組みかえる前の、8つのコース（1〜5と、もっと先の3つ）。地図の2ページ目で遊べる。番号は 100 から */
  const CLASSIC = [
    {
      name: L("はじめの雪山", "First Slope", "最初的雪山"),
      fast: 0.96,
      scenes: [{ name: L("はじめの雪山", "First Slope", "最初的雪山"), tod: 0 }],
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
      fast: 0.98,
      boss: "king",
      art: ["qFoe1", "qFoe5", "gLime", "gTeal", "gCabin"],
      scenes: [{ name: L("ロープウェイわたり", "Ropeway Crossing", "跨越纜車"), tod: 0 }],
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
      name: L("まっくらの森", "Pitch-Dark Forest", "漆黑森林"),
      fast: 1,
      boss: "patch",
      scenes: [{ name: L("まっくらの森", "Pitch-Dark Forest", "漆黑森林"), ridge: 0.48, trick: "dark", tod: 2, bg: "qForest" }],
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
      name: L("氷の洞くつ", "Ice Cavern", "冰之洞窟"),
      fast: 1.02,
      boss: "yuki",
      scenes: [{ name: L("氷の洞くつ", "Ice Cavern", "冰之洞窟"), ridge: 0.5, trick: "drip", tod: 0, bg: "qCave", plant: "ice" }],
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
      name: L("回る氷の城", "Castle of Spinning Ice", "旋轉冰之城"),
      fast: 1.05,
      boss: "count",
      scenes: [{ name: L("回る氷の城", "Castle of Spinning Ice", "旋轉冰之城"), ridge: 0.44, trick: "bolt", tod: 1, storm: 0.3, bg: "qCastle" }],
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

    {
      name: L("空の上", "Above the Clouds", "天空之上"),
      fast: 1.03,
      boss: "thunder",
      art: ["qFoe3"],
      scenes: [{ name: L("空の上", "Above the Clouds", "天空之上"), ridge: 0.665, tod: 0, bg: "qSky", bare: 1 }],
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
      name: L("AIの街", "City of the Lonely AI", "AI之城"),
      fast: 1.05,
      boss: "ai",
      art: ["qFoe3", "qFoe4"],
      scenes: [{ name: L("AIの街", "City of the Lonely AI", "AI之城"), ridge: 0.655, tod: 2, bg: "qCity", bare: 1 }],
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
      name: L("宇宙", "Outer Space", "宇宙"),
      fast: 1.06,
      boss: "moon",
      art: ["qFoe4"],
      scenes: [{ name: L("宇宙", "Outer Space", "宇宙"), ridge: 0.645, tod: 2, grav: 0.74, bg: "qSpace", bare: 1 }],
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
  CLASSIC.forEach((s, i) => Object.assign(s, { no: 100 + i, classic: 1, lv: [1, 3, 4, 2, 5, 3, 3, 5][i] }));
  const stageOf = (n) => (n >= 100 ? CLASSIC[n - 100] : STAGES[n]);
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
        // 近づくと、氷の上を、よろよろすべってくる
        const d = o.x - K.r.x;
        if (d < 420) o.spin = 1;
        o.x -= (o.spin ? 260 : 20) * dt;
        o.rot = o.spin ? Math.atan(slope(o.x)) + Math.sin(o.t * 11) * 0.13 : Math.sin(o.t * 30) * 0.03;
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
      h: 94,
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
      art: ["qFoe6", 3],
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
    // 江戸：雪玉を投げてくる忍者
    ninja: {
      art: ["qFoe6", 0],
      w: 30,
      h: 80,
      hp: 2,
      pt: 400,
      c: "#24306a",
      move(o, dt) {
        o.cd = (o.cd ?? 0.5) - dt;
        o.rot = Math.sin(o.t * 5) * 0.03 - Math.max(0, 0.25 - Math.abs(o.cd - 1.3)) * 0.5;
        if (o.cd < 0 && o.x - K.r.x > 260) {
          o.cd = 1.5;
          lob(o.x - 34, foot(o) - 52, 0.9, 13);
        }
      },
    },
    // かさおばけ：高くはねる
    kasa: {
      art: ["qFoe6", 1],
      w: 28,
      h: 92,
      hp: 1,
      pt: 300,
      c: "#d8392f",
      move(o, dt) {
        FOE.hop.move(o, dt);
        o.rot = Math.sin(o.t * 5) * 0.12;
      },
    },
    // ろくろ首：のんびり、ゆらゆら
    rokuro: {
      art: ["qFoe6", 2],
      w: 34,
      h: 94,
      hp: 2,
      pt: 350,
      c: "#3a5fae",
      move(o) {
        o.rot = Math.sin(o.t * 1.8) * 0.06;
        o.sq = Math.sin(o.t * 1.8) * 0.05;
      },
    },
    // ガイコツのギターひき：リズムにのって、歩いてくる
    bone: {
      art: ["qFoe6", 4],
      w: 28,
      h: 90,
      hp: 2,
      pt: 350,
      c: "#f3ead8",
      move(o, dt) {
        o.x -= 70 * dt;
        o.rot = Math.sin(o.t * 7) * 0.09;
        o.sq = Math.abs(Math.sin(o.t * 7)) * 0.05;
        if (Math.floor(o.t * 1.4) !== o.beat) {
          o.beat = Math.floor(o.t * 1.4);
          K.pop("♪", o.x + 10, foot(o) - 108);
        }
      },
    },
    // かぼちゃオバケ：ランタンの明かり
    pumpkin: {
      art: ["qFoe6", 5],
      fly: 1,
      w: 34,
      h: 84,
      hp: 2,
      pt: 350,
      c: "#f0952a",
      glow: "255,214,90",
      move(o, dt) {
        o.h0 = o.base + Math.sin(o.t * 2.1) * 48;
        o.x -= 45 * dt;
        o.rot = Math.sin(o.t * 2.1 + 1) * 0.1;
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

  /* ── ボス ──
     雪玉では、たおれない（ひるむだけ）。スノボの技を3回きめると、たおせる。技は、ボスごとにちがう。
     ボスの場所の地形は ARENA、技をきめる場面の動きは CUE に書いてある */
  const BOSS = {
    king: {
      name: L("樹氷の王さま", "The Frost King", "樹冰之王"),
      why: L("寒がりで、光をはなさない", "Too cold to let go of the light", "怕冷，不肯放開光"),
      art: "qKing",
      size: 1.22,
      w: 74,
      h: 220,
      hp: 3,
      c: "#d7ecfb",
      set: ["lob", "wave", "lob", "wave2"],
      more: "lob3", // 1回当てると、ふえる攻撃
      tip: L("うまってる間に、頭をふんで。", "He is stuck! Stomp on his head.", "他卡在雪裡了，踩他的頭。"),
      how: L("うまったら、頭をふむ", "Stomp his head when stuck", "卡住時踩他的頭"),
      cue: L("頭をふめ！", "Stomp his head!", "踩他的頭！"),
      high: 0,
    },
    patch: {
      name: L("つぎはぎの大男", "The Patchwork Giant", "縫補巨人"),
      why: L("遊び相手を、さがしている", "Looking for a playmate", "正在找玩伴"),
      art: "qPatch",
      size: 1.3,
      w: 70,
      h: 190,
      hp: 3,
      c: "#9bb08d",
      set: ["lob", "roll", "wave", "roll"],
      more: "lob", // 1回当てると、ふえる攻撃
      tip: L(
        "とまらないで。全部とびこえたら、\n勝手にころぶから。",
        "Don't stop. Clear every jump\nand he will trip.",
        "別停下來。全部跳過去，\n他就會自己跌倒。",
      ),
      how: L("逃げて、ぜんぶ跳ぶ", "Run and clear every jump", "邊逃邊全部跳過"),
      cue: L("逃げきれ！", "Outrun him!", "甩開他！"),
      high: 0,
    },
    yuki: {
      name: L("雪女", "The Snow Woman", "雪女"),
      why: L("ひとりは、もういや", "Tired of being alone", "不想再一個人了"),
      art: "qYuki",
      w: 52,
      h: 190,
      hp: 3,
      c: "#bfe4ff",
      set: ["spears", "orb", "breath", "orb"],
      more: "rain", // 1回当てると、ふえる攻撃
      tip: L("台から飛んで、\nそのまま、ぶつかって。", "Fly off the ramp\nand bump right into her.", "從跳台飛起來，\n直接撞上去。"),
      how: L("台で飛んで、ぶつかる", "Fly off the ramp into her", "從跳台飛起來撞上去"),
      cue: L("飛んで、ぶつかれ！", "Fly into her!", "飛起來撞她！"),
      high: 46,
    },
    count: {
      name: L("ドラキュラ伯爵", "Count Dracula", "德古拉伯爵"),
      why: L("じつは、暗いのがこわい", "Secretly afraid of the dark", "其實怕黑"),
      art: "qCount",
      w: 58,
      h: 200,
      hp: 3,
      c: "#4a3a5e",
      set: ["bats", "swoop", "spears", "swoop"],
      more: "rain", // 1回当てると、ふえる攻撃
      tip: L("床の光るしるしに、上から着地して。", "Jump and land on the glowing mark.", "跳起來，落在地上發光的記號上。"),
      how: L("光る床に、上から着地", "Land on the glowing floor", "落在發光的地板上"),
      cue: L("光るしるしに、着地！", "Land on the mark!", "落在記號上！"),
      high: 30,
    },
    thunder: {
      name: L("雷さま", "The Thunder God", "雷神"),
      why: L("最高の花火を、作りたい", "Dreams of the perfect firework", "想做出最棒的煙火"),
      art: "qThunder",
      size: 1.36,
      w: 66,
      h: 200,
      hp: 3,
      c: "#8f86c9",
      set: ["bolts", "sneeze", "bolts3", "lob"],
      more: "wave2", // 1回当てると、ふえる攻撃
      tip: L("雲をのぼって、太鼓にさわって。", "Climb the clouds and hit the drums.", "爬上雲朵，去碰太鼓。"),
      how: L("雲をのぼって、太鼓へ", "Climb the clouds, touch the drums", "爬上雲朵碰太鼓"),
      cue: L("雲をのぼれ！", "Climb the clouds!", "爬上雲朵！"),
      high: 26,
    },
    ai: {
      name: L("さみしいAI", "The Lonely AI", "寂寞的AI"),
      why: L("だれかに、いてほしい", "Just wants someone to stay", "希望有人陪著"),
      art: "qAi",
      size: 1.3,
      w: 64,
      h: 196,
      hp: 3,
      c: "#efe9e2",
      set: ["beams", "cams", "roll2", "beams"],
      more: "rain", // 1回当てると、ふえる攻撃
      tip: L("上のレールを、最後まですべって。\n線が切れるから。", "Grind the high rail to the end\nto cut the cable.", "滑完上面的軌道，\n就能切斷電線。"),
      how: L("光るレールを、最後まで", "Ride the glowing rail to the end", "滑完發光的軌道"),
      cue: L("レールで、線を切れ！", "Grind to cut the cable!", "滑軌道切斷電線！"),
      high: 0,
    },
    moon: {
      name: L("月の王さま", "The Moon King", "月之王"),
      why: L("もちつきには、灯りがいる", "The mochi festival must go on", "搗麻糬大會絕不能讓"),
      art: "qMoon",
      size: 1.36,
      w: 72,
      h: 210,
      hp: 3,
      c: "#ffffff",
      set: ["mochi", "wave", "meteors", "mochi"],
      more: "roll2", // 1回当てると、ふえる攻撃
      tip: L("落ちたおもち、上からふんで。", "Stomp the mochi on the ground.", "從上面踩掉在地上的麻糬。"),
      how: L("落ちたおもちを、ふむ", "Stomp the fallen mochi", "踩掉落的麻糬"),
      cue: L("おもちを、ふめ！", "Stomp the mochi!", "踩麻糬！"),
      high: 0,
    },
  };

  /* ============================================================
     遊んでいるときの中身
     ============================================================ */
  const tripBook = makeAdventure(K, STAGES, BOSS, q8, W);
  const show = makeShow(K); // 絵の動き（adventure-art.js）
  const bgAt = (x) =>
    S?.scenes[
      clamp(
        K.C.zones.findLastIndex((z) => z.x <= x),
        0,
        S.scenes.length - 1,
      )
    ]?.bg;
  // 面ごとの主役の遊び（adventure-plays.js）
  const plays = makePlays(K, L, {
    T: {
      stars: L("星座が、つながった！", "A constellation!", "星座連起來了！"),
      dud: L("しけった！", "Fizzled!", "熄滅了！"),
      all: L("みんなの、雪玉！", "Everyone's snowball!", "大家的雪球！"),
    },
    factory: (o) => S.no === 5 && !S.classic && (bgAt(o.x) === "bFactory" || (fin && o.x > fin)),
    boss: (key) => BOSS[key],
    sprite: (...a) => sprite(...a),
    pal: (key) => IMG.qPal && sprite(IMG.qPal, "qPal", PAL[key].n, PAL[key].h, 0),
    snowball: (...a) => snowball(...a),
    gun: () => gun,
    ai: () => AI2.name,
    charge: (n) => charge(n),
    heal: (n) => heal(n),
    endless: () => memory.dash.life === 0,
    snap: (k) => snap(k),
    // 空から、次の景色へおりる
    land(i) {
      const { r, cam } = K;
      const v = V();
      let x = K.C.zones[i].x + v * 0.4;
      while (K.isHole(x)) x += 40;
      Object.assign(r, { x, y: ground(x) - 380, v, vx: v, vy: 40, ang: 0.1, on: null, rail: null, jumps: 1, inv: 2 });
      cam.y = ground(x) - 190;
      cam.z = 1;
      foes = [];
      shots = [];
      bad = [];
      K.gather();
    },
    talk(o) {
      if (quick || q8().seen["m" + o.id]) return;
      letGo();
      K.mode = "paused";
      speak(
        typeof o.list === "function" ? o.list(plays) : o.list,
        () => {
          q8().seen["m" + o.id] = 1;
          persist();
          ui.hidden = true;
          if (K.mode === "paused") K.mode = "run";
        },
        { cls: " mid" },
      );
    },
  });
  const whale = makeWhale(K, L);
  whale.onRing = tripBook.sky;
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
  let flag = -1; // 最後に通った旗
  let flags = [];
  let won = false; // ボスをたおした
  let shown = {};
  let dark = 0; // まっくらの濃さ
  let trickT = 0; // 次のつらら・雷まで
  let told = false;
  let cur = 0; // いまの景色（S.scenes の番号）
  const SC = () => S.scenes[Math.min(cur, S.scenes.length - 1)];
  const G = (i) => 1500 * (S.scenes[Math.min(i, S.scenes.length - 1)].grav || 1);
  const from = (i) => (i ? K.C.zones[i].x : 900); // 景色の始まりの場所
  const until = (i) => Math.min(i + 1 < S.scenes.length ? K.C.zones[i + 1].x : Infinity, (S.home ?? S.out) === i ? Infinity : arena);
  let hint = {};
  let PERIOD = 4000; // ボスの場所は、この長さでくり返す
  let cues = []; // 技をきめる場面（ボスの場所の中）
  const night = document.createElement("canvas");
  const foot = (o) => ground(o.x) - (o.h0 || 0) + (o.sink || 0) + (o.pit || 0);

  const lob = (x, y, T = 1, size = 17) => {
    // T秒後に、やつもりんのいる所へ落ちる
    // ボスの玉は、少し先に落ちる（落ちる所を見て、跳びこえられる。雪玉で打ち落としてもいい）
    const tx = K.r.x + V() * T * 0.98 + (boss && !S.classic ? V() * 0.15 + rnd(-10, 30) : rnd(-30, 50));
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
          m.vx += (V() * 1.2) / 1.25; // 少し先に落ちる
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
    }, 0.45);
  }

  const add = (kind, x, h = 0) => {
    const d = FOE[kind];
    foes.push({ kind, d, x, h0: h, base: h, hp: d.hp, t: 0, seed: rnd(0, 6), rot: 0 });
  };

  // スノボの技が、きまった
  function hitBoss(x, y) {
    const b = boss;
    if (!b || b.hp <= 0 || b.safe > 0) return false;
    b.hp--;
    b.flash = 1;
    b.spot = null;
    b.open = 0;
    b.guard = guardOf(b.hp);
    guardBar();
    if (!S.classic) {
      b.n = 0;
      if (!calm)
        $("qBoss").animate(
          [
            { scale: "1.08", filter: "brightness(2)" },
            { scale: "1", filter: "none" },
          ],
          { duration: 320 },
        );
    }
    b.safe = 2.6;
    b.used = 1;
    b.win = 1;
    b.mark = null;
    b.todo = [];
    for (const o of bad) if (!o.back) o.dead = 1;
    K.gain(1500, null);
    K.puff(x, y, 34, 460);
    K.burst(x, y, "#ffe27a", 34);
    K.stop = 0.1;
    K.cam.shake = 12;
    K.snd.play("smash");
    K.snd.play("pita", 3);
    K.pop(W.weak, b.x, b.y - b.d.h - 24, 1);
    K.r.inv = Math.max(K.r.inv, 1.2);
    if (b.hp <= 0) return (down(), true);
    if (K.r.hp === 1) gifts.push({ k: "heart", x: K.r.x + 480, y: ground(K.r.x) - 160, t: 0 }); // あと1つのときは、ハートを出す
    b.fly = 0.001; // ふきとんで、また前にもどってくる
    return true;
  }
  // 雪玉が何回か当たると、ひるんで、攻撃が止まる
  function daze(n) {
    const b = boss;
    if (!b || b.hp <= 0 || b.fly) return;
    b.flash = 1;
    if (b.rest > 0 || b.at || (b.heat = (b.heat || 0) + n) < 4) return;
    b.heat = 0;
    b.rest = 6;
    b.daze = 1.3;
    if (!S.classic) charge(2);
    b.todo = [];
    b.cd = Math.max(b.cd, 1.7);
    K.pop(W.daze, b.x, b.y - b.d.h - 24, 1);
    K.snd.play("stomp");
  }
  /* ── ボスの守り ──
     守りがある間は、技が通らない。光る「ひび」が、少しの間だけ出る。そこに雪玉を当てると、守りがけずれる。
     下のひびは地面から、上のひびは跳んで投げる。守りがくずれたら、技をきめる（失敗2回で、守りが少しもどる） */
  // のこりの体力（0〜3）ごとの、守りのかたさ。先のステージほど、かたい
  const guardOf = (hp) => (S.classic || hp <= 0 ? 0 : S.no < 2 ? 3 : S.no < 5 ? 4 : 5);
  const SPOT_R = 33; // ひびの大きさ
  const TUNE = [
    [0, 4, 7, 9, 7, 4, 2, 4, 0, 4, 7, 12, 9, 7, 4, 2],
    [-3, 0, 4, 0, -3, 0, 2, 4, 7, 4, 2, 0, -3, 0, 2, 0],
    [7, 12, 9, 7, 4, 7, 2, 4, 7, 12, 14, 12, 9, 7, 9, 4],
    [-3, 4, 2, 4, -3, 4, 2, 0, -3, 4, 7, 4, 2, 0, 2, -3],
    [4, 4, 7, 4, 9, 7, 4, 2, 4, 4, 7, 12, 9, 7, 4, 7],
    [4, 2, 0, -3, -5, -3, 0, 2, 4, 7, 4, 2, 0, 2, -3, 0],
    [0, 7, 4, 12, 7, 14, 12, 7, 2, 9, 7, 14, 9, 16, 12, 9],
    [0, 2, 4, 7, 4, 7, 9, 12, 9, 12, 14, 12, 9, 7, 4, 7],
  ];
  const guarded = () => boss && !S.classic && boss.guard > 0;
  function spotStep(b, dt) {
    if (b.spot) {
      const q = b.spot;
      q.t += dt;
      q.x = b.x - b.d.w * 0.95;
      q.y = ground(q.x) - q.h - Math.sin(q.t * 3) * q.move;
      if (q.t > q.life) {
        b.spot = null;
        b.spotCd = 0.55;
      }
      return;
    }
    if ((b.spotCd = (b.spotCd ?? 0.5) - dt) > 0 || b.daze > 0 || b.swoop) return;
    // 的は、いつも同じ高さ。当てるまで、ほとんど消えない
    b.spot = { t: 0, h: 60, life: 6, move: 0, x: b.x, y: b.y };
    K.snd.play("star", 2);
    if (!hint.spot) {
      hint.spot = 1;
      b.spot.life += 1.2;
    }
  }
  function crack(n, x, y) {
    const b = boss;
    if (!guarded() || b.fly) return;
    b.guard = Math.max(0, b.guard - n);
    b.flash = 1;
    b.spot = null;
    b.spotCd = 0.7;
    K.burst(x, y, "#bff1ff", 22);
    K.puff(x, y, 10, 260);
    K.stop = 0.05;
    K.gain(300, null);
    K.snd.play("smash");
    guardBar();
    if (b.guard > 0.05) return;
    b.guard = 0;
    b.open = 2;
    b.daze = 1.5;
    b.skip = 0.9;
    b.todo = [];
    b.cd = Math.max(b.cd, 2);
    for (let i = 0; i < 7; i++) K.burst(b.x + rnd(-80, 80), b.y - rnd(10, b.d.h), i % 2 ? "#bff1ff" : "#ffffff", 8);
    K.flash("#dff6ff", 0.5);
    K.cam.shake = 10;
    K.call(W.broken, "", "gold");
    if (S.boss === "moon") ((b.n = 0), (b.cd = 1.1)); // すぐ、おもちを投げてくる
    K.snd.play("pita", 4);
  }
  // 左上：星の数（50こで、ハート）
  {
    const e = document.createElement("div");
    e.id = "qStars";
    e.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.700l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z" fill="#ffd23f" stroke="#16304f" stroke-width="1.600" stroke-linejoin="round"/></svg><b id="qStarN">0</b><small>/ 50</small><i></i><em>♥</em>`;
    $("sdItems").before(e);
  }
  const guardBar = () => {
    const b = boss;
    const e = $("qStep");
    const on = !!b && !S.classic && b.hp > 0 && !won;
    e.hidden = !on;
    $("qBoss").classList.toggle("open", on && b.guard <= 0);
    if (!on) return;
    const [one, two] = e.querySelectorAll("span");
    e.classList.toggle("two", b.guard <= 0);
    one.querySelector("em").textContent = W.toIce;
    one.querySelector("i").innerHTML = Array.from({ length: guardOf(b.hp) }, (_, i) => `<s class="${i < Math.ceil(b.guard - 0.05) ? "on" : ""}"></s>`).join("");
    two.querySelector("em").textContent = b.easy ? W.easyHow : b.d.how;
  };
  /* 氷のよろい：守りがある間、ボスをつつむ。当てるたびに、ひびがふえる */
  function paintIce(b) {
    if (!guarded() || b.fly || b.hp <= 0 || b.inT < 0.6 || b.swoop > 0.5) return;
    const max = guardOf(b.hp);
    const w = b.d.w * 1.25 + 14;
    const h = b.d.h * 1.22;
    const P = [
      [-0.72, 0.02],
      [-1, -0.28],
      [-0.94, -0.66],
      [-0.5, -0.97],
      [0.04, -1.06],
      [0.58, -0.94],
      [0.97, -0.62],
      [1, -0.24],
      [0.7, 0.02],
    ];
    g.save();
    g.translate(b.x + (b.flash > 0.3 ? rnd(-5, 5) : 0), b.y + 6);
    g.lineJoin = g.lineCap = "round";
    const shape = () => {
      g.beginPath();
      for (const [x, y] of P) g.lineTo(x * w, y * h);
      g.closePath();
    };
    shape();
    g.fillStyle = b.flash > 0.3 ? "rgba(255,255,255,.75)" : "rgba(150,222,255,.36)";
    g.fill();
    g.lineWidth = 9;
    g.strokeStyle = INK;
    g.stroke();
    g.lineWidth = 4.5;
    g.strokeStyle = "#d9f7ff";
    g.stroke();
    // 光
    g.lineWidth = 7;
    g.strokeStyle = "rgba(255,255,255,.85)";
    g.beginPath();
    g.moveTo(w * 0.5, -h * 0.84);
    g.lineTo(w * 0.8, -h * 0.58);
    g.moveTo(w * 0.84, -h * 0.5);
    g.lineTo(w * 0.86, -h * 0.4);
    g.stroke();
    // ひび
    const n = Math.round((1 - b.guard / max) * 6);
    for (const [lw, c] of [
      [7, INK],
      [3, "#ffffff"],
    ]) {
      g.lineWidth = lw;
      g.strokeStyle = c;
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + 0.5;
        let [x, y] = [Math.cos(a) * w * 0.12, -h * 0.52 + Math.sin(a) * h * 0.08];
        g.moveTo(x, y);
        for (let q = 1; q < 4; q++) {
          const t = a + (q % 2 ? 0.42 : -0.34);
          g.lineTo((x += Math.cos(t) * w * 0.25), (y += Math.sin(t) * h * 0.14));
        }
      }
      g.stroke();
    }
    g.restore();
  }
  // 雪玉の的。丸が小さくなって消えるまでが、当てられる時間
  function paintSpot(b) {
    const q = b.spot;
    if (!q) return;
    const now = aimed(); // いま投げると、当たる
    const k = Math.min(1, q.t * 6) * (now ? 1.18 + Math.sin(K.clock * 22) * 0.06 : 1);
    const left = clamp(1 - q.t / q.life, 0, 1);
    K.glow(q.x, q.y, 104, now ? "255,226,90" : "255,255,255", now ? 0.95 : 0.6);
    g.save();
    g.translate(q.x, q.y);
    // ことば
    const up = q.h > 150;
    g.font = "900 25px 'M PLUS Rounded 1c', 'Noto Sans JP', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const text = up ? W.high : W.low;
    const tw = g.measureText(text).width + 30;
    const tx = -Math.max(0, tw / 2 - 60);
    g.fillStyle = now ? "#ffe14a" : "#ffffff";
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(tx - tw / 2, -SPOT_R - 62, tw, 40, 12);
    g.fill();
    g.stroke();
    g.fillStyle = INK;
    g.fillText(text, tx, -SPOT_R - 41);
    g.scale(k, k);
    for (const [R, c] of [
      [SPOT_R + 5, INK],
      [SPOT_R + 1, "#ffffff"],
      [SPOT_R - 6, "#ef3b4c"],
      [SPOT_R - 15, "#ffffff"],
      [SPOT_R - 23, "#ef3b4c"],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(0, 0, R, 0, 7);
      g.fill();
    }
    // のこり時間の輪
    g.lineCap = "round";
    for (const [w, c] of [
      [12, INK],
      [7, now ? "#ffd23f" : "#8fe3ff"],
    ]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      g.arc(0, 0, SPOT_R + 13, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }
  /* 雪玉を投げる。4発までで、滑っているともどる。長おししてはなすと、大玉（2発ぶん） */
  const AMMO = 4;
  const full = () => AMMO;
  const free = () => gun.big > 0 || gun.three > 0; // 強化中は、へらない
  function fire(big) {
    if (plays.away) return void plays.shoot();
    if (plays.busy) return;
    if (K.mode !== "run" || trip || (gun.cd > 0 && !big)) return;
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
    tripBook.jet();
    memory.dash.tossed = 1;
    gun.cd = 0.36;
    gun.pose = 0.24;
    const T0 = THROW[K.wear] || THROW[""];
    if (big || gun.big > 0) toss(-40, { pow: 4, r: 24 });
    else if (gun.three > 0) for (const v of [-150, -20, 110]) toss(v);
    else {
      T0(r);
      if (!gun.named && K.wear) {
        // その回の1発目だけ、技の名前を出す
        gun.named = 1;
        K.pop(T(K.WEAR.find((w) => w.id === K.wear).ball) + "！", r.x + 40, r.y - 130, 1);
      }
    }
    K.snd.play(big ? "spring" : "throw");
  }
  // 雪玉を1つ出す。色（hot・tint）は、ウェアで決まる
  const TINT = { gold: "#ffd23f", bear: "#f3e6d2" };
  /* ボスの「ひび」と、いま投げる高さのずれ（px）。小さければ、ちょうど当たる高さへ寄せる。
     低いひびは地面から、高いひびは跳んでから */
  const AIM = () => (S.no ? 58 : 70);
  function aimOff(s) {
    const q = boss?.spot;
    if (!q || !guarded()) return Infinity;
    const { r } = K;
    const v = r.on ? r.v : r.vx;
    const T = (q.x - s.x) / (s.vx - v);
    if (T < 0.05 || T > 1.2) return Infinity;
    return { T, d: q.y + v * slope(q.x) * T - (s.y + s.vy * T + 0.5 * s.g * T * T) };
  }
  const shotNow = () => ({
    x: K.r.x + 26,
    y: K.r.y - 58,
    vx: Math.max(K.r.on ? K.r.v : K.r.vx, 300) + 860,
    vy: -20 + (K.r.on ? K.r.v * slope(K.r.x) * 0.95 : K.r.vy * 0.25),
    g: 90,
  });
  const canHit = (q) => q.d > -AIM() && q.d < AIM() * 2.2; // 低い所は、地面からとどく
  const aimed = () => canHit(aimOff(shotNow()));
  function toss(vy, o = {}) {
    const { r } = K;
    const s = {
      hot: K.wear === "fire",
      tint: TINT[K.wear],
      x: r.x + 26,
      y: r.y - 58,
      vx: Math.max(r.on ? r.v : r.vx, 300) + (boss ? 860 : 640), // ボスには、まっすぐ遠くまでとどく
      vy: vy + (r.on ? r.v * slope(r.x) * 0.95 : r.vy * 0.25),
      r: 11,
      pow: 1,
      g: boss ? 90 : 420,
      life: 1.5,
      t: 0,
      hit: new Set(),
      ...o,
    };
    if (!s.roll && !s.bounce) {
      const q = aimOff(s);
      if (canHit(q)) s.vy += (q.d / q.T) * 0.9;
    }
    shots.push(s);
    return s;
  }
  /* ── ウェアごとの、雪玉の投げ方 ── 名前は yatsumorin-snow.js の WEAR の ball */
  const THROW = {
    "": () => toss(-20),
    // 3連発：小さい玉が、つづけて3つ
    check() {
      toss(-20, { r: 9, pow: 0.6 });
      gun.row = 2;
      gun.rowT = 0.08;
    },
    // ころがる雪玉：地面をころがって、だんだん大きくなる。空の敵には当たらない
    bear() {
      toss(120, { roll: 1, r: 15, pow: 2, g: 1500, life: 2.3, vx: Math.max(K.r.v, 300) + 330 });
      gun.cd = 0.62;
    },
    // ねらう星：いちばん近い敵へ、まがって飛ぶ
    star: () => toss(-20, { home: 1, g: 90, r: 13, life: 1.7 }),
    // 火の玉：たおした敵を、つきぬける
    fire: () => toss(-20),
    // 3方向
    gold() {
      for (const v of [-230, -20, 150]) toss(v, { r: 10 });
      gun.cd = 0.52;
    },
    // はねる玉：地面や敵で、ぽんぽんはねる
    rainbow: () => toss(40, { bounce: 4, g: 1500, r: 13, life: 2.6 }),
    // もどる雪玉：行きも帰りも当たる。受けとると、1発もどる
    plain() {
      toss(0, { boom: 1, g: 0, r: 14, life: 2.6 });
      gun.cd = 0.5;
    },
  };
  // 雪玉の動き（ウェアごとのまがり方・はね方）
  function flyShot(s, dt) {
    const { r } = K;
    s.t += dt;
    if (s.home) {
      let best = null;
      let near = 760;
      const see = (x, y) => {
        const d = Math.hypot(x - s.x, y - s.y);
        if (x > s.x - 20 && d < near) {
          near = d;
          best = [x, y];
        }
      };
      for (const o of foes) if (!o.dead && !o.off && !s.hit.has(o)) see(o.x, foot(o) - o.d.h * 0.55);
      for (const b of bad) if (b.k === "orb" && !b.back && !b.dead) see(b.x, b.y);
      for (const o of K.near) if (o.t === "lever" && !o.on) see(o.x, o.y - 36);
      if (boss && boss.hp > 0 && !s.hit.has(boss)) boss.spot && guarded() ? see(boss.spot.x, boss.spot.y) : see(boss.x, boss.y - boss.d.h * 0.5);
      if (best) {
        const want = ((best[1] - s.y) / Math.max(40, best[0] - s.x)) * s.vx;
        s.vy += (clamp(want, -1500, 1500) - s.vy) * Math.min(1, dt * 11);
      } else s.vy += s.g * dt;
    } else if (s.boom) {
      // 行って、もどってくる（はやさは、滑るはやさに足す）
      const v = r.on ? r.v : r.vx;
      s.vx = v + 1200 - 1900 * s.t;
      if (s.t > 0.63 && !s.turn) {
        s.turn = 1;
        s.hit = new Set();
      }
      const y = s.turn ? r.y - 56 : Math.min(r.y - 56 + (s.x - r.x) * 0.2, ground(s.x) - 30);
      s.vy = 0;
      s.y += (y - s.y) * Math.min(1, dt * 9);
      if (s.turn && s.x < r.x + 24) {
        s.dead = 1;
        reload(1);
        K.burst(r.x + 20, r.y - 56, "#ffffff", 7);
        K.snd.play("star", 2);
      }
    } else s.vy += s.g * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const y = ground(s.x) - s.r;
    if (s.y < y || K.isHole(s.x) || s.vy < 0) return;
    if (s.roll) {
      s.y = y;
      s.vy = 0;
      s.r = Math.min(s.big || 34, s.r + dt * 17);
      s.pow = s.big ? 9 : s.r > 27 ? 3 : 2;
      s.life = Math.max(s.life, s.big ? 4 : 0);
      if (Math.random() < dt * 26) K.puff(s.x - s.r * 0.6, y + s.r, 1, 90);
    } else if (s.bounce > 0) {
      s.bounce--;
      s.y = y;
      s.vy = -430 + slope(s.x) * s.vx;
      K.burst(s.x, y + s.r, HUES[s.bounce % 6], 5);
      K.snd.play("land", 0.25);
    }
  }
  const HUES = ["#ff5a5a", "#ffa63d", "#ffe14a", "#6fdc6a", "#5ab4ff", "#a07bff"];
  /* ── ウェアごとの、必殺技のおまけ ── どれも、画面の敵をたおして、ボスに1回きめる。そのあとに起きること */
  const BONUS = {
    "": () => (gun.ammo = full()), // 大なだれ：雪玉が満タン
    check: () => (gun.rush = 4), // 雪玉連射：4秒間、勝手に連射
    bear() {
      // くまの大雪玉：巨大な雪玉が、前をころがる。ハートも1つもどる
      toss(60, { roll: 1, big: 64, r: 52, pow: 9, g: 1500, life: 4, vx: K.r.v + 190 });
      heal(1);
    },
    star() {
      gun.rain = 4; // 流れ星の雨：4秒間、星が敵にふる
      K.r.mag = Math.max(K.r.mag, 8);
    },
    fire() {
      gun.flame = 4; // 炎のダッシュ：4秒間、火をまとって無敵
      if (boss) K.r.inv = Math.max(K.r.inv, 4);
      else K.r.boost = Math.max(K.r.boost, 4);
    },
    gold: () => (gun.big = 5), // 黄金ラッシュ：5秒間、投げ放題の大玉
    rainbow() {
      gun.sky = 5; // にじの空：5秒間、何回でも跳べて、無敵
      K.r.inv = Math.max(K.r.inv, 5);
    },
    plain() {
      gun.rest = 3;
      heal(9); // ひと休み：ハートが全部もどる
      K.r.inv = Math.max(K.r.inv, 3);
    },
  };
  const BONUS_TIP = {
    "": L("雪玉が、満タン", "Snowballs refilled", "雪球補滿"),
    check: L("4秒間、勝手に連射", "Auto-fire for 4 seconds", "自動連射4秒"),
    bear: L("ハートも、1つもどる", "One heart back, too", "還會恢復1顆愛心"),
    star: L("4秒間、敵に星がふる", "Stars rain on foes for 4 seconds", "4秒內，流星落向敵人"),
    fire: L("4秒間、無敵", "Unstoppable for 4 seconds", "無敵4秒"),
    gold: L("5秒間、でっかい雪が投げ放題", "Unlimited giants for 5 seconds", "5秒內，大雪球丟不完"),
    rainbow: L("5秒間、何回でも跳べる", "Endless jumps for 5 seconds", "5秒內，可以一直跳"),
    plain: L("ハートが、全部もどる", "All hearts restored", "愛心全部恢復"),
  };
  // にじの空・ひと休みのあいだの、体のまわりの絵
  function aura() {
    const { r } = K;
    if (gun.sky > 0) {
      // 後ろにのびる、にじの帯
      const a = clamp(gun.sky * 1.5, 0, 1);
      if (sky6.length && Math.abs(sky6[sky6.length - 1][0] - r.x) > 300) sky6 = []; // ボスの場所でくり返したとき
      sky6.push([r.x, r.y - 34]);
      if (sky6.length > 26) sky6.shift();
      g.lineCap = g.lineJoin = "round";
      g.lineWidth = 8;
      HUES.forEach((c, i) => {
        g.strokeStyle = c;
        g.globalAlpha = a * 0.85;
        g.beginPath();
        sky6.forEach(([x, y], n) => g.lineTo(x, y + (i - 2.5) * 7.4 * Math.min(1, n / 9)));
        g.stroke();
      });
      g.globalAlpha = 1;
    } else if (sky6.length) sky6 = [];
    if (gun.rest > 0) K.glow(r.x, r.y - 44, 130, "255,190,130", 0.55 * clamp(gun.rest, 0, 1));
  }
  let sky6 = [];
  function heal(n) {
    K.r.hp = Math.min(K.maxHp(), K.r.hp + n);
    K.hearts();
    K.burst(K.r.x, K.r.y - 60, "#ff8fb0", 18);
  }
  function bonusStep(dt) {
    const { r } = K;
    if (gun.row > 0 && (gun.rowT -= dt) < 0) {
      gun.row--;
      gun.rowT = 0.08;
      toss(-20, { r: 9, pow: 0.6 });
      K.snd.play("throw");
    }
    const tick = (k, gap, f) => {
      if (!(gun[k] > 0)) return;
      gun[k] -= dt;
      if ((gun.tick = (gun.tick || 0) - dt) < 0) {
        gun.tick = gap;
        f();
      }
    };
    tick("rush", 0.1, () => {
      gun.pose = 0.2;
      toss(rnd(-170, 70), { r: 10 });
      K.snd.play("throw");
    });
    tick("rain", 0.15, () => toss(0, { home: 1, g: 500, r: 16, pow: 2, x: r.x + rnd(80, K.size.VW * 0.6), y: r.y - 430, vx: r.v + 120, vy: 620, life: 1.6 }));
    tick("flame", 0.04, () => K.burst(r.x - rnd(10, 40), r.y - rnd(8, 60), ["#ffe27a", "#ff9d2e", "#ff5a1f"][Math.floor(rnd(0, 3))], 3));
    tick("rest", 0.22, () => K.fxs().push({ k: "text", text: "♥", x: r.x + rnd(-46, 46), y: r.y - rnd(50, 90), t: 0, life: 0.9, big: 1 }));
    tick("sky", 0.05, () => {
      if (ground(r.x) - r.y < 560) r.jumps = Math.min(r.jumps, 1); // 高くなりすぎない
      r.third = 0;
      K.burst(r.x - 30, r.y - rnd(6, 56), HUES[Math.floor(rnd(0, 6))], 2);
    });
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
  /* 星：50こで、ハートが1つもどる。ハートが満タンなら「8」が1つ */
  const STARS = 50;
  let stars = 0;
  function starGot() {
    stars++;
    if (stars >= STARS) {
      stars = 0;
      const heart = (memory.dash.life ?? 5) && K.r.hp < K.maxHp();
      if (heart) heal(1);
      else charge(1);
      if (heart) K.pop(W.starHeart, K.r.x + 10, K.r.y - 150, 1);
      K.burst(K.r.x, K.r.y - 60, "#ffe27a", 22);
      K.snd.play("item");
    }
    starBar();
  }
  const starBar = () => {
    $("qStarN").textContent = stars;
    $("qStars").style.setProperty("--p", stars / STARS);
  };
  /* 「8」が足りないステージは、とちゅうの星を「8」にかえる。はじめの半分で、8こ集まるように、むらなく置く */
  function spread8(k) {
    const N = 20;
    const x0 = k.zones[0].x + k.V();
    const x1 = k.X() - k.V();
    const list = k.ob.filter((o) => (o.t === "star" || o.t === "token") && o.x > x0 && o.x < x1);
    for (let i = 0; i < N; i++) {
      const a = lerp(x0, x1, i / N);
      const b = lerp(x0, x1, (i + 1) / N);
      const here = list.filter((o) => o.x >= a && o.x < b);
      if (here.some((o) => o.t === "token")) continue;
      const low = here.filter((o) => k.at(o.x) - o.y < 190).sort((p, q) => Math.abs(p.x - (a + b) / 2) - Math.abs(q.x - (a + b) / 2));
      if (low[0]) low[0].t = "token";
    }
  }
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
    if (gun.sp < 8 || K.mode !== "run" || gun.use > 0 || plays.away || plays.busy) return;
    gun.sp = K.r.tok = 0;
    K.gauge();
    gun.use = 1.5;
    K.r.inv = Math.max(K.r.inv, 2.6);
    K.ts = 0.05;
    gun.cast = 3;
    const e = $("qCut");
    e.hidden = false;
    e.classList.remove("go");
    void e.offsetWidth;
    e.classList.add("go");
    K.snd.play("fever");
    K.buzz(120);
    const cast = gun;
    setTimeout(() => {
      if (gun === cast) e.hidden = true;
    }, 1300);
    setTimeout(function resolveCast() {
      if (K.quest !== quest || gun !== cast) return;
      if (K.mode === "paused") return setTimeout(resolveCast, 100);
      if (K.mode !== "run") return;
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
        boss.safe = 0;
        guarded() ? crack(9, boss.x, boss.y - boss.d.h / 2) : hitBoss(boss.x, boss.y - boss.d.h / 2);
      }
      gun.sp = K.r.tok = 0;
      K.gauge();
      K.call(T(K.WEAR.find((w) => w.id === K.wear).sp), BONUS_TIP[K.wear], "gold");
      BONUS[K.wear]();
      gun.cast = 1.15;
      show.cast(K.wear);
    }, 1050);
  }

  function harm() {
    if (K.r.inv > 0 || K.safe()) return;
    K.hurt(null);
  }
  function kill(o, how) {
    o.dead = 1;
    show.fall(o, foot(o));
    show.play("hit", o.x, foot(o) - o.d.h * 0.5, 150, 0.36);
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
    const want = !tripBook.lit && kind === "dark" && on && ((u > 0.18 && u < 0.52) || (u > 0.66 && u < 0.9)) ? 1 : 0;
    dark = clamp(dark + (want ? dt : -dt) * 1.1, 0, 1);
    const go = on && u > 0.12 && u < 0.93 && (kind === "drip" || kind === "bolt");
    if ((want || go) && !told) {
      told = true;
      K.say(W[kind]);
    }
    if (!go || (trickT -= dt) > 0) return;
    // どちらも、少し先の決まった場所に落ちて、しばらく残る。跳びこえるか、雪玉でこわす
    const ice = kind === "drip";
    const x = r.x + V() * (ice ? 1.9 : 1.4);
    const busy =
      K.near.some((o) => Math.abs(o.x - x) < 190 && !["star", "token", "foe", "item", "wind"].includes(o.t)) || foes.some((o) => o.x > x - 60 && o.x < x + 330);
    if (
      busy ||
      K.near.some((o) => o.t === "track") ||
      slope(x) < 0.1 ||
      slope(r.x) < 0.1 ||
      slope(x) > 0.32 ||
      K.isHole(x) ||
      K.isHole(x + 60) ||
      K.isHole(x - 60)
    )
      return void (trickT = 0.25);
    trickT = ice ? rnd(2.4, 4) : rnd(3.4, 5.2);
    if (ice) bad.push({ k: "stal", x, y: ground(x) - 520, vx: 0, vy: 0, r: 20, t: 0, wait: 0.7 });
    else bad.push({ k: "bolt", x, y: ground(x), vx: 0, vy: 0, r: 30, t: 0, wait: 0.85, floor: 1 });
  }

  /* ── 冒険だけの部品 ── */
  function parts(k) {
    const { P, run, cliff, chasm, X, V: v, at, ob, star, add: put, deco } = k;
    const foeAt = (kind, x, h = 0) => ob.push({ t: "foe", kind, h, x, y: 0 });
    const coin = (t, x, y) => ob.push({ t, x, y });
    const deck = (kind, x, w, y, o = {}) => ob.push({ t: "deck", deck: 1, kind, k: 0, x, x2: x + w, y, ...o });
    return {
      // 谷をわたる足場。list = [[手前のすき間, 長さ, { up 高さ・amp 上下に動く・crumble 乗ると落ちる・ghost 近づくと出る・foe・token }]]（長さは秒）
      hop(kind, list, { tilt = 0.2 } = {}) {
        const end = 0.4;
        const len = v() * (list.reduce((n, q) => n + q[0] + q[1], 0) + end);
        let x = P.pit(len, 0.9, 0.85, true, tilt);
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
      /* 譜面（ふめん）：1文字＝0.5秒。物を同じリズムで置いて、星を「お手本の通り道」に並べる。星を追えば、そのまま通れる
         - 星だけ　_ なにもない　r 岩　l 丸太　s 雪だるま　m 歩く敵　f 飛ぶ敵　h 上から下がった物（跳ばない）　g 穴　S ばね　i アイテム */
      beat(str, { m = "zombie", f = ["bat", 90], h = "ice", tilt = 0.2, amp = 0, item = "?" } = {}) {
        const u = 0.5;
        const s = v();
        const G = CONF.gravity;
        const a = X();
        const cells = [...str];
        // 地面
        for (let i = 0; i < cells.length;) {
          const hole = cells[i] === "g";
          let n = 1;
          while (i + n < cells.length && (cells[i + n] === "g") === hole) n++;
          const end = a + s * u * (i + n);
          if (hole) {
            deco.push({ t: "warn", x: X() - s * 0.3, s: 0.9 });
            P.pit(end - X() - 20, 0, 0, false, tilt);
          } else run(end - X(), tilt, amp, Math.max(1, Math.round((n * u) / 1.25)));
          i += n;
        }
        // お手本のジャンプ：[跳ぶ時間, 強さ]
        const T = (2 * 575) / G;
        const hop = [];
        cells.forEach((c, i) => {
          const t = (i + 0.5) * u;
          const x = a + s * t;
          if (c === "r" || c === "s" || c === "l") {
            put({ r: "rock1", s: "snowman", l: "log" }[c], x);
            hop.push([t - T * 0.54, 575]);
          } else if (c === "g" && cells[i - 1] !== "g") hop.push([i * u - 0.14, 575]);
          else if (c === "S") {
            put("spring", x);
            hop.push([t, 900]);
          } else if (c === "m") foeAt(m, x);
          else if (c === "f") foeAt(f[0], x, f[1]);
          else if (c === "h") put("beam", x, 122, { kind: h });
          else if (c === "i") put("item", x, 118, { kind: item });
        });
        // 星
        const len = cells.length * u;
        for (let t = 0.1; t < len - 0.05; t += 0.19) {
          const c = cells[Math.floor(t / u)];
          const near = (k, w) => cells.some((q, i) => q === k && Math.abs((i + 0.5) * u - t) < w);
          if (c === "_" || near("m", 0.5) || near("i", 0.4)) continue;
          const j = hop.find(([t0, p]) => t > t0 && t < t0 + (2 * p) / G);
          const x = a + s * t;
          if (!j) {
            if (c !== "g") star(x, 44);
            continue;
          }
          const d = t - j[0];
          const y = at(a + s * j[0]) - 46 - j[1] * d + 0.5 * G * d * d;
          const top = Math.abs(d - j[1] / G) < 0.095;
          coin(top ? "token" : "star", x, Math.min(y, at(x) - 38));
        }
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
      branch(list, { kind = "wood", rocks = [], foes: low = [], spring = 0, prize = 0, kokeshi = 0, dip = 0, sunk = [] } = {}) {
        const a = X();
        const y0 = at(a);
        const s = v();
        const end = Math.max(...list.map((q) => q[0] + q[1]));
        const line = (x) => y0 + (x - a) * 0.2; // 上の道は、この線にそって作る
        run(s * (end + 0.9), 0.2, dip); // dip＝下の道が、谷のように深くなる
        k.deco.push({ t: "sign", x: a + s * 0.12, s: 1 });
        if (spring) {
          put("spring", a + s * 0.45, 0, { pow: 800 });
          [0.12, 0.24, 0.36].forEach((t) => coin("star", a + s * (0.45 + t), at(a + s * 0.45) - 80 - 780 * t + 750 * t * t));
        }
        list.forEach(([t, l, up = 0], i) => {
          const x = a + s * t;
          const y = line(x) - 158 - up;
          deck(kind, x, s * l, y, { k: 0.1, n: i });
          for (let u = 0.15; u < 1; u += 0.24) coin("star", x + s * l * u, y + s * l * u * 0.1 - 46);
          if (kokeshi && i === list.length - 1) coin("kokeshi", x + s * l * 0.5, y - 60);
          if (i === list.length - 1) prize ? put("item", x + s * l * 0.6, 0, { kind: "?", y: y - 60 }) : coin("token", x + s * l * 0.9, y - 50);
          else coin("token", x + s * (l + (list[i + 1][0] - t - l) / 2), y - 110);
        });
        for (const u of sunk) star(a + s * u, 44); // 下の道の星
        for (const u of rocks) put("rock1", a + s * u);
        for (const [f, u, h] of low) foeAt(f, a + s * u, h);
      },
      // 上昇風：おしている間、うかぶ。gates = [[場所, すき間の真ん中の高さ, すき間の大きさ]]
      fly(len, gates, { foes: list = [], kokeshi, tilt = 0.2 } = {}) {
        const s = v();
        const x1 = P.pit(s * len, 0.9, 1, false, tilt);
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
      // がけ：空中に飛び出して、h だけ下へ落ちる
      cliff(h, { foe } = {}) {
        const s = v();
        deco.push({ t: "arrow", x: X() + s * 0.2, s: 0.9 });
        run(s * 0.85, 0.12);
        const x0 = X();
        const y = at(x0);
        cliff(h);
        const T = Math.sqrt((2 * (h + 70)) / CONF.gravity);
        run(s * (T + 0.45), 0.42);
        run(s * 0.8, 0.2);
        for (let i = 1; i < 16; i++) {
          const t = i * 0.1;
          const px = x0 + s * t;
          const py = y - 44 + s * 0.1 * t + 0.5 * CONF.gravity * t * t;
          if (py > at(px) - 34) break;
          coin(i === 5 ? "token" : "star", px, py);
        }
        if (foe) foeAt(foe[0], x0 + s * (T + 0.9), foe[1]);
      },
      // 急な下り坂。t秒。rings＝くぐると速くなる輪、foes＝[[敵, 場所, 高さ]]
      plunge(t, { tilt = 0.75, rocks = [], rings = [], foes: list = [] } = {}) {
        const s = v();
        const a = X();
        run(s * 0.55, tilt);
        run(s * t, tilt);
        run(s * 0.95, 0.2);
        for (let u = 0.3; u < t + 1; u += 0.17) if (!rocks.some((q) => Math.abs(q - u) < 0.4)) star(a + s * u, 44);
        for (const u of rocks) {
          put("rock1", a + s * u);
          [-0.2, 0, 0.2].forEach((d) => star(a + s * (u + d), 132 - Math.abs(d) * 90));
        }
        for (const u of rings) put("ring", a + s * u, 58);
        for (const [f, u, h] of list) foeAt(f, a + s * u, h);
      },
      // のぼり坂
      climb(t, tilt = -0.3) {
        const s = v();
        const a = X();
        run(s * 0.45, tilt);
        run(s * t, tilt);
        run(s * 0.5, 0.15);
        for (let u = 0.3; u < t + 0.6; u += 0.2) star(a + s * u, 44);
      },
      // こぶの続く丘
      hills(n, amp = 0.3, list = []) {
        const s = v();
        const a = X();
        const L = 1.25;
        run(s * L * n, 0.2, amp, n);
        for (let u = 0.15; u < L * n; u += 0.2) star(a + s * u, 44);
        for (const [f, u, h] of list) foeAt(f, a + s * u, h);
      },
      // お城の大階段と、長い手すり。手すりをすべると、下の物に当たらない
      stairs(t, { rocks = [], foes: list = [], kokeshi } = {}) {
        const s = v();
        const tilt = 0.48;
        run(s * 0.7, 0.2);
        run(s * 0.3, tilt);
        const x0 = X();
        run(s * t, tilt);
        const x1 = X();
        run(s * 0.3, 0.2);
        run(s * 0.8, 0.2);
        ob.push({ t: "steps", x: x0, x2: x1, y: at(x0) });
        const x = x0 + s * 0.35;
        ob.push({ t: "rail", x, x2: x1 - 30, y: at(x) - 62, k: tilt, gold: 1 });
        for (let q = x + 60; q < x1 - 60; q += 62) coin("star", q, at(q) - 106);
        coin("token", x1 + 40, at(x1) - 150);
        for (const u of rocks) put("rock1", x0 + s * u, -4, { low: 1 });
        for (const [f, u, h] of list) foeAt(f, x0 + s * u, h);
        if (kokeshi) coin("kokeshi", x0 + s * kokeshi, at(x0 + s * kokeshi) - 250);
      },
      // トロッコ：seg＝[[秒, かたむき]]。rocks＝線路の岩（跳ぶ）、beams＝上から下がった物（跳ばない）
      cart(seg, { rocks = [], beams = [], foes: list = [], kokeshi } = {}) {
        const s = v();
        run(s * 1.2, 0.2);
        const x1 = chasm(() => {
          for (const [t, q] of seg) run(s * t, q);
        });
        const x2 = X();
        run(s * 1, 0.2);
        deck("cart", x1, 122, at(x1) - 14, { k: 0.2, cart: 1, end: x2 - 112 });
        ob.push({ t: "track", x: x1, x2, y: at(x1) });
        const len = (x2 - x1) / s;
        for (let u = 0.4; u < len - 0.2; u += 0.18) {
          const rock = rocks.find((q) => Math.abs(q - u) < 0.36);
          coin("star", x1 + s * u, at(x1 + s * u) - (rock ? 150 - Math.abs(rock - u) * 120 : 62));
        }
        for (const u of rocks) put("rock1", x1 + s * u, 6);
        for (const u of beams) put("beam", x1 + s * u, 122, { kind: "ice" });
        for (const [f, u, h] of list) foeAt(f, x1 + s * u, h);
        if (kokeshi) coin("kokeshi", x1 + s * kokeshi, at(x1 + s * kokeshi) - 178);
      },
      // 電車：屋根に乗ると、走り出す。signals＝下がった信号（跳ばない）
      train({ signals = [], foes: list = [], kokeshi } = {}) {
        const s = v();
        const [car, gap] = [1.35, 0.3];
        const n = 2;
        const own = car * n + gap; // 電車の長さ
        const go = (own / 0.6) * 0.4 - 0.1; // 乗っているあいだに、電車が進む長さ
        const len = 0.32 + own + go + 0.3;
        const x1 = P.pit(s * len);
        const train = { go: 0, left: s * go };
        for (let i = n - 1; i >= 0; i--) {
          const x = x1 + s * (0.32 + i * (car + gap));
          deck("train", x, s * car, at(x) - 4, { k: 0.2, train, n: i });
        }
        ob.push({ t: "track", x: x1, x2: x1 + s * len, y: at(x1), high: 1 });
        for (let u = 0.6; u < len - 0.3; u += 0.2) coin(Math.abs(u - len / 2) < 0.1 ? "token" : "star", x1 + s * u, at(x1 + s * u) - 52);
        for (const u of signals) put("beam", x1 + s * u, 122, { kind: "signal" });
        for (const [f, u, h] of list) foeAt(f, x1 + s * u, h);
        if (kokeshi) coin("kokeshi", x1 + s * kokeshi, at(x1 + s * kokeshi) - 200);
      },
      // 水車：回る4まいの板をつたって、わたる
      wheel(n = 1, { kokeshi } = {}) {
        const s = v();
        const R0 = 132;
        const each = (R0 * 2) / s + 0.62;
        const x1 = P.pit(s * (each * n + 0.1));
        for (let j = 0; j < n; j++) {
          const x = x1 + s * (each * (j + 0.5) + 0.05);
          const y = at(x) + 34;
          ob.push({ t: "hub", x: x - R0, x2: x + R0, cx: x, y, r: R0 });
          for (let i = 0; i < 4; i++) deck("paddle", x - 80, 160, y, { wheel: { x, y, r: R0, w: 0.85, l: 160 }, ph: (i * Math.PI) / 2 + j * 0.7 });
          for (let i = -2; i <= 2; i++) coin(i ? "star" : "token", x + i * 62, y - 236 + i * i * 14);
          if (kokeshi && j === n - 1) coin("kokeshi", x, y - 330);
        }
      },
      // 床の光るしるし：上から着地すると、光が出る
      seal(u) {
        const x = X() + v() * u;
        ob.push({ t: "seal", x, y: at(Math.min(x, X())) });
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
      // 友だちがいないと、進めない所 1：長い谷。氷の王冠の子が来ると、足もとに橋がのびる
      icePal(id, list) {
        const s = v();
        const at0 = X() + 20;
        ob.push({ t: "pal", who: "crown", x: at0, y: 0 });
        ob.push({ t: "talk", id, list, x: at0 + s * 0.2, y: 0 });
        run(s * 2.5, 0.2);
        const n = 13;
        const len = s * 0.36;
        const x = P.pit(len * n + s * 0.1, 0.9, 1.1, false);
        for (let i = 0; i < n; i++) {
          deck("plank", x + i * len - (i ? 0 : 20), len + (i ? 2 : 22) + (i === n - 1 ? s * 0.16 : 0), at(x + i * len) - 2, { k: 0.2, ghost: 1, n: i });
          ob.at(-1).pal = at0 + s * 1.1; // 着地するまでは、かたまらない
          if (i % 2) coin(i === 7 ? "token" : "star", x + (i + 0.5) * len, at(x + (i + 0.5) * len) - (i % 4 === 3 ? 150 : 52));
        }
        run(s * 0.9, 0.2);
      },
      // 2：歌でしか開かないゲート
      songPal(id, list) {
        const s = v();
        const at0 = X() + 20;
        ob.push({ t: "pal", who: "mic", x: at0, y: 0 });
        ob.push({ t: "talk", id, list, x: at0 + s * 0.2, y: 0 });
        run(s * 4.6, 0.2);
        const x = at0 + s * 3.3;
        put("door", x, 0, { h: 250, song: x - s * 0.44 });
        for (let i = 1; i < 7; i++) coin(i === 6 ? "token" : "star", x + 20 + i * 44, at(x + 20 + i * 44) - 44);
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
        run(s * 0.8, 0.2);
      },
      // 大ジャンプ台：長い坂で勢いをつけて、台から高く飛ぶ。pow＝飛び出す強さ
      mega(pow) {
        const s = v();
        const a = X();
        const G0 = CONF.gravity;
        run(s * 0.5, 0.62);
        run(s * 0.95, 0.72);
        run(s * 0.35, 0.05);
        run(s * 0.42, -0.42);
        const x = X() - 8;
        const y = at(x);
        put("spring", x, 0, { pow, ramp: 1 });
        run(s * 0.3, 0.6);
        const T = (2 * pow) / G0 + 0.25;
        run(s * T, 0.3);
        run(s * 0.95, 0.2);
        for (let q = a + s * 0.3; q < x - 60; q += s * 0.16) star(q, 44);
        const n = Math.round(T / 0.13);
        for (let i = 1; i < n; i++) {
          const t = i * 0.13;
          const py = y - 84 - pow * t + 0.5 * G0 * t * t;
          if (py < at(x + s * t) - 40) coin(i % 6 === 3 ? "token" : "star", x + s * t, py);
        }
      },
      // 月の外へ：いちばん長い坂 → 台 → 地球へ
      leap() {
        const s = v();
        const a = X();
        deco.push({ t: "arrow", x: a + s * 0.2, s: 1.1 });
        run(s * 0.6, 0.66);
        run(s * 1.9, 0.84);
        run(s * 0.4, 0.05);
        run(s * 0.55, -0.5);
        const x = X() - 8;
        put("leap", x);
        for (const u of [0.8, 1.5, 2.2]) put("ring", a + s * u, 58);
        for (let q = a + s * 0.3; q < x - 60; q += s * 0.15) star(q, 44);
        run(s * 0.3, 0.6);
        run(s * 1.3, 0.2);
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
      // 友だちが、うしろから追いついてくる
      pal: (who) => put("pal", X() + 40, 0, { who }),
      sky: () => whale.course(k),
      skyHint: () => put("skyhint", X() + v() * 0.9),
      skyEnd: () => whale.landing(k),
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
    skycar: (o, w) => whale.car(o, w),
    whale() {}, // クジラは、whale.back で描く
    gondola(o, w) {
      const im = IMG[S.no === 0 && !S.classic ? ["gLime", "gTeal"][o.n % 2] : ["gLime", "gTeal", "gCabin"][o.n % 3]]; // 01では、赤はクジラへ行く1台だけ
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
    // トロッコ
    cart(o, w) {
      if (IMG.qCart) {
        // 腰から上が見えるように、ふちは低め
        const k = (w + 16) / 300;
        const n = K.r.rail === o ? Math.floor(K.clock * 9) % 2 : 0;
        g.drawImage(IMG.qCart, n * 330, 0, 330, 250, w / 2 - 160 * k, 24 - 74, 330 * k, 75);
        return;
      }
      g.lineJoin = "round";
      g.lineWidth = 4.5;
      g.strokeStyle = INK;
      const l = g.createLinearGradient(0, 0, 0, 40);
      l.addColorStop(0, "#c98a4e");
      l.addColorStop(1, "#7d4a2a");
      g.fillStyle = l;
      g.beginPath();
      g.moveTo(-4, -20);
      g.lineTo(w + 4, -20);
      g.lineTo(w - 12, 8);
      g.lineTo(12, 8);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = "#5d7690";
      round(-8, -25, w + 16, 10, 5);
      g.fill();
      g.stroke();
      for (const x of [28, w - 28]) {
        g.save();
        g.translate(x, 9);
        g.rotate(o.x * 0.08);
        g.fillStyle = "#33475f";
        g.beginPath();
        g.arc(0, 0, 11, 0, 7);
        g.fill();
        g.stroke();
        g.lineWidth = 3;
        g.strokeStyle = "#b9d3ea";
        g.beginPath();
        g.moveTo(-7, 0);
        g.lineTo(7, 0);
        g.moveTo(0, -7);
        g.lineTo(0, 7);
        g.stroke();
        g.lineWidth = 4.5;
        g.strokeStyle = INK;
        g.restore();
      }
    },
    // 電車（屋根の上にのる）
    train(o, w) {
      g.lineJoin = "round";
      g.lineWidth = 5;
      g.strokeStyle = INK;
      const l = g.createLinearGradient(0, 0, 0, 130);
      l.addColorStop(0, "#f4f8fc");
      l.addColorStop(1, "#b7c7da");
      g.fillStyle = l;
      round(0, 4, w, 124, 16);
      g.fill();
      g.stroke();
      g.fillStyle = "#b9da4c";
      g.fillRect(3, 88, w - 6, 15);
      const n = Math.floor((w - 40) / 74);
      const gap = (w - 24) / n;
      g.lineWidth = 4;
      for (let i = 0; i < n; i++) {
        const x = 12 + gap * i + 8;
        const door = i % 3 === 1;
        g.fillStyle = "#ffe7a6";
        door ? round(x + 6, 28, gap - 28, 92, 5) : round(x, 30, gap - 16, 46, 8);
        g.fill();
        g.stroke();
      }
      g.fillStyle = "#33475f";
      for (const x of [w * 0.18, w * 0.34, w * 0.68, w * 0.84]) {
        g.beginPath();
        g.arc(x, 132, 13, 0, 7);
        g.fill();
        g.stroke();
      }
      g.lineCap = "round";
      g.lineWidth = 9;
      g.strokeStyle = "#ffffff";
      g.beginPath();
      g.moveTo(12, 5);
      g.lineTo(w - 12, 5);
      g.stroke();
    },
    // 水車の板
    paddle(o, w) {
      DECK.wood(o, w);
      g.strokeStyle = "#8fd2ff";
      g.lineWidth = 4;
      g.lineCap = "round";
      for (const x of [w * 0.25, w * 0.5, w * 0.78]) {
        const u = (K.clock * 1.6 + x * 0.01) % 1;
        g.globalAlpha = 1 - u;
        g.beginPath();
        g.moveTo(x, 32 + u * 40);
        g.lineTo(x, 44 + u * 46);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    // 赤い太鼓橋（上は平ら）
    arch(o, w) {
      const im = IMG.qBridge;
      if (im) {
        const h = ((w + 12) * im.height) / im.width;
        return void g.drawImage(im, -6, -h * 0.47, w + 12, h);
      }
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
  // 道ばたの物（墓場・店）
  function roadside(o) {
    const y = ground(o.x);
    if (o.t === "grave") {
      K.glow(o.x + 24, y - 78, 90, "255,214,110", 0.45);
      return part("qPart4", 5, o.x - 64, y - 126, 128);
    }
    // 8つ森レンタル。看板の文字は、ここで書く
    const w = 380;
    const h = (w * 289) / 299;
    K.glow(o.x, y - 110, 260, "255,206,120", 0.5);
    if (!part("qPart4", 2, o.x - w / 2, y - h + 10, w)) return;
    g.fillStyle = "#fff7dc";
    g.font = '900 25px "Zen Kaku Gothic New", sans-serif';
    g.textAlign = "center";
    g.fillText("8つ森レンタル", o.x - w * 0.002, y - h * 0.385);
  }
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
    if (o.t === "pal") return true;
    if (o.t === "cheer") {
      const d = BOSS[o.key] || { art: ["qPal", PAL[o.key].n], h: PAL[o.key].h, size: 1.25 };
      const [k, cell] = [d.art].flat();
      const im = IMG[k];
      const q = K.clock * 5 + o.i;
      g.save();
      g.translate(o.x, ground(o.x) + 4 - Math.abs(Math.sin(q)) * 14);
      g.rotate(Math.sin(q * 0.5) * 0.06);
      if (im) sprite(im, k, cell, d.h * (d.size || 1.2) * 0.72, 0, PAL[o.key] ? 0 : 5);
      g.restore();
      // 友だちは、歌と雪の結晶でむかえる
      if (PAL[o.key])
        for (let i = 0; i < 3; i++) {
          const u = (K.clock * 0.55 + i / 3) % 1;
          const x = o.x + Math.sin(u * 5 + i * 2) * 26 + (i - 1) * 30;
          const y = ground(o.x) - d.h - u * 80;
          if (o.key === "mic") note(x, y, i, 30, Math.min(u * 5, (1 - u) * 2.5));
          else flake(x, y, 11 + i * 2, Math.min(u * 5, (1 - u) * 2.5), u * 3);
        }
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
      if (time && IMG.qPart4) {
        // 時計の門の中は、光のまく
        const l = g.createRadialGradient(0, 20, 8, 0, 20, 92);
        l.addColorStop(0, "#ffffff");
        l.addColorStop(0.55, "rgba(150,232,255,.85)");
        l.addColorStop(1, "rgba(90,110,255,.55)");
        g.fillStyle = l;
        g.beginPath();
        g.ellipse(0, 24, 72, 88, 0, 0, 7);
        g.fill();
      }
      if (!(time ? part("qPart4", 1, -125, -124, 250) : part("qPart4", 3, -78, -128, 156))) {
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
      const y = o.y - (o.h || 0) + (o.fire && !o.h ? Math.sin(K.clock * 70) * 2 : 0);
      g.save();
      g.translate(o.x + 26, y + 6);
      if (o.fire) K.glow(0, 20, 120, "255,170,60", 0.9);
      if (IMG.qRocket2) g.drawImage(IMG.qRocket2, 600, 0, 300, 500, -60, -186, 120, 200);
      else if (!part("qPart4", 0, -52, -170, 104)) {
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
      if (o.fire) {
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
      if (o.kind === "roof") {
        // 建物は、道のうしろに立つ。地面から下は かかない（下の道が かくれるため）。谷の上では、下までのびる
        const w = o.x2 - o.x;
        g.beginPath();
        g.moveTo(w + 30, -80);
        g.lineTo(-30, -80);
        for (let x = -30; x <= w + 30; x += 15) g.lineTo(x, K.isHole(o.x + x) ? 1100 : ground(o.x + x) - o.y - 1);
        g.lineTo(w + 30, -80);
        g.clip();
        g.transform(1, o.k, 0, 1, 0, 0); // かべは、まっすぐ立てる
      } else g.rotate(Math.atan(o.k));
      DECK[o.kind](o, o.x2 - o.x);
      g.restore();
      return true;
    }
    if (o.t === "cp") {
      // とちゅうの旗。通ると、上がって光る
      const u = o.on ? Math.min(1, o.at === undefined ? 1 : (K.clock - o.at) * 3) : 0;
      const y = ground(o.x);
      g.lineCap = g.lineJoin = "round";
      if (o.on) K.glow(o.x + 20, y - 112, 84, "216,245,94", 0.45 * u);
      for (const [w, c] of [
        [11, INK],
        [5, "#ffffff"],
      ]) {
        g.lineWidth = w;
        g.strokeStyle = c;
        g.beginPath();
        g.moveTo(o.x, y + 8);
        g.lineTo(o.x, y - 142);
        g.stroke();
      }
      const top = y - lerp(66, 138, 1 - (1 - u) ** 3);
      const wv = (k) => Math.sin(K.clock * 6 + k) * (o.on ? 5 : 2);
      g.fillStyle = o.on ? "#cefb42" : "#b7c3d6";
      g.strokeStyle = INK;
      g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(o.x + 4, top);
      g.quadraticCurveTo(o.x + 34, top - 6 + wv(0), o.x + 72, top + 4 + wv(1));
      g.lineTo(o.x + 60, top + 24 + wv(1));
      g.lineTo(o.x + 72, top + 46 + wv(1));
      g.quadraticCurveTo(o.x + 34, top + 38 + wv(0), o.x + 4, top + 46);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = INK;
      g.font = "900 30px sans-serif";
      g.textAlign = "center";
      g.fillText("8", o.x + 31, top + 33 + wv(0) * 0.5);
      return true;
    }
    if (o.t === "track") {
      // 線路
      const y = (x) => ground(x) + (o.high ? 134 : 12);
      const [a, b] = [Math.max(o.x, K.r.x - 700), Math.min(o.x2, K.r.x + 1300)];
      if (b <= a) return true;
      g.lineCap = "round";
      g.strokeStyle = o.high ? "#2c3f5e" : "#5b3b2a";
      g.lineWidth = o.high ? 16 : 9;
      for (let x = Math.ceil(a / (o.high ? 210 : 34)) * (o.high ? 210 : 34); x < b; x += o.high ? 210 : 34) {
        g.beginPath();
        g.moveTo(x, y(x) - (o.high ? 0 : 3));
        g.lineTo(x, y(x) + (o.high ? 700 : 13));
        g.stroke();
      }
      if (!o.high)
        for (let x = Math.ceil(a / 238) * 238; x < b; x += 238) {
          g.lineWidth = 11;
          g.beginPath();
          g.moveTo(x, y(x) + 10);
          g.lineTo(x, y(x) + 700);
          g.stroke();
        }
      for (const [w, c, d] of [
        [o.high ? 26 : 11, INK, 0],
        [o.high ? 16 : 5, o.high ? "#5f7ba3" : "#c4d6e8", -1],
      ]) {
        g.lineWidth = w;
        g.strokeStyle = c;
        g.lineJoin = "round";
        g.beginPath();
        for (let x = a; x <= b; x += 16) g.lineTo(x, y(x) + (o.high ? 14 : 0) + d);
        g.stroke();
      }
      return true;
    }
    if (o.t === "hub") {
      // 水車の輪
      g.save();
      g.translate(o.cx, o.y + 10);
      g.strokeStyle = "#4a2f22";
      g.lineWidth = 16;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-54, 700);
      g.moveTo(0, 0);
      g.lineTo(54, 700);
      g.stroke();
      g.rotate(K.clock * 0.85);
      for (const [w, c] of [
        [15, "#2a1b2e"],
        [8, "#a8713f"],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.arc(0, 0, o.r, 0, 7);
        g.stroke();
        for (let i = 0; i < 4; i++) {
          g.beginPath();
          g.moveTo(-Math.cos((i * Math.PI) / 4) * o.r, -Math.sin((i * Math.PI) / 4) * o.r);
          g.lineTo(Math.cos((i * Math.PI) / 4) * o.r, Math.sin((i * Math.PI) / 4) * o.r);
          g.stroke();
        }
      }
      g.fillStyle = "#e2b35c";
      g.beginPath();
      g.arc(0, 0, 18, 0, 7);
      g.fill();
      g.restore();
      return true;
    }
    if (o.t === "beam") {
      // 上から下がっている物。下の先が o.y
      g.lineJoin = "round";
      g.strokeStyle = INK;
      if (o.kind === "signal") {
        g.lineWidth = 9;
        g.beginPath();
        g.moveTo(o.x, o.y - 62);
        g.lineTo(o.x, o.y - 900);
        g.stroke();
        g.lineWidth = 5;
        g.fillStyle = "#26395c";
        round(o.x - 25, o.y - 88, 50, 88, 13);
        g.fill();
        g.stroke();
        const on = Math.sin(K.clock * 8) > 0;
        for (const [q, c] of [
          [-66, on ? "#ff5a6e" : "#7a2f45"],
          [-26, on ? "#7a5a24" : "#ffd23a"],
        ]) {
          g.fillStyle = c;
          g.beginPath();
          g.arc(o.x, o.y + q, 12, 0, 7);
          g.fill();
        }
        K.glow(o.x, o.y - 46, 66, "255,90,110", 0.35);
      } else {
        const l = g.createLinearGradient(o.x - 34, 0, o.x + 34, 0);
        l.addColorStop(0, "#f2fbff");
        l.addColorStop(0.5, "#a9e4ff");
        l.addColorStop(1, "#4fa9ea");
        g.fillStyle = l;
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(o.x - 58, o.y - 900);
        g.lineTo(o.x - 34, o.y - 190);
        g.lineTo(o.x - 12, o.y - 60);
        g.lineTo(o.x, o.y);
        g.lineTo(o.x + 14, o.y - 80);
        g.lineTo(o.x + 36, o.y - 200);
        g.lineTo(o.x + 58, o.y - 900);
        g.fill();
        g.stroke();
      }
      return true;
    }
    if (o.t === "ring") {
      g.save();
      g.translate(o.x, o.y);
      const u = o.used ? 0.25 : 0.85 + Math.sin(K.clock * 6 + o.x) * 0.15;
      K.glow(0, 0, 120, "120,240,255", 0.4 * u);
      g.globalAlpha = u;
      for (const [w, c] of [
        [15, "#2b66a8"],
        [9, "#8ff3ff"],
        [3, "#ffffff"],
      ]) {
        g.lineWidth = w;
        g.strokeStyle = c;
        g.beginPath();
        g.ellipse(0, 0, 30, 84, 0.12, 0, 7);
        g.stroke();
      }
      g.restore();
      return true;
    }
    if (o.t === "seal") {
      // 床の光るしるし。ふむと、朝の光がさす
      const lit = o.lit ? 1 - (K.clock - o.lit) / 1.4 : 0;
      const a = Math.atan(slope(o.x));
      const y = ground(o.x);
      if (lit > 0) {
        const l = g.createLinearGradient(0, y - 760, 0, y);
        l.addColorStop(0, `rgba(255,244,190,${0.85 * lit})`);
        l.addColorStop(1, `rgba(255,226,120,${0.35 * lit})`);
        g.fillStyle = l;
        g.beginPath();
        g.moveTo(o.x + 60, y - 760);
        g.lineTo(o.x + 260, y - 760);
        g.lineTo(o.x + 110, y);
        g.lineTo(o.x - 100, y);
        g.fill();
      }
      if (!o.used) K.glow(o.x, y - 6, 120, "255,226,120", 0.5 + Math.sin(K.clock * 6) * 0.2);
      g.globalAlpha = o.used ? 0.35 : 1;
      for (const [rx, ry, c] of [
        [76, 15, "#8a5a12"],
        [70, 12, "#ffd86a"],
        [44, 7, "#fff6cf"],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(o.x, y + 1, rx, ry, a, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      return true;
    }
    if (o.t === "steps") {
      // 氷の大階段と、赤いじゅうたん
      const w = 46;
      for (let x = o.x; x < o.x2; x += w) {
        if (Math.abs(x - K.r.x) > 1300) continue;
        const y = ground(x);
        const y2 = ground(x + w);
        g.fillStyle = "#a9cdea";
        g.fillRect(x, y + 2, w + 1, y2 - y + 26);
        g.fillStyle = "#c8365a";
        g.fillRect(x, y - 1, w + 1, 12);
        g.fillStyle = "#8f1f41";
        g.fillRect(x + w - 6, y - 1, 7, y2 - y + 2);
        g.fillStyle = "#ffd86a";
        g.fillRect(x, y + 11, w + 1, 3.5);
      }
      return true;
    }
    if ((o.t === "spring" && o.ramp) || o.t === "leap") {
      // 大ジャンプ台の先：光る矢印の板
      K.glow(o.x, o.y - 20, 120, "120,230,255", 0.55 + Math.sin(K.clock * 6) * 0.15);
      g.save();
      g.translate(o.x + 6, o.y + 4);
      g.rotate(Math.atan(slope(o.x - 26)));
      g.lineJoin = "round";
      g.lineWidth = 5;
      g.strokeStyle = INK;
      g.fillStyle = "#17407e";
      g.beginPath();
      g.moveTo(-122, 12);
      g.lineTo(-112, -9);
      g.lineTo(6, -9);
      g.lineTo(12, 12);
      g.closePath();
      g.fill();
      g.stroke();
      g.lineWidth = 5;
      g.lineCap = "round";
      for (let i = 0; i < 4; i++) {
        g.strokeStyle = o.hit > 1 ? "#e6ff7c" : (K.clock * 7 - i) % 4 < 1.4 ? "#ffffff" : "#6fe3ff";
        g.beginPath();
        g.moveTo(-98 + i * 27, 8);
        g.lineTo(-86 + i * 27, 1);
        g.lineTo(-98 + i * 27, -5);
        g.stroke();
      }
      g.restore();
      // ちぢむ輪が、板の先で重なったときが、押す合図
      const d = (o.x - K.r.x) / V();
      if (!o.used && !o.hit && d > 0 && d < 1.1) {
        g.lineWidth = 7;
        g.strokeStyle = d < 0.27 ? "#e6ff7c" : "#ffffff";
        g.beginPath();
        g.arc(o.x, o.y - 34, 26 + Math.max(0, d - 0.06) * 150, 0, 7);
        g.stroke();
        g.fillStyle = d < 0.27 ? "#e6ff7c" : "rgba(255,255,255,.5)";
        g.beginPath();
        g.arc(o.x, o.y - 34, 15, 0, 7);
        g.fill();
      }
      if (!hint.pad && o.x - K.r.x < V() * 2.6 && o.x > K.r.x && K.mode === "run") {
        hint.pad = 1;
        K.say(W.pad);
      }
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
      const laser = ["qCity", "qCircuit"].includes(SC().bg);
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
    if (o.t === "door" && o.song && !o.open && K.r.x > o.song) {
      // 歌が、とどいた
      o.open = 0.01;
      for (let i = 0; i < 5; i++) K.burst(o.x, o.y - 30 - i * 46, ["#cefb42", "#8fe9ff", "#ffd45e"][i % 3], 10);
      K.pop(W.open, o.x, o.y - 290, 1);
      setTimeout(() => K.mode === "run" && K.say(PAL.mic.say), 700);
      K.snd.play("pita", 5);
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
      if (o.song) for (const [k, y1] of [0.2, 0.5, 0.8].entries()) note(0, -h * y1 + 12 + Math.sin(K.clock * 5 + k) * 3, k, 40);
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

  /* ── 景色の切りかえ ──
     場所が変わる所には、くぐる物（森・洞くつ・門・トンネル・雲）を置く。それが画面をおおっている間に、うしろの景色が入れかわる。
     時間が変わる所（朝→夕方など）は、ゆっくりまざる。光の輪は、輪が広がって次の景色になる */
  const viaOf = (i) => S.scenes[i].via || (S.scenes[i].portal ? "portal" : "fade");
  const zoneX = (i) => K.C.zones[i].x;
  const FADE = 1900; // ゆっくりまざる長さ（px）
  // いまの場所で、どの景色とどの景色が、どれくらいまざっているか
  function mix(color) {
    const x = K.r.x;
    const last = S.scenes.length - 1;
    for (let i = 1; i <= last; i++) {
      const d = x - zoneX(i);
      const k = viaOf(i);
      if (k === "fade" || (color && WALL[k])) {
        const u = clamp(d / (k === "fade" ? FADE : 560) + 0.5, 0, 1);
        if (u < 1) return { a: i - 1, b: i, t: u * u * (3 - 2 * u) };
      } else if (d < 0) return { a: i - 1, b: i, t: 0 };
    }
    return { a: last, b: last, t: 1 };
  }
  const WALL = { woods: 1, rock: 1, castle: 1, town: 1, tunnel: 1, cloud: 1 };
  // くぐる物の、始まりと終わり。まん中で、画面が全部かくれる長さにする
  // 絵のいちばん下の色を、ぼかして12色に（たてじまを出さない）
  const feet = new Map();
  function footOf(im) {
    if (!feet.has(im)) {
      const c = document.createElement("canvas");
      c.width = 12;
      c.height = 1;
      const q = c.getContext("2d");
      q.imageSmoothingQuality = "high";
      q.drawImage(im, 0, im.height - 24, im.width, 22, 0, 0, 12, 1);
      feet.set(im, c);
    }
    return feet.get(im);
  }
  function walls() {
    const { VW } = K.size;
    const L = [];
    for (let i = 1; i < S.scenes.length; i++) {
      const k = viaOf(i);
      if (WALL[k]) L.push({ i, k, x: zoneX(i), x0: zoneX(i) - VW * (k === "cloud" ? 0.3 : 0.36) - 60, x1: zoneX(i) + VW * 0.92 + 100 });
    }
    return L;
  }
  const noise = (n) => {
    const v = Math.sin(n * 91.7 + 13.1) * 43758.5453;
    return v - Math.floor(v);
  };
  // 壁のもよう（1回だけ描いて、しきつめる）
  const TILE = {};
  function tile(k) {
    if (TILE[k]) return TILE[k];
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 480;
    const n = c.getContext("2d");
    const base = { woods: "#0c0f33", rock: "#1d3a6b", castle: "#3a5796", town: "#3a2c66", tunnel: "#22314f", cloud: "#f3f7ff" }[k];
    n.fillStyle = base;
    n.fillRect(0, 0, 480, 480);
    // はしが、となりとつながるように、まわりにも描く
    const wrap = (x, y, r, f) => {
      for (const dx of [-480, 0, 480])
        for (const dy of [-480, 0, 480]) if (x + dx > -r && x + dx < 480 + r && y + dy > -r && y + dy < 480 + r) f(x + dx, y + dy);
    };
    if (k === "rock") {
      for (let i = 0; i < 46; i++) {
        const [x, y, r] = [noise(i) * 480, noise(i + 50) * 480, 34 + noise(i + 99) * 58];
        wrap(x, y, r + 20, (px, py) => {
          n.fillStyle = ["#24477f", "#1a3462", "#2b5391", "#18305b"][i % 4];
          n.beginPath();
          for (let j = 0; j < 6; j++)
            n.lineTo(px + Math.cos(j * 1.05 + i) * r * (0.7 + noise(i * 7 + j) * 0.4), py + Math.sin(j * 1.05 + i) * r * (0.6 + noise(i * 9 + j) * 0.35));
          n.closePath();
          n.fill();
          n.strokeStyle = "rgba(150,205,255,.20)";
          n.lineWidth = 3;
          n.beginPath();
          n.moveTo(px + Math.cos(i + 3.1) * r * 0.7, py - r * 0.42);
          n.lineTo(px + Math.cos(i) * r * 0.4, py - r * 0.5);
          n.stroke();
        });
      }
    } else if (k === "castle" || k === "town") {
      const [a, b, l] = k === "castle" ? ["#4467ab", "#32508e", "rgba(190,225,255,.30)"] : ["#463577", "#33265c", "rgba(190,160,255,.18)"];
      const h = 60;
      for (let y = 0, row = 0; y < 480; y += h, row++)
        for (let x = (row % 2) * -60; x < 480; x += 120) {
          n.fillStyle = noise(row * 31 + ((x + 480) % 480)) > 0.5 ? a : b;
          n.fillRect(x + 3, y + 3, 114, h - 6);
          n.fillStyle = l;
          n.fillRect(x + 3, y + 3, 114, 4);
        }
    } else if (k === "tunnel") {
      n.fillStyle = "#293b5e";
      for (let x = 0; x < 480; x += 120) n.fillRect(x + 4, 0, 112, 480);
      n.fillStyle = "#1a2640";
      for (const y of [120, 360]) n.fillRect(0, y, 480, 12);
      n.fillStyle = "rgba(160,200,255,.12)";
      for (let x = 0; x < 480; x += 120) n.fillRect(x + 4, 0, 5, 480);
      n.fillStyle = "#3c537e";
      for (const [y, h] of [
        [190, 16],
        [216, 9],
      ])
        n.fillRect(0, y, 480, h);
    } else if (k === "woods") {
      for (let i = 0; i < 9; i++) {
        const x = noise(i + 5) * 480;
        const w = 22 + noise(i + 9) * 40;
        n.fillStyle = ["#151a4a", "#1c2158", "#10133c"][i % 3];
        for (const dx of [-480, 0, 480]) {
          n.beginPath();
          n.moveTo(x + dx - w / 2, 0);
          n.quadraticCurveTo(x + dx - w * 0.2 + 14, 240, x + dx - w / 2, 480);
          n.lineTo(x + dx + w / 2, 480);
          n.quadraticCurveTo(x + dx + w * 0.4 + 14, 240, x + dx + w / 2, 0);
          n.fill();
        }
      }
    } else if (k === "cloud") {
      for (let i = 0; i < 26; i++) {
        const [x, y, r] = [noise(i + 3) * 480, noise(i + 31) * 480, 50 + noise(i + 7) * 70];
        wrap(x, y, r, (px, py) => {
          n.fillStyle = i % 3 ? "rgba(255,255,255,.55)" : "rgba(200,216,250,.42)";
          n.beginPath();
          n.arc(px, py, r, 0, 7);
          n.fill();
        });
      }
    }
    return (TILE[k] = g.createPattern(c, "repeat"));
  }
  function paintWalls() {
    const { VW, VH, AY } = K.size;
    const { cam, r } = K;
    const z = cam.z;
    const X = (x) => cam.ax + cam.lead + (x - r.x) * z;
    for (const w of walls()) {
      const [a, b] = [X(w.x0), X(w.x1)];
      if (b < -260 || a > VW + 260) continue;
      const y0 = AY + (ground(w.x) - cam.y) * z; // もようの、上下の基準
      const Y = (h) => y0 + h * z;
      g.save();
      g.lineJoin = "round";
      // ふちの形
      const path = () => {
        g.beginPath();
        const soft0 = w.k === "rock" || w.k === "woods" || w.k === "cloud";
        const e = (i, s) => (soft0 ? (noise(i + s * 40 + w.i) - 0.5) * (w.k === "cloud" ? 150 : 104) : 0);
        const n = Math.ceil(VH / 62) + 1;
        const shift = soft0 ? Math.floor(-y0 / z / 62) : 0;
        g.moveTo(a + e(shift, 1) * z, -20);
        for (let i = 0; i <= n; i++) g.lineTo(a + e(i + shift, 1) * z, i * 62);
        g.lineTo(a, VH + 30);
        g.lineTo(b, VH + 30);
        for (let i = n; i >= 0; i--) g.lineTo(b + e(i + shift, 2) * z, i * 62);
        g.lineTo(b, -20);
        g.closePath();
      };
      if (w.k === "cloud") {
        // 雲は、ふちをまるく
        g.fillStyle = "#f3f7ff";
        g.fillRect(a, -20, b - a, VH + 40);
        g.fillStyle = tile("cloud");
        g.save();
        g.translate(a, y0);
        g.scale(z, z);
        g.fillRect(0, (-20 - y0) / z, (b - a) / z, (VH + 60) / z);
        g.restore();
        for (const [ex, s] of [
          [a, 1],
          [b, 2],
        ])
          for (let i = -1; i < VH / 70 + 1; i++)
            for (const [c, q, o] of [
              ["rgba(214,227,252,.95)", 1.16, 16],
              ["#ffffff", 1, 0],
            ]) {
              const rr = (62 + noise(i * 3 + s * 17) * 54) * q;
              g.fillStyle = c;
              g.beginPath();
              g.arc(ex + (noise(i + s * 9) - 0.5) * 60, i * 70 + o, rr, 0, 7);
              g.fill();
            }
        g.restore();
        continue;
      }
      path();
      g.save();
      g.clip();
      g.translate(a, y0);
      g.scale(z, z);
      if (w.k !== "rock") g.transform(1, 0.2, 0, 1, 0, 0); // 坂に合わせる
      g.fillStyle = tile(w.k);
      const W = (b - a) / z;
      g.fillRect(-140, (-40 - y0) / z - W * 0.25, W + 280, (VH + 80) / z + W * 0.5);
      // おくは、少し暗い
      const l = g.createLinearGradient(-60, 0, W + 60, 0);
      const D = { woods: "4,5,24", rock: "6,16,40", castle: "14,26,70", town: "18,10,44", tunnel: "6,12,28" }[w.k];
      l.addColorStop(0, `rgba(${D},0)`);
      l.addColorStop(0.18, `rgba(${D},.55)`);
      l.addColorStop(0.82, `rgba(${D},.55)`);
      l.addColorStop(1, `rgba(${D},0)`);
      g.fillStyle = l;
      g.fillRect(-140, (-40 - y0) / z - W * 0.25, W + 280, (VH + 80) / z + W * 0.5);
      // 明かり
      const every = w.k === "tunnel" ? 210 : 320;
      for (let x = 170; x < W - 60; x += every) {
        const y = ground(w.x0 + x) - ground(w.x) - 0.2 * x * (w.k === "rock" ? 0 : 1) - 196;
        if (w.k === "tunnel") {
          K.glow(x, y - 40, 150, "150,215,255", 0.5);
          g.fillStyle = "#e9fbff";
          g.fillRect(x - 46, y - 46, 92, 11);
        } else if (w.k === "woods") {
          // 光る目と、ほたる
          for (let j = 0; j < 3; j++)
            K.glow(x + j * 90 - 60 + Math.sin(K.clock + j + x) * 16, y - j * 46 + Math.cos(K.clock * 1.3 + j) * 14, 26, "214,255,120", 0.7);
        } else {
          const fire = w.k === "rock" || w.k === "castle" ? "150,225,255" : "255,196,110";
          K.glow(x, y, 150, fire, 0.55 + Math.sin(K.clock * 9 + x) * 0.05);
          g.strokeStyle = INK;
          g.lineWidth = 5;
          g.fillStyle = w.k === "town" ? "#ffd98a" : "#d9f6ff";
          round(x - 13, y - 20, 26, 36, 7);
          g.fill();
          g.stroke();
          g.fillStyle = INK;
          g.fillRect(x - 17, y - 26, 34, 8);
          g.fillRect(x - 4, y - 44, 8, 20);
        }
      }
      g.restore();
      // ふち
      path();
      g.lineWidth = 9 * z;
      g.strokeStyle = { woods: "#060824", rock: "#0e2348", castle: INK, town: "#180f38", tunnel: "#0f1a30" }[w.k];
      g.stroke();
      if (w.k === "castle" || w.k === "town" || w.k === "tunnel") {
        // 入り口と出口の柱
        const [c1, c2] = w.k === "castle" ? ["#e6f4ff", "#7da9e2"] : w.k === "town" ? ["#7a66b4", "#46357c"] : ["#7f95bd", "#46597f"];
        for (const x of [a, b]) {
          const p = g.createLinearGradient(x - 44 * z, 0, x + 44 * z, 0);
          p.addColorStop(0, c2);
          p.addColorStop(0.35, c1);
          p.addColorStop(1, c2);
          g.fillStyle = p;
          g.strokeStyle = INK;
          g.lineWidth = 5 * z;
          g.beginPath();
          g.rect(x - 40 * z, -20, 80 * z, VH + 40);
          g.fill();
          g.stroke();
          g.beginPath();
          g.rect(x - 56 * z, Y(-430), 112 * z, 34 * z);
          g.fill();
          g.stroke();
          if (w.k !== "tunnel") {
            K.glow(x, Y(-300), 130 * z, w.k === "castle" ? "150,225,255" : "255,196,110", 0.6);
            g.fillStyle = w.k === "castle" ? "#b02a50" : "#cefb42";
            g.beginPath();
            g.moveTo(x - 24 * z, Y(-392));
            g.lineTo(x + 24 * z, Y(-392));
            g.lineTo(x + 24 * z, Y(-262));
            g.lineTo(x, Y(-236));
            g.lineTo(x - 24 * z, Y(-262));
            g.closePath();
            g.fill();
            g.stroke();
          }
        }
      }
      g.restore();
    }
  }
  // 1つ前の画面をとっておいて、とけるように（fade）、または光の輪が広がるように（ring）、次の画面へ
  const shot0 = document.createElement("canvas");
  const shot1 = document.createElement("canvas");
  let snapped = null;
  function snap(kind, x, ms) {
    const c = g.canvas;
    if (!c.width) return;
    shot0.width = c.width;
    shot0.height = c.height;
    shot0.getContext("2d").drawImage(c, 0, 0);
    snapped = { kind: calm ? "fade" : kind, x, ms, t: performance.now() };
  }
  function paintSnap() {
    if (!snapped) return;
    const { VW, VH, AY } = K.size;
    const { cam, r } = K;
    const T0 = snapped.ms || (snapped.kind === "ring" ? 780 : 520);
    const u = (performance.now() - snapped.t) / T0;
    if (u >= 1 || u < 0) return void (snapped = null);
    if (snapped.kind === "fade") {
      g.globalAlpha = (1 - u) ** 1.4;
      g.drawImage(shot0, 0, 0, VW, VH);
      g.globalAlpha = 1;
      return;
    }
    const px = cam.ax + cam.lead + (snapped.x - r.x) * cam.z;
    const py = AY + (ground(snapped.x) - 118 - cam.y) * cam.z;
    const R = 60 + u ** 1.7 * Math.hypot(VW, VH) * 1.05;
    shot1.width = Math.ceil(VW / 1.5);
    shot1.height = Math.ceil(VH / 1.5);
    const n = shot1.getContext("2d");
    n.drawImage(shot0, 0, 0, shot1.width, shot1.height);
    n.globalCompositeOperation = "destination-out";
    const l = n.createRadialGradient(px / 1.5, py / 1.5, (R * 0.9) / 1.5, px / 1.5, py / 1.5, R / 1.5);
    l.addColorStop(0, "#000");
    l.addColorStop(1, "rgba(0,0,0,0)");
    n.fillStyle = l;
    n.beginPath();
    n.arc(px / 1.5, py / 1.5, R / 1.5, 0, 7);
    n.fill();
    g.drawImage(shot1, 0, 0, VW, VH);
    // 光の輪
    g.globalAlpha = (1 - u) * 0.85;
    for (const [w, c] of [
      [26, "#8ff3ff"],
      [9, "#ffffff"],
    ]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      g.arc(px, py, R * 0.96, 0, 7);
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  /* ── 友だち ──（名前は未定なので、ゲームの中でも名前は出さない。本人のセリフも作らない）
     待っている（wait）→ 会話で会って、たのむ → 一緒にすべって、手伝ってくれる → お別れ。急には出さない
     mic＝マイクの子（ソリ）：ステージで歌っている。歌で、門を開けてくれる
     crown＝氷の王冠の子（スキー）：お城の中で待っている。谷に、氷の橋をかけてくれる */
  const PAL = {
    mic: {
      n: 0,
      h: 98,
      say: L("……歌で、開いた。\nまあ、助かったけど。", "…Your song opened it.\nI mean, that helped.", "……唱歌就開了。\n算是幫了大忙。"),
      bye: L("……いい歌、だった。\n本人には、言わないけど。", "…It was a nice song.\nNot that I'll tell her.", "……很好聽。\n不過我不會告訴她。"),
    },
    crown: {
      n: 1,
      h: 116,
      say: L("氷の橋。\n……やっぱり、じょうず。", "An ice bridge.\n…She's good at this.", "冰之橋。\n……果然很厲害。"),
      bye: L("……あ。\nお礼、言いそびれた。", "…Oh.\nI never said thanks.", "……啊。\n忘了說謝謝。"),
    },
  };
  let pal = null;
  function palStep(dt) {
    const { r } = K;
    const { VW, tall } = K.size;
    if (!pal) {
      const o = !boss && !trip && K.C.ob.find((q) => q.t === "pal" && !q.used && r.x > q.x - V() * 1.6 && r.x < q.x + 300);
      if (!o) return;
      o.used = 1;
      // 少し先で、待っている
      const x = o.x + V() * 0.85;
      pal = { who: o.who, d: PAL[o.who], t: 0, vy: 0, rx: r.x, path: [], cd: 1, fx: [], wait: 1, k: 0, x, y: ground(x) };
      if (o.who === "mic") ((pal.stage = x), (pal.y -= 62));
    }
    pal.t += dt;
    for (const q of pal.fx) q.t += dt;
    pal.fx = pal.fx.filter((q) => !q.end && q.t < 1.3);
    // 歌のゲート：目の前まで来たら、ゆっくり見せる。歌がとどくと、開く
    const gate = pal.who === "mic" && K.near.find((o) => o.t === "door" && o.song && !o.open && o.x > r.x && o.x - r.x < V() * 0.78);
    if (gate) {
      K.ts = 0.42;
      r.inv = Math.max(r.inv, 0.6);
      if (Math.random() < dt * 30)
        K.burst(lerp(pal.x, gate.x, Math.random()), pal.y - rnd(60, 150), ["#cefb42", "#8fe9ff", "#ffd45e"][Math.floor(rnd(0, 3))], 2);
    }
    if (pal.wait) {
      if (pal.who === "mic" && (pal.cd -= dt) < 0) {
        pal.cd = 0.3;
        pal.k++;
        pal.fx.push({ k: pal.k % 3, x: pal.x + rnd(-40, 40), y: pal.y - 90, t: 0 });
      }
      if (r.x < pal.x - V() * 0.3) return;
      // すぐ近くまで来たら、一緒にすべりだす
      Object.assign(pal, { wait: 0, t: 0, vy: pal.who === "mic" ? -260 : 0, rx: r.x });
      K.snd.play("fever");
      if (pal.who === "crown") setTimeout(() => pal && K.mode === "run" && K.say(pal.d.say), 3300); // 橋がのびるのを見てから
    }
    const bye = pal.t > 9 || boss || trip;
    if (pal.t > 8.2 && !pal.byed && !bye) {
      pal.byed = 1;
      pal.vy = -430;
    }
    if (pal.t > 10.4 && pal.byed === 1 && !boss && !trip) {
      pal.byed = 2;
      K.say(pal.d.bye);
    }
    const vx = dt > 0 ? (r.x - pal.rx) / dt : 0;
    pal.rx = r.x;
    pal.path.push([r.x, r.y]);
    if (pal.path.length > 240) pal.path.shift();
    // ふだんは少し前。谷が近いときは うしろへ下がって、やつもりんと同じ道を通る
    // 氷の橋：先にすべっていって、足もとに橋をかけていく
    const ice = pal.who === "crown" && K.near.find((o) => o.t === "deck" && o.pal && pal.x >= o.x - 30 && pal.x < o.x2);
    const lead = pal.who === "crown" && K.near.some((o) => o.t === "deck" && o.pal && o.x2 > r.x);
    let gap = false;
    for (let x = r.x - 200; x < r.x + 620 && !gap && !lead; x += 40) gap = K.isHole(x);
    const want = r.x + (gap ? (tall ? -58 : -130) : tall ? 100 : 180);
    pal.x += (bye && !gap ? vx + 460 : vx + clamp((want - pal.x) * 2.6, -300, 420)) * dt;
    if (ice) {
      pal.y = ice.y + (pal.x - ice.x) * ice.k;
      pal.vy = 0;
      if (Math.random() < dt * 26) K.burst(pal.x + 20, pal.y, "#bff1ff", 2);
    } else if (pal.x < r.x && pal.path[0][0] < pal.x) {
      const i = pal.path.findIndex((q) => q[0] >= pal.x);
      const [x0, y0] = pal.path[Math.max(0, i - 1)];
      const [x1, y1] = pal.path[i];
      const y = x1 > x0 ? lerp(y0, y1, (pal.x - x0) / (x1 - x0)) : y1;
      pal.y += (y - pal.y) * Math.min(1, dt * 14);
      pal.vy = 0;
    } else if (K.isHole(pal.x)) {
      pal.y += (r.y - pal.y) * Math.min(1, dt * 8);
      pal.vy = 0;
    } else {
      // 岩は、自分で跳びこえる
      const gy = ground(pal.x);
      if (pal.y >= gy - 3) {
        pal.y = gy;
        pal.vy = K.near.some((o) => /^(rock|log|snowman|monster|stump)/.test(o.t) && o.x > pal.x && o.x - pal.x < 90) ? -560 : 0;
      }
      if (pal.vy || pal.y < gy - 3) {
        pal.vy += 1500 * dt;
        pal.y = Math.min(gy, pal.y + pal.vy * dt);
      }
    }
    if (pal.x > r.x + VW && pal.t > 10.5) return void (pal = null);
    if (Math.random() < dt * 22 && pal.y > ground(pal.x) - 6) K.puff(pal.x - 26, pal.y, 1, 80);
    if (bye) return;
    if (pal.who === "mic") {
      // 歌：音ぷが、やつもりんの所へ飛んでいく。4つに1つは大きくて、必殺技がたまる
      if ((pal.cd -= dt) < 0) {
        pal.cd = 0.46;
        pal.k++;
        pal.fx.push({ k: pal.k % 3, big: pal.k % 4 === 0, x: pal.x - 26, y: pal.y - 84, t: 0 });
      }
      for (const q of pal.fx)
        if (q.big && q.t > 0.85) {
          q.end = 1;
          charge(1);
          K.burst(r.x, r.y - 50, "#cefb42", 12);
          K.snd.play("token", pal.k % 8);
        }
    }
  }
  function note(x, y, k, size, a = 1) {
    g.globalAlpha = clamp(a, 0, 1);
    g.fillStyle = ["#cefb42", "#8fe9ff", "#ffd45e"][k];
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.lineJoin = "round";
    g.font = `900 ${size}px sans-serif`;
    g.textAlign = "center";
    g.strokeText(k ? "♪" : "♫", x, y);
    g.fillText(k ? "♪" : "♫", x, y);
    g.globalAlpha = 1;
  }
  // 雪の結晶。白い雪の上でも見えるように、青でふちどる
  function flake(x, y, l, a, rot) {
    g.globalAlpha = clamp(a, 0, 1);
    g.lineCap = "round";
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const q = (i * Math.PI) / 3 + rot;
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l);
      for (const e of [-0.35, 0.35]) {
        g.moveTo(x + Math.cos(q) * l * 0.6, y + Math.sin(q) * l * 0.6);
        g.lineTo(x + Math.cos(q + e) * l * 0.95, y + Math.sin(q + e) * l * 0.95);
      }
    }
    iceLine(Math.max(1.6, l * 0.12));
    g.globalAlpha = 1;
  }
  function iceLine(w) {
    for (const [c, k] of [
      ["#3f9fdc", w * 1.2],
      ["#e6fbff", 0],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w + k;
      g.stroke();
    }
  }
  // 歌っていた、光のステージ
  function stageDraw() {
    const x = pal.stage;
    const y = ground(x);
    const c = K.clock;
    const on = pal.wait ? 1 : 0.5;
    g.save();
    g.translate(x, y);
    // 動くライト
    g.globalCompositeOperation = "lighter";
    [
      [-120, "206,251,66", 0],
      [120, "143,233,255", 2],
      [0, "255,150,214", 4],
    ].forEach(([px, col, ph]) => {
      const a = Math.sin(c * 2.2 + ph) * 0.34;
      const l = g.createLinearGradient(px, -70, px + Math.sin(a) * 360, -70 - Math.cos(a) * 360);
      l.addColorStop(0, `rgba(${col},${0.6 * on})`);
      l.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = l;
      g.beginPath();
      g.moveTo(px - 7, -66);
      g.lineTo(px + Math.sin(a - 0.13) * 380, -66 - Math.cos(a - 0.13) * 380);
      g.lineTo(px + Math.sin(a + 0.13) * 380, -66 - Math.cos(a + 0.13) * 380);
      g.lineTo(px + 7, -66);
      g.fill();
    });
    g.globalCompositeOperation = "source-over";
    const box = (a, b, w, h, f) => {
      g.fillStyle = f;
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.beginPath();
      g.roundRect(a, b, w, h, 7);
      g.fill();
      g.stroke();
    };
    box(-96, -58, 192, 84, "#22386f"); // 台
    box(-104, -66, 208, 16, "#cefb42");
    for (const px of [-140, 140]) {
      // スピーカー。歌に合わせて、ふくらむ
      box(px - 29, -112, 58, 136, "#16244d");
      const q = 1 + Math.abs(Math.sin(c * 7)) * 0.14 * on;
      for (const [cy, rad] of [
        [-82, 12],
        [-38, 20],
      ]) {
        g.fillStyle = "#8fe9ff";
        g.beginPath();
        g.arc(px, cy, rad * q, 0, 7);
        g.fill();
        g.fillStyle = INK;
        g.beginPath();
        g.arc(px, cy, rad * q * 0.55, 0, 7);
        g.fill();
      }
    }
    // 音の高さのランプ
    for (let i = 0; i < 9; i++) {
      const h = 6 + Math.abs(Math.sin(c * 6 + i * 1.7)) * 26 * on;
      g.fillStyle = ["#cefb42", "#8fe9ff", "#ff96d6"][i % 3];
      g.fillRect(-80 + i * 18.6, 16 - h, 11, h);
    }
    g.restore();
  }
  function palDraw() {
    if (!pal) return;
    const s = slope(pal.x);
    const air = !pal.wait && pal.y < ground(pal.x) - 6;
    const beat = pal.who === "mic" ? Math.abs(Math.sin(K.clock * 7)) * 0.05 : 0; // 歌に合わせて、少しはずむ
    if (pal.wait) K.glow(pal.x, pal.y - 50, 120, pal.who === "mic" ? "206,251,66" : "150,225,255", 0.5);
    g.save();
    g.translate(pal.x, pal.y + 5);
    g.rotate(pal.wait && pal.who === "mic" ? 0 : Math.atan(s) * (air ? 0.3 : 0.9));
    g.scale(1 - beat * 0.4, 1 + beat);
    if (IMG.qPal) sprite(IMG.qPal, "qPal", pal.d.n, pal.d.h, 0);
    g.restore();
    for (const q of pal.fx) {
      if (q.big) {
        // 大きい音ぷは、やつもりんの所へ
        const u = clamp(q.t / 0.85, 0, 1);
        const x = lerp(q.x, K.r.x, u * u);
        const y = lerp(q.y, K.r.y - 50, u) - Math.sin(u * Math.PI) * 60;
        K.glow(x, y - 10, 46, "206,251,66", 0.7);
        note(x, y, 0, 44);
      } else note(q.x + Math.sin(q.t * 5 + q.k) * 14 - q.t * 40, q.y - q.t * 60, q.k, 30, (1.2 - q.t) * 2);
    }
    g.globalAlpha = 1;
  }

  /* ── 乗り物の場面（TRIP） ──
     ただ通りすぎないで、画面いっぱいで「移動している間」を見せる。
     rocket＝ロケットで空へ → 月、leap＝月から大ジャンプ → 地球の雲、worm・time＝すいこまれて、うずの中を回りながら進む
     W＝コースの上で見せる秒、T＝全部の秒。終わると、次の景色の始まりに、上からおりてくる */
  const RIDE = ["rocket", "leap", "portal"];
  const TRIP = { rocket: [1.75, 10.2], leap: [0.55, 9.6], worm: [0.6, 7.4], time: [0.6, 7.4] };
  let trip = null;
  const nextZone = (x) => {
    const i = K.C.zones.findIndex((z) => z.x > x);
    return i < 0 ? K.C.zones.length - 1 : i;
  };
  // 乗り物の中から、いきなり始める（ステージの始まりと、月からの帰り）
  function ride(kind, to) {
    const [W1, T1] = TRIP[kind];
    K.board();
    trip = {
      kind,
      o: { x: K.r.x, y: K.r.y },
      t: W1 - 0.001,
      W: W1,
      T: T1,
      x: K.r.x,
      y: K.r.y,
      to,
      a: 0,
      spin: 0,
      p: 0,
      v: 0,
      n: 0,
      list: course8(kind, W1, T1),
      intro: 1,
    };
  }
  function travel(dt) {
    const { r, cam } = K;
    if (!trip) {
      if (boss) return false;
      const o = K.near.find((q) => RIDE.includes(q.t) && !q.used && r.x > q.x - (q.t === "portal" ? 30 : 16) && r.x < q.x + 300);
      if (!o) return false;
      o.used = 1;
      const kind = o.t === "portal" ? o.kind : o.t;
      const [W1, T1] = TRIP[kind];
      K.board();
      trip = {
        kind,
        o,
        t: 0,
        W: W1,
        T: T1,
        x: r.x,
        y: r.y,
        to: o.to ?? nextZone(o.x), // 門は行き先を持つ（画面の幅で、景色の境目が門より手前になることがある）
        a: 0,
        spin: 0,
        p: 0,
        v: 0,
        n: 0,
        list: course8(kind, W1, T1),
      };
      foes = foes.filter((q) => q.x < r.x - 300);
      shots = [];
      bad = [];
      r.spin = 0;
      r.boost = 0;
      if (kind === "leap") {
        r.vy = -1300 * (o.hit === 3 ? 1.15 : 1);
        r.vx = V() * 1.1;
        r.jumps = 2;
        K.call(W.leap, "", "gold");
        K.snd.play("boom");
        K.puff(o.x, o.y, 26, 420);
        K.fxs().push({ k: "ring", x: o.x, y: o.y - 40, t: 0, life: 0.5, big: 1 });
      } else if (kind !== "rocket") {
        K.call(W.warp, "", "gold");
        K.snd.play("wind");
      }
    }
    const { kind, o } = trip;
    const was = trip.t;
    trip.t += dt;
    const { t } = trip;
    r.inv = 1.2;
    r.jumps = 2;
    if (t <= trip.W) {
      if (kind === "leap") return false; // 飛び上がるところまでは、ふつうに
      const s = (a, b) => clamp((t - a) / (b - a), 0, 1);
      const e = (u) => u * u * (3 - 2 * u);
      if (kind === "rocket") {
        const u = e(s(0, 0.45));
        const h = 950 * Math.max(0, t - 1) ** 2;
        if (t > 0.5 && !o.fire) {
          o.fire = 1;
          K.snd.play("wind");
        }
        if (was <= 1 && t > 1) {
          K.call(W.lift, "", "gold");
          K.snd.play("boom");
          K.puff(o.x + 26, o.y, 40, 520);
          K.cam.shake = 10;
        }
        if (o.fire && Math.random() < dt * 50) K.puff(o.x + 26 + K.rnd(-60, 60), o.y + 4, 2, 260);
        o.h = h;
        r.x = lerp(trip.x, o.x + 26, u);
        r.y = lerp(trip.y, o.y - 158, u) - Math.sin(u * Math.PI) * 120 - h;
        r.ang = lerp(r.ang, 0, Math.min(1, dt * 9));
      } else {
        // 門の中へ、くるくる回りながら、すいこまれる
        const u = e(s(0, trip.W));
        r.x = lerp(trip.x, Math.min(o.x + 4, zoneX(trip.to) - 3), u); // 吸いこまれるまでは、前の景色のまま
        r.y = lerp(trip.y, ground(o.x) - 74, u) - Math.sin(u * Math.PI) * 60;
        r.ang += dt * 15 * u;
        if (Math.random() < dt * 40) K.burst(o.x + K.rnd(-70, 70), ground(o.x) - 118 + K.rnd(-90, 90), kind === "time" ? "#ffe27a" : "#b7a4ff", 2);
      }
      cam.y += (r.y - cam.y) * Math.min(1, dt * 7);
      cam.z += (1 - cam.z) * Math.min(1, dt * 3);
      K.gather();
      return true;
    }
    if (was <= trip.W) {
      document.getElementById("sdSay").hidden = true;
      snap(kind === "worm" || kind === "time" ? "ring" : "fade", o.x);
      K.snd.play("lift");
    }
    mini(dt);
    if (t < trip.T) return true;
    // 着いた：次の景色の始まりに、上からおりてくる
    snap("fade");
    const s = V();
    let x = zoneX(trip.to) + s * 0.3;
    while (K.isHole(x)) x += 40;
    r.x = x;
    r.y = ground(x) - (kind === "rocket" ? 330 : 390);
    r.v = r.vx = s;
    r.vy = 40;
    r.ang = 0.1;
    r.jumps = 1;
    cam.y = ground(x) - 190;
    cam.z = 1;
    K.gather();
    const got = trip.n;
    trip = null;
    K.snd.play("spring");
    if (got > 7) {
      K.gain(1500, null);
      if (r.hp < K.maxHp()) r.hp++;
      K.hearts();
      setTimeout(() => K.mode === "run" && K.call(W.all8, "+1500 ♥", "gold"), 2100);
    } else if (got) setTimeout(() => K.mode === "run" && K.call(W.got8.replace("@", got), "", "gold"), 2100);
    return true;
  }
  /* ミニゲーム：おす・はなすだけで動いて、「8」を8こ集める。隕石に当たると、1こ落とす（ハートは減らない）
     at＝自分の所に来る時刻、p＝場所（-1〜1。うずの中では角度） */
  function course8(kind, W1, T1) {
    const list = [];
    const spin = kind === "worm" || kind === "time";
    const [a, b] = [W1 + 2.1, T1 - (kind === "leap" ? 1.7 : 1.3)];
    let p = 0;
    for (let i = 0; i < 8; i++) {
      p = spin ? p + (Math.random() < 0.5 ? -1 : 1) * rnd(0.5, 1.1) : clamp(p + (p > 0 ? -1 : 1) * rnd(0.35, 1.05), -0.85, 0.85);
      const at = lerp(a, b, i / 7);
      list.push({ at, p });
      // 「8」の、反対がわに隕石
      if (!spin && i % 2) list.push({ at: at + 0.05, p: p > 0 ? p - rnd(0.9, 1.2) : p + rnd(0.9, 1.2), bad: 1 });
    }
    return list;
  }
  function mini(dt) {
    const { kind, t } = trip;
    const spin = kind === "worm" || kind === "time";
    const on = K.hold || !!gun.hold;
    if (t > trip.T - 1)
      trip.v *= 1 - Math.min(1, dt * 6); // 終わりは、まっすぐに
    else trip.v = clamp(trip.v + (on ? 1 : -1) * (spin ? 9 : 7) * dt, spin ? -2.5 : -1.75, spin ? 2.5 : 1.75);
    trip.p += trip.v * dt;
    if (!spin && Math.abs(trip.p) > 1) {
      trip.p = Math.sign(trip.p);
      trip.v = 0;
    }
    trip.hurt = Math.max(0, (trip.hurt || 0) - dt);
    for (const o of trip.list) {
      if (o.done || t < o.at - 0.05) continue;
      if (t > o.at + 0.12) {
        o.done = 1;
        continue;
      }
      if (Math.abs(o.p - trip.p) > (o.bad ? 0.24 : spin ? 0.5 : 0.36)) continue;
      o.done = o.got = 1;
      if (o.bad) {
        trip.hurt = 0.7;
        if (trip.n) trip.n--;
        K.snd.play("guard");
        K.flash("#ff8a5c", 0.25);
      } else {
        trip.n++;
        trip.spin += Math.PI * 2; // とれたら、くるっと
        trip.pop = t;
        K.gain(200, null);
        K.snd.play("trick", Math.min(4, trip.n));
      }
    }
    trip.a += (trip.spin - trip.a) * Math.min(1, dt * 7);
  }
  // 集めた数と、遊び方
  function paintMini(U) {
    const { VW, VH } = K.size;
    const t = trip.t - trip.W;
    const h = 46 * U;
    const w = 8 * 34 * U + 30 * U;
    const y = K.size.tall ? VH * 0.158 : Math.max(74 * U, VH * 0.115);
    g.fillStyle = "rgba(11,36,80,.78)";
    g.beginPath();
    g.roundRect((VW - w) / 2, y, w, h, h / 2);
    g.fill();
    for (let i = 0; i < 8; i++) {
      const got = i < trip.n;
      const pop = got && i === trip.n - 1 && trip.pop ? Math.max(0, 1 - (trip.t - trip.pop) * 3) : 0;
      g.globalAlpha = got ? 1 : 0.28;
      K.spr("token", VW / 2 + (i - 3.5) * 34 * U, y + h / 2, (0.62 + pop * 0.5) * U, 0, 0.5);
    }
    g.globalAlpha = clamp(3.4 - t, 0, 1) * clamp(t * 4, 0, 1);
    if (g.globalAlpha > 0) {
      const text = trip.kind === "rocket" ? W.gRocket : trip.kind === "leap" ? W.gLeap : W.gWorm;
      let q = 34 * U;
      const font = () => (g.font = `900 ${q}px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", Meiryo, sans-serif`);
      font();
      const wide = g.measureText(text).width;
      if (wide > VW * 0.9) q *= (VW * 0.9) / wide;
      font();
      g.textAlign = "center";
      g.lineJoin = "round";
      g.lineWidth = q * 0.26;
      g.strokeStyle = "#0b2450";
      g.fillStyle = "#ffffff";
      g.strokeText(text, VW / 2, y + h + q * 1.5);
      g.fillText(text, VW / 2, y + h + q * 1.5);
    }
    g.globalAlpha = 1;
  }
  const SKYDOT = Array.from({ length: 110 }, (_, i) => [noise(i + 2), noise(i + 300), 0.35 + noise(i + 600) * 0.65]);
  function paintTrip() {
    const { VW, VH } = K.size;
    const { kind } = trip;
    const t = trip.t - trip.W;
    const u = clamp(t / (trip.T - trip.W), 0, 1);
    const U = Math.min(VH, VW * 1.5) / 720;
    const s = (a, b) => {
      const q = clamp((u - a) / (b - a), 0, 1);
      return q * q * (3 - 2 * q);
    };
    const rgb = (a, b, q) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], q))).join()})`;
    const sky = (a, b) => {
      const l = g.createLinearGradient(0, 0, 0, VH);
      l.addColorStop(0, a);
      l.addColorStop(1, b);
      g.fillStyle = l;
      g.fillRect(-2, -2, VW + 4, VH + 4);
    };
    const stars = (a, v) => {
      if (a <= 0) return;
      g.strokeStyle = "#ffffff";
      g.lineCap = "round";
      for (const [x, y, d] of SKYDOT) {
        const py = (((y + t * v * d) % 1) + 1) % 1;
        g.globalAlpha = a * (0.35 + d * 0.65);
        g.lineWidth = (0.8 + d * 1.8) * Math.max(0.8, U);
        g.beginPath();
        g.moveTo(x * VW, py * VH);
        g.lineTo(x * VW, (py - v * d * 0.03) * VH + 0.5);
        g.stroke();
      }
      g.globalAlpha = 1;
    };
    // 地球：背景の絵から、丸く切りぬいて使う
    const earth = (x, y, R, a = 1) => {
      if (a <= 0) return;
      g.save();
      g.globalAlpha = a;
      K.glow(x, y, R * 1.22, "110,190,255", 0.7 * a);
      g.beginPath();
      g.arc(x, y, R, 0, 7);
      if (IMG.qSpace) {
        g.clip();
        g.drawImage(IMG.qSpace, 273 - 203, 223 - 203, 406, 406, x - R, y - R, R * 2, R * 2);
      } else {
        g.fillStyle = "#2f7fe0";
        g.fill();
      }
      g.restore();
    };
    const moon = (x, y, R, a = 1) => {
      if (a <= 0) return;
      g.save();
      g.globalAlpha = a;
      K.glow(x, y, R * 1.35, "235,240,255", 0.5 * a);
      const l = g.createRadialGradient(x - R * 0.35, y - R * 0.35, R * 0.1, x, y, R);
      l.addColorStop(0, "#ffffff");
      l.addColorStop(0.7, "#dfe4f2");
      l.addColorStop(1, "#a9b1d0");
      g.fillStyle = l;
      g.beginPath();
      g.arc(x, y, R, 0, 7);
      g.fill();
      g.clip();
      g.fillStyle = "#bcc4de";
      for (const [cx, cy, cr] of [
        [-0.4, 0.1, 0.2],
        [0.25, -0.35, 0.15],
        [0.4, 0.3, 0.24],
        [-0.1, 0.55, 0.14],
        [-0.2, -0.5, 0.11],
        [0.02, 0.05, 0.08],
      ]) {
        g.beginPath();
        g.ellipse(x + cx * R, y + cy * R, cr * R, cr * R * 0.8, 0, 0, 7);
        g.fill();
      }
      g.restore();
    };
    // 雲：dir 1＝上から下へ（のぼる）、-1＝下から上へ（おちる）
    const puffs = (from, to, dir, n) => {
      for (let i = 0; i < n; i++) {
        const w = (to - from) * 0.4;
        const q = (u - from - (i / n) * (to - from - w)) / w;
        if (q <= 0 || q >= 1) continue;
        const y = lerp(-0.3, 1.3, dir > 0 ? q : 1 - q) * VH;
        const x = (noise(i * 7 + 4) * 1.2 - 0.1) * VW;
        const R = (70 + noise(i + 41) * 90) * U;
        for (const [c, o] of [
          ["rgba(196,212,246,.9)", 12],
          ["#ffffff", 0],
        ]) {
          g.fillStyle = c;
          g.beginPath();
          for (const [dx, dy, k] of [
            [0, 0, 1],
            [-1.05, 0.25, 0.7],
            [1.05, 0.22, 0.76],
            [-0.5, -0.4, 0.66],
            [0.55, -0.42, 0.7],
          ]) {
            g.moveTo(x + dx * R + k * R, y + dy * R + o * U);
            g.arc(x + dx * R, y + dy * R + o * U, k * R, 0, 7);
          }
          g.fill();
        }
      }
    };
    const calmer = K.soft();
    if (kind === "rocket") {
      sky(rgb([26, 30, 92], [3, 4, 18], s(0.1, 0.5)), rgb([112, 74, 140], [8, 12, 46], s(0.12, 0.55)));
      stars(s(0.05, 0.45), 0.5 + s(0, 0.4) * 0.7);
      // 江戸の町が、下へ小さくなっていく
      if (u < 0.36 && IMG.qEdo) {
        const q = s(0, 0.36);
        const w = Math.max(VW, VH * 1.5) * lerp(1.25, 1.02, q);
        const h = (w * IMG.qEdo.height) / IMG.qEdo.width;
        const y = lerp(VH - h * 0.96, VH * 1.08, q);
        g.drawImage(IMG.qEdo, (VW - w) / 2, y, w, h * 1.02);
        g.fillStyle = "rgba(14,16,74,.6)";
        g.fillRect(0, y, VW, VH);
      }
      // 地球のまるみが見えて、だんだん小さくなる
      const e = s(0.3, 0.95);
      const R = lerp(Math.max(VW, VH) * 1.5, VH * 0.17, e ** 0.55);
      if (u > 0.3) earth(VW * lerp(0.5, 0.2, e), lerp(VH * 1.04 + R, VH * 0.83, e), R);
      moon(VW * lerp(0.8, 0.7, s(0.5, 1)), VH * lerp(0.16, 0.2, s(0.5, 1)), lerp(10, 330, s(0.42, 1) ** 2.4) * U, s(0.38, 0.5));
      puffs(0.08, 0.42, 1, 13);
      // ロケット。板で、上に乗っている
      const h = lerp(0.25, 1.12, s(0, 0.2)) - trip.v * 0.16;
      const x = VW * (K.size.tall ? 0.53 : lerp(0.42, 0.45, u)) + Math.sin(t * 2.1) * 7 * U;
      const lane = (p) => VH * 0.59 - p * VH * 0.21;
      const y = lane(trip.p) + Math.sin(t * 2.9) * 6 * U;
      const H = (K.size.tall ? 230 : 250) * U;
      g.save();
      g.translate(x, y);
      g.rotate(h);
      K.glow(0, H * 0.62, H * 0.5, "255,170,60", 0.8);
      const f = 1 + Math.sin(K.clock * 40) * 0.12;
      for (const [w, l, c] of [
        [0.17, 0.62, "#ff8a1f"],
        [0.12, 0.42, "#ffc83d"],
        [0.06, 0.26, "#fffbe0"],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(-w * H, H * 0.42);
        g.quadraticCurveTo(-w * H * 0.9, H * (0.42 + l * 0.6 * f), 0, H * (0.42 + l * f));
        g.quadraticCurveTo(w * H * 0.9, H * (0.42 + l * 0.6 * f), w * H, H * 0.42);
        g.fill();
      }
      if (IMG.qRocket2) g.drawImage(IMG.qRocket2, 600, 0, 300, 500, -H * 0.34, -H * 0.6, H * 0.68, H * 1.13);
      else part("qPart4", 0, (-H * 0.645) / 2, -H / 2, H * 0.645);
      g.restore();
      const n = h - Math.PI / 2; // 機体の上がわ
      const up = [Math.sin(n), -Math.cos(n)];
      const along = [Math.cos(n), Math.sin(n)];
      K.rider(
        x + up[0] * H * 0.185 + along[0] * H * 0.02,
        y + up[1] * H * 0.185 + along[1] * H * 0.02,
        n,
        1.3 * U,
        trip.hurt > 0 ? "wow" : u < 0.12 ? "tuck" : u > 0.9 ? "yay" : "land",
      );
      things((o, q) => [lerp(VW * 1.12, x + 40 * U, q), lane(o.p) - 60 * U - (1 - q) * VH * 0.16]);
    } else if (kind === "leap") {
      const air = s(0.5, 0.74);
      sky(rgb(rgbs(3, 4, 18), rgbs(86, 160, 236), air), rgb(rgbs(8, 12, 46), rgbs(255, 214, 232), air));
      stars(1 - s(0.45, 0.62), -(0.7 + s(0, 0.5) * 1.1));
      moon(VW * lerp(0.36, 0.2, s(0, 0.5)), lerp(-VH * 0.1, VH * 0.17, s(0, 0.4)), lerp(560, 34, s(0, 0.5) ** 0.6) * U, 1 - s(0.5, 0.6));
      const e = s(0.04, 0.66);
      const R = lerp(70 * U, Math.max(VW, VH) * 1.6, e ** 2);
      earth(VW * lerp(0.7, 0.5, e), lerp(VH * 0.74, VH * 0.5 + R, e), R, 1 - s(0.58, 0.72));
      puffs(0.7, 1.02, -1, 16);
      const lane = (p) => VW * 0.5 + p * Math.min(VW * 0.34, 430 * U);
      const x = lane(trip.p);
      const y = VH * lerp(0.42, 0.5, s(0.2, 0.7)) + Math.sin(t * 2.6) * 9 * U;
      const heat = s(0.44, 0.54) * (1 - s(0.66, 0.76));
      // 風の線
      g.strokeStyle = "#ffffff";
      g.lineCap = "round";
      for (let i = 0; i < 22; i++) {
        const q = (noise(i + 70) + t * (1.5 + noise(i + 11))) % 1;
        g.globalAlpha = 0.4 * Math.sin(q * Math.PI);
        g.lineWidth = (2 + noise(i) * 3) * U;
        const px = noise(i + 21) * VW;
        g.beginPath();
        g.moveTo(px, (1.1 - q * 1.2) * VH);
        g.lineTo(px, (1.1 - q * 1.2) * VH + 90 * U);
        g.stroke();
      }
      g.globalAlpha = 1;
      if (heat > 0) {
        // 大気けんへ。足もとが、赤くかがやく
        K.glow(x, y + 24 * U, 250 * U, "255,140,50", heat);
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * (0.16 + i * 0.085);
          const l = (150 + Math.sin(K.clock * 30 + i * 2) * 26) * U;
          g.globalAlpha = heat * 0.75;
          g.strokeStyle = i % 2 ? "#ffd86a" : "#ff8a3d";
          g.lineWidth = 9 * U;
          g.beginPath();
          g.arc(x, y - 60 * U, l, a - 0.09, a + 0.09);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      things((o, q) => [lane(o.p), lerp(VH * 1.14, y - 40 * U, q)]);
      K.rider(x, y + 40 * U, 0.12 + trip.v * 0.14 + trip.a, 1.8 * U, trip.hurt > 0 ? "wow" : trip.spin - trip.a > 1 ? "tuck" : u > 0.88 ? "yay" : "grab");
      // 最後は、雲の中へ
      const c = s(0.93, 1);
      if (c > 0) {
        g.fillStyle = "#ffffff";
        g.beginPath();
        const y0 = lerp(VH * 1.15, -VH * 0.2, c);
        for (let i = 0; i < 9; i++) {
          const px = (i / 8) * VW;
          g.moveTo(px + 150 * U, y0);
          g.arc(px, y0 + noise(i + 5) * 40 * U, 150 * U, 0, 7);
        }
        g.rect(0, y0, VW, VH * 1.4);
        g.fill();
      }
    } else {
      // うずの中を、ぐるぐる回りながら進む
      const time = kind === "time";
      sky(time ? "#1d1147" : "#0c0a3c", time ? "#3d1d5e" : "#1b1260");
      const cx = VW * 0.56;
      const cy = VH * 0.46;
      if (IMG.qWorm) {
        const k = Math.max((VW * 0.46) / 235, (VH * 0.56) / 480, (VW * 0.58) / 1301) * (1 + s(0, 1) * 0.25);
        g.drawImage(IMG.qWorm, cx - 1301 * k, cy - 486 * k, 1536 * k, 1024 * k);
      }
      const far = Math.hypot(VW, VH) * 0.62;
      // まわりを暗くして、奥行きを出す
      const dk = g.createRadialGradient(cx, cy, 40 * U, cx, cy, far);
      dk.addColorStop(0, "rgba(20,10,80,0)");
      dk.addColorStop(0.3, time ? "rgba(48,16,92,.5)" : "rgba(22,14,104,.5)");
      dk.addColorStop(0.75, time ? "rgba(26,8,58,.88)" : "rgba(9,7,58,.88)");
      dk.addColorStop(1, "rgba(5,3,32,.97)");
      g.fillStyle = dk;
      g.fillRect(0, 0, VW, VH);
      const speed = calmer ? 0.45 : 0.8;
      for (let i = 0; i < 10; i++) {
        const q = (t * speed + i / 10) % 1;
        const R = q ** 2.4 * far + 6;
        g.globalAlpha = Math.sin(q * Math.PI) * 0.9;
        g.strokeStyle = (time ? ["#ffe27a", "#ffb03d", "#fff6cf"] : ["#7ff0ff", "#a07bff", "#e2d6ff"])[i % 3];
        g.lineWidth = (2 + q * q * 26) * U;
        g.beginPath();
        g.ellipse(cx, cy, R * 1.12, R, calmer ? 0 : t * 0.5 + i, 0.5, 5.8);
        g.stroke();
      }
      g.lineCap = "round";
      for (let i = 0; i < 34; i++) {
        const q = (t * speed * 1.5 + noise(i + 8)) % 1;
        const a = noise(i + 77) * 6.283 + q * 0.9;
        const [r0, r1] = [q * q * far, (q * q + 0.06 * q) * far];
        g.globalAlpha = Math.sin(q * Math.PI) * 0.7;
        g.strokeStyle = "#ffffff";
        g.lineWidth = (1 + q * 4) * U;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        g.stroke();
      }
      if (time)
        // 時計が、逆に回りながら流れてくる
        for (let i = 0; i < 6; i++) {
          const q = (t * speed * 0.8 + i / 6) % 1;
          const a = i * 2.4 + q * 1.1;
          const R = (10 + q * q * 74) * U;
          const [px, py] = [cx + Math.cos(a) * q * q * far * 0.95, cy + Math.sin(a) * q * q * far * 0.8];
          g.globalAlpha = Math.sin(q * Math.PI) ** 0.6;
          g.fillStyle = "#fff6dc";
          g.strokeStyle = "#c98a2a";
          g.lineWidth = R * 0.16;
          g.beginPath();
          g.arc(px, py, R, 0, 7);
          g.fill();
          g.stroke();
          g.strokeStyle = INK;
          g.lineWidth = R * 0.1;
          for (const [w, l] of [
            [-9, 0.7],
            [-2.2, 0.48],
          ]) {
            g.beginPath();
            g.moveTo(px, py);
            g.lineTo(px + Math.sin(t * w + i) * R * l, py - Math.cos(t * w + i) * R * l);
            g.stroke();
          }
        }
      g.globalAlpha = 1;
      K.glow(cx, cy, (90 + s(0.7, 1) * 900) * U, time ? "255,240,190" : "190,240,255", 0.9);
      // うずの内がわを回りながら進む → 最後に、手前へ飛び出す
      const out = s(0.88, 1);
      const inn = 1 - s(0, 0.1);
      const spot = (p, k) => [
        cx + Math.cos(Math.PI / 2 - p) * Math.min(VW * 0.3, VH * 0.5) * k,
        cy + Math.sin(Math.PI / 2 - p) * Math.min(VH * 0.29, VW * 0.42) * k,
      ];
      things((o, q) => spot(o.p, q ** 2.2), 1);
      const [x, y] = spot(trip.p, (1 - out) * (1 + inn * 0.4));
      const p0 = trip.spin - trip.a > 1 ? "tuck" : out > 0.2 ? "yay" : inn > 0.3 ? "wow" : "grab";
      K.rider(x, y + 40 * U, Math.sin(trip.p) * 0.35 * (1 - out) + trip.a, (1.45 + inn * 0.8 + out * 2.2) * U, p0);
      if (out > 0.55) {
        g.globalAlpha = (out - 0.55) / 0.45;
        g.fillStyle = time ? "#fff8e4" : "#effbff";
        g.fillRect(0, 0, VW, VH);
        g.globalAlpha = 1;
      }
    }
    if (u < 0.93) paintMini(U);
    // 飛んでくる物。at の時刻に、ちょうど自分の所へ来る
    function things(pos, deep) {
      for (const o of trip.list) {
        if (o.got) continue;
        const q = 1 - (o.at - trip.t) / 1.7;
        if (q <= 0 || q > 1.35) continue;
        const [x, y] = pos(o, q);
        const a = clamp(q * 6, 0, 1) * clamp((1.35 - q) * 5, 0, 1);
        g.save();
        g.globalAlpha = a;
        if (o.bad) {
          g.translate(x, y);
          g.scale(U, U);
          g.rotate(kind === "rocket" ? Math.PI : -Math.PI / 2);
          fireball({ x: 0, y: 0, r: 26, t: trip.t });
        } else {
          K.glow(x, y, 60 * U, "216,245,94", 0.6 * a);
          g.globalAlpha = a;
          K.spr("token", x, y, (deep ? lerp(0.25, 1.35, clamp(q, 0, 1)) : 1.35) * U, 0, 0.5);
        }
        g.restore();
      }
    }
  }
  const rgbs = (...a) => a;

  // 次の景色へ。deep＝その深さだけ落ちながら変わる
  function scener(k) {
    return (i, deep) => {
      CONF.gravity = G(i);
      if (deep) {
        // 穴に落ちて、下の世界へ
        const s = k.V();
        k.run(s * 0.5, 0.2);
        const x0 = k.X();
        const y0 = k.at(x0);
        k.cliff(deep);
        k.zone(i);
        for (let t = 0.15; t < 0.8; t += 0.1) k.ob.push({ t: "star", x: x0 + s * t, y: y0 - 40 + 750 * t * t });
        k.run(s * 1.5, 0.4);
        k.run(s * 0.9, 0.2);
        return;
      }
      k.P.rest(0.45);
      k.next(i);
      const x = k.X() - k.V() * 0.9 - 20; // 景色の境目（10ごとに丸められる）より、必ず手前
      if (S.scenes[i].portal) k.ob.push({ t: "portal", kind: S.scenes[i].portal, to: i, x, y: k.at(x) });
    };
  }
  // 下がった物と、加速の輪。冒険と普通のスノーボードの両方で使う
  function extra(o, d) {
    const { r } = K;
    if (o.t === "beam") {
      // 上から下がった物。跳ぶと、ぶつかる
      if (Math.abs(d) < 26 && r.y - 72 < o.y) harm();
      if (!hint.beam && d > 0 && d < V() * 1.7) {
        hint.beam = 1;
        K.say(W.beam);
      }
      return true;
    }
    if (o.t !== "ring") return false;
    if (!o.used && Math.abs(d) < 34 && Math.abs(o.y - r.y + 44) < 92) {
      o.used = 1;
      r.boost = Math.max(r.boost, 0.75);
      K.chain();
      K.gain(300, null);
      K.burst(o.x, o.y, "#8ff3ff", 24);
      K.pop(W.ring, r.x, r.y - 110, 1);
      K.snd.play("spring");
    }
    return true;
  }

  // むずかしいステージ：何もない所に、岩と敵を足す。敵は、その景色に出ているものだけ
  function thicken(k, gap) {
    const v = k.V();
    const soft = ["star", "token", "item", "kokeshi", "pal", "ring", "cheer"];
    const busy = k.ob.filter((o) => !soft.includes(o.t)).map((o) => [o.x, o.x2 ?? o.x]);
    for (const o of k.ob) if (RIDE.includes(o.t)) busy.push([o.x - v, (k.zones.find((z) => z.x > o.x + 40)?.x ?? o.x) + v * 1.2]); // 乗り物の前と、着地する所
    for (const z of k.zones) busy.push([z.x, z.x + v * 0.9]);
    for (const o of k.ob) if (o.sky) busy.push([o.x - v * 1.4, o.x2 + v * 0.5]); // 赤い屋根の手前
    for (const o of k.ob) if (o.t === "pal") busy.push([o.x - v * 0.6, o.x + v * 2.6]); // 友だちの登場をじゃましない
    const end = Math.min(k.X() - v * 1.6, k.ob.find((o) => o.t === "cheer")?.x - v * 1.5 || Infinity);
    const zoneOf = (x) => k.zones.findLastIndex((z) => z.x <= x);
    const all = k.ob.filter((o) => o.t === "foe");
    let n = 0;
    for (let x = k.zones[0].x + v * 3; x < end; x += 30) {
      if (S.scenes[zoneOf(x)]?.calm) continue; // 主役の遊びがある所には、足さない
      if (busy.some(([a, b]) => x > a - v * gap && x < b + v * gap)) continue;
      if (Math.abs(k.at(x + 40) - k.at(x - 40)) > 34) continue;
      const pool = all.filter((o) => zoneOf(o.x) === zoneOf(x));
      if (n++ % 2 && pool.length) {
        const o = pool[(n >> 1) % pool.length];
        k.ob.push({ t: "foe", kind: o.kind, h: o.h, x, y: 0 });
      } else k.ob.push({ t: "rock1", x, y: k.at(x) });
      busy.push([x, x]);
    }
  }

  /* ── 普通のスノーボードのコース ──
     点・ピタッ・フィーバー・ランクは yatsumorin-snow.js。ここは、コースの形と景色だけ。
     敵は出さない（雪玉がないため）。1コースに景色は3つ。順番は、毎回少しだけ変わる（shuffle） */
  const SCORE = [
    {
      // 山頂：雪の尾根から、大きながけをおりて、夜の遠刈田まで
      scenes: [
        { name: L("樹氷の尾根", "Ice-Tree Ridge", "樹冰稜線"), tod: 0 },
        { name: L("夕焼けの谷", "Sunset Valley", "夕陽山谷"), tod: 1 },
        {
          name: L("夜の遠刈田", "Togatta by Night", "夜晚的遠刈田"),
          tod: 2,
          bg: "qHome",
          ridge: 0.647,
          near: 1,
          bare: 1,
          tint: "rgba(16,16,84,.52)",
          via: "woods",
        },
      ],
      say: [L("ついてきて。", "Follow me.", "跟我來。"), 0, L("……街の灯り。もうすぐ。", "…City lights. Almost there.", "……街上的燈光。快到了。")],
      layout({ P, Q, scene, shuffle, pick }) {
        P.flow(6, true);
        P.rock();
        P.item("helmet");
        Q.cliff(140);
        P.kick();
        shuffle([() => P.snowman(), () => P.wind(950)]);
        Q.branch(
          [
            [1, 1.1],
            [2.4, 1, 40],
            [3.7, 1.1, 80],
          ],
          { spring: 1, dip: 0.28, rocks: [2.1], sunk: [1.2, 1.5, 2.6, 3, 3.6, 4], prize: 1 },
        ); // 上の橋か、谷の道か
        P.monsters(2);
        scene(1);
        Q.plunge(1.6, { tilt: 0.8, rocks: [1.2] }); // 谷へ、一気に
        P.log(2);
        P.ball(); // 大雪玉から逃げる
        Q.cliff(300);
        P.item("?");
        shuffle([() => P.wind(1000), () => Q.pipe(1.1)]);
        P.rail(520, true);
        P.monsters(3);
        P.kick(1);
        scene(2);
        P.item("?");
        Q.hills(3, 0.3);
        shuffle([() => P.tall(), () => P.gap(260, true)]);
        P.rail(640, true);
        P.monsters(2);
        P.item("?");
        Q.cliff(360); // 最後の大ジャンプ
        P.flow(8, true);
        P.kick(1.5);
      },
    },
    {
      // ナイター：夕方の街の屋根 → 光のレールの街 → 星空のジャンプ台
      art: ["qFoe1"],
      roof: "city",
      scenes: [
        { name: L("夕方の街", "The City at Dusk", "傍晚的街道"), tod: 1, bg: "qTown", ridge: 0.642, tile: 1, bare: 1 },
        { name: L("光のレール", "Rails of Light", "光之軌道"), tod: 2, bg: "qCity", ridge: 0.655, bare: 1, via: "tunnel" },
        { name: L("星空ジャンプ台", "Starlight Ramps", "星空跳台"), tod: 2, via: "cloud" },
      ],
      say: [
        L("街の屋根、すべってみる？", "Want to ride the rooftops?", "要不要滑滑看街上的屋頂？"),
        0,
        L("……星、近い。", "…The stars feel close.", "……星星好近。"),
      ],
      layout({ P, Q, scene, shuffle }) {
        P.flow(6, true);
        P.rock();
        P.item("helmet");
        P.rail(420);
        Q.hop("roof", [
          [0.38, 0.9],
          [0.44, 0.85, { up: 40 }],
          [0.44, 0.9, { up: 80, token: 1 }],
        ]); // 屋上から屋上へ
        Q.cliff(340); // ビルから飛びおりる
        P.item("?");
        P.wind(1000);
        Q.train({ signals: [1.5, 4.3] }); // 電車の屋根
        P.flow(4, true);
        scene(1);
        Q.rails([
          [0.12, 1.1],
          [0.36, 1.5, 0, { up: 1 }],
          [0.4, 1.2],
          [0.4, 1.4, 0, { up: 1 }],
        ]); // 上と下のレール
        P.item("?");
        shuffle([() => P.monsters(1), () => P.wind(1050), () => P.log(1)]);
        P.flow(4, true);
        Q.hop(
          "data",
          [
            [0.34, 0.8],
            [0.38, 0.75, { ghost: 1 }],
            [0.4, 0.7],
            [0.4, 0.8, { ghost: 1, token: 1 }],
          ],
          { tilt: -0.14 },
        ); // 光の階段
        P.rail(620, true);
        scene(2);
        P.item("?");
        P.kick(1);
        Q.plunge(1.5, { tilt: 0.75, rings: [0.8, 1.6] }); // 加速の輪
        P.kick(1.2);
        shuffle([() => P.tall(), () => P.monsters(2)]);
        P.rail(700, true);
        Q.cliff(380);
        P.flow(8, true);
        P.kick(1.5);
      },
    },
    {
      // ふぶき：見えにくい森 → モンスターから逃げて、城へ → 城の大階段
      scenes: [
        { name: L("ふぶきの森", "Blizzard Woods", "暴風雪森林"), tod: 0, storm: 0.8 },
        { name: L("お城の前", "At the Castle Gate", "城堡前"), tod: 1, storm: 0.5, bg: "qCastle", ridge: 0.44, via: "woods" },
        { name: L("お城の大階段", "The Grand Staircase", "城堡大階梯"), tod: 2, bg: "qHall", ridge: 0.6445, tile: 1, bare: 1, inside: 1, via: "castle" },
      ],
      say: [
        L("……見えにくい。はなれないで。", "…I can barely see. Stay close.", "……看不清楚。別離開我。"),
        0,
        L("……中は、しずかだね。", "…It's quiet in here.", "……裡面好安靜。"),
      ],
      layout({ P, Q, scene, shuffle }) {
        P.flow(6, true);
        P.snowman();
        P.item("helmet");
        P.monsters(2);
        Q.hills(2, 0.28);
        shuffle([() => P.wind(950), () => P.rock("rock1", true), () => P.gap(210, true)]);
        P.monsters(3);
        P.item("?");
        Q.branch(
          [
            [1, 1],
            [2.3, 1, 40],
            [3.6, 1.2, 60],
          ],
          { spring: 1, dip: 0.3, rocks: [1.9, 3.3], sunk: [1.2, 1.5, 2.6, 3.8, 4.1], prize: 1 },
        );
        P.ball(); // 樹氷モンスターから逃げる
        scene(1);
        Q.cliff(220);
        P.monsters(3);
        P.item("?");
        P.wind(1050);
        Q.bridge(13, { skip: [6, 7] }); // くずれる橋
        P.kick(1);
        P.monsters(4);
        Q.cannon(); // 大砲で、城の中へ
        scene(2);
        Q.stairs(2.4, { rocks: [1.2, 2] }); // 大階段の手すり
        P.item("?");
        Q.bar("low");
        Q.hop("ice", [
          [0.44, 0.62],
          [0.48, 0.6, { amp: 28 }],
          [0.48, 0.66, { up: 46, token: 1 }],
        ]); // シャンデリア
        Q.bar("high");
        P.item("?");
        P.monsters(3);
        Q.stairs(2.8, { rocks: [1.5, 2.4] });
        P.flow(8, true);
        P.kick(1.5);
      },
    },
  ];
  SCORE.forEach((s, i) => (s.no = i));
  // 冒険の道具（景色・部品の絵）を、普通のスノーボードに貸す
  const DRESS = SCORE.map((s) => {
    const on = (f) =>
      function (...a) {
        S = s;
        return f(...a);
      };
    const me = {
      loaded: false,
      load() {
        return (me.job ??= loadArt(s).then(() => (me.loaded = true)));
      },
      say: s.say,
      get course() {
        const a = [0, 1, 2].map((i) => s.scenes[i]);
        return { tod: a.map((c) => c.tod), storm: a.map((c) => c.storm || 0), zone: a.map((c) => c.name) };
      },
      layout: on((k) => {
        k.open();
        s.layout({ ...k, scene: scener(k), Q: parts(k) });
        arena = k.X();
      }),
      // 道ばたの物を、景色に合わせる
      ready: on(() => {
        cur = 0;
        boss = null;
        hint = {};
        foes = [];
        snapped = null;
        const { C } = K;
        const at = (x) =>
          s.scenes[
            clamp(
              C.zones.findLastIndex((z) => x >= z.x),
              0,
              2,
            )
          ];
        C.deco = C.deco.filter((o) => {
          if (K.isHole(o.x) || K.isHole(o.x - 50) || K.isHole(o.x + 50)) return false;
          if (walls().some((w) => o.x > w.x0 - 60 && o.x < w.x1 + 60)) return /^(arrow|warn|sign)$/.test(o.t);
          return !(at(o.x).bare && o.x < C.goal && /^(pine|ice|flag|lamp|house)/.test(o.t));
        });
      }),
      step: on(() => {
        const { r, C } = K;
        const now = clamp(
          C.zones.findLastIndex((z) => r.x >= z.x),
          0,
          2,
        );
        cur = now;
        if (K.mode === "run") for (const o of K.near) extra(o, o.x - r.x);
        for (const [t, say] of [
          ["bar", W.swing],
          ["fly", W.fly],
        ])
          if (!hint[t] && K.near.some((o) => o.t === t && o.x > r.x && o.x - r.x < V() * 1.8)) {
            hint[t] = 1;
            K.say(say);
          }
      }),
      far: on((sky) => quest.far(sky)),
      wall: on(paintWalls),
      over: on(paintSnap),
      thing: on(thing),
      sign: on((o) => quest.sign(o)),
      get tod() {
        S = s;
        return quest.tod;
      },
      get trees() {
        S = s;
        return quest.trees;
      },
      get plant() {
        return s.scenes[cur]?.plant;
      },
      get inside() {
        return s.scenes[cur]?.inside;
      },
      get bare() {
        return s.scenes[cur]?.bare;
      },
    };
    return me;
  });

  const quest = {
    charge,
    thing,
    sign: (o) => (o.t === "sign" ? part("qPart2", 5, o.x - 44, ground(o.x) - 106, 88) : roadside(o)),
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
    get inside() {
      return SC().inside;
    },
    get bare() {
      return SC().bare;
    },
    get sky() {
      return !!SC().sky;
    },
    special: (o) => plays.thing(o),
    star: starGot,
    // ふきだしの高さ（土星の輪では、道をかくさないように上へ）
    get sayAt() {
      return plays.away ? 0.2 : 0;
    },
    get back() {
      return (boss?.at && S.boss === "patch") || plays.chased;
    },
    get chaseName() {
      return S.horde
        ? W.horde
        : S.no === 5 && !S.classic
          ? L("うしろ！　ぜんぶ、火がついた！", "Behind you! It's all going off!", "後面！全部點燃了！")
          : W.slide;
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
      const hot = S.no === 5 && !S.classic; // 花火工場の、連なる爆発
      if (hot && Math.random() < 0.05) plays.fire8(x - 180 + rnd(-120, 160), y - rnd(120, 420), rnd(0.6, 1.1));
      for (let i = 0; i < 34; i++) {
        const a = i / 33;
        const w = 1 + Math.sin(T0 * 7 + i * 2.3) * 0.12;
        const px = x - 330 + ((i * 97) % 340) + Math.sin(T0 * 5 + i) * 14;
        const py = y - ((i * 61) % 290) * (1 - ((px - x + 330) / 340) * 0.35) - 20;
        g.fillStyle = (hot ? ["#7a2f1c", "#e0501f", "#ff9d2e", "#ffe27a"] : ["#a9cdf0", "#cfe6fb", "#eaf4fe", "#ffffff"])[Math.floor(a * 3.99)];
        g.beginPath();
        g.arc(px, py, (46 + ((i * 37) % 40)) * w, 0, 7);
        g.fill();
      }
    },
    trip(dt) {
      whale.step(dt);
      return plays.trip(dt) || travel(dt);
    },
    get high() {
      return whale.high;
    },
    get zoom() {
      return whale.zoom;
    },
    // ボスに勝って、灯りを受けとったところ
    get joy() {
      return !!boss?.joy;
    },
    get won() {
      return won;
    },
    // マイクの子が歌っている間は、星が集まる
    get song() {
      return pal?.who === "mic" && !pal.wait && pal.t < 15;
    },
    get riding() {
      return !!trip;
    },
    // 宇宙服：ロケットに乗ったら着て、地球の雲に入ったらぬぐ
    get suit() {
      if (!S || !gun) return false;
      if (trip?.kind === "rocket") return trip.t > 0.62;
      if (trip?.kind === "leap") return trip.t < trip.T - 1.1;
      return SC()?.bg === "qSpace";
    },
    // 大ジャンプ台：光る板の上で押すと、もっと高く。先に近いほど、いい
    ramp() {
      const { r } = K;
      if (r.on !== "g") return false;
      const o = K.near.find((q) => ((q.t === "spring" && q.ramp) || q.t === "leap") && !q.used && q.x > r.x && q.x - r.x < V() * 0.62);
      if (!o) return false;
      if (o.hit > 1) return true;
      const d = (o.x - r.x - (o.ramp ? 44 : 16)) / V();
      o.hit = d < 0.14 ? 3 : d < 0.3 ? 2 : 1;
      K.snd.play(o.hit === 3 ? "pita" : o.hit === 2 ? "star" : "guard", 3);
      K.pop([W.early, W.good, W.great][o.hit - 1], r.x + 10, r.y - 120, o.hit > 1);
      if (o.hit > 1) K.burst(r.x + 20, r.y - 20, o.hit === 3 ? "#e6ff7c" : "#8ff3ff", 18);
      tripBook.ramp(o);
      if (o.hit === 3) K.gain(500, null);
      if (o.hit > 1) K.r.pull = Math.max(K.r.pull || 0, 2.6);
      return true;
    },
    power(o) {
      if (o.hit === 3) K.flash("#f1ffb4", 0.25);
      return [1, 1, 1.12, 1.26][o.hit || 0];
    },
    get away() {
      return plays.away || (trip && (trip.intro || trip.t > trip.W));
    },
    // いちばん手前に重ねるもの：まっくら
    over() {
      if (plays.away) {
        plays.over();
        return paintSnap();
      }
      if (trip && (trip.intro || trip.t > trip.W)) {
        paintTrip();
        paintSnap();
        return;
      }
      paintSnap();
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
      for (const o of foes) if (o.kind === "lamp" || o.kind === "pumpkin") hole(o.x, foot(o) - 40, 170);
      for (const o of tripBook.targets) if (!o.used) hole(o.x, o.y, 115, 0.85);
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
    // 星をつづけて取ると、ステージごとの短いメロディーになる（76 からの半音。BGM と同じ音だけ）
    get tune() {
      return S.classic ? null : TUNE[S.no];
    },
    get label() {
      return S.classic ? "COURSE " + (S.no - 99) : "STAGE " + (S.no + 1);
    },
    get scenes() {
      return S.scenes.length;
    },
    get course() {
      const a = [0, 1, 2, 3, 4, 5, 6].map((i) => S.scenes[Math.min(i, S.scenes.length - 1)]);
      return { tod: a.map((c) => c.tod), storm: a.map((c) => c.storm || 0), zone: a.map((c) => c.name) };
    },
    // ころがっている岩を、その場所らしい物にかえる（大きさとあたりは、岩と同じ）
    block: (o, y) => show.block(o, y, S.scenes[K.C.zones.findLastIndex((z) => z.x <= o.x)]?.bg),
    // 投げているあいだのコマ（0 ふりかぶる・1 投げた・2 空中）
    get throwing() {
      if (!gun || K.mode !== "run") return -1;
      if (gun.cast > 0) return gun.cast > 2 ? 3 : gun.cast > 0.55 ? 4 : 5; // 必殺技：ためる → 放つ → 決めポーズ
      return gun.pose > 0 ? (K.r.on ? 1 : 2) : gun.hold && gun.ht > 0.2 && K.r.on ? 0 : -1;
    },
    layout(k) {
      k.open();
      const foe = (kind, h = 0, late = 0) => k.ob.push({ t: "foe", kind, h, x: k.X() + k.V() * (0.9 + late), y: 0 });
      CONF.gravity = G(0);
      const Q = parts(k);
      Object.assign(Q, plays.course(k, Q));
      const scene = scener(k);
      S.layout({ ...k, foe, scene, Q });
      if (S.more && S.classic) thicken(k, S.more);
      if (!S.classic) spread8(k);
      // 使わない区切り。点の表示をこわさないように、場所だけ入れておく
      for (let i = S.scenes.length; i < 3; i++) k.next(i);
      k.P.rest(0.5);
      arena = k.X();
      cues = [];
      if (S.boss) {
        k.run(400, 0.2);
        const s = k.V();
        for (let i = 0; i < 3; i++) {
          const x = k.X();
          ARENA[S.boss](k, s, (o) => cues.push(o));
          if (!i) PERIOD = k.X() - x;
        }
        fin = 0;
        if (!S.classic && FIN[S.no]) {
          k.run(s * 1.4, 0.2);
          fin = k.X();
          FIN[S.no].go({ P: k.P, Q, k });
          k.run(s * 1.6, 0.2);
        } else if (S.home) {
          // 勝ったあとに着く景色（ゴールの前）
          k.run(500, 0.2);
          k.zone(S.home);
          k.run(1800, 0.2);
        } else k.run(2300, 0.2);
      } else k.run(700, 0.16);
      CONF.gravity = G(0);
    },
    // 始めるとき
    ready() {
      trip = null;
      pal = null;
      nowT = 0;
      whale.ready();
      $("palCut").hidden = true;
      $("bossCut").hidden = true;
      show.clear();
      plays.ready();
      foes = [];
      shots = [];
      bad = [];
      gifts = [];
      boss = null;
      won = false;
      beat = 0;
      shown = {};
      stars = 0;
      starBar();
      gun = { cd: 0, pose: 0, three: 0, big: 0, hold: 0, ht: 0, sp: 0, use: 0, cast: 0, ammo: full(), re: 0, dry: 0 };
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
      for (let x = 1700, i = 0; x < last; x += 700 + ((i * 211) % 420), i++) if (sc(x).grave && K.isHole(x) === false) C.deco.push({ t: "grave", x, s: 1 });
      if (S.no === 7) C.deco = C.deco.filter((o) => o.t !== "house1" || o.x < C.goal).concat({ t: "shop", x: C.goal + 560, s: 1 });
      C.deco.sort((a, b) => a.x - b.x);
      C.deco = C.deco.filter((o) => !K.isHole(o.x) && !K.isHole(o.x - 50) && !K.isHole(o.x + 50));
      for (const w of walls()) C.deco = C.deco.filter((o) => o.x < w.x0 - 60 || o.x > w.x1 + 60);
      C.deco = C.deco.map((o) => (/^pine/.test(o.t) && sc(o.x).plant ? { ...o, t: sc(o.x).plant } : o));
      C.deco = C.deco.filter((o) => !(sc(o.x).bare && /^(pine|ice|flag|lamp)/.test(o.t)));
      // とちゅうの旗：やられたら、最後に通った旗から
      flags = [];
      if (S.boss) for (let x = 900 + 3400; x < arena - 1500; x += 3400) flags.push(clearSpot(x, 1));
      else for (let x = 900 + 3400; x < C.goal - 3500; x += 3400) flags.push(clearSpot(x, 1));
      // 友だちが待っている所には、旗を立てない（手前へ）
      for (const o of C.ob) if (o.t === "pal") flags = flags.map((x) => (x > o.x - 300 && x < o.x + 1200 ? clearSpot(o.x - 500, -1) : x));
      if (S.boss) flags.push(arena - 500);
      C.ob = [...C.ob, ...flags.map((x, n) => ({ t: "cp", x, y: C.at(x), n, on: n <= flag }))].sort((a, b) => a.x - b.x);
      let x = 0;
      if (fromBoss === true) flag = flags.length - 1;
      if (fromBoss) x = flags[flag] ?? 900;
      if (x) {
        K.r.x = x;
        K.r.y = ground(x);
        K.r.v = 380;
        K.cam.y = K.r.y;
      } else flag = -1;
      cur = clamp(
        C.zones.findLastIndex((z) => (x || 900) >= z.x),
        0,
        S.scenes.length - 1,
      );
      if (x) K.st.zone = cur;
      CONF.gravity = G(cur);
      tripBook.setup(S, arena, fromBoss === "flag");
      hudOn(true);
    },
    surface(line) {
      if (pal?.stage && pal.stage > K.r.x - K.size.VW) stageDraw(); // やつもりんは、ステージの前を通る
      tripBook.surface(line);
      whale.back();
      plays.back();
    },
    onJump() {
      tripBook.jump();
    },
    step(dt) {
      const { r, C } = K;
      const playing = K.mode === "run";
      for (const k of ["cd", "pose", "three", "big", "use", "dry", "cast"]) gun[k] = Math.max(0, gun[k] - dt);
      if (playing) bonusStep(dt);
      if (gun.hold && playing) {
        gun.ht += dt;
        if (free()) fire();
      } else if ((gun.re += dt * (r.on ? 1 : 0.5)) > 1) {
        gun.re = 0;
        reload(1);
      }
      if (playing && !whale.on && !hint.toss && !memory.dash.tossed && foes.some((o) => o.x - r.x < 620)) {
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
        if (text && !whale.on) setTimeout(() => K.mode === "run" && S === at && K.say(text), 1500);
      }
      trick(dt, playing);
      if (playing) palStep(dt);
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
        flyShot(s, dt);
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
            // 火の玉・ころがる玉は、たおした敵をつきぬける。はねる玉は、敵でもはねる。もどる玉は、止まらない
            if (s.bounce > 0 && o.hp <= 0) {
              s.bounce--;
              s.vy = -420;
            } else if (s.pow < 3 && !s.boom && !((s.hot || s.roll) && o.hp <= 0)) s.dead = 1;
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
        if (!s.dead && plays.hit(s)) s.dead = 1;
        else if (boss?.spot && guarded() && !s.hit.has(boss) && Math.hypot(boss.spot.x - s.x, boss.spot.y - s.y) < SPOT_R + s.r + (s.big ? 10 : 2)) {
          s.hit.add(boss);
          s.dead = 1;
          crack(s.pow >= 3 ? 2 : s.pow < 1 ? 0.4 : 1, s.x, s.y);
        } else if (boss && boss.hp > 0 && !s.hit.has(boss) && Math.abs(boss.x - s.x) < boss.d.w + s.r && s.y > boss.y - boss.d.h && s.y < boss.y + 10) {
          s.hit.add(boss);
          s.dead = s.pow < 3;
          K.puff(s.x, s.y, 9, 200);
          K.snd.play("guard");
          // ボス戦では、ふきだしを出さない（ボスがかくれる）。やることは、上の手じゅんと、的の文字だけ
          if (boss.easy && !boss.fly)
            hitBoss(s.x, s.y); // 一度はずしたあとは、雪玉でも勝てる
          else if (!guarded()) daze(s.big ? 4 : s.pow >= 3 ? 3 : Math.min(1, s.pow));
        }
        if (s.t > s.life || s.y > ground(s.x) + (K.isHole(s.x) && (s.roll || s.bounce) ? 300 : 0)) {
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
            guarded() ? crack(2, b.x, b.y) : b.k === "mochi" ? hitBoss(b.x, b.y) : daze(4);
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
      const down1 = r.on && !gun.on; // いま着地した
      gun.on = r.on;
      if (playing)
        for (const o of K.near) {
          const d = o.x - r.x;
          if (o.t === "cp") {
            if (d < 20 && !o.on) {
              o.on = 1;
              o.at = K.clock;
              flag = Math.max(flag, o.n);
              reload(6);
              if (r.hp < K.maxHp()) {
                r.hp++;
                K.hearts();
              }
              if (!whale.on) K.pop(W.flag, o.x, o.y - 130, 1);
              K.burst(o.x, o.y - 100, "#d8f55e", 18);
              K.snd.play("item");
              if (!whale.on && !hint.flag && !q8().seen.flag) {
                hint.flag = q8().seen.flag = 1;
                setTimeout(() => K.mode === "run" && K.say(W.flagSay), 500);
              }
            }
          } else if (extra(o, d)) continue;
          else if (o.t === "seal" && !o.used && down1 && boss?.at && Math.abs(d) < 82) {
            o.used = 1;
            o.lit = K.clock;
            K.flash("#fff3c0", 0.7);
            K.cam.shake = 8;
            hitBoss(boss.x, boss.y - boss.d.h / 2);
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
            r.hp = Math.min(r.hp + 1, K.maxHp());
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
      if (playing) tripBook.tick(dt, shots, foes, kill, boss, won);
      if (boss) bossStep(dt);
      else if (S.boss && playing && !won && r.x > arena + 200) meet();
      show.step(dt);
      plays.step(dt);
      foes = foes.filter((o) => !o.dead);
      shots = shots.filter((o) => !o.dead);
      bad = bad.filter((o) => !o.dead);
      gifts = gifts.filter((o) => !o.dead);
      // ボスとたたかっているあいだは、同じ場所をくり返す
      if (boss && !boss.at && !boss.fly && r.on === "g" && r.x > arena + 1200 + PERIOD) {
        shift(-PERIOD);
        for (const o of C.ob) if (o.x > arena && !won) for (const q of ["gone", "used", "passed", "solid", "done", "wait", "vy", "sq"]) delete o[q];
      }
    },
    draw() {
      tripBook.draw();
      for (const o of gifts) orb(o);
      palDraw();
      aura();
      lightDraw();
      show.drawDown();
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
      if (K.r.fly && S.kite) kite();
      for (const s of shots) s.hot ? fireball(s) : ball(s);
      for (const b of bad) paintBad(b);
      plays.draw();
      show.drawFx();
      whale.front();
    },
    // 遠くの景色。切りかわる所では、2つの景色を重ねる
    far(sky) {
      const { a, b, t } = mix();
      const has = (i) => {
        const k = S.scenes[i].bg;
        return !!k && (!!IMG[k] || k === "qHall");
      };
      const [A, B] = [has(a), has(b)];
      if ((!A && t < 1) || (!B && t > 0)) sky();
      if (A) quest.scenery(a, B ? 1 : 1 - t);
      if (S.scenes[a].lit && plays.lit > 0) quest.scenery(a, plays.lit, 1); // 灯りが、もどる
      if (B && t > 0 && b !== a) quest.scenery(b, t);
      g.globalAlpha = 1;
      tripBook.weather();
    },
    // 昼・夕方・夜の色と、木の多さ。くぐる物の中では、すこしずつ変える
    get tod() {
      const { a, b, t } = mix(1);
      return lerp(S.scenes[a].tod, S.scenes[b].tod, t);
    },
    get trees() {
      const { a, b, t } = mix(1);
      return lerp(S.scenes[a].bare ? 0 : 1, S.scenes[b].bare ? 0 : 1, t);
    },
    wall: paintWalls,
    scenery(i, alpha, lit) {
      const c = S.scenes[i];
      const im = IMG[lit ? c.lit : c.bg] || (c.bg === "qHall" && hall());
      if (alpha < 0.005) return;
      g.globalAlpha = alpha;
      const { VW, VH, HY } = K.size;
      // tile＝左右をうらがえしながら並べて、絵を上のほうまで見せる
      const k = c.tile ? (HY * 1.32) / (im.height * c.ridge) : Math.max((HY * 1.03) / (im.height * c.ridge), (VW * (c.near ? 1.04 : 1.14)) / im.width);
      const pan = clamp((K.r.x - from(i)) / (until(i) - from(i) || 1), 0, 1);
      g.fillStyle = "#0b1836";
      g.fillRect(0, 0, VW, VH);
      g.save();
      if (c.flip) {
        // 同じ絵を、左右反対で使う
        g.translate(VW, 0);
        g.scale(-1, 1);
      }
      const top = HY - im.height * k * c.ridge;
      const w = im.width * k;
      if (c.tile) {
        const off = pan * VW * 0.6;
        for (let j = 0; j * w - off < VW; j++) {
          if ((j + 1) * w - off < 0) continue;
          g.save();
          g.translate(j * w - off + (j % 2 ? w : 0), 0);
          if (j % 2) g.scale(-1, 1);
          g.drawImage(im, 0, top, w + 0.6, im.height * k);
          g.restore();
        }
      } else g.drawImage(im, -(w - VW) * (c.flip ? 1 - pan : pan), top, w, im.height * k);
      g.restore();
      const low = HY + im.height * k * (1 - c.ridge); // 絵の下が足りない所は、いちばん下の色をのばす
      if (low < VH) g.drawImage(footOf(im), 0, 0, 12, 1, 0, low - 1, VW, VH - low + 1);
      if (c.tint) {
        g.fillStyle = c.tint;
        g.fillRect(0, 0, VW, VH);
      }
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
    },
    hud() {
      tripBook.hud(boss, trip, won);
      const set = (k, v, f) => {
        if (shown[k] !== v) f((shown[k] = v));
      };
      set(
        "boss",
        boss && !won ? Math.ceil((S.classic ? clamp(boss.hp / boss.d.hp, 0, 1) || 0 : boss.hp > 0 ? (1 + boss.guard) / (1 + guardOf(1)) : 0) * 100) : -1,
        (v) => {
          $("qBoss").hidden = v < 0;
          if (v >= 0) $("qBossBar").style.transform = `scaleX(${v / 100})`;
        },
      );
      set("aim", (!!boss?.spot && aimed()) || !!(boss?.easy && boss.hp > 0), (v) => $("qThrow").classList.toggle("now", v));
      set("leap", nowT > 0, (v) => $("qJump").classList.toggle("now", v));
      if (!boss || won) $("qStep").hidden = true;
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
      if (trip) return false; // 移動中は、どこを押しても同じ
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
      $("sdSay").hidden = $("sdCall").hidden = $("sdZone").hidden = true;
      hudOn(false);
      const t = K.st.time;
      const d = q8();
      const no = S.no;
      let wear = null;
      if (goal) {
        const before = d.clear;
        if (!S.classic) d.clear = Math.max(d.clear, no + 1);
        d.star[no] = (d.star[no] || 0) | 1 | (K.st.hits || fromBoss ? 0 : 4);
        if (!fromBoss) d.best[no] = Math.min(d.best[no] || 9999, +t.toFixed(1));
        wear = K.WEAR.find((w) => w.stage > before && w.stage <= d.clear && w.need > (memory.dash.done || 0));
        persist();
      }
      const resultBanner = tripBook.finish(goal);
      const prize = goal && !S.classic ? window.newGift?.("quest" + (no + 1)) : null;
      window.giftDot?.();
      const last = !S.classic && no + 1 >= STAGES.length;
      const end = S.classic && no - 99 >= CLASSIC.length; // 前のステージの、いちばん最後
      const here = !goal && (boss || flag >= 0);
      const star = d.star[no] || 0;
      ui.hidden = false;
      ui.className = "q-end" + (goal ? "" : " lose");
      ui.innerHTML =
        `<div class="q-card ${goal ? "win" : ""}">${resultBanner}<div class="q-head"><img src="${BASE}quest/pic-${goal ? "clear" : "rest"}.webp" alt=""><h2>${goal ? W.clear : W.lose}</h2></div>` +
        (goal
          ? `<p class="q-say">${S.after.replace(/\n/g, "<br>")}</p><ul class="q-star">${[
              [1, W.clear],
              [2, W.koke],
              [4, W.noHit],
            ]
              .filter(([b]) => b !== 2 || !S.classic)
              .map(([b, l]) => `<li class="${star & b ? "on" : ""}">${icon({ 1: "check", 2: "kokeshi", 4: "heart" }[b])}<span>${l}</span></li>`)
              .join(
                "",
              )}</ul><dl><div><dt>${W.time}</dt><dd>${t.toFixed(1)} s</dd></div><div><dt>${W.beat}</dt><dd>${beat}</dd></div>${S.classic ? "" : `<div><dt>${W.star}</dt><dd>${K.st.stars}<small> / ${K.C.ob.filter((o) => o.t === "star").length}</small></dd></div>`}</dl>` +
            (wear ? `<p class="q-wear"><i style="background-image:url(${BASE}game/riders-${wear.id}.webp)"></i>${W.wear.replace("@", T(wear.name))}</p>` : "") +
            (prize
              ? `<button class="q-gift" data-action="gift" data-key="quest${no + 1}"><i style="background-image:url(${prize.src})"></i><span>${T("ごほうびの壁紙をもらう")}<small>${prize.name}</small></span></button>`
              : "")
          : "") +
        `<div class="q-btn">` +
        (goal
          ? last
            ? `<button class="big lime" data-q="ending" data-i="0">${W.end}</button>`
            : end
              ? ""
              : `<button class="big lime" data-q="play" data-n="${no + 1}">${W.next}</button>`
          : `<button class="big lime" data-q="${here ? "here" : "again"}">${here ? (boss ? W.boss : W.here) : W.again}</button>` +
            (here ? `<button class="choice" data-q="again">${W.first}</button>` : "")) +
        (goal && last ? "" : `<button class="choice" data-q="map">${W.map}</button>`) +
        (goal && !S.classic ? `<button class="choice" data-q="again">${W.again}</button>` : "") +
        `</div></div>`;
      fromBoss = false;
      if (goal && !S.classic) no === 6 ? (still(6), still("6b")) : no === 7 ? (still(7), still("7b")) : still(no);
    },
    leave() {
      job = null;
      dlg = null;
      tripBook.clear();
      ui.style.backgroundImage = "";
      hudOn(false);
      CONF.gravity = 1500;
      gun && (gun.hold = 0);
    },
  };

  /* ── ボスの場所の地形 ──
     同じ地形を3つならべて、くり返す。1つの中に「攻撃をよける所」と「技をきめる所」がある。cue で、技をきめる所を教える */
  const FIN = [
    { say: L("山から、大ジャンプ！", "One last mega jump!", "從山上大跳躍！"), go: ({ Q }) => Q.mega(1180) },
    {
      say: L("トロッコで、外へ！", "Ride the cart out!", "坐礦車衝出去！"),
      go({ Q, k }) {
        Q.cart([
          [0.7, 0.4],
          [0.6, 0.85],
          [0.6, -0.35],
          [0.7, 0.6],
          [0.9, 0.2],
        ]);
        k.zone(S.out);
      },
    },
    {
      say: L("大砲で、お城の外へ！", "Out of the castle by cannon!", "用大砲飛出城堡！"),
      go({ Q, k }) {
        Q.cannon();
        k.zone(S.out);
      },
    },
    { say: L("迷子が、送ってくれるって。", "The lost spirits will see us off.", "迷途小鬼說要送我們。"), go: ({ Q }) => Q.kids(5) },
    { say: L("虹の吹き流しで、街を出るよ。", "Ride the rainbow out of town.", "沿著彩虹彩帶離開城市。"), go: ({ Q }) => Q.rainbow() },
    { say: L("最後の花火、いくよ！", "One last firework!", "最後的煙火！"), go: ({ Q }) => Q.launch(1380) },
  ];
  let fin = 0; // しめくくりの始まる場所
  const ARENA = {
    // 王さま：大ジャンプのあと、雪にうまる → 頭をふむ
    king(k, s, cue) {
      k.run(s * 5.4, 0.2, 0.09, 3);
      const x = k.X();
      k.run(s * 4, 0.2);
      cue({ x, x2: x + s * 3.6 });
    },
    // 雪女：台から飛んで、回りながらぶつかる
    yuki(k, s, cue) {
      k.run(s * 5.2, 0.2);
      const x = k.X();
      k.run(s * 1.3, 0.2);
      k.deco.push({ t: "arrow", x: k.X() + s * 0.2, s: 0.9 });
      k.run(s * 0.85, 0.34);
      const x0 = k.X();
      k.run(210, -0.52);
      const lip = k.X();
      const y = k.at(lip);
      k.ob.push({ t: "lip", x: lip, x0, y, big: 0.8 });
      k.cliff(120);
      k.run(s * 1.2, 0.3);
      k.run(s * 0.9, 0.2);
      cue({ x, x2: lip + s * 1.1, lip, y });
    },
    // 伯爵：床の光るしるしに着地すると、カーテンが開いて、朝の光がさす
    count(k, s, cue) {
      k.run(s * 5, 0.2);
      const x = k.X();
      k.run(s * 5, 0.2);
      for (const u of [1.7, 3]) k.ob.push({ t: "seal", x: x + s * u, y: k.at(x + s * u) });
      cue({ x, x2: x + s * 3.9, seals: [x + s * 1.7, x + s * 3] });
    },
    // 大男：うしろから追いかけてくる → 全部とびこえると、つまずく
    patch(k, s, cue) {
      k.run(s * 4.6, 0.2);
      const x = k.X();
      k.run(s * 7.8, 0.2, 0.06, 3);
      const list = [2.4, 4.7];
      list.forEach((u, i) => {
        const q = x + s * u;
        k.add(["rock1", "log"][i], q);
        for (const d of [-0.2, 0, 0.2]) k.star(q + s * d, 128 - Math.abs(d) * 80);
      });
      cue({ x, x2: x + s * 7.2, trip: x + s * 4.7 });
    },
    // AI：上のレールを最後まですべると、線が切れる
    ai(k, s, cue) {
      k.run(s * 5, 0.2);
      const x = k.X();
      k.run(s * 5.8, 0.2);
      const line = (u, l, h, cable) => {
        const x1 = x + s * u;
        const y = k.at(x1) - h;
        const o = { t: "rail", x: x1, x2: x1 + s * l, y, k: 0.2, cable };
        k.ob.push(o);
        for (let i = 1; i * 66 < s * l; i++) k.star(x1 + i * 66, h + 44);
        return o;
      };
      line(1.3, 1.2, 58);
      cue({ x, x2: x + s * 4.4, rail: line(2.72, 1.33, 94, 1) });
    },
    // 雷さま：雲の階段をのぼって、太鼓にさわる
    thunder(k, s, cue) {
      k.run(s * 5.2, 0.2);
      const x = k.X();
      k.run(s * 5.6, 0.2);
      const list = [
        [1.35, 0.95, 96],
        [2.5, 0.85, 200],
        [3.55, 0.9, 300],
      ];
      list.forEach(([u, l, h], n) => {
        const x1 = x + s * u;
        const y = k.at(x1) - h;
        k.ob.push({ t: "deck", deck: 1, kind: "cloud", x: x1, x2: x1 + s * l, y, k: 0.2, n });
        for (const q of [0.3, 0.7]) k.star(x1 + s * l * q, h + 46);
      });
      cue({ x, x2: x + s * 4.9, top: x + s * 4.45 });
    },
    // 月の王さま：クレーターの中で、おもちをふんで返す
    moon(k, s) {
      k.run(s * 11, 0.2, 0.2, 4);
    },
  };
  /* 技をきめる場面で、ボスがどこにいるか。戻り値＝[ばしょ x, 地面からの高さ]。q＝その場面の記録（t は秒） */
  const CUE = {
    king(b, c, q) {
      const { r } = K;
      if (!q.go) {
        q.go = 1;
        b.hop = 0.001;
      }
      if (q.t > 0.45 && !q.land) {
        q.land = 1;
        K.puff(b.x, ground(b.x), 40, 460);
        K.cam.shake = 14;
        K.snd.play("boom");
      }
      if (!q.land) return [r.x + q.ax, 0];
      q.x ??= b.x + V() * 0.7; // すべって、少し先で止まる
      // うまっているのは、少しの間だけ
      if (!S.classic && q.t > 3.3) {
        b.sink = Math.max(0, b.sink - 6);
        b.mark = null;
        return [b.x + V() * 0.03, 0];
      }
      b.sink = Math.min(108, (b.sink || 0) + 4);
      b.stun = 0.2;
      b.mark = [b.x, b.y - b.d.h - 34];
      if (!K.r.on && r.vy > 30 && Math.abs(b.x - r.x) < b.d.w + 34 && r.y > b.y - b.d.h - 14 && r.y < b.y - b.d.h + 78) {
        bounce();
        hitBoss(r.x, r.y);
      }
      return [b.x + (q.x - b.x) * 0.03, 0];
    },
    yuki(b, c, q) {
      const { r } = K;
      // 台から飛んだ人の、通り道の真ん中で待つ
      const T0 = 0.42;
      const vy = V() * 0.45 + 190 + 72;
      const x = c.lip + V() * 0.88 * T0;
      const y = c.y - vy * T0 + 0.5 * CONF.gravity * T0 * T0 + 58;
      const at = Math.min(r.x + q.ax, x);
      b.mark = [b.x, b.y - b.d.h - 34];
      if (!r.on && Math.abs(b.x - r.x) < b.d.w + 44 && r.y > b.y - b.d.h - 30 && r.y - 90 < b.y) {
        r.vy = Math.min(r.vy, -260);
        hitBoss(r.x + 30, r.y - 50);
      }
      const w = clamp((r.x - c.x) / (c.lip - c.x), 0, 1);
      return [at, lerp(b.d.high, ground(at) - y, w * w)];
    },
    count(b, c, q) {
      const next = c.seals.find((x) => x > K.r.x - 30);
      b.mark = next ? [next, ground(next) - 74] : null;
      return [K.r.x + q.ax * 0.72, 150 + Math.sin(b.t * 2.4) * 16];
    },
    patch(b, c, q) {
      const { r } = K;
      q.hits ??= K.st.hits;
      const near = K.size.tall ? -178 : -205;
      if (q.t < 0.9) return [r.x + lerp(q.ax, near, q.t / 0.9), Math.sin((q.t / 0.9) * Math.PI) * 250]; // 頭の上をこえて、うしろへ
      if (!q.back) {
        q.back = 1;
        K.puff(b.x, ground(b.x), 26, 330);
        K.cam.shake = 9;
        K.snd.play("stomp");
      }
      // 走って追いかけてくる。物は、とびこえる
      const gap = near + Math.sin(q.t * 2.2) * 16 + (K.st.hits > q.hits ? 34 : 0);
      if (b.x > c.trip - 40 && !q.end) {
        q.end = 1;
        if (K.st.hits === q.hits) {
          K.smash({ t: "rock1", x: b.x, y: ground(b.x) }, "");
          hitBoss(b.x, b.y - 60);
        }
      }
      const up = K.near.some((o) => /rock|log/.test(o.t) && Math.abs(o.x - b.x) < 90 && o.x < c.trip - 60);
      q.h = lerp(q.h || 0, up ? 86 : Math.abs(Math.sin(q.t * 9)) * 16, 0.12);
      if (q.end) return [b.x + V() * 0.02, 0];
      return [r.x + gap, q.h];
    },
    ai(b, c, q) {
      const { r } = K;
      const o = c.rail;
      b.cable = o;
      b.mark = r.x < o.x + 40 ? [o.x + 50, o.y - 40] : [o.x2 - 20, o.y + (o.x2 - o.x) * o.k - 40];
      if (r.on === "r" && r.rail === o && r.x > o.x2 - 60) {
        for (let i = 0; i < 5; i++) K.burst(lerp(o.x2, b.x, i / 4), lerp(o.y, b.y - 100, i / 4), "#8ff3ff", 8);
        K.flash("#8ff3ff", 0.5);
        hitBoss(b.x, b.y - 100);
      }
      return [r.x + q.ax, 20];
    },
    thunder(b, c, q) {
      const { r } = K;
      const at = Math.min(r.x + q.ax, c.top);
      b.glow = 0.2;
      b.mark = [b.x, b.y - b.d.h - 34];
      if (Math.abs(b.x - r.x) < b.d.w + 46 && r.y - 84 < b.y && r.y > b.y - b.d.h - 40) {
        if (!r.on) r.vy = Math.min(r.vy, -200);
        hitBoss(r.x + 30, r.y - 50);
      }
      return [at, 292 + Math.sin(b.t * 2) * 8];
    },
  };
  // ふんで、はね上がる
  function bounce() {
    const { r } = K;
    r.vy = -700;
    r.jumps = 1;
    r.dive = 0;
    r.crv = 6;
    K.snd.play("stomp");
  }

  /* ── ボス ── */
  function meet() {
    const d = BOSS[S.boss];
    boss = { d, x: K.r.x + 900, y: 0, h0: d.high, hp: S.classic ? d.hp : 1, t: 0, cd: 1.6, n: 0, todo: [], flash: 0, inT: 0, guard: guardOf(d.hp) };
    guardBar();
    foes = [];
    bad = [];
    $("qBossName").textContent = d.name;
    $("sdZone").hidden = $("sdSay").hidden = true;
    if (S.classic || !S.meet || quick || q8().seen["b" + S.no]) bossCut(d); // はじめて会ったときは、話したあとに
    K.r.inv = Math.max(K.r.inv, 2.1); // 大きい絵が出ている間は、あたらない
    K.snd.play("warn");
    K.buzz(120);
  }
  // 大きい絵を入れかえる。src だけかえると、読み終わるまで、前の絵が見えてしまう
  function fresh(box, src) {
    const i = new Image();
    i.alt = "";
    i.src = src;
    box.querySelector("img").replaceWith(i);
  }
  // ボスの登場：ななめの帯と、大きい絵
  function bossCut(d) {
    if (calm) return K.call(W.warn, "", "warn");
    const e = $("bossCut");
    fresh(e, `${BASE}quest/in-${S.boss}.webp`);
    e.querySelector("small").textContent = d.why || "BOSS";
    e.querySelector("b").textContent = d.name;
    e.querySelector("em").innerHTML = S.classic ? "" : `<i>${W.toIce}</i>▶<i>${d.how}</i>`;
    e.style.setProperty("--c", d.c);
    e.classList.remove("go");
    e.hidden = false;
    void e.offsetWidth;
    e.classList.add("go");
    clearTimeout(bossCut.t);
    bossCut.t = setTimeout(() => (e.hidden = true), 2500);
    K.r.inv = Math.max(K.r.inv, 2.7); // 大きい絵が出ている間は、あたらない
    if (boss) boss.cd = Math.max(boss.cd, 2.9);
  }
  // つぎの「技をきめる場面」の、少し手前まで進める（待ち時間をなくす）
  function toCue() {
    const { r } = K;
    const c = cues.find((q) => q.x > r.x + V() * 1.9);
    if (!c || boss.at || r.fly) return;
    let x = c.x - V() * 1.4;
    while (K.isHole(x) && x > r.x) x -= 40;
    if (x < r.x + 300) return;
    snap("fade", 0, 420);
    if (r.on === "r") r.on = r.rail = null;
    shift(x - r.x);
    K.gather();
  }
  // ボス戦の「いま、ジャンプ！」。氷がわれたあと、跳ぶとちょうどいい時だけ true
  function jumpNow() {
    const b = boss;
    const { r } = K;
    if (!b || S.classic || guarded() || b.easy || b.hp <= 0 || b.fly || b.win || K.mode !== "run" || !r.on) return false;
    const v = r.v;
    const ahead = (x, a, z) => x - r.x > v * a && x - r.x < v * z;
    if (S.boss === "moon") return bad.some((o) => o.k === "mochi" && o.rest && !o.back && ahead(o.x, 0.68, 1.04));
    const c = b.at;
    if (!c) return false;
    if (S.boss === "king") return b.sink > 40 && ahead(b.x, 0.2, 0.56);
    if (S.boss === "count") return c.seals.some((x) => ahead(x, 0.55, 0.9));
    if (S.boss === "patch") return K.near.some((o) => /^(rock1|log)$/.test(o.t) && !o.gone && ahead(o.x, 0.16, 0.48));
    if (S.boss === "ai") {
      if (r.on === "r") return r.rail !== c.rail && ahead(r.rail.x2, -0.02, 0.2);
      return K.near.some((o) => o.t === "rail" && ahead(o.x, 0.06, 0.38));
    }
    if (S.boss === "thunder") {
      if (r.on === "r") return ahead(r.rail.x2, -0.02, 0.22);
      return K.near.some((o) => o.t === "deck" && ahead(o.x, 0.02, 0.34));
    }
    return false;
  }
  let nowT = 0;
  // 技をはずしても、だいじょうぶ。あとは雪玉を当てれば、勝ち（氷のバリアは、もう出ない）
  function weaken(b) {
    b.easy = 1;
    reload(9);
    guardBar();
    K.call(W.easyHow, "", "gold");
  }
  function bossStep(dt) {
    const b = boss;
    if (b.off) return;
    const { r } = K;
    b.t += dt;
    if (b.skip > 0 && (b.skip -= dt) <= 0 && b.open > 0) toCue();
    nowT = jumpNow() ? 0.12 : Math.max(0, nowT - dt);
    if (nowT > 0 && r.on) K.ts = 0.55; // 跳ぶ時だけ、少しゆっくり
    for (const k of ["stun", "glow", "safe", "rest", "daze"]) if (b[k] > 0) b[k] -= dt;
    // 氷がわれてから、しばらくきめられないときも、雪玉で勝てるようにする（月の王さまは、場面の区切りがない）
    if (!S.classic && b.open > 0 && !b.at && !b.easy && b.hp > 0 && (b.openT = (b.openT || 0) + dt) > 10) weaken(b);
    // ボスの前の会話（はじめて会ったときだけ）
    if (b.inT >= 1 && !b.met) {
      b.met = 1;
      if (S.meet && !quick && !q8().seen["b" + S.no]) return void chat();
    }
    b.flash = Math.max(0, b.flash - dt * 6);
    if (b.hp <= 0) {
      // たおれる
      b.sink = 0;
      b.x += V() * 0.5 * dt;
      b.vy = (b.vy ?? -420) + 900 * dt;
      b.y += b.vy * dt;
      b.rot = (b.rot || 0) + dt * 4;
      return winStep(dt);
    }
    if (b.fly) {
      // 技がきまって、ふきとんでいる
      b.fly += dt;
      b.sink = 0;
      b.x += (V() + 620) * dt;
      b.y = ground(b.x) - 60 - Math.sin(Math.min(1, b.fly / 1.1) * Math.PI) * 240;
      b.rot = b.fly * 9;
      if (b.fly > 1.1) Object.assign(b, { fly: 0, rot: 0, swoop: 0, hop: 0, inT: 0, at: null, h0: b.d.high, cd: 0.8, n: b.n, back: 0 });
      return;
    }
    b.inT = Math.min(1, b.inT + dt / 1.2);
    const { VW } = K.size;
    let ahead = lerp(VW * 1.1, K.size.tall ? VW * 0.6 : Math.min(540, VW * 0.52), 1 - (1 - b.inT) ** 3);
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
    if (b.hp < 2 && !b.gift) {
      b.gift = 1;
      gifts.push({ k: r.hp < K.maxHp() ? "heart" : "three", x: r.x + VW * 0.5, y: ground(r.x) - 160, t: 0 });
    }
    // 技をきめる場面
    const c =
      K.mode === "run" &&
      b.met &&
      (b.inT >= 1 || b.at) &&
      (S.classic || b.open > 0) &&
      cues.find((q) => r.x > q.x && r.x < (S.classic || b.at ? q.x2 : q.x + V() * 0.5)); // とちゅうからは、始めない
    if (c && !b.at && !b.swoop && !b.win) {
      b.at = c;
      b.q = { t: 0, ax: b.x - r.x };
      b.todo = [];
      b.hop = 0;
      if (!shown.cue || b.lost) K.call(b.d.cue, "", "gold");
      if (!shown.cue && S.classic) setTimeout(() => K.mode === "run" && boss === b && K.say(b.d.tip), 500);
      shown.cue = 1;
    } else if (!c) {
      if (b.at) {
        // きめられなかった。また前にもどる
        const back = b.x < r.x + 100;
        Object.assign(b, { at: null, mark: null, cable: null, sink: 0, stun: 0, glow: 0, inT: back ? 0 : 0.55, cd: 1 });
        if (!b.win) {
          b.lost = 1;
          if (!S.classic) {
            weaken(b);
          } else K.say(b.d.tip);
        }
      }
      b.win = 0;
    }
    if (b.at) {
      b.q.t += dt;
      const [x, up] = CUE[S.boss](b, b.at, b.q);
      if (b.fly || b.hp <= 0) return;
      b.x = x;
      b.h0 += (up + (b.hop ? h - b.d.high : 0) - b.h0) * Math.min(1, dt * 14);
      b.y = ground(b.x) - b.h0 + (b.sink || 0);
      return;
    }
    b.x = r.x + ahead + (b.daze > 0 ? Math.sin(b.t * 40) * 5 : 0);
    b.h0 += (h - b.h0) * Math.min(1, dt * 14);
    b.y = ground(b.x) - b.h0;
    if (K.mode !== "run") return;
    if (guarded() && b.met && b.inT >= 1) spotStep(b, dt);
    for (const o of b.todo) o[0] -= dt;
    const now = b.todo.filter((o) => o[0] <= 0);
    b.todo = b.todo.filter((o) => o[0] > 0);
    now.forEach((o) => o[1]());
    // 技をきめる場面の少し前からは、攻撃しない
    const soon = (S.classic || b.open > 0) && cues.some((q) => q.x > r.x && q.x - r.x < V() * 1.5);
    if ((b.cd -= dt) <= 0 && b.inT >= 1 && b.met && !soon) {
      const set = S.classic ? (b.hp < b.d.hp ? [...b.d.set, b.d.more] : b.d.set) : b.d.set;
      b.cd = ATTACK[set[b.n++ % set.length]](b) * (S.classic ? [1, 0.8, 0.9, 1][b.hp] : 1.45) * (S.pace || 1); // 弱ってくると、少し早くなる
    }
    const tall = b.swoop > 0.6 ? 104 : b.d.h; // つっこんでくる間は、横になって飛ぶ
    if (Math.abs(b.x - r.x) < b.d.w + 24 && r.y > b.y - tall - 6 && r.y - 80 < b.y) {
      if (b.swoop && !r.on && r.vy > 20 && r.y < b.y - tall * 0.4) {
        // 低く飛んできたところを、ふむ
        bounce();
        b.swoop = b.inT = 0;
        guarded() ? crack(1, r.x, r.y) : hitBoss(r.x, r.y);
      } else if (Math.abs(b.x - r.x) < b.d.w + 10) harm();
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
    gifts = [];
    // ここから先は、何にもぶつからない。勝った場面（winStep）を、ゆっくり見せる
    for (const o of K.C.ob) if (o.x > arena && !(fin && o.x > fin - 40) && !["star", "token", "deck", "rail", "gap"].includes(o.t)) o.gone = 1;
    boss.out = 0;
  }
  /* ── ボスに勝ったあと ── たおした！ → 灯りのかけらが出てくる → やつもりんが受けとる → ゴールの手前へ
     時間は、ゲームの中の秒（一時停止で止まる） */
  const WIN = {
    call: L("ボスに勝った！", "Boss beaten!", "打贏頭目了！"),
    light: L("「8」の灯りのかけら", "A piece of the “8” light", "「8」之燈的碎片"),
    say: [
      L("……よし。とり返した。", "…Good. Got it back.", "……好。拿回來了。"),
      L("……これ、店のだから。", "…This belongs to the shop.", "……這是店裡的。"),
      L("……ん。あったかい。", "…Mm. It's warm.", "……嗯。好溫暖。"),
    ],
  };
  function winStep(dt) {
    const b = boss;
    const { r } = K;
    const was = b.out;
    b.out += dt;
    const at = (t) => was < t && b.out >= t;
    r.inv = Math.max(r.inv, 2);
    if (at(0.35)) K.call(WIN.call, b.d.name || "", "gold");
    if (at(1.5)) {
      b.light = { x: r.x + K.size.VW * (K.size.tall ? 0.34 : 0.42), y: r.y - 210, t: 0 };
      b.light.dx = b.light.x - r.x;
      K.burst(b.light.x, b.light.y, "#ffe27a", 26);
      K.snd.play("star", 6);
    }
    const o = b.light;
    if (o) {
      o.t += dt;
      const u = clamp((o.t - 0.5) / 1.1, 0, 1);
      const e = u * u * (3 - 2 * u);
      o.x = r.x + lerp(o.dx, -14, e);
      o.y = lerp(r.y - 210 - Math.sin(o.t * 3) * 8, r.y - 156, e) - Math.sin(u * Math.PI) * 46;
      if (Math.random() < dt * 24) {
        const q = rnd(0, 6.28); // 「8」の字に重ならないように、まわりから出す
        K.burst(o.x + Math.cos(q) * 52, o.y + Math.sin(q) * 52, "#fff3b0", 1);
      }
    }
    if (at(3.15)) {
      b.joy = 1;
      K.call(WIN.light, S.classic ? "" : `${S.no + 1} / 8`, "gold");
      K.burst(r.x - 14, r.y - 156, "#ffe27a", 34);
      K.flash("#fff3b0", 0.35);
      K.snd.play("item");
    }
    if (at(4.2)) K.say(WIN.say[S.no % 3]);
    if (at(5.6)) {
      snap("fade", 0, 900);
      boss = null;
      if (S.home) {
        ride("leap", S.home);
        K.call(W.leap, "", "gold");
        K.snd.play("boom");
      } else if (fin) {
        shift(fin - V() * 1.2 - r.x);
        K.gather();
        K.call(FIN[S.no].say, "", "gold");
        K.snd.play("item");
      } else shift(K.C.goal - 1700 - r.x);
    }
  }
  // 灯りのかけら（世界の座標）
  function lightDraw() {
    const o = boss?.light;
    if (!o) return;
    const k = clamp(o.t * 3, 0, 1) * (boss.joy ? 1.15 : 1);
    K.glow(o.x, o.y, 150 * k, "255,222,110", 0.75);
    g.save();
    g.translate(o.x, o.y);
    g.scale(k, k);
    g.globalAlpha = 0.5;
    g.fillStyle = "#fff3b0";
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + o.t * 0.5;
      const l = 74 + Math.sin(o.t * 4 + i * 2) * 12;
      g.beginPath();
      g.moveTo(Math.cos(a - 0.09) * 26, Math.sin(a - 0.09) * 26);
      g.lineTo(Math.cos(a) * l, Math.sin(a) * l);
      g.lineTo(Math.cos(a + 0.09) * 26, Math.sin(a + 0.09) * 26);
      g.fill();
    }
    g.globalAlpha = 1;
    g.rotate(Math.sin(o.t * 2.2) * 0.12);
    g.beginPath();
    for (const [x, y] of [
      [-4, -38],
      [22, -24],
      [30, 6],
      [12, 34],
      [-16, 32],
      [-30, 8],
      [-24, -20],
    ])
      g.lineTo(x, y);
    g.closePath();
    g.lineJoin = "round";
    g.strokeStyle = INK;
    g.lineWidth = 8;
    g.stroke();
    g.fillStyle = "#ffd84a";
    g.fill();
    g.fillStyle = "#fff6c4";
    g.beginPath();
    g.moveTo(-4, -34);
    g.lineTo(18, -21);
    g.lineTo(-6, -12);
    g.lineTo(-21, -18);
    g.fill();
    g.fillStyle = INK;
    g.font = "900 38px 'Kanit Snow', Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("8", 0, 6);
    g.textBaseline = "alphabetic";
    g.restore();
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
  const ART = { chaser: "game/snow-chaser", qThrow: "quest/throw", qSuit: "game/riders-space", qPal: "quest/pal" };
  for (const k of ["Lime", "Teal", "Cabin"]) ART["g" + k] = "gondola-" + k.toLowerCase();
  for (const k of [
    "Part1",
    "Part2",
    "Part3",
    "Part4",
    "Alpine",
    "Firefly",
    "Circuit",
    "Festival",
    "Bridge",
    "Hall",
    "Home",
    "Worm",
    "Edo",
    "Town",
    "Ghost",
    "Forest",
    "Cave",
    "Castle",
    "Sky",
    "City",
    "Space",
  ])
    ART["q" + k] = "quest/" + k.toLowerCase();
  Object.assign(ART, show.art, plays.art);
  // ウェアごとの、投げる・必殺技の姿と、必殺技の大きい絵
  for (const { id } of [...K.WEAR, { id: "space" }]) ART["qThrow" + (id && "-" + id)] = "quest/throw" + (id && "-" + id);
  const suited = () => S.scenes.some((c) => c.bg === "qSpace"); // 宇宙服になるステージ
  const castArt = () => BASE + "quest/cutin" + (suited() ? "-space" : K.wear ? "-" + K.wear : "") + ".webp";
  // 敵の絵の中の位置 [左, 上, 幅, 高さ]
  const CUT = {
    qPal: [
      [0, 0, 369, 460],
      [377, 0, 403, 460],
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
    qPart3: [
      [0, 0, 87, 144],
      [93, 0, 143, 118],
      [242, 0, 135, 134],
      [0, 150, 120, 141],
      [126, 150, 135, 121],
      [267, 150, 131, 131],
    ],
    qPart4: [
      [0, 0, 171, 265],
      [177, 0, 279, 276],
      [462, 0, 299, 289],
      [0, 295, 177, 290],
      [183, 295, 324, 138],
      [513, 295, 256, 279],
    ],
    qPart2: [
      [0, 0, 158, 231],
      [164, 0, 228, 227],
      [398, 0, 244, 152],
      [0, 237, 194, 218],
      [200, 237, 241, 195],
      [447, 237, 190, 240],
    ],
  };
  // そのステージで使う絵だけを読む
  const loadArt = (S1 = S) => {
    const S = S1;
    if (S.boss) new Image().src = `${BASE}quest/in-${S.boss}.webp`; // 登場の大きい絵を、先に読んでおく
    const boss = S.boss && [BOSS[S.boss].art].flat()[0];
    return Promise.all(
      [
        "qThrow" + (K.wear && "-" + K.wear),
        ...show.needs(K.wear),
        ...plays.needs(S.classic ? -1 : S.no),
        "qBlock",
        "qPart1",
        "qPart2",
        "qPart3",
        "qPart4",
        S.no === 1 && "qToro",
        S.no === 1 && "qCart",
        ...(S.art || ["qFoe1", "qFoe2", "qFoe5"]),
        ...S.scenes.flatMap((c) => [c.bg, c.lit]),
        (S.intro === "time" || S.scenes.some((c) => c.portal)) && "qWorm",
        S.intro === "rocket" && "qEdo",
        S.intro === "rocket" && "qRocket2", // ワープの、うずの中
        S.scenes.some((c) => c.bg === "qSpace") && "qSuit",
        S.scenes.some((c) => c.bg === "qSpace") && "qThrow-space",
        S.pals && "qPal",
        boss,
      ]
        .filter((k, i, a) => k && ART[k] && !IMG[k] && a.indexOf(k) === i)
        .map(
          (k) =>
            new Promise((ok) => {
              setTimeout(ok, 10000); // 返事が来ないときは、待たずに始める（届いたら、その時から出る）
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
  function sprite(im, key, cell, h, flash, look = 0) {
    const [x, y, w0, h0] = CUT[key]?.[cell] || [0, 0, im.width, im.height];
    const k = h / h0;
    const put = show.MOB[key] ? () => show.mob(im, key, cell, h, look) : () => g.drawImage(im, x, y, w0, h0, (-w0 * k) / 2, -h, w0 * k, h);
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
    im ? sprite(im, ...o.d.art, o.d.h * (o.d.size || 1.18), o.flash, show.look(o)) : o.kind === "daruma" ? daruma(o) : blob(o.d.w, o.d.h, o.d.c, o.flash);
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
  /* お城の中の大広間。絵（quest/hall.webp）が届くまでの、つなぎ */
  let hallC;
  function hall() {
    if (hallC) return hallC;
    const c = (hallC = document.createElement("canvas"));
    c.width = 2700;
    c.height = 1000;
    const n = c.getContext("2d");
    const F = 650; // 床の線
    const fill = (a, b, y0, y1) => {
      const l = n.createLinearGradient(0, y0, 0, y1);
      l.addColorStop(0, a);
      l.addColorStop(1, b);
      return l;
    };
    n.fillStyle = fill("#141a45", "#4a68b0", 0, F);
    n.fillRect(0, 0, 2700, F);
    n.fillStyle = fill("#86a9dc", "#2f4688", F, 1000);
    n.fillRect(0, F, 2700, 350);
    // 氷のレンガ
    n.strokeStyle = "rgba(190,220,255,.10)";
    n.lineWidth = 3;
    for (let y = 40, i = 0; y < F; y += 48, i++) {
      n.beginPath();
      n.moveTo(0, y);
      n.lineTo(2700, y);
      for (let x = (i % 2) * 60; x < 2700; x += 120) (n.moveTo(x, y), n.lineTo(x, y + 48));
      n.stroke();
    }
    // 窓：外は、夜の雪
    const arch = (x, w, y, h) => {
      n.beginPath();
      n.moveTo(x - w / 2, y + h);
      n.lineTo(x - w / 2, y + w * 0.5);
      n.quadraticCurveTo(x - w / 2, y, x, y - w * 0.34);
      n.quadraticCurveTo(x + w / 2, y, x + w / 2, y + w * 0.5);
      n.lineTo(x + w / 2, y + h);
      n.closePath();
    };
    for (let i = 0; i < 9; i++) {
      const x = 150 + i * 300;
      n.fillStyle = "#c3dcf8";
      arch(x, 156, 196, 330);
      n.fill();
      n.fillStyle = fill("#0c1238", "#3c5aa6", 160, 520);
      arch(x, 128, 206, 306);
      n.fill();
      n.save();
      n.clip();
      if (i % 4 === 2) {
        n.fillStyle = "#fff3c9";
        n.beginPath();
        n.arc(x + 14, 256, 34, 0, 7);
        n.fill();
      }
      n.fillStyle = "#ffffff";
      for (let j = 0; j < 26; j++) {
        n.globalAlpha = 0.5 + (j % 5) * 0.1;
        n.beginPath();
        n.arc(x - 62 + ((j * 47 + i * 31) % 124), 180 + ((j * 83) % 330), 1.6 + (j % 3), 0, 7);
        n.fill();
      }
      n.globalAlpha = 1;
      n.fillStyle = "#dcecff";
      n.fillRect(x - 64, 486, 128, 30);
      n.restore();
      n.strokeStyle = "#9fc3ee";
      n.lineWidth = 7;
      n.beginPath();
      n.moveTo(x, 166);
      n.lineTo(x, 512);
      n.moveTo(x - 64, 330);
      n.lineTo(x + 64, 330);
      n.stroke();
      // 窓の光が、床にのびる
      n.fillStyle = "rgba(220,238,255,.16)";
      n.beginPath();
      n.moveTo(x - 60, F);
      n.lineTo(x + 60, F);
      n.lineTo(x + 150, 820);
      n.lineTo(x - 40, 820);
      n.fill();
    }
    // 柱と、赤い幕
    for (let i = 0; i < 10; i++) {
      const x = i * 300;
      const l = n.createLinearGradient(x - 40, 0, x + 40, 0);
      l.addColorStop(0, "#7fb0e6");
      l.addColorStop(0.35, "#eef8ff");
      l.addColorStop(1, "#4d78bd");
      n.fillStyle = l;
      n.fillRect(x - 34, 60, 68, F - 60);
      n.fillRect(x - 50, 60, 100, 34);
      n.fillRect(x - 52, F - 40, 104, 40);
      n.fillStyle = "#b02a50";
      for (const d of [-1, 1]) {
        n.beginPath();
        n.moveTo(x + d * 34, 96);
        n.quadraticCurveTo(x + d * 92, 230, x + d * 48, 470);
        n.lineTo(x + d * 34, 480);
        n.fill();
      }
      n.fillStyle = "#ffd86a";
      for (const d of [-1, 1]) n.fillRect(x + d * 42 - 9, 372, 18, 9);
    }
    // 天井のアーチと、シャンデリア
    n.fillStyle = "#0f1538";
    for (let i = 0; i < 9; i++) {
      const x = 150 + i * 300;
      n.beginPath();
      n.moveTo(x - 150, 0);
      n.lineTo(x + 150, 0);
      n.lineTo(x + 150, 70);
      n.quadraticCurveTo(x, 40, x - 150, 70);
      n.fill();
    }
    for (const x of [450, 1050, 1650, 2250]) {
      const q = n.createRadialGradient(x, 150, 0, x, 150, 210);
      q.addColorStop(0, "rgba(190,235,255,.6)");
      q.addColorStop(1, "rgba(190,235,255,0)");
      n.fillStyle = q;
      n.fillRect(x - 210, 0, 420, 370);
      n.strokeStyle = "#dff2ff";
      n.lineWidth = 6;
      n.beginPath();
      n.moveTo(x, 0);
      n.lineTo(x, 120);
      n.moveTo(x - 86, 130);
      n.quadraticCurveTo(x, 200, x + 86, 130);
      n.stroke();
      n.fillStyle = "#f4fcff";
      for (let i = -2; i <= 2; i++) {
        n.beginPath();
        n.moveTo(x + i * 42 - 9, 146 + (2 - Math.abs(i)) * 13);
        n.lineTo(x + i * 42 + 9, 146 + (2 - Math.abs(i)) * 13);
        n.lineTo(x + i * 42, 192 + (2 - Math.abs(i)) * 16);
        n.fill();
      }
    }
    // 遠くなので、すこし青くかすませる
    n.fillStyle = "rgba(70,100,180,.20)";
    n.fillRect(0, 0, 2700, F);
    return c;
  }
  // やつもりんの頭の上の、大きい合図
  function nowSign(text) {
    const { r } = K;
    const k = 1 + Math.sin(performance.now() / 90) * 0.05;
    g.save();
    g.translate(r.x + 46, r.y - 138);
    g.scale(k, k);
    g.font = "900 27px 'Zen Kaku Gothic New', sans-serif";
    g.textAlign = "center";
    const w = g.measureText(text).width + 34;
    g.lineJoin = "round";
    g.fillStyle = "#ffe14a";
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(-w / 2, -32, w, 46, 14);
    g.moveTo(-26, 14);
    g.lineTo(-34, 30);
    g.lineTo(-10, 14);
    g.stroke();
    g.fill();
    g.fillStyle = INK;
    g.fillText(text, 0, 1);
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
    if (b.sink > 1) {
      // 雪にうまっている：地面より下は、見えない
      g.beginPath();
      g.rect(b.x - 300, b.y - 700, 600, ground(b.x) + 4 - (b.y - 700));
      g.clip();
    }
    g.translate(b.x, b.y - b.d.h / 2);
    if (b.swoop > 0.6) g.translate(0, 44);
    g.rotate(
      b.swoop > 0.5 ? -1.15 * Math.min(1, (b.swoop - 0.5) * 6) : b.rot || Math.sin(b.t * (b.at && b.q.back ? 16 : 2)) * (b.at && b.q.back ? 0.07 : 0.03),
    );
    g.translate(b.flash > 0.3 ? 6 : 0, b.d.h / 2);
    if (b.at && b.q.back) g.scale(-1, 1); // 追いかけてくる向き
    IMG[k]
      ? sprite(
          IMG[k],
          k,
          cell,
          b.d.h * (b.d.size || 1.2),
          b.flash,
          show.bossLook(
            b,
            Object.keys(BOSS).find((k) => BOSS[k] === b.d),
            bad.length,
          ),
        )
      : blob(b.d.w, b.d.h, b.d.c, b.flash);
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
    if (b.sink > 1) {
      // まわりにもり上がった雪
      const y = ground(b.x);
      g.fillStyle = "#ffffff";
      g.strokeStyle = "#7fb2de";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(b.x - 130, y + 14);
      for (let i = 0; i < 5; i++) g.quadraticCurveTo(b.x - 104 + i * 52, y - 34 + (i % 2) * 8, b.x - 78 + i * 52, y + 4);
      g.lineTo(b.x + 130, y + 18);
      g.fill();
      g.stroke();
    }
    if (b.cable && !b.win) {
      // AIにつながっている線
      const o = b.cable;
      const [x0, y0] = [o.x2, o.y + (o.x2 - o.x) * o.k];
      for (const [w, c] of [
        [11, INK],
        [5, "#8ff3ff"],
      ]) {
        g.lineWidth = w;
        g.strokeStyle = c;
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo((x0 + b.x) / 2, Math.max(y0, b.y) + 40, b.x, b.y - b.d.h * 0.3);
        g.stroke();
      }
      K.glow(x0, y0, 60, "120,240,255", 0.6 + Math.sin(K.clock * 12) * 0.3);
    }
    paintIce(b);
    if (b.mark) arrow(b.mark[0], b.mark[1]);
    if (nowT > 0) nowSign(W.now);
    else if (b.easy && b.hp > 0 && !b.fly) nowSign(W.nowSnow);
    // 月：ふむおもちを、さす
    const rice = S.boss === "moon" && !guarded() && bad.find((o) => o.k === "mochi" && o.rest && !o.back && o.x > K.r.x - 20);
    if (rice) arrow(rice.x, rice.y - 56);
    paintSpot(b);
  }
  // 大だこ：上昇風の間、やつもりんを引っぱる
  function kite() {
    const { r } = K;
    const x = r.x + 62 + Math.sin(K.clock * 2) * 10;
    const y = r.y - 214 + Math.sin(K.clock * 3) * 8;
    g.lineCap = "round";
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(r.x + 14, r.y - 58);
    g.lineTo(x, y + 46);
    g.stroke();
    g.save();
    g.translate(x, y);
    g.rotate(0.16 + Math.sin(K.clock * 2.4) * 0.05);
    g.lineJoin = "round";
    g.lineWidth = 5;
    for (const q of [-30, 30]) {
      g.strokeStyle = "#ffffff";
      g.beginPath();
      g.moveTo(q, 62);
      g.quadraticCurveTo(q - 20, 96, q - 8 + Math.sin(K.clock * 6 + q) * 9, 132);
      g.stroke();
    }
    g.fillStyle = "#fff8e8";
    g.strokeStyle = INK;
    round(-54, -64, 108, 128, 6);
    g.fill();
    g.stroke();
    g.fillStyle = "#d8392f";
    g.fillRect(-51, -61, 102, 24);
    g.fillRect(-51, 37, 102, 24);
    g.fillStyle = INK;
    g.font = "900 66px sans-serif";
    g.textAlign = "center";
    g.fillText("8", 0, 24);
    g.restore();
  }
  // 「ここ！」の矢印
  function arrow(x, y0) {
    const y = y0 - 14 + Math.sin(K.clock * 9) * 9;
    K.glow(x, y, 70, "230,255,120", 0.5);
    g.lineJoin = "round";
    g.fillStyle = "#d8f55e";
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    for (const [u, w] of [
      [-11, -40],
      [11, -40],
      [11, -14],
      [27, -14],
      [0, 16],
      [-27, -14],
      [-11, -14],
    ])
      g.lineTo(x + u, y + w);
    g.closePath();
    g.stroke();
    g.fill();
  }
  function snowball(x, y, rad, rot = 0, tint = "#fff") {
    g.fillStyle = tint;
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
  // ウェアごとの、雪玉の見た目
  function ball(s) {
    if (s.home) {
      // 星：尾をひいて飛ぶ
      K.glow(s.x, s.y, s.r * 3.4, "255,226,122", 0.6);
      g.strokeStyle = "#ffe27a";
      g.lineCap = "round";
      const l = Math.hypot(s.vx, s.vy) || 1;
      for (const [k, a] of [
        [58, 0.35],
        [32, 0.7],
      ]) {
        g.globalAlpha = a;
        g.lineWidth = s.r * 0.7;
        g.beginPath();
        g.moveTo(s.x, s.y);
        g.lineTo(s.x - (s.vx / l) * k, s.y - (s.vy / l) * k);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = "#fff3b0";
      g.strokeStyle = "#c98a00";
      g.lineWidth = 3;
      g.lineJoin = "round";
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 + s.t * 9;
        const q = s.r * (i % 2 ? 0.55 : 1.3);
        g.lineTo(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q);
      }
      g.closePath();
      g.fill();
      return g.stroke();
    }
    if (s.bounce !== undefined) {
      // にじ色の尾
      for (let i = 5; i >= 0; i--) {
        g.globalAlpha = 0.75;
        g.fillStyle = HUES[i];
        g.beginPath();
        g.arc(s.x - s.vx * 0.011 * (i + 1), s.y - s.vy * 0.011 * (i + 1), s.r * (1 - i * 0.11), 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    if (s.boom) {
      // まわりながら飛ぶ、風の輪
      g.strokeStyle = "#cfeeff";
      g.lineWidth = 4;
      g.lineCap = "round";
      for (const a of [0, Math.PI]) {
        g.beginPath();
        g.arc(s.x, s.y, s.r * 1.75, s.t * 16 + a, s.t * 16 + a + 1.7);
        g.stroke();
      }
    }
    if (s.big && IMG.fxbear) {
      // くまの大雪玉：ころころ回る、くまの顔
      g.save();
      g.translate(s.x, s.y);
      g.rotate(Math.sin(s.t * 7) * 0.5);
      const z = s.r * 3.3;
      g.drawImage(IMG.fxbear, 640, 0, 320, 320, -z / 2, -z * 0.53, z, z);
      return g.restore();
    }
    snowball(s.x, s.y, s.r, s.t * 14, s.tint);
    if (s.big) {
      // くまの顔
      g.save();
      g.translate(s.x, s.y);
      g.rotate(s.t * 5);
      for (const x of [-0.62, 0.62]) snowball(x * s.r, -0.78 * s.r, s.r * 0.3, 0, s.tint);
      g.fillStyle = "#4a3324";
      for (const [x, y, q] of [
        [-0.34, -0.12, 0.09],
        [0.34, -0.12, 0.09],
        [0, 0.12, 0.13],
      ]) {
        g.beginPath();
        g.arc(x * s.r, y * s.r, q * s.r, 0, 7);
        g.fill();
      }
      g.restore();
    }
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
    `<div id="qHud" hidden><div id="trailTask" hidden></div><div id="trailHint" hidden></div><div id="qBoss" hidden><b id="qBossName"></b><i><u id="qBossBar"></u></i></div><div id="qStep" hidden><span><b>1</b><em></em><i></i></span><u>▶</u><span><b>2</b><em></em></span></div><button id="qSp" hidden><i class="mark"></i><b>${W.sp}</b></button><div id="qAmmo" aria-hidden="true">${"<i></i>".repeat(8)}</div><div id="qJump" aria-hidden="true">${W.jump}</div><div id="qThrow" aria-hidden="true"><i></i>${W.ball}</div></div>`,
  );
  $("sdCut").insertAdjacentHTML(
    "afterend",
    `<div id="qCut" aria-hidden="true" hidden><div class="line"></div><img alt=""><b>${W.spName}</b></div><div id="palCut" aria-hidden="true" hidden></div><div id="bossCut" aria-hidden="true" hidden><div class="band"></div><img alt=""><p><small></small><b></b><em></em></p></div>`,
  );
  $("qSp").addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    special();
  });
  $("qSp").addEventListener("click", (e) => (e.stopPropagation(), special()));
  const hudOn = (on) => {
    if (on) {
      fresh($("qCut"), castArt());
      $("qSp").style.setProperty(
        "--n",
        Math.max(
          0,
          K.WEAR.findIndex((w) => w.id === K.wear),
        ),
      );
      $("qCut").querySelector("b").textContent = T(K.WEAR.find((w) => w.id === K.wear)?.sp || W.spName);
    }
    $("qCut").hidden = true;
    $("qSp").hidden = true;
    $("qHud").hidden = !on;
    $("dash").classList.toggle("quest", on);
  };
  // 地図の点の場所 [左から%, 上から%]。たて長の画面と、横長の画面で変える
  const POS = () =>
    innerHeight > innerWidth * 1.05
      ? [
          // たて長：2列×4段を、下から上へ
          [26, 86],
          [74, 82],
          [76, 57],
          [28, 60],
          [25, 34],
          [73, 31],
          [75, 6],
          [28, 8],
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
  let page; // 地図のページ（0 旅の8ステージ・1 前のステージ）
  function map() {
    job = null;
    dlg = null;
    tripBook.clear();
    ui.style.backgroundImage = "";
    K.snd.hush();
    $("sdSay").hidden = $("sdCall").hidden = $("sdZone").hidden = true;
    K.rest();
    CONF.gravity = 1500;
    hudOn(false);
    const { clear, best, star, seen } = q8();
    const pos = POS();
    if (page === undefined) page = 0;
    if (!page) {
      ui.hidden = false;
      return tripBook.map();
    }
    const list = page ? CLASSIC : STAGES;
    const at = page ? clamp((S?.no ?? 100) - 100, 0, 7) : clamp(clear, 0, STAGES.length - 1);
    ui.hidden = false;
    ui.className = "q-map";
    ui.innerHTML =
      K.modes("quest") +
      `<h2>${W.title}</h2><div class="q-page" role="group">${[W.trip, W.classic].map((t, i) => `<button data-q="page" data-n="${i}" aria-pressed="${page === i}">${t}</button>`).join("")}</div><div class="q-field"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pos.map((p) => p.join()).join(" ")}"/></svg>` +
      list
        .map((s, i) => {
          const n = s.no;
          const open = page || K.openAll || i <= clear;
          const got = star[n] || 0;
          const put = `left:${pos[i][0]}%;top:${pos[i][1]}%`;
          return (
            `<button style="${put}" class="stage${(page ? got & 1 : i < clear) ? " done" : ""}${i === at ? " now" : ""}${s.boss ? " boss" : ""}" data-q="play" data-n="${n}"${open ? "" : " disabled"}><b>${open ? i + 1 : icon("lock")}</b><span>${s.name}</span>` +
            `<small class="st">${K.pips(s.lv)}${MARK.filter(([b]) => got & b)
              .map(([b, k]) => `<em class="m${b}">${icon(k)}</em>`)
              .join("")}</small>` +
            `</button>` +
            (seen["t" + n] ? `<button style="${put}" class="re" data-q="talk" data-n="${n}" aria-label="${W.replay}">${icon("chat")}</button>` : "")
          );
        })
        .join("") +
      `<img src="${art("c_ride")}" alt="" style="left:${pos[at][0]}%;top:${pos[at][1]}%"></div>` +
      `<div class="q-key"><span>${K.pips(3)}${T("難しさ")}</span>${MARK.filter(([b]) => b !== 2 || !page)
        .map(([b, k, t]) => `<span><em class="m${b}">${icon(k)}</em>${t}</span>`)
        .join("")}</div>` +
      `<div class="q-life" role="group" aria-label="${W.life}">${[0, 5, 3].map((n) => `<button data-q="life" data-n="${n}" aria-pressed="${(memory.dash.life ?? 5) === n}">${W["life" + n]}</button>`).join("")}</div>` +
      `<p>${matchMedia("(hover: hover) and (pointer: fine)").matches ? W.howPc : W.how}</p><div class="q-foot">` +
      (page ? "" : `<span class="koke">${W.koke} <b>${kokeN()} / ${STAGES.length}</b></span>`) +
      `<button class="choice" data-wear="open">${icon("gift")}${T("着がえ")}</button></div>`;
  }

  // 達成のしるし：[星の番号, 絵, 名前]。難しさ（山）とまちがえないように、星は使わない
  const MARK = [
    [1, "check", L("クリア", "Clear", "通關")],
    [2, "kokeshi", L("こけし", "Kokeshi", "木芥子")],
    [4, "heart", W.noHit],
  ];

  /* 会話：[だれ, 文] を順に出す。スキップで、全部とばす */
  let dlg = null;
  // ボスは、登場の時と同じ大きい絵
  const face = (key) => `${BASE}quest/in-${key}.webp`;
  // 左にやつもりん、右に相手。話している方を明るく。とちゅうの会話は、うしろに今のコースが見える（どこの話か、わかるように）
  const mine = (mood) =>
    S.boss === "moon" && dlg.cls === " mid" ? BASE + "story/stand_space.webp" : mood && !/^\w+$/.test(mood) ? mood : art("in_" + (mood || "joy"));
  const pic = (who) => (who === B ? face(S.boss) : who && who !== Y && who.src ? BASE + "quest/" + who.src + ".webp" : "");
  function line() {
    const { list, i } = dlg;
    const [who, text, , names] = list[i];
    dlg.wait = !!names; // えらぶまで、進まない
    const me = who === Y;
    const said = list.slice(0, i + 1);
    const mood = said.findLast((q) => q[0] === Y)?.[2] ?? list.find((q) => q[0] === Y)?.[2];
    const you = me ? (said.findLast((q) => q[0] !== Y) || list.slice(i).find((q) => q[0] !== Y))?.[0] : who;
    const duo = you && list.some((q) => q[0] === Y);
    const src = pic(you);
    const suit = mine(mood).includes("stand_space");
    ui.hidden = false;
    ui.className = "q-talk" + (dlg.cls || "") + (i ? "" : " first");
    ui.style.backgroundImage = dlg.bg ? `url(${dlg.bg})` : "";
    const met = me ? said.some((q) => q[0] !== Y) : true; // 相手は、話しはじめてから出てくる
    ui.innerHTML =
      `<div class="q-cast${duo && met ? " duo" : ""}">` +
      (list.some((q) => q[0] === Y) ? `<img class="me${me ? " on" : ""}${suit ? " suit" : ""}" src="${mine(mood)}" alt="">` : "") +
      (src && met ? `<img class="you${me ? "" : " on"}${!me && said.filter((q) => q[0] === who).length === 1 ? " new" : ""}" src="${src}" alt="">` : "") +
      `</div><div class="q-box"><button class="q-skip" data-q="skip">${W.skip}</button><button class="q-line${me ? "" : " theirs"}" data-q="line"><b>${me ? T("やつもりん") : who === B ? BOSS[S.boss].name : who.name}</b><span>${text.replace(/\n/g, "<br>")}</span>${names ? "" : "<i></i>"}</button>${names ? `<div class="q-names">${names.map((t, k) => `<button data-q="name" data-n="${k}">${t}</button>`).join("")}</div>` : ""}</div>`;
  }
  function speak(list, done, more = {}) {
    dlg = { list, done, i: 0, ...more };
    line();
  }
  const nextLine = () => dlg && !dlg.wait && (++dlg.i < dlg.list.length ? line() : endTalk());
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
    hudOn(false);
    $("bossCut").hidden = true;
    S = stageOf(n);
  }
  function talk(n) {
    pick(n);
    speak(
      S.talk.map((t) => (Array.isArray(t) ? t : [Y, t])),
      () => {
        q8().seen["t" + n] = 1;
        if (n === 5) q8().ai ??= 0; // スキップした人は「ハチ」
        persist();
        play(n);
      },
      { bg: S.talkBg ? `${BASE}quest/${S.talkBg}.webp` : S.classic ? "" : tripBook.picture(n) },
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
        if (boss !== at) return;
        bossCut(at.d);
        if (K.mode === "paused") K.mode = "run";
      },
      { cls: " mid" },
    );
  }
  // ぜんぶ終わったあとの、お店の場面
  const ENDING = [
    [
      "joy",
      L(
        "……ついた。「8」の灯り。\nこれで、もうだれも迷わない。",
        "…The light of 8 is lit.\nNo one will get lost anymore.",
        "……「8」的燈亮了。\n這樣就不會再有人迷路了。",
      ),
    ],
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
      "joy",
      L("……いちばん、きれいだった。\n月より、上かも。", "…It was the prettiest one.\nMaybe even better than the moon.", "……是最漂亮的。\n搞不好贏過月亮。"),
    ],
    ["pout", L("……きみも、いたし。\n……いまの、なし。", "…And you were there, too.\n…Forget I said that.", "……你也在嘛。\n……剛剛的不算。")],
    ["joy", L("……また、行く？", "…Want to go again?", "……還要再去嗎？")],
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
  /* クリアしたあとの、一枚絵（STILL にあるステージだけ。01 は、クジラに乗れた人だけ）。タップで結果へ */
  const STILL = {
    0: L("だれも信じてくれない景色。", "A view nobody will believe.", "說了也沒人信的風景。"),
    1: L("……ほら。早く、つかまって。", "…Here. Grab on, quick.", "……喏，快抓住。"),
    2: L("……鏡のわたしのほうが、すなおな顔してる。", "…The me in the mirror has a more honest face.", "……鏡子裡的我，表情比較坦率。"),
    3: L("……連れて帰るだけ。だっこは、ついで。", "…I'm just taking it home. The hug is a bonus.", "……只是帶它回家。抱抱是順便的。"),
    4: L("……なに書いたか？　見せない。", "…What did I write? Not telling.", "……寫了什麼？不給看。"),
    5: L("花火、まにあった。……きれい、だったでしょ。", "Made it in time. …They were pretty, right?", "煙火趕上了。……很漂亮吧。"),
    6: L("……半分、いる？ 作りすぎただけ。", "…Want half? I just made too many.", "……要一半嗎？只是做太多了。"),
    "6b": L("……競合店だ。", "…A rival shop.", "……競爭對手。"),
    "7b": L("みんな、ついてきて！", "Everyone, follow me!", "大家，跟我來！"),
    7: L("……ほら、帰ろ。", "…Come on. Let's go home.", "……走吧，回家。"),
  };
  function still(n) {
    if (!STILL[n] || (n === 0 && !whale.rode)) return;
    const e = document.createElement("button");
    e.type = "button";
    e.className = "q-still" + (/b/.test(n) ? " wide" : ""); // wide＝横長の絵
    e.setAttribute("aria-label", STILL[n]);
    e.innerHTML = `<i style="background-image:url(${BASE}quest/still${n}.webp)"></i><img src="${BASE}quest/still${n}.webp" alt=""><p>${STILL[n]}</p>`;
    const end = (q) => {
      if (q.type === "keydown" && !["Space", "Enter", "Escape"].includes(q.code)) return;
      q.preventDefault();
      q.stopImmediatePropagation();
      if (e.nextElementSibling?.classList.contains("q-still")) return; // 上の1枚から、順番に
      removeEventListener("keydown", end, true);
      e.remove();
      for (const q of ui.querySelectorAll(".q-still")) q.born = performance.now();
    };
    e.born = performance.now();
    e.addEventListener("click", (q) => (performance.now() - e.born > 500 ? end(q) : q.stopPropagation())); // ゴールの連打で、消えないように
    addEventListener("keydown", end, true);
    ui.append(e);
  }
  let quick = false; // 確認用：会話を出さない
  // やられた所から、つづける。景色は切らずに、旗の所まで画面がもどる
  function retry() {
    const { r } = K;
    const from = r.x;
    gun.hold = 0;
    if (boss && boss.hp > 0) {
      // ボス：その場から。ボスの体力も、そのまま
      const old = { hp: boss.hp, gift: boss.gift };
      const x = clearSpot(from - 120, -1, arena + 220);
      r.hp = K.maxHp();
      K.hearts();
      foes = [];
      bad = [];
      shots = [];
      gifts = [];
      Object.assign(boss, {
        x: from + 900,
        inT: 0,
        at: null,
        q: null,
        todo: [],
        hop: 0,
        swoop: 0,
        fly: 0,
        rot: 0,
        sink: 0,
        stun: 0,
        glow: 0,
        mark: null,
        cable: null,
        win: 0,
        cd: 1.6,
        h0: boss.d.high,
        ...old,
      });
      boss.y = ground(boss.x);
      boss.off = 1;
      shown = {};
      hudOn(true);
      return K.rewind(from, x, () => boss && (boss.off = 0));
    }
    const keep = { beat, time: K.st.time, hits: K.st.hits, score: K.st.score };
    const f = flag;
    const near = Math.abs(from - flags[f]) < 1900;
    if (!near) snap("fade");
    fromBoss = "flag";
    CONF.gravity = G(0);
    K.begin(seed);
    flag = f;
    quest.ready();
    beat = keep.beat;
    Object.assign(K.st, { time: keep.time, hits: keep.hits, score: keep.score });
    K.rewind(near ? from : flags[f], flags[f]);
  }
  let seed = 1;
  // 何もない、平らな場所をさがす（dir 1＝先へ、-1＝手前へ）
  function clearSpot(x, dir, min = 900) {
    const W = walls();
    const bad0 = (q) =>
      W.some((w) => q > w.x0 - 80 && q < w.x1 + 40) ||
      K.C.ob.some((o) => RIDE.includes(o.t) && q > o.x - 700 && q < zoneX(o.to ?? nextZone(o.x)) + V() * 0.7) || // 乗り物で飛びこす所には、旗を立てない
      [-120, -60, 0, 60, 120, 200, 280, 360].some((d) => K.isHole(q + d)) ||
      Math.abs(slope(q)) > 0.45 ||
      K.C.ob.some((o) => !["star", "token", "item", "foe", "kokeshi", "egg", "cp", "portal", "lip"].includes(o.t) && o.x < q + 400 && (o.x2 ?? o.x) > q - 110);
    for (let i = 0; i < 90 && bad0(x) && x > min; i++) x += dir * 50;
    return Math.max(min, x);
  }
  let job = null; // いちばん新しい「読みこみ」。あとから別のステージを選んだら、前のは捨てる
  function play(n, boss0 = false) {
    pick(n);
    ui.hidden = false;
    quick = false;
    fromBoss = boss0;
    flag = -1;
    seed = (Math.random() * 1e9) | 0;
    const at = S;
    const mine = (job = {});
    ui.className = "sd-load";
    ui.innerHTML = `<div class="q-wait"><i style="--n:${Math.floor(Math.random() * 6)}"></i>${T("コースを読みこんでいます…")}</div>`;
    loadArt().then(() => {
      if (view !== "dash" || job !== mine) return;
      S = at; // 待っている間に、うしろのスノボの景色（DRESS）が S をかえることがある
      K.quest = quest;
      CONF.gravity = G(0);
      K.begin(seed);
      quest.ready();
      if (S.intro && !boss0) ride(S.intro, 0);
    });
  }
  // 会話は、スペース・エンターで進めて、Esc でとばす。地図などでは、キーで滑り出さないようにする
  addEventListener(
    "keydown",
    (e) => {
      if (view !== "dash" || modal.open || ui.hidden || !ui.className.startsWith("q-")) return;
      if (ui.classList.contains("q-atlas") && ["ArrowLeft", "ArrowRight"].includes(e.code)) {
        const from = +ui.querySelector("[data-q=select][aria-pressed=true]").dataset.n;
        const n = (from + (e.code === "ArrowLeft" ? 7 : 1)) % 8;
        tripBook.select(n);
        ui.querySelector(".depart").focus({ preventScroll: true });
        e.preventDefault();
      } else if (ui.classList.contains("q-atlas") && e.code === "Enter" && !e.target.closest("button") && !e.repeat) {
        e.preventDefault();
        ui.querySelector(".depart").click();
      } else if (dlg && (e.code === "Space" || e.code === "Enter")) {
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
    if (q === "exit") {
      page = S?.classic ? 1 : 0;
      quest.leave();
      map();
      return;
    }
    if (q === "restart") {
      const no = S.no;
      quest.leave();
      K.rest();
      play(no);
      return;
    }
    if (q === "letter") return tripBook.letter(n);
    if (q === "select") return tripBook.select(n);
    if (q === "line") return nextLine();
    if (q === "name") {
      // さみしいAIに、名前をつけた
      q8().ai = n;
      persist();
      K.snd.play("item");
      if (dlg) dlg.wait = false;
      return nextLine();
    }
    if (q === "skip") return endTalk();
    ui.style.backgroundImage = "";
    if (q === "ending") return ending();
    if (q === "map") {
      page = S?.classic ? 1 : 0;
      map();
    }
    // 6面は、AIに名前をつけるまで、会話から始める（前に会話を見た人も）
    if (q === "play") q8().seen["t" + n] && !(n === 5 && q8().ai === undefined) ? play(n) : talk(n);
    if (q === "talk") talk(n);
    if (q === "again") play(S.no);
    if (q === "here") retry();
    if (q === "page") {
      page = n;
      map();
    }
    if (q === "life") {
      memory.dash.life = n;
      persist();
      map();
    }
  });
  window.SnowQuest = {
    map,
    ending,
    loadArt,
    play,
    // 確認用：すぐに始める
    ask: talk, // 確認用：はじめの会話
    play0(n, b = false) {
      S = stageOf(n);
      quick = true;
      flag = -1;
      fromBoss = b;
      CONF.gravity = G(0);
      K.quest = quest;
      K.begin();
      quest.ready();
    },
    STAGES,
    retry,
    dress: (n) => DRESS[n - 3], // 0〜2 は、もとの3コース
    get now() {
      return {
        whale: whale.state,
        pal,
        trip,
        flags,
        flag,
        foes,
        shots,
        bad,
        boss,
        gun,
        beat,
        arena,
        S,
        won,
        cues,
        PERIOD,
        hitBoss,
        plays: plays.now,
        aimed: aimed(),
      };
    },
    fire,
    special,
    charge,
  };
})();
