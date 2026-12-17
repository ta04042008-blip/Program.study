# TASKS — 優先順位付きの作業一覧

記法：`- [ ] P<優先度> T-<番号> タイトル — 詳細`
状態：`[ ]` 未着手 / `[~]` 作業中 / `[x]` 完了 / `[!]` ブロック（理由を併記）
優先度：P1（最優先）〜 P3。同じ優先度なら上から順に着手。`npm run next` で次のタスクを表示できる。

## 進行中・未着手
- [x] P2 T-089 クイズの正解の位置の偏りをなくす — 現状 113 問中 69 問が 2 番目の選択肢が正解（61%）。表示時に選択肢の順番を問題ごとに決まった並びで混ぜ（問題文から決める。毎回同じ順）、採点は元の番号で行う。validate でコース内の正解位置の偏りも警告
- [x] P3 T-090 JavaScript 中級 15：JSON — JSON.stringify / JSON.parse でデータを文字列にして保存・復元する。parse のエラー処理
- [x] P3 T-091 アルゴリズム入門 13：貪欲法 — おつりの硬貨の枚数を最小にする。うまくいかない硬貨の組み合わせの例と動的計画法（11）との比較
- [x] P3 T-092 学習の継続日数 — トップページに「連続学習 N 日」と直近 7 日の学習の有無を表示（completedAt から計算。進捗の書き出しにも含まれる）
- [x] P3 T-093 （取り下げ：既存の js-intermediate/06-conditional-operators で扱い済み）JavaScript 中級 16：?. と ?? — 値がない（undefined / null）ときの扱い。オプショナルチェーンと Null 合体演算子、|| との違い（0 や空文字）
- [x] P3 T-094 アルゴリズム入門 14：オブジェクトで数えて速くする — 二重ループで探す方法と、オブジェクトに覚えておいて 1 回で探す方法（2 つの数の和・重複の検出）。比べた回数で手間をくらべる
- [x] P3 T-095 JavaScript 中級 17：総合演習 3 — クラス・Map・JSON・エラー処理を組み合わせ、データを JSON で保存・復元できる単語帳を作る（演習 2〜3 つ）
- [x] P3 T-096 進捗の書き出しファイルの読み込み時に、未来の日付や壊れた completedAt を取り除く（継続日数の計算が壊れないように。PSProgress の検査に追加）
- [x] P3 T-097 （取り下げ：既存の renderLessonTerms でレッスンページに「このレッスンの用語」を表示済み）レッスン本文の用語に用語集へのリンクを付ける — 用語集の lessons にそのレッスンが入っている用語を、本文の最後に「このレッスンの用語」として一覧表示（用語集ページの該当の用語へ移動）
- [x] P3 T-098 JavaScript 中級 17：日付と時刻（Date） — new Date・getFullYear など・日付の差の計算・toISOString。時差（タイムゾーン）でずれる例
- [x] P3 T-099 アルゴリズム入門 15：文字列のアルゴリズム — 回文の判定（両端から）・アナグラムの判定（文字を数える）。14 の数え方を応用
- [x] P3 T-100 validate：ヒントに書いたコード片（`…` や「〜と書きます」の部分）で使う関数・メソッド名が、模範解答に出てこなければ警告（ヒントと解答の食い違いの検出）
- [x] P2 T-101 日付の教材を複数のタイムゾーンで検査 — npm test に、TZ=America/New_York・Asia/Tokyo・Australia/Sydney で validate を子プロセス実行するテストを追加（夏時間で採点が変わる教材を防ぐ）
- [x] P3 T-102 アルゴリズム入門 16：素数とエラトステネスのふるい — 1 つずつ割って調べる方法（√n まで）と、ふるいでまとめて求める方法の手間の比較
- [x] P3 T-103 JavaScript 中級 18：クロージャ — 関数が作られた場所の変数を覚えている仕組み。カウンターを作る関数・設定を閉じ込めた関数
- [x] P3 T-104 DOM 操作入門 11：タイマー — setInterval / clearInterval でストップウォッチ（開始・停止・リセット）。テストは仮想時間でなく実時間の短い待ちで確かめる
- [x] P3 T-105 アルゴリズム入門 17：最大公約数（ユークリッドの互除法） — 1 つずつ試す方法と、割った余りをくり返す方法の手間の比較。最小公倍数・分数の約分への応用
- [x] P3 T-106 JavaScript 中級 19：ゲッター・セッターと static — クラスの get / set で値を確かめて書きこむ、static メソッドで作り方をまとめる（文法 ID を追加）
- [x] P3 T-107 表示の設定：文字の大きさ（標準・大きい）を選べるようにする — localStorage に保存し、全ページに適用。E2E で確かめる
- [x] P3 T-108 ジェネレータ（function* / yield）の入門レッスン — JavaScript 中級 20。数を 1 つずつ作る・for...of で取り出す（文法 ID を追加）
- [x] P3 T-109 アルゴリズム入門 18：累積和 — 区間の合計を何度も求めるとき、先に「ここまでの合計」を作っておくと 1 回の引き算で求められる。毎回足す方法との手間の比較
- [x] P3 T-110 表示の設定に配色（OS に合わせる・ライト・ダーク）を追加 — 今は prefers-color-scheme のみ。data-theme で上書きし、色のコントラスト検査（tests/contrast.test.mjs）も両方で通す
- [x] P3 T-111 アルゴリズム入門 19：順列を作る（再帰とバックトラック） — 選んで、戻して、次を選ぶ。並べ方の数が n! で増えることの体感
- [ ] P3 T-112 アルゴリズム入門 20：総合演習 — これまでの方法（探索・ソート・数える・累積和・動的計画法など）から、問題に合うものを選んで解く演習 3 つ。どの方法を選ぶかの考え方を本文で整理
- [ ] P3 T-113 JavaScript 中級 21：イテレータの仕組み — Symbol.iterator と next() を自分で書き、クラスを for...of で回せるようにする（ジェネレータで短く書く方法との比較。文法 ID を追加）
- [ ] P2 T-114 ページの読み込みの速さを E2E で計測 — 各ページの DOMContentLoaded までの時間と読み込んだバイト数を測り、上限（scripts/lib/budget.mjs）を超えたら失敗にする（外部ツールなし）
- [x] P2 T-085 アクセシビリティの自動点検 — E2E で全ページを巡回し、ラベルのない入力欄・名前のないボタンやリンク・見出しの飛び（h2 の次に h4 など）・画像の alt なしを検出する（外部ツールなし）
- [x] P3 T-086 JavaScript 中級 14：非同期の応用 — Promise.all で並べて待つ・async 関数のエラーを try...catch で受ける・待ち時間の上限（Promise.race）
- [x] P3 T-087 アルゴリズム入門 12：深さ優先探索 — 再帰で 2 次元の地図の「島」の数を数える。幅優先探索（10）との違い
- [x] P3 T-088 DOM 操作入門 10：総合演習 2 — 連絡先リスト（追加・絞り込み・キーボード操作の組み合わせ。演習 2〜3 つ）
- [x] P2 T-081 学習時間の目安 — レッスンごとの目安時間（本文の文字数・演習数から計算）をコースページとレッスンページに表示。計算はビルド時に行い、ユニットテストを付ける
- [x] P3 T-082 アルゴリズム入門 11：動的計画法の入口 — 計算済みの答えを覚えておく（メモ化）。階段の登り方の数を、再帰→メモ化→表を埋める順で比べる
- [x] P3 T-083 JavaScript 中級 13：正規表現の基本 — test / replace / match で、入力の形式チェックと文字の置き換え（文法 ID の追加）
- [x] P3 T-084 DOM 操作入門 09：キーボード操作 — keydown イベントと event.key で、Enter で追加・Escape で入力を消す
- [x] P2 T-077 本文の出力コメントの自動検査 — 本文の ```js のコード例を実行し、`console.log(...); // 出力` のコメントが実際の表示と一致するかを validate で警告（一致しない例を手で直してきたため。複数行の出力・エラーになる例・コメントが説明文の場合の扱いを決める）
- [x] P3 T-078 アルゴリズム入門 10：幅優先探索 — 2 次元配列の迷路で、キュー（07）を使ってスタートからゴールまでの最短の歩数を求める
- [x] P3 T-079 JavaScript 中級 12：総合演習 2 — クラス・Map・独自のエラーを組み合わせた在庫管理（演習 2 つ）
- [x] P3 T-080 DOM 操作入門 08：入力に合わせた絞り込み — input イベントで一覧を絞り込む（検索フィルタ）。validate:dom で確認
- [x] P2 T-072 復習のおすすめ — トップページに「もう一度やってみよう」：採点回数やヒント使用数が多かった完了済みレッスンを最大 3 件表示（PSProgress に選ぶ関数を追加し、ユニットテストと E2E を付ける）
- [x] P3 T-073 アルゴリズム入門 09：マージソート — 再帰と「分けて合わせる」考え方。演習 1 は並んだ 2 つの配列を合わせる merge、演習 2 は mergeSort。選択・挿入ソートとの手間の比較
- [x] P3 T-074 JavaScript 中級 10：Map と Set — 出現回数を数える（Map）、重複を取り除く（Set）。文法 ID の追加
- [x] P3 T-075 JavaScript 中級 11：クラスの継承 — extends でメソッドを上書き・super.メソッド() の呼び出し（09 のエラークラスの続き）
- [x] P3 T-076 レッスン本文の目次 — 見出しが 3 つ以上あるレッスンの本文の先頭に、見出しへのリンクを表示（Markdown の見出しに id を付ける。生成 id の安全性をテスト）

