/* 冒険08「巨大こけし」
   雪崩から逃げる最後の坂で、雪の中から、山みたいに大きいこけしが出てくる。頭に乗って、いっしょにすべる。
   おすと、こけしがジャンプ。最後に、こけしが雪崩を受け止めて、町に灯りがもどる。
   形と模様は、地元の遠刈田こけし（頭の赤い手絡、胴の重ね菊）をもとにした、コードで描いた絵。qKoke があれば、その絵を使う。 */
function makeKokeshi(K, L) {
  const { g, clamp, lerp, rnd, ground } = K;
  const INK = "#2a1c1a";
  const RED = "#d8322b";
  const GREEN = "#2f8a55";
  const T = { call: L("巨大こけし！", "GIANT KOKESHI!", "巨大木芥子！"), how: L("おすと、ジャンプ！", "Press to jump!", "按下就跳！") };
  const TIME = [1.9, 15.4]; // コースの上で見せる秒、全部の秒
  const HIT = 12.6; // 雪崩を受け止める時
  const noise = (n) => {
    const q = Math.sin(n * 127.1) * 43758.5453;
    return q - Math.floor(q);
  };
  const ease = (a, b, v) => {
    const q = clamp((v - a) / (b - a), 0, 1);
    return q * q * (3 - 2 * q);
  };

  /* ── こけしの絵 ── x,y＝足もとの中心、H＝高さ */
  function figure(x, y, H, { rot = 0, sq = 0, board = 1 } = {}) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(1 + sq, 1 - sq);
    g.lineJoin = g.lineCap = "round";
    if (board) {
      g.fillStyle = "#b5793d";
      g.strokeStyle = INK;
      g.lineWidth = H * 0.014;
      g.beginPath();
      g.moveTo(-H * 0.36, -H * 0.035);
      g.lineTo(H * 0.3, -H * 0.035);
      g.quadraticCurveTo(H * 0.4, -H * 0.04, H * 0.43, -H * 0.1);
      g.quadraticCurveTo(H * 0.47, -H * 0.02, H * 0.34, H * 0.012);
      g.lineTo(-H * 0.34, H * 0.012);
      g.closePath();
      g.fill();
      g.stroke();
      g.translate(0, -H * 0.035);
    }
    const art = K.IMG.qKoke;
    if (art) {
      const w = (H * art.width) / art.height;
      g.drawImage(art, -w / 2, -H, w, H);
      g.restore();
      return;
    }
    const wood = g.createLinearGradient(-H * 0.2, 0, H * 0.22, 0);
    wood.addColorStop(0, "#fff0cb");
    wood.addColorStop(0.55, "#f5d8a0");
    wood.addColorStop(1, "#cf9a5a");
    const line = H * 0.013;
    // 胴
    const body = () => {
      g.beginPath();
      g.moveTo(-H * 0.105, -H * 0.66);
      g.bezierCurveTo(-H * 0.17, -H * 0.62, -H * 0.13, -H * 0.3, -H * 0.165, 0);
      g.lineTo(H * 0.165, 0);
      g.bezierCurveTo(H * 0.13, -H * 0.3, H * 0.17, -H * 0.62, H * 0.105, -H * 0.66);
      g.closePath();
    };
    body();
    g.fillStyle = wood;
    g.fill();
    g.save();
    g.clip();
    for (const [v, w, c] of [
      [0.63, 0.02, RED],
      [0.605, 0.011, GREEN],
      [0.045, 0.026, RED],
      [0.078, 0.012, GREEN],
    ]) {
      g.fillStyle = c;
      g.fillRect(-H * 0.2, -H * (v + w / 2), H * 0.4, H * w);
    }
    // 重ね菊
    for (const [v, k] of [
      [0.5, 0.86],
      [0.345, 0.96],
      [0.185, 1.06],
    ]) {
      const R = H * 0.088 * k;
      g.fillStyle = GREEN;
      for (const d of [-1, 1]) {
        g.beginPath();
        g.ellipse(d * R * 1.02, -H * (v - 0.045), R * 0.5, R * 0.17, d * 0.5, 0, 7);
        g.fill();
      }
      g.fillStyle = RED;
      for (let i = -4; i <= 4; i++) {
        g.save();
        g.translate(0, -H * (v - 0.05));
        g.rotate(i * 0.34);
        g.beginPath();
        g.ellipse(0, -R * 0.78, R * 0.15, R * (0.6 - Math.abs(i) * 0.025), 0, 0, 7);
        g.fill();
        g.restore();
      }
    }
    g.fillStyle = "rgba(120,60,20,.16)";
    g.fillRect(H * 0.07, -H * 0.7, H * 0.12, H * 0.7);
    g.restore();
    body();
    g.strokeStyle = INK;
    g.lineWidth = line;
    g.stroke();
    // 頭
    const cy = -H * 0.81;
    const head = () => {
      g.beginPath();
      g.ellipse(0, cy, H * 0.212, H * 0.187, 0, 0, 7);
    };
    head();
    g.fillStyle = wood;
    g.fill();
    g.save();
    g.clip();
    // 前髪と、横の髪
    g.fillStyle = "#1d1a22";
    g.beginPath();
    g.ellipse(0, cy - H * 0.125, H * 0.078, H * 0.062, 0, 0, 7);
    g.fill();
    for (const d of [-1, 1]) {
      g.beginPath();
      g.ellipse(d * H * 0.172, cy - H * 0.005, H * 0.026, H * 0.085, d * -0.16, 0, 7);
      g.fill();
    }
    // 手絡（てがら）：頭のてっぺんから広がる、赤い模様
    g.strokeStyle = RED;
    for (const d of [-1, 1])
      for (let i = 0; i < 5; i++) {
        g.lineWidth = H * (0.021 - i * 0.0018);
        g.beginPath();
        g.moveTo(d * H * 0.012, cy - H * 0.172);
        g.quadraticCurveTo(d * H * (0.07 + i * 0.026), cy - H * (0.19 - i * 0.022), d * H * (0.088 + i * 0.027), cy - H * (0.082 - i * 0.002) + H * i * 0.012);
        g.stroke();
      }
    g.fillStyle = RED;
    g.beginPath();
    g.ellipse(0, cy - H * 0.176, H * 0.03, H * 0.016, 0, 0, 7);
    g.fill();
    g.fillStyle = "rgba(120,60,20,.14)";
    g.beginPath();
    g.ellipse(H * 0.2, cy + H * 0.05, H * 0.09, H * 0.2, 0.2, 0, 7);
    g.fill();
    g.restore();
    head();
    g.strokeStyle = INK;
    g.lineWidth = line;
    g.stroke();
    // 顔
    g.lineWidth = H * 0.0095;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.moveTo(d * H * 0.045, cy - H * 0.027);
      g.quadraticCurveTo(d * H * 0.085, cy - H * 0.058, d * H * 0.128, cy - H * 0.024);
      g.stroke();
      g.beginPath();
      g.moveTo(d * H * 0.05, cy + H * 0.022);
      g.quadraticCurveTo(d * H * 0.087, cy - H * 0.016, d * H * 0.124, cy + H * 0.022);
      g.stroke();
      g.fillStyle = "rgba(232,84,70,.34)";
      g.beginPath();
      g.ellipse(d * H * 0.118, cy + H * 0.062, H * 0.03, H * 0.019, 0, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.moveTo(-H * 0.006, cy - H * 0.005);
    g.quadraticCurveTo(-H * 0.022, cy + H * 0.046, H * 0.01, cy + H * 0.045);
    g.stroke();
    g.strokeStyle = RED;
    g.lineWidth = H * 0.013;
    g.beginPath();
    g.moveTo(-H * 0.032, cy + H * 0.08);
    g.quadraticCurveTo(0, cy + H * 0.106, H * 0.032, cy + H * 0.08);
    g.stroke();
    g.restore();
  }

  /* ── コースの上：雪の中から、せり上がる ── */
  const RISE = 400;
  function rise(trip, dt) {
    const { r, cam } = K;
    const { o, t } = trip;
    const u = ease(0.35, 1.5, t);
    if (!o.boom) {
      o.boom = 1;
      K.snd.play("boom");
      K.snd.play("whale");
    }
    if (!o.cry && t > 0.5) {
      o.cry = 1;
      K.call(T.call, "", "gold");
      K.snd.play("fever");
    }
    r.x = lerp(trip.x, o.x + 70, ease(0, 0.9, t));
    o.kx = r.x;
    o.ky = ground(r.x) + 24;
    o.up = u;
    r.y = Math.min(lerp(trip.y, ground(r.x), ease(0, 0.3, t)), o.ky - RISE * u + 6);
    r.ang += (0 - r.ang) * Math.min(1, dt * 8);
    if (u < 1) for (let i = 0; i < 2; i++) if (Math.random() < dt * 50) K.puff(r.x + rnd(-130, 130), ground(r.x) + rnd(-20, 10), 3, 420);
    cam.y += (r.y + 90 - cam.y) * Math.min(1, dt * 5);
    cam.z += (0.94 - cam.z) * Math.min(1, dt * 3);
    K.gather();
  }
  // 世界の絵：出てくる途中（雪から上だけ見せる）
  function back(o) {
    if (!o.up) return;
    g.save();
    g.beginPath();
    g.rect(o.kx - 400, o.ky - 900, 800, 900);
    g.clip();
    figure(o.kx, o.ky + RISE * (1 - o.up), RISE, { board: 0, rot: Math.sin(o.up * 26) * 0.025 * (1 - o.up) });
    g.restore();
  }
  // お店の町で、立って見ている
  function stand(o) {
    figure(o.x, ground(o.x) + 8, 380, { board: 0, rot: Math.sin(K.clock * 1.6) * 0.018 });
  }

  /* ── いっしょに、すべる ── */
  function course(W) {
    const list = [];
    const a = W + 2.3;
    const b = HIT - 1.5;
    for (let i = 0; i < 4; i++) {
      const at = lerp(a, b, i / 3);
      // 大岩の上を、8が2つずつ、山なりに
      list.push({ at: at - 0.17, h: 0.72 }, { at: at + 0.17, h: 0.72 }, { at, rock: 1, h: 0 });
    }
    return list;
  }
  function step(trip, dt, on) {
    const { t } = trip;
    trip.y0 ??= 0; // 跳んでいる高さ（0〜1）
    trip.vy ??= 0;
    trip.sq ??= 0;
    const free = t < HIT - 0.9;
    if (on && !trip.was && trip.y0 <= 0.02 && free) {
      trip.vy = 3.9;
      trip.sq = -0.07;
      K.snd.play("spring");
    }
    trip.was = on;
    if (trip.vy || trip.y0 > 0) {
      trip.vy -= 9.4 * dt;
      trip.y0 += trip.vy * dt;
      if (trip.y0 <= 0) {
        trip.y0 = trip.vy = 0;
        trip.sq = 0.09;
        trip.land = t;
        K.snd.play("land", 1);
        K.snd.play("smash");
      }
    }
    trip.sq += (0 - trip.sq) * Math.min(1, dt * 7);
    trip.hurt = Math.max(0, (trip.hurt || 0) - dt);
    for (const o of trip.list) {
      if (o.done || t < o.at) continue;
      o.done = 1;
      if (o.rock) {
        if (trip.y0 > 0.3) continue;
        // ぶつかっても、こけしは強いので、岩のほうがくだける
        o.got = o.crash = 1;
        o.t0 = t;
        trip.hurt = 0.5;
        trip.sq = 0.05;
        K.snd.play("smash");
      } else if (Math.abs(trip.y0 - o.h) < 0.34) {
        o.got = 1;
        trip.n++;
        trip.pop = t;
        K.gain(200, null);
        K.snd.play("trick", Math.min(4, trip.n));
      }
    }
    if (t > HIT && !trip.stopped) {
      trip.stopped = 1;
      K.snd.play("boom");
      K.snd.play("bolt");
      K.flash("#ffffff", 0.8);
      K.gain(3000, null);
    }
    if (t > HIT + 0.9 && !trip.lit) {
      trip.lit = 1;
      K.snd.play("fever");
    }
  }

  function snow(x, y, R, a = 1) {
    g.globalAlpha = a;
    for (const [c, d] of [
      ["#b9cdf2", R * 0.16],
      ["#ffffff", 0],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y + d, R, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  function paint(trip) {
    const { VW, VH, tall } = K.size;
    const { t } = trip;
    const s0 = t - trip.W;
    const calm = K.soft();
    const stop = ease(HIT - 1.1, HIT - 0.1, t); // ブレーキ
    const run = Math.min(t, HIT - 0.6) + Math.min(0.25, Math.max(0, t - HIT + 0.6) * 0.3);
    const lit = ease(HIT + 0.5, HIT + 1.4, t);
    const zoom = lerp(1.35, 1, ease(0, 1.5, s0)); // はじめは近く。だんだん、大きさがわかる
    const H = Math.min(VH * 0.56, VW * (tall ? 0.9 : 0.6)) * zoom;
    const k = 0.17; // 坂のかたむき
    const gx = VW * (tall ? 0.5 : 0.46);
    const gy = VH * (tall ? 0.81 : 0.9);
    const at = (x) => gy + (x - gx) * k;
    // 町（暗い → 灯りがもどる）
    const scene = (img, a) => {
      if (!img || a <= 0) return;
      const h = gy / 0.655;
      const w = (h * img.width) / img.height;
      const x0 = -((run * VW * 0.05) % (w * 2));
      g.globalAlpha = a;
      for (let i = 0; i * w + x0 < VW; i++) {
        g.save();
        g.translate(x0 + i * w, -2);
        if (i % 2) {
          g.translate(w, 0);
          g.scale(-1, 1);
        }
        g.drawImage(img, 0, 0, w + 1, h);
        g.restore();
      }
      g.globalAlpha = 1;
    };
    g.fillStyle = "#1a2a63";
    g.fillRect(-2, -2, VW + 4, VH + 4);
    scene(K.IMG.bShopd, 1);
    scene(K.IMG.bShop, lit);
    // うしろの雪の丘
    const hill = (y, c, v, a) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, VH + 4);
      for (let x = 0; x <= VW + 30; x += 30) g.lineTo(x, y + x * k * 0.5 + Math.sin((x + run * v) / 190) * a);
      g.lineTo(VW, VH + 4);
      g.fill();
    };
    hill(gy - VH * 0.17, lit > 0.5 ? "#a487c9" : "#5d5fa8", VW * 0.2, 12);
    // 坂
    const snowy = g.createLinearGradient(0, gy - 40, 0, VH);
    snowy.addColorStop(0, "#f4f7ff");
    snowy.addColorStop(1, "#9db4ea");
    g.fillStyle = snowy;
    g.beginPath();
    g.moveTo(-4, at(-4));
    g.lineTo(VW + 4, at(VW + 4));
    g.lineTo(VW + 4, VH + 4);
    g.lineTo(-4, VH + 4);
    g.fill();
    const speed = VW * (tall ? 1.15 : 0.8);
    g.strokeStyle = "#8ba6e2";
    g.lineWidth = 4;
    g.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const x = ((((i / 9) * VW * 1.4 - run * speed) % (VW * 1.4)) + VW * 1.4) % (VW * 1.4);
      const y = at(x) + 24 + noise(i) * VH * 0.12;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 46, y + 46 * k);
      g.stroke();
    }
    // 雪崩：うしろから。最後に、こけしにぶつかって止まる
    const hit = ease(HIT - 0.35, HIT, t);
    const gone = ease(HIT + 0.2, HIT + 1.5, t);
    const edge = lerp(VW * (tall ? 0.12 : 0.17) + Math.sin(t * 2.2) * VW * 0.02, gx - H * 0.17, hit) * ease(0, 0.8, s0) - VW * 0.35 * gone;
    for (let i = 0; i < 26; i++) {
      const q = noise(i + 3);
      const x = edge - q * VW * 0.3 - (i % 3) * 14;
      const R = H * (0.1 + noise(i + 40) * 0.13);
      const top = H * (0.95 - q * 0.1) * (1 - gone);
      const y = at(x) - noise(i + 90) * top + Math.sin(t * (5 + q * 4) + i) * (calm ? 3 : 9);
      snow(x, y, R, 1 - gone);
    }
    if (hit > 0 && gone < 1)
      for (let i = 0; i < 16; i++)
        snow(gx + Math.cos(i * 1.7) * H * (0.12 + gone * 0.7), at(gx) - H * 0.1 - noise(i) * H * (0.3 + gone), H * 0.07 * (1 - gone), 1 - gone);
    // 大岩と「8」
    const px = (o) => gx + (o.at - t) * speed * 0.92;
    for (const o of trip.list) {
      const x = px(o);
      if (o.rock) {
        const R = H * 0.13;
        if (o.crash) {
          const u = (t - o.t0) * 2;
          if (u < 1)
            for (let i = 0; i < 8; i++) snow(gx + H * 0.2 + Math.cos(i) * R * (1 + u * 3), at(gx) - R * (0.4 + noise(i) * 3 * u), R * 0.34 * (1 - u), 1 - u);
        } else if (x > -R && x < VW + R) {
          snow(x, at(x) - R * 0.6, R);
          snow(x + R * 0.75, at(x + R * 0.75) - R * 0.3, R * 0.62);
        }
      } else if (!o.got && x > -40 && x < VW + 40) K.spr("token", x, at(x) - H * (0.55 + o.h * 0.62), H / 330, 0, 1);
    }
    // こけしと、やつもりん
    const y = at(gx) - trip.y0 * H * 0.62;
    const rot = Math.atan(k) * (1 - stop) - 0.05 * stop + Math.sin(t * 3.1) * 0.018 * (1 - stop) - clamp(trip.vy, -4, 4) * 0.018;
    g.fillStyle = "rgba(20,40,100,.2)";
    g.beginPath();
    g.ellipse(gx, at(gx) + 6, H * 0.34 * (1 - trip.y0 * 0.4), H * 0.03, Math.atan(k), 0, 7);
    g.fill();
    figure(gx, y, H, { rot, sq: trip.sq });
    const top = H * 1.02 * (1 - trip.sq);
    trip.at = [gx, y - H * (K.size.tall ? 0.92 : 0.84)]; // 旅の写真の、まん中
    K.rider(
      gx + Math.sin(rot) * top,
      y - Math.cos(rot) * top + H * 0.012,
      rot,
      H / 420,
      t > HIT + 0.4 ? "yay" : trip.y0 > 0.1 ? "grab" : trip.hurt > 0 ? "wow" : "land",
    );
    // 足もとの雪けむり
    if (trip.y0 < 0.03 && stop < 1)
      for (let i = 0; i < 7; i++) {
        const q = (t * 1.9 + i / 7) % 1;
        const x = gx - H * (0.3 + q * 0.34);
        snow(x, at(x) - q * H * 0.09, H * (0.03 + q * 0.045), 0.8 * (1 - q));
      }
    const d = t - (trip.land ?? -9);
    if (d < 0.5)
      for (const e of [-1, 1])
        for (let i = 0; i < 4; i++) snow(gx + e * H * (0.3 + d * (0.5 + i * 0.16)), at(gx + e * H * 0.3) - d * H * 0.16 * i, H * 0.05 * (1 - d * 2), 1 - d * 2);
    // 灯りがもどったら、花火
    if (lit > 0)
      for (let i = 0; i < 5; i++) {
        const q = clamp((t - HIT - 0.9 - i * 0.28) / 1.3, 0, 1);
        if (!q || q >= 1) continue;
        const [cx, cy, R] = [VW * (0.14 + noise(i + 7) * 0.74), VH * (0.14 + noise(i + 21) * 0.17), Math.min(VW, VH) * 0.17 * q ** 0.5];
        g.strokeStyle = ["#ffe27a", "#ff8fb0", "#b6ff4a", "#8fe3ff", "#ffffff"][i];
        g.lineWidth = 4;
        g.globalAlpha = 1 - q;
        for (let j = 0; j < 14; j++) {
          const a = (j / 14) * Math.PI * 2;
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * R * 0.6, cy + Math.sin(a) * R * 0.6);
          g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
  }
  return { TIME, T, rise, back, stand, course, step, paint, figure };
}
