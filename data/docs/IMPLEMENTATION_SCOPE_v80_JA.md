# PIXEL FORGE STUDIO v80.0.0 実装範囲・互換性

## 今回変更
- `data/js/mode-workspaces-v37.js`: モード選択・保存・別エディタ遷移の統合。
- `data/js/artist-quest-v80.js`: 上級者モードのミッションとXP/ランク表示。
- `data/css/experience-v80.css`: ARTIST QUESTの表示、カメラクイック調整列のレスポンシブ化。
- `data/js/camera-settings-shortcut-v80.js`: カメラ画面から共通設定を開く。
- `index.html` / `editor.html` / `data/camera/index.html`: v80資産を読み込む。
- `sw.js` / `manifest.webmanifest`: リリース番号とオフライン資産を更新。

## 保存・互換性
- 作品の保存形式 `.pforge` は変更しない。
- カメラメディアDB `NEO_PRO_CAMERA_MEDIA` v2は変更しない。
- 画材設定の既存キーや量計算の仕組みを変更しない。
- クエストの進行だけを新しいlocalStorageキー `pf-artist-quest-v80` に保存する。
- 既存の v79 ドキュメント/アセットは過去リリースの参照用に保持する。

## 重要な制約
- カメラとホームで同じ写真DBを参照するには、同じブラウザー・同じプロトコル・同じホスト・同じポート（同一オリジン）で開く必要がある。`file://` と `http://localhost`、または `localhost` と `127.0.0.1` は別の保存領域。
- 「3秒ごと保存」は設定/復旧チェックポイントであり、3秒ごとに自動撮影する機能ではない。
- Node.js回帰テストと静的整合性検査は実施できるが、実機カメラ権限/撮影・外部端末での見た目はブラウザー実機確認が必要。
- v80で新たに500個ずつの独立エンジンを実装したわけではない。既存の撮影/編集ワークフロー群と作品機能を維持し、今回の差分はモード経路・クエスト・カメラ設定UIに集中している。
