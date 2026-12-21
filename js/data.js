// サイトの中身（すべて仮）。ここだけ差し替えれば、全ページに反映される。
// fukkoku: true … ショップで買える復刻カップラーメン（「復刻」のシールがつく）

window.DECADES = ["1970年代", "1980年代", "1990年代", "2000年代", "2010年代", "2020年代"];

// 各年代の代表例 8点（仮）
(function () {
  // 名前のある一杯（それ以外は仮の枠）。img があるものは、ステッカーと同じ実写のパッケージ画像（GPTで作った提案用）
  const S = (n) => `assets/stickers/${n}.webp`;
  const named = {
    "1970年代-0": { id: "cup-noodle", name: "カップヌードル", year: 1971, desc: "お湯を注ぐだけで食べられる、カップラーメンのはじまり。" },
    "1970年代-1": { id: "peyoung-noodle", name: "ペヤングヌードル", year: 1973, img: S("peyoung-noodle"), desc: "ペヤングソースやきそばより先に生まれた、まるか食品のカップ麺。" },
    "1970年代-2": { id: "yakisoba-bento", name: "やきそば弁当", year: 1975, desc: "北海道で親しまれてきたカップ焼そば。中華スープの素が付いている。" },
    "1970年代-3": { id: "ufo", name: "日清焼そばU.F.O.", year: 1976, desc: "丸くて平たい容器に入った、カップ焼そば。" },
    "1970年代-4": { id: "daikichi", name: "大吉 焼豚しょうゆ", year: 1978, img: S("daikichi"), desc: "おみくじ付きのカップ麺として発売された、エースコックの一杯。" },
    "1980年代-0": { id: "pork-chowder", name: "カップヌードル ポークチャウダー\u200bヌードル", year: 1983, img: S("pork-chowder"), desc: "ポークをじっくり煮込んだような、まろやかでコクのあるスープのカップヌードル。" },
    "1980年代-1": { id: "seishun-chashu", name: "青春という名の\u200bラーメン 胸さわぎ\u200bチャーシュー", year: 1984, img: S("seishun-chashu"), desc: "「胸さわぎください。」のCMで話題になった、明星の「青春という名のラーメン」の一品。" },
    "1980年代-2": { id: "seishun-corn", name: "青春という名の\u200bラーメン 純情コーン", year: 1984, img: S("seishun-corn"), desc: "「青春という名のラーメン」シリーズの一品。シリーズは約2年半で販売を終えた。" },
    "1990年代-0": { id: "butahotatedori", name: "カップヌードル ブタホタテドリ ローストしょうゆ味", year: 1991, img: S("butahotatedori"), desc: "豚骨としょうゆをベースに、ホタテとチキンのうまみを加えたカップヌードル。" },
    "1990年代-1": { id: "ippei-chan", name: "一平ちゃん コクしょうゆ味", year: 1993, img: S("ippei-chan"), desc: "「一平ちゃん」の元祖は、このカップラーメン。印象の強いCMとともに大ヒットした。" },
    "1990年代-2": { id: "spicy-curry", name: "カップヌードル スパイシーカレー", year: 1994, img: S("spicy-curry"), desc: "カップヌードル カレーの歴代のバリエーションで、いちばん売れた一杯。" }
  };
  const items = [];
  DECADES.forEach((decade) => {
    const base = parseInt(decade, 10);
    for (let i = 0; i < 8; i++) {
      const n = named[`${decade}-${i}`];
      items.push({
        id: n ? n.id : `item-${base}-${i + 1}`,
        name: n ? n.name : `［${decade}の一杯${i + 1}］`,
        year: n ? n.year : base + i + (base === 1970 ? 1 : 0),
        decade,
        desc: n ? n.desc : "この一杯の紹介文が入る（仮）。当時どんなものだったか。",
        img: n && n.img,
        fukkoku: !!n   // 名前のある一杯は、ショップで買える復刻（仮）
      });
    }
  });
  // モック用：画像のない枠は、8商品の画像をランダムな順で繰り返して埋める（読み込むたびに並びが変わらないよう、決まった乱数で混ぜる）
  const pics = items.filter((it) => it.img).map((it) => it.img);
  let seed = 55;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let deck = [];
  items.forEach((it, i) => {
    if (it.img) return;
    const refill = () => {
      const fresh = pics.slice();
      for (let k = fresh.length - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [fresh[k], fresh[j]] = [fresh[j], fresh[k]]; }
      deck = fresh.concat(deck);
    };
    if (!deck.length) refill();
    // 上下左右のとなりと同じ絵にならないものを選ぶ（残りの札に無ければ、札を足してから選ぶ）
    const near = [items[i - 1], items[i + 1], items[i - 4], items[i + 4]].filter(Boolean).map((x) => x.img);
    let k = deck.findLastIndex((p) => !near.includes(p));
    if (k < 0) { refill(); k = deck.findLastIndex((p) => !near.includes(p)); }
    it.img = deck.splice(k, 1)[0];
  });
  window.ITEMS = items;
})();

