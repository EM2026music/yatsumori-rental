/* ============================================================
   クリアのごほうび：スマホの壁紙（pages/yatsumorin-game.html）
   ------------------------------------------------------------
   ・絵は assets/img/yatsumorin-profile/gift/ の 1.jpg〜10.jpg（たて長 9:16）と、小さい 1-s.webp〜10-s.webp（405×720）。
     絵をかえるときは、同じ名前で両方を差しかえて、下の V の数字を1つふやす。
   ・もらえる条件：1〜5＝その話を最後まで見る、6＝5つの話を全部見る、7＝スノーボードのメダル3つ、8〜10＝冒険モードのステージ4・7・8をクリア。
   ============================================================ */
"use strict";
(() => {
  const V = 1;
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  Object.assign(TX, {
    "スマホの壁紙です。すきな絵を、保存してね。": ["Phone wallpapers. Save the ones you like.", "這是手機桌布。喜歡的圖就存下來吧。"],
    "「@」を最後まで見る": ["Finish “@”", "看完「@」"],
    "5つのお話を、全部見る": ["See all five stories", "看完5個故事"],
    "スノーボードのメダルを、3つ集める": ["Collect all three snowboard medals", "集滿3個單板滑雪獎章"],
    "冒険モードの「@」をクリア": ["Clear “@” in Adventure", "通過冒險模式的「@」"],
    壁紙をダウンロード: ["Download wallpaper", "下載桌布"],
    "絵を長く押しても、保存できます。": ["You can also press and hold the picture to save it.", "長按圖片也可以儲存。"],
    "壁紙の設定は、写真アプリからできます。": ["Set it as your wallpaper from your Photos app.", "可以從相簿App設定成桌布。"],
    "スマホにちょうどいい大きさです。保存した絵をスマホに送って、壁紙に設定してください。": [
      "Sized for phones. Send the saved picture to your phone and set it as your wallpaper.",
      "尺寸適合手機。請把儲存的圖片傳到手機，設定成桌布。",
    ],
    ダウンロードをはじめました: ["Download started", "已開始下載"],
    "iPhoneは、絵の長押しで写真に入ります。": ["On iPhone, press and hold the picture to save it to Photos.", "iPhone請長按圖片，就能存到「照片」。"],
    ほかの壁紙: ["More wallpapers", "其他桌布"],
    ロック画面のイメージ: ["Lock screen preview", "鎖定畫面預覽"],
    ホーム画面のイメージ: ["Home screen preview", "主畫面預覽"],
  });
  const GIFTS = [
    ["first", L("星空のやくそく", "A Promise Under the Stars", "星空的約定")],
    ["eight", L("見つけた！", "Found It!", "找到了！")],
    ["storm", L("ストーブの部屋で", "By the Wood Stove", "在暖爐房")],
    ["juhyo", L("夜明けのひみつ", "A Secret at Dawn", "黎明的祕密")],
    ["onsen", L("半分、あげる", "You Can Have Half", "分你一半")],
    ["all", L("いちばん！", "Number One!", "第一名！")],
    ["dash", L("ちびやつもりん", "Little Yatsumorins", "小小 Yatsumorin")],
    ["quest4", L("雪の駅で", "At the Snowy Station", "在雪中的車站")],
    ["quest7", L("月から見た、地球", "Earth from the Moon", "從月球看見的地球")],
    ["quest8", L("はい、カイロ！", "Here, a Hand Warmer!", "來，暖暖包！")],
  ].map(([id, name], i) => ({ id, name, n: i + 1 }));
  const src = (g, small) => BASE + "gift/" + g.n + (small ? "-s.webp" : ".jpg") + "?v=" + V;
  const stageOf = (id) => +(/^quest(\d)$/.exec(id)?.[1] || 0); // 冒険モードのステージの番号
  const own = ({ id }) =>
    stageOf(id)
      ? !!((memory.quest?.star?.[stageOf(id) - 1] || 0) & 1 || memory.quest?.best?.[stageOf(id) - 1])
      : id === "all"
        ? seen() === STORIES.length
        : id === "dash"
          ? ["goal", "fever", "clean"].every((k) => memory.dash?.["m_" + k])
          : !!memory.clear[id]?.length;
  const how = ({ id }) =>
    id === "all"
      ? T("5つのお話を、全部見る")
      : id === "dash"
        ? T("スノーボードのメダルを、3つ集める")
        : stageOf(id)
          ? T("冒険モードの「@」をクリア").replace("@", window.SnowQuest?.STAGES[stageOf(id) - 1].name ?? stageOf(id))
          : T("「@」を最後まで見る").replace("@", storyOf(id).title);
  const isNew = (g) => own(g) && !memory.got?.includes(g.id);
  // タイトル画面の「ごほうび」に、しるしをつける
  window.giftDot = () => {
    const b = document.querySelector('[data-action="gifts"]');
    b?.classList.toggle("dot", GIFTS.some(isNew));
  };
  window.gifts = () => {
    popup(
      T("ごほうびの壁紙") + "　" + GIFTS.filter(own).length + " / " + GIFTS.length,
      "<p>" +
        T("スマホの壁紙です。すきな絵を、保存してね。") +
        '</p><div class="cards tall">' +
        GIFTS.map((g) =>
          own(g)
            ? '<button class="card' +
              (isNew(g) ? " new" : "") +
              '" data-action="gift" data-key="' +
              g.id +
              '" data-from="list"><img src="' +
              src(g, 1) +
              '" alt="">' +
              g.name +
              "</button>"
            : '<button class="card" disabled><span class="lock">' + icon("lock") + "</span>" + how(g) + "</button>",
        ).join("") +
        "</div>",
    );
  };
  window.gift = (id, from) => {
    const g = GIFTS.find((x) => x.id === id);
    if (!g || !own(g)) return gifts();
    if (isNew(g)) {
      (memory.got ??= []).push(g.id);
      persist();
      giftDot();
    }
    const now = new Date(),
      lang = { ja: "ja-JP", en: "en-US", zh: "zh-TW" }[LANG],
      home = id === "dash";
    popup(
      g.name,
      '<div class="giftbox"><div class="phone' +
        (home ? " home" : "") +
        '" role="img" aria-label="' +
        T(home ? "ホーム画面のイメージ" : "ロック画面のイメージ") +
        '"><img alt="' +
        g.name +
        '" src="' +
        src(g) +
        '" style="background-image:url(' +
        src(g, 1) +
        ')">' +
        (home
          ? '<div class="apps" aria-hidden="true">' + "<i></i>".repeat(16) + "<b>" + "<i></i>".repeat(4) + "</b></div>"
          : '<div class="clock" aria-hidden="true"><span>' +
            now.toLocaleDateString(lang, { month: "long", day: "numeric", weekday: "long" }) +
            "</span><b>" +
            now.getHours() +
            ":" +
            String(now.getMinutes()).padStart(2, "0") +
            "</b></div>") +
        '</div><div class="giftside"><button class="cta" data-save>' +
        icon("gift") +
        "<span>" +
        T("壁紙をダウンロード") +
        '</span></button><p class="note">' +
        (matchMedia("(pointer: coarse)").matches
          ? T(IOS ? "iPhoneは、絵の長押しで写真に入ります。" : "絵を長く押しても、保存できます。") + "<br>" + T("壁紙の設定は、写真アプリからできます。")
          : T("スマホにちょうどいい大きさです。保存した絵をスマホに送って、壁紙に設定してください。")) +
        '</p><button class="choice" data-action="gifts">' +
        T("ほかの壁紙") +
        "</button></div></div>",
      "gift",
      from === "list" ? "gifts" : "close",
    );
    // 押したら、そのままダウンロードする（スマホも。共有の画面は出さない）
    const btn = $("inside").querySelector("[data-save]");
    btn.onclick = () => {
      const a = document.createElement("a");
      a.href = src(g);
      a.download = "yatsumorin-" + g.n + ".jpg";
      document.body.append(a);
      a.click();
      a.remove();
      const t = btn.querySelector("span");
      t.textContent = T("ダウンロードをはじめました");
      setTimeout(() => (t.textContent = T("壁紙をダウンロード")), 2400);
    };
  };
  window.ownGift = (id) => own(GIFTS.find((g) => g.id === id));
  // もらったばかりで、まだ開いていない壁紙（クリアの画面のボタン）
  window.newGift = (id) => {
    const g = GIFTS.find((x) => x.id === id);
    return g && isNew(g) ? { src: src(g, 1), name: g.name } : null;
  };
  giftDot();
})();
