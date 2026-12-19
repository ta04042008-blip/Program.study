# CLAUDE.md — 開発ルール（AI エージェント向け）

Program.study は、ブラウザだけでコードを書いて実行し、自動テストで採点できるプログラミング学習サイトです。
このリポジトリは **AI が人間の逐一の指示なしに継続開発する** ことを前提に運用します。

## 0. セッション開始時に必ず行うこと

1. リポジトリ直下に `STOP` ファイルがあれば、**何も変更せず終了**する（人間による緊急停止スイッチ）。
2. `PROGRESS.md` →「引き継ぎ」節を読み、前回の途中作業を把握する。
3. `npm run next` で最優先タスクを確認する（`TASKS.md` を解析して表示）。
4. `npm run check` で既存機能が壊れていないことを確認する。失敗していたら、その修正を最優先タスクとして扱う。

## 1. 自律作業ループ

```
タスク選択 → 実装 → 検証(npm run check / npm run e2e) → 記録 → コミット&プッシュ → 次のタスクへ
```

- **提案や計画だけで終わらせない。** 許可された範囲で実装・検証・記録まで行う。
- 1タスク完了ごとに `TASKS.md`（チェック）・`PROGRESS.md`（引き継ぎ）・`CHANGELOG.md`（Unreleased）を更新してコミットする。
- 未完了タスクがなくなったら、`ROADMAP.md` の次フェーズから具体的なタスクを 3〜8 件起こして `TASKS.md` に追加し、続行する。
- 軽微な仕様の不明点（文言・配色・教材の例題など）は合理的に判断して補完し、判断内容を `PROGRESS.md` の「判断ログ」に1行で残す。
- 人間への質問が必要な事項は `TASKS.md` の「要確認（人間）」に記載し、**その作業だけ保留して他のタスクを続ける**。

## 2. 中断に備える（利用上限・時間制限）

- 作業は小さく区切り、**30 分以上未コミットの状態を作らない**。
- 区切りごとに `PROGRESS.md` の「引き継ぎ」を更新（現在のタスク ID、済んだこと、次の一手、注意点）。
- 途中のまま中断する場合は、ブランチに `wip:` で始まるコミットを残し、`TASKS.md` の該当タスクを `[~]`（作業中）にする。
- 次回はまず `[~]` のタスクを再開する（`npm run next` は作業中タスクを最優先で表示する）。

## 3. 不具合対応と再試行の上限

- 不具合を見つけたら：原因調査 → 修正 → 再現テストの追加 → 再検証 まで行う。
- **同じ問題への修正の試行は最大 3 回**。3 回で解決しなければ、`TASKS.md` で `[!]`（ブロック）にし、試したことと仮説を記録して別タスクへ移る。
- CI が赤のまま新機能を追加しない。赤い場合は修正を最優先にする。

## 4. 安全ルール（絶対）

- 有料サービスの契約・追加課金・プラン変更を行わない。
- 認証情報（API キー・トークン・パスワード）をコード・ログ・コミット・Issue に書かない。`.env` はコミットしない。
- 重要データの削除、`main` ブランチへの直接 push、本番（GitHub Pages）設定の変更、force push、履歴の書き換えは **人間の事前確認が必要**。`TASKS.md` の「要確認（人間）」に起票する。
- 外部依存（npm パッケージ等）を追加しない。必要なら理由を添えて「要確認（人間）」に起票する。
- 検証（`npm run check`）に合格していない教材・コードを公開しない。ビルドは検証失敗時に自動で中断する。

## 5. ブランチ運用

- 開発ブランチ：`claude/lucid-sagan-ulojsj`（自動開発はすべてここにコミット＆プッシュ）。
- 本番ブランチ：`main`。GitHub Pages へのデプロイは `main` からのみ。`main` へのマージは人間が PR で承認する。
- プッシュが拒否された場合は force push せず、`git fetch origin <branch> && git merge --no-edit FETCH_HEAD` してから再プッシュする。

## 6. コマンド

| コマンド | 内容 |
| --- | --- |
| `npm run next` | 次に取り組むべきタスクを表示 |
| `npm run validate` | 教材の検査（構造・模範解答の合格・初期コードの不合格・常に合格するテストの検出・本文の出力コメントと実際の表示の照合・ヒントと模範解答の照合など） |
| `npm run validate:dom` | DOM 演習（runtime: dom のコース）の実行検査を実ブラウザで行う（build 後に実行） |
| `npm test` | ユニットテスト（Node 組み込みテストランナー、依存なし） |
| `npm run build` | `dist/` を生成（検証失敗があれば中断。`published` の教材のみ収録、模範解答は含めない） |
| `npm run check` | validate + test + build |
| `npm run e2e` | Playwright で実ブラウザ検証（build 後に実行。全教材を模範解答で解けるか等） |
| `npm run serve` | `dist/` を http://localhost:8080 で配信 |

## 7. 構成

