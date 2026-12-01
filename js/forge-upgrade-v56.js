/* PIXEL FORGE STUDIO v56.0 — reference workspace, growing canvas, crop export and global themes. */
(() => {
  'use strict';

  const VERSION = '60.0.0';
  const $ = (id) => document.getElementById(id);
  const api = () => window.PF_STUDIO_API;
  const KEY = 'pf-studio-v56-preferences';
  const MAX_REFERENCE_FILE = 25 * 1024 * 1024;
  const MAX_REFERENCE_PIXELS = 20000000;
  const MAX_EXPORT_PIXELS = 100000000;
  const CHUNK = 256;
  const EDGE_MARGIN = 260;

  let preferences = loadPreferences();
  let dock, cropModal, cropCanvas, cropContext;
  let referenceImage = null;
  let referenceUrl = '';
  let compositeCanvas = null;
  let cropRect = null;
  let cropDrag = null;
  let infiniteEnabled = !!preferences.infiniteEnabled;
  let lastLimitNotice = 0;
  let restoreFocus = null;

  function loadPreferences() {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) { return {}; }
  }
  function savePreferences() {
    try {
      preferences.infiniteEnabled = infiniteEnabled;
      localStorage.setItem(KEY, JSON.stringify(preferences));
    } catch (_) { /* Settings are optional; continue without persistence. */ }
  }
  function notify(message) {
    if (api()?.toast) api().toast(message);
    else console.info('[PIXEL FORGE v56]', message);
  }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function safeName(value) {
    return String(value || 'PIXEL-FORGE').normalize('NFKC')
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim().slice(0, 64) || 'PIXEL-FORGE';
  }
  function makeButton(label, className, action) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = className || 'pf56-button';
    button.textContent = label; button.addEventListener('click', action);
    return button;
  }
  function makeLabel(text, control) {
    const label = document.createElement('label'); label.className = 'pf56-control';
    const title = document.createElement('span'); title.textContent = text;
    label.append(title, control); return label;
  }
  function makeRange(id, min, max, value, step = 1) {
    const input = document.createElement('input'); input.type = 'range'; input.id = id;
    input.min = String(min); input.max = String(max); input.step = String(step); input.value = String(value);
    return input;
  }

  function mountReferenceDock() {
    const center = document.querySelector('.center');
    const stage = $('stage');
    if (!center || !stage || $('pf56ReferenceDock')) return;

    const row = document.createElement('div');
    row.className = 'pf56-stage-row'; row.id = 'pf56StageRow';
    center.insertBefore(row, stage); row.appendChild(stage);

    dock = document.createElement('aside');
    dock.className = 'pf56-reference-dock'; dock.id = 'pf56ReferenceDock';
    dock.innerHTML = `
      <header class="pf56-reference-head">
        <div><span class="pf56-eyebrow">REFERENCE DESK</span><strong>お手本</strong></div>
        <div class="pf56-reference-head-actions"><button type="button" data-pf56-ref-hide title="お手本パネルを閉じる" aria-label="お手本パネルを閉じる">×</button></div>
      </header>
      <div class="pf56-reference-actions">
        <button type="button" id="pf56ReferenceLoad">画像を読み込む</button>
        <button type="button" id="pf56ReferenceClear" disabled>クリア</button>
        <input id="pf56ReferenceFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden>
      </div>
      <div class="pf56-reference-view" id="pf56ReferenceView">
        <div class="pf56-reference-empty" id="pf56ReferenceEmpty"><span>▧</span><b>お手本画像をここに表示</b><small>PNG / JPG / WebP / GIF · 端末内だけで読み込みます</small><button type="button" id="pf56ReferenceChoose">画像を選択</button></div>
        <img id="pf56ReferenceImage" alt="読み込んだお手本" hidden draggable="false">
      </div>
      <div class="pf56-reference-settings">
        <div class="pf56-settings-title">表示の細かい設定</div>
        <div class="pf56-setting-pair"><label>パネル幅 <output id="pf56WidthValue">280px</output></label><input id="pf56Width" type="range" min="190" max="480" value="280" step="5"></div>
        <div class="pf56-setting-pair"><label>画像の拡大率 <output id="pf56ZoomValue">100%</output></label><input id="pf56Zoom" type="range" min="25" max="300" value="100"></div>
        <div class="pf56-setting-pair"><label>画像の透明度 <output id="pf56OpacityValue">100%</output></label><input id="pf56Opacity" type="range" min="10" max="100" value="100"></div>
        <div class="pf56-setting-pair"><label>回転 <output id="pf56RotationValue">0°</output></label><input id="pf56Rotation" type="range" min="-180" max="180" value="0"></div>
        <div class="pf56-setting-pair"><label>明るさ <output id="pf56BrightnessValue">100%</output></label><input id="pf56Brightness" type="range" min="20" max="200" value="100"></div>
        <div class="pf56-setting-pair"><label>コントラスト <output id="pf56ContrastValue">100%</output></label><input id="pf56Contrast" type="range" min="20" max="220" value="100"></div>
        <div class="pf56-setting-pair"><label>彩度 <output id="pf56SaturationValue">100%</output></label><input id="pf56Saturation" type="range" min="0" max="200" value="100"></div>
        <div class="pf56-reference-checks">
          <label><input id="pf56MirrorX" type="checkbox"> 左右反転</label>
          <label><input id="pf56MirrorY" type="checkbox"> 上下反転</label>
          <label><input id="pf56Grayscale" type="checkbox"> モノクロ</label>
          <label><input id="pf56Sepia" type="checkbox"> セピア</label>
          <label><input id="pf56Invert" type="checkbox"> 色反転</label>
        </div>
        <div class="pf56-reference-actions pf56-reference-bottom-actions">
          <button type="button" id="pf56ReferenceFit">全体に合わせる</button>
          <button type="button" id="pf56ReferenceReset">設定を初期化</button>
        </div>
        <p class="pf56-reference-note">画像をマウス・指でドラッグすると自由に移動できます。スマホ縦画面ではキャンバスの下へ続きます。お手本は作品レイヤーに混ざりません。</p>
      </div>`;
    row.appendChild(dock);

    $('pf56ReferenceLoad').addEventListener('click', () => $('pf56ReferenceFile').click());
    $('pf56ReferenceChoose').addEventListener('click', () => $('pf56ReferenceFile').click());
    $('pf56ReferenceFile').addEventListener('change', handleReferenceFile);
    $('pf56ReferenceClear').addEventListener('click', clearReference);
    $('[data-pf56-ref-hide]')?.addEventListener('click', () => setReferenceDock(false));
    $('pf56ReferenceFit').addEventListener('click', () => setReferenceValues({ zoom: 100, rotation: 0 }));
    $('pf56ReferenceReset').addEventListener('click', resetReferenceSettings);

    for (const id of ['Width','Zoom','Opacity','Rotation','Brightness','Contrast','Saturation']) {
      $('pf56' + id).addEventListener('input', updateReferenceFromControls);
    }
    for (const id of ['MirrorX','MirrorY','Grayscale','Sepia','Invert']) {
      $('pf56' + id).addEventListener('change', updateReferenceFromControls);
    }
    restoreReferenceSettings();
    setReferenceDock(!!window.matchMedia?.('(max-width: 760px) and (orientation: portrait)').matches, true);
  }

  async function handleReferenceFile(event) {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif)$/i.test(file.type) || file.size > MAX_REFERENCE_FILE) {
      notify('お手本は PNG / JPG / WebP / GIF、25MB以下の画像を選んでください'); return;
    }
    let bitmap = null;
    let nextUrl = '';
    try {
      if (window.createImageBitmap) {
        bitmap = await createImageBitmap(file);
        if (bitmap.width * bitmap.height > MAX_REFERENCE_PIXELS) throw new Error('画像が大きすぎます（最大2000万px）');
      }
      nextUrl = URL.createObjectURL(file);
      const image = new Image();
      await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('画像を読み込めません')); image.src = nextUrl; });
      if (!bitmap && image.naturalWidth * image.naturalHeight > MAX_REFERENCE_PIXELS) {
        URL.revokeObjectURL(nextUrl); throw new Error('画像が大きすぎます（最大2000万px）');
      }
      if (referenceUrl) URL.revokeObjectURL(referenceUrl);
      referenceUrl = nextUrl; nextUrl = ''; referenceImage = image;
      $('pf56ReferenceImage').src = referenceUrl;
      $('pf56ReferenceImage').hidden = false; $('pf56ReferenceEmpty').hidden = true;
      $('pf56ReferenceClear').disabled = false;
      setReferenceValues({ zoom: 100, rotation: 0, opacity: 100 });
      updateReferenceImageStyle(); setReferenceDock(true);
      notify(`お手本を読み込みました · ${image.naturalWidth} × ${image.naturalHeight}px`);
    } catch (error) {
      if (nextUrl) URL.revokeObjectURL(nextUrl);
      notify(error.message || 'お手本画像を読み込めませんでした');
    } finally { bitmap?.close?.(); }
  }

  function clearReference() {
    if (referenceUrl) URL.revokeObjectURL(referenceUrl);
    referenceUrl = ''; referenceImage = null;
    $('pf56ReferenceImage').removeAttribute('src'); $('pf56ReferenceImage').hidden = true;
    $('pf56ReferenceEmpty').hidden = false; $('pf56ReferenceClear').disabled = true;
    notify('お手本画像をクリアしました');
  }
  function setReferenceValues(values) {
    for (const [key, value] of Object.entries(values)) {
      const id = 'pf56' + key[0].toUpperCase() + key.slice(1);
      const el = $(id); if (el) el.value = String(value);
    }
    updateReferenceFromControls();
  }
  function resetReferenceSettings() {
    setReferenceValues({ width: 280, zoom: 100, opacity: 100, rotation: 0, brightness: 100, contrast: 100, saturation: 100 });
    for (const id of ['MirrorX','MirrorY','Grayscale','Sepia','Invert']) $('pf56' + id).checked = false;
    updateReferenceFromControls();
  }
  function restoreReferenceSettings() {
    const defaults = { width: 280, zoom: 100, opacity: 100, rotation: 0, brightness: 100, contrast: 100, saturation: 100 };
    setReferenceValues({ ...defaults, ...(preferences.reference || {}) });
    for (const id of ['MirrorX','MirrorY','Grayscale','Sepia','Invert']) {
      $('pf56' + id).checked = !!preferences.reference?.[id[0].toLowerCase() + id.slice(1)];
    }
    updateReferenceFromControls();
  }
  function updateReferenceFromControls() {
    const read = (id, fallback) => Number($(id)?.value ?? fallback);
    const width = clamp(read('pf56Width', 280), 190, 480);
    dock.style.setProperty('--pf56-reference-width', width + 'px');
    $('pf56WidthValue').textContent = width + 'px';
    $('pf56ZoomValue').textContent = read('pf56Zoom', 100) + '%';
    $('pf56OpacityValue').textContent = read('pf56Opacity', 100) + '%';
    $('pf56RotationValue').textContent = read('pf56Rotation', 0) + '°';
    $('pf56BrightnessValue').textContent = read('pf56Brightness', 100) + '%';
    $('pf56ContrastValue').textContent = read('pf56Contrast', 100) + '%';
    $('pf56SaturationValue').textContent = read('pf56Saturation', 100) + '%';
    preferences.reference = {
      width, zoom: read('pf56Zoom', 100), opacity: read('pf56Opacity', 100), rotation: read('pf56Rotation', 0),
      brightness: read('pf56Brightness', 100), contrast: read('pf56Contrast', 100), saturation: read('pf56Saturation', 100),
      mirrorX: $('pf56MirrorX').checked, mirrorY: $('pf56MirrorY').checked,
      grayscale: $('pf56Grayscale').checked, sepia: $('pf56Sepia').checked, invert: $('pf56Invert').checked
    };
    updateReferenceImageStyle(); savePreferences();
  }
  function updateReferenceImageStyle() {
    const image = $('pf56ReferenceImage'); if (!image) return;
    const s = preferences.reference || {};
    const scaleX = s.mirrorX ? -1 : 1, scaleY = s.mirrorY ? -1 : 1;
    image.style.opacity = String(clamp(Number(s.opacity ?? 100) / 100, .1, 1));
    image.style.transform = `rotate(${Number(s.rotation) || 0}deg) scale(${scaleX * (Number(s.zoom || 100) / 100)}, ${scaleY * (Number(s.zoom || 100) / 100)})`;
    const filters = [
      s.grayscale ? 'grayscale(1)' : '', s.sepia ? 'sepia(1)' : '', s.invert ? 'invert(1)' : '',
      `brightness(${Number(s.brightness || 100)}%)`, `contrast(${Number(s.contrast || 100)}%)`, `saturate(${Number(s.saturation ?? 100)}%)`
    ].filter(Boolean);
    image.style.filter = filters.join(' ');
  }
  function isReferenceOpen() {
    if (!dock) return false;
    return window.matchMedia?.('(max-width: 760px)').matches ? dock.classList.contains('is-open') : !dock.classList.contains('is-closed');
  }
  function toggleReferenceDock() { setReferenceDock(!isReferenceOpen()); }
  function setReferenceDock(open, initial = false) {
    if (!dock) return;
    const mobile = window.matchMedia?.('(max-width: 760px)').matches;
    dock.classList.remove('is-open', 'is-closed');
    if (open) {
      dock.classList.add('is-open');
      dock.hidden = false;
      dock.inert = false;
      dock.setAttribute('aria-hidden', 'false');
      dock.style.pointerEvents = '';
    } else {
      dock.classList.add('is-closed');
      dock.hidden = true;
      dock.inert = true;
      dock.setAttribute('aria-hidden', 'true');
      dock.style.pointerEvents = 'none';
    }
    const row = $('pf56StageRow');
    if (row) {
      row.classList.toggle('pf59-reference-closed', !open);
      row.classList.toggle('pf59-reference-open', !!open);
    }
    const trigger = $('pf56ReferenceToggle');
    if (trigger) {
      trigger.setAttribute('aria-pressed', String(!!open));
      trigger.setAttribute('aria-expanded', String(!!open));
      trigger.classList.toggle('is-active', !!open);
    }
    if (!initial) window.dispatchEvent(new CustomEvent(open ? 'pf:reference-desk-opened' : 'pf:reference-desk-closed'));
  }

  function mountCropModal() {
    cropModal = document.createElement('div'); cropModal.id = 'pf56CropModal'; cropModal.className = 'pf56-crop-backdrop'; cropModal.hidden = true;
    cropModal.innerHTML = `
      <section class="pf56-crop-dialog" role="dialog" aria-modal="true" aria-labelledby="pf56CropTitle" tabindex="-1">
        <header class="pf56-crop-head"><div><span class="pf56-eyebrow">PRECISION EXPORT</span><h2 id="pf56CropTitle">書き出す範囲を切り取り</h2><p>画像上をドラッグして、保存する範囲を選択してください。</p></div><button type="button" data-pf56-crop-close aria-label="閉じる">×</button></header>
        <div class="pf56-crop-body">
          <div class="pf56-crop-preview-wrap"><div class="pf56-crop-preview-tools"><span>切り取りプレビュー</span><button type="button" id="pf56CropAll">全体を選択</button></div><canvas id="pf56CropCanvas" aria-label="書き出し範囲の選択"></canvas><p class="pf56-crop-hint">ドラッグで範囲を指定 · 枠の外側は書き出されません</p></div>
          <aside class="pf56-crop-options">
            <section><b>出力の種類</b><label class="pf56-control">画質モード<select id="pf56ExportMode"><option value="normal">通常・なめらか</option><option value="pixel">ピクセルアート・ドットを維持</option></select></label><label class="pf56-control">ファイル形式<select id="pf56ExportFormat"><option value="image/png">PNG · 透明対応</option><option value="image/jpeg">JPG · 写真向け</option><option value="image/webp">WebP · 軽量高画質</option></select></label><label class="pf56-control">縦横比<select id="pf56CropRatio"><option value="free">自由</option><option value="1">1 : 1</option><option value="1.333333">4 : 3</option><option value="1.5">3 : 2</option><option value="1.777778">16 : 9</option><option value="0.75">3 : 4</option><option value="0.5625">9 : 16</option></select></label><label class="pf56-control">拡大倍率<select id="pf56ExportScale"><option value="1">1× · 原寸</option><option value="2">2×</option><option value="3">3×</option><option value="4">4×</option><option value="6">6×</option><option value="8">8×</option><option value="12">12×</option><option value="16">16×</option></select></label></section>
            <section class="pf56-export-metrics"><b>選択範囲と出力サイズ</b><div><span>切り取り範囲</span><strong id="pf56CropSourceSize">—</strong></div><div><span>出力サイズ</span><strong id="pf56CropOutputSize">—</strong></div><div><span>総ピクセル数</span><strong id="pf56CropPixelCount">—</strong></div><div><span>解像度</span><strong id="pf56CropDpi">—</strong></div><small>同じ倍率なら、選択範囲が広いほど出力ピクセル数が増えます。大きな画像はメモリ上限に合わせて倍率を調整してください。</small></section>
            <section><b>保存オプション</b><label class="pf56-control">JPEG背景色<input type="color" id="pf56ExportMatte" value="#ffffff"></label><label class="pf56-control">JPEG / WebP品質 <output id="pf56ExportQualityValue">95%</output><input type="range" id="pf56ExportQuality" min="40" max="100" value="95"></label></section>
            <p class="pf56-export-warning" id="pf56ExportWarning" role="status" aria-live="polite"></p>
          </aside>
        </div>
        <footer class="pf56-crop-footer"><span>元の作品・レイヤーは変更されません。</span><div><button type="button" data-pf56-crop-close>キャンセル</button><button type="button" class="pf56-primary" id="pf56CropExport">この範囲を書き出す</button></div></footer>
      </section>`;
    document.body.appendChild(cropModal);
    cropCanvas = $('pf56CropCanvas'); cropContext = cropCanvas.getContext('2d');
    cropModal.addEventListener('click', event => {
      if (event.target === cropModal || event.target.closest('[data-pf56-crop-close]')) closeCropModal();
    });
    cropModal.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); closeCropModal(); } });
    $('pf56CropAll').addEventListener('click', selectAllCrop);
    $('pf56CropExport').addEventListener('click', exportCropSelection);
    $('pf56ExportMode').addEventListener('change', updateCropMetrics);
    $('pf56ExportScale').addEventListener('change', updateCropMetrics);
    $('pf56ExportFormat').addEventListener('change', updateCropMetrics);
    $('pf56CropRatio').addEventListener('change', updateCropMetrics);
    $('pf56ExportQuality').addEventListener('input', () => $('pf56ExportQualityValue').textContent = $('pf56ExportQuality').value + '%');
    cropCanvas.addEventListener('pointerdown', startCropDrag);
    cropCanvas.addEventListener('pointermove', moveCropDrag);
    cropCanvas.addEventListener('pointerup', endCropDrag);
    cropCanvas.addEventListener('pointercancel', endCropDrag);
  }
  function cropGeometry() {
    const sourceWidth = compositeCanvas?.width || 0, sourceHeight = compositeCanvas?.height || 0;
    if (!sourceWidth || !sourceHeight) return null;
    const factor = Math.min(1100 / sourceWidth, 690 / sourceHeight, 1);
    return { width: Math.max(1, Math.round(sourceWidth * factor)), height: Math.max(1, Math.round(sourceHeight * factor)), sourceWidth, sourceHeight };
  }
  function openCropModal(format) {
    if (!api()) return;
    try { compositeCanvas = api().getComposite(); }
    catch (error) { notify('書き出し用の画像を作成できません: ' + error.message); return; }
    const geometry = cropGeometry(); if (!geometry) { notify('現在の作品を取得できません'); return; }
    cropCanvas.width = geometry.width; cropCanvas.height = geometry.height;
    cropRect = { x: 0, y: 0, w: geometry.width, h: geometry.height };
    $('pf56ExportFormat').value = format || 'image/png';
    $('pf56ExportScale').value = $('pf56ExportMode').value === 'pixel' ? '4' : '1';
    $('pf56ExportWarning').textContent = '';
    drawCropPreview(); updateCropMetrics();
    restoreFocus = document.activeElement;
    cropModal.hidden = false; document.body.classList.add('pf56-crop-open');
    requestAnimationFrame(() => cropModal.querySelector('.pf56-crop-dialog')?.focus({ preventScroll: true }));
  }
  function closeCropModal() {
    if (!cropModal || cropModal.hidden) return;
    cropModal.hidden = true; document.body.classList.remove('pf56-crop-open');
    compositeCanvas = null; cropDrag = null;
    restoreFocus?.focus?.({ preventScroll: true }); restoreFocus = null;
  }
  function selectAllCrop() {
    cropRect = { x: 0, y: 0, w: cropCanvas.width, h: cropCanvas.height };
    drawCropPreview(); updateCropMetrics();
  }
  function cropPoint(event) {
    const rect = cropCanvas.getBoundingClientRect();
    return { x: clamp((event.clientX - rect.left) * cropCanvas.width / Math.max(1, rect.width), 0, cropCanvas.width),
      y: clamp((event.clientY - rect.top) * cropCanvas.height / Math.max(1, rect.height), 0, cropCanvas.height) };
  }
  function startCropDrag(event) {
    if (!cropCanvas.width) return;
    event.preventDefault(); cropCanvas.setPointerCapture?.(event.pointerId);
    const point = cropPoint(event); cropDrag = { start: point, pointerId: event.pointerId };
    cropRect = { x: point.x, y: point.y, w: 1, h: 1 }; drawCropPreview(); updateCropMetrics();
  }
  function moveCropDrag(event) {
    if (!cropDrag || cropDrag.pointerId !== event.pointerId) return;
    const point = cropPoint(event), start = cropDrag.start;
    let dx = point.x - start.x, dy = point.y - start.y;
    const ratio = $('pf56CropRatio').value === 'free' ? 0 : Number($('pf56CropRatio').value);
    if (ratio > 0) {
      if (Math.abs(dx) / Math.max(1, Math.abs(dy)) > ratio) dy = Math.sign(dy || 1) * Math.abs(dx) / ratio;
      else dx = Math.sign(dx || 1) * Math.abs(dy) * ratio;
    }
    let x = dx < 0 ? start.x + dx : start.x, y = dy < 0 ? start.y + dy : start.y;
    let w = Math.abs(dx), h = Math.abs(dy);
    if (x < 0) w += x, x = 0; if (y < 0) h += y, y = 0;
    w = Math.min(w, cropCanvas.width - x); h = Math.min(h, cropCanvas.height - y);
    cropRect = { x, y, w: Math.max(1, w), h: Math.max(1, h) };
    drawCropPreview(); updateCropMetrics();
  }
  function endCropDrag(event) { if (cropDrag && (!event || cropDrag.pointerId === event.pointerId)) cropDrag = null; }
  function drawCropPreview() {
    if (!cropContext || !compositeCanvas) return;
    const w = cropCanvas.width, h = cropCanvas.height, r = cropRect || { x: 0, y: 0, w, h };
    cropContext.clearRect(0, 0, w, h);
    cropContext.drawImage(compositeCanvas, 0, 0, w, h);
    cropContext.fillStyle = 'rgba(2,7,14,.62)'; cropContext.fillRect(0, 0, w, h);
    cropContext.save(); cropContext.beginPath(); cropContext.rect(r.x, r.y, r.w, r.h); cropContext.clip();
    cropContext.drawImage(compositeCanvas, 0, 0, w, h); cropContext.restore();
    cropContext.save(); cropContext.strokeStyle = '#ffffff'; cropContext.lineWidth = Math.max(1, w / 900);
    cropContext.setLineDash([7, 4]); cropContext.strokeRect(r.x, r.y, r.w, r.h); cropContext.setLineDash([]);
    cropContext.fillStyle = '#ffffff'; cropContext.font = 'bold 12px system-ui';
    cropContext.fillText(`${Math.round(r.w / w * compositeCanvas.width)} × ${Math.round(r.h / h * compositeCanvas.height)} px`, Math.min(w - 130, r.x + 7), Math.max(15, r.y - 7));
    cropContext.restore();
  }
  function getCropSourceRect() {
    if (!cropRect || !compositeCanvas) return null;
    const sx = compositeCanvas.width / cropCanvas.width, sy = compositeCanvas.height / cropCanvas.height;
    const x = clamp(Math.floor(cropRect.x * sx), 0, compositeCanvas.width - 1);
    const y = clamp(Math.floor(cropRect.y * sy), 0, compositeCanvas.height - 1);
    const right = clamp(Math.ceil((cropRect.x + cropRect.w) * sx), x + 1, compositeCanvas.width);
    const bottom = clamp(Math.ceil((cropRect.y + cropRect.h) * sy), y + 1, compositeCanvas.height);
    return { x, y, width: right - x, height: bottom - y };
  }
  function updateCropMetrics() {
    if (!compositeCanvas || !cropCanvas) return;
    const rect = getCropSourceRect(); if (!rect) return;
    const scale = Math.max(1, Math.min(16, Number($('pf56ExportScale').value) || 1));
    const outputWidth = rect.width * scale, outputHeight = rect.height * scale;
    const pixels = outputWidth * outputHeight;
    $('pf56CropSourceSize').textContent = `${rect.width.toLocaleString()} × ${rect.height.toLocaleString()} px`;
    $('pf56CropOutputSize').textContent = `${outputWidth.toLocaleString()} × ${outputHeight.toLocaleString()} px`;
    $('pf56CropPixelCount').textContent = `${(pixels / 1000000).toFixed(2)} MP (${pixels.toLocaleString()} px)`;
    $('pf56CropDpi').textContent = `${api().getMetrics().dpi || 300} DPI · ${$('pf56ExportMode').value === 'pixel' ? '最近傍補間' : '高品質補間'}`;
    const warning = pixels > MAX_EXPORT_PIXELS ? '出力上限（1億px）を超えています。倍率を下げるか、範囲を小さくしてください。' :
      rect.width < 2 || rect.height < 2 ? '選択範囲が小さすぎます。広めに選び直してください。' : '';
    $('pf56ExportWarning').textContent = warning;
    $('pf56CropExport').disabled = !!warning;
  }
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc ^= bytes[i];
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }
  async function addPngDpi(blob, dpi) {
    const source = new Uint8Array(await blob.arrayBuffer());
    if (source.length < 33 || source[0] !== 137 || source[1] !== 80 || source[2] !== 78 || source[3] !== 71) return blob;
    const ppm = Math.max(1, Math.round(Number(dpi || 300) / 0.0254));
    const type = new TextEncoder().encode('pHYs'), payload = new Uint8Array(9), view = new DataView(payload.buffer);
    view.setUint32(0, ppm, false); view.setUint32(4, ppm, false); payload[8] = 1;
    const crcInput = new Uint8Array(13); crcInput.set(type); crcInput.set(payload, 4);
    const chunk = new Uint8Array(21), chunkView = new DataView(chunk.buffer);
    chunkView.setUint32(0, 9, false); chunk.set(type, 4); chunk.set(payload, 8); chunkView.setUint32(17, crc32(crcInput), false);
    const ihdrLength = new DataView(source.buffer, source.byteOffset + 8, 4).getUint32(0, false);
    const offset = 8 + 12 + ihdrLength, result = new Uint8Array(source.length + chunk.length);
    result.set(source.slice(0, offset)); result.set(chunk, offset); result.set(source.slice(offset), offset + chunk.length);
    return new Blob([result], { type: 'image/png' });
  }
  async function addJpegDpi(blob, dpi) {
    const source = new Uint8Array(await blob.arrayBuffer());
    if (source.length < 20 || source[0] !== 0xff || source[1] !== 0xd8) return blob;
    let offset = 2;
    while (offset + 4 < source.length && source[offset] === 0xff) {
      const marker = source[offset + 1], length = (source[offset + 2] << 8) | source[offset + 3];
      if (marker === 0xe0 && length >= 14 && String.fromCharCode(...source.slice(offset + 4, offset + 9)) === 'JFIF\0') {
        const value = Math.max(1, Math.min(65535, Math.round(Number(dpi || 300))));
        source[offset + 11] = 1; source[offset + 12] = value >> 8; source[offset + 13] = value & 255;
        source[offset + 14] = value >> 8; source[offset + 15] = value & 255; break;
      }
      if (marker === 0xda || length < 2) break;
      offset += 2 + length;
    }
    return new Blob([source], { type: 'image/jpeg' });
  }

  async function exportCropSelection() {
    const rect = getCropSourceRect(); if (!rect || !compositeCanvas) return;
    const scale = Math.max(1, Math.min(16, Number($('pf56ExportScale').value) || 1));
    const width = rect.width * scale, height = rect.height * scale;
    if (width * height > MAX_EXPORT_PIXELS || width > 32768 || height > 32768) { updateCropMetrics(); return; }
    const format = $('pf56ExportFormat').value;
    const pixelMode = $('pf56ExportMode').value === 'pixel';
    const output = document.createElement('canvas'); output.width = width; output.height = height;
    const ctx = output.getContext('2d', { alpha: format !== 'image/jpeg' });
    if (!ctx) { notify('出力キャンバスを確保できませんでした'); return; }
    ctx.imageSmoothingEnabled = !pixelMode;
    ctx.imageSmoothingQuality = pixelMode ? 'low' : 'high';
    if (format === 'image/jpeg') { ctx.fillStyle = $('pf56ExportMatte').value || '#ffffff'; ctx.fillRect(0, 0, width, height); }
    try {
      ctx.drawImage(compositeCanvas, rect.x, rect.y, rect.width, rect.height, 0, 0, width, height);
      $('pf56CropExport').disabled = true; $('pf56CropExport').textContent = '画像を生成中…';
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const quality = clamp(Number($('pf56ExportQuality').value) / 100, .4, 1);
      let blob = await new Promise(resolve => output.toBlob(resolve, format, quality));
      if (!blob) throw new Error('このブラウザーで画像を生成できませんでした');
      const dpi = api().getMetrics().dpi || 300;
      if (format === 'image/png') blob = await addPngDpi(blob, dpi);
      if (format === 'image/jpeg') blob = await addJpegDpi(blob, dpi);
      const ext = format === 'image/jpeg' ? 'jpg' : format.split('/')[1];
      const base = safeName(api().getMetrics().projectName);
      const suffix = `${rect.width}x${rect.height}_${scale}x_${pixelMode ? 'pixel' : 'smooth'}`;
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = `${base}_crop_${suffix}.${ext}`; link.rel = 'noopener';
      document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1800);
      notify(`${ext.toUpperCase()}を書き出しました · ${width.toLocaleString()} × ${height.toLocaleString()}px`);
      closeCropModal();
    } catch (error) {
      notify('書き出しに失敗しました: ' + (error.message || error));
    } finally {
      if ($('pf56CropExport')) { $('pf56CropExport').disabled = false; $('pf56CropExport').textContent = 'この範囲を書き出す'; }
    }
  }

  function mountToolbar() {
    const context = document.querySelector('.contextbar');
    if (!context || $('pf56InfiniteToggle')) return;
    const group = document.createElement('div'); group.className = 'pf56-toolbar-group';
    const infinite = makeButton('∞ 無限ワールド', 'pf56-toolbar-button', toggleInfinite);
    infinite.id = 'pf56InfiniteToggle'; infinite.setAttribute('aria-pressed', String(infiniteEnabled));
    const crop = makeButton('▣ 切り取り書き出し', 'pf56-toolbar-button pf56-toolbar-accent', () => openCropModal('image/png'));
    const reference = makeButton('▤ お手本', 'pf56-toolbar-button', toggleReferenceDock);
    reference.id = 'pf56ReferenceToggle'; reference.setAttribute('aria-pressed', String(isReferenceOpen()));
    reference.classList.toggle('is-active', isReferenceOpen());
    group.append(infinite, crop, reference); context.appendChild(group);
    infinite.setAttribute('title', '画面外を256pxチャンクで保存しながら作業窓を移動します。作品ファイルにもチャンクを保存します。');
    reference.setAttribute('title', '横画面では編集画面の横、スマホ縦画面ではキャンバスの下にお手本を表示します');
    if (infiniteEnabled) infinite.classList.add('is-active');
  }
  function toggleInfinite() {
    const requested = !infiniteEnabled;
    const metrics = api()?.getMetrics?.();
    if (requested && metrics?.frameCount > 1) {
      notify('複数フレームのアニメーション作品では無限キャンバスを利用できません。'); return;
    }
    const applied = api()?.setInfiniteCanvasEnabled?.(requested);
    if (applied === false) return;
    infiniteEnabled = requested; savePreferences();
    const button = $('pf56InfiniteToggle');
    button?.classList.toggle('is-active', infiniteEnabled); button?.setAttribute('aria-pressed', String(infiniteEnabled));
    button?.setAttribute('title', infiniteEnabled ? '256pxチャンクをIndexedDBへ退避しながら作業窓を移動します。作品ファイルにも退避チャンクを含めます。' : '無限ワールドの自動移動を一時停止します。保存済みチャンクは削除しません。');
    notify(infiniteEnabled ? '∞ 無限ワールド ON · 画面外は256pxチャンクで保存し、戻ると復元します' : '無限ワールド OFF · 保存済みの画面外チャンクは保持されています');
  }
  function maybeGrowForPointer(event) {
    if (event.type !== 'pointermove' || !infiniteEnabled || !api() || event.isPrimary === false) return;
    const tool = api().getTool?.();
    if (!['brush','eraser','smudge'].includes(tool) || (event.type === 'pointerdown' && event.button !== 0 && event.pointerType !== 'pen')) return;
    const view = api().getView?.(), stage = $('stage');
    if (!view || !stage) return;
    if ((api().getMetrics?.().frameCount || 0) > 1) return;
    const bounds = stage.getBoundingClientRect();
    const docX = (event.clientX - bounds.left - view.panX) / view.zoom;
    const docY = (event.clientY - bounds.top - view.panY) / view.zoom;
    const left = docX < EDGE_MARGIN ? Math.ceil((EDGE_MARGIN - docX + 1) / CHUNK) * CHUNK : 0;
    const top = docY < EDGE_MARGIN ? Math.ceil((EDGE_MARGIN - docY + 1) / CHUNK) * CHUNK : 0;
    const right = docX > view.width - EDGE_MARGIN ? Math.ceil((docX - (view.width - EDGE_MARGIN) + 1) / CHUNK) * CHUNK : 0;
    const bottom = docY > view.height - EDGE_MARGIN ? Math.ceil((docY - (view.height - EDGE_MARGIN) + 1) / CHUNK) * CHUNK : 0;
    if (!(left || top || right || bottom)) return;
    const result = api().growCanvasEdges?.({ left, top, right, bottom });
    Promise.resolve(result).then(success => { if (!success && Date.now() - lastLimitNotice > 4000) { lastLimitNotice = Date.now(); notify('作業窓を移動できませんでした。保存領域の空き容量とブラウザー設定を確認してください。'); } }).catch(error => { if (Date.now() - lastLimitNotice > 4000) { lastLimitNotice = Date.now(); notify('無限キャンバスの保存エラー: ' + (error?.message || error)); } });
  }

  function hookExportButtons() {
    // Replace only the click behavior; original export functions and controls remain available elsewhere.
    for (const [id, format] of [['exportPng','image/png'],['exportJpg','image/jpeg'],['exportWebp','image/webp']]) {
      const button = $(id); if (!button || button.dataset.pf56CropHooked) continue;
      button.dataset.pf56CropHooked = '1';
      button.addEventListener('click', event => { event.preventDefault(); event.stopImmediatePropagation(); openCropModal(format); }, true);
    }
  }
  function handleKeyboard(event) {
    if (event.key === 'Escape' && cropModal && !cropModal.hidden) { event.preventDefault(); closeCropModal(); return; }
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'r' && !event.ctrlKey && !event.metaKey) {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName)) return;
      event.preventDefault(); toggleReferenceDock();
    }
  }

  function mount() {
    if (!api() || !document.body) return false;
    mountReferenceDock(); mountCropModal(); mountToolbar(); hookExportButtons();
    if (infiniteEnabled) { const applied = api()?.setInfiniteCanvasEnabled?.(true); if (applied === false) { infiniteEnabled = false; savePreferences(); $('pf56InfiniteToggle')?.classList.remove('is-active'); $('pf56InfiniteToggle')?.setAttribute('aria-pressed','false'); } }
    const syncInfiniteButton = () => { const actual=!!api()?.getMetrics?.().infiniteCanvas; infiniteEnabled=actual; savePreferences(); const button=$('pf56InfiniteToggle'); button?.classList.toggle('is-active',actual); button?.setAttribute('aria-pressed',String(actual)); };
    window.addEventListener('pf:document-loaded', syncInfiniteButton);
    window.addEventListener('pf:document-created', syncInfiniteButton);
    const display = $('display');
    // Start window rolls only after the initial pointerdown has been handled by the editor.
    // Subsequent pointer events are queued by app.js while the IndexedDB transaction completes.
    display?.addEventListener('pointermove', event => { if (event.buttons) maybeGrowForPointer(event); }, true);
    $('stage')?.addEventListener('pointermove', () => { if (infiniteEnabled) api()?.recenterInfiniteCanvas?.(); }, { passive:true });
    $('stage')?.addEventListener('wheel', () => { if (infiniteEnabled) requestAnimationFrame(() => api()?.recenterInfiniteCanvas?.()); }, { passive:true });
    document.addEventListener('keydown', handleKeyboard);
    window.addEventListener('resize', () => {
      if (dock) { const wasOpen = isReferenceOpen(); setReferenceDock(wasOpen, true); }
    }, { passive: true });
    window.PF_UPGRADE_V56 = Object.freeze({ version: VERSION, openCrop: openCropModal, toggleInfinite, clearReference, diagnostics: () => ({ referenceLoaded: !!referenceImage, infiniteEnabled, cropOpen: !!cropModal && !cropModal.hidden, theme: document.documentElement.dataset.pfTheme || 'midnight' }) });
    return true;
  }

  if (!mount()) document.addEventListener('DOMContentLoaded', () => { if (!mount()) console.warn('PIXEL FORGE v56 add-on could not mount: editor API unavailable'); }, { once: true });
})();
