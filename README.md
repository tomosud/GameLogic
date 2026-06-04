# GameLogic — ゲームロジック学習ノート

ゲームのロジック（メカニクス・ダイナミクス・設計理論など）について学んだ内容を、ドキュメントとしてまとめていくリポジトリ。
資料を読み込み → 翻訳・要約・解説の形でmdに残し、知識を積み上げていく。

https://tomosud.github.io/GameLogic/

---

## ドキュメント構成

概要はこの `README.md`、個々の内容は `docs/` 配下に「章」のように分割して記述する。
作業ルールやディレクトリ構成は [00_workflow.md](docs/00_workflow.md) を参照。

### 目次

| 章 | 内容 |
|----|------|
| [00 ワークフロー](docs/00_workflow.md) | このリポジトリの作業手順・ディレクトリ構成・ツール運用ルール |

#### 第1資料：MDA フレームワーク

原論文: Hunicke, LeBlanc, Zubek "MDA: A Formal Approach to Game Design and Game Research" (GDC 2001–2004)
原本: [source/MDA.pdf](source/MDA.pdf)

| 章 | 内容 |
|----|------|
| [01 全文翻訳](docs/MDA/translation.md) | 原論文の日本語全文訳（原文の構成を保持） |
| [02 要約](docs/MDA/summary.md) | 要点を素早く把握するためのまとめ |
| [03 解説](docs/MDA/explanation.md) | 背景・噛み砕き・批判・実践チェックリスト |

#### 第2資料：GameFlow

原論文: Sweetser, Wyeth "GameFlow: A Model for Evaluating Player Enjoyment in Games" (ACM Computers in Entertainment, 2005)
原本: [source/GameFlow_A_Model_for_Evaluating_Player_E.pdf](source/GameFlow_A_Model_for_Evaluating_Player_E.pdf)

| 章 | 内容 |
|----|------|
| [04 全文翻訳](docs/GameFlow/translation.md) | 原論文の日本語全文訳（図版と評価表を含む） |
| [05 要約](docs/GameFlow/summary.md) | GameFlow の8要素と検証結果の要点 |
| [06 解説](docs/GameFlow/explanation.md) | 設計チェックリスト・実践への落とし込み |

#### 第3資料：ビデオゲームの動機づけ（SDT）

原論文: Ryan, Rigby, Przybylski "The Motivational Pull of Video Games: A Self-Determination Theory Approach" (*Motivation and Emotion*, 2006)
原本: [source/2006_RyanRigbyPrzybylski_MandE.pdf](source/2006_RyanRigbyPrzybylski_MandE.pdf)

| 章 | 内容 |
|----|------|
| [07 全文翻訳](docs/SDTGameMotivation/translation.md) | 原論文の日本語全文訳（主要な表を Markdown 表として再構成） |
| [08 要約](docs/SDTGameMotivation/summary.md) | SDT の3欲求と4研究の要点 |
| [09 解説](docs/SDTGameMotivation/explanation.md) | 設計チェックリスト・実践への落とし込み |

---

## Webページとして読む

ドキュメントはルートの `index.html` でWebビューアとして閲覧できる（Markdownをブラウザ上でHTML化）。
表示するファイルは **自動的に探索** される（`manifest.json` を読み、無ければ GitHub API でリポジトリ内の `.md` を列挙）。
そのため、**`docs/` に `.md` を追加するだけで自動で目次に並ぶ**（ビルド作業は不要）。

### ローカルで確認する

ルートの `preview.bat` をダブルクリック（または実行）すると、
`manifest.json` を再生成 → ローカルサーバ起動 → ブラウザで `http://localhost:8000/` を開く。

```powershell
.\preview.bat
```

> `file://` で直接 `index.html` を開くと、ブラウザのCORS制限で `.md` を読み込めない。必ずサーバ経由（bat）で開くこと。

### GitHub Pages で公開する

