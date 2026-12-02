# v64.0 テスト結果

## 自動テスト

- Node.js `node --test tests/*.test.cjs`：合計61件、成功61件、失敗0件。
- v59〜v63までの既存回帰テストを実行。
- v64専用テスト9件を追加。
- v64 UIモード10種の登録数・切替・保存値・CSS変数反映を確認。
- モード選択画面が10カードを作成し、選択後に閉じることをDOMレベルで確認。
- 20テーマの登録・テーマ切替・body class・theme-colorメタデータを確認。
- パレットチップとテーマスウォッチが汎用ボタン背景色で塗りつぶされないCSSを確認。
- Feature Finderの検索範囲にtopbar/contextbar/leftbar/mobileDock/homeを含むことを確認。
- HTML、PWA manifest、アプリリリース、Service Workerキャッシュ名とv64資産参照を確認。
- Service WorkerのCORE/OPTIONALリソースがすべて存在することを確認。

## 静的確認

- JavaScript：38ファイル、Node.js `--check` 成功。
- CSS：34ファイル、PostCSSパーサー検証成功。
- JSON／Web Manifest：19ファイル、JSONパーサー検証成功。
- HTML ID：587件、重複0件。
- HTML内外部JavaScript：35件、重複読み込み0件。
- HTML内CSS：34件、重複読み込み0件。
- HTMLから参照するローカル資産：欠落0件。
- Service WorkerのCORE/OPTIONALリソース：欠落0件。
- SHA-256ファイルマニフェスト：156ファイルを記録（マニフェスト自身は自己参照を避けるため除外）。

## 実ブラウザー確認

PlaywrightでChromiumを起動し、ローカルHTTPと`file://`の両方でページを開く試行を行いましたが、実行環境のブラウザー管理ポリシーにより両方とも`ERR_BLOCKED_BY_ADMINISTRATOR`となりました。そのため、実画面の描画、PC／スマホの実レイアウト、実際のタップ／クリック操作は未確認です。

このため、本書の「61件成功」はNode.js上の自動テストと静的検証の結果です。実機ブラウザーで全機能が動作することを意味しません。
