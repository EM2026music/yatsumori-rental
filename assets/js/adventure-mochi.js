/* 冒険07「月の大もち」
   大きなクレーターの中に、大もちが6つ。着地に合わせてジャンプすると、はねるたびに高くなる。
   合わないと、もちにくっついて、クレーターの底へ（ハートが1つへる）。月の石は、高い所にある。
   はねている間の動きは、ぜんぶここで決める（かならず次のもちの上にとどく）。カメラは even() と wide。 */
"use strict";
function makeMochi(K, L, api) {
  const { g, clamp, lerp, ground } = K;
  const INK = "#1b1747";
  const T = {
    how: L("着地で、ジャンプ！", "Jump as you land!", "著地時，跳！"),
    guard: L("守った！", "Protected!", "守住了！"),
    earth: L("地球、みえた！", "I can see Earth!", "看到地球了！"),
  };
  const GAP = [430, 470, 510, 550, 590];
  const N = GAP.length + 1;
  const H = 122; // もちの高さ
  const FLY = [0.95, 1.3, 1.6, 1.9, 2.2, 2.5]; // 高さの段 → 次のもちまでの秒
  const NEED = [1, 1, 2, 2, 3]; // 月の石にとどく段（1回しっぱいしても、とれる）
  const LAST = 3.1;
  const IN = 1.55; // ふちから、1つめのもちまで。この間に、うさぎのお手本を見る
  const WIN = 0.3; // 着地の何秒前から、うけつけるか
  let box = null;
  let h = null; // はねている間
  let king = null; // お手本のうさぎ
  let see = 0; // 地球の見えぐあい
  let told = 0;
  let G = 1110;

  const top = (i) => box.m[i].y;
  const rim = (x) => box.y0 + (x - box.x0) * 0.2;

  /* ── コース ── */
  function course(k) {
    G = K.CONF.gravity;
    const s = k.V();
    k.run(s * 2.1, 0.2);
    const x0 = k.X() - 4;
    box = { x0, y0: k.at(x0), m: [] };
    for (const q of [2, 2, 0.2]) k.run(60, q); // がけ
    let x = x0 + 310;
    const xs = [x];
    for (const q of GAP) xs.push((x += q));
    k.run(x + 320 - k.X(), 0.2);
    for (const q of [-1.6, -1.6, 0.2]) k.run(70, q); // 反対がわの、のぼり
    box.x1 = k.X();
    box.out = box.x1 + 230;
    k.run(s * 2.4, 0.2);
    box.m = xs.map((x) => ({ x, y: k.at(x) - H, sq: 0, mood: 0 }));
    const gems = [];
    for (let i = 0; i < N; i++) {
      const A = box.m[i];
      const B = box.m[i + 1] || { x: box.out, y: k.at(box.out) };
      const t1 = i < N - 1 ? FLY[i + 1] : LAST;
      const vx = (B.x - A.x) / t1;
      const vy = (B.y - A.y) / t1 - (G * t1) / 2;
      const n = Math.round(t1 / 0.15);
      for (let j = 2; j < n - 1; j++) {
        const t = (t1 * j) / n;
        const gem = i < N - 1 && Math.abs(t - t1 / 2) < 0.16 && NEED[i] === i + 1;
        if (!gem) k.ob.push({ t: j % 5 === 2 ? "token" : "star", x: A.x + vx * t, y: A.y - 46 + vy * t + (G * t * t) / 2 });
      }
      if (i < N - 1) gems.push([(A.x + B.x) / 2, (A.y + B.y) / 2 - (G * FLY[NEED[i]] ** 2) / 8 - 62]);
      k.ob.push({ t: "mochi", x: A.x, y: A.y, i });
    }
    k.ob.push({ t: "mochi", x: x0, x2: box.out + 200, y: box.y0, gems });
  }

  /* ── 動き ── */
  function launch(tx, ty, t1, kind) {
    const { r } = K;
    Object.assign(h, { mode: "air", kind, t: 0, T: t1, x: r.x, y: r.y, vx: (tx - r.x) / t1, vy: (ty - r.y) / t1 - (G * t1) / 2, n: 0, press: h.press });
  }
  function start() {
    const { r } = K;
    K.board();
    r.jumps = 2;
    r.boost = 0;
    h = { i: 0, lv: 0, fall: 0, again: 0, press: -9 };
    launch(box.m[0].x, top(0), IN, "mochi");
  }
  function press() {
    if (!h) return false;
    h.press = K.clock;
    h.n++;
    return true;
  }
  function step(dt, playing) {
    if (!box) return;
    const { r } = K;
    for (const m of box.m) {
      m.sq = Math.max(0, m.sq - dt * 1.5);
      m.mood = Math.max(0, m.mood - dt);
    }
    const V = K.speed();
    const d = box.x0 - r.x;
    if (playing && !h && d < V * 3.2 && d > -60) {
      if (!king) king = { n: 0, x: box.m[0].x, y: top(0), on: 0 };
      if (!told && d < V * 2.1) {
        told = 1;
        K.say(T.how);
      }
    }
    if (king) kingStep(dt, d / V);
    see = clamp(see + (h?.kind === "out" && h.t > 0.5 ? dt * 1.2 : -dt * 0.7), 0, 1);
    if (!h) {
      if (playing && !box.done && d < 0 && d > -250) start();
      else return;
    }
    if (!playing) return;
    r.on = null;
    r.v = Math.max(r.v, V);
    r.spin = r.dive = r.rise = r.grab = 0;
    r.jumps = 2;
    if (h.mode === "air") {
      h.t += dt;
      const t = Math.min(h.t, h.T);
      r.x = h.x + h.vx * t;
      r.y = h.y + h.vy * t + (G * t * t) / 2;
      r.vx = h.vx;
      r.vy = h.vy + G * t;
      // 高くはねた時は、くるっと1回転
      const turn = h.flip ? Math.PI * 2 * smooth(clamp((t / h.T - 0.18) / 0.6, 0, 1)) : 0;
      r.ang = lerp(r.ang + (h.turn || 0), 0.06, Math.min(1, dt * 8)) - turn;
      h.turn = turn;
      r.w = 0;
      if (h.kind === "out") {
        if (h.t > h.T * 0.56 && !h.said && h.good) {
          h.said = 1;
          K.say(T.earth);
        }
        // おりはじめたら、いつもの動きにもどす
        if (h.t > h.T * 0.86) {
          r.ang = 0.1;
          h = null;
          box.done = 1;
        }
        return;
      }
      if (h.t < h.T) return;
      if (h.kind === "floor") return void hitFloor();
      const m = box.m[h.i];
      Object.assign(h, { mode: "stay", c: 0, at: K.clock, turn: 0, flip: 0 });
      m.sq = 1;
      m.mood = 0.5;
      r.ang = 0.06;
      K.snd.play("stomp");
      K.puff(m.x, top(h.i) + 10, 8, 200);
      return;
    }
    // もちの上：しずんでいる間
    const m = box.m[h.i];
    h.c += dt;
    const late = h.press - h.at; // マイナス＝着地の前
    const ok = late > -WIN;
    const sink = ok ? Math.sin(clamp(h.c / 0.2, 0, 1) * Math.PI) : clamp(h.c / 0.12, 0, 1);
    r.x = m.x;
    r.y = top(h.i) + 44 * sink;
    r.vx = r.vy = 0;
    if (ok && h.c > 0.13) return bounce(m, Math.abs(late) < 0.11);
    if (!ok && h.c > 0.24) return stuck(m);
  }
  function smooth(u) {
    return u * u * (3 - 2 * u);
  }
  function bounce(m, great) {
    const { r } = K;
    const mash = h.n > 3; // 連打では、高くならない
    h.lv = clamp(h.lv + (mash ? 0 : 1), 1, 5);
    h.again = 0;
    m.mood = 1.2;
    r.cr = -0.2;
    r.crv = -7;
    K.chain();
    K.snd.play("spring");
    K.fxs().push({ k: "ring", x: m.x, y: m.y, t: 0, life: 0.45, big: 1 });
    K.burst(m.x, m.y, great ? "#e6ff7c" : "#ffffff", 16);
    K.pop(great && !mash ? api.great : api.good, r.x + 10, r.y - 120, 1);
    if (great && !mash) {
      K.gain(500, null);
      r.pull = Math.max(r.pull || 0, 2.2);
    } else r.pull = Math.max(r.pull || 0, 1);
    go(h.lv);
    h.flip = h.lv > 2;
    h.good = 1;
  }
  function go(lv) {
    h.i++;
    h.press = -9;
    if (h.i < N) launch(box.m[h.i].x, top(h.i), FLY[lv], "mochi");
    else launch(box.out, ground(box.out) - 2, lv ? LAST : 2.1, "out");
  }
  // 合わなかった：くっついて、底へ
  function stuck(m) {
    const { r } = K;
    h.good = 0;
    h.lv = 0;
    h.press = -9;
    m.mood = 0;
    h.glue = { x: m.x, y: m.y, t: 0 };
    K.snd.play("guard");
    if (!h.i && h.again < 2) {
      // 1つめだけは、その場で、もう一度
      h.again++;
      launch(m.x, top(0), 1.3, "mochi");
      K.say(T.how);
      return;
    }
    const B = box.m[h.i + 1];
    const x = B ? lerp(m.x, B.x, 0.5) : m.x + 200;
    launch(x, ground(x) - 16, 0.8, "floor");
  }
  function hitFloor() {
    const { r } = K;
    if (r.shield) {
      r.shield = 0;
      K.pop(T.guard, r.x, r.y - 130, 1);
      K.snd.play("guard");
    } else api.lose();
    r.wob = 1;
    r.oops = 0.9;
    K.puff(r.x, r.y + 10, 24, 340);
    h.fall++;
    go(0);
  }
  /* お手本：うさぎが、先にはねて見せる。1つめのもちで待っていて、やつもりんがふちから飛ぶと、
     2つめへ → 高くはねて、行ってしまう */
  const BEAT = 1.2;
  const SIT = 0.18;
  function kingStep(dt, left) {
    const q = king;
    if (!q.n) {
      // 待っている間：やつもりんが飛んで 0.2秒で、ちょうど着地するように合わせる
      const t = h ? (h.i || h.mode !== "air" ? 9 : h.t) : -Math.max(0, left);
      const p = (((t - 0.2) % BEAT) + BEAT) % BEAT;
      const on = p < SIT;
      const u = p - SIT;
      const T1 = BEAT - SIT;
      if (on && !q.on) boing(0);
      q.on = on;
      q.y = on ? top(0) + 38 * Math.sin((p / SIT) * Math.PI) : top(0) - ((G * T1) / 2) * u + (G * u * u) / 2;
      if (h && t > 0.2 && !on) hopTo(q, 1, 1.4);
      return;
    }
    q.t += dt;
    if (q.on) {
      q.y = top(1) + 38 * Math.sin(clamp(q.t / SIT, 0, 1) * Math.PI);
      if (q.t > SIT) hopTo(q, 2, 2);
      return;
    }
    q.x = q.x0 + q.vx * q.t;
    q.y = q.y0 + q.vy * q.t + (G * q.t * q.t) / 2;
    if (q.n === 1 && q.t >= q.T) {
      boing(1);
      Object.assign(q, { on: 1, t: 0, x: box.m[1].x });
    } else if (q.n === 2 && q.t > q.T * 0.8) king = null;
  }
  function boing(i) {
    box.m[i].sq = 1;
    box.m[i].mood = 1;
    if (box.m[i].x - K.r.x < 900) K.snd.play("stomp");
  }
  function hopTo(q, n, t1) {
    const m = box.m[n];
    const far = n === 2 ? 620 : 0; // さいごは、画面の外へ
    Object.assign(q, { n, t: 0, T: t1, on: 0, x0: q.x, y0: q.y, vx: (m.x + far - q.x) / t1, vy: (m.y - q.y) / t1 - (G * t1) / 2 });
    K.snd.play("spring");
  }

  /* ── 絵 ── */
  function body(w, y, sq) {
    // ふくらんだ、まるいもち
    g.beginPath();
    g.moveTo(-w * 0.5, 0);
    g.bezierCurveTo(-w * 0.66, y * 0.5, -w * 0.46, y * (1.02 - sq * 0.05), 0, y);
    g.bezierCurveTo(w * 0.46, y * (1.02 - sq * 0.05), w * 0.66, y * 0.5, w * 0.5, 0);
    g.quadraticCurveTo(0, 16, -w * 0.5, 0);
    g.closePath();
  }
  function thing(o) {
    if (o.t !== "mochi") return false;
    if (o.i === undefined || !box) return true;
    const m = box.m[o.i];
    const t = 1 - m.sq;
    const wave = m.sq ? Math.cos(t * 22) * m.sq * m.sq : Math.sin(K.clock * 2.4 + o.i) * 0.03;
    const kon = king?.on && king.n === o.i;
    const sit = h?.mode === "stay" && h.i === o.i ? (K.r.y - m.y) / H : kon ? (king.y - m.y) / H : wave * 0.2;
    const w = 196 * (1 + sit * 0.5);
    const y = -H * (1 - sit);
    g.save();
    g.translate(m.x, m.y + H + 4);
    g.lineJoin = g.lineCap = "round";
    K.glow(0, -60, 150, "255,246,214", 0.34);
    g.fillStyle = "rgba(20,16,60,.28)";
    g.beginPath();
    g.ellipse(0, 6, w * 0.64, 15, 0.1, 0, 7);
    g.fill();
    const c = g.createLinearGradient(0, y, 0, 8);
    c.addColorStop(0, "#ffffff");
    c.addColorStop(0.62, "#fff8ec");
    c.addColorStop(1, "#e3d3dc");
    body(w, y, sit);
    g.fillStyle = c;
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = INK;
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,.95)";
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(-w * 0.2, y * 0.74, w * 0.16, Math.abs(y) * 0.1, -0.42, 3.3, 5.4);
    g.stroke();
    // 顔
    const ey = y * 0.46;
    g.fillStyle = "#ffb3c4";
    for (const q of [-1, 1]) {
      g.beginPath();
      g.ellipse(q * w * 0.25, ey + 13, 13, 7.5, 0, 0, 7);
      g.fill();
    }
    g.strokeStyle = g.fillStyle = INK;
    g.lineWidth = 4.5;
    for (const q of [-1, 1]) {
      const x = q * w * 0.15;
      g.beginPath();
      if (sit > 0.12) {
        g.moveTo(x + q * 7, ey - 6);
        g.lineTo(x - q * 5, ey);
        g.lineTo(x + q * 7, ey + 6);
        g.stroke();
      } else if (m.mood > 0) {
        g.arc(x, ey + 3, 7, 3.4, 6);
        g.stroke();
      } else {
        g.ellipse(x, ey, 4.6, 6.2, 0, 0, 7);
        g.fill();
      }
    }
    g.lineWidth = 3.5;
    g.beginPath();
    g.arc(-5, ey + 9, 5, 0.2, 2.9);
    g.moveTo(10, ey + 10);
    g.arc(5, ey + 9, 5, 0.2, 2.9);
    g.stroke();
    g.restore();
    cue(o.i, m);
    return true;
  }
  // ちぢむ輪が重なった時が、おす合図（大ジャンプ台と同じ）
  function cue(i, m) {
    if (!h || h.i !== i || h.mode !== "air" || h.kind !== "mochi") return;
    const d = h.T - h.t;
    if (d > 0.95) return;
    const on = d < WIN;
    g.save();
    g.lineWidth = 8;
    g.strokeStyle = on ? "#e6ff7c" : "#ffffff";
    g.shadowColor = "#1b1747";
    g.shadowBlur = 6;
    g.beginPath();
    g.ellipse(m.x, m.y + 6, 74 + d * 190, (74 + d * 190) * 0.36, 0, 0, 7);
    g.stroke();
    g.restore();
    if (on) K.glow(m.x, m.y, 120, "230,255,124", 0.55);
  }
  // やつもりんより手前に描くもの
  function front() {
    if (king) {
      g.save();
      g.translate(king.x, king.y + 6);
      g.scale(-1, 1);
      if (king.on) g.scale(1.1, 0.86);
      api.sprite("qMoon", 0, 150);
      g.restore();
    }
    const q = h?.glue;
    if (!q) return;
    // くっついた、もちの糸
    const u = (K.clock - (q.c ??= K.clock)) / 0.5;
    if (u > 1) return void (h.glue = null);
    const { r } = K;
    for (const [w, c] of [
      [15, INK],
      [8, "#fffaf0"],
    ]) {
      g.strokeStyle = c;
      g.lineCap = "round";
      g.lineWidth = w * (1 - u * 0.8);
      g.globalAlpha = clamp((1 - u) * 3, 0, 1);
      for (const a of [-18, 2, 20]) {
        g.beginPath();
        g.moveTo(q.x + a * 1.5, q.y + 12);
        g.quadraticCurveTo(lerp(q.x + a, r.x + a, 0.5), Math.max(q.y, r.y) + 24 * u, r.x + a * 0.7, r.y - 2);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  }
  // 中にいる時の、カメラの線と、ひき
  const near = (x) => (box ? clamp((x - box.x0 + 620) / 420, 0, 1) * clamp((box.out + 380 - x) / 420, 0, 1) : 0);
  return {
    course,
    press,
    step,
    thing,
    front,
    even(x, y) {
      const u = near(x);
      return u ? lerp(y, rim(x) + (K.size.tall ? 70 : 140), smooth(u)) : y;
    },
    get wide() {
      if (near(K.r.x) < 0.3) return 0;
      return K.size.tall ? 0.86 : 0.78 - clamp((rim(K.r.x) - K.r.y - 250) / 3000, 0, 0.14);
    },
    get earth() {
      return smooth(see);
    },
    // 始めるとき・もどった時
    ready() {
      h = king = null;
      see = told = 0;
      if (box) {
        box.done = 0;
        for (const m of box.m) m.sq = m.mood = 0;
      }
    },
    clear() {
      box = h = king = null;
      see = 0;
    },
    get now() {
      return h && { i: h.i, lv: h.lv, fall: h.fall, mode: h.mode, kind: h.kind, left: h.mode === "air" ? h.T - h.t : 0 };
    },
  };
}
