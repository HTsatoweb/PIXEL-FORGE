# PIXEL FORGE STUDIO v75.0.0 テスト結果

## 実施概要

ホームに撮影写真が表示されない問題を中心に、カメラ保存・IndexedDB・ホーム描画の共通データ契約、ファイル参照、カメラUI配置、設定保存、エディター表示、Service Workerを検査しました。

## 自動テスト

- Node.js回帰テスト: **160件成功 / 160件、失敗0件**。
- 実行: `node --test data/tests/*.test.cjs`
- 内容: 既存機能回帰、カメラ/ホームの共通IndexedDB契約、旧Blob形式の正規化、トランザクション完了後の保存通知、一時メモリ保存の警告、ホーム再描画キュー、bfcache復帰、設定保存のデバウンス、カメラUI行分離、無限キャンバスの作業座標維持、Service Worker、リリースマニフェスト。

## 静的ソース検査

- HTMLエントリーポイント: 4ページ。
- JavaScriptファイル: 47ファイル。すべて `node --check` 成功。
- インラインJavaScript: 8ブロック。すべて構文検査成功。
- CSSファイル: 43ファイル。括弧バランス検査の不整合0件。
- HTML ID: `<script>` 内の動的DOM生成コードを除いたHTML要素のID重複0件。
- HTMLの相対 `href` / `src` 参照切れ: 0件。
- Service WorkerのCORE/OPTIONAL対象: 114パス。実HTTP GETで全件200 OK。
- Service Workerの参照切れ: 0件。
- ルート直下のディレクトリ: `data/` のみ。HTML、サーバー、Service Worker、起動スクリプトなどのエントリーファイルは相対参照を維持するためルートに配置。

## ローカルHTTP確認

`python server.py` を起動し、ホームをHTTP 200で取得しました。応答ヘッダーには以下を確認しました。

- `Permissions-Policy: camera=(self), microphone=(self), ...`
- Content-Security-Policy: 同一オリジンのスクリプト・素材を許可し、`camera` / `microphone` の許可ヘッダーと矛盾しない構成。

## データ互換性に関する確認

- カメラとホームは `NEO_PRO_CAMERA_MEDIA` v2、`media` / `selection` ストアを共有。
- 撮影側はIndexedDB transactionの `complete` 後だけ永続保存成功を通知。
- IndexedDBに保存できずメモリだけに残った撮影は、ホームで永続写真として表示されないことを明示。
- ホームは既知の旧Blob/File/ArrayBuffer/TypedArray/data URLフィールドを読み取り時に正規化。
- 互換性のない既存レコードは自動削除・上書きしない。
- IndexedDBはオリジン単位で分離されるため、ホームとカメラは同じブラウザー・同じプロファイル・同じscheme/host/portで開く必要がある。

## 未実施の確認

この環境ではブラウザー画面の実レンダリングを用いた目視テスト、実スマートフォン、実カメラ、ペンタブレットによる実機試験は実施していません。したがって、実機上の撮影結果・筆圧感度・タッチ操作・最終的な視覚的な重なりの完全解消は保証せず、利用環境での確認が必要です。
