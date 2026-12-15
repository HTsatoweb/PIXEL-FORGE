/* NEO PRO CAMERA v72 — 500 actionable scene recipes (25 groups x 20 looks). */
(() => {
  'use strict';
  if(window.PF_CAMERA_WORKFLOWS_V72)return;
  const categories=['ポートレート','風景','ストリート','夜景','建築','マクロ','料理','商品撮影','野生動物','スポーツ','旅行','花','海・水辺','山','雨','雪','夕景','星空','ライブ','自動車','ドキュメント','シネマ動画','スローモーション','タイムラプス','モノクロ'];
  const looks=['ナチュラル','ソフト','クリア','シネマ','ウォーム','クール','ハイキー','ローキー','ビビッド','低彩度','低コントラスト','高コントラスト','ディテール','低ノイズ','サンセット','ブルーシャドウ','マット','ドラマチック','フラット','クラシック'];
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const recipes=[];
  categories.forEach((category,c)=>looks.forEach((look,v)=>{
    const q=(a,b,m)=>((c*a+v*b+c*v*3)%m);
    recipes.push({id:`S${String(c*20+v+1).padStart(3,'0')}`,category,look,values:{
      proEV:Number((-2.4+q(7,3,17)*.3).toFixed(1)),whiteBalanceKelvin:2200+q(17,23,79)*100,
      brightness:80+q(3,7,41),contrast:78+q(5,9,53),saturation:35+q(11,13,141),sharpness:4+q(7,17,97),
      highlightTone:-60+q(9,21,121),shadowTone:-60+q(13,17,121),clarityTone:-50+q(19,11,101),
      hueTone:-90+q(23,29,181),grainTone:q(5,3,36),vignetteTone:q(7,13,66),hazeTone:q(17,19,76),
      skinSoftTone:q(13,9,51),blackLevelTone:-40+q(21,7,81),wbShiftAB:-30+q(3,11,61),wbShiftGM:-30+q(5,17,61)
    }});
  }));
  const controls=['proEV','whiteBalanceKelvin','brightness','contrast','saturation','sharpness','highlightTone','shadowTone','clarityTone','hueTone','grainTone','vignetteTone','hazeTone','skinSoftTone','blackLevelTone','wbShiftAB','wbShiftGM'];
  let panel=null,search=null,filter=null,list=null;
  function build(){
    if(panel)return;
    panel=document.createElement('div');panel.className='pf-v72-recipe-backdrop';panel.id='pfV72RecipeLibrary';panel.hidden=true;
    panel.innerHTML=`<section class="pf-v72-recipe-dialog" role="dialog" aria-modal="true" aria-labelledby="pfV72RecipeTitle"><header class="pf-v72-recipe-head"><div><small>NEO PRO CAMERA · SHOOTING RECIPES</small><h2 id="pfV72RecipeTitle">撮影シーン・ルック 500</h2><p>選ぶと露出・色・ディテール設定をまとめて適用します。</p></div><button type="button" data-recipe-close aria-label="閉じる">×</button></header><div class="pf-v72-recipe-tools"><input type="search" id="pfV72RecipeSearch" placeholder="シーン名・ルック名で検索"><select id="pfV72RecipeCategory"><option value="">すべてのシーン</option>${categories.map(x=>`<option>${x}</option>`).join('')}</select><output id="pfV72RecipeCount">500 / 500</output></div><div class="pf-v72-recipe-list" id="pfV72RecipeList"></div><footer><span>適用先は本アプリの既存設定です。レンズ・センサーの物理特性は変更しません。</span><button type="button" data-recipe-close>閉じる</button></footer></section>`;
    document.body.append(panel);search=panel.querySelector('#pfV72RecipeSearch');filter=panel.querySelector('#pfV72RecipeCategory');list=panel.querySelector('#pfV72RecipeList');
    const frag=document.createDocumentFragment();recipes.forEach(recipe=>{const button=document.createElement('button');button.type='button';button.className='pf-v72-recipe-card';button.dataset.category=recipe.category;button.dataset.search=(recipe.id+' '+recipe.category+' '+recipe.look).toLocaleLowerCase();button.innerHTML=`<span class="pf-v72-recipe-code">${recipe.id}</span><b>${recipe.category}</b><small>${recipe.look}</small>`;button.addEventListener('click',()=>apply(recipe,button));frag.append(button);});list.append(frag);
    const close=()=>{panel.hidden=true;};panel.addEventListener('click',e=>{if(e.target===panel||e.target.closest('[data-recipe-close]'))close();});search.addEventListener('input',filterList);filter.addEventListener('change',filterList);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close();});
  }
  function filterList(){const q=search.value.trim().toLocaleLowerCase(),cat=filter.value;let shown=0;list.querySelectorAll('.pf-v72-recipe-card').forEach(button=>{const visible=(!q||button.dataset.search.includes(q))&&(!cat||button.dataset.category===cat);button.hidden=!visible;if(visible)shown++;});panel.querySelector('#pfV72RecipeCount').textContent=`${shown} / 500`;
  }
  function apply(recipe,button){
    let applied=0;window.PF_CAMERA_BATCH_APPLY_V72=true;
    try{
      for(const id of controls){
        const el=document.getElementById(id);if(!el||el.disabled)continue;
        let value=recipe.values[id];if(!Number.isFinite(value))continue;
        const min=el.min===''?-Infinity:Number(el.min),max=el.max===''?Infinity:Number(el.max),step=Number(el.step)||1;
        value=clamp(value,min,max);if(Number.isFinite(min))value=min+Math.round((value-min)/step)*step;
        el.value=String(clamp(value,min,max));el.dispatchEvent(new Event('input',{bubbles:true}));
        if(['proEV','whiteBalanceSelect','whiteBalanceKelvin'].includes(id))el.dispatchEvent(new Event('change',{bubbles:true}));
        applied++;
      }
    }finally{window.PF_CAMERA_BATCH_APPLY_V72=false;}
    if(typeof window.updatePreviewFilter==='function')window.updatePreviewFilter();
    if(typeof window.savePrefs==='function')window.savePrefs();
    panel.querySelectorAll('.pf-v72-recipe-card.applied').forEach(x=>x.classList.remove('applied'));button.classList.add('applied');
    panel.querySelector('#pfV72RecipeTitle').textContent=`${recipe.category} · ${recipe.look} を適用`;
    const note=document.createElement('span');note.className='pf-v72-recipe-applied';note.textContent=`${applied}個の設定を更新しました`;note.setAttribute('role','status');
    const old=panel.querySelector('.pf-v72-recipe-applied');old?.remove();panel.querySelector('.pf-v72-recipe-head').append(note);
  }
  function open(){build();panel.hidden=false;search.value='';filter.value='';filterList();search.focus({preventScroll:true});}
  function close(){if(panel)panel.hidden=true;}
  window.PF_CAMERA_WORKFLOWS_V72=Object.freeze({version:'72.0.0',count:recipes.length,categories:categories.slice(),recipes,open,close,apply:(id)=>{const r=recipes.find(x=>x.id===id);if(!r)return false;build();const button=[...list.querySelectorAll('.pf-v72-recipe-card')].find(x=>x.dataset.search.startsWith(id.toLowerCase()));if(button)apply(r,button);return true;}});
})();