このリポジトリには公開用の GitHub Actions（[.github/workflows/pages.yml](.github/workflows/pages.yml)）が含まれている。

1. GitHub にリポジトリを push する。
2. リポジトリの **Settings → Pages → Build and deployment → Source** を **「GitHub Actions」** に設定する。
3. `main` に push するたびに、`manifest.json` を自動生成してサイトを再デプロイする。
   公開URL: `https://<ユーザー名>.github.io/<リポジトリ名>/`

> `actions/deploy-pages` が `Failed to create deployment (status: 404)` で失敗する場合は、GitHub Pages が未有効か Source が GitHub Actions になっていない。上記の Settings → Pages 設定を一度保存してから再実行する。

使用している技術: 静的ホスティング（GitHub Pages）＋ クライアントサイドの [marked.js](https://marked.js.org/)（Markdown→HTML）、DOMPurify（サニタイズ）、highlight.js（コード装飾）。サーバ側ビルドは manifest 生成のみ。

---

## MDA フレームワークとは（超概要）

ゲームを3つの抽象度の層に分けて捉える考え方。

```
Mechanics（メカニクス）→ Dynamics（ダイナミクス）→ Aesthetics（エステティクス）
   ルール・コード            実行時の挙動・駆け引き         プレイヤーの体験・楽しさ
```

- **デザイナー**は M→D→A の順に作り、**プレイヤー**は A→D→M の順に体験する（視点が逆）。
- 「楽しさ」を8つの美的分類（感覚/空想/物語/挑戦/仲間意識/発見/表現/没入）に分解して語る。
- 体験（A）から逆算して、それを支える挙動（D）とルール（M）を設計する＝**体験駆動設計**。

詳細は各ドキュメントへ。

---

## GameFlow とは（超概要）

ゲームの「楽しい」を、フロー理論にもとづく8要素で評価するモデル。

```
Concentration / Challenge / Player Skills / Control
Clear Goals / Feedback / Immersion / Social Interaction
```

- 「面白い/面白くない」を、集中・挑戦・スキル・制御・目標・フィードバック・没入・社会性に分解して見る。
- Warcraft 3 と Lords of EverQuest の比較評価で、高評価ゲームと低評価ゲームを区別できることを示した。
- ゲームの楽しさを、レビューや設計チェックで扱いやすい評価項目に分解できる。

詳細は各ドキュメントへ。

---

## SDTゲーム動機づけ論文とは（超概要）

ゲームの楽しさや継続意図を、自己決定理論（Self-Determination Theory: SDT）の基本的心理欲求から説明する研究。

```
Autonomy（自律性） / Competence（有能感） / Relatedness（関係性）
```

- 「自分で選んでいる」「うまくできる」「他者とつながっている」という感覚が、楽しさや将来プレイ意図を予測する。
- 直感的操作やプレゼンスは、それ自体が目的というより、欲求充足へ到達するための入口として扱える。
- 表を含む実証結果を、設計チェックに使いやすい形に整理している。

詳細は各ドキュメントへ。

---

## ディレクトリ

```
.
├── README.md        … 本ファイル（概要・目次）
├── index.html       … Webビューア（GitHub Pages / ローカル共通）
├── preview.bat      … ローカル確認用（manifest生成＋サーバ起動）
├── manifest.json    … md一覧（自動生成 / Git管理外）
├── assets/          … ビューアの JS・CSS
├── tools/           … manifest 生成スクリプト
├── docs/            … ドキュメント本体
│   ├── MDA/         … MDA資料（translation / summary / explanation / images）
│   ├── GameFlow/    … GameFlow資料（translation / summary / explanation / images）
│   └── SDTGameMotivation/ … SDTゲーム動機づけ資料（translation / summary / explanation / images）
├── source/          … 元資料（PDF等の原本）
├── temp/            … 中間ファイル（Git管理外 / .gitignore）
└── .github/workflows/pages.yml … GitHub Pages 自動デプロイ
```
