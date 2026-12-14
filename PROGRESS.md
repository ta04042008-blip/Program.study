# PROGRESS — 進捗と引き継ぎ

## 現在の状態（2026-12-14）

- フェーズ 0〜2 完了。フェーズ 3（コース拡大）・4（運用・品質）進行中。JavaScript 入門 15・アルゴリズム入門 9・JavaScript 中級 11・DOM 操作入門 7 レッスン（4 コース。DOM 操作入門は H-004 の承認まで非公開）、用語集 73 語。
- `npm run check`：validate 42/42 合格、ユニットテスト 193 件合格、ビルド成功。`npm run validate:dom`：DOM 7 レッスン合格。
- `npm run e2e`：全チェック合格（全教材を UI 上で模範解答により合格、DOM コース、複数ファイルの演習、エラーの場所、修了記録の印刷、目次、復習のおすすめ、オフライン、375px、アクセシビリティ、コンソールエラーなし）。

## 引き継ぎ（次のセッションはここから）

- 現在のタスク：なし（T-076 まで完了）
- 次の一手：`npm run next` → T-077（本文の出力コメントの自動検査）。harness.buildProgram の前置き行を変えたら USER_CODE_LINE も直す（tests/harness.test.mjs が検出）。テストで使える assert は ok / equal / deepEqual / includes / throws / isFunction など harness.js の assert のみ（validate が検査）。サイズの上限は scripts/lib/budget.mjs の LIMITS。T-061 は調査のみで完了（行番号はもともと表示していない）。色を変えたら tests/contrast.test.mjs の組み合わせ（PAIRS）も見直す。
  - 注意：タスクを起こす前・ファイルを作る前に、既存の実装やファイルがないか確認する（T-062 で既存の contrast.test.mjs を cat > で上書きしかけた。git の差分で気づいて復元済み）。新規作成は存在確認してから。meta の演習に "files": [...]（最後が入口）、ファイルは starter.<名前>.js / solution.<名前>.js（2 つ目の演習は starter-2.<名前>.js）。introduces に module-export / module-import。テストからは入口ファイルの名前がそのまま見え、ほかのファイルは __modules["math.js"].名前 で参照できる。E2E は DOM コースを自動で --dom-verified の一時サイトで検査するので、レッスンを足せば E2E にも含まれる。DOM コースの検査は npm run build → npm run validate:dom。公開確認用の dist は `node scripts/build.mjs --dom-verified --out <dir>` で作れる（通常の build・deploy では DOM レッスンは公開されない）。
