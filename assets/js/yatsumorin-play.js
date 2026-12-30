/* ============================================================
   物語の中の小さなゲーム（pages/yatsumorin-game.html）
   ------------------------------------------------------------
   search＝光る所をさがす　hat＝帽子の雪をはらう　goggles＝くもりをとる
   janken＝じゃんけん　lantern＝暗い部屋でランタンをさがす　line＝雪に線を引く
   still＝8つ数えるあいだ、さわらない　ashiyu＝足湯に足を入れる　kokeshi＝こけしに顔をかく
   ・どれも PLAY.名前 = (then, 場面) => { … then(); } の形。終わったら then() で物語にもどる。
   ・画面は #play に作る。片づけは yatsumorin-game.js の clearPlay()。
   ============================================================ */
"use strict";
(() => {
  Object.assign(TX, {
    "光っている所を、押してみて。": ["Tap the spots that shine.", "按按看發亮的地方。"],
    "あと @つ": ["@ left", "還有@個"],
    光っている所: ["Shining spot", "發亮的地方"],
    ぽんぽん: ["Pat, pat", "拍拍"],
    帽子の雪をはらう: ["Brush the snow off the hat", "撥掉帽子上的雪"],
    グー: ["Rock", "石頭"],
    チョキ: ["Scissors", "剪刀"],
    パー: ["Paper", "布"],
    きみ: ["You", "你"],
    "じゃん、けん……": ["Rock, paper, scissors…", "剪刀、石頭……"],
    "ぽん！": ["Shoot!", "布！"],
    "あいこで……": ["A tie! One more time…", "平手！再來一次……"],
    あなたの勝ち: ["You win", "你贏了"],
    あなたの負け: ["You lose", "你輸了"],
    あいこ: ["Tie", "平手"],
    "光を動かして、ランタンを押してね。": ["Move the light, then tap the lantern.", "移動光線，找到提燈後按下去。"],
    手さぐりでさがす: ["Feel around for it", "用手摸索看看"],
    ランタン: ["Lantern", "提燈"],
    "上から下まで、指ですべろう": ["Slide your finger from top to bottom", "用手指從上滑到下"],
    おまかせで引く: ["Draw it for me", "自動畫線"],
    スタート: ["START", "起點"],
    "……しーっ。": ["…Shh.", "……噓。"],
    "動かないで、ってば。\nもう一回、最初から。": ["I said don't move.\nFrom the top, one more time.", "就說不要動了。\n再從頭數一次。"],
    "……もう。じゃあ、いっしょに数えよ。": ["…Geez. Let's count together, then.", "……真是的。那我們一起數吧。"],
    "長く押して、そーっと足を入れる": ["Hold to ease your feet in", "長按，慢慢把腳放進去"],
    "あつっ！\nそーっと、だってば。": ["Hot!\nSlowly, I said.", "好燙！\n就說要慢慢來了。"],
    "……もうちょっと。": ["…A little more.", "……再一點點。"],
    め: ["Eyes", "眼睛"],
    くち: ["Mouth", "嘴巴"],
    いろ: ["Color", "顏色"],
    にっこり: ["Smiling", "微笑"],
    じと目: ["Deadpan", "半瞇眼"],
    まんまる: ["Round", "圓滾滾"],
    にこ: ["Smile", "上揚"],
    への字: ["Pout", "嘟嘴"],
    あーん: ["Open", "張開"],
    赤: ["Red", "紅"],
    緑: ["Green", "綠"],
    青: ["Blue", "藍"],
    "すきな顔に、してあげて。": ["Give it any face you like.", "幫它畫上喜歡的臉吧。"],
    "できた！": ["Done!", "完成！"],
  });
  // ── 小物の絵（SVG）。線は紺、面は2〜3色 ──
  const INK = "#0b2352";
  const ITEMS = {
    // なくした「8」のキーホルダー
    eight: `<svg viewBox="0 0 160 260"><defs><linearGradient id="i8" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6ffb8"/><stop offset=".42" stop-color="#cefb42"/><stop offset="1" stop-color="#7fae17"/></linearGradient></defs>
<circle cx="80" cy="34" r="25" fill="none" stroke="${INK}" stroke-width="13"/><circle cx="80" cy="34" r="25" fill="none" stroke="#dfe9f5" stroke-width="6"/>
<rect x="72" y="56" width="16" height="26" rx="8" fill="#dfe9f5" stroke="${INK}" stroke-width="5"/>
<g fill="none"><path d="M80 82a33 33 0 1 0 .1 0ZM80 148a43 43 0 1 0 .1 0Z" stroke="${INK}" stroke-width="35"/><path d="M80 82a33 33 0 1 0 .1 0ZM80 148a43 43 0 1 0 .1 0Z" stroke="url(#i8)" stroke-width="24"/><path d="M52 103a31 31 0 0 1 24-19M42 178a41 41 0 0 1 30-27" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".95"/></g></svg>`,
    wax: `<svg viewBox="0 0 160 160"><path d="M24 52v62c0 14 25 26 56 26s56-12 56-26V52Z" fill="#17356b" stroke="${INK}" stroke-width="6"/><path d="M24 72c12 12 32 17 56 17s44-5 56-17v32c-12 12-32 17-56 17s-44-5-56-17Z" fill="#fff"/><text x="80" y="113" text-anchor="middle" font-family="Arial" font-weight="900" font-size="27" fill="${INK}">WAX</text><ellipse cx="80" cy="50" rx="56" ry="24" fill="#cefb42" stroke="${INK}" stroke-width="6"/><ellipse cx="80" cy="47" rx="38" ry="14" fill="#9fd01f"/><path d="M36 44c6-10 20-16 36-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`,
    candy: `<svg viewBox="0 0 160 160"><path d="M48 80 14 50q-6 14 4 30-10 16-4 30ZM112 80l34-30q6 14-4 30 10 16 4 30Z" fill="#ff9db0" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="80" cy="80" r="38" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M80 45a35 35 0 0 1 30 17L80 80ZM114 76a35 35 0 0 1-10 28L80 80ZM93 113a35 35 0 0 1-30-2l17-31ZM48 95a35 35 0 0 1 2-31l30 16Z" fill="#ff6f8c"/><circle cx="80" cy="80" r="38" fill="none" stroke="${INK}" stroke-width="6"/><path d="M56 64a29 29 0 0 1 15-12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`,
    glove: `<svg viewBox="0 0 160 160"><path d="M50 112V62c0-24 14-38 34-38s34 14 34 38v50Z" fill="#1c3a78" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M52 82C34 74 26 56 34 48s22 0 24 14" fill="#1c3a78" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M62 60c0-14 8-24 20-26" fill="none" stroke="#5f86cf" stroke-width="7" stroke-linecap="round"/><rect x="42" y="106" width="84" height="32" rx="12" fill="#cefb42" stroke="${INK}" stroke-width="6"/><path d="M58 110v24m18-24v24m18-24v24m18-24v24" stroke="#8fbd1c" stroke-width="5"/></svg>`,
    // ランタン。火がつくと .on
    lantern: `<svg viewBox="0 0 180 260"><path d="M44 74C44 20 136 20 136 74" fill="none" stroke="${INK}" stroke-width="14"/><path d="M44 74C44 20 136 20 136 74" fill="none" stroke="#c9d6e6" stroke-width="6"/><path d="M58 60h64l10 26H48Z" fill="#274c8c" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M50 88h80l10 98H40Z" class="glass" fill="#7c93b8" stroke="${INK}" stroke-width="7"/><path class="fire" d="M90 176c-20 0-28-14-24-30 4-14 16-20 20-42 16 12 30 28 30 48 0 14-10 24-26 24Z" fill="#ffb52e"/><path class="fire" d="M90 174c-10 0-14-8-12-16 2-8 8-10 12-22 8 8 14 14 14 24 0 8-6 14-14 14Z" fill="#fff3b0"/><path d="M70 90 62 184m48-94 8 94" stroke="${INK}" stroke-width="4" opacity=".55"/><path d="M34 186h112l8 44c0 8-6 14-14 14H40c-8 0-14-6-14-14Z" fill="#cefb42" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M34 210h112" stroke="#93bf22" stroke-width="7"/><circle cx="90" cy="216" r="12" fill="#fff" stroke="${INK}" stroke-width="5"/></svg>`,
  };
  // じゃんけんの手（手袋）。0 グー、1 チョキ、2 パー
  const F = (d, w = 25) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 11}"/>`,
    G = (d, w = 25) => `<path d="${d}" stroke="#2450a0" stroke-width="${w}"/>`,
    Hi = (d) => `<path d="${d}" stroke="#7fa4e6" stroke-width="6"/>`;
  const hand = (n) => {
    const f = [
      ["M62 92V84", "M86 88V78", "M110 88V80", "M132 94V88"],
      ["M70 96 52 28", "M96 92 112 24"],
      ["M48 98 34 48", "M74 90 68 26", "M100 90 104 26", "M124 98 138 50"],
    ][n];
    const thumb = ["M52 128 84 120", "M56 126 92 116", "M42 134 16 106"][n],
      hi = [["M58 82q3-6 8-5M83 76q3-5 7-4M107 78q3-5 7-4"], ["M62 40 58 30M106 38 109 28"], ["M34 56 31 48M66 36V28M101 36 102 28M134 58 137 50"]][n];
    return `<svg viewBox="0 0 176 200"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${n === 2 ? F(thumb) : ""}${f.map((d) => F(d)).join("")}<path d="M44 104q0-14 14-14h70q16 0 16 16v24q0 32-30 32H76q-32 0-32-32Z" fill="#2450a0" stroke="${INK}" stroke-width="11"/>${n === 2 ? G(thumb) : ""}${f.map((d) => G(d)).join("")}<path d="M50 106q0-10 10-10h66q12 0 12 12v22q0 26-26 26H78q-28 0-28-26Z" fill="#2450a0" stroke="none"/>${n === 1 ? `<path d="M112 98v10M132 102v10" stroke="${INK}" stroke-width="34"/><path d="M112 98v10M132 102v10" stroke="#2450a0" stroke-width="23"/>` : ""}${n === 0 ? `<path d="M74 92v18M98 90v20M121 92v18" stroke="${INK}" stroke-width="5"/>` : ""}${n < 2 ? `<path d="${thumb}" stroke="${INK}" stroke-width="35"/><path d="${thumb}" stroke="#2f60b8" stroke-width="24"/>` : ""}${Hi(hi)}</g><rect x="52" y="152" width="84" height="36" rx="13" fill="#cefb42" stroke="${INK}" stroke-width="8"/><path d="M72 158v24m20-24v24m20-24v24" stroke="#8fbd1c" stroke-width="6"/></svg>`;
  };
  // ゴーグル。--fog でくもりの濃さ
  const goggles = `<svg viewBox="0 0 520 260"><defs><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd36b"/><stop offset=".32" stop-color="#ff7fa5"/><stop offset=".66" stop-color="#7b6bff"/><stop offset="1" stop-color="#28c7f0"/></linearGradient><clipPath id="gc"><path d="M96 62C150 40 370 40 424 62c26 12 30 46 26 82-4 34-24 58-62 62-40 4-62-6-84-28-16-16-28-24-44-24s-28 8-44 24c-22 22-44 32-84 28-38-4-58-28-62-62-4-36 0-70 26-82Z"/></clipPath><radialGradient id="fg"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e3eefb"/></radialGradient></defs>
<path d="M6 92h74v76H6q8-38 0-76ZM514 92h-74v76h74q-8-38 0-76Z" fill="#17356b" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M12 118h66v22H12ZM508 118h-66v22h66Z" fill="#cefb42"/>
<path d="M88 40C146 14 374 14 432 40c38 18 44 62 38 108-6 46-34 78-82 82-48 4-74-10-98-34-12-12-20-18-30-18s-18 6-30 18c-24 24-50 38-98 34-48-4-76-36-82-82-6-46 0-90 38-108Z" fill="#f7fbff" stroke="${INK}" stroke-width="9"/><path d="M96 62C150 40 370 40 424 62c26 12 30 46 26 82-4 34-24 58-62 62-40 4-62-6-84-28-16-16-28-24-44-24s-28 8-44 24c-22 22-44 32-84 28-38-4-58-28-62-62-4-36 0-70 26-82Z" fill="url(#gl)" stroke="${INK}" stroke-width="7"/>
<g clip-path="url(#gc)"><path d="M60 214 170 104l40 44 52-66 74 92 40-38 90 92Z" fill="#2b2f7e" opacity=".55"/><path d="m170 104 18 20-16-4-14 12-8-8ZM262 82l24 30-20-8-18 16-12-10ZM376 136l16 16-14-3-10 8-6-6Z" fill="#fff" opacity=".9"/><path d="M96 190 190 30h46L142 210ZM270 190 360 36h20L292 200Z" fill="#fff" opacity=".28"/>
<g class="fog"><path d="M50 30h420v190H50Z" fill="url(#fg)"/></g></g></svg>`;
  // 遠刈田のこけし：大きな頭、赤い手がら、重ね菊。v=[目,口,色]
  const kokeshi = (v = [0, 0, 0], face = true) => {
    const red = ["#d8322a", "#6fae12", "#2450a0"][v[2] || 0],
      sub = ["#2f8a4a", "#d8322a", "#d8322a"][v[2] || 0],
      e = v[0],
      m = v[1];
    const eye = (x, s) =>
      [
        `<path d="M${x - 17} 118q17-17 34 0" />`,
        `<path d="M${x - 17} 116q17-6 34 ${s * -3 + 1}" stroke-width="7"/><path d="M${x - 8} 120a8 8 0 0 0 16 0Z" fill="${INK}" stroke="none"/>`,
        `<circle cx="${x}" cy="116" r="11" fill="${INK}" stroke="none"/><circle cx="${x + 4}" cy="112" r="4" fill="#fff" stroke="none"/>`,
      ][e];
    const mouth = [
      `<path d="M118 150q12 11 24 0" stroke="#c4302b"/>`,
      `<path d="M118 156q12-10 24 0" stroke="#c4302b"/>`,
      `<ellipse cx="130" cy="153" rx="10" ry="12" fill="#c4302b" stroke="none"/><path d="M123 158q7-5 14 0-3 6-7 6t-7-6Z" fill="#ff9aa2" stroke="none"/>`,
    ][m];
    const ray = Array.from({ length: 11 }, (_, i) => {
      const a = ((i - 5) * 15.5 * Math.PI) / 180,
        s = Math.sin(a),
        c = Math.cos(a);
      return `<path d="M${130 + s * 22} ${62 - c * 20}Q${130 + s * 46 + c * 6} ${58 - c * 40} ${130 + s * 66} ${62 - c * 44}" stroke="${red}" stroke-width="${9 - Math.abs(i - 5) * 0.5}"/>`;
    }).join("");
    const kiku = (y, r) =>
      Array.from({ length: 7 }, (_, i) => {
        const a = ((i - 3) * 25 * Math.PI) / 180;
        return `<path d="M130 ${y}Q${130 + Math.sin(a - 0.12) * r * 0.7} ${y - Math.cos(a) * r * 0.62} ${130 + Math.sin(a) * r} ${y - Math.cos(a) * r * 0.72}Q${130 + Math.sin(a + 0.16) * r * 0.62} ${y - Math.cos(a) * r * 0.5} 130 ${y}" fill="${red}" stroke="none"/>`;
      }).join("");
    return `<svg viewBox="0 0 260 420"><defs><linearGradient id="kk" x1="0" x2="1"><stop offset="0" stop-color="#ffe9c4"/><stop offset=".55" stop-color="#fbd9a3"/><stop offset="1" stop-color="#dba868"/></linearGradient></defs><ellipse cx="130" cy="402" rx="76" ry="12" fill="#04132e" opacity=".28"/>
<path d="M84 186C70 240 66 330 74 396q56 12 112 0c8-66 4-156-10-210Z" fill="url(#kk)" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M80 214q50 12 100 0M77 232q53 12 106 0" fill="none" stroke="${red}" stroke-width="7"/><path d="M74 372q56 12 112 0" fill="none" stroke="${red}" stroke-width="8"/><path d="M74 384q56 12 112 0" fill="none" stroke="${sub}" stroke-width="5"/>
<g>${kiku(296, 44)}${kiku(336, 44)}${kiku(364, 34)}</g><path d="M112 306q-24-4-30-18M148 306q24-4 30-18M112 346q-24-4-28-18M148 346q24-4 28-18" fill="none" stroke="${sub}" stroke-width="7" stroke-linecap="round"/>
<ellipse cx="130" cy="108" rx="94" ry="88" fill="url(#kk)" stroke="${INK}" stroke-width="7"/><g fill="none" stroke-linecap="round">${ray}</g><path d="M96 34q34-26 68 0-10 34-34 36-24-2-34-36Z" fill="#1a1c2c"/><path d="M130 66q-12-14-12-34M130 66q12-14 12-34" stroke="#4a4f6a" stroke-width="3" fill="none"/>
<path d="M40 92q-10 40 12 68 10-12 6-34-10-10-18-34ZM220 92q10 40-12 68-10-12-6-34 10-10 18-34Z" fill="#1a1c2c"/><path d="M52 150q-6 12 4 20M208 150q6 12-4 20" stroke="${red}" stroke-width="6" fill="none" stroke-linecap="round"/>
${face ? `<g fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"><path d="M${74} 96q14-9 30-3M${156} 93q16-6 30 3" stroke-width="5"/>${eye(90, 1)}${eye(170, -1)}<path d="M130 126q-6 10 1 13" stroke-width="4"/>${mouth}</g><circle cx="72" cy="140" r="10" fill="#ff8a7a" opacity=".5"/><circle cx="188" cy="140" r="10" fill="#ff8a7a" opacity=".5"/>` : ""}</svg>`;
  };
  PLAY.doll = (v) => kokeshi(v);
  // ── 共通 ──
  const stageEl = $("play");
  const tell = (t) => {
    $("words").textContent = t;
    $("words").setAttribute("aria-label", t);
    nextBtn().hidden = true;
  };
  // 話の中で、物を見せる
  PLAY.item = (k) => {
    stageEl.innerHTML = '<div class="found show">' + ITEMS[k] + "</div>";
  };
  // 雪のつぶを散らす（画面の位置）
  function flurry(x, y, n, v, size = 9) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const f = document.createElement("i"),
        r = size * (0.4 + Math.random()),
        a = -Math.PI * (0.06 + 0.88 * Math.random()),
        d = v * (0.35 + Math.random() * 0.8);
      f.className = "bit";
      f.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + r + "px;height:" + r + "px";
      stageEl.append(f);
      f.animate(
        [
          { transform: "translate(0,0)", opacity: 1 },
          { transform: "translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d * 0.7 + "px)", opacity: 1, offset: 0.35, easing: "ease-in" },
          { transform: "translate(" + Math.cos(a) * d * 1.6 + "px," + (Math.sin(a) * d * 0.4 + d * 1.5) + "px)", opacity: 0 },
        ],
        { duration: 800 + Math.random() * 600, easing: "ease-out" },
      ).onfinish = () => f.remove();
    }
  }
  // 絵の上の決まった位置に、物をくっつける。画面の大きさが変わっても、ついていく
  function pin(els) {
    const id = run,
      put = () => {
        for (const n of els) {
          const [x, y, k] = spot(+n.dataset.x, +n.dataset.y);
          n.style.left = x + "px";
          n.style.top = y + "px";
          n.style.setProperty("--k", k);
        }
      };
    put();
    redraw = put;
    const t = setInterval(() => (id !== run || !els.some((n) => n.isConnected) ? clearInterval(t) : put()), 200);
  }
  // ── 光る所をさがす ──
  PLAY.search = (then, s) => {
    tapGame = "search";
    $("cutin").hidden = true; // さがすあいだは、台がよく見えるように
    let left = s.finds.length;
    const ask = () => {
      tapGame = "search";
      stageEl.classList.remove("busy");
      tell(T("光っている所を、押してみて。"));
      row().innerHTML = '<p class="hint">' + T("あと @つ").replace("@", "<b>" + left + "</b>") + "</p>";
    };
    stageEl.innerHTML = s.finds
      .map(
        ([x, y], i) =>
          '<button class="glint" data-i="' +
          i +
          '" data-x="' +
          x +
          '" data-y="' +
          y +
          '" style="animation-delay:-' +
          i * 0.45 +
          's" aria-label="' +
          T("光っている所") +
          " " +
          (i + 1) +
          '">' +
          icon("spark") +
          "</button>",
      )
      .join("");
    pin([...stageEl.querySelectorAll(".glint")]);
    ask();
    stageEl.onclick = (e) => {
      const b = e.target.closest(".glint");
      if (!b || tapGame !== "search") return;
      const [, , item, line] = s.finds[b.dataset.i];
      left--;
      b.remove();
      row().innerHTML = "";
      stageEl.classList.add("busy");
      stageEl.insertAdjacentHTML("beforeend", '<div class="found">' + ITEMS[item] + "</div>");
      SE.pop();
      tapGame = null;
      speak([line], () => {
        stageEl.querySelector(".found")?.remove();
        if (left) return ask();
        $("cutin").hidden = !s.cut;
        clearPlay();
        then();
      });
    };
  };
  // ── 帽子の雪をはらう。3回目で「8」が落ちてくる ──
  PLAY.hat = (then) => {
    let n = 0;
    tapGame = "hat";
    stageEl.innerHTML =
      '<div class="hatcap" data-x="1000" data-y="0"><svg viewBox="1000 0 320 210"><g fill="#fff" stroke="#bcd6f3" stroke-width="3" stroke-linejoin="round"><path class="c1" d="M1018 176Q1030 118 1078 84 1112 58 1156 62 1206 64 1240 104 1270 138 1286 176 1276 196 1262 168 1250 196 1232 158 1216 184 1196 146 1178 168 1158 142 1140 164 1122 144 1104 172 1086 152 1070 186 1052 164 1034 198 1018 176Z"/><path class="c2" d="M1102 34Q1116 2 1160 2 1210 4 1222 40 1228 64 1206 52 1192 66 1176 46 1160 62 1142 44 1124 62 1112 46 1096 54 1102 34Z"/></g></svg></div>' +
      '<button class="ring" data-x="1150" data-y="112" aria-label="' +
      T("帽子の雪をはらう") +
      '"><i></i></button>';
    const cap = stageEl.querySelector(".hatcap"),
      ring = stageEl.querySelector(".ring");
    pin([cap, ring]);
    tell(queueText());
    row().innerHTML = '<button class="big lime tapper">' + T("ぽんぽん") + " <span>●●●</span></button>";
    const b = row().firstChild;
    function queueText() {
      return typed;
    }
    const hit = () => {
      if (n >= 3 || tapGame !== "hat") return;
      n++;
      b.querySelector("span").textContent = "○".repeat(n) + "●".repeat(3 - n);
      SE.soft();
      const [x, y, k] = spot(1080 + Math.random() * 150, 70 + Math.random() * 60);
      flurry(x, y, 16, 130 * k + 40, 13 * k + 4);
      cap.dataset.n = n;
      if (!calm) cap.animate([{ rotate: "0deg" }, { rotate: "-3deg" }, { rotate: "2deg" }, { rotate: "0deg" }], { duration: 240 });
      if (n < 3) return;
      ring.remove();
      row().innerHTML = "";
      // カラン、と落ちてくる
      later(
        () => {
          const [hx, hy] = spot(1200, 176),
            [ex, ey] = spot(1010, 330),
            d = document.createElement("div");
          d.className = "drop8";
          d.innerHTML = ITEMS.eight;
          d.style.left = ex + "px";
          d.style.top = ey + "px";
          stageEl.append(d);
          SE.bell();
          if (!calm)
            d.animate(
              [
                { transform: "translate(-50%,-50%) translate(" + (hx - ex) + "px," + (hy - ey) + "px) scale(.12) rotate(-40deg)", opacity: 0 },
                {
                  transform: "translate(-50%,-50%) translate(" + (hx - ex) * 0.8 + "px," + (hy - ey) * 0.7 + "px) scale(.4) rotate(120deg)",
                  opacity: 1,
                  offset: 0.25,
                  easing: "ease-in",
                },
                { transform: "translate(-50%,-50%) translate(0,26px) scale(1.12) rotate(368deg)", offset: 0.72, easing: "ease-out" },
                { transform: "translate(-50%,-50%) rotate(360deg)" },
              ],
              { duration: 900 },
            );
          later(() => burst("gold", ex, ey, 12, 110), calm ? 0 : 620);
          later(
            () => {
              tapGame = null;
              then();
            },
            calm ? 300 : 1250,
          );
        },
        calm ? 0 : 260,
      );
    };
    b.onclick = ring.onclick = hit;
  };
  // ── ゴーグルのくもりをとる ──
  PLAY.goggles = (then) => {
    let n = 0;
    tapGame = "goggles";
    stageEl.innerHTML = '<div class="gog" role="img">' + goggles + '<i class="cloth"></i></div>';
    tell(typed);
    row().innerHTML = '<button class="big lime tapper">' + T("ぽんぽん") + " <span>●●●</span></button>";
    const b = row().firstChild,
      g = stageEl.querySelector(".gog"),
      cloth = stageEl.querySelector(".cloth"),
      at = [
        [24, 46],
        [50, 38],
        [74, 46],
      ];
    const hit = () => {
      if (n >= 3) return;
      const [x, y] = at[n++];
      b.querySelector("span").textContent = "○".repeat(n) + "●".repeat(3 - n);
      SE.soft();
      g.style.setProperty("--fog", 1 - n / 3);
      cloth.style.left = x + "%";
      cloth.style.top = y + "%";
      if (!calm)
        cloth.animate(
          [
            { transform: "translate(-50%,-50%) scale(1.25)", opacity: 0 },
            { transform: "translate(-50%,-50%) scale(.92)", opacity: 1, offset: 0.35 },
            { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.7 },
            { transform: "translate(-50%,-50%) scale(1.15)", opacity: 0 },
          ],
          { duration: 420 },
        );
      if (n === 3) {
        g.classList.add("clean");
        SE.up();
        later(() => {
          tapGame = null;
          row().innerHTML = "";
          then();
        }, 760);
      }
    };
    b.onclick = hit;
    g.onclick = hit;
  };
  // ── じゃんけん。3回つづけてあいこなら、つぎは決着がつく ──
  PLAY.janken = (then) => {
    let ties = 0;
    const names = [T("グー"), T("チョキ"), T("パー")];
    tapGame = "janken";
    const ask = (t) => {
      tell(t);
      row().classList.add("hands");
      row().innerHTML = [0, 1, 2].map((i) => '<button class="choice" data-n="' + i + '">' + hand(i) + "<span>" + names[i] + "</span></button>").join("");
      row()
        .querySelectorAll("button")
        .forEach((b) => (b.onclick = () => go(+b.dataset.n)));
    };
    const go = (me) => {
      if (!row().children.length) return;
      row().innerHTML = "";
      row().classList.remove("hands");
      let you = Math.floor(Math.random() * 3);
      if (you === me && ++ties > 3) you = (me + 1 + Math.floor(Math.random() * 2)) % 3;
      const r = (me - you + 3) % 3; // 0 あいこ、1 負け、2 勝ち
      stageEl.innerHTML =
        '<div class="duel"><div class="me">' +
        hand(0) +
        "<b>" +
        T("きみ") +
        '</b></div><div class="you">' +
        hand(0) +
        "<b>" +
        T("やつもりん") +
        "</b></div></div>";
      tell(T("じゃん、けん……"));
      SE.soft();
      later(() => SE.soft(), 300);
      later(
        () => {
          const d = stageEl.firstChild;
          d.classList.add("open");
          d.querySelector(".me svg").outerHTML = hand(me);
          d.querySelector(".you svg").outerHTML = hand(you);
          d.insertAdjacentHTML("beforeend", '<p class="r' + r + '">' + T(["あいこ", "あなたの負け", "あなたの勝ち"][r]) + "</p>");
          tell(T("ぽん！"));
          r ? SE.pop() : SE.soft();
          later(
            () => {
              if (!r) return ask(T("あいこで……"));
              vars.win = r === 2;
              clearPlay("soft");
              tapGame = null;
              then();
            },
            r ? 1300 : 900,
          );
        },
        calm ? 200 : 680,
      );
    };
    ask(T("じゃん、けん……"));
  };
  // ── 停電：スマホの光で、ランタンをさがす ──
  PLAY.lantern = (then) => {
    tapGame = "lantern";
    const id = run,
      w = $("world"),
      at = [
        [18, 27],
        [79, 22],
        [30, 45],
        [84, 44],
      ][Math.floor(Math.random() * 4)];
    stageEl.innerHTML =
      '<button class="lantern" style="left:' +
      at[0] +
      "%;top:" +
      at[1] +
      '%" aria-label="' +
      T("ランタン") +
      '">' +
      ITEMS.lantern +
      '</button><div class="torch"></div><i class="glim" style="left:' +
      at[0] +
      "%;top:" +
      at[1] +
      '%"></i>';
    stageEl.className = "under"; // 会話の紙より後ろ
    const lamp = stageEl.querySelector(".lantern"),
      torch = stageEl.querySelector(".torch");
    tell(T("光を動かして、ランタンを押してね。"));
    row().innerHTML = '<button class="choice" data-grope>' + T("手さぐりでさがす") + "</button>";
    let x = w.clientWidth * 0.5,
      y = w.clientHeight * 0.3,
      done = false;
    const put = () => {
      torch.style.setProperty("--x", x + "px");
      torch.style.setProperty("--y", y + "px");
      const r = lamp.getBoundingClientRect(),
        o = w.getBoundingClientRect(),
        far = Math.hypot(r.left - o.left + r.width / 2 - x, r.top - o.top + r.height / 2 - y);
      lamp.classList.toggle("near", far < Math.max(110, r.width * 1.1));
    };
    const move = (e) => {
      if (e.target.closest?.("header,.paper")) return;
      const o = w.getBoundingClientRect();
      x = e.clientX - o.left;
      y = e.clientY - o.top - (e.pointerType === "touch" ? 34 : 0); // 指でかくれないように、少し上を照らす
      put();
    };
    const finish = () => {
      if (done) return;
      done = true;
      stopTap?.();
      stopTap = null;
      row().innerHTML = "";
      SE.pop();
      lamp.classList.add("on");
      lamp.disabled = true;
      stage({ pic: "lodge_lamp" });
      unlock("lodge_lamp");
      torch.classList.add("off");
      stageEl.querySelector(".glim").remove();
      later(
        () => {
          tapGame = null;
          then();
        },
        calm ? 200 : 900,
      );
    };
    w.addEventListener("pointerdown", move);
    w.addEventListener("pointermove", move);
    stopTap = () => {
      w.removeEventListener("pointerdown", move);
      w.removeEventListener("pointermove", move);
    };
    lamp.onclick = finish;
    // ボタンや、キーボードでも見つけられる
    row().firstChild.onclick = () => {
      row().innerHTML = "";
      const r = lamp.getBoundingClientRect(),
        o = w.getBoundingClientRect(),
        tx = r.left - o.left + r.width / 2,
        ty = r.top - o.top + r.height / 2,
        sx = x,
        sy = y,
        t0 = performance.now();
      const step = (now) => {
        if (id !== run || done) return;
        const k = calm ? 1 : Math.min(1, (now - t0) / 1100),
          q = k * k * (3 - 2 * k);
        x = sx + (tx - sx) * q + Math.sin(k * 9) * 40 * (1 - k);
        y = sy + (ty - sy) * q;
        put();
        k < 1 ? requestAnimationFrame(step) : later(finish, 200);
      };
      requestAnimationFrame(step);
    };
    redraw = put;
    put();
  };
  // ── 雪に線を引く。やつもりんの線が鏡のように重なって、「8」がつながる ──
  // 線は、絵の中の位置（1672×941）で覚える
  const trail = {
    me: [],
    you: [],
    // 1本の線をかく：影 → みぞ → ふちの光
    draw(g, p, k, upto, tint) {
      const n = Math.max(0, Math.min(p.length, Math.ceil(upto)));
      if (n < 2) return;
      const w = Math.max(9, 17 * k);
      const path = (dx, dy) => {
        g.beginPath();
        for (let i = 0; i < n; i++) {
          const [x, y] = trail.at(p[i]);
          i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy);
        }
        g.stroke();
      };
      g.lineCap = g.lineJoin = "round";
      g.strokeStyle = "rgba(255,255,255,.85)";
      g.lineWidth = w * 1.7;
      path(-w * 0.18, -w * 0.1);
      g.strokeStyle = "rgba(92,112,196,.55)";
      g.lineWidth = w * 1.12;
      path(w * 0.12, w * 0.06);
      g.strokeStyle = tint ? "#8fb52a" : "#7488d2";
      g.lineWidth = w * 0.74;
      path(0, 0);
      g.strokeStyle = tint ? "rgba(214,250,96,.95)" : "rgba(196,210,255,.95)";
      g.lineWidth = w * 0.26;
      path(-w * 0.2, 0);
    },
    at: ([X, Y]) => {
      const [ox, oy, k] = trail.o;
      return [ox + X * k, oy + Y * k];
    },
    // やつもりんの線：まん中の流れから、反対がわへ同じだけふくらむ
    partner() {
      const p = trail.me,
        n = p.length,
        W = Math.round(n * 0.2),
        mid = p.map((_, i) => {
          let s = 0,
            c = 0;
          for (let j = Math.max(0, i - W); j <= Math.min(n - 1, i + W); j++) {
            s += p[j][0];
            c++;
          }
          return s / c;
        });
      const amp = Math.max(...p.map(([x], i) => Math.abs(x - mid[i]))),
        wave = 58;
      trail.you = p.map(([x, y], i) => {
        const u = i / (n - 1),
          d = x - mid[i];
        // ほとんどまっすぐなときは、こちらが波をえがいて8を作る
        return amp > 24 ? [mid[i] - d * Math.max(1, 46 / amp), y] : [mid[i] + Math.sin(u * Math.PI * 4) * wave, y];
      });
    },
    // 2本の線にかこまれた所を、うっすら光らせる
    glow(g, a) {
      const p = trail.me,
        q = trail.you;
      g.save();
      g.globalAlpha = a;
      g.fillStyle = "#d9ff5e";
      g.shadowColor = "#efffb0";
      g.shadowBlur = 22;
      g.beginPath();
      p.forEach((v, i) => {
        const [x, y] = trail.at(v);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      for (let i = q.length - 1; i >= 0; i--) g.lineTo(...trail.at(q[i]));
      g.closePath();
      g.fill("evenodd");
      g.restore();
    },
  };
  function sheet() {
    const c = document.createElement("canvas"),
      w = $("world");
    c.className = "sheet";
    stageEl.append(c);
    const g = c.getContext("2d");
    const fit = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      c.width = w.clientWidth * d;
      c.height = w.clientHeight * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      trail.o = spot(0, 0);
    };
    fit();
    return [c, g, fit];
  }
  // 6ポーズの絵（game/riders）から1つ描く。x,y＝板の底の真ん中、h＝背の高さ、flip＝左向き
  const riders = new Image();
  function rider(g, [a, b], x, y, h, flip) {
    if (!riders.src) riders.src = art("riders");
    if (!riders.complete || !riders.naturalWidth) return;
    const s = h / 385;
    g.save();
    g.translate(x, y);
    if (flip) g.scale(-1, 1);
    g.drawImage(riders, a * 500, b * 480, 500, 480, -250 * s, -450 * s, 500 * s, 480 * s);
    g.restore();
  }
  // 引き終わった2本を、そのまま見せる（最後の場面でも使う）
  PLAY.track = () => {
    if (!vars.line?.length) return;
    trail.me = vars.line;
    trail.partner();
    stageEl.className = "keep under";
    const [c, g, fit] = sheet();
    const paint = () => {
      fit();
      const k = trail.o[2];
      g.clearRect(0, 0, c.width, c.height);
      trail.glow(g, 0.5);
      trail.draw(g, trail.me, k, 1e9);
      trail.draw(g, trail.you, k, 1e9, true);
      // 線の先で、やつもりんがよろこんでいる
      const [x, y] = trail.at(trail.you[trail.you.length - 1]),
        q = !$("story").classList.contains("hush") && document.querySelector(".paper")?.getBoundingClientRect();
      // セリフや結末のカードにかくれて、帽子だけ出てしまうときは描かない
      if (!q || y + 4 < q.top || x < q.left || x > q.right) rider(g, [2, 1], x, y + 4, Math.max(76, 112 * k));
    };
    paint();
    redraw = paint;
    // 絵がゆっくり動くあいだは、線も合わせる
    const id = run,
      t = setInterval(() => (id !== run || !c.isConnected ? clearInterval(t) : paint()), 80);
  };
  PLAY.line = (then) => {
    tapGame = "line";
    const id = run,
      w = $("world"),
      ph = $("story");
    zooms.forEach((a) => a.finish());
    standing = false; // 線を引くあいだは、立ち絵をさげる
    $("stand").hidden = true;
    ph.classList.add("hush");
    tell("");
    const [c, g, fit] = sheet();
    stageEl.insertAdjacentHTML(
      "beforeend",
      '<p class="guide">' +
        T("上から下まで、指ですべろう") +
        '</p><div class="gate"><b>' +
        T("スタート") +
        '</b><i></i></div><button class="big auto">' +
        T("おまかせで引く") +
        "</button>",
    );
    const gate = stageEl.querySelector(".gate"),
      guide = stageEl.querySelector(".guide");
    let px = null, // 指の位置
      py = 0,
      last = 0,
      phase = "me", // me＝引いている、you＝やつもりん、done
      t0 = 0,
      puffs = [],
      auto = 0;
    trail.me = [];
    trail.you = [];
    const top = () => Math.max(118, w.clientHeight * 0.2),
      end = () => w.clientHeight * 0.88,
      inv = (x, y) => [(x - trail.o[0]) / trail.o[2], (y - trail.o[1]) / trail.o[2]];
    const place = () => {
      gate.style.left = w.clientWidth / 2 + "px";
      gate.style.top = top() + "px";
    };
    place();
    const tip = () => (trail.me.length ? trail.at(trail.me[trail.me.length - 1]) : [w.clientWidth / 2, top()]);
    // 指を追いかける。下へ進んだ分だけ、線になる
    const follow = (dt) => {
      if (px === null || phase !== "me") return;
      let [x, y] = tip();
      if (!trail.me.length) trail.me.push(inv(x, y));
      const goal = Math.min(end(), py),
        speed = w.clientHeight * 0.0011 * dt;
      if (goal > y + 1) {
        const ny = Math.min(goal, y + speed),
          steps = Math.max(1, Math.ceil((ny - y) / 5));
        for (let i = 1; i <= steps; i++) {
          const yy = y + ((ny - y) * i) / steps;
          x += Math.max(-9, Math.min(9, (px - x) * 0.16));
          x = Math.max(22, Math.min(w.clientWidth - 22, x));
          trail.me.push(inv(x, yy));
          if (Math.random() < 0.5) puffs.push([x, yy, Math.random() * 6.28, 1]);
        }
        if (Math.random() < 0.16) fx(900 + Math.random() * 300, 500, 0.06);
        if (ny >= end() - 1) finish();
      }
    };
    const finish = () => {
      if (phase !== "me") return;
      phase = "you";
      px = null;
      stopTap?.();
      stopTap = null;
      stageEl.querySelector(".auto")?.remove();
      guide.classList.add("off");
      gate.classList.add("off");
      vars.line = trail.me.filter((_, i, a) => i % 2 === 0 || i === a.length - 1).map(([x, y]) => [Math.round(x), Math.round(y)]);
      trail.me = vars.line;
      trail.partner();
      t0 = 0;
      SE.up();
    };
    const paint = (now) => {
      if (id !== run || !c.isConnected) return;
      const dt = Math.min(40, now - (last || now));
      last = now;
      if (auto && phase === "me") {
        const u = Math.min(1, (now - auto) / 1900);
        px = w.clientWidth / 2 + Math.sin(u * Math.PI * 4) * Math.min(120, w.clientWidth * 0.24);
        py = top() + (end() - top()) * Math.min(1, u * 1.05 + 0.02);
        if (calm)
          while (phase === "me") {
            const [, y] = tip();
            const v = (y - top()) / (end() - top());
            px = w.clientWidth / 2 + Math.sin(v * Math.PI * 4) * Math.min(120, w.clientWidth * 0.24);
            py = end();
            follow(6);
          }
      }
      follow(dt);
      g.clearRect(0, 0, w.clientWidth, w.clientHeight);
      const k = trail.o[2];
      let r = null;
      if (phase === "me") {
        trail.draw(g, trail.me, k, 1e9);
        const [x, y] = tip();
        // 指の先に、板のしるし
        g.save();
        g.translate(x, y);
        g.fillStyle = "#fff";
        g.strokeStyle = "#092457";
        g.lineWidth = 4;
        g.beginPath();
        g.arc(0, 0, 15, 0, 7);
        g.fill();
        g.stroke();
        g.fillStyle = "#b5ed28";
        g.beginPath();
        g.arc(0, 0, 8, 0, 7);
        g.fill();
        g.restore();
      } else {
        t0 ||= now;
        const u = calm ? 1 : Math.min(1, (now - t0 - 250) / 1700),
          n = Math.max(0, u) * trail.you.length;
        if (u >= 1) trail.glow(g, calm ? 0.5 : Math.min(0.5, (now - t0 - 1950) / 900));
        trail.draw(g, trail.me, k, 1e9);
        trail.draw(g, trail.you, k, n, true);
        if (u > 0 && u < 1) {
          const a = trail.at(trail.you[Math.min(trail.you.length - 1, Math.floor(n))]),
            b = trail.at(trail.you[Math.max(0, Math.floor(n) - 4)]);
          r = [a[0], a[1], a[0] >= b[0] ? 1 : -1];
          if (Math.random() < 0.7) puffs.push([a[0], a[1], Math.random() * 6.28, 1]);
        }
        if (u >= 1 && phase === "you") {
          phase = "done";
          SE.bell();
          later(
            () => {
              ph.classList.remove("hush");
              guide.remove();
              gate.remove();
              tapGame = null;
              // このあと絵がまた動いても、線がずれないようにする
              c.remove();
              PLAY.track();
              then();
            },
            calm ? 300 : 1300,
          );
        }
      }
      puffs = puffs.filter((p) => (p[3] -= dt / 520) > 0);
      g.fillStyle = "#fff";
      for (const [x, y, a, l] of puffs) {
        g.globalAlpha = l;
        g.beginPath();
        g.arc(x + Math.cos(a) * 26 * (1 - l), y + Math.sin(a) * 16 * (1 - l), 1.5 + 3.5 * l, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      if (r) rider(g, [0, 0], r[0], r[1] + 4, Math.max(68, 98 * k), r[2] < 0);
      requestAnimationFrame(paint);
    };
    const down = (e) => {
        if (e.target.closest("header,button")) return;
        e.preventDefault();
        const o = w.getBoundingClientRect();
        px = e.clientX - o.left;
        py = e.clientY - o.top;
        gate.classList.add("off");
      },
      move = (e) => {
        if (px === null || auto) return;
        const o = w.getBoundingClientRect();
        px = e.clientX - o.left;
        py = e.clientY - o.top;
      },
      up = () => {
        if (!auto) px = null;
      },
      hold = (e) => px !== null && e.preventDefault(); // 指でなぞるあいだ、画面が動かないように
    w.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    w.addEventListener("touchmove", hold, { passive: false });
    stopTap = () => {
      w.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      w.removeEventListener("touchmove", hold);
    };
    stageEl.querySelector(".auto").onclick = () => {
      auto = performance.now();
      gate.classList.add("off");
      stageEl.querySelector(".auto").remove();
    };
    redraw = () => {
      fit();
      place();
    };
    requestAnimationFrame(paint);
  };
  // ── 霧の中で、8つ数えるあいだ さわらない ──
  PLAY.still = (then) => {
    tapGame = "still";
    const id = run,
      w = $("world");
    let n = 0,
      slip = 0,
      t = 0;
    stageEl.innerHTML = '<b class="num" aria-hidden="true"></b>';
    const num = stageEl.firstChild;
    const tick = () => {
      if (id !== run) return;
      n++;
      if (n > 8) {
        stopTap?.();
        stopTap = null;
        stageEl.innerHTML = "";
        tapGame = null;
        then();
        return;
      }
      num.textContent = n;
      fx(330, 326, 0.16);
      if (!calm)
        num.animate(
          [
            { opacity: 0, scale: 0.8 },
            { opacity: 1, scale: 1, offset: 0.25 },
            { opacity: 1, offset: 0.7 },
            { opacity: 0, scale: 1.1 },
          ],
          { duration: 960, fill: "both" },
        );
      t = setTimeout(tick, 1000);
    };
    const start = (wait) => {
      clearTimeout(t);
      n = 0;
      num.textContent = "";
      t = setTimeout(tick, wait);
    };
    const touch = (e) => {
      if (e.target.closest?.("header") || e.repeat || (e.type === "keydown" && ["Tab", "Shift", "Escape"].includes(e.key))) return;
      if (e.type === "keydown") e.preventDefault();
      if (slip >= 2) return; // 2回さわったら、あとは待つだけ
      slip++;
      SE.soft();
      tell(T(slip < 2 ? "動かないで、ってば。\nもう一回、最初から。" : "……もう。じゃあ、いっしょに数えよ。"));
      start(1300);
    };
    tell(T("……しーっ。"));
    // 「つぎへ」を押した指が、はなれてから数え始める
    later(() => {
      w.addEventListener("pointerdown", touch);
      addEventListener("keydown", touch, true);
    }, 500);
    stopTap = () => {
      clearTimeout(t);
      w.removeEventListener("pointerdown", touch);
      removeEventListener("keydown", touch, true);
    };
    start(900);
  };
  // ── 足湯に、そーっと足を入れる（長く押す） ──
  PLAY.ashiyu = (then) => {
    tapGame = "ashiyu";
    const id = run,
      LONG = 2200;
    stageEl.innerHTML = '<div class="ripple" data-x="1488" data-y="446"><i></i><i></i><i></i></div>';
    pin([stageEl.firstChild]);
    tell(typed);
    row().innerHTML = '<button class="big lime holder"><u></u><span>' + T("長く押して、そーっと足を入れる") + "</span></button>";
    const b = row().firstChild,
      bar = b.firstChild,
      rip = stageEl.firstChild;
    let t0 = 0,
      done = false,
      said = false;
    const loop = (now) => {
      if (id !== run || !t0 || done) return;
      const k = Math.min(1, (now - t0) / LONG);
      bar.style.width = k * 100 + "%";
      rip.style.setProperty("--p", k);
      if (k > 0.55 && !said) {
        said = true;
        tell(T("……もうちょっと。"));
      }
      if (k >= 1) return end();
      requestAnimationFrame(loop);
    };
    const end = () => {
      done = true;
      t0 = 0;
      SE.up();
      rip.classList.add("in");
      removeEventListener("pointerup", off);
      removeEventListener("pointercancel", off);
      stopTap = null;
      later(() => {
        row().innerHTML = "";
        tapGame = null;
        then();
      }, 420);
    };
    const on = () => {
      if (done || t0) return;
      t0 = performance.now();
      said = false;
      b.classList.add("on");
      rip.classList.add("go");
      fx(240, 180, 0.3);
      requestAnimationFrame(loop);
    };
    const off = () => {
      if (done || !t0) return;
      const k = (performance.now() - t0) / LONG;
      t0 = 0;
      b.classList.remove("on");
      rip.classList.remove("go");
      bar.style.width = 0;
      if (k > 0.05) {
        tell(T("あつっ！\nそーっと、だってば。"));
        SE.soft();
      }
    };
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      on();
    });
    b.addEventListener("contextmenu", (e) => e.preventDefault());
    addEventListener("pointerup", off);
    addEventListener("pointercancel", off);
    b.onkeydown = (e) => {
      if ((e.key === "Enter" || e.code === "Space") && !e.repeat) {
        e.preventDefault();
        on();
      }
    };
    b.onkeyup = off;
    // 読み上げソフトなどの「押す」では、すぐに入れる
    b.onclick = (e) => {
      if (e.detail === 0 && !t0 && !done) end();
    };
    stopTap = () => {
      removeEventListener("pointerup", off);
      removeEventListener("pointercancel", off);
    };
  };
  // ── こけしに顔をかく ──
  PLAY.kokeshi = (then) => {
    tapGame = "kokeshi";
    const v = [0, 0, 0],
      face = (d) => '<svg viewBox="0 0 60 40" fill="none" stroke="#0b2352" stroke-width="4.500" stroke-linecap="round">' + d + "</svg>",
      rows = [
        [
          T("め"),
          [
            [T("にっこり"), face('<path d="M8 24q8-10 16 0M36 24q8-10 16 0"/>')],
            [T("じと目"), face('<path d="M7 18h18M35 18h18"/><path d="M12 20a5 5 0 0 0 9 0ZM40 20a5 5 0 0 0 9 0Z" fill="#0b2352" stroke="none"/>')],
            [T("まんまる"), face('<circle cx="17" cy="20" r="6.500" fill="#0b2352"/><circle cx="43" cy="20" r="6.500" fill="#0b2352"/>')],
          ],
        ],
        [
          T("くち"),
          [
            [T("にこ"), face('<path d="M20 16q10 11 20 0" stroke="#c4302b"/>')],
            [T("への字"), face('<path d="M20 25q10-11 20 0" stroke="#c4302b"/>')],
            [T("あーん"), face('<ellipse cx="30" cy="20" rx="8" ry="10" fill="#c4302b" stroke="none"/>')],
          ],
        ],
        [
          T("いろ"),
          [
            [T("赤"), '<em style="background:#d8322a"></em>'],
            [T("緑"), '<em style="background:#6fae12"></em>'],
            [T("青"), '<em style="background:#2450a0"></em>'],
          ],
        ],
      ];
    stageEl.innerHTML = '<div class="maker">' + kokeshi(v) + "</div>";
    const doll = stageEl.firstChild;
    tell(T("すきな顔に、してあげて。"));
    row().classList.add("paint");
    row().innerHTML =
      rows
        .map(
          ([name, opts], a) =>
            '<div role="group" aria-label="' +
            name +
            '"><b>' +
            name +
            "</b>" +
            opts
              .map(
                ([t, im], i) =>
                  '<button class="choice" data-a="' +
                  a +
                  '" data-i="' +
                  i +
                  '" aria-pressed="' +
                  !i +
                  '" aria-label="' +
                  t +
                  '" title="' +
                  t +
                  '">' +
                  im +
                  "</button>",
              )
              .join("") +
            "</div>",
        )
        .join("") +
      '<button class="cta" data-ok>' +
      T("できた！") +
      "</button>";
    row().onclick = (e) => {
      const b = e.target.closest("button");
      if (!b || tapGame !== "kokeshi") return;
      if ("ok" in b.dataset) {
        vars.doll = v;
        row().onclick = null;
        row().classList.remove("paint");
        row().innerHTML = "";
        SE.up();
        doll.classList.add("ok");
        later(
          () => {
            tapGame = null;
            then();
          },
          calm ? 100 : 700,
        );
        return;
      }
      v[b.dataset.a] = +b.dataset.i;
      b.parentNode.querySelectorAll("button").forEach((n) => n.setAttribute("aria-pressed", n === b));
      doll.innerHTML = kokeshi(v);
      SE.pop();
      if (!calm) doll.animate([{ rotate: "0deg" }, { rotate: "-3deg" }, { rotate: "2deg" }, { rotate: "0deg" }], { duration: 260 });
    };
  };
})();
