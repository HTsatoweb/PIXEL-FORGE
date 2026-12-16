/* PIXEL FORGE STUDIO v64 — global theme coverage, ten persistent UI layouts, responsive controls. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const VERSION = '64.0.0';
  const MODE_KEY = 'pf64-ui-mode-v1';
  const THEMES = [
    ['midnight','#83b7ff'],['warm','#e7bd78'],['light','#3f79b9'],['ocean','#56c8e8'],['forest','#99d69e'],
    ['sakura','#f2a9c7'],['lavender','#bda7ff'],['graphite','#c0d0d9'],['contrast','#ffdf00'],['sunset','#ff9c74'],
    ['aurora','#7de4cf'],['mint','#92edc2'],['coral','#ff9d91'],['mocha','#d9ad7e'],['paper','#8b6947'],
    ['neon','#ff4de1'],['cobalt','#75a9ff'],['rose','#f0a8d8'],['arctic','#a8e6f5'],['terminal','#64ff91']
  ];
  const MODES = [
    {id:'standard',name:'スタンダード',icon:'◫',desc:'全体のバランスを保つ標準レイアウト',vars:{left:48,right:258,gap:7,control:32,font:1},focus:[]},
    {id:'compact',name:'コンパクト',icon:'▤',desc:'余白とパネル幅を抑えて作業領域を広く',vars:{left:42,right:226,gap:4,control:29,font:.94},focus:[]},
    {id:'minimal',name:'ミニマル',icon:'□',desc:'装飾を控えめにして表示を整理',vars:{left:40,right:214,gap:3,control:28,font:.92},focus:[]},
    {id:'canvas',name:'キャンバス集中',icon:'▣',desc:'描画面を優先し、周辺UIをコンパクトに',vars:{left:42,right:220,gap:4,control:30,font:.95},focus:['canvas']},
    {id:'illustration',name:'イラスト制作',icon:'✎',desc:'線画・ブラシ・色・レイヤーを見つけやすく',vars:{left:50,right:264,gap:7,control:34,font:1},focus:['brush','color','layer']},
    {id:'painting',name:'アナログ画材',icon:'◒',desc:'水分・顔料・筆先・紙の設定を優先',vars:{left:50,right:292,gap:8,control:35,font:1.02},focus:['material','paper','brush']},
    {id:'photo',name:'写真レタッチ',icon:'▧',desc:'参照画像・変形・編集・レイヤーを優先',vars:{left:46,right:270,gap:6,control:33,font:.98},focus:['reference','transform','layer']},
    {id:'animation',name:'アニメーション',icon:'▶',desc:'タイムラインとフレーム操作を目立たせる',vars:{left:46,right:270,gap:6,control:33,font:.98},focus:['animation','layer']},
    {id:'typography',name:'タイポグラフィ',icon:'T',desc:'文字・図形・配置系コントロールを強調',vars:{left:46,right:268,gap:6,control:34,font:1},focus:['type','transform']},
    {id:'touch',name:'タッチ＆ペン',icon:'✥',desc:'スタイラスと指操作向けの大きめ操作領域',vars:{left:52,right:320,gap:8,control:44,font:1.02},focus:['device','brush']}
  ];
  const state = {mode:'standard',overlay:null,select:null,settingsRow:null,themeWatchInstalled:false,previousFocus:null,booted:false};
  const modeById = id => MODES.find(mode=>mode.id===id) || MODES[0];
  const safeStorage = {
    get(key){try{return localStorage.getItem(key)}catch(_){return null}},
    set(key,value){try{localStorage.setItem(key,value);return true}catch(_){return false}}
  };

  function syncTheme(theme) {
    if(!THEMES.some(entry=>entry[0]===theme) || !document.body || !document.documentElement) return false;
    document.documentElement.dataset.pfTheme = theme;
    document.documentElement.dataset.pf64Theme = theme;
    for(const [id] of THEMES) document.body.classList.toggle(`pf-theme-${id}`, id===theme);
    const selector = $('settingTheme');
    if(selector && selector.value!==theme) selector.value=theme;
    document.querySelectorAll('[data-pf63-theme],[data-pf64-theme]').forEach(button=>{
      const selected=(button.dataset.pf63Theme||button.dataset.pf64Theme)===theme;
      button.setAttribute('aria-pressed',String(selected));
    });
    const meta = document.querySelector('meta[name="theme-color"]') || document.querySelector('meta[name=theme-color]');
    const item=THEMES.find(entry=>entry[0]===theme);
    if(meta && item) meta.content=item[1];
    document.documentElement.style.colorScheme=(theme==='light'||theme==='paper')?'light':'dark';
    return true;
  }

  function applyTheme(theme) {
    if(!THEMES.some(item=>item[0]===theme)) return false;
    let apiApplied=false;
    try { apiApplied=window.PF_STUDIO_API?.setAppTheme?.(theme)===true; }
    catch(error) { console.warn('[PF v64] Theme API failed',error); }
    // app.js persists and broadcasts when its bridge succeeds. Avoid dispatching a duplicate event.
    syncTheme(theme);
    if(!apiApplied){
      try{
        const key='pf-app-settings-v1';
        const previous=JSON.parse(localStorage.getItem(key)||'{}');
        localStorage.setItem(key,JSON.stringify({...previous,theme}));
      }catch(_){}
      window.dispatchEvent(new CustomEvent('pf:theme-changed',{detail:{theme,source:'v64-fallback'}}));
    }
    return true;
  }

  function setMode(id,{persist=true,notify=true}={}) {
    const mode=modeById(id);
    state.mode=mode.id;
    document.body.dataset.pf64UiMode=mode.id;
    document.documentElement.dataset.pf64UiMode=mode.id;
    const root=document.documentElement;
    const rightWidth=mode.id==='touch' ? Math.min(360,Math.max(270,Math.round((window.innerWidth||900)*.34))) : mode.vars.right;
    root.style.setProperty('--pf64-leftbar-width',`${mode.vars.left}px`);
    root.style.setProperty('--pf64-rightbar-width',`${rightWidth}px`);
    root.style.setProperty('--pf64-panel-gap',`${mode.vars.gap}px`);
    root.style.setProperty('--pf64-control-height',`${mode.vars.control}px`);
    root.style.setProperty('--pf64-mode-font-scale',String(mode.vars.font));
    const select=$('pf64UiModeSelect'); if(select) select.value=mode.id;
    document.querySelectorAll('[data-pf64-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.pf64Mode===mode.id)));
    document.querySelectorAll('[data-pf64-focus-panel]').forEach(panel=>{
      panel.classList.toggle('pf64-mode-priority',mode.focus.includes(panel.dataset.pf64FocusPanel));
    });
    const status=$('pf64ModeStatus'); if(status) status.textContent=`適用中：${mode.name} · 既存機能はそのまま利用できます`;
    if(persist) safeStorage.set(MODE_KEY,mode.id);
    if(notify) window.dispatchEvent(new CustomEvent('pf:ui-mode-changed',{detail:{mode:mode.id,name:mode.name}}));
    return mode;
  }

  function identifyPanels() {
    const rules=[
      ['brush',/BRUSH ENGINE|ANALOG BRUSH|BRUSH LAB|ブラシ設定|画材プリセット|筆跡の詳細/i],
      ['color',/COLOR|カラー/i],['layer',/LAYERS|レイヤー/i],['material',/ARTIST PHYSICS|MICRO-DYNAMICS|筆先・顔料|画材/i],
      ['paper',/PAPER LAB|PAPER MICRO|紙の質感|紙の内部構造/i],['reference',/TRACE \/ REFERENCE|写真を下敷き/i],
      ['transform',/OBJECT TRANSFORM|選択レイヤーを変形|CREATIVE LAB|編集ツール/i],['animation',/ANIMATION DESK|フレームアニメ/i],
      ['type',/TYPOGRAPHY|文字レイヤー/i],['device',/DEVICE & PERFORMANCE|MOBILE & DEVICE|外部機器/i],['canvas',/CANVAS|キャンバスと出力/i]
    ];
    document.querySelectorAll('#rightbar > .panel').forEach(panel=>{
      const heading=panel.querySelector('.panelhead')?.textContent||'';
      const match=rules.find(([,regex])=>regex.test(heading));
      if(match) panel.dataset.pf64FocusPanel=match[0];
    });
  }

  function createModeOverlay() {
    if(state.overlay) return state.overlay;
    const overlay=document.createElement('div');
    overlay.id='pf64ModeOverlay'; overlay.className='pf64-mode-overlay'; overlay.hidden=true; overlay.setAttribute('aria-hidden','true');
    overlay.innerHTML=`<section class="pf64-mode-dialog" role="dialog" aria-modal="true" aria-labelledby="pf64ModeTitle"><header class="pf64-mode-dialog-head"><div><small>PIXEL FORGE · UI LAYOUTS</small><h2 id="pf64ModeTitle">UIモードを選択</h2><p>表示と配置だけを切り替えます。ツールや制作機能は削除しません。</p></div><button type="button" id="pf64ModeClose" aria-label="閉じる">×</button></header><div class="pf64-mode-grid" id="pf64ModeGrid"></div><footer><span id="pf64ModeStatus" role="status">現在のUIモードを保存します。</span><button type="button" id="pf64ModeReset">標準に戻す</button></footer></section>`;
    document.body.appendChild(overlay);
    state.overlay=overlay;
    const grid=$('pf64ModeGrid');
    for(const mode of MODES){
      const button=document.createElement('button'); button.type='button'; button.className='pf64-mode-card'; button.dataset.pf64Mode=mode.id; button.setAttribute('aria-pressed',String(mode.id===state.mode));
      const icon=document.createElement('span'); icon.className='pf64-mode-icon'; icon.textContent=mode.icon;
      const copy=document.createElement('span'); copy.className='pf64-mode-copy';
      const name=document.createElement('b'); name.textContent=mode.name;
      const desc=document.createElement('small'); desc.textContent=mode.desc;
      copy.append(name,desc); button.append(icon,copy);
      button.addEventListener('click',()=>{setMode(mode.id);closeModeOverlay();}); grid.appendChild(button);
    }
    $('pf64ModeClose').addEventListener('click',closeModeOverlay);
    $('pf64ModeReset').addEventListener('click',()=>{setMode('standard');closeModeOverlay();});
    overlay.addEventListener('pointerdown',event=>{if(event.target===overlay)closeModeOverlay();});
    document.addEventListener('keydown',event=>{if(overlay.hidden)return;if(event.key==='Escape'){event.preventDefault();closeModeOverlay();}});
    return overlay;
  }
  function openModeOverlay(){
    createModeOverlay();
    state.previousFocus=document.activeElement;
    state.overlay.hidden=false; state.overlay.setAttribute('aria-hidden','false'); document.body.classList.add('pf64-mode-open');
    $('pf64ModeClose')?.focus();
  }
  function closeModeOverlay(){
    if(!state.overlay)return;
    state.overlay.hidden=true; state.overlay.setAttribute('aria-hidden','true'); document.body.classList.remove('pf64-mode-open');
    if(state.previousFocus?.isConnected) state.previousFocus.focus?.();
  }

  function mountSettingsControls() {
    const content=$('appSettingsModal')?.querySelector('.pf-settings-content');
    if(!content) return;
    const existing=$('pf64UiModeRow');
    if(existing){state.settingsRow=existing;state.select=$('pf64UiModeSelect');return;}
    const row=document.createElement('div'); row.id='pf64UiModeRow'; row.className='pf-setting-row pf64-mode-setting-row';
    row.innerHTML=`<span><b>UIモード</b><small>用途に合わせて10種類の画面配置を切り替えます。機能は非表示にしません。</small></span><div class="pf64-mode-setting-actions"><select id="pf64UiModeSelect" aria-label="UIモード"></select><button type="button" id="pf64UiModeShow">10種類から選ぶ</button></div>`;
    const select=row.querySelector('select');
    for(const mode of MODES){const option=document.createElement('option');option.value=mode.id;option.textContent=mode.name;select.appendChild(option);}
    const anchor=$('settingUiScale')?.closest('.pf-setting-row');
    if(anchor) anchor.insertAdjacentElement('afterend',row); else content.prepend(row);
    state.settingsRow=row; state.select=select;
    select.addEventListener('change',()=>setMode(select.value));
    $('pf64UiModeShow').addEventListener('click',openModeOverlay);
  }

  function injectQuickButton() {
    if($('pf64UiModeOpen')) return;
    const settings=$('settingsButton');
    if(!settings) return;
    const button=document.createElement('button'); button.type='button'; button.id='pf64UiModeOpen'; button.className='topbtn pf64-mode-open-button'; button.title='UIレイアウトを選ぶ (Ctrl+Shift+U)'; button.setAttribute('aria-label','UIモードを選ぶ');
    button.innerHTML='<span aria-hidden="true">▦</span><span class="toplabel">UIモード</span>';
    button.addEventListener('click',openModeOverlay);
    settings.insertAdjacentElement('afterend',button);
  }

  function installThemeWatchers() {
    if(!state.themeWatchInstalled){
      window.addEventListener('pf:theme-changed',event=>{
        const selected=event.detail?.theme || window.PF_STUDIO_API?.getAppSettings?.().theme;
        if(selected) syncTheme(selected);
      });
      state.themeWatchInstalled=true;
    }
    const select=$('settingTheme');
    // studio-v63 already installs the live change handler; only add a fallback if it is absent.
    if(select && !select.dataset.pf63Live && !select.dataset.pf64ThemeWatch){
      select.dataset.pf64ThemeWatch='1';
      select.addEventListener('change',()=>applyTheme(select.value));
    }
    const saved=window.PF_STUDIO_API?.getAppSettings?.().theme || select?.value || document.documentElement.dataset.pfTheme || 'midnight';
    syncTheme(saved);
  }

  function applyInitialMode() {
    let saved=safeStorage.get(MODE_KEY)||'standard';
    if(!MODES.some(mode=>mode.id===saved)) saved='standard';
    identifyPanels();
    setMode(saved,{persist:false,notify:false});
  }

  function boot() {
    if(state.booted || !document.body || !window.PF_STUDIO_API) return state.booted;
    installThemeWatchers(); mountSettingsControls(); injectQuickButton(); createModeOverlay(); applyInitialMode();
    window.addEventListener('resize',()=>{
      if(state.mode==='touch') setMode('touch',{persist:false,notify:false});
    },{passive:true});
    document.addEventListener('keydown',event=>{
      if(event.isComposing || event.repeat || event.altKey || !(event.ctrlKey||event.metaKey) || !event.shiftKey || event.key.toLowerCase()!=='u') return;
      if(event.target?.isContentEditable || event.target?.closest?.('input,textarea,select,[contenteditable="true"]')) return;
      event.preventDefault(); if(state.overlay?.hidden) openModeOverlay(); else closeModeOverlay();
    });
    window.addEventListener('pf:app-ready',()=>{installThemeWatchers();mountSettingsControls();identifyPanels();}, {once:true});
    window.PF_STUDIO_V64=Object.freeze({
      version:VERSION,
      themes:THEMES.map(([id,accent])=>({id,accent})),
      modes:MODES.map(({id,name,desc})=>({id,name,description:desc})),
      setMode:(id)=>setMode(id),getMode:()=>state.mode,openModes:openModeOverlay,closeModes:closeModeOverlay,applyTheme,
      audit:()=>({version:VERSION,theme:document.documentElement.dataset.pfTheme||null,uiMode:state.mode,modeCount:MODES.length,themeCount:THEMES.length,settingsSelect:!!$('pf64UiModeSelect'),quickButton:!!$('pf64UiModeOpen'),panelCount:document.querySelectorAll('#rightbar > .panel').length,hiddenPanelCount:document.querySelectorAll('#rightbar > .panel[hidden],#rightbar > .panel.pf-mode-panel-hidden').length})
    });
    state.booted=true;
    window.dispatchEvent(new CustomEvent('pf:studio-v64-ready',{detail:{version:VERSION}}));
    window.PF_STUDIO_V63?.reindex?.();
    return true;
  }
  if(!boot()) document.addEventListener('DOMContentLoaded',()=>{if(!boot())window.addEventListener('pf:app-ready',boot,{once:true});},{once:true});
})();
