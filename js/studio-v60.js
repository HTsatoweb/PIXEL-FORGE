/* PIXEL FORGE STUDIO v60: mobile reference desk, material recipes, world navigator and live diagnostics. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const api = () => window.PF_STUDIO_API;
  const PREF_KEY = 'pf60-reference-open';
  const RECIPES = [
    ['gpen','Gペン・高密度インク',{brushPreset:'gpen',brushTipShape:'round',paintBlendMode:'source-over',brushAspect:78,paintThickness:10,pigmentLoad:100,pigmentGranulation:0,wetBleed:0,edgePooling:0,strokeWetness:4,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:2,bristleSpread:8,bristleStiffness:95,edgeRoughness:2,paperTexture:'bristol'}],
    ['mappingPen','製図ペン・均一線',{brushPreset:'mappingPen',brushTipShape:'round',paintBlendMode:'source-over',brushAspect:65,paintThickness:5,pigmentLoad:100,pigmentGranulation:0,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:0,paperTexture:'bristol'}],
    ['fountain','万年筆・紙上インク',{brushPreset:'fountain',brushTipShape:'chisel',paintBlendMode:'multiply',brushAspect:74,paintThickness:8,pigmentLoad:90,pigmentGranulation:8,wetBleed:12,edgePooling:6,strokeWetness:15,wetMix:7,waterAmount:8,waterSpread:7,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:3,paperTexture:'vellumSmooth'}],
    ['pencil2B','鉛筆 2B・木炭紙',{brushPreset:'pencil2B',brushTipShape:'soft',paintBlendMode:'multiply',brushAspect:92,paintThickness:0,pigmentLoad:68,pigmentGranulation:86,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:48,paperTexture:'graphite'}],
    ['softGraphite','軟質黒鉛・粉体',{brushPreset:'softGraphite',brushTipShape:'soft',paintBlendMode:'multiply',brushAspect:110,paintThickness:4,pigmentLoad:78,pigmentGranulation:94,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:72,paperTexture:'graphite'}],
    ['coloredPencil','色鉛筆・重ね塗り',{brushPreset:'coloredPencil',brushTipShape:'round',paintBlendMode:'multiply',brushAspect:88,paintThickness:4,pigmentLoad:72,pigmentGranulation:68,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:42,paperTexture:'pastel'}],
    ['charcoal','木炭・荒い紙目',{brushPreset:'charcoal',brushTipShape:'soft',paintBlendMode:'multiply',brushAspect:120,paintThickness:3,pigmentLoad:86,pigmentGranulation:98,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:85,paperTexture:'charcoal'}],
    ['chalk','チョーク・粉の定着',{brushPreset:'chalk',brushTipShape:'square',paintBlendMode:'source-over',brushAspect:125,paintThickness:13,pigmentLoad:78,pigmentGranulation:88,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:92,paperTexture:'charcoalGray'}],
    ['pastel','ソフトパステル・ベルベット',{brushPreset:'pastel',brushTipShape:'soft',paintBlendMode:'multiply',brushAspect:135,paintThickness:22,pigmentLoad:82,pigmentGranulation:88,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:86,paperTexture:'pastelVelour'}],
    ['oilPastel','オイルパステル・ワックス',{brushPreset:'oilPastel',brushTipShape:'flat',paintBlendMode:'source-over',brushAspect:140,paintThickness:76,pigmentLoad:100,pigmentGranulation:54,wetBleed:0,edgePooling:0,strokeWetness:8,wetMix:5,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:58,paperTexture:'pastel'}],
    ['watercolorBloom','透明水彩・にじみ',{brushPreset:'watercolorBloom',brushTipShape:'round',paintBlendMode:'multiply',brushAspect:118,paintThickness:15,pigmentLoad:68,pigmentGranulation:78,wetBleed:84,edgePooling:74,strokeWetness:90,wetMix:82,waterAmount:88,waterSpread:82,bristleCount:5,bristleSpread:44,bristleStiffness:45,edgeRoughness:24,paperTexture:'cottonCold'}],
    ['roundWatercolor','透明水彩・標準',{brushPreset:'roundWatercolor',brushTipShape:'round',paintBlendMode:'multiply',brushAspect:105,paintThickness:14,pigmentLoad:72,pigmentGranulation:60,wetBleed:55,edgePooling:48,strokeWetness:70,wetMix:62,waterAmount:68,waterSpread:58,bristleCount:8,bristleSpread:34,bristleStiffness:54,edgeRoughness:24,paperTexture:'coldpress'}],
    ['dryBrush','ドライブラシ・かすれ',{brushPreset:'dryBrush',brushTipShape:'flat',paintBlendMode:'source-over',brushAspect:150,paintThickness:38,pigmentLoad:42,pigmentGranulation:82,wetBleed:0,edgePooling:0,strokeWetness:14,wetMix:4,waterAmount:8,waterSpread:5,bristleCount:22,bristleSpread:76,bristleStiffness:88,edgeRoughness:72,paperTexture:'canvasHeavy'}],
    ['gouache','ガッシュ・不透明水彩',{brushPreset:'gouache',brushTipShape:'flat',paintBlendMode:'source-over',brushAspect:138,paintThickness:63,pigmentLoad:94,pigmentGranulation:32,wetBleed:8,edgePooling:9,strokeWetness:34,wetMix:12,waterAmount:26,waterSpread:18,bristleCount:14,bristleSpread:48,bristleStiffness:68,edgeRoughness:18,paperTexture:'hotpress'}],
    ['bristleOil','油彩・剛毛筆',{brushPreset:'bristleOil',brushTipShape:'flat',paintBlendMode:'source-over',brushAspect:142,paintThickness:92,pigmentLoad:100,pigmentGranulation:28,wetBleed:0,edgePooling:12,strokeWetness:62,wetMix:34,waterAmount:0,waterSpread:0,bristleCount:28,bristleSpread:64,bristleStiffness:90,edgeRoughness:35,paperTexture:'canvasLinen'}],
    ['paletteKnife','油彩・ペインティングナイフ',{brushPreset:'paletteKnife',brushTipShape:'knife',paintBlendMode:'source-over',brushAspect:170,paintThickness:100,pigmentLoad:100,pigmentGranulation:14,wetBleed:0,edgePooling:24,strokeWetness:58,wetMix:30,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:44,paperTexture:'canvasHeavy'}],
    ['marker','アルコールマーカー',{brushPreset:'marker',brushTipShape:'chisel',paintBlendMode:'multiply',brushAspect:160,paintThickness:8,pigmentLoad:92,pigmentGranulation:4,wetBleed:28,edgePooling:10,strokeWetness:28,wetMix:12,waterAmount:12,waterSpread:15,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:4,paperTexture:'bristol'}],
    ['sumi','墨・濃墨',{brushPreset:'sumi',brushTipShape:'round',paintBlendMode:'multiply',brushAspect:112,paintThickness:8,pigmentLoad:100,pigmentGranulation:38,wetBleed:24,edgePooling:18,strokeWetness:32,wetMix:18,waterAmount:28,waterSpread:26,bristleCount:12,bristleSpread:48,bristleStiffness:68,edgeRoughness:12,paperTexture:'kozo'}],
    ['drySumi','墨・かすれ筆',{brushPreset:'drySumi',brushTipShape:'flat',paintBlendMode:'multiply',brushAspect:158,paintThickness:6,pigmentLoad:42,pigmentGranulation:86,wetBleed:6,edgePooling:4,strokeWetness:8,wetMix:2,waterAmount:5,waterSpread:4,bristleCount:20,bristleSpread:78,bristleStiffness:90,edgeRoughness:68,paperTexture:'rice'}],
    ['inkWash','墨彩・淡墨',{brushPreset:'inkWash',brushTipShape:'round',paintBlendMode:'multiply',brushAspect:116,paintThickness:4,pigmentLoad:34,pigmentGranulation:34,wetBleed:72,edgePooling:28,strokeWetness:80,wetMix:66,waterAmount:82,waterSpread:75,bristleCount:8,bristleSpread:38,bristleStiffness:48,edgeRoughness:12,paperTexture:'handmade'}],
    ['airbrush','エアブラシ・微粒子',{brushPreset:'airbrush',brushTipShape:'soft',paintBlendMode:'source-over',brushAspect:100,paintThickness:0,pigmentLoad:34,pigmentGranulation:8,wetBleed:0,edgePooling:0,strokeWetness:0,wetMix:0,waterAmount:0,waterSpread:0,bristleCount:1,bristleSpread:0,bristleStiffness:100,edgeRoughness:4,paperTexture:'smooth'}],
    ['blenderBrush','ブレンダー・色伸ばし',{brushPreset:'blenderBrush',brushTipShape:'flat',paintBlendMode:'auto',brushAspect:122,paintThickness:24,pigmentLoad:8,pigmentGranulation:0,wetBleed:10,edgePooling:0,strokeWetness:60,wetMix:84,waterAmount:46,waterSpread:40,bristleCount:16,bristleSpread:52,bristleStiffness:58,edgeRoughness:10,paperTexture:'canvasFine'}],
    ['hakeBrush','平刷毛・広い水含み',{brushPreset:'hakeBrush',brushTipShape:'flat',paintBlendMode:'multiply',brushAspect:170,paintThickness:8,pigmentLoad:34,pigmentGranulation:28,wetBleed:62,edgePooling:24,strokeWetness:88,wetMix:72,waterAmount:85,waterSpread:78,bristleCount:30,bristleSpread:70,bristleStiffness:22,edgeRoughness:14,paperTexture:'cottonCold'}],
    ['mopBrush','モップ筆・水含み',{brushPreset:'mopBrush',brushTipShape:'round',paintBlendMode:'multiply',brushAspect:116,paintThickness:7,pigmentLoad:42,pigmentGranulation:24,wetBleed:78,edgePooling:55,strokeWetness:96,wetMix:84,waterAmount:95,waterSpread:90,bristleCount:28,bristleSpread:60,bristleStiffness:18,edgeRoughness:9,paperTexture:'cottonCold'}],
    ['fanBrush','扇形筆・毛先分離',{brushPreset:'fanBrush',brushTipShape:'fan',paintBlendMode:'source-over',brushAspect:145,paintThickness:30,pigmentLoad:76,pigmentGranulation:34,wetBleed:5,edgePooling:2,strokeWetness:20,wetMix:6,waterAmount:10,waterSpread:5,bristleCount:30,bristleSpread:95,bristleStiffness:88,edgeRoughness:42,paperTexture:'canvasFine'}]
  ];
  const byId = new Map(RECIPES.map(([id,label,settings]) => [id,{id,label,settings}]));
  function setDock(open) {
    const dock=$('pf56ReferenceDock'),trigger=$('pf56ReferenceToggle');
    if(!dock)return;
    const isOpen=!dock.hidden&&!dock.classList.contains('is-closed');
    if(open!==isOpen)trigger?.click();
  }
  function isPortraitPhone(){return window.innerWidth<=760 && window.innerHeight>=window.innerWidth;}
  function ensureMobileReferenceButton(){
    const stage=$('stage');if(!stage||$('pf60ReferenceToggle'))return;
    const button=document.createElement('button');button.type='button';button.id='pf60ReferenceToggle';button.className='pf60-reference-fab';button.textContent='お手本';button.setAttribute('aria-controls','pf56ReferenceDock');button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','お手本パネルを開閉');
    button.addEventListener('click',()=>{const dock=$('pf56ReferenceDock');setDock(!!dock?.hidden||dock?.classList.contains('is-closed'));syncReferenceUI(true);});
    stage.appendChild(button);
  }
  function syncReferenceUI(persist=false){
    const portrait=isPortraitPhone(),button=$('pf60ReferenceToggle'),dock=$('pf56ReferenceDock'),row=$('pf56StageRow');
    document.documentElement.classList.toggle('pf60-mobile-portrait',portrait);
    const open=!!dock&&!dock.hidden&&!dock.classList.contains('is-closed');
    if(dock){dock.hidden=!open;dock.inert=!open;dock.setAttribute('aria-hidden',String(!open));dock.style.pointerEvents=open?'':'none';dock.classList.toggle('is-open',open);dock.classList.toggle('is-closed',!open);}
    if(row){row.classList.toggle('pf59-reference-closed',!open);row.classList.toggle('pf59-reference-open',open);}
    if(button){button.hidden=!portrait;button.textContent=open?'お手本を閉じる':'お手本を表示';button.setAttribute('aria-expanded',String(open));button.classList.toggle('is-open',open);}
    if(persist&&dock){try{localStorage.setItem(PREF_KEY,open?'open':'closed');}catch(_){}}
  }
  function mountMaterialRecipes(){
    const toolbar=document.querySelector('.contextbar');if(!toolbar||$('pf60MaterialRecipes'))return;
    const wrap=document.createElement('label');wrap.className='pf60-recipe-control';wrap.innerHTML='<span>画材レシピ</span><select id="pf60MaterialRecipes" aria-label="画材の物理レシピ"><option value="">素材別プリセットを選択</option></select>';
    const select=wrap.querySelector('select');for(const [id,label] of RECIPES){const option=document.createElement('option');option.value=id;option.textContent=label;select.appendChild(option);}
    const apply=document.createElement('button');apply.type='button';apply.className='pf56-toolbar-button';apply.id='pf60ApplyRecipe';apply.textContent='適用';apply.addEventListener('click',()=>{
      const recipe=byId.get(select.value);if(!recipe||!api())return;
      const settings=recipe.settings;for(const [key,value] of Object.entries(settings)){
        const id=key==='brushPreset'?'brushPreset':key;
        const control=$(id);if(!control)continue;
        let v=value;if(control.type==='range'&&typeof value==='number')v=value;
        api().setControl(id,v);
      }
      api().toast?.(`画材レシピを適用: ${recipe.label} · サイズ・色・不透明度は維持`);
    });
    toolbar.append(wrap,apply);
  }
  function addWorldTools(){
    const toolbar=document.querySelector('.contextbar');if(!toolbar||$('pf60WorldTools'))return;
    const group=document.createElement('div');group.id='pf60WorldTools';group.className='pf60-world-tools';
    const origin=document.createElement('button');origin.type='button';origin.className='pf56-toolbar-button';origin.textContent='原点へ';origin.title='ワールド座標の(0,0)へ移動';origin.addEventListener('click',async()=>{const ok=await api()?.goToWorldOrigin?.();if(ok===false)api()?.toast?.('原点へ移動できませんでした');});
    const copy=document.createElement('button');copy.type='button';copy.className='pf56-toolbar-button';copy.textContent='座標コピー';copy.title='現在のワールド範囲をコピー';copy.addEventListener('click',async()=>{const m=api()?.getMetrics?.();if(!m)return;const value=`origin=(${m.worldOriginX}, ${m.worldOriginY}) size=${m.width}x${m.height}`;try{await navigator.clipboard.writeText(value);api()?.toast?.('ワールド座標をコピーしました');}catch(_){api()?.toast?.(value);}});
    const jump=document.createElement('button');jump.type='button';jump.className='pf56-toolbar-button';jump.textContent='座標移動';jump.title='指定したワールド座標付近へ移動';jump.addEventListener('click',async()=>{const m=api()?.getMetrics?.();if(!m?.infiniteCanvas){api()?.toast?.('先に無限ワールドを有効にしてください');return;}const x=prompt('移動先のワールドX座標（px）',String(BigInt(m.worldOriginX)+BigInt(Math.floor(m.width/2))));if(x===null)return;const y=prompt('移動先のワールドY座標（px）',String(BigInt(m.worldOriginY)+BigInt(Math.floor(m.height/2))));if(y===null)return;const ok=await api()?.navigateInfiniteWorld?.(x.trim(),y.trim());if(ok===false)api()?.toast?.('座標へ移動できませんでした');});
    group.append(origin,copy,jump);toolbar.appendChild(group);
  }
  function mountWorldStatus(){
    if($('pf60WorldStatus'))return;
    const status=document.createElement('div');status.id='pf60WorldStatus';status.className='pf60-world-status';status.setAttribute('aria-live','polite');document.body.appendChild(status);
    const update=()=>{const m=api()?.getMetrics?.();if(!m){status.hidden=true;return;}const wc=api()?.getInfiniteCanvasState?.();status.hidden=!m.infiniteCanvas;status.textContent=status.hidden?'':`WORLD  X:${BigInt(m.worldOriginX).toLocaleString()}  Y:${BigInt(m.worldOriginY).toLocaleString()}  ·  ${m.worldChunkSize}px CHUNK  ·  ${wc?.cachedChunks||0} cached`;status.title='画面外チャンクはブラウザー保存領域と作品ファイルに保存されます';};
    update();window.addEventListener('pf:infinite-world-moved',update);window.addEventListener('pf:infinite-world-toggle',update);window.addEventListener('pf:document-created',update);window.addEventListener('pf:document-loaded',update);window.addEventListener('resize',update,{passive:true});
  }
  function keyboardShortcuts(event){
    if(event.defaultPrevented||event.altKey||event.shiftKey||(!event.ctrlKey&&!event.metaKey))return;
    if(/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName)||event.target?.isContentEditable)return;
    const key=event.key.toLowerCase();
    if(event.ctrlKey&&event.altKey&&key==='0'){event.preventDefault();api()?.goToWorldOrigin?.();}
    if(event.ctrlKey&&event.altKey&&key==='c'){event.preventDefault();$('pf60WorldTools')?.querySelector('button:nth-child(2)')?.click();}
  }
  function mount(){
    if(!api()||!document.body)return false;
    ensureMobileReferenceButton();mountMaterialRecipes();addWorldTools();mountWorldStatus();syncReferenceUI();
    const saved=(()=>{try{return localStorage.getItem(PREF_KEY)}catch(_){return null}})();
    if(isPortraitPhone()&&saved!=='closed'){const dock=$('pf56ReferenceDock');if(dock&&(dock.hidden||dock.classList.contains('is-closed')))$('pf56ReferenceToggle')?.click();}
    syncReferenceUI();
    window.addEventListener('pf:document-loaded',()=>{const enabled=!!api()?.getMetrics?.().infiniteCanvas;const b=$('pf56InfiniteToggle');if(b){b.classList.toggle('is-active',enabled);b.setAttribute('aria-pressed',String(enabled));}});
    window.addEventListener('pf:document-created',()=>{const enabled=!!api()?.getMetrics?.().infiniteCanvas;const b=$('pf56InfiniteToggle');if(b){b.classList.toggle('is-active',enabled);b.setAttribute('aria-pressed',String(enabled));}});
    window.addEventListener('pf:reference-desk-opened',()=>syncReferenceUI(true));window.addEventListener('pf:reference-desk-closed',()=>syncReferenceUI(true));
    window.addEventListener('resize',()=>{ensureMobileReferenceButton();syncReferenceUI();},{passive:true});window.addEventListener('orientationchange',()=>setTimeout(()=>{ensureMobileReferenceButton();syncReferenceUI();},100),{passive:true});
    document.addEventListener('keydown',keyboardShortcuts);
    return true;
  }
  if(!mount())document.addEventListener('DOMContentLoaded',()=>mount(),{once:true});
  window.PF_STUDIO_V60=Object.freeze({version:'60.0.0',recipes:RECIPES.length,diagnostics:()=>({portrait:isPortraitPhone(),referenceVisible:!!$('pf56ReferenceDock')&&!$('pf56ReferenceDock').hidden,referenceToggle:!!$('pf60ReferenceToggle'),recipeCount:RECIPES.length,world:api()?.getInfiniteCanvasState?.()||null})});
})();