window.findItem = (id) => ITEMS.find((it) => it.id === id);

// 55周年：右から左へ流れる「当時のCM」（押すとその商品の紹介が開く）
// CMのサムネイル（仮の写真。CM_ITEMS と同じ順）
window.CM_THUMBS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `assets/photos/cm-${n}.jpg`);
window.CM_ITEMS = ["cup-noodle", "peyoung-noodle", "daikichi", "pork-chowder", "seishun-chashu", "butahotatedori", "ippei-chan", "spicy-curry"];

// 55周年：右から左へ流れるパッケージ
window.LINEUP_ITEMS = ["peyoung-noodle", "daikichi", "pork-chowder", "seishun-chashu", "seishun-corn", "butahotatedori", "ippei-chan", "spicy-curry"]; // 実写のパッケージがある8商品（古い順）

// 55周年：Shop と Museum & Free Space のスライドショー（写真は仮）
window.SHOP_PHOTOS = [
  { src: "assets/photos/shop-1.jpg", alt: "空港の通路から見た、昭和レトロな復刻カップ麺のショップ" },
  { src: "assets/photos/shop-2.jpg", alt: "「復刻」のシールが貼られた、当時のパッケージのカップ麺" },
  { src: "assets/photos/shop-3.jpg", alt: "おみやげに復刻カップ麺を手に取る大学生" }
];
window.MUSEUM_PHOTOS = [
  { src: "assets/photos/museum-1.jpg", alt: "並んで展示された昭和のカップ麺の自動販売機" },
  { src: "assets/photos/museum-2.jpg", alt: "ちゃぶ台とブラウン管テレビのある、当時の部屋の再現展示" },
  { src: "assets/photos/museum-3.jpg", alt: "昭和レトロな内装のフリースペースでカップ麺を食べる旅行客" }
];

// 55周年：History（テレビのチャンネル。5つのあと、6つ目が「もっと見る」）
window.TV_CHANNELS = [
  { year: "1971年", text: "カップラーメンが誕生", screen: "当時の写真・映像（1／5）", img: "assets/photos/tv-1.jpg" },
  { year: "1974年", text: "カップ焼きそばが登場", screen: "当時の写真・映像（2／5）", img: "assets/photos/tv-2.jpg" },
  { year: "1980年代", text: "当時の流行（カップラーメン以外も）", screen: "当時の写真・映像（3／5）", img: "assets/photos/tv-3.jpg" },
  { year: "1990年代", text: "当時の流行", screen: "当時の写真・映像（4／5）", img: "assets/photos/tv-4.jpg" },
  { year: "2026年", text: "55周年・あの頃の一杯を復刻", screen: "当時の写真・映像（5／5）", img: "assets/photos/tv-5.jpg" }
];

// 55年を振り返る（仮）
window.TIMELINE = [
  { year: "1971", text: "カップラーメン誕生", img: "assets/photos/year-1.jpg" },
  { year: "1974", text: "カップ焼きそばの登場", img: "assets/photos/year-2.jpg" },
  { year: "1975", text: "当時の流行", img: "assets/photos/year-3.jpg" },
  { year: "1980年代", text: "当時の流行（カップラーメン以外も）", img: "assets/photos/year-4.jpg" },
  { year: "1988", text: "大盛りのカップラーメンが人気に", img: "assets/photos/year-5.jpg" },
  { year: "1990年代", text: "当時の流行", img: "assets/photos/year-6.jpg" },
  { year: "2000年代", text: "当時の流行", img: "assets/photos/year-7.jpg" },
  { year: "2026", text: "55周年。あの頃の一杯を復刻", img: "assets/photos/year-8.jpg" }
];
