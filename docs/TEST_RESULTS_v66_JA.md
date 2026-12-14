# v66.0 検証結果

## 自動テスト

- Node.js回帰テスト: **75件成功／0件失敗**。既存68件にv66統合テスト7件を追加して実行。
- `node --check`: `js/app.js`、`js/app-integration-v66.js`、`sw.js` は構文エラーなし。NEO PRO CAMERAのインラインJavaScriptも抽出して構文チェック済み。
- HTML静的検査: `index.html`、`editor.html`、`help.html`、`camera/index.html` の重複IDなし。HELP内のアンカー切れ・ローカル資料リンク切れなし。JS／CSS参照先の欠落なし。
- Service Worker: CORE_FILES 84件、OPTIONAL_FILES 46件の参照先がすべて存在。HTMLナビゲーションは各ページのパスごとにキャッシュするよう修正。

## 未実施の実機検証

- PC／タブレット／スマートフォン各ブラウザでの手操作・表示確認は未実施。
- 実カメラ接続、センサー実FPS、物理レンズ／ND、RAW出力、SDI、Genlock、LTC、メーカーSDKの検証は未実施。
- AI現像／RAW AIノイズ除去モデルは同梱していないため、AI推論の動作確認対象外。現行のノイズ低減は通常のソフトウェア画像処理。
- 撮影APIはHTTPSまたはlocalhost等のセキュアコンテキストと、ユーザーによるカメラ権限許可が必要。

## 判定

既存Node回帰テストと静的構造検査はすべて成功。実機・端末別の動作は、配布先の環境で確認が必要。220項目の追加機能は検索・管理カタログを含み、物理制御やAI処理の実装完了を示すものではありません。