- [x] P3 T-069 アルゴリズム入門 08：選択ソートと「手間」の比較 — 比較回数を数えて、バブル・挿入・選択ソートの違いを体感する
- [x] P3 T-070 JavaScript 中級：エラー処理の応用 — 独自のエラークラス（extends Error）と finally、エラーの種類で処理を分ける
- [x] P3 T-071 修了ページの印刷 — コース修了の表示を印刷向けに整える（print 用 CSS。ヘッダーやボタンを隠す）


## 要確認（人間）

- [ ] H-005 Python 入門コースのために Pyodide（ブラウザで動く Python。外部依存・数 MB の配信）を導入してよいか — 導入しない場合は Python コースを見送る（ROADMAP フェーズ 3）
- [ ] H-001 GitHub Pages の有効化 — Settings → Pages → Source を「GitHub Actions」にし、リポジトリ変数 `PAGES_ENABLED=true` を設定すると main からデプロイされる
- [ ] H-002 GitHub Actions 自律実行の有効化 — シークレット `CLAUDE_CODE_OAUTH_TOKEN`（または `ANTHROPIC_API_KEY`）とリポジトリ変数 `AUTO_DEV_ENABLED=true` を設定（API キーは従量課金になり得るため人間が判断）
- [ ] H-003 開発ブランチから main への初回マージ（PR 承認）
- [ ] H-004 deploy ワークフローに E2E（DOM 演習の実行検査を含む）を追加してよいか — DOM 操作コースを公開するための条件（docs/design-dom-course.md「検査」節）。承認までは DOM コースは通常の build（--dom-verified なし）で公開されない

