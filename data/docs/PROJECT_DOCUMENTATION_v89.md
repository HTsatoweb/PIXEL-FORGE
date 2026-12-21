# PIXEL FORGE STUDIO v89.0

## v89 changes

- Camera selection no longer requires a rear/environment camera. Startup retries selected device, preferred facing mode, then browser-default video constraints.
- Camera errors distinguish missing devices, permission denial, device busy, and over-constrained requests. Preview tracks are released when playback setup fails.
- The camera settings shortcut opens the camera settings drawer directly. It no longer also opens the unrelated global theme/settings panel. The drawer and its child panels are explicitly visible and scrollable on desktop and mobile.
- The editor now has a GPU presentation compositor. It tries WebGPU, then WebGL2, then the original Canvas 2D display. The selected mode is persisted and device/context loss falls back safely.
- The GPU pass composites completed viewport frames only. Existing brush rasterization, layer data, undo/redo, animation, project storage, and exports remain on the established engine for compatibility; this release does not claim that every brush algorithm runs on the GPU.
- The existing timer-driven burst capture remains independent of camera frame callbacks. Video transformation remains frame-synchronised and is not changed by the GPU editor compositor.

## Browser/API requirements

- Camera access requires a browser-supported secure context and permission; the included local server is the recommended way to launch the app. `file://` support differs by browser, so use `run_local_server.bat` rather than assuming direct file launch will work.
- WebGPU is used only where available and accepted by the browser/driver. WebGL2 is the next fallback. Canvas 2D remains available on unsupported devices.
- Device, browser, OS privacy, GPU driver, memory, and browser API limits cannot be removed by application code.

## 確認結果

- Node.js回帰テスト: 253件成功 / 253件実行（このリリースの配布ツリー上で再実行）。
- 外部JavaScript構文検査: `data/js` 内の7ファイルをすべて検査。
- HTML内インラインJavaScript: 8ブロックを構文検査。
- HTMLローカル参照: 79件を検査。参照切れなし。
- `data` フォルダ: 49ファイル（上限90）。
- SHA-256マニフェスト: `FILE_MANIFEST_v89.json`。自己ファイルを除く全配布ファイルを照合。
- 実カメラ/スマートフォン実機の操作は未確認。カメラの許可、OSのプライバシー設定、デバイスドライバー、ブラウザーの制約は別途確認が必要。

## Files

- `data/js/gpu-renderer-v89.js`: GPU presentation and diagnostics.
- `data/js/camera-extensions.bundle.js`: camera drawer and shared integration.
- `data/camera/index.html`: resilient camera startup.
- `data/css/camera.bundle.css`: camera settings drawer visibility and responsive layout.


## 互換性メモ

`PROJECT_DOCUMENTATION_v88.md` は旧版ヘルプや既存ブックマークから参照される互換資料として同梱しています。新しい変更内容と確認事項は本書と `README_JA.md` を参照してください。
