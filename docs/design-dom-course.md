# 設計メモ：DOM 操作入門コース

状態：T-047（ループガード）・T-048（サンドボックス実行）・T-049（検査）・T-050（プレビュー）実装済み。T-051（最初の 3 レッスン：content/courses/dom-basics）実装済み。T-057 で構成を「同一オリジンの中継ページ sandbox.html → srcdoc の隔離フレーム」に変更（オフライン対応。末尾「T-057 での変更」参照）。公開は H-004 の承認後。

## 目的

ボタンを押したら文字が変わる、リストに項目を追加する、など「画面を動かす」JavaScript を、ブラウザだけで書いて・見て・採点できるようにする。

## 前提と制約

- これまでの演習は Web Worker（DOM なし）で実行している。DOM を使うには実際の `document` が必要。
- サイトの CSP は `script-src 'self'`（インライン・eval 不可）。これは変えない。
- 学習者のコードがサイト本体（進捗の localStorage・ページ）に触れてはならない（CLAUDE.md §9）。
- 外部依存を追加しない（jsdom などは使わない）。

## 試作で確かめたこと（2026-12-13、Chromium / Playwright）

| 確認したこと | 結果 |
| --- | --- |
| `sandbox="allow-scripts"`（allow-same-origin なし）の iframe から親ページへのアクセス | `SecurityError` で遮断される。origin は `"null"` |
| サンドボックス用ページに専用の CSP（`script-src 'self' 'unsafe-eval'`）を付けて `new Function` で実行 | 動作する。親ページの CSP は変更不要、CSP 違反なし |
| サンドボックス iframe 内の無限ループ | **親ページごと固まる**（同じスレッド）。Worker のように `terminate()` できない |

## 方式

### 実行環境：サンドボックス iframe

- 新しいページ `src/sandbox.html` + `src/js/sandbox.js` を用意する。
  - `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-eval'; style-src 'self'">`
  - `'unsafe-eval'` はこのページだけ。opaque origin なので、評価されたコードは親ページ・localStorage・Cookie に触れられない。
- レッスン画面は `<iframe sandbox="allow-scripts allow-forms" src="sandbox.html">`（allow-forms は submit イベントを発火させるため。T-054 で追加。送信自体は sandbox.html の CSP `form-action 'none'` で禁止） を作り、`postMessage` で `{ html, code, tests }` を送る。
- sandbox.js は受け取った `html` を作業領域に入れ（教材由来の固定 HTML。学習者は HTML を書かない）、harness と同じ形式で `code` とテストを実行し、結果を `postMessage` で返す。
- 親側は `event.source === iframe.contentWindow` を必ず確認する（origin は `"null"` なので origin では判別しない）。
- 実行のたびに iframe を作り直す（前回の状態・イベントリスナーを残さない）。

### 無限ループ対策：ループガード

iframe は止められないため、実行前に学習者のコードを変換して、ループの先頭に回数と時間のチェックを入れる。

- `src/js/loopguard.js`（純粋関数、UMD）。markdown.js のシンタックスハイライトと同じ方式のトークナイザで、文字列・コメント・テンプレートリテラルを避けながら `for (...)`・`while (...)`・`do` の本体の先頭に `__guard();` を挿入する（本体が `{` でない 1 文の場合は `{ __guard(); 文 }` に包む）。
- `__guard` は 1 回の実行で合計 100 万回、または開始から 1 秒を超えたら例外「実行時間の上限…」を投げる。
- 再帰はスタックの上限で止まるので対象外。
- 予備の安全策：親側でも 3 秒以内に結果が返らなければ iframe を取り除き、エラーを表示する（固まり続けることはないが、ガードをすり抜けた場合の表示のため）。
- ループガードは Node のユニットテストで網羅的に検査する（文字列中の `for`、ネスト、ラベル付き文、`for...of`、`do...while`）。

### 採点：DOM の状態をテストする

- テストは今と同じ `{ name, code }`。テストの中で `document.querySelector(...)` などで状態を確かめる。
- クリックなどの操作はテストの中で `element.click()` や `dispatchEvent(new Event("input"))` を呼んで再現する。
- 非同期（`await`）も今のハーネスと同じく使える。
- harness.js の `buildProgram` / `createEnv` / `summarize` をそのまま使う（sandbox.js は Worker の代わりの実行場所になるだけ）。