## 完了

- [x] P3 T-068 DOM 操作入門 07：クイズアプリ — 07-quiz-app（データから選択肢のボタンを作る・正誤判定・disabled・次の問題・結果表示。演習 2 つ）。テストは同じページで順に進むため、演習 2 のテストは前のテストの続きから始まる前提で書いた
- [x] P3 T-067 ブラウザでの構文エラーの行番号 — harness.syntaxErrorLine：学習者のコードを 1 行ずつ増やして Function で解析し、閉じかっこを足しても直らない最初の行を探す。その行のエラーが全体のエラーと同じ文言のときだけ採用（確実なときだけ表示）。閉じ忘れのように 1 行に決まらないものは表示しない。Chromium の E2E で「場所：2 行目」を確認
- [x] P3 T-066 エラーの行番号表示 — 実行時エラーとテスト中のエラーに「場所：3 行目」（複数ファイルは「math.js の 2 行目」）を表示。harness.errorLine がスタック（Chrome・Node の <anonymous>:行、Firefox の > eval:行）から学習者のコードの行だけを取り出す。modules.js は書き換えた import / export の改行を保ち、行の対応表（lines）と locate を返す。Chrome の eval は構文エラーに行情報を付けないため、ブラウザでは構文エラーの行は表示しない（Node の validate では取れる）
- [x] P3 T-065 アルゴリズム入門 07：スタックとキュー — 07-stack-queue（push / pop / shift、かっこの対応チェックとお店の受付の演習 2 つ）。文法 ID array-pop-shift
- [x] P3 T-064 DOM 操作入門 06：表示の切り替え — 06-toggle（hidden・setAttribute / getAttribute・dataset、アコーディオンとタブの演習 2 つ、aria-expanded / aria-selected も切り替え）。文法 ID dom-attr。あわせて validate に「ハーネスにない assert メソッド（assert.notEqual など）を使ったテスト」の検出を追加（Node で実行しない DOM 演習でも事前に見つかる）
- [x] P3 T-063 配信サイズの上限 — scripts/lib/budget.mjs（合計 1.5 MB、JS 50 KB・CSS 25 KB・レッスン JSON 50 KB・検索 300 KB、ページ＋読み込む JS/CSS 150 KB）。build は超えたら警告、tests/budget.test.mjs が DOM コースを含む一時ビルドで上限内であることを検査。現状：合計 0.48 MB、最大のページは lesson.html の 87 KB
- [x] P3 T-062 色のコントラスト検査 — 既存の tests/contrast.test.mjs（T-023）で配色トークンは検査済みだったため、未検査だったファイルタブ（style.css の固定色）と DOM 演習のページ（sandbox.css）の色を追加。すべて AA（4.5:1）を満たす
- [x] P2 T-061 複数ファイルの演習のエラー行番号 — 調査の結果、現在のエラー表示はもともと行番号を含まない（メッセージのみ）ため、まとめたスクリプトの行番号がずれて見える問題は起きない。行番号の表示そのものは T-066 として起票
- [x] P3 T-060 JavaScript 中級：08-modules — export / import { } / export default（演習 2 つ：math.js と main.js、読み取り専用の prices.js を含む 3 ファイル）。用語「モジュール」。E2E のオフライン検査を複数ファイルの演習に対応
- [x] P3 T-059 複数ファイルの演習 — meta の "files"（最後が入口、{ name, readonly } で読み取り専用）と starter.<名前>.js / solution.<名前>.js。validate は PSModules でまとめて実行検査、文法・難易度の検査は全ファイルを連結した本文で行う。build は各ファイルの初期コードを公開（模範解答は含めない）。画面はファイルのタブ（矢印キー対応・読み取り専用・ラベルにファイル名）、下書きは code に JSON で保存。テスト用教材 tests/fixtures/module-content と E2E を追加
- [x] P3 T-058 疑似モジュール変換 — src/js/modules.js（PSModules.bundle）。import / export を字句解析で 1 つのスクリプトに変換（入口のファイルはトップレベルに残し、テストから名前が見える）。5 パターンで本物の ES モジュール（node）と出力が一致することをテスト。未対応の書き方・存在しない export・循環参照などは日本語のエラー
- [x] P3 T-056 モジュールの設計 — docs/design-modules.md。本物の ES モジュールは Worker と vm で揃えにくいため、字句解析による「疑似モジュール」変換で複数ファイルの演習を実現する方針。T-058〜T-060 に分割
- [x] P3 T-057 DOM 演習の完全なオフライン対応 — sandbox.html を同一オリジンの「中継ページ」（SW がキャッシュから返せる）に変え、その中に srcdoc で sandbox="allow-scripts allow-forms" の内側フレームを作って学習者のコードを実行。親ページの CSP は変更なし。内側フレームが中継ページの CSP を引き継ぐこと（connect-src 違反）、opaque origin、親・最上位へのアクセス不可を E2E で検査。送信の止め忘れでフレームが読み込み直される不具合も修正（trusted な submit のみ既定動作を止め、runner は 1 フレーム 1 回だけ実行）
- [x] P3 T-055 DOM 操作入門 05：要素の削除と総合演習 — 05-todo-app（remove()・行ごとのイベント・classList.toggle・表示更新の関数。演習 2 つ）。文法 ID dom-remove（classList.remove とは区別）
- [x] P3 T-054 DOM 操作入門 04：フォームと入力チェック — 04-forms（submit・preventDefault・入力チェック、演習 2 つ）。サンドボックスに allow-forms を付け、CSP の form-action 'none' で実際の送信は禁止（allow-forms なしでは submit イベント自体が発火しないことを実験で確認）。E2E・単体テストで設定を固定
- [x] P3 T-053 E2E：DOM コースの実画面検査 — build --dom-verified で一時サイトを作り、DOM コースの全演習（初期コードは不合格・模範解答は合格）とプレビューの操作（カウンター）を実画面で検査
- [x] P2 T-052 DOM 演習のオフライン動作 — 確認の結果、サンドボックスの iframe は Service Worker の管理外でオフラインでは読み込めない（「無限ループ」と誤表示していた）。オフライン時は「インターネット接続が必要」と表示し、読み込み（10 秒）と実行（3 秒）の時間制限を分けた。E2E でオフライン→再接続を検査
- [x] P3 T-051 DOM 操作入門の最初の 3 レッスン — コース dom-basics（runtime: dom、前提 js-basics）：01-select（querySelector・textContent・classList）、02-events（addEventListener）、03-create（createElement・appendChild）。各演習 2 つ・クイズ 2 問・用語 4 語。文法 ID dom-query / dom-text / dom-class / dom-event / dom-create。status は published だが、H-004 承認まで通常の build（--dom-verified なし）では公開されない
- [x] P3 T-050 レッスン画面のプレビュー表示 — runtime: dom のコースでは PSDomRunner で実行し、「実行」の結果をプレビュー（操作可能な iframe）に表示。採点は見えない別フレーム。build に --content / --out を追加し、E2E でテスト用 DOM コースを実画面で検査
- [x] P3 T-049 DOM 演習の検査 — course.json の runtime: dom・page.html。Node の validate は構造のみ、npm run validate:dom（Playwright）が実行規則を検査。build は --dom-verified なしでは DOM レッスンを公開しない。CI に validate:dom を追加。テスト用教材 tests/fixtures/dom-content
- [x] P2 T-048 サンドボックス実行 — sandbox.html（専用 CSP）/ sandbox.js / dom-runner.js。E2E で DOM 操作とクリック、await、親・localStorage・Cookie への到達不可、無限ループ停止（ページは応答を維持）、構文エラー、フレームの後片付けを検査
- [x] P2 T-047 ループガード — src/js/loopguard.js。ループの見出し（条件式）に __guard() を入れる方式で、本体内の try...catch でも止められない。全模範解答で変換前後の結果が一致することをテスト
- [x] P3 T-046 DOM 操作入門コースの設計 — docs/design-dom-course.md。サンドボックス iframe（opaque origin・専用 CSP）＋ループガード＋Playwright による実行検査。試作で隔離と「iframe の無限ループは親も固まる」ことを確認
- [x] P3 T-045 JavaScript 中級：総合演習 — 07-practice（タスク管理アプリ：createTask・TaskList クラス・async の保存処理、演習 3 つ）。Markdown の表に対応
- [x] P2 T-044 JavaScript 中級：条件演算子と ?. / ?? — 06-conditional-operators（演習 2 つ）。ternary・optional-chaining を導入、0 と ?? / || の違いをテスト
- [x] P2 T-043 説明と演習の整合チェック — validate で「テストが使う名前が問題文にない」「問題文の関数名が模範解答にない」を警告。既存教材は警告 0 件
- [x] P3 T-042 JavaScript 中級：配列メソッドの応用 — 05-array-methods（find/some/every、比較関数つき sort、Object.entries。演習 3 つ）。文法 ID array-sort・object-entries・ternary（未習検出用）を追加
- [x] P3 T-041 JavaScript 中級：非同期処理 — 採点ハーネスを async テスト・テストごとの時間制限・タイマーに対応（Node は仮想時計で同期的・決定的に検査）。レッスン 04-async（演習 2 つ）を追加。Promise の表示と await 関連のエラー解説も追加
- [x] P3 T-040 ホーム画面に追加（Web App Manifest） — manifest.webmanifest、SVG/PNG アイコン（192・512・maskable）、theme-color を全ページに。ユニットテストと E2E で検査
- [x] P3 T-039 教材の難易度の段差チェック — validate で模範解答の行数の急増・新しい文法の多さを警告。総合演習は allowDifficultyStep で意図した段差として明示
- [x] P3 T-038 スクリーンリーダー対応の監査 — 結果の要約を単一の status 領域で読み上げ（出力全体の再読み上げを解消）、ヒントの読み上げ、✓✗・絵文字を aria-hidden にして文字で意味を補足。E2E で検査
- [x] P2 T-037 JavaScript 中級コースの新設（js-intermediate） — 分割代入・スプレッド構文と残余引数・クラスの 3 レッスン（各演習 2 つ）。文法 ID destructuring を追加
- [x] P2 T-036 アルゴリズム入門：挿入ソートと計算量 — 06-insertion-sort（その場での並べ替え・比較回数を数える、演習 2 つ）。ほぼ整列済み入力で Proxy により手間を検査（バブルソートは不合格）
- [x] P2 T-035 アルゴリズム入門：二分探索 — 05-binary-search（演習 2 つ）。Proxy で配列の読み取り回数を数え、線形探索や indexOf では合格しないことを検査
- [x] P2 T-034 アルゴリズム入門：再帰 — 04-recursion（階乗・配列の合計、演習 2 つ）。呼び出し回数を数えて再帰で書かれているかを検査
- [x] P3 T-033 学習の記録 — 合格までの採点回数とヒント使用数を演習ごとに保存し、コースページのレッスン一覧に表示（エクスポート/インポートにも対応）
- [x] P2 T-032 オフライン対応（Service Worker、依存なし） — ビルド時に全ファイルを事前キャッシュ。ネットワーク優先・オフライン時はキャッシュ。内容ハッシュでバージョン管理し古いキャッシュを削除
- [x] P2 T-031 アルゴリズム入門コースの新設（algorithms） — 3 レッスン公開。course.json の prerequisites（前提コース）を検査・表示に対応

