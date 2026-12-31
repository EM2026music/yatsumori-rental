/* ============================================================
   冒険モード ― ぬすまれた「8」の灯り
   （yatsumorin-snow.js のあとに読みこむ。滑る・跳ぶの動きは、スノーボードと同じものを使う）
   ------------------------------------------------------------
   ・地図でステージをえらぶ → 敵をよけたり、雪玉でたおしたりして進む → ボス → ゴール
   ・ステージは STAGES。layout() の中の部品（P.～）と foe("敵の名前") を並べて作る
   ・敵の動きは FOE、ボスの動きは BOSS と ATTACK
   ・記録は memory.quest = { clear: 進んだ数, best: {番号: 秒} }
   ============================================================ */
(() => {
  "use strict";
  const K = window.SnowKit;
  if (!K) return;
  const { g, ui, IMG, CONF, ground, slope, clamp, lerp, rnd, num } = K;
  const q8 = () => (memory.quest ??= { clear: 0, best: {} });

  /* ── ことば ── */
  const W = {
    title: L("ぬすまれた「8」の灯り", "The Stolen Light of 8", "被偷走的「8」之光"),
    go: L("出発", "Go", "出發"),
    again: L("もう一度", "Try again", "再試一次"),
    boss: L("ボスから", "From the boss", "從頭目開始"),
    mid: L("途中から", "From halfway", "從中途開始"),
    map: L("地図にもどる", "Back to map", "回到地圖"),
    next: L("つぎのステージへ", "Next stage", "前往下一關"),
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
    how: L("左でジャンプ、右で雪玉", "Left: jump   Right: throw", "左邊跳躍，右邊丟雪球"),
    howPc: L("クリックかスペースでジャンプ、X か右クリックで雪玉", "Click or Space to jump, X or right-click to throw", "點擊或空白鍵跳躍，X或右鍵丟雪球"),
    warn: L("ボスがくる！", "BOSS!", "頭目來了！"),
    end: L("つづき", "Continue", "繼續"),
    fin: L("おしまい", "THE END", "全劇終"),
    fin2: L("「8」の灯りが、もどってきた。", "The light of 8 is back.", "「8」的燈光回來了。"),
    lock: L("まだ行けない", "Locked", "還不能去"),
  };

  /* ── ステージ ── */
  const STAGES = [
    {
      name: L("樹氷の原", "Frost Monster Field", "樹冰原"),
      tod: 0,
      storm: 0,
      boss: "king",
      team: ["zombie", "zombie", "bat", "hop", "throw"],
      talk: [
        L("……店の「8」の灯りが、ない。\nぬすまれたの。", "…The shop's “8” light is gone.\nSomebody stole it.", "……店裡「8」的燈不見了。\n被偷走了。"),
        L("足あとは、山の上。\n……とり返しに行く。", "The tracks go up the mountain.\n…I'm getting it back.", "腳印往山上去了。\n……我要去拿回來。"),
        L("べつに、ひとりでも平気だけど。\n……来る？", "I'd be fine on my own.\n…Coming?", "我一個人也沒關係啦。\n……要來嗎？"),
      ],
      after: L("灯りのかけら、ひとつめ。\n……まあまあ、やるじゃん。", "One piece of the light.\n…Not bad, I guess.", "第一片燈光碎片。\n……還算不錯嘛。"),
      layout(k) {
        const { P, foe } = k;
        P.flow(6);
        foe("zombie", 0);
        P.rest(1.6);
        foe("zombie", 0);
        P.rock();
        P.item("helmet");
        foe("bat", 130);
        P.rest(1.5);
        foe("zombie", 0);
        foe("zombie", 0, 0.7);
        P.rest(2);
        P.log(1);
        foe("hop", 0);
        P.rest(1.7);
        P.gap(200, true);
        foe("bat", 90);
        foe("bat", 170, 0.8);
        P.rest(1.9);
        P.ball();
        P.monsters(2);
        foe("throw", 0);
        P.rest(1.9);
        P.item("?");
      },
    },
    {
      ridge: 0.48, // 景色の絵の、上から何割の高さを、遠くの丘に合わせるか
      trick: "dark",
      name: L("おばけの森", "Haunted Forest", "幽靈森林"),
      tod: 2,
      storm: 0,
      bg: "qForest",
      boss: "patch",
      team: ["zombie", "hop", "lamp", "ghost", "bat"],
      talk: [
        L("……なんか、寒くない？\nいや、雪山だけど。", "…Isn't it kind of cold?\nI know it's a snowy mountain, but.", "……是不是有點冷？\n雖然這裡是雪山。"),
        L("こわくないから。\n……手、はなさないで。", "I'm not scared.\n…Don't let go of my hand.", "我才不怕。\n……手不要放開。"),
      ],
      after: L("……最後のほう、\nわたし、目つぶってたかも。", "…I might have had my eyes closed\nfor the last part.", "……最後那段，\n我可能一直閉著眼睛。"),
      layout(k) {
        const { P, foe } = k;
        P.flow(6);
        foe("lamp", 120);
        P.rest(1.6);
        foe("hop", 0);
        foe("hop", 0, 1);
        P.rest(2.1);
        P.tall();
        foe("ghost", 60);
        P.rest(1.5);
        foe("ghost", 120);
        P.rest(1.3);
        P.item("?");
        P.gap(220, true);
        foe("zombie", 0);
        foe("lamp", 150, 0.6);
        foe("zombie", 0, 1.2);
        P.rest(2.6);
        P.rail(420);
        foe("bat", 120);
        foe("bat", 60, 0.7);
        P.rest(1.9);
        P.wind(900);
        foe("ghost", 40);
        foe("hop", 0, 0.9);
        P.rest(2.3);
        P.item("?");
      },
    },
    {
      ridge: 0.5,
      trick: "drip",
      name: L("氷の洞くつ", "Ice Cavern", "冰之洞窟"),
      tod: 0,
      storm: 0,
      bg: "qCave",
      cave: 1,
      boss: "yuki",
      team: ["ski", "kappa", "throw", "bat", "ghost"],
      talk: [
        L("きれい……。\nって、見とれてる場合じゃないから。", "Beautiful…\nNo. No time for staring.", "好漂亮……。\n不對，現在不是看呆的時候。"),
        L("つらら、落ちてくるかも。\n上も、見て。", "Icicles might fall.\nWatch above you, too.", "冰柱可能會掉下來。\n也要注意上面。"),
      ],
      after: L(
        "雪女、「また来てね」だって。\n……さみしかったのかな。",
        "The Snow Woman said “come again.”\n…Maybe she was lonely.",
        "雪女說「再來玩喔」。\n……她是不是很寂寞啊。",
      ),
      layout(k) {
        const { P, foe } = k;
        P.flow(6);
        foe("ski", 0);
        P.rest(1.5);
        P.rock("rock2");
        foe("ski", 0);
        foe("ski", 0, 0.9);
        P.rest(2.2);
        P.item("?");
        foe("throw", 0);
        P.rest(1.5);
        foe("kappa", 0);
        P.rest(1.6);
        P.gap(240, true);
        foe("bat", 60);
        foe("bat", 130, 0.5);
        foe("bat", 200, 1);
        P.rest(2.3);
        P.rail(520, true);
        foe("kappa", 0);
        foe("throw", 0, 1);
        P.rest(2.4);
        P.log(2);
        foe("ski", 0);
        P.rest(1.4);
        P.item("?");
      },
    },
    {
      ridge: 0.44,
      trick: "bolt",
      name: L("雪の城", "Castle of Snow", "雪之城"),
      tod: 1,
      storm: 0.45,
      bg: "qCastle",
      boss: "count",
      team: ["mummy", "wolf", "oni", "bat", "ghost", "throw"],
      talk: [
        L("着いた。\n……趣味、わるいお城。", "We're here.\n…What a tacky castle.", "到了。\n……品味真差的城堡。"),
        L("これで、最後。\n……終わったら、ココアね。", "This is the last one.\n…Cocoa after this, okay?", "這是最後了。\n……結束之後，去喝熱可可喔。"),
      ],
      after: L(
        "「夜が暗くて、さみしかった」って。\n……ばか。そう言えばいいのに。",
        "“The night was dark and I was lonely.”\n…Idiot. You could have just said so.",
        "他說「晚上太暗，很寂寞」。\n……笨蛋。直接說不就好了。",
      ),
      layout(k) {
        const { P, foe } = k;
        P.flow(6);
        foe("mummy", 0);
        P.rest(1.5);
        foe("wolf", 0);
        P.rest(1.8);
        P.item("?");
        foe("oni", 0);
        P.rest(1.6);
        P.gap(240, true);
        foe("wolf", 0);
        foe("bat", 130, 0.8);
        P.rest(2.2);
        P.tall();
        foe("mummy", 0);
        foe("mummy", 0, 0.9);
        P.rest(2.3);
        P.rail(560, true);
        foe("oni", 0);
        foe("ghost", 110, 0.9);
        P.rest(2.4);
        P.monsters(3);
        foe("wolf", 0);
        foe("throw", 0, 0.9);
        P.rest(2.4);
        P.item("?");
        P.item("?");
      },
    },
  ];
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

  /* ── ボス ── */
  const BOSS = {
    king: {
      name: L("樹氷の王さま", "The Frost King", "樹冰之王"),
      art: "qKing",
      size: 1.22,
      w: 74,
      h: 220,
      hp: 24,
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
      hp: 32,
      c: "#9bb08d",
      set: ["roll", "lob3", "wave", "roll2"],
      high: 0,
    },
    yuki: {
      name: L("雪女", "The Snow Woman", "雪女"),
      art: "qYuki",
      w: 52,
      h: 190,
      hp: 38,
      c: "#bfe4ff",
      set: ["spears", "rain", "breath", "spears"],
      high: 46,
    },
    count: {
      name: L("ドラキュラ伯爵", "Count Dracula", "德古拉伯爵"),
      art: "qCount",
      w: 58,
      h: 200,
      hp: 50,
      c: "#4a3a5e",
      set: ["bats", "spears", "swoop", "rain", "wave2"],
      high: 30,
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
  const PERIOD = 4000; // ボスの場所は、この長さでくり返す
  const night = document.createElement("canvas");
  const foot = (o) => ground(o.x) - (o.h0 || 0) + (o.sink || 0);

  const lob = (x, y, T = 1) => {
    // T秒後に、やつもりんのいる所へ落ちる
    const tx = K.r.x + V() * T * 0.98 + rnd(-30, 50);
    const ty = ground(tx) - 30;
    const G = 900;
    bad.push({ k: "ball", x, y, vx: (tx - x) / T, vy: (ty - y) / T - 0.5 * G * T, g: G, r: 17, t: 0 });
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
  };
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

  /* 雪玉を投げる */
  function fire() {
    if (K.mode !== "run" || gun.cd > 0) return;
    const r = K.r;
    gun.cd = 0.24;
    gun.pose = gun.hold ? 0.15 : 0.24;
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
    if (gun.big > 0) one(-40, 3, 24);
    else if (gun.three > 0) (one(-150), one(-20), one(110));
    else one(-20);
    K.snd.play("throw");
  }

  // 必殺技のゲージ：敵をたおす（半分）か、8のメダルを取る（1つ）と、たまる
  function charge(n) {
    const old = gun.sp;
    gun.sp = Math.min(8, gun.sp + n);
    K.r.tok = Math.floor(gun.sp);
    K.gauge();
    if (n >= 1) K.snd.play("token", K.r.tok);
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

  const quest = {
    charge,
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
    get stageNo() {
      return S.no + 1;
    },
    get course() {
      return { tod: [S.tod, S.tod, S.tod], storm: [S.storm, S.storm, S.storm], zone: [S.name, S.name, S.name] };
    },
    // 投げているあいだのコマ（0 ふりかぶる・1 投げた・2 空中）
    get throwing() {
      if (!gun || K.mode !== "run") return -1;
      return gun.pose > 0 ? (K.r.on ? 1 : 2) : gun.hold && K.r.on ? 0 : -1;
    },
    get cave() {
      return S.cave;
    },
    layout(k) {
      k.open();
      const foe = (kind, h = 0, late = 0) => k.ob.push({ t: "foe", kind, h, x: k.X() + k.V() * (0.9 + late), y: 0 });
      S.layout({ ...k, foe });
      // 後半は、そのステージの敵を、毎回ちがう組み合わせで出す
      const { P, R, pick } = k;
      let last = "";
      for (let i = 0; i < 7; i++) {
        const part = pick([
          () => P.rock(),
          () => P.log(1),
          () => P.gap(200 + R() * 50, true),
          () => P.snowman(),
          () => P.rail(380),
          () => P.kick(0),
          () => P.rocks(),
          () => P.rest(0.8),
        ]);
        part();
        const n = i > 3 ? 3 : 2;
        for (let j = 0; j < n; j++) {
          let kind = pick(S.team);
          if (kind === last) kind = pick(S.team);
          last = kind;
          foe(kind, { bat: 50 + R() * 130, lamp: 120, ghost: 50 + R() * 70 }[kind] || 0, j * (0.75 + R() * 0.35));
        }
        P.rest(1.25 + n * 0.55);
        if (i === 3) P.item("?");
      }
      // 使わない区切り。点の表示をこわさないように、場所だけ入れておく
      k.next(1);
      k.next(2);
      arena = k.X();
      k.run(PERIOD * 2 + 1800, 0.2);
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
      gun = { cd: 0, pose: 0, three: 0, big: 0, hold: 0, sp: 0, use: 0 };
      dark = 0;
      trickT = 1;
      told = false;
      const C = K.C;
      // ボスの場所の景色を、くり返しにする
      const base = C.deco.filter((o) => o.x >= arena + 400 && o.x < arena + 400 + PERIOD);
      C.deco = [
        ...C.deco.filter((o) => o.x < arena + 400 || o.x > C.goal - 1400),
        ...[0, 1, 2].flatMap((n) => base.map((o) => ({ ...o, x: o.x + n * PERIOD })).filter((o) => o.x < C.goal - 1400)),
      ].sort((a, b) => a.x - b.x);
      if (S.no) C.deco = C.deco.filter((o) => !/^house/.test(o.t));
      if (S.cave) C.deco = C.deco.map((o) => (/^pine/.test(o.t) ? { ...o, t: "ice" } : o));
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
      for (const k of ["cd", "pose", "three", "big", "use"]) gun[k] = Math.max(0, gun[k] - dt);
      if (gun.hold && playing) fire();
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
        o.flash = Math.max(0, (o.flash || 0) - dt * 6);
        const y = foot(o);
        const top = y - o.d.h;
        if (playing && !o.off && !o.dead && Math.abs(o.x - r.x) < o.d.w + 17 && r.y > top + 6 && r.y - 84 < y) {
          if (K.safe()) kill(o);
          else if (!r.on && r.vy > 60 && r.y < top + 44) {
            r.vy = -560;
            r.jumps = 1;
            r.crv = 6;
            (o.hp -= 2) <= 0 ? kill(o, "stomp") : (o.flash = 1);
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
          if (b.k === "wave" ? r.y > b.y - 4 : true) {
            harm();
            if (b.k !== "wave") b.dead = 1;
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
      else if (playing && !won && r.x > arena + 200) meet();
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
      set("sp", gun.sp >= 8 && gun.use <= 0, (v) => ($("qSp").hidden = !v));
      set("gun", gun.big > 0 ? "big" : gun.three > 0 ? "three" : "", (v) => ($("qThrow").dataset.gun = v));
    },
    touch(e) {
      // マウスは、右クリックで雪玉。指は、画面の右半分で雪玉
      const right = e.pointerType === "mouse" ? e.button === 2 : e.clientX > innerWidth / 2;
      if (!right) return false;
      gun.hold = e.pointerId;
      fire();
      return true;
    },
    up(e) {
      if (!gun?.hold) return false;
      if (e.type === "keyup" ? /^Key[XK]$/.test(e.code) : e.pointerId === gun.hold) {
        gun.hold = 0;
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
          ? S.no + 1 < STAGES.length
            ? `<button class="big lime" data-q="play" data-n="${S.no + 1}">${W.next}</button>`
            : `<button class="big lime" data-q="ending" data-i="0">${W.end}</button>`
          : `<button class="big lime" data-q="${again}">${W[again]}</button>`) +
        (goal && S.no + 1 >= STAGES.length ? "" : `<button class="choice" data-q="map">${W.map}</button>`) +
        `</div></div>`;
      fromBoss = false;
    },
    leave() {
      ui.style.backgroundImage = "";
      hudOn(false);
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
  for (const k of ["Foe1", "Foe2", "King", "Yuki", "Count", "Forest", "Cave", "Castle"]) ART["q" + k] = "quest/" + k.toLowerCase();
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
  };
  // そのステージで使う絵だけを読む
  const loadArt = () => {
    const boss = [BOSS[S.boss].art].flat()[0];
    return Promise.all(
      ["qThrow", "qFoe1", "qFoe2", S.bg, boss]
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
    `<div id="qHud" hidden><div id="qBoss" hidden><b id="qBossName"></b><i><u id="qBossBar"></u></i></div><button id="qSp" hidden>${icon("spark")}<b>${W.sp}</b></button><div id="qJump" aria-hidden="true">${W.jump}</div><div id="qThrow" aria-hidden="true"><i></i>${W.ball}</div></div>`,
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
  const POS = [
    [16, 74],
    [38, 48],
    [62, 66],
    [83, 32],
  ];
  function map() {
    K.rest();
    hudOn(false);
    const at = Math.min(q8().clear, STAGES.length - 1);
    ui.hidden = false;
    ui.className = "q-map";
    ui.innerHTML =
      `<h2>${W.title}</h2><div class="q-field"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${POS.map((p) => p.join()).join(" ")}"/></svg>` +
      STAGES.map((s, i) => {
        const open = K.openAll || i <= q8().clear;
        return `<button style="left:${POS[i][0]}%;top:${POS[i][1]}%" class="${i < q8().clear ? "done" : ""}${i === at ? " now" : ""}" data-q="play" data-n="${i}"${open ? "" : " disabled"}><b>${open ? i + 1 : icon("lock")}</b><span>${s.name}</span>${q8().best[i] ? `<small>${q8().best[i]} s</small>` : ""}</button>`;
      }).join("") +
      `<img src="${art("c_ride")}" alt="" style="left:${POS[at][0]}%;top:${POS[at][1]}%"></div><p>${matchMedia("(hover: hover) and (pointer: fine)").matches ? W.howPc : W.how}</p>`;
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
  const ENDING = [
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
  function ending(i) {
    ui.hidden = false;
    if (i >= ENDING.length) {
      ui.className = "q-fin";
      ui.style.backgroundImage = `linear-gradient(#0b245059, #0b2450b3), url(${art("stove")})`;
      ui.innerHTML = `<p>${W.fin2}</p><h2>${W.fin}</h2><button class="big lime" data-q="map">${W.map}</button>`;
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
    if (b.dataset.q === "map") map();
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
      K.quest = quest;
      K.begin();
      quest.ready();
    },
    STAGES,
    get now() {
      return { foes, shots, bad, boss, gun, beat, arena, S };
    },
    fire,
    special,
    charge,
  };
})();
