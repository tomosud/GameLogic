# 学習・ドキュメント作成ワークフロー

このリポジトリでの作業手順とルールをまとめる。新しい資料を追加するときはこの手順に従う。

---

## ディレクトリ構成

```
GameLogic/
├── README.md            … 概要・全体インデックス
├── .gitignore           … temp/・仮想環境・manifest.json を除外
├── index.html           … Webビューア本体
├── preview.bat          … ローカル確認用（manifest生成＋サーバ起動）
├── manifest.json        … md一覧（自動生成 / Git管理外）
├── assets/              … ビューアの app.js / style.css
├── tools/               … gen_manifest.py（md自動探索）
├── docs/                … ドキュメント本体（章ごとにmd分割）
│   ├── 00_workflow.md       … 本ファイル
│   ├── MDA/
│   │   ├── translation.md
│   │   ├── summary.md
│   │   ├── explanation.md
│   │   └── images/      … MDA.pdf から抽出した図版
│   ├── GameFlow/
│   │   ├── translation.md
│   │   ├── summary.md
│   │   ├── explanation.md
│   │   └── images/      … GameFlow PDF から抽出した図版
│   └── SDTGameMotivation/
│       ├── translation.md
│       ├── summary.md
│       ├── explanation.md
│       └── images/      … PDF から抽出した図版・表画像（必要時）
├── source/              … 元資料（PDF等）。原本はここに置く
│   ├── MDA.pdf
│   ├── GameFlow_A_Model_for_Evaluating_Player_E.pdf
│   └── 2006_RyanRigbyPrzybylski_MandE.pdf
├── temp/                … 中間ファイル置き場（Git管理外）
└── .github/workflows/   … pages.yml（GitHub Pages 自動デプロイ）
```

---

## Webビューアの仕組み

`docs/` に `.md` を追加すると、Webビューア（`index.html`）の目次に **自動で並ぶ**。

- ファイル一覧は `manifest.json` から読む。無い場合は GitHub API でリポジトリ内の `.md` を自動列挙する（フォールバック）。
- `manifest.json` は **自動生成物**なので Git 管理外（`.gitignore` 済み）。生成するのは次の2か所:
  - ローカル: `preview.bat`（内部で `python tools/gen_manifest.py` を実行）
  - ホスティング: GitHub Actions（push 時に生成してデプロイ）
- 各 `.md` の見出し（先頭の `# H1`）が目次のタイトルになる。
- ローカルでは必ず `preview.bat`（HTTPサーバ経由）で開く。`file://` 直開きは CORS で `.md` を読めない。

---

## ドキュメントの書き方ルール

1. **概要は `README.md`** に置き、全体像とリンク集（目次）の役割を持たせる。
2. **内容は資料ごとにフォルダ分け**する。`docs/<資料名>/` 配下に次の3点セットを置く。
   - **フォルダ名・ファイル名は ASCII（英数字）のみ**にする。日本語はパスに使わない（URL・Git・互換性のため）。本文は日本語でよい。
3. 1つの資料につき、原則として次の3点セットを作る:
   - **全文翻訳**（`translation.md`）— 原文に忠実な日本語訳。
   - **要約**（`summary.md`）— 要点を素早く把握するためのもの。
   - **解説**（`explanation.md`）— 背景・噛み砕き・批判・実践への落とし込み。
4. md 同士は相対パスでリンクし合い、行き来できるようにする。
5. 専門用語は初出時に原語（英語）を併記する。
6. 図版は `各資料フォルダの images/` に置き、相対パスで埋め込む（`![説明](images/xxx.png)`）。

---

## ツール・Python 環境のルール

- 処理に**ツールが必要な場合のみ**、このフォルダ以下に Python 仮想環境を作って使う。
  ```powershell
  # 仮想環境の作成と有効化（必要時のみ）
  python -m venv .venv
  .\.venv\Scripts\Activate.ps1
  pip install <必要なパッケージ>
  ```
- **中間ファイル・作業用の一時データは `temp/` に出力**する。
- `temp/` と仮想環境（`.venv/` 等）は **`.gitignore` に含めて Git 管理対象から外す**（設定済み）。
- 元資料（PDFなど）は `source/` に原本のまま残す。

### 今回（MDA.pdf）の実績メモ

- PDF のテキストは閲覧ツールで直接抽出できたため、**今回は Python 仮想環境も中間ファイルも不要**だった。
- そのため `temp/` は空のまま。将来、OCR・図抽出・大量データ処理などが必要になった場合に上記手順を使う。

---

## 新しい資料を追加するときの手順

1. 原本を `source/` に置く。
2. 内容を読み取る（必要ならツールを `temp/` と `.venv/` を使って用意）。
3. `docs/<資料名>/translation.md` / `summary.md` / `explanation.md` を作成（パスは ASCII）。
4. `README.md` の目次にリンクを追記。
5. 必要に応じて `temp/` を掃除（Git には乗らない）。
6. コミットする。