### 画面：プレビュー

- `course.json` に `"runtime": "dom"` を持つコースのレッスンでは、エディタの下に「プレビュー」（表示用の iframe）を出す。
- 「実行」でプレビューを更新、「採点」は別の見えない iframe で行う（プレビューの状態に左右されない）。
- 教材は `page.html`（レッスンごとの固定 HTML。markdown と同じく検査対象）を持つ。

### 検査（validate / build）

- Node には DOM がない（依存を足さない方針）ため、DOM 演習の「模範解答が合格・初期コードが不合格」は Node の validate では確かめられない。
- 方針：`scripts/validate-dom.mjs` を追加し、Playwright（CI ですでに `--no-save` で導入済み）で実ブラウザの sandbox を使って、通常の validate と同じ規則で検査する。`npm run e2e` の前段で実行する。
- Node の validate は DOM 演習について構造・Markdown・文法の順序・整合性の検査だけを行い、「実行による検査は validate-dom で実施」と表示する。
- **公開の条件**：現在の deploy ワークフローは validate / test / build のみで e2e を実行しない。DOM コースを公開するには、deploy に e2e（validate-dom を含む）を追加する必要がある → 本番ワークフローの変更なので「要確認（人間）」に起票する（H-004）。承認されるまで DOM コースのレッスンは `draft` のままにする（build に含まれない）。

## 実装タスク（TASKS.md に起票）

1. T-047 ループガード（loopguard.js とユニットテスト）
2. T-048 サンドボックス実行（sandbox.html / sandbox.js / 親側ランナー）と E2E（隔離・無限ループ・結果の受け渡し）
3. T-049 DOM 演習の検査（validate-dom.mjs）と content 形式（runtime: dom、page.html）
4. T-050 レッスン画面のプレビュー表示
5. T-051 DOM 操作入門の最初の 3 レッスン（要素の取得と書き換え・イベント・リストの追加）— 実装済み。H-004 の承認までは通常の build で公開しない

## 実装メモ（T-049）

- `npm run validate`：DOM レッスンは構造・Markdown・文法の順序・整合性と page.html（script / on〜 属性 / javascript: 禁止）を検査し、「実行検査は validate:dom」と表示する。
- `npm run validate:dom`：build 済みの dist を配信し、Playwright で PSDomRunner を使って、模範解答の合格（2 回）・初期コードの不合格と構文エラーなし・「何も書かなくても合格するテスト」なしを検査する。
- `npm run build`：runtime: dom のコースのレッスンは、`--dom-verified` を付けたときだけ収録する（付けなければ「Skipped …」と表示して除外）。deploy で公開するには、validate:dom のあとに `node scripts/build.mjs --dom-verified` を実行する変更が必要（H-004）。

## T-057 での変更（オフライン対応）

- 問題：`sandbox` 属性付き（opaque origin）の iframe は Service Worker の管理外で、オフラインでは sandbox.html を読み込めない。blob: / data: / srcdoc の文書は作成元の CSP を引き継ぐため、レッスン画面（eval 不可）から直接作っても学習者のコードを実行できない。
- 構成：レッスン画面 → `<iframe src="sandbox.html">`（同一オリジン・SW が返す中継ページ。サイト自身のスクリプトだけを実行）→ `<iframe sandbox="allow-scripts allow-forms" srcdoc>`（opaque origin。中継ページが css/js を fetch して埋め込む）。内側は中継ページの CSP（`default-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; connect-src 'self'; form-action 'none'` など）を引き継ぐ。
- メッセージ：内側 ⇔ 中継（event.source で確認）⇔ レッスン画面（origin を確認）。dom-runner は 1 フレームにつき 1 回だけコードを送る。
- フォーム：送信を止め忘れると内側フレームが読み込み直されるため、sandbox.js が window の submit（trusted のみ）で既定動作を止める。dispatchEvent による合成イベントは止めないので、preventDefault を呼んだかどうかのテストは有効なまま。
- 検査（E2E）：親・最上位ページへのアクセス不可、origin が "null"、他ホストへの fetch が CSP（connect-src）で遮断、localStorage・Cookie 不可、オフラインでプレビューと採点が動く。
