// 最新の投稿。assets/data/topics.json を読んで表示する（オーナー用エディタの「最新の投稿」が書き込む）。
// 0件・読み込み失敗のときは、トップの欄ごと出さない。
// 投稿1件 = {id, date:"YYYY-MM-DD", title, text, img:"assets/img/topics/ の中のファイル名", url:"リンク（インスタ・YouTube・ほかのサイト）", pos:"横 縦"（写真の見せる位置％・省略可）}（新しい順。img と url はどちらかだけでもよい）
// window.YR_TOPICS はエディタのプレビュー専用（{posts, id}。公開前の内容を表示する）。
(function () {
  var ROOT = new URL("../../", document.currentScript.src).href;
  var PV = window.YR_TOPICS || null;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function own(e) { e.setAttribute("data-no-i18n", ""); return e; } // オーナーが書いた文は翻訳辞書にかけない
  function photo(p, cls) {
    var i = own(el("img", cls));
    i.src = /^data:/.test(p.img) ? p.img : ROOT + "assets/img/topics/" + p.img;
    i.alt = p.title || "";
    var m = /^(\d{1,3}) (\d{1,3})$/.exec(p.pos || ""); // 切り抜きの位置（横 縦 の％）
    if (m) i.style.objectPosition = m[1] + "% " + m[2] + "%";
    return i;
  }
  function dateText(p) { return String(p.date || "").replace(/-/g, "."); }
  function safeUrl(u) { try { u = new URL(u); return /^https?:$/.test(u.protocol) ? u.href : ""; } catch (_) { return ""; } }
  function isIg(u) { return /^https:\/\/www\.instagram\.com\/(p|reel|tv)\/[\w-]+\/$/.test(u); }
  function ytId(u) { var m = /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(u); return m ? m[1] : ""; }
  function ytThumb(id, cls) { var i = own(el("img", cls)); i.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"; i.alt = "YouTube"; return i; }
  function link(u, cls, text) { var a = el("a", cls, text); a.href = u; a.target = "_blank"; a.rel = "noopener"; return a; }
  // 文章の中の https://… を、押せるリンクにする
  function bodyText(text) {
    var p = own(el("p", "tp-text")), re = /https?:\/\/[\w\-.~:\/?#\[\]@!$&'()*+,;=%]+/g, at = 0, m;
    while ((m = re.exec(text))) {
      var u = m[0].replace(/[.,;:!?)\]]+$/, "");
      p.appendChild(document.createTextNode(text.slice(at, m.index)));
      p.appendChild(safeUrl(u) ? link(u, "", u) : document.createTextNode(u));
      at = re.lastIndex = m.index + u.length;
    }
    p.appendChild(document.createTextNode(text.slice(at)));
    return p;
  }
  function grid(posts, base) {
    var g = el("div", "tp-grid tp-n" + Math.min(posts.length, 3));
    posts.forEach(function (p) {
      var a = el("a", "tp-tile");
      a.href = base + "?id=" + encodeURIComponent(p.id);
      a.setAttribute("data-id", p.id);
      var ph = el("span", "tp-ph");
      if (p.img) ph.appendChild(photo(p));
      else {
        var u = safeUrl(p.url);
        if (ytId(u)) ph.appendChild(ytThumb(ytId(u)));
        else { ph.className += " tp-noimg" + (isIg(u) ? "" : " tp-link"); ph.appendChild(own(el("b", "", isIg(u) ? "Instagram" : u ? new URL(u).hostname.replace(/^www\./, "") : ""))); }
      }
      a.appendChild(ph);
      var tx = el("span", "tp-tx");
      tx.appendChild(el("span", "tp-date", dateText(p)));
      tx.appendChild(own(el("span", "tp-cap", p.title)));
      if (p.text) tx.appendChild(own(el("span", "tp-ex", p.text.replace(/\s+/g, " ").slice(0, 120))));
      a.appendChild(tx);
      g.appendChild(a);
    });
    return g;
  }

  // YouTubeの動画（エディタのプレビューでは再生できないので、画像だけ出す）
  function video(url, id) {
    if (PV) { var a = link(url, "tp-video"); a.appendChild(ytThumb(id)); return a; }
    var f = el("iframe", "tp-video" + (/\/shorts\//.test(url) ? " tp-short" : ""));
    f.src = "https://www.youtube-nocookie.com/embed/" + id; f.title = "YouTube"; f.loading = "lazy";
    f.allow = "encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    return f;
  }
  // インスタ公式の埋め込み表示。高さはインスタ側から届く数字に合わせる
  function embed(url) {
    var f = el("iframe", "tp-embed");
    f.src = url + "embed/"; f.title = "Instagram"; f.setAttribute("scrolling", "no");
    window.addEventListener("message", function (e) {
      if (e.origin !== "https://www.instagram.com" || e.source !== f.contentWindow) return;
      try {
        var d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (d.type === "MEASURE" && d.details.height > 100) f.style.height = d.details.height + "px";
      } catch (_) {}
    });
    return f;
  }

  var top = document.getElementById("yr-topics");
  var page = document.getElementById("tp-article");

  function renderTop(posts) {
    if (!posts.length) return;
    var slot = top.querySelector(".tp-grid");
    slot.parentNode.replaceChild(grid(posts.slice(0, 3), "pages/topics.html"), slot);
    top.querySelector(".tp-all").hidden = posts.length <= 3;
    top.hidden = false;
  }
  function renderPage(posts) {
    var id = PV ? PV.id : new URLSearchParams(location.search).get("id");
    var p = id && posts.filter(function (x) { return x.id === id; })[0];
    page.textContent = "";
    if (p) {
      var url = safeUrl(p.url), ig = isIg(url), yt = ytId(url);
      if (p.img) page.appendChild(photo(p, "tp-photo"));
      else if (ig) page.appendChild(embed(url));
      if (yt) page.appendChild(video(url, yt));
      page.appendChild(el("p", "tp-when", dateText(p)));
      page.appendChild(own(el("h1", "tp-title", p.title)));
      if (p.text) page.appendChild(bodyText(p.text));
      if (url) page.appendChild(link(url, "tp-ig" + (ig ? "" : " tp-go"), ig ? "Instagramでこの投稿を見る" : yt ? "YouTubeで見る" : "リンク先を見る"));
      var rest = posts.filter(function (x) { return x !== p; });
      if (rest.length) {
        page.appendChild(el("h2", "tp-more-h", "ほかの投稿"));
        page.appendChild(grid(rest.slice(0, 3), "topics.html"));
        if (rest.length > 3) {
          var all = el("a", "tp-all", "投稿の一覧を見る");
          all.href = "topics.html";
          page.appendChild(all);
        }
      }
      return;
    }
    if (id || !posts.length) page.appendChild(el("p", "tp-msg", id ? "この投稿は見つかりませんでした。" : "投稿はまだありません。"));
    if (posts.length) page.appendChild(grid(posts, "topics.html"));
  }

  if (!top && !page) return;
  (PV ? Promise.resolve(PV) : fetch(ROOT + "assets/data/topics.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); }))
    .then(function (d) { return d.posts || []; })
    .catch(function () { return []; })
    .then(function (posts) { if (top) renderTop(posts); if (page) renderPage(posts); });
})();
