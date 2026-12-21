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


  // カップのステッカー（Figma Make 案から）。白い太い縁取り＋茶色の細い線で、型抜きシールに見せる
  // variant: gold / mint / blue（紙吹雪の3色）。pos は位置と大きさ・傾きの指定
  const STICKER = {
    gold: { tone: "var(--confetti-gold)", shape: "M13 23C13 15 26 11 49 11s37 4 37 12l-2 9-5 4-9 63c-2 8-40 8-42 0l-9-63-5-4Z" },
    mint: { tone: "var(--confetti-mint)", shape: "M7 43C7 31 24 24 50 24s43 7 43 19v10l-6 6-10 25c-5 11-49 11-54 0L13 59l-6-6Z" },
    blue: { tone: "var(--confetti-blue)", shape: "M18 25C18 17 30 12 49 12s31 5 31 13v8l-5 5-6 60c-1 7-39 7-40 0l-6-60-5-5Z" }
  };
  window.renderSticker = (variant, pos = {}) => {
    const { tone, shape } = STICKER[variant];
    const st = [];
    ["left", "right", "top", "bottom"].forEach((k) => { if (pos[k] !== undefined) st.push(`${k}:${pos[k]}px`); });
    if (pos.w) st.push(`width:${pos.w}px`);
    if (pos.rot) st.push(`rotate:${pos.rot}deg`);
    if (pos.z) st.push(`z-index:${pos.z}`);
    if (pos.style) st.push(pos.style);
    const inner = variant === "mint"
      ? `<ellipse cx="50" cy="43" rx="42" ry="18" fill="var(--color-surface)"/><ellipse cx="50" cy="43" rx="33" ry="12" fill="${tone}"/>
         <path d="M49 50c-20 0-19-11-2-12 14-1 19 7 7 8-7 0-8-3-3-4" fill="none"/><path d="M13 59c14 13 61 13 74 0M21 76c13 9 45 9 58 0" fill="none"/><path d="m33 72 2 6m15-5v7m17-8-2 6"/>`
      : `<ellipse cx="49" cy="24" rx="${variant === "gold" ? 36 : 30}" ry="12" fill="var(--color-surface)"/><path d="M30 25q7-8 15 0t15 0q5-6 10-2M20 37q29 11 58 0" fill="none"/>` +
        (variant === "gold"
          ? `<path d="M23 55c13-3 18 8 29 6 12-2 16-12 24-11l-5 33c-8 2-13 11-26 9-8-1-14-5-17-5Z" fill="var(--color-surface)"/><path d="M34 75c5-6 9-6 14-1s9 4 16-4m-28 11c5-5 9-4 13-1s8 2 13-3" fill="none"/>`
          : `<path d="M25 49q24 8 48 0M28 87q21 8 42 0M34 93v5m10-3v5m10-5v5m10-7v5" fill="none"/><path d="M49 55c3 9 6 12 16 15-10 3-13 6-16 15-3-9-6-12-16-15 10-3 13-6 16-15Z" fill="var(--color-surface)"/><circle cx="49" cy="70" r="3" fill="var(--confetti-gold)"/>`);
    return `<svg class="sticker${pos.flow ? " is-flow" : ""}" viewBox="0 0 100 112" aria-hidden="true" style="${st.join(";")}">
      <path d="${shape}" fill="${tone}" stroke="var(--color-surface)" stroke-width="12" stroke-linejoin="round"/>
      <path d="${shape}" fill="${tone}" stroke="var(--color-on-surface)" stroke-width="2.4" stroke-linejoin="round"/>
      <g stroke="var(--color-on-surface)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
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
    `<span class="pkg ${size}"><img src="assets/cup-placeholder.svg" alt="">${item && item.fukkoku ? '<span class="seal">復刻</span>' : ""}</span>`;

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

    window.openItem = (id, opts = {}) => {
      const it = findItem(id);
      if (!it) return;
      card.className = "card" + (opts.souvenir ? " is-souvenir" : "");
      card.innerHTML = `
        <div class="popup-cups" aria-hidden="true">
          ${renderSticker("mint", { left: 0, top: -8, w: 44, rot: -21 })}
          ${renderSticker(opts.souvenir ? "blue" : "gold", { left: 32, top: -4, w: 28, rot: 18 })}
          ${renderSticker(opts.souvenir ? "gold" : "blue", { right: 0, top: -8, w: 40, rot: 15 })}
        </div>
        <div class="head">
          ${renderPkg(it, "is-large")}
          <div class="name-year">
            <p class="t-name" id="popup-name">${escapeHtml(it.name)}</p>
            <p class="t-note">${it.year}年発売</p>
          </div>
        </div>
        <p class="t-body">${escapeHtml(it.desc)}</p>
        <div class="cm-box"><button class="cm" type="button">${icon("play")}<span>当時のCMを再生</span></button></div>`;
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
