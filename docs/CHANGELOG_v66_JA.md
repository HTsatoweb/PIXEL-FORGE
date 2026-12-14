# PIXEL FORGE STUDIO v66.0 変更履歴

- `editor.html?pf-editor=1` を独立した編集起動ルートとして追加。ホームの新規作成・作品カードから編集ページを開き、保存後はホームへ戻る。描画エンジンと `.pforge`／IndexedDBの保存形式は維持。
- NEO PRO CAMERAを `camera/index.html` に移設し、ホームの9番目のカードから確認ダイアログ経由で起動。カメラからホームへ戻るボタンを追加。
- NEO PRO CAMERAのテーマをPIXEL FORGEの20テーマと同期。PC・タブレット・スマートフォンで共通のカメラページを利用。
- 追加機能カタログ220項目（レンズ・機材70、同期20、現像80、ワークフロー50）を追加。既存のカメラ操作・撮影・動画・ZIP機能は保持。
- HELPのセクション配置と検索対象を修正し、v66の起動ルート・カメラ・ハードウェア制限を説明。
- 左下に小さな `© HTsatoweb` を表示。Service Workerキャッシュをv66へ更新し、欠落していた古い任意キャッシュ参照を整理。

## 実装境界

220項目は検索可能な追加カタログ／ワークフロー項目です。専用機器の物理制御やRAW動画、Genlock、LTC、AI推論などすべてがブラウザ単体で実行できるわけではありません。利用可能なgetUserMedia／ImageCapture／MediaRecorder／MediaStreamTrack APIを使用し、機器の能力やメーカーSDKが必要な項目は機器依存として扱います。
