# v61.0 テスト結果

## 自動テスト

実行コマンド:

```bash
node --test tests/*.test.cjs
```

結果: **29 passed / 0 failed**

追加したv61確認:
- 既存80プリセットと新規22プリセットが重複せず、合計102種になること。
- 追加プリセット22種が描画エンジンの滑らか描画ルートに登録されていること。
- 追加画材プロファイルが既存UIコントロールを参照すること。
- BigInt座標入力がNumberへ変換されず、10進文字列として受け渡されること。
- スマホ縦画面で閉じたお手本Dockがレイアウトとヒットテストから除外されること。
- pointerdownで自動拡張せず、筆圧とcoalesced samplesの正規化を行うこと。
- Service Workerの参照ファイルが存在すること。

## 静的検証
- JavaScript: 36ファイルの `node --check` 成功。
- CSS: 31ファイルをPostCSSでパース成功。
- JSON / Web Manifest: 16ファイルのJSONパース成功。
- HTMLローカル参照: 66件、欠落0件。
- Service WorkerのCORE／OPTIONAL参照: 125件、欠落0件。
- HTML ID: 重複0件。script読み込みパスとstylesheet読み込みパスの重複0件。
- ZIP: 配布アーカイブの整合性を別途確認。

## ブラウザー確認

Chromium headlessを2種類の起動オプションで実行しましたが、DOM出力前にタイムアウトしました。実ブラウザーの画面表示・マウス描画・ペン入力・スマホタッチ操作は未確認です。自動テストの成功を実機動作の証明とは扱いません。
