/* PIXEL FORGE STUDIO v83 — per-mode painter's palette and pigment mixer.
   Uses the existing studio color API and v78 pigment math. Each workspace keeps
   its own palette preferences; no artwork, camera media, or project DB is rewritten. */
(() => {
  'use strict';
  if (window.PF_MODE_PALETTE_V83) return;

  const STORAGE_PREFIX = 'pf-mode-palette-v83:';
  const MODES = {
    beginner: {
      title: 'はじめて · ベーシック',
      groups: [
        ['基本色', [['白','#FFFFFF'],['黒','#171923'],['赤','#E43B45'],['橙','#F28B32'],['黄','#F3CF45'],['緑','#39A86B'],['青','#3478D4'],['紫','#8756B5']]],
        ['やさしい色', [['桜','#F3B7C8'],['桃','#F4A58D'],['水色','#9AD7E7'],['若葉','#B8D98B'],['クリーム','#F4E7BC'],['灰','#929BA8']]]
      ]
    },
    illustration: {
      title: 'イラスト · キャラクターカラー',
      groups: [
        ['肌・暖色', [['ハイライト','#FFE4CC'],['肌','#F2C6A5'],['影','#C98572'],['頬','#EF8E9A'],['朱','#D94A4A'],['金髪','#F3CB62']]],
        ['髪・寒色', [['白髪','#E6EAF0'],['銀','#AEB9C8'],['青','#4D83D5'],['紺','#27395F'],['紫','#956BC2'],['緑','#55A77E']]],
        ['線・仕上げ', [['線画','#292C38'],['影色','#50556B'],['光','#FFF6D8'],['発光','#81E6F0']]]
      ]
    },
    painting: {
      title: 'アナログ画材 · 顔料棚',
      groups: [
        ['暖色・黄系', [['チタニウム白','#F7F3E8'],['カドミウム黄','#F4D326'],['黄土','#B58A36'],['朱','#D95737'],['深紅','#A82E3A']]],
        ['寒色・緑系', [['黄緑','#A5C74A'],['ビリジアン','#27865D'],['コバルト青','#356FAE'],['紺','#243653'],['紫','#76518C']]],
        ['茶・黒系', [['バーントシェンナ','#9A573B'],['ローアンバー','#76503A'],['セピア','#49382F'],['ペインズグレー','#39424E'],['黒','#242322']]]
      ]
    },
    photo: {
      title: '写真加工 · カラーグレーディング',
      groups: [
        ['ハイライト', [['ウォーム','#F1D7B0'],['クリーム','#E7D6C1'],['ピーチ','#E9B9A6'],['ニュートラル','#D7D7D2']]],
        ['シャドウ', [['ティール','#2E747A'],['ディープブルー','#263F64'],['モス','#596D4C'],['プラム','#694D69']]],
        ['アクセント', [['シアン','#56B9CC'],['アンバー','#D99A43'],['ローズ','#C96F83'],['モノクロ','#777B80']]]
      ]
    },
    design: {
      title: 'デザイン · ブランドカラー',
      groups: [
        ['ベース', [['インク','#172536'],['スレート','#536477'],['ライト','#F1F4F7'],['ホワイト','#FFFFFF']]],
        ['アクセント', [['コーラル','#F07868'],['オレンジ','#F29A38'],['レモン','#E4C94B'],['ミント','#55B89A'],['ブルー','#4E86D8'],['バイオレット','#8569C7']]],
        ['ニュートラル', [['サンド','#D9C9B4'],['グレージュ','#A79C92'],['グレー','#929BA6'],['ブラック','#17191D']]]
      ]
    },
    pixel: {
      title: 'ピクセルアート · ドット色',
      groups: [
        ['PICO-8', [['黒','#000000'],['紺','#1D2B53'],['紫','#7E2553'],['緑','#008751'],['茶','#AB5236'],['灰','#5F574F'],['銀','#C2C3C7'],['白','#FFF1E8'],['赤','#FF004D'],['橙','#FFA300'],['黄','#FFEC27'],['黄緑','#00E436'],['青','#29ADFF'],['青紫','#83769C'],['桃','#FF77A8'],['肌','#FFCCAA']]],
        ['差し色', [['水色','#74C7EC'],['ライム','#B8E34A'],['金','#F6C85F'],['濃赤','#9E2037']]]
      ]
    },
    animation: {
      title: 'アニメーション · セル塗り',
      groups: [
        ['キャラクター', [['肌','#F2C6A5'],['髪','#463D58'],['服','#4774B8'],['影','#5A5267'],['頬','#E98F9A']]],
        ['背景', [['空','#84BDEB'],['雲','#F5F6F1'],['草','#6C9C63'],['夕景','#EA9A70'],['夜','#273451']]],
        ['エフェクト', [['光','#FFF1B5'],['炎','#F16C43'],['水','#5BC3D9'],['魔法','#B28BE9']]]
      ]
    },
    full: {
      title: '全機能 · フルカラーパレット',
      groups: [
        ['暖色', [['白','#FFFFFF'],['黄','#FFD928'],['黄土','#B78928'],['橙','#F28B32'],['朱','#E64A2E'],['赤','#D51F3B'],['桃','#EF91A5']]],
        ['寒色', [['黄緑','#A8CF35'],['緑','#1A9B53'],['青緑','#30A99C'],['青','#2475D5'],['紺','#18294F'],['紫','#7842A5']]],
        ['茶・無彩色', [['薄茶','#C49A72'],['茶','#7A4A2B'],['灰','#8B929D'],['黒','#181818']]]
      ]
    },
    pro: {
      title: 'ARTIST QUEST · 顔料パレット',
      groups: [
        ['暖色・黄系', [['白','#FFFFFF'],['黄色','#FFD928'],['黄土色','#B78928'],['朱色','#E64A2E'],['赤','#D51F3B']]],
        ['寒色・緑系', [['黄緑','#A8CF35'],['緑','#1A9B53'],['青','#2475D5'],['紺色','#18294F'],['紫','#7842A5']]],
        ['茶・黒系', [['茶色','#7A4A2B'],['黒','#181818']]]
      ]
    }
  };
  const VALID_MODES = Object.keys(MODES);
  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n) || 0));
  const hexValid = value => /^#[0-9a-f]{6}$/i.test(String(value || ''));
  const $ = id => document.getElementById(id);
  let currentMode = 'beginner';
  let current = null;
  let panel = null;
  let persistTimer = 0;

  function modeNow() {
    const body = document.body?.dataset?.pfModeEngine;
    const select = $('pfEditorModeSelect')?.value;
    const html = document.documentElement?.dataset?.pfWorkspaceMode;
    return VALID_MODES.includes(body) ? body : VALID_MODES.includes(select) ? select : VALID_MODES.includes(html) ? html : 'beginner';
  }
  function baseState(mode) {
    const apiState = mode === 'pro' ? window.PF_STUDIO_API?.getArtistPaintState?.() || {} : {};
    return {
      slot: 'a',
      colorA: hexValid(apiState.colorA) ? apiState.colorA : (mode === 'pro' ? '#FFFFFF' : '#FFFFFF'),
      colorB: hexValid(apiState.colorB) ? apiState.colorB : (mode === 'pro' ? '#B78928' : '#2475D5'),
      ratio: Number.isFinite(Number(apiState.ratio)) ? clamp(apiState.ratio,0,1) : .5,
      water: Number.isFinite(Number(apiState.water)) ? clamp(apiState.water,0,1) : (mode === 'painting' || mode === 'pro' ? .2 : 0),
      amount: Number.isFinite(Number(apiState.batch)) ? clamp(apiState.batch,1,100) : 25,
      custom: [],
      lastMixed: '#B5A080'
    };
  }
  function loadState(mode) {
    const base = baseState(mode);
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_PREFIX + mode) || 'null');
      if (!saved || typeof saved !== 'object') return base;
      return {
        ...base,
        slot: saved.slot === 'b' ? 'b' : 'a',
        colorA: hexValid(saved.colorA) ? saved.colorA.toUpperCase() : base.colorA,
        colorB: hexValid(saved.colorB) ? saved.colorB.toUpperCase() : base.colorB,
        ratio: clamp(saved.ratio ?? base.ratio,0,1),
        water: clamp(saved.water ?? base.water,0,1),
        amount: clamp(saved.amount ?? base.amount,1,100),
        custom: Array.isArray(saved.custom) ? saved.custom.filter(hexValid).map(x=>x.toUpperCase()).slice(-24) : [],
        lastMixed: hexValid(saved.lastMixed) ? saved.lastMixed.toUpperCase() : base.lastMixed
      };
    } catch (_) { return base; }
  }
  function persist() {
    if (!current) return;
    if (persistTimer) { clearTimeout(persistTimer); persistTimer = 0; }
    try { localStorage.setItem(STORAGE_PREFIX + currentMode, JSON.stringify(current)); }
    catch (error) { status('このモードのパレットを保存できませんでした（ブラウザー容量を確認）'); }
  }
  function schedulePersist() {
    if (persistTimer) clearTimeout(persistTimer);
    persistTimer = setTimeout(persist, 120);
  }
  function syncProSettings(patch, dirty=false) {
    if (currentMode !== 'pro' || !patch || !Object.keys(patch).length) return;
    window.PF_STUDIO_API?.setArtistPaintSettings?.(patch, { dirty, persist:true });
  }
  function fallbackMix(a,b,t) {
    const parse = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
    const A=parse(a),B=parse(b);
    const rgb=A.map((v,i)=>Math.round(Math.sqrt((1-t)*v*v+t*B[i]*B[i])));
    return '#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
  }
  function mix(a,b,ratio,water) {
    const math = window.PF_ART_PAINT_MATH;
    const pigment = math?.mixPigments?.(a,b,ratio) || fallbackMix(a,b,ratio);
    return { pigment, applied: math?.diluteColor?.(pigment,water,1) || fallbackMix(pigment,'#F7F4EB',water*.58) };
  }
  function currentHex() { return current.slot === 'b' ? current.colorB : current.colorA; }
  function status(message) { const el=$('pf83PaletteStatus'); if(el) el.textContent=message; }
  function questAction(action, detail={}) { try { window.dispatchEvent(new CustomEvent('pf:artist-palette-action',{detail:{action,...detail}})); } catch (_) {} }
  function modeLabel(mode) { return MODES[mode]?.title || mode; }
  function renderSwatches() {
    if (!panel || !current) return;
    const host = $('pf83PaletteSwatches');
    if (!host) return;
    host.replaceChildren();
    const groups = MODES[currentMode].groups;
    for (const [group, items] of groups) {
      const section=document.createElement('section'); section.className='pf83-color-group';
      const title=document.createElement('b'); title.textContent=group; section.append(title);
      const row=document.createElement('div'); row.className='pf83-color-grid';
      for (const [label,color] of items) row.append(makeSwatch(label,color,false));
      section.append(row); host.append(section);
    }
    if (current.custom.length) {
      const section=document.createElement('section'); section.className='pf83-color-group pf83-custom-group';
      const title=document.createElement('b'); title.textContent='このモードで追加した色'; section.append(title);
      const row=document.createElement('div'); row.className='pf83-color-grid';
      current.custom.forEach((color,index)=>row.append(makeSwatch('追加 '+(index+1),color,true)));
      section.append(row); host.append(section);
    }
    syncWells();
  }
  function makeSwatch(label,color,custom) {
    const button=document.createElement('button'); button.type='button'; button.className='pf83-swatch';
    button.dataset.pf83Color=color; button.dataset.custom=custom?'1':'0';
    button.title=label+' '+color; button.setAttribute('aria-label',label+' '+color);
    const dot=document.createElement('i'); dot.style.setProperty('--paint',color);
    const name=document.createElement('span'); name.textContent=label;
    button.append(dot,name); return button;
  }
  function syncWells() {
    if (!panel || !current) return;
    const a=$('pf83ColorA'),b=$('pf83ColorB');
    if(a){a.value=current.colorA;a.style.setProperty('--paint',current.colorA)}
    if(b){b.value=current.colorB;b.style.setProperty('--paint',current.colorB)}
    const aChip=$('pf83WellA'),bChip=$('pf83WellB');
    if(aChip){aChip.style.setProperty('--paint',current.colorA);aChip.classList.toggle('is-active',current.slot==='a')}
    if(bChip){bChip.style.setProperty('--paint',current.colorB);bChip.classList.toggle('is-active',current.slot==='b')}
    const activeLabel=$('pf83ActiveSlot');if(activeLabel)activeLabel.textContent=current.slot.toUpperCase();
    const ratio=$('pf83Ratio'),water=$('pf83Water'),amount=$('pf83Amount');
    if(ratio)ratio.value=String(Math.round(current.ratio*100));
    if(water)water.value=String(Math.round(current.water*100));
    if(amount)amount.value=String(current.amount);
    const mixResult=mix(current.colorA,current.colorB,current.ratio,current.water);
    current.lastMixed=mixResult.pigment;
    const preview=$('pf83MixPreview'),hex=$('pf83MixHex'),diluted=$('pf83DilutedPreview');
    const visual=$('pf83MixPreview')?.parentElement;
    if(visual){visual.style.setProperty('--pf-pigment-a',current.colorA);visual.style.setProperty('--pf-pigment-b',current.colorB);}
    if(preview)preview.style.setProperty('--paint',mixResult.pigment);
    if(hex)hex.textContent=mixResult.pigment;
    if(diluted)diluted.style.setProperty('--paint',mixResult.applied);
    const outputs=[['pf83RatioValue',Math.round(current.ratio*100)+' : '+(100-Math.round(current.ratio*100))],['pf83WaterValue',Math.round(current.water*100)+'%'],['pf83AmountValue',current.amount.toFixed(0)+' ml']];
    outputs.forEach(([id,value])=>{const el=$(id);if(el)el.textContent=value});
    syncHsl(); syncReservoir();
  }
  function hexToHsl(hex) {
    const n=hex.slice(1),r=parseInt(n.slice(0,2),16)/255,g=parseInt(n.slice(2,4),16)/255,b=parseInt(n.slice(4,6),16)/255;
    const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;let h=0,s=0;
    if(d){s=d/(1-Math.abs(2*l-1));if(max===r)h=60*(((g-b)/d)%6);else if(max===g)h=60*((b-r)/d+2);else h=60*((r-g)/d+4)}
    return {h:(h+360)%360,s:s*100,l:l*100};
  }
  function hslToHex(h,s,l) {
    h=((Number(h)||0)%360+360)%360;s=clamp(s,0,100)/100;l=clamp(l,0,100)/100;
    const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let r=0,g=0,b=0;
    if(h<60){r=c;g=x}else if(h<120){r=x;g=c}else if(h<180){g=c;b=x}else if(h<240){g=x;b=c}else if(h<300){r=x;b=c}else{r=c;b=x}
    return '#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('').toUpperCase();
  }
  function syncHsl() {
    const hsl=hexToHsl(currentHex());
    for(const [id,value] of [['pf83Hue',hsl.h],['pf83Sat',hsl.s],['pf83Light',hsl.l]]){const el=$(id);if(el)el.value=String(Math.round(value))}
    for(const [id,value] of [['pf83HueValue',Math.round(hsl.h)+'°'],['pf83SatValue',Math.round(hsl.s)+'%'],['pf83LightValue',Math.round(hsl.l)+'%']]){const el=$(id);if(el)el.textContent=value}
  }
  function applyColor(hex, label) {
    const api=window.PF_STUDIO_API;
    if(!hexValid(hex)||!api?.setColor)return false;
    api.setColor(hex);
    if(currentMode==='painting'){
      api.setControl?.('waterAmount',current.water);
      api.setControl?.('pigment',Math.max(.05,1-current.water*.55));
    }
    persist();
    status((label||'選択色')+' '+hex.toUpperCase()+' を描画色に設定');
    return true;
  }
  function applySingle(slot) {
    current.slot=slot==='b'?'b':'a';
    const result=mix(currentHex(),currentHex(),0,current.water);
    const color=result.applied;
    if(currentMode==='pro'){
      window.PF_STUDIO_API?.setArtistPaintSettings?.({colorA:current.colorA,colorB:current.colorB,ratio:current.ratio,water:current.water,batch:current.amount,remaining:current.amount,mixedColor:currentHex(),enabled:true},{dirty:true});
      document.querySelector('#pfModeWorkbench [data-pf-artist-pen="fine"]')?.click();
      questAction('slot',{slot:current.slot});
    }
    return applyColor(color,slot.toUpperCase()+' 顔料');
  }
  function applyMix() {
    const result=mix(current.colorA,current.colorB,current.ratio,current.water);
    if(currentMode==='pro'){
      // Select the micro-pen through the original mode engine so its drawing state stays in sync.
      document.querySelector('#pfModeWorkbench [data-pf-artist-pen="fine"]')?.click();
      window.PF_STUDIO_API?.setArtistPaintSettings?.({colorA:current.colorA,colorB:current.colorB,ratio:current.ratio,water:current.water,batch:current.amount,remaining:current.amount,mixedColor:result.pigment,enabled:true},{dirty:true});
      window.PF_STUDIO_API?.setBrushPreset?.('technicalPen');
      window.PF_STUDIO_API?.setTool?.('brush');
    }
    current.lastMixed=result.pigment;
    persist();
    if(currentMode==='pro')questAction('mix',{water:current.water});
    applyColor(result.applied,'混色');
    status('顔料を混ぜました · '+result.pigment+' · 水 '+Math.round(current.water*100)+'%');
    return result;
  }
  function syncReservoir() {
    if(!panel)return;
    if(currentMode!=='pro'){
      const line=$('pf83ReservoirText');if(line)line.textContent='このモードでは色を無制限に使用できます';
      const fill=$('pf83ReservoirFill');if(fill)fill.style.width='100%';return;
    }
    const st=window.PF_STUDIO_API?.getArtistPaintState?.()||{};
    const remaining=clamp(st.remaining??current.amount,0,200),capacity=Math.max(.1,Number(st.batch)||current.amount),pct=clamp(remaining/capacity*100,0,100);
    const line=$('pf83ReservoirText');if(line)line.textContent=`顔料残量 ${remaining.toFixed(2)} / ${capacity.toFixed(0)} ml`;
    const fill=$('pf83ReservoirFill');if(fill)fill.style.width=pct+'%';
    const size=Number($('sizeNumber')?.value||$('pfArtistFineSizeNumber')?.value||.25);
    const per=window.PF_ART_PAINT_MATH?.strokeUsage?.([{x:0,y:0,p:1},{x:200,y:0,p:1}],size,current.water,1)||.02;
    const estimate=$('pf83StrokeEstimate');if(estimate)estimate.textContent=`現在の太さで約 ${Math.floor(remaining/Math.max(.0001,per))} 本（200px線）`;
  }
  function mount() {
    const right=$('rightbar');if(!right)return null;
    let node=$('pfModePaletteV83');if(node){panel=node;return node;}
    node=document.createElement('section');node.id='pfModePaletteV83';node.className='panel pf83-palette-panel';
    node.setAttribute('aria-label','モード専用の絵の具パレットと混色');
    node.innerHTML=`
      <div class="panelhead">PAINT MIXER <span>モード専用・絵の具パレット</span></div>
      <div class="pf83-palette-body">
        <div class="pf83-mode-caption"><b id="pf83ModeTitle">ベーシック</b><small>このパレットはモードごとに独立して自動保存されます。</small></div>
        <div class="pf83-wells">
          <button type="button" class="pf83-well is-active" id="pf83WellA" data-pf83-slot="a"><i></i><span>顔料 A</span></button>
          <button type="button" class="pf83-well" id="pf83WellB" data-pf83-slot="b"><i></i><span>顔料 B</span></button>
          <label class="pf83-color-input">A <input type="color" id="pf83ColorA" value="#FFFFFF" aria-label="顔料Aの色"></label>
          <label class="pf83-color-input">B <input type="color" id="pf83ColorB" value="#B78928" aria-label="顔料Bの色"></label>
        </div>
        <div class="pf83-adjust-card"><div class="pf83-card-heading"><b>色を微調整</b><small>選択中：<span id="pf83ActiveSlot">A</span></small></div>
          <label>色相 <input type="range" id="pf83Hue" min="0" max="359" value="0"><output id="pf83HueValue">0°</output></label>
          <label>彩度 <input type="range" id="pf83Sat" min="0" max="100" value="0"><output id="pf83SatValue">0%</output></label>
          <label>明度 <input type="range" id="pf83Light" min="0" max="100" value="100"><output id="pf83LightValue">100%</output></label>
        </div>
        <div class="pf83-paint-tray"><div class="pf83-tray-head"><b>顔料を並べる</b><small>色をタップして A / B に入れる</small></div><div id="pf83PaletteSwatches" class="pf83-palette-groups"></div>
          <div class="pf83-custom-row"><label>自分の色 <input type="color" id="pf83CustomColor" value="#E66D58"></label><button type="button" class="pf83-action" data-pf83-action="add-custom">＋ パレットに追加</button></div>
        </div>
        <div class="pf83-mix-bowl"><div class="pf83-mix-title"><b>絵の具を混ぜる</b><span id="pf83MixHex">#B5A080</span></div>
          <div class="pf83-mix-visual"><i class="pf83-puddle-a"></i><i class="pf83-puddle-b"></i><i id="pf83MixPreview" class="pf83-puddle-result"></i></div>
          <label>混色比率 <input type="range" id="pf83Ratio" min="0" max="100" value="50"><output id="pf83RatioValue">50 : 50</output></label>
          <label>加える水 <input type="range" id="pf83Water" min="0" max="100" value="20"><output id="pf83WaterValue">20%</output></label>
          <label>作る絵の具の量 <input type="range" id="pf83Amount" min="1" max="100" value="25"><output id="pf83AmountValue">25 ml</output></label>
          <div class="pf83-diluted-row"><span>水で薄めた色</span><i id="pf83DilutedPreview"></i><small>塗布時の色</small></div>
          <div class="pf83-action-row"><button type="button" class="pf83-action pf83-primary" data-pf83-action="apply-mix">混ぜて、この色で描く</button><button type="button" class="pf83-action" data-pf83-action="apply-a">Aで描く</button><button type="button" class="pf83-action" data-pf83-action="apply-b">Bで描く</button></div>
          <div class="pf83-reservoir"><span id="pf83ReservoirText">顔料残量</span><div><i id="pf83ReservoirFill"></i></div><small id="pf83StrokeEstimate">太さ・線の長さに応じて消費量が変わります。</small></div>
        </div>
        <div id="pf83PaletteStatus" class="pf83-palette-status" role="status" aria-live="polite">色を選ぶか、2色を混ぜてください。</div>
        <div id="pf83QuestMount" class="pf83-quest-mount"></div>
      </div>`;
    const first=right.querySelector(':scope > .panel');
    if(first?.nextSibling)right.insertBefore(node,first.nextSibling);else right.append(node);
    panel=node;
    return node;
  }
  function loadMode(mode) {
    if(!VALID_MODES.includes(mode))mode='beginner';
    if(currentMode===mode&&panel&&current)return;
    if(current)persist();
    currentMode=mode;current=loadState(mode);mount();
    const title=$('pf83ModeTitle');if(title)title.textContent=modeLabel(mode);
    renderSwatches();
    if(mode==='pro'){
      const st=window.PF_STUDIO_API?.getArtistPaintState?.()||{};
      // The palette owns its saved A/B recipe; the existing artist engine owns only the live reservoir.
      const remaining=Number.isFinite(Number(st.remaining))?clamp(st.remaining,0,current.amount):current.amount;
      syncProSettings({colorA:current.colorA,colorB:current.colorB,ratio:current.ratio,water:current.water,batch:current.amount,remaining,mixedColor:current.lastMixed},false);
      syncWells();
    }
    const workbench=$('pfModeWorkbench');
    if(workbench){workbench.dataset.paletteMode=mode;}
    document.documentElement.dataset.pfPaletteMode=mode;
    status(modeLabel(mode)+' 専用パレットを読み込みました');
  }
  function onClick(event) {
    const target=event.target;
    const slot=target.closest?.('[data-pf83-slot]');
    if(slot){current.slot=slot.dataset.pf83Slot==='b'?'b':'a';syncWells();const label=$('pf83ActiveSlot');if(label)label.textContent=current.slot.toUpperCase();persist();return;}
    const swatch=target.closest?.('[data-pf83-color]');
    if(swatch){const hex=swatch.dataset.pf83Color;if(!hexValid(hex))return;if(current.slot==='a')current.colorA=hex.toUpperCase();else current.colorB=hex.toUpperCase();syncWells();persist();if(currentMode==='pro'){syncProSettings(current.slot==='a'?{colorA:current.colorA}:{colorB:current.colorB});questAction('slot',{slot:current.slot});}if(currentMode!=='pro')applyColor(mix(hex,hex,0,current.water).applied,'パレット色');else status(current.slot.toUpperCase()+' に '+hex.toUpperCase()+' をセット');return;}
    const action=target.closest?.('[data-pf83-action]')?.dataset.pf83Action;
    if(!action)return;
    if(action==='add-custom'){
      const input=$('pf83CustomColor');if(!input||!hexValid(input.value))return;
      current.custom=[...current.custom.filter(x=>x!==input.value.toUpperCase()),input.value.toUpperCase()].slice(-24);persist();renderSwatches();status('カスタム色をこのモードのパレットに追加しました');
    }else if(action==='apply-a')applySingle('a');
    else if(action==='apply-b')applySingle('b');
    else if(action==='apply-mix')applyMix();
  }
  function onInput(event) {
    const t=event.target;
    if(!current)return;
    let enginePatch=null;
    if(t.id==='pf83ColorA'&&hexValid(t.value)){current.colorA=t.value.toUpperCase();enginePatch={colorA:current.colorA};syncWells();}
    else if(t.id==='pf83ColorB'&&hexValid(t.value)){current.colorB=t.value.toUpperCase();enginePatch={colorB:current.colorB};syncWells();}
    else if(t.id==='pf83Ratio'){current.ratio=clamp(t.value,0,100)/100;enginePatch={ratio:current.ratio};syncWells();}
    else if(t.id==='pf83Water'){current.water=clamp(t.value,0,100)/100;enginePatch={water:current.water};syncWells();if(event.type==='change'&&currentMode==='pro'&&current.water>0)questAction('water',{water:current.water});}
    else if(t.id==='pf83Amount'){current.amount=clamp(t.value,1,100);enginePatch={batch:current.amount};syncWells();}
    else if(['pf83Hue','pf83Sat','pf83Light'].includes(t.id)){
      const hsl=hexToHsl(currentHex());
      const h=t.id==='pf83Hue'?Number(t.value):hsl.h,s=t.id==='pf83Sat'?Number(t.value):hsl.s,l=t.id==='pf83Light'?Number(t.value):hsl.l;
      const color=hslToHex(h,s,l);if(current.slot==='a'){current.colorA=color;enginePatch={colorA:color};}else{current.colorB=color;enginePatch={colorB:color};}
      syncWells();
    }else return;
    if(enginePatch)syncProSettings(enginePatch,false);
    if(event.type==='change')persist();else schedulePersist();
  }
  function install() {
    const right=$('rightbar');if(!right)return;
    mount();
    panel.addEventListener('click',onClick);
    panel.addEventListener('input',onInput);
    panel.addEventListener('change',onInput);
    const select=$('pfEditorModeSelect');select?.addEventListener('change',()=>loadMode(modeNow()));
    const observe=document.body;
    // dataset.pfModeEngine maps to the HTML attribute data-pf-mode-engine.
    if(observe){new MutationObserver(()=>{const next=modeNow();if(next!==currentMode)loadMode(next);}).observe(observe,{attributes:true,attributeFilter:['data-pf-mode-engine']});}
    window.addEventListener('pf:artist-paint-change',()=>{if(currentMode==='pro')syncReservoir();});
    window.addEventListener('pagehide',persist);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')persist();});
    window.addEventListener('resize',()=>{if(panel&&!panel.isConnected)mount();},{passive:true});
    // Keep the ARTIST QUEST beside the paint mixer so the canvas toolbar stays compact.
    const moveQuest=()=>{const quest=$('pfArtistQuestV80'),target=$('pf83QuestMount');if(quest&&target&&quest.parentElement!==target)target.append(quest);};
    moveQuest();
    if(document.body){new MutationObserver(moveQuest).observe(document.body,{childList:true,subtree:true});}
    loadMode(modeNow());
  }
  function ensureInstall() {
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});
    else install();
  }
  const pure = Object.freeze({
    version:'83.0.0',
    modes:Object.freeze(MODES),
    computeMix:(a,b,ratio,water)=>mix(a,b,clamp(ratio,0,1),clamp(water,0,1)),
    storageKey:mode=>STORAGE_PREFIX+(VALID_MODES.includes(mode)?mode:'beginner')
  });
  window.PF_MODE_PALETTE_V83=pure;
  ensureInstall();
})();
