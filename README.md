# カップラーメン55周年 特設サイト

空港の「55周年復刻イベント」で子どもが買ったおみやげのカップラーメンをきっかけに、親子が食卓でいっしょに見て、当時の話をするための特設サイト。

- 画面の形：Figma のページ「ラフワイヤー（新しいUX）」
- 仕様：`docs/spec.md`
- 中身（商品・写真・CM）はすべて仮。`js/data.js` にまとめてある

## ページ

| ファイル | ページ |
|---|---|
| `index.html` | 55周年（`?item=商品ID` で、そのおみやげの説明を開いた状態になる。QRコードの行き先） |
| `furikaeru.html` | 55年を振り返る |
| `rekidai.html` | 歴代のラーメンを見る |

## 手元で見る

```
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/` を開く。QRから来たときの見え方は `http://localhost:8000/index.html?item=cup-noodle`。GitHub Pages でもそのまま動く。

## 素材

- アイコン：Lucide（ISC License）
- フォント：BIZ UDPGothic、Dela Gothic One（SIL Open Font License、@fontsource から同梱）
