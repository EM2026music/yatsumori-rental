/* 冒険02「光る森」
   まっくらな森で、ジャンプすると、光の輪が広がる。光がとどいた花ときのこは、ともったまま。たくさんともすと、森ぜんぶが光る。
   花（bloom）は、コースの物として置く（x だけ。高さは地面から）。まっくらは、yatsumorin-quest.js の over() で描いて、ここで穴をあける。 */
"use strict";
function makeForest(K, L) {
  const { g, clamp, ground } = K;
  const INK = "#1b1747";
  const T = {
    tip: L("まっくら！\nジャンプすると、光るよ！", "So dark!\nJump to light it up!", "好暗！\n跳起來就會發光！"),
    all: L("森が、光った！", "The forest is glowing!", "森林發光了！"),
  };
  const HUE = ["#7df3ff", "#ff9be0", "#d6ff6b", "#ffd56b"];
  const noise = (n) => {
    const q = Math.sin(n * 73.9) * 43758.5453;
    return q - Math.floor(q);
  };
  let list = []; // この回の花
  let ring = []; // 広がる光
  let was = true;
  let all = 0; // 森ぜんぶが光ってからの時間
  let told = false;
  let zone = null; // [始まり, 終わり]
  let lit = 0;

  // コースを作った後に呼ぶ。a〜b に、花を置く
  function plant(ob, a, b) {
    list = [];
    ring = [];
    all = lit = 0;
    was = true;
    told = false;
    zone = [a, b];
    for (let x = a + 260, i = 0; x < b - 200; i++, x += 92 + noise(i) * 74) {
      const o = {
        t: "bloom",
        x,
        y: 0,
        n: i,
        kind: i % 5 === 4 ? "tree" : i % 2 ? "bell" : "shroom",
        hue: HUE[(i * 7) % 4],
        size: 0.8 + noise(i + 30) * 0.5,
        lit: 0,
      };
      list.push(o);
      ob.push(o);
    }
  }
  const inside = () => zone && K.r.x > zone[0] && K.r.x < zone[1];
  // まっくらにするか
  const want = () => (inside() && !all ? 1 : 0);
  // 花をともすほど、うすくなる
  const deep = () => (zone ? 0.94 - 0.3 * clamp(lit / (list.length * 0.66 || 1), 0, 1) : 1);
  const foot = (o) => (K.isHole(o.x) ? ground(o.x) - 150 : ground(o.x));
  const top = (o) => foot(o) - (o.kind === "tree" ? 190 : 34) * o.size;

  function step(dt, playing) {
    if (!zone) return;
    const { r } = K;
    const on = !!r.on;
    if (playing && inside()) {
      if (!told) {
        told = true;
        K.say(T.tip);
      }
      // ふみきりと、着地で、光る
      if (on !== was) {
        const jump = was && r.vy < -120;
        if (jump || on) {
          ring.push({ x: r.x + (jump ? 60 : 40), y: r.y - 50, t: 0, R: jump ? 540 : 430, v: r.v * 0.55 });
          K.snd.play("star", 3);
        }
      }
    }
    was = on;
    for (const q of ring) {
      q.t += dt;
      q.x += q.v * dt * Math.max(0, 1 - q.t * 0.7);
    }
    ring = ring.filter((q) => q.t < 2.4);
    for (const o of list) {
      if (o.lit) {
        o.lit += dt;
        continue;
      }
      if (Math.abs(o.x - r.x) > 900) continue;
      if (all || ring.some((q) => Math.hypot(q.x - o.x, (q.y - top(o)) * 0.7) < q.R * grow(q) * 0.92)) {
        o.lit = 0.001;
        if (!all) {
          lit++;
          K.gain(30, null);
          if (lit % 2) K.snd.play("star", lit % 8);
          K.burst(o.x, top(o), o.hue, 5);
        }
      }
    }
    if (all) all += dt;
    else if (list.length && lit >= list.length * 0.66 && playing && inside() && zone[1] - r.x < r.v * 2.2) {
      // たくさんともした：森ぜんぶが、ぱあっと光る
      all = 0.001;
      K.flash("#dffcff", 0.5);
      K.snd.play("fever");
      K.call(T.all, "", "gold");
      K.gain(1500, null);
      ring.push({ x: r.x, y: r.y - 60, t: 0, R: 1400, v: r.v });
    }
  }
  const grow = (q) => 1 - (1 - clamp(q.t / 0.45, 0, 1)) ** 3;
  // まっくらに、穴をあける
  function holes(hole, near) {
    for (const q of ring) hole(q.x, q.y, Math.max(20, q.R * grow(q)), clamp((2.4 - q.t) / 1, 0, 1));
    for (const o of list)
      if (o.lit && Math.abs(o.x - K.r.x) < 1000) hole(o.x, top(o), (o.kind === "tree" ? 190 : 125) * (0.6 + 0.4 * clamp(o.lit * 3, 0, 1)), 0.9);
    for (const o of near) if (o.t === "deck" && o.kind === "shroom") hole((o.x + o.x2) / 2, o.y + 10, 150, 0.6);
  }
  // 広がる輪（まっくらの上に重ねる）。at＝画面の場所
  function rings(at, z, dim) {
    for (const q of ring) {
      const u = q.t / 0.6;
      if (u > 1) continue;
      const [x, y] = at(q.x, q.y);
      g.strokeStyle = `rgba(190,250,255,${(1 - u) * 0.85 * dim})`;
      g.lineWidth = 10 * (1 - u) + 1;
      g.beginPath();
      g.arc(x, y, q.R * grow(q) * z * 0.8, 0, 7);
      g.stroke();
    }
  }

  /* ── 絵 ── */
  function cap(x, y, w, h, c, on) {
    // きのこのかさ
    g.fillStyle = on ? c : "#4a4690";
    g.beginPath();
    g.moveTo(x - w / 2, y);
    g.bezierCurveTo(x - w * 0.5, y - h * 1.25, x + w * 0.5, y - h * 1.25, x + w / 2, y);
    g.quadraticCurveTo(x, y + h * 0.3, x - w / 2, y);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = on ? "#ffffff" : "#6a66b4";
    for (const [u, v, r] of [
      [-0.22, 0.42, 0.13],
      [0.1, 0.66, 0.16],
      [0.28, 0.3, 0.1],
    ]) {
      g.beginPath();
      g.ellipse(x + w * u, y - h * v, h * r * 1.25, h * r, 0, 0, 7);
      g.fill();
    }
  }
  function bell(x, y, s, c, on) {
    g.fillStyle = on ? c : "#4a4690";
    g.beginPath();
    g.moveTo(x - 4 * s, y);
    g.bezierCurveTo(x - 15 * s, y + 5 * s, x - 11 * s, y + 18 * s, x - 17 * s, y + 25 * s);
    g.quadraticCurveTo(x, y + 31 * s, x + 17 * s, y + 25 * s);
    g.bezierCurveTo(x + 11 * s, y + 18 * s, x + 15 * s, y + 5 * s, x + 4 * s, y);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = on ? "#fffbe0" : "#6a66b4";
    g.beginPath();
    g.arc(x, y + 27 * s, 4.5 * s, 0, 7);
    g.fill();
  }
  function thing(o) {
    if (o.t !== "bloom") return false;
    const on = !!o.lit;
    const y = foot(o) + 4;
    const s = o.size;
    const pop = on ? 1 + Math.max(0, 0.35 - o.lit) * Math.sin(o.lit * 30) : 1;
    const sway = Math.sin(K.clock * 1.7 + o.n) * 0.05;
    g.save();
    g.translate(o.x, y);
    g.scale(pop, pop);
    g.lineJoin = g.lineCap = "round";
    g.strokeStyle = INK;
    if (on)
      K.glow(
        0,
        o.kind === "tree" ? -170 * s : -34 * s,
        (o.kind === "tree" ? 130 : 84) * s,
        o.hue === "#7df3ff" ? "125,243,255" : o.hue === "#ff9be0" ? "255,155,224" : o.hue === "#d6ff6b" ? "214,255,107" : "255,213,107",
        0.6,
      );
    if (K.isHole(o.x)) {
      // 谷の上は、ほたる
      g.fillStyle = on ? o.hue : "#4a4690";
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(Math.cos(K.clock * 1.3 + i * 2 + o.n) * 24, Math.sin(K.clock * 1.9 + i * 2.4) * 18 - 20, 5, 0, 7);
        g.fill();
      }
    } else if (o.kind === "shroom") {
      g.lineWidth = 4;
      for (const [x, h, w] of [
        [-15, 26, 34],
        [14, 40, 46],
      ]) {
        g.fillStyle = on ? "#fff6e0" : "#5c58a4";
        g.beginPath();
        g.roundRect(x * s - 6 * s, -h * s, 12 * s, h * s + 4, 5);
        g.fill();
        g.stroke();
        cap(x * s, -h * s + 3, w * s, 22 * s, o.hue, on);
      }
    } else {
      const tall = o.kind === "tree" ? 200 : 66;
      g.rotate(sway);
      for (const [w, c] of [
        [o.kind === "tree" ? 15 : 9, INK],
        [o.kind === "tree" ? 8 : 4, on ? "#8be0a0" : "#4d5a9c"],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w * s;
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(-8 * s, -tall * 0.5 * s, 0, -tall * 1.05 * s, 34 * s, -tall * s);
        if (o.kind === "tree") {
          g.moveTo(-4 * s, -tall * 0.62 * s);
          g.quadraticCurveTo(-16 * s, -tall * 0.86 * s, -42 * s, -tall * 0.8 * s);
        }
        g.stroke();
      }
      g.strokeStyle = INK;
      g.lineWidth = 3.5;
      const k = o.kind === "tree" ? 1.5 : 0.95;
      bell(34 * s, -tall * s, s * k, o.hue, on);
      if (o.kind === "tree") bell(-42 * s, -tall * 0.8 * s, s * 1.3, o.hue, on);
      else bell(4 * s, -tall * 0.98 * s, s * 0.75, o.hue, on);
    }
    g.restore();
    return true;
  }
  // 足場になる、大きなきのこ
  function deck(o, w) {
    const near = list.some((q) => q.lit && Math.abs(q.x - o.x) < 260) || all;
    const on = near || ring.some((q) => Math.abs(q.x - o.x - w / 2) < q.R);
    g.lineJoin = "round";
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.fillStyle = on ? "#fff3dc" : "#6e69b4";
    g.beginPath();
    g.moveTo(w * 0.4, 18);
    g.quadraticCurveTo(w * 0.44, 260, w * 0.34, 620);
    g.lineTo(w * 0.66, 620);
    g.quadraticCurveTo(w * 0.56, 260, w * 0.6, 18);
    g.fill();
    g.stroke();
    if (on) K.glow(w / 2, 20, w * 0.75, "125,243,255", 0.35);
    // かさ（上が平らで、すべれる）
    g.fillStyle = on ? HUE[(o.n || 0) % 4] : "#57529e";
    g.beginPath();
    g.moveTo(4, 2);
    g.quadraticCurveTo(w / 2, -5, w - 4, 2);
    g.bezierCurveTo(w + 30, 12, w + 22, 46, w - 6, 50);
    g.quadraticCurveTo(w / 2, 66, 6, 50);
    g.bezierCurveTo(-22, 46, -30, 12, 4, 2);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = on ? "rgba(255,255,255,.9)" : "#7b76c2";
    const n = Math.max(3, Math.round(w / 60));
    for (let i = 0; i < n; i++) {
      g.beginPath();
      g.ellipse((w * (i + 0.5)) / n, 28 + (i % 2) * 8, 11 + (i % 2) * 4, 7, 0, 0, 7);
      g.fill();
    }
    g.strokeStyle = "#ffffff";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(10, 1);
    g.quadraticCurveTo(w / 2, -5, w - 10, 1);
    g.stroke();
  }
  return {
    plant,
    want,
    deep,
    step,
    holes,
    rings,
    thing,
    deck,
    clear() {
      zone = null;
      list = [];
      ring = [];
    },
    get on() {
      return !!zone;
    },
    get now() {
      return { lit, n: list.length, all, inside: !!inside() };
    },
  };
}
