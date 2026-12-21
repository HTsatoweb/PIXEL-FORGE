
/* === PF-SOURCE: global-settings-v72.js === */
;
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

;
/* === PF-END-SOURCE === */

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

;
/* === PF-END-SOURCE === */
