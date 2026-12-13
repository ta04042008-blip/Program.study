# 設計：JavaScript 中級「モジュール（import / export）」（T-056）

状態：T-058（変換）・T-059（複数ファイルの演習）・T-060（レッスン js-intermediate/08-modules）実装済み。

## 目的

- ファイルを分けて書く理由（名前の衝突を防ぐ・再利用・見通し）を理解する。
- `export` / `import { 名前 } from "./ファイル.js"` / `export default` を読み書きできる。

## 制約

- 学習者のコードは Worker（ブラウザ）と vm（Node）で「1 つのスクリプト」として実行している（harness.buildProgram）。
- 本物の ES モジュールを使うには module Worker と blob: URL、Node では vm.SourceTextModule（実験的フラグが必要）が要り、両環境で同じ結果にするのが難しい。外部依存（バンドラ等）は追加しない。

## 方針：教材用の「疑似モジュール」変換（src/js/modules.js、ブラウザと Node で共有）

演習に複数のファイルを持たせ、実行前に 1 つのスクリプトへ変換する。

```js
// files: { "math.js": "export function add(a, b) { ... }", "main.js": "import { add } from \"./math.js\"; ..." }
const __modules = {};
__modules["math.js"] = (function () { function add(a, b) { ... } return { add: add }; })();
(function () { const { add } = __modules["math.js"]; ... })(); // main.js
```

- 対応する構文（教える範囲のみ）：`export function` / `export const` / `export { a, b }` / `export default 式` / `import { a, b as c } from "./x.js"` / `import x from "./x.js"`。
- 依存順にモジュールを並べ、循環・存在しないファイル・存在しない名前は日本語のエラーにする（「math.js に add という export はありません」など）。
- 変換は字句解析（loopguard.js の tokenize と同様に文字列・コメント・テンプレートを避ける）で行い、正規表現の単純置換はしない。
- テストは main.js と同じスコープで実行し、各モジュールの export も `__modules` 経由で検査できるようにする。

## 画面

- エディタの上にファイルのタブ（math.js / main.js）。読み取り専用のファイルも置ける（`"readonly": true`）。
- 進捗の保存はファイルごと（従来の 1 ファイルの演習は今までどおり）。

## 教材の形式（案）

`meta.json` の演習に `"files": ["math.js", "main.js"]` を書き、`starter.math.js` / `solution.math.js` のようにファイルごとの初期コード・模範解答を置く。validate は全ファイルを連結した結果で既存の検査（初期コードは不合格・模範解答は合格・文法の順序）を行う。

## 作業の分割

- T-058 modules.js（変換・エラーメッセージ）とユニットテスト（Node の実行結果が本物の ES モジュールと一致することを、node で .mjs を実行して比較）
- T-059 複数ファイルの演習：教材形式・validate・build・画面のファイルタブ・進捗
- T-060 レッスン js-intermediate/08-modules（演習 2 つ）
