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
    if(!document.querySelector('link[href*="modern-workflow-v68.css"]'))errors.push('共通テーマCSSが読み込まれていません');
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
