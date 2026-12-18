# カップ麺55周年 特設サイト（復刻カップ麺ショップ）

帰省する一人暮らしの子どもと、その50代の親に、親が若い頃にあったカップ麺と当時の話を届ける特設サイト。

- デザイン：Figma（ページ「カラー画面」）
- 仕様：`docs/spec.md`
- 中身（商品・写真・店名）はすべて仮。商品データは `js/data.js` にまとめてある

## ページ

| ファイル | ページ |
|---|---|
| `index.html` | 55周年（トップ） |
| `ano-koro.html` | あの頃のカップ麺（`?item=商品ID` でその一杯のポップアップを開いた状態になる。QRコードの行き先） |
| `nenpyo.html` | カップ麺の年表 |
| `shop.html` | 空港ショップ |

## 手元で見る

地図を `fetch` で読み込むので、ファイルを直接開かずにサーバーを立てて見る。

```
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/` を開く。GitHub Pages でもそのまま動く。

## 素材

- 地図データ：@svg-maps/japan（CC BY 4.0, VictorCazanave）を7地域にまとめたもの（`assets/japan-regions.svg`）
- アイコン：Lucide（ISC License）