- 注意点：
  - `src/js/package.json` は Node から UMD を CommonJS として読むためのもの。dist にはコピーしない（build.mjs で除外済み）。
  - Markdown は `#`/`##` → h2、`###` → h3（h1 はページタイトル専用）。
  - エラー解説は `src/js/explain.js` の RULES に正規表現で追加する。上から順に最初に一致したものが使われるため、具体的なルールほど上に置く。
  - エディタは wrap="off" 前提で行番号ガター（#gutter）と 1 行ずつ対応させている。折り返しを有効にすると行番号がずれるので注意。
  - 進捗キー：演習 1 は従来どおり `course/lesson`、演習 2 以降は `course/lesson#N`。レッスン完了 = 全演習完了（catalog の lessons[].exercises で件数を持つ）。
  - 教材は「それまでのレッスンで習った文法だけ」で解けるようにする（例：13-practice では some/find/スプレッド構文を使わず filter(...).length で代用）。
  - エディタのキー処理（app.js の keydown）：Esc→Tab で外へ移動（tabIndents）、IME 変換中（isComposing / keyCode 229）は何もしない、setRangeText の後は input イベントを手動で発火する。
  - 本文のコード例の出力コメントは必ず node で実行して確かめる（14-math で 1980 * 1.1 の誤差の例が誤っていたのを発見）。
  - course.json は JSON として編集する（整形済みのため sed での置換は効かない）。
  - course.json の `prerequisites`（コース ID の配列）を書くと、前提コースで導入済みの文法は「習った」扱いになり、コース一覧・コースページに前提として表示される。
  - アルゴリズム入門の演習では組み込みメソッド（indexOf/findIndex、Math.max/min、sort）をテスト内で上書きして、自力実装を確認している。
  - オフライン対応：`src/sw.js` はテンプレート。build.mjs が `__BUILD_VERSION__`（内容ハッシュ）と `['__PRECACHE_LIST__']`（dist の全ファイル）を置換する。ファイルを追加すると自動で事前キャッシュ対象になる。戦略はネットワーク優先・失敗時キャッシュ（ページはクエリ無視で照合）。
  - 疑似モジュール（src/js/modules.js）：入口ファイル以外は IIFE（"use strict"、export は Object.freeze したオブジェクト）、入口ファイルはトップレベルに残す。ライブバインディングは再現しない。エラー行番号は連結後の位置になる点に注意（行の対応表 lines と PSModules.locate で元のファイルと行に戻す。T-066）。
  - 復習のおすすめ（T-072）：PSProgress.reviewCandidates。点数＝（採点回数 − 演習数）＋ ヒント数×2、2 以上の完了済みレッスンを点数順に最大 3 件。
  - 学習の記録：進捗エントリの `attempts`（初回合格までの採点回数。合格後は数えない）と `hints`（表示したヒント数の最大）。統合時は大きい方を採用。集計は PSProgress.lessonStats。course.html も progress.js を読み込む。
  - 「再帰で書かれているか」の検査：テスト内で関数名に包み関数を再代入して呼び出し回数を数える（function 宣言は再代入可能。finally で元に戻す）。
  - 「効率のよい方法か」の検査：テスト内で配列を Proxy で包み、要素の読み取り回数に上限を設ける（05-binary-search）。
  - 本文の「実行結果」はサイトの console 表示形式（配列は `[1, 2, 3]`）に合わせる。Node の表示（`[ 1, 2, 3 ]`）とは異なる。
  - アイコン PNG（src/icons/*.png）は icon.svg から Playwright で一度だけ書き出してコミットしたもの。デザインを変えたら作り直し、tests/manifest.test.mjs でサイズを確認する。
  - 採点ハーネス：テストは async 関数として順に実行（テスト内で await 可）。テストごとの時間制限 1 秒、一度時間切れが出たら以降は 150ms。終了時に __report.finish()。
    - ブラウザ：Worker は finish 後、学習者のタイマーが残っていれば最大 1 秒待ってから結果を返す（全体の上限 3 秒）。
    - Node：vm の microtaskMode: 'afterEvaluate' と仮想時計のタイマーで、runCode は同期のまま。サンドボックス由来の未処理 rejection は無視（プロセスを落とさない）。
  - 難易度の段差の行数は「模範解答のうち初期コードにない行」。前提コースがあれば、その最大値から比べ始める。
  - 条件演算子・?. / ?? は js-intermediate/06 で導入済み（js-basics・algorithms では未習扱い）。
  - Markdown は表（| a | b | の行＋ | --- | の区切り行）に対応。セルは inline() で描画（生 HTML はエスケープ）。
  - DOM サンドボックス：sandbox.html は sandbox="allow-scripts" の iframe 専用（opaque origin）。sandbox.js は 1 フレーム 1 回だけ実行し、親（dom-runner.js）は実行ごとにフレームを作り直す。メッセージは event.source で相手を確認する（origin は "null"）。
  - サンドボックスのフレームは Service Worker の管理外になる可能性があり、sandbox.html は同一オリジンの中継ページ（T-057）。js/sandbox-host.js が css/sandbox.css と harness・loopguard・sandbox.js を fetch して srcdoc に埋め込み、sandbox="allow-scripts allow-forms" の内側フレームを作る。メッセージは レッスン画面 ⇔ 中継 ⇔ 内側 で中継。内側は中継ページの CSP を引き継ぐ（unsafe-eval / unsafe-inline はこのため。connect-src は 'self' のみ）。Playwright では frameLocator('#preview iframe').frameLocator('iframe') で内側に入る。オフラインでも動作（E2E で検査）。
  - DOM 演習のテストは同じページで順に実行されるため、前のテストの操作が残る。値は「押す前との差」で比べ、空のコードで合格しないよう「追加されたこと」も確かめる（validate:dom が検出する）。
  - DOM ページは独自の style を持てない（サンドボックスの CSP）。演習で使う class の見た目は src/css/sandbox.css に足す（.badge / .done / .cheap / .error / .invalid）。
  - サンドボックスは sandbox="allow-scripts allow-forms"。allow-forms がないと submit イベント自体が発火しない。送信は sandbox.html の CSP form-action 'none' で止める（tests/manifest.test.mjs で固定）。DOM 演習のテストでフォームを送るときは form.requestSubmit()、preventDefault の確認は dispatchEvent(new Event("submit", { cancelable: true })) の戻り値。
  - build.mjs のオプション：--content <dir>（教材の場所）、--out <dir>（出力先）、--dom-verified（DOM レッスンを収録）、--allow-invalid-drafts。E2E はテスト用 DOM コースを一時ディレクトリにビルドして検査している。
  - CSS の `[hidden]` は `!important` で非表示にしている。display を指定するクラスでも hidden が効く。

## 判断ログ（軽微な仕様の補完）

- 2026-12-14：目次（T-076）の見出し id は Markdown レンダラではなく画面側で sec-1, sec-2… と連番で付けた（本文由来の文字列を id に使わないので安全・重複なし）。表示は本文の見出しが 3 つ以上のレッスンだけ。
- 2026-12-14：復習のおすすめ（T-072）の基準は「採点回数 − 演習数 ＋ ヒント数×2 が 2 以上」。初回で合格したレッスンは出さない。
- 2026-12-14：Map / Set の演習を作る際、コンソール表示が `{}` になること・deepEqual が中身を比べないことを発見し、同じタスク内で修正した。
- 2026-12-14：T-061 は前提（エラーに行番号を表示している）が誤りだったため、調査のみで完了とし、行番号の表示を T-066 として起票した。
- 2026-12-13：DOM 演習のオフライン対応は、親ページの CSP を緩めず、同一オリジンの中継ページ＋srcdoc の隔離フレームで実現した（T-052 では一旦「接続が必要」と表示する対応にした）。
- 2026-12-13：DOM 操作入門のレッスンは status を published にした（自己レビュー済み・validate:dom 合格）。実際の公開は H-004 の承認後に deploy へ --dom-verified を付けたとき。
- 2026-12-13：DOM レッスンは build に --dom-verified を付けたときだけ公開する（実ブラウザ検査を通っていない教材を公開しないため）。現行の deploy では公開されない。
- 2026-12-13：ループガードは本体ではなくループの条件式に入れる（1 文だけの本体を包む必要がなく、本体内の try...catch で握りつぶされないため）。for...of / for...in は { の直後のみ。
- 2026-12-13：DOM 演習はサンドボックス iframe（allow-scripts のみ）＋専用ページの CSP で 'unsafe-eval' を許可する方式。opaque origin のため本体には触れられない。サイト本体の CSP は変えない。
- 2026-12-13：非同期テストは明示フラグではなく、全テストを常に async 関数として実行する方式にした（同期テストの挙動は変わらず、仕組みが 1 つで済むため）。
- 2026-12-13：難易度の段差は「直前のレッスン」ではなく「コース内でそれまでの最長の模範解答」と比べる（短いレッスンの直後で誤検出しないため）。行数は空行・コメント行を除く。
- 2026-12-13：JavaScript 中級は分割代入→スプレッド→クラスの順。非同期処理は採点ハーネスの対応が必要なため T-041 に分離。
- 2026-12-13：採点回数は「初めて合格するまで」を数える（合格後の再採点で数字が増えると振り返りに使いにくいため）。ヒントは表示した最大数。
- 2026-12-13：オフライン対応は「ネットワーク優先」。オンライン時は常に最新の教材を表示し、オフライン時のみキャッシュを使う（サイト全体が約 330KB のため初回訪問時に全件を事前キャッシュ）。
- 2026-12-13：アルゴリズム入門は JavaScript 入門を前提コースとし、新しい文法は導入しない（introduces は空）。
- 2026-12-13：総合演習（13-practice）をコースの最後へ移動。レッスン ID は保存済みの進捗を壊さないため変更しない（ID の番号と表示順は一致しなくてよい）。
- 2026-12-12：進捗の読み込みは置き換えではなく統合（完了は失わない・コードは読み込んだ側を優先・完了日は早い方）。
- 2026-12-12：クイズはレッスン完了の条件に含めない（自己確認用）。回答状態も保存しない。
- 2026-12-12：複数演習は既存レッスンを壊さないよう後方互換（exercise / 既存の進捗キーをそのまま有効）にした。

- 2026-12-12：初期言語は JavaScript（ブラウザだけで実行でき、外部依存・サーバー不要のため）。
- 2026-12-12：進捗はサーバーを持たず localStorage に保存（アカウント機能は個人情報・運用コストが生じるため見送り）。
- 2026-12-12：模範解答は公開ビルドに含めない（学習効果を損なうため）。
- 2026-12-12：自律開発は単一ブランチ `claude/lucid-sagan-ulojsj` に集約し、本番（main）へは人間が PR でマージ。

## セッション履歴

| 日付 | 実行者 | 内容 |
| --- | --- | --- |
| 2026-12-14 12:20 UTC | Claude Code（定期実行） | T-067（ブラウザの構文エラーの行番号）・T-068（DOM 07 クイズアプリ）・T-069（アルゴリズム 08 選択ソート）・T-070（中級 09 エラー処理の応用）・T-071（修了記録の印刷）・T-072（復習のおすすめ）・T-073（アルゴリズム 09 マージソート）・T-074（中級 10 Map と Set。Map/Set の表示と比較の不具合も修正）・T-075（中級 11 クラスの継承）・T-076（レッスンの目次）完了、T-072〜T-080 を起票 |
| 2026-12-14 00:20 / 06:20 UTC（遅れて実行、1 回分として処理） | Claude Code（定期実行） | T-061（調査のみ）・T-062（コントラスト検査の追加。既存ファイルの誤上書きを復元）・T-063（配信サイズの上限）・T-064（DOM 06 表示の切り替え、使えない assert の検出）・T-065（アルゴリズム 07 スタックとキュー）・T-066（エラーの場所の表示）完了、T-061〜T-071・H-005 を起票 |
| 2026-12-13 18:20 UTC | Claude Code（定期実行） | T-058（疑似モジュール変換）・T-059（複数ファイルの演習）・T-060（JavaScript 中級 08 モジュール）完了 |
| 2026-12-13 12:20 UTC | Claude Code（定期実行） | T-045〜T-050 完了（JavaScript 中級の総合演習、Markdown の表、DOM コースの設計、ループガード、サンドボックス実行、DOM 演習の検査、プレビュー表示）、T-051（DOM 操作入門の最初の 3 レッスン）・T-052（DOM 演習のオフライン時の表示）・T-053（DOM コースの実画面 E2E）・T-054（フォームと入力チェック）・T-055（やることリストの総合演習）・T-057（DOM 演習のオフライン対応）・T-056（モジュールの設計）完了、T-047〜T-060・H-004 を起票 |
| 2026-12-13 06:20 UTC | Claude Code（定期実行） | T-027〜T-044 完了（アルゴリズム入門コース新設・再帰・二分探索・挿入ソート、JavaScript 中級コース新設、スクリーンリーダー対応、難易度の段差チェック、ホーム画面に追加、非同期処理（採点ハーネス対応＋レッスン）、配列メソッドの応用、オフライン対応、学習の記録）、T-034〜T-040 を起票 |
| 2026-12-13 00:20 UTC | Claude Code（定期実行） | T-019〜T-026 完了、T-027〜T-033 を起票 |
| 2026-12-12 18:20 UTC | Claude Code（定期実行） | T-014〜T-018 完了、T-019〜T-026 を起票 |
| 2026-12-12 | Claude Code（対話） | 基盤構築、6 レッスン、検査・テスト・E2E、自律実行の仕組みを導入。定期実行（6 時間ごと）を登録。T-010〜T-013 完了 |
