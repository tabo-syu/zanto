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

ゲームのコードは TypeScript で、`src/` にあります。`npm run build` は、`src/` を1つの `dist/zanto.js` にまとめて圧縮し、`index.src.html` から `index.html` を作ります。公開ページは `index.html` と `dist/zanto.js` をそのまま配信するので、コードを変えたら、この2つも作り直して一緒にコミットします。

```sh
pip install fonttools brotli
npm install

npm run build   # dist/zanto.js と index.html を作る
npm run serve   # http://localhost:8123 で開く。src/ の変更は、ページを読み込み直すと反映される（圧縮しない）
npm test        # すべてのテスト（4分ほど）
npm run check   # 型の検査（tsc）
npm run lint    # 書式（oxfmt）と、使われていない変数、短すぎる名前、any などの検査（oxlint）
npm run format  # 書式を整える
```

`npm run serve` のページは、そのパソコンからだけ開けます。同じネットワークのスマホで試すときは、`HOST=0.0.0.0 npm run serve` で起動します。

テストは [Vitest](https://vitest.dev/) で動かします。一部だけ動かすこともできます。

| コマンド | 確かめること |
|---|---|
| `npm run test:unit` | `src/` の中の `*.test.ts`。敵、主人公、仕掛けを1つずつ動かす |
| `npm run test:e2e` | `e2e/rules/` は、画面を出さずに、最初からボスまでの順路や戦いを通しで動かす。`e2e/page/` は、実際のページで、画面、保存、音を確かめる |
| `npm run test:performance` | 起動と1コマの処理にかかる時間を測って、表にする |

ゲームの状態の移り変わり、描画の内容、画像、音は、`e2e/base/` の基準と比べます。ゲームの動きや見た目をわざと変えたときは、違いを確かめてから `npm run test:e2e -- -u` で基準を作り直します。画像が違ったときは、`shots/` に違いの画像を書き出します。

`src/` か、ビルドの設定を変えたら、変更をコミットしたあとに `npm run record:performance` を動かします。速さの測定結果が [docs/performance.md](docs/performance.md) に1行増えるので、それもコミットします。

`e2e/page/` のテストにはChromiumが必要です。なければ `npx playwright-core install chromium` で入れます。別の場所にあるChromeを使うときは、環境変数 `CHROME` に場所を書きます。

## ファイル

`src/` は5つの層に分かれています。上から `app`、`view`、`rules`、`stage`、`math` の順で、上の層だけが下の層を読み込みます。`npm run lint` が、逆向きの読み込みを見つけます。

| 場所 | 内容 |
|---|---|
| `src/app/` | 起動、毎フレームの進行、保存、全画面 |
| `src/view/` | 描画（`scene/`、`webgl/`）、ドット絵（`art/`）、画面の表示（`ui/`）、音（`audio/`）、入力 |
| `src/rules/` | 主人公（`player/`）、敵とボス（`foes/`）、仕掛け（`objects/`）、体の動き、飛ぶ物、記録、結末 |
| `src/stage/` | 地形、敵と物の配置、ステージの中の決まった場所、町の記憶の内容 |
| `src/math/` | 数、角度、乱数、位置の計算。ほかの層を読み込まない |
| `dist/zanto.js` | `src/` をまとめて圧縮したもの（自動で作る） |
| `src/**/*.test.ts` `src/rules/testing.ts` | 単体テスト。確かめるファイルの隣に置く |
| `e2e/` | 通しで動かすテストと、その基準 |
| `tools/` | ビルド、開発用サーバー、oxlintの検査 |
| `docs/principles.md` | 基本の考え方。何を大事にするか、守ること、色の意味 |
| `docs/learning-by-dying.md` | 死んで覚える作りの考え方。罠、敵、助け、言葉を変える前に読む |
| `docs/story.md` | 物語と、置いてある物の意味 |
| `docs/stage.md` | ステージの設計。場所、近道、拾い物の置き場所 |
| `docs/play.md` | 遊び方の設計。主人公の動き、戦い、持ち物、敵、ボス |
| `docs/graphics.md` | 絵の設計。描き方、隠れた所の見せ方、攻撃の跡 |
| `docs/playtests.md` | 遊んで確かめた記録 |
| `docs/performance.md` | 速さを測った記録 |
| `docs/decisions/` | 決めたことと、その理由の記録（ADR） |
| `CHANGELOG.md` | 版ごとの、変わったことの一覧 |
| `CLAUDE.md` | Claude がこのリポジトリで作業する時の決まり |

## フォント

DotGothic16とShippori Mincho B1を使っています。どちらもSIL Open Font License 1.1です。全文は `fonts/` にあります。
