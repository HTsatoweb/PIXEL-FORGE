# PIXEL FORGE STUDIO v84.0.0 検証結果

## 実行済みの検査

| 検査 | 結果 |
|---|---:|
| Node.js回帰テスト | 222 / 222 成功 |
| JavaScript・CommonJS構文 | 77 / 77 ファイル成功 |
| HTMLローカル参照 | 5ページ・欠落0 |
| HTML ID重複 | 0 |
| 外部URLのscript / stylesheet / image参照 | 0 |
| Service Workerのパス照合 | 150ユニーク参照・欠落0 |
| v83からの既存ファイル保持 | 168 / 168 ファイル保持 |
| SHA-256一覧 | 176 / 176 ファイル一致 |

## 実機未検証

この作業環境では、物理カメラ、実ペンタブレット筆圧、異なる画面サイズでの実ブラウザーE2E、実測ペン遅延ms、GPU負荷比較は実行していません。Node.jsテストおよび静的検査の成功を、物理デバイスでの動作確認と混同しません。

## 描画API

実描画はCanvas 2Dです。Pointer Eventsと利用可能な場合の`getCoalescedEvents()`を入力に使用します。WebGL2・WebGPUは描画バックエンドとして統合していません。UI上でも未接続と明示しています。
