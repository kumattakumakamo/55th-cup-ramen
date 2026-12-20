// 商品データ（すべて仮）。ここだけ差し替えれば、全ページに反映される。
// region: hokkaido / tohoku / kanto / chubu / kinki / chugoku-shikoku / kyushu-okinawa / national（全国）
window.ITEMS = [
  { id: "cup-noodle", name: "カップヌードル", year: 1971, decade: "1970年代", region: "national",
    short: "お湯を注ぐだけの、カップラーメンのはじまり",
    desc: "お湯を注ぐだけで食べられる、カップラーメンのはじまり。", featured: true },
  { id: "yakisoba-bento", name: "やきそば弁当", year: 1975, decade: "1970年代", region: "hokkaido",
    short: "北海道で親しまれてきたカップ焼そば",
    desc: "北海道で親しまれてきたカップ焼そば。中華スープの素が付いている。" },
  { id: "ufo", name: "日清焼そばU.F.O.", year: 1976, decade: "1970年代", region: "national",
    short: "丸くて平たい容器のカップ焼そば",
    desc: "丸くて平たい容器に入った、カップ焼そば。", featured: true },
  { id: "item-1980a", name: "［1980年代の一杯A］", year: 1984, decade: "1980年代", region: "kanto",
    short: "一言の説明", desc: "説明文が入る（仮）。" },
  { id: "item-1980b", name: "［1980年代の一杯B］", year: 1988, decade: "1980年代", region: "kinki",
    short: "一言の説明", desc: "説明文が入る（仮）。" },
  { id: "item-1990a", name: "［1990年代の一杯A］", year: 1992, decade: "1990年代", region: "kyushu-okinawa",
    short: "一言の説明", desc: "説明文が入る（仮）。" },
  { id: "item-1990b", name: "［1990年代の一杯B］", year: 1996, decade: "1990年代", region: "tohoku",
    short: "一言の説明", desc: "説明文が入る（仮）。" }
];

window.DECADES = ["1970年代", "1980年代", "1990年代"];

window.REGIONS = [
  { id: "hokkaido", name: "北海道", label: [385, 48] },
  { id: "tohoku", name: "東北", label: [372, 170] },
  { id: "kanto", name: "関東", label: [372, 268] },
  { id: "chubu", name: "中部", label: [262, 205] },
  { id: "kinki", name: "近畿", label: [240, 335] },
  { id: "chugoku-shikoku", name: "中国・四国", label: [140, 262] },
  { id: "kyushu-okinawa", name: "九州・沖縄", label: [70, 345] }
];

window.TIMELINE = [
  { year: "1971", text: "カップラーメンのはじまり" },
  { year: "1975", text: "当時の広告" },
  { year: "1976", text: "当時の写真" },
  { year: "1980", text: "当時の広告" },
  { year: "1984", text: "当時の写真" },
  { year: "1988", text: "当時の広告" },
  { year: "1990年代", text: "当時の写真" },
  { year: "2026", text: "55周年。あの頃の一杯を復刻" }
];
