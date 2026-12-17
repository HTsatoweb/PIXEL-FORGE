# ソース構成 v85

GitHubで確認しやすいよう、変更ファイルを機能別に分離しています。

- `index.html` / `editor.html` / `help.html` / `credits.html`: ルートページ。相対パスとPWAの起点として維持。
- `data/js/app.js`: 描画・レイヤー・作品保存・読み込み・Infinite Worldの中核。
- `data/js/camera-media-store-v76.js`: 写真DB v2と共通互換API。
- `data/js/home-camera-recent-v81.js`: ホームの写真一覧。v85ではBlob形式変換とDB直接読込を追加。
- `data/js/interop-precision-v72.js`: カメラUIと共通設定の連携。v85では初期化再試行と操作位置計算を追加。
- `data/js/reliability-v85.js`: `file://` 起動案内と編集画面の保存前ナビゲーション。
- `data/css/experience-v85.css`: カメラ設定ドックとエディター集中表示の上書きスタイル。
- `data/docs/`: 変更履歴・実装範囲・テスト結果・ハッシュ一覧。
- `data/tests/`: Node.js回帰テスト。

JS/CSSを巨大ファイルへ統合すると差分・キャッシュ・依存順序の管理が難しくなるため、機能別ファイルのまま維持します。
