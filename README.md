# 残灯

![タイトル画面](docs/img/title.png)

見下ろし視点のソウルライクアクションゲームです。灯りの消えた町を探索し、近道を開きながら、塔の頂にいるボスを目指します。遊べるのは1つのステージです。

WebGL2に対応したブラウザだけで動きます。外部のライブラリは使っていません。

| 広場 | 跳ね橋 | 骨の谷 |
|---|---|---|
| ![広場](docs/img/plaza.png) | ![跳ね橋](docs/img/bridge.png) | ![骨の谷](docs/img/gorge.png) |

## 遊び方

`index.html` をブラウザで開きます。

| 操作 | キーボードとマウス | ゲームパッド | タッチ |
|---|---|---|---|
| 移動 | WASD / 矢印キー | 左スティック | 左側をなぞる |
| 攻撃（長押しで溜め攻撃） | J / 左クリック | X | 剣 |
| 回避（続けて攻撃で突き） | Space | A | 足 |
| 光弾 | L / 右クリック | RT | 弾 |
| 回復 | R | B | 雫 |
| 調べる・動かす | E | Y | 手 |
| 一時停止 | Esc | Start | 右上のボタン |

## 開発

`index.html` は、`index.src.html` と `js/` から作ります。

```sh
pip install fonttools brotli
npm install

npm run build   # index.html を作る
npm run serve   # http://localhost:8123 で開く
npm test        # 動作確認（2分ほど）
```

`npm test` は、画面を出さずにゲームを動かして、最初からボスまでの順路、はしご、落ちたときの安全、戻れない場所がないことなどを確かめます。

撮影用のスクリプトにはGoogle Chromeが必要です。Chromeの場所は、環境変数 `CHROME` で変えられます。

## ファイル

| 場所 | 内容 |
|---|---|
| `js/level.js` `js/level_content.js` | 地形、敵と物の配置 |
| `js/sim.js` `js/objs.js` | 主人公の動き、仕掛け |
| `js/foes.js` `js/boss.js` | 敵、ボス |
| `js/memory.js` `js/folk.js` | 町の記憶の場面 |
| `js/gfx.js` `js/shaders.js` `js/mesh.js` `js/view.js` | 描画 |
| `js/art_tiles.js` `js/art_props.js` `js/art_chars.js` | ドット絵（コードで描く） |
| `js/audio.js` | 音（コードで鳴らす） |
| `js/ui.js` `js/input.js` | 画面の表示、入力 |
| `tools/` | ビルド、動作確認、撮影、自動プレイ |
| `docs/DESIGN.md` | 設計メモ（英語） |

## フォント

DotGothic16とShippori Mincho B1を使っています。どちらもSIL Open Font License 1.1です。全文は `fonts/` にあります。
