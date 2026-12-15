# PIXEL FORGE STUDIO v74.0.0 — テスト結果

## 自動回帰テスト

- 実行コマンド: `node --test data/tests/*.test.cjs`
- テストファイル: 14件
- テスト項目: 147件
- 合格: 147件
- 失敗: 0件

## 構文・参照検査

- JavaScript: `data/js/` の46ファイルで `node --check` 成功
- Node.js回帰テスト: 14ファイルで構文・実行成功
- HTMLインラインJavaScript: 4ページ・8ブロックを抽出して構文検査
- HTML: ホーム／エディター／HELP／カメラの4ページでローカル`href`・`src`参照確認
- HTML: 4ページの静的ID重複なし
- CSS: 42ファイルの括弧バランス確認、ローカル`url()`参照確認
- Python: `server.py` のAST構文解析成功
- Web App Manifest: アイコン参照確認
- SHA-256マニフェスト: 自身を除く全124ファイルを照合

## ローカルHTTPスモークテスト

- `/`、`/index.html`、`/editor.html`、`/help.html`、`/data/camera/index.html` のHTTP 200を確認
- Service WorkerのCORE_FILES 102件＋OPTIONAL_FILES 10件、合計112件すべてHTTP 200
- `Permissions-Policy: camera=(self), microphone=(self)` を確認
- Service Workerとmanifestの移動後のパスを確認

## 実機・表示テストの制約

この作業環境ではChromiumのヘッドレス画面表示が正常終了せず、スクリーンショットによるレイアウトの目視検証は完了していません。実際のカメラ・マイク・ペンタブレットを接続した試験、スマートフォン／タブレット／PC各サイズでの実機操作も未実施です。したがって、UIの重なり解消はCSS・DOM・寸法追従ロジックの修正と静的検査まで確認済みで、端末での最終視覚確認は必要です。

## データ互換性

- `.pforge`ファイル形式は変更していません。
- 既存IndexedDBのデータベース名・ストア構造は変更していません。
- アプリ更新処理からユーザー作品・撮影データを削除しません。
- ルート直下は4つのHTMLエントリー、起動スクリプト、サーバー、manifest、Service Workerに整理し、アプリ素材・コード・資料・テストは`data/`へ集約しています。
