/* ボスの「とっておき」：頭を2回ふんだあと、最後の1回の前に、1度だけ。そのボスの性格が出る動きをして、終わると、さいごの大きな玉を投げる。
   樹氷の王さま＝大くしゃみ、雪女＝ふぶきにかくれる、ドラキュラ＝停電でにげまわる、大男＝雪玉になってころがる、
   AI＝まねっこジャンプ、雷さま＝太鼓の雷、月の王さま＝のびるおもち。
   start で始め、step が true を返したら終わり。絵は body（ボスの姿）・front（手前）・over（画面ぜんぶ）。yatsumorin-quest.js から呼ぶ */
"use strict";
function makeBossActs(K, L, api) {
  const { g, clamp, lerp, rnd, ground, slope } = K;
  const INK = "#16304f";
  const V = () => K.r.v || 380;
  const ease = (t) => t * t * (3 - 2 * t);
  const CALL = {
    king: L("はっくしょん！", "ACHOO!", "哈啾！"),
    yuki: L("ふぶき！", "Blizzard!", "暴風雪！"),
    count: L("停電！？", "Blackout?!", "停電了！？"),
    patch: L("ごろごろー！", "Rolling!", "滾來滾去！"),
    ai: L("まねっこ！", "Copycat!", "學你跳！"),
    thunder: L("ドン、ドン、ドン！", "Boom, boom, boom!", "咚、咚、咚！"),
    moon: L("のびーる、おもち！", "Stretchy mochi!", "長長的麻糬！"),
  };
  const snow = (x, y, r, rot) => api.snowball(x, y, r, rot);

  const big = (b, r, rel) => {
    const o = { k: "big", x: b.x - 40, y: 0, vx: V() - rel, r, t: 0, floor: 1, hp: 99 };
    api.bad().push(o);
    return o;
  };
  // a＝動きの中の時間。at(t)＝ちょうど t 秒の時。A＝いつもの立つ場所（やつもりんからの距離）
  const ACT = {
    // 寒がり：ためて、大くしゃみ。自分もうしろへふきとび、頭の雪が、ころがってくる
    king: {
      T: 3.5,
      step(b, a, at, A) {
        if (at(0.95)) {
          K.call(CALL.king, "", "warn");
          K.snd.play("wind");
          K.puff(b.x - 40, b.y - b.d.h * 0.6, 40, 520);
          api.bad().push({ k: "gale", x: b.x - 60, y: 0, vx: V() - 340, r: 30, t: 0, floor: 1 });
        }
        if (at(1.75)) api.bad().push({ k: "block", x: b.x - 40, y: 0, vx: V() - 350, r: 30, t: 0, floor: 1, hp: 2 });
        const back = a > 0.95 ? 90 * Math.exp(-(a - 0.95) * 2.2) : 0;
        b.look = a < 0.95 ? ease(clamp(a / 0.95, 0, 1)) * 0.13 : a < 1.15 ? -0.14 : Math.sin(a * 46) * 0.012; // ふくらむ → ちぢむ → ふるえる
        return [A + back, 0];
      },
    },
    // さみしがり：ふぶきに消えて、つららを落とす。ふぶきがやむと、さみしくて、自分から近くへ出てくる
    yuki: {
      T: 4.2,
      step(b, a, at, A) {
        if (at(0.1)) {
          K.call(CALL.yuki, "", "warn");
          K.snd.play("wind");
        }
        // 先のほうに、つららが落ちて、雪にささる。とびこえる
        for (let i = 0; i < 3; i++)
          if (at(0.6 + i * 0.85)) {
            const x = K.r.x + V() * 1.5;
            api.bad().push({ k: "stal", x, y: ground(x) - 430, vx: 0, vy: 0, r: 15, t: 0, wait: 0.15 });
          }
        b.fade = a < 3.3 ? 1 - ease(clamp(a / 0.7, 0, 1)) : ease(clamp((a - 3.3) / 0.6, 0, 1));
        return [a < 2 ? A : A * 0.86, b.d.high + Math.sin(a * 3) * 14];
      },
    },
    // 暗いのが、こわい：自分で明かりを消してしまい、コウモリといっしょに、あわてて飛びまわる
    count: {
      T: 4.3,
      step(b, a, at, A) {
        if (at(0.5)) {
          K.call(CALL.count, "", "warn");
          K.snd.play("warn");
        }
        if (at(1) || at(2.4)) api.add("bat", K.r.x + A - 30, 46, 1);
        const u = clamp((a - 0.7) / 2.9, 0, 1);
        const run = Math.sin(u * Math.PI); // だんだんはげしく、だんだんおさまる
        return [A + Math.sin(a * 7) * 62 * run, b.d.high + Math.abs(Math.sin(a * 5.2)) * 120 * run];
      },
    },
    // 遊びたい：丸まって、大きな雪玉になって、ころがってくる。とびこえると、うしろから、はねて帰ってくる
    patch: {
      step(b, a, at, A, s) {
        if (at(0.1)) K.call(CALL.patch, "", "warn");
        if (at(0.9)) {
          s.ball = big(b, 44, 330);
          K.snd.play("roll");
        }
        b.hide = a > 0.55 && !(s.up && a > s.up + 0.85);
        if (a < 0.55) return [A, Math.sin((a / 0.55) * Math.PI) * 60];
        if (a < 0.9) return [A, 0];
        if (!s.up) {
          s.x = (s.x ?? A - 40) - 330 * s.dt;
          if (s.x < -Math.min(260, K.size.VW * 0.3)) ((s.up = a), (s.end = a + 1.05), (s.from = s.x), s.ball && (s.ball.dead = 1), K.snd.play("spring"));
          return [s.x, 0];
        }
        const u = clamp((a - s.up) / 0.85, 0, 1);
        return [lerp(s.from, A, u), Math.sin(u * Math.PI) * 270];
      },
    },
    // だれかといたい：やつもりんのジャンプを、そのまままねする。うれしくて、さいごに目を回す
    ai: {
      T: 4.3,
      step(b, a, at, A, s) {
        if (at(0.1)) K.call(CALL.ai, "", "warn");
        for (let i = 0; i < 3; i++)
          if (at(0.7 + i * 1.05)) {
            api.bad().push({ k: "wave", x: b.x - 70, y: 0, vx: V() - 330, r: 26, t: 0, floor: 1 });
            K.snd.play("stomp");
          }
        const up = Math.max(0, ground(K.r.x) - K.r.y); // やつもりんの高さ
        s.up = lerp(s.up || 0, Math.min(190, up), 1 - Math.exp(-s.dt * 9));
        if (a > 3.6) b.rot = ease(clamp((a - 3.6) / 0.7, 0, 1)) * Math.PI * 2;
        return [A, a > 3.6 ? Math.sin(((a - 3.6) / 0.7) * Math.PI) * 130 : s.up];
      },
    },
    // 花火職人：太鼓に合わせて、雷を3つ。さいごは、自分の花火が、手の中で鳴ってしまう
    thunder: {
      T: 4.6,
      step(b, a, at, A, s) {
        if (at(0.1)) K.call(CALL.thunder, "", "warn");
        for (let i = 0; i < 3; i++)
          if (at(0.5 + i * 1)) {
            api.zap(1.5, 0.95);
            s.beat = a;
            K.snd.play("stomp");
          }
        if (at(4)) {
          for (const [x, y, c] of [
            [0, -120, "#ff6b6b"],
            [-70, -190, "#ffd23f"],
            [70, -180, "#6bd0ff"],
            [0, -240, "#ff9bd2"],
          ])
            K.burst(b.x + x, b.y + y, c, 22);
          K.snd.play("boom");
          b.flash = 1;
        }
        const k = s.beat ? Math.exp(-(a - s.beat) * 5) : 0;
        b.look = -0.12 * k;
        return [A, b.d.high + 26 * k + (a > 4 ? Math.sin(((a - 4) / 0.6) * Math.PI) * 90 : 0)];
      },
    },
    // もちつき名人：特大のおもちを、ころがす。のびて、もどってきて、自分の顔にぺたん
    moon: {
      step(b, a, at, A, s) {
        if (at(0.1)) K.call(CALL.moon, "", "warn");
        if (at(0.8)) {
          s.ball = big(b, 40, 320);
          s.x = A - 40;
          s.h = 90;
          K.snd.play("throw");
        }
        if (a > 0.8 && !s.up) {
          s.x -= 320 * s.dt;
          s.h = Math.max(0, s.h - 260 * s.dt);
          if (s.ball) s.ball.y -= s.h;
          if (s.x < -Math.min(230, K.size.VW * 0.27)) ((s.up = a), (s.end = a + 1.05), (s.from = s.x), s.ball && (s.ball.dead = 1), K.snd.play("spring"));
        } else if (s.up && !s.stuck) {
          const u = clamp((a - s.up) / 0.75, 0, 1);
          s.x = lerp(s.from, A - 10, u * u);
          s.h = Math.sin(u * Math.PI) * 190 + u * b.d.h * 0.5;
          if (u === 1) {
            s.stuck = a;
            s.end = a + 0.75;
            b.flash = 1;
            K.puff(b.x, b.y - b.d.h * 0.6, 20, 300);
            K.snd.play("land", 1);
          }
        }
        b.look = a < 0.8 ? Math.sin((a / 0.8) * Math.PI) * 0.08 : s.stuck ? -0.1 * Math.exp(-(a - s.stuck) * 6) : 0;
        return [A + (s.stuck ? 40 * Math.exp(-(a - s.stuck) * 5) : 0), 0];
      },
    },
  };

  function start(b, key) {
    b.show = { key, a: 0, s: {} };
    b.todo = [];
    b.swoop = b.hop = 0;
  }
  // 1コマ。true＝終わった
  function step(b, dt, A) {
    const o = b.show;
    const was = o.a;
    o.a += dt;
    o.s.dt = dt;
    b.safe = Math.max(b.safe || 0, 0.1); // この間は、雪玉ではへらない（必殺技は、きく）
    const at = (t) => was < t && o.a >= t;
    const [x, h] = ACT[o.key].step(b, o.a, at, A, o.s);
    b.x = K.r.x + x;
    b.h0 = h;
    b.y = ground(b.x) - h;
    return o.a >= (ACT[o.key].T || o.s.end || 9);
  }
  function clear(b) {
    Object.assign(b, { show: null, look: 0, fade: 1, hide: false, rot: 0 });
    for (const o of api.bad()) if (o.k === "big") o.dead = 1;
  }

  // ボスの姿。true＝ここで描いたので、いつもの絵は描かない（原点は、足もと）
  function body(b) {
    const o = b.show;
    if (!o) return false;
    if (b.fade < 1) g.globalAlpha *= Math.max(0, b.fade);
    if (b.look) g.scale(1 - b.look * 0.5, 1 + b.look);
    return !!b.hide;
  }
  function front(b) {
    const o = b.show;
    if (!o) return;
    if (o.key === "patch" && b.hide) {
      const r = 58 * ease(clamp((o.a - 0.45) / 0.3, 0, 1));
      const y = b.y - r + 4;
      const rot = o.s.up ? o.a * 9 : -o.a * 9;
      snow(b.x, y, r, rot);
      g.save();
      g.translate(b.x, y);
      g.rotate(rot);
      g.beginPath();
      g.arc(0, 0, r * 0.74, 0, 7);
      g.clip();
      api.face(b, r); // 雪玉から、顔が見えている
      g.restore();
    }
    if (o.key === "moon" && o.a > 0.8) {
      const { s } = o;
      const x = s.stuck ? b.x - 14 : K.r.x + s.x;
      const y = s.stuck ? b.y - b.d.h * 0.62 : ground(x) - 40 - s.h;
      const hx = b.x - 46;
      const hy = b.y - b.d.h * 0.5;
      g.save();
      g.lineCap = "round";
      if (!s.stuck) {
        // のびたおもち
        const far = Math.hypot(hx - x, hy - y);
        for (const [w, c] of [
          [clamp(40 - far * 0.03, 16, 34) + 8, INK],
          [clamp(40 - far * 0.03, 16, 34), "#fffdf6"],
        ]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(hx, hy);
          g.quadraticCurveTo((hx + x) / 2, Math.max(hy, y) + Math.min(40, far * 0.08), x, y);
          g.stroke();
        }
      }
      g.translate(x, y);
      const q = s.stuck ? 0.22 : Math.sin(o.a * 13) * 0.06;
      g.scale(1 + q, 1 - q);
      g.fillStyle = "#fffdf6";
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(0, 0, 42, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = "#ffd9c9";
      g.globalAlpha = 0.7;
      for (const i of [-1, 1]) {
        g.beginPath();
        g.ellipse(i * 22, 8, 7, 4.5, 0, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      g.fillStyle = INK;
      for (const i of [-1, 1]) {
        g.beginPath();
        g.arc(i * 12, -2, 3.6, 0, 7);
        g.fill();
      }
      g.restore();
    }
    if (o.key === "thunder" && o.s.beat) {
      const u = (o.a - o.s.beat) / 0.6;
      if (u < 1) {
        g.strokeStyle = `rgba(255,226,122,${(1 - u) * 0.9})`;
        g.lineWidth = 9 * (1 - u) + 2;
        g.beginPath();
        g.arc(b.x, b.y - b.d.h * 0.62, 80 + u * 130, 0, 7);
        g.stroke();
      }
    }
  }
  // ふぶき：画面を白くかすませる（まん中の、やつもりんのまわりは、うすい）
  const FLAKE = Array.from({ length: 46 }, () => [rnd(0, 1), rnd(0, 1), rnd(0.5, 1)]);
  function over(b) {
    const o = b?.show;
    if (o?.key !== "yuki") return;
    const { VW, VH } = K.size;
    const k = Math.min(clamp(o.a / 0.7, 0, 1), clamp((4.1 - o.a) / 0.8, 0, 1));
    const l = g.createLinearGradient(0, 0, VW, 0);
    l.addColorStop(0, `rgba(232,245,255,${0.18 * k})`);
    l.addColorStop(0.45, `rgba(232,245,255,${0.34 * k})`);
    l.addColorStop(1, `rgba(240,249,255,${0.66 * k})`);
    g.fillStyle = l;
    g.fillRect(0, 0, VW, VH);
    g.strokeStyle = "#ffffff";
    g.lineCap = "round";
    for (const [x, y, s] of FLAKE) {
      const X = (((x - o.a * 0.55 * s) % 1) + 1) % 1;
      const Y = (y + o.a * 0.16 * s) % 1;
      g.globalAlpha = 0.75 * k * s;
      g.lineWidth = 3.4 * s;
      g.beginPath();
      g.moveTo(X * VW * 1.1, Y * VH);
      g.lineTo(X * VW * 1.1 + 26 * s, Y * VH - 7 * s);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  // ドラキュラの停電：0〜1（yatsumorin-quest.js の「まっくら」を、そのまま使う）
  const night = (b) => (b?.show?.key === "count" ? Math.min(clamp((b.show.a - 0.35) / 0.3, 0, 1), clamp((4.2 - b.show.a) / 0.4, 0, 1)) * 0.86 : 0);

  return { start, step, clear, body, front, over, night };
}
