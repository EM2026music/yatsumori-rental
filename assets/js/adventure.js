/* Eight Forest – main campaign. Classic courses run without the extra mechanics. */
"use strict";
function makeAdventure(K, stages, bosses, save, W, hasPhotos) {
  const { g, ui, ground, clamp } = K;
  const artPath = (name) => BASE + "quest/" + name + ".webp";
  // 3〜6面の目標：「8」のメダルを集める
  const MEDAL = {
    goal: 5,
    text: [
      L("メダル", "Medals", "獎章"),
      L("「8」のメダルを、5こ取ろう", "Grab 5 “8” medals", "收集5個「8」獎章"),
      L("メダル、そろった！", "All medals!", "獎章收集完成！"),
    ],
  };
  const routes = [
    [
      "alpine",
      "king",
      "#ffe343",
      3,
      L("空の輪", "Sky rings", "空中光環"),
      L("ジャンプで、金の輪を3つくぐろう", "Jump through 3 golden rings", "跳過3個金色光環"),
      L("離陸成功！", "Liftoff!", "起飛！"),
    ],
    [
      "firefly",
      "yuki",
      "#ffbf55",
      3,
      L("灯籠", "Lanterns", "燈籠"),
      L("雪玉を当てて、灯籠を3つつけよう", "Light 3 lanterns with snowballs", "用雪球點亮3盞燈籠"),
      L("灯りが戻った！", "Lights on!", "燈亮了！"),
    ],
    ["castle", "count", "#7ef6ff", MEDAL.goal, ...MEDAL.text],
    ["ghost", "foe2", "#a1ffb1", MEDAL.goal, ...MEDAL.text],
    ["circuit", "ai", "#60fff5", MEDAL.goal, ...MEDAL.text],
    ["edo", "thunder", "#ffae56", MEDAL.goal, ...MEDAL.text],
    [
      "space",
      "moon",
      "#ffee95",
      3,
      L("月の石", "Moon gems", "月石"),
      L("ジャンプで、月の石を3つ取ろう", "Jump to grab 3 moon gems", "跳起來收集3顆月石"),
      L("月まで届いた！", "Moonshot!", "飛到月亮！"),
    ],
    [
      "festival",
      "cutin",
      "#ffb5df",
      2,
      L("花火", "Fireworks", "煙火"),
      L("光るジャンプ台で、花火を2回上げよう", "Launch 2 fireworks from glowing ramps", "在發光跳台放2次煙火"),
      L("ただいま！", "We're home!", "回家了！"),
    ],
  ].map(([bg, actor, color, goal, label, rule, cheer]) => ({ bg, actor, color, goal, label, rule, cheer }));
  const names = [
    L("雪山", "Summit", "雪山"),
    L("暗い森", "Forest", "森林"),
    L("氷の城", "Castle", "冰城"),
    L("オバケの街", "Ghosts", "鬼鎮"),
    L("AIの街", "Neon", "電城"),
    L("雪の江戸", "Edo", "江戶"),
    L("月世界", "Moon", "月球"),
    L("遠刈田", "Home", "遠刈田"),
  ];
  let selected, state;
  // 雪の灯籠（0 消えている・1 ついた・2 強く光る）。(x, y) は、明かりの真ん中
  const toro = (i, x, y) => g.drawImage(K.IMG.qToro, i * 200, 0, 200, 220, x - 74, y - 79, 148, 163);
  const num = (n) => String(n + 1).padStart(2, "0");
  const done = (d, n) => !!(d.star[n] & 1);
  const total = (d) => stages.filter((s) => done(d, s.no)).length;
  const count = (d) => stages.filter((s) => d.star[s.no] & 8).length;
  const picture = (n) => artPath(routes[n].bg);
  const pc = () => matchMedia("(hover:hover) and (pointer:fine)").matches;
  const controls = () =>
    pc()
      ? L("Space  ジャンプ　 X  雪玉　 C  必殺技", "Space  Jump   X  Throw   C  Special", "Space 跳躍　 X 雪球　 C 必殺技")
      : L("左でジャンプ　右で雪玉　長押しで強化", "Left to jump · Right to throw · Hold for power", "左跳躍　右雪球　長按蓄力");
  // 雪山だよりの、ひとこと
  const notes = [
    L("雪山、楽しかったね！", "The snowy mountain was fun!", "雪山好好玩！"),
    L("森の灯り、きれいだったね！", "The lights in the woods were pretty!", "森林的燈光好漂亮！"),
    L("お城に、また行きたいな！", "I want to visit the castle again!", "好想再去城堡！"),
    L("おばけと、友だちになれたよ！", "I made friends with the ghosts!", "跟鬼怪變成朋友了！"),
    L("街の夜景、きれいだったね！", "The city lights were beautiful!", "城市的夜景好漂亮！"),
    L("江戸の花火、また見たいな！", "I want to see those fireworks again!", "好想再看江戶的煙火！"),
    L("月で、ジャンプしたよ！", "I jumped on the moon!", "我在月亮上跳躍了！"),
    L("いっしょに来てくれて、ありがとう！", "Thank you for coming with me!", "謝謝你陪我一起來！"),
  ];
  const postcard = L("雪山だより", "Postcards", "雪山明信片");
  function letter(n) {
    if (!(save().star[n] & 8)) return;
    popup(
      postcard,
      `<div class="souvenir"><div style="background-image:url('${picture(n)}')"><img src="${n === 6 ? BASE + "story/stand_space.webp" : art("stand")}" alt=""><b>${num(n)} / 08</b></div><h3>${stages[n].name}</h3><p>${notes[n]}</p><small>— ${T("やつもりん")}</small></div>`,
      "trail-letter",
    );
  }

  // Subsurface scenery follows the actual terrain and is clipped at each cliff.
  function surface(points) {
    if (!state || !points.length) return;
    const { n } = state;
    const line = (dy) => {
      g.beginPath();
      for (const [x, y, , gap] of points) gap ? g.moveTo(x, y + dy) : g.lineTo(x, y + dy);
    };
    g.save();
    g.lineCap = "butt";
    g.lineJoin = "round";
    const edge = ["#2182bd", "#434285", "#1559a3", "#4e3799", "#094d74", "#ba5068", "#6454a9", "#cf4386"][n];
    const light = ["#c4faff", "#72e7ff", "#82ffff", "#c7a5ff", "#16ffff", "#ffcf80", "#eabfff", "#ffd6ec"][n];
    for (const [off, width, color] of [
      [14, 23, edge + "3a"],
      [7, 8, edge + "72"],
      [9, 2, light],
      [1, 6, "#fff"],
    ]) {
      line(off);
      g.lineWidth = width;
      g.strokeStyle = color;
      g.stroke();
    }
    const flat = g.createLinearGradient(0, K.cam.y, 0, K.cam.y + 270);
    flat.addColorStop(0, edge + "11");
    flat.addColorStop(1, edge + "89");
    for (let i = 0; i < points.length - 1; i++) {
      const [x, y, cut] = points[i];
      if (cut) continue;
      const ix = Math.round(x / 10),
        hash = Math.abs(Math.sin(ix * 72.56) * 4102) % 1;
      const w = points[i + 1][0] - x;
      const h = 86 + hash * 65;
      if (ix % 5 === 0 && i + 5 < points.length) {
        const end = points[i + 5];
        if (points.slice(i, i + 5).some((p) => p[2])) continue;
        g.beginPath();
        g.moveTo(x, y + 32);
        g.lineTo(end[0], end[1] + 32);
        g.lineTo(x + 25 + hash * 23, y + h + 30);
        g.closePath();
        g.fillStyle = flat;
        g.fill();
        g.beginPath();
        g.moveTo(x, y + 32);
        g.lineTo(x + 26, y + h * 0.8);
        g.lineTo(x + 25 + hash * 23, y + h + 30);
        g.fillStyle = "#ffffff3b";
        g.fill();
      }
      if (n === 4 && ix % 4 === 0) {
        g.fillStyle = "#2c4777aa";
        g.fillRect(x, y + 33, 24, 6);
        g.fillStyle = light;
        g.fillRect(x + 2, y + 34, 19, 3);
      } else if (n === 6 && ix % 9 === 0) {
        g.fillStyle = edge + "3d";
        g.beginPath();
        g.ellipse(x, y + h, 14 + hash * 27, 7 + hash * 8, 0.18, 0, 7);
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = "#ffffff6b";
        g.stroke();
      } else if (hash > 0.48) {
        g.fillStyle = "#ffffff59";
        g.fillRect(x, y + 45 + hash * 123, w * 0.8, 1 + hash * 2);
      }
    }
    g.restore();
  }

  function select(n) {
    selected = n;
    const s = stages[n],
      a = routes[n],
      d = save(),
      b = bosses[s.boss];
    ui.style.setProperty("--tone", a.color);
    const hero = ui.querySelector(".atlas-scene");
    hero.innerHTML = `<div class="scenic" style="background-image:url('${picture(n)}')"></div>
      <div class="atlas-actor a${n}"><div class="atlas-shadow"></div><div class="atlas-figure" style="background-image:url('${artPath(a.actor)}')"></div>
      <div class="atlas-vs"><i>${b ? "BOSS" : "FINAL"}</i>${b ? b.name : W.home}</div></div>
      <div class="atlas-info">
        <div class="stage-no"><strong>STAGE ${num(n)}</strong><span aria-label="${T("難しさ")} ${s.lv}">${[1, 2, 3, 4, 5].map((j) => '<i class="' + (j <= s.lv ? "lit" : "") + '"></i>').join("")}</span>${d.best[n] ? `<small>BEST　${d.best[n]} s</small>` : ""}</div>
        <h2>${s.name}</h2>
        <div class="atlas-rule">${icon("star")}<span>${a.rule}</span></div>
        <div class="atlas-cta"><button data-q="play" data-n="${n}" class="depart">${W.go}<svg viewBox="0 0 30 20"><path fill="currentColor" d="M0 1h9l9 9-9 9H0l9-9zM13 1h8l9 9-9 9h-8l9-9z"/></svg></button>
        ${d.star[n] & 8 ? `<button class="read-again postcard" data-q="letter" data-n="${n}">${icon("star")}${postcard}</button>` : ""}${d.seen["t" + n] ? `<button class="read-again" data-q="talk" data-n="${n}">${icon("chat")}${W.replay}</button>` : ""}</div>
        <div class="atlas-input">${controls()}</div>
      </div>`;
    for (const btn of ui.querySelectorAll("[data-q=select]")) btn.setAttribute("aria-pressed", +btn.dataset.n === n);
  }
  function map() {
    state = null;
    const d = save();
    ui.className = "q-atlas";
    ui.innerHTML =
      K.modes("quest") +
      `<div class="atlas-scene"></div>
      <div class="atlas-dock">
        <div class="atlas-top"><b>${W.title}</b><span>${icon("check")} ${total(d)}/8</span><span>${icon("star")} ${count(d)}/8</span><span>${icon("kokeshi")} ${stages.filter((s) => d.star[s.no] & 2).length}/8</span></div>
        <div class="atlas-track">${stages.map((s, n) => `<button data-q="select" data-n="${n}" aria-label="${s.name}" style="background-image:url('${picture(n)}')"><b>${num(n)}</b><span>${names[n]}</span><i>${[1, 8, 2, 4].map((bit, j) => (d.star[n] & bit ? icon(["check", "star", "kokeshi", "heart"][j]) : "")).join("")}</i></button>`).join("")}</div>
        <div class="atlas-base"><div class="q-life" role="group" aria-label="${W.life}">${[0, 5, 3].map((x) => `<button data-q="life" data-n="${x}" aria-pressed="${(memory.dash.life ?? 5) === x}">${x ? W["life" + x] : L("無制限", "Unlimited", "無限")}</button>`).join("")}</div>
        ${hasPhotos() ? `<button data-q="photos">${icon("album")}${L("写真", "Photos", "照片")}</button>` : ""}<button data-wear="open">${icon("gift")}${T("着がえ")}</button><button data-q="page" data-n="1">${W.classic} ›</button></div>
      </div>`;
    const next = stages.findIndex((s) => !done(d, s.no));
    select(selected ?? (next < 0 ? 7 : next));
  }
  function setup(s, arena, retry) {
    if (s.classic) {
      state = null;
      return;
    }
    const n = s.no,
      a = routes[n],
      r = K.r;
    selected = n;
    const old = retry && state?.n === n ? state : null;
    const m = (state = {
      n,
      a,
      arena,
      items: [],
      light: 0,
      score: old?.score || 0,
      earned: old?.earned || false,
      used: old?.used || new Set(),
      sparks: [],
      tip: 0,
    });
    const end = arena - 470,
      start = 900;
    // Pick stable sections of the actual generated course, never in a warp or over a pit.
    const blocked = K.C.ob.filter((o) =>
      [
        "portal",
        "leap",
        "rocket",
        "cannon",
        "door",
        "bar",
        "beam",
        "lip",
        "rock1",
        "log",
        "spring",
        "mochi",
        "talk",
        "pal",
        "keg",
        "mtrap",
        "mwall",
        "mtwin",
        "last",
        "ringgo",
      ].includes(o.t),
    );
    function place(x, h) {
      for (let j = 0; j < 22; j++) {
        const p = x + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 54;
        if (
          p < 1480 ||
          p > end ||
          Math.abs(K.slope(p)) > 0.47 ||
          [-110, 0, 110].some((d) => K.isHole(p + d)) ||
          blocked.some((o) => Math.abs(o.x - p) < 370) ||
          m.items.some((o) => Math.abs(o.x - p) < 490)
        )
          continue;
        const key = m.items.length;
        m.items.push({ x: p, y: ground(p) - h, key, used: m.used.has(key) || p < r.x - 80 });
        break;
      }
    }
    if ([0, 1, 6].includes(n)) {
      const first = start + 970;
      const qty = 7; // 3つでいいので、取りのがしても大丈夫な数を置く
      for (let i = 0; i < qty; i++) {
        const x = first + ((end - first) * i) / qty;
        place(x, n === 1 ? 76 : n === 6 ? (i % 2 ? 150 : 200) : i % 3 === 1 ? 185 : 142);
      }
    }
    // 大もちの上の月の石（高くはねると、とどく）
    for (const o of K.C.ob) o.gems?.forEach(([x, y], i) => m.items.push({ x, y, high: 1, key: 20 + i, used: m.used.has(20 + i) || x < r.x - 80 }));
    const panel = $("trailTask");
    panel.hidden = false;
    panel.style.setProperty("--tone", a.color);
    panel.innerHTML = `<div><strong>0${n + 1}</strong><b></b><em></em></div><i></i>`;
    $("trailHint").hidden = true;
    $("trailHint").textContent = a.rule;
    $("trailHint").style.setProperty("--tone", a.color);
  }
  function reward(x, y, key) {
    const m = state;
    if (!m || m.used.has(key)) return;
    m.used.add(key);
    m.score++;
    m.got = m.tip;
    const { a, n } = m;
    K.burst(x, y, a.color, 18);
    K.chain();
    K.gain(350, null);
    K.snd.play("token", Math.min(8, m.score));
    if (m.score <= a.goal) K.pop(a.label + " " + m.score + "/" + a.goal, x, y - 54, 1);
    if (n === 1) {
      m.light = 4.5;
      K.burst(x, y - 10, "#ffe175", 20);
    }
    if (n === 0) {
      K.r.mag = Math.max(K.r.mag, 2.2);
      K.r.jumps = Math.min(1, K.r.jumps);
      K.r.twist = 0.46;
    }
    if (n === 7) fireworks(m, x, y - 160);
    if (m.score >= a.goal && !m.earned) complete(m);
  }
  function complete(m) {
    m.earned = true;
    K.r.shield = 1;
    K.r.mag = Math.max(6, K.r.mag);
    K.snd.play("item");
    K.call(m.a.cheer, L("まもり＋じしゃく", "Shield + Magnet", "護盾＋磁鐵"), "gold");
    fireworks(m, K.r.x + 180, K.r.y - 190);
  }
  function fireworks(m, x, y) {
    for (let j = 0; j < 3; j++) m.sparks.push({ x: x + j * 120, y: y - (j % 2) * 100, t: -j * 0.17, color: [m.a.color, "#ff7299", "#78ffff"][j] });
  }
  // 「8」のメダルを取った（3〜6面の目標）
  function medal() {
    const m = state;
    if (!m || m.a.label !== MEDAL.text[0] || m.earned) return;
    m.score++;
    m.got = m.tip;
    if (m.score >= m.a.goal) complete(m);
  }
  function tick(dt, shots, boss, won) {
    const m = state;
    if (!m) return;
    const { r } = K;
    const { n } = m;
    m.light = Math.max(0, m.light - dt);
    m.tip += dt;
    if (n === 7) {
      const pad = K.near.find((o) => o.ramp && !o.hit && !o.used && o.x > r.x && o.x - r.x < r.v * 0.45);
      if (pad && !pad.cued && r.on) {
        pad.cued = true;
        K.ts = 0.57;
        K.snd.play("star", 4);
      }
    }
    for (const f of m.sparks) f.t += dt;
    m.sparks = m.sparks.filter((f) => f.t < 1);
    if (n === 7 && r.x > K.C.zones[1].x && m.score && m.tip > (m.lastBloom || 0)) {
      m.lastBloom = m.tip + 1.65;
      fireworks(m, r.x + 310, r.y - 215);
    }
    if (boss || won || r.x >= m.arena) return;
    for (const o of m.items) {
      if (o.used || o.x < r.x - 155 || o.x > r.x + 1000) continue;
      const dx = Math.abs(r.x - o.x),
        dy = Math.abs(r.y - 44 - o.y);
      const ok =
        n === 1
          ? shots.some((s) => !s.dead && Math.hypot(s.x - o.x, s.y - o.y) < s.r + 55)
          : o.high
            ? dx < 80 && r.y - 62 < o.y + 74
            : n === 6
              ? dx < 75 && dy < 94
              : dx < 62 && dy < 78 && !r.on;
      if (ok) {
        o.used = true;
        reward(o.x, o.y, o.key);
      }
    }
  }
  function hud(boss, trip, won) {
    const m = state;
    if (!m) return;
    const { n, a } = m,
      panel = $("trailTask");
    panel.hidden = !!trip || won || (boss ? !stages[n].classic : m.tip - (m.got ?? -9) > 2.6); // いつもは出さない。1つ取ったときだけ、少しの間。 // ボスの間は、手じゅん（#qStep）を出す
    $("trailHint").hidden = true; // 説明は地図に書いてあるので、すべっている間は出さない
    if (panel.hidden) return;
    const line = boss
      ? boss.at
        ? boss.d.cue
        : boss.guard > 0 && !K.r.fly
          ? L("光る「ひび」に、雪玉！　高い所は、跳んで投げる", "Snowball the glowing crack! Jump for the high ones", "用雪球打發光的裂縫！高的要跳起來丟")
          : boss.d.tip.replace(/\n/g, " ")
      : a.label;
    const key = line + m.score + m.earned;
    panel.classList.toggle("window-open", !!boss?.at);
    if (m.last !== key) {
      m.last = key;
      panel.classList.toggle("trail-duel", !!boss);
      panel.classList.toggle("won", m.earned && !boss);
      panel.querySelector("b").textContent = line;
      panel.querySelector("em").textContent = boss ? "" : (m.earned ? "★ " : "") + Math.min(m.score, a.goal) + "/" + a.goal;
    }
    panel.querySelector("i").style.transform = "scaleX(" + (boss ? 1 : clamp((K.r.x - 900) / (m.arena - 900), 0, 1)) + ")";
  }
  function finish(goal) {
    const m = state;
    if (!m) return "";
    const d = save(),
      { n, a } = m;
    if (goal) {
      d.record ??= {};
      d.record[n] = Math.max(m.score, d.record[n] || 0);
      if (m.earned) d.star[n] = (d.star[n] || 0) | 8;
      persist();
    }
    return `<div class="stage-result" style="--tone:${a.color};background-image:linear-gradient(95deg,#081d47ee,transparent),url('${picture(n)}')"><b>STAGE ${num(n)}</b> ${stages[n].name}<div>${icon("star")}${a.label}　${m.score} / ${a.goal}　${m.earned ? "★" : ""}</div></div>${goal && m.earned ? `<button class="view-card" data-q="letter" data-n="${n}">${icon("album")}${postcard} ›</button>` : ""}<p class="result-tip">${goal && m.earned ? "" : !goal && K.r.x >= m.arena && stages[n].boss ? bosses[stages[n].boss].tip : a.rule}</p>`;
  }
  function draw() {
    const m = state;
    if (!m) return;
    const { r, clock: t } = K,
      { a, n } = m;
    g.save();
    const path = (pts, fill, stroke, width = 3) => {
      g.beginPath();
      for (const [x, y] of pts) g.lineTo(x, y);
      g.closePath();
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.lineWidth = width;
        g.strokeStyle = stroke;
        g.stroke();
      }
    };
    function oval(x, y, w, h, fill, stroke, width = 3) {
      g.beginPath();
      g.ellipse(x, y, w, h, 0, 0, 7);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.lineWidth = width;
        g.strokeStyle = stroke;
        g.stroke();
      }
    }
    g.lineJoin = "round";
    for (const o of m.items) {
      if (o.x < r.x - 285 || o.x > r.x + K.size.VW * 1.35) continue;
      if (o.used && n === 1 && m.used.has(o.key)) {
        K.glow(o.x, o.y, 120, "255,210,92", 0.98);
        if (K.IMG.qToro) toro(2, o.x, o.y);
        else oval(o.x, o.y, 24, 32, "#fffcb1", "#ffaa30", 5);
      }
      if (o.used) continue;
      const y = o.y + Math.sin(t * 3 + o.key) * 5;
      g.save();
      g.translate(o.x, y);
      const halo = g.createRadialGradient(0, 0, 2, 0, 0, 76);
      halo.addColorStop(0, a.color + "b8");
      halo.addColorStop(1, a.color + "00");
      oval(0, 0, 76, 76, halo);
      if (n === 0) {
        if (o.x > r.x && o.x - r.x < r.v * 0.65 && r.on) {
          const x = r.x - o.x + 20,
            y = r.y - o.y - 16;
          for (let j = 1; j < 6; j++) {
            const u = j / 6;
            oval(x * (1 - u), y * (1 - u) - Math.sin(u * Math.PI) * 24, 4, 4, "#ffffaa", "#9b5e0a", 1.5);
          }
        }
        oval(0, 0, 36, 61, null, "#a44806", 15);
        oval(0, 0, 36, 61, null, "#ffcd12", 10);
        oval(0, 0, 35, 59, null, "#fff9c8", 3);
        for (let j = 0; j < 3; j++) {
          const u = j * 2.094 + t * 2,
            x = 36 * Math.cos(u),
            v = 60 * Math.sin(u);
          path(
            [
              [x, v - 13],
              [x + 4, v - 3],
              [x + 11, v],
              [x + 3, v + 3],
              [x, v + 12],
              [x - 4, v + 2],
              [x - 11, v],
              [x - 4, v - 4],
            ],
            "#fff",
          );
        }
      } else if (n === 1 && K.IMG.qToro) toro(0, 0, 0);
      else if (n === 1) {
        g.rotate(0.08 * Math.sin(t * 4));
        g.fillStyle = "#40374e";
        g.fillRect(-3, 0, 6, 80);
        oval(0, 0, 29, 37, "#fd643b", "#6c2723", 4);
        for (let j = -3; j <= 3; j++) oval(0, j * 9, 27 - Math.abs(j) * 2.2, 6, "#ffae3b", "#e64b23", 1.4);
        for (let d of [-1, 1]) {
          g.fillStyle = "#2b2550";
          g.fillRect(-19, d * 35 - 4, 38, 8);
        }
        oval(0, 0, 16, 16, "#a6252c", "#fffae5", 3);
        oval(0, 0, 6, 6, "white");
      } else if (n === 6) {
        g.rotate(Math.sin(t * 3) * 0.2);
        path(
          [
            [-28, -10],
            [-12, -32],
            [14, -32],
            [28, -10],
            [0, 34],
          ],
          "#ffda48",
          "#6e3f93",
          4,
        );
        path(
          [
            [-27, -10],
            [0, -10],
            [0, 32],
          ],
          "#ff8332",
        );
        path(
          [
            [-12, -30],
            [0, -10],
            [14, -30],
          ],
          "white",
        );
      }
      g.restore();
    }
    for (const f of m.sparks)
      if (f.t > 0 && !calm) {
        g.globalAlpha = 1 - f.t;
        for (let j = 0; j < 20; j++) {
          const u = j * 0.314,
            w = 125 * (1 - (1 - f.t) ** 3);
          oval(f.x + Math.cos(u) * w, f.y + Math.sin(u) * w + 50 * f.t * f.t, 4, 5, f.color);
        }
      }
    g.restore();
  }
  function weather() {
    if (!state || calm || K.soft()) return;
    const { n, a } = state,
      { VW: w, VH: h } = K.size,
      t = K.clock;
    g.save();
    const count = n === 0 ? 14 : 33;
    for (let j = 0; j < count; j++) {
      const x = ((((j * 0.61803 + 10 - (K.r.x * 0.000035 + t * 0.022) * (1 + (j % 3) * 0.6)) % 1) + 1) % 1) * w;
      const y = ((((1 + j * 0.754 + (n === 0 ? 1 : -1) * t * 0.035) % 1) + 1) % 1) * h * 0.82;
      g.globalAlpha = 0.32 + 0.28 * Math.sin(j + t * 3);
      g.fillStyle = n === 0 ? "#fff" : a.color;
      if (n === 4) g.fillRect(x, y, 14 + (j % 5) * 3, 2.5);
      else if (n === 6) {
        g.fillRect(x, y, 16, -2);
        g.fillRect(x + 7, y - 8, 2, 14);
      } else {
        g.beginPath();
        g.ellipse(x, y, 2 + (j % 3), n === 1 ? 3 : 6, j + t, 0, 7);
        g.fill();
      }
    }
    g.restore();
  }

  return {
    map,
    select,
    surface,
    letter,
    picture,
    setup,
    tick,
    hud,
    finish,
    medal,
    draw,
    weather,
    ramp(o) {
      if (state?.n === 7 && o.hit) reward(o.x, o.y - 80, "r" + o.x);
    },
    // 雲海のクジラの、潮ふきの先の輪
    sky(x, y) {
      if (state?.n === 0) reward(x, y, "sky");
    },
    get lit() {
      return state?.n === 1 && (state.earned || state.light > 0);
    },
    // 置いた数（自動プレイ用）
    get placed() {
      return state ? state.items.length : 0;
    },
    get targets() {
      return state?.n === 1 ? state.items : [];
    },
    clear() {
      state = null;
      $("trailTask").hidden = $("trailHint").hidden = true;
    },
  };
}
