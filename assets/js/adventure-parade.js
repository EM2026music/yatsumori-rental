/* 冒険04「オバケのパレード」
   オバケたちの山車（だし）が、夜の街を進む。おすとジャンプで、屋根から屋根へ乗りついでいく。
   落ちても、やられない。下で踊っているオバケたちが、胴上げで、ぽーんと上へもどしてくれる。
   山車は、来る時刻（at）と、乗っていられる秒（w）で持つ。yatsumorin-quest.js の TRIP から呼ぶ */
"use strict";
function makeParade(K, L, api) {
  const { g, clamp, lerp, ground } = K;
  const INK = "#2a1a3e";
  const T = { call: L("オバケのパレード！", "GHOST PARADE!", "鬼怪大遊行！"), how: L("おすと、ジャンプ！", "Press to jump!", "按下就跳！") };
  const W = 0.95; // コースの上で見せる秒
  const BEAT = 0.5; // みんなが、はねる間かく
  // h＝屋根の高さ、w＝長さ（秒）、rider＝乗っているオバケ [絵, 番号, 大きさ]、top＝屋根の上にいる子（とびこえる）
  const FLOAT = [
    { h: 0.46, w: 1.7, c: "#7a4bd0", d: "#ffd23f", rider: [["qFoe1", 5, 0.2]] },
    { h: 0.46, w: 1.5, c: "#d9583f", d: "#ffe9a8", rider: [["qFoe6", 5, 0.25]] },
    { h: 0.56, w: 1.5, c: "#2f8f8a", d: "#b6ff4a", rider: [["qFoe6", 4, 0.27]] },
    { h: 0.48, w: 2.1, c: "#c23f78", d: "#ffd23f", rider: [["qFoe1", 2, 0.24]], top: ["qFoe6", 3] },
    { h: 0.58, w: 1.5, c: "#3f62c9", d: "#8fe3ff", rider: [["qFoe2", 4, 0.22]] },
    { h: 0.66, w: 1.4, c: "#7a4bd0", d: "#ff9bd2", rider: [["qFoe1", 4, 0.2]] },
    { h: 0.52, w: 2.1, c: "#e08a2e", d: "#fff4cf", rider: [["qFoe2", 1, 0.28]], top: ["qFoe1", 5] },
    { h: 0.6, w: 1.5, c: "#3d9a55", d: "#ffd23f", rider: [["qFoe2", 3, 0.26]] },
    { h: 0.56, w: 9, c: "#7a4bd0", d: "#ffd23f", end: 1, rider: [] },
  ];
  const GAP = 0.5;
  let n = W + 0.02;
  FLOAT.forEach((f) => {
    f.at = n - (f === FLOAT[0] ? 0.7 : 0);
    n = f.at + f.w + GAP;
  });
  const LAST = FLOAT[FLOAT.length - 1];
  const STOP = LAST.at + 1.5; // パレードが、とまる時
  const TIME = [W, STOP + 2.9];
  const CROWD = [
    ["qFoe1", 0],
    ["qFoe6", 1],
    ["qFoe2", 4],
    ["qFoe6", 2],
    ["qFoe1", 0],
    ["qFoe2", 5],
    ["qFoe1", 2],
    ["qFoe2", 3],
  ];
  const noise = (v) => {
    const q = Math.sin(v * 57.3) * 43758.5453;
    return q - Math.floor(q);
  };
  const ease = (a, b, v) => {
    const q = clamp((v - a) / (b - a), 0, 1);
    return q * q * (3 - 2 * q);
  };
  const clockOf = (t) => (t < STOP - 0.6 ? t : STOP - 0.6 + 0.6 * (1 - (1 - clamp((t - STOP + 0.6) / 1.2, 0, 1)) ** 2)); // さいごは、ゆっくり止まる
  const on = (t) => FLOAT.find((f) => t >= f.at && t <= f.at + f.w);
  // 曲に合わせて、みんなが、はねる
  const hop = (t, i = 0) => Math.abs(Math.sin(((t / BEAT + (i % 2) * 0.5) * Math.PI) / 1));

  function course() {
    const list = [];
    FLOAT.forEach((f, i) => {
      if (i) list.push({ k: "coin", at: f.at - GAP / 2, h: Math.max(f.h, FLOAT[i - 1].h) + 0.25 });
      if (f.top) list.push({ k: "top", at: f.at + f.w * 0.56, h: f.h, art: f.top, hit: 0 });
    });
    return list;
  }
  // 高さは、画面の「ものさし」H を 1 とした割合で持つ（y＝道からの高さ）
  function step(trip, dt, hold) {
    const h = (trip.h ??= { y: FLOAT[0].h, vy: 0, on: 1, land: -9, toss: -9, hurt: 0 });
    const real = trip.t;
    const t = clockOf(real);
    const tap = hold && !h.was;
    h.was = hold;
    h.want = tap ? 0.14 : Math.max(0, (h.want || 0) - dt);
    h.late = Math.max(0, (h.late || 0) - dt);
    h.hurt = Math.max(0, h.hurt - dt);
    const f = on(t);
    const free = real < STOP + 0.2;
    if (h.on && !f) {
      h.on = 0;
      h.vy = 0;
      h.late = 0.1;
    }
    if (h.want > 0 && free && (h.on || h.late > 0)) {
      h.want = h.late = 0;
      h.on = 0;
      h.vy = 1.85;
      K.snd.play("jump");
      K.snd.play("spring");
    }
    if (h.on) h.y = f.h;
    else {
      const was = h.y;
      h.vy -= 4.7 * dt;
      h.y += h.vy * dt;
      if (f && h.vy < 0 && was >= f.h - 0.05 && h.y <= f.h) {
        h.y = f.h;
        h.on = 1;
        h.vy = 0;
        h.land = real;
        K.snd.play("land", 1);
      } else if (h.y < 0.2) {
        // 胴上げ：わっしょい
        h.y = 0.2;
        h.vy = 2.55;
        h.toss = real;
        K.snd.play("spring");
        K.snd.play("trick", 1);
      }
    }
    for (const o of trip.list) {
      if (o.k === "coin" && !o.got && Math.abs(t - o.at) < 0.16 && Math.abs(h.y + 0.1 - o.h) < 0.19) {
        o.got = 1;
        trip.n++;
        trip.pop = real;
        K.gain(200, null);
        K.snd.play("trick", Math.min(4, trip.n));
      } else if (o.k === "top" && !o.hit && Math.abs(t - o.at) < 0.07 && h.y < o.h + 0.13) {
        o.hit = real;
        const over = h.vy < 0 && h.y > o.h + 0.04;
        h.on = 0;
        h.vy = over ? 1.85 : 1.45;
        h.hurt = over ? 0 : 0.5;
        K.snd.play(over ? "spring" : "guard");
      }
    }
    if (real > STOP && !trip.party) {
      trip.party = 1;
      K.snd.play("fever");
      K.snd.play("boom");
      K.gain(2000, null);
    }
  }

  /* ── 絵 ── */
  const rr = (x, y, w, h, r = 0) => {
    g.beginPath();
    r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
  };
  function lamp(x, y, r, c) {
    K.glow(x, y, r * 3, "255,214,120", 0.35);
    g.fillStyle = c;
    g.strokeStyle = INK;
    g.lineWidth = r * 0.22;
    g.beginPath();
    g.ellipse(x, y, r * 0.85, r, 0, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = "#fff0b8";
    g.beginPath();
    g.ellipse(x, y, r * 0.38, r * 0.5, 0, 0, 7);
    g.fill();
  }
  // 山車。x＝左はし、y＝道、ww＝長さ、H＝ものさし
  function float(f, x, y, ww, H, t, i) {
    const bob = hop(t, i) * H * 0.008;
    const top = y - f.h * H;
    const base = y - H * 0.13;
    g.save();
    g.lineJoin = g.lineCap = "round";
    g.strokeStyle = INK;
    // 車輪
    const R = H * 0.062;
    for (let q = 0; q < Math.max(2, Math.round(ww / (H * 0.42))); q++) {
      const m = Math.max(2, Math.round(ww / (H * 0.42)));
      const cx = x + ww * 0.1 + (ww * 0.8 * q) / (m - 1);
      g.save();
      g.translate(cx, y - R);
      g.rotate(t * 3);
      g.lineWidth = H * 0.012;
      g.fillStyle = "#c98a4c";
      g.beginPath();
      g.arc(0, 0, R, 0, 7);
      g.fill();
      g.stroke();
      for (let s = 0; s < 3; s++) {
        g.rotate(Math.PI / 3);
        g.beginPath();
        g.moveTo(-R, 0);
        g.lineTo(R, 0);
        g.stroke();
      }
      g.restore();
    }
    g.translate(0, -bob);
    // 奥の暗い部屋と、柱
    g.lineWidth = H * 0.012;
    g.fillStyle = "#3a2360";
    rr(x + ww * 0.05, top, ww * 0.9, base - top, 4);
    g.fill();
    const l = g.createLinearGradient(0, top, 0, base);
    l.addColorStop(0, "rgba(255,196,110,.25)");
    l.addColorStop(1, "rgba(255,206,120,.85)");
    g.fillStyle = l;
    g.fill();
    // 乗っているオバケ
    f.rider.forEach(([k, c, s]) => {
      const m = Math.max(2, Math.round(ww / (H * 0.44)));
      for (let q = 0; q < m; q++) {
        g.save();
        g.translate(x + ww * 0.06 + (ww * 0.88 * (q + 0.5)) / m, base + 2 - hop(t, q) * H * 0.035);
        g.rotate(Math.sin((t / BEAT) * Math.PI) * 0.09);
        api.sprite(k, c, Math.min(H * s, (base - top) * 0.9));
        g.restore();
      }
    });
    for (const u of [0.05, 0.95]) {
      g.fillStyle = "#8a5a36";
      rr(x + ww * u - H * 0.016, top, H * 0.032, base - top);
      g.fill();
      g.stroke();
    }
    // 台
    g.fillStyle = f.c;
    rr(x, base, ww, H * 0.085, 6);
    g.fill();
    g.stroke();
    g.fillStyle = f.d;
    const m = Math.max(4, Math.round(ww / (H * 0.1)));
    for (let q = 0; q < m; q++) {
      g.beginPath();
      g.arc(x + (ww * (q + 0.5)) / m, base + H * 0.042, H * 0.017, 0, 7);
      g.fill();
    }
    // 屋根。ふちは、三角の旗
    const rh = H * 0.07;
    for (let q = 0; q < m; q++) {
      g.fillStyle = q % 2 ? f.d : "#ffffff";
      g.beginPath();
      g.moveTo(x + (ww * q) / m, top + rh * 0.7);
      g.lineTo(x + (ww * (q + 1)) / m, top + rh * 0.7);
      g.lineTo(x + (ww * (q + 0.5)) / m, top + rh * 1.75);
      g.closePath();
      g.fill();
      g.lineWidth = H * 0.006;
      g.stroke();
    }
    g.lineWidth = H * 0.012;
    g.fillStyle = f.c;
    rr(x - H * 0.02, top, ww + H * 0.04, rh, 7);
    g.fill();
    g.stroke();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.moveTo(x - H * 0.028, top + rh * 0.34);
    g.lineTo(x - H * 0.02, top - H * 0.006);
    g.lineTo(x + ww + H * 0.02, top - H * 0.006);
    g.lineTo(x + ww + H * 0.028, top + rh * 0.34);
    const s = Math.max(5, Math.round(ww / (H * 0.085)));
    for (let q = s - 1; q >= 0; q--)
      g.quadraticCurveTo(
        x + ((ww + H * 0.05) * (q + 0.5)) / s - H * 0.025,
        top + rh * (0.66 + noise(q + i * 9) * 0.3),
        x + ((ww + H * 0.05) * q) / s - H * 0.028,
        top + rh * 0.3,
      );
    g.closePath();
    g.fill();
    g.stroke();
    for (const u of [0.02, 0.98]) lamp(x + ww * u, top + rh * 2.2 + Math.sin(t * 5 + u) * 2, H * 0.034, "#e8483f");
    g.restore();
  }
  // いちばん大きい山車：みんながのっている、お祭りのやぐら
  function finale(f, x, y, sp, H, t) {
    const ww = f.w * sp;
    float(f, x, y, ww, H, t, 3);
    const top = y - f.h * H;
    const cast = [
      ["qFoe6", 5, 0.3],
      ["qFoe6", 4, 0.3],
      ["qFoe1", 0, 0.28],
      ["qFoe2", 1, 0.3],
      ["qFoe6", 2, 0.3],
      ["qFoe1", 3, 0.26],
    ];
    // 部屋の中に、ずらり
    for (let i = 0; i < 9; i++) {
      const [k, c, s] = cast[i % cast.length];
      g.save();
      g.translate(x + H * 0.72 + i * H * 0.37, y - H * 0.125 - hop(t, i) * H * 0.035);
      api.sprite(k, c, H * s);
      g.restore();
    }
    return top;
  }
  function paint(trip) {
    const { VW, VH, tall } = K.size;
    const real = trip.t;
    const t = clockOf(real);
    const H = Math.min(VH * 0.44, VW * (tall ? 0.72 : 0.44)); // ものさし
    const sp = tall ? H * 1.02 : H * 1.24; // 1秒に進む長さ
    const gy = VH * (tall ? 0.765 : 0.9);
    const hx = VW * (tall ? 0.33 : 0.27);
    const h = trip.h || { y: FLOAT[0].h, land: -9, toss: -9, on: 1 };
    const X = (at) => hx + (at - t) * sp;
    // 街
    g.fillStyle = "#2b1766";
    g.fillRect(-2, -2, VW + 4, VH + 4);
    const im = K.IMG.qGhost;
    const line = gy - H * 0.1;
    if (im) {
      const hh = line / 0.602;
      const w = (hh * im.width) / im.height;
      const x0 = -((t * sp * 0.16) % (w * 2));
      for (let i = 0; i * w + x0 < VW; i++) {
        g.save();
        g.translate(x0 + i * w, 0);
        if (i % 2) {
          g.translate(w, 0);
          g.scale(-1, 1);
        }
        g.drawImage(im, 0, 0, w + 1, hh);
        g.restore();
      }
    }
    // 道
    const l = g.createLinearGradient(0, line, 0, VH);
    l.addColorStop(0, "#8f7ae0");
    l.addColorStop(0.35, "#b9adf5");
    l.addColorStop(1, "#6a5cc0");
    g.fillStyle = l;
    g.fillRect(-2, line, VW + 4, VH - line + 4);
    g.fillStyle = "rgba(255,255,255,.35)";
    for (let i = 0; i < 12; i++) {
      const w = VW * 1.3;
      const x = ((((i / 12) * w - t * sp) % w) + w) % w;
      g.beginPath();
      g.ellipse(x, gy + H * (0.05 + noise(i) * 0.2), 34, 4, 0, 0, 7);
      g.fill();
    }
    // ちょうちんの、ひも
    const gap = H * 0.78;
    const off = (t * sp * 0.4) % gap;
    const ly = gy - H * 1.16;
    g.strokeStyle = INK;
    g.lineWidth = 3;
    for (let i = -1; i * gap - off < VW + gap; i++) {
      const x = i * gap - off;
      g.beginPath();
      g.moveTo(x, ly);
      g.quadraticCurveTo(x + gap / 2, ly + H * 0.16, x + gap, ly);
      g.stroke();
      const k = Math.floor((t * sp * 0.4) / gap) + i;
      for (const u of [0.17, 0.5, 0.83])
        lamp(
          x + gap * u,
          ly + H * 0.16 * 2 * u * (1 - u) + H * 0.045,
          H * 0.036,
          ["#e8483f", "#7a4bd0", "#e08a2e", "#3d9a55"][(((k * 3 + Math.round(u * 6)) % 4) + 4) % 4],
        );
    }
    // 奥で踊る、オバケたち
    const ring = (row, yy, size, v, dim) => {
      const step = size * 1.02;
      const o = t * sp * v;
      const from = Math.floor((o - step) / step);
      for (let i = from; i * step - o < VW + step; i++) {
        const [k, c] = CROWD[(((i * 3 + row * 2) % 8) + 8) % 8];
        const x = i * step - o;
        const near = Math.abs(x - hx) < H * 0.34 && real - h.toss < 0.45;
        g.save();
        g.globalAlpha = dim;
        g.translate(x, yy - hop(t, i) * size * 0.16 - (near ? size * 0.3 * (1 - (real - h.toss) / 0.45) : 0));
        g.rotate(Math.sin((t / BEAT) * Math.PI + i) * 0.1);
        api.sprite(k, c, size * (0.9 + noise(i) * 0.15));
        g.restore();
      }
      g.globalAlpha = 1;
    };
    ring(0, gy - H * 0.06, H * 0.17, 0.7, 1);
    // 山車
    FLOAT.forEach((f, i) => {
      const x = X(f.at);
      const ww = f.w * sp;
      if (x > VW + 60 || x + ww < -60) return;
      f.end ? finale(f, x, gy, sp, H, t) : float(f, x, gy, ww, H, t, i);
      if (i < FLOAT.length - 1) {
        // 山車をつなぐ、つな
        const nx = X(FLOAT[i + 1].at);
        g.strokeStyle = INK;
        g.lineWidth = H * 0.014;
        g.beginPath();
        g.moveTo(x + ww, gy - H * 0.08);
        g.quadraticCurveTo((x + ww + nx) / 2, gy - H * 0.03, nx, gy - H * 0.08);
        g.stroke();
      }
    });
    for (const o of trip.list) {
      const x = X(o.at);
      if (x < -60 || x > VW + 60) continue;
      if (o.k === "coin") {
        if (!o.got) K.spr("token", x, gy - o.h * H + Math.sin(t * 5 + o.at) * 4, H / 380, 0, 1);
      } else {
        const u = o.hit ? real - o.hit : 9;
        g.save();
        g.translate(x, gy - o.h * H - hop(t) * H * 0.02);
        if (u < 0.5) g.rotate(u * 12);
        api.sprite(o.art[0], o.art[1], H * 0.15);
        g.restore();
      }
    }
    // さいごは、花火
    if (real > STOP)
      for (let i = 0; i < 6; i++) {
        const q = (real - STOP - i * 0.3) / 1.2;
        if (q <= 0 || q >= 1) continue;
        const [cx, cy, R] = [VW * (0.18 + noise(i + 3) * 0.66), VH * (0.16 + noise(i + 8) * 0.2), Math.min(VW, VH) * 0.17 * (1 - (1 - q) ** 3)];
        K.glow(cx, cy, R * 1.3, "255,226,160", 0.4 * (1 - q));
        g.strokeStyle = g.fillStyle = ["#ffe27a", "#ff8fb0", "#8fe3ff", "#b6ff4a", "#ffb35c", "#ffffff"][i];
        g.lineWidth = 4.5;
        g.lineCap = "round";
        g.globalAlpha = 1 - q * q;
        for (let j = 0; j < 30; j++) {
          const a = (j / 15) * Math.PI * 2 + (j > 14 ? 0.2 : 0);
          const k = j > 14 ? 0.6 : 1;
          const [px, py] = [cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k + q * q * R * 0.15];
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * R * k * 0.75, cy + Math.sin(a) * R * k * 0.75);
          g.lineTo(px, py);
          g.stroke();
          g.beginPath();
          g.arc(px, py, 4, 0, 7);
          g.fill();
        }
        g.globalAlpha = 1;
      }
    // やつもりん
    const y = gy - h.y * H;
    trip.at = [hx, y - H * 0.12];
    const party = real > STOP;
    const spin = real - h.toss < 0.7 && !h.on ? ease(0, 0.7, real - h.toss) * Math.PI * 2 : 0;
    g.save();
    g.translate(hx, y - H * 0.13);
    g.rotate(spin);
    K.rider(0, H * 0.13, h.on ? 0 : clamp(-(h.vy || 0) * 0.16, -0.3, 0.24), H / 430, party ? "yay" : h.hurt > 0 || spin ? "wow" : h.on ? "land" : "grab");
    g.restore();
    const d = real - h.land;
    if (d < 0.35 && h.on) {
      g.fillStyle = "#ffffff";
      for (const e of [-1, 1])
        for (let i = 0; i < 3; i++) {
          g.globalAlpha = 1 - d / 0.35;
          g.beginPath();
          g.arc(hx + e * (16 + d * 130 + i * 9), y - i * d * 40, 8 * (1 - d * 2), 0, 7);
          g.fill();
        }
      g.globalAlpha = 1;
    }
    // 手前で踊る、オバケたち
    ring(1, gy + H * 0.13, H * 0.22, 1, 1);
    // 紙ふぶき。さいごは、いっぱい
    const many = party ? 90 : 26;
    for (let i = 0; i < many; i++) {
      const v = 0.1 + noise(i) * 0.12;
      const q = (noise(i + 40) + real * v) % 1;
      const x = ((noise(i + 9) * 1.2 - (t * sp * 0.3) / VW + Math.sin(real * 2 + i) * 0.015) % 1.2) + 0.1;
      const X1 = (((x % 1.2) + 1.2) % 1.2) * VW;
      g.save();
      g.translate(X1, q * (gy + H * 0.1));
      g.rotate(real * (2 + noise(i) * 3) + i);
      g.fillStyle = ["#ffd23f", "#ff8fb0", "#8fe3ff", "#b6ff4a", "#ffffff"][i % 5];
      g.globalAlpha = party ? 1 : 0.8;
      g.fillRect(-7, -5 * Math.cos(real * 5 + i), 14, 10 * Math.cos(real * 5 + i));
      g.restore();
    }
    g.globalAlpha = 1;
  }

  /* ── コースの上：いちばんうしろの山車に、とびのる ── */
  function enter(trip, dt) {
    const { r, cam } = K;
    const { o, t } = trip;
    if (!o.cry) {
      o.cry = 1;
      K.call(T.call, "", "gold");
      K.snd.play("spring");
    }
    const x = o.x + 330;
    const u = clamp(t / 0.7, 0, 1);
    const top = ground(x) + 14 - FLOAT[0].h * 400;
    r.x = lerp(trip.x, x, u) + Math.max(0, t - 0.7) * 120;
    r.y = lerp(trip.y, top, u) - Math.sin(u * Math.PI) * 110;
    r.ang += (0 - r.ang) * Math.min(1, dt * 8);
    cam.y += (r.y + 40 - cam.y) * Math.min(1, dt * 5);
    cam.z += (1 - cam.z) * Math.min(1, dt * 3);
    K.gather();
  }
  const back = (o) => float(FLOAT[0], o.x + 170, ground(o.x + 330) + 14, 400, 400, K.clock, 0);

  return { TIME, T, STOP, enter, back, course, step, paint, FLOAT };
}
