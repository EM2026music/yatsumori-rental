/* 冒険07「星めぐり」
   月の大ジャンプで、小さな星がうかぶ空へ。星の上を右まわりに、ぐるっとすべる。おすとジャンプ。
   光る矢印の所でとぶと、次の星にうつる。ちがう所でとぶと、同じ星にもどるだけ。星の上のタコは、とびこえる。
   ひびの星（crack）は、ゆっくりしていると、くずれる。タコにぶつかる・くずれて落ちる＝ハートが1つへって「8」を1こ落とす。
   全部まわると、通った道が「8」の星座になる。yatsumorin-quest.js の TRIP から呼ぶ */
"use strict";
function makeHoshi(K, L, api) {
  const { g, clamp, lerp, ground } = K;
  const INK = "#1b1747";
  const T = {
    call: L("星めぐり！", "STAR HOPPING!", "星星巡遊！"),
    how: L("光る矢印で、ジャンプ！", "Jump at the glowing arrow!", "在發光的箭頭處跳！"),
    fin: L("8の星座！", "THE 8 CONSTELLATION!", "「8」的星座！"),
  };
  const TIME = [0.95, 200]; // 終わりは、星座ができた時に決める
  const SPEED = 330;
  const GRAV = 1500;
  const JUMP = 830;
  const PI2 = Math.PI * 2;
  // 星。上の輪と下の輪で、「8」の形に並ぶ
  const STAR = [
    { x: 0, y: 0, r: 130, c: "#ffd76b", d: "#f0a93c", kind: 0 },
    { x: -345, y: -335, r: 112, c: "#ff9fc4", d: "#e56a9b", kind: 1 },
    { x: 0, y: -650, r: 118, c: "#8fe0ff", d: "#4fa9e0", kind: 2 },
    { x: 345, y: -335, r: 112, c: "#b9f06a", d: "#77c03a", kind: 1 },
    { x: 400, y: 385, r: 122, c: "#cbb6ff", d: "#8f74e0", kind: 0, crack: 1 },
    { x: 0, y: 790, r: 134, c: "#ffb978", d: "#e8833c", kind: 2 },
    { x: -400, y: 385, r: 122, c: "#a9d4ff", d: "#6a8fe0", kind: 0, crack: 1 },
  ];
  const PATH = [0, 1, 2, 3, 0, 4, 5, 6, 0];
  const OCTO = [2, 3, 6, 7]; // タコがいる、PATH の番目
  const LIFE = 5.2; // ひびの星が、くずれるまで
  const turn = (a) => ((a % PI2) + PI2) % PI2;
  const ease = (a, b, v) => {
    const q = clamp((v - a) / (b - a), 0, 1);
    return q * q * (3 - 2 * q);
  };
  const noise = (n) => {
    const q = Math.sin(n * 61.3) * 43758.5453;
    return q - Math.floor(q);
  };
  // 空中の1コマ。近いほうの星へ、落ちる。着いた星を返す
  function float(m, stars, dt) {
    let s = null;
    let best = 1e9;
    for (const q of stars) {
      const d = Math.hypot(m.x - q.x, m.y - q.y) - q.r;
      if (d < best) ((best = d), (s = q));
    }
    const d = Math.hypot(m.x - s.x, m.y - s.y) || 1;
    m.vx -= ((m.x - s.x) / d) * GRAV * dt;
    m.vy -= ((m.y - s.y) / d) * GRAV * dt;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.near = s;
    const out = (m.vx * (m.x - s.x) + m.vy * (m.y - s.y)) / d;
    return Math.hypot(m.x - s.x, m.y - s.y) <= s.r && out < 0 ? s : null;
  }
  // hop＝矢印の外でとんだ時。低く、前へ大きくとぶ（タコを、よゆうでこえられる幅にしてある）
  function kick(m, s, a, hop) {
    const [up, go] = hop ? [0.6, 1.6] : [1, 0.8];
    const [c, n] = [Math.cos(a), Math.sin(a)];
    m.x = s.x + c * (s.r + 2);
    m.y = s.y + n * (s.r + 2);
    m.vx = c * JUMP * up - n * SPEED * go;
    m.vy = n * JUMP * up + c * SPEED * go;
  }
  // 矢印の場所（とぶと次の星へ着く、角度のはばのまん中）を、計算で決める
  const LEG = [];
  for (let i = 0, a0 = -Math.PI / 2; i < PATH.length - 1; i++) {
    const [s, t] = [STAR[PATH[i]], STAR[PATH[i + 1]]];
    const fly = (a) => {
      const m = {};
      kick(m, s, a);
      for (let k = 0; k < 160; k++) {
        const e = float(m, [s, t], 1 / 120);
        if (e) return e === t ? Math.atan2(m.y - t.y, m.x - t.x) : null;
      }
      return null;
    };
    const mid = Math.atan2(t.y - s.y, t.x - s.x);
    const ok = [];
    for (let d = -1.6; d < 1.6; d += 0.03) if (fly(mid + d) !== null) ok.push(mid + d);
    const [lo, hi] = [ok[0], ok[ok.length - 1]];
    const at = (lo + hi) / 2;
    // a0＝着いた所。そこから右まわりに at まで
    const way = turn(at - a0) < 0.9 ? turn(at - a0) + PI2 : turn(at - a0);
    LEG.push({ at, half: (hi - lo) / 2, a0, way, octo: OCTO.includes(i) ? a0 + way * 0.47 : null });
    a0 = fly(at);
  }

  function course() {
    return LEG.map((_, i) => {
      const [s, t] = [STAR[PATH[i]], STAR[PATH[i + 1]]];
      const d = Math.hypot(t.x - s.x, t.y - s.y);
      const u = (s.r + (d - s.r - t.r) / 2) / d;
      return { k: "coin", x: lerp(s.x, t.x, u), y: lerp(s.y, t.y, u), i };
    });
  }

  /* ── うごき ── */
  function step(trip, dt, on) {
    const h = (trip.h ??= { i: 0, mode: "fly", a: 0, x: -50, y: -560, vx: 40, vy: 120, t: 0, life: 0, gone: {}, land: -9, rest: [] });
    h.t += dt;
    h.hurt = Math.max(0, (h.hurt || 0) - dt);
    h.safe = Math.max(0, (h.safe || 0) - dt);
    const tap = on && !h.was;
    h.was = on;
    h.want = tap ? 0.13 : Math.max(0, (h.want || 0) - dt);
    const s = STAR[PATH[h.i]];
    const next = STAR[PATH[h.i + 1]];
    if (h.mode === "run") {
      const go = (SPEED / s.r) * dt * (h.hurt > 0.3 ? 0.55 : 1);
      h.a += go;
      h.lap = (h.lap || 0) + go;
      if (h.lap > PI2 * 2.2) ((h.lap = 0), (h.tip = h.t)); // 2周しても、とばない時は、もう一度教える
      // 3回くずれたら、矢印の所で、勝手にとぶ
      if (h.miss > 2 && LEG[h.i] && Math.abs(((h.a - LEG[h.i].at + Math.PI * 3) % PI2) - Math.PI) < 0.08) h.want = 1;
      h.x = s.x + Math.cos(h.a) * s.r;
      h.y = s.y + Math.sin(h.a) * s.r;
      if (h.want > 0) {
        h.want = 0;
        const leg = LEG[h.i];
        kick(h, s, h.a, leg && Math.abs(((h.a - leg.at + Math.PI * 3) % PI2) - Math.PI) >= leg.half);
        h.mode = "fly";
        K.snd.play("jump");
        K.snd.play("spring");
      }
    } else if (h.mode === "fly") {
      const e = float(h, next ? [s, next] : [s], dt);
      if (e) {
        h.mode = "run";
        h.a = Math.atan2(h.y - e.y, h.x - e.x);
        h.land = h.t;
        K.snd.play("land", 1);
        if (next && e === next && e !== s) {
          h.i++;
          h.lap = h.miss = 0;
          h.life = 0;
          K.gain(300, null);
          K.snd.play("star", h.i);
          if (h.i === PATH.length - 1) {
            h.mode = "fin";
            h.t0 = h.t;
          }
        }
      }
    } else if (h.mode === "lost") {
      // 星がくずれた：くるくる落ちて、星が元にもどる
      h.lt += dt;
      const u = clamp((h.lt - 0.55) / 0.75, 0, 1);
      const a = LEG[h.i].a0;
      const [tx, ty] = [s.x + Math.cos(a) * s.r, s.y + Math.sin(a) * s.r];
      if (h.lt < 0.55) h.y += 260 * dt;
      else {
        h.from ??= [h.x, h.y];
        h.x = lerp(h.from[0], tx, u * u * (3 - 2 * u));
        h.y = lerp(h.from[1], ty, u * u * (3 - 2 * u));
      }
      if (u === 1) Object.assign(h, { mode: "run", a, life: 0, from: null, land: h.t });
    } else {
      const t = h.t - h.t0;
      h.a = lerp(h.a, h.a + turn(-Math.PI / 2 - h.a), Math.min(1, dt * 3)); // 星のてっぺんへ
      h.x = s.x + Math.cos(h.a) * s.r;
      h.y = s.y + Math.sin(h.a) * s.r;
      if (t > 2.9 && !h.lit) {
        h.lit = 1;
        K.flash("#fff7c8", 0.6);
        K.snd.play("fever");
        K.snd.play("boom");
        K.call(T.fin, "", "gold");
        K.gain(3000, null);
      }
      if (t > 5.6) trip.T = Math.min(trip.T, trip.t);
    }
    if (h.mode === "run" || h.mode === "fly") {
      // タコ
      const leg = LEG[h.i];
      if (leg?.octo != null && !h.gone[h.i]) {
        const [ox, oy] = [s.x + Math.cos(leg.octo) * (s.r + 24), s.y + Math.sin(leg.octo) * (s.r + 24)];
        const [px, py] = [h.x + ((h.x - s.x) / s.r) * 26, h.y + ((h.y - s.y) / s.r) * 26];
        if (Math.hypot(ox - px, oy - py) < 36) {
          h.gone[h.i] = h.t;
          pain(trip, h);
        }
      }
      // ひびの星
      if (s.crack && h.mode === "run") {
        h.life += dt;
        if (h.life > LIFE) {
          h.mode = "lost";
          h.lt = 0;
          h.miss = (h.miss || 0) + 1;
          pain(trip, h);
          K.snd.play("smash");
        }
      }
    }
    for (const o of trip.list)
      if (!o.got && Math.hypot(o.x - h.x, o.y - h.y) < 84) {
        o.got = 1;
        h.rest.push(o);
        trip.n++;
        trip.pop = trip.t;
        K.gain(200, null);
        K.snd.play("trick", Math.min(4, trip.n));
      }
    look(h, dt);
  }
  function pain(trip, h) {
    if (h.safe > 0) return;
    h.safe = 1.2;
    h.hurt = 0.6;
    api.lose();
    if (trip.n) trip.n--;
  }
  // カメラ：今の星と次の星が、いつも入る。星の上にいる間は、動かない
  function look(h, dt) {
    const { VW, VH, tall } = K.size;
    const s = STAR[PATH[h.i]];
    const n = STAR[PATH[h.i + 1]] || s;
    const z1 = tall ? Math.min(VW / 760, (VH * 0.56) / 760) : (VH * 0.86) / 800;
    const fin = h.mode === "fin" ? ease(0.3, 1.7, h.t - h.t0) : 0;
    const z0 = Math.min((VW * 0.86) / 1080, (VH * (tall ? 0.6 : 0.86)) / 1800);
    const [tx, ty] = [(s.x + n.x) / 2, (s.y + n.y) / 2];
    h.cx ??= tx;
    h.cy ??= ty;
    h.cx += (tx - h.cx) * (1 - Math.exp(-dt * 2.6));
    h.cy += (ty - h.cy) * (1 - Math.exp(-dt * 2.6));
    h.view = [z1 * (z0 / z1) ** fin, lerp(h.cx, 0, fin), lerp(h.cy, tall ? 90 : 70, fin)];
  }

  /* ── 絵 ── */
  // 「8」の線の、u（0〜1）の所
  const eight = (u) => {
    if (u < 0.5) {
      const a = Math.PI / 2 + u * 2 * PI2;
      return [Math.cos(a) * 345, -325 + Math.sin(a) * 325];
    }
    const a = -Math.PI / 2 + (u - 0.5) * 2 * PI2;
    return [Math.cos(a) * 400, 395 + Math.sin(a) * 395];
  };
  function trail(to, w, c, dash) {
    if (to <= 0) return;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = "round";
    g.setLineDash(dash || []);
    g.beginPath();
    for (let i = 0; i <= 120 * to; i++) g.lineTo(...eight(Math.min(to, i / 120)));
    g.lineTo(...eight(to));
    g.stroke();
    g.setLineDash([]);
  }
  function planet(i, h, now, fin) {
    const s = STAR[i];
    const c = K.clock;
    const here = PATH[h.i] === i;
    const dead = here && h.mode === "lost" && h.lt < 0.9;
    const worn = here && s.crack && h.mode !== "fin" ? clamp((h.life - 1.2) / (LIFE - 1.2), 0, 1) : 0;
    const shake = worn > 0.2 ? Math.sin(c * 60) * worn * 4 : 0;
    g.save();
    g.translate(s.x + shake, s.y);
    g.lineJoin = g.lineCap = "round";
    if (dead) {
      // くだけたかけら
      const u = h.lt / 0.9;
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * PI2;
        g.globalAlpha = 1 - u;
        g.fillStyle = k % 2 ? s.c : s.d;
        g.beginPath();
        g.arc(Math.cos(a) * s.r * (0.5 + u), Math.sin(a) * s.r * (0.5 + u) + u * u * 90, s.r * 0.24 * (1 - u * 0.5), 0, 7);
        g.fill();
      }
      g.restore();
      return;
    }
    K.glow(0, 0, s.r * 1.55, "255,240,200", now ? 0.5 : 0.28);
    if (s.kind === 2) {
      // 輪のある星（うしろ半分）
      for (const [w, col] of [
        [19, INK],
        [10, "#fff3c4"],
      ]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.ellipse(0, s.r * 0.42, s.r * 1.34, s.r * 0.3, -0.12, Math.PI, PI2);
        g.stroke();
      }
    }
    const l = g.createRadialGradient(-s.r * 0.35, -s.r * 0.4, s.r * 0.1, 0, 0, s.r);
    l.addColorStop(0, "#ffffff");
    l.addColorStop(0.35, s.c);
    l.addColorStop(1, s.d);
    g.fillStyle = l;
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.beginPath();
    g.arc(0, 0, s.r, 0, 7);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = s.d;
    g.globalAlpha = 0.45;
    if (s.kind === 1)
      for (const v of [-0.55, 0, 0.55]) {
        g.beginPath();
        g.ellipse(0, v * s.r, s.r * 1.1, s.r * 0.12, -0.3, 0, 7);
        g.fill();
      }
    else
      for (let k = 0; k < 6; k++) {
        const a = noise(i * 9 + k) * PI2;
        g.beginPath();
        g.arc(Math.cos(a) * s.r * 0.68, Math.sin(a) * s.r * 0.68, s.r * (0.09 + noise(i + k * 7) * 0.1), 0, 7);
        g.fill();
      }
    g.globalAlpha = 1;
    g.restore();
    // 雪のふち（すべれる所）
    g.beginPath();
    g.arc(0, 0, s.r, 0, 7);
    g.stroke();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 9;
    g.beginPath();
    g.arc(0, 0, s.r - 7, 0, 7);
    g.stroke();
    // ねむっている顔
    g.strokeStyle = INK;
    g.lineWidth = 6;
    const wake = (here && h.mode === "run") || fin;
    for (const e of [-1, 1]) {
      g.beginPath();
      if (wake) {
        g.fillStyle = INK;
        g.arc(e * s.r * 0.27, -s.r * 0.02, s.r * 0.065, 0, 7);
        g.fill();
      } else {
        g.arc(e * s.r * 0.27, -s.r * 0.06, s.r * 0.1, 0.25, Math.PI - 0.25);
        g.stroke();
      }
      g.fillStyle = "rgba(255,110,120,.4)";
      g.beginPath();
      g.ellipse(e * s.r * 0.42, s.r * 0.15, s.r * 0.1, s.r * 0.06, 0, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.arc(0, s.r * 0.12, s.r * 0.09, 0.2, Math.PI - 0.2);
    g.stroke();
    if (s.kind === 2) {
      // 輪の、手前半分
      for (const [w, col] of [
        [19, INK],
        [10, "#fff3c4"],
      ]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.ellipse(0, s.r * 0.42, s.r * 1.34, s.r * 0.3, -0.12, 0, Math.PI);
        g.stroke();
      }
    }
    // ひび
    if (s.crack && !fin) {
      g.strokeStyle = INK;
      g.lineWidth = 5 + worn * 4;
      const n = 3 + Math.round(worn * 4);
      for (let k = 0; k < n; k++) {
        const a = (k / 7) * PI2 + 0.5;
        const m = lerp(0.35, 0.95, here ? worn : 0);
        g.beginPath();
        g.moveTo(Math.cos(a) * s.r, Math.sin(a) * s.r);
        g.lineTo(Math.cos(a + 0.16) * s.r * (1 - m * 0.3), Math.sin(a + 0.16) * s.r * (1 - m * 0.3));
        g.lineTo(Math.cos(a - 0.1) * s.r * (1 - m * 0.6), Math.sin(a - 0.1) * s.r * (1 - m * 0.6));
        g.stroke();
      }
      if (worn > 0.45) {
        g.fillStyle = `rgba(255,80,80,${0.22 + Math.sin(c * 14) * 0.16})`;
        g.beginPath();
        g.arc(0, 0, s.r, 0, 7);
        g.fill();
      }
    }
    g.restore();
  }
  // とぶ場所の、矢印
  function arrow(h) {
    const leg = LEG[h.i];
    if (!leg) return;
    const s = STAR[PATH[h.i]];
    const t = STAR[PATH[h.i + 1]];
    const off = Math.abs(((h.a - leg.at + Math.PI * 3) % PI2) - Math.PI);
    const hot = h.mode === "run" && off < leg.half;
    const c = K.clock;
    // とべる所が、光る
    g.strokeStyle = hot ? "#ffffff" : "#d6ff4a";
    g.lineWidth = hot ? 20 : 15;
    g.lineCap = "round";
    g.globalAlpha = 0.95;
    g.beginPath();
    g.arc(s.x, s.y, s.r + 2, leg.at - leg.half * 0.85, leg.at + leg.half * 0.85);
    g.stroke();
    g.globalAlpha = 1;
    // 次の星まで、点々
    const [ax, ay] = [Math.cos(leg.at), Math.sin(leg.at)];
    const [x0, y0] = [s.x + ax * (s.r + 30), s.y + ay * (s.r + 30)];
    const d = Math.hypot(t.x - x0, t.y - y0);
    const [dx, dy] = [(t.x - x0) / d, (t.y - y0) / d];
    for (let u = 62 + ((c * 70) % 34); u < d - t.r - 8; u += 34) {
      g.fillStyle = "#eaffb0";
      g.beginPath();
      g.arc(x0 + dx * u, y0 + dy * u, 6, 0, 7);
      g.fill();
    }
    g.save();
    g.translate(x0 + dx * (18 + Math.sin(c * 7) * 9), y0 + dy * (18 + Math.sin(c * 7) * 9));
    g.rotate(Math.atan2(dy, dx));
    const k = hot ? 1.45 : 1.1;
    g.scale(k, k);
    g.fillStyle = hot ? "#ffffff" : "#b6ff4a";
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.lineJoin = "round";
    g.beginPath();
    for (const [x, y] of [
      [-22, -10],
      [4, -10],
      [4, -25],
      [34, 0],
      [4, 25],
      [4, 10],
      [-22, 10],
    ])
      g.lineTo(x, y);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
    // 次の星の、まわりの輪
    g.strokeStyle = `rgba(214,255,74,${0.5 + Math.sin(c * 5) * 0.25})`;
    g.lineWidth = 6;
    g.setLineDash([18, 16]);
    g.lineDashOffset = -c * 40;
    g.beginPath();
    g.arc(t.x, t.y, t.r + 20, 0, 7);
    g.stroke();
    g.setLineDash([]);
  }
  const DOT = Array.from({ length: 120 }, (_, i) => [noise(i + 2), noise(i + 300), 0.35 + noise(i + 600) * 0.65]);
  function paint(trip) {
    const { VW, VH, tall } = K.size;
    const h = trip.h;
    const c = K.clock;
    const [z, vx, vy] = h?.view || [1, 0, 0];
    const fin = h?.mode === "fin" ? h.t - h.t0 : 0;
    // 宇宙
    const l = g.createLinearGradient(0, 0, 0, VH);
    l.addColorStop(0, "#0c0a33");
    l.addColorStop(0.6, "#2a1c6e");
    l.addColorStop(1, "#5a2f8f");
    g.fillStyle = l;
    g.fillRect(-2, -2, VW + 4, VH + 4);
    const im = K.IMG.qSpace;
    if (im) {
      const hh = Math.max(VH / 0.6, (VW * im.height) / im.width);
      const w = (hh * im.width) / im.height;
      g.globalAlpha = 0.55;
      g.drawImage(im, (VW - w) / 2 - vx * 0.06, -vy * 0.05 - VH * 0.03, w, hh);
      g.globalAlpha = 1;
      const f = g.createLinearGradient(0, VH * 0.5, 0, VH);
      f.addColorStop(0, "rgba(40,24,104,0)");
      f.addColorStop(0.5, "rgba(52,30,120,.95)");
      f.addColorStop(1, "#5a2f8f");
      g.fillStyle = f;
      g.fillRect(-2, VH * 0.5, VW + 4, VH * 0.5 + 4);
    }
    g.fillStyle = "#ffffff";
    for (const [x, y, d] of DOT) {
      const px = (((x - (vx * d * 0.12) / VW) % 1) + 1) % 1;
      const py = (((y - (vy * d * 0.12) / VH) % 1) + 1) % 1;
      g.globalAlpha = (0.35 + d * 0.6) * (0.7 + Math.sin(c * 2 + x * 50) * 0.3);
      g.beginPath();
      g.arc(px * VW, py * VH, 0.8 + d * 1.9, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    if (!h) return;
    g.save();
    g.translate(VW / 2, VH * (tall ? 0.5 : 0.53));
    g.scale(z, z);
    g.translate(-vx, -vy);
    // 通ってきた道
    const done = clamp(h.i / (PATH.length - 1), 0, 1);
    if (!fin) trail(done, 7, "rgba(255,240,170,.5)", [2, 22]);
    const ids = [...new Set(PATH)];
    for (const i of ids) planet(i, h, PATH[h.i] === i || PATH[h.i + 1] === i, fin);
    if (fin) {
      const u = ease(1.3, 2.9, fin);
      const beat = h.lit ? 1 + Math.sin(c * 6) * 0.12 : 1;
      trail(u, 62 * beat, "rgba(255,226,122,.3)");
      trail(u, 30 * beat, "#ffd23f");
      trail(u, 12, "#ffffff");
      if (u > 0 && u < 1) {
        const [x, y] = eight(u);
        K.glow(x, y, 150, "255,250,210", 1);
        K.spr("star", x, y, 2.2, c * 6, 0.5);
      }
    }
    if (h.mode === "run" || h.mode === "fly") arrow(h);
    for (const o of trip.list) if (!o.got && !fin) K.spr("token", o.x, o.y + Math.sin(c * 4 + o.i) * 4, 1.05, 0, 0.5);
    // タコ
    LEG.forEach((leg, i) => {
      if (leg.octo === null || i !== h.i) return;
      const s = STAR[PATH[i]];
      const gone = h.gone[i] ? h.t - h.gone[i] : 0;
      if (gone > 0.8) return;
      g.save();
      g.translate(s.x, s.y);
      g.rotate(leg.octo + Math.PI / 2);
      g.translate(0, -s.r - gone * 260);
      g.rotate(gone * 9 + Math.sin(c * 5) * 0.08);
      g.scale(1, 1 + Math.sin(c * 7) * 0.05);
      api.sprite("qFoe4", 2, 70);
      g.restore();
    });
    // やつもりん
    const s = STAR[PATH[h.i]];
    const near = h.mode === "fly" && h.near ? h.near : s;
    const up = Math.atan2(h.y - near.y, h.x - near.x) + Math.PI / 2;
    h.ang ??= up;
    const diff = ((up - h.ang + Math.PI * 3) % PI2) - Math.PI;
    h.ang += h.mode === "run" || h.mode === "fin" ? diff : diff * 0.12;
    if (h.mode === "lost") h.ang += 0.16 * (h.lt < 1 ? 1 : 0);
    g.save();
    if (h.safe > 0 && Math.sin(h.t * 40) > 0.2) g.globalAlpha = 0.45;
    K.rider(
      h.x,
      h.y,
      h.ang,
      fin ? 1.1 + ease(0.3, 1.7, fin) * 0.9 : 1.1,
      fin ? "yay" : h.hurt > 0 || h.mode === "lost" ? "wow" : h.mode === "fly" ? "grab" : "land",
    );
    g.restore();
    const ld = h.t - h.land;
    if (ld < 0.35 && h.mode === "run") {
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 6; i++) {
        const a = h.a - 0.1 - ld * 1.2 + (i - 3) * 0.09;
        g.globalAlpha = 1 - ld / 0.35;
        g.beginPath();
        g.arc(s.x + Math.cos(a) * (s.r + 6 + ld * 60), s.y + Math.sin(a) * (s.r + 6 + ld * 60), 9 * (1 - ld * 2), 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    g.restore();
    trip.at = [VW / 2 + (h.x - vx) * z, VH * (tall ? 0.5 : 0.53) + (h.y - vy) * z];
    if (h.tip) {
      g.globalAlpha = ease(0, 0.2, h.t - h.tip) * clamp(3.2 - h.t + h.tip, 0, 1);
      const q = 34 * (Math.min(VH, VW * 1.5) / 720);
      if (g.globalAlpha > 0) {
        g.font = `900 ${q}px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", Meiryo, sans-serif`;
        g.textAlign = "center";
        g.lineJoin = "round";
        g.lineWidth = q * 0.26;
        g.strokeStyle = "#0b2450";
        g.fillStyle = "#ffe27a";
        g.strokeText(T.how, VW / 2, VH * 0.27);
        g.fillText(T.how, VW / 2, VH * 0.27);
      }
      g.globalAlpha = 1;
    }
    // 流れ星
    if (h.lit)
      for (let i = 0; i < 7; i++) {
        const q = (fin * 0.7 + noise(i + 4)) % 1;
        const [x, y] = [VW * (1.15 - q * 1.5 + noise(i) * 0.5), VH * (-0.1 + q * 0.8 + noise(i + 20) * 0.25)];
        const m = g.createLinearGradient(x, y, x + 120, y - 66);
        m.addColorStop(0, "rgba(255,255,255,.95)");
        m.addColorStop(1, "rgba(255,255,255,0)");
        g.strokeStyle = m;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 120, y - 66);
        g.stroke();
      }
    const white = ease(5.1, 5.55, fin);
    if (white > 0) {
      g.fillStyle = `rgba(20,12,60,${white})`;
      g.fillRect(-2, -2, VW + 4, VH + 4);
    }
  }

  /* ── コースの上：ジャンプ台から、星空へ ── */
  function enter(trip, dt) {
    const { r, cam } = K;
    const { o, t } = trip;
    if (!o.cry) {
      o.cry = 1;
      K.call(T.call, "", "gold");
      K.snd.play("boom");
      K.snd.play("lift");
      K.puff(o.x, o.y, 26, 420);
    }
    r.x = trip.x + 430 * t;
    r.y = trip.y - 1150 * t + 240 * t * t;
    r.ang += (-0.5 - r.ang) * Math.min(1, dt * 7);
    if (Math.random() < dt * 60) K.burst(r.x - 20, r.y, "#ffe27a", 2);
    cam.y += (r.y + 60 - cam.y) * Math.min(1, dt * 7);
    cam.z += (1 - cam.z) * Math.min(1, dt * 3);
    K.gather();
  }
  return { TIME, T, enter, course, step, paint, LEG, PATH, STAR };
}
