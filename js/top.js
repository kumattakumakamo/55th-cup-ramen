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

  // ---- 1回のスクロールで、チャンネルは必ず1つだけ進む（戻る） ----
  // テレビが止まっている範囲（region）の中では、ホイールや指の動きの量は見ずに向きだけを見て、1つずつ替える。
  // 替えたら、その動きが止まるまで（指を離すまで／ホイールの惰性が止まるまで）次は受け付けない。
  const geo = () => {
    const stickyTop = parseFloat(getComputedStyle(sticky).top) || 0;
    const start = scroller.getBoundingClientRect().top + window.scrollY - stickyTop; // 1つ目が始まる位置
    const range = scroller.offsetHeight - baseH;                                       // 止まっている間のスクロール量
    return { start, end: start + range, seg: range / count };
  };
  const targetY = (k) => { const g = geo(); return g.start + (k + 0.5) * g.seg; };
  const channelAt = (y) => { const g = geo(); return Math.min(Math.max(Math.floor((y - g.start) / g.seg), 0), count - 1); };
  const inRegion = (y) => { const g = geo(); return y >= g.start && y <= g.end; };

  let programmatic = false;
  const jumpTo = (k, stopMomentum = false) => {
    show(k);
    programmatic = true;
    // 指をはじいた勢い（慣性）で動いているときは、いったんスクロールを止めて勢いを消す
    if (stopMomentum) document.documentElement.style.overflow = "hidden";
    try {
      // scrollTo(x, y) の形で呼ぶ。{ behavior: "instant" } は iPhone の Safari の一部で使えず、
      // そこで止まると「スクロールを止めたまま元に戻らない」状態になっていた
      window.scrollTo(0, targetY(k));
    } finally {
      setTimeout(() => {
        if (stopMomentum) document.documentElement.style.overflow = "";
        programmatic = false;
      }, 150);
    }
  };

  // 1つの動きのあいだは次を受け付けない
  let lockAt = 0, lastInput = 0;
  const LOCK_MIN = 700, QUIET = 220;
  const locked = (now) => lockAt && (now - lockAt < LOCK_MIN || now - lastInput < QUIET);
  const lock = (now) => { lockAt = now; lastInput = now; };

  // 端（1つ目で上へ、6つ目で下へ）では止めずに、ふつうにスクロールして出ていける
  const leaving = (dir) => (current === 0 && dir < 0) || (current === count - 1 && dir > 0);

  window.addEventListener("wheel", (e) => {
    const now = performance.now();
    const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    if (!d) return;
    const y = window.scrollY, g = geo(), dir = Math.sign(d);
    const inside = inRegion(y);
    const crossDown = y < g.start && y + d > g.start;
    const crossUp = y > g.end && y + d < g.end;
    if (locked(now)) {
      if (inside || crossDown || crossUp) { e.preventDefault(); lastInput = now; }
      return;
    }
    lockAt = 0;
    if (inside) {
      if (leaving(dir)) return;
      e.preventDefault(); lock(now); jumpTo(current + dir);
    } else if (crossDown) {
      e.preventDefault(); lock(now); jumpTo(0);          // 上から入ってきたら、必ず1つ目から
    } else if (crossUp) {
      e.preventDefault(); lock(now); jumpTo(count - 1);  // 下から戻ってきたら、必ず6つ目から
    }
  }, { passive: false });

  let touchY = null, touchDone = false;
  window.addEventListener("touchstart", (e) => {
    touchY = e.touches[0].clientY;
    // テレビの外から指を動かし始めて入ってきたときは、その指の動きではチャンネルを替えない（入った側の端で止める）
    touchDone = !inRegion(window.scrollY);
  }, { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (touchY === null || !inRegion(window.scrollY)) return;
    const dy = touchY - e.touches[0].clientY;
    if (touchDone) { e.preventDefault(); return; }
    if (Math.abs(dy) < 24) { e.preventDefault(); return; }
    const dir = Math.sign(dy);
    if (leaving(dir)) return;
    e.preventDefault(); touchDone = true; jumpTo(current + dir);
  }, { passive: false });
  window.addEventListener("touchend", () => { touchY = null; touchDone = false; }, { passive: true });

  // それ以外のスクロール（勢いのついた指のスクロールで入ってきたとき、キーボード、スクロールバー）でも、1つずつしか進めない
  let wasRegion = false;
  const onScroll = () => {
    const y = window.scrollY, inside = inRegion(y);
    if (programmatic) { wasRegion = inside; return; }
    if (!inside) {
      show(y < geo().start ? 0 : count - 1);
    } else if (!wasRegion) {
      jumpTo(y - geo().start < geo().seg * count / 2 ? 0 : count - 1, true); // 外から飛び込んできたら、入った側の端から
    } else {
      const k = channelAt(y);
      if (k !== current) jumpTo(current + Math.sign(k - current), true);
    }
    wasRegion = inside;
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
    measure();
  });
  lastW = window.innerWidth;
  measure();
  wasRegion = inRegion(window.scrollY);
  show(wasRegion ? channelAt(window.scrollY) : (window.scrollY < geo().start ? 0 : count - 1));
  document.fonts && document.fonts.ready.then(measure);

  // QRから来たとき：URLの ?item= のおみやげの説明を開いた状態で出す。右上のボタンで開き直せる
  const souvenir = new URLSearchParams(location.search).get("item");
  const again = document.getElementById("souvenir-again");
  if (souvenir && findItem(souvenir)) {
    again.hidden = false;
    again.addEventListener("click", () => openItem(souvenir, { souvenir: true }));
    openItem(souvenir, { souvenir: true });
  }
})();
