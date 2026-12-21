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

  // 3枚の写真が自動でゆっくり切り替わるスライドショー。右から左へすべって次の写真に替わる（下の3点で今が何枚目かを示す）
  // 3枚目の次は、1枚目の写しへすべらせてから、気づかれないように本物の1枚目へ戻す（いつも右から左へ動くように）
  const setupSlides = (id, photos) => {
    const box = document.getElementById(id);
    const slide = (p) => `<div class="slide placeholder">写真：${escapeHtml(p)}</div>`;
    box.innerHTML = `<div class="slides"><div class="slides-track">${photos.map(slide).join("")}${slide(photos[0])}</div></div>
      <div class="dots" aria-hidden="true">${photos.map((_, i) => `<span${i === 0 ? ' class="is-current"' : ""}></span>`).join("")}</div>`;
    if (reduce) return;
    const track = box.querySelector(".slides-track"), dots = box.querySelectorAll(".dots span");
    let n = 0;
    setInterval(() => {
      // 画面が裏に回っていて戻す合図が届かなかったときも、ここで1枚目に戻しておく
      if (n >= photos.length) {
        track.style.transition = "none";
        track.style.transform = "translateX(0)";
        n = 0;
        void track.offsetWidth;
      }
      n += 1;
      track.style.transition = "";
      track.style.transform = `translateX(${-n * 100}%)`;
      dots.forEach((d, k) => d.classList.toggle("is-current", k === n % photos.length));
      if (n === photos.length) {
        track.addEventListener("transitionend", () => {
          track.style.transition = "none";
          track.style.transform = "translateX(0)";
          n = 0;
        }, { once: true });
      }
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
  // テレビのまとまりの高さは、年代の行がある状態（1〜5つ目）で1回だけ測る。
  // 6つ目では年代の行を詰めるので高さが変わるが、その高さを計算に使うと、
  // 5つ目と6つ目の境目で「高さが変わる→進み具合が変わる→チャンネルが戻る」をくり返してしまうため
  const sticky = scroller.querySelector(".tv-sticky");
  let baseH = 0, lastW = 0;
  const measure = () => {
    const wasLast = scroller.classList.contains("is-last");
    scroller.classList.remove("is-last");
    baseH = sticky.offsetHeight;
    scroller.classList.toggle("is-last", wasLast);
    // 画面の縦の真ん中に止める位置は CSS（100svh）で決める。スクロール中に変わらない
    scroller.style.setProperty("--tv-h", `${baseH}px`);
  };
  const onScroll = () => {
    const r = scroller.getBoundingClientRect();
    const range = r.height - baseH;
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
  // スマホでアドレスバーが出入りしても測り直さない（横幅が変わったときだけ測り直す）
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    measure(); onScroll();
  });
  lastW = window.innerWidth;
  measure();
  onScroll();
  document.fonts && document.fonts.ready.then(() => { measure(); onScroll(); });

  // QRから来たとき：URLの ?item= のおみやげの説明を開いた状態で出す。右上のボタンで開き直せる
  const souvenir = new URLSearchParams(location.search).get("item");
  const again = document.getElementById("souvenir-again");
  if (souvenir && findItem(souvenir)) {
    again.hidden = false;
    again.addEventListener("click", () => openItem(souvenir, { souvenir: true }));
    openItem(souvenir, { souvenir: true });
  }
})();
