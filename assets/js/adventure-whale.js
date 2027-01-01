/* 冒険01「雲海のクジラ」
   赤いゴンドラの屋根に乗れた人だけが、雲の上へ。クジラの背中 → 潮ふき → 光る魚の群れ → 雪の上。
   乗れなかった人には、雪の上を大きな影が通りすぎる。
   絵は GPT。qWhale・qFish・qCloudsea・qFar・qMist・qSpout・qGondola。読めないときは、コードで描いた仮の絵が出る。 */
function makeWhale(K, L) {
  const { g, clamp, lerp, rnd, ground } = K;
  const INK = "#16304f";
  const RISE = 3.1; // のぼる秒数
  const UP = 660; // のぼる高さ
  const LEN = 1040; // クジラの背中の長さ
  const HUMP = 118; // 背中のもり上がり
  const HOLE = 0.86; // 潮をふく所
  const AIR = 1.62; // 潮ふきから、雲にもどるまで
  const DIVE = 2.7; // 雲の中の秒数
  const ease = (t) => t * t * (3 - 2 * t);
  const SAY = {
    up: L("……え。上がってる。", "…Huh? We're going up.", "……咦。在往上升。"),
    top: L("……雪山だよね、ここ。", "…This is still a ski hill, right?", "……這裡是雪山沒錯吧。"),
    back: L("……せなか、ふかふか。", "…Its back is so fluffy.", "……背上，好蓬鬆。"),
    fly: L("……わっ。\n……べつに、さけんでないし。", "…Wah!\n…I did NOT scream.", "……哇。\n……我才沒有叫。"),
    land: L("……だれも信じないよね、これ。", "…Nobody's going to believe this.", "……這個，說了也沒人信吧。"),
    miss: L("……いま、なんか通った？", "…Did something just go by?", "……剛才，是不是有什麼經過？"),
    far: L("……クジラ？\n……まさかね。", "…A whale?\n…No way.", "……鯨魚？\n……怎麼可能。"),
    name: L("雲海のクジラ", "Whale of the Cloud Sea", "雲海之鯨"),
  };
  let sky = null; // 空の旅の途中
  let shade = null; // はじめの坂を通る影
  let far = null; // 乗れなかった人が、遠くに見るジャンプ
  let done = false;
  let rode = false; // 背中に乗れた
  let late = 0;

  const backY = (u) => -HUMP * Math.sin(Math.PI * clamp(u, 0, 1) ** 0.92);
  const backK = (u) => (backY(u + 0.01) - backY(u - 0.01)) / (0.02 * LEN);

  /* ── コース ── */
  // 屋根つきの道。1台目をのがしても、すぐ2台目が来る
  function course({ X, V, at, ob, run }) {
    const a = X();
    const s = V();
    run(s * 4.9, 0.2);
    [0.95, 3.5].forEach((t, n) => {
      const x = a + s * t;
      const w = s * 0.98;
      ob.push({ t: "deck", deck: 1, kind: "skycar", sky: 1, n, k: 0.2, x, x2: x + w, y: at(x) - 62 });
      for (const [u, h] of [
        [-0.42, 96],
        [-0.24, 138],
        [-0.04, 158],
        [0.16, 150],
      ])
        ob.push({ t: "star", x: x + s * u, y: at(x + s * u) - h });
    });
  }
  // 空から、おりてくる所。じゃまな物は置かない
  function landing({ X, V, at, ob, run }) {
    const a = X();
    const s = V();
    run(s * 2.5, 0.2);
    ob.push({ t: "skyland", x: a + s * 0.7, x2: a + s * 2.2, y: at(a) });
    for (let u = 0.5; u < 2.3; u += 0.2) ob.push({ t: "star", x: a + s * u, y: at(a + s * u) - 44 });
  }

  function ready() {
    sky = shade = far = null;
    done = rode = false;
    late = 0;
  }
  const sort = () => K.C.ob.sort((a, b) => a.x - b.x);
  const landX = () => K.C.ob.find((o) => o.t === "skyland")?.x ?? K.r.x + 4000;

  /* ── 動き（物理より先に呼ぶ） ── */
  function step(dt) {
    const { r } = K;
    if (late > 0 && (late -= dt) <= 0) K.say(SAY.land);
    if (shade && (shade.t += dt) > 2.6) shade = null;
    if (far && (far.t += dt) > 2.2) far = null;
    const sign = !sky && K.near.find((o) => o.t === "skyhint" && !o.used && r.x > o.x);
    if (sign) {
      sign.used = 1;
      shade = { t: 0, x0: r.x - 1100, v: r.v + 950 };
      K.snd.play("whale");
      setTimeout(() => K.mode === "run" && K.say(SAY.miss), 1100);
    }
    if (!sky) {
      if (r.on === "r" && r.rail.sky) begin(r.rail);
      else if (!done && r.on === "g" && r.x > landX() - r.v * 0.3 && r.x < landX() + 300) {
        // 乗れなかった人：夜の雲の向こうで、クジラがはねる
        done = true;
        far = { t: 0 };
        K.snd.play("whale");
        setTimeout(() => K.mode === "run" && !sky && K.say(SAY.far), 900);
      }
      if (!sky) return;
    }
    const s = sky;
    s.t += dt;
    for (const q of s.fx) q.t += dt;
    s.fx = s.fx.filter((q) => q.t < q.life);
    if (s.mode === "rise") rise(s, r, dt);
    if (s.whale) swim(s, r, dt);
    if (s.mode === "air") air(s, r);
    if (s.mode === "dive") dive(s, r, dt);
    const want = s.mode === "dive" ? 1 - clamp((s.dt - DIVE * 0.3) / (DIVE * 0.3), 0, 1) : s.mode === "rise" ? clamp((s.t / RISE - 0.3) / 0.34, 0, 1) : 1;
    s.a += clamp(want - s.a, -dt * 2, dt * 2);
  }
  function begin(car) {
    const { r } = K;
    done = true;
    sky = { t: 0, mode: "rise", car, off: r.x - car.x, w: car.x2 - car.x, y0: r.y, a: 0, fx: [], x0: r.x, fish: [] };
    sky.top = r.y - UP;
    K.snd.play("roofride");
    K.puff(r.x, r.y, 14, 240);
    K.cam.shake = 0;
    setTimeout(() => sky && K.mode === "run" && K.say(SAY.up), 420);
  }
  // 屋根が、やつもりんを乗せたままのぼる
  function rise(s, r, dt) {
    const o = s.car;
    const u = clamp(s.t / RISE, 0, 1);
    if (!s.free) {
      s.off += (s.w * 0.27 - s.off) * Math.min(1, dt * 1.1);
      o.x = Math.max(o.x, r.x - s.off);
      o.x2 = o.x + s.w;
      o.k = lerp(0.2, 0, ease(clamp(u * 2, 0, 1)));
      // のり始めに、ぐっとしずんでから上がる
      const dip = 16 * Math.sin(clamp(s.t / 0.42, 0, 1) * Math.PI);
      o.y = lerp(s.y0, s.top, ease(clamp((s.t - 0.3) / (RISE - 0.3), 0, 1))) + dip - (r.x - o.x) * o.k;
      if (!s.whale && s.t > RISE - 0.35) spawn(s);
      if (!s.jumped && s.t > RISE - 1.15) {
        s.jumped = s.t; // 遠くで、クジラがはねる
        K.snd.play("whale");
        K.say(SAY.top);
      }
      if (s.whale) s.whale.x = o.x2 + 20;
      if (s.t > RISE + 0.55) s.free = 1;
      sort();
    }
  }
  function spawn(s) {
    const deck = { t: "deck", deck: 1, kind: "whale", sky: 2, k: 0, x: 0, x2: 1, y: 0 };
    s.whale = { x: s.car.x2 + 120, y: s.top + 92, sink: 430, sv: 0, dip: 0, dv: 0, t: 0, deck, stars: [] };
    K.C.ob.push(deck);
    const put = (t, u, h) => {
      const q = { t, x: 0, y: 0 };
      K.C.ob.push(q);
      s.whale.stars.push({ q, u, h });
    };
    for (let i = 0; i < 6; i++) put("star", 0.12 + i * 0.045, 46);
    [0.42, 0.47, 0.52, 0.57, 0.62].forEach((u, i) => put(i === 2 ? "token" : "star", u, [110, 150, 166, 150, 110][i]));
    for (let i = 0; i < 4; i++) put("star", 0.68 + i * 0.04, 46);
    K.snd.play("spout");
  }
  function swim(s, r, dt) {
    const w = s.whale;
    w.t += dt;
    w.sink += ((s.mode === "dive" || s.blown ? 260 : 0) - w.sink) * Math.min(1, dt * (s.blown ? 1.1 : 4.6));
    w.dv += (-w.dip * 60 - w.dv * 7) * dt;
    w.dip += w.dv * dt;
    const on = r.on === "r" && r.rail === w.deck;
    if (s.free) {
      let v = 0;
      if (w.met) {
        // おりる所に合わせて、泳ぐ速さを決める（乗っている時間が、ちょうどよくなる）
        const left = (landX() - r.x) / Math.max(r.v, 200) - AIR - DIVE;
        const len = w.x + LEN * HOLE - r.x;
        v = s.blown ? r.vx * 0.72 : r.v - clamp(len / Math.max(left, 0.6), 150, 330);
      }
      w.x += v * dt;
    }
    w.top = w.y + w.sink + w.dip + Math.sin(w.t * 1.7) * 7;
    const u = (r.x - w.x) / LEN;
    const d = w.deck;
    d.x = w.x;
    d.x2 = w.x + LEN;
    d.k = backK(clamp(u, 0.02, 0.98));
    d.y = w.top + backY(u) - (r.x - w.x) * d.k;
    d.gone = s.blown || w.sink > 130 ? 1 : 0;
    for (const o of w.stars) {
      o.q.x = w.x + LEN * o.u;
      o.q.y = w.top + backY(o.u) - o.h;
      if (w.sink > 130) o.q.y += 2000; // まだ雲の下
    }
    sort();
    if (on && !w.met) {
      w.met = 1;
      rode = true;
      w.dv = 190;
      s.mode = "ride";
      K.puff(r.x, r.y, 26, 320);
      K.snd.play("whale");
      K.call(SAY.name, "", "gold");
      setTimeout(() => sky === s && K.mode === "run" && K.say(SAY.back), 900);
    }
    if (!s.blown && w.met && u > HOLE && r.y > w.top + backY(HOLE) - 270) blow(s, r);
    else if (!s.blown && (s.free || w.met) && !r.on && r.y > w.top + 130) fallIn(s, r); // クジラに乗れなかったとき
  }
  function blow(s, r) {
    s.blown = s.t;
    s.mode = "air";
    K.board();
    r.vx = Math.max(r.v, 300);
    r.vy = -1180;
    r.jumps = 1;
    r.crv = -6;
    s.ring = { x: r.x + r.vx * 0.77, y: r.y - 440 };
    for (let i = 1; i < 11; i++) {
      const t = i * 0.075;
      K.C.ob.push({ t: "star", x: r.x + r.vx * t, y: r.y - 44 - 1180 * t + 750 * t * t });
    }
    sort();
    K.snd.play("spout");
    K.puff(r.x, r.y, 30, 520);
    K.flash("#e8fbff", 0.35);
    setTimeout(() => sky === s && K.mode === "run" && K.say(SAY.fly), 350);
  }
  function air(s, r) {
    if (s.ring && !s.ring.hit && Math.abs(r.x - s.ring.x) < 60 && Math.abs(r.y - 44 - s.ring.y) < 190) {
      s.ring.hit = s.t;
      K.r.mag = Math.max(K.r.mag, 2);
      K.burst(s.ring.x, s.ring.y, "#ffe27a", 26);
      api.onRing?.(s.ring.x, s.ring.y);
    }
    if (r.vy > 0 && r.y > s.whale.y + 60) fallIn(s, r);
  }
  // 雲の中へ。落ちる速さをおさえて、魚の群れの中を通る
  function fallIn(s, r) {
    if (s.mode === "dive") return;
    s.mode = "dive";
    s.blown ||= s.t;
    s.dt = 0;
    s.dy = r.y;
    K.snd.play("wind");
    K.puff(r.x, r.y + 20, 30, 420);
    const v = Math.max(r.vx, 260);
    s.vy = clamp((ground(r.x + v * DIVE) - r.y) / DIVE, 260, 900);
    r.jumps = Math.max(r.jumps, 1);
    for (let i = 0; i < 46; i++) {
      const u = i / 46;
      s.fish.push({ u: 0.06 + u * 0.8, side: rnd(-1, 1), h: rnd(-1, 1), k: rnd(0, 6), z: rnd(0.55, 1.25), c: i % 4 });
    }
    for (let i = 2; i < 17; i++) {
      const t = (i / 18) * DIVE;
      K.C.ob.push({ t: i === 9 ? "token" : "star", x: r.x + v * t + Math.sin(i * 0.9) * 26, y: r.y - 44 + s.vy * t });
    }
    sort();
  }
  function dive(s, r, dt) {
    s.dt += dt;
    if (r.on === "g" || (r.on === "r" && !r.rail.sky)) {
      // 粉雪の中へ、ドサッ
      K.puff(r.x, r.y, 44, 620);
      K.puff(r.x + 60, r.y, 22, 380);
      K.cam.shake = 9;
      r.inv = Math.max(r.inv, 1.6);
      late = 0.8;
      K.C.ob = K.C.ob.filter((o) => o.kind !== "whale" && !s.whale?.stars.some((q) => q.q === o));
      sky = null;
      return;
    }
    if (r.vy > s.vy) r.vy = s.vy;
  }

  /* ── 絵 ── */
  const screen = (f) => {
    // 画面の座標で描く
    const m = g.getTransform();
    const p = m.a / K.cam.z;
    g.save();
    g.setTransform(p, 0, 0, p, 0, 0);
    f(K.size);
    g.restore();
  };
  const puffs = (x0, x1, y, size, color, seed, drift) => {
    const gap = size * 0.9;
    g.fillStyle = color;
    g.beginPath();
    for (let n = Math.floor((x0 - drift) / gap) - 1; n <= Math.ceil((x1 - drift) / gap) + 1; n++) {
      const h = Math.abs(Math.sin(n * 12.9898 + seed) * 43758.5453) % 1;
      const x = n * gap + drift;
      const q = size * (0.62 + h * 0.5);
      g.moveTo(x + q, y + h * size * 0.35);
      g.arc(x, y + h * size * 0.35, q, 0, 7);
    }
    g.fill();
  };
  // 道とやつもりんの間に描く（地面をかくす）
  function back() {
    if (shade) shadow();
    if (far) {
      g.save();
      g.globalAlpha = 0.9;
      jumpFar(far.t / 2.2, K.r.y - 210, 0.26);
      g.restore();
    }
    if (!sky || sky.a <= 0) return;
    const s = sky;
    const { r, cam } = K;
    const { VW, VH, AY } = K.size;
    const im = K.IMG.qCloudsea || K.IMG.qSky;
    g.save();
    g.globalAlpha = s.a;
    screen(({ VW, VH, HY }) => {
      const sky0 = g.createLinearGradient(0, 0, 0, VH);
      sky0.addColorStop(0, K.IMG.qCloudsea ? "#8b80ad" : "#8fc7ff");
      sky0.addColorStop(0.6, "#ffdbe9");
      sky0.addColorStop(1, "#fbfcff");
      g.fillStyle = sky0;
      g.fillRect(0, 0, VW, VH);
      if (!im) return;
      const ridge = 0.665;
      const k = Math.max((HY * 1.06) / (im.height * ridge), (VW * 1.2) / im.width);
      const pan = clamp((r.x - s.x0) / 6200, 0, 1);
      const slide = s.mode === "rise" ? (1 - ease(clamp(s.t / RISE, 0, 1))) * HY * 0.5 : s.mode === "dive" ? -s.dt * 120 : 0;
      const top = HY - im.height * k * ridge + slide;
      g.drawImage(im, -(im.width * k - VW) * pan, top, im.width * k, im.height * k);
      const low = top + im.height * k;
      const sea = g.createLinearGradient(0, low, 0, low + VH * 0.3);
      sea.addColorStop(0, K.IMG.qCloudsea ? "#eeddda" : "#f7f8ff");
      sea.addColorStop(1, K.IMG.qCloudsea ? "#d9c3d2" : "#f7f8ff");
      g.fillStyle = sea;
      if (low < VH) g.fillRect(0, low - 1, VW, VH - low + 2);
    });
    const x0 = r.x - VW / cam.z;
    const x1 = r.x + (VW * 1.1) / cam.z;
    const line = (s.whale ? s.whale.y : s.top + 92) + 178; // 雲の海の高さ
    if (s.jumped) leap(s, line);
    const mist = K.IMG.qMist;
    // 雲の列（2048 の絵は、左右がつながる）
    const row = (y, z, drift, a = 1) => {
      const w = 2047 * z;
      g.globalAlpha = s.a * a;
      for (let x = Math.floor((x0 - drift) / w) * w + drift; x < x1; x += w) g.drawImage(mist, x, y, w + 1, mist.height * z);
      g.globalAlpha = s.a;
    };
    if (mist) row(line - 92, 0.62, r.x * 0.35, 0.8);
    else puffs(x0, x1, line - 46, 74, "#e9ecfb", 1, r.x * 0.35);
    if (s.whale) whale(s);
    if (s.ring) ring(s);
    if (mist) {
      const deep = g.createLinearGradient(0, line + 60, 0, line + 620);
      deep.addColorStop(0, "#d9bfd0");
      deep.addColorStop(1, "#a9a3d2");
      g.fillStyle = deep;
      row(line - 18, 0.8, r.x * 0.12);
      g.fillStyle = deep;
      g.fillRect(x0, line + 110, x1 - x0, VH / cam.z + 400);
      row(line + 62, 1, -r.x * 0.1);
      row(line + 180, 1.25, -r.x * 0.26);
      row(line + 330, 1.6, -r.x * 0.44);
      g.fillRect(x0, line + 590, x1 - x0, VH / cam.z + 400);
      return g.restore();
    }
    puffs(x0, x1, line + 26, 92, "#f2f4ff", 5, r.x * 0.12);
    puffs(x0, x1, line + 84, 120, "#ffffff", 9, -r.x * 0.08);
    const deep = g.createLinearGradient(0, line + 90, 0, line + 620);
    deep.addColorStop(0, "#ffffff");
    deep.addColorStop(1, "#d9e1fb");
    g.fillStyle = deep;
    g.fillRect(x0, line + 90, x1 - x0, VH / cam.z + 400);
    // 手前の雲の列。下へいくほど大きく、こく
    puffs(x0, x1, line + 190, 104, "#eef2ff", 13, r.x * 0.03);
    puffs(x0, x1, line + 262, 126, "#ffffff", 17, -r.x * 0.16);
    puffs(x0, x1, line + 400, 138, "#e3eafe", 21, -r.x * 0.1);
    puffs(x0, x1, line + 500, 156, "#f6f8ff", 25, -r.x * 0.34);
    g.restore();
  }
  // 遠くで、まるごと見えるジャンプ
  function leap(s, line) {
    jumpFar((s.t - s.jumped) / 1.5, line - 20, 0.2);
  }
  function jumpFar(u, line, z) {
    if (u < 0 || u > 1) return;
    const { r, cam } = K;
    const x = r.x + ((K.size.VW * 0.75) / cam.z) * (0.34 + u * 0.42);
    const a = g.globalAlpha;
    g.save();
    g.globalAlpha = a * clamp(Math.min(u, 1 - u) * 9, 0, 1);
    g.translate(x, line - Math.sin(u * Math.PI) * 300);
    g.rotate((u - 0.5) * 1.25);
    const im = K.IMG.qFar;
    if (im) {
      // 体を丸めて、とびだす絵
      g.rotate(-0.28);
      const h = 1330 * z;
      g.drawImage(im, (-h * im.width) / im.height / 2, -h * 0.5, (h * im.width) / im.height, h);
      return g.restore();
    }
    g.scale(z, z);
    g.translate(-LEN / 2, -60);
    body2({ t: K.clock, dip: 0 });
    g.restore();
  }
  function ring(s) {
    const q = s.ring;
    const u = q.hit ? clamp((s.t - q.hit) / 0.5, 0, 1) : 0;
    if (u >= 1) return;
    g.save();
    g.globalAlpha *= 1 - u;
    g.translate(q.x, q.y);
    g.scale(0.5 + u * 0.5, 1 + u * 0.5);
    for (const [w, c] of [
      [22, INK],
      [14, "#ffc93c"],
      [5, "#fff3b8"],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, 0, 104, 0, 7);
      g.stroke();
    }
    g.restore();
  }
  function whale(s) {
    const w = s.whale;
    g.save();
    g.translate(w.x, w.top);
    spout(s);
    body2(w);
    splash(s);
    g.restore();
  }
  function body2(w) {
    const im = K.IMG.qWhale;
    g.save();
    if (im) {
      // 絵の中の背中の線は、仮の絵と同じ場所にそろえる（GPTへの頼み文の見本どおり）
      g.drawImage(im, -190, -HUMP - 296, LEN + 250, ((LEN + 250) * im.height) / im.width); // 3:2 の絵。見本（GPT依頼）と同じ場所
      return g.restore();
    }
    const flap = K.soft() ? 0 : Math.sin(w.t * 1.7);
    // 背中の向こうの、樹氷
    for (const [u, h] of [
      [0.25, 58],
      [0.33, 84],
      [0.66, 92],
      [0.735, 62],
    ]) {
      const x = LEN * u;
      const y = backY(u) + 12;
      g.fillStyle = "#cfe2f7";
      g.strokeStyle = "#5d86b6";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x - h * 0.34, y);
      g.quadraticCurveTo(x - h * 0.42, y - h * 0.4, x - h * 0.2, y - h * 0.55);
      g.quadraticCurveTo(x - h * 0.16, y - h, x + h * 0.06, y - h);
      g.quadraticCurveTo(x + h * 0.3, y - h * 0.92, x + h * 0.24, y - h * 0.5);
      g.quadraticCurveTo(x + h * 0.44, y - h * 0.3, x + h * 0.34, y);
      g.closePath();
      g.fill();
      g.stroke();
    }
    g.lineJoin = g.lineCap = "round";
    // 尾びれ
    g.save();
    g.translate(6, 26);
    g.rotate(-0.12 + flap * 0.16);
    g.fillStyle = "#6f9fd4";
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(20, -14);
    g.quadraticCurveTo(-60, -30, -110, -124);
    g.quadraticCurveTo(-176, -96, -172, -16);
    g.quadraticCurveTo(-150, -26, -128, -4);
    g.quadraticCurveTo(-150, 34, -142, 78);
    g.quadraticCurveTo(-60, 74, 20, 26);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
    // 体
    const body = () => {
      g.beginPath();
      g.moveTo(-4, 6);
      for (let u = 0; u <= 1.0001; u += 0.04) g.lineTo(LEN * u, backY(u));
      g.quadraticCurveTo(LEN + 58, 66, LEN + 12, 142);
      g.quadraticCurveTo(LEN * 0.9, 250, LEN * 0.62, 262);
      g.quadraticCurveTo(LEN * 0.25, 262, -4, 50);
      g.closePath();
    };
    const f = g.createLinearGradient(0, -HUMP, 0, 250);
    f.addColorStop(0, "#a8cdf2");
    f.addColorStop(0.45, "#6f9fd4");
    f.addColorStop(1, "#4d7bb5");
    body();
    g.fillStyle = f;
    g.fill();
    g.save();
    body();
    g.clip();
    // おなか
    g.fillStyle = "#eef6ff";
    g.beginPath();
    g.moveTo(LEN + 70, 104);
    g.quadraticCurveTo(LEN * 0.72, 120, LEN * 0.4, 236);
    g.lineTo(LEN * 0.4, 400);
    g.lineTo(LEN + 70, 400);
    g.fill();
    g.strokeStyle = "#a9c6e8";
    g.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(LEN + 50, 130 + i * 20);
      g.quadraticCurveTo(LEN * 0.74, 146 + i * 22, LEN * 0.48, 250 + i * 12);
      g.stroke();
    }
    g.restore();
    body();
    g.strokeStyle = INK;
    g.lineWidth = 8;
    g.stroke();
    // 背中につもった雪（ここに乗れる、のしるし）
    g.strokeStyle = "#ffffff";
    g.lineWidth = 20;
    g.beginPath();
    for (let u = 0.03; u <= 0.975; u += 0.035) g.lineTo(LEN * u, backY(u) + 8);
    g.stroke();
    // 口と目
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(LEN + 30, 84);
    g.quadraticCurveTo(LEN * 0.94, 104, LEN * 0.86, 84);
    g.stroke();
    const ex = LEN * 0.845;
    const ey = 46;
    const blink = w.t % 3.4 < 0.14 || (w.met && w.dip > 4);
    g.lineWidth = 7;
    g.beginPath();
    if (blink) (g.moveTo(ex - 15, ey), g.quadraticCurveTo(ex, ey + 12, ex + 15, ey), g.stroke());
    else {
      g.fillStyle = INK;
      g.ellipse(ex, ey, 13, 17, 0, 0, 7);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(ex - 4, ey - 6, 5.5, 0, 7);
      g.fill();
    }
    g.fillStyle = "#ffb3c6aa";
    g.beginPath();
    g.ellipse(ex - 34, ey + 30, 20, 11, 0, 0, 7);
    g.fill();
    // 胸びれ
    g.save();
    g.translate(LEN * 0.66, 138);
    g.rotate(0.5 + flap * 0.14);
    g.fillStyle = "#5f90c9";
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(0, -24);
    g.quadraticCurveTo(-90, 0, -176, 74);
    g.quadraticCurveTo(-90, 78, 20, 30);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
    g.restore();
  }
  // 潮の根もとの、水しぶき（くじらの前）
  function splash(s) {
    const im = K.IMG.qSpout;
    if (!im || !s.blown) return;
    const t = s.t - s.blown;
    if (t > 1.15) return;
    const n = t < 0.1 ? 0 : t < 0.75 ? 1 : 2;
    const a = g.globalAlpha;
    g.globalAlpha = a * clamp((1.15 - t) * 4, 0, 1);
    g.drawImage(im, n * 420, 0, 420, 360, LEN * HOLE - 210, backY(HOLE) + 26 - 356, 420, 360);
    g.globalAlpha = a;
  }
  // 潮：近づくと、光がわき出す。乗ると、どーんと上がる
  function spout(s) {
    const w = s.whale;
    const x = LEN * HOLE;
    const y = backY(HOLE) + 6;
    const t = s.blown ? s.t - s.blown : -1;
    const near = clamp(1 - (w.x + x - K.r.x) / 620, 0, 1);
    const h = t >= 0 ? 620 * ease(clamp(t / 0.22, 0, 1)) * (1 - ease(clamp((t - 0.55) / 0.7, 0, 1))) : near * (34 + 22 * Math.sin(K.clock * 9));
    if (!w.met || h < 2) return;
    const wd = t >= 0 ? 62 : 16;
    const f = g.createLinearGradient(0, y - h, 0, y);
    f.addColorStop(0, "#ffffff00");
    f.addColorStop(0.16, "#f4fcffee");
    f.addColorStop(1, "#9fe0ff");
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(x - wd * 0.32, y);
    g.quadraticCurveTo(x - wd * 0.3, y - h * 0.6, x - wd, y - h);
    g.quadraticCurveTo(x, y - h * 1.12, x + wd, y - h);
    g.quadraticCurveTo(x + wd * 0.3, y - h * 0.6, x + wd * 0.32, y);
    g.fill();
    if (t >= 0) {
      // ふき上がる水のすじ
      g.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const q = (i - 4) / 4;
        const v = (K.clock * 2.6 + i * 0.37) % 1;
        g.globalAlpha = (1 - v) * 0.9;
        g.strokeStyle = i % 2 ? "#5fb9ec" : "#ffffff";
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(x + q * wd * (0.26 + v * 0.5), y - h * v * 0.9);
        g.lineTo(x + q * wd * (0.34 + v * 0.55), y - h * Math.min(1, v * 0.9 + 0.13));
        g.stroke();
      }
      g.fillStyle = "#e9f9ff";
      g.globalAlpha = 1;
    }
    for (let i = 0; i < (t >= 0 ? 12 : 5); i++) {
      const a = (K.clock * 1.4 + i * 0.37) % 1;
      g.globalAlpha = 1 - a;
      g.beginPath();
      g.arc(x + Math.sin(i * 2.4) * wd * (0.6 + a), y - h * (0.5 + a * 0.6), 5 + (i % 3) * 4, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  // 雲の中の魚と、白いもや（やつもりんの前）
  function front() {
    const s = sky;
    if (!s || s.mode !== "dive") return;
    const { r } = K;
    const u = clamp(s.dt / DIVE, 0, 1);
    const veil = Math.sin(clamp(u * 1.45, 0, 1) * Math.PI);
    screen(({ VW, VH }) => {
      const f = g.createLinearGradient(0, 0, 0, VH);
      f.addColorStop(0, `rgba(70,110,190,${0.62 * veil})`);
      f.addColorStop(1, `rgba(28,58,130,${0.72 * veil})`);
      g.fillStyle = f;
      g.fillRect(0, 0, VW, VH);
    });
    if (veil > 0.02) {
      // もやの上に、もう一度やつもりんを出す
      g.globalAlpha = 1;
      K.person?.();
    }
    const im = K.IMG.qFish;
    const colors = ["#8ff3ff", "#ffe27a", "#ffb7dd", "#c8ffae"];
    for (const q of s.fish) {
      // 群れは、やつもりんのまわりを回りながら、上へ流れていく
      const a = u * 7 + q.k;
      const v = clamp((q.u - u) / 0.34, -1, 1);
      const show = (1 - Math.abs(v)) * Math.min(1, veil * 1.6);
      if (show <= 0.02) continue;
      const x = r.x + Math.cos(a) * (150 + 120 * q.side) + 60;
      const y = r.y - 50 + v * 420 + Math.sin(a * 1.3) * 40 + q.h * 46;
      const way = -Math.sin(a) < 0 ? -1 : 1;
      g.save();
      g.translate(x, y);
      g.globalAlpha = show;
      K.glow(0, 0, 46 * q.z, "190,245,255", 0.55 * show);
      g.scale(way * q.z, q.z);
      g.rotate(-0.5 * way);
      if (im) g.drawImage(im, q.c * 140, 0, 140, 100, -38, -27, 76, 54);
      else {
        g.fillStyle = colors[q.c];
        g.beginPath();
        g.ellipse(4, 0, 19, 9, 0, 0, 7);
        g.moveTo(-12, 0);
        g.lineTo(-27, -11 + Math.sin(K.clock * 18 + q.k) * 4);
        g.lineTo(-27, 11 + Math.sin(K.clock * 18 + q.k) * 4);
        g.closePath();
        g.fill();
        g.fillStyle = INK;
        g.beginPath();
        g.arc(14, -2, 2.4, 0, 7);
        g.fill();
      }
      g.restore();
    }
    g.globalAlpha = 1;
  }
  // 下の道：大きな影が、雪の上を通りすぎる
  function shadow() {
    const x = shade.x0 + shade.v * shade.t;
    g.save();
    g.globalAlpha = 0.3 * Math.sin(clamp(shade.t / 2.6, 0, 1) * Math.PI);
    g.fillStyle = "#17417c";
    g.beginPath();
    const edge = (u) => Math.sin(Math.PI * clamp(u, 0, 1) ** 0.8);
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const px = x + (u - 0.5) * 1000;
      g.lineTo(px, ground(px) + 20 - 0 * edge(u));
    }
    for (let i = 40; i >= 0; i--) {
      const u = i / 40;
      const px = x + (u - 0.5) * 1000;
      const tail = u < 0.12 ? (0.12 - u) * 900 : 0;
      g.lineTo(px, ground(px) + 26 + 150 * edge(u) + tail);
    }
    g.fill();
    g.restore();
  }
  function car(o, w) {
    const big = K.IMG.qGondola;
    if (big) {
      // 大きいゴンドラ。620×620 の絵で、屋根は x 50〜576、上の面は y 318
      const k = w / 526;
      const a = g.globalAlpha;
      g.strokeStyle = "#3b4656";
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(-28 * k - 1400, -163 * k + 1400 * 0.252);
      g.lineTo(-26 * k, -163 * k);
      g.moveTo(546 * k, -308 * k);
      g.lineTo(546 * k + 1600, -308 * k - 1600 * 0.252);
      g.stroke();
      g.globalAlpha = a;
      g.drawImage(big, -50 * k, -318 * k, 620 * k, 620 * k);
      if (sky?.car !== o) hereMark();
      return;
    }
    const im = K.IMG.gCabin;
    const s = 1.15;
    const mid = w * 0.62;
    g.strokeStyle = "#22384c";
    g.lineWidth = 5;
    // 索：のぼっていく先へ、ななめにのびる
    const up = sky?.car === o ? 0.55 * (1 - clamp(sky.t / RISE, 0, 1)) : 0.34;
    const y = -104 * s;
    g.beginPath();
    g.moveTo(mid - 900, y + 900 * up);
    g.lineTo(mid + 1400, y - 1400 * up);
    g.stroke();
    if (im) g.drawImage(im, mid - 89 * s, y, 177 * s, 256 * s);
    // 乗れる所：屋根の上の雪と、長い足場
    g.fillStyle = "#b3282d";
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(0, 0, w, 16, 7);
    g.fill();
    g.stroke();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 10;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(8, -1);
    g.lineTo(w - 8, -1);
    g.stroke();
    if (sky?.car !== o) hereMark();
  }
  // 「ここへ」の矢じるし
  function hereMark() {
    const q = K.soft() ? 0 : Math.abs(Math.sin(K.clock * 4)) * 10;
    for (const [c, l] of [
      [INK, 14],
      ["#d8f55e", 8],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = l;
      g.beginPath();
      g.moveTo(46, -66 - q);
      g.lineTo(64, -46 - q);
      g.lineTo(82, -66 - q);
      g.stroke();
    }
  }

  const api = {
    get rode() {
      return rode;
    },
    course,
    landing,
    ready,
    step,
    back,
    front,
    car,
    get on() {
      return !!sky;
    },
    // 0〜1：雲の上にいるほど1。手前の雪や、地面の物をかくすのに使う
    get high() {
      return sky ? sky.a : 0;
    },
    get zoom() {
      return sky ? lerp(1, K.size.tall ? 0.8 : 0.84, sky.a) : 0;
    },
    get state() {
      return sky;
    },
    body: body2, // 見本を書き出すとき用
  };
  return api;
}
