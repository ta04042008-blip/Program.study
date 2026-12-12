# TASKS — 優先順位付きの作業一覧

記法：`- [ ] P<優先度> T-<番号> タイトル — 詳細`
状態：`[ ]` 未着手 / `[~]` 作業中 / `[x]` 完了 / `[!]` ブロック（理由を併記）
優先度：P1（最優先）〜 P3。同じ優先度なら上から順に着手。`npm run next` で次のタスクを表示できる。

## 進行中・未着手

- [ ] P1 T-010 オブジェクトのレッスン追加（07-objects） — プロパティの参照・更新、オブジェクトの配列。演習：商品配列の合計金額
- [ ] P1 T-011 文字列操作のレッスン追加（08-strings） — length / slice / includes / toUpperCase / split。演習：単語数カウント
- [ ] P1 T-012 配列メソッドのレッスン追加（09-array-methods） — map / filter / reduce。演習：成績データの集計
- [ ] P2 T-013 エラーメッセージの日本語解説 — ReferenceError / TypeError / SyntaxError の典型例に「よくある原因」を表示
- [ ] P2 T-014 エディタの行番号表示 — 依存なしで textarea と同期スクロールする行番号ガター
- [ ] P2 T-015 1 レッスン複数演習への対応 — meta.json の exercise を exercises 配列に拡張（後方互換を保つ）
- [ ] P2 T-016 理解度チェック（選択式クイズ） — meta.json に quiz を追加、validate で正答の存在を検査
- [ ] P3 T-017 進捗のエクスポート/インポート — JSON ファイルで保存・復元
- [ ] P3 T-018 用語集ページ — content/glossary.json から生成、レッスン本文から参照

## 要確認（人間）

- [ ] H-001 GitHub Pages の有効化 — Settings → Pages → Source を「GitHub Actions」にし、リポジトリ変数 `PAGES_ENABLED=true` を設定すると main からデプロイされる
- [ ] H-002 GitHub Actions 自律実行の有効化 — シークレット `CLAUDE_CODE_OAUTH_TOKEN`（または `ANTHROPIC_API_KEY`）とリポジトリ変数 `AUTO_DEV_ENABLED=true` を設定（API キーは従量課金になり得るため人間が判断）
- [ ] H-003 開発ブランチから main への初回マージ（PR 承認）

## 完了

- [x] P1 T-001 静的サイトの骨格（トップ・コース・レッスン画面）
- [x] P1 T-002 Web Worker によるコード実行と自動採点（3 秒タイムアウト、DOM 非接触）
- [x] P1 T-003 教材フォーマットと検査ツール（模範解答の合格・初期コードの不合格・自明なテストの検出）
- [x] P1 T-004 JavaScript 入門 6 レッスン（出力・変数・関数・条件分岐・繰り返し・配列）
- [x] P1 T-005 ビルド（検証失敗時は中断、模範解答は非公開）とユニットテスト
- [x] P1 T-006 Playwright による E2E（全教材を UI 上で解く・エラー処理・モバイル表示）
- [x] P1 T-007 作業管理ファイルと自律実行（GitHub Actions / Claude Code 定期実行 / SessionStart フック）
- [x] P1 T-008 不具合修正：未完了レッスンで「完了」バッジが表示される（[hidden] が CSS で上書きされていた）
