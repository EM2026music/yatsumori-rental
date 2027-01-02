/* 冒険06「からくり屋敷」
   屋根から中へ飛びこむと、建物を横から切った、人形の家みたいな画面になる。上の階から下の階へ、行ったり来たりしながら、すべりおりる。
   はじめに全体を見せてから、ぐっと近づいて、カメラがついていく。さいごは、屋根をぬけて夜空へ → 雲をつきぬけて、雲の上へ。
   おすと、ジャンプ。人形・くるりん床・どんでん返し（回る壁）をこえて、いちばん下の大筒に入り、花火といっしょに、空へ打ち上がる。
   ぶつかっても、落ちても、やられない（落ちたら、下の階へ行くだけ）。
   場所は、階（f＝0が上）と、進んだ割合（s＝0〜1。0がその階の入り口）で持つ。yatsumorin-quest.js の TRIP から呼ぶ */
"use strict";
function makeKarakuri(K, L) {
  const { g, clamp, lerp, rnd, ground } = K;
  const INK = "#2a1a2e";
  const T = { call: L("からくり屋敷！", "TRICK MANSION!", "機關屋敷！"), how: L("おすと、ジャンプ！", "Press to jump!", "按下就跳！") };
  const TIME = [1.15, 90]; // コースの上で見せる秒。終わりは、大筒で飛び出した時に決める
  const END = 0.11; // 階のはしの、下へおりる穴
  const TUBE = 0.83; // 大筒の場所
  const ease = (a, b, v) => {
    const q = clamp((v - a) / (b - a), 0, 1);
    return q * q * (3 - 2 * q);
  };
  const noise = (n) => {
    const q = Math.sin(n * 91.7) * 43758.5453;
    return q - Math.floor(q);
  };

  /* ── 建物の大きさ（画面に合わせて決める） ── */
  function box() {
    const { VW, VH, tall } = K.size;
    const n = tall ? 4 : 3;
    const BW = tall ? VW * 0.9 : Math.min(VW * 0.72, VH * 1.5);
    const top = VH * (tall ? 0.285 : 0.315);
    const low = VH * (tall ? 0.8 : 0.935);
    const left = (VW - BW) / 2;
    return { n, BW, top, low, left, right: left + BW, FH: (low - top) / n, sec: tall ? 4.4 : 5 };
  }
  const dir = (f) => (f % 2 ? -1 : 1);
  const X = (B, f, s) => (dir(f) > 0 ? B.left + B.BW * s : B.right - B.BW * s);
  const S = (B, f, x) => (dir(f) > 0 ? x - B.left : B.right - x) / B.BW;
  const Y = (B, f, s) => B.top + B.FH * (f + 0.93) + (s - 0.5) * B.FH * 0.1; // 床。進むほう へ、少し下る

  /* ── 仕掛けの並び ── */
  // doll＝からくり人形（a＝絵、go＝歩く）、flip＝くるりん床、coin＝8
  function course() {
    const four = K.size.tall;
    const list = [];
    const doll = (f, s, a, go = 0) => list.push({ k: "doll", f, s, a, go, t0: 0 }, { k: "coin", f, s: s - go * 1.1, h: 0.66 });
    const flip = (f, s) => list.push({ k: "flip", f, s, w: 0.085, q: 0 }, { k: "coin", f, s: s + 0.05, h: 0.6 });
    if (four) {
      doll(0, 0.36, 1);
      doll(0, 0.68, 2);
      flip(1, 0.26);
      flip(1, 0.56);
      doll(2, 0.4, 2);
      doll(2, 0.68, 1);
      doll(3, 0.3, 0);
      list.push({ k: "coin", f: 3, s: 0.56, h: 0.36 });
    } else {
      doll(0, 0.28, 1);
      flip(0, 0.5);
      flip(0, 0.74);
      doll(1, 0.4, 2);
      doll(1, 0.68, 1);
      doll(2, 0.26, 0);
      list.push({ k: "coin", f: 2, s: 0.44, h: 0.36 }, { k: "coin", f: 2, s: 0.58, h: 0.36 });
    }
    return list;
  }
  const WALL = () => (K.size.tall ? 2 : 1); // どんでん返しの階
  const DOOR = [0.17, 0.83]; // 回る壁の場所

  /* ── うごき ── */
  function step(trip, dt, on) {
    const B = box();
    const h = (trip.h ??= { f: 0, x: X(B, 0, 0.09), y: B.top - B.FH * 1.1, vy: 0, on: 0, mode: "run", t: 0, spin: [9, 9], key: B.n + "/" + Math.round(B.BW) });
    // 画面の向きが変わったら、同じ所からつづける
    if (h.key !== B.n + "/" + Math.round(B.BW)) {
      h.key = B.n + "/" + Math.round(B.BW);
      if (trip.list.some((o) => o.f >= B.n) || h.f >= B.n || h.n !== B.n) trip.list = course();
      h.f = Math.min(h.f, B.n - 1);
      h.x = X(B, h.f, 0.1);
      h.y = Y(B, h.f, 0.1);
    }
    h.n = B.n;
    h.t += dt;
    h.hurt = Math.max(0, (h.hurt || 0) - dt);
    h.spin = h.spin.map((v) => v + dt);
    const tap = on && !h.was;
    h.was = on;
    h.want = tap ? 0.14 : Math.max(0, (h.want || 0) - dt);
    for (const o of trip.list) if (o.k === "flip") o.q = clamp(o.q + (o.open ? dt * 5 : 0), 0, 1);
    if (h.mode === "run") run(trip, h, B, dt);
    else launch(trip, h, B, dt);
    look(h, B, dt);
    h.s = S(B, h.f, h.x); // 自動プレイ用
  }
  /* カメラ：全体（1倍）→ ぐっと近づく（Z倍）→ 大筒に火がついたら、また全体。
     ジャンプでは上下に動かさない（床の高さに合わせる）。h.view＝[倍率, 中心x, 中心y] */
  function look(h, B, dt) {
    const { VW, VH, tall } = K.size;
    const Z = tall ? 2.1 : 1.72;
    const [w, hh] = [VW / Z / 2, VH / Z];
    const tx = clamp(h.x + dir(h.f) * w * 0.36, B.left - 14 + w, B.right + 14 - w);
    const ty = Y(B, h.f, 0.5) - hh * (tall ? 0.1 : 0.2);
    h.cx ??= tx;
    h.cy ??= ty;
    h.cx += (tx - h.cx) * (1 - Math.exp(-dt * 3.4));
    h.cy += (ty - h.cy) * (1 - Math.exp(-dt * 4));
    const k = ease(0.5, 1.35, h.t) * (h.mode === "in" ? 1 - ease(0.55, 1.35, h.t - h.t0) : 1);
    const z = 1 + (Z - 1) * k;
    h.view = [z, lerp(VW / 2, h.cx, k), lerp(VH / 2, h.cy, k)];
  }
  const shown = (h, x, y) => [K.size.VW / 2 + (x - h.view[1]) * h.view[0], K.size.VH / 2 + (y - h.view[2]) * h.view[0]];
  function run(trip, h, B, dt) {
    const d = dir(h.f);
    const G = B.FH * 10.2;
    h.x = clamp(h.x + d * (B.BW / B.sec) * dt * (h.hurt > 0.3 ? 0.6 : 1) * ease(0.85, 1.35, h.t), B.left + B.BW * 0.045, B.right - B.BW * 0.045);
    const s = S(B, h.f, h.x);
    const fy = Y(B, h.f, s);
    const open = (s > 1 - END && h.f < B.n - 1) || trip.list.some((o) => o.k === "flip" && o.open && o.f === h.f && s > o.s && s < o.s + o.w);
    if (h.on && open) {
      h.on = 0;
      h.vy = 0;
      h.late = 0.09;
    }
    h.late = Math.max(0, (h.late || 0) - dt);
    if (h.want > 0 && (h.on || h.late > 0) && s < 1 - END) {
      h.want = h.late = 0;
      h.on = 0;
      h.vy = -B.FH * 3.2;
      K.snd.play("jump");
      K.snd.play("spring");
    }
    if (h.on) h.y = fy;
    else {
      const was = h.y;
      h.vy += G * dt;
      h.y += h.vy * dt;
      if (!open && h.vy > 0 && was <= fy + 6 && h.y >= fy) {
        h.y = fy;
        h.on = 1;
        h.vy = 0;
        h.land = h.t;
        K.snd.play("land", 1);
      } else if (h.y > fy + B.FH * 0.3 && h.f < B.n - 1) h.f++; // 下の階へ
    }
    // どんでん返し：壁といっしょに、くるっと回って、うらの部屋へ
    if (h.f === WALL()) {
      const q = S(B, h.f, h.x);
      const back = q > DOOR[0] && q < DOOR[1];
      if (back !== !!h.back) {
        h.spin[back ? 0 : 1] = 0;
        K.snd.play("lift");
        K.snd.play("stomp");
      }
      h.back = back;
    } else h.back = false;
    for (const o of trip.list) {
      if (o.f !== h.f) continue;
      const q = S(B, h.f, h.x);
      if (o.k === "flip") {
        // 近づくと、ふるえて、くるっと開く
        if (!o.open && q > o.s - 0.2) o.shake = h.t;
        if (!o.open && q > o.s - 0.085) {
          o.open = 1;
          K.snd.play("stomp");
        }
      } else if (o.k === "coin") {
        if (o.got) continue;
        const cy = Y(B, o.f, o.s) - o.h * B.FH;
        if (Math.abs(q - o.s) * B.BW < B.FH * 0.24 && Math.abs(h.y - B.FH * 0.26 - cy) < B.FH * 0.3) {
          o.got = 1;
          trip.n++;
          trip.pop = trip.t;
          K.gain(200, null);
          K.snd.play("trick", Math.min(4, trip.n));
        }
      } else if (o.k === "doll" && !o.hit && Math.abs(q - o.s) < 0.032) {
        const up = Y(B, h.f, q) - h.y;
        if (up > B.FH * 0.24) continue;
        // ふんでも、ぶつかっても、ぴょんとこえる。人形は、びっくりするだけ
        o.hit = h.t;
        h.on = 0;
        h.vy = -B.FH * (up > B.FH * 0.1 && h.vy > 0 ? 3 : 2.5);
        if (up <= B.FH * 0.1) {
          h.hurt = 0.5;
          K.snd.play("guard");
        } else {
          K.gain(100, null);
          K.snd.play("spring");
        }
      }
    }
    if (h.f === B.n - 1 && S(B, h.f, h.x) > TUBE - 0.1) {
      h.mode = "in";
      h.t0 = h.t;
      h.x0 = h.x;
      h.y0 = h.y;
      K.snd.play("spring");
    }
  }
  // 大筒に入る → 火がつく → 全部の階をぬけて、空へ
  function launch(trip, h, B, dt) {
    const t = h.t - h.t0;
    const x = X(B, B.n - 1, TUBE);
    const y = Y(B, B.n - 1, TUBE);
    if (t < 0.5) {
      const u = t / 0.5;
      h.x = lerp(h.x0, x, u);
      h.y = lerp(h.y0, y - B.FH * 0.34, u) - Math.sin(u * Math.PI) * B.FH * 0.32;
    } else if (t < 1.5) {
      if (!h.fuse) {
        h.fuse = 1;
        K.snd.play("land", 1);
        K.snd.play("warn");
      }
      h.x = x;
      h.y = y - B.FH * 0.26 + Math.sin(h.t * 50) * 1.5;
    } else {
      if (!h.fly) {
        h.fly = 1;
        K.snd.play("boom");
        K.snd.play("bolt");
        K.flash("#fff3c0", 0.6);
        K.gain(2000, null);
      }
      // 屋根をぬけて（0.5）、花火の中（〜1.9）、雲をつきぬけて（〜3.6）、雲の上へ
      const u = t - 1.5;
      const { VW, VH } = K.size;
      const roofY = B.top - B.FH * 0.5;
      h.y = u < 0.5 ? lerp(y - B.FH * 0.26, roofY, (u / 0.5) ** 1.5) : lerp(roofY, VH * 0.43, ease(0.5, 1.15, u)) + Math.sin(h.t * 3) * 5;
      h.x = lerp(x, VW / 2, ease(0.42, 1.1, u));
      h.big = ease(0.45, 1.1, u);
      h.up = u;
      h.lift = VH * (ease(0.45, 1.5, u) * 0.3 + Math.max(0, u - 1.75) ** 2 * 1.1); // 家が、下へ遠ざかる
      if (u > 1.8 && !h.wind) {
        h.wind = 1;
        K.snd.play("wind");
      }
      if (u > 0.6 && !h.sky) {
        h.sky = 1;
        K.snd.play("boom");
        K.snd.play("fever");
      }
      if (u > 3.7) trip.T = Math.min(trip.T, trip.t);
    }
  }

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
  // 部屋のかべ。kind＝材料部屋・ふすま・障子・大筒の部屋
  function room(c, kind, x, y, w, h) {
    c.save();
    rr(c, x, y, w, h);
    c.clip();
    if (kind === "attic" || kind === "cellar") {
      const l = c.createLinearGradient(0, y, 0, y + h);
      l.addColorStop(0, kind === "attic" ? "#6b4330" : "#4a3550");
      l.addColorStop(1, kind === "attic" ? "#9a6440" : "#7a5560");
      c.fillStyle = l;
      c.fillRect(x, y, w, h);
      c.strokeStyle = "rgba(42,20,30,.32)";
      c.lineWidth = 2.5;
      if (kind === "attic")
        for (let i = 1; i < 14; i++) {
          c.beginPath();
          c.moveTo(x + (w * i) / 14, y);
          c.lineTo(x + (w * i) / 14, y + h);
          c.stroke();
        }
      else
        for (let j = 0; j < 5; j++)
          for (let i = -1; i < 11; i++) {
            rr(c, x + ((i + (j % 2) / 2) * w) / 10, y + (j * h) / 5, w / 10, h / 5, 7);
            c.stroke();
          }
      if (kind === "attic") {
        // 丸い窓と、月
        const r = h * 0.25;
        for (const u of [0.2, 0.84]) {
          c.fillStyle = "#1e2a66";
          c.strokeStyle = INK;
          c.lineWidth = h * 0.045;
          c.beginPath();
          c.arc(x + w * u, y + h * 0.42, r, 0, 7);
          c.fill();
          c.save();
          c.clip();
          c.fillStyle = "#ffeaa0";
          c.beginPath();
          c.arc(x + w * u + r * 0.25, y + h * 0.36, r * 0.42, 0, 7);
          c.fill();
          c.restore();
          c.stroke();
        }
      } else {
        // 花火玉のたな
        for (const [u, m] of [
          [0.4, 3],
          [0.72, 4],
        ]) {
          c.fillStyle = "#8a5a36";
          c.strokeStyle = INK;
          c.lineWidth = h * 0.03;
          rr(c, x + w * u - m * h * 0.11, y + h * 0.42, m * h * 0.22, h * 0.06, 3);
          c.fill();
          c.stroke();
          for (let i = 0; i < m; i++) {
            c.fillStyle = ["#e8564a", "#f4b63c", "#5bb8e8", "#9ad14b"][(i + m) % 4];
            c.beginPath();
            c.arc(x + w * u + (i - (m - 1) / 2) * h * 0.2, y + h * 0.34, h * 0.08, 0, 7);
            c.fill();
            c.stroke();
          }
        }
      }
    } else if (kind === "fusuma") {
      const m = 6;
      for (let i = 0; i < m; i++) {
        const [px, pw] = [x + (w * i) / m, w / m];
        const l = c.createLinearGradient(0, y, 0, y + h);
        l.addColorStop(0, "#f6d98a");
        l.addColorStop(1, "#e9b75a");
        c.fillStyle = l;
        c.fillRect(px, y, pw, h);
      }
      // 波と、松
      c.strokeStyle = "#ffffff";
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 16; i++) {
          const [cx, cy, r] = [x + ((i + (j % 2) / 2) * w) / 15, y + h * (0.86 + j * 0.07), w / 27];
          c.fillStyle = ["#7fc4e0", "#4f9fd0", "#2f78b8"][j];
          c.lineWidth = 2.4;
          c.beginPath();
          c.arc(cx, cy, r, Math.PI, 0);
          c.fill();
          c.stroke();
          c.beginPath();
          c.arc(cx, cy, r * 0.55, Math.PI, 0);
          c.stroke();
        }
      for (const [u, k] of [
        [0.25, 1],
        [0.75, -1],
      ]) {
        c.strokeStyle = "#7a4a2a";
        c.lineWidth = h * 0.055;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x + w * u, y + h * 0.84);
        c.quadraticCurveTo(x + w * (u - 0.04 * k), y + h * 0.6, x + w * (u + 0.03 * k), y + h * 0.36);
        c.stroke();
        for (const [a, b, r] of [
          [-0.05, 0.5, 0.15],
          [0.05, 0.4, 0.18],
          [0, 0.24, 0.16],
        ]) {
          c.fillStyle = "#3f8f58";
          c.beginPath();
          c.ellipse(x + w * (u + a * k), y + h * b, h * r * 1.5, h * r * 0.62, 0, 0, 7);
          c.fill();
          c.fillStyle = "#63b274";
          c.beginPath();
          c.ellipse(x + w * (u + a * k), y + h * (b - 0.03), h * r * 1.1, h * r * 0.36, 0, 0, 7);
          c.fill();
        }
      }
      c.strokeStyle = "#4a2b22";
      c.lineWidth = h * 0.035;
      for (let i = 0; i <= m; i++) {
        c.beginPath();
        c.moveTo(x + (w * i) / m, y);
        c.lineTo(x + (w * i) / m, y + h);
        c.stroke();
      }
      c.fillStyle = "#4a2b22";
      for (let i = 0; i < m; i++) {
        c.beginPath();
        c.arc(x + (w * (i + (i % 2 ? 0.1 : 0.9))) / m, y + h * 0.56, h * 0.035, 0, 7);
        c.fill();
      }
    } else {
      // 明かりのついた障子
      const l = c.createRadialGradient(x + w / 2, y + h * 0.5, h * 0.2, x + w / 2, y + h * 0.5, w * 0.6);
      l.addColorStop(0, "#fff4cf");
      l.addColorStop(1, "#ffd48a");
      c.fillStyle = l;
      c.fillRect(x, y, w, h);
    }
    c.restore();
  }
  const bars = (c, x, y, w, h) => {
    // 障子のさん
    c.strokeStyle = "#8a5a36";
    for (let i = 0; i <= 12; i++) {
      c.lineWidth = i % 3 ? 2.5 : h * 0.04;
      c.beginPath();
      c.moveTo(x + (w * i) / 12, y);
      c.lineTo(x + (w * i) / 12, y + h);
      c.stroke();
    }
    c.lineWidth = 2.5;
    for (let j = 1; j < 4; j++) {
      c.beginPath();
      c.moveTo(x, y + (h * j) / 4);
      c.lineTo(x + w, y + (h * j) / 4);
      c.stroke();
    }
  };
  const kinds = (n) => (n === 4 ? ["attic", "fusuma", "shoji", "cellar"] : ["fusuma", "shoji", "cellar"]);
  // 動かない絵は、1回だけ描いて、とっておく
  let still = null;
  function scenery(B) {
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
    const [im, c] = sheet(0, 0, VW, VH, k);
    // 夜の江戸の町
    const l = c.createLinearGradient(0, 0, 0, VH);
    l.addColorStop(0, "#141c52");
    l.addColorStop(0.7, "#3a3f8c");
    l.addColorStop(1, "#8a93d8");
    c.fillStyle = l;
    c.fillRect(0, 0, VW, VH);
    const e = K.IMG.qEdo;
    if (e) {
      const h = (B.low + B.FH * 0.1) / 0.6145;
      const w = Math.max(VW, (h * e.width) / e.height);
      c.drawImage(e, (VW - w) * 0.55, 0, w, h);
      c.fillStyle = "rgba(18,24,84,.72)";
      c.fillRect(0, 0, VW, VH);
    }
    c.fillStyle = "#c9d4ff";
    c.beginPath();
    c.moveTo(0, VH);
    c.lineTo(0, B.low + 8);
    c.quadraticCurveTo(VW / 2, B.low - 6, VW, B.low + 8);
    c.lineTo(VW, VH);
    c.fill();
    const s = c.createLinearGradient(0, B.low, 0, VH);
    s.addColorStop(0, "rgba(255,255,255,.75)");
    s.addColorStop(1, "rgba(120,140,220,.5)");
    c.fillStyle = s;
    c.fillRect(0, B.low + 2, VW, VH);
    // 家（近づいて見るので、こまかく描く）
    const p = B.BW * 0.022;
    const area = [B.left - B.BW * 0.08, B.top - B.FH * 0.8, B.BW * 1.16, B.low - B.top + B.FH * 0.8 + 12];
    const [home, d] = sheet(...area, Math.min(3, k * 1.8));
    d.fillStyle = "#4a2b22";
    d.strokeStyle = INK;
    d.lineWidth = 5;
    rr(d, B.left - p, B.top - 4, B.BW + p * 2, B.low - B.top + 10, 4);
    d.fill();
    d.stroke();
    kinds(B.n).forEach((kind, f) => room(d, kind, B.left, B.top + B.FH * f, B.BW, B.FH));
    roof(d, B.left - p, B.top + 2, B.BW + p * 2, B.FH * (B.n === 4 ? 0.62 : 0.55));
    still = { key, im, home, area };
    return still;
  }
  function floors(B, list) {
    for (let f = 0; f < B.n; f++) {
      const end = f < B.n - 1 ? 1 - END : 1;
      const holes = list.filter((o) => o.k === "flip" && o.f === f).sort((a, b) => a.s - b.s);
      const part = (a, b) => {
        const th = B.FH * 0.075;
        g.beginPath();
        g.moveTo(X(B, f, a), Y(B, f, a));
        g.lineTo(X(B, f, b), Y(B, f, b));
        g.lineTo(X(B, f, b), Y(B, f, b) + th);
        g.lineTo(X(B, f, a), Y(B, f, a) + th);
        g.closePath();
        g.fillStyle = f === B.n - 1 ? "#7c5a48" : "#b98a52";
        g.fill();
        g.stroke();
        // たたみ・雪のうす化粧（すべれる所）
        g.strokeStyle = "#f4fbff";
        g.lineWidth = B.FH * 0.03;
        g.beginPath();
        g.moveTo(X(B, f, a + 0.004), Y(B, f, a));
        g.lineTo(X(B, f, b - 0.004), Y(B, f, b));
        g.stroke();
        g.strokeStyle = INK;
        g.lineWidth = 3;
      };
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.lineJoin = "round";
      let a = 0;
      for (const o of holes) {
        part(a, o.s);
        a = o.s + o.w;
      }
      part(a, end);
      for (const o of holes) {
        // くるりん床：赤い板。下へ、ぱたんと開く
        const jit = o.shake && !o.open ? Math.sin(K.clock * 70) * 0.05 : 0;
        for (const e of [0, 1]) {
          g.save();
          g.translate(X(B, f, o.s + e * o.w), Y(B, f, o.s + e * o.w));
          const d = dir(f) * (e ? -1 : 1);
          g.rotate(d * (ease(0, 1, o.q) * 1.45 + jit));
          g.fillStyle = "#e8564a";
          rr(g, d > 0 ? 0 : (-o.w * B.BW) / 2, 0, (o.w * B.BW) / 2, B.FH * 0.07, 3);
          g.fill();
          g.stroke();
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
  function doll(o, B, h) {
    const im = K.IMG.qKarakuri;
    if (!im) return;
    const H = B.FH * 0.46; // 絵の上の、すきまもふくむ
    const y = Y(B, o.f, o.s) + 2;
    const u = o.hit ? h.t - o.hit : 9;
    const hop = u < 0.5 ? Math.sin((u / 0.5) * Math.PI) * B.FH * 0.1 : 0;
    const frame = o.hit ? 4 : o.a;
    g.save();
    g.translate(X(B, o.f, o.s), y - hop);
    g.scale(dir(o.f), 1 + Math.sin(K.clock * 7 + o.s * 9) * 0.025); // 来るほうを、向く
    g.drawImage(im, frame * 230, 0, 230, 250, (-H * 230) / 500, -H, (H * 230) / 250, H);
    g.restore();
  }
  // かげ絵：絵そのものは画面の外に描いて、影だけを、障子にうつす（影の位置は、画面の点で数える）
  function shade(draw) {
    const m = g.getTransform();
    const far = K.size.VW * 2;
    g.save();
    g.shadowColor = "rgba(84,40,44,.9)";
    g.shadowBlur = 2;
    g.shadowOffsetX = far * m.a;
    g.shadowOffsetY = far * m.b;
    g.translate(-far, 0);
    draw();
    g.restore();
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
  function tube(B, h) {
    const f = B.n - 1;
    const x = X(B, f, TUBE);
    const y = Y(B, f, TUBE);
    const [w, H] = [B.FH * 0.42, B.FH * 0.5];
    const kick = h.fly ? Math.max(0, 1 - (h.t - h.t0 - 1.5) * 3) : 0;
    g.save();
    g.translate(x, y);
    g.scale(1 + kick * 0.18, 1 - kick * 0.16);
    g.strokeStyle = INK;
    g.lineWidth = 4;
    const l = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    l.addColorStop(0, "#c98a4c");
    l.addColorStop(0.5, "#e6b06c");
    l.addColorStop(1, "#99602f");
    g.fillStyle = l;
    rr(g, -w / 2, -H, w, H, 8);
    g.fill();
    g.stroke();
    g.fillStyle = "#e8564a";
    for (const v of [0.86, 0.2]) {
      rr(g, -w * 0.54, -H * v, w * 1.08, H * 0.13, 4);
      g.fill();
      g.stroke();
    }
    g.fillStyle = "#fff4cf";
    g.beginPath();
    g.arc(0, -H * 0.43, w * 0.24, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = INK;
    g.font = `900 ${w * 0.34}px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", Meiryo, sans-serif`;
    g.textAlign = "center";
    g.fillText("8", 0, -H * 0.43 + w * 0.12);
    g.restore();
    // 火
    if (h.fuse && !h.fly)
      for (let i = 0; i < 6; i++) {
        const q = (h.t * 3 + i / 6) % 1;
        g.fillStyle = i % 2 ? "#ffe27a" : "#ff9a3c";
        g.globalAlpha = 1 - q;
        g.beginPath();
        g.arc(x - dir(f) * w * 0.62 + Math.cos(i * 2.1) * q * 26, y - H * 0.1 - Math.abs(Math.sin(i * 1.7)) * q * 30, 5 * (1 - q) + 1.5, 0, 7);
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
  function paint(trip) {
    const { VW, VH } = K.size;
    const B = box();
    const h = trip.h;
    const pic = scenery(B);
    const [z, vx, vy] = h?.view || [1, VW / 2, VH / 2];
    const lift = h?.lift || 0;
    // うしろの町は、家より、ゆっくり動く
    const bz = 1 + (z - 1) * 0.3;
    g.fillStyle = "#1b2460";
    g.fillRect(-2, -2, VW + 4, VH + 4);
    g.save();
    g.translate(VW / 2, VH / 2 + lift * 0.55);
    g.scale(bz, bz);
    g.translate(-clamp(lerp(VW / 2, vx, 0.3), VW / bz / 2, VW - VW / bz / 2), -clamp(lerp(VH / 2, vy, 0.3), VH / bz / 2, VH - VH / bz / 2));
    g.drawImage(pic.im, 0, 0, pic.im.width, 2, 0, -VH * 1.5, VW, VH * 1.5 + 1); // 上へのぼる時の、空のつづき
    g.drawImage(pic.im, 0, 0, VW, VH);
    g.restore();
    if (!h) return;
    const wall = WALL();
    const c = K.clock;
    g.save();
    g.translate(VW / 2, VH / 2 + lift);
    g.scale(z, z);
    g.translate(-vx, -vy);
    // 家の下の雪
    const ice = g.createLinearGradient(0, B.low, 0, VH);
    ice.addColorStop(0, "#eef2ff");
    ice.addColorStop(1, "#a3b0ee");
    g.fillStyle = ice;
    g.beginPath();
    g.ellipse(VW / 2, B.low + 10 + VH, VW * 3, VH + 12, 0, Math.PI, 0);
    g.fill();
    g.drawImage(pic.home, ...pic.area);
    // 雪
    g.fillStyle = "#ffffff";
    for (let i = 0; i < 34; i++) {
      const y = ((noise(i) + c * (0.03 + noise(i + 50) * 0.04)) % 1) * VH;
      const x = ((noise(i + 9) + Math.sin(c * 0.6 + i) * 0.01) % 1) * VW;
      if (x > B.left - 12 && x < B.right + 12 && y > B.top - B.FH * 0.5 && y < B.low) continue;
      g.globalAlpha = lift ? 0 : 0.8;
      g.beginPath();
      g.arc(x, y, 1.6 + noise(i + 20) * 2, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    // 歯車（うごいている、からくり）
    const top = (f) => B.top + B.FH * f;
    if (B.n === 4) {
      gear(B.left + B.BW * 0.5, top(0) + B.FH * 0.42, B.FH * 0.25, c * 0.7, "#c9964e");
      gear(B.left + B.BW * 0.5 + B.FH * 0.4, top(0) + B.FH * 0.27, B.FH * 0.16, -c * 1.05, "#a9743c");
    }
    gear(B.left + B.BW * (B.n === 4 ? 0.5 : 0.14), top(B.n - 1) + B.FH * 0.32, B.FH * 0.2, c * 0.8, "#c9964e");
    // うらの部屋：障子に、かげがうつる
    const [dx0, dx1] = DOOR.map((s) => X(B, wall, s));
    const sx = Math.min(dx0, dx1);
    const sw = Math.abs(dx1 - dx0);
    for (const o of trip.list) if (o.k === "doll" && o.f === wall) shade(() => doll(o, B, h));
    const pose = h.fly ? "yay" : h.hurt > 0 ? "wow" : h.on ? "land" : "grab";
    const size = (B.FH / 235) * (1 + (h.big || 0) * 1.1);
    const d = dir(h.f);
    const hero = () => {
      const flat = Math.atan2(B.FH * 0.1, B.BW);
      g.save();
      g.translate(h.x, h.y);
      if (h.mode === "run") g.scale(d, 1);
      K.rider(0, 0, h.mode === "run" ? (h.on ? flat : clamp(h.vy / (B.FH * 12), -0.22, 0.2)) : 0, size, pose);
      g.restore();
    };
    if (h.back) shade(hero);
    bars(g, sx, top(wall), sw, B.FH * 0.9);
    // 障子の階の、両はしのかべ
    for (const [a, w] of [
      [B.left, sx - B.left],
      [sx + sw, B.right - sx - sw],
    ]) {
      g.fillStyle = "#8a4b3c";
      g.fillRect(a, top(wall), w, B.FH);
      g.fillStyle = "#a9604a";
      g.fillRect(a, top(wall) + B.FH * 0.5, w, B.FH * 0.5);
    }
    lantern(g, B.left + B.BW * 0.53, top(B.n === 4 ? 1 : 0) + B.FH * 0.24, B.FH * 0.11);
    lantern(g, B.left + B.BW * 0.9, top(B.n === 4 ? 1 : 0) + B.FH * 0.24, B.FH * 0.11);
    for (const a of [B.left + B.BW * 0.08, B.right - B.BW * 0.08]) lantern(g, a, top(wall) + B.FH * 0.3, B.FH * 0.11);
    floors(B, trip.list);
    // はしらと、はり
    g.fillStyle = "#4a2b22";
    g.strokeStyle = INK;
    g.lineWidth = 3;
    for (let f = 1; f < B.n; f++) {
      const e = X(B, f - 1, 1 - END / 2);
      const w = B.BW * (1 - END);
      rr(g, dir(f - 1) > 0 ? B.left : B.right - w, top(f) - B.FH * 0.015 + (f ? B.FH * 0.03 : 0), w, B.FH * 0.05);
      g.fill();
      // おりる穴の、やじるし
      g.save();
      g.translate(e, top(f) - B.FH * 0.36 + Math.sin(c * 5) * 4);
      g.fillStyle = "#b6ff4a";
      g.beginPath();
      const q = B.FH * 0.075;
      g.moveTo(-q * 0.5, -q * 1.5);
      g.lineTo(q * 0.5, -q * 1.5);
      g.lineTo(q * 0.5, 0);
      g.lineTo(q * 1.2, 0);
      g.lineTo(0, q * 1.4);
      g.lineTo(-q * 1.2, 0);
      g.lineTo(-q * 0.5, 0);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
      g.fillStyle = "#4a2b22";
    }
    for (const o of trip.list) {
      if (o.k === "doll" && o.f !== wall) doll(o, B, h);
      if (o.k === "coin" && !o.got) K.spr("token", X(B, o.f, o.s), Y(B, o.f, o.s) - o.h * B.FH + Math.sin(c * 4 + o.s * 9) * 3, B.FH / 290, 0, 0.5);
    }
    // 回る壁
    DOOR.forEach((s, i) => {
      const u = ease(0, 0.5, h.spin[i]);
      const turn = h.spin[i] < 0.5 ? Math.cos(u * Math.PI) : 1;
      const w = B.FH * 0.56 * Math.max(0.06, Math.abs(turn));
      const [x, y] = [X(B, wall, s), top(wall) + B.FH * 0.1];
      g.fillStyle = turn < 0 ? "#ffe3a6" : "#c2503f";
      g.strokeStyle = INK;
      g.lineWidth = 4;
      rr(g, x - w / 2, y, w, B.FH * 0.8, 4);
      g.fill();
      g.stroke();
      g.strokeStyle = turn < 0 ? "#8a5a36" : "#ffe3a6";
      g.lineWidth = 4;
      // ぐるっと回る、やじるし
      g.save();
      g.translate(x, y + B.FH * 0.38);
      g.scale(Math.max(0.1, Math.abs(turn)), 1);
      const r = B.FH * 0.14;
      for (const e of [0, Math.PI]) {
        g.beginPath();
        g.arc(0, 0, r, e + 0.35, e + 2.6);
        g.stroke();
        g.beginPath();
        const [ax, ay] = [Math.cos(e + 2.75) * r, Math.sin(e + 2.75) * r];
        g.moveTo(ax + 9, ay - 2);
        g.lineTo(ax, ay);
        g.lineTo(ax + 1, ay + 10);
        g.stroke();
      }
      g.restore();
    });
    // 大筒と、打ち上げ
    const tx = X(B, B.n - 1, TUBE);
    const u = h.fly ? h.t - h.t0 - 1.5 : -1;
    if (u >= 0) {
      for (let f = 1; f < B.n; f++) {
        g.fillStyle = "#1c1230";
        g.fillRect(tx - B.FH * 0.24, top(f) - B.FH * 0.13, B.FH * 0.48, B.FH * 0.2);
        flap(tx, top(f) - B.FH * 0.08, B.FH * 0.5, h.y < top(f) + B.FH * 0.3 ? 1 : 0);
      }
      // 屋根のふた
      g.fillStyle = "#1c1230";
      g.fillRect(tx - B.FH * 0.24, B.top - B.FH * 0.16, B.FH * 0.48, B.FH * 0.2);
      flap(tx, B.top - B.FH * 0.16, B.FH * 0.52, h.y < B.top + B.FH * 0.35 ? 1 : 0, "#4b5590");
      // 火花の柱
      const [y0, y1] = [Math.min(u < 0.5 ? h.y : B.top - B.FH * 0.5, Y(B, B.n - 1, TUBE)), Y(B, B.n - 1, TUBE) - B.FH * 0.5];
      const a = clamp(1 - (u - 0.5) * 1.4, 0, 1);
      for (const [w, col] of [
        [0.3, "rgba(255,150,60,.55)"],
        [0.16, "rgba(255,226,122,.9)"],
        [0.07, "#ffffff"],
      ]) {
        g.globalAlpha = a;
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(tx - B.FH * w * 0.4, y0);
        g.lineTo(tx + B.FH * w * 0.4, y0);
        g.lineTo(tx + B.FH * w, y1);
        g.lineTo(tx - B.FH * w, y1);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    if (h.mode !== "run" && !h.fly) hero(); // 筒の中へ（筒のうしろ）
    tube(B, h);
    if ((h.mode === "run" && !h.back) || (h.fly && u < 0.5)) hero();
    // 着地の、雪けむり
    const ld = h.t - (h.land ?? -9);
    if (ld < 0.35 && h.on && !h.back) {
      g.fillStyle = "#ffffff";
      for (const e of [-1, 1])
        for (let i = 0; i < 3; i++) {
          g.globalAlpha = 1 - ld / 0.35;
          g.beginPath();
          g.arc(h.x + e * (14 + ld * 90 + i * 7), h.y - i * ld * 30, 6 * (1 - ld * 2), 0, 7);
          g.fill();
        }
      g.globalAlpha = 1;
    }
    g.restore();
    trip.at = h.fly ? [h.x, h.y - B.FH * 0.4] : shown(h, h.x, h.y - B.FH * 0.3);
    if (u < 0.5) return;
    /* ── 空へ：花火 → 雲 → 朝の空 ── */
    const day = ease(2.2, 3.1, u);
    const sky = K.IMG.qSky;
    if (sky && day > 0) {
      const sh = Math.max(VH / 0.655, (VW * sky.height) / sky.width);
      const w = (sh * sky.width) / sky.height;
      g.globalAlpha = day;
      g.drawImage(sky, (VW - w) / 2, 0, w, sh);
      g.globalAlpha = 1;
    }
    const R = Math.min(VW * 0.34, VH * 0.27);
    [
      [0.5, 0.5, 0.36, 1.3, "#ffe27a"],
      [0.75, 0.2, 0.24, 0.9, "#ff8fb0"],
      [0.95, 0.8, 0.22, 0.95, "#8fe3ff"],
      [1.2, 0.5, 0.3, 1.5, "#b6ff4a"],
      [1.45, 0.24, 0.46, 0.8, "#ffb35c"],
      [1.6, 0.78, 0.44, 0.8, "#ff9bd2"],
    ].forEach(([t0, x, y, k, hue]) => burst(x * VW, y * VH + lift * 0.4, R * k, (u - t0) / 1.25, hue));
    const puff = (i, a) => {
      // 雲が、上から下へ、通りすぎる
      const q = (noise(i + 5) + (u - 1.5) * (0.75 + noise(i + 70) * 0.5)) % 1.7;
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
    const fog = ease(1.8, 2.5, u);
    if (fog > 0) for (let i = 0; i < 9; i++) puff(i, fog * 0.95);
    hero();
    if (fog > 0) for (let i = 20; i < 24; i++) puff(i, fog * 0.9);
    const white = ease(3.2, 3.65, u);
    if (white > 0) {
      g.fillStyle = `rgba(255,255,255,${white})`;
      g.fillRect(-2, -2, VW + 4, VH + 4);
    }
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
  return { TIME, T, enter, back, course, step, paint, box };
}