- [x] P2 T-030 コース修了画面 — 全レッスン完了でお祝い・学んだ内容・次のコース案内を表示、最後の演習合格時に修了ページへのリンク。総合演習をコースの最後に移動
- [x] P1 T-029 関数の応用レッスン追加（15-functions-advanced） — デフォルト引数・関数は値・コールバック。演習 2 つ（filter の自作は filter 使用を検出）、用語 2 語追加
- [x] P1 T-028 Math のレッスン追加（14-math） — 演習 3 つ（四捨五入した平均 / 範囲におさめる / サイコロ）、用語 2 語追加
- [x] P1 T-027 未習文法の自動検出 — scripts/lib/syntax-features.mjs（33 種類の文法）と meta.json の introduces。導入時に、04 で論理演算子（&& || !）を教えていなかった問題を発見し本文に追加
- [x] P3 T-026 サイト内検索 — ビルド時にインデックス生成（レッスン本文・演習・用語集）、カタカナ/ひらがな・全角/半角を同一視、AND 検索、該当箇所のハイライト
- [x] P2 T-025 本文コードブロックの簡易シンタックスハイライト — キーワード・文字列・数値・コメント（全テキストをエスケープ、配色はコントラスト検査済み）
- [x] P2 T-024 エディタの入力補助 — Enter でインデント維持・括弧の後は 1 段深く・閉じ括弧で字下げ解除（src/js/editing.js）。IME 変換中の Enter は無視。Tab 入力後に下書きが保存されない不具合も修正
- [x] P2 T-023 アクセシビリティの自動チェック — コントラスト比テスト（ライト/ダーク 34 項目）、キーボード操作とページ構造の E2E。不足 2 件（行番号・ダークの完了バッジ）とエディタのキーボードトラップを修正
- [x] P1 T-022 総合演習レッスン（13-practice） — 在庫管理（在庫が少ない商品 / 合計金額 / 入荷処理）の演習 3 つ、用語 2 語追加
- [x] P1 T-021 エラー処理のレッスン追加（12-errors） — Number / isInteger、throw、try...catch。演習 2 つ、用語 3 語追加
- [x] P1 T-020 while 文と break のレッスン追加（11-while） — 演習 2 つ（1 になるまでの回数 / 最初の負の数を break で探す）、用語 2 語追加
- [x] P1 T-019 スコープのレッスン追加（10-scope） — 演習：ループ内で宣言したカウンターのバグ修正、用語 2 語追加
- [x] P3 T-018 用語集ページ — content/glossary.json（22 語）、検索・よみ順、レッスン⇔用語の相互リンク
- [x] P3 T-017 進捗のエクスポート/インポート — トップページから JSON で書き出し・読み込み（検査・統合付き、src/js/progress.js）
- [x] P2 T-016 理解度チェック（選択式クイズ） — meta.json の quiz、検査・表示・E2E、全 9 レッスンに 2 問ずつ
- [x] P2 T-015 1 レッスン複数演習への対応 — meta.json の exercises 配列（exercise も引き続き有効）、タブ切り替え、05-loops に階乗の演習を追加
- [x] P2 T-014 エディタの行番号表示 — textarea と同期スクロールする行番号ガター（依存なし）
- [x] P2 T-013 エラーメッセージの日本語解説 — src/js/explain.js（Chrome/Firefox/Safari の文言に対応）、実行エラーと不合格テストの下に表示
- [x] P1 T-012 配列メソッドのレッスン追加（09-array-methods） — アロー関数・map/filter/reduce。演習：成績データの集計
- [x] P1 T-011 文字列操作のレッスン追加（08-strings） — 演習：単語数カウント countWords
- [x] P1 T-010 オブジェクトのレッスン追加（07-objects） — 演習：買い物かごの合計金額 totalPrice
- [x] P1 T-001 静的サイトの骨格（トップ・コース・レッスン画面）
- [x] P1 T-002 Web Worker によるコード実行と自動採点（3 秒タイムアウト、DOM 非接触）
- [x] P1 T-003 教材フォーマットと検査ツール（模範解答の合格・初期コードの不合格・自明なテストの検出）
- [x] P1 T-004 JavaScript 入門 6 レッスン（出力・変数・関数・条件分岐・繰り返し・配列）
- [x] P1 T-005 ビルド（検証失敗時は中断、模範解答は非公開）とユニットテスト
- [x] P1 T-006 Playwright による E2E（全教材を UI 上で解く・エラー処理・モバイル表示）
- [x] P1 T-007 作業管理ファイルと自律実行（GitHub Actions / Claude Code 定期実行 / SessionStart フック）
- [x] P1 T-008 不具合修正：未完了レッスンで「完了」バッジが表示される（[hidden] が CSS で上書きされていた）
