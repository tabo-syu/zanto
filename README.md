# 残灯

![タイトル画面](docs/img/title.png)

見下ろし視点のソウルライクアクションゲームです。灯りの消えた町を探索し、近道を開きながら、塔の頂にいるボスを目指します。遊べるのは1つのステージです。

WebGL2に対応したブラウザだけで動きます。外部のライブラリは使っていません。

| 広場 | 跳ね橋 | 骨の谷 |
|---|---|---|
| ![広場](docs/img/plaza.png) | ![跳ね橋](docs/img/bridge.png) | ![骨の谷](docs/img/gorge.png) |

## 遊び方

https://tabo-syu.github.io/zanto/ をブラウザで開きます。手元で遊ぶ場合は、`index.html` を開きます。

| 操作 | キーボードとマウス | ゲームパッド | タッチ |
|---|---|---|---|
| 移動 | WASD / 矢印キー | 左スティック | 左側をなぞる |
| 攻撃（長押しで溜め攻撃） | J / 左クリック | X | 剣 |
| 回避（続けて攻撃で突き） | Space | A | 足 |
| 光弾 | L / 右クリック | RT | 弾 |
| 回復 | R | B | 雫 |
| 調べる・動かす | E | Y | 手 |
| 一時停止 | Esc | Start | 右上のボタン |

Androidのスマホでは、横に持つと全画面になります。「設定」の「横持ちで全画面」で止められます。iPhoneのブラウザにはページを全画面にする機能がないので、Safariの共有メニューから「ホーム画面に追加」を選び、ホーム画面から開いてください。記録はSafariで開いた時とは別になります。

## 開発

ゲームのコードは TypeScript で、`src/` にあります。`npm run build` は、`src/` を1つの `dist/zanto.js` にまとめ、`index.src.html` から `index.html` を作ります。公開ページは `index.html` と `dist/zanto.js` をそのまま配信するので、コードを変えたら、この2つも作り直して一緒にコミットします。

```sh
pip install fonttools brotli
npm install

npm run build   # dist/zanto.js と index.html を作る
npm run serve   # http://localhost:8123 で開く。src/ の変更は、ページを読み込み直すと反映される
npm test        # 動作確認（4分ほど）
npm run check   # 型の検査（tsc）
npm run lint    # 書式（oxfmt）と、使われていない変数や any などの検査（oxlint）
npm run format  # 書式を整える
```

`npm run serve` のページは、そのパソコンからだけ開けます。同じネットワークのスマホで試すときは、`HOST=0.0.0.0 npm run serve` で起動します。

`npm test` は、次の4つを順に動かします。1つだけ動かすこともできます。

| コマンド | 確かめること |
|---|---|
| `npm run test:rules` | 画面を出さずにゲームを動かし、最初からボスまでの順路、戦い、戻れない場所がないことなど。ゲームの状態の移り変わりも基準と比べる |
| `npm run test:screens` | 実際のページをキーボード、ゲームパッド、タッチで動かし、描画の内容と画像を基準と比べる |
| `npm run test:save` | 保存した続き、倒れたあと、二周目など |
| `npm run test:sound` | 音楽と効果音を基準と比べる |

基準は `test/base/` にあります。ゲームの動きや見た目をわざと変えたときは、違いを確かめてから `node test/rules.js --update` のように `--update` を付けて作り直します（`screens.js` と `sound.js` も同じ）。画像が違ったときは、`shots/` に違いの画像を書き出します。

画面、保存、音のテストにはChromiumが必要です。なければ `npx playwright-core install chromium` で入れます。

撮影用のスクリプトにはGoogle Chromeが必要です。Chromeの場所は、環境変数 `CHROME` で変えられます。

## ファイル

| 場所 | 内容 |
|---|---|
| `src/types.ts` | ルールの状態、敵、仕掛けなど、いくつものファイルで使う型 |
| `src/main.ts` | 起動、毎フレームの進行、保存 |
| `src/level.ts` `src/level_content.ts` | 地形、敵と物の配置 |
| `src/places.ts` | ルール・描画・場面が使う、ステージの中の決まった場所 |
| `src/sim.ts` `src/objs.ts` | 主人公の動き、仕掛け |
| `src/foes.ts` `src/boss.ts` | 敵、ボス |
| `src/ending.ts` | 結末の進み方 |
| `src/memory.ts` `src/folk.ts` | 町の記憶の場面 |
| `src/gfx.ts` `src/shaders.ts` `src/mesh.ts` `src/view.ts` | 描画 |
| `src/art_tiles.ts` `src/art_props.ts` `src/art_chars.ts` | ドット絵（コードで描く） |
| `src/audio.ts` | 音（コードで鳴らす） |
| `src/ui.ts` `src/input.ts` | 画面の表示、入力 |
| `dist/zanto.js` | `src/` をまとめたもの（自動で作る） |
| `test/` | テストと、その基準 |
| `tools/` | ビルド、撮影、自動プレイ |
| `docs/DESIGN.md` | 設計メモ（英語） |

## フォント

DotGothic16とShippori Mincho B1を使っています。どちらもSIL Open Font License 1.1です。全文は `fonts/` にあります。
