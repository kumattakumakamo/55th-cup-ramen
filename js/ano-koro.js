(function () {
  document.getElementById("tabs").outerHTML = renderTabs("ano");
  document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));

  const byId = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const state = { view: "decade", openDecade: DECADES[0], region: "hokkaido", popup: null, list: [], pushed: false };

  // ---------- 年代別 ----------
  function renderDecades() {
    const el = document.getElementById("view-decade");
    el.innerHTML = DECADES.map((d) => {
      const open = d === state.openDecade;
      const items = ITEMS.filter((i) => i.decade === d);
      return `<div class="decade" style="margin-top:12px">
        <button type="button" class="decade-toggle" data-decade="${d}" aria-expanded="${open}">
          <span>${d}</span>${icon(open ? "chevron-up" : "chevron-down")}
        </button>
        <div class="decade-body"${open ? "" : " hidden"}>
          <div class="shelf-row" data-list="decade:${d}">${items.map((i) => renderCupCard(i)).join("")}</div>
        </div>
      </div>`;
    }).join("");
  }
  document.getElementById("view-decade").addEventListener("click", (e) => {
    const t = e.target.closest(".decade-toggle");
    if (t) {
      // 同時に開くのは1つだけ
      state.openDecade = state.openDecade === t.dataset.decade ? null : t.dataset.decade;
      renderDecades();
      return;
    }
    const card = e.target.closest("[data-item]");
    if (card) openPopup(card.dataset.item, card.closest("[data-list]").dataset.list);
  });

  // ---------- 切り替え ----------
  document.querySelector(".switch").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-view]");
    if (!b || b.getAttribute("aria-selected") === "true") return;
    setView(b.dataset.view);
  });
  function setView(v) {
    state.view = v;
    document.querySelectorAll(".switch button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === v)));
    document.getElementById("view-decade").hidden = v !== "decade";
    document.getElementById("view-region").hidden = v !== "region";
    if (v === "region") loadMap();
  }

  // ---------- 地域別 ----------
  let mapLoaded = false;
  async function loadMap() {
    renderRegion();
    if (mapLoaded) return;
    mapLoaded = true;
    const box = document.getElementById("map");
    const res = await fetch("assets/japan-regions.svg");
    const text = await res.text();
    box.insertAdjacentHTML("afterbegin", text);
    const svg = box.querySelector("svg");
    svg.classList.add("japan");
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    const ns = "http://www.w3.org/2000/svg";
    for (const r of REGIONS) {
      const g = svg.querySelector(`#${r.id}`);
      g.classList.add("region");
      g.dataset.region = r.id;
      // 小さな地域も押しやすいよう、図形の外側に押せる範囲を足す
      const bb = g.getBBox();
      const hit = document.createElementNS(ns, "rect");
      const pad = 8;
      hit.setAttribute("x", bb.x - pad); hit.setAttribute("y", bb.y - pad);
      hit.setAttribute("width", bb.width + pad * 2); hit.setAttribute("height", bb.height + pad * 2);
      hit.setAttribute("class", "hit");
      g.insertBefore(hit, g.firstChild);
      const label = document.createElementNS(ns, "text");
      label.setAttribute("x", r.label[0]); label.setAttribute("y", r.label[1]);
      label.setAttribute("class", "label"); label.dataset.region = r.id;
      label.textContent = r.name;
      svg.appendChild(label);
    }
    svg.addEventListener("click", (e) => {
      const g = e.target.closest(".region");
      if (!g) return;
      state.region = g.dataset.region;
      renderRegion();
    });
    renderRegion();
  }
  function renderRegion() {
    const r = REGIONS.find((x) => x.id === state.region);
    document.querySelectorAll("#map .region").forEach((g) => g.classList.toggle("is-selected", g.dataset.region === state.region));
    document.querySelectorAll("#map .label").forEach((t) => t.classList.toggle("is-selected", t.dataset.region === state.region));
    document.getElementById("region-title").textContent = `${r.name}で親しまれてきた一杯`;
    const local = ITEMS.filter((i) => i.region === state.region);
    const shelf = document.getElementById("region-shelf");
    shelf.dataset.list = `region:${state.region}`;
    shelf.innerHTML = local.length ? local.map((i) => renderCupCard(i)).join("") : '<p class="t-note">この地域の一杯は準備中です。</p>';
    const nat = document.getElementById("national-shelf");
    nat.dataset.list = "region:national";
    nat.innerHTML = ITEMS.filter((i) => i.region === "national").map((i) => renderCupCard(i)).join("");
  }
  document.getElementById("view-region").addEventListener("click", (e) => {
    const card = e.target.closest("[data-item]");
    if (card) openPopup(card.dataset.item, card.closest("[data-list]").dataset.list);
  });

  // ---------- ポップアップ ----------
  const popup = document.getElementById("popup");
  const track = document.getElementById("popup-track");

  function listFor(key) {
    const [kind, val] = key.split(":");
    if (kind === "decade") return ITEMS.filter((i) => i.decade === val);
    return ITEMS.filter((i) => i.region === val);
  }
  function cardHtml(item, cls) {
    return `<article class="card ${cls}" data-pos="${cls}">
      <div class="head">${renderPkg()}<div><p class="t-name">${escapeHtml(item.name)}</p><p class="t-note">${item.year}年発売</p></div></div>
      <p class="t-body">${escapeHtml(item.desc)}</p>
      <button type="button" class="cm">${icon("play")}当時のCMを再生</button>
    </article>`;
  }
  function renderPopup() {
    const i = state.list.findIndex((x) => x.id === state.popup);
    const prev = state.list[i - 1], cur = state.list[i], next = state.list[i + 1];
    track.innerHTML = (prev ? cardHtml(prev, "prev") : "") + cardHtml(cur, "current") + (next ? cardHtml(next, "next") : "");
  }
  function openPopup(id, listKey, fromUrl) {
    state.popup = id;
    state.list = listFor(listKey);
    renderPopup();
    popup.classList.add("is-open");
    popup.setAttribute("aria-hidden", "false");
    const url = `?item=${encodeURIComponent(id)}`;
    if (!fromUrl) { history.pushState({ item: id, list: listKey }, "", url); state.pushed = true; }
  }
  function move(step) {
    const i = state.list.findIndex((x) => x.id === state.popup);
    const n = state.list[i + step];
    if (!n) return;
    state.popup = n.id;
    renderPopup();
    history.replaceState({ item: n.id, list: history.state && history.state.list }, "", `?item=${encodeURIComponent(n.id)}`);
  }
  function closePopup(fromHistory) {
    popup.classList.remove("is-open");
    popup.setAttribute("aria-hidden", "true");
    state.popup = null;
    if (fromHistory) return;
    if (state.pushed) { state.pushed = false; history.back(); }
    else history.replaceState(null, "", location.pathname);
  }
  popup.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) return closePopup();
    const c = e.target.closest(".card");
    if (!c) return closePopup();
    if (c.dataset.pos === "prev") move(-1);
    if (c.dataset.pos === "next") move(1);
  });
  // 左右にスワイプで前後の一杯へ
  let sx = null;
  track.addEventListener("pointerdown", (e) => { sx = e.clientX; });
  track.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
  });
  document.addEventListener("keydown", (e) => {
    if (!state.popup) return;
    if (e.key === "Escape") closePopup();
    if (e.key === "ArrowRight") move(1);
    if (e.key === "ArrowLeft") move(-1);
  });
  window.addEventListener("popstate", () => {
    const id = new URLSearchParams(location.search).get("item");
    if (!id && state.popup) { state.pushed = false; closePopup(true); }
  });

  // ---------- 初期表示 ----------
  renderDecades();
  const startId = new URLSearchParams(location.search).get("item");
  if (startId && byId[startId]) {
    // QR から来たとき：その一杯の年代を開き、ポップアップを開いた状態で始める
    state.openDecade = byId[startId].decade;
    renderDecades();
    openPopup(startId, `decade:${byId[startId].decade}`, true);
  }
})();
