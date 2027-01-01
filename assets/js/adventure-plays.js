/* 冒険の「主役の遊び」：3面 鏡のやつもりん（まねる）・5面 七夕の吹き流し（つなぐ）・6面 花火工場（間にあわせる）・
   7面 土星の輪（うらがえる）・8面 みんなと帰る坂（全部）。とちゅうの会話と、打ち上げ花火もここ。
   コースの部品は course(k)、動きは step、絵は thing（物の場所）・draw（手前）・over（画面ぜんぶ）。yatsumorin-quest.js から呼ぶ */
"use strict";
function makePlays(K, L, api) {
  const { g, clamp, lerp, rnd, ground, slope, IMG } = K;
  const INK = "#16304f";
  const V = () => K.r.v || 380;
  const ease = (t) => t * t * (3 - 2 * t);
  const LEFT = () => Math.max(150, (K.cam.ax + K.cam.lead) / (K.cam.z || 1)); // 画面の左はしまで
  const SAY = {
    fell: L("……いま、わたし、ころんだ。\nあそこ、なにかある。", "…I just fell.\nThere's something there.", "……剛才，我跌倒了。\n那裡有東西。"),
    copy: L("あの子が跳んだ所で、跳んで。", "Jump where she jumps.", "在她跳的地方跳。"),
    cage: L("つかまった……！\n雪玉で、氷をわって！", "She's trapped…!\nBreak the ice with snowballs!", "被抓住了……！\n用雪球打破冰！"),
    free: L("……助けて、くれたの。\n……ありがと。", "…You saved me.\n…Thanks.", "……妳救了我。\n……謝謝。"),
    self: L("……おそい。自分で出た。", "…Too slow. I got out myself.", "……太慢了。我自己出來了。"),
    wall: L("大きな鏡！　雪玉で、わるよ！", "A giant mirror! Smash it!", "大鏡子！用雪球打破它！"),
    tanz: L("短冊に、雪玉。\n次の吹き流しが、のびてくる。", "Hit the paper strip.\nThe next streamer unrolls.", "用雪球打短冊。\n下一條彩帶就會展開。"),
    kusu: L("下がってる所は、跳ばないで。", "Don't jump under those.", "垂下來的地方別跳。"),
    keg: L("火がつく前に、雪玉で消して！", "Put out the fuse with a snowball!", "在爆炸前，用雪球滅火！"),
    boom: L("うしろ！　ぜんぶ、火がついた！", "Behind you! It's all going off!", "後面！全部點燃了！"),
    ring: L(
      "おすと、輪のうら側へ。\n雪玉で、氷をこわして。",
      "Press to flip to the other side.\nBreak ice with snowballs.",
      "按一下翻到環的另一側。\n用雪球打碎冰塊。",
    ),
    shop: L("……競合店だ。", "…A rival shop.", "……競爭對手。"),
    shop2: L("いらっしゃいませ〜！　板、かしますよ〜", "Welcome! Boards for rent!", "歡迎光臨～！出租滑板喔～"),
    wave: L("雪崩……！　いままでで、いちばん大きい！", "An avalanche…! The biggest one yet!", "雪崩……！是最大的一次！"),
    last: L("みんなで、投げるよ。\n長おしで、力をためて！", "Everyone, together.\nHold to charge!", "大家一起丟。\n長按蓄力！"),
    go: L("はなして！", "Let go!", "放開！"),
    calm: L("……止まった。\n……みんな、ありがと。", "…It stopped.\n…Thanks, everyone.", "……停下來了。\n……大家，謝謝。"),
    star: L("短冊に、「だれか、来て」って\n書いてあった。", "The paper strip said,\n“Somebody, please come.”", "短冊上寫著\n「有誰，請來吧」。"),
  };
  const HUES = ["#ff6b6b", "#ffb03d", "#ffe45c", "#8df07a", "#6bd0ff", "#c79bff", "#ff9bd2"];
  let t = 0;
  let twin = null;
  let away = null; // 土星の輪
  let wave = null; // 最後の大雪崩
  let last = null; // みんなの雪玉
  let fw = []; // 花火
  let told = {};
  let saved = 0; // 鏡の子を、助けた
  let litUp = 0; // 灯りが、もどった
  let linked = 0; // つないだ吹き流し
  const tell = (k) => told[k] || ((told[k] = 1), K.say(SAY[k]));
  const obs = (k) => K.C.ob.filter((o) => o.t === k);

  function ready() {
    twin = away = wave = last = null;
    fw = [];
    told = {};
    saved = linked = litUp = 0;
  }

  /* ============================================================
     コースの部品
     ============================================================ */
  function course(k, Q) {
    const { P, run, X, V: v, at, ob, star } = k;
    const coin = (kind, x, y) => ob.push({ t: kind, x, y });
    return {
      // とちゅうの会話（はじめての1回だけ、止まって話す）。list＝[[だれ, 文, 絵]]
      talk(id, list, bg) {
        ob.push({ t: "talk", id, list, bg, x: X() + v() * 0.25, y: 0 });
        run(v() * 0.5, 0.2);
      },
      /* 3面：鏡の中のもう一人が、先をすべる。見えないわなを、跳んで教えてくれる → つかまる → 助ける → 大きな鏡をわる */
      mirror() {
        const s = v();
        const a = X();
        const traps = [3.2, 5, 6.5, 7.8, 9.2, 10.1, 11.7, 21.4, 22.6, 23.5, 25, 25.9];
        run(s * 29.5, 0.2, 0.05, 9);
        const wall = a + s * 28.6;
        ob.push({ t: "mtwin", x: a + s * 0.9, x2: wall + 40, y: 0, cage: a + s * 13.2, out: a + s * 20, n: 0 });
        traps.forEach((u, i) => ob.push({ t: "mtrap", x: a + s * u, y: 0, first: !i }));
        ob.push({ t: "mwall", x: wall, y: 0, hp: 3 });
        for (const [u0, u1] of [
          [1.2, 2.6],
          [13.4, 19.6],
          [26.6, 27.9],
        ])
          for (let u = u0; u < u1; u += 0.22) star(a + s * u, 44);
      },
      /* 5面：吹き流しのレール。短冊に雪玉を当てると、次がのびてくる */
      streamers() {
        const s = v();
        const list = [
          [0.14, 2.1, 0],
          [0.34, 1.9, 0, { kusu: [1.05] }],
          [0.34, 2.1, 0, { tanz: 1 }],
          [0.36, 1.9, 46, { kusu: [0.95] }],
          [0.36, 2.2, 20, { tanz: 1, kusu: [1.3] }],
          [0.36, 1.5, 60, { tanz: 1 }],
          [0.36, 2, 30, { tanz: 1, kusu: [0.9] }],
        ];
        let x = P.pit(s * (list.reduce((n, q) => n + q[0] + q[1], 0) + 0.3), 0.9, 0.95);
        list.forEach(([gap, l, up, o = {}], i) => {
          x += s * gap;
          const len = s * l;
          const y = at(x) - 34 - up;
          const rail = { t: "rail", stream: 1, n: i, x, x2: x + len, full: x + len, y, y2: y + len * 0.2, k: 0.2 };
          ob.push(rail);
          if (o.tanz) {
            rail.x2 = x + 1;
            rail.shut = 1;
            ob.push({ t: "tanz", x: x - s * gap * 0.3, y: y - 66, rail, n: i });
          }
          for (let q = 1; q * 74 < len; q++)
            if (!(o.kusu || []).some((u) => Math.abs(u * s - q * 74) < 50)) coin(q % 7 === 5 ? "token" : "star", x + q * 74, y + q * 74 * 0.2 - 46);
          for (const u of o.kusu || []) ob.push({ t: "beam", kind: "kusu", n: i, x: x + s * u, y: y + s * u * 0.2 - 92 });
          x += len;
        });
        ob.push({ t: "tend", x: x + s * 0.5, y: 0 });
      },
      // 4面：迷子が先に行って、ひさしを開けてくれる
      kids(n, high) {
        const from = ob.length;
        Q.hop(
          "roof",
          Array.from({ length: n }, (_, i) => [
            0.4 + (i % 2) * 0.05,
            0.62 + (i % 3) * 0.08,
            { ghost: 1, up: high ? [0, 50, 90, 60, 20][i % 5] : 0, token: i === n - 2 },
          ]),
        );
        ob.slice(from)
          .filter((o) => o.t === "deck")
          .forEach((o, i) => ob.push({ t: "kid", deck: o, x: o.x + v() * 0.2, y: 0, i }));
      },
      // 5面のしめくくり：虹の吹き流し
      rainbow() {
        const from = ob.length;
        Q.rails([
          [0.14, 1.5],
          [0.34, 1.5, 26],
          [0.34, 1.7, 52],
        ]);
        ob.slice(from)
          .filter((o) => o.t === "rail")
          .forEach((o, n) => Object.assign(o, { stream: 1, n: n + 1, full: o.x2 }));
      },
      // 6面：火のついた火薬だる
      kegs(list) {
        const s = v();
        const a = X();
        for (const u of list) ob.push({ t: "keg", x: a + s * u, y: at(a + s * u) }, { t: "doll", x: a + s * (u + 0.34), y: 0, n: Math.round(u * 10) });
        run(s * (Math.max(...list) + 1), 0.2);
        for (const o of ob) if (o.t === "keg") o.y = at(o.x);
      },
      // 6面：打ち上げ筒。大きく飛んで、花火が開く
      launch(pow) {
        const s = v();
        run(s * 0.9, 0.2);
        const x = X() - s * 0.1;
        ob.push({ t: "spring", x, y: at(x), pow, big: 1 });
        const T = (2 * pow) / K.CONF.gravity;
        for (let i = 1; i < 12; i++) {
          const q = (i * T) / 13;
          coin(i === 6 ? "token" : "star", x + s * q, at(x) - 84 - pow * 0.97 * q + 0.5 * K.CONF.gravity * q * q);
        }
        run(s * (T + 0.5), 0.2);
      },
      // 7面：土星の輪へ
      ring() {
        const s = v();
        run(s * 1.1, 0.2);
        ob.push({ t: "ringgo", x: X() - s * 0.2, y: 0 });
        run(s * 0.5, 0.2);
      },
      // 8面：大雪崩に追われる
      wave: () => ob.push({ t: "wavego", x: X() + 40, y: 0 }),
      // 8面：助けたボスが、道を作ってくれる
      ally(key, back = 0.2) {
        const x = X() + v() * back;
        ob.push({ t: "ally", key, x, y: 0 });
      },
      // 8面：雷さまが、岩をくだく
      rocks(n) {
        const s = v();
        const a = X();
        run(s * (1.2 + n * 0.42), 0.2);
        for (let i = 0; i < n; i++) ob.push({ t: "rock1", zap: 1, x: a + s * (1 + i * 0.4), y: at(a + s * (1 + i * 0.4)) });
      },
      last() {
        const s = v();
        const a = X();
        run(s * 15, 0.2);
        ob.push({ t: "last", x: a + s * 0.3, x2: a + s * 13.5, y: 0 });
      },
    };
  }

  /* ============================================================
     動き
     ============================================================ */
  function step(dt) {
    const { r } = K;
    t += dt;
    for (const f of fw) f.t += dt;
    fw = fw.filter((f) => f.t < 1.7);
    const run = K.mode === "run";
    for (const o of K.near) {
      const d = o.x - r.x;
      if (o.t === "talk" && !o.used && d < 0 && run) {
        o.used = 1;
        api.talk(o);
      } else if (o.t === "mtrap") trapStep(o, d, dt);
      else if (o.t === "mwall") wallStep(o, d);
      else if (o.t === "tanz" || (o.t === "rail" && o.stream)) streamStep(o, d, dt);
      else if (o.t === "beam" && o.kind === "kusu" && d > 0 && d < V() * 1.5) tell("kusu");
      else if (o.t === "tend" && !o.used && d < 0) {
        o.used = 1;
        if (linked > 1) {
          K.call(api.T.stars, `${linked} / 4`, "gold");
          setTimeout(() => K.mode === "run" && K.say(SAY.star), 1200);
          if (linked > 3) api.heal(1);
        }
      } else if (o.t === "keg") kegStep(o, d, dt);
      else if (o.t === "spring" && api.factory(o) && o.sq > 0.9 && !o.lit) {
        o.lit = 1;
        fire8(o.x + V() * 0.6, o.y - (o.big ? 620 : 430), o.big ? 1.5 : 1, o.big ? "8" : ["ring", "snow"][Math.floor(o.x) % 2]);
        K.snd.play("boom");
      } else if (o.t === "spring" && o.sq < 0.1) o.lit = 0;
      else if (o.t === "ringgo" && !o.used && d < 0 && run) {
        o.used = 1;
        ringBegin();
      } else if (o.t === "wavego" && !o.used && d < 0) {
        o.used = 1;
        wave = { gap: LEFT() * 1.5, hits: K.st.hits, a: 0 };
        K.say(SAY.wave);
        K.snd.play("boom");
        K.cam.shake = 14;
      } else if (o.t === "ally") allyStep(o, d, dt);
      else if (o.t === "rock1" && o.zap && !o.gone && d < V() * 0.85 && d > 0) {
        // 雷さまの雷
        o.zapped = 1;
        K.fxs().push({ k: "ring", x: o.x, y: o.y - 30, t: 0, life: 0.35, big: 1 });
        bolts.push({ x: o.x, t: 0 });
        K.smash(o, "");
        K.snd.play("smash");
      } else if (o.t === "last" && !o.used && d < 0) {
        o.used = 1;
        last = { t: 0, p: 0, o, go: 0 };
        K.say(SAY.last);
        K.snd.play("item");
      }
    }
    for (const b of bolts) b.t += dt;
    bolts = bolts.filter((b) => b.t < 0.3);
    const m = K.C.ob.find((o) => o.t === "mtwin" && r.x > o.x - 60 && r.x < o.x2 + 700);
    m ? twinStep(m, dt) : (twin = null);
    if (wave) waveStep(dt);
    if (last) lastStep(dt);
  }
  let bolts = [];

  /* ── 3面：鏡 ── */
  const LEAD = () => (K.size.tall ? 215 : 320);
  function twinStep(m, dt) {
    const { r } = K;
    twin ||= { x: r.x - 120, y: 0, in: 0, pose: 0, fall: 0, m, hp: 3, cage: 0 };
    const q = twin;
    q.in = Math.min(1, q.in + dt * 0.8);
    const lead = LEAD();
    const out = r.x > m.x2;
    q.x = r.x + lerp(-140, lead, ease(q.in)) + (out ? (r.x - m.x2) * 0.3 : 0);
    q.pose = 0;
    q.h = 0;
    if (q.fall > 0) {
      q.fall -= dt;
      q.pose = 2;
      q.x -= Math.sin(clamp(q.fall / 1.1, 0, 1) * Math.PI) * 120;
    }
    // わなの上は、跳ぶ（1つめだけ、ころぶ）
    const w = V() * 0.34;
    for (const o of K.near) {
      if (o.t !== "mtrap" || q.cage === 1) continue;
      const d = q.x - o.x;
      if (o.first) {
        if (d > -8 && !o.up) {
          o.up = 0.01;
          q.fall = 1.1;
          K.burst(o.x, ground(o.x) - 30, "#bfe9ff", 20);
          K.snd.play("smash");
          tell("fell");
          setTimeout(() => K.mode === "run" && K.say(SAY.copy), 2100);
        }
      } else if (Math.abs(d) < w) {
        q.h = 118 * (1 - (d / w) ** 2);
        q.pose = 1;
        if (!o.mark && d > -w * 0.9) o.mark = 1;
      }
    }
    // つかまる
    if (!q.cage && m.cage < r.x && r.x < m.out) {
      q.cage = 1;
      q.hp = 3;
      q.ct = 0;
      K.say(SAY.cage);
      K.snd.play("boom");
      K.puff(q.x, ground(q.x), 26, 320);
    }
    if (q.cage === 1) {
      q.ct += dt;
      q.pose = 4;
      if (r.x > m.out) {
        q.cage = 2;
        K.say(SAY.self);
        K.burst(q.x, ground(q.x) - 60, "#bfe9ff", 26);
      }
    }
    q.y = ground(q.x) - q.h;
    if (q.cage === 2) q.pose = q.h ? 1 : q.thanks > 0 ? 5 : 0;
    if (q.thanks > 0) q.thanks -= dt;
  }
  function trapStep(o, d, dt) {
    const { r } = K;
    if (o.up) o.up = Math.min(1, o.up + dt * 7);
    if (Math.abs(d) < 19 && r.y > ground(o.x) - 24 && !o.hit && K.mode === "run") {
      o.hit = 1;
      o.up = o.up || 0.2;
      if (r.inv <= 0 && !K.safe()) K.hurt(null);
    }
  }
  function wallStep(o, d) {
    if (o.gone || d > V() * 2.4) return;
    tell("wall");
    if (d < 34) {
      breakWall(o);
      if (K.r.inv <= 0 && !K.safe()) K.hurt(null);
    }
  }
  function breakWall(o) {
    o.gone = 1;
    o.t0 = t;
    K.flash("#dff6ff", 0.8);
    K.cam.shake = 16;
    K.snd.play("boom");
    for (let i = 0; i < 8; i++) K.burst(o.x + rnd(-60, 60), ground(o.x) - rnd(20, 300), i % 2 ? "#bfe9ff" : "#ffffff", 9);
  }

  /* ── 5面：七夕 ── */
  function streamStep(o, d, dt) {
    const { r } = K;
    if (o.t === "tanz") {
      if (d > 0 && d < V() * 1.9 && !o.on) tell("tanz");
      // 当てられなくても、落ちる寸前に、のびてくる（つないだ数には入らない）
      if (!o.on && d < V() * 0.34) {
        o.on = 2;
        K.snd.play("dry");
      }
      if (o.on && o.rail.shut) {
        o.rail.x2 = Math.min(o.rail.full, o.rail.x2 + 2600 * dt);
        if (o.rail.x2 >= o.rail.full) o.rail.shut = 0;
      }
    } else if (r.on === "r" && r.rail === o && Math.random() < dt * 26) K.burst(r.x - 20, r.y, HUES[o.n % 7], 1);
  }

  /* ── 6面：火薬だる ── */
  function kegStep(o, d, dt) {
    if (o.gone || o.dud) return;
    if (d < V() * 1.75 && d > -40) {
      o.lit = (o.lit || 0) + dt;
      tell("keg");
      if (Math.random() < dt * 30) K.burst(o.x + 20, o.y - 92, "#ffd76a", 1);
    }
    if (o.lit && d < V() * 0.27) {
      o.gone = 1;
      fire8(o.x, o.y - 70, 0.7, "ring");
      K.puff(o.x, o.y - 30, 26, 420);
      K.cam.shake = 12;
      K.snd.play("boom");
      if (K.r.y > o.y - 128 && K.r.inv <= 0 && !K.safe()) K.hurt(null);
    }
  }

  /* ── 花火 ── */
  function fire8(x, y, s, kind = "ring", color) {
    fw.push({ x, y, s, kind, t: 0, c: color || HUES[Math.floor(rnd(0, 7))], c2: HUES[Math.floor(rnd(0, 7))] });
  }
  function paintFw() {
    for (const f of fw) {
      const u = clamp(f.t / 0.55, 0, 1);
      const R = (1 - (1 - u) ** 3) * 210 * f.s;
      const a = clamp((1.7 - f.t) / 0.9, 0, 1);
      K.glow(f.x, f.y, R * 1.5 + 60, "255,230,160", 0.4 * a);
      g.save();
      g.translate(f.x, f.y + f.t * f.t * 26);
      g.globalAlpha = a;
      g.lineCap = "round";
      const dot = (x, y, c, w) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, y, w * (0.6 + 0.4 * Math.sin(f.t * 30 + x)), 0, 7);
        g.fill();
      };
      if (f.kind === "8")
        for (let i = 0; i < 40; i++) {
          const q = (i / 40) * Math.PI * 2;
          const up = i < 20;
          const z = (i % 20) / 20;
          const c = z * Math.PI * 2;
          dot(Math.sin(c) * R * (up ? 0.42 : 0.52), (up ? -0.45 : 0.5) * R + Math.cos(c) * R * (up ? 0.42 : 0.52), q % 2 ? f.c : "#fff6c4", 7 * f.s);
        }
      else
        for (let i = 0; i < 26; i++) {
          const q = (i / 26) * Math.PI * 2;
          const k = f.kind === "snow" ? (i % 4 ? 0.55 : 1) : 1;
          const x = Math.cos(q) * R * k;
          const y = Math.sin(q) * R * k;
          g.strokeStyle = i % 2 ? f.c : f.c2;
          g.lineWidth = 5 * f.s;
          g.beginPath();
          g.moveTo(x * 0.62, y * 0.62);
          g.lineTo(x, y);
          g.stroke();
          dot(x, y, "#ffffff", 5 * f.s);
          if (i % 2) dot(x * 0.45, y * 0.45, f.c2, 5 * f.s);
        }
      g.restore();
    }
  }

  /* ── 8面：大雪崩 ── */
  const ALLY = {
    king: L("わしの肩を、使え！", "Use my shoulders!", "踩老夫的肩膀！"),
    yuki: L("……道なら、こおらせるわ。", "…I'll freeze you a path.", "……我來把路凍起來。"),
    count: L("夜空は、まかせたまえ。", "Leave the night sky to me.", "夜空就交給我。"),
    patch: L("おいらが、なげる！", "I'll throw you!", "我來丟妳！"),
    ai: L("道を、つくります。", "Creating a path.", "為您建立道路。"),
    thunder: L("岩は、わしが……へっくし！", "I'll get the rocks… ACHOO!", "岩石就由我……哈啾！"),
    moon: L("もちで、はねるのだ！", "Bounce on my mochi!", "用麻糬彈起來吧！"),
  };
  const met = new Set();
  function allyStep(o, d, dt) {
    if (o.used || d > V() * 1.15) return;
    o.used = 1;
    o.on = t;
    met.add(o.key);
    K.pop((o.key === "ai" ? api.ai() + "！　" : "") + ALLY[o.key], o.x + 40, ground(o.x) - 250, 1);
    K.burst(o.x, ground(o.x) - 120, "#ffe27a", 18);
    K.snd.play("item");
  }
  function waveStep(dt) {
    const w = wave;
    w.a = Math.min(1, w.a + dt * 1.2);
    if (w.end) {
      w.gap += (w.end ? 260 : 0) * dt;
      w.a -= dt * 2;
      if (w.a <= 0) wave = null;
      return;
    }
    const want = LEFT() * (last ? 0.62 : 0.78 + Math.sin(t * 0.7) * 0.1);
    w.gap += (want - w.gap) * Math.min(1, dt * (w.gap > want ? 1.2 : 0.22));
    if (K.st.hits > w.hits) {
      w.gap = Math.max(LEFT() * 0.34, w.gap - LEFT() * 0.34); // ぶつかると、せまってくる
      w.hits = K.st.hits;
    }
    if (Math.random() < dt * 3) K.cam.shake = Math.max(K.cam.shake, 8);
  }
  function lastStep(dt) {
    const q = last;
    const { r } = K;
    q.t += dt;
    if (q.go) {
      q.go += dt;
      if (q.go > 0.55 && !q.hit) {
        q.hit = 1;
        wave && (wave.end = 1);
        K.flash("#ffffff", 1);
        K.cam.shake = 22;
        K.snd.play("boom");
        K.snd.play("fever");
        for (let i = 0; i < 12; i++) K.puff(r.x - 420 + i * 30, ground(r.x - 420 + i * 30) - i * 14, 12, 620);
        setTimeout(() => K.mode === "run" && K.say(SAY.calm), 1200);
      }
      if (q.hit && q.go < 5 && Math.random() < dt * 2.4)
        fire8(r.x + rnd(-200, K.size.VW * 0.8), r.y - rnd(260, 520), rnd(0.8, 1.4), ["ring", "8", "snow"][Math.floor(rnd(0, 3))]);
      if (q.go > 8) ((last = null), (litUp = 1));
      return;
    }
    const hold = K.hold || api.gun()?.hold;
    const near = r.x > q.o.x2;
    if (hold || near) {
      q.p = Math.min(1, q.p + dt / (near ? 0.6 : 2.6));
      q.held = 1;
      if (Math.random() < dt * 30) K.burst(r.x + rnd(-60, 60), r.y - rnd(60, 200), HUES[Math.floor(rnd(0, 7))], 1);
    } else if (q.p >= 1 || q.held) {
      if (q.p >= 1) {
        q.go = 0.001;
        K.snd.play("spring");
        K.call(api.T.all, "", "gold");
      } else {
        // 早すぎた：少し、もどる
        q.held = 0;
        q.p = Math.max(0, q.p - 0.25);
        K.snd.play("dry");
      }
    } else q.p = Math.min(0.9, q.p + dt * 0.03);
    if (q.p >= 1 && !q.say) {
      q.say = 1;
      K.say(SAY.go);
      K.snd.play("pita", 5);
    }
    if (near && q.p >= 1) q.go = 0.001;
  }

  /* ── 雪玉が当たったとき。true＝雪玉は消える ── */
  function hit(s) {
    if (twin?.cage === 1 && Math.abs(twin.x - s.x) < 64 + s.r && s.y > ground(twin.x) - 190) {
      twin.hp -= s.pow >= 3 ? 2 : s.pow < 1 ? 0.5 : 1;
      K.burst(s.x, s.y, "#bfe9ff", 14);
      K.snd.play("smash");
      if (twin.hp <= 0) {
        saved = 1;
        twin.cage = 2;
        twin.thanks = 2.2;
        K.burst(twin.x, ground(twin.x) - 70, "#ffffff", 34);
        K.say(SAY.free);
        K.gain(2000, null);
        api.charge(4);
        K.snd.play("pita", 4);
      }
      return true;
    }
    for (const o of K.near) {
      if (o.t === "mwall" && !o.gone && Math.abs(o.x - s.x) < 30 + s.r && s.y > ground(o.x) - 330) {
        o.hp -= s.pow >= 3 ? 2 : s.pow < 1 ? 0.5 : 1;
        K.burst(s.x, s.y, "#dff6ff", 18);
        K.snd.play("smash");
        if (o.hp <= 0) (breakWall(o), K.gain(2000, null));
        return true;
      }
      if (o.t === "tanz" && !o.on && Math.abs(o.x - s.x) < 46 + s.r && Math.abs(o.y - s.y) < 74) {
        o.on = 1;
        linked++;
        K.pop(`${linked} / 4`, o.x, o.y - 70, 1);
        K.burst(o.x, o.y, HUES[o.n % 7], 22);
        K.gain(600, null);
        K.snd.play("item");
        return true;
      }
      if (o.t === "keg" && !o.gone && !o.dud && Math.abs(o.x - s.x) < 42 + s.r && s.y > o.y - 130) {
        o.dud = t || 0.01;
        K.puff(o.x, o.y - 80, 10, 120);
        K.pop(api.T.dud, o.x, o.y - 130, 1);
        K.gain(300, null);
        K.snd.play("star", 3);
        return true;
      }
    }
    return false;
  }

  /* ============================================================
     7面：土星の輪。おすと、輪のおもて⇔うら。自分だけの画面で動く
     ============================================================ */
  const RING = { T: 31, IN: 0.9, OUT: 1 };
  function ringBegin() {
    const list = [];
    const put = (u, side, k, o = {}) => list.push({ u, side, k, ...o });
    // u＝秒。はじめは星だけ → 岩 → 店 → こわす氷と岩 → はやい
    const lane = (a, b, side, step = 0.26) => {
      for (let u = a; u < b; u += step) put(u, side, "star");
    };
    lane(1.6, 3.2, 1);
    lane(3.7, 5, -1);
    put(5.6, 1, "rock");
    lane(5.4, 6.6, -1);
    put(7.2, -1, "rock");
    lane(7, 8.1, 1);
    put(8.7, 1, "rock");
    put(9.7, -1, "rock");
    put(10.7, 1, "rock");
    put(10.7, -1, "token");
    put(13.2, 1, "shop"); // 宇宙のレンタル店
    lane(12, 14.6, 1, 0.3);
    for (const u of [16.2, 18.4]) {
      // 両側に氷：どちらかを、雪玉でこわす
      put(u, 1, "ice");
      put(u, -1, u > 17 ? "ice" : "rock");
    }
    lane(16.6, 17.8, 1);
    let side = 1;
    for (let u = 20; u < 28; u += 0.86) {
      put(u, side, "rock");
      put(u, -side, Math.round(u * 10) % 3 ? "star" : "token");
      if (Math.round(u * 7) % 3 === 0) put(u + 0.43, -side, "star");
      side = Math.round(u * 13) % 4 ? -side : side;
    }
    lane(28.4, 30, 1, 0.2);
    away = { t: 0, side: 1, q: 1, s: 0, list, shots: [], n: 0, hitT: 0, hold: !!K.hold, fx: [], board: 0 };
    K.board();
    K.r.inv = 3;
    K.snd.play("wind");
    api.snap("fade");
  }
  const ringSpeed = (q) => (q.t > 19 ? 1.22 : 1);
  // 輪の、画面での高さ
  const ringY = (x) => {
    const { VH, HY } = K.size;
    const w = away.s + x;
    return lerp(HY * 1.02, VH * 0.5, 0.35) + Math.sin(w * 0.0031) * VH * 0.075 + Math.sin(w * 0.0013 + 1) * VH * 0.055;
  };
  const ringX = () => K.size.VW * (K.size.tall ? 0.22 : 0.26);
  const PX = () => Math.min(470, K.size.VW * 0.62 + 120); // 1秒に進む長さ
  function trip(dt) {
    const q = away;
    if (!q) return false;
    const { r } = K;
    const v = PX() * ringSpeed(q);
    q.t += dt;
    q.s += v * dt;
    q.u = (q.u || 0) + dt * ringSpeed(q);
    q.hitT = Math.max(0, q.hitT - dt);
    r.inv = 1.2;
    if (q.t > 1 && !q.told) {
      q.told = 1;
      K.say(SAY.ring);
    }
    // 押すたびに、うらがえる
    const press = !!K.hold;
    if (press && !q.hold && q.t > 0.4) {
      q.side = -q.side;
      K.snd.play("jump");
    }
    q.hold = press;
    q.q += clamp(q.side - q.q, -dt * 9, dt * 9);
    const x0 = ringX();
    for (const o of q.list) {
      if (o.gone) continue;
      const x = x0 + (o.u - q.u) * PX();
      o.px = x;
      if (x < -260) o.gone = 1;
      if (o.k === "shop") {
        if (o.u - q.u < 1.6 && !o.say) {
          o.say = 1;
          K.say(SAY.shop2);
          setTimeout(() => away && K.say(SAY.shop), 2300);
        }
        if (Math.abs(x - x0) < 30 && !q.board) {
          q.board = 1;
          K.snd.play("item");
          ringFx(q, x0, "★");
        }
        continue;
      }
      if (Math.abs(x - x0) > 38 || Math.sign(q.q) !== o.side || Math.abs(q.q) < 0.35) continue;
      if (o.k === "star" || o.k === "token") {
        o.gone = 1;
        q.n += o.k === "token" ? 5 : 1;
        K.st.stars++;
        K.gain(o.k === "token" ? 400 : 80 * (1 + q.board), null);
        K.snd.play(o.k === "token" ? "token" : "star", q.n % 8);
        if (o.k === "token") api.charge(1);
        ringFx(q, x, o.k === "token" ? "8" : "");
      } else if (!q.hitT) {
        o.gone = 1;
        q.hitT = 1.3;
        K.st.hits++;
        if (r.hp > 1 && K.maxHp() && !api.endless()) r.hp--;
        K.hearts();
        K.snd.play("down");
        K.cam.shake = 14;
        K.buzz(60);
        ringFx(q, x, "!");
      }
    }
    for (const s of q.shots) {
      s.x += 900 * dt;
      const o = q.list.find((p) => !p.gone && (p.k === "ice" || p.k === "rock") && p.side === s.side && Math.abs(p.px - s.x) < 34);
      if (o) {
        s.dead = 1;
        K.snd.play(o.k === "ice" ? "smash" : "guard");
        ringFx(q, o.px, o.k === "ice" ? "*" : "");
        if (o.k === "ice") {
          o.gone = 1;
          K.gain(300, null);
        }
      }
    }
    q.shots = q.shots.filter((s) => !s.dead && s.x < K.size.VW + 60);
    for (const f of q.fx) f.t += dt;
    q.fx = q.fx.filter((f) => f.t < 0.6);
    if (q.u > RING.T && !q.end) {
      q.end = 1;
      away = null;
      api.snap("fade");
      api.land(1); // 月のうら側へ
      K.snd.play("spring");
      return true;
    }
    return true;
  }
  const ringFx = (q, x, k) => q.fx.push({ x, side: Math.sign(q.q) || 1, k, t: 0 });
  function shoot() {
    const q = away;
    if (!q || q.cd > q.t) return;
    q.cd = q.t + 0.42;
    q.shots.push({ x: ringX() + 30, side: q.side });
    K.snd.play("throw");
  }
  function over() {
    const q = away;
    const { VW, VH } = K.size;
    const bg = IMG.bSaturn;
    g.fillStyle = "#0b1438";
    g.fillRect(0, 0, VW, VH);
    if (bg) {
      const z = Math.max(VH / (bg.height * 0.6), (VW * 1.15) / bg.width);
      g.drawImage(bg, -(bg.width * z - VW) * clamp(q.u / RING.T, 0, 1), -bg.height * z * 0.02, bg.width * z, bg.height * z);
      g.fillStyle = "rgba(8,16,54,.35)";
      g.fillRect(0, 0, VW, VH);
    }
    g.fillStyle = "#ffffff";
    for (let i = 0; i < 50; i++) {
      const x = ((((i * 197) % 997) / 997) * (VW + 200) - ((q.s * (0.05 + (i % 5) * 0.03)) % (VW + 200)) + VW + 200) % (VW + 200);
      g.globalAlpha = 0.4 + (i % 3) * 0.2;
      g.fillRect(x - 60, (((i * 331) % 991) / 991) * VH, 2 + (i % 3), 2 + (i % 3));
    }
    g.globalAlpha = 1;
    // 輪：何本も重ねる
    const line = (d, w, c, a = 1) => {
      g.globalAlpha = a;
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (let x = -20; x <= VW + 20; x += 16) g.lineTo(x, ringY(x) + d);
      g.stroke();
    };
    g.lineJoin = "round";
    line(0, 64, "#a9bff2", 0.16);
    line(0, 30, "#16264f");
    line(0, 23, "#c9d8f7");
    line(-5, 7, "#ffffff", 0.9);
    line(6, 4, "#8fa6e0", 0.9);
    line(-11, 3, "#eaf4ff");
    line(11, 3, "#eaf4ff");
    g.globalAlpha = 1;
    const ang = (x) => Math.atan((ringY(x + 12) - ringY(x - 12)) / 24);
    const at = (x, side, f) => {
      g.save();
      g.translate(x, ringY(x));
      g.rotate(ang(x));
      g.scale(1, side);
      f();
      g.restore();
    };
    const S1 = K.size.tall ? 0.78 : 1;
    for (const o of q.list) {
      if (o.gone || o.px === undefined || o.px > VW + 420) continue;
      at(o.px, o.side, () => {
        if (o.k === "star" || o.k === "token") {
          const s = o.k === "token" ? 46 : 38;
          g.scale(1, o.side);
          K.spr(o.k, 0, o.side > 0 ? -46 : 46, s / 46, 0, 0.5);
        } else if (o.k === "shop") {
          const im = IMG.qSshop;
          if (im) g.drawImage(im, -im.width * 0.3, -im.height * 0.6 - 10, im.width * 0.6, im.height * 0.6);
          const c = IMG.qClerk;
          if (c) g.drawImage(c, (Math.floor(q.t * 2) % 2) * 1150, 0, 230, 240, 70, -128, 115, 120);
        } else {
          const ice = o.k === "ice";
          K.glow(0, -44, 78, ice ? "150,235,255" : "190,170,255", ice ? 0.6 : 0.25);
          if (ice) cellDraw(IMG.qTrap, 230, 230, 0, -58, -106, 116, 116);
          else if (IMG.qBlock) g.drawImage(IMG.qBlock, (Math.round(o.u * 10) % 2) * 240, 1140, 240, 190, -52, -80, 104, 82);
        }
      });
    }
    for (const s of q.shots)
      at(s.x, s.side, () => {
        g.fillStyle = "#ffffff";
        g.strokeStyle = "#7fb2de";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(0, -50, 12, 0, 7);
        g.fill();
        g.stroke();
      });
    // やつもりん：うらがえる途中は、輪の外をくるっと回る
    const x = ringX();
    const mid = 1 - Math.abs(q.q);
    const sd = q.q >= 0 ? 1 : -1;
    if (!(q.hitT > 0 && Math.floor(q.t * 15) % 2)) {
      g.save();
      g.translate(x, ringY(x));
      g.rotate(ang(x));
      if (q.board) K.glow(0, -40 * sd, 110, "255,226,122", 0.35);
      g.translate(0, sd * (-13 - mid * 54));
      g.scale(1, sd);
      K.rider(0, 0, mid * 0.9, S1, mid > 0.2 ? "tuck" : "land");
      g.restore();
    }
    for (const f of q.fx)
      at(f.x, f.side, () => {
        const u = f.t / 0.6;
        g.globalAlpha = 1 - u;
        g.strokeStyle = f.k === "!" ? "#ff6b7c" : f.k === "*" ? "#bff1ff" : "#ffe27a";
        g.lineWidth = 7 * (1 - u) + 1;
        g.beginPath();
        g.arc(0, -46, 20 + u * 64, 0, 7);
        g.stroke();
      });
    g.globalAlpha = 1;
    // のこり
    g.fillStyle = "#0b245099";
    g.fillRect(VW * 0.5 - 90, VH - 30, 180, 8);
    g.fillStyle = "#ffe27a";
    g.fillRect(VW * 0.5 - 90, VH - 30, 180 * clamp(q.u / RING.T, 0, 1), 8);
  }

  /* ============================================================
     絵
     ============================================================ */
  const cellDraw = (im, w, h, i, x, y, dw, dh) => im && g.drawImage(im, i * w, 0, w, h, x, y, dw, dh);
  // 物を、その場所に描く。true＝描いた
  function thing(o) {
    if (o.t === "rail" && o.stream) return (stream(o), true);
    if (o.t === "beam" && o.kind === "kusu") {
      const s = 0.62;
      g.save();
      g.translate(o.x, o.y);
      g.rotate(Math.sin(t * 1.7 + o.n) * 0.07);
      g.strokeStyle = "#8a5a38";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(0, -300 * s);
      g.lineTo(0, -900);
      g.stroke();
      cellDraw(IMG.qKusu, 150, 300, o.n % 5, -75 * s, -300 * s, 150 * s, 300 * s);
      g.restore();
      return true;
    }
    if (o.t === "tanz") {
      if (o.on === 1) return true;
      g.save();
      g.translate(o.x, o.y);
      K.glow(0, 0, 78, "255,240,150", o.on ? 0.1 : 0.55 + Math.sin(t * 7) * 0.2);
      g.rotate(Math.sin(t * 2.3 + o.n) * 0.16);
      g.globalAlpha *= o.on ? 0.35 : 1;
      cellDraw(IMG.qTanz, 150, 200, o.n % 4, -42, -60, 84, 112);
      g.restore();
      return true;
    }
    if (o.t === "mtrap") {
      const y = ground(o.x);
      g.save();
      g.translate(o.x, y + 5);
      g.rotate(Math.atan(slope(o.x)));
      if (o.up) cellDraw(IMG.qTrap, 230, 230, 0, -40, -76 * o.up, 80, 80 * o.up);
      else if (o.mark) {
        // 鏡の子が跳んだ所：光る弓なりの線
        g.globalAlpha = 0.75;
        g.strokeStyle = "#9fe8ff";
        g.lineWidth = 5;
        g.setLineDash([3, 13]);
        g.lineCap = "round";
        const w = V() * 0.34;
        g.beginPath();
        for (let i = 0; i <= 12; i++) {
          const d = (i / 6 - 1) * w;
          g.lineTo(d, -20 - 118 * (1 - (d / w) ** 2));
        }
        g.stroke();
        g.setLineDash([]);
      } else {
        g.globalAlpha = 0.18 + Math.max(0, Math.sin(t * 5 + o.x)) * 0.16;
        cellDraw(IMG.qTrap, 230, 230, 3, -22, -40, 44, 44);
      }
      g.restore();
      return true;
    }
    if (o.t === "mwall") {
      if (o.gone) return true;
      const y = ground(o.x);
      const i = o.hp >= 3 ? 0 : o.hp > 1 ? 1 : 2;
      K.glow(o.x, y - 150, 220, "170,230,255", 0.4);
      cellDraw(IMG.qMirror, 330, 360, i, o.x - 150, y - 318, 300, 327);
      return true;
    }
    if (o.t === "keg") {
      if (o.gone) return true;
      g.save();
      g.translate(o.x, o.y + 6);
      g.rotate(Math.atan(slope(o.x)) + (o.lit && !o.dud ? Math.sin(t * 44) * 0.03 : 0));
      if (o.lit && !o.dud) K.glow(0, -50, 90 + o.lit * 30, "255,120,60", 0.4 + Math.sin(t * 16) * 0.2);
      g.globalAlpha *= o.dud ? 0.6 : 1;
      cellDraw(IMG.qKeg, 200, 200, 0, -46, -88, 92, 92);
      if (!o.dud) {
        g.strokeStyle = "#8a5a38";
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(2, -68);
        g.quadraticCurveTo(6, -92, 20, -92);
        g.stroke();
        if (o.lit) {
          g.fillStyle = "#ffd23f";
          g.strokeStyle = "#ff6a1f";
          g.lineWidth = 4;
          g.beginPath();
          const q = 12 + Math.sin(t * 30) * 3;
          for (let i = 0; i < 10; i++)
            g.lineTo(20 + Math.cos((i * Math.PI) / 5) * (i % 2 ? q * 0.5 : q), -94 + Math.sin((i * Math.PI) / 5) * (i % 2 ? q * 0.5 : q));
          g.closePath();
          g.stroke();
          g.fill();
        }
      }
      g.restore();
      return true;
    }
    if (o.t === "spring" && api.factory(o)) {
      // 打ち上げ筒
      const z = o.big ? 1.45 : 1;
      g.save();
      g.translate(o.x, o.y + 10);
      const sq = o.sq || 0;
      g.scale(z * (1 + sq * 0.1), z * (1 - sq * 0.22));
      const l = g.createLinearGradient(-34, 0, 34, 0);
      l.addColorStop(0, "#c98a4e");
      l.addColorStop(0.5, "#f0bf7c");
      l.addColorStop(1, "#8a5228");
      g.fillStyle = l;
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(-34, 2);
      g.lineTo(-30, -62);
      g.lineTo(30, -62);
      g.lineTo(34, 2);
      g.closePath();
      g.fill();
      g.stroke();
      for (const y of [-14, -46]) {
        g.strokeStyle = "#d8392f";
        g.lineWidth = 9;
        g.beginPath();
        g.moveTo(-32, y);
        g.lineTo(32, y);
        g.stroke();
      }
      g.fillStyle = sq > 0.3 ? "#ffe27a" : "#3b2a22";
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.beginPath();
      g.ellipse(0, -62, 31, 9, 0, 0, 7);
      g.fill();
      g.stroke();
      g.restore();
      if (sq > 0.2) K.glow(o.x, o.y - 70 * z, 130, "255,190,90", sq * 0.8);
      return true;
    }
    if (o.t === "kid") {
      // ひさしを開けて、手をふる。乗ると、よろこんで飛んでいく
      const d = o.deck;
      const on = d.solid;
      if (K.r.x > o.x + 20) o.go = (o.go || 0) + 1 / 60;
      const u = o.go || 0;
      const y = d.y + (o.x - d.x) * (d.k || 0) - 46 - (on ? Math.abs(Math.sin(t * 6 + o.i)) * 12 : 0) - u * 60;
      g.save();
      g.globalAlpha *= clamp(1.6 - u, 0, 1);
      cellDraw(IMG.qLost, 190, 190, u ? 4 : on ? 5 : o.i % 2 ? 1 : 3, o.x + u * 120 - 46, y - 50, 92, 92);
      g.restore();
      return true;
    }
    if (o.t === "doll") {
      // からくり人形：火がつくと、あわてて逃げる
      const keg = K.near.find((q) => q.t === "keg" && q.x < o.x && o.x - q.x < V() * 0.5);
      const hot = keg?.lit && !keg.dud;
      if (hot || o.run) o.run = (o.run || 0) + 1 / 60;
      const x = o.x + Math.min(o.run || 0, 3) * 330;
      const y = ground(x);
      if (K.isHole(x)) return true;
      cellDraw(
        IMG.qKarakuri,
        230,
        250,
        o.run ? (Math.floor(t * 8) % 2 ? 3 : 4) : o.n % 3,
        x - 58,
        y - 112 - (o.run ? Math.abs(Math.sin(t * 16)) * 10 : 0),
        115,
        125,
      );
      return true;
    }
    if (o.t === "ally") return (allyDraw(o), true);
    return ["talk", "mtwin", "tend", "ringgo", "wavego", "last"].includes(o.t);
  }
  function stream(o) {
    const len = o.x2 - o.x;
    if (len < 6) return;
    const on = K.r.on === "r" && K.r.rail === o;
    g.save();
    g.translate(o.x, o.y);
    g.transform(1, o.k, 0, 1, 0, 0);
    const n = 26;
    const C = ["#ff7fb0", "#ffd76a", "#8ff0d0", "#6bc6ff"];
    const wv = (x) => Math.sin(x * 0.013 - t * 4) * 5 * Math.min(1, x / 120);
    C.forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      for (let j = 0; j <= n; j++) g.lineTo((len * j) / n, i * 11 + (i ? wv((len * j) / n) * (i / 3) : 0));
      for (let j = n; j >= 0; j--) g.lineTo((len * j) / n, (i + 1) * 11 + 1 + wv((len * j) / n) * ((i + 1) / 3));
      g.fill();
    });
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.beginPath();
    for (let j = 0; j <= n; j++) g.lineTo((len * j) / n, 0);
    g.stroke();
    g.beginPath();
    for (let j = 0; j <= n; j++) g.lineTo((len * j) / n, 45 + wv((len * j) / n) * 1.3);
    g.stroke();
    g.strokeStyle = on ? "#ffffff" : "#fff3c4";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(4, -3);
    g.lineTo(len - 4, -3);
    g.stroke();
    // くす玉
    cellDraw(IMG.qKusu, 150, 300, o.n % 5, -44, -62, 88, 176);
    g.restore();
    if (on) K.glow(K.r.x, K.r.y, 120, "255,230,160", 0.5);
  }
  function allyDraw(o) {
    const d = api.boss(o.key);
    const im = IMG[d.art];
    if (!im) return;
    const e = o.on ? clamp((t - o.on) / 0.35, 0, 1) : 0;
    const hop = o.on ? Math.sin(e * Math.PI) * 60 : Math.abs(Math.sin(t * 4 + o.x)) * 8;
    g.save();
    g.translate(o.x + 30, ground(o.x + 30) + 4 - hop);
    api.sprite(im, d.art, null, d.h * (d.size || 1.2) * 0.86, 0, 5);
    g.restore();
  }
  // 地面とやつもりんの間
  function back() {
    if (wave) paintWave();
  }
  function paintWave() {
    const w = wave;
    const x0 = K.r.x - w.gap;
    const a = clamp(w.a, 0, 1);
    g.save();
    g.globalAlpha = a;
    const T0 = t;
    const H = K.size.VH * (last ? 1.05 : 0.86);
    const f = g.createLinearGradient(x0 - 800, 0, x0 + 60, 0);
    f.addColorStop(0, "#8fb6e2");
    f.addColorStop(1, "#dcecfb");
    g.fillStyle = f;
    const base = ground(x0) + 60;
    g.beginPath();
    g.moveTo(x0 - 1100, ground(x0 - 1100) + 4);
    g.lineTo(x0 - 1100, base - H * 1.1);
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      g.lineTo(x0 - 700 + u * 720 + Math.sin(T0 * 5 + i * 1.7) * 18, base - H * (1 - u ** 2.2) - Math.sin(T0 * 6 + i) * 14);
    }
    for (let x = x0 + 40; x > x0 - 1100; x -= 60) g.lineTo(x, K.isHole(x) ? base + 260 : ground(x) + 4);
    g.fill();
    for (let i = 0; i < 46; i++) {
      const u = ((i * 97) % 100) / 100;
      const px = x0 - 640 + u * 690 + Math.sin(T0 * 5 + i) * 16;
      const py = base - H * (1 - u ** 2.2) * (((i * 61) % 100) / 100) - 16;
      g.fillStyle = ["#b9d5f2", "#d6e8fa", "#eef6ff", "#ffffff"][i % 4];
      g.beginPath();
      g.arc(px, py, (44 + ((i * 37) % 46)) * (1 + Math.sin(T0 * 7 + i * 2.3) * 0.12), 0, 7);
      g.fill();
    }
    g.restore();
  }
  // やつもりんより手前
  function draw() {
    if (twin) paintTwin();
    for (const b of bolts) {
      g.save();
      g.globalAlpha = 1 - b.t / 0.3;
      const y = ground(b.x);
      for (const [w, c] of [
        [20, "#8f6bff"],
        [9, "#fff7b0"],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        for (let i = 0; i <= 7; i++) g.lineTo(b.x + (i % 2 ? 24 : -20) * (1 - i / 9), y - 620 + i * 89);
        g.stroke();
      }
      g.restore();
    }
    if (last) paintLast();
    paintFw();
  }
  function paintTwin() {
    const q = twin;
    const im = IMG.qTwin;
    if (!im || q.x > K.r.x + K.size.VW) return;
    const i = q.pose;
    const k = 145 / 500;
    g.save();
    g.globalAlpha = clamp(q.in * 2, 0, 1) * 0.94;
    g.translate(q.x, q.y);
    K.glow(0, -50, 100, "150,225,255", 0.45);
    g.rotate(Math.atan(slope(q.x)) * (q.h ? 0.4 : 1));
    g.drawImage(im, (i % 3) * 500, i > 2 ? 480 : 0, 500, 480, -250 * k, -450 * k, 500 * k, 480 * k);
    g.restore();
    if (q.cage === 1) {
      const d = Math.min(1, q.ct * 4);
      g.save();
      g.translate(q.x, ground(q.x) + 6);
      g.rotate(Math.atan(slope(q.x)));
      cellDraw(IMG.qTrap, 230, 230, q.hp > 1.4 ? 1 : 2, -74, -150 - (1 - d) * 300, 148, 156);
      g.restore();
      for (let i = 0; i < 3; i++) {
        g.fillStyle = i < Math.ceil(q.hp) ? "#7fd6ff" : "#0b245077";
        g.strokeStyle = "#fff";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(q.x - 24 + i * 24, ground(q.x) - 176, 8, 0, 7);
        g.fill();
        g.stroke();
      }
    }
  }
  function paintLast() {
    const q = last;
    const { r } = K;
    const all = ["king", "yuki", "count", "patch", "ai", "thunder", "moon"];
    // みんなが、うしろにならぶ
    const inn = clamp(q.t * 0.9, 0, 1) * (q.go > 5 ? clamp(7.5 - q.go, 0, 1) : 1);
    all.forEach((key, i) => {
      const d = api.boss(key);
      const im = IMG[d.art];
      if (!im) return;
      const x = r.x + 110 + i * 74;
      g.save();
      g.globalAlpha = inn;
      g.translate(x, ground(x) + 4 - Math.abs(Math.sin(t * 8 + i)) * 14);
      g.scale(q.go ? 1 : -1, 1);
      api.sprite(im, d.art, null, d.h * 0.5, 0, 5);
      g.restore();
    });
    for (const [i, key] of ["crown", "mic"].entries()) {
      g.save();
      g.globalAlpha = inn;
      const x = r.x - 74 - i * 70;
      g.translate(x, ground(x) + 4 - Math.abs(Math.sin(t * 8 + i + 2)) * 12);
      api.pal(key);
      g.restore();
    }
    if (q.hit) return;
    const R = 26 + q.p * 92;
    const fly = q.go ? clamp(q.go / 0.55, 0, 1) : 0;
    const x = lerp(r.x + 10, r.x - (wave?.gap || 400), fly);
    const y = r.y - 120 - R - Math.sin(fly * Math.PI) * 120;
    K.glow(x, y, R * 2.2, "255,240,170", 0.4 + q.p * 0.5);
    api.snowball(x, y, R, t * 3);
    for (let i = 0; i < 8; i++) {
      const a = t * (2 + q.p * 4) + (i * Math.PI) / 4;
      if (i / 8 > q.p + 0.02) continue;
      g.fillStyle = HUES[i % 7];
      g.strokeStyle = "#fff";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x + Math.cos(a) * (R + 22), y + Math.sin(a) * (R + 22), 10, 0, 7);
      g.fill();
      g.stroke();
    }
    if (q.go) return;
    // ためた量
    g.lineWidth = 12;
    g.strokeStyle = "#0b2450aa";
    g.beginPath();
    g.arc(x, y, R + 44, 0, 7);
    g.stroke();
    g.strokeStyle = q.p >= 1 ? "#e6ff7c" : "#ffd23f";
    g.lineWidth = 8;
    g.beginPath();
    g.arc(x, y, R + 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * q.p);
    g.stroke();
  }
  const art = {
    qTwin: "twin",
    qMirror: "mirror",
    qTrap: "trap",
    qKusu: "kusu",
    qTanz: "tanz",
    qKeg: "keg",
    qKarakuri: "karakuri",
    qRocket2: "rocket2",
    qClerk: "clerk",
    qSshop: "sshop",
    bSaturn: "b-saturn",
    bMirror: "b-mirror",
    bTana: "b-tana",
    bFactory: "b-factory",
    bLit: "b-lit",
    bDusk: "b-dusk",
    bJuhyo: "b-juhyo",
    bShop: "b-shop",
    bShopd: "b-shopd",
    qLost: "lost",
  };
  const NEED = {
    2: ["qTwin", "qMirror", "qTrap"],
    3: ["qLost"],
    4: ["qKusu", "qTanz"],
    5: ["qKeg", "qKarakuri", "qRocket2"],
    6: ["bSaturn", "qClerk", "qSshop", "qTrap"],
  };
  const needs = (n) => (n === 7 ? ["king", "yuki", "count", "patch", "ai", "thunder", "moon"].map((k) => api.boss(k).art) : NEED[n] || []);
  return {
    art: Object.fromEntries(Object.entries(art).map(([k, v]) => [k, "quest/" + v])),
    course,
    needs,
    ready,
    step,
    hit,
    thing,
    back,
    draw,
    trip,
    over,
    shoot,
    fire8,
    get saved() {
      return saved;
    },
    get lit() {
      return last?.hit ? clamp(last.go - 1, 0, 1) : litUp;
    },
    get away() {
      return !!away;
    },
    get chased() {
      return !!wave && !wave.end;
    },
    get busy() {
      return !!last && !last.go;
    },
    // 自動プレイ用
    get now() {
      return { twin, away, wave, last, ringX: away && ringX(), PX: away && PX() };
    },
  };
}
