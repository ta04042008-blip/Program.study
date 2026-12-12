# CHANGELOG

本プロジェクトの主な変更履歴。形式は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) に準拠。

## [Unreleased]

### Added
- レッスン「オブジェクト：名前つきでデータをまとめる」（07-objects）
- レッスン「文字列操作：文字を調べる・切り出す・分ける」（08-strings）
- レッスン「配列メソッド：map・filter・reduce」（09-array-methods）
- よくあるエラーメッセージの日本語解説（未定義の変数、const への再代入、括弧の閉じ忘れ、全角文字、return 忘れ など）
- コードエディタの行番号表示
- 1 レッスンに複数の演習を置けるように（タブで切り替え、演習ごとに進捗を保存）
- 「繰り返し」レッスンに演習 2「掛け算を繰り返す（階乗）」を追加
- 理解度チェック（選択式クイズ）。全 9 レッスンに 2 問ずつ、解説付き

## [0.1.0] - 2026-12-12

### Added
- 静的サイト：コース一覧・コース詳細・レッスン画面（日本語 UI、ライト/ダーク対応、レスポンシブ）
- ブラウザ内コード実行と自動採点（Web Worker、3 秒タイムアウト、DOM 非接触）
- 学習進捗・入力途中のコードを localStorage に自動保存
- JavaScript 入門コース 6 レッスン（出力、変数、関数、条件分岐、繰り返し、配列）
- 教材検査ツール、ビルド（検査失敗時は中断・模範解答は非公開）、ユニットテスト、Playwright E2E
- 作業管理ファイル（CLAUDE.md / ROADMAP.md / TASKS.md / PROGRESS.md / QUALITY.md / CHANGELOG.md）
- 自律開発の仕組み：GitHub Actions（CI・デプロイ・定期自律開発）、SessionStart フック、`npm run next`

### Fixed
- 未完了のレッスンでも「完了」バッジが表示されていた問題
