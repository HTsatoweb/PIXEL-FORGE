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
