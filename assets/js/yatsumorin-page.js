/* ============================================================
   やつもりんのページ（pages/yatsumorin.html と simple版で共用）
   ------------------------------------------------------------
   ・文章の訳は、この下の TX に「"日本語": ["English", "繁體中文"]」で足す。
     HTMLの日本語を直したら、TX の左側も同じ文に直すこと。
   ・言葉の切り替えボタンと、選んだ言葉の保存は i18n.js が行う。
     このページは body に data-no-i18n を付けて、訳だけを自分で行う。
   ・絵は assets/img/yatsumorin-profile/ にある。
   ============================================================ */
(() => {
  "use strict";
  const B = document.currentScript.src.replace(/js\/[^/]*$/, "img/yatsumorin-profile/");
  const $ = (i) => document.getElementById(i);
  const all = (q) => [...document.querySelectorAll(q)];
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ── 絵が読めなかったとき ──
     電波が悪いと、絵の読み込みはよく失敗する。画像マーク（こわれた絵のしるし）は出さずに、少し待って読み直す。
     iPhone では、同じ名前のまま読み直すと失敗したままになることがあるので、うしろに番号（?r=1）を付けて読む */
  const WAIT = [700, 1500, 3000, 5000, 8000, 12000, 20000];
  const redo = {}; // 読み直した絵の、いまの名前
  const retry = (url) => {
    const [, base, n] = url.match(/^(.*?)(?:[?&]r=(\d+))?$/);
    if (!redo[base] || redo[base] === url) redo[base] = `${base}${base.includes("?") ? "&" : "?"}r=${+(n || 0) + 1}`;
    return redo[base];
  };
  // 絵を1枚、先に読む
  const pic = (src, n = 0) =>
    new Promise((ok, ng) => {
      const im = new Image();
      im.onload = () => ok(im);
      im.onerror = () => (n < WAIT.length ? setTimeout(() => pic(retry(im.src), n + 1).then(ok, ng), WAIT[n]) : ng());
      im.src = src;
    });
  // ページに置いてある絵
  const again = (im) => {
    const n = +(im.dataset.miss || 0);
    const src = im.src;
    im.style.visibility = "hidden";
    if (n >= WAIT.length || im.dataset.wait === src) return;
    im.dataset.miss = n + 1;
    im.dataset.wait = src;
    setTimeout(() => {
      if (im.dataset.wait === src) delete im.dataset.wait;
      if (im.src === src) im.src = retry(src);
    }, WAIT[n]);
  };
  document.addEventListener("error", (e) => e.target instanceof HTMLImageElement && again(e.target), true);
  // load は window まで届かないので、document で受ける
  document.addEventListener(
    "load",
    (e) => {
      if (!e.target.dataset?.miss) return;
      e.target.style.visibility = "";
      delete e.target.dataset.miss;
    },
    true,
  );
  for (const im of document.images) if (im.complete && im.getAttribute("src") && !im.naturalWidth) again(im);

  /* ── 訳：日本語 → [英語, 繁体字] ── */
  const TX = {
    "やつもりん（公式キャラクター） | 8つ森レンタル": [
      "Yatsumorin (official mascot) | Yatsumori Rental",
      "Yatsumorin（官方吉祥物） | 8つ森租借",
    ],
    // 上のメニュー
    "← 8つ森レンタルHP": ["← Yatsumori Rental", "← 8つ森租借官網"],
    "8つ森レンタルのホームページへもどる": ["Back to the Yatsumori Rental website", "回到8つ森租借官網"],
    トップ: ["Top", "頂部"],
    プロフィール: ["Profile", "角色介紹"],
    四季: ["Seasons", "四季"],
    ゲーム: ["Game", "遊戲"],
    グッズ: ["Goods", "周邊商品"],
    お店へ: ["Visit us", "來店"],
    // はじめの絵
    "雪山でポケットに手を入れて立つ、やつもりん。となりに8の板": [
      "Yatsumorin on a snowy mountain with her hands in her pockets, next to her number 8 snowboard",
      "雙手插口袋站在雪山上的 Yatsumorin，旁邊是印有「8」的雪板",
    ],
    "宮城蔵王・遠刈田温泉": ["Togatta Onsen, Miyagi Zao", "宮城藏王・遠刈田溫泉"],
    "8つ森レンタルの看板娘": ["The face of Yatsumori Rental", "8つ森租借的看板娘"],
    "「迷ったら聞いて。教えてあげる。」": ["“Not sure? Ask me. I'll tell you.”", "「有疑問就問我，我會告訴你。」"],
    "▶ ゲームで遊ぶ": ["▶ Play the game", "▶ 玩遊戲"],
    "押すと、ひとことが変わります": ["Tap for another line", "點一下，換一句話"],
    "早いね。……えらいじゃん。": ["You're up early. …Not bad.", "這麼早。……不錯嘛。"],
    "もう寝なよ。朝、早いんでしょ。": ["Go to bed already. You've got an early start, right?", "快去睡啦。早上不是要早起嗎？"],
    "……来たんだ。": ["…Oh. You came.", "……你來啦。"],
    "ちょうどリフト、空いてるよ。": ["The lift's not crowded right now.", "纜車現在剛好人不多喔。"],
    "……手袋、ちゃんとした？": ["…Got your gloves on?", "……手套有戴好嗎？"],
    "一緒に滑る？　……いいけど。": ["Want to ride together? …Fine by me.", "要一起滑嗎？……也是可以啦。"],
    "転んだら、手くらい貸すよ。": ["If you fall, I'll lend you a hand.", "你跌倒的話，我會拉你一把啦。"],
    "ココア、2つ買っちゃったから。": ["I, um, ended up buying two cocoas.", "熱可可，我不小心買了兩杯。"],
    // プロフィール
    "腕を組んで立つやつもりんと、8のスノーボード": [
      "Yatsumorin with her arms crossed, next to her number 8 snowboard",
      "雙手抱胸的 Yatsumorin 與印有「8」的雪板",
    ],
    "準備には厳しい。": ["Strict about prep.", "對準備很嚴格。"],
    "初心者にはやさしい。": ["Kind to beginners.", "對新手很溫柔。"],
    "12月8日": ["Dec 8", "12月8日"],
    誕生日: ["Birthday", "生日"],
    "158cm": ["158 cm", "158cm"],
    身長: ["Height", "身高"],
    // 「わたし」は訳せないので、英語と繁体字では代わりにカラーを見せる
    わたし: ["Leaf green", "葉綠色"],
    自分のこと: ["Color", "代表色"],
    "好きなものは、雪山と森とスノーボード、温かい飲み物。苦手なのは、暑さと、ぐだぐだした準備。": [
      "She loves snowy mountains, forests, snowboarding and hot drinks. She can't stand the heat or sloppy preparation.",
      "喜歡雪山、森林、單板滑雪和熱飲。不喜歡炎熱，還有拖拖拉拉的準備。",
    ],
    やつもりんに聞く: ["Ask Yatsumorin", "問問 Yatsumorin"],
    話し方: ["Tone", "說話方式"],
    ツン: ["Cool", "傲"],
    デレ: ["Sweet", "嬌"],
    "初めてでも大丈夫？": ["Is it OK if it's my first time?", "第一次滑也可以嗎？"],
    "だめだった人、見たことない。": ["I've never met anyone who couldn't do it.", "我還沒見過學不會的人。"],
    "……靴のサイズだけ、先に教えて。": ["…Just tell me your shoe size first.", "……先告訴我鞋子尺寸就好。"],
    "最初の一本は、わたしも緊張したよ。": ["I was nervous on my first run, too.", "第一趟的時候，我也很緊張喔。"],
    "……まず、できるところからいこ。": ["…Let's start with what you can do.", "……先從做得到的開始吧。"],
    "何を持っていけばいい？": ["What should I bring?", "要帶什麼去？"],
    "帽子、手袋、ネックウォーマー。": ["A hat, gloves and a neck warmer.", "帽子、手套、脖圍。"],
    "貸してないから。忘れても知らない。": ["We don't rent those. Don't blame me if you forget.", "這些沒有出租。忘了帶我可不管。"],
    "帽子と手袋と、ネックウォーマー。": ["A hat, gloves and a neck warmer.", "帽子、手套，還有脖圍。"],
    "……寒いとつらいから、ちゃんと持ってきて。": ["…Being cold is miserable, so don't forget them, okay?", "……冷到會很難受，要記得帶喔。"],
    "好きなものは？": ["What do you like?", "妳喜歡什麼？"],
    "雪山と、森。あと、温かい飲み物。": ["Snowy mountains. Forests. And hot drinks.", "雪山和森林。還有熱飲。"],
    "……べつに、普通でしょ。": ["…What? That's perfectly normal.", "……又沒什麼，很普通吧。"],
    "雪山と森と、滑ったあとの温かい飲み物。": ["Snowy mountains, forests, and a hot drink after riding.", "雪山、森林，還有滑完後的熱飲。"],
    "……いっしょに飲む？": ["…Want to have one together?", "……要一起喝嗎？"],
    "ボードの「8」は？": ["What's the “8” on your board?", "雪板上的「8」是？"],
    "8つ森の、8。": ["Yatsumori means “eight forests.” So, 8.", "8つ森的8。"],
    "……ほかに何があるの。": ["…What else would it be?", "……不然還會是什麼。"],
    "……気づいてくれたんだ。": ["…You noticed.", "……你有注意到啊。"],
    "窓ぎわで、こちらを見て話すやつもりん": ["Yatsumorin by the window, looking at you and talking", "在窗邊看著這裡說話的 Yatsumorin"],
    "夏は、何してるの？": ["What do you do in summer?", "夏天都在做什麼？"],
    "森にいる。": ["I'm in the forest.", "在森林裡。"],
    "……涼しいから。それだけ。": ["…It's cool in there. That's all.", "……因為很涼快。就這樣。"],
    "沢の音を、聞きに行くの。": ["I go to listen to the stream.", "我會去聽溪流的聲音。"],
    "……今度、いっしょに来る？": ["…Want to come along sometime?", "……下次要一起來嗎？"],
    "お店では、何を着てるの？": ["What do you wear at the shop?", "在店裡都穿什麼？"],
    "緑のエプロン。": ["A green apron.", "綠色的圍裙。"],
    "……じろじろ見ないで。": ["…Don't stare.", "……不要一直盯著看。"],
    "緑のエプロン。ポケットが大きいの。": ["A green apron. The pockets are huge.", "綠色的圍裙，口袋很大喔。"],
    "……似合ってる？": ["…Does it suit me?", "……適合我嗎？"],
    "……今日が何の日か、知ってる？": ["…Do you know what day it is today?", "……你知道今天是什麼日子嗎？"],
    とじる: ["Close", "關閉"],
    // 相棒
    "雪しぶきをあげて滑る、やつもりん": ["Yatsumorin carving through a spray of snow", "揚起雪花滑行的 Yatsumorin"],
    "「8」と木の絵が入ったスノーボードと、ブーツ": [
      "A snowboard with a big 8 and trees on it, and a pair of boots",
      "印有「8」和樹木圖案的雪板，以及雪靴",
    ],
    "いつもの相棒。": ["My trusty partner.", "一直以來的好夥伴。"],
    "「手入れは、毎日。……当然でしょ。」": ["“I look after it every day. …Obviously.”", "「每天都有保養。……當然的吧。」"],
    // 四季
    "雪山でも、街でも。": ["On the slopes and around town.", "在雪山，也在街頭。"],
    "季節がかわっても、いつものやつもりん。": ["Whatever the season, she's still Yatsumorin.", "不管什麼季節，都是平常的 Yatsumorin。"],
    "雪がとけたら、花の番。": ["When the snow melts, it's the flowers' turn.", "雪融了，就輪到花了。"],
    "春は、一目千本桜でお花見。": ["Spring: cherry blossoms at Hitome Senbonzakura.", "春天，在一目千本櫻賞花。"],
    "森の中は、涼しいから。": ["Because it's cool in the forest.", "因為森林裡很涼快。"],
    "夏の昼は、沢のそばを散歩。": ["Summer days: a walk by the stream.", "夏天的白天，在溪邊散步。"],
    "……べつに、待ってないし。": ["…Not that I was waiting.", "……我又沒有在期待。"],
    "12月8日は、誕生日。": ["December 8: her birthday.", "12月8日，是她的生日。"],
    "願いごとは、教えない。": ["My wish? Not telling.", "願望是什麼？不告訴你。"],
    "夏の夜は、仙台七夕まつり。": ["Summer night: the Sendai Tanabata Festival.", "夏夜，仙台七夕祭。"],
    "手袋は、二組もってきた。": ["I brought two pairs of gloves.", "手套，我帶了兩雙。"],
    "冬は、友だちと雪だるま。": ["Winter: building a snowman with a friend.", "冬天，和朋友堆雪人。"],
    "ブーツ、よし。": ["Boots, check.", "雪靴，OK。"],
    "朝は、道具の準備から。": ["Mornings start with getting the gear ready.", "早晨，從準備裝備開始。"],
    "……また来れば。": ["…Come back sometime.", "……下次再來啊。"],
    "夕方は、山小屋のテラスで。": ["Evening, on the lodge terrace.", "傍晚，在山屋的露台。"],
    "ココア、二つ買っちゃった。": ["I ended up buying two cocoas.", "熱可可，不小心買了兩杯。"],
    "滑ったあとの、ごほうび。": ["A treat after riding.", "滑完雪的獎勵。"],
    "次の冬も、ここで。": ["Next winter, too. Right here.", "下個冬天，也在這裡。"],
    "流れ星の夜。": ["A night of shooting stars.", "流星之夜。"],
    // ゲーム
    スノーボードのゲームの画面: ["The snowboard game", "單板滑雪的遊戲畫面"],
    ゲームの会話の画面: ["A conversation in the game", "遊戲的對話畫面"],
    "一緒に、": ["Head for the snow,", "一起，"],
    "雪山へ行く。": ["together.", "去雪山吧。"],
    "始めるたびに変わる、5つのストーリー。きみの返事で、結末も変わります。山頂から温泉街まで滑りおりる、スノーボードのゲームも。": [
      "Five stories, a different one each time you start. Your replies change the ending, too. Plus a snowboard run from the summit down to the onsen town.",
      "5個故事，每次開始都不一樣。你的回答，也會改變結局。還有從山頂一路滑到溫泉街的單板滑雪遊戲。",
    ],
    "クリアした人だけに、スマホの壁紙をプレゼント。全部で7枚。": ["Phone wallpapers, only for those who clear the game. Seven in all.", "過關的人，才能得到手機桌布。共7張。"],
    今すぐ遊ぶ: ["Play now", "馬上玩"],
    // マンガ
    "予約のしかたは、": ["How to book,", "預約方法，"],
    "マンガで。": ["in comics.", "看漫畫就懂。"],
    "身長は？　靴のサイズは？　初めての人が迷うことを、やつもりんが1話ずつ教えます。全10話。": [
      "Height? Shoe size? Yatsumorin explains the things first-timers wonder about, one episode at a time. 10 episodes in all.",
      "身高？鞋子尺寸？第一次來的人會疑惑的事，Yatsumorin 一話一話告訴你。共10話。",
    ],
    マンガを読む: ["Read the comics", "看漫畫"],
    予約案内マンガ第1話の一部: ["Part of episode 1 of the booking comic", "預約導覽漫畫第1話的一部分"],
    // 歌ってみた
    "ヘッドホンをつけて、マイクに向かって歌うやつもりん": ["Yatsumorin wearing headphones and singing into a microphone", "戴著耳機，對著麥克風唱歌的 Yatsumorin"],
    歌ってみた: ["Yatsumorin sings", "試著唱唱看"],
    "「……まだ、練習中。」": ["“…I'm still practicing.”", "「……還在練習啦。」"],
    // グッズ
    やつもりんのグッズ: ["Yatsumorin goods", "Yatsumorin 周邊商品"],
    準備中: ["Coming soon", "即將推出"],
    "できたら、ここでお知らせします。": ["We'll let you know here when they're ready.", "準備好後，會在這裡通知大家。"],
    // お店へ
    "雪山で、": ["I'll be waiting", "我在雪山，"],
    "待ってるから。": ["on the mountain.", "等你來。"],
    "8つ森レンタルは、宮城蔵王・遠刈田温泉のスキー・スノーボードレンタル店です。": [
      "Yatsumori Rental is a ski and snowboard rental shop in Togatta Onsen, Miyagi Zao.",
      "8つ森租借是位於宮城藏王・遠刈田溫泉的雙板・單板滑雪器材租借店。",
    ],
    "お店の入り口に立つ、緑のエプロンのやつもりん": ["Yatsumorin in a green apron at the shop entrance", "穿著綠色圍裙，站在店門口的 Yatsumorin"],
    "電話で予約 070-2472-3633": ["Call to book 070-2472-3633", "電話預約 070-2472-3633"],
    インスタで予約: ["Instagram DM", "Instagram 預約"],
    "インスタは「レンタル希望」とお送りください（24時間自動応答）。": [
      "You can also book by Instagram DM.",
      "也可以透過 Instagram 私訊預約。",
    ],
    "← 8つ森レンタルのHPへ": ["← Yatsumori Rental website", "← 8つ森租借官網"],
    "宮城県蔵王町 遠刈田温泉仲町16　8:00〜17:00（不定休）": [
      "16 Nakamachi, Togatta Onsen, Zao-machi, Miyagi. Open 8:00–17:00 (days off vary)",
      "宮城縣藏王町 遠刈田溫泉仲町16　8:00〜17:00（不定期公休）",
    ],
    "前の日の午後2時から、道具を受け取れます。お支払いは現金のみです。": [
      "You can pick up your gear from 2 PM the day before. Cash only.",
      "前一天下午2點起就能領取器材。付款方式僅限現金。",
    ],
    電話で予約: ["Call to book", "電話預約"],
    "© 8つ森レンタル": ["© Yatsumori Rental", "© 8つ森租借"],
    // かくれた8
    かくれた8: ["Hidden 8", "隱藏的8"],
    流れ星を見上げるやつもりん: ["Yatsumorin looking up at the shooting stars", "仰望流星的 Yatsumorin"],
    "8つ、全部見つけた。": ["You found all eight.", "8個，全都找到了。"],
    "「……ひまなの？　でも、ありがと。」": ["“…Got time to kill? Well, thanks.”", "「……你很閒嗎？不過，謝啦。」"],
  };
  let lang = window.yrLang ? window.yrLang() : "ja";
  const t = (s) => {
    // TX に無い文は、サイト共通の辞書（i18n.js）でも探す
    const o = lang === "ja" ? s : (TX[s] && TX[s][lang === "en" ? 0 : 1]) || (window.yrT ? window.yrT(s) : s);
    return lang === "en" ? o.replace(/…(?=\w)/g, "…\u2060") : o; // 「…」のあとで改行しない
  };
  // 「1行目<br>2行目」は、1行ずつ訳す
  const tt = (s) => s.split("<br>").map(t).join("<br>");
  // 言葉が変わったら、もう一度書き直すもの
  const redraw = [];
  const live = (f) => (redraw.push(f), f());

  // HTMLに書いてある文章と、絵の説明
  {
    const JP = /[ぁ-んァ-ヶ一-龥]/;
    const texts = [];
    const attrs = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const s = n.nodeValue.trim();
      if (JP.test(s) && !n.parentElement.closest("script,#say,#nm,#yr-lang")) texts.push([n, s]);
    }
    for (const e of all("[alt],[aria-label],[title]"))
      for (const a of ["alt", "aria-label", "title"]) if (JP.test(e.getAttribute(a))) attrs.push([e, a, e.getAttribute(a)]);
    const title = document.title;
    const pics = all("[data-l]");
    live(() => {
      document.title = t(title);
      for (const [n, s] of texts) n.nodeValue = t(s);
      for (const [e, a, s] of attrs) e.setAttribute(a, t(s));
      // 文字の入った絵は、言葉ごとに差し替える
      for (const p of pics) {
        const src = B + p.dataset.l + (lang === "ja" ? "" : "-" + lang) + ".webp?v=3";
        if (p.src !== src) p.src = src;
      }
    });
  }

  /* ── はじめの絵 ── */
  // ひとこと：時間と回数で変わる
  const now = new Date();
  const hr = now.getHours();
  const birthday = now.getMonth() === 11 && now.getDate() === 8;
  const says = [
    ...(birthday ? ["……今日が何の日か、知ってる？"] : []),
    hr >= 4 && hr < 10 ? "早いね。……えらいじゃん。" : hr > 21 || hr < 4 ? "もう寝なよ。朝、早いんでしょ。" : "……来たんだ。",
    "ちょうどリフト、空いてるよ。",
    "……手袋、ちゃんとした？",
    "一緒に滑る？　……いいけど。",
    "転んだら、手くらい貸すよ。",
    "ココア、2つ買っちゃったから。",
  ];
  let sn = 0;
  const say = () => ($("say").textContent = t(says[sn % says.length]));
  live(say);
  $("say").onclick = () => {
    sn++;
    say();
  };
  new ResizeObserver(() => $("top").style.setProperty("--hh", document.querySelector(".hero").offsetHeight + "px")).observe(
    document.querySelector(".hero"),
  );

  // 名前が1文字ずつ滑りこむ。英語と繁体字では、ローマ字を大きく出す
  let first = true;
  live(() => {
    const [name, sub] = lang === "ja" ? ["やつもりん", "YATSUMORIN"] : ["Yatsumorin", "やつもりん"];
    const wait = first ? 1.25 : 0;
    $("nm").setAttribute("aria-label", name);
    $("nm").innerHTML = [...name]
      .map((c, i) => `<i aria-hidden="true" style="animation-delay:${wait + (i * 0.45) / name.length}s">${c}</i>`)
      .join("");
    document.querySelector(".en").textContent = sub;
    first = false;
  });

  // ロープウェイ：3色のゴンドラが、やつもりんの後ろを通る（後ろに見えるしくみは、CSSの #lift）
  // ゴンドラ3つと、切りぬく形と、うしろの絵が、全部読めてから出す。1つでも読めなければ出さない
  const kv = document.querySelector("#top > img");
  Promise.all([
    ...["gondola-cabin.webp", "gondola-lime.webp", "gondola-teal.webp", "kv-behind.svg?v=1"].map((f) => pic(B + f)),
    new Promise((ok) => (kv.complete && kv.naturalWidth ? ok() : kv.addEventListener("load", ok, { once: true }))),
  ]).then((pics) => {
    const cabin = (f, k) =>
      `<g><image href="${pics[k].src}" x="-40" y="-6.6" width="80" height="115.7"/>${
        still
          ? ""
          : `<animateTransform attributeName="transform" type="rotate" values="-1.6;1.6;-1.6" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur="${4 + k * 0.6}s" repeatCount="indefinite"/>`
      }</g>`;
    const rope = $("cb");
    const len = rope.getTotalLength();
    const T = innerWidth < 720 ? 33 : 54;
    $("chairs").innerHTML = ["cabin", "lime", "teal"]
      .map((f, i) => {
        if (still) {
          const p = rope.getPointAtLength(len * (0.14 + i * 0.17));
          return `<g transform="translate(${p.x} ${p.y})">${cabin(f, i)}</g>`;
        }
        return `<g>${cabin(f, i)}<animateMotion dur="${T}s" begin="${-T * (i / 3 + 0.12)}s" repeatCount="indefinite" rotate="0"><mpath href="#cb"/></animateMotion></g>`;
      })
      .join("");
    for (const im of $("chairs").querySelectorAll("image")) im.addEventListener("error", () => im.remove());
    $("lift").style.webkitMaskImage = $("lift").style.maskImage = `url("${pics[3].src}")`;
    $("lift").classList.add("on");
    // 見えていない間は、止めておく
    new IntersectionObserver(([e]) => $("lift").firstElementChild[e.isIntersecting ? "unpauseAnimations" : "pauseAnimations"]?.()).observe($("top"));
  }, () => {});

  // 粉雪
  {
    const cv = $("snow");
    const cx = cv.getContext("2d");
    let W, H, flakes;
    const size = () => {
      W = cv.width = cv.clientWidth;
      H = cv.height = cv.clientHeight;
      flakes = Array.from({ length: Math.min(110, W / 9) }, (_, i) => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: i % 9 ? 1 + Math.random() * 2.4 : 4 + Math.random() * 5,
        s: 0.4 + Math.random(),
      }));
    };
    const draw = () => {
      cx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        const big = f.r > 4;
        cx.globalAlpha = big ? 0.45 : 0.85;
        cx.fillStyle = "#fff";
        cx.beginPath();
        cx.arc(f.x, f.y, f.r, 0, 7);
        cx.fill();
        f.y += f.s * (big ? 1.9 : 0.9);
        f.x -= f.s * (big ? 1.6 : 0.6);
        if (f.y > H + 9) f.y = -9;
        if (f.x < -9) f.x = W + 9;
      }
    };
    size();
    addEventListener("resize", size);
    draw();
    if (!still) {
      const loop = () => {
        if (scrollY < innerHeight) draw();
        requestAnimationFrame(loop);
      };
      loop();
    }
  }

  // 雪のかたまりがほどけて、絵が現れる
  if (still) {
    $("blk").remove();
    $("mk").remove();
  } else {
    const b = $("blk");
    const c = b.getContext("2d");
    const w = (b.width = b.clientWidth);
    const h = (b.height = b.clientHeight);
    const z = Math.max(34, w / 26);
    const cells = [];
    for (let y = 0; y < h; y += z)
      for (let x = 0; x < w; x += z)
        cells.push([x, y, Math.random() * 0.5 + (Math.hypot(x - w * 0.62, y - h * 0.4) / w) * 0.75, Math.random()]);
    const t0 = performance.now();
    const frame = (now) => {
      const s = (now - t0) / 1000 - 0.62;
      let left = false;
      c.clearRect(0, 0, w, h);
      for (const [x, y, d, r] of cells) {
        const k = Math.max(0, Math.min(1, (s - d) / 0.5));
        if (k >= 1) continue;
        left = true;
        const q = (z + 1) * (1 - k);
        c.save();
        c.translate(x + z / 2 - k * 90 * r, y + z / 2 + k * 150 * (r - 0.3));
        c.rotate(k * 1.6 * (r - 0.5));
        c.fillStyle =
          Math.hypot(x + z / 2 - w / 2, y + z / 2 - h / 2) < Math.min(w, h) * 0.36
            ? "#14283b"
            : r > 0.93
              ? "#b9da4c"
              : r > 0.86
                ? "#fff"
                : "#14283b";
        c.fillRect(-q / 2, -q / 2, q, q);
        c.restore();
      }
      b.classList.add("run");
      if (left) requestAnimationFrame(frame);
      else b.remove();
    };
    requestAnimationFrame(frame);
    setTimeout(() => $("mk").remove(), 1150);
  }
  $("mq").innerHTML = "SNOW<i>✳</i>FOREST<i>✳</i>SNOWBOARD<i>✳</i>YATSUMORIN<i>✳</i>EIGHT FOREST<i>✳</i>".repeat(6);

  // 近づくと、横から滑りこむ
  {
    const io = new IntersectionObserver((e) => e.forEach((x) => x.isIntersecting && x.target.classList.add("on")), {
      rootMargin: "0px 0px -12% 0px",
    });
    all(".rv").forEach((e) => io.observe(e));
  }

  // 文を1文字ずつ出す。場所は先に取っておくので、途中で行が動かない
  // on(i)＝i行めが始まった、beat(開いた口か)＝口の動き、end＝出し終わった。返す関数を呼ぶと、止まる
  const type = (box, voice, html, { on, beat, end } = {}) => {
    const lines = html.split("<br>");
    voice.textContent = lines.join(" ");
    box.innerHTML = lines
      .map((l) => `<span>${[...l].map((c) => (c === " " ? " " : `<i>${c === "&" ? "&amp;" : c === "<" ? "&lt;" : c}</i>`)).join("")}</span>`)
      .join("<br>");
    const q = [...box.children].filter((e) => e.tagName === "SPAN").map((e) => [...e.children]);
    if (still) {
      q.flat().forEach((e) => (e.className = "v"));
      on?.(q.length - 1);
      end?.();
      return () => {};
    }
    let row = 0;
    let i = 0;
    let rest = 0;
    on?.(0);
    const step = lang === "en" ? 7 : 3;
    const id = setInterval(
      () => {
        if (rest-- > 0) return;
        const e = q[row][i++];
        if (e) {
          e.className = "v";
          beat?.(!/[…。、.,？?！!♪]/.test(e.textContent) && Math.floor(i / step) % 2 === 0);
        }
        if (i >= q[row].length) {
          beat?.(false);
          i = 0;
          rest = 9;
          if (++row >= q.length) {
            clearInterval(id);
            end?.();
          } else on?.(row);
        }
      },
      lang === "en" ? 24 : 46,
    );
    return () => clearInterval(id);
  };

  /* ── やつもりんに聞く：ツン／デレ ──
     顔は、ask.webp の上に ask-p.webp の部品（照れ・とじた目・開いた口）を重ねて動かす。
     行ごとの顔： n＝いつもの顔、s＝照れ、c＝にっこり（目をとじる） */
  {
    const Q = [
      [
        "初めてでも大丈夫？",
        ["だめだった人、見たことない。<br>……靴のサイズだけ、先に教えて。", "nn"],
        ["最初の一本は、わたしも緊張したよ。<br>……まず、できるところからいこ。", "sc"],
      ],
      [
        "何を持っていけばいい？",
        ["帽子、手袋、ネックウォーマー。<br>貸してないから。忘れても知らない。", "nn"],
        ["帽子と手袋と、ネックウォーマー。<br>……寒いとつらいから、ちゃんと持ってきて。", "ns"],
      ],
      [
        "好きなものは？",
        ["雪山と、森。あと、温かい飲み物。<br>……べつに、普通でしょ。", "ns"],
        ["雪山と森と、滑ったあとの温かい飲み物。<br>……いっしょに飲む？", "cs"],
      ],
      ["ボードの「8」は？", ["8つ森の、8。<br>……ほかに何があるの。", "nn"], ["8つ森の、8。<br>……気づいてくれたんだ。", "ns"]],
      ["夏は、何してるの？", ["森にいる。<br>……涼しいから。それだけ。", "nn"], ["沢の音を、聞きに行くの。<br>……今度、いっしょに来る？", "cs"]],
      ["お店では、何を着てるの？", ["緑のエプロン。<br>……じろじろ見ないで。", "ns"], ["緑のエプロン。ポケットが大きいの。<br>……似合ってる？", "cs"]],
    ];
    const fw = document.querySelector("#fc .fw");
    let q = 0;
    let sweet = 0;
    let stop = () => {};
    let rest;
    let ready = false; // 画面に入るまでは、しゃべらない
    const look = (f) => {
      fw.classList.toggle("s", f === "s" || (f === "c" && !!sweet));
      fw.classList.toggle("c", f === "c");
    };
    const answer = () => {
      [...$("qs").children].forEach((b, i) => b.setAttribute("aria-pressed", i === q));
      $("tsun").setAttribute("aria-pressed", !sweet);
      $("dere").setAttribute("aria-pressed", !!sweet);
      stop();
      clearTimeout(rest);
      fw.classList.remove("o");
      if (!ready && !still) {
        $("tx").innerHTML = $("tl").textContent = "";
        return;
      }
      const [text, face] = Q[q][sweet + 1];
      stop = type($("tx"), $("tl"), tt(text), {
        on: (i) => look(face[i]),
        beat: (o) => fw.classList.toggle("o", o),
        // にっこりした目は、少しあとで開く
        end: () => (rest = setTimeout(() => look(sweet ? "s" : face.at(-1) === "s" ? "s" : "n"), 1700)),
      });
    };
    // いちばん長い答えに合わせて、ふきだしの高さを決めておく（答えるたびに、下が動かないように）
    const room = () => {
      const p = $("tx");
      const now = p.innerHTML;
      p.style.minHeight = "";
      const h = Q.flatMap((a) => [a[1][0], a[2][0]]).map((x) => ((p.innerHTML = tt(x)), p.offsetHeight));
      p.innerHTML = now;
      p.style.minHeight = Math.max(...h) + "px";
    };
    let wide = 0;
    new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      if (w !== wide) {
        wide = w;
        room();
      }
    }).observe($("tx"));
    document.fonts?.ready.then(room);
    live(() => {
      room();
      $("qs").innerHTML = Q.map((a) => `<button>${t(a[0])}</button>`).join("");
      [...$("qs").children].forEach((b, i) => (b.onclick = () => ask(i, sweet)));
      answer();
    });
    const ask = (i, s) => {
      q = i;
      sweet = s;
      ready = true;
      answer();
      // スマホ：押した質問を全部見せる。顔がかくれていたら、顔の所まで戻る
      const qs = $("qs");
      const b = qs.children[i];
      if (qs.scrollWidth > qs.clientWidth)
        qs.scrollTo({ left: b.offsetLeft - qs.offsetLeft - (qs.clientWidth - b.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
      const r = $("fc").getBoundingClientRect();
      if (r.top < 60 - r.height * 0.35) scrollBy({ top: r.top - 84, behavior: still ? "auto" : "smooth" });
    };
    $("tsun").onclick = () => ask(q, 0);
    $("dere").onclick = () => ask(q, 1);
    // 右のはしまで動かしたら、ぼかしを消す
    const edge = () => $("qs").classList.toggle("end", $("qs").scrollLeft + $("qs").clientWidth > $("qs").scrollWidth - 12);
    $("qs").addEventListener("scroll", edge, { passive: true });
    new ResizeObserver(edge).observe($("qs"));
    // 見えている間だけ、まばたきする
    let seen = false;
    new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        if (seen && !ready) {
          ready = true;
          answer();
        }
      },
      { threshold: 0.45 },
    ).observe($("fc"));
    if (!still) {
      const blink = () => {
        if (seen && !fw.classList.contains("c")) {
          fw.classList.add("b");
          setTimeout(() => fw.classList.remove("b"), 130);
        }
        setTimeout(blink, 2200 + Math.random() * 3600);
      };
      blink();
    }
  }

  /* ── 四季の絵：板の斜めラインでめくれる ── */
  {
    // 4つめと5つめ＝絵を切りとる位置（横％、たて％）。書かなければ、真ん中
    const A = [
      ["hanami", "雪がとけたら、花の番。", "春は、一目千本桜でお花見。"],
      ["forest", "森の中は、涼しいから。", "夏の昼は、沢のそばを散歩。"],
      ["tanabata", "願いごとは、教えない。", "夏の夜は、仙台七夕まつり。"],
      ["cake", "……べつに、待ってないし。", "12月8日は、誕生日。", 36, 72],
      ["snowman", "手袋は、二組もってきた。", "冬は、友だちと雪だるま。"],
      ["rental", "ブーツ、よし。", "朝は、道具の準備から。", 84],
      ["dusk", "……また来れば。", "夕方は、山小屋のテラスで。", 80],
      ["sunset", "ココア、二つ買っちゃった。", "滑ったあとの、ごほうび。"],
      ["night", "次の冬も、ここで。", "流れ星の夜。"],
    ];
    const po = $("po");
    const line = po.querySelector("s");
    // 今の季節の絵から始める（1〜12月。誕生日はケーキ）
    let at = birthday ? 3 : [4, 4, 0, 0, 1, 1, 2, 2, 8, 8, 8, 4][now.getMonth()];
    let on = -1; // いま出ている絵
    let wait = -1; // 読んでいるとちゅうの絵
    let hop = 1; // 読めない絵は、とばす
    let near = false; // 近くまで来たら読みはじめ、離れたら止める
    let auto;
    $("th").innerHTML = A.map(
      (a) => `<button aria-pressed="false"><img loading="lazy" src="${B}${a[0]}.webp" alt="" style="object-position:${a[3] ?? 50}% ${a[4] ?? 25}%"></button>`,
    ).join("");
    const words = () => {
      po.querySelector("b").textContent = t(A[at][1]);
      po.querySelector("em").textContent = t(A[at][2]);
      const im = [...po.querySelectorAll("img")].pop();
      if (im) im.alt = t(A[at][2]);
    };
    const show = async (i, byHand) => {
      if (byHand) clearInterval(auto);
      if (i === on || i === wait) return;
      // 絵が読めてから、入れかえる（読めるまでは、前の絵のまま）
      wait = i;
      const im = await pic(`${B}${A[i][0]}.webp`).catch(() => {});
      if (wait !== i) return;
      wait = -1;
      hop = im ? 1 : hop + 1;
      if (!im) return;
      at = on = i;
      im.className = "new";
      im.style.objectPosition = `${A[i][3] ?? 50}% ${A[i][4] ?? 30}%`;
      po.insertBefore(im, po.querySelector("b"));
      line.className = "";
      void line.offsetWidth;
      line.className = still ? "" : "go";
      words();
      setTimeout(() => [...po.querySelectorAll("img")].slice(0, -1).forEach((x) => x.remove()), 900);
      [...$("th").children].forEach((b, j) => b.setAttribute("aria-pressed", j === i));
      // スマホでは、えらんだ小さい絵が見える所まで、横に動かす
      const th = $("th");
      const b = th.children[i];
      if (th.scrollWidth > th.clientWidth)
        th.scrollTo({ left: b.offsetLeft - th.offsetLeft - (th.clientWidth - b.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
    };
    new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near && on < 0) show(at);
      },
      { rootMargin: "500px" },
    ).observe(po);
    live(() => {
      [...$("th").children].forEach((b, i) => b.setAttribute("aria-label", t(A[i][2])));
      words();
    });
    [...$("th").children].forEach((b, i) => (b.onclick = () => show(i, true)));
    if (!still) auto = setInterval(() => near && show((at + hop) % A.length), 5200);
  }

  /* ── かくれた8をさがせ ── */
  {
    let n = 0;
    const count = () => {
      if (n) $("cnt").textContent = `${t("かくれた8")}　${n} / 8`;
    };
    all(".h8").forEach((b) => {
      b.textContent = "8";
      b.onclick = () => {
        if (b.classList.contains("on")) return;
        b.classList.add("on");
        n++;
        count();
        $("cnt").className = "on";
        if (n === 8) setTimeout(() => $("fin").showModal(), 500);
      };
    });
    live(() => {
      all(".h8").forEach((b) => b.setAttribute("aria-label", t("かくれた8")));
      count();
    });
    $("fin").onclick = (e) => (e.target === $("fin") || e.target.closest("button")) && $("fin").close();
  }

  /* ── 温泉街の夜 ── */
  {
    let seed = 7;
    const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let o = "";
    for (let x = -10; x < 1610;) {
      const w = 60 + R() * 70;
      const h = 46 + R() * 70;
      const y = 190 - h;
      o += `<path d="M${x} 190V${y}L${x + w / 2} ${y - 26}L${x + w} ${y}V190Z" fill="#0b1826"/><path d="M${x - 5} ${y + 2}L${x + w / 2} ${y - 28}L${x + w + 5} ${y + 2}L${x + w / 2} ${y - 18}Z" fill="#dfe9f3"/>`;
      for (let a = x + 12; a < x + w - 16; a += 22)
        for (let b = y + 14; b < 176; b += 26) if (R() > 0.35) o += `<rect x="${a}" y="${b}" width="11" height="13" fill="#ffd37a"/>`;
      x += w + 4 + R() * 26;
    }
    $("town").innerHTML = o;
  }

  /* ── 滑った跡：下へ動かすと伸びる ── */
  {
    const main = document.querySelector("main");
    let len = 0;
    let start = 0;
    let end = 0;
    const move = () => {
      const k = still ? 1 : Math.max(0, Math.min(1, (scrollY + innerHeight * 0.72 - start) / (end - start)));
      $("t1").style.strokeDashoffset = $("t2").style.strokeDashoffset = len * (1 - k);
      if (!still) {
        const r = $("gear").getBoundingClientRect();
        $("gear").style.setProperty("--py", Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)) * -6 + "%");
      }
      $("hd").className = scrollY > innerHeight * 0.8 ? "on" : "";
      $("bar").className = scrollY > innerHeight * 1.6 ? "on" : "";
    };
    const lay = () => {
      const w = main.clientWidth;
      const h = main.offsetHeight;
      const top = (e) => e.getBoundingClientRect().top + scrollY - main.offsetTop;
      const st = $("game").offsetTop + 10;
      const en = top($("town")) + 60;
      const x0 = Math.max(9, (w - 1200) / 4 - 10);
      const X = [x0, w - x0];
      const g = w < 821 ? 46 : 78;
      $("t1").setAttribute("stroke-width", w < 821 ? 5 : 8);
      $("trail").setAttribute("viewBox", `0 0 ${w} ${h}`);
      let d = `M${w * 0.5} ${st + 10}C${w * 0.5} ${st + 34} ${X[0]} ${st + 16} ${X[0]} ${st + 120}`;
      let y = st + 120;
      let k = 0;
      // 場面の切れ目だけで左右に渡り、文字の上は通らない
      for (const id of ["who", "gear", "seasons", "manga", "sing", "goods", "ready", "town"]) {
        const last = id === "town";
        const b = last ? en - 40 : top($(id));
        const a = b - g;
        const m = Math.max(6, x0 * 0.35);
        const dir = k ? -1 : 1;
        const n = Math.max(1, Math.round((a - y) / 420));
        const q = (a - y) / n;
        for (let i = 0; i < n; i++) {
          const yy = y + q * i;
          d += `C${X[k] + dir * m} ${yy + q * 0.3} ${X[k] - dir * m * 0.6} ${yy + q * 0.7} ${X[k]} ${yy + q}`;
        }
        k ^= 1;
        const nx = last ? w * 0.5 : X[k];
        const yb = last ? en : b + g;
        d += `C${X[k ^ 1]} ${b} ${nx} ${b} ${nx} ${yb}`;
        y = yb;
      }
      for (const p of ["t1", "t2"]) {
        $(p).setAttribute("d", d);
        len = $(p).getTotalLength();
        $(p).style.strokeDasharray = len;
      }
      $("t2").setAttribute("transform", "translate(9 0)");
      start = st;
      end = en;
      move();
    };
    addEventListener("scroll", move, { passive: true });
    new ResizeObserver(lay).observe(main);
  }

  // 言葉のボタンが押されたら、書き直す
  document.addEventListener("yr:langchange", (e) => {
    lang = e.detail.lang;
    redraw.forEach((f) => f());
  });
})();
