// 共通の部品（アイコン、ヘッダーとメニュー、パッケージ、商品紹介のポップアップ）
(function () {
  // アイコン：Lucide（ISC License）
  const ICON_PATHS = {
    "menu": '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    "x": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "play": '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>'
  };
  window.icon = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name]}</svg>`;


  // カップのステッカー（GPTで作った、当時のカップ麺の実写ステッカー。白いフチつき・背景透明）
  // 呼ばれた順に8種類を順番に使うので、近くに同じ絵が並ばない。
  // 1つ目の引数（gold / mint / blue）は、前の絵のステッカーの名残で、今は使っていない
  const STICKER_IMGS = ["seishun-chashu", "daikichi", "ippei-chan", "pork-chowder", "seishun-corn", "spicy-curry", "butahotatedori", "peyoung-noodle"];
  let stickerTurn = 0;
  window.renderSticker = (_variant, pos = {}) => {
    const name = STICKER_IMGS[stickerTurn++ % STICKER_IMGS.length];
    const st = [];
    ["left", "right", "top", "bottom"].forEach((k) => { if (pos[k] !== undefined) st.push(`${k}:${pos[k]}px`); });
    if (pos.w) st.push(`width:${pos.w}px`);
    if (pos.rot) st.push(`rotate:${pos.rot}deg`);
    if (pos.z) st.push(`z-index:${pos.z}`);
    if (pos.style) st.push(pos.style);
    return `<img class="sticker${pos.flow ? " is-flow" : ""}" src="assets/stickers/${name}.webp" alt="" aria-hidden="true" draggable="false" style="${st.join(";")}">`;
  };
  // 小さなキラキラ（色は currentColor）
  window.renderSpark = (cls = "") =>
    `<svg class="spark ${cls}" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1c0 9-6 15-15 15 9 0 15 6 15 15 0-9 6-15 15-15C22 16 16 10 16 1Z" fill="currentColor"/></svg>`;

  window.escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ヘッダー（右上に三本線）と、画面全体に開くメニュー
  window.renderHeader = () => `
    <header class="site-header">
      <button class="menu-button" type="button" aria-label="メニューを開く" aria-expanded="false" aria-controls="site-menu">${icon("menu")}</button>
    </header>
    <nav class="site-menu" id="site-menu" aria-label="メニュー" hidden>
      <div class="menu-bar"><button class="menu-close" type="button" aria-label="メニューを閉じる">${icon("x")}</button></div>
      <ul>
        <li><a href="index.html#shop">Shop</a></li>
        <li><a href="index.html#museum">Museum &amp; Free Space</a></li>
        <li><a href="index.html#history">History</a></li>
      </ul>
      <hr>
      <ul>
        <li><a href="furikaeru.html">55年を振り返る</a></li>
        <li><a href="rekidai.html">歴代のラーメンを見る</a></li>
      </ul>
      <div class="menu-cups" aria-hidden="true">
        ${renderSticker("mint", { left: 0, top: 16, w: 40, rot: -25 })}
        ${renderSticker("blue", { left: 28, top: -8, w: 32, rot: 12 })}
        ${renderSpark("is-gold")}
        ${renderSticker("gold", { w: 61, rot: -20, z: 1, flow: true, style: "margin-right:-8px" })}
        ${renderSticker("mint", { w: 70, rot: 6, z: 2, flow: true, style: "margin:20px -12px 0 0" })}
        ${renderSticker("blue", { w: 60, rot: 21, flow: true })}
        ${renderSpark("is-blue is-up")}
      </div>
    </nav>`;

  window.setupMenu = () => {
    const menu = document.getElementById("site-menu");
    const openBtn = document.querySelector(".menu-button");
    const open = () => { menu.hidden = false; openBtn.setAttribute("aria-expanded", "true"); lockScroll(true); menu.querySelector(".menu-close").focus(); };
    const close = () => { menu.hidden = true; openBtn.setAttribute("aria-expanded", "false"); lockScroll(false); };
    openBtn.addEventListener("click", open);
    menu.querySelector(".menu-close").addEventListener("click", close);
    // 押したらメニューを閉じてから移る（同じページの中の移動でも閉じる）
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) close(); });
  };

  window.lockScroll = (on) => document.documentElement.classList.toggle("is-locked", on);

  // ファーストビューの絵（仮）：棚に当時のパッケージが並ぶ。358×420 の比率、3段×4個
  window.renderShelf = () => {
    let html = '<div class="shelf" role="img" aria-label="当時のパッケージが並ぶ棚（仮の絵）">';
    const rowH = 420 / 3;
    for (let r = 0; r < 3; r++) {
      const boardTop = rowH * (r + 1) - 14;
      html += `<div class="board" style="top:${(boardTop / 420) * 100}%"></div>`;
      for (let c = 0; c < 4; c++) {
        html += `<img class="cup" src="assets/cup-placeholder.svg" alt="" style="left:${((22 + c * 84) / 358) * 100}%;top:${((boardTop - 80) / 420) * 100}%">`;
      }
    }
    return html + "</div>";
  };

  // パッケージ（画像は仮）。復刻はシールつき
  window.renderPkg = (item, size = "") =>
    `<span class="pkg ${size}${item && item.img ? " has-img" : ""}"><img src="${item && item.img ? item.img : "assets/cup-placeholder.svg"}" alt="">${item && item.fukkoku ? '<span class="seal">復刻</span>' : ""}</span>`;

  // 商品紹介のポップアップ（一覧・CM・パッケージの帯から開く。QRから来たときは「おみやげ」の形で開く）
  window.setupItemPopup = () => {
    const el = document.createElement("div");
    el.className = "popup";
    el.innerHTML = `<div class="scrim"></div><div class="card" role="dialog" aria-modal="true" aria-labelledby="popup-name"></div>`;
    document.body.appendChild(el);
    const card = el.querySelector(".card");
    const close = () => { el.classList.remove("is-open"); lockScroll(false); };
    el.querySelector(".scrim").addEventListener("click", close);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && el.classList.contains("is-open")) close(); });

    // 当時のCMの帯に出ている一杯なら、帯と同じサムネイルをCMの枠に出す
    const cmButton = (id) => {
      const n = (window.CM_ITEMS || []).indexOf(id);
      const thumb = n >= 0 && window.CM_THUMBS ? CM_THUMBS[n] : "";
      const label = `<span class="cm-label">${icon("play")}<span>当時のCMを再生</span></span>`;
      return thumb
        ? `<button class="cm has-thumb" type="button" style="background-image:url('${thumb}')">${label}</button>`
        : `<button class="cm" type="button">${label}</button>`;
    };

    window.openItem = (id, opts = {}) => {
      const it = findItem(id);
      if (!it) return;
      card.className = "card" + (opts.souvenir ? " is-souvenir" : "");
      card.innerHTML = `
        <div class="head">
          ${renderPkg(it, "is-large")}
          <div class="name-year">
            <p class="t-name" id="popup-name">${escapeHtml(it.name).split(" ").map((w) => `<span class="name-line">${w}</span>`).join("")}</p>
            <p class="t-note">${it.year}年発売</p>
          </div>
        </div>
        <p class="t-body">${escapeHtml(it.desc)}</p>
        <div class="cm-box">${cmButton(id)}</div>`;
      // 「とじる」ボタンは置かない。ポップアップの外（暗い幕）を押すか、Esc で閉じる
      el.classList.add("is-open");
      lockScroll(true);
      card.setAttribute("tabindex", "-1");
      card.focus({ preventScroll: true });
    };

    // data-item を持つものを押すと開く
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-item]");
      if (t) openItem(t.dataset.item);
    });
  };
})();

// スクロールで中身をふわっと出す（.reveal の要素が画面に入ったら .is-visible を付ける）
window.setupReveal = () => {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("is-visible")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  els.forEach((el) => io.observe(el));
};
