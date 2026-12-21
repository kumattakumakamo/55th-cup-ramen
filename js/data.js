// サイトの中身（すべて仮）。ここだけ差し替えれば、全ページに反映される。
// fukkoku: true … ショップで買える復刻カップラーメン（「復刻」のシールがつく）

window.DECADES = ["1970年代", "1980年代", "1990年代", "2000年代", "2010年代", "2020年代"];

// 各年代の代表例 8点（仮）
(function () {
  const named = {
    "1970年代-0": { id: "cup-noodle", name: "カップヌードル", year: 1971, desc: "お湯を注ぐだけで食べられる、カップラーメンのはじまり。" },
    "1970年代-2": { id: "yakisoba-bento", name: "やきそば弁当", year: 1975, desc: "北海道で親しまれてきたカップ焼そば。中華スープの素が付いている。" },
    "1970年代-3": { id: "ufo", name: "日清焼そばU.F.O.", year: 1976, desc: "丸くて平たい容器に入った、カップ焼そば。" }
  };
  // 復刻（ショップで買える）の印をつける位置（仮。ワイヤーフレームと同じ）
  const fukkoku = { "1970年代": [0, 2, 3, 5, 6], "1980年代": [1, 2, 4, 7], "1990年代": [0, 3, 6], "2000年代": [2] };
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
        fukkoku: (fukkoku[decade] || []).includes(i)
      });
    }
  });
  window.ITEMS = items;
})();

window.findItem = (id) => ITEMS.find((it) => it.id === id);

// 55周年：右から左へ流れる「当時のCM」（押すとその商品の紹介が開く）
window.CM_ITEMS = ["cup-noodle", "ufo", "item-1980-2", "item-1980-5", "item-1990-1", "item-1990-4", "item-2000-3", "item-2010-1"];

// 55周年：右から左へ流れるパッケージ（各年代から2点ずつ）
window.LINEUP_ITEMS = DECADES.flatMap((d) => ITEMS.filter((it) => it.decade === d).slice(0, 2).map((it) => it.id));

// 55周年：Shop と Museum & Free Space のスライドショー（写真は仮）
window.SHOP_PHOTOS = ["ショップの様子（1／3）", "ショップの様子（2／3）", "ショップの様子（3／3）"];
window.MUSEUM_PHOTOS = ["展示とフリースペースの様子（1／3）", "展示とフリースペースの様子（2／3）", "展示とフリースペースの様子（3／3）"];

// 55周年：History（テレビのチャンネル。5つのあと、6つ目が「もっと見る」）
window.TV_CHANNELS = [
  { year: "1971年", text: "カップラーメンが誕生", screen: "当時の写真・映像（1／5）" },
  { year: "1974年", text: "カップ焼きそばが登場", screen: "当時の写真・映像（2／5）" },
  { year: "1980年代", text: "当時の流行（カップラーメン以外も）", screen: "当時の写真・映像（3／5）" },
  { year: "1990年代", text: "当時の流行", screen: "当時の写真・映像（4／5）" },
  { year: "2026年", text: "55周年・あの頃の一杯を復刻", screen: "当時の写真・映像（5／5）" }
];

// 55年を振り返る（仮）
window.TIMELINE = [
  { year: "1971", text: "カップラーメン誕生" },
  { year: "1974", text: "カップ焼きそばの登場" },
  { year: "1975", text: "当時の流行" },
  { year: "1980年代", text: "当時の流行（カップラーメン以外も）" },
  { year: "1988", text: "大盛りのカップラーメンが人気に" },
  { year: "1990年代", text: "当時の流行" },
  { year: "2000年代", text: "当時の流行" },
  { year: "2026", text: "55周年。あの頃の一杯を復刻" }
];
