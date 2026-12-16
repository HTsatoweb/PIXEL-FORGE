/* PIXEL FORGE STUDIO v61: 102-brush library, material defaults, recent tools and robust reference geometry. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const api = () => window.PF_STUDIO_API;
  const RELEASE = '61.0.0';
  const RECENT_KEY = 'pf61-recent-brushes';
  const NEW_BRUSHES = [
    ['architectPen','アーキテクトペン · 超細密設計線','ink'],
    ['glassNib','ガラスニブ · 透明感のある細線','ink'],
    ['brushMarker','ブラッシュマーカー · 染料筆マーカー','marker'],
    ['waterBrush','水筆 · 含水ウォッシュ','paint'],
    ['linerBrush','極細ライナー · 精密輪郭','ink'],
    ['bambooBrush','竹筆 · しなる東洋筆','ink'],
    ['riggerBrush','ライガー筆 · 長毛の細線','ink'],
    ['fanWatercolor','扇形水彩筆 · 分離毛束','paint'],
    ['granulatingWatercolor','粒状水彩 · 顔料沈降','paint'],
    ['dryPigmentBrush','乾燥顔料筆 · 粉体かすれ','sketch'],
    ['sprayInk','インクスプレー · 微粒子飛沫','effects'],
    ['stipplingPencil','点描鉛筆 · 黒鉛粒子','sketch'],
    ['chalkPencil','チョークペンシル · 紙目粒子','sketch'],
    ['softPastelStick','ソフトパステル棒 · 顔料層','sketch'],
    ['spongeMottler','スポンジモトラー · 多孔質塗り','texture'],
    ['paletteScraper','パレットスクレーパー · 絵具引き','paint'],
    ['flatShader','フラットシェーダー · 平筆','paint'],
    ['roundSable','セーブル丸筆 · 天然毛','paint'],
    ['syntheticRound','合成丸筆 · 弾性毛','paint'],
    ['calligraphyBrush','カリグラフィー筆 · 角度変化','ink'],
    ['textureCrayon','テクスチャクレヨン · 蝋顔料','texture'],
    ['inkBleedPen','にじみインクペン · 湿潤拡散','ink']
  ];
  const PROFILES = {
    architectPen:{brushTipShape:'round',paintBlendMode:'source-over',brushAspect:58,paintThickness:1,pigmentLoad:100,pigmentGranulation:0,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:0,paperTexture:'smooth',hardness:100,brushFlow:100,pressureWidthGain:12,pressureProfile:'firm',strokeTaper:0,taperStart:0,taperEnd:0},
    glassNib:{brushTipShape:'round',paintBlendMode:'multiply',brushAspect:70,paintThickness:5,pigmentLoad:88,pigmentGranulation:4,wetBleed:10,edgePooling:5,strokeWetness:16,wetMix:7,waterAmount:6,waterSpread:4,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:2,paperTexture:'vellumSmooth'},
    brushMarker:{brushTipShape:'flat',paintBlendMode:'multiply',brushAspect:145,paintThickness:13,pigmentLoad:92,pigmentGranulation:8,wetBleed:22,edgePooling:7,strokeWetness:32,wetMix:18,waterAmount:14,waterSpread:10,bristleCount:8,bristleSpread:40,bristleStiffness:72,edgeRoughness:5,paperTexture:'bristol'},
    waterBrush:{brushTipShape:'round',paintBlendMode:'multiply',brushAspect:104,paintThickness:6,pigmentLoad:44,pigmentGranulation:28,wetBleed:72,edgePooling:35,strokeWetness:92,wetMix:75,waterAmount:94,waterSpread:86,bristleCount:12,bristleSpread:45,bristleStiffness:34,edgeRoughness:12,paperTexture:'cottonCold'},
    linerBrush:{brushTipShape:'round',paintBlendMode:'source-over',brushAspect:52,paintThickness:4,pigmentLoad:100,pigmentGranulation:0,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:0,paperTexture:'smooth'},
    bambooBrush:{brushTipShape:'round',paintBlendMode:'multiply',brushAspect:125,paintThickness:15,pigmentLoad:86,pigmentGranulation:28,wetBleed:20,edgePooling:18,strokeWetness:48,wetMix:26,waterAmount:36,waterSpread:24,bristleCount:18,bristleSpread:48,bristleStiffness:74,edgeRoughness:18,paperTexture:'kozo'},
    riggerBrush:{brushTipShape:'round',paintBlendMode:'multiply',brushAspect:42,paintThickness:7,pigmentLoad:80,pigmentGranulation:18,wetBleed:12,edgePooling:8,strokeWetness:34,wetMix:16,waterAmount:20,waterSpread:14,bristleCount:6,bristleSpread:14,bristleStiffness:82,edgeRoughness:7,paperTexture:'coldpress'},
    fanWatercolor:{brushTipShape:'fan',paintBlendMode:'multiply',brushAspect:150,paintThickness:9,pigmentLoad:58,pigmentGranulation:70,wetBleed:58,edgePooling:38,strokeWetness:76,wetMix:60,waterAmount:74,waterSpread:66,bristleCount:28,bristleSpread:94,bristleStiffness:42,edgeRoughness:32,paperTexture:'coldpress'},
    granulatingWatercolor:{brushTipShape:'round',paintBlendMode:'multiply',brushAspect:112,paintThickness:10,pigmentLoad:76,pigmentGranulation:96,wetBleed:54,edgePooling:52,strokeWetness:74,wetMix:64,waterAmount:66,waterSpread:60,bristleCount:8,bristleSpread:30,bristleStiffness:54,edgeRoughness:35,paperTexture:'rough'},
    dryPigmentBrush:{brushTipShape:'flat',paintBlendMode:'multiply',brushAspect:138,paintThickness:10,pigmentLoad:80,pigmentGranulation:96,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:10,bristleSpread:66,bristleStiffness:92,edgeRoughness:82,paperTexture:'charcoal'},
    sprayInk:{brushTipShape:'soft',paintBlendMode:'multiply',brushAspect:100,paintThickness:0,pigmentLoad:48,pigmentGranulation:35,wetBleed:6,edgePooling:0,strokeWetness:5,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:8,paperTexture:'smooth'},
    stipplingPencil:{brushTipShape:'soft',paintBlendMode:'multiply',brushAspect:110,paintThickness:2,pigmentLoad:74,pigmentGranulation:100,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:72,paperTexture:'graphite'},
    chalkPencil:{brushTipShape:'soft',paintBlendMode:'multiply',brushAspect:88,paintThickness:4,pigmentLoad:76,pigmentGranulation:90,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:80,paperTexture:'charcoalGray'},
    softPastelStick:{brushTipShape:'soft',paintBlendMode:'multiply',brushAspect:132,paintThickness:30,pigmentLoad:86,pigmentGranulation:90,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:84,paperTexture:'pastelVelour'},
    spongeMottler:{brushTipShape:'soft',paintBlendMode:'source-over',brushAspect:150,paintThickness:18,pigmentLoad:62,pigmentGranulation:78,wetBleed:8,edgePooling:3,strokeWetness:20,wetMix:12,waterAmount:16,waterSpread:12,bristleCount:18,bristleSpread:72,bristleStiffness:40,edgeRoughness:86,paperTexture:'canvasFine'},
    paletteScraper:{brushTipShape:'knife',paintBlendMode:'source-over',brushAspect:170,paintThickness:94,pigmentLoad:100,pigmentGranulation:12,wetBleed:0,edgePooling:24,strokeWetness:52,wetMix:28,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:48,paperTexture:'canvasHeavy'},
    flatShader:{brushTipShape:'flat',paintBlendMode:'source-over',brushAspect:160,paintThickness:34,pigmentLoad:86,pigmentGranulation:18,wetBleed:4,edgePooling:4,strokeWetness:22,wetMix:10,waterAmount:8,waterSpread:6,bristleCount:18,bristleSpread:55,bristleStiffness:68,edgeRoughness:12,paperTexture:'canvasFine'},
    roundSable:{brushTipShape:'round',paintBlendMode:'multiply',brushAspect:105,paintThickness:22,pigmentLoad:82,pigmentGranulation:22,wetBleed:20,edgePooling:10,strokeWetness:44,wetMix:25,waterAmount:38,waterSpread:28,bristleCount:16,bristleSpread:26,bristleStiffness:48,edgeRoughness:7,paperTexture:'coldpress'},
    syntheticRound:{brushTipShape:'round',paintBlendMode:'source-over',brushAspect:100,paintThickness:26,pigmentLoad:90,pigmentGranulation:10,wetBleed:7,edgePooling:5,strokeWetness:30,wetMix:12,waterAmount:18,waterSpread:10,bristleCount:12,bristleSpread:16,bristleStiffness:82,edgeRoughness:5,paperTexture:'hotpress'},
    calligraphyBrush:{brushTipShape:'chisel',paintBlendMode:'multiply',brushAspect:155,paintThickness:11,pigmentLoad:92,pigmentGranulation:12,wetBleed:10,edgePooling:5,strokeWetness:18,wetMix:8,waterAmount:10,waterSpread:6,bristleCount:7,bristleSpread:20,bristleStiffness:90,edgeRoughness:4,paperTexture:'vellumSmooth'},
    textureCrayon:{brushTipShape:'square',paintBlendMode:'multiply',brushAspect:128,paintThickness:18,pigmentLoad:80,pigmentGranulation:88,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:72,paperTexture:'pastel'},
    inkBleedPen:{brushTipShape:'round',paintBlendMode:'multiply',brushAspect:88,paintThickness:8,pigmentLoad:78,pigmentGranulation:24,wetBleed:68,edgePooling:42,strokeWetness:74,wetMix:58,waterAmount:70,waterSpread:62,bristleCount:4,bristleSpread:12,bristleStiffness:86,edgeRoughness:12,paperTexture:'kozo'}
  };

  function isPortraitPhone() { return window.innerWidth <= 760 && window.innerHeight >= window.innerWidth; }
  function refOpen(dock) { return !!dock && !dock.hidden && !dock.classList.contains('is-closed'); }
  function syncReferenceGeometry() {
    const dock=$('pf56ReferenceDock'), row=$('pf56StageRow'), stage=$('stage'), button=$('pf60ReferenceToggle');
    if(!dock||!row||!stage)return;
    const open=refOpen(dock), portrait=isPortraitPhone();
    if(dock.hidden===open)dock.hidden=!open;
    dock.inert=!open;
    dock.setAttribute('aria-hidden',String(!open));
    dock.style.pointerEvents=open?'':'none';
    row.classList.toggle('pf61-reference-closed',!open);
    row.classList.toggle('pf61-reference-open',open);
    row.dataset.pf61Orientation=portrait?'portrait':(window.innerWidth<=760?'landscape':'desktop');
    stage.classList.toggle('pf61-reference-stage-expanded',!open);
    if(button){button.hidden=!portrait;button.classList.toggle('is-open',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'お手本パネルを閉じる':'お手本パネルを開く');}
    document.body.classList.toggle('pf61-reference-portrait',portrait);
    document.body.classList.toggle('pf61-reference-visible',open);
  }

  function safeRecent() {
    try { const data=JSON.parse(localStorage.getItem(RECENT_KEY)||'[]'); return Array.isArray(data)?data.filter(x=>NEW_BRUSHES.some(b=>b[0]===x)).slice(0,8):[]; }
    catch (_) { return []; }
  }
  let recent=safeRecent();
  function saveRecent() { try { localStorage.setItem(RECENT_KEY,JSON.stringify(recent.slice(0,8))); } catch (_) {} }
  function applyMaterialPreset(id) {
    const profile=PROFILES[id]; if(!profile)return;
    for(const [control,value] of Object.entries(profile)) api()?.setControl?.(control,value);
  }
  function recordBrush(id) {
    if(!NEW_BRUSHES.some(item=>item[0]===id))return;
    recent=[id,...recent.filter(item=>item!==id)].slice(0,8);saveRecent();renderRecent();
    applyMaterialPreset(id);
  }
  function mountNewBrushes() {
    const select=$('brushPreset'); if(!select)return;
    let group=select.querySelector('optgroup[data-pf61-brushes]');
    if(!group){group=document.createElement('optgroup');group.label='NEW · 追加画材 v61';group.dataset.pf61Brushes='1';select.appendChild(group);}
    for(const [id,label] of NEW_BRUSHES){if(!select.querySelector(`option[value="${id}"]`)){const option=document.createElement('option');option.value=id;option.textContent=label;group.appendChild(option);}}
    const parent=select.parentElement;
    if(parent&&!$('pf61RecentBrushes')){
      const wrap=document.createElement('div');wrap.id='pf61RecentBrushes';wrap.className='pf61-recent-brushes';wrap.setAttribute('aria-label','最近使った画材');
      const head=document.createElement('div');head.className='pf61-recent-head';head.innerHTML='<span>最近の画材</span><small>Alt + 1〜8 で選択</small>';
      const chips=document.createElement('div');chips.className='pf61-recent-chips';chips.id='pf61RecentBrushChips';wrap.append(head,chips);parent.insertAdjacentElement('afterend',wrap);
    }
    select.addEventListener('change',()=>recordBrush(select.value));
    renderRecent();
  }
  function renderRecent() {
    const chips=$('pf61RecentBrushChips'),select=$('brushPreset'); if(!chips||!select)return;
    chips.replaceChildren();
    recent.forEach((id,index)=>{
      const item=NEW_BRUSHES.find(b=>b[0]===id);if(!item)return;
      const button=document.createElement('button');button.type='button';button.className='pf61-recent-chip';button.textContent=`${index+1} ${item[1].split(' · ')[0]}`;button.title=item[1];button.setAttribute('aria-pressed',String(select.value===id));
      button.addEventListener('click',()=>{api()?.setBrushPreset?.(id);});chips.appendChild(button);
    });
    if(!recent.length){const hint=document.createElement('span');hint.className='pf61-recent-empty';hint.textContent='追加画材を選ぶとここに固定されます';chips.appendChild(hint);}
  }
  function handleShortcuts(event) {
    if(!event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    if(!/^[1-8]$/.test(event.key))return;
    if(/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(event.target?.tagName)||event.target?.isContentEditable)return;
    const id=recent[Number(event.key)-1];if(!id)return;
    event.preventDefault();api()?.setBrushPreset?.(id);
  }
  function mountReferenceObserver() {
    const dock=$('pf56ReferenceDock');if(!dock)return;
    const observer=new MutationObserver(syncReferenceGeometry);
    observer.observe(dock,{attributes:true,attributeFilter:['hidden','class']});
    document.addEventListener('click',event=>{
      if(event.target.closest('[data-pf56-ref-hide]'))requestAnimationFrame(syncReferenceGeometry);
      if(event.target.closest('#pf56ReferenceToggle,#pf60ReferenceToggle'))requestAnimationFrame(syncReferenceGeometry);
    },true);
    window.addEventListener('resize',syncReferenceGeometry,{passive:true});
    window.addEventListener('orientationchange',()=>setTimeout(syncReferenceGeometry,60),{passive:true});
    window.addEventListener('pf:reference-desk-opened',syncReferenceGeometry);
    window.addEventListener('pf:reference-desk-closed',syncReferenceGeometry);
    requestAnimationFrame(syncReferenceGeometry);
    window.PF_STUDIO_V61_REFERENCE_OBSERVER=observer;
  }

  function audit() {
    const select=$('brushPreset');
    return {version:RELEASE,brushCount:select?.options.length||0,newBrushCount:NEW_BRUSHES.length,recentCount:recent.length,portrait:isPortraitPhone(),referenceOpen:refOpen($('pf56ReferenceDock')),referenceButton:!!$('pf60ReferenceToggle'),world:api()?.getInfiniteCanvasState?.()||null};
  }
  function boot() {
    if(!api()||!document.body)return false;
    mountNewBrushes();mountReferenceObserver();document.addEventListener('keydown',handleShortcuts);
    const select=$('brushPreset');if(select&&NEW_BRUSHES.some(b=>b[0]===select.value))recordBrush(select.value);
    syncReferenceGeometry();
    window.PF_STUDIO_V61=Object.freeze({version:RELEASE,addedBrushes:NEW_BRUSHES.length,recipes:Object.keys(PROFILES).length,audit});
    window.dispatchEvent(new CustomEvent('pf:studio-v61-ready',{detail:audit()}));
    return true;
  }
  if(!boot())document.addEventListener('DOMContentLoaded',boot,{once:true});
})();
