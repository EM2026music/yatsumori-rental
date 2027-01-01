/* Eight Forest – main campaign. Classic courses run without the extra mechanics. */
"use strict";
function makeAdventure(K, stages, bosses, save, W) {
  const { g, ui, ground, clamp } = K;
  const artPath = (name) => BASE + "quest/" + name + ".webp";
  // Stage rules use the same fixed physics tick as the rider.
  const routes = [
    [
      "alpine",
      "king",
      "#ffe343",
      3,
      L("空の輪", "Sky rings", "空中光環"),
      L("ジャンプで金の輪を3つくぐろう", "Jump through 3 golden rings", "跳過3個金色光環"),
      L("離陸成功！", "Liftoff!", "起飛！"),
    ],
    [
      "firefly",
      "yuki",
      "#ffbf55",
      3,
      L("灯籠", "Lanterns", "燈籠"),
      L("雪玉で灯籠を3つ灯して、闇を晴らそう", "Shoot 3 lanterns to lift the darkness", "用雪球點亮3盞燈，驅散黑暗"),
      L("灯りが戻った！", "Lights on!", "燈亮了！"),
    ],
    [
      "castle",
      "count",
      "#7ef6ff",
      2,
      L("封印", "Seals", "封印"),
      L("青く光る床に2回着地して、氷の封印を割ろう", "Land on 2 blue seals to break the ice", "跳到藍色地板上，擊破2道封印"),
      L("封印解除！", "Unsealed!", "封印解除！"),
    ],
    [
      "ghost",
      "foe2",
      "#a1ffb1",
      3,
      L("迷子", "Lost souls", "迷途小鬼"),
      L("迷子を3匹連れて逃げよう。ぶつかると1匹逃げるよ", "Keep 3 spirits safe. Each hit scares one away", "帶3隻小鬼逃跑，受傷會嚇跑1隻"),
      L("もう、こわくない。", "Safe together!", "不怕了！"),
    ],
    [
      "circuit",
      "ai",
      "#60fff5",
      3,
      L("通電", "Power", "通電"),
      L("レールを滑って3回放電！ ドローンを止めよう", "Grind rails for 3 electric pulses to zap drones", "滑上軌道放電3次，擊落無人機"),
      L("接続完了！", "Online!", "連線完成！"),
    ],
    [
      "edo",
      "thunder",
      "#ffae56",
      3,
      L("太鼓", "Drums", "太鼓"),
      L("太鼓に重ねてジャンプ！ 3回鳴らして雷を呼ぼう", "Jump in time with 3 drums to call lightning", "配合太鼓跳3次，召喚雷電"),
      L("雷鳴一閃！", "Thunderclap!", "雷鳴！"),
    ],
    [
      "space",
      "moon",
      "#ffee95",
      3,
      L("月の石", "Moon gems", "月石"),
      L("空中で雪玉を撃ってもうひと浮き！ 月の石を3つ取ろう", "Fire in midair to float higher. Grab 3 moon gems", "空中發射雪球飛更高，收集3顆月石"),
      L("月まで届いた！", "Moonshot!", "飛到月亮！"),
    ],
    [
      "festival",
      "cutin",
      "#ffb5df",
      2,
      L("花火", "Fireworks", "煙火"),
      L("光るジャンプ台の先で2回跳んで、花火を上げよう", "Jump near the edge of 2 glowing ramps for fireworks", "在發光跳台前端起跳2次，放煙火"),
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
  // Each star unlocks a small scene in Yatsumorin's own words.
  const notes = [
    L(
      "きみ、輪っかの向こうで笑ってたでしょ。……見てたら、わたしの方が転んだ。",
      "You were smiling on the other side of that ring. …I was watching you, so I fell.",
      "你在圈圈那邊笑了吧。……我看著你，結果換我摔倒了。",
    ),
    L(
      "最後の灯籠、消さないでおいたよ。あの子が、ひとりで帰れるように。",
      "I left the last lantern lit. So she could find her way home alone.",
      "最後一盞燈，我留著沒熄。這樣她一個人也找得到回家的路。",
    ),
    L(
      "割れた氷、ひとつポケットに入れた。お城の形だったの。……今は、ポケットが冷たい。",
      "I pocketed a chip of ice shaped like the castle. …Now my pocket’s cold.",
      "我把一塊像城堡的冰放進口袋。……現在口袋好冰。",
    ),
    L(
      "数えてみて。ひい、ふう、みい。……ねえ、うしろに、もう一匹いない？",
      "Count them. One, two, three. …Wait. Is there one more behind you?",
      "數數看。一、二、三。……等等，你背後是不是還有一隻？",
    ),
    L(
      "あの子に「おやすみ」って送ったら、街の窓が、端からひとつずつ消えてった。",
      "I texted it goodnight. One by one, the lights went out across the city.",
      "我傳了晚安給它。整座城市的燈，就這樣一盞一盞熄了。",
    ),
    L(
      "太鼓をふたつ鳴らしたら、遠くでふたつ返ってきた。今度は、くしゃみじゃなかったよ。",
      "I played two beats. Two came back from far away. This time it wasn’t a sneeze.",
      "敲了兩下鼓，遠處也響了兩聲。這次不是噴嚏喔。",
    ),
    L(
      "月の石、おみやげにしようかと思ったけど。……足あとだけ、ふたり分、置いてきた。",
      "I thought about taking a moon rock. …Instead, we left two sets of footprints.",
      "本來想帶塊月石回去。……最後，只留下了我倆的腳印。",
    ),
    L(
      "花火、終わったのに、きみ、まだ空見てたね。……わたしも。……来年も、同じとこで見よ。",
      "The fireworks were over, but you were still looking up. …So was I. …Same spot next year?",
      "煙火都結束了，你還看著天空呢。……我也是。……明年也在老地方看吧。",
    ),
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
        <button data-wear="open">${icon("gift")}${T("着がえ")}</button><button data-q="page" data-n="1">${W.classic} ›</button></div>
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
      hits: K.st.hits,
      wasGround: !!r.on,
      items: [],
      pulse: 0,
      light: 0,
      air: false,
      score: old?.score || 0,
      earned: old?.earned || false,
      grind: 0,
      used: old?.used || new Set(),
      sparks: [],
      shadow: [],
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
    if ([0, 1, 2, 3, 5, 6].includes(n)) {
      const first = start + 970;
      const qty = [5, 5, 5, 6, 0, 5, 5][n];
      for (let i = 0; i < qty; i++) {
        const x = first + ((end - first) * i) / qty;
        place(x, [i % 3 === 1 ? 185 : 142, 76, 0, i % 2 ? 132 : 56, 0, 0, i % 2 ? 245 : 295][n]);
      }
    }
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
    m.pulse = 0.55;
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
    if (n === 6) {
      m.air = false;
      K.r.jumps = 1;
    }
    if (n === 7) fireworks(m, x, y - 160);
    if (m.score >= a.goal && !m.earned && n !== 3) complete(m);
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
  function jump() {
    const m = state,
      r = K.r;
    if (!m || m.n !== 5 || r.x >= m.arena || (!r.on && r.jumps >= 2)) return;
    const o = m.items.find((i) => !i.used && Math.abs(i.x - r.x) < 115);
    if (!o) return;
    o.used = true;
    reward(o.x, o.y - 60, o.key);
    m.thunder = o.x;
    K.snd.play("bolt");
    K.r.inv = Math.max(K.r.inv, 1.6);
  }
  function jet() {
    const m = state,
      r = K.r;
    if (!m || m.n !== 6 || r.on || m.air || r.x >= m.arena || r.dive) return;
    r.vy = Math.min(-455, r.vy - 155);
    m.air = true;
    K.burst(r.x, r.y, m.a.color, 14);
    K.snd.play("wind");
  }
  function tick(dt, shots, foes, kill, boss, won) {
    const m = state;
    if (!m) return;
    const { r } = K,
      { n, a } = m;
    m.pulse = Math.max(0, m.pulse - dt);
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
    if (r.on) m.air = false;
    if (n === 3) {
      m.shadow.unshift({ x: r.x, y: r.y });
      if (m.shadow.length > 102) m.shadow.pop();
      if (!boss && K.st.hits > m.hits && m.score > 0 && !m.earned) {
        m.score--;
        K.pop("−1", r.x, r.y - 140);
        K.burst(r.x, r.y - 50, a.color, 9);
      }
      m.hits = K.st.hits;
      if ((boss || r.x > m.arena - 350) && m.score >= a.goal && !m.earned) complete(m);
    }
    if (boss || won || r.x >= m.arena) return;
    const land = r.on && !m.wasGround;
    m.wasGround = !!r.on;
    let zap = false;
    if (n === 4 && r.on === "r" && !r.rail.deck) {
      m.grind += dt;
      if (m.grind >= 0.38) {
        m.grind -= 0.38;
        const key = "rail" + Math.floor(r.x / 120);
        if (!m.used.has(key)) {
          reward(r.x, r.y - 60, key);
          zap = true;
        }
      }
    }
    if (n === 5 && m.thunder != null) {
      zap = true;
      m.thunder = null;
    }
    if (zap) {
      m.zap = { x: r.x, y: r.y - 55, ends: [] };
      for (const o of foes)
        if (!o.dead && o.x > r.x - 80 && o.x < r.x + 790) {
          m.zap.ends.push([o.x, ground(o.x) - (o.h0 || 0) - 60]);
          kill(o, "pulse");
        }
      if (!m.zap.ends.length) m.zap.ends.push([r.x + 210, r.y - 380]);
      K.snd.play("bolt");
    }
    for (const o of m.items) {
      if (o.used || o.x < r.x - 155 || o.x > r.x + 1000) continue;
      const dx = Math.abs(r.x - o.x),
        dy = Math.abs(r.y - 44 - o.y);
      const ok =
        n === 0
          ? dx < 62 && dy < 78 && !r.on
          : n === 1
            ? shots.some((s) => !s.dead && Math.hypot(s.x - o.x, s.y - o.y) < s.r + 55)
            : n === 2
              ? land && dx < 122 && Math.abs(r.y - o.y) < 75
              : n === 3
                ? dx < 60 && dy < 67
                : n === 6
                  ? dx < 75 && dy < 94
                  : false;
      if (ok) {
        o.used = true;
        reward(o.x, o.y - (n === 2 ? 48 : 0), o.key);
        if (n === 2) {
          K.snd.play("smash");
          K.puff(o.x, o.y, 22, 220);
          r.inv = Math.max(r.inv, 1.2);
        }
      }
    }
  }
  function hud(boss, trip, won) {
    const m = state;
    if (!m) return;
    const { n, a } = m,
      panel = $("trailTask");
    panel.hidden = !!trip || won || (boss ? !stages[n].classic : m.tip - (m.got ?? -9) > 2.6); // いつもは出さない。1つ取ったときだけ、少しの間。 // ボスの間は、手じゅん（#qStep）を出す
    $("trailHint").hidden = !!trip || SnowQuest.now.plays.away || won || !!boss || m.tip > 4 || K.r.x > 3200; // 説明は、ステージの始まりだけ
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
    function ghost(x, y, k, pose = 0) {
      const im = K.IMG.qLost;
      if (im) return g.drawImage(im, pose * 190, 0, 190, 190, x - 62 * k, y - 68 * k, 124 * k, 124 * k);
      g.save();
      g.translate(x, y);
      g.scale(k, k);
      g.beginPath();
      g.moveTo(-24, 16);
      g.lineTo(-24, -5);
      g.arc(0, -5, 24, Math.PI, Math.PI * 2);
      g.lineTo(24, 24);
      g.quadraticCurveTo(13, 12, 6, 24);
      g.quadraticCurveTo(-3, 14, -10, 24);
      g.closePath();
      g.fillStyle = "#c6ffed";
      g.fill();
      g.strokeStyle = "#175668";
      g.lineWidth = 3;
      g.stroke();
      for (let d of [-1, 1]) {
        oval(d * 9, -5, 3, 6, "#103058");
        oval(d * 15, 4, 5, 2, "#ff98aa");
      }
      path(
        [
          [-12, -24],
          [-19, -36],
          [-5, -31],
          [3, -40],
          [10, -29],
          [20, -33],
          [13, -23],
        ],
        "#ffe454",
        "#61465a",
      );
      g.restore();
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
      const y = o.y + ([2, 5].includes(n) ? 0 : Math.sin(t * 3 + o.key) * 5);
      g.save();
      g.translate(o.x, y);
      const z = n === 5 && Math.abs(o.x - r.x) < 115;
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
      } else if (n === 2) {
        g.rotate(Math.atan(K.slope(o.x)));
        path(
          [
            [-118, 0],
            [-94, -9],
            [94, -9],
            [118, 0],
            [95, 11],
            [-95, 11],
          ],
          "#46edff",
          "#142778",
          4,
        );
        for (const x of [-70, 0, 70])
          path(
            [
              [x - 18, -38],
              [x, -24],
              [x + 18, -38],
              [x, -10],
            ],
            "white",
            "#0056ae",
          );
      } else if (n === 3) ghost(0, 0, 1.13);
      else if (n === 5) {
        g.rotate(Math.atan(K.slope(o.x)));
        g.fillStyle = z ? "#fff462" : "#cc321e";
        g.strokeStyle = "#502038";
        g.lineWidth = 4;
        g.beginPath();
        g.roundRect(-58, -34, 116, 38, 8);
        g.fill();
        g.stroke();
        for (let j = -4; j <= 4; j++) oval(j * 12, -17, 3, 3, "#ffeda3");
        oval(0, -35, 59, 12, z ? "#fff568" : "#fff5cf", "#502038", 5);
        path(
          [
            [-20, -54],
            [0, -78],
            [20, -54],
            [0, -63],
          ],
          z ? "#ffff41" : "white",
          "#dc3923",
          4,
        );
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
    if (n === 3 && !m.earned)
      for (let i = 0; i < Math.min(m.score, 4); i++) {
        const h = m.shadow[24 * (i + 1)];
        if (h) ghost(h.x - 16, h.y - 95 + Math.sin(t * 5 + i) * 9, 0.75, K.r.inv > 0 && K.st.hits ? 2 : [1, 3, 5, 4][i]);
      }
    if (m.zap && m.pulse > 0.24) {
      const { x, y, ends } = m.zap;
      for (const [ex, ey] of ends) {
        g.beginPath();
        g.moveTo(x, y);
        for (let j = 1; j <= 12; j++) g.lineTo(x + ((ex - x) * j) / 12, y + ((ey - y) * j) / 12 + (j % 2 ? -13 : 13));
        g.lineWidth = 11;
        g.strokeStyle = n === 4 ? "#1ceeff" : "#ff963b";
        g.stroke();
        g.lineWidth = 4;
        g.strokeStyle = "#fff";
        g.stroke();
      }
    }
    if (n === 4 && r.on === "r" && !r.rail.deck) {
      g.strokeStyle = "#35faff";
      g.lineWidth = 7;
      g.beginPath();
      g.arc(r.x, r.y - 55, 66, -1.57, -1.57 + (6.28 * m.grind) / 0.38);
      g.stroke();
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
    jump,
    jet,
    draw,
    weather,
    ramp(o) {
      if (state?.n === 7 && o.hit >= 2) reward(o.x, o.y - 80, "r" + o.x);
    },
    // 雲海のクジラの、潮ふきの先の輪
    sky(x, y) {
      if (state?.n === 0) reward(x, y, "sky");
    },
    get lit() {
      return state?.n === 1 && (state.earned || state.light > 0);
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
