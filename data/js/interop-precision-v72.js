/* PIXEL FORGE / NEO PRO CAMERA v72 — shared page interop, non-overlapping viewfinder and scene library. */
(() => {
  'use strict';
  if (window.PF_INTEROP_V72?.booted) return;
  const $ = id => document.getElementById(id);
  const page = document.documentElement.dataset.pfGlobalPage || (/\/camera\//i.test(location.pathname) ? 'camera' : /help\.html$/i.test(location.pathname) ? 'help' : /editor\.html$/i.test(location.pathname) ? 'editor' : 'home');
  const STORAGE_KEY = 'pf-app-settings-v1';
  try { const savedZoom = Number(localStorage.getItem('neoProDigitalZoomV72') ?? localStorage.getItem('neoProDigitalZoomV71') ?? localStorage.getItem('neoProDigitalZoomV70')); window.PF_DIGITAL_ZOOM_V72 = Number.isFinite(savedZoom) && savedZoom >= 1 ? Math.min(6, savedZoom) : 1; } catch (_) { window.PF_DIGITAL_ZOOM_V72 = 1; }

  function syncSharedTheme() {
    const settings = window.PF_GLOBAL_SETTINGS?.get?.();
    if (!settings) return false;
    if (settings.theme) document.documentElement.dataset.pfTheme = settings.theme;
    document.documentElement.style.setProperty('--pf-v69-ui-scale', String((Number(settings.uiScale) || 90) / 100));
    document.body?.classList.toggle('pf-v69-reduced-motion', !!settings.reducedMotion);
    return true;
  }

  function auditInterop() {
    const scripts = [...document.scripts].map(node => node.src).filter(Boolean);
    const duplicateScripts = [...new Set(scripts.filter((src, i) => scripts.indexOf(src) !== i))];
    const missingLocalScripts = [...document.scripts].filter(node => node.hasAttribute('data-pf-required') && !node.getAttribute('src')).map(node => node.outerHTML.slice(0, 100));
    const hasGlobalSettings = !!window.PF_GLOBAL_SETTINGS?.get;
    const theme = window.PF_GLOBAL_SETTINGS?.get?.()?.theme || document.documentElement.dataset.pfTheme || null;
    return { version: '72.0.0', page, hasGlobalSettings, theme, duplicateScripts, missingLocalScripts, ok: hasGlobalSettings && duplicateScripts.length === 0 && missingLocalScripts.length === 0 };
  }

  function installCamera() {
    const stage = $('stage'), overlay = $('pfCameraOverlayControls'), app = document.querySelector('main.app'), maincol = app?.querySelector(':scope > .maincol'), aside = app?.querySelector(':scope > aside');
    if (!stage || !overlay || !maincol || !aside || $('pfV69CameraDrawer')) return;
    document.body.classList.add('pf-v74-camera-shell');

    const drawer = document.createElement('div');
    drawer.id = 'pfV69CameraDrawer'; drawer.className = 'pf-v69-camera-drawer'; drawer.hidden = true;
    drawer.innerHTML = `<button type="button" class="pf-v69-drawer-scrim" data-pf-v69-drawer-close aria-label="設定を閉じる"></button><section class="pf-v69-drawer-sheet" role="dialog" aria-modal="true" aria-labelledby="pfV69DrawerTitle"><header class="pf-v69-drawer-head"><div><small>NEO PRO CAMERA · CONTROL CENTRE</small><strong id="pfV69DrawerTitle">撮影設定・ライブラリ</strong></div><button type="button" class="pf-v69-drawer-close" data-pf-v69-drawer-close aria-label="閉じる">×</button></header><div class="pf-v69-drawer-scroll" id="pfV69DrawerScroll"></div></section>`;
    document.body.append(drawer);
    const scroll = $('pfV69DrawerScroll');

    // Keep all original camera panels and their existing listeners/IDs; only relocate them.
    [...maincol.children].forEach(node => { if (!node.classList.contains('viewcard')) aside.append(node); });
    const globalDock = $('pfGlobalDock');
    if (globalDock) scroll.append(globalDock);
    const featureLauncher = document.querySelector('.pf-v68-feature-launch');
    if (featureLauncher) scroll.append(featureLauncher);
    scroll.append(aside);
    drawer.hidden = false;
    closeDrawer();

    function openDrawer() { closeTune(); drawer.hidden = false; document.body.classList.add('pf-v69-drawer-open'); $('pfV69SettingsButton')?.setAttribute('aria-expanded', 'true'); }
    function closeDrawer() { drawer.hidden = true; document.body.classList.remove('pf-v69-drawer-open'); $('pfV69SettingsButton')?.setAttribute('aria-expanded', 'false'); }
    drawer.addEventListener('click', event => { if (event.target.closest('[data-pf-v69-drawer-close]')) closeDrawer(); });
    $('pfV69SettingsButton')?.addEventListener('click', openDrawer);
    document.addEventListener('keydown', event => { if (event.key === 'Escape') { if (!$('pfV69TunePopover')?.hidden) closeTune(); else if (!drawer.hidden) closeDrawer(); } });

    // Preserve access to capture controls even if an old v68 preference had hidden the overlay.
    $('pfCameraOverlayControls')?.classList.remove('pf-v68-overlay-disabled');
    const overlayPref = $('pfV68CameraOverlay'); if (overlayPref) { overlayPref.checked = true; overlayPref.disabled = true; overlayPref.closest('.pf-v68-pref-row')?.classList.add('pf-v69-hidden-pref'); }

    // Convert the v68 four-control tray into a single compact, contextual adjustment popover.
    $('pfV68QuickToggle')?.remove();
    $('pfCamQuickTray')?.classList.remove('is-open');
    const oldTray = $('pfCamQuickTray'); if (oldTray) oldTray.hidden = true;
    const gear = overlay.querySelector('#pfV68CameraFeatureButton');
    if (gear) gear.title = '200以上のクイック設定';
    const topGear = document.createElement('button');
    topGear.type = 'button'; topGear.id = 'pfV69SettingsButton'; topGear.className = 'pf-v69-settings-button'; topGear.textContent = '⚙'; topGear.title = '撮影設定・ライブラリ'; topGear.setAttribute('aria-label', '撮影設定を開く'); topGear.setAttribute('aria-expanded', 'false');
    const reviewButton = overlay.querySelector('[data-proxy="openReviewBtn"]');
    if (reviewButton) overlay.querySelector('.pf-v68-camera-toprow')?.insertBefore(topGear, reviewButton);
    else overlay.querySelector('.pf-v68-camera-toprow')?.append(topGear);

    const tuneRow = document.createElement('div');
    tuneRow.className = 'pf-v69-tune-launcher'; tuneRow.setAttribute('aria-label', '撮影中のクイック調整');
    tuneRow.innerHTML = `<button type="button" data-pf-v69-tune="zoom">LENS <b id="pfV69ZoomValue">1.0×</b></button><button type="button" data-pf-v69-tune="dzoom">D-ZOOM <b id="pfV70DigitalZoomValue">1.0×</b></button><button type="button" data-pf-v70-action="af-once">AF</button><button type="button" data-pf-v70-action="af-fast" aria-pressed="false">AF-C FAST</button><button type="button" data-pf-v69-tune="focus">FOCUS <b id="pfV70FocusValue">AF-C</b></button><button type="button" data-pf-v69-tune="ev">EV <b id="pfV69EvValue">0.0</b></button><button type="button" data-pf-v69-tune="iso">ISO <b id="pfV69IsoValue">AUTO</b></button><button type="button" data-pf-v69-tune="wb">WB <b id="pfV69WbValue">AUTO</b></button><button type="button" data-pf-v72-recipes>SCENE 500</button>`;
    const bottomRow = overlay.querySelector('.pf-v68-camera-bottomrow');
    if (bottomRow) overlay.insertBefore(tuneRow, bottomRow);

    const pop = document.createElement('div');
    pop.id = 'pfV69TunePopover'; pop.className = 'pf-v69-tune-popover'; pop.hidden = true;
    pop.innerHTML = `<div class="pf-v69-tune-head"><strong id="pfV69TuneTitle">調整</strong><button type="button" data-pf-v69-tune-close aria-label="調整を閉じる">×</button></div><div id="pfV69TuneControl"></div>`;
    overlay.append(pop);
    // Anchor the adjustment popover to the actual quick-control row. Fixed pixel
    // offsets caused overlap on short phones and when the OS browser chrome resized.
    const updateTuneAnchor = () => {
      const overlayRect = overlay.getBoundingClientRect();
      const tuneRect = tuneRow.getBoundingClientRect();
      if (!overlayRect.height || !tuneRect.height) return;
      const bottom = Math.max(8, overlayRect.bottom - tuneRect.top + 8);
      const top = Math.max(6, tuneRect.bottom - overlayRect.top + 8);
      overlay.style.setProperty('--pf-v74-tune-popover-bottom', `${Math.round(bottom)}px`);
      overlay.style.setProperty('--pf-v85-tune-popover-top', `${Math.round(top)}px`);
    };
    const anchorObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(updateTuneAnchor) : null;
    anchorObserver?.observe(overlay); anchorObserver?.observe(tuneRow); anchorObserver?.observe(bottomRow);
    requestAnimationFrame(() => { updateTuneAnchor(); requestAnimationFrame(updateTuneAnchor); });
    window.addEventListener('resize', updateTuneAnchor, { passive: true });
    window.visualViewport?.addEventListener('resize', updateTuneAnchor, { passive: true });

    const tuneConfig = {
      zoom: { id: 'zoomRange', title: 'レンズ / デバイスズーム', output: 'pfV69ZoomValue', suffix: '×' },
      dzoom: { id: null, title: '電子ズーム', output: 'pfV70DigitalZoomValue', suffix: '×' },
      focus: { id: 'afFocusDistance', title: 'フォーカス / MF微調整', output: 'pfV70FocusValue' },
      ev: { id: 'proEV', title: '露出補正', output: 'pfV69EvValue', suffix: ' EV' },
      iso: { id: 'isoSelect', title: 'ISO', output: 'pfV69IsoValue' },
      wb: { id: 'whiteBalanceSelect', title: 'ホワイトバランス', output: 'pfV69WbValue' }
    };
    let openTuneKey = null;
    const mirrors = new Map();
    const wiredSources = new WeakSet();
    let fastAFEnabled = false, fastAFPrevious = null, fastAFAddedTracking = false;
    function sourceControl(key) { return tuneConfig[key]?.id ? $(tuneConfig[key].id) : null; }
    function paintTuneValue(key) {
      const cfg = tuneConfig[key], source = sourceControl(key), output = $(cfg.output); if (!output) return;
      if (key === 'dzoom') { const v = Math.max(1, Math.min(6, Number(window.PF_DIGITAL_ZOOM_V72) || 1)); output.textContent = `${v.toFixed(1)}×`; return; }
      if (key === 'focus') { const mode = $('afModeSelect')?.value || 'continuous'; const label = mode === 'manual' ? 'MF' : mode === 'single' ? 'AF-S' : 'AF-C'; output.textContent = label; return; }
      if (!source) return;
      output.textContent = source.tagName === 'SELECT' ? (source.selectedOptions[0]?.textContent || source.value || 'AUTO') : `${Number(source.value).toFixed(1)}${cfg.suffix || ''}`;
    }
    function copySourceToMirror(key) {
      const source = sourceControl(key), mirror = mirrors.get(key); if (!source || !mirror) return;
      if (source.tagName === 'SELECT') mirror.value = source.value; else mirror.value = source.value;
      paintTuneValue(key);
    }
    function makeMirror(key) {
      const source = sourceControl(key), host = $('pfV69TuneControl'), cfg = tuneConfig[key];
      if (!host) return;
      if (key === 'dzoom') {
        const wrap = document.createElement('div'); wrap.className = 'pf-v70-control-stack';
        const range = document.createElement('input'); range.type = 'range'; range.className = 'pf-v69-tune-control'; range.min = '1'; range.max = '6'; range.step = '0.1'; range.value = String(Math.max(1, Math.min(6, Number(window.PF_DIGITAL_ZOOM_V72) || 1)));
        const label = document.createElement('output'); label.className = 'pf-v70-dzoom-readout';
        const presets = document.createElement('div'); presets.className = 'pf-v70-zoom-presets';
        const apply = value => { const v = Math.max(1, Math.min(6, Math.round(Number(value) * 10) / 10)); window.PF_DIGITAL_ZOOM_V72 = v; try { localStorage.setItem('neoProDigitalZoomV72', String(v)); } catch (_) {} range.value = String(v); label.textContent = `${v.toFixed(1)}× · 写真 / 動画`; paintTuneValue('dzoom'); if (typeof window.applyPreviewTransform === 'function') window.applyPreviewTransform(); };
        [1, 1.5, 2, 3, 4, 6].forEach(v => { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${v}×`; b.addEventListener('click', () => apply(v)); presets.append(b); });
        range.addEventListener('input', () => apply(range.value)); apply(range.value); wrap.append(range, label, presets); host.replaceChildren(wrap); return;
      }
      if (key === 'focus') {
        const wrap = document.createElement('div'); wrap.className = 'pf-v70-control-stack';
        const modes = document.createElement('div'); modes.className = 'pf-v70-focus-modes';
        [['continuous','AF-C'],['single','AF-S'],['manual','MF']].forEach(([value,text]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.dataset.mode = value; b.addEventListener('click', async () => { const select = $('afModeSelect'); if (select) { select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })); } modes.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b)); paintTuneValue('focus'); }); modes.append(b); });
        const fast = document.createElement('button'); fast.type = 'button'; fast.className = 'pf-v70-fast-inline'; fast.textContent = '高速AF-Cを有効'; fast.addEventListener('click', () => toggleFastAF(fast));
        const sourceFocus = $('afFocusDistance'); const range = document.createElement('input'); range.type = 'range'; range.className = 'pf-v69-tune-control'; range.min = sourceFocus?.min || '0'; range.max = sourceFocus?.max || '1'; range.step = sourceFocus?.step || '0.01'; range.value = sourceFocus?.value || '0.5'; range.disabled = !sourceFocus || sourceFocus.disabled;
        const note = document.createElement('small'); note.className = 'pf-v70-control-note'; note.textContent = range.disabled ? 'このカメラは手動フォーカス距離を公開していません。AFモード切替は対応状況に依存します。' : '手動フォーカス距離（機器が公開する値）';
        range.addEventListener('input', () => { if (sourceFocus) { sourceFocus.value = range.value; sourceFocus.dispatchEvent(new Event('input', { bubbles: true })); } });
        range.addEventListener('change', () => { if (sourceFocus) { sourceFocus.value = range.value; sourceFocus.dispatchEvent(new Event('change', { bubbles: true })); } });
        modes.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.mode === ($('afModeSelect')?.value || 'continuous')));
        const out = document.createElement('output'); out.className = 'pf-v70-dzoom-readout'; out.textContent = sourceFocus?.disabled ? 'MF 非対応' : `MF ${Number(range.value).toFixed(2)}`; range.addEventListener('input', () => { out.textContent = `MF ${Number(range.value).toFixed(2)}`; });
        wrap.append(modes, fast, range, out, note); host.replaceChildren(wrap); paintTuneValue('focus'); return;
      }
      if (!source) { host.textContent = 'このコントロールは現在のカメラでは利用できません。'; return; }
      let mirror;
      if (source.tagName === 'SELECT') {
        mirror = document.createElement('select');
        [...source.options].forEach(option => { const copy = document.createElement('option'); copy.value = option.value; copy.textContent = option.textContent; mirror.append(copy); });
      } else {
        mirror = document.createElement('input'); mirror.type = 'range'; mirror.min = source.min || '0'; mirror.max = source.max || '100'; mirror.step = source.step || '1';
      }
      mirror.className = 'pf-v69-tune-control'; mirror.value = source.value; mirrors.set(key, mirror);
      mirror.addEventListener(source.tagName === 'SELECT' ? 'change' : 'input', () => {
        source.value = mirror.value; source.dispatchEvent(new Event('input', { bubbles: true })); source.dispatchEvent(new Event('change', { bubbles: true })); paintTuneValue(key);
      });
      if (!wiredSources.has(source)) { source.addEventListener('input', () => copySourceToMirror(key)); source.addEventListener('change', () => copySourceToMirror(key)); wiredSources.add(source); }
      host.replaceChildren(mirror);
      if (source.tagName !== 'SELECT') {
        const values = document.createElement('div'); values.className = 'pf-v69-tune-range';
        const min = document.createElement('span'); min.textContent = source.min || '';
        const out = document.createElement('output'); out.textContent = `${Number(source.value).toFixed(1)}${cfg.suffix || ''}`;
        const max = document.createElement('span'); max.textContent = source.max || '';
        mirror.addEventListener('input', () => { out.textContent = `${Number(mirror.value).toFixed(1)}${cfg.suffix || ''}`; });
        values.append(min, out, max); host.append(values);
      }
      paintTuneValue(key);
    }
    function openTune(key) {
      if (!tuneConfig[key]) return;
      openTuneKey = key; $('pfV69TuneTitle').textContent = tuneConfig[key].title; makeMirror(key);
      pop.hidden = false; tuneRow.querySelectorAll('[data-pf-v69-tune]').forEach(button => button.classList.toggle('active', button.dataset.pfV69Tune === key));
    }
    function closeTune() { openTuneKey = null; pop.hidden = true; tuneRow.querySelectorAll('button').forEach(button => button.classList.remove('active')); }
    async function setAFMode(mode) {
      const select = $('afModeSelect'); if (!select) return;
      select.value = mode; select.dispatchEvent(new Event('change', { bubbles: true }));
      paintTuneValue('focus');
    }
    async function oneShotAF() {
      if (!$('placeholder')?.classList.contains('hidden')) { $('afStatus').textContent = '先にカメラを起動してください。'; return; }
      await setAFMode('single');
      if (typeof window.applyAFPoint === 'function') await window.applyAFPoint(.5, .5, false);
      $('afStatus').textContent = 'AF-Sを要求しました。合焦速度・レンズ駆動はカメラ機器側の対応に依存します。';
    }
    async function toggleFastAF(button) {
      if (!$('placeholder')?.classList.contains('hidden')) { $('afStatus').textContent = '先にカメラを起動してください。'; return; }
      fastAFEnabled = !fastAFEnabled;
      if (fastAFEnabled) {
        fastAFPrevious = { mode: $('afModeSelect')?.value || 'continuous', sensitivity: $('afSensitivity')?.value || '3', tracking: !!$('afTrackingToggle')?.checked };
        window.PF_CAMERA_FAST_AF_ACTIVE = true;
        const sensitivity = $('afSensitivity'); if (sensitivity) { sensitivity.value = '5'; sensitivity.dispatchEvent(new Event('input', { bubbles: true })); }
        const tracking = $('afTrackingToggle'); fastAFAddedTracking = !!tracking && !tracking.checked;
        if (tracking && !tracking.checked) { tracking.checked = true; tracking.dispatchEvent(new Event('change', { bubbles: true })); }
        await setAFMode('continuous');
        if (typeof window.applyAFPoint === 'function') await window.applyAFPoint(.5, .5, false);
        if (button) { button.classList.add('active'); button.setAttribute('aria-pressed', 'true'); button.textContent = 'AF-C ON'; }
        $('afStatus').textContent = '高速AF補助 ON：AF-Cを要求し、アプリ追従解析を約140ms間隔に短縮しました。実際のレンズ駆動速度はカメラ側が決定します。';
      } else {
        window.PF_CAMERA_FAST_AF_ACTIVE = false;
        if (fastAFPrevious) {
          const sensitivity = $('afSensitivity'); if (sensitivity) { sensitivity.value = fastAFPrevious.sensitivity; sensitivity.dispatchEvent(new Event('input', { bubbles: true })); }
          if (fastAFAddedTracking && $('afTrackingToggle')) { $('afTrackingToggle').checked = false; $('afTrackingToggle').dispatchEvent(new Event('change', { bubbles: true })); }
          await setAFMode(fastAFPrevious.mode);
        }
        fastAFAddedTracking = false;
        if (button) { button.classList.remove('active'); button.setAttribute('aria-pressed', 'false'); button.textContent = 'AF-C FAST'; }
        $('afStatus').textContent = '高速AF補助を停止しました。';
      }
    }
    tuneRow.addEventListener('click', event => {
      const button = event.target.closest('button'); if (!button) return;
      if (button.hasAttribute('data-pf-v72-recipes')) { closeTune(); window.PF_CAMERA_WORKFLOWS_V72?.open?.(); return; }
      const tune = button.dataset.pfV69Tune; if (tune) { openTune(tune); return; }
      if (button.dataset.pfV70Action === 'af-once') { closeTune(); oneShotAF().catch(err => { $('afStatus').textContent = `AF操作失敗：${err.message}`; }); }
      if (button.dataset.pfV70Action === 'af-fast') { closeTune(); toggleFastAF(button).catch(err => { fastAFEnabled = false; window.PF_CAMERA_FAST_AF_ACTIVE = false; $('afStatus').textContent = `高速AF操作失敗：${err.message}`; }); }
    });
    pop.addEventListener('click', event => { if (event.target.closest('[data-pf-v69-tune-close]')) closeTune(); });
    stage.addEventListener('click', event => { if (event.target.closest('button,input,select,textarea,a,.pf-v69-tune-popover')) return; closeTune(); });
    overlay.addEventListener('click', event => {
      const proxy = event.target.closest('[data-proxy="openReviewBtn"]');
      if (proxy) openDrawer();
    }, true);

    // Device class is based on the actual available viewport, not the OS name.
    const updateDeviceLayout = () => {
      const coarse = matchMedia('(pointer: coarse)').matches;
      const compact = Math.min(window.innerWidth, window.visualViewport?.width || window.innerWidth) <= 820 || coarse;
      document.body.dataset.pfV69Device = compact ? 'mobile' : 'desktop';
      document.documentElement.style.setProperty('--pf-v69-vh', `${window.visualViewport?.height || window.innerHeight}px`);
      document.documentElement.style.setProperty('--pf-v69-vw', `${window.visualViewport?.width || window.innerWidth}px`);
    };
    updateDeviceLayout(); window.addEventListener('resize', updateDeviceLayout, { passive: true }); window.visualViewport?.addEventListener('resize', updateDeviceLayout, { passive: true });

    // Keep existing hardware/capture actions in the drawer; no feature IDs or event handlers are discarded.
    $('pfV69CameraDrawer')?.addEventListener('transitionend', () => {});
    const originalReview = $('openReviewBtn');
    if (originalReview) originalReview.addEventListener('click', () => { openDrawer(); setTimeout(() => $('galleryGrid')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 40); });
    const syncGlobalDock = () => { if (globalDock) globalDock.hidden = false; };
    syncGlobalDock();
    if (typeof window.applyPreviewTransform === 'function') window.applyPreviewTransform();
    window.PF_CAMERA_UI_V72 = { openDrawer, closeDrawer, openTune, closeTune, updateDeviceLayout, oneShotAF, toggleFastAF, get state() { return { drawerOpen: !drawer.hidden, openTuneKey, device: document.body.dataset.pfV69Device, digitalZoom: Number(window.PF_DIGITAL_ZOOM_V72)||1, fastAF: fastAFEnabled }; } };
  }

  function installGlobalInterop() {
    syncSharedTheme();
    window.addEventListener('pf:global-settings-changed', syncSharedTheme);
    window.addEventListener('storage', event => { if (event.key === STORAGE_KEY) syncSharedTheme(); });
    window.addEventListener('pf:theme-changed', syncSharedTheme);
    window.PF_INTEROP_V72 = { version: '72.0.0', page, booted: true, syncTheme: syncSharedTheme, audit: auditInterop };
    document.documentElement.dataset.pfInteropVersion = '72.0.0';
  }

  function boot() {
    if (window.PF_INTEROP_V72?.booted) return;
    installGlobalInterop();
    if (page === 'camera') installCamera();
    const report = auditInterop();
    window.dispatchEvent(new CustomEvent('pf:interop-ready', { detail: report }));
    window.PF_INTEROP_V72.audit = auditInterop;
  }
  // Wait for both the shared settings dock and the legacy camera/editor
  // workbench. Both scripts initialize on DOMContentLoaded; the settings-ready
  // event may fire before the legacy camera overlay is generated, so boot only
  // after both APIs are available.
  let settingsReady = !!window.PF_GLOBAL_SETTINGS?.get;
  let workbenchReady = page !== 'camera' && page !== 'editor' || !!window.PF_MODERN_V68?.booted;
  let booted = false, waitTimer = 0, waitAttempts = 0;
  function tryBoot() {
    settingsReady = settingsReady || !!window.PF_GLOBAL_SETTINGS?.get;
    workbenchReady = workbenchReady || (page !== 'camera' && page !== 'editor') || !!window.PF_MODERN_V68?.booted;
    if (!booted && settingsReady && workbenchReady) { booted = true; boot(); }
    if (!booted && !waitTimer && waitAttempts < 80) {
      waitTimer = window.setTimeout(() => { waitTimer = 0; waitAttempts++; tryBoot(); }, 250);
    }
  }
  if (!settingsReady) window.addEventListener('pf:global-settings-ready', () => { settingsReady = true; tryBoot(); });
  if (!workbenchReady) window.addEventListener('pf:modern-workflow-ready', () => { workbenchReady = true; tryBoot(); });
  document.addEventListener('DOMContentLoaded', tryBoot, { once: true });
  tryBoot();
})();
