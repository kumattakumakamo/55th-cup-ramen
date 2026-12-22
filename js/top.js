// 55周年のページだけの動き
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  // ---- ステッカーとキラキラ（Figma Make 案から） ----
  // あいさつ文：段落の間の行（is-between）は 1.4 倍の大きさにして、左は左へ・右は右へ 8px 外に寄せる
  const ROWS = [
    [["mint", -44, 0, 104, -18], ["blue", -40, 0, 86, 17, "r"]],
    [["gold", -44, -8, 90, -19], ["mint", -20, 20, 75, 13], ["blue", -32, 0, 79, 23, "r"]],
    [["blue", -36, 0, 88, -17], ["mint", -48, 0, 112, 15, "r"]],
    [["mint", -44, 0, 98, -20], ["blue", -20, -16, 71, -14, "r"], ["gold", -44, 16, 92, 18, "r"]],
    [["gold", -36, 0, 89, 14], ["blue", -40, 0, 91, -15, "r"]],
    [["blue", -32, 0, 77, -20], ["mint", -48, 4, 110, 19, "r"]]
  ];
  document.querySelectorAll(".scatter").forEach((row) => {
    const between = row.classList.contains("is-between");
    row.innerHTML = ROWS[Number(row.dataset.row)].map(([v, x, y, w, rot, side]) => {
      const out = between ? (side ? 8 : -8) : 0;
      return renderSticker(v, {
        [side ? "right" : "left"]: x, top: 0, w, rot,
        style: `top:50%;translate:${out}px calc(-50% + ${y}px)${between ? ";scale:1.4" : ""}`
      });
    }).join("");
  });
  const fill = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };
  fill('[data-deco="places"]', renderSticker("mint", { right: 28, top: -28, w: 58, rot: 16, z: 2 }));
  fill('[data-deco="history"]', renderSticker("gold", { right: 56, top: -16, w: 53, rot: -16 }) + renderSticker("blue", { right: 12, top: 16, w: 43, rot: 19 }));
  fill('[data-deco="divider"]', renderSticker("gold", { left: 12, top: 0, w: 46, rot: -20 })
    + `<div class="registration"><span></span>${renderSpark("is-blue is-s")}${renderSpark("is-gold")}${renderSpark("is-mint is-s2")}<span></span></div>`
    + renderSticker("mint", { right: -2, top: 0, w: 45, rot: 20 }) + renderSticker("blue", { right: 28, bottom: 0, w: 31, rot: -15 }));
  fill('[data-spark="shop"]', renderSpark("is-shop"));
  fill('[data-spark="museum"]', renderSpark("is-museum"));

  // 右から左へ流れ続ける帯：同じ並びを2回つなげて、1周分動いたら最初に戻す。
  // 帯は横にスクロールできる箱にして、自動で少しずつ横へスクロールさせる。指でスワイプ・横スクロールしても送れる
  const fillMarquee = (id, html) => {
    const box = document.getElementById(id);
    const track = box.querySelector(".marquee-track");
    track.innerHTML = html + html.replace(/data-item=/g, 'aria-hidden="true" tabindex="-1" data-item=');
    const half = track.children.length / 2;
    const loopW = () => track.children[half].offsetLeft - track.children[0].offsetLeft;
    const speed = Number(box.dataset.speed || 30);          // 1秒に何px流れるか
    let pos = 1, last = 0, pausedUntil = 0, hover = false;
    const pause = (ms) => { pausedUntil = Math.max(pausedUntil, performance.now() + ms); };
    // さわっている間・さわった直後は、自動で流すのを止める
    box.addEventListener("touchstart", () => pause(100000), { passive: true });
    box.addEventListener("touchend", () => { pausedUntil = performance.now() + 2000; }, { passive: true });
    box.addEventListener("wheel", () => pause(2000), { passive: true });
    box.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
    box.addEventListener("pointerleave", () => { hover = false; });
    // （Figma Make 案から）マウスでつかんで横に動かせる。動かしたあとは押したことにしない
    let drag = null, dragged = false;
    box.addEventListener("pointerdown", (e) => {
      dragged = false;
      if (e.pointerType === "mouse" && e.button === 0) drag = { x: e.clientX, left: box.scrollLeft };
    });
    box.addEventListener("pointermove", (e) => {
      if (!drag || !(e.buttons & 1)) return;
      if (Math.abs(e.clientX - drag.x) > 6) dragged = true;
      if (dragged) { box.scrollLeft = drag.left + drag.x - e.clientX; pause(1500); }
    });
    const endDrag = () => { drag = null; };
    box.addEventListener("pointerup", endDrag);
    box.addEventListener("pointercancel", endDrag);
    box.addEventListener("pointerleave", endDrag);
    box.addEventListener("click", (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
    box.addEventListener("dragstart", (e) => e.preventDefault());
    // キーボードの左右キーで送れる
    box.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      box.scrollBy({ left: e.key === "ArrowRight" ? 100 : -100 });
      pause(2000);
    });
    // 目で追えない人のために、流れを止めるボタン（キーボードでフォーカスしたときだけ見える）
    let stopped = false;
    const stopBtn = document.createElement("button");
    stopBtn.type = "button"; stopBtn.className = "marquee-stop";
    stopBtn.textContent = "帯を一時停止"; stopBtn.setAttribute("aria-pressed", "false");
    stopBtn.addEventListener("click", () => {
      stopped = !stopped;
      stopBtn.textContent = stopped ? "帯を動かす" : "帯を一時停止";
      stopBtn.setAttribute("aria-pressed", String(stopped));
    });
    if (!reduce) box.after(stopBtn);
    // 手で動かして端まで来たら、1周分ずらして終わりなく続ける
    box.addEventListener("scroll", () => {
      const w = loopW();
      if (box.scrollLeft < 1) box.scrollLeft += w;
      else if (box.scrollLeft > box.scrollWidth - box.clientWidth - 1) box.scrollLeft -= w;
    }, { passive: true });
    if (reduce) return;
    const tick = (t) => {
      const dt = last ? Math.min(t - last, 100) : 0; last = t;
      // マウスを乗せている間・止めるボタンを押した間・帯の中にフォーカスがある間は止める
      if (hover || stopped || t < pausedUntil || box.contains(document.activeElement)) { pos = box.scrollLeft; }
      else {
        pos += speed * dt / 1000;
        const w = loopW();
        if (pos >= w + 1) pos -= w;
        box.scrollLeft = pos;   // 少しずつの値は自分で持っておく（ブラウザが整数に丸めても止まらないように）
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  fillMarquee("cm-marquee", CM_ITEMS.map((id, n) => {
    const it = findItem(id);
    const bg = CM_THUMBS[n] ? ` style="background-image:url('${CM_THUMBS[n]}')"` : "";
    return `<button class="cm-thumb" type="button" data-item="${it.id}" aria-label="${escapeHtml(it.name)}のCM">
      <span class="thumb"${bg}>${icon("play")}${it.img ? `<img class="cm-pkg" src="${it.img}" alt="" draggable="false">` : ""}</span></button>`;
  }).join(""));
  fillMarquee("pkg-marquee", LINEUP_ITEMS.map((id) => {
    const it = findItem(id);
    return `<button class="pkg-thumb" type="button" data-item="${it.id}" aria-label="${escapeHtml(it.name)}">${renderPkg(it)}</button>`;
  }).join(""));

  // 3枚の写真のスライドショー。自動でゆっくり、右から左へすべって次の写真に替わる（下の3点で今が何枚目かを示す）。
  // 指で左右にスワイプしても、トラックパッドで横にスクロールしても、次・前へ送れる。
  // 並びは［3枚目の写し, 1, 2, 3, 1枚目の写し］。写しまで行ったら、気づかれないように本物へ戻す（どちらへ送っても終わりがない）
  const setupSlides = (id, photos) => {
    const box = document.getElementById(id);
    const n = photos.length;
    // 写真があれば写真、まだなければ灰色の仮の箱
    const slide = (p) => p.src
      ? `<div class="slide"><img src="${p.src}" alt="${escapeHtml(p.alt)}" draggable="false"></div>`
      : `<div class="slide placeholder">写真：${escapeHtml(p)}</div>`;
    box.innerHTML = `<div class="slides"><div class="slides-track">${slide(photos[n - 1])}${photos.map(slide).join("")}${slide(photos[0])}</div></div>
      <div class="dots" aria-hidden="true">${photos.map((_, i) => `<span${i === 0 ? ' class="is-current"' : ""}></span>`).join("")}</div>`;
    const frame = box.querySelector(".slides"), track = box.querySelector(".slides-track"), dots = box.querySelectorAll(".dots span");
    let i = 1, busy = false, timer = null;
    const place = (animate, dragPx = 0) => {
      track.style.transition = animate ? "" : "none";
      track.style.transform = `translateX(calc(${-i * 100}% + ${dragPx}px))`;
    };
    const settle = () => {
      if (i === 0) { i = n; place(false); }
      else if (i === n + 1) { i = 1; place(false); }
      busy = false;
    };
    track.addEventListener("transitionend", settle);
    const go = (dir) => {
      if (busy) return;
      busy = true;
      i += dir;
      dots.forEach((d, k) => d.classList.toggle("is-current", k === ((i - 1) % n + n) % n));
      place(!reduce);
      if (reduce) settle();
      restart();
    };
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(1), 4500); };
    place(false);
    restart();

    // 指でスワイプ（横に動かしたときだけ。縦はふつうにページがスクロールする）
    let sx = 0, sy = 0, dx = 0, mode = null;
    frame.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; mode = null; clearInterval(timer); }, { passive: true });
    frame.addEventListener("touchmove", (e) => {
      const x = e.touches[0].clientX - sx, y = e.touches[0].clientY - sy;
      if (!mode) mode = Math.abs(x) > Math.abs(y) ? "x" : "y";
      if (mode !== "x" || busy) return;
      if (e.cancelable) e.preventDefault();
      dx = x; place(false, dx);                 // 指についてくる
    }, { passive: false });
    frame.addEventListener("touchend", () => {
      if (mode === "x" && Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      else { place(true); restart(); }
      mode = null;
    }, { passive: true });

    // トラックパッドの横スクロール
    let wheelAcc = 0, wheelLock = 0;
    frame.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now < wheelLock) return;
      wheelAcc += e.deltaX;
      if (Math.abs(wheelAcc) > 40) { go(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; wheelLock = now + 700; }
    }, { passive: false });
  };
  setupSlides("shop-slides", SHOP_PHOTOS);
  setupSlides("museum-slides", MUSEUM_PHOTOS);

  // History：テレビの枠は画面に止まり、スクロールすると中の映像がチャンネルを替えるように下から上へ切り替わる
  const scroller = document.getElementById("tv-scroller");
  const strip = scroller.querySelector(".tv-strip");
  const yearEl = scroller.querySelector(".tv-year"), textEl = scroller.querySelector(".tv-text");
  const count = TV_CHANNELS.length + 1; // 6つ目は「もっと見る」
  const knobs = scroller.querySelectorAll(".tv-knobs i");
  strip.innerHTML = TV_CHANNELS.map((c) => c.img
      ? `<div class="channel"><img src="${c.img}" alt="${escapeHtml(c.year + "、" + c.text)}"></div>`
      : `<div class="channel placeholder">${escapeHtml(c.screen)}</div>`).join("")
    + `<a class="channel more" href="furikaeru.html"><span>もっと見る</span></a>`;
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
    // （Figma Make 案から）チャンネルが替わるたびに、テレビのつまみが回る。年は下からふわっと出る
    knobs.forEach((k, n) => { k.style.rotate = `${i * 31 + n * 40}deg`; });
    yearEl.classList.remove("is-arrive"); void yearEl.offsetWidth; yearEl.classList.add("is-arrive");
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

  let programmatic = false, holdUntil = 0;
  const jumpTo = (k, hold = false) => {
    show(k);
    programmatic = true;
    // 勢い（慣性）のついたスクロールで来たときは、しばらくその位置に押さえて勢いを吸収する。
    // （前は html の overflow を一瞬 hidden にして勢いを止めていたが、iPhone の Safari ではヘッダーがちらつく原因になった）
    if (hold) holdUntil = performance.now() + 600;
    // scrollTo(x, y) の形で呼ぶ（{ behavior: "instant" } は iPhone の Safari の一部で使えない）
    try { window.scrollTo(0, targetY(k)); }
    finally { setTimeout(() => { programmatic = false; }, 120); }
  };

  // 1つの動きのあいだは次を受け付けない（ホイール）
  let lockAt = 0, lastInput = 0;
  const LOCK_MIN = 700, QUIET = 220;
  const locked = (now) => lockAt && (now - lockAt < LOCK_MIN || now - lastInput < QUIET);
  const lock = (now) => { lockAt = now; lastInput = now; };

  // 端（1つ目で上へ、6つ目で下へ）では止めずに、ふつうにスクロールして出ていける
  const leaving = (dir) => (current === 0 && dir < 0) || (current === count - 1 && dir > 0);

  window.addEventListener("wheel", (e) => {
    const now = performance.now();
    const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    if (!d || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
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

  // 指：iPhone の Safari では、最初の touchmove を止めると、その指の動きでは最後までスクロールできなくなる。
  // そのため「どちらへ動かすか」を最初の動きで決め、出ていく向き（1つ目で上・6つ目で下）なら最初から何も止めない。
  let touchX = 0, touchY = 0, gesture = null;   // null | "outside" | "undecided" | "native" | "stepped"
  window.addEventListener("touchstart", (e) => {
    touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
    gesture = inRegion(window.scrollY) ? "undecided" : "outside";
    holdUntil = 0; // 指が触れたら慣性は止まるので、押さえるのをやめる
  }, { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (!gesture || gesture === "native" || !inRegion(window.scrollY)) return;
    if (gesture === "outside" || gesture === "stepped") {
      // 止められない動き（ブラウザがもうスクロールを始めている）のときも、指を離すまで今のチャンネルの位置に押さえる
      holdUntil = Infinity;
      if (e.cancelable) e.preventDefault();
      return;
    }
    const dx = touchX - e.touches[0].clientX, dy = touchY - e.touches[0].clientY;
    if (Math.abs(dx) >= Math.abs(dy)) { if (Math.abs(dx) > 2) gesture = "native"; return; } // 横に動かすとき（パッケージの帯など）は邪魔しない
    const dir = Math.sign(dy);
    if (leaving(dir)) { gesture = "native"; return; }
    const atEdge = current === 0 || current === count - 1;
    if (!atEdge && Math.abs(dy) < 10) { if (e.cancelable) e.preventDefault(); return; }
    if (e.cancelable) e.preventDefault();
    gesture = "stepped";
    jumpTo(current + dir);
    holdUntil = Infinity;
  }, { passive: false });
  const touchEnd = () => {
    // 指を離したあとも、はじいた勢いがしばらく残るので、少しの間は押さえておく
    if (gesture === "stepped" || gesture === "outside") holdUntil = holdUntil ? performance.now() + 600 : 0;
    gesture = null;
  };
  window.addEventListener("touchend", touchEnd, { passive: true });
  window.addEventListener("touchcancel", touchEnd, { passive: true });

  // それ以外のスクロール（勢いのついた指のスクロールで入ってきたとき、キーボード、スクロールバー）でも、1つずつしか進めない
  let wasRegion = false;
  const onScroll = () => {
    const y = window.scrollY, inside = inRegion(y);
    if (programmatic) { wasRegion = inside; return; }
    if (inside && performance.now() < holdUntil) {
      // 勢いを吸収している間は、今のチャンネルの位置に押さえる（チャンネルは替えない）
      // まだ勢いで押されている間は、押さえる時間を延ばす（勢いが止まってから 250ms で終わる）
      if (Math.abs(y - targetY(current)) > 2) {
        holdUntil = Math.max(holdUntil, performance.now() + 250);
        programmatic = true; window.scrollTo(0, targetY(current)); setTimeout(() => { programmatic = false; }, 60);
      }
      wasRegion = inside; return;
    }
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
