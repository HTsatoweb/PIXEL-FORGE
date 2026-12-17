/* PIXEL FORGE STUDIO v62 — 520 actionable setup presets, 20 themes and stable responsive UI. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const api = () => window.PF_STUDIO_API;
  const RELEASE = '62.0.0';
  const DENSITY_KEY = 'pf62-desktop-density';
  const PAGE_SIZE = 72;
  const THEMES = [
    ['aurora','Aurora · オーロラ'],['mint','Mint · ミント'],['coral','Coral · コーラル'],
    ['mocha','Mocha · モカ'],['paper','Paper · ペーパー'],['neon','Neon · ネオン'],
    ['cobalt','Cobalt · コバルト'],['rose','Rose Gold · ローズゴールド'],
    ['arctic','Arctic · アークティック'],['terminal','Terminal · ターミナル']
  ];
  const DENSITIES = [
    ['comfortable','ゆったり'],['balanced','標準'],['compact','コンパクト'],
    ['presentation','大きく見やすく'],['touch','タッチ優先']
  ];
  // [id,label,tip,blend,aspect,thickness,pigment,granulation,bleed,pooling,wetness,wetMix,water,spread,bristles,bristleSpread,stiffness,rough,paper]
  const BASE_BRUSHES = [
    ['gpen','Gペン','round','source-over',78,10,100,2,0,0,4,0,0,0,2,8,95,2,'bristol'],
    ['maru','丸ペン','round','source-over',56,3,100,0,0,0,0,0,0,0,1,0,100,0,'bristol'],
    ['millipen','ミリペン','round','source-over',62,2,100,0,0,0,0,0,0,0,1,0,100,0,'smooth'],
    ['pencilHB','鉛筆 HB','soft','multiply',88,0,62,48,0,0,0,0,0,0,1,0,100,40,'graphite'],
    ['pencil2B','鉛筆 2B','soft','multiply',94,0,74,72,0,0,0,0,0,0,1,0,100,55,'graphite'],
    ['coloredPencil','色鉛筆','round','multiply',92,3,76,64,0,0,0,0,0,0,1,0,100,48,'pastel'],
    ['watercolor','水彩','round','multiply',108,12,70,58,60,42,75,62,78,68,8,40,52,24,'coldpress'],
    ['watercolorBloom','水彩ブルーム','round','multiply',118,15,68,78,84,74,90,82,88,82,5,44,45,24,'cottonCold'],
    ['roundWatercolor','丸筆水彩','round','multiply',105,14,72,60,55,48,70,62,68,58,8,34,54,24,'coldpress'],
    ['acrylic','アクリル筆','flat','source-over',132,62,95,28,4,7,32,14,18,12,16,52,70,16,'canvasFine'],
    ['bristleOil','剛毛油彩','flat','source-over',142,92,100,28,0,12,62,34,0,0,28,64,90,35,'canvasLinen'],
    ['oil','油彩ブラシ','flat','source-over',138,82,100,34,0,10,54,28,0,0,20,58,82,28,'canvasFine'],
    ['gouache','ガッシュ','flat','source-over',138,63,94,32,8,9,34,12,26,18,14,48,68,18,'hotpress'],
    ['dryBrush','ドライブラシ','flat','source-over',150,38,42,82,0,0,14,4,8,5,22,76,88,72,'canvasHeavy'],
    ['marker','アルコールマーカー','chisel','multiply',160,8,92,4,28,10,28,12,12,15,1,0,100,4,'bristol'],
    ['airbrush','エアブラシ','soft','source-over',100,0,34,8,0,0,0,0,0,0,1,0,100,4,'smooth'],
    ['fountain','万年筆','chisel','multiply',74,8,90,8,12,6,15,7,8,7,1,0,100,3,'vellumSmooth'],
    ['brushPen','筆ペン','round','multiply',126,16,90,24,18,14,34,18,26,20,10,44,58,14,'kozo'],
    ['sumi','墨筆','round','multiply',112,8,100,38,24,18,32,18,28,26,12,48,68,12,'kozo'],
    ['drySumi','かすれ墨筆','flat','multiply',158,6,42,86,6,4,8,2,5,4,20,78,90,68,'rice'],
    ['pastel','ソフトパステル','soft','multiply',135,22,82,88,0,0,0,0,0,0,1,0,100,86,'pastelVelour'],
    ['oilPastel','オイルパステル','flat','source-over',140,76,100,54,0,0,8,5,0,0,1,0,100,58,'pastel'],
    ['charcoal','木炭','soft','multiply',128,8,88,96,0,0,0,0,0,0,1,0,100,90,'charcoal'],
    ['chalk','チョーク','square','source-over',125,13,78,88,0,0,0,0,0,0,1,0,100,92,'charcoalGray'],
    ['paletteKnife','ペインティングナイフ','knife','source-over',170,100,100,14,0,24,58,30,0,0,1,0,100,44,'canvasHeavy']
  ];
  const VARIANTS = [
    ['natural','標準',{}],
    ['fine','細密',{aspect:.78,thickness:.76,spread:.78,bristles:-2}],
    ['bold','太線',{aspect:1.18,thickness:1.22,pigment:1.08,bristles:3}],
    ['dry','ドライ',{bleed:.22,pooling:.28,wetness:.28,wetMix:.25,water:.24,granulation:1.22,rough:1.2}],
    ['wet','ウェット',{bleed:1.3,pooling:1.22,wetness:1.28,wetMix:1.24,water:1.28,spread:1.1}],
    ['soft','ソフト',{spread:1.22,stiffness:.68,rough:.78,thickness:.9}],
    ['hard','ハード',{spread:.72,stiffness:1.2,rough:1.12,aspect:.92}],
    ['grain','粒状',{granulation:1.35,rough:1.28,pigment:.94,water:.82}],
    ['smooth','滑らか',{granulation:.32,rough:.28,bleed:.35,pooling:.5,water:.42,wetMix:.55}],
    ['wide','ワイド',{aspect:1.28,spread:1.2,bristles:4,thickness:1.08}]
  ];
  const clamp = (v,min,max) => Math.max(min,Math.min(max,Math.round(v)));
  const brushProfiles = [];
  for (const b of BASE_BRUSHES) {
    for (const v of VARIANTS) {
      const [id,label,tip,blend,aspect,thickness,pigment,granulation,bleed,pooling,wetness,wetMix,water,spread,bristles,bristleSpread,stiffness,rough,paper] = b;
      const m=v[2];
      const num=(key,base,min=0,max=100)=>clamp(base*(m[key]||1)+(typeof m[key]==='number'&&['bristles'].includes(key)?0:0),min,max);
      const profile={
        brushPreset:id,brushTipShape:tip,paintBlendMode:blend,
        brushAspect:clamp(aspect*(m.aspect||1),25,175),
        paintThickness:clamp(thickness*(m.thickness||1),0,100),
        pigmentLoad:clamp(pigment*(m.pigment||1),0,100),
        pigmentGranulation:clamp(granulation*(m.granulation||1),0,100),
        wetBleed:clamp(bleed*(m.bleed||1),0,100),edgePooling:clamp(pooling*(m.pooling||1),0,100),
        strokeWetness:clamp(wetness*(m.wetness||1),0,100),wetMix:clamp(wetMix*(m.wetMix||1),0,100),
        waterAmount:clamp(water*(m.water||1),0,100),waterSpread:clamp(spread*(m.spread||1),0,100),
        bristleCount:clamp(bristles+(m.bristles||0),1,30),bristleSpread:clamp(bristleSpread*(m.spread||1),0,100),
        bristleStiffness:clamp(stiffness*(m.stiffness||1),0,100),edgeRoughness:clamp(rough*(m.rough||1),0,100),paperTexture:paper
      };
      brushProfiles.push({id:`${id}-${v[0]}`,category:'brush',title:`${label} · ${v[1]}`,description:`${label}をベースに${v[1]}の筆先・水分・顔料・紙目を調整`,settings:profile,search:`${id} ${label} ${v[0]} ${v[1]} ${paper}`});
    }
  }
  const hsl=(h,s,l)=>{
    h=((h%360)+360)%360;s=Math.max(0,Math.min(100,s))/100;l=Math.max(0,Math.min(100,l))/100;
    const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let r=0,g=0,b=0;
    if(h<60)[r,g,b]=[c,x,0];else if(h<120)[r,g,b]=[x,c,0];else if(h<180)[r,g,b]=[0,c,x];else if(h<240)[r,g,b]=[0,x,c];else if(h<300)[r,g,b]=[x,0,c];else[r,g,b]=[c,0,x];
    return '#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');
  };
  const PALETTE_SCHEMES=[
    ['補色','complementary',[0,28,180,208,330]],['類似色','analogous',[0,24,-24,48,-48]],['三角色','triadic',[0,120,240,24,-24]],
    ['分裂補色','split',[0,150,210,28,-28]],['モノクローム','mono',[0,0,0,0,0]],['アース','earth',[0,18,-24,42,-42]],
    ['パステル','pastel',[0,26,-26,52,-52]],['ネオン','neon',[0,72,144,216,288]],['ヴィンテージ','vintage',[0,30,-30,55,-55]],['寒色','cool',[0,22,-22,46,-46]]
  ];
  const palettes=[];
  for(let s=0;s<PALETTE_SCHEMES.length;s++)for(let i=0;i<12;i++){
    const [label,key,offsets]=PALETTE_SCHEMES[s],h=(s*33+i*17+8)%360;
    const satBase=[72,64,56,66,0,38,52,100,44,58][s],lightBase=[49,47,46,48,50,43,78,52,54,48][s];
    const colors=offsets.map((offset,j)=>{
      const ss=key==='mono'?satBase:clamp(satBase+(j%2?8:-4),22,100);
      const ll=key==='mono'?clamp(lightBase+(j-2)*13,14,88):clamp(lightBase+(j===0?0:(j%2?10:-10)),20,82);
      return hsl(h+offset,ss,ll);
    });
    palettes.push({id:`palette-${s}-${i}`,category:'palette',title:`${label}パレット ${String(i+1).padStart(2,'0')}`,description:`${label}・5色構成 · 基準色相 ${h}°`,colors,search:`${label} ${key} palette ${h}`});
  }
  const CANVAS_FAMILIES=[
    ['スクエア','square',1024,1024,300],['イラスト縦','portrait',1080,1440,300],['イラスト横','landscape',1600,900,300],
    ['ワイド','wide',1920,800,150],['ストーリー','story',1080,1920,150],['ポスター','poster',2480,3508,300],
    ['B5原稿','b5',2150,3035,350],['漫画原稿','comic',2400,3600,600],['バナー','banner',2560,720,150],['4K UHD','uhd',3840,2160,150]
  ];
  const SCALES=[.5,.625,.75,.875,1,1.125,1.25,1.375,1.5,1.75];
  const canvasProfiles=[];
  for(const f of CANVAS_FAMILIES)for(const scale of SCALES){
    const [,key,bw,bh,dpi]=f;let w=Math.round(bw*scale),h=Math.round(bh*scale);
    const factor=Math.min(1,12000/w,12000/h,Math.sqrt(20000000/(w*h)));w=Math.max(64,Math.floor(w*factor));h=Math.max(64,Math.floor(h*factor));
    canvasProfiles.push({id:`canvas-${key}-${Math.round(scale*1000)}`,category:'canvas',title:`${f[0]} · ${scale.toFixed(3).replace(/0+$/,'').replace(/\.$/,'')}×`,description:`${w.toLocaleString()} × ${h.toLocaleString()} px · ${dpi} DPI`,width:w,height:h,dpi,search:`${f[0]} ${w} ${h} ${dpi} dpi ${key}`});
  }
  const workspaceProfiles=[];
  for(const theme of THEMES)for(const density of DENSITIES){
    const idx=workspaceProfiles.length;
    workspaceProfiles.push({id:`workspace-${theme[0]}-${density[0]}`,category:'workspace',title:`${theme[1].split(' · ')[0]} · ${density[1]}`,description:`テーマとUI密度をまとめて設定 · ${density[1]}`,theme:theme[0],density:density[0],scale:density[0]==='presentation'?115:density[0]==='compact'?95:density[0]==='touch'?105:100,quality:density[0]==='compact'?'performance':density[0]==='presentation'?'fidelity':'balanced',search:`${theme[1]} ${density[1]} ${theme[0]} ${density[0]} ${idx}`});
  }
  const CATALOG=[...brushProfiles,...palettes,...canvasProfiles,...workspaceProfiles];
  const CATEGORY_LABELS={brush:'画材レシピ 250',palette:'カラーパレット 120',canvas:'キャンバス 100',workspace:'ワークスペース 50'};
  let currentCategory='all',query='',shown=PAGE_SIZE,previousFocus=null;
  const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function applyDensity(value,persist=true){
    const valid=DENSITIES.some(item=>item[0]===value)?value:'balanced';
    for(const item of DENSITIES)document.body.classList.toggle(`pf62-density-${item[0]}`,item[0]===valid);
    const control=$('pf62DesktopDensity');if(control&&control.value!==valid)control.value=valid;
    if(persist){try{localStorage.setItem(DENSITY_KEY,valid)}catch(_){} }
    return valid;
  }
  function applyBrush(profile){
    const bridge=api();if(!bridge||!profile)return false;
    if(!bridge.setBrushPreset(profile.settings.brushPreset))return false;
    const failed=[];
    for(const [id,value] of Object.entries(profile.settings))if(id!=='brushPreset'&&bridge.setControl(id,value)!==true)failed.push(id);
    if(failed.length){bridge.toast?.(`画材の一部設定を適用できませんでした: ${failed.join(', ')}`);return false;}
    if(bridge.setTool?.('brush')===false)return false;
    bridge.toast?.(`画材レシピ適用 · ${profile.title}`);
    return true;
  }
  function applyWorkspace(profile){
    const bridge=api();if(!bridge||!profile)return false;
    const okTheme=bridge.setAppTheme?.(profile.theme)===true;
    const okScale=bridge.setAppUiScale?.(profile.scale)===true;
    const okDensity=!!applyDensity(profile.density,true);
    const okQuality=bridge.setControl('renderQuality',profile.quality)===true;
    if(!(okTheme&&okScale&&okDensity&&okQuality)){bridge.toast?.('ワークスペースの一部設定を適用できませんでした。接続診断を確認してください');return false;}
    try{localStorage.setItem('pf62-last-workspace',profile.id)}catch(_){}
    bridge.toast?.(`ワークスペース適用 · ${profile.title}`);
    return true;
  }
  function makeCard(item){
    const card=document.createElement('article');card.className='pf62-card';card.dataset.category=item.category;
    if(item.category==='palette'){
      const head=document.createElement('div');head.className='pf62-card-main';const title=document.createElement('strong');title.textContent=item.title;const desc=document.createElement('small');desc.textContent=item.description;head.append(title);const chips=document.createElement('div');chips.className='pf62-palette-chips';
      item.colors.forEach((color,index)=>{const btn=document.createElement('button');btn.type='button';btn.className='pf62-palette-chip';btn.style.background=color;btn.title=`${color} · 色${index+1}を適用`;btn.setAttribute('aria-label',`${item.title} ${color} を前景色に設定`);btn.dataset.action='color';btn.dataset.color=color;chips.appendChild(btn)});
      card.append(head,desc,chips);return card;
    }
    const title=document.createElement('strong');title.textContent=item.title;const desc=document.createElement('small');desc.textContent=item.description;
    const action=document.createElement('button');action.type='button';action.textContent=item.category==='canvas'?'新規キャンバスに使う':item.category==='workspace'?'このUIに適用':'この画材を使う';action.dataset.action=item.category;action.dataset.id=item.id;
    const foot=document.createElement('div');foot.className='pf62-card-main';foot.append(action);card.append(title,desc,foot);return card;
  }
  function filteredItems(){
    const q=query.trim().toLocaleLowerCase();return CATALOG.filter(item=>(currentCategory==='all'||item.category===currentCategory)&&(!q||(item.title+' '+item.description+' '+item.search).toLocaleLowerCase().includes(q)));
  }
  function render(){
    const grid=$('pf62CatalogGrid'),meta=$('pf62CatalogMeta'),more=$('pf62CatalogMore');if(!grid)return;
    const items=filteredItems(),visible=items.slice(0,shown);grid.replaceChildren();visible.forEach(item=>grid.appendChild(makeCard(item)));
    if(meta)meta.textContent=`${items.length.toLocaleString()} 件中 ${visible.length.toLocaleString()} 件を表示 · 520件の実行可能プリセット`;
    const categorySelect=$('pf62CatalogCategory');if(categorySelect&&categorySelect.value!==currentCategory)categorySelect.value=currentCategory;
    if(more)more.hidden=visible.length>=items.length;
    document.querySelectorAll('[data-pf62-category]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.pf62Category===currentCategory)));
  }
  function openCatalog(){
    const modal=$('pf62CatalogModal');if(!modal)return;
    previousFocus=document.activeElement;modal.hidden=false;modal.setAttribute('aria-hidden','false');document.body.classList.add('pf62-catalog-open');
    currentCategory='all';query='';shown=PAGE_SIZE;const search=$('pf62CatalogSearch');if(search)search.value='';const categorySelect=$('pf62CatalogCategory');if(categorySelect)categorySelect.value='all';render();requestAnimationFrame(()=>search?.focus());
  }
  function closeCatalog(){const modal=$('pf62CatalogModal');if(!modal)return;modal.hidden=true;modal.setAttribute('aria-hidden','true');document.body.classList.remove('pf62-catalog-open');previousFocus?.focus?.();}
  function applyCanvas(item){
    closeCatalog();$('settingsClose')?.click();
    requestAnimationFrame(()=>{
      $('newBtn')?.click();
      const set=(id,value)=>{const el=$(id);if(el)el.value=String(value)};
      set('newWidth',item.width);set('newHeight',item.height);set('newDpi',item.dpi);set('newBackground','white');set('newPreset','custom');
      api()?.toast?.(`キャンバステンプレート設定 · ${item.width} × ${item.height} px · 作成ボタンで確定`);
    });
  }
  function handleAction(event){
    const target=event.target.closest('[data-action]');if(!target)return;
    const action=target.dataset.action;
    if(action==='color'){api()?.setColor?.(target.dataset.color);api()?.toast?.(`前景色 ${target.dataset.color} を設定しました`);return;}
    const item=CATALOG.find(entry=>entry.id===target.dataset.id);if(!item)return;
    if(action==='brush')applyBrush(item);
    else if(action==='canvas')applyCanvas(item);
    else if(action==='workspace')applyWorkspace(item);
  }
  function mount(){
    const modal=$('pf62CatalogModal');if(!modal||modal.dataset.ready)return false;modal.dataset.ready='1';
    $('pf62CatalogOpen')?.addEventListener('click',openCatalog);
    $('pf62CatalogClose')?.addEventListener('click',closeCatalog);
    $('pf62CatalogGrid')?.addEventListener('click',handleAction);
    $('pf62CatalogSearch')?.addEventListener('input',event=>{query=event.target.value;shown=PAGE_SIZE;render()});
    $('pf62CatalogCategory')?.addEventListener('change',event=>{currentCategory=event.target.value;shown=PAGE_SIZE;render()});
    $('pf62CatalogMore')?.addEventListener('click',()=>{shown+=PAGE_SIZE;render()});
    $('pf62CatalogTabs')?.addEventListener('click',event=>{const button=event.target.closest('[data-pf62-category]');if(!button)return;currentCategory=button.dataset.pf62Category;shown=PAGE_SIZE;render()});
    modal.addEventListener('click',event=>{if(event.target===modal)closeCatalog()});
    document.addEventListener('keydown',event=>{if(modal.hidden)return;if(event.key==='Escape'){event.preventDefault();closeCatalog();}});
    const density=$('pf62DesktopDensity');if(density){let saved='balanced';try{saved=localStorage.getItem(DENSITY_KEY)||saved}catch(_){}const activeDensity=applyDensity(saved,false);density.value=activeDensity;density.addEventListener('change',()=>applyDensity(density.value,true));}
    window.PF_STUDIO_V62=Object.freeze({version:RELEASE,totalPresets:CATALOG.length,counts:{brush:brushProfiles.length,palette:palettes.length,canvas:canvasProfiles.length,workspace:workspaceProfiles.length},themes:THEMES.map(item=>item[0]),openCatalog,audit:()=>{const profileControlIds=[...new Set(brushProfiles.flatMap(item=>Object.keys(item.settings)))];const missingProfileControls=profileControlIds.filter(id=>!$(id));return{version:RELEASE,presetCount:CATALOG.length,counts:{brush:brushProfiles.length,palette:palettes.length,canvas:canvasProfiles.length,workspace:workspaceProfiles.length},themeCount:THEMES.length,selectedTheme:document.documentElement.dataset.pfTheme||'midnight',density:DENSITIES.find(item=>document.body.classList.contains('pf62-density-'+item[0]))?.[0]||null,duplicateIds:CATALOG.length-new Set(CATALOG.map(item=>item.id)).size,allBrushesExist:brushProfiles.every(item=>!!$('brushPreset')?.querySelector(`option[value="${item.settings.brushPreset}"]`)),profileControlCount:profileControlIds.length,missingProfileControls,canvasWithinLimits:canvasProfiles.every(item=>item.width<=12000&&item.height<=12000&&item.width*item.height<=20000000)}}});
    return true;
  }
  if(!mount())document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
