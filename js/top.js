// 55周年のページだけの動き
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 右から左へ流れ続ける帯：同じ並びを2回つなげて、半分動いたら最初に戻す
  const fillMarquee = (id, html) => {
    const track = document.querySelector(`#${id} .marquee-track`);
    track.innerHTML = html + html.replace(/data-item=/g, 'aria-hidden="true" tabindex="-1" data-item=');
  };
  fillMarquee("cm-marquee", CM_ITEMS.map((id) => {
    const it = findItem(id);
    return `<button class="cm-thumb" type="button" data-item="${it.id}" aria-label="${escapeHtml(it.name)}のCM">
      <span class="thumb">${icon("play")}</span></button>`;
  }).join(""));
  fillMarquee("pkg-marquee", LINEUP_ITEMS.map((id) => {
    const it = findItem(id);
    return `<button class="pkg-thumb" type="button" data-item="${it.id}" aria-label="${escapeHtml(it.name)}">${renderPkg(it)}</button>`;
  }).join(""));

  // 3枚の写真が自動でゆっくり切り替わるスライドショー（下の3点で今が何枚目かを示す）
  const setupSlides = (id, photos) => {
    const box = document.getElementById(id);
    box.innerHTML = `<div class="slides">${photos.map((p, i) => `<div class="slide placeholder${i === 0 ? " is-current" : ""}">写真：${escapeHtml(p)}</div>`).join("")}</div>
      <div class="dots" aria-hidden="true">${photos.map((_, i) => `<span${i === 0 ? ' class="is-current"' : ""}></span>`).join("")}</div>`;
    if (reduce) return;
    const slides = box.querySelectorAll(".slide"), dots = box.querySelectorAll(".dots span");
    let n = 0;
    setInterval(() => {
      slides[n].classList.remove("is-current"); dots[n].classList.remove("is-current");
      n = (n + 1) % photos.length;
      slides[n].classList.add("is-current"); dots[n].classList.add("is-current");
    }, 4500);
  };
  setupSlides("shop-slides", SHOP_PHOTOS);
  setupSlides("museum-slides", MUSEUM_PHOTOS);

  // History：テレビの枠は画面に止まり、スクロールすると中の映像がチャンネルを替えるように下から上へ切り替わる
  const scroller = document.getElementById("tv-scroller");
  const strip = scroller.querySelector(".tv-strip");
  const yearEl = scroller.querySelector(".tv-year"), textEl = scroller.querySelector(".tv-text");
  const count = TV_CHANNELS.length + 1; // 6つ目は「もっと見る」
  strip.innerHTML = TV_CHANNELS.map((c) => `<div class="channel placeholder">${escapeHtml(c.screen)}</div>`).join("")
    + `<a class="channel more" href="furikaeru.html">もっと見る →</a>`;
  scroller.style.setProperty("--channels", count);
  let current = -1;
  const show = (i) => {
    if (i === current) return;
    current = i;
    strip.style.transform = `translateY(${-i * 100}%)`;
    strip.querySelectorAll(".channel").forEach((c, k) => {
      c.toggleAttribute("inert", k !== i);
    });
    const c = TV_CHANNELS[i];
    scroller.classList.toggle("is-last", !c);
    yearEl.textContent = c ? c.year : "";
    textEl.textContent = c ? c.text : "";
  };
  const onScroll = () => {
    const r = scroller.getBoundingClientRect();
    const sticky = scroller.querySelector(".tv-sticky");
    const range = r.height - sticky.offsetHeight;
    const top = parseFloat(getComputedStyle(sticky).top) || 0;
    const p = Math.min(Math.max((top - r.top) / range, 0), 0.999);
    show(Math.floor(p * count));
  };
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  // テレビを画面の縦の真ん中に止める（下に大きな空きが出ないように）
  const sticky = scroller.querySelector(".tv-sticky");
  const place = () => {
    const header = document.querySelector(".site-header").offsetHeight;
    const free = window.innerHeight - header - sticky.offsetHeight;
    sticky.style.top = `${header + Math.max(16, free / 2)}px`;
    onScroll();
  };
  window.addEventListener("resize", place);
  place();

  // QRから来たとき：URLの ?item= のおみやげの説明を開いた状態で出す。右上のボタンで開き直せる
  const souvenir = new URLSearchParams(location.search).get("item");
  const again = document.getElementById("souvenir-again");
  if (souvenir && findItem(souvenir)) {
    again.hidden = false;
    again.addEventListener("click", () => openItem(souvenir, { souvenir: true }));
    openItem(souvenir, { souvenir: true });
  }
})();
