
/* === PF-SOURCE: modern-workflow-v72.js === */
;
/* PIXEL FORGE / NEO PRO CAMERA v72 — compact workspaces, responsive settings and quick-feature decks. */
(() => {
  'use strict';
  if (window.PF_MODERN_V68?.booted) return;

  const $ = id => document.getElementById(id);
  const page = document.documentElement.dataset.pfGlobalPage || (/\/camera\//i.test(location.pathname) ? 'camera' : /help\.html$/i.test(location.pathname) ? 'help' : /editor\.html$/i.test(location.pathname) ? 'editor' : 'home');
  const EDITOR_CONTROLS = [
    'sizeRange','opacityRange','stabilizerRange','hardness','spacing','brushFlow','brushJitter','brushAngle','polygonSides','curveBend',
    'fillTolerance','fillOpacity','fillFeather','eraserOpacity','eraserHardness','smudgeStrength','rainbowPhase','rainbowCycles','rainbowMix','waterAmount','pigment','waterSpread'
  ];
  const CAMERA_CONTROLS = [
    'burstRate','quality','requestedFps','proEV','whiteBalanceKelvin','digitalND','afSensitivity','afFocusDistance',
    'wbShiftAB','wbShiftGM','highlightTone','shadowTone','clarityTone','hueTone','grainTone','vignetteTone',
    'skinSoftTone','hazeTone','blackLevelTone','brightness','contrast','saturation'
  ];

  function nearestLabel(el) {
    if (!el) return '設定';
    const explicit = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (explicit?.textContent.trim()) return explicit.textContent.trim().replace(/\s+/g, ' ').slice(0, 34);
    const block = el.closest('.field,.fieldrow,.context-group,.pf-setting-row,.checkrow');
    const label = block?.querySelector('label,.label,strong');
    return (label?.textContent || el.id).trim().replace(/\s+/g, ' ').slice(0, 34);
  }
  function formatValue(value, step) {
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    const d = String(step || '').includes('.') ? Math.min(3, String(step).split('.')[1].length) : (Math.abs(n % 1) > 0.0001 ? 1 : 0);
    return Number(n.toFixed(d)).toString();
  }
  function makeNumericGroups(ids, presetCount = 11) {
    return ids.map(id => {
      const el = $(id);
      if (!el || el.disabled) return null;
      const min = Number(el.min), max = Number(el.max);
      if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return null;
      const step = Math.max(Number(el.step) || 1, 0.000001);
      const values = Array.from({length:presetCount}, (_, i) => {
        const raw = min + (max - min) * (i / (presetCount - 1));
        const snapped = min + Math.round((raw - min) / step) * step;
        const safe = Math.max(min, Math.min(max, snapped));
        return Number(safe.toFixed(4));
      });
      return {id, title:nearestLabel(el), step:el.step, values:[...new Set(values)]};
    }).filter(Boolean);
  }
  function createFeatureDeck({id,title,subtitle,groups,apply,onCount}) {
    const backdrop = document.createElement('div');
    backdrop.id = id;
    backdrop.className = 'pf-v68-deck-backdrop';
    backdrop.hidden = true;
    backdrop.innerHTML = `
      <section class="pf-v68-deck" role="dialog" aria-modal="true" aria-labelledby="${id}Title">
        <header class="pf-v68-deck-head">
          <div><small>QUICK ACTION LIBRARY</small><h2 id="${id}Title"></h2><p></p></div>
          <button type="button" class="pf-v68-deck-close" aria-label="閉じる">×</button>
        </header>
        <div class="pf-v68-deck-toolbar"><input type="search" placeholder="機能名・設定値を検索" aria-label="機能を検索"><span class="pf-v68-deck-count"></span></div>
        <div class="pf-v68-deck-groups"></div>
        <footer><span>既存のコントロールへ値を適用します。機器依存の機能を擬似的に実機制御するものではありません。</span><span>© HTsatoweb</span></footer>
      </section>`;
    document.body.appendChild(backdrop);
    const header = backdrop.querySelector('.pf-v68-deck-head');
    header.querySelector('p').textContent = subtitle;
    const search = backdrop.querySelector('input[type="search"]');
    const result = backdrop.querySelector('.pf-v68-deck-count');
    const host = backdrop.querySelector('.pf-v68-deck-groups');
    const normalized = groups.map(group => ({...group, values:group.values.map((value,index)=>({value,index}))}));
    const total = normalized.reduce((n,group)=>n+group.values.length,0);
    header.querySelector('h2').textContent = `${title}（${total}項目）`;
    result.textContent = `${total} クイック機能`;
    normalized.forEach(group => {
      const section=document.createElement('section');section.className='pf-v68-deck-group';section.dataset.search=group.title.toLocaleLowerCase();
      const h=document.createElement('h3');h.textContent=group.title;section.append(h);
      const grid=document.createElement('div');grid.className='pf-v68-deck-actions';
      group.values.forEach(({value,index})=>{
        const button=document.createElement('button');button.type='button';button.className='pf-v68-action';
        const number=formatValue(value,group.step);
        button.dataset.search=(group.title+' '+number+' '+group.id).toLocaleLowerCase();
        button.innerHTML=`<span>${number}</span><small>${group.unit||''}</small>`;
        button.title=`${group.title}を${number}${group.unit||''}に設定`;
        button.addEventListener('click',async()=>{
          const ok=await apply(group.id,value,group);
          if(ok){button.classList.add('applied');setTimeout(()=>button.classList.remove('applied'),600);onCount?.(group.id,value);}
        });
        grid.append(button);
      });
      section.append(grid);host.append(section);
    });
    const close=()=>{backdrop.hidden=true;document.body.classList.remove('pf-v68-deck-open');};
    backdrop.querySelector('.pf-v68-deck-close').addEventListener('click',close);
    backdrop.addEventListener('click',event=>{if(event.target===backdrop)close();});
    search.addEventListener('input',()=>{
      const query=search.value.trim().toLocaleLowerCase();let visible=0;
      host.querySelectorAll('.pf-v68-deck-group').forEach(section=>{
        let count=0;section.querySelectorAll('.pf-v68-action').forEach(button=>{const show=!query||button.dataset.search.includes(query);button.hidden=!show;if(show)count++;});
        section.hidden=count===0;visible+=count;
      });
      result.textContent=`${visible} / ${total} クイック機能`;
    });
    const open=()=>{backdrop.hidden=false;document.body.classList.add('pf-v68-deck-open');search.value='';search.dispatchEvent(new Event('input'));search.focus({preventScroll:true});};
    return {open,close,element:backdrop,count:total};
  }
  function addFixedButton(id,label,side='left') {
    let button=$(id);if(button)return button;
    button=document.createElement('button');button.id=id;button.type='button';button.className='pf-v68-feature-launch';button.textContent=label;
    button.style[side]='max(12px, env(safe-area-inset-left))';document.body.appendChild(button);return button;
  }
  function compactAutosave() {
    const status=$('autosaveStatus');if(!status||status.dataset.pfV68Bound)return;status.dataset.pfV68Bound='1';
    let lastFull=status.textContent.trim();
    const compactLabels=new Set(['保存不可','未保存','編集中','保存待ち','保存済み','自動保存']);
    const render=()=>{
      const current=status.textContent.trim();if(current&&!compactLabels.has(current))lastFull=current;
      const full=lastFull;status.title=full;
      const compact=full.includes('保存不可')||full.includes('保存できません')||full.includes('ローカル保存不可')?'保存不可':full.includes('未保存')?'未保存':full.includes('編集中')?'編集中':full.includes('次回')?'保存待ち':full.includes('保存済み')||full==='保存済み'?'保存済み':full.includes('自動保存')?'自動保存':full;
      status.dataset.pfSaveState=compact==='保存不可'?'error':compact==='未保存'||compact==='編集中'||compact==='保存待ち'?'pending':'saved';
      if(status.textContent.trim()!==compact)status.textContent=compact;
    };
    new MutationObserver(render).observe(status,{childList:true,characterData:true,subtree:true});render();
  }
  function editorDeck() {
    const api=()=>window.PF_STUDIO_API;
    const groups=makeNumericGroups(EDITOR_CONTROLS);
    const deck=createFeatureDeck({
      id:'pfV68EditorDeck',title:'PIXEL FORGE · 220+ クイック機能',subtitle:'ブラシ・塗り・水彩・画材の実設定をワンクリックで呼び出します。',groups,
      apply:async(id,value)=>{const bridge=api();if(!bridge||typeof bridge.setControl!=='function')return false;return bridge.setControl(id,value);},
      onCount:(id,value)=>api()?.toast?.(`${nearestLabel($(id))}：${formatValue(value,$(id)?.step)} を適用しました`)
    });
    if(deck.count<200){console.warn('[PF v68] editor quick feature deck has fewer than 200 entries',deck.count);}
    const launcher=addFixedButton('pfV68EditorFeatureOpen','⌘ 220+機能');launcher.addEventListener('click',deck.open);
    document.addEventListener('keydown',event=>{if(event.altKey&&event.shiftKey&&event.key.toLowerCase()==='f'){event.preventDefault();deck.open();}if(event.key==='Escape'&&!deck.element.hidden)deck.close();});
    compactAutosave();
    document.documentElement.classList.add('pf-v68-editor-modern');
    window.PF_MODERN_V68={...(window.PF_MODERN_V68||{}),editorFeatureCount:deck.count,openEditorFeatures:deck.open};
  }
  function cameraSetControl(id,value,{commit=true,dispatchInput=true}={}) {
    const target=$(id);if(!target||target.disabled)return false;
    const type=(target.type||'').toLowerCase();
    if(type==='checkbox')target.checked=!!value;
    else if(type==='range'||type==='number'){
      const n=Number(value);if(!Number.isFinite(n))return false;
      const min=target.min!==''?Number(target.min):-Infinity,max=target.max!==''?Number(target.max):Infinity;
      target.value=String(Math.max(min,Math.min(max,n)));
    } else if(target.tagName==='SELECT'){
      const wanted=String(value);if(![...target.options].some(option=>option.value===wanted))return false;target.value=wanted;
    } else target.value=String(value);
    if(dispatchInput)target.dispatchEvent(new Event('input',{bubbles:true}));
    if(commit || target.tagName==='SELECT' || type==='checkbox')target.dispatchEvent(new Event('change',{bubbles:true}));
    return true;
  }
  function cameraFeatureDeck() {
    const groups=makeNumericGroups(CAMERA_CONTROLS);
    const deck=createFeatureDeck({
      id:'pfV68CameraDeck',title:'NEO PRO CAMERA · 220+ クイック設定',subtitle:'露出・画質・色・フォーカス・撮影速度の既存設定を素早く切り替えます。',groups,
      apply:(id,value)=>cameraSetControl(id,value),
      onCount:(id,value)=>{const target=$(id);if(target)target.dataset.pfLastQuickValue=String(value);}
    });
    if(deck.count<200)console.warn('[PF v68] camera quick feature deck has fewer than 200 entries',deck.count);
    window.PF_MODERN_V68={...(window.PF_MODERN_V68||{}),cameraFeatureCount:deck.count,openCameraFeatures:deck.open};
    return deck;
  }
  function cameraSettings() {
    const pane=$('tab-general');if(!pane||$('pfV68CameraPrefs'))return;
    const section=document.createElement('section');section.id='pfV68CameraPrefs';section.className='panel pf-v68-camera-prefs';
    section.innerHTML=`<div class="paneltitle">CAMERA UI · 専用表示設定</div><div class="panelbody">
      <label class="pf-v68-pref-row"><span>カメラ画面レイアウト</span><select id="pfV68CameraLayout"><option value="compact">コンパクト</option><option value="cinema">シネマ表示</option></select></label>
      <label class="pf-v68-pref-row"><span>ライブビューのクイック操作</span><input id="pfV68CameraOverlay" type="checkbox" checked></label>
      <label class="pf-v68-pref-row"><span>上部の露出・ズーム操作列</span><input id="pfV68CameraQuickTray" type="checkbox" checked></label>
      <label class="pf-v68-pref-row"><span>プレビュー比率</span><select id="pfV68CameraAspect"><option value="auto">自動</option><option value="16/9">16:9</option><option value="4/3">4:3</option><option value="9/16">9:16</option></select></label>
      <button type="button" class="tiny" id="pfV68CameraResetLayout">カメラ画面だけ初期化</button>
      <p class="pf-v68-pref-note">撮影・動画・連写・AF・画像処理など既存機能は残したまま、ライブビュー上の操作位置だけを整理します。</p>
    </div>`;
    pane.append(section);
    let prefs={layout:'compact',overlay:true,quickTray:true,aspect:'auto'};
    try{prefs={...prefs,...JSON.parse(localStorage.getItem('neoProCameraUIv68')||'{}')};}catch(_){}
    const apply=()=>{
      document.body.dataset.pfCameraLayout=prefs.layout==='cinema'?'cinema':'compact';
      $('pfV68CameraOverlay').checked=prefs.overlay!==false;$('pfV68CameraQuickTray').checked=prefs.quickTray!==false;
      $('pfV68CameraLayout').value=document.body.dataset.pfCameraLayout;$('pfV68CameraAspect').value=prefs.aspect||'auto';
      $('pfCameraOverlayControls')?.classList.toggle('pf-v68-overlay-disabled',prefs.overlay===false);
      $('pfCamQuickTray')?.classList.toggle('pf-v68-tray-disabled',prefs.quickTray===false);
      const stage=$('stage');if(stage)stage.dataset.pfAspect=prefs.aspect||'auto';
    };
    const save=()=>{prefs={layout:$('pfV68CameraLayout').value,overlay:$('pfV68CameraOverlay').checked,quickTray:$('pfV68CameraQuickTray').checked,aspect:$('pfV68CameraAspect').value};try{localStorage.setItem('neoProCameraUIv68',JSON.stringify(prefs));}catch(_){}apply();};
    ['pfV68CameraLayout','pfV68CameraOverlay','pfV68CameraQuickTray','pfV68CameraAspect'].forEach(id=>$(id).addEventListener('change',save));
    $('pfV68CameraResetLayout').addEventListener('click',()=>{prefs={layout:'compact',overlay:true,quickTray:true,aspect:'auto'};try{localStorage.removeItem('neoProCameraUIv68');}catch(_){}apply();});
    apply();
  }
  function cameraOverlay(deck) {
    const stage=$('stage'),originalShutter=$('shutterBtn');if(!stage||!originalShutter||$('pfCameraOverlayControls'))return;
    const overlay=document.createElement('div');overlay.id='pfCameraOverlayControls';overlay.className='pf-v68-camera-overlay';overlay.innerHTML=`
      <div class="pf-v68-camera-toprow" aria-label="撮影中によく使う操作">
        <span class="pf-v68-live-status"><i></i><b id="pfV68LiveMode">PHOTO</b><small id="pfV68LiveFps">LIVE VIEW</small></span>
        <button type="button" data-proxy="flipBtn" title="前後カメラ切替">↔</button>
        <button type="button" data-proxy="gridBtn" title="グリッド">▦</button>
        <button type="button" data-proxy="crossBtn" title="中心線">＋</button>
        <button type="button" data-proxy="timerBtn" title="セルフタイマー">◷</button>
        <button type="button" data-proxy="torchBtn" title="ライト">⚡</button>
        <button type="button" data-proxy="openReviewBtn" title="撮影済みを確認">▣</button>
        <button type="button" id="pfV68CameraFeatureButton" title="220以上のクイック設定">⌘</button>
      </div>
      <div class="pf-v68-camera-bottomrow">
        <div class="pf-v68-camera-modes" aria-label="撮影モード">
          <button type="button" data-v68-mode="single" class="active">PHOTO</button><button type="button" data-v68-mode="burst">BURST</button><button type="button" data-v68-mode="interval">INTERVAL</button><button type="button" data-v68-mode="video">VIDEO</button>
        </div>
        <div class="pf-v68-big-shutter-wrap"><button type="button" id="pfV68BigShutter" aria-label="撮影"><span></span></button><small id="pfV68ShutterLabel">撮影</small></div>
        <div class="pf-v68-camera-right-actions"><button type="button" id="pfV68QuickToggle">調整</button><button type="button" data-proxy="fullscreenBtn">⛶</button></div>
      </div>
      <div id="pfCamQuickTray" class="pf-v68-quick-tray">
        <label><span>ZOOM</span><input type="range" id="pfV68QuickZoom" min="1" max="5" step="0.1" value="1"><output>1.0×</output></label>
        <label><span>EV</span><input type="range" id="pfV68QuickEV" min="-3" max="3" step="0.1" value="0"><output>0.0</output></label>
        <label><span>ISO</span><select id="pfV68QuickISO"></select></label>
        <label><span>WB</span><select id="pfV68QuickWB"></select></label>
      </div>`;
    stage.append(overlay);
    const proxy=(id)=>$(id)?.click();
    overlay.addEventListener('click',event=>{
      const button=event.target.closest('button');if(!button)return;
      const target=button.dataset.proxy;if(target){proxy(target);return;}
      if(button.dataset.v68Mode){document.querySelector(`[data-mode="${button.dataset.v68Mode}"]`)?.click();return;}
      if(button.id==='pfV68BigShutter')originalShutter.click();
      if(button.id==='pfV68QuickToggle')$('pfCamQuickTray').classList.toggle('is-open');
      if(button.id==='pfV68CameraFeatureButton')deck.open();
    });
    function bindRange(sourceId,proxyId,defaultMin,defaultMax,step,unit) {
      const source=$(sourceId),mirror=$(proxyId);if(!source||!mirror)return;
      mirror.min=source.min||String(defaultMin);mirror.max=source.max||String(defaultMax);mirror.step=source.step||String(step);mirror.value=source.value||'0';
      const output=mirror.parentElement.querySelector('output');
      const paint=()=>{output.textContent=formatValue(mirror.value,mirror.step)+unit;};
      mirror.addEventListener('input',()=>{cameraSetControl(sourceId,mirror.value,{commit:false});paint();});
      mirror.addEventListener('change',()=>cameraSetControl(sourceId,mirror.value,{commit:true,dispatchInput:false}));
      source.addEventListener('input',()=>{if(mirror.value!==source.value)mirror.value=source.value;paint();});
      source.addEventListener('change',()=>{mirror.value=source.value;paint();});paint();
    }
    bindRange('zoomRange','pfV68QuickZoom',1,5,.1,'×');
    bindRange('proEV','pfV68QuickEV',-3,3,.1,' EV');
    const bindSelect=(sourceId,mirrorId)=>{const source=$(sourceId),mirror=$(mirrorId);if(!source||!mirror)return;mirror.innerHTML='';[...source.options].forEach(option=>{const copy=document.createElement('option');copy.value=option.value;copy.textContent=option.textContent;mirror.append(copy)});mirror.value=source.value;mirror.addEventListener('change',()=>cameraSetControl(sourceId,mirror.value));source.addEventListener('change',()=>{mirror.value=source.value;});};
    bindSelect('isoSelect','pfV68QuickISO');bindSelect('whiteBalanceSelect','pfV68QuickWB');
    function refreshModeState(){const active=document.querySelector('[data-mode].active')?.dataset.mode||'single';overlay.querySelectorAll('[data-v68-mode]').forEach(button=>button.classList.toggle('active',button.dataset.v68Mode===active));$('pfV68LiveMode').textContent=active==='single'?'PHOTO':active.toUpperCase();$('pfV68ShutterLabel').textContent=active==='single'?'撮影':active==='video'?'録画開始':'開始 / 停止';$('pfV68BigShutter').classList.toggle('pf-v68-video-shutter',active==='video');}
    const modeObserver=new MutationObserver(refreshModeState);
    document.querySelectorAll('[data-mode]').forEach(button=>modeObserver.observe(button,{attributes:true,attributeFilter:['class']}));
    const statusObserver=new MutationObserver(()=>{
      const placeholder=$('placeholder');stage.classList.toggle('pf-v68-camera-live',!!placeholder?.classList.contains('hidden'));
      const rec=$('recIndicator')?.classList.contains('show');$('pfV68LiveFps').textContent=rec?'RECORDING':'LIVE VIEW';
      $('pfV68BigShutter').classList.toggle('is-recording',!!rec);if(rec)$('pfV68ShutterLabel').textContent='停止';else refreshModeState();
    });
    if($('placeholder'))statusObserver.observe($('placeholder'),{attributes:true,attributeFilter:['class']});
    if($('recIndicator'))statusObserver.observe($('recIndicator'),{attributes:true,attributeFilter:['class']});
    // Initialize viewfinder status without waiting for the next camera event.
    stage.classList.toggle('pf-v68-camera-live',!!$('placeholder')?.classList.contains('hidden'));
    refreshModeState();
    window.PF_MODERN_V68={...(window.PF_MODERN_V68||{}),cameraOverlay:overlay,refreshCameraOverlay:refreshModeState};
  }
  function bootCamera() {
    const deck=cameraFeatureDeck();cameraOverlay(deck);cameraSettings();
    // The camera's local palette selector remains a legacy control, but the global
    // preference has authority. Re-apply after the original camera bootstrap.
    const sync=()=>{
      const global=window.PF_GLOBAL_SETTINGS?.get?.();if(!global?.theme)return;
      const select=$('themeSelect');if(select&&[...select.options].some(option=>option.value===global.theme)&&select.value!==global.theme){select.value=global.theme;}
      document.documentElement.dataset.pfTheme=global.theme;
    };
    sync();window.addEventListener('pf:global-settings-changed',sync);window.addEventListener('storage',event=>{if(event.key==='pf-app-settings-v1')sync();});
    if($('tab-features')){
      const summary=document.createElement('p');summary.className='pf-v68-feature-summary';summary.textContent=`v68追加クイック操作：${deck.count}項目。設定を押すと既存の撮影コントロールへ反映します。`;
      $('tab-features').append(summary);
    }
    document.documentElement.classList.add('pf-v68-camera-modern');
  }
  function runV68Audit() {
    const errors=[];
    if(!document.querySelector('link[href*="modern-workflow-v68.css"],link[href*="studio.bundle.css"],link[href*="camera.bundle.css"]'))errors.push('共通テーマCSSが読み込まれていません');
    if(!window.PF_GLOBAL_SETTINGS?.get)errors.push('共通設定APIが未起動です');
    if(document.documentElement.dataset.pfGlobalPage!==page)errors.push('ページ識別子と共通設定が一致しません');
    let featureCount=0;
    if(page==='editor'){
      featureCount=Number(window.PF_MODERN_V68?.editorFeatureCount)||0;
      if(!window.PF_STUDIO_API||typeof window.PF_STUDIO_API.setControl!=='function')errors.push('描画設定API setControl が未起動です');
      if(featureCount<200)errors.push(`エディターのクイック機能が不足しています（${featureCount}/200）`);
      if(!$('autosaveStatus'))errors.push('自動保存ステータスが見つかりません');
      if(typeof window.PF_STUDIO_API?.getInfiniteCanvasState!=='function')errors.push('無限キャンバスAPIが未登録です');
    }
    if(page==='camera'){
      featureCount=Number(window.PF_MODERN_V68?.cameraFeatureCount)||0;
      if(!$('pfCameraOverlayControls')||!$('pfV68BigShutter'))errors.push('ビューファインダー操作UIが未生成です');
      if(featureCount<200)errors.push(`カメラのクイック設定が不足しています（${featureCount}/200）`);
      if(!$('pfV68CameraPrefs'))errors.push('カメラ専用表示設定が未生成です');
    }
    if(!$('pfGlobalDock'))errors.push('共通設定パネルが未生成です');
    return {version:'68.0.0',page,featureCount,ok:errors.length===0,errors};
  }
  function boot() {
    if (window.PF_MODERN_V68?.booted) return;
    if(page==='editor') editorDeck();
    else if(page==='camera') bootCamera();
    if(!document.querySelector('.pf-v68-copyright,.pf-copyright-mark,.pf-camera-copyright')){
      const copy=document.createElement('div');copy.className='pf-v68-copyright';copy.textContent='© HTsatoweb';document.body.append(copy);
    }
    window.PF_MODERN_V68={...(window.PF_MODERN_V68||{}),booted:true,version:'68.0.0',page,audit:runV68Audit};
    window.dispatchEvent(new CustomEvent('pf:modern-workflow-ready',{detail:{page,version:'68.0.0'}}));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

;
/* === PF-END-SOURCE === */

/* === PF-SOURCE: camera-workflows-v72.js === */
;
/* NEO PRO CAMERA v72 — 500 actionable scene recipes (25 groups x 20 looks). */
(() => {
  'use strict';
  if(window.PF_CAMERA_WORKFLOWS_V72)return;
  const categories=['ポートレート','風景','ストリート','夜景','建築','マクロ','料理','商品撮影','野生動物','スポーツ','旅行','花','海・水辺','山','雨','雪','夕景','星空','ライブ','自動車','ドキュメント','シネマ動画','スローモーション','タイムラプス','モノクロ'];
  const looks=['ナチュラル','ソフト','クリア','シネマ','ウォーム','クール','ハイキー','ローキー','ビビッド','低彩度','低コントラスト','高コントラスト','ディテール','低ノイズ','サンセット','ブルーシャドウ','マット','ドラマチック','フラット','クラシック'];
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const recipes=[];
  categories.forEach((category,c)=>looks.forEach((look,v)=>{
    const q=(a,b,m)=>((c*a+v*b+c*v*3)%m);
    recipes.push({id:`S${String(c*20+v+1).padStart(3,'0')}`,category,look,values:{
      proEV:Number((-2.4+q(7,3,17)*.3).toFixed(1)),whiteBalanceKelvin:2200+q(17,23,79)*100,
      brightness:80+q(3,7,41),contrast:78+q(5,9,53),saturation:35+q(11,13,141),sharpness:4+q(7,17,97),
      highlightTone:-60+q(9,21,121),shadowTone:-60+q(13,17,121),clarityTone:-50+q(19,11,101),
      hueTone:-90+q(23,29,181),grainTone:q(5,3,36),vignetteTone:q(7,13,66),hazeTone:q(17,19,76),
      skinSoftTone:q(13,9,51),blackLevelTone:-40+q(21,7,81),wbShiftAB:-30+q(3,11,61),wbShiftGM:-30+q(5,17,61)
    }});
  }));
  const controls=['proEV','whiteBalanceKelvin','brightness','contrast','saturation','sharpness','highlightTone','shadowTone','clarityTone','hueTone','grainTone','vignetteTone','hazeTone','skinSoftTone','blackLevelTone','wbShiftAB','wbShiftGM'];
  let panel=null,search=null,filter=null,list=null;
  function build(){
    if(panel)return;
    panel=document.createElement('div');panel.className='pf-v72-recipe-backdrop';panel.id='pfV72RecipeLibrary';panel.hidden=true;
    panel.innerHTML=`<section class="pf-v72-recipe-dialog" role="dialog" aria-modal="true" aria-labelledby="pfV72RecipeTitle"><header class="pf-v72-recipe-head"><div><small>NEO PRO CAMERA · SHOOTING RECIPES</small><h2 id="pfV72RecipeTitle">撮影シーン・ルック 500</h2><p>選ぶと露出・色・ディテール設定をまとめて適用します。</p></div><button type="button" data-recipe-close aria-label="閉じる">×</button></header><div class="pf-v72-recipe-tools"><input type="search" id="pfV72RecipeSearch" placeholder="シーン名・ルック名で検索"><select id="pfV72RecipeCategory"><option value="">すべてのシーン</option>${categories.map(x=>`<option>${x}</option>`).join('')}</select><output id="pfV72RecipeCount">500 / 500</output></div><div class="pf-v72-recipe-list" id="pfV72RecipeList"></div><footer><span>適用先は本アプリの既存設定です。レンズ・センサーの物理特性は変更しません。</span><button type="button" data-recipe-close>閉じる</button></footer></section>`;
    document.body.append(panel);search=panel.querySelector('#pfV72RecipeSearch');filter=panel.querySelector('#pfV72RecipeCategory');list=panel.querySelector('#pfV72RecipeList');
    const frag=document.createDocumentFragment();recipes.forEach(recipe=>{const button=document.createElement('button');button.type='button';button.className='pf-v72-recipe-card';button.dataset.category=recipe.category;button.dataset.search=(recipe.id+' '+recipe.category+' '+recipe.look).toLocaleLowerCase();button.innerHTML=`<span class="pf-v72-recipe-code">${recipe.id}</span><b>${recipe.category}</b><small>${recipe.look}</small>`;button.addEventListener('click',()=>apply(recipe,button));frag.append(button);});list.append(frag);
    const close=()=>{panel.hidden=true;};panel.addEventListener('click',e=>{if(e.target===panel||e.target.closest('[data-recipe-close]'))close();});search.addEventListener('input',filterList);filter.addEventListener('change',filterList);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close();});
  }
  function filterList(){const q=search.value.trim().toLocaleLowerCase(),cat=filter.value;let shown=0;list.querySelectorAll('.pf-v72-recipe-card').forEach(button=>{const visible=(!q||button.dataset.search.includes(q))&&(!cat||button.dataset.category===cat);button.hidden=!visible;if(visible)shown++;});panel.querySelector('#pfV72RecipeCount').textContent=`${shown} / 500`;
  }
  function apply(recipe,button){
    let applied=0;window.PF_CAMERA_BATCH_APPLY_V72=true;
    try{
      for(const id of controls){
        const el=document.getElementById(id);if(!el||el.disabled)continue;
        let value=recipe.values[id];if(!Number.isFinite(value))continue;
        const min=el.min===''?-Infinity:Number(el.min),max=el.max===''?Infinity:Number(el.max),step=Number(el.step)||1;
        value=clamp(value,min,max);if(Number.isFinite(min))value=min+Math.round((value-min)/step)*step;
        el.value=String(clamp(value,min,max));el.dispatchEvent(new Event('input',{bubbles:true}));
        if(['proEV','whiteBalanceSelect','whiteBalanceKelvin'].includes(id))el.dispatchEvent(new Event('change',{bubbles:true}));
        applied++;
      }
    }finally{window.PF_CAMERA_BATCH_APPLY_V72=false;}
    if(typeof window.updatePreviewFilter==='function')window.updatePreviewFilter();
    if(typeof window.savePrefs==='function')window.savePrefs();
    panel.querySelectorAll('.pf-v72-recipe-card.applied').forEach(x=>x.classList.remove('applied'));button.classList.add('applied');
    panel.querySelector('#pfV72RecipeTitle').textContent=`${recipe.category} · ${recipe.look} を適用`;
    const note=document.createElement('span');note.className='pf-v72-recipe-applied';note.textContent=`${applied}個の設定を更新しました`;note.setAttribute('role','status');
    const old=panel.querySelector('.pf-v72-recipe-applied');old?.remove();panel.querySelector('.pf-v72-recipe-head').append(note);
  }
  function open(){build();panel.hidden=false;search.value='';filter.value='';filterList();search.focus({preventScroll:true});}
  function close(){if(panel)panel.hidden=true;}
  window.PF_CAMERA_WORKFLOWS_V72=Object.freeze({version:'72.0.0',count:recipes.length,categories:categories.slice(),recipes,open,close,apply:(id)=>{const r=recipes.find(x=>x.id===id);if(!r)return false;build();const button=[...list.querySelectorAll('.pf-v72-recipe-card')].find(x=>x.dataset.search.startsWith(id.toLowerCase()));if(button)apply(r,button);return true;}});
})();

;
/* === PF-END-SOURCE === */

/* === PF-SOURCE: interop-precision-v72.js === */
;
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
    return { version: '72.0.0', page, hasGlobalSettings, theme, settingsSearch: !!$('pfV92SettingsSearch'), duplicateScripts, missingLocalScripts, ok: hasGlobalSettings && duplicateScripts.length === 0 && missingLocalScripts.length === 0 };
  }

  function installCamera() {
    const stage = $('stage'), overlay = $('pfCameraOverlayControls'), app = document.querySelector('main.app'), maincol = app?.querySelector(':scope > .maincol'), aside = app?.querySelector(':scope > aside');
    if (!stage || !overlay || !maincol || !aside || $('pfV69CameraDrawer')) return;
    document.body.classList.add('pf-v74-camera-shell');

    const drawer = document.createElement('div');
    drawer.id = 'pfV69CameraDrawer'; drawer.className = 'pf-v69-camera-drawer'; drawer.hidden = true;
    drawer.innerHTML = `<button type="button" class="pf-v69-drawer-scrim" data-pf-v69-drawer-close aria-label="設定を閉じる"></button><section class="pf-v69-drawer-sheet" role="dialog" aria-modal="true" aria-labelledby="pfV69DrawerTitle"><header class="pf-v69-drawer-head"><div><small>NEO PRO CAMERA · CONTROL CENTRE</small><strong id="pfV69DrawerTitle">撮影設定・ライブラリ</strong></div><button type="button" class="pf-v69-drawer-close" data-pf-v69-drawer-close aria-label="閉じる">×</button><div class="pf-v92-settings-search-wrap"><input type="search" id="pfV92SettingsSearch" class="pf-v92-settings-search" placeholder="設定を検索（例：テーマ・FPS・保存・ISO）" aria-label="カメラ設定を検索" autocomplete="off"><div id="pfV92SettingsSearchResults" class="pf-v92-settings-search-results" role="listbox" hidden></div></div></header><div class="pf-v69-drawer-scroll" id="pfV69DrawerScroll"></div></section>`;
    document.body.append(drawer);
    const scroll = $('pfV69DrawerScroll');
    // Search the actual existing setting controls and navigate to their owning tab.
    // This is navigation only: no control is cloned, hidden, or given duplicate listeners.
    const settingsSearch = $('pfV92SettingsSearch'), settingsResults = $('pfV92SettingsSearchResults');
    function searchLabel(node) {
      if (node.matches('.paneltitle')) return (node.innerText || node.textContent || '').trim();
      if (node.matches('.workflow-box h4,.feature-group h4,.studio-box h4')) return (node.innerText || node.textContent || '').trim();
      const label = node.querySelector?.('label');
      const text = (label?.innerText || label?.textContent || node.innerText || node.textContent || '').replace(/\s+/g,' ').trim();
      return text.slice(0,120);
    }
    function searchTarget(node) {
      const pane = node.closest?.('.tabpane');
      if (pane) {
        const panel = pane.closest('.panel,.workflow-panel,.studio-box');
        const suffix = pane.id.replace(/^(?:tab-|[A-Za-z]+Tab-)/,'');
        const buttons = [...(panel?.querySelectorAll?.('.subtabs button,[data-tab],[data-display-tab],[data-video-tab],[data-network-tab],[data-media-tab],[data-flash-tab]') || [])];
        const tab = buttons.find(button => Object.values(button.dataset || {}).includes(suffix));
        tab?.click();
      }
      const target = node.matches?.('.field,.checkrow') ? (node.querySelector('input,select,textarea,button') || node) : (node.querySelector?.('input,select,textarea,button') || node);
      target.scrollIntoView?.({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
      if (target.matches?.('input,select,textarea,button')) target.focus?.({preventScroll:true});
    }
    function renderSettingsSearch() {
      if (!settingsSearch || !settingsResults) return;
      const query = settingsSearch.value.trim().toLocaleLowerCase('ja');
      settingsResults.replaceChildren();
      if (!query) { settingsResults.hidden = true; return; }
      const selectors = '.paneltitle,.field,.checkrow,.workflow-box h4,.feature-group h4,.studio-box h4';
      const entries = [...scroll.querySelectorAll(selectors)].map(node=>({node,label:searchLabel(node)})).filter(item=>item.label && item.label.toLocaleLowerCase('ja').includes(query)).slice(0,10);
      if (!entries.length) {
        const empty = document.createElement('div'); empty.className='pf-v92-settings-search-empty'; empty.textContent='一致する設定はありません。別の言葉で検索してください。'; settingsResults.append(empty);
      } else entries.forEach(({node,label})=>{
        const button=document.createElement('button');button.type='button';button.setAttribute('role','option');button.textContent=label;
        button.addEventListener('click',()=>{searchTarget(node);settingsResults.hidden=true;settingsSearch.value=label;});settingsResults.append(button);
      });
      settingsResults.hidden=false;
    }
    settingsSearch?.addEventListener('input',renderSettingsSearch);
    settingsSearch?.addEventListener('keydown',event=>{if(event.key==='Escape'){settingsResults.hidden=true;settingsSearch.blur();}else if(event.key==='Enter'){const first=settingsResults.querySelector('button');first?.click();event.preventDefault();}});
    document.addEventListener('pointerdown',event=>{if(!event.target.closest?.('.pf-v92-settings-search-wrap')&&settingsResults)settingsResults.hidden=true;});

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
    window.PF_CAMERA_SETTINGS_DRAWER = Object.freeze({ open: openDrawer, close: closeDrawer, toggle: () => drawer.hidden ? openDrawer() : closeDrawer(), isOpen: () => !drawer.hidden });
    window.addEventListener('pf:camera-open-settings', openDrawer);
    if (window.PF_CAMERA_SETTINGS_OPEN_PENDING) { window.PF_CAMERA_SETTINGS_OPEN_PENDING = false; requestAnimationFrame(openDrawer); }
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

;
/* === PF-END-SOURCE === */

/* === PF-SOURCE: reliability-v85.js === */
;
/* PIXEL FORGE STUDIO v85 — safe origin guidance and save-before-route navigation. */
(() => {
  'use strict';
  if (window.PF_RELIABILITY_V85) return;
  const page = document.documentElement.dataset.pfGlobalPage || (location.pathname.endsWith('editor.html') ? 'editor' : 'home');
  function showFileProtocolNotice() {
    if (location.protocol !== 'file:' || document.getElementById('pf85OriginNotice')) return;
    const mount = () => {
      if (!document.body || document.getElementById('pf85OriginNotice')) return;
      const node = document.createElement('aside');
      node.id = 'pf85OriginNotice';
      node.setAttribute('role','status');
      node.innerHTML = '<strong>保存を安定させるための起動方法</strong><span>HTMLを直接開く file:// では、写真・作品DBの共有がブラウザーによって制限されます。フォルダー内の <code>run_local_server.bat</code> を起動し、表示された localhost URL からホーム・カメラ・エディターを開いてください。</span><button type="button" aria-label="閉じる">×</button>';
      node.querySelector('button').addEventListener('click',()=>node.remove());
      document.body.append(node);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
  }
  function installEditorNavigationSave() {
    if (page !== 'editor') return;
    document.addEventListener('click', event => {
      const link = event.target?.closest?.('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      let target; try { target = new URL(link.href, location.href); } catch (_) { return; }
      if (target.origin !== location.origin || target.href === location.href || target.hash && target.pathname === location.pathname) return;
      if (!/\.html?$/i.test(target.pathname) && !target.pathname.endsWith('/')) return;
      const api = window.PF_STUDIO_API;
      if (!api?.saveNow) return;
      event.preventDefault();
      if (link.dataset.pf85Saving === '1') return;
      link.dataset.pf85Saving = '1';
      const oldText = link.getAttribute('aria-label');
      link.setAttribute('aria-label','作品を保存して移動しています');
      Promise.resolve().then(() => api.saveNow()).then(() => {
        location.assign(target.href);
      }).catch(error => {
        console.error('[PF v85] save-before-navigation failed',error);
        link.dataset.pf85Saving = '0';
        if (oldText == null) link.removeAttribute('aria-label'); else link.setAttribute('aria-label',oldText);
        window.PF_STUDIO_API?.toast?.('保存に失敗しました。移動する前に保存状態を確認してください。');
      });
    }, true);
  }
  showFileProtocolNotice();
  installEditorNavigationSave();
  window.PF_RELIABILITY_V85 = Object.freeze({version:'85.0.0',page,protocol:location.protocol,saveBeforeRoute:page==='editor'});
})();

;
/* === PF-END-SOURCE === */

/* === PF-SOURCE: camera-recipes-v73.js === */
;
/* NEO PRO CAMERA v73 — 500 additional capture looks, bound to real capture controls. */
(() => {
  'use strict';
  if (document.documentElement.dataset.pfGlobalPage !== 'camera' || window.PF_CAMERA_RECIPES_V73) return;
  const $ = id => document.getElementById(id);
  const scenes = [
    ['ポートレート・自然光',0.3,5600,98,96,92,12,-8,8,0,0,8,0,6,0,2,-1],
    ['ポートレート・逆光',0.7,6100,108,104,102,18,16,12,2,0,4,12,9,-2,4,2],
    ['ポートレート・スタジオ',0,5200,102,108,96,16,-5,14,0,0,5,4,12,0,0,0],
    ['ポートレート・肌色重視',0.2,5400,100,94,88,8,-8,4,0,0,2,0,18,0,3,1],
    ['風景・青空',0.2,5600,104,112,118,26,-12,22,-2,0,14,2,0,-2,0,1],
    ['風景・新緑',0.1,5700,104,106,126,18,-10,20,-4,0,8,0,0,-1,0,2],
    ['風景・夕景',0.5,4800,108,108,112,28,-4,20,8,0,20,8,0,-3,5,-2],
    ['建築・直線',0,5200,100,112,100,22,-10,24,0,0,2,0,0,-2,0,0],
    ['商品・ニュートラル',0,5500,100,104,96,14,-10,18,0,0,0,0,0,0,0,0],
    ['商品・高精細',0,5400,102,118,102,32,-14,30,0,0,0,0,0,-2,0,0],
    ['料理・暖色',0.3,4300,108,104,112,14,-5,12,-4,0,7,0,5,1,2,-1],
    ['料理・自然色',0.1,5000,102,98,104,16,-8,12,0,0,4,0,2,0,0,0],
    ['夜景・街明かり',-0.3,3900,96,120,108,24,-14,22,4,2,12,5,0,-4,4,0],
    ['夜景・ネオン',-0.5,4200,102,124,128,30,-14,28,-8,4,15,8,0,-5,-5,5],
    ['星空・暗部保持',0,3900,92,112,108,12,16,16,0,2,0,0,0,-6,4,2],
    ['室内・電球',0.2,3200,103,100,96,12,-8,10,2,0,3,0,5,0,0,0],
    ['室内・蛍光灯',0.1,4300,100,102,98,12,-8,10,-2,0,2,0,4,0,1,1],
    ['スポーツ・屋外',0.3,5600,106,116,108,30,-15,28,0,0,6,0,0,-2,0,0],
    ['動物・自然',0.3,5400,106,108,112,22,-10,18,-2,0,8,0,4,-1,0,0],
    ['マクロ・植物',0.2,5500,102,110,114,24,-12,24,-3,0,6,0,0,-1,1,0],
    ['モノクロ・硬調',0,5400,102,130,0,38,-18,20,0,0,0,0,0,-4,0,0],
    ['フィルム・淡色',0.2,5600,106,88,92,8,12,-8,0,10,0,3,4,4,1,-2],
    ['シネマ・フラット',0,5000,102,86,96,8,8,8,0,0,0,0,0,-2,0,0],
    ['ドキュメンタリー',0.1,5200,102,108,100,18,-8,16,0,0,0,0,0,0,0,0],
    ['スナップ・高速',0.2,5500,106,110,108,22,-12,20,0,0,4,0,0,-1,0,0]
  ];
  const looks = [
    ['標準',0,0,0,0,0,0,0],['ソフト',-0.1,-8,-7,-4,2,0,2],['クリア',0.1,10,5,10,-1,0,0],['高コントラスト',0,18,-4,16,-2,0,-1],['低コントラスト',0,-15,2,-8,3,0,2],
    ['暖色',0,0,4,0,0,250,2],['寒色',0,0,-3,0,0,-250,-2],['鮮やか',0,5,18,5,0,0,0],['低彩度',0,0,-22,0,0,0,0],['マット',0,-12,-8,-6,4,0,3],
    ['細部強調',0,12,0,20,-2,0,0],['ハイライト保護',0,-4,0,0,0,0,1],['シャドウ回復',0,0,0,0,0,0,0],['粒子感',0,4,-2,2,12,0,0],['周辺減光',0,3,0,0,0,0,0],
    ['淡いフィルム',0,-10,-8,-5,7,100,3],['クラシック',0,8,-10,7,5,150,2],['ビビッド',0,12,22,10,-2,-80,-1],['ナチュラル',0,-3,-2,1,0,0,0],['シネマ',0,-6,-4,8,2,20,2]
  ];
  const fields = ['proEV','whiteBalanceKelvin','brightness','contrast','saturation','sharpness','highlightTone','shadowTone','clarityTone','hueTone','grainTone','vignetteTone','hazeTone','skinSoftTone','blackLevelTone','wbShiftAB','wbShiftGM'];
  const ranges = Object.fromEntries(fields.map(id => { const el=$(id); return [id, el ? {min:Number(el.min||0),max:Number(el.max||100),step:Number(el.step||1)} : null]; }));
  const recipes=[];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  for(let s=0;s<scenes.length;s++) for(let l=0;l<looks.length;l++){
    const scene=scenes[s],look=looks[l],base=scene.slice(1),delta=look.slice(1);
    const values={};
    fields.forEach((id,i)=>{
      let n=base[i];
      if(id==='proEV') n+=delta[0];
      else if(id==='contrast') n+=delta[1];
      else if(id==='saturation') n+=delta[2];
      else if(id==='sharpness') n+=delta[3];
      else if(id==='grainTone') n+=delta[4];
      else if(id==='hueTone') n+=delta[5];
      else if(id==='vignetteTone') n+=delta[6];
      const r=ranges[id]; if(r){n=clamp(n,r.min,r.max);n=r.min+Math.round((n-r.min)/Math.max(.0001,r.step))*r.step;}
      values[id]=Number(n.toFixed(2));
    });
    recipes.push({id:`C${String(s*20+l+1).padStart(3,'0')}`,scene:scene[0],look:look[0],style:s===20?'mono':s===22?'flat':s===21?'neutral':s===13?'vivid':'standard',wb:s===15?'tungsten':s===16?'fluorescent':'custom',values});
  }
  let shell,list,search,filter,count;
  function build(){
    if(shell)return;
    shell=document.createElement('div');shell.id='pfV73CameraRecipeBackdrop';shell.className='pf-v73-recipe-backdrop';shell.hidden=true;
    shell.innerHTML=`<section class="pf-v73-recipe-dialog" role="dialog" aria-modal="true" aria-labelledby="pfV73CameraRecipeTitle"><header><div><small>NEO PRO CAMERA · CAPTURE LOOKS</small><h2 id="pfV73CameraRecipeTitle">追加撮影レシピ 500</h2><p>露出・色温度・色調を既存の撮影設定へまとめて反映します。</p></div><button type="button" data-close aria-label="閉じる">×</button></header><div class="pf-v73-recipe-tools"><input id="pfV73CameraRecipeSearch" type="search" placeholder="シーン・ルック・IDで検索"><select id="pfV73CameraRecipeFilter"><option value="">すべてのシーン</option>${scenes.map(s=>`<option>${s[0]}</option>`).join('')}</select><output id="pfV73CameraRecipeCount">500 / 500</output></div><div class="pf-v73-recipe-list" id="pfV73CameraRecipeList"></div><footer><span>500件の撮影レシピ · 対応機器の制約は維持されます。</span><button type="button" data-close>閉じる</button></footer></section>`;
    document.body.append(shell);list=$('pfV73CameraRecipeList');search=$('pfV73CameraRecipeSearch');filter=$('pfV73CameraRecipeFilter');count=$('pfV73CameraRecipeCount');
    const frag=document.createDocumentFragment();
    for(const r of recipes){const b=document.createElement('button');b.type='button';b.className='pf-v73-recipe-card';b.dataset.scene=r.scene;b.dataset.search=`${r.id} ${r.scene} ${r.look}`.toLocaleLowerCase();const id=document.createElement('small');id.textContent=r.id;const name=document.createElement('b');name.textContent=r.scene;const desc=document.createElement('span');desc.textContent=r.look;b.append(id,name,desc);b.addEventListener('click',()=>apply(r,b));frag.append(b)}
    list.append(frag);const close=()=>{shell.hidden=true;document.body.classList.remove('pf-v73-recipe-open')};shell.addEventListener('click',e=>{if(e.target===shell||e.target.closest('[data-close]'))close()});search.addEventListener('input',runFilter);filter.addEventListener('change',runFilter);shell._close=close;
  }
  function runFilter(){const q=search.value.trim().toLocaleLowerCase(),s=filter.value;let shown=0;for(const b of list.children){const ok=(!q||b.dataset.search.includes(q))&&(!s||b.dataset.scene===s);b.hidden=!ok;if(ok)shown++}count.textContent=`${shown} / 500`}
  function apply(recipe,button){
    const runtime=window.PF_CAMERA_RUNTIME_V73;if(!runtime)return;
    window.PF_CAMERA_BATCH_APPLY_V72=true;window.PF_CAMERA_BATCH_PREVIEW_PENDING_V72=false;
    try{
      const style=$('colorStyleSelect');if(style)style.value=recipe.style;
      const wb=$('whiteBalanceSelect');if(wb)wb.value=recipe.wb;
      for(const [id,value] of Object.entries(recipe.values)){const el=$(id);if(!el)continue;el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}
      if(style){style.dispatchEvent(new Event('change',{bubbles:true}));}
      if(wb){wb.dispatchEvent(new Event('change',{bubbles:true}));}
    }finally{window.PF_CAMERA_BATCH_APPLY_V72=false;}
    runtime.flushPreviewFilter();runtime.savePrefs();runtime.refreshGallery?.();
    const previous=shell.querySelector('.pf-v73-recipe-applied');previous?.remove();const note=document.createElement('span');note.className='pf-v73-recipe-applied';note.textContent=`${recipe.id} · ${recipe.scene} / ${recipe.look} を適用`;shell.querySelector('header').append(note);
    button.classList.add('applied');
  }
  function open(){build();shell.hidden=false;document.body.classList.add('pf-v73-recipe-open');search.value='';filter.value='';runFilter();search.focus({preventScroll:true})}
  function close(){shell?._close?.()}
  function boot(){
    const overlay=$('pfCameraOverlayControls');if(!overlay||!window.PF_CAMERA_RUNTIME_V73)return false;
    const top=overlay.querySelector('.pf-v68-camera-toprow');if(!top)return false;
    if(!$('pfV73CameraRecipesButton')){const b=document.createElement('button');b.type='button';b.id='pfV73CameraRecipesButton';b.textContent='LOOKS 500';b.title='追加撮影レシピ500';b.addEventListener('click',open);const gear=top.querySelector('#pfV68CameraFeatureButton');gear?gear.after(b):top.append(b)}
    const tune=overlay.querySelector('.pf-v69-tune-launcher');const old=tune?.querySelector('[data-pf-v72-recipes]');if(old)old.addEventListener('click',open);
    return true;
  }
  const retry=()=>{if(boot())return;let n=0;const step=()=>{if(boot()||++n>90)return;requestAnimationFrame(step)};requestAnimationFrame(step)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',retry,{once:true});else retry();
  window.PF_CAMERA_RECIPES_V73=Object.freeze({count:recipes.length,recipes,open,close,apply:id=>{const r=recipes.find(x=>x.id===id);if(!r)return false;open();const b=[...list.children].find(x=>x.dataset.search.startsWith(id.toLowerCase()));if(b)apply(r,b);return true}});
})();

;
/* === PF-END-SOURCE === */

/* === PF-SOURCE: camera-reliability-v79.js === */
;
/* PIXEL FORGE v79 — reliably persist every camera setting control. */
(() => {
  'use strict';
  if (window.PF_CAMERA_RELIABILITY_V79) return;
  const isSettingControl = target => {
    if (!(target instanceof Element)) return false;
    if (!target.matches('input:not([type="file"]):not([type="search"]),select,textarea')) return false;
    if (target.disabled || target.hasAttribute('data-no-persist')) return false;
    return !!target.closest('main.app');
  };
  const api = () => window.PF_CAMERA_PREFS_V75 || null;
  function saveSoon(event) {
    if (window.PF_CAMERA_BATCH_APPLY_V72 || !isSettingControl(event.target)) return;
    try { api()?.save?.(); } catch (error) { console.warn('[PF v79] setting save scheduling failed', error); }
  }
  function saveNow(event) {
    if (window.PF_CAMERA_BATCH_APPLY_V72 || !isSettingControl(event.target)) return;
    try {
      const prefs = api();
      prefs?.save?.();
      const ok = prefs?.flush?.();
      if (ok === false) console.warn('[PF v79] setting save failed', window.PF_CAMERA_PREFS_STORAGE_ERROR_V75 || 'unknown');
    } catch (error) { console.warn('[PF v79] setting save failed', error); }
  }
  document.addEventListener('input', saveSoon, true);
  document.addEventListener('change', saveNow, true);
  window.addEventListener('pagehide', () => { try { api()?.flush?.(); } catch (_) {} }, { capture: true });
  window.PF_CAMERA_RELIABILITY_V79 = Object.freeze({
    version: '79.0.0',
    flushSettings: () => api()?.flush?.() ?? true,
    sameOriginStorage: () => ({ origin: location.origin, database: 'NEO_PRO_CAMERA_MEDIA', databaseVersion: 2 })
  });
})();

;
/* === PF-END-SOURCE === */

/* === PF-SOURCE: camera-settings-shortcut-v89.js === */
;
/* PIXEL FORGE STUDIO v89 — one clear entry point for the actual camera settings. */
(() => {
  'use strict';
  const button = document.getElementById('pfCameraSettingsQuick');
  if (!button || button.dataset.pfBoundV89 === '1') return;
  button.dataset.pfBoundV89 = '1';
  const open = () => {
    const api = window.PF_CAMERA_SETTINGS_DRAWER;
    if (typeof api?.open === 'function') { api.open(); return true; }
    const drawerButton = document.getElementById('pfV69SettingsButton');
    if (drawerButton) { drawerButton.click(); return true; }
    window.PF_CAMERA_SETTINGS_OPEN_PENDING = true;
    window.dispatchEvent(new CustomEvent('pf:camera-open-settings'));
    return false;
  };
  button.addEventListener('click', open);
  window.addEventListener('pf:interop-ready', () => {
    if (window.PF_CAMERA_SETTINGS_OPEN_PENDING) open();
  });
  // Backward-compatible alias for older extensions/bookmarks.
  window.PF_CAMERA_OPEN_SETTINGS_V87 = open;
  window.PF_CAMERA_OPEN_SETTINGS_V89 = open;
})();

;
/* === PF-END-SOURCE === */
