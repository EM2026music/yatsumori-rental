/* 冒険06「からくり屋敷」
   屋根から中へ飛びこむと、建物を横から切った、人形の家みたいな画面になる。全体を見せてから、ぐっと近づいて、カメラがついていく。
   目的は1つ：花火玉（ball）を集めて、いちばん下の大筒に入れる。集めた数だけ、最後に花火が上がる。
   しかけは、1つの階に1つ。先に「どう動くか」を見せてから、自分の番が来る。
     0 人形をとびこえる ／ 1 くるっと開く赤い床（人形が先に落ちて見せる） ／ 2 ふすまがつぎつぎ開いて、奥から大だるま
     3 天井の高い大広間。ざぶとんの山で大ジャンプ ／ 4 大筒に、花火玉を入れて、空へ
   ぶつかる・落ちる＝ハートが1つへって、花火玉を1こ落とす（最後の1つのハートは、へらない）。落ちた時は、穴の手前から。
   場所は、階（f＝0が上）と、その階の入り口からの距離（p＝0〜BW）で持つ。大きさは画面に関係なく、いつも同じ。yatsumorin-quest.js の TRIP から呼ぶ */
"use strict";
function makeKarakuri(K, L, api) {
  const { g, clamp, lerp, ground } = K;
  const INK = "#2a1a2e";
  const T = {
    call: L("からくり屋敷！", "TRICK MANSION!", "機關屋敷！"),
    how: L("花火玉を、あつめよう！", "Collect the fireworks!", "收集煙火球吧！"),
    red: L("赤い床は、とびこえて！", "Jump over the red floor!", "跳過紅色的地板！"),
    many: (n) => L(`花火、${n}発！`, `${n} FIREWORKS!`, `煙火${n}發！`),
  };
  const TIME = [1.15, 120]; // コースの上で見せる秒。終わりは、空へ出た時に決める
  const BW = 1500;
  const SPEED = 268;
  const END = 150; // 階のはしの、下へおりる穴
  const TUBE = 1010;
  const FLOOR = [
    { h: 250, kind: "attic" },
    { h: 250, kind: "shoji" },
    { h: 250, kind: "red" },
    { h: 480, kind: "hall" },
    { h: 270, kind: "cellar" },
  ];
  let sum = 0;
  for (const q of FLOOR) {
    q.top = sum;
    sum += q.h;
  }
  const LOW = sum;
  const LAST = FLOOR.length - 1;
  const HUE = ["#ff6b6b", "#ffd23f", "#6bd0ff", "#ff9bd2", "#b6ff4a", "#ffb35c", "#c79bff", "#7df3d0"];
  const GRAV = 2315;
  const JUMP = 833;
  const ease = (a, b, v) => {
    const q = clamp((v - a) / (b - a), 0, 1);
    return q * q * (3 - 2 * q);
  };
  const noise = (n) => {
    const q = Math.sin(n * 91.7) * 43758.5453;
    return q - Math.floor(q);
  };
  const dir = (f) => (f % 2 ? -1 : 1);
  const X = (f, p) => (dir(f) > 0 ? p : BW - p);
  const P = (f, x) => (dir(f) > 0 ? x : BW - x);
  const Y = (f, p) => FLOOR[f].top + FLOOR[f].h - 20 + (p / BW - 0.5) * 16; // 床。進むほうへ、少し下る

  /* ── しかけの並び ── */
  const PANEL = [
    [330, 620],
    [620, 910],
    [910, 1330],
  ];
  function course() {
    const list = [];
    const ball = (f, p, h) => list.push({ k: "ball", f, p, h, n: list.filter((q) => q.k === "ball").length });
    const doll = (f, p, a) => list.push({ k: "doll", f, p, a });
    const flip = (p, demo) => list.push({ k: "flip", f: 1, p, w: 112, q: 0, demo });
    ball(0, 460, 46);
    doll(0, 780, 1);
    ball(0, 780, 168);
    doll(0, 1120, 2);
    flip(600, 1);
    ball(1, 656, 158);
    flip(1000, 0);
    ball(1, 1056, 158);
    ball(2, 500, 46);
    doll(2, 800, 5);
    list.push({ k: "daruma", f: 2, p: 1240, rot: 0 });
    ball(2, 1010, 172);
    list.push({ k: "pad", f: 3, p: 400, sq: 0 }, { k: "pad", f: 3, p: 860, sq: 0 });
    ball(3, 540, 372);
    ball(3, 1000, 372);
    return list;
  }

  /* ── うごき ── */
  function step(trip, dt, on) {
    const h = (trip.h ??= { f: 0, x: 110, y: -190, vy: 0, on: 0, mode: "run", t: 0, bag: [], open: [9, 9, 9], demo: { p: 480, y: 0, vy: 0, st: 0 } });
    h.t += dt;
    h.hurt = Math.max(0, (h.hurt || 0) - dt);
    h.safe = Math.max(0, (h.safe || 0) - dt);
    const tap = on && !h.was;
    h.was = on;
    h.want = tap ? 0.14 : Math.max(0, (h.want || 0) - dt);
    for (const q of trip.list) {
      if (q.k === "flip") q.q = clamp(q.q + (q.open ? dt * 6 : -dt * 4), 0, 1);
      if (q.k === "pad") q.sq += (0 - q.sq) * Math.min(1, dt * 7);
    }
    if (h.mode === "run") run(trip, h, dt);
    else if (h.mode === "back") back0(h, dt);
    else launch(trip, h, dt);
    h.p = P(h.f, h.x); // 自動プレイ用
    look(h, dt);
  }
  // ハートが1つへって、花火玉を1こ落とす
  function pain(trip, h) {
    if (h.safe > 0) return;
    h.safe = 1.1;
    h.hurt = 0.6;
    api.lose();
    if (h.bag.length) {
      const c = h.bag.pop();
      trip.n = h.bag.length;
      h.drop = { c, x: h.x, y: h.y - 60, vx: -dir(h.f) * 130, vy: -420, t: 0 };
    }
  }
  function run(trip, h, dt) {
    const d = dir(h.f);
    h.x = clamp(h.x + d * SPEED * dt * (h.hurt > 0.35 ? 0.6 : 1) * ease(1.1, 1.7, h.t), 62, BW - 62);
    const p = P(h.f, h.x);
    const fy = Y(h.f, p);
    const hole = trip.list.find((q) => q.k === "flip" && q.open && q.f === h.f && p > q.p + 6 && p < q.p + q.w - 6);
    const end = p > BW - END && h.f < LAST;
    if (h.on && (hole || end)) {
      h.on = 0;
      h.vy = 0;
      h.late = 0.09;
    }
    h.late = Math.max(0, (h.late || 0) - dt);
    if (h.want > 0 && (h.on || h.late > 0) && !end) {
      h.want = h.late = 0;
      h.on = 0;
      h.vy = -JUMP;
      K.snd.play("jump");
      K.snd.play("spring");
    }
    if (h.on) h.y = fy;
    else {
      const was = h.y;
      h.vy += GRAV * dt;
      h.y += h.vy * dt;
      if (!hole && !end && h.vy > 0 && was <= fy + 8 && h.y >= fy) {
        h.y = fy;
        h.on = 1;
        h.vy = 0;
        h.land = h.t;
        K.snd.play("land", 1);
      } else if (hole && h.y > fy + 95) {
        // 赤い床に落ちた：人形が、ばねで穴の手前へもどしてくれる
        pain(trip, h);
        hole.open = 0;
        h.mode = "back";
        h.bt = 0;
        h.from = [h.x, h.y];
        hole.miss = (hole.miss || 0) + 1;
        if (!h.tip) h.tip = h.t; // はじめて落ちた時だけ、教える
        h.to = X(h.f, hole.miss > 2 ? hole.p + hole.w + 50 : hole.p - 210); // 3回落ちたら、向こう側へ
        K.snd.play("guard");
        K.snd.play("spring");
        return;
      } else if (end && h.y > fy + 70) {
        h.f++; // 下の階へ
        h.in = h.t;
      }
    }
    items(trip, h, dt);
    if (h.f === LAST && P(h.f, h.x) > TUBE - 150) {
      h.mode = "in";
      h.t0 = h.t;
      h.x0 = h.x;
      h.y0 = h.y;
      K.snd.play("spring");
    }
  }
  function back0(h, dt) {
    h.bt += dt;
    const u = clamp(h.bt / 0.75, 0, 1);
    h.x = lerp(h.from[0], h.to, u);
    h.y = lerp(h.from[1], Y(h.f, P(h.f, h.to)), u) - Math.sin(u * Math.PI) * 150;
    h.spin = u * Math.PI * 2;
    if (u === 1) Object.assign(h, { mode: "run", on: 1, vy: 0, spin: 0, land: h.t });
  }
  function items(trip, h, dt) {
    const p = P(h.f, h.x);
    const up = Y(h.f, p) - h.y; // 床からの高さ
    if (h.f === 1) demo(trip, h.demo, dt);
    if (h.f === 2)
      PANEL.forEach(([a], i) => {
        // 近づくと、ふすまが開く
        if (h.open[i] === 9 && p > a - 300 && h.on) {
          h.open[i] = 0;
          K.snd.play("stomp");
          K.snd.play(i === 2 ? "warn" : "land", 1);
        }
      });
    h.open = h.open.map((v) => (v === 9 ? 9 : Math.min(1, v + dt * 5)));
    for (const q of trip.list) {
      if (q.f !== h.f) continue;
      const far = Math.abs(p - q.p);
      if (q.k === "flip") {
        if (!q.open && !q.demo && p > q.p - 260) q.shake = h.t;
        if (!q.open && (!q.demo || q.shown) && p > q.p - 130 && p < q.p + 20) {
          q.open = 1;
          K.snd.play("stomp");
        }
      } else if (q.k === "ball") {
        if (!q.got && far < 48 && Math.abs(up + 48 - q.h) < 72) {
          q.got = 1;
          h.bag.push(HUE[q.n % 8]);
          trip.n = h.bag.length;
          trip.pop = trip.t;
          K.gain(200, null);
          K.snd.play("trick", Math.min(4, trip.n));
        }
      } else if (q.k === "doll") {
        if (!q.hit && far < 36 && up < 58) {
          q.hit = h.t;
          h.on = 0;
          if (up > 26 && h.vy > 0) {
            // 上からふむと、ぴょん
            h.vy = -JUMP * 0.95;
            K.gain(100, null);
            K.snd.play("spring");
          } else {
            h.vy = -JUMP * 0.8;
            pain(trip, h);
          }
        }
      } else if (q.k === "daruma") {
        if (h.open[2] < 0.6 || h.open[2] === 9) continue;
        q.p -= 150 * dt;
        q.rot += (150 / 44) * dt;
        if (!q.hit && far < 62 && up < 74) {
          q.hit = h.t;
          h.on = 0;
          h.vy = -JUMP * 0.95;
          pain(trip, h);
        }
      } else if (q.k === "pad" && !q.used && far < 44 && up < 62 && h.vy >= 0) {
        q.used = 1;
        q.sq = 1;
        h.on = 0;
        h.y = Y(h.f, p) - 50;
        h.vy = -1200;
        K.gain(100, null);
        K.snd.play("spring");
        K.snd.play("lift");
      }
    }
  }
  // お手本の人形：赤い床にのって、落ちて見せる
  function demo(trip, m, dt) {
    const q = trip.list.find((o) => o.demo);
    if (m.st === 0) {
      m.p += 105 * dt;
      if (m.p > q.p + q.w * 0.5) {
        m.st = 1;
        q.open = 1;
        q.shown = 1;
        K.snd.play("stomp");
      }
    } else if (m.y < 400) {
      m.vy += 1300 * dt;
      m.y += m.vy * dt;
    }
  }

  // 大筒に入る（0.5）→ 花火玉が、つぎつぎ筒へ（〜1.5）→ 火がつく → 打ち上げ（FIRE）
  const FIRE = 2.1;
  function launch(trip, h, dt) {
    const t = h.t - h.t0;
    const x = X(LAST, TUBE);
    const y = Y(LAST, TUBE);
    if (t < 0.5) {
      const u = t / 0.5;
      h.x = lerp(h.x0, x, u);
      h.y = lerp(h.y0, y - 90, u) - Math.sin(u * Math.PI) * 90;
      return;
    }
    if (!h.in2) {
      h.in2 = 1;
      K.snd.play("land", 1);
    }
    h.x = x;
    h.y = y - 68;
    const put = clamp(Math.floor((t - 0.75) / 0.11) + 1, 0, h.bag.length);
    if (put > (h.put || 0)) {
      h.put = put;
      K.snd.play("trick", Math.min(4, put));
    }
    if (t > 1.45 && !h.fuse) {
      h.fuse = 1;
      K.snd.play("warn");
    }
    if (t < FIRE) return;
    if (!h.fly) {
      h.fly = 1;
      K.snd.play("boom");
      K.snd.play("bolt");
      K.flash("#fff3c0", 0.6);
      K.gain(500 + 300 * h.bag.length, null);
    }
    // 屋根をぬけて（0.5）、花火の中（〜2.6）、雲をつきぬけて（〜4.3）、雲の上へ
    const u = t - FIRE;
    h.up = u;
    h.y = lerp(y - 68, -260, clamp(u / 0.5, 0, 1) ** 1.5); // まっすぐ真上へ
    h.big = ease(0.5, 1.5, u);
    h.lift = K.size.VH * (ease(0.45, 1.5, u) * 0.36 + Math.max(0, u - 2.45) ** 2 * 1.1); // 家が、下へ遠ざかる
    const n = clamp(Math.floor((u - 0.5) / 0.17) + 1, 0, h.bag.length);
    if (n > (h.shot || 0)) {
      if (!h.shot) {
        K.snd.play("fever");
        K.call(T.many(h.bag.length), "", "gold");
      }
      h.shot = n;
      K.snd.play(n % 2 ? "boom" : "smash");
    }
    if (u > 2.5 && !h.wind) {
      h.wind = 1;
      K.snd.play("wind");
    }
    if (u > 4.4) trip.T = Math.min(trip.T, trip.t);
  }

  /* カメラ：全体 → ぐっと近づく → 大筒に火がつくころ、また全体。
     ジャンプでは上下に動かさない（床の高さに合わせる）。h.view＝[倍率, 中心x, 中心y] */
  function look(h, dt) {
    const { VW, VH, tall } = K.size;
    const z0 = Math.min((VW * 0.94) / (BW + 130), (VH * (tall ? 0.6 : 0.74)) / (LOW + 190));
    const z1 = tall ? Math.min(VW / 440, (VH * 0.26) / 250) : (VH * 0.36) / 250;
    const w = VW / z1 / 2;
    const tx = clamp(h.x + dir(h.f) * w * 0.36, w - 40, BW + 40 - w);
    const ty = Y(h.f, BW / 2) - ((tall ? 0.6 : 0.76) - 0.5) * (VH / z1);
    h.cx ??= tx;
    h.cy ??= ty;
    h.cx += (tx - h.cx) * (1 - Math.exp(-dt * 3.4));
    h.cy += (ty - h.cy) * (1 - Math.exp(-dt * 4));
    const k = ease(0.75, 1.6, h.t) * (h.mode === "in" ? 1 - ease(1.35, FIRE, h.t - h.t0) : 1);
    const cy0 = (LOW - 190) / 2 - ((tall ? 0.53 : 0.55) - 0.5) * (VH / z0);
    h.view = [z0 * (z1 / z0) ** k, lerp(BW / 2, h.cx, k), lerp(cy0, h.cy, k)];
  }
  const shown = (h, x, y) => [K.size.VW / 2 + (x - h.view[1]) * h.view[0], K.size.VH / 2 + (y - h.view[2]) * h.view[0]];

  /* ── 絵 ── */
  const rr = (c, x, y, w, h, r = 0) => {
    c.beginPath();
    r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
  };
  function roof(c, x, y, w, h) {
    // x,y＝軒の左はし。雪のつもった、かわら屋根
    const o = w * 0.035;
    c.lineJoin = "round";
    c.fillStyle = "#3d4672";
    c.strokeStyle = INK;
    c.lineWidth = h * 0.07;
    const shape = () => {
      c.beginPath();
      c.moveTo(x - o, y);
      c.quadraticCurveTo(x + w * 0.1, y - h * 0.3, x + w * 0.2, y - h * 0.86);
      c.lineTo(x + w * 0.8, y - h * 0.86);
      c.quadraticCurveTo(x + w * 0.9, y - h * 0.3, x + w + o, y);
      c.closePath();
    };
    shape();
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = "#2c3359";
    c.lineWidth = h * 0.045;
    for (let i = -12; i <= 12; i++) {
      c.beginPath();
      c.moveTo(x + w / 2 + i * w * 0.027, y - h);
      c.lineTo(x + w / 2 + i * w * 0.048, y + 4);
      c.stroke();
    }
    c.restore();
    c.lineWidth = h * 0.07;
    shape();
    c.stroke();
    // 雪
    c.fillStyle = "#ffffff";
    c.lineWidth = h * 0.055;
    c.beginPath();
    c.moveTo(x + w * 0.165, y - h * 0.62);
    c.lineTo(x + w * 0.2, y - h * 0.94);
    c.quadraticCurveTo(x + w * 0.5, y - h * 1.1, x + w * 0.8, y - h * 0.94);
    c.lineTo(x + w * 0.835, y - h * 0.62);
    for (let i = 9; i >= 0; i--)
      c.quadraticCurveTo(x + w * (0.165 + (i + 0.5) * 0.067), y - h * (0.36 + noise(i) * 0.16), x + w * (0.165 + i * 0.067), y - h * 0.64);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(x - o * 1.3, y + h * 0.05);
    c.lineTo(x - o * 1.3, y - h * 0.07);
    c.quadraticCurveTo(x + w / 2, y - h * 0.12, x + w + o * 1.3, y - h * 0.07);
    c.lineTo(x + w + o * 1.3, y + h * 0.05);
    for (let i = 15; i >= 0; i--)
      c.quadraticCurveTo(
        x - o * 1.3 + ((w + o * 2.6) * (i + 0.5)) / 16,
        y + h * (0.2 + noise(i + 30) * 0.14),
        x - o * 1.3 + ((w + o * 2.6) * i) / 16,
        y + h * 0.05,
      );
    c.closePath();
    c.fill();
    c.stroke();
  }
  function lantern(c, x, y, r) {
    const l = c.createRadialGradient(x, y, r * 0.3, x, y, r * 3.4);
    l.addColorStop(0, "rgba(255,206,110,.55)");
    l.addColorStop(1, "rgba(255,206,110,0)");
    c.fillStyle = l;
    c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    c.fillStyle = "#e8483f";
    c.strokeStyle = INK;
    c.lineWidth = r * 0.18;
    c.beginPath();
    c.moveTo(x, y - r * 2);
    c.lineTo(x, y - r);
    c.stroke();
    c.beginPath();
    c.ellipse(x, y, r * 0.86, r, 0, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = "#ffe9a8";
    c.beginPath();
    c.ellipse(x, y, r * 0.42, r * 0.56, 0, 0, 7);
    c.fill();
    c.fillStyle = "#5b3a24";
    for (const d of [-1, 0.72]) c.fillRect(x - r * 0.46, y + r * d, r * 0.92, r * 0.28);
  }
  // 波の模様（下のほう）
  function waves(c, x, y, w, h, top) {
    const r = 30;
    c.strokeStyle = "#ffffff";
    for (let j = 0; j < 3; j++)
      for (let i = -1; i <= w / (r * 2) + 1; i++) {
        const [cx, cy] = [x + (i + (j % 2) / 2) * r * 2, y + h - top + j * 20 + r];
        c.fillStyle = ["#7fc4e0", "#4f9fd0", "#2f78b8"][j];
        c.lineWidth = 2.6;
        for (const k of [1, 0.55]) {
          c.beginPath();
          c.arc(cx, cy, r * k, Math.PI, 0);
          if (k === 1) c.fill();
          c.stroke();
        }
      }
  }
  function pine(c, x, y, s, k) {
    c.strokeStyle = "#7a4a2a";
    c.lineWidth = 15 * s;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x - 40 * k * s, y - 70 * s, x + 20 * k * s, y - 130 * s);
    c.stroke();
    for (const [a, b, r] of [
      [-58, 88, 40],
      [56, 116, 46],
      [0, 158, 42],
    ])
      for (const [col, dy, m] of [
        ["#3f8f58", 0, 1],
        ["#63b274", -7, 0.68],
      ]) {
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(x + a * k * s, y - b * s + dy * s, r * 1.5 * m * s, r * 0.6 * m * s, 0, 0, 7);
        c.fill();
      }
  }
  // 部屋のかべ
  function room(c, q) {
    const [y, h, w] = [q.top, q.h, BW];
    const fill = (a, b) => {
      const l = c.createLinearGradient(0, y, 0, y + h);
      l.addColorStop(0, a);
      l.addColorStop(1, b);
      c.fillStyle = l;
      c.fillRect(0, y, w, h);
    };
    const line = (x0, y0, x1, y1, lw, col) => {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
    };
    c.save();
    rr(c, 0, y, w, h);
    c.clip();
    if (q.kind === "attic") {
      fill("#6b4330", "#9a6440");
      for (let i = 1; i < 25; i++) line(i * 60, y, i * 60, y + h, 2.5, "rgba(42,20,30,.32)");
      for (const x of [260, 960, 1320]) {
        c.fillStyle = "#1e2a66";
        c.strokeStyle = INK;
        c.lineWidth = 11;
        c.beginPath();
        c.arc(x, y + 100, 58, 0, 7);
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = "#ffeaa0";
        c.beginPath();
        c.arc(x + 15, y + 88, 24, 0, 7);
        c.fill();
        c.restore();
        c.stroke();
      }
    } else if (q.kind === "shoji") {
      fill("#fff4cf", "#ffdc98");
      for (let i = 0; i <= 30; i++) line(i * 50, y, i * 50, y + h, i % 5 ? 3 : 12, "#8a5a36");
      for (let j = 1; j < 5; j++) line(0, y + (h * j) / 5, w, y + (h * j) / 5, 3, "#8a5a36");
      c.fillStyle = "#b98a52";
      c.fillRect(0, y + h - 78, w, 78);
      line(0, y + h - 78, w, y + h - 78, 5, INK);
    } else if (q.kind === "red") {
      fill("#7a3436", "#b05a48");
      c.fillStyle = "rgba(255,214,140,.2)";
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 2; j++) {
          c.beginPath();
          c.arc(i * 100 + (j % 2) * 50 + 25, y + 62 + j * 70, 17, 0, 7);
          c.fill();
        }
      c.fillStyle = "#4a2b22";
      c.fillRect(0, y + h - 66, w, 66);
      line(0, y + h - 66, w, y + h - 66, 5, INK);
    } else if (q.kind === "hall") {
      fill("#f8dd92", "#e9b75a");
      // 金の雲と、日の出
      c.fillStyle = "#e8564a";
      c.beginPath();
      c.arc(w / 2 + 30, y + 170, 88, 0, 7);
      c.fill();
      c.fillStyle = "rgba(255,246,214,.85)";
      for (const [x, v, s] of [
        [180, 120, 1],
        [640, 232, 1.2],
        [1000, 110, 1],
        [1360, 210, 1.1],
      ]) {
        rr(c, x - 110 * s, y + v, 220 * s, 26 * s, 13 * s);
        c.fill();
        rr(c, x - 60 * s, y + v - 22 * s, 150 * s, 26 * s, 13 * s);
        c.fill();
      }
      for (const [x, k] of [
        [150, 1],
        [690, -1],
        [1290, 1],
      ])
        pine(c, x, y + h - 70, 1.45, k);
      waves(c, 0, y, w, h, 92);
      for (let i = 0; i <= 6; i++) line(i * 250, y, i * 250, y + h, 10, "#4a2b22");
    } else {
      fill("#4a3550", "#7a5560");
      c.strokeStyle = "rgba(42,20,30,.32)";
      c.lineWidth = 2.5;
      for (let j = 0; j < 5; j++)
        for (let i = -1; i < 17; i++) {
          rr(c, (i + (j % 2) / 2) * 94, y + (j * h) / 5, 94, h / 5, 7);
          c.stroke();
        }
      for (const [x, m] of [
        [360, 4],
        [720, 3],
      ]) {
        c.fillStyle = "#8a5a36";
        c.strokeStyle = INK;
        c.lineWidth = 7;
        rr(c, x - m * 27, y + 106, m * 54, 14, 3);
        c.fill();
        c.stroke();
        c.lineWidth = 5;
        for (let i = 0; i < m; i++) {
          c.fillStyle = HUE[(i + m) % 8];
          c.beginPath();
          c.arc(x + (i - (m - 1) / 2) * 50, y + 86, 19, 0, 7);
          c.fill();
          c.stroke();
        }
      }
    }
    c.restore();
  }
  // 動かない絵は、1回だけ描いて、とっておく
  const AREA = [-120, -200, BW + 240, LOW + 216];
  let still = null;
  function scenery() {
    const { VW, VH } = K.size;
    const k = Math.min(2, Math.hypot(g.getTransform().a, g.getTransform().b) || 1);
    const key = [VW, VH, k, !!K.IMG.qEdo].join();
    if (still?.key === key) return still;
    const sheet = (x, y, w, h, q) => {
      const im = document.createElement("canvas");
      im.width = Math.ceil(w * q);
      im.height = Math.ceil(h * q);
      const c = im.getContext("2d");
      c.scale(q, q);
      c.translate(-x, -y);
      return [im, c];
    };
    const [im, c] = sheet(0, 0, VW, VH, Math.min(k, 1.5));
    // 夜の江戸の町
    c.fillStyle = "#3a3f8c";
    c.fillRect(0, 0, VW, VH);
    const e = K.IMG.qEdo;
    if (e) {
      const h = (VH * 0.84) / 0.6145;
      const w = Math.max(VW, (h * e.width) / e.height);
      c.drawImage(e, (VW - w) * 0.55, 0, w, h);
      c.fillStyle = "rgba(18,24,84,.72)";
      c.fillRect(0, 0, VW, VH);
    }
    const [home, d] = sheet(...AREA, 1.45);
    d.fillStyle = "#4a2b22";
    d.strokeStyle = INK;
    d.lineWidth = 12;
    rr(d, -34, -8, BW + 68, LOW + 20, 8);
    d.fill();
    d.stroke();
    for (const q of FLOOR) room(d, q);
    roof(d, -34, 4, BW + 68, 165);
    still = { key, im, home };
    return still;
  }
  function floors(list) {
    for (let f = 0; f <= LAST; f++) {
      const end = f < LAST ? BW - END : BW;
      const part = (a, b) => {
        g.beginPath();
        g.moveTo(X(f, a), Y(f, a));
        g.lineTo(X(f, b), Y(f, b));
        g.lineTo(X(f, b), Y(f, b) + 20);
        g.lineTo(X(f, a), Y(f, a) + 20);
        g.closePath();
        g.fillStyle = f === LAST ? "#7c5a48" : "#b98a52";
        g.fill();
        g.stroke();
        g.strokeStyle = "#f4fbff";
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(X(f, a + 4), Y(f, a));
        g.lineTo(X(f, b - 4), Y(f, b));
        g.stroke();
        g.strokeStyle = INK;
        g.lineWidth = 5;
      };
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.lineJoin = "round";
      let a = 0;
      const flips = list.filter((q) => q.k === "flip" && q.f === f);
      for (const q of flips) {
        part(a, q.p);
        a = q.p + q.w;
      }
      part(a, end);
      for (const q of flips) {
        // 赤い床。下へ、ぱたんと開く
        if (q.q > 0) {
          g.fillStyle = "#1c1230";
          g.globalAlpha = 0.85 * q.q;
          g.fillRect(Math.min(X(f, q.p), X(f, q.p + q.w)), Y(f, q.p) + 6, q.w, 66);
          g.globalAlpha = 1;
        }
        const jit = q.shake && !q.open && q.q < 0.05 ? Math.sin(K.clock * 70) * 0.06 : 0;
        for (const e of [0, 1]) {
          g.save();
          g.translate(X(f, q.p + e * q.w), Y(f, q.p + e * q.w) - 3);
          const d = dir(f) * (e ? -1 : 1);
          g.rotate(d * (ease(0, 1, q.q) * 1.42 + jit));
          g.fillStyle = "#ff4b3e";
          rr(g, d > 0 ? 0 : -q.w / 2, 0, q.w / 2, 22, 4);
          g.fill();
          g.stroke();
          g.fillStyle = "#ffe27a";
          for (const s of [0.28, 0.72]) {
            g.beginPath();
            g.arc(d * q.w * 0.5 * s, 11, 5, 0, 7);
            g.fill();
          }
          g.restore();
        }
      }
    }
  }
  function gear(x, y, r, a, c) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = c;
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i < 20; i++) {
      const q = ((i + 0.5) / 20) * Math.PI * 2;
      const R = i % 4 < 2 ? r : r * 0.8;
      g.lineTo(Math.cos(q) * R, Math.sin(q) * R);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#5b3a24";
    g.beginPath();
    g.arc(0, 0, r * 0.3, 0, 7);
    g.fill();
    g.stroke();
    g.restore();
  }
  // からくり人形。a＝絵（0 はこぶ・1 粉をひく・2 おうぎ・3 走る・4 びっくり・5 立つ）
  function puppet(x, y, a, face, H = 132) {
    const im = K.IMG.qKarakuri;
    if (!im) return;
    g.save();
    g.translate(x, y + 2);
    g.scale(face, 1 + Math.sin(K.clock * 7 + x) * 0.025);
    g.drawImage(im, a * 230, 0, 230, 250, (-H * 230) / 500, -H, (H * 230) / 250, H);
    g.restore();
  }
  // 花火玉
  function ball(x, y, r, c, glow = 1) {
    if (glow) K.glow(x, y, r * 2.3, "255,236,160", 0.55);
    g.strokeStyle = INK;
    g.lineWidth = r * 0.2;
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "#fff8e0";
    g.fillRect(x - r, y - r * 0.24, r * 2, r * 0.48);
    g.restore();
    g.stroke();
    g.lineWidth = r * 0.24;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x, y - r);
    g.quadraticCurveTo(x + r * 0.1, y - r * 1.5, x + r * 0.5, y - r * 1.55);
    g.stroke();
    g.fillStyle = "rgba(255,255,255,.75)";
    g.beginPath();
    g.ellipse(x - r * 0.38, y - r * 0.5, r * 0.26, r * 0.16, -0.6, 0, 7);
    g.fill();
  }
  function pads(q) {
    const [x, y] = [X(q.f, q.p), Y(q.f, q.p)];
    g.save();
    g.translate(x, y);
    g.scale(1 + q.sq * 0.25, 1 - q.sq * 0.5 + (q.sq > 0.02 ? Math.sin(q.sq * 20) * 0.1 : 0));
    g.strokeStyle = INK;
    g.lineWidth = 5;
    ["#5b7fe0", "#ff8fb0", "#ffd23f"].forEach((c, i) => {
      g.fillStyle = c;
      rr(g, -62 + i * 4, -22 - i * 20, 124 - i * 8, 22, 11);
      g.fill();
      g.stroke();
      g.fillStyle = "#ffffff";
      for (const e of [-1, 1]) {
        g.beginPath();
        g.arc(e * (60 - i * 4), -11 - i * 20, 6, 0, 7);
        g.fill();
        g.stroke();
      }
    });
    g.restore();
  }
  // ふすま（前にある）。開くと、両わきへ
  function panels(h) {
    const f = 2;
    const y = FLOOR[f].top + 26;
    const hh = FLOOR[f].h - 46;
    PANEL.forEach(([a, b], i) => {
      const u = h.open[i] === 9 ? 0 : ease(0, 1, h.open[i]);
      const w = (b - a) / 2;
      const now = lerp(w, 20, u);
      for (const e of [0, 1]) {
        const p0 = e ? b - now : a;
        const x = Math.min(X(f, p0), X(f, p0 + now));
        g.save();
        rr(g, x, y, now, hh, 3);
        const l = g.createLinearGradient(0, y, 0, y + hh);
        l.addColorStop(0, "#f8dd92");
        l.addColorStop(1, "#e4ae52");
        g.fillStyle = l;
        g.fill();
        g.save();
        g.clip();
        if (now > 60) {
          waves(g, x, y, now, hh, 56);
          g.fillStyle = "#e8564a";
          g.beginPath();
          g.arc(x + (e ? 0 : now), y + 78, 40, 0, 7);
          g.fill();
        }
        g.restore();
        g.strokeStyle = "#2c1a20";
        g.lineWidth = 8;
        rr(g, x, y, now, hh, 3);
        g.stroke();
        if (now > 40) {
          g.fillStyle = "#2c1a20";
          g.beginPath();
          g.arc(x + ((e === 1) === dir(f) > 0 ? 20 : now - 20), y + hh * 0.56, 8, 0, 7);
          g.fill();
        }
        g.restore();
      }
    });
  }
  function flap(x, y, w, a, c = "#6d4630") {
    // 天じょうの、上へ開くふた
    for (const d of [-1, 1]) {
      g.save();
      g.translate(x + (d * w) / 2, y);
      g.rotate(d * a * 2);
      g.fillStyle = c;
      g.strokeStyle = INK;
      g.lineWidth = 3;
      rr(g, d > 0 ? -w / 2 : 0, -5, w / 2, 9, 2);
      g.fill();
      g.stroke();
      g.restore();
    }
  }
  function tube(h) {
    const [x, y, w, H] = [X(LAST, TUBE), Y(LAST, TUBE), 124, 150];
    const kick = h.fly ? Math.max(0, 1 - h.up * 3) : h.put && h.t - h.t0 < 1.7 ? Math.max(0, Math.sin((h.t - h.t0) * 57)) * 0.5 : 0;
    g.save();
    g.translate(x, y);
    g.scale(1 + kick * 0.18, 1 - kick * 0.16);
    g.strokeStyle = INK;
    g.lineWidth = 7;
    const l = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    l.addColorStop(0, "#c98a4c");
    l.addColorStop(0.5, "#e6b06c");
    l.addColorStop(1, "#99602f");
    g.fillStyle = l;
    rr(g, -w / 2, -H, w, H, 10);
    g.fill();
    g.stroke();
    g.fillStyle = "#e8564a";
    for (const v of [0.9, 0.2]) {
      rr(g, -w * 0.55, -H * v, w * 1.1, H * 0.14, 5);
      g.fill();
      g.stroke();
    }
    g.fillStyle = "#fff4cf";
    g.beginPath();
    g.arc(0, -H * 0.44, w * 0.25, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = INK;
    g.font = `900 ${w * 0.36}px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", Meiryo, sans-serif`;
    g.textAlign = "center";
    g.fillText("8", 0, -H * 0.44 + w * 0.13);
    g.restore();
    if (h.fuse && !h.fly)
      for (let i = 0; i < 7; i++) {
        const q = (h.t * 3 + i / 7) % 1;
        g.fillStyle = i % 2 ? "#ffe27a" : "#ff9a3c";
        g.globalAlpha = 1 - q;
        g.beginPath();
        g.arc(x - w * 0.62 + Math.cos(i * 2.1) * q * 46, y - 16 - Math.abs(Math.sin(i * 1.7)) * q * 52, 9 * (1 - q) + 2, 0, 7);
        g.fill();
      }
    g.globalAlpha = 1;
  }
  function burst(x, y, R, q, hue) {
    if (q <= 0 || q >= 1) return;
    const e = 1 - (1 - q) ** 3;
    g.lineCap = "round";
    K.glow(x, y, R * 1.3 * e, "255,226,160", 0.5 * (1 - q));
    for (const [m, a, b, w, col] of [
      [22, 0.62, 1, 5, hue],
      [14, 0.4, 0.66, 4.5, "#ffffff"],
      [9, 0.12, 0.34, 4, hue],
    ])
      for (let j = 0; j < m; j++) {
        const t = ((j + (m % 4) / 4) / m) * Math.PI * 2;
        const dy = q * q * R * 0.16;
        const [cx, cy] = [Math.cos(t), Math.sin(t)];
        g.globalAlpha = (1 - q * q) * (q > 0.6 ? 0.6 + 0.4 * Math.sin(q * 60 + j) : 1);
        g.strokeStyle = g.fillStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x + cx * R * lerp(a, b, q * 0.6) * e, y + cy * R * lerp(a, b, q * 0.6) * e + dy);
        g.lineTo(x + cx * R * b * e, y + cy * R * b * e + dy);
        g.stroke();
        g.beginPath();
        g.arc(x + cx * R * b * e, y + cy * R * b * e + dy, w * 0.95, 0, 7);
        g.fill();
      }
    g.globalAlpha = 1;
  }
  function text(s, x, y, q, c = "#ffffff") {
    g.font = `900 ${q}px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", Meiryo, sans-serif`;
    g.textAlign = "center";
    g.lineJoin = "round";
    const wide = g.measureText(s).width;
    if (wide > K.size.VW * 0.9) return text(s, x, y, (q * K.size.VW * 0.9) / wide, c);
    g.lineWidth = q * 0.26;
    g.strokeStyle = "#0b2450";
    g.fillStyle = c;
    g.strokeText(s, x, y);
    g.fillText(s, x, y);
  }
  function paint(trip) {
    const { VW, VH, tall } = K.size;
    const h = trip.h;
    const pic = scenery();
    const [z, vx, vy] = h?.view || [1, BW / 2, LOW / 2];
    const lift = h?.lift || 0;
    const c = K.clock;
    // うしろの町は、家より、ゆっくり動く
    const ox = -((vx - BW / 2) / BW) * VW * 0.16 - VW * 0.08;
    const oy = -((vy - LOW / 2) / LOW) * VH * 0.12 - VH * 0.06 + lift * 0.55;
    g.drawImage(pic.im, 0, 0, pic.im.width, 2, ox, oy - VH * 1.5, VW * 1.16, VH * 1.5 + 1);
    g.drawImage(pic.im, ox, oy, VW * 1.16, VH * 1.12);
    if (!h) return;
    const u = h.fly ? h.up : -1;
    // 雪
    g.fillStyle = "#ffffff";
    if (!lift)
      for (let i = 0; i < 30; i++) {
        g.globalAlpha = 0.8;
        g.beginPath();
        g.arc(
          ((noise(i + 9) + Math.sin(c * 0.6 + i) * 0.01) % 1) * VW,
          ((noise(i) + c * (0.03 + noise(i + 50) * 0.04)) % 1) * VH,
          1.6 + noise(i + 20) * 2,
          0,
          7,
        );
        g.fill();
      }
    g.globalAlpha = 1;

    /* ── 家の中（家の大きさの世界で描く） ── */
    g.save();
    g.translate(VW / 2, VH / 2 + lift);
    g.scale(z, z);
    g.translate(-vx, -vy);
    const ice = g.createLinearGradient(0, LOW, 0, LOW + 700);
    ice.addColorStop(0, "#eef2ff");
    ice.addColorStop(1, "#a3b0ee");
    g.fillStyle = ice;
    g.beginPath();
    g.ellipse(BW / 2, LOW + 4016, 12000, 4012, 0, Math.PI, 0);
    g.fill();
    g.drawImage(pic.home, ...AREA);
    gear(610, 92, 66, c * 0.7, "#c9964e");
    gear(708, 58, 42, -c * 1.05, "#a9743c");
    gear(150, FLOOR[LAST].top + 92, 52, c * 0.8, "#c9964e");
    for (const [f, x, r] of [
      [1, 230, 25],
      [1, 640, 25],
      [1, 1130, 25],
      [3, 250, 40],
      [3, 740, 40],
      [3, 1240, 40],
    ])
      lantern(g, x, FLOOR[f].top + r * 2.1, r);
    for (const q of trip.list) {
      const [x, y] = [X(q.f, q.p), Y(q.f, q.p)];
      if (q.k === "doll") {
        const t = q.hit ? h.t - q.hit : 9;
        puppet(x, y - (t < 0.5 ? Math.sin((t / 0.5) * Math.PI) * 26 : 0), q.hit ? 4 : q.a, dir(q.f));
      } else if (q.k === "daruma") {
        g.save();
        g.translate(x, y - 46);
        g.rotate(-dir(q.f) * q.rot);
        g.translate(0, 46);
        api.sprite("qFoe6", 3, 94);
        g.restore();
      } else if (q.k === "pad") pads(q);
      else if (q.k === "ball" && !q.got) ball(x, y - q.h + Math.sin(c * 4 + q.p) * 5, 21, HUE[q.n % 8]);
    }
    // お手本の人形
    const m = h.demo;
    if (m.y < 380 && h.f < 2) puppet(X(1, m.p), Y(1, m.p) + m.y, m.st ? 4 : 0, -dir(1) * (m.st ? 1 : 1));
    // 大筒のそばで、おうえんする人形
    for (const [p, a] of [
      [TUBE + 170, 2],
      [TUBE + 290, 4],
    ])
      puppet(X(LAST, p), Y(LAST, p) - Math.abs(Math.sin(c * 6 + p)) * 14, a, 1);
    floors(trip.list);
    panels(h);
    // はりと、おりる穴の、やじるし
    for (let f = 1; f <= LAST; f++) {
      const y = FLOOR[f].top;
      g.fillStyle = "#4a2b22";
      g.fillRect(dir(f - 1) > 0 ? 0 : END, y + 6, BW - END, 12);
      g.save();
      g.translate(X(f - 1, BW - END / 2), y - 88 + Math.sin(c * 5) * 7);
      g.scale(1.1, 1.1);
      g.fillStyle = "#b6ff4a";
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.beginPath();
      for (const [a, b] of [
        [-9, -28],
        [9, -28],
        [9, 0],
        [23, 0],
        [0, 27],
        [-23, 0],
        [-9, 0],
      ])
        g.lineTo(a, b);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }
    const pose = h.fly || h.mode === "in" ? "yay" : h.hurt > 0 || h.mode === "back" ? "wow" : h.on ? "land" : "grab";
    const hero = (x, y, size) => {
      const run0 = h.mode === "run" || h.mode === "back";
      g.save();
      g.translate(x, y - 50 * size);
      if (run0) g.scale(dir(h.f), 1);
      g.rotate(h.spin || 0);
      if (h.safe > 0 && Math.sin(h.t * 40) > 0.2) g.globalAlpha = 0.45;
      K.rider(0, 50 * size, run0 && !h.on && !h.spin ? clamp(h.vy / 3000, -0.22, 0.2) : 0, size, pose);
      g.restore();
    };
    const tx = X(LAST, TUBE);
    if (u >= 0) {
      const lid = (y, open, col) => {
        g.fillStyle = "#1c1230";
        g.fillRect(tx - 68, y - 16, 136, 46);
        flap(tx, y - 10, 140, open ? 1 : 0, col);
      };
      for (let f = 1; f <= LAST; f++) lid(FLOOR[f].top - 20, h.y < FLOOR[f].top + 70);
      lid(-34, h.y < 80, "#4b5590");
      // 火花の柱
      const [y0, y1] = [Math.max(h.y, -230), Y(LAST, TUBE) - 150];
      const a = clamp(1 - (u - 0.5) * 1.4, 0, 1);
      for (const [w, col] of [
        [78, "rgba(255,150,60,.55)"],
        [44, "rgba(255,226,122,.9)"],
        [20, "#ffffff"],
      ]) {
        g.globalAlpha = a;
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(tx - w * 0.4, y0);
        g.lineTo(tx + w * 0.4, y0);
        g.lineTo(tx + w, y1);
        g.lineTo(tx - w, y1);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    if (h.mode === "in" && !h.fly) hero(h.x, h.y, 1.04); // 筒の中（筒のうしろ）
    tube(h);
    if (h.mode !== "in" || (h.fly && u < 0.5)) hero(h.x, h.y, 1.04);
    if (h.drop) {
      // 落とした花火玉
      const q = h.drop;
      const t = h.t - (q.t0 ??= h.t);
      if (t < 0.9) {
        g.globalAlpha = 1 - t / 0.9;
        ball(q.x + q.vx * t, q.y + q.vy * t + 700 * t * t, 21, q.c, 0);
        g.globalAlpha = 1;
      }
    }
    const ld = h.t - (h.land ?? -9);
    if (ld < 0.35 && h.on) {
      g.fillStyle = "#ffffff";
      for (const e of [-1, 1])
        for (let i = 0; i < 3; i++) {
          g.globalAlpha = 1 - ld / 0.35;
          g.beginPath();
          g.arc(h.x + e * (22 + ld * 150 + i * 11), h.y - i * ld * 50, 10 * (1 - ld * 2), 0, 7);
          g.fill();
        }
      g.globalAlpha = 1;
    }
    g.restore();

    const U = Math.min(VH, VW * 1.5) / 720;
    if (u < 0.5) {
      trip.at = shown(h, h.x, h.y - 60);
      bag(trip, h, U);
      return;
    }

    /* ── 空へ：集めた数だけ花火 → 雲 → 朝の空（画面の大きさで描く） ── */
    const [hx, hy0] = shown(h, tx, -260);
    const hy = hy0 + ease(0.5, 1.4, u) * VH * 0.1 + Math.sin(h.t * 3) * 4;
    trip.at = [hx, hy - 40 * U];
    const day = ease(2.9, 3.8, u);
    const sky = K.IMG.qSky;
    if (sky && day > 0) {
      const sh = Math.max(VH / 0.655, (VW * sky.height) / sky.width);
      const w = (sh * sky.width) / sky.height;
      g.globalAlpha = day;
      g.drawImage(sky, (VW - w) / 2, 0, w, sh);
      g.globalAlpha = 1;
    }
    const R = Math.min(VW * 0.36, VH * 0.27);
    const SPOT = [
      [hx / VW, 0.26, 1.35],
      [0.2, 0.3, 1],
      [0.84, 0.24, 1],
      [0.5, 0.36, 1.25],
      [0.16, 0.5, 0.9],
      [0.86, 0.47, 0.95],
      [0.36, 0.22, 1.05],
      [hx / VW, 0.34, 1.7],
    ];
    h.bag.forEach((hue, i) => burst(SPOT[i][0] * VW, SPOT[i][1] * VH + lift * 0.3, R * SPOT[i][2], (u - 0.5 - i * 0.17) / 1.3, hue));
    if (!h.bag.length) burst(hx, VH * 0.3, R * 0.6, (u - 0.5) / 1.3, "#ffe27a");
    const puff = (i, a) => {
      // 雲が、上から下へ、通りすぎる
      const q = (noise(i + 5) + (u - 2.2) * (0.75 + noise(i + 70) * 0.5)) % 1.7;
      const y = (q - 0.35) * VH;
      const x = noise(i + 11) * VW;
      const rr0 = Math.min(VW, VH * 0.7) * (0.11 + noise(i + 31) * 0.1) + 24;
      g.globalAlpha = a;
      for (const [c0, dy] of [
        ["#c3d4f7", rr0 * 0.16],
        ["#ffffff", 0],
      ]) {
        g.fillStyle = c0;
        for (const [dx, e, m] of [
          [-1.15, 0.24, 0.68],
          [0, 0, 1],
          [1.1, 0.2, 0.74],
          [2, 0.42, 0.45],
        ]) {
          g.beginPath();
          g.arc(x + dx * rr0, y + e * rr0 + dy, rr0 * m, 0, 7);
          g.fill();
        }
      }
      g.globalAlpha = 1;
    };
    const fog = ease(2.5, 3.2, u);
    if (fog > 0) for (let i = 0; i < 9; i++) puff(i, fog * 0.95);
    hero(hx, hy, lerp(1.04 * z, 1.05 * U, h.big));
    if (fog > 0) for (let i = 20; i < 24; i++) puff(i, fog * 0.9);
    const white = ease(3.9, 4.35, u);
    if (white > 0) {
      g.fillStyle = `rgba(255,255,255,${white})`;
      g.fillRect(-2, -2, VW + 4, VH + 4);
    }
  }
  // 集めた花火玉。大筒では、ここから筒へ、1こずつ飛んでいく
  function bag(trip, h, U) {
    const { VW, VH, tall } = K.size;
    const t = h.mode === "in" ? h.t - h.t0 : -1;
    const hh = 46 * U;
    const w = 8 * 36 * U + 30 * U;
    const y = tall ? VH * 0.158 : Math.max(74 * U, VH * 0.115);
    const a = h.fly ? clamp(1 - h.up * 4, 0, 1) : ease(0.6, 1.2, h.t);
    g.globalAlpha = a;
    g.fillStyle = "rgba(11,36,80,.78)";
    g.beginPath();
    g.roundRect((VW - w) / 2, y, w, hh, hh / 2);
    g.fill();
    const mouth = shown(h, X(LAST, TUBE), Y(LAST, TUBE) - 160);
    for (let i = 0; i < 8; i++) {
      const sx = VW / 2 + (i - 3.5) * 36 * U;
      const sy = y + hh / 2;
      g.globalAlpha = 0.3 * a;
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(sx, sy, 10 * U, 0, 7);
      g.fill();
      g.globalAlpha = a;
      if (i >= h.bag.length) continue;
      const q = clamp((t - 0.42 - i * 0.11) / 0.34, 0, 1);
      if (q >= 1) continue;
      const pop = i === h.bag.length - 1 && trip.pop ? Math.max(0, 1 - (trip.t - trip.pop) * 3) : 0;
      ball(lerp(sx, mouth[0], q * q), lerp(sy, mouth[1], q * q) - Math.sin(q * Math.PI) * 30 * U, (12 + pop * 9) * U, h.bag[i], 0);
    }
    g.globalAlpha = ease(1, 1.4, h.t) * clamp(4.6 - h.t, 0, 1);
    if (g.globalAlpha > 0) text(T.how, VW / 2, y + hh + 50 * U, 34 * U);
    g.globalAlpha = h.tip ? ease(0, 0.2, h.t - h.tip) * clamp(3.4 - h.t + h.tip, 0, 1) : 0;
    if (g.globalAlpha > 0) text(T.red, VW / 2, y + hh + 50 * U, 34 * U, "#ffe27a");
    g.globalAlpha = 1;
  }

  /* ── コースの上：屋敷が見えて、屋根から飛びこむ ── */
  const HOUSE = [470, 330]; // 幅・高さ
  function enter(trip, dt) {
    const { r, cam } = K;
    const { o, t } = trip;
    if (!o.cry) {
      o.cry = 1;
      K.call(T.call, "", "gold");
      K.snd.play("spring");
    }
    const u = clamp(t / TIME[0], 0, 1);
    const gy = ground(o.x + 300);
    const a = ease(0, 0.62, t);
    const top = gy - HOUSE[1] - 96;
    r.x = lerp(trip.x, o.x + 300, clamp(u * 1.15, 0, 1));
    r.y = t < 0.62 ? lerp(trip.y, top - 60, Math.sin((a * Math.PI) / 2)) : lerp(top - 60, top + 110, ((t - 0.62) / (TIME[0] - 0.62)) ** 2);
    r.ang += dt * 9;
    cam.y += (r.y + 60 - cam.y) * Math.min(1, dt * 6);
    cam.z += (0.94 - cam.z) * Math.min(1, dt * 3);
    K.gather();
  }
  function back(o) {
    const [w, hh] = HOUSE;
    const x = o.x + 300 - w / 2;
    const y = ground(o.x + 300) + 30;
    g.save();
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.fillStyle = "#6d4232";
    rr(g, x, y - hh, w, hh, 3);
    g.fill();
    g.stroke();
    for (let f = 0; f < 3; f++) {
      const fy = y - hh + 22 + f * 104;
      for (let i = 0; i < 4; i++) {
        if (f === 2 && (i === 1 || i === 2)) continue;
        const px = x + 24 + i * 110;
        g.fillStyle = "#ffdf9a";
        rr(g, px, fy, 90, 66, 2);
        g.fill();
        g.lineWidth = 4;
        g.stroke();
        g.lineWidth = 2;
        for (let q = 1; q < 4; q++) {
          g.beginPath();
          g.moveTo(px + q * 22.5, fy);
          g.lineTo(px + q * 22.5, fy + 66);
          g.stroke();
        }
      }
      g.fillStyle = "#4a2b22";
      g.fillRect(x, fy + 76, w, 11);
    }
    // 門
    g.fillStyle = "#c2503f";
    g.lineWidth = 5;
    rr(g, x + 138, y - 108, 194, 108, 4);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(x + w / 2, y - 108);
    g.lineTo(x + w / 2, y);
    g.stroke();
    roof(g, x, y - hh + 4, w, 120);
    for (const d of [-1, 1]) lantern(g, x + w / 2 + d * 126, y - 128, 19);
    g.restore();
  }
  return { TIME, T, enter, back, course, step, paint };
}
