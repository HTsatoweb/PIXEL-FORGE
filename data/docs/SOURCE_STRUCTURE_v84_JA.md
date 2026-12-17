# ソース構成ガイド v84

GitHubで変更箇所を追いやすくするため、巨大な単一JS/CSSへ統合せず、機能別ファイルを維持します。

- `data/js/app.js`: 描画・レイヤー・保存・入力の中核。
- `data/js/mode-workspaces-v37.js`: 9種類のワークスペース設定。
- `data/js/mode-engines-v38.js`: モード別ツール・画材処理。
- `data/js/mode-palette-v83.js`: モード別の絵の具パレット。
- `data/js/ui-reform-v84.js`: パネル分類・検索・全表示・低遅延切替。
- `data/css/style.css`: 共通の基本レイアウト。
- `data/css/ui-reform-v84.css`: v84 UIの上書きレイヤー。
- `data/tests/`: 機能別のNode.jsテスト。
- `data/docs/`: 変更履歴・互換性・著作権情報。

古いモジュールを削除・上書きする代わりに、追加レイヤーで改善する方針です。
