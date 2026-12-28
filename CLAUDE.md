# 残灯 ZANTO

ゲームの説明と開発の手順は `README.md` にあります。文書は日本語で書きます。

@docs/principles.md

## 触る前に読む文書

| 変える物 | 読む文書 |
|---|---|
| 物語、置物、町の記憶 | `docs/story.md` |
| 地形、近道、拾い物や敵の置き場所 | `docs/stage.md` |
| 主人公の動き、戦い、持ち物、敵、ボス | `docs/play.md` |
| 描画、ドット絵、攻撃の見た目 | `docs/graphics.md` |
| 難しさ | `docs/playtests.md` |

「なぜこうしたのか」は `docs/decisions/` にあります。

## ゲームの中身を変える時

罠、敵、落下、助け、画面に出す言葉を足す時と変える時は、下の「死んで覚える作りの考え方」に従います。

- 作る前に「作る前の確かめ方」の 3 つに答え、その答えを PR の本文に書く。
- 頼まれていない説明、ヒント、救済を足さない。
- 絵や動きで伝わることを、言葉にしない。

@docs/learning-by-dying.md

## 文書を書く時

- 上の表の設計の文書（`story.md`、`stage.md`、`play.md`、`graphics.md`）には、今のゲームのことだけを書く。ゲームを変えた PR で、合わなくなった所を書き直す。「前は」「v1.5 から」とは書かない。
- コードにある数値は書き写さず、`src/rules/foes/foe_config.ts` の `FOE_STATS` のように場所を書く。「約 20 回倒れる」のような、ねらいを示す数値は書いてよい。
- `docs/principles.md` と `docs/learning-by-dying.md` は、作者が決めた時だけ変える。

## 変更を記録する時

- 版を上げる PR は、`CHANGELOG.md` にその版の項目を足す。
- 別の案もあり、後から理由を聞かれそうな決定は、`docs/decisions/` に ADR を足す。書き方は `docs/decisions/README.md` にある。