```
src/                 静的サイト本体（ビルド不要の素の HTML/CSS/JS）
  js/harness.js      採点ハーネス（ブラウザ Worker と Node の両方で共有）
  js/markdown.js     安全な最小 Markdown レンダラ（生 HTML は常にエスケープ）
  js/runner*.js      Web Worker での隔離実行（3 秒でタイムアウト）
  sandbox.html / js/sandbox-host.js / js/sandbox.js / js/dom-runner.js  DOM 演習の実行環境（sandbox.html は同一オリジンの中継ページ。中に srcdoc で sandbox="allow-scripts allow-forms" の隔離フレームを作る）
  js/modules.js      疑似モジュール（複数ファイルの演習の import / export を 1 つのスクリプトにまとめる。ブラウザと Node で共有）
  js/loopguard.js     ループガード（DOM 演習のサンドボックスで無限ループを止めるためのコード変換）
  js/editing.js      エディタの入力補助（純粋関数。インデント維持・閉じ括弧で字下げ解除）
  js/explain.js      エラーメッセージの日本語解説
  js/progress.js     進捗の書き出し・読み込み（検査・統合）
  js/quiz.js         クイズの選択肢の表示順（問題文から決まる並び。正解の位置の偏りを防ぐ）
  js/settings.js    表示の設定（文字の大きさ・配色。localStorage に保存し、全ページの <head> で <html data-font-size / data-theme> に適用）
  js/search.js       サイト内検索（ビルド時に生成する data/search.json を検索。かな・全半角・大小文字を同一視。純粋関数）
  js/search-page.js  検索ページの画面（app.js が共有する PSApp の補助関数を使う。app.js の 1 ファイル 50 KB の上限のため分割）
  js/course-page.js  コースページの画面（同上。修了・進捗の消去・未完了だけ表示を含む）
  js/app.js          画面ロジック（進捗は localStorage に保存）
  manifest.webmanifest / icons/  ホーム画面に追加するための設定とアイコン
  sw.js              Service Worker（オフライン対応。build.mjs がバージョンと事前キャッシュ一覧を埋め込む）
content/glossary.json                           用語集（lessons で関連レッスンを "<course>/<lesson>" 形式で、related で関連する用語を用語 ID で参照）
content/courses/<course>/course.json            コース定義（lessons の順番が表示順。prerequisites で前提コース ID を指定）
content/courses/<course>/lessons/<id>/          レッスン 1 件
  meta.json  body.md  exercise.md  starter.js  solution.js
  page.html（runtime: dom のコースのみ。演習の画面。script・on〜 属性は不可）
  （演習が複数あるとき：meta.json の "exercises" 配列の 2 件目以降は exercise-2.md / starter-2.js / solution-2.js …）
  （複数ファイルの演習：演習に "files": ["math.js", "main.js"]（最後が入口。{ "name", "readonly": true } も可）、ファイルは starter.math.js / solution.math.js …）
scripts/             validate / build / e2e / serve / next-task
tests/               ユニットテスト
.github/workflows/   ci / deploy / autonomous-dev
```

## 8. 教材の追加手順（生成 → 検査 → 修正 → 登録 を一括で）

1. `content/courses/<course>/lessons/<id>/` に 5 ファイルを作成。`meta.json` の `status` は最初 `draft`。
   `"introduces": [文法 ID]` に、このレッスンで初めて教える文法を書く（ID は scripts/lib/syntax-features.mjs）。
   それより前のレッスンで導入されていない文法を、模範解答・初期コード・本文のコード例で使うと validate がエラーにする。
   新しい文法を教えるときは、必要なら syntax-features.mjs に検出パターンを追加してから introduces に書く。
   理解度チェックは任意で `"quiz": [{question, choices, answer(0 始まりの番号), explanation}]`。選択肢は表示時に問題ごとに決まった順番へ混ぜる（src/js/quiz.js）ので、「上の 2 つ」など位置に頼る選択肢は書かない。
   演習が 1 つなら `"exercise": {hints, tests}`、複数なら `"exercises": [{title, hints, tests}, ...]`（2 件目以降は `-2` 付きのファイル）。
2. `course.json` の `lessons` に ID を追加。
3. `npm run validate` が通るまで修正（再試行上限 3 回のルールを適用）。警告（難易度の段差など）も確認し、意図したものでなければ演習を分ける。
4. `QUALITY.md` の教材チェックリストを自己レビューし、満たしたら `status` を `published` にする。
5. `npm run check && npm run e2e` が通ったらコミット。

## 9. コーディング規約

- 外部ライブラリ・ビルドツールを使わない（Vanilla JS、ES5 互換スタイル in `src/js`、Node スクリプトは ESM）。
- 学習者のコードは必ず Worker（ブラウザ）/ vm（Node）内で実行し、DOM やページに触れさせない。
- ユーザー由来・教材由来の文字列を `innerHTML` に入れる場合は必ず `PSMarkdown` を経由するか `textContent` を使う。
- UI 文言は日本語。コードコメントは英語または日本語。
- 変更には対応するテスト（ユニット or E2E のチェック）を追加する。
