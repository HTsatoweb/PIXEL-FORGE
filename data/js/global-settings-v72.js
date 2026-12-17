/* PIXEL FORGE / NEO PRO CAMERA v72 — shared preferences, fast updates and consistency audit. */
(() => {
  'use strict';
  if (window.PF_GLOBAL_SETTINGS?.version === '78.0.0') return;

  const STORAGE_KEY = 'pf-app-settings-v1';
  const MODE_KEY = 'pf-workspace-mode-v37';
  const UI_MODE_KEY = 'pf64-ui-mode-v1';
  const THEME = {
    midnight:{accent:'#55d6be',accent2:'#86a8ff',bg:'#080d14',panel:'#111a26',panel2:'#172333',line:'#29394c',text:'#e8f0fa',muted:'#8fa2b8'},
    warm:{accent:'#e6ae78',accent2:'#d98e68',bg:'#17120f',panel:'#241b16',panel2:'#33251d',line:'#564032',text:'#f7eadf',muted:'#bda18d'},
    light:{accent:'#287fae',accent2:'#6b8be7',bg:'#eef2f7',panel:'#ffffff',panel2:'#e5ebf3',line:'#c8d2df',text:'#182638',muted:'#62748a'},
    ocean:{accent:'#47c7df',accent2:'#668dff',bg:'#07131d',panel:'#102536',panel2:'#173449',line:'#2a536b',text:'#e0f5fb',muted:'#8cb6c5'},
    forest:{accent:'#6dce91',accent2:'#a8c979',bg:'#0d1712',panel:'#15251b',panel2:'#203528',line:'#365844',text:'#e3f2e8',muted:'#9bb5a2'},
    sakura:{accent:'#ed8fb8',accent2:'#b48ee7',bg:'#1a1119',panel:'#291a28',panel2:'#39243a',line:'#60405d',text:'#f9eaf4',muted:'#c3a2bb'},
    lavender:{accent:'#b9a2f7',accent2:'#83b5f4',bg:'#151322',panel:'#211e34',panel2:'#2e2a49',line:'#4c466e',text:'#efecff',muted:'#aaa5cb'},
    graphite:{accent:'#aebdce',accent2:'#7fa3c9',bg:'#111417',panel:'#1a2025',panel2:'#252e35',line:'#3a464f',text:'#e9eff4',muted:'#a0adb8'},
    contrast:{accent:'#f4f36b',accent2:'#8df6e1',bg:'#000000',panel:'#080808',panel2:'#151515',line:'#727272',text:'#ffffff',muted:'#d0d0d0'},
    sunset:{accent:'#ff956f',accent2:'#f5c06d',bg:'#1b1017',panel:'#2a1922',panel2:'#3a222c',line:'#624050',text:'#ffedf0',muted:'#c6a0aa'},
    aurora:{accent:'#63e3d6',accent2:'#b38bff',bg:'#08141a',panel:'#10232a',panel2:'#18343d',line:'#31545d',text:'#e4fbf8',muted:'#96c1bd'},
    mint:{accent:'#55d6be',accent2:'#86a8ff',bg:'#080d14',panel:'#111a26',panel2:'#172333',line:'#29394c',text:'#e8f0fa',muted:'#8fa2b8'},
    coral:{accent:'#ff8b7b',accent2:'#ffd08b',bg:'#1a1111',panel:'#291b1b',panel2:'#3a2726',line:'#624340',text:'#ffefeb',muted:'#c7a19b'},
    mocha:{accent:'#c69b77',accent2:'#e2bd8d',bg:'#171310',panel:'#251e18',panel2:'#352a21',line:'#5a4737',text:'#f4e9dc',muted:'#b9a48f'},
    paper:{accent:'#536575',accent2:'#a06d50',bg:'#f3eee2',panel:'#fffaf0',panel2:'#e9e0d1',line:'#c9bda9',text:'#262a2d',muted:'#746f67'},
    neon:{accent:'#00f5b8',accent2:'#ff49dd',bg:'#070b12',panel:'#101526',panel2:'#1b2340',line:'#38476d',text:'#eafffa',muted:'#9fb4c8'},
    cobalt:{accent:'#4e91ff',accent2:'#6cdded',bg:'#081222',panel:'#12223b',panel2:'#1b3152',line:'#355479',text:'#e9f2ff',muted:'#9bb0ca'},
    rose:{accent:'#f17b9d',accent2:'#c5a0f2',bg:'#1a1018',panel:'#291a27',panel2:'#3a2538',line:'#61435c',text:'#faedf5',muted:'#c6a1ba'},
    arctic:{accent:'#84bdf5',accent2:'#9be7e3',bg:'#09151d',panel:'#142631',panel2:'#1f3745',line:'#3b5e6e',text:'#e9f7fc',muted:'#a0bdc8'},
    terminal:{accent:'#51e58a',accent2:'#a5f36d',bg:'#050b07',panel:'#0b160e',panel2:'#132319',line:'#294833',text:'#dbfbe5',muted:'#8db69a'}
  };
  const THEME_NAMES = Object.keys(THEME);
  const CREATION_MODES = [
    ['beginner','はじめて','✦','基本の道具からスタート'],
    ['illustration','イラスト','✎','線画・塗り・レイヤー'],
    ['painting','アナログ画材','◒','水彩・油彩・紙の質感'],
    ['photo','写真加工','▧','画像編集・合成・レタッチ'],
    ['design','デザイン','◇','文字・図形・レイアウト'],
    ['pixel','ピクセルアート','▦','ドット絵・アイコン制作'],
    ['animation','アニメーション','▶','フレーム・タイムライン'],
    ['full','全機能モード','⌘','全パネル・全ツール・詳細設定'],
    ['pro','上級者モード','✒','超微細ペン・虹色ペン・顔料混色']
  ];
  const UI_MODE_MAP = {beginner:'standard',illustration:'illustration',painting:'painting',photo:'photo',design:'typography',pixel:'compact',animation:'animation',full:'standard',pro:'painting'};
  const DEFAULTS = {theme:'midnight',uiScale:90,displayDensity:'balanced',reducedMotion:false};
  const errors = [];
  let channel = null;
  let appliedSettingsSignature = '';
  const appRoot = new URL(/\/data\/camera\//i.test(location.pathname) ? '../../' : './', location.href);
  const settingsSignature = settings => JSON.stringify({theme:settings.theme,uiScale:Number(settings.uiScale)||90,displayDensity:settings.displayDensity||'balanced',reducedMotion:!!settings.reducedMotion});
  const page = /\/camera\//i.test(location.pathname) ? 'camera' : /help\.html$/i.test(location.pathname) ? 'help' : /editor\.html$/i.test(location.pathname) ? 'editor' : 'home';
  const $ = id => document.getElementById(id);

  function storageGet(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }
  function storageSet(key,value) { try { localStorage.setItem(key,value); return true; } catch (_) { return false; } }
  function readSettings() {
    let saved = {};
    try { saved = JSON.parse(storageGet(STORAGE_KEY) || '{}') || {}; } catch (_) { saved = {}; }
    const theme = THEME[saved.theme] ? saved.theme : DEFAULTS.theme;
    const scale = Math.max(75,Math.min(115,Number(saved.uiScale) || DEFAULTS.uiScale));
    const density = ['comfortable','balanced','compact','presentation','touch'].includes(saved.displayDensity) ? saved.displayDensity : DEFAULTS.displayDensity;
    return {...DEFAULTS,...saved,theme,uiScale:scale,displayDensity:density,reducedMotion:!!saved.reducedMotion};
  }
  function themeColor(theme) { return THEME[theme] || THEME.midnight; }
  function applySettings(settings, {syncCamera=true}={}) {
    const p = {...DEFAULTS,...settings};
    appliedSettingsSignature = settingsSignature(p);
    const theme = THEME[p.theme] ? p.theme : DEFAULTS.theme;
    const colors = themeColor(theme);
    const root = document.documentElement;
    const body = document.body;
    root.dataset.pfTheme = theme;
    root.dataset.pfGlobalPage = page;
    root.dataset.pfGlobalScale = String(p.uiScale/100);
    root.style.colorScheme = (theme === 'light' || theme === 'paper') ? 'light' : 'dark';
    for (const [key,value] of Object.entries(colors)) {
      root.style.setProperty('--'+key,value);
      root.style.setProperty('--pf-global-'+key,value);
      // The editor's legacy theme layer declares these on body; mirror values there
      // so an old selector cannot override the shared theme palette.
      if (body) body.style.setProperty('--'+key,value);
    }
    root.style.setProperty('--pf62-bg',colors.bg);
    root.style.setProperty('--pf62-panel',colors.panel);
    root.style.setProperty('--pf62-panel2',colors.panel2);
    root.style.setProperty('--pf62-line',colors.line);
    root.style.setProperty('--pf62-text',colors.text);
    root.style.setProperty('--pf62-muted',colors.muted);
    root.style.setProperty('--pf62-accent',colors.accent);
    root.style.setProperty('--pf62-on-accent',colors.text);
    root.style.setProperty('--pf62-stage',colors.bg);
    if (body) {
      body.style.setProperty('--pf62-bg',colors.bg); body.style.setProperty('--pf62-panel',colors.panel);
      body.style.setProperty('--pf62-panel2',colors.panel2); body.style.setProperty('--pf62-line',colors.line);
      body.style.setProperty('--pf62-text',colors.text); body.style.setProperty('--pf62-muted',colors.muted);
      body.style.setProperty('--pf62-accent',colors.accent); body.style.setProperty('--pf62-on-accent',colors.text);
      body.style.setProperty('--pf62-stage',colors.bg);
    }
    root.style.setProperty('--pf-ui-scale',String(p.uiScale/100));
    if (page==='camera'||page==='help') root.style.fontSize=(16*p.uiScale/100)+'px';
    const gap = p.displayDensity==='compact'?'5px':p.displayDensity==='comfortable'?'12px':p.displayDensity==='presentation'?'10px':p.displayDensity==='touch'?'10px':'8px';
    root.style.setProperty('--pf-global-gap',gap);
    root.style.setProperty('--pf-user-ui-gap',gap);
    root.style.setProperty('--pf64-panel-gap',gap);
    if (body) {
      for (const name of THEME_NAMES) body.classList.toggle('pf-theme-'+name,name===theme);
      body.classList.toggle('pf-global-reduced-motion',!!p.reducedMotion);
      body.classList.toggle('pf-reduced-motion',!!p.reducedMotion);
      body.classList.toggle('pf-touch-large',p.displayDensity==='touch');
      body.classList.toggle('pf-home-compact',p.displayDensity==='compact');
      body.classList.remove('pf-global-density-compact','pf-global-density-comfortable','pf-global-density-balanced','pf-global-density-presentation','pf-global-density-touch');
      body.classList.add('pf-global-density-'+p.displayDensity);
      body.dataset.pfGlobalPage = page;
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = colors.bg;
    const themePicker = $('pfGlobalTheme'); if (themePicker) themePicker.value=theme;
    document.querySelectorAll('#pfGlobalSwatches [data-theme]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.theme===theme)));
    const nativeTheme = $('settingTheme'); if (nativeTheme && nativeTheme.value!==theme) nativeTheme.value=theme;
    const cameraTheme = $('themeSelect');
    if (syncCamera && cameraTheme && cameraTheme.value!==theme && [...cameraTheme.options].some(option=>option.value===theme)) {
      cameraTheme.value=theme;
      /* UI sync only: dispatching change here caused recursive saves and slow theme updates. */
    }
    const scale = $('pfGlobalScale'); if (scale) scale.value=String(p.uiScale);
    const scaleOut = $('pfGlobalScaleValue'); if (scaleOut) scaleOut.textContent=p.uiScale+'%';
    const density = $('pfGlobalDensity'); if (density) density.value=p.displayDensity;
    const motion = $('pfGlobalReducedMotion'); if (motion) motion.checked=!!p.reducedMotion;
  }
  function syncEditorSettings(settings) {
    const api=window.PF_STUDIO_API;
    if(!api)return false;
    try {
      if(typeof api.syncSharedSettings==='function') return api.syncSharedSettings(settings)===true;
      if(settings.theme&&typeof api.setAppTheme==='function') api.setAppTheme(settings.theme);
      if(settings.uiScale&&typeof api.setAppUiScale==='function') api.setAppUiScale(settings.uiScale);
      return true;
    } catch(error) { console.warn('[PF v72] editor shared-settings bridge failed',error); return false; }
  }
  function saveSettings(patch, {broadcast=true,source='global-ui'}={}) {
    const previous = readSettings();
    const next = {...previous,...patch};
    if (!THEME[next.theme]) next.theme = DEFAULTS.theme;
    next.uiScale = Math.max(75,Math.min(115,Number(next.uiScale)||DEFAULTS.uiScale));
    if (!['comfortable','balanced','compact','presentation','touch'].includes(next.displayDensity)) next.displayDensity='balanced';
    next.reducedMotion=!!next.reducedMotion;
    const changed = Object.keys(next).some(key => next[key] !== previous[key]);
    if (!changed) return previous;
    storageSet(STORAGE_KEY,JSON.stringify(next));
    applySettings(next);
    window.dispatchEvent(new CustomEvent('pf:global-settings-changed',{detail:{settings:next,source}}));
    if (previous.theme !== next.theme) window.dispatchEvent(new CustomEvent('pf:theme-changed',{detail:{theme:next.theme,source:'pf-global-v72'}}));
    if (broadcast && channel) { try { channel.postMessage({type:'settings',settings:next}); } catch (_) {} }
    syncEditorSettings(next);
    return next;
  }
  function routeUrl(route) {
    const paths = {home:'index.html',editor:'editor.html?pf-editor=1',camera:'data/camera/index.html',help:'help.html'};
    return new URL(paths[route] || 'index.html', appRoot).href;
  }
  function navigate(route) {
    if (route==='home' && page==='editor' && typeof window.PF_EDITOR_ACTIONS?.home==='function') { window.PF_EDITOR_ACTIONS.home(); return; }
    if (route==='home' && page==='camera' && $('pfCameraHome')) { $('pfCameraHome').click(); return; }
    if (route==='editor' && page==='editor') return;
    if (route==='camera' && page==='camera') return;
    if (route==='home' && page==='home') return;
    location.href=routeUrl(route);
  }
  // URL generation must stay pure: rendering the dock must never change the user's saved mode.
  function modeUrl(mode) {
    if (!CREATION_MODES.some(item=>item[0]===mode)) return routeUrl('editor');
    return new URL('editor.html?pf-editor=1&new=1&pf-mode='+encodeURIComponent(mode), appRoot).href;
  }
  function launchMode(mode) {
    if (!CREATION_MODES.some(item=>item[0]===mode)) return routeUrl('editor');
    storageSet(MODE_KEY,mode);
    storageSet(UI_MODE_KEY,UI_MODE_MAP[mode]||'standard');
    return modeUrl(mode);
  }
  function createDock() {
    if ($('pfGlobalDock') || !document.body) return;
    const dock=document.createElement('div');dock.id='pfGlobalDock';dock.className='pf-global-dock';
    const toggle=document.createElement('button');toggle.type='button';toggle.id='pfGlobalToggle';toggle.className='pf-global-toggle';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','pfGlobalPanel');toggle.innerHTML='<span aria-hidden="true">⚙</span><span>全体設定・モード</span>';
    const panel=document.createElement('section');panel.id='pfGlobalPanel';panel.className='pf-global-panel';panel.hidden=true;panel.setAttribute('aria-label','全体設定とページ移動');
    const themeOptions=THEME_NAMES.map(name=>`<option value="${name}">${name[0].toUpperCase()+name.slice(1)}</option>`).join('');
    const routeLinks=[['home','⌂','ホーム'],['editor','✎','描画'],['camera','◉','カメラ'],['help','?','HELP']].map(([route,icon,label])=>`<a href="${routeUrl(route)}" data-pf-global-route="${route}"><span>${icon}</span>${label}</a>`).join('');
    const modeLinks=CREATION_MODES.map(([id,name,icon,desc])=>`<a href="${modeUrl(id)}" data-pf-global-mode="${id}" title="${desc}"><span>${icon}</span><b>${name}</b></a>`).join('');
    panel.innerHTML=`<header class="pf-global-head"><div><small>PIXEL FORGE · SHARED CONTROL</small><strong>すべての画面で共通の設定</strong></div><button type="button" id="pfGlobalClose" aria-label="閉じる">×</button></header>
      <section class="pf-global-section"><h3>ページ移動</h3><nav class="pf-global-routes" aria-label="アプリページ">${routeLinks}</nav></section>
      <section class="pf-global-section"><h3>制作モード <small>クリックで編集画面へ移動</small></h3><nav class="pf-global-modes" aria-label="制作モード">${modeLinks}</nav></section>
      <section class="pf-global-section"><h3>共通テーマ</h3><label class="pf-global-field"><span>全20テーマ</span><select id="pfGlobalTheme">${themeOptions}</select></label><div class="pf-global-swatches" id="pfGlobalSwatches" role="group" aria-label="テーマをすぐに変更"></div></section>
      <section class="pf-global-section"><h3>共通表示設定</h3><label class="pf-global-field"><span>UI倍率 <output id="pfGlobalScaleValue">90%</output></span><input id="pfGlobalScale" type="range" min="75" max="115" step="1" value="90"></label><label class="pf-global-field"><span>表示密度</span><select id="pfGlobalDensity"><option value="comfortable">広め</option><option value="balanced">標準</option><option value="compact">コンパクト</option><option value="presentation">プレゼン</option><option value="touch">タッチ操作</option></select></label><label class="pf-global-check"><input id="pfGlobalReducedMotion" type="checkbox"><span>アニメーションを減らす</span></label></section>
      <section class="pf-global-section pf-global-audit"><div class="pf-global-audit-actions"><button type="button" id="pfGlobalAudit">整合性チェック</button><button type="button" id="pfGlobalCopyAudit">結果をコピー</button></div><output id="pfGlobalAuditResult" role="status" aria-live="polite">ページ・リンク・ID・アプリAPIを確認できます。</output></section>
      <section class="pf-global-section"><h3>学校・管理フィルターについて</h3><p class="pf-global-filter-note">このアプリは外部CDNに依存せず、同梱ファイルと端末内保存を中心に動作します。学校や管理者のフィルターでページ・localhost・ダウンロードが制限されている場合、制限の回避は行わず、管理者に利用許可を依頼してください。</p><button type="button" id="pfGlobalCopyAllowRequest">管理者への許可依頼文をコピー</button></section>
      <footer class="pf-global-footer"><span>設定は同じブラウザ内の全ページで共有されます。</span><span>© HTsatoweb</span></footer>`;
    dock.append(toggle,panel);document.body.appendChild(dock);
    const open = () => {panel.hidden=false;toggle.setAttribute('aria-expanded','true');$('pfGlobalTheme')?.focus({preventScroll:true});};
    const close = () => {panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true});};
    toggle.addEventListener('click',()=>panel.hidden?open():close());$('pfGlobalClose').addEventListener('click',close);
    panel.addEventListener('click',event=>{
      const route=event.target.closest('[data-pf-global-route]');
      if(route){event.preventDefault();navigate(route.dataset.pfGlobalRoute);return;}
      const mode=event.target.closest('[data-pf-global-mode]');
      if(mode){event.preventDefault();location.href=launchMode(mode.dataset.pfGlobalMode);}
    });
    const swatches=$('pfGlobalSwatches');
    for(const name of THEME_NAMES){const button=document.createElement('button');button.type='button';button.dataset.theme=name;button.title=name;button.setAttribute('aria-label',name+'テーマ');button.style.setProperty('--swatch',themeColor(name).accent);button.addEventListener('click',()=>saveSettings({theme:name}));swatches.appendChild(button);}
    $('pfGlobalTheme').addEventListener('change',event=>saveSettings({theme:event.target.value}));
    $('pfGlobalScale').addEventListener('input',event=>{const value=Math.max(75,Math.min(115,Number(event.target.value)||90));document.documentElement.style.setProperty('--pf-ui-scale',String(value/100));$('pfGlobalScaleValue').textContent=value+'%';});
    $('pfGlobalScale').addEventListener('change',event=>saveSettings({uiScale:event.target.value}));
    $('pfGlobalDensity').addEventListener('change',event=>saveSettings({displayDensity:event.target.value}));
    $('pfGlobalReducedMotion').addEventListener('change',event=>saveSettings({reducedMotion:event.target.checked}));
    $('pfGlobalCopyAllowRequest')?.addEventListener('click',async()=>{const message='PIXEL FORGE STUDIOを授業・制作目的で利用したいです。必要なページと端末内保存・ファイルダウンロードの利用可否を確認し、学校のルールに沿って許可設定をご検討ください。フィルターの回避や管理設定の変更は行いません。';try{await navigator.clipboard.writeText(message);$('pfGlobalAuditResult').textContent='管理者への依頼文をコピーしました。';}catch(_){$('pfGlobalAuditResult').textContent=message;}});
    $('pfGlobalAudit').addEventListener('click',()=>{
      const report=runAudit();
      $('pfGlobalAuditResult').textContent=report.summary+' · '+report.details.join(' / ');
      $('pfGlobalAuditResult').dataset.report=JSON.stringify(report,null,2);
    });
    $('pfGlobalCopyAudit').addEventListener('click',async()=>{
      const report=$('pfGlobalAuditResult').dataset.report||JSON.stringify(runAudit(),null,2);
      try{await navigator.clipboard.writeText(report);$('pfGlobalAuditResult').textContent='整合性チェック結果をコピーしました。';}
      catch(_){$('pfGlobalAuditResult').textContent='コピーできません。結果を選択してコピーしてください。';}
    });
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden)close();});
    applySettings(readSettings());
  }
  function runAudit() {
    const ids=[...document.querySelectorAll('[id]')].map(el=>el.id);
    const counts=new Map();ids.forEach(id=>counts.set(id,(counts.get(id)||0)+1));
    const duplicateIds=[...counts].filter(([,count])=>count>1).map(([id])=>id);
    const brokenAnchors=[...document.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href').slice(1)).filter(id=>id&&!$(id));
    const pageLinks=[['index.html','ホーム'],['editor.html','描画'],['data/camera/index.html','カメラ'],['help.html','HELP']];
    const missingRoutes=pageLinks.filter(([path])=>!document.querySelector(`[data-pf-global-route][href*="${path}"]`) && !(path==='index.html'&&page==='home'));
    const api=window.PF_STUDIO_API||null;
    const expected=['getMetrics','setAppTheme','setAppUiScale','syncSharedSettings','setTool','setBrushPreset','setControl','addLayer'];
    const missingApi=page==='editor'?(!api?['PF_STUDIO_API (未起動)']:expected.filter(name=>typeof api[name]!=='function')):[];
    const modeApi=window.PF_MODE_UI||null;
    const missingModeApi=page==='editor'?(!modeApi?['PF_MODE_UI (未起動)']:['apply','prepareNewDialog'].filter(name=>typeof modeApi[name]!=='function')):[];
    const scriptErrors=errors.slice(-5).map(item=>item.message);
    const modernAudit=window.PF_MODERN_V68?.audit?.()||null;
    const modernErrors=modernAudit?.errors||[];
    const problems=duplicateIds.length+brokenAnchors.length+missingRoutes.length+missingApi.length+missingModeApi.length+scriptErrors.length+modernErrors.length;
    const details=[];
    details.push(`重複ID ${duplicateIds.length}件`);details.push(`ページ内リンク切れ ${brokenAnchors.length}件`);details.push(`ページ移動リンク不足 ${missingRoutes.length}件`);
    if(page==='editor'){details.push(`描画API不足 ${missingApi.length}件`);details.push(`制作モードAPI不足 ${missingModeApi.length}件`);}else details.push('描画・制作モードAPI検査は編集画面で実行');
    details.push(`実行時エラー ${scriptErrors.length}件`);
    if(modernAudit){details.push(`共有追加機能 ${modernAudit.featureCount}件`);details.push(`v68整合性エラー ${modernErrors.length}件`);}
    return {version:'78.0.0',page,theme:readSettings().theme,uiScale:readSettings().uiScale,duplicateIds,brokenAnchors,missingRoutes,missingApi,missingModeApi,scriptErrors,modernAudit,summary:problems===0?'問題は検出されませんでした':`${problems}件の確認項目があります`,details};
  }
  function installGlobalListeners() {
    // Capture before legacy page handlers so every native theme selector writes the same preference.
    document.addEventListener('change',event=>{
      const target=event.target;
      if((target?.id==='settingTheme'||target?.id==='themeSelect') && THEME[target.value]) {
        const current=readSettings();if(current.theme!==target.value)saveSettings({theme:target.value},{source:'native-theme-control'});
      }
    },true);
    window.addEventListener('pf:theme-changed',event=>{
      const theme=event.detail?.theme;if(!THEME[theme])return;
      // saveSettings has already applied this palette on its own event.
      if (event.detail?.source === 'pf-global-v72') return;
      const current=readSettings();const next={...current,theme};
      if (current.theme !== theme) saveSettings({theme},{source:'legacy-theme-event'});
      else applySettings(next);
    });
    window.addEventListener('storage',event=>{
      if(event.key===STORAGE_KEY&&event.newValue){try{const incoming=JSON.parse(event.newValue);const next={...DEFAULTS,...incoming};if(settingsSignature(next)!==appliedSettingsSignature){applySettings(next);syncEditorSettings(next);}}catch(error){console.warn('[PF v78] shared settings could not be parsed',error);}}
    });
    window.addEventListener('pf:app-settings-saved',event=>{
      const saved=event.detail?.settings;if(!saved||typeof saved!=='object')return;
      const patch={}; for (const key of ['theme','uiScale','displayDensity','reducedMotion']) if (saved[key] !== undefined) patch[key]=saved[key];
      if (Object.keys(patch).length) saveSettings(patch,{source:'editor-settings'});
    });
    window.addEventListener('pf:ui-mode-changed',()=>{applySettings(readSettings());});
    try { channel=new BroadcastChannel('pf-global-settings-v78');channel.addEventListener('message',event=>{if(event.data?.type==='settings'&&event.data.settings){const next={...DEFAULTS,...event.data.settings};if(settingsSignature(next)!==appliedSettingsSignature){applySettings(next);syncEditorSettings(next);}}}); } catch (_) { channel=null; }
    window.addEventListener('error',event=>{errors.push({message:event.message||'resource error'});if(errors.length>20)errors.shift();},true);
    window.addEventListener('unhandledrejection',event=>{errors.push({message:String(event.reason?.message||event.reason||'unhandled rejection')});if(errors.length>20)errors.shift();});
    // Home mode cards are routed centrally by mode-workspaces-v37.js.
    // The route query has the final say and populates the new-document form only after the app is ready.
    window.addEventListener('pf:app-ready',()=>{
      applySettings(readSettings());
      const params=new URLSearchParams(location.search);const mode=params.get('pf-mode');
      if(params.get('new')==='1'&&CREATION_MODES.some(item=>item[0]===mode))window.PF_MODE_UI?.prepareNewDialog?.();
    },{once:true});
  }
  function boot() {
    if(!document.body)return;
    installGlobalListeners();
    applySettings(readSettings());
    createDock();
    window.PF_GLOBAL_SETTINGS=Object.freeze({
      version:'78.0.0',themes:THEME_NAMES.slice(),modes:CREATION_MODES.map(([id,name,icon,description])=>({id,name,icon,description})),
      get:readSettings,apply:(patch)=>saveSettings(patch),navigate,modeUrl,launchMode,open:()=>{const panel=$('pfGlobalPanel'),toggle=$('pfGlobalToggle');if(!panel||!toggle)return false;panel.hidden=false;toggle.setAttribute('aria-expanded','true');panel.scrollTop=0;return true;},close:()=>{const panel=$('pfGlobalPanel'),toggle=$('pfGlobalToggle');if(!panel||!toggle)return false;panel.hidden=true;toggle.setAttribute('aria-expanded','false');return true;},isOpen:()=>{const panel=$('pfGlobalPanel');return !!panel&&!panel.hidden;},
      audit:runAudit
    });
    window.dispatchEvent(new CustomEvent('pf:global-settings-ready',{detail:{version:'78.0.0',page}}));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
