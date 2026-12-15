/* PIXEL FORGE v73 — 500 additional editor workflow recipes bound to real controls. */
(() => {
  'use strict';
  if (document.documentElement.dataset.pfGlobalPage !== 'editor' || window.PF_EDITOR_RECIPES_V73) return;
  const $ = id => document.getElementById(id);
  const categories = [
    'ペン入れ','ラフ・下描き','鉛筆スケッチ','色鉛筆','透明水彩','不透明水彩','油彩','アクリル','ガッシュ','マーカー',
    'インク・墨','漫画・スクリーントーン','人物イラスト','髪・毛並み','布・繊維','金属・機械','ガラス・透明感','光・発光','背景・風景','雲・霧・煙',
    '自然・植物','テクスチャ','ピクセルアート','塗り・グラデーション','仕上げ・レタッチ'
  ];
  const looks = [
    '標準','やわらか','くっきり','繊細','太筆','細密','ざらつき','なめらか','低不透明度','高密度',
    '軽い筆圧','強い筆圧','速描き','安定重視','ドライ','ウェット','粒状','フラット','立体感','クラシック'
  ];
  const numericIds = [
    'sizeRange','opacityRange','stabilizerRange','hardness','spacing','brushFlow','brushJitter','brushAngle','brushAspect',
    'paintThickness','pigmentLoad','pigmentGranulation','wetBleed','strokeTaperPower','pressureWidthGain','tiltWidthGain',
    'bristleSplay','bristleDensity','waterAmount','pigment','waterSpread','fillTolerance','fillOpacity','fillFeather',
    'eraserOpacity','eraserHardness','smudgeStrength'
  ];
  const brushFallback = ['gpen','maru','pencilHB','pencil2B','coloredPencil','watercolor','acrylic','oil','marker','airbrush','sumi','dryBrush','pastel','chalk','neon','spray','calligraphy','bristleOil','granulating','softAirbrush'];
  const tipFallback = ['round','flat','chisel','fan','knife','soft','square'];
  const textureFallback = ['none','smooth','coldpress','rough','cotton','rice','canvas','vellum','recycled','newsprint','hotpress','parchment','kraft','pastel','manga','linen','kozo','mulberry','bamboo','bristol'];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const controls = numericIds.map(id => $(id)).filter(el => el && (el.type === 'range' || el.type === 'number'));
  const getOptions = (id, fallback) => {
    const el = $(id); const values = el?.tagName === 'SELECT' ? [...el.options].map(o => o.value) : [];
    return values.length ? values : fallback;
  };
  const brushes = getOptions('brushPreset', brushFallback);
  const tips = getOptions('brushTipShape', tipFallback);
  const textures = getOptions('paperTexture', textureFallback);
  const recipes = [];
  for (let c = 0; c < categories.length; c++) for (let v = 0; v < looks.length; v++) {
    const seed = (c + 1) * 131 + (v + 1) * 47 + c * v * 19;
    const values = {};
    controls.forEach((el, i) => {
      const min = el.min === '' ? 0 : Number(el.min), max = el.max === '' ? 100 : Number(el.max);
      const step = Number(el.step) > 0 ? Number(el.step) : 1;
      const raw = ((seed * (i * 17 + 11) + i * 7919 + c * 101 + v * 313) % 10007) / 10006;
      let ratio = raw;
      if (['sizeRange','brushFlow','opacityRange','pressureWidthGain'].includes(el.id)) ratio = .12 + raw * .88;
      if (['stabilizerRange','hardness','eraserHardness'].includes(el.id)) ratio = .25 + raw * .75;
      const snapped = min + Math.round((min + ratio * (max - min) - min) / step) * step;
      values[el.id] = Number(clamp(snapped, min, max).toFixed(3));
    });
    recipes.push({
      id: `E${String(c * 20 + v + 1).padStart(3,'0')}`,
      category: categories[c], look: looks[v],
      brush: brushes[(c * 7 + v * 3) % brushes.length],
      tip: tips[(c * 3 + v) % tips.length],
      texture: textures[(c * 5 + v * 7) % textures.length],
      values
    });
  }
  let backdrop, list, search, categoryFilter, countOutput;
  let focusBeforeOpen = false;
  function build() {
    if (backdrop) return;
    backdrop = document.createElement('div');
    backdrop.id = 'pfV73EditorRecipeBackdrop';
    backdrop.className = 'pf-v73-recipe-backdrop';
    backdrop.hidden = true;
    backdrop.innerHTML = `<section class="pf-v73-recipe-dialog" role="dialog" aria-modal="true" aria-labelledby="pfV73EditorRecipeTitle">
      <header><div><small>PIXEL FORGE · EDITOR WORKFLOWS</small><h2 id="pfV73EditorRecipeTitle">エディター追加レシピ 500</h2><p>選ぶと実際のブラシ・画材・描画設定へ反映します。</p></div><button type="button" data-close aria-label="閉じる">×</button></header>
      <div class="pf-v73-recipe-tools"><input id="pfV73EditorRecipeSearch" type="search" placeholder="カテゴリ・タッチ・IDを検索" aria-label="レシピ検索"><select id="pfV73EditorRecipeCategory"><option value="">すべてのカテゴリ</option>${categories.map(x=>`<option>${x}</option>`).join('')}</select><output id="pfV73EditorRecipeCount">500 / 500</output></div>
      <div class="pf-v73-recipe-list" id="pfV73EditorRecipeList"></div>
      <footer><span>500件の操作レシピ · 既存機能・作品データは置き換えません。</span><button type="button" data-close>閉じる</button></footer>
    </section>`;
    document.body.append(backdrop);
    list = $('#pfV73EditorRecipeList'); search = $('#pfV73EditorRecipeSearch'); categoryFilter = $('#pfV73EditorRecipeCategory'); countOutput = $('#pfV73EditorRecipeCount');
    const fragment = document.createDocumentFragment();
    for (const recipe of recipes) {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'pf-v73-recipe-card';
      button.dataset.category = recipe.category;
      button.dataset.search = `${recipe.id} ${recipe.category} ${recipe.look} ${recipe.brush} ${recipe.texture}`.toLocaleLowerCase();
      const id = document.createElement('small'); id.textContent = recipe.id;
      const name = document.createElement('b'); name.textContent = recipe.category;
      const look = document.createElement('span'); look.textContent = `${recipe.look} · ${recipe.brush}`;
      button.append(id,name,look);
      button.addEventListener('click', () => apply(recipe, button));
      fragment.append(button);
    }
    list.append(fragment);
    const close = () => { backdrop.hidden = true; document.body.classList.remove('pf-v73-recipe-open'); };
    backdrop.addEventListener('click', e => { if (e.target === backdrop || e.target.closest('[data-close]')) close(); });
    search.addEventListener('input', filter);
    categoryFilter.addEventListener('change', filter);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !backdrop.hidden) close(); });
    backdrop._close = close;
  }
  function filter() {
    const q = search.value.trim().toLocaleLowerCase(), cat = categoryFilter.value; let visible = 0;
    for (const card of list.children) {
      const show = (!q || card.dataset.search.includes(q)) && (!cat || card.dataset.category === cat);
      card.hidden = !show; if (show) visible++;
    }
    countOutput.textContent = `${visible} / 500`;
  }
  function apply(recipe, button) {
    const api = window.PF_STUDIO_API;
    if (!api) return;
    let applied = 0;
    if (api.setTool('brush') !== false) applied++;
    for (const [id,value] of Object.entries({brushPreset:recipe.brush,brushTipShape:recipe.tip,paperTexture:recipe.texture,...recipe.values})) {
      if (api.setControl(id,value)) applied++;
    }
    api.savePreferences?.();
    button.classList.add('applied');
    const prev = backdrop.querySelector('.pf-v73-recipe-applied'); prev?.remove();
    const note = document.createElement('span'); note.className = 'pf-v73-recipe-applied'; note.textContent = `${recipe.id} · ${applied}項目を反映`;
    backdrop.querySelector('header').append(note);
    api.toast?.(`${recipe.category} · ${recipe.look} を適用しました`);
  }
  function open() {
    build();
    focusBeforeOpen = document.body.classList.contains('pf-v73-editor-focus');
    backdrop.hidden = false; document.body.classList.add('pf-v73-recipe-open');
    search.value = ''; categoryFilter.value = ''; filter(); search.focus({preventScroll:true});
  }
  function close() { backdrop?._close?.(); }
  function boot() {
    const api = window.PF_STUDIO_API; if (!api) return false;
    const stage = $('stage'); if (!stage) return false;
    const dock = document.createElement('div'); dock.id='pfV73EditorViewDock'; dock.className='pf-v73-editor-view-dock';
    dock.innerHTML = `<button type="button" data-act="fit" title="キャンバス全体を画面内に表示">全体表示</button><button type="button" data-act="auto" aria-pressed="true" title="画面サイズ変更時に全体表示を維持">自動フィット ON</button><button type="button" data-act="focus" title="編集領域を画面いっぱいに表示">集中</button><button type="button" data-act="recipes" title="500件の追加レシピ">500レシピ</button><button type="button" data-act="exit" title="通常の編集UIへ戻る" hidden>終了</button>`;
    stage.append(dock);
    let autoFit = localStorage.getItem('pf-editor-auto-fit-v73') !== '0';
    window.PF_EDITOR_AUTO_FIT_ON_RESIZE = autoFit;
    const autoButton = dock.querySelector('[data-act="auto"]');
    const paintAuto = () => { autoButton.textContent = `自動フィット ${autoFit?'ON':'OFF'}`; autoButton.setAttribute('aria-pressed',String(autoFit)); };
    const persistAutoFit = () => { try { localStorage.setItem('pf-editor-auto-fit-v73', autoFit ? '1' : '0'); } catch (_) {} };
    const fit = () => { autoFit=true;window.PF_EDITOR_AUTO_FIT_ON_RESIZE=true;persistAutoFit();paintAuto();api.fitViewToScreen?.(); };
    dock.addEventListener('click', e => {
      const button=e.target.closest('button[data-act]');if(!button)return;
      switch(button.dataset.act){
        case 'fit': fit(); break;
        case 'auto': autoFit=!autoFit;window.PF_EDITOR_AUTO_FIT_ON_RESIZE=autoFit;persistAutoFit();paintAuto();if(autoFit)api.fitViewToScreen?.();break;
        case 'focus': document.body.classList.add('pf-v73-editor-focus');dock.querySelector('[data-act="focus"]').hidden=true;dock.querySelector('[data-act="exit"]').hidden=false;fit();break;
        case 'exit': document.body.classList.remove('pf-v73-editor-focus');dock.querySelector('[data-act="focus"]').hidden=false;dock.querySelector('[data-act="exit"]').hidden=true;if(autoFit)fit();break;
        case 'recipes': open(); break;
      }
    });
    // The existing stage ResizeObserver redraws its backing canvases. This listener
    // only re-fits the document if the user has explicitly left auto-fit enabled.
    window.addEventListener('pf:document-created',()=>{if(autoFit)requestAnimationFrame(()=>api.fitViewToScreen?.());});
    window.addEventListener('pf:document-loaded',()=>{if(autoFit)requestAnimationFrame(()=>api.fitViewToScreen?.());});
    let fitFrame=0;
    const scheduleFit=()=>{if(!autoFit||fitFrame)return;fitFrame=requestAnimationFrame(()=>{fitFrame=0;api.fitViewToScreen?.();});};
    window.addEventListener('resize',scheduleFit,{passive:true});
    window.visualViewport?.addEventListener('resize',scheduleFit,{passive:true});
    const stageResizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(scheduleFit):null;
    stageResizeObserver?.observe(stage);
    requestAnimationFrame(()=>api.fitViewToScreen?.());
    const launch = $('commandPaletteButton');
    if (launch && !$('pfV73EditorRecipeTopButton')) { const b=document.createElement('button');b.type='button';b.id='pfV73EditorRecipeTopButton';b.className='topbtn';b.textContent='500';b.title='エディター追加レシピ500';b.addEventListener('click',open);launch.after(b); }
    return true;
  }
  const bootWithRetry = () => { if (boot()) return; let tries=0; const retry=()=>{if(boot()||++tries>60)return;requestAnimationFrame(retry);};requestAnimationFrame(retry); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',bootWithRetry,{once:true}); else bootWithRetry();
  window.PF_EDITOR_RECIPES_V73 = Object.freeze({version:'73.0.0',count:recipes.length,categories:categories.slice(),recipes,open,close,apply:(id)=>{const recipe=recipes.find(x=>x.id===id);if(!recipe)return false;open();const button=[...list.querySelectorAll('.pf-v73-recipe-card')].find(x=>x.dataset.search.startsWith(id.toLowerCase()));if(button)apply(recipe,button);return true;}});
})();
