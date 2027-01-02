/* 冒険モードの「旅の写真」
   走っている画面を、面ごとに1枚、自動でとる。クリアすると残り、結果の画面・地図・最後の場面で見られる。
   とる場面は WHEN：数字が大きいほど、いい場面（同じ面で、もっといい場面が来たら、とり直す）。
   写真は、この端末の中だけに置く（localStorage の snowPhotos1）。 */
function makeAlbum(K, L, now) {
  const KEY = "snowPhotos1";
  const W = 480;
  const H = 360;
  const T = {
    title: L("旅の写真", "Photos of our trip", "旅行的照片"),
    next: L("つづき", "Continue", "繼續"),
    close: L("とじる", "Close", "關閉"),
  };
  const air = () => !K.r.on;
  const ride = (k) => K.r.on === "r" && K.r.rail && (K.r.rail[k] || K.r.rail.kind === k);
  const WHEN = [
    (s) => (s.whale ? 2 : ride("gondola") ? 1 : 0), // クジラ／ゴンドラ
    (s) => (s.cur === 1 && ride("shroom") && s.glow > 16 ? 2 : ride("cart") ? 1 : 0), // 光る森のきのこ
    (s) => (s.pal ? 2 : K.r.fly ? 1 : 0), // 友だちと
    (s) => (s.trip === "parade" && s.tripT > 7 && s.tripAir ? 2 : ride("roof") ? 1 : 0), // オバケのパレード
    (s) => (s.cur === 2 && ride("stream") ? 2 : s.pal && s.cur === 1 ? 1 : 0), // 七夕の吹き流し
    (s) => (s.tripUp > 1.55 ? 2 : K.r.fly ? 1 : 0), // からくり屋敷の、花火の中で
    (s) => (s.earth > 0.8 ? 3 : s.trip === "rocket" && s.tripT > 5.6 ? 2 : s.cur === 1 && air() ? 1 : 0), // ロケット
    (s) => (s.trip === "koke" && s.tripT > 5 ? 2 : s.cur === 0 && air() ? 1 : 0), // 巨大こけし
  ];
  let box = {};
  try {
    box = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {}
  let no = -1;
  let shot = null; // いまの旅でとった写真
  let rank = 0;
  let wait = 0;
  let want = 0;
  let at = null;

  function ready(n, again) {
    if (n !== no || !again) {
      shot = null;
      rank = 0;
    }
    no = n;
    wait = want = 0;
  }
  function step(dt) {
    if (!WHEN[no]) return;
    const s = now();
    const v = s.boss || (K.r.inv > 0 && !s.trip) ? 0 : WHEN[no](s); // 点めつしている間は、とらない
    wait = v > rank ? wait + dt : 0;
    if (wait > 0.3 && !want) want = v;
  }
  // 世界を描いている時に呼ぶ。やつもりんが、画面のどこにいるか
  // spot＝画面いっぱいの場面の時の、画面の中の場所
  function mark(g, spot) {
    if (!want) return;
    const c = g.canvas;
    const p = g.getTransform().transformPoint(spot ? { x: spot[0], y: spot[1] } : { x: K.r.x, y: K.r.y - 60 });
    at = [p.x, p.y];
    const v = want;
    want = 0;
    rank = v;
    wait = 0;
    queueMicrotask(() => take(c)); // この1コマを、描き終わってから
  }
  function take(c) {
    try {
      const w = Math.min(c.width * 0.84, c.height * 0.62 * (W / H));
      const h = (w * H) / W;
      const x = Math.max(0, Math.min(c.width - w, at[0] - w * 0.4));
      const y = Math.max(0, Math.min(c.height - h, at[1] - h * 0.58));
      const o = document.createElement("canvas");
      o.width = W;
      o.height = H;
      o.getContext("2d").drawImage(c, x, y, w, h, 0, 0, W, H);
      shot = o.toDataURL("image/jpeg", 0.82);
    } catch {
      return;
    }
    K.snd.play("shutter");
    const e = document.createElement("img");
    e.className = "trip-snap";
    e.alt = "";
    e.src = shot;
    e.onanimationend = () => e.remove();
    document.querySelector(".trip-snap")?.remove();
    document.getElementById("dash").append(e);
  }
  // クリアした時だけ、残す
  function keep() {
    if (shot) {
      box[no] = shot;
      try {
        localStorage.setItem(KEY, JSON.stringify(box));
      } catch {} // 入りきらない時は、この回だけ
    }
    return box[no] || "";
  }
  const list = (stages) => stages.map((s, n) => [box[n], s.name]).filter(([p]) => p);
  const card = ([p, name], i, one) => `<figure${one ? ' class="one"' : ""} style="--i:${i}"><img src="${p}" alt=""><figcaption>${name}</figcaption></figure>`;
  // 写真を1枚ずつ → 全部ならべる → done
  function show(ui, stages, done, button = T.next) {
    const all = list(stages);
    if (!all.length) return done();
    ui.hidden = false;
    ui.style.backgroundImage = "";
    ui.className = "q-trip";
    let i = -1;
    let timer = 0;
    const next = () => {
      clearTimeout(timer);
      if (!ui.classList.contains("q-trip")) return;
      if (++i < all.length && button === T.next) {
        ui.innerHTML = card(all[i], i, true);
        timer = setTimeout(next, 2300);
        return;
      }
      i = all.length;
      ui.innerHTML = `<h2>${T.title}</h2><div class="trip-wall">${all.map((p, k) => card(p, k)).join("")}</div><button class="big lime">${button}</button>`;
      ui.querySelector("button").onclick = (e) => {
        e.stopPropagation();
        ui.onclick = null;
        done();
      };
    };
    ui.onclick = () => i < all.length && next();
    next();
  }
  return {
    ready,
    step,
    mark,
    keep,
    show,
    T,
    photo: (n) => box[n] || "",
    get any() {
      return Object.keys(box).length > 0;
    },
  };
}
