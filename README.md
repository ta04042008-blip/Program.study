# Program.study

ブラウザだけでコードを書いて実行し、自動テストで理解を確かめられるプログラミング学習サイトです。
サーバー・外部ライブラリ不要の静的サイトで、GitHub Pages で公開できます。

```bash
npm run check   # 教材検査 + ユニットテスト + ビルド
npm run e2e     # 実ブラウザでの検証（Playwright が必要）
npm run serve   # http://localhost:8080 でプレビュー
npm run next    # 次に取り組むタスクを表示
```

## AI による自律開発

このリポジトリは AI（Claude Code）が人間の逐一の指示なしに開発を続けられるように構成されています。

| ファイル | 役割 |
| --- | --- |
| [CLAUDE.md](CLAUDE.md) | AI の開発ルール（作業ループ・安全ルール・再試行上限） |
| [ROADMAP.md](ROADMAP.md) | 全体の開発計画 |
| [TASKS.md](TASKS.md) | 優先順位付きの作業一覧（「要確認（人間）」欄あり） |
| [PROGRESS.md](PROGRESS.md) | 進捗と引き継ぎ情報 |
| [QUALITY.md](QUALITY.md) | 品質基準 |
| [CHANGELOG.md](CHANGELOG.md) | 変更履歴 |

### 自動実行の仕組み

1. **Claude Code の定期実行（スケジュールタスク）** — 一定間隔でセッションが再開され、`PROGRESS.md` と `TASKS.md` を読んで続きから作業します。
2. **GitHub Actions**（`.github/workflows/autonomous-dev.yml`）— 6 時間ごとに Claude Code を実行します。既定では無効です。有効にするには次の 2 つを設定します。
   - シークレット `CLAUDE_CODE_OAUTH_TOKEN`（`claude setup-token` で発行）または `ANTHROPIC_API_KEY`（API キーは従量課金）
   - リポジトリ変数 `AUTO_DEV_ENABLED` = `true`
3. **SessionStart フック**（`.claude/settings.json`）— どの起動方法でも、開始時に次のタスクが自動で提示されます。

### 人間が行う操作

- **緊急停止**：リポジトリ直下に `STOP` という名前のファイルを作成する（GitHub の Web 画面からでも可）。削除すると再開します。
- **公開**：開発ブランチから `main` への PR をマージ。Pages の有効化と変数 `PAGES_ENABLED=true` の設定は初回のみ。
- `TASKS.md` の「要確認（人間）」に AI からの確認事項が溜まります。

### 安全設計

- 本番（`main` / Pages）は人間の承認なしに変更されません。
- 教材は「模範解答が全テストに合格」「初期コードは不合格」などの自動検査に通らないとビルドできません。
- 同じ不具合の修正は 3 回まで。解決しなければブロック扱いにして次の作業へ進みます。
- 有料サービスの契約・依存パッケージの追加・認証情報の取り扱いは行いません。
