/* PIXEL FORGE STUDIO v63 — full theme propagation, live preferences and searchable existing features. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const VERSION = '63.0.0';
  const SCALE_MIGRATION_KEY = 'pf63-ui-scale-migration-v2';
  const THEMES = [
    ['midnight','Midnight','#83b7ff'],['warm','Warm','#e7bd78'],['light','Light','#3f79b9'],['ocean','Ocean','#56c8e8'],['forest','Forest','#99d69e'],
    ['sakura','Sakura','#f2a9c7'],['lavender','Lavender','#bda7ff'],['graphite','Graphite','#c0d0d9'],['contrast','Contrast','#ffdf00'],['sunset','Sunset','#ff9c74'],
    ['aurora','Aurora','#7de4cf'],['mint','Mint','#92edc2'],['coral','Coral','#ff9d91'],['mocha','Mocha','#d9ad7e'],['paper','Paper','#8b6947'],
    ['neon','Neon','#ff4de1'],['cobalt','Cobalt','#75a9ff'],['rose','Rose Gold','#f0a8d8'],['arctic','Arctic','#a8e6f5'],['terminal','Terminal','#64ff91']
  ];
  const errors = [];
  let entries = [], filtered = [], activeIndex = 0, hub = null, searchInput = null, resultList = null, countNode = null, reportNode = null;
  let lastAudit = null;

  function rememberError(message, source='runtime') {
    errors.push({message:String(message||'Unknown error').slice(0,500),source,at:new Date().toISOString()});
    if(errors.length>20) errors.shift();
  }
  window.addEventListener('error', event => {
    const message=event.message || event.error?.message || 'Script or resource error';
    rememberError(message, event.filename ? `${event.filename}:${event.lineno||0}` : 'runtime');
  }, true);
  window.addEventListener('unhandledrejection', event => rememberError(event.reason?.message || event.reason || 'Unhandled promise rejection','promise'));

  function themeColor(theme) { return THEMES.find(item=>item[0]===theme)?.[2] || '#83b7ff'; }
  function syncThemeUi(theme) {
    if(!THEMES.some(item=>item[0]===theme)) return false;
    const selector=$('settingTheme'); if(selector) selector.value=theme;
    const meta=document.querySelector('meta[name=\"theme-color\"]') || document.querySelector('meta[name=theme-color]');
    if(meta) meta.content=themeColor(theme);
    document.querySelectorAll('[data-pf63-theme]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.pf63Theme===theme)));
    return true;
  }
  window.addEventListener('pf:theme-changed',event=>syncThemeUi(event.detail?.theme || window.PF_STUDIO_API?.getAppSettings?.().theme));

  function applyTheme(theme, persist=true) {
    if(!THEMES.some(item=>item[0]===theme)) return false;
    const api=window.PF_STUDIO_API;
    let result=false;
    try { result=api?.setAppTheme?.(theme)===true; } catch(error) { rememberError(error.message,'theme'); }
    if(!result) {
      // Fail-safe visual application; the app's API still remains the source of persisted state.
      document.documentElement.dataset.pfTheme=theme;
      for(const [id] of THEMES) document.body.classList.toggle(`pf-theme-${id}`,id===theme);
      const selector=$('settingTheme'); if(selector) selector.value=theme;
      if(persist) {
        try {
          const key='pf-app-settings-v1';
          const existing=JSON.parse(localStorage.getItem(key)||'{}');
          localStorage.setItem(key,JSON.stringify({...existing,theme}));
        } catch(_) {}
      }
    }
    if(!result) window.dispatchEvent(new CustomEvent('pf:theme-changed',{detail:{theme,source:'v63-fallback'}}));
    syncThemeUi(theme);
    return true;
  }

  function mountThemeControls() {
    const select=$('settingTheme');
    if(select && !select.dataset.pf63Live) {
      select.dataset.pf63Live='1';
      select.addEventListener('change',()=>applyTheme(select.value,true));
      const label=select.closest('.pf-setting-row');
      if(label && !$('pf63ThemeSwatches')) {
        const wrap=document.createElement('div'); wrap.id='pf63ThemeSwatches'; wrap.className='pf63-theme-swatches'; wrap.setAttribute('role','group'); wrap.setAttribute('aria-label','テーマをすぐに切り替える');
        for(const [id,name,color] of THEMES) {
          const button=document.createElement('button'); button.type='button'; button.className='pf63-theme-swatch'; button.dataset.pf63Theme=id; button.style.setProperty('--pf63-swatch',color); button.title=`${name} テーマ`; button.setAttribute('aria-label',`${name} テーマを適用`); button.setAttribute('aria-pressed',String(select.value===id));
          button.addEventListener('click',()=>{select.value=id;applyTheme(id,true);});
          wrap.appendChild(button);
        }
        label.insertAdjacentElement('afterend',wrap);
      }
    }
    const scale=$('settingUiScale');
    if(scale && !scale.dataset.pf63Live) {
      scale.dataset.pf63Live='1';
      scale.min='75'; scale.max='115';
      scale.addEventListener('input',()=>{
        const value=Math.max(75,Math.min(115,Number(scale.value)||90));
        document.documentElement.style.setProperty('--pf-ui-scale',String(value/100));
        const out=$('settingUiScaleValue'); if(out) out.textContent=`${value}%`;
      });
      scale.addEventListener('change',()=>window.PF_STUDIO_API?.setAppUiScale?.(scale.value));
    }
  }

  function migrateScaleAfterAppReady() {
    try {
      if(localStorage.getItem(SCALE_MIGRATION_KEY)==='1') return;
      const current=Number(window.PF_STUDIO_API?.getAppSettings?.().uiScale);
      // v62's untouched default was 100%; compact it once, without overriding deliberate larger/smaller choices.
      if(current===100) window.PF_STUDIO_API?.setAppUiScale?.(90);
      localStorage.setItem(SCALE_MIGRATION_KEY,'1');
    } catch(error) { rememberError(error.message,'ui-scale-migration'); }
  }

  function textOf(element) {
    if(!element) return '';
    const id=element.id;
    const explicit=id ? document.querySelector(`label[for="${CSS.escape(id)}"]`) : null;
    const container=element.closest('.field,.fieldrow,.layeractions,.panel');
    const nearbyLabel=container?.querySelector('.fieldrow,.fieldlabel,label,.panelhead');
    const label=(explicit?.textContent || element.getAttribute('aria-label') || element.title || nearbyLabel?.textContent || element.parentElement?.textContent || element.textContent || '').trim();
    return label.replace(/\s+/g,' ').slice(0,120) || (id||element.tagName||'設定');
  }
  function panelName(element) {
    const panel=element.closest('.panel');
    return (panel?.querySelector('.panelhead')?.textContent || 'エディター').replace(/\s+/g,' ').trim();
  }
  function addEntry(type,title,detail,keywords,element,run) {
    if(!title || entries.some(item=>item.element===element && item.type===type)) return;
    entries.push({type,title,detail,keywords:String(keywords||''),element,run});
  }
  function indexFeatures() {
    entries=[];
    const selector='input,select,textarea,button,a[href],[role="button"],[data-action]';
    const rightbar=$('rightbar');
    const collect=(scope,categoryOverride='')=>{
      if(!scope) return;
      scope.querySelectorAll(selector).forEach(element=>{
        if(element.disabled || element.hidden || element.type==='hidden' || element.type==='file' || element.type==='submit' || element.type==='reset') return;
        if(element.closest('[hidden],[aria-hidden="true"]')) return;
        const style=window.getComputedStyle?.(element); if(style && (style.display==='none' || style.visibility==='hidden')) return;
        const title=textOf(element), category=categoryOverride||panelName(element), id=element.id||'';
        if(element.tagName==='BUTTON' || element.tagName==='A' || element.getAttribute('role')==='button' || element.hasAttribute('data-action')) {
          addEntry('button',title,category,`${id} ${element.title||''} ${element.getAttribute('aria-label')||''}`,element,()=>element.click());
        } else {
          addEntry('control',title,category,`${id} ${element.type||''} ${element.value||''}`,element,()=>focusControl(element));
        }
      });
    };
    if(rightbar) {
      // Keep the original inspector query path as the primary feature index.
      rightbar.querySelectorAll('input,select,textarea,button,[data-action]').forEach(element=>{
        if(element.disabled || element.hidden || element.type==='hidden' || element.type==='file' || element.type==='submit' || element.type==='reset') return;
        if(element.closest('[hidden],[aria-hidden="true"]')) return;
        const title=textOf(element), category=panelName(element), id=element.id||'';
        if(element.tagName==='BUTTON' || element.tagName==='A' || element.getAttribute('role')==='button' || element.hasAttribute('data-action')) addEntry('button',title,category,`${id} ${element.title||''} ${element.getAttribute('aria-label')||''}`,element,()=>element.click());
        else addEntry('control',title,category,`${id} ${element.type||''} ${element.value||''}`,element,()=>focusControl(element));
      });
    }
    // Include navigation, contextual controls, mobile dock and home/library actions.
    for(const [scope,category] of [
      [document.querySelector('.topbar'),'上部メニュー'],[document.querySelector('.contextbar'),'描画・表示'],
      [document.querySelector('.leftbar'),'ツールバー'],[$('mobileDock'),'スマホ操作'],
      [document.querySelector('.pf-home-screen'),'ホーム・作品管理'],[document.querySelector('.pf-home-main'),'ホーム・作品管理']
    ]) if(scope && scope!==rightbar) collect(scope,category);
    document.querySelectorAll('.tool[data-tool]').forEach(element=>{
      const title=element.getAttribute('aria-label')||element.title||element.dataset.tool;
      addEntry('tool',title,'ツールバー',`${element.dataset.tool} ${element.title||''}`,element,()=>window.PF_STUDIO_API?.setTool?.(element.dataset.tool));
    });
    const quick=[
      ['新しいキャンバス','ファイル','newBtn'],['作品を保存','ファイル','saveBtn'],['ホーム・作品一覧','ナビゲーション','homeButton'],
      ['アプリ全体設定','設定','settingsButton'],['コマンドパレット','ナビゲーション','commandPaletteButton'],['画面に合わせる','表示','fitBtn'],
      ['中央へ移動','表示','centerBtn'],['PNGを書き出す','書き出し','exportPng'],['JPGを書き出す','書き出し','exportJpg'],['WebPを書き出す','書き出し','exportWebp'],
      ['元に戻す','編集','undoBtn'],['やり直す','編集','redoBtn'],['画材カタログを開く','画材','pf62CatalogOpen'],['UIモードを選ぶ','表示・外観','pf64UiModeOpen']
    ];
    for(const [title,category,id] of quick) {
      const element=$(id); if(element) addEntry('quick',title,category,id,element,()=>element.click());
    }
    entries.sort((a,b)=>a.title.localeCompare(b.title,'ja'));
    return entries.length;
  }

  function focusControl(element) {
    if(!element || !element.isConnected) return false;
    const settingsModal=$('appSettingsModal');
    if(settingsModal && element.closest('#appSettingsModal') && settingsModal.classList.contains('hidden')) $('settingsButton')?.click();
    const panel=element.closest('.panel');
    if(panel){
      const editor=window.PF_EDITOR_ACTIONS;
      if(editor?.panel) editor.panel(true);
      else {$('rightbar')?.classList.remove('collapsed');document.body.classList.add('mobile-panel-open');}
    }
    if(panel?.classList.contains('folded')) panel.querySelector('.panelhead')?.click();
    const details=element.closest('details'); if(details) details.open=true;
    element.scrollIntoView?.({behavior:document.body.classList.contains('pf-reduced-motion')?'auto':'smooth',block:'center',inline:'nearest'});
    try { element.focus({preventScroll:true}); } catch(_) { element.focus?.(); }
    element.classList.add('pf63-focus-target');
    setTimeout(()=>element.classList.remove('pf63-focus-target'),1400);
    return true;
  }

  function createHub() {
    if(hub) return;
    hub=document.createElement('div'); hub.id='pf63FeatureHub'; hub.className='pf63-hub-backdrop'; hub.hidden=true;
    hub.innerHTML=`<section class="pf63-hub-dialog" role="dialog" aria-modal="true" aria-labelledby="pf63HubTitle"><header class="pf63-hub-head"><div><small>PIXEL FORGE · FEATURE FINDER</small><h2 id="pf63HubTitle">機能を検索・実行</h2></div><button type="button" id="pf63HubClose" aria-label="閉じる">×</button></header><label class="pf63-hub-search"><span>⌕</span><input id="pf63HubSearch" type="search" placeholder="例：水彩、レイヤー、不透明度、PNG、変形…" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></label><div class="pf63-hub-meta"><span id="pf63HubCount">機能を読み込み中…</span><span>Ctrl + Shift + P</span></div><div class="pf63-hub-results" id="pf63HubResults" role="listbox" aria-label="機能検索結果"></div><footer class="pf63-hub-foot"><span id="pf63HubReport" role="status">既存の機能を検索して直接開きます。</span><button type="button" id="pf63HubRunAudit">接続診断</button></footer></section>`;
    document.body.appendChild(hub);
    searchInput=$('pf63HubSearch'); resultList=$('pf63HubResults'); countNode=$('pf63HubCount'); reportNode=$('pf63HubReport');
    $('pf63HubClose').addEventListener('click',closeHub);
    $('pf63HubSearch').addEventListener('input',()=>renderResults(searchInput.value));
    $('pf63HubRunAudit').addEventListener('click',runAudit);
    resultList.addEventListener('click',event=>{
      const button=event.target.closest('[data-pf63-index]'); if(!button)return;
      const item=filtered[Number(button.dataset.pf63Index)]; if(!item)return;
      closeHub(); try { const result=item.run?.(); if(result===false)window.PF_STUDIO_API?.toast?.(`この操作は現在利用できません：${item.title}`); } catch(error) { rememberError(error.message,'feature-action');window.PF_STUDIO_API?.toast?.(`操作に失敗しました：${item.title}`); }
    });
    hub.addEventListener('pointerdown',event=>{if(event.target===hub)closeHub();});
    document.addEventListener('keydown',event=>{
      if(hub.hidden)return;
      if(event.key==='Escape'){event.preventDefault();closeHub();}
      else if(event.key==='ArrowDown'){event.preventDefault();const items=resultList.querySelectorAll('[data-pf63-index]');if(items.length)items[0].focus();}
    });
  }
  function openHub() {
    createHub(); indexFeatures(); hub.hidden=false; hub.setAttribute('aria-hidden','false');
    document.body.classList.add('pf63-hub-open'); searchInput.value=''; renderResults(''); requestAnimationFrame(()=>searchInput.focus());
  }
  function closeHub() { if(!hub)return;hub.hidden=true;hub.setAttribute('aria-hidden','true');document.body.classList.remove('pf63-hub-open'); }
  function renderResults(query='') {
    const terms=String(query||'').trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    filtered=entries.filter(item=>{const hay=`${item.title} ${item.detail} ${item.keywords}`.toLocaleLowerCase();return terms.every(term=>hay.includes(term));}).slice(0,100);
    resultList.replaceChildren();
    for(let i=0;i<filtered.length;i++){
      const item=filtered[i],button=document.createElement('button');button.type='button';button.className='pf63-hub-result';button.dataset.pf63Index=String(i);
      const main=document.createElement('span');main.className='pf63-hub-result-main';const title=document.createElement('b');title.textContent=item.title;const sub=document.createElement('small');sub.textContent=item.detail;main.append(title,sub);
      const kind=document.createElement('span');kind.className='pf63-hub-kind';kind.textContent=item.type==='control'?'設定へ':item.type==='tool'?'ツール':item.type==='button'?'実行':'開く';button.append(main,kind);resultList.appendChild(button);
    }
    countNode.textContent=`${entries.length}個の操作対象から ${filtered.length}件を表示`;
    if(!filtered.length){const empty=document.createElement('p');empty.className='pf63-hub-empty';empty.textContent='一致する機能がありません。別の言葉で検索してください。';resultList.appendChild(empty);}
  }

  function runAudit() {
    const api=window.PF_STUDIO_API;
    const required=['getMetrics','getVisibleRenderMetrics','getLayers','getRuntimeHealth','setTool','setBrushPreset','setControl','setColor','setAppTheme','setAppUiScale'];
    const missing=required.filter(name=>typeof api?.[name]!=='function');
    const duplicateIds=[...document.querySelectorAll('[id]')].map(el=>el.id).filter((id,index,all)=>all.indexOf(id)!==index);
    const health=api?.getRuntimeHealth?.()||{};
    const result={version:VERSION,checkedAt:new Date().toISOString(),bridge:!!api,missingBridgeMethods:missing,duplicateIds:[...new Set(duplicateIds)],toolCount:health.toolCount||document.querySelectorAll('.tool[data-tool]').length,brushCount:health.brushCount||$('brushPreset')?.options.length||0,panelCount:document.querySelectorAll('#rightbar .panel').length,featureIndexCount:entries.length,theme:document.documentElement.dataset.pfTheme||'unknown',runtimeErrors:errors.slice(-10),runtime:health};
    lastAudit=result;
    const failures=missing.length+result.duplicateIds.length+errors.length;
    reportNode.textContent=failures?`確認事項：API不足 ${missing.length}・ID重複 ${result.duplicateIds.length}・記録エラー ${errors.length}`:`接続確認：ツール${result.toolCount}・画材${result.brushCount}・設定パネル${result.panelCount}・検索対象${result.featureIndexCount}`;
    if(failures) reportNode.dataset.state='warning'; else reportNode.dataset.state='ok';
    try { console.table?.(result); } catch(_) {}
    window.dispatchEvent(new CustomEvent('pf:feature-audit',{detail:result}));
    return result;
  }

  function injectOpenButtons() {
    const topbar=$('commandPaletteButton');
    if(topbar && !$('pf63FeatureFinderOpen')) {
      const button=document.createElement('button');button.type='button';button.id='pf63FeatureFinderOpen';button.className='topbtn pf63-feature-button';button.title='全機能を検索（Ctrl+Shift+P）';button.setAttribute('aria-label','全機能を検索');button.innerHTML='<span aria-hidden="true">⌕</span><span class="toplabel">機能検索</span>';
      button.addEventListener('click',openHub);topbar.insertAdjacentElement('afterend',button);
    }
    $('pf63FeatureFinderSettings')?.addEventListener('click',openHub);
  }

  function boot() {
    if(!document.body || !window.PF_STUDIO_API) return false;
    mountThemeControls(); createHub(); injectOpenButtons();
    document.addEventListener('keydown',event=>{
      if(event.isComposing || event.repeat || event.altKey || !(event.ctrlKey||event.metaKey) || !event.shiftKey || event.key.toLowerCase()!=='p') return;
      const editable=event.target?.isContentEditable || event.target?.closest?.('input,textarea,select,[contenteditable="true"]');
      if(editable)return;
      event.preventDefault(); if(hub.hidden)openHub();else closeHub();
    });
    window.addEventListener('pf:app-ready',()=>{
      migrateScaleAfterAppReady();
      mountThemeControls();
      const selected=window.PF_STUDIO_API?.getAppSettings?.().theme || $('settingTheme')?.value;
      if(selected) applyTheme(selected,false);
    },{once:true});
    window.PF_STUDIO_V63=Object.freeze({version:VERSION,open:openHub,close:closeHub,audit:runAudit,reindex:indexFeatures,getLastAudit:()=>lastAudit,getFeatureCount:()=>entries.length,getErrors:()=>errors.slice(),themes:THEMES.map(item=>({id:item[0],name:item[1],accent:item[2]}))});
    window.dispatchEvent(new CustomEvent('pf:studio-v63-ready',{detail:{version:VERSION}}));
    return true;
  }
  if(!boot()) document.addEventListener('DOMContentLoaded',()=>{if(!boot())window.addEventListener('pf:app-ready',boot,{once:true});},{once:true});
})();
