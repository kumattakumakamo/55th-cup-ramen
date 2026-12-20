// 共通の部品（アイコン、タブ、棚の絵、一杯の紹介）
(function () {
  // アイコン：Lucide（ISC License）
  const ICON_PATHS = {
    "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-up": '<path d="m18 15-6-6-6 6"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    "play": '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>'
  };
  window.icon = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name]}</svg>`;

  window.escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // タブ
  window.renderTabs = (current) => {
    const tabs = [["index.html", "55周年", "top"], ["ano-koro.html", "あの頃のカップラーメン", "ano"], ["shop.html", "ショップ", "shop"]];
    return `<nav class="tabs" aria-label="ページ">${tabs
      .map(([href, label, key]) => `<a href="${href}"${key === current ? ' aria-current="page"' : ""}>${label}</a>`)
      .join("")}</nav>`;
  };

  // 棚の絵（仮）：358×420 の比率、3段×4個
  window.renderShelf = () => {
    let html = '<div class="shelf" role="img" aria-label="当時のパッケージが並ぶ棚（仮の絵）">';
    const rowH = 420 / 3;
    for (let r = 0; r < 3; r++) {
      const boardTop = rowH * (r + 1) - 14;
      html += `<div class="board" style="top:${(boardTop / 420) * 100}%"></div>`;
      for (let c = 0; c < 4; c++) {
        const left = 22 + c * 84;
        const top = boardTop - 80;
        html += `<img class="cup" src="assets/cup-placeholder.svg" alt="" style="left:${(left / 358) * 100}%;top:${(top / 420) * 100}%">`;
      }
    }
    return html + "</div>";
  };

  window.renderPkg = () => '<div class="pkg"><img src="assets/cup-placeholder.svg" alt=""></div>';

  // 一杯の紹介
  window.renderCupCard = (item, opts = {}) => {
    const tag = opts.href ? "a" : "button";
    const attr = opts.href ? `href="${opts.href}"` : `type="button" data-item="${item.id}"`;
    return `<${tag} class="cup-card" ${attr}>
      ${renderPkg()}
      <span class="info">
        <span class="t-name" style="display:block">${escapeHtml(item.name)}</span>
        <span class="t-note" style="display:block">${item.year}年発売</span>
        <span class="desc" style="display:block">${escapeHtml(item.short)}</span>
      </span>
    </${tag}>`;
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
