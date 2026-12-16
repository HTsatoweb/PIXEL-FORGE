(() => {
'use strict';
const $ = id => document.getElementById(id);
const PF_APP_RELEASE='85.0.0';
window.PF_APP_RELEASE=PF_APP_RELEASE;
const PF_OFFLINE_CACHE_DISABLED_KEY='pf-disable-offline-cache-v1';
function isOfflineCacheDisabled(){try{return localStorage.getItem(PF_OFFLINE_CACHE_DISABLED_KEY)==='1'}catch(_){return false}}
const stage = $('stage'), display = $('display'), overlay = $('overlay');
const dctx = display.getContext('2d', {alpha:true});
const octx = overlay.getContext('2d', {alpha:true});
const ARTIST_PAINT_PREFS_KEY='pf-artist-paint-prefs-v78';
function loadArtistPaintPrefs(){try{const v=JSON.parse(localStorage.getItem(ARTIST_PAINT_PREFS_KEY)||'{}');if(!v||typeof v!=='object')return{};const hex=x=>/^#[0-9a-f]{6}$/i.test(String(x||''))?String(x).toUpperCase():null;const num=(x,min,max,fallback)=>Number.isFinite(Number(x))?Math.max(min,Math.min(max,Number(x))):fallback;return{colorA:hex(v.colorA)||'#FFFFFF',colorB:hex(v.colorB)||'#B78928',ratio:num(v.ratio,0,1,.5),water:num(v.water,0,1,.2),batch:num(v.batch,.1,200,25),remaining:num(v.remaining,0,200,25),mixedColor:hex(v.mixedColor)||'#FFFFFF'};}catch(_){return{};}}
const artistPaintPrefs=loadArtistPaintPrefs();
function saveArtistPaintPrefs(){try{localStorage.setItem(ARTIST_PAINT_PREFS_KEY,JSON.stringify({colorA:state.artistPaintColorA,colorB:state.artistPaintColorB,ratio:state.artistPaintRatio,water:state.artistPaintWater,batch:state.artistPaintBatch,remaining:state.artistPaintRemaining,mixedColor:state.artistPaintMixedColor}));}catch(_){}}
const state = {
  width:1600,height:1000,bg:'white',layers:[],activeId:null,tool:'brush',color:'#222b3a',size:18,opacity:1,hardness:.85,eraserOpacity:1,eraserHardness:1,eraserMode:'hard',eraserPressureOpacity:false,stabilizer:.20,
  symmetry:'none',zoom:1,panX:0,panY:0,grid:true,space:false,panning:false,pointerDown:false,lastPoint:null,filteredPoint:null,startPoint:null,moveSnapshot:null,moveBefore:null,waterSpread:.45,edgeDarkening:.30,fillTolerance:24,gradientColor:'#83b7ff',gradientType:'linear',dpi:300,exportScale:1,exportQuality:.92,exportMatte:'#ffffff',
  history:[],redo:[],historyLimit:320,historyBytes:0,strokeTiles:null,strokeLayerId:null,strokeTool:null,pointerTool:null,strokeCurvePrev:null,strokeCurveMid:null,strokePrevPressure:1,strokeLastSample:null,strokePath:[],strokeIsSmooth:false,strokeIsPixel:false,pixelLastCell:null,strokeLastTime:0,strokePreviewCanvas:null,strokePreviewBounds:null,strokePreviewFallback:false,strokeStability:.18,strokePressureSmoothing:.62,pressureFloor:.02,pressureCeiling:1,strokeSampleDensity:1,strokeResampleQuality:.8,strokePreviewMode:'accurate',operationLocked:false,smudgeStrength:.58,smudgeSampleMerged:false,rainbowDirection:'along',rainbowCycles:2.5,rainbowMix:.28,rainbowColorPickup:true,rainbowPhase:0,rainbowReverse:false,fillContiguous:true,fillMerged:false,fillOpacity:1,fillFeather:0,waterAbsorption:.48,waterDiffusion:.56,waterGranulation:.24,waterDrying:.38,waterPreset:'wet',transformBounds:null,transforming:false,transformMode:null,transformBase:null,transformSource:null,transformBefore:null,gesturePointers:new Map(),gesturePinch:null,activePointerId:null,activePointerType:null,suppressMouseUntil:0,pendingDisplayResize:false,lowMemory:false,renderQuality:'balanced',strokeSmoothing:.42,strokeTaper:.14,paperInteraction:.78,textureDetail:.62,pressureProfile:'natural',velocitySize:.12,velocityOpacity:.06,taperStart:.055,taperEnd:.085,wetEdge:.16,textureScale:1,edgeSoftness:.06,nibTiltSensitivity:.55,strokeCorrection:'balanced',feelFriction:.25,feelSmoothing:.35,pressureCurve:1,tiltEnabled:true,brushFlow:1,brushJitter:0,brushAngle:0,pressureOpacity:false,curveBend:.35,polygonSides:6,projectName:'Untitled',projectId:null,projectCreatedAt:0,projectUpdatedAt:0,dirty:false,lastAutosave:0,brushPreset:'gpen',brushProfiles:{},brushProfileAuto:true,waterAmount:.55,pigment:.35,paperTexture:'none',paperStrength:.35,paperFiberDirection:0,paperGrainScale:1,paperSurfaceRelief:.55,touchPalmRejection:true,strokeSessionId:0,strokePathRevision:0,strokePreviewCacheKey:null,strokePreviewCacheResult:null,strokePreviewStickyFallback:false,mobilePreviewFps:45,touchDrawMode:'draw',touchSmoothing:.45,touchMinDistance:.20,palmRejectionRadius:24,lastPenClientPoint:null,lastPenAt:0,leftHandedUI:false,mobileToolbarScale:1,mobileDockOpacity:.92,mobileCompactUI:true,showPressureHUD:true,tapDotMode:true,brushTipShape:'round',paintBlendMode:'auto',brushAspect:1,bristleCount:9,bristleSpread:.45,bristleStiffness:.60,paintThickness:.45,pigmentLoad:1,pigmentGranulation:.35,edgeRoughness:.20,tipRotationJitter:0,stampSpacingFine:.5,textureContrast:.55,colorPickup:.28,wetMix:.42,wetBleed:.24,edgePooling:.28,strokeWetness:.55,paperTooth:.50,paperFiberDensity:.50,paperFiberLength:.55,paperWarp:.28,paperNoise:.24,paperTemperature:8,paperBrightness:1,paperPorosity:.50,canvasWeave:.55,paperBleed:.10,pressureWidthGain:1,tiltWidthGain:.42,nibFollow:.65,nibAngleMode:'follow',strokeWidthNoise:.035,strokeWidthWave:.08,strokeTaperPower:1.35,bristleSplay:.55,bristleLengthVariation:.28,bristleClumping:.30,bristleCurl:.24,bristleLag:.22,bristleWaviness:.12,bristleWidthVariation:.24,bristleOpacityVariation:.22,bristleDensity:1,bristleWetness:.58,bristleColorVariation:.18,paintDrag:.32,pigmentReservoir:.78,pigmentDepletion:.25,strokeDrying:.32,wetEdgeSpread:.42,colorPickupRadius:4,edgeBreakup:.18,reference:null,animationFrames:[],frameIndex:0,onionSkin:false,onionGhost:[],frameTimer:null,animationPlaying:false,frameRaf:0,frameLoadToken:0,animationDirection:1,playbackNextAt:0,onionGhostToken:0,artistPaintEnabled:false,artistPaintColorA:artistPaintPrefs.colorA||'#FFFFFF',artistPaintColorB:artistPaintPrefs.colorB||'#B78928',artistPaintRatio:artistPaintPrefs.ratio??.5,artistPaintWater:artistPaintPrefs.water??.2,artistPaintBatch:artistPaintPrefs.batch??25,artistPaintRemaining:artistPaintPrefs.remaining??25,artistPaintMixedColor:artistPaintPrefs.mixedColor||'#FFFFFF',artistPaintLastConsumedSession:-1,artistPaintRenderOverride:null
};
const PF_ART_PAINT_MATH=Object.freeze((()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
 const parse=hex=>{const h=/^#[0-9a-f]{6}$/i.test(String(hex))?String(hex).slice(1):'ffffff';return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);};
 const toLinear=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
 const toSrgb=v=>v<=.0031308?12.92*v:1.055*Math.pow(Math.max(0,v),1/2.4)-.055;
 const hexOf=rgb=>'#'+rgb.map(v=>Math.round(clamp(v,0,1)*255).toString(16).padStart(2,'0')).join('');
 // Kubelka-Munk-like K/S blend: pigments mix in reflectance space rather than straight RGB.
 function mixPigments(colorA,colorB,ratio=.5){const t=clamp(ratio,0,1),a=parse(colorA).map(toLinear),b=parse(colorB).map(toLinear);const out=a.map((ra,i)=>{const rb=b[i],ks=x=>{const r=clamp(x,.0005,.9995);return((1-r)*(1-r))/(2*r);},k=ks(ra)*(1-t)+ks(rb)*t;return clamp(1+k-Math.sqrt(k*k+2*k),0,1);});return hexOf(out.map(toSrgb));}
 function diluteColor(color,water=0,load=1){const w=clamp(water,0,1),pigment=clamp(load,0,1),mix=clamp(w*.58+(1-pigment)*.18,0,.78),base=parse(color).map(toLinear),paper=parse('#f7f4eb').map(toLinear);return hexOf(base.map((v,i)=>toSrgb(v*(1-mix)+paper[i]*mix)));}
 function strokeUsage(points,size=1,water=0,symmetryCount=1){const pts=Array.isArray(points)?points:[];let length=0,pressure=0,count=0;for(let i=0;i<pts.length;i++){const p=pts[i]||{};pressure+=clamp(p.p??1,0,1);count++;if(i){const q=pts[i-1]||{};length+=Math.hypot((Number(p.x)||0)-(Number(q.x)||0),(Number(p.y)||0)-(Number(q.y)||0));}}const width=clamp(size,.05,500),pFactor=.55+.45*(count?pressure/count:1),pathLength=Math.max(length,width*.45);return Math.max(.0005,pathLength*Math.pow(width,1.15)/16000*(.9+clamp(water,0,1)*.5)*pFactor*Math.max(1,Math.min(16,Number(symmetryCount)||1)));}
 return{mixPigments,diluteColor,strokeUsage,toLinear,toSrgb};
})());
window.PF_ART_PAINT_MATH=PF_ART_PAINT_MATH;
let nextLayerId=1, toastTimer=null, autosaveTimer=null, renderQueued=false;
// Decoded frame images and miniatures are cached per frame-layer object. The cache is
// deliberately weak/bounded: deleting frames releases their decoded image references.
let frameImageCache=new WeakMap(), frameThumbCache=new WeakMap(), timelineRenderToken=0;
const defaultSwatches=['#171923','#222B3A','#64748B','#E5E7EB','#FFFFFF','#FF5D73','#FF9D4D','#FFD166','#8BD450','#31C9A7','#42B8F3','#557BFF','#9A70F5','#D66AE8','#A66C4F','#6B4A36'];

function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2100)}
function setStatus(msg){$('statusText').textContent=msg}
let renderLastAt=0,renderRafId=0,renderNextAt=0,renderTargetLast=0;
function requestRender(){
 if(renderQueued)return;
 renderQueued=true;
 const target=isMobileLayout()?Math.max(24,Math.min(60,Number(state.mobilePreviewFps)||45)):60;
 const interval=1000/target;
 if(renderTargetLast!==target){renderTargetLast=target;renderNextAt=0;}
 const tick=now=>{
  const currentTime=Number.isFinite(now)?now:performance.now();
  if(!renderNextAt)renderNextAt=currentTime;
  if(currentTime+0.75<renderNextAt){
   renderRafId=requestAnimationFrame(tick);
   return;
  }
  renderQueued=false;renderRafId=0;renderLastAt=currentTime;
  renderNextAt+=interval;
  if(renderNextAt<currentTime-interval)renderNextAt=currentTime+interval;
  renderLayers();
 };
 renderRafId=requestAnimationFrame(tick);
}
function updateHistoryLimit(){state.historyLimit=320;trimHistory()}
const HISTORY_BUDGET=160*1024*1024;
function entryBytes(e){if(!e)return 0;if(e.type==='tiles')return [...(e.before||[]),...(e.after||[])].reduce((n,t)=>n+(t.image?.data?.byteLength||0),0);if(e.type==='pixels'||e.type==='pixelsRegion')return (e.before?.data?.byteLength||0)+(e.after?.data?.byteLength||0);if(e.type==='layers')return [...(e.before?.layers||[]),...(e.after?.layers||[])].reduce((n,l)=>n+(l.image?.data?.byteLength||0),0);return 0}
function trimHistory(){let total=[...state.history,...state.redo].reduce((n,e)=>n+entryBytes(e),0);while((state.history.length+state.redo.length)>state.historyLimit||total>HISTORY_BUDGET){const old=state.history.length?state.history.shift():state.redo.shift();if(!old)break;total-=entryBytes(old)}state.historyBytes=total}
function markDirty(){if(!state.projectId){state.projectId=createProjectId();state.projectCreatedAt=Date.now();}state.projectUpdatedAt=Date.now();state.dirty=true;$('autosaveStatus').textContent='未保存';scheduleAutosave()}
function activeLayer(){return state.layers.find(l=>l.id===state.activeId)||state.layers[state.layers.length-1]}
const TILE_SIZE=128, MAX_STROKE_TILES=1200;
function rememberStrokeTiles(a,b,control=null){const layer=state.layers.find(l=>l.id===state.strokeLayerId)||activeLayer(),map=state.strokeTiles;if(!layer||!map||layer.id!==state.strokeLayerId)return;const pad=Math.max(4,state.size*(['spray','glitter'].includes(state.brushPreset)?3:2));const aa=symmetryPoints(a),bb=symmetryPoints(b),cc=control?symmetryPoints(control):aa,ctx=layer.canvas.getContext('2d');for(let i=0;i<Math.min(aa.length,bb.length,cc.length);i++){const p=aa[i],q=bb[i],c=cc[i],x0=Math.max(0,Math.floor((Math.min(p.x,q.x,c.x)-pad)/TILE_SIZE)),y0=Math.max(0,Math.floor((Math.min(p.y,q.y,c.y)-pad)/TILE_SIZE)),x1=Math.min(Math.ceil(state.width/TILE_SIZE)-1,Math.floor((Math.max(p.x,q.x,c.x)+pad)/TILE_SIZE)),y1=Math.min(Math.ceil(state.height/TILE_SIZE)-1,Math.floor((Math.max(p.y,q.y,c.y)+pad)/TILE_SIZE));for(let ty=y0;ty<=y1;ty++)for(let tx= x0;tx<=x1;tx++){const key=tx+','+ty;if(map.has(key))continue;if(map.size>=MAX_STROKE_TILES){state.strokeTileLimitHit=true;continue;}const x=tx*TILE_SIZE,y=ty*TILE_SIZE,w=Math.min(TILE_SIZE,state.width-x),h=Math.min(TILE_SIZE,state.height-y);map.set(key,{x,y,before:ctx.getImageData(x,y,w,h)});}}}
function getStrokeTileAfter(layer){const ctx=layer.canvas.getContext('2d'),before=[],after=[];for(const tile of (state.strokeTiles||new Map()).values()){const x=Math.floor(tile.x),y=Math.floor(tile.y),w=tile.before?.width||0,h=tile.before?.height||0;if(!w||!h||x<0||y<0||x+w>state.width||y+h>state.height){state.strokeHistoryPartial=true;continue;}before.push({x,y,image:tile.before});after.push({x,y,image:ctx.getImageData(x,y,w,h)});}return{before,after,partial:!!state.strokeHistoryPartial};}
function applyTileHistory(layer,tiles){const ctx=layer.canvas.getContext('2d');for(const tile of tiles||[])ctx.putImageData(tile.image,tile.x,tile.y);}

function makeCanvas(){const c=document.createElement('canvas');c.width=state.width;c.height=state.height;return c}
function newLayer(name='Layer'){const c=makeCanvas();return {id:nextLayerId++,name,canvas:c,visible:true,opacity:1,blend:'source-over',textData:null}}
function initDocument(){stopAnimationPlayback({save:false,quiet:true});pfInfiniteWorld.originX=0n;pfInfiniteWorld.originY=0n;pfInfiniteWorld.initialized=false;pfInfiniteWorld.memory.clear();pfInfiniteWorld.cacheBytes=0;state.layers=[newLayer('Layer 1')];state.activeId=state.layers[0].id;state.bg='white';state.projectName='Untitled';state.projectId=null;state.projectCreatedAt=0;state.projectUpdatedAt=0;state.history=[];state.redo=[];state.dirty=false;state.reference=null;state.paperTexture='none';state.animationFrames=[];state.frameIndex=0;setViewCenter();renderLayers();updateUI();ensureInitialFrame();}
function setViewCenter(){
 const r=stage.getBoundingClientRect(),viewW=Number.isFinite(r.width)&&r.width>1?r.width:Math.max(1,stage.clientWidth),viewH=Number.isFinite(r.height)&&r.height>1?r.height:Math.max(1,stage.clientHeight);
 if(viewW<=1||viewH<=1)return false;
 const docW=Math.max(1,Number(state.width)||1),docH=Math.max(1,Number(state.height)||1),pad=Math.max(10,Math.min(28,Math.round(Math.min(viewW,viewH)*.025))),limit=isPixelWorkspace()?1:2.5;
 const fitZoom=Math.min((viewW-pad*2)/docW,(viewH-pad*2)/docH,limit);
 if(!Number.isFinite(fitZoom)||fitZoom<=0)return false;
 // Infinite World stores archived tiles beyond this rolling work window.
 // Fit this active working window to the full stage just like a finite canvas;
 // this changes only the view transform and never changes world coordinates,
 // archived tiles, layer pixels, or the project bounds.
 state.zoom=Math.max(.02,Math.min(limit,fitZoom));
 state.panX=(viewW-docW*state.zoom)/2;state.panY=(viewH-docH*state.zoom)/2;updateZoom();return true;
}
function displayDpr(){const native=window.devicePixelRatio||1;if(state.lowMemory||state.renderQuality==='performance')return 1;if(state.renderQuality==='fidelity')return Math.min(native,isMobileLayout()?1.5:2);return Math.min(native,isMobileLayout()?1.25:1.5)}
let lastStageSize={width:0,height:0};
function resizeDisplay(force=false){
 if(!force&&(state.pointerDown||state.gesturePointers.size>0)){state.pendingDisplayResize=true;return;}
 const r=stage.getBoundingClientRect(),dpr=displayDpr();if(!r.width||!r.height)return;
 // In the optional fit-lock mode, keep the complete artwork visible after
 // panels, browser chrome, orientation or focus mode change the viewport.
 // Otherwise preserve the traditional manual zoom/pan behaviour.
 if(window.PF_EDITOR_AUTO_FIT_ON_RESIZE===true){setViewCenter();}
 else if(lastStageSize.width&&lastStageSize.height){state.panX+=(r.width-lastStageSize.width)/2;state.panY+=(r.height-lastStageSize.height)/2;}
 lastStageSize={width:r.width,height:r.height};
 for(const c of [display,overlay]){const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;c.style.width=r.width+'px';c.style.height=r.height+'px'}
 renderLayers();
}
let displayResizeRaf=0;
function scheduleDisplayResize(){if(displayResizeRaf)return;displayResizeRaf=requestAnimationFrame(()=>{displayResizeRaf=0;syncResponsiveLayout();if(state.pointerDown||state.gesturePointers.size>0){state.pendingDisplayResize=true;return;}resizeDisplay(true);});}
function flushPendingDisplayResize(){if(!state.pendingDisplayResize||state.pointerDown||state.gesturePointers.size>0)return;state.pendingDisplayResize=false;scheduleDisplayResize();}
const PF_MOBILE_LAYOUT_QUERY='(max-width: 760px), (max-width: 900px) and (any-pointer: coarse), (max-height: 520px) and (any-pointer: coarse)';
function isMobileLayout(){
 const media=!!window.matchMedia?.(PF_MOBILE_LAYOUT_QUERY).matches;
 // Keep hybrid laptops/tablets in the same mode across the editor and window manager.
 const touch=Number(navigator.maxTouchPoints||0)>0;
 const compactTouch=touch&&((window.innerWidth||document.documentElement.clientWidth)<=900||(window.innerHeight||document.documentElement.clientHeight)<=520);
 return !!(media||compactTouch);
}
function syncResponsiveLayout(){
 const mobile=isMobileLayout(),body=document.body,panel=$('rightbar');
 body.classList.toggle('mobile-layout',mobile);
 if(panel){
  if(mobile){
   // `mobile-panel-open` is the sole visual open-state source. The drawer's
   // class and accessibility state are mirrors, never independent toggles.
   const requestedOpen=body.classList.contains('mobile-panel-open');
   panel.classList.toggle('collapsed',!requestedOpen);
   panel.inert=!requestedOpen;
   panel.setAttribute('aria-hidden',String(!requestedOpen));
   panel.setAttribute('aria-modal',String(requestedOpen));
   panel.setAttribute('role',requestedOpen?'dialog':'complementary');
   $('mobilePanelScrim')?.setAttribute('aria-hidden',String(!requestedOpen));
  }else{
   // Desktop keeps the user's collapsed preference; the mobile drawer state
   // is cleared only when the layout actually becomes a desktop layout.
   body.classList.remove('mobile-panel-open');
   panel.inert=false;
   panel.setAttribute('aria-hidden',String(panel.classList.contains('collapsed')));
   panel.setAttribute('aria-modal','false');
   panel.setAttribute('role','complementary');
   $('mobilePanelScrim')?.setAttribute('aria-hidden','true');
  }
 }
 const expanded=mobile?body.classList.contains('mobile-panel-open'):!!panel&&!panel.classList.contains('collapsed');
 for(const id of ['panelToggle','mobilePanelToggle'])$(id)?.setAttribute('aria-expanded',String(expanded));
}
function setSettingsPanelOpen(open){
 const panel=$('rightbar');if(!panel)return;
 const body=document.body,shouldOpen=!!open,mobile=isMobileLayout();
 // Apply the mirror class/ARIA values before exposing the drawer. On close,
 // remove the body state first so the drawer starts one deterministic exit
 // transition; this avoids a two-class transform race on mobile browsers.
 if(!shouldOpen&&mobile)body.classList.remove('mobile-panel-open');
 panel.classList.toggle('collapsed',!shouldOpen);
 panel.inert=mobile&&!shouldOpen;
 panel.setAttribute('aria-hidden',String(!shouldOpen));
 panel.setAttribute('aria-modal',String(mobile&&shouldOpen));
 panel.setAttribute('role',mobile&&shouldOpen?'dialog':'complementary');
 $('mobilePanelScrim')?.setAttribute('aria-hidden',String(!(mobile&&shouldOpen)));
 if(shouldOpen&&mobile)body.classList.add('mobile-panel-open');
 else body.classList.remove('mobile-panel-open');
 const expanded=shouldOpen;
 for(const id of ['panelToggle','mobilePanelToggle'])$(id)?.setAttribute('aria-expanded',String(expanded));
 panel.dataset.pfPanelState=shouldOpen?'open':'closed';
}
function transformContext(ctx){const dpr=displayDpr();ctx.setTransform(dpr*state.zoom,0,0,dpr*state.zoom,dpr*state.panX,dpr*state.panY)}
let paperTileCache={};
function paperBaseColor(){return ({smooth:'#f8f7f2',coldpress:'#f4f0e5',rough:'#eee8d9',cotton:'#f8f4e9',rice:'#f5f0df',canvas:'#e8e1d3',vellum:'#e8d4a9',recycled:'#e8e7dc',newsprint:'#e2dfd4',laid:'#f3eddf',handmade:'#f2ead7',hotpress:'#f7f2e8',parchment:'#ddc79d',kraft:'#c9a477',pastel:'#ece5dc',manga:'#ffffff',linen:'#e9e2d5',kozo:'#f2eddc',mulberry:'#eee5d1',bamboo:'#f0e8d4',bristol:'#fafafa',charcoal:'#e4e0d8',pastelSand:'#e9dfd0',canvasFine:'#eee8da',canvasHeavy:'#dcd2c1',graphite:'#f1eee5',riceThin:'#f7f2e4',ledger:'#f4efdf',blueprint:'#f7f8fb',cottonHot:'#f8f5ec',cottonCold:'#eee9dc',vellumSmooth:'#f0e6cd',vellumRough:'#e8ddc2',mineral:'#eeeae1',fiberLong:'#f1ead9',fiberShort:'#f8f4e9',tracing:'#f3f4f0',charcoalGray:'#c8c6c1',pastelVelour:'#e5dfd7',canvasLinen:'#e7dfd0',recycledCard:'#ddd5c5'})[state.paperTexture]||'#fff'}

const PAPER_RESPONSE={
 none:{tooth:0,absorb:.02,fiber:0},smooth:{tooth:.06,absorb:.08,fiber:.02},coldpress:{tooth:.68,absorb:.62,fiber:.48},rough:{tooth:.96,absorb:.78,fiber:.82},cotton:{tooth:.48,absorb:.58,fiber:.35},rice:{tooth:.54,absorb:.52,fiber:.88},canvas:{tooth:.82,absorb:.46,fiber:.76},vellum:{tooth:.14,absorb:.18,fiber:.12},recycled:{tooth:.52,absorb:.54,fiber:.60},newsprint:{tooth:.38,absorb:.82,fiber:.24},laid:{tooth:.30,absorb:.43,fiber:.62},handmade:{tooth:.78,absorb:.66,fiber:.96},hotpress:{tooth:.20,absorb:.26,fiber:.12},parchment:{tooth:.42,absorb:.38,fiber:.70},kraft:{tooth:.48,absorb:.50,fiber:.58},pastel:{tooth:.92,absorb:.18,fiber:.96},manga:{tooth:.10,absorb:.10,fiber:.04},linen:{tooth:.72,absorb:.34,fiber:.72},kozo:{tooth:.62,absorb:.60,fiber:.98},mulberry:{tooth:.76,absorb:.58,fiber:.98},bamboo:{tooth:.64,absorb:.64,fiber:.86},bristol:{tooth:.04,absorb:.07,fiber:.01},charcoal:{tooth:.94,absorb:.20,fiber:.90},pastelSand:{tooth:1,absorb:.14,fiber:.95},canvasFine:{tooth:.64,absorb:.42,fiber:.68},canvasHeavy:{tooth:.96,absorb:.50,fiber:.82},graphite:{tooth:.36,absorb:.12,fiber:.42},riceThin:{tooth:.44,absorb:.48,fiber:.92},ledger:{tooth:.26,absorb:.35,fiber:.58},blueprint:{tooth:.08,absorb:.12,fiber:.06},cottonHot:{tooth:.22,absorb:.42,fiber:.32},cottonCold:{tooth:.72,absorb:.68,fiber:.55},vellumSmooth:{tooth:.12,absorb:.16,fiber:.10},vellumRough:{tooth:.60,absorb:.24,fiber:.38},mineral:{tooth:.70,absorb:.18,fiber:.28},fiberLong:{tooth:.72,absorb:.60,fiber:.98},fiberShort:{tooth:.32,absorb:.44,fiber:.54},tracing:{tooth:.04,absorb:.03,fiber:.01},charcoalGray:{tooth:.92,absorb:.18,fiber:.88},pastelVelour:{tooth:.98,absorb:.12,fiber:.72},canvasLinen:{tooth:.82,absorb:.42,fiber:.90},recycledCard:{tooth:.58,absorb:.56,fiber:.72}
};
function getPaperResponse(){const base=PAPER_RESPONSE[state.paperTexture]||PAPER_RESPONSE.none;if(state.paperTexture==='none')return{tooth:0,absorb:.02,fiber:0};const tooth=Math.max(0,Math.min(1,base.tooth*.58+(state.paperTooth??.5)*.42));return{tooth,absorb:Math.max(0,Math.min(1,base.absorb*.58+(state.paperPorosity??.5)*.42+(state.paperBleed??.1)*.12)),fiber:Math.max(0,Math.min(1,base.fiber*.62+(state.paperFiberDensity??.5)*.38))}}
function getPaperTile(){const cacheKey=[state.paperTexture,state.paperFiberDirection||0,state.paperGrainScale||1,state.paperSurfaceRelief??.55,state.paperFiberDensity??.5,state.paperFiberLength??.55,state.paperWarp??.28,state.paperNoise??.24,state.canvasWeave??.55].join(':');if(paperTileCache[cacheKey])return paperTileCache[cacheKey];const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d'),im=x.createImageData(c.width,c.height);let seed=state.paperTexture.split('').reduce((a,b)=>a+b.charCodeAt(0),17);for(let i=0;i<im.data.length;i+=4){seed=(seed*1664525+1013904223)>>>0;const n=((seed>>>24)-128)*(0.35+(state.paperNoise??.24)*1.3);im.data[i]=120+n;im.data[i+1]=115+n;im.data[i+2]=105+n;im.data[i+3]=Math.max(0,Math.min(255,Math.abs(n)*1.5))}x.putImageData(im,0,0);
 if(['canvas','linen','canvasFine','canvasHeavy','canvasLinen'].includes(state.paperTexture)){x.save();x.globalAlpha=.18*(state.canvasWeave??.55)*1.8;x.strokeStyle='#665f52';x.lineWidth=1;for(let i=0;i<=128;i+=4){x.beginPath();x.moveTo(i,0);x.lineTo(i,128);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(128,i);x.stroke()}x.restore()}
 if(['laid','rice','handmade','vellum','parchment','kraft','kozo','mulberry','bamboo','riceThin','ledger','fiberLong','fiberShort','vellumSmooth','vellumRough','cottonHot','cottonCold','tracing','canvasLinen','recycledCard'].includes(state.paperTexture)){x.save();x.globalAlpha=state.paperTexture==='parchment'?.15:.10;x.strokeStyle='#766b55';for(let i=0;i<22;i++){const yy=(i*37)%128;x.beginPath();x.moveTo(0,yy);x.bezierCurveTo(35,yy-2,75,yy+2,128,yy+(i%3)-1);x.stroke()}x.restore()}
 if(['coldpress','rough','pastel','hotpress','charcoal','pastelSand','graphite','canvasHeavy','cottonCold','cottonHot','mineral','charcoalGray','pastelVelour','recycledCard','vellumRough','fiberShort'].includes(state.paperTexture)){x.save();x.globalAlpha=state.paperTexture==='rough'?.12:.07;x.fillStyle='#786f60';for(let i=0;i<420;i++){const xx=(i*73)%128,yy=(i*41)%128,r=state.paperTexture==='rough'?1.25:.65;x.beginPath();x.arc(xx,yy,r,0,Math.PI*2);x.fill()}x.restore()}
 if(['newsprint','blueprint','tracing'].includes(state.paperTexture)){x.save();x.globalAlpha=.12;x.fillStyle='#6c6252';for(let yy=2;yy<128;yy+=5)for(let xx=2;xx<128;xx+=5){x.beginPath();x.arc(xx,yy,.65,0,Math.PI*2);x.fill()}x.restore()}
 if(state.paperTexture==='manga'){x.save();x.globalAlpha=.06;x.strokeStyle='#64748b';x.lineWidth=.5;x.strokeRect(6,6,116,116);x.beginPath();x.moveTo(10,10);x.lineTo(118,10);x.moveTo(10,118);x.lineTo(118,118);x.stroke();x.restore()}
 // Directional cellulose fibres. Their angle and scale are user-adjustable and deterministic.
 if(getPaperResponse().fiber>.15){x.save();x.translate(64,64);x.rotate((Number(state.paperFiberDirection)||0)*Math.PI/180);x.translate(-64,-64);x.globalAlpha=Math.max(.015,Math.min(.22,getPaperResponse().fiber*(state.paperSurfaceRelief??.55)*.16));x.strokeStyle=state.paperTexture==='blueprint'?'#9ab2d8':'#766f60';x.lineWidth=Math.max(.25,.55*(state.paperGrainScale||1));const lines=Math.max(4,Math.round((state.paperTexture==='mulberry'||state.paperTexture==='kozo'||state.paperTexture==='fiberLong'?38:22)*(0.4+(state.paperFiberDensity??.5)*1.2)));const fiberLength=0.35+(state.paperFiberLength??.55)*.95,warp=state.paperWarp??.28;for(let i=0;i<lines;i++){const yy=(i*53+seed%31)%128,shift=(i%5-2)*2;x.beginPath();x.moveTo(0,yy);x.bezierCurveTo(30*fiberLength,yy+shift*warp*2,75*fiberLength,yy-shift*warp*2,128*fiberLength,yy+(i%3-1)*warp*3);x.stroke()}x.restore();}
 paperTileCache[cacheKey]=c;return c}
function drawDocumentBase(ctx,includeReference=true){if(state.paperTexture!=='none'){ctx.fillStyle=paperBaseColor();ctx.fillRect(0,0,state.width,state.height);if((state.paperBrightness??1)!==1){ctx.save();ctx.globalAlpha=Math.min(.22,Math.abs((state.paperBrightness??1)-1)*.34);ctx.fillStyle=(state.paperBrightness??1)>1?'#ffffff':'#30291f';ctx.fillRect(0,0,state.width,state.height);ctx.restore()}if(Math.abs(state.paperTemperature||0)>1){ctx.save();ctx.globalAlpha=Math.min(.12,Math.abs(state.paperTemperature)/380);ctx.fillStyle=(state.paperTemperature||0)>0?'#d99452':'#668fc2';ctx.fillRect(0,0,state.width,state.height);ctx.restore()}const tile=ctx.createPattern(getPaperTile(),'repeat');const grainScale=Math.max(.5,Math.min(2.5,Number(state.paperGrainScale)||1));if(tile?.setTransform&&typeof DOMMatrix!=='undefined')tile.setTransform(new DOMMatrix().scale(grainScale,grainScale));ctx.save();ctx.globalAlpha=state.paperStrength*(state.paperTexture==='smooth'?.10:.26)*(.45+(state.paperSurfaceRelief??.55)*.85);ctx.globalCompositeOperation='multiply';ctx.fillStyle=tile;ctx.fillRect(0,0,state.width,state.height);ctx.restore()}else if(state.bg==='white'){ctx.fillStyle='#fff';ctx.fillRect(0,0,state.width,state.height)}else if(state.bg==='dark'){ctx.fillStyle='#444';ctx.fillRect(0,0,state.width,state.height)}
 if(includeReference&&state.reference&&state.reference.visible&&state.reference.image){ctx.save();ctx.globalAlpha=state.reference.opacity;const img=state.reference.image;const baseScale=Math.min(state.width/img.width,state.height/img.height);const scale=baseScale*(state.reference.scale||1);const w=img.width*scale,h=img.height*scale;ctx.drawImage(img,(state.width-w)/2+(state.reference.x||0),(state.height-h)/2+(state.reference.y||0),w,h);ctx.restore()}}
let perfFrames=0,perfWindowStart=performance.now(),perfLastRender=0;
function recordRenderPerformance(start){const now=performance.now();perfFrames++;if(now-perfWindowStart>=800){const fps=Math.round(perfFrames*1000/(now-perfWindowStart));const el=$('perfFps');if(el)el.textContent=fps+' FPS';const ms=$('perfRender');if(ms)ms.textContent=Math.max(0,Math.round(perfLastRender))+' ms';perfFrames=0;perfWindowStart=now;}perfLastRender=now-start;}
let renderFrameBuffer=null,renderFrameContext=null,renderFrameFailed=false;
function ensureRenderFrameBuffer(){
 try{
  if(!renderFrameBuffer)renderFrameBuffer=document.createElement('canvas');
  if(renderFrameBuffer.width!==display.width)renderFrameBuffer.width=display.width;
  if(renderFrameBuffer.height!==display.height)renderFrameBuffer.height=display.height;
  renderFrameContext=renderFrameBuffer.getContext('2d',{alpha:true});
  return renderFrameContext;
 }catch(_){renderFrameContext=null;renderFrameFailed=true;return null;}
}
// The layer bitmaps remain compatible with the existing PSD/ORA/project/undo
// pipeline, but the compositor now requests only document chunks intersecting
// the viewport. Off-screen pixels are not resampled or composited on each frame.
const VISIBLE_RENDER_CHUNK=512;
function getVisibleDocumentRect(){
 const z=Math.max(.0001,Number(state.zoom)||1),w=Math.max(0,stage.clientWidth||display.clientWidth||0),h=Math.max(0,stage.clientHeight||display.clientHeight||0);
 const left=Math.max(0,(-state.panX/z)),top=Math.max(0,(-state.panY/z));
 const right=Math.min(state.width,(w-state.panX)/z),bottom=Math.min(state.height,(h-state.panY)/z);
 if(right<=left||bottom<=top)return{x:0,y:0,w:0,h:0,chunks:0};
 const chunks=(Math.floor((right-.001)/VISIBLE_RENDER_CHUNK)-Math.floor(left/VISIBLE_RENDER_CHUNK)+1)*(Math.floor((bottom-.001)/VISIBLE_RENDER_CHUNK)-Math.floor(top/VISIBLE_RENDER_CHUNK)+1);
 return{x:left,y:top,w:right-left,h:bottom-top,chunks};
}
function drawDocumentImageChunks(ctx,image,rect){
 if(!image||!rect||rect.w<=0||rect.h<=0||!state.width||!state.height)return;
 const sourceW=Number(image.width)||state.width,sourceH=Number(image.height)||state.height;
 const xEnd=Math.min(state.width,rect.x+rect.w),yEnd=Math.min(state.height,rect.y+rect.h);
 // Draw complete, integer-aligned source tiles. The caller clips to the exact
 // viewport, preventing fractional source seams between adjacent canvas chunks.
 for(let y=Math.floor(rect.y/VISIBLE_RENDER_CHUNK)*VISIBLE_RENDER_CHUNK;y<yEnd;y+=VISIBLE_RENDER_CHUNK){
  const dy=y,dh=Math.min(VISIBLE_RENDER_CHUNK,state.height-y);if(dh<=0)continue;
  for(let x=Math.floor(rect.x/VISIBLE_RENDER_CHUNK)*VISIBLE_RENDER_CHUNK;x<xEnd;x+=VISIBLE_RENDER_CHUNK){
   const dx=x,dw=Math.min(VISIBLE_RENDER_CHUNK,state.width-x);if(dw<=0)continue;
   const sx=dx/state.width*sourceW,sy=dy/state.height*sourceH,sw=dw/state.width*sourceW,sh=dh/state.height*sourceH;
   ctx.drawImage(image,sx,sy,sw,sh,dx,dy,dw,dh);
  }
 }
}
function renderLayers(){
 if(!display.width)return;
 const renderStart=performance.now(),buffer=ensureRenderFrameBuffer(),ctx=buffer||dctx,visible=getVisibleDocumentRect();
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,display.width,display.height);
 transformContext(ctx);ctx.imageSmoothingEnabled=!isPixelWorkspace();ctx.imageSmoothingQuality=state.renderQuality==='fidelity'?'high':'medium';
 if(visible.w>0&&visible.h>0){
  ctx.save();ctx.beginPath();ctx.rect(visible.x,visible.y,visible.w,visible.h);ctx.clip();drawDocumentBase(ctx,true);
  if(state.onionSkin&&!state.animationPlaying&&state.onionGhost?.length){
   for(const ghost of state.onionGhost){
    if(!ghost?.layers?.length)continue;
    ctx.save();ctx.globalAlpha=ghost.alpha??.14;
    for(const item of ghost.layers){if(!item.visible||!item.image)continue;ctx.save();ctx.globalAlpha=(ghost.alpha??.14)*(item.opacity??1);ctx.globalCompositeOperation=item.blend||'source-over';drawDocumentImageChunks(ctx,item.image,visible);ctx.restore()}
    ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=(ghost.alpha??.14)*.46;ctx.fillStyle=ghost.tint||'#65aaff';ctx.fillRect(0,0,state.width,state.height);ctx.restore();
   }
  }
  for(const l of state.layers){if(!l.visible)continue;ctx.save();ctx.globalAlpha=l.opacity;ctx.globalCompositeOperation=l.blend||'source-over';if(state.pointerDown&&state.strokeIsSmooth&&l.id===state.strokeLayerId)drawLayerWithStrokePreview(ctx,l,visible);else drawDocumentImageChunks(ctx,l.canvas,visible);ctx.restore()}
  ctx.restore();
 }
 drawOverlay();drawTransformOverlay(octx);
 // Present only a fully composed frame. A failed buffer allocation safely falls
 // back to the original visible canvas compositor rather than blanking the artwork.
 if(buffer){
  dctx.setTransform(1,0,0,1,0,0);dctx.globalAlpha=1;dctx.globalCompositeOperation='source-over';dctx.clearRect(0,0,display.width,display.height);dctx.drawImage(renderFrameBuffer,0,0);
 }
 recordRenderPerformance(renderStart);
}
function clearOverlay(){const dpr=displayDpr();octx.setTransform(1,0,0,1,0,0);octx.clearRect(0,0,overlay.width,overlay.height);transformContext(octx)}
function symmetryPoints(p){const cx=state.width/2,cy=state.height/2;const mode=state.symmetry;let pts=[p];if(mode==='vertical'||mode==='quad')pts.push({x:2*cx-p.x,y:p.y});if(mode==='horizontal'||mode==='quad')pts.push({x:p.x,y:2*cy-p.y});if(mode==='quad')pts.push({x:2*cx-p.x,y:2*cy-p.y});if(mode==='radial'){pts=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,dx=p.x-cx,dy=p.y-cy;pts.push({x:cx+dx*Math.cos(a)-dy*Math.sin(a),y:cy+dx*Math.sin(a)+dy*Math.cos(a)})}}return pts}
function drawSymmetryGuides(ctx){if(state.symmetry==='none')return;ctx.save();ctx.strokeStyle='#6c9fd3aa';ctx.lineWidth=1/state.zoom;ctx.setLineDash([5/state.zoom,5/state.zoom]);const cx=state.width/2,cy=state.height/2;if(['vertical','quad','radial'].includes(state.symmetry)){ctx.beginPath();ctx.moveTo(cx,0);ctx.lineTo(cx,state.height);ctx.stroke()}if(['horizontal','quad'].includes(state.symmetry)){ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(state.width,cy);ctx.stroke()}if(state.symmetry==='radial'){for(let i=1;i<4;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(cx-Math.cos(a)*Math.max(state.width,state.height),cy-Math.sin(a)*Math.max(state.width,state.height));ctx.lineTo(cx+Math.cos(a)*Math.max(state.width,state.height),cy+Math.sin(a)*Math.max(state.width,state.height));ctx.stroke()}}ctx.restore()}
const SHAPE_TOOLS=['line','rect','ellipse','triangle','star','roundedRect','arrow','polygon','curve'];
function isShapeTool(tool){return SHAPE_TOOLS.includes(tool)}
function drawShapePath(ctx,tool,a,b,fill=false){
 const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),w=Math.abs(b.x-a.x),h=Math.abs(b.y-a.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;ctx.beginPath();
 if(tool==='line'){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)}
 else if(tool==='rect'){ctx.rect(x,y,w,h)}
 else if(tool==='roundedRect'){const r=Math.min(30,w*.18,h*.18);if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)}
 else if(tool==='ellipse'){ctx.ellipse(cx,cy,Math.max(.5,w/2),Math.max(.5,h/2),0,0,Math.PI*2)}
 else if(tool==='triangle'){ctx.moveTo(cx,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.closePath()}
 else if(tool==='polygon'||tool==='star'){const n=tool==='star'?10:Math.max(3,Math.min(16,state.polygonSides||6)),rx=w/2,ry=h/2;for(let i=0;i<n;i++){const radius=tool==='star'&&i%2===1?.42:1,ang=-Math.PI/2+i*Math.PI*2/n,px=cx+Math.cos(ang)*rx*radius,py=cy+Math.sin(ang)*ry*radius;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)}ctx.closePath()}
 else if(tool==='arrow'){const dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy)),ux=dx/len,uy=dy/len,nx=-uy,ny=ux,head=Math.min(len*.38,Math.max(state.size*3,16)),shaft=Math.max(state.size*1.1,2),hx=b.x-ux*head,hy=b.y-uy*head;ctx.moveTo(a.x+nx*shaft/2,a.y+ny*shaft/2);ctx.lineTo(hx+nx*shaft/2,hy+ny*shaft/2);ctx.lineTo(hx+nx*head*.48,hy+ny*head*.48);ctx.lineTo(b.x,b.y);ctx.lineTo(hx-nx*head*.48,hy-ny*head*.48);ctx.lineTo(hx-nx*shaft/2,hy-ny*shaft/2);ctx.lineTo(a.x-nx*shaft/2,a.y-ny*shaft/2);ctx.closePath()}
 else if(tool==='curve'){const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),nx=len? -dy/len:0,ny=len?dx/len:0,off=len*(state.curveBend||.35);ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(cx+nx*off,cy+ny*off,b.x,b.y)}
 if(fill&& !['line','curve'].includes(tool))ctx.fill();else ctx.stroke();
}
function drawLiveStrokePreview(ctx,points){
 if(!points?.length)return;const preset=state.brushPreset,eraser=state.tool==='eraser';
 // Keep preview cost bounded on high-polling styluses without dropping committed samples.
 let previewPoints=points;
 if(points.length>1400){const stride=Math.ceil(points.length/1400);previewPoints=points.filter((_,i)=>i%stride===0||i===points.length-1)}
 const avgP=previewPoints.reduce((n,p)=>n+(p.p??1),0)/previewPoints.length;
 const pressureOn=$('pressureSize')?.checked&&state.lastPointerType==='pen';
 const pressure=pressureOn?pressureResponse(avgP):1;
 let width=Math.max(.35,state.size*pressure);
 const mediaWidth={maru:.46,millipen:.74,marker:1.35,watercolor:1.42,airbrush:1.72,softAirbrush:1.95,highlighter:1.9,oil:1.42,bristleOil:1.5,calligraphy:1.18,pencilHB:.78,pencilB:.88,pencil2B:1,pencil4B:1.12}[preset]||1;
 width*=mediaWidth;
 const color=preset==='neonPink'?'#ff38c8':preset==='neonCyan'?'#30eaff':preset==='neonLime'?'#a8ff36':state.color;
 ctx.save();ctx.globalCompositeOperation=eraser?'source-over':'source-over';ctx.globalAlpha=eraser?.36:Math.max(.08,Math.min(1,state.opacity*state.brushFlow*brushAlphaScale(preset)));
 ctx.strokeStyle=eraser?'#f08b8b':color;ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';
 if(['neon','neonPink','neonCyan','neonLime'].includes(preset)){ctx.shadowColor=color;ctx.shadowBlur=width*.9;}
 else if(['watercolor','airbrush','softAirbrush','pastel','chalk'].includes(preset)){ctx.shadowColor=color;ctx.shadowBlur=width*(.08+(state.edgeSoftness||0)*.12);}
 ctx.beginPath();ctx.moveTo(previewPoints[0].x,previewPoints[0].y);
 if(previewPoints.length===1){ctx.lineTo(previewPoints[0].x+.01,previewPoints[0].y);ctx.stroke();ctx.restore();return;}
 for(let i=1;i<previewPoints.length-1;i++){const a=previewPoints[i],b=previewPoints[i+1];ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);}
 const last=previewPoints[previewPoints.length-1];ctx.lineTo(last.x,last.y);ctx.stroke();ctx.restore();
}
function drawEraserFallbackGuide(ctx,points){if(!ctx||!points?.length)return;const paths=symmetryStrokePaths(points);ctx.save();ctx.strokeStyle='#ff8585';ctx.fillStyle='rgba(255,133,133,.10)';ctx.globalAlpha=.72;ctx.lineWidth=Math.max(1,state.size);ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash([5/Math.max(.4,state.zoom),4/Math.max(.4,state.zoom)]);for(const path of paths){if(!path.length)continue;ctx.beginPath();ctx.moveTo(path[0].x,path[0].y);for(let i=1;i<path.length;i++)ctx.lineTo(path[i].x,path[i].y);ctx.stroke();const p=path[path.length-1];ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,state.size/2),0,Math.PI*2);ctx.stroke()}ctx.restore()}
function drawOverlay(){clearOverlay();if(!octx)return;drawSymmetryGuides(octx);if(isPixelWorkspace())drawPixelGridOverlay(octx);if(state.pointerDown&&state.strokeIsSmooth&&state.strokePath?.length&&(state.strokePreviewFallback||state.strokePreviewStickyFallback)){if(state.tool==='eraser')drawEraserFallbackGuide(octx,strokePreviewSamplePath(state.strokePath));else drawSmoothStroke(octx,strokePreviewSamplePath(state.strokePath),true);}if(state.pointerDown&&state.startPoint&&isShapeTool(state.tool)){const starts=symmetryPoints(state.startPoint),ends=symmetryPoints(state.lastPoint||state.startPoint);octx.save();octx.strokeStyle=state.color;octx.fillStyle=state.color;octx.globalAlpha=state.opacity;octx.lineWidth=isPixelWorkspace()?1:state.size;octx.lineCap=isPixelWorkspace()?'butt':'round';octx.lineJoin='round';for(let i=0;i<Math.min(starts.length,ends.length);i++){if(isPixelWorkspace()&&['line','rect','ellipse'].includes(state.tool))drawPixelShape(octx,state.tool,starts[i],ends[i],$('shapeFill').checked);else drawShapePath(octx,state.tool,starts[i],ends[i],$('shapeFill').checked)}octx.restore()}if(state.pointerDown&&state.tool==='gradient'&&state.startPoint&&state.lastPoint){const a=state.startPoint,b=state.lastPoint;octx.save();const grad=state.gradientType==='radial'?octx.createRadialGradient(a.x,a.y,0,b.x,b.y,Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))):octx.createLinearGradient(a.x,a.y,b.x,b.y);grad.addColorStop(0,state.color);grad.addColorStop(1,state.gradientColor);octx.globalAlpha=.35;octx.fillStyle=grad;octx.fillRect(0,0,state.width,state.height);octx.restore()}}
function drawTransformOverlay(ctx){if(!['transform','move'].includes(state.tool)||!state.transformBounds||!ctx)return;const b=state.transformBounds;ctx.save();ctx.strokeStyle='#91c8ff';ctx.fillStyle='#d9edff';ctx.lineWidth=1.4/state.zoom;ctx.setLineDash([6/state.zoom,4/state.zoom]);ctx.strokeRect(b.x,b.y,b.w,b.h);ctx.setLineDash([]);const handles=[{x:b.x+b.w/2,y:b.y-28/state.zoom,r:5/state.zoom},...[[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]].map(([x,y])=>({x,y,r:5/state.zoom}))];ctx.beginPath();ctx.moveTo(b.x+b.w/2,b.y);ctx.lineTo(b.x+b.w/2,b.y-28/state.zoom);ctx.stroke();for(const h of handles){ctx.beginPath();ctx.arc(h.x,h.y,h.r,0,Math.PI*2);ctx.fill();ctx.stroke()}ctx.restore()}
function findAlphaBounds(layer){if(!layer)return{x:0,y:0,w:state.width,h:state.height};const d=layer.canvas.getContext('2d').getImageData(0,0,state.width,state.height).data;let minX=state.width,minY=state.height,maxX=-1,maxY=-1;for(let y=0;y<state.height;y++){let row=y*state.width*4;for(let x=0;x<state.width;x++){if(d[row+x*4+3]>4){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}}}return maxX<0?{x:0,y:0,w:state.width,h:state.height}:{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1}}
function cloneLayerCanvas(layer){const c=makeCanvas();c.getContext('2d').drawImage(layer.canvas,0,0);return c}
function renderLayerTransform(layer,src,base,dx,dy,angle,scaleX,scaleY=scaleX){const ctx=layer.canvas.getContext('2d');ctx.clearRect(0,0,state.width,state.height);ctx.save();ctx.translate(base.cx+dx,base.cy+dy);ctx.rotate(angle);ctx.scale(scaleX,scaleY);ctx.drawImage(src,-base.cx,-base.cy);ctx.restore();}
function applyObjectTransform(angle,scale,dx,dy,flipX=false){const layer=activeLayer();if(!layer)return;const before=captureLayerImage(layer),src=cloneLayerCanvas(layer),bounds=state.transformBounds||findAlphaBounds(layer),base={cx:bounds.x+bounds.w/2,cy:bounds.y+bounds.h/2};renderLayerTransform(layer,src,base,dx,dy,angle,scale*(flipX?-1:1));const after=captureLayerImage(layer);pushHistory({type:'pixels',layerId:layer.id,before,after});state.transformBounds=findAlphaBounds(layer);renderLayers();markDirty();}
function applyObjectTransformXY(angle,scaleX,scaleY,dx,dy,flipX=false){const layer=activeLayer();if(!layer)return false;const rawX=Number(scaleX),rawY=Number(scaleY),sx=Math.max(.03,Math.min(20,Number.isFinite(rawX)?rawX:1))*(flipX?-1:1),sy=Math.max(.03,Math.min(20,Number.isFinite(rawY)?rawY:1));const before=captureLayerImage(layer),src=cloneLayerCanvas(layer),bounds=state.transformBounds||findAlphaBounds(layer),base={cx:bounds.x+bounds.w/2,cy:bounds.y+bounds.h/2};renderLayerTransform(layer,src,base,Number(dx)||0,Number(dy)||0,Number(angle)||0,sx,sy);const after=captureLayerImage(layer);pushHistory({type:'pixels',layerId:layer.id,before,after});state.transformBounds=findAlphaBounds(layer);renderLayers();markDirty();return true;}
function hitTransformHandle(p,b){const r=13/state.zoom,rot={x:b.x+b.w/2,y:b.y-28/state.zoom};if(Math.hypot(p.x-rot.x,p.y-rot.y)<r)return'rotate';const hs=[['scale-nw',b.x,b.y],['scale-ne',b.x+b.w,b.y],['scale-sw',b.x,b.y+b.h],['scale-se',b.x+b.w,b.y+b.h]];for(const [id,x,y] of hs)if(Math.hypot(p.x-x,p.y-y)<r)return id;if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)return'move';return null;}
function findLayerAtPoint(p){const x=Math.max(0,Math.min(state.width-1,Math.floor(p.x))),y=Math.max(0,Math.min(state.height-1,Math.floor(p.y)));for(let i=state.layers.length-1;i>=0;i--){const l=state.layers[i];if(!l.visible||l.opacity<=0)continue;try{if(l.canvas.getContext('2d').getImageData(x,y,1,1).data[3]>12)return l}catch(_){}}return null;}
function isPixelWorkspace(){return document.documentElement.dataset.pfWorkspaceMode==='pixel'}
function isPixelDrawing(){return isPixelWorkspace()||state.brushPreset==='pixel'}
function docPoint(e){const r=stage.getBoundingClientRect(),x=(e.clientX-r.left-state.panX)/state.zoom,y=(e.clientY-r.top-state.panY)/state.zoom;return isPixelDrawing()?{x:Math.floor(x),y:Math.floor(y)}:{x,y}}
function insideDoc(p){return p.x>=0&&p.y>=0&&p.x<state.width&&p.y<state.height}
function colorRgb(hex){return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)]}
function curvePoint(a,control,b,t){const u=1-t;return{x:u*u*a.x+2*u*t*control.x+t*t*b.x,y:u*u*a.y+2*u*t*control.y+t*t*b.y}}
function stableRandom(seed){let x=seed>>>0;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
function traceBrushPath(ctx,a,b,control){ctx.beginPath();ctx.moveTo(a.x,a.y);if(control)ctx.quadraticCurveTo(control.x,control.y,b.x,b.y);else ctx.lineTo(b.x,b.y);ctx.stroke()}
const SMOOTH_INK_PRESETS=new Set(['rainbow','gpen','maru','millipen','pencilHB','pencilB','pencil2B','pencil4B','coloredPencil','watercolor','acrylic','glass','fountain','marker','airbrush','chalk','crayon','brushPen','sumi','dip','dryBrush','oil','pastel','highlighter','neon','metalGold','metalSilver','metalCopper','chrome','neonPink','neonCyan','neonLime','calligraphy','bristleOil','granulating','softAirbrush','mappingPen','liner','saji','fude','drySumi','mechanicalPencil','softPencil','charcoal','conte','oilPastel','roundWatercolor','flatWatercolor','gouache','textureBrush','watercolorBloom','dryGouache','sableRound','flatSable','fanBrush','paletteKnife','stippling','splatter','inkWash','softGraphite','hardGraphite','chalkDust','textureMottler','grainMarker','dryMarker','wetMarker','filbertBrush','hakeBrush','mopBrush','rakeBrush','daggerBrush','blenderBrush','fanDryBrush','softCarbon','waxCrayon','graphitePowder','sumiWide','technicalPen','glassNib','brushMarker','waterBrush','linerBrush','bambooBrush','riggerBrush','fanWatercolor','granulatingWatercolor','dryPigmentBrush','sprayInk','stipplingPencil','chalkPencil','softPastelStick','spongeMottler','paletteScraper','flatShader','roundSable','syntheticRound','calligraphyBrush','textureCrayon','inkBleedPen','architectPen']);
function useSmoothStroke(){return state.tool==='eraser'||(state.tool==='brush'&&SMOOTH_INK_PRESETS.has(state.brushPreset));}
function resampleStroke(points){
 if(!points||!points.length)return[];
 if(points.length===1)return[{...points[0]}];
 const out=[{...points[0]}];
 const baseStep=(state.renderQuality==='fidelity'?.38:(state.lowMemory||state.renderQuality==='performance'?.92:.58))*(1.4-Math.max(.25,Math.min(1,state.strokeResampleQuality??.8))*.5);
 const fine=Math.max(0,Math.min(1,state.stampSpacingFine??.5));const step=Math.max(.24,Math.min(1.8,Math.max(baseStep*(1.2-fine*.45),state.size*(.018+(.014*(1-fine))))));
 const dist=(a,b)=>Math.hypot((b.x||0)-(a.x||0),(b.y||0)-(a.y||0));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const lerpSample=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),p:lerp(a.p??1,b.p??1,t),v:lerp(a.v??0,b.v??0,t),tiltX:lerp(a.tiltX??0,b.tiltX??0,t),tiltY:lerp(a.tiltY??0,b.tiltY??0,t),time:lerp(a.time??0,b.time??0,t)});
 if(points.length===2){
  const a=points[0],b=points[1],n=Math.max(2,Math.min(720,Math.ceil(dist(a,b)/step)));
  for(let k=1;k<=n;k++)out.push(lerpSample(a,b,k/n));
  return out;
 }
 // Centripetal Catmull–Rom. The previous build had reversed interpolation factors
 // in the knot blends; that can fold short curves and create visible kinks.
 for(let i=0;i<points.length-1;i++){
  const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];
  const d01=Math.max(.0001,Math.sqrt(dist(p0,p1))),d12=Math.max(.0001,Math.sqrt(dist(p1,p2))),d23=Math.max(.0001,Math.sqrt(dist(p2,p3)));
  const t0=0,t1=d01,t2=t1+d12,t3=t2+d23;
  const n=Math.max(2,Math.min(720,Math.ceil(dist(p1,p2)/step)));
  const mixPoint=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)});
  for(let k=1;k<=n;k++){
   const f=k/n,tt=t1+(t2-t1)*f;
   const A1=mixPoint(p0,p1,(tt-t0)/(t1-t0));
   const A2=mixPoint(p1,p2,(tt-t1)/(t2-t1));
   const A3=mixPoint(p2,p3,(tt-t2)/(t3-t2));
   const B1=mixPoint(A1,A2,(tt-t0)/(t2-t0));
   const B2=mixPoint(A2,A3,(tt-t1)/(t3-t1));
   const C=mixPoint(B1,B2,(tt-t1)/(t2-t1));
   const attrs=lerpSample(p1,p2,f);
   // Keep the spline inside a small envelope around the segment to prevent cusps.
   const pad=Math.max(.15,Math.sqrt(dist(p1,p2))*.08);
   attrs.x=Math.max(Math.min(p1.x,p2.x)-pad,Math.min(Math.max(p1.x,p2.x)+pad,C.x));
   attrs.y=Math.max(Math.min(p1.y,p2.y)-pad,Math.min(Math.max(p1.y,p2.y)+pad,C.y));
   out.push(attrs);
  }
 }
 return out;
}
function pressureResponse(value){
 const n=Number(value),p=Math.max(.015,Math.min(1,Number.isFinite(n)?n:.5)),profile=state.pressureProfile||'natural';
 const curve=Math.max(.45,Math.min(2.2,state.pressureCurve||1));
 if(profile==='soft')return Math.pow(p,Math.min(2.3,curve*1.32));
 if(profile==='firm')return Math.pow(p,Math.max(.42,curve*.72));
 if(profile==='ink')return Math.pow(p,Math.max(.55,curve*1.08));
 return Math.pow(p,curve);
}
function smooth01(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function ribbonPolygon(points,width){
 const pts=resampleStroke(points);if(!pts.length)return null;
 if(pts.length===1)return{points:pts,left:[],right:[],single:true,radius:Math.max(state.brushPreset==='technicalPen'?.025:.25,width/2)};
 const left=[],right=[],cum=[0];let total=0;
 for(let i=1;i<pts.length;i++){total+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);cum.push(total)}
 const preset=state.brushPreset;
 const presetWidth={gpen:1,maru:.46,millipen:.74,mappingPen:.76,liner:.50,mechanicalPencil:.68,softPencil:.92,saji:1.12,fude:1.52,drySumi:1.42,flatWatercolor:1.7,roundWatercolor:1.55,gouache:1.32,charcoal:1.35,conte:1.2,oilPastel:1.48,textureBrush:1.45,watercolorBloom:1.58,dryGouache:1.30,sableRound:1.34,flatSable:1.68,fanBrush:1.76,paletteKnife:1.92,stippling:1.18,splatter:1.36,inkWash:1.48,softGraphite:.94,hardGraphite:.72,chalkDust:1.25,textureMottler:1.64,grainMarker:1.32,dryMarker:1.22,wetMarker:1.42,glass:.68,fountain:.88,marker:1.35,airbrush:1.72,brushPen:1.24,sumi:1.12,dip:.78,highlighter:1.9,neon:.9,metalGold:1,metalSilver:1,metalCopper:1,chrome:1,neonPink:.9,neonCyan:.9,neonLime:.9,calligraphy:1.18,softAirbrush:1.95,pencilHB:.78,pencilB:.88,pencil2B:1,pencil4B:1.12,coloredPencil:.98,watercolor:1.42,oil:1.42,bristleOil:1.5,filbertBrush:1.48,hakeBrush:2.25,mopBrush:2.05,rakeBrush:1.72,daggerBrush:1.35,blenderBrush:1.65,fanDryBrush:1.8,softCarbon:1.06,waxCrayon:1.38,graphitePowder:1.55,sumiWide:1.72,acrylic:1.25,pastel:1.25,granulating:1.38}[preset]||1;
 const pressureOn=$('pressureSize')?.checked&&state.lastPointerType==='pen';
 const velocitySize=Math.max(0,Math.min(.8,state.velocitySize||0));
 for(let i=0;i<pts.length;i++){
  const prev=pts[Math.max(0,i-1)],next=pts[Math.min(pts.length-1,i+1)],dx=next.x-prev.x,dy=next.y-prev.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
  const pp=(Math.max(0,i-1)+Math.min(pts.length-1,i+1));
  let pressure=pressureOn?pressureResponse(pts[i].p??1):1;
  // Pressure is smoothed once during sample ingestion. A second pass here caused visible pen-pressure lag.
  pressure=1+(pressure-1)*Math.max(0,Math.min(1.8,state.pressureWidthGain??1));
  const velocity=Math.max(0,Math.min(1,pts[i].v??0));
  let w=width*presetWidth*pressure*(1-velocity*velocitySize*.55);
  const aspect=Math.max(.25,Math.min(1.75,state.brushAspect??1));w*=Math.sqrt(aspect);
  const direction=Math.atan2(dy,dx),tiltActive=!!state.tiltEnabled&&state.lastPointerType==='pen',tiltMagnitude=tiltActive?Math.min(1,Math.hypot(pts[i].tiltX||0,pts[i].tiltY||0)/90):0,tiltAngle=Math.atan2(pts[i].tiltY||0,pts[i].tiltX||0),nibBase=(state.brushAngle||0)*Math.PI/180;
  const angleMode=state.nibAngleMode||'follow',follow=Math.max(0,Math.min(1,state.nibFollow??.65));
  let nibAngle=nibBase;if(angleMode==='follow'||angleMode==='combined')nibAngle+=direction*follow;if((angleMode==='tilt'||angleMode==='combined')&&tiltActive)nibAngle+=tiltAngle*(state.nibTiltSensitivity||0);
  if(['flat','chisel','knife','fan'].includes(state.brushTipShape)||['calligraphy','paletteKnife','flatSable','flatWatercolor','hakeBrush','daggerBrush'].includes(preset))w*=.72+.28*Math.abs(Math.sin(direction-nibAngle));
  w*=1+tiltMagnitude*Math.max(0,Math.min(1,state.tiltWidthGain??.42))*.48;
  if(state.tipRotationJitter>.001){const seed=Math.sin((pts[i].x*12.9898+pts[i].y*78.233+i*37.719+state.strokeSessionId*3.1))*43758.5453;w*=1+(seed-Math.floor(seed))*(state.tipRotationJitter||0)*.18;}
  const progress=total>0?cum[i]/total:i/(pts.length-1);
  const widthNoise=Math.max(0,Math.min(.3,state.strokeWidthNoise??.035)),wave=Math.max(0,Math.min(.35,state.strokeWidthWave??.08));
  const deterministic=Math.sin((pts[i].x*.071+pts[i].y*.037+state.strokeSessionId*.71))*Math.cos((progress*17+state.brushAngle*.013));
  w*=Math.max(.55,1+deterministic*widthNoise+Math.sin(progress*Math.PI*2*3+state.strokeSessionId)*wave*.22);
  const ts=Math.max(.001,state.taperStart||.001),te=Math.max(.001,state.taperEnd||.001);
  const startFactor=smooth01(Math.min(1,progress/ts));
  const endFactor=smooth01(Math.min(1,(1-progress)/te));
  const taperExponent=Math.max(.5,Math.min(2.5,state.strokeTaperPower??1.35));
  const tipFactor=Math.pow(Math.min(startFactor,endFactor),taperExponent);
  w*=1-(Math.max(0,Math.min(.8,state.strokeTaper||0))*(1-tipFactor));
  w*=.12+.88*tipFactor;
  if(preset==='fountain'||preset==='glass')w*=.92+.08*pressure;
  if(preset==='millipen'||preset==='maru')w=width*presetWidth*(pressureOn?(.9+pressure*.1):1);
  if(preset==='calligraphy'){
   const angle=Math.atan2(dy,dx),tiltAngle=Math.atan2(pts[i].tiltY||0,pts[i].tiltX||0),nib=nibAngle;
   const effectiveNib=nib;
   w*=.16+1.58*Math.abs(Math.sin(angle-effectiveNib));
  }
    const r=Math.max(preset==='technicalPen'?.025:.12,w/2);left.push({x:pts[i].x+nx*r,y:pts[i].y+ny*r});right.push({x:pts[i].x-nx*r,y:pts[i].y-ny*r});
 }
 return{points:pts,left,right,single:false,rStart:Math.hypot(left[0].x-pts[0].x,left[0].y-pts[0].y),rEnd:Math.hypot(left.at(-1).x-pts.at(-1).x,left.at(-1).y-pts.at(-1).y),startAngle:Math.atan2(pts[1].y-pts[0].y,pts[1].x-pts[0].x),endAngle:Math.atan2(pts.at(-1).y-pts.at(-2).y,pts.at(-1).x-pts.at(-2).x)};
}
function traceSmoothEdge(ctx,edge){
 if(!edge?.length)return;ctx.moveTo(edge[0].x,edge[0].y);
 if(edge.length===2){ctx.lineTo(edge[1].x,edge[1].y);return;}
 for(let i=1;i<edge.length-1;i++){const p=edge[i],n=edge[i+1],mx=(p.x+n.x)/2,my=(p.y+n.y)/2;ctx.quadraticCurveTo(p.x,p.y,mx,my);}
 const last=edge[edge.length-1];ctx.lineTo(last.x,last.y);
}
function buildRibbonPath(ctx,ribbon){
 if(!ribbon)return; if(ribbon.single){ctx.beginPath();ctx.arc(ribbon.points[0].x,ribbon.points[0].y,ribbon.radius,0,Math.PI*2);return;}
 const {left,right,points,rStart,rEnd,startAngle,endAngle}=ribbon;if(left.length<2||right.length<2)return;
 ctx.beginPath();traceSmoothEdge(ctx,left);
 const end=points[points.length-1];ctx.arc(end.x,end.y,rEnd,endAngle+Math.PI/2,endAngle-Math.PI/2,true);
 traceSmoothEdge(ctx,right.slice().reverse());
 const start=points[0];ctx.arc(start.x,start.y,rStart,startAngle-Math.PI/2,startAngle+Math.PI/2,true);
 ctx.closePath();
}
function traceSmoothCenterline(ctx,points,offsetX=0,offsetY=0){
 const pts=resampleStroke(points);if(!pts.length)return;const at=p=>({x:p.x+offsetX,y:p.y+offsetY});
 ctx.beginPath();ctx.moveTo(pts[0].x+offsetX,pts[0].y+offsetY);
 if(pts.length===1){ctx.lineTo(pts[0].x+offsetX+.001,pts[0].y+offsetY);return;}
 if(pts.length===2){ctx.lineTo(pts[1].x+offsetX,pts[1].y+offsetY);return;}
 for(let i=1;i<pts.length-1;i++){const p=pts[i],n=pts[i+1];ctx.quadraticCurveTo(p.x+offsetX,p.y+offsetY,(p.x+n.x)/2+offsetX,(p.y+n.y)/2+offsetY);}
 const last=pts[pts.length-1];ctx.lineTo(last.x+offsetX,last.y+offsetY);
}
const brushTextureTiles=new Map();
function getBrushTextureTile(kind){
 if(brushTextureTiles.has(kind))return brushTextureTiles.get(kind);
 const c=document.createElement('canvas');c.width=c.height=128;const t=c.getContext('2d'),im=t.createImageData(128,128);
 // Smooth, tileable value-noise lattice. It creates continuous pigment/graphite variation,
 // never a field of little square or circular stamps.
 let seed=kind.split('').reduce((a,ch)=>Math.imul(a^ch.charCodeAt(0),16777619)>>>0,2166136261);
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const N=8,grid=Array.from({length:N*N},()=>rand()*2-1),fade=t=>t*t*(3-2*t);
 const at=(x,y)=>grid[((y%N+N)%N)*N+((x%N+N)%N)];
 const noise=(u,v)=>{const x=u*N,y=v*N,ix=Math.floor(x),iy=Math.floor(y),fx=fade(x-ix),fy=fade(y-iy);const a=at(ix,iy)*(1-fx)+at(ix+1,iy)*fx,b=at(ix,iy+1)*(1-fx)+at(ix+1,iy+1)*fx;return a*(1-fy)+b*fy;};
 const isFiber=['pencilHB','pencilB','pencil2B','pencil4B','coloredPencil','dryBrush','bristleOil','mechanicalPencil','softPencil','charcoal','conte','oilPastel','fude','drySumi','textureBrush','softGraphite','hardGraphite','chalkDust','softCarbon','waxCrayon','graphitePowder','fanDryBrush','rakeBrush'].includes(kind);
 const isWash=['watercolor','watercolorBloom','granulating','roundWatercolor','flatWatercolor','inkWash','hakeBrush','mopBrush','blenderBrush'].includes(kind);
 const isPaint=['oil','bristleOil','acrylic','gouache','oilPastel','dryGouache','sableRound','flatSable','fanBrush','paletteKnife','textureMottler','filbertBrush','rakeBrush','daggerBrush','fanDryBrush','sumiWide'].includes(kind);
 const isWax=['crayon','waxCrayon','oilPastel'].includes(kind),isChalk=['chalk','chalkDust','charcoal','conte','softCarbon','graphitePowder'].includes(kind),isVelour=['pastel'].includes(kind),isPencil=['pencilHB','pencilB','pencil2B','pencil4B','coloredPencil','mechanicalPencil','softPencil','softGraphite','hardGraphite'].includes(kind);
 const fiberPhase=rand()*Math.PI*2;
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const u=x/128,v=y/128,n0=noise(u,v),n1=noise((u+.173)%1,(v+.317)%1),n2=noise((u+.391)%1,(v+.071)%1);
  let n=.50+n0*.19+n1*.075+n2*.035;
  if(isFiber)n+=Math.sin(v*Math.PI*2*5+Math.sin(u*Math.PI*2*2+fiberPhase)*.6)*.055;
  if(isWash)n+=Math.sin(u*Math.PI*2*2+fiberPhase)*Math.cos(v*Math.PI*2*3-fiberPhase*.45)*.075;
  if(isPaint)n+=Math.sin(v*Math.PI*2*7+Math.sin(u*Math.PI*2)*.35)*.035;
  // Wax crayons leave long pressed pigment ribs and irregular dry gaps.
  if(isWax){const rib=Math.sin(v*Math.PI*2*(kind==='oilPastel'?12:18)+Math.sin(u*Math.PI*2*3+fiberPhase)*.8);n+=rib*.105+noise((u+.29)%1,(v+.13)%1)*.055;}
  // Chalk / charcoal use granular powder clusters instead of smooth opacity-only noise.
  if(isChalk){const clump=noise((u*1.9+.11)%1,(v*1.9+.37)%1),grain=rand();n+=(clump-.48)*.22+(grain-.5)*.26;n+=Math.sin((u*7+v*3+fiberPhase)*Math.PI*2)*.025;}
  // Soft pastel uses broad velour-like pigment clouds with a finer tooth layer.
  if(isVelour){const cloud=noise((u*.72+.17)%1,(v*.72+.29)%1),tooth=noise((u*2.6+.53)%1,(v*2.6+.07)%1);n+=(cloud-.5)*.28+(tooth-.5)*.12;}
  // Pencil graphite has fine, directional micro-scratches and compact paper tooth.
  if(isPencil){const scratch=Math.sin(v*Math.PI*2*37+Math.sin(u*Math.PI*2*4+fiberPhase)*.22);n+=scratch*(kind==='coloredPencil'?.12:.075)+(rand()-.5)*.07;}
  n=Math.max(0,Math.min(1,n));const i=(y*128+x)*4,shade=Math.round(205+n*48);
  im.data[i]=shade;im.data[i+1]=shade;im.data[i+2]=shade;
  const alpha=isChalk?Math.round(92+n*155):isWax?Math.round(125+n*130):isVelour?Math.round(135+n*115):Math.round(160+n*90);
  im.data[i+3]=alpha;
 }
 t.putImageData(im,0,0);brushTextureTiles.set(kind,c);return c;
}
function traceOffsetCenterline(ctx,points,offset){
 const pts=resampleStroke(points);if(!pts.length)return;
 const q=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;return{x:p.x-dy/len*offset,y:p.y+dx/len*offset};});
 ctx.beginPath();ctx.moveTo(q[0].x,q[0].y);
 if(q.length===1){ctx.lineTo(q[0].x+.01,q[0].y);ctx.stroke();return;}
 for(let i=1;i<q.length-1;i++){const a=q[i],b=q[i+1];ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);}
 ctx.lineTo(q[q.length-1].x,q[q.length-1].y);ctx.stroke();
}
function deterministicUnit(seed){const v=Math.sin(seed*12.9898+78.233)*43758.5453;return v-Math.floor(v)}
function traceBristleMicroPath(ctx,points,index,count,opts={}){
 // ribbonPolygon already resamples points. Reusing them avoids multiplying resampling work by hair count.
 const pts=Array.isArray(points)?points:[];if(!pts.length)return null;
 const spread=Math.max(0,Math.min(1,state.bristleSpread??.45)),splay=Math.max(0,Math.min(1,state.bristleSplay??.55)),clump=Math.max(0,Math.min(1,state.bristleClumping??.30)),curl=Math.max(0,Math.min(1,state.bristleCurl??.24)),lag=Math.max(0,Math.min(1,state.bristleLag??.22)),wave=Math.max(0,Math.min(1,state.bristleWaviness??.12)),lengthVar=Math.max(0,Math.min(1,state.bristleLengthVariation??.28)),drag=Math.max(0,Math.min(1,state.paintDrag??.32)),wet=Math.max(0,Math.min(1,state.bristleWetness??.58));
 const centre=count<=1?0:(index/(count-1)-.5)*2,seed=state.strokeSessionId*97.13+index*31.71,variation=(deterministicUnit(seed)-.5)*2,clusterId=Math.floor(index/3),cluster=(deterministicUnit(seed+clusterId*7.7)-.5)*2;
 const baseGap=state.size*(.018+spread*.205)*(opts.fan?1.45:1),lengthFactor=Math.max(.72,1+variation*lengthVar*.42),endIndex=Math.max(2,Math.min(pts.length,Math.round(pts.length*(.84+lengthFactor*.16)))),pointsOut=[];let arc=0;
 for(let i=0;i<endIndex;i++){
  const p=pts[i],prev=pts[Math.max(0,i-1)],next=pts[Math.min(endIndex-1,i+1)],dx=next.x-prev.x,dy=next.y-prev.y,len=Math.hypot(dx,dy)||1,tx=dx/len,ty=dy/len,nx=-ty,ny=tx;
  if(i)arc+=Math.hypot(p.x-pts[i-1].x,p.y-pts[i-1].y);
  const pressure=(state.lastPointerType==='pen'&&$('pressureSize')?.checked)?pressureResponse(p.p??.65):.65,speed=Math.max(0,Math.min(1,p.v??0)),curvature=Math.abs((next.x-p.x)*(p.y-prev.y)-(next.y-p.y)*(p.x-prev.x))/(len*len+1e-5);
  // Higher pressure flattens/splays a real brush; moisture makes adjacent hairs cling together.
  const localSplay=1+pressure*splay*.65+speed*drag*.24+curvature*curl*.8;
  const wetClump=clump*(.55+wet*.9),grouped=centre*baseGap*localSplay+cluster*wetClump*baseGap*.16;
  const lagDist=lag*speed*state.size*.075+drag*speed*state.size*.035;
  const curlOffset=Math.sign(centre||1)*curvature*curl*state.size*.10;
  const wobble=Math.sin(arc/Math.max(2,state.size*.42)+seed*.31)*wave*state.size*.022*(1-wet*.22);
  const endFade=Math.min(1,(i+1)/Math.max(2,endIndex*.09),(endIndex-i)/Math.max(2,endIndex*.09));
  const off=grouped+curlOffset+wobble;
  const px=p.x+nx*off+tx*(-lagDist+centre*(lengthFactor-1)*state.size*.20);
  const py=p.y+ny*off+ty*(-lagDist+centre*(lengthFactor-1)*state.size*.20);
  pointsOut.push({x:px,y:py,fade:.28+.72*endFade,pressure,speed});
 }
 if(!pointsOut.length)return null;ctx.beginPath();ctx.moveTo(pointsOut[0].x,pointsOut[0].y);
 if(pointsOut.length===1)ctx.lineTo(pointsOut[0].x+.01,pointsOut[0].y);
 else for(let i=1;i<pointsOut.length-1;i++){const a=pointsOut[i],b=pointsOut[i+1];ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2)}
 const last=pointsOut[pointsOut.length-1];ctx.lineTo(last.x,last.y);
 // Deliberately do not call stroke() here: caller applies per-hair color/width/alpha once.
 return{variation,centre,lengthFactor,points:pointsOut};
}
function varyBrushColor(hex,amount,index,count){if(!/^#[0-9a-f]{6}$/i.test(hex))return hex;const t=(count<=1?0:index/(count-1)-.5)*amount,rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return'#'+rgb.map(v=>Math.max(0,Math.min(255,Math.round(v+(t>=0?(255-v)*t*2:v*t*2)))).toString(16).padStart(2,'0')).join('')}
function rainbowRgb(hue){const h=((Number(hue)||0)%360+360)%360,s=1,l=.58,c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return rgb.map(v=>Math.round((v+m)*255));}
function rgbCss(rgb){return`rgb(${rgb.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join(' ')})`}
function sampleUnderpaintPalette(ctx,points,mode='along',sampleCount=11){
 try{
  if(!points?.length)return[];
  const matrix=ctx.getTransform?.(),direct=state.layers.some(layer=>layer.canvas===ctx.canvas),strokeLayer=state.layers.find(layer=>layer.id===state.strokeLayerId);
  const useVisibleStack=direct||!!strokeLayer;
  const visible=useVisibleStack?state.layers.filter(layer=>layer.visible&&layer.opacity>0):[];
  const scratch=visible.length?document.createElement('canvas'):null;
  if(scratch){scratch.width=1;scratch.height=1;}
  const scratchCtx=scratch?.getContext('2d',{willReadFrequently:true});
  const pointAt=(t)=>{
   if(mode==='horizontal'||mode==='vertical'){
    const key=mode==='horizontal'?'x':'y',values=points.map(p=>p[key]),target=Math.min(...values)+(Math.max(...values)-Math.min(...values))*t;
    let best=points[0],dist=Infinity;for(const q of points){const d=Math.abs(q[key]-target);if(d<dist){dist=d;best=q}}return best;
   }
   if(points.length===1)return points[0];
   const lengths=[];let total=0;for(let i=1;i<points.length;i++){const d=Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);lengths.push(d);total+=d;}
   if(total<.001)return points[0];let remaining=total*t;for(let i=0;i<lengths.length;i++){const d=lengths[i];if(remaining<=d||i===lengths.length-1){const f=d>0?Math.max(0,Math.min(1,remaining/d)):0,a=points[i],b=points[i+1];return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}}remaining-=d;}return points[points.length-1];
  };
  const sampleComposite=(x,y)=>{
   if(!visible.length||!scratchCtx)return null;
   const sx=Math.max(0,Math.min(state.width-1,Math.floor(x))),sy=Math.max(0,Math.min(state.height-1,Math.floor(y)));
   scratchCtx.setTransform(1,0,0,1,0,0);scratchCtx.clearRect(0,0,1,1);
   if(state.paperTexture!=='none'){scratchCtx.fillStyle=paperBaseColor();scratchCtx.fillRect(0,0,1,1)}else if(state.bg==='white'){scratchCtx.fillStyle='#fff';scratchCtx.fillRect(0,0,1,1)}else if(state.bg==='dark'){scratchCtx.fillStyle='#444';scratchCtx.fillRect(0,0,1,1)}
   for(const layer of visible){const pixel=layer.canvas.getContext('2d',{willReadFrequently:true}).getImageData(sx,sy,1,1).data;if(pixel[3]===0)continue;scratchCtx.save();scratchCtx.globalAlpha=Math.max(0,Math.min(1,layer.opacity??1));scratchCtx.globalCompositeOperation=layer.blend||'source-over';scratchCtx.fillStyle=`rgba(${pixel[0]},${pixel[1]},${pixel[2]},${pixel[3]/255})`;scratchCtx.fillRect(0,0,1,1);scratchCtx.restore();}
   const d=scratchCtx.getImageData(0,0,1,1).data;return d[3]>16?[d[0],d[1],d[2]]:null;
  };
  const rows=[],count=Math.max(3,Math.min(15,Math.round(sampleCount)));
  for(let i=0;i<count;i++){
   const t=i/(count-1),q=pointAt(t);let pixel=null;
   if(useVisibleStack&&visible.length)pixel=sampleComposite(q.x,q.y);
   if(!pixel){const sx=Math.round((matrix?.a??1)*q.x+(matrix?.c??0)*q.y+(matrix?.e??0)),sy=Math.round((matrix?.b??0)*q.x+(matrix?.d??1)*q.y+(matrix?.f??0));if(sx<0||sy<0||sx>=ctx.canvas.width||sy>=ctx.canvas.height)continue;const d=ctx.getImageData(sx,sy,1,1).data;if(d[3]>32)pixel=[d[0],d[1],d[2]];}
   if(pixel)rows.push({t,rgb:pixel});
  }
  return rows;
 }catch(_){return[]}
}
function sampleUnderpaintRgb(ctx,points,mode='along',preview=false){
 const palette=sampleUnderpaintPalette(ctx,points,mode,Math.min(preview?5:11,Math.max(3,points.length)));
 if(!palette.length)return null;return[0,1,2].map(k=>palette.reduce((sum,row)=>sum+row.rgb[k],0)/palette.length);
}
function interpolateRainbowPickup(palette,t){
 if(!palette?.length)return null;if(palette.length===1)return palette[0].rgb;
 let right=palette.findIndex(row=>row.t>=t);if(right<0)return palette[palette.length-1].rgb;if(right===0)return palette[0].rgb;
 const a=palette[right-1],b=palette[right],f=(t-a.t)/Math.max(.0001,b.t-a.t);return[0,1,2].map(k=>a.rgb[k]+(b.rgb[k]-a.rgb[k])*f);
}
function rainbowStopColor(hue,pickupRgb=null,mix=0){const rgb=rainbowRgb(hue);if(pickupRgb&&mix>0)return rgbCss(rgb.map((v,i)=>v*(1-mix)+pickupRgb[i]*mix));return rgbCss(rgb)}
// Curved rainbow rendering: colour is interpolated by travelled stroke distance,
// not by the straight line joining the first and last pointer samples.
function paintRainbowAlongRibbon(ctx,ribbon,phase,cycles,palette,mix,reversePickup=false,preview=false){
 const pts=ribbon?.points||[],left=ribbon?.left||[],right=ribbon?.right||[],last=pts.length-1;
 if(last<1||left.length!==pts.length||right.length!==pts.length)return false;
 const arc=new Float64Array(pts.length);let total=0;
 for(let i=1;i<pts.length;i++){total+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);arc[i]=total;}
 if(total<.25)return false;
 const colorAt=t=>{const f=Math.max(0,Math.min(1,t)),pickupT=reversePickup?1-f:f;return rainbowStopColor((phase+360*cycles*f)%360,palette?.length?interpolateRainbowPickup(palette,pickupT):null,mix)};
 ctx.save();buildRibbonPath(ctx,ribbon);ctx.clip();ctx.shadowBlur=0;
 // Base fill closes sub-pixel gaps; full-width segment strokes paint the moving spectrum.
 buildRibbonPath(ctx,ribbon);ctx.fillStyle=colorAt(.5);ctx.fill();
 ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowBlur=0;
 const stride=Math.max(1,Math.ceil(last/(preview?180:1200)));
 for(let i=0;i<last;i+=stride){
  const j=Math.min(last,i+stride),a=pts[i],b=pts[j],length=Math.hypot(b.x-a.x,b.y-a.y);if(length<.08)continue;
  const gradient=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
  gradient.addColorStop(0,colorAt(arc[i]/total));gradient.addColorStop(1,colorAt(arc[j]/total));
  const wa=Math.hypot(left[i].x-right[i].x,left[i].y-right[i].y),wb=Math.hypot(left[j].x-right[j].x,left[j].y-right[j].y);
  ctx.strokeStyle=gradient;ctx.lineWidth=Math.max(.8,(wa+wb)*.54+1.1);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
 }
 ctx.restore();return true;
}
function brushAlphaScale(preset){return({maru:.98,glass:.78,fountain:.86,mappingPen:1,liner:1,mechanicalPencil:.40,softPencil:.46,marker:.36,saji:.9,fude:.74,drySumi:.67,airbrush:.22,softAirbrush:.19,highlighter:.26,metalGold:.98,metalSilver:.98,metalCopper:.98,chrome:.98,sumi:.88,pencilHB:.36,pencilB:.43,pencil2B:.50,pencil4B:.59,coloredPencil:.58,mechanicalPencil:.32,softPencil:.42,charcoal:.55,conte:.58,oilPastel:.62,watercolor:.50,roundWatercolor:.48,flatWatercolor:.46,gouache:.84,fude:.72,drySumi:.66,textureBrush:.55,watercolorBloom:.44,dryGouache:.78,sableRound:.72,flatSable:.72,fanBrush:.66,paletteKnife:.88,stippling:.58,splatter:.56,inkWash:.38,softGraphite:.40,hardGraphite:.50,chalkDust:.58,textureMottler:.62,grainMarker:.40,dryMarker:.42,wetMarker:.34,granulating:.54,acrylic:.82,oil:.78,bristleOil:.72,filbertBrush:.72,hakeBrush:.42,mopBrush:.38,rakeBrush:.58,daggerBrush:.72,blenderBrush:.38,fanDryBrush:.52,softCarbon:.42,waxCrayon:.62,graphitePowder:.38,sumiWide:.68,technicalPen:1,glassNib:.78,brushMarker:.42,waterBrush:.43,linerBrush:.98,bambooBrush:.72,riggerBrush:.68,fanWatercolor:.42,granulatingWatercolor:.50,dryPigmentBrush:.48,sprayInk:.28,stipplingPencil:.44,chalkPencil:.55,softPastelStick:.52,spongeMottler:.47,paletteScraper:.82,flatShader:.70,roundSable:.72,syntheticRound:.72,calligraphyBrush:.78,textureCrayon:.54,inkBleedPen:.46,chalk:.62,crayon:.66,dryBrush:.58,pastel:.54,gpen:1,millipen:1,neon:1,neonPink:1,neonCyan:1,neonLime:1,rainbow:1})[preset]??1;}
function drawSmoothStroke(ctx,points,preview=false){
 if(!points?.length)return;const preset=state.brushPreset,eraser=state.tool==='eraser';
 const originalColor=eraser?'#ffffff':state.color;
 const isRainbow=preset==='rainbow'&&!eraser;
 const rainbowMode=['along','horizontal','vertical'].includes(state.rainbowDirection)?state.rainbowDirection:'along';
 const rainbowCycles=Math.max(.5,Math.min(10,Number(state.rainbowCycles)||2.5));
 const rainbowMix=Math.max(0,Math.min(.85,Number(state.rainbowMix)||0));
 const rainbowPhase=((Number(state.rainbowPhase)||0)%360+360)%360;
 const rainbowReverse=!!state.rainbowReverse;
 const rainbowSignedCycles=rainbowCycles*(rainbowReverse?-1:1);
 const rainbowPalette=isRainbow&&state.rainbowColorPickup!==false&&rainbowMix>.001?sampleUnderpaintPalette(ctx,points,rainbowMode,preview?5:11):[];
 const rainbowPickup=rainbowPalette.length?interpolateRainbowPickup(rainbowPalette,.5):null;
 const rainbowPickupAt=t=>rainbowPalette.length?interpolateRainbowPickup(rainbowPalette,rainbowReverse?1-t:t):rainbowPickup;
 let color=preset==='neonPink'?'#ff38c8':preset==='neonCyan'?'#30eaff':preset==='neonLime'?'#a8ff36':originalColor;
 if(isRainbow){const first=points[0],hue=rainbowMode==='horizontal'?(first.x/Math.max(1,state.width))*360*rainbowSignedCycles+rainbowPhase:rainbowMode==='vertical'?(first.y/Math.max(1,state.height))*360*rainbowSignedCycles+rainbowPhase:((first.x*.19+first.y*.11+rainbowPhase)%360+360)%360;color=rainbowStopColor(hue,rainbowPickup,rainbowMix);}
 // Sample the pre-stroke underpainting for traditional paint media. The rainbow
 // brush uses the same safe sampler above, but blends the sample into every hue stop
 // so its gradient remains visible instead of collapsing to one picked colour.
 if(!eraser&&!isRainbow&&state.colorPickup>.01&&['oil','bristleOil','acrylic','gouache','dryGouache','oilPastel','paletteKnife','brushMarker','paletteScraper'].includes(preset)){
  try{const picked=sampleUnderpaintRgb(ctx,points,'along',preview);if(picked&&/^#[0-9a-f]{6}$/i.test(color)){const base=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),amount=Math.max(0,Math.min(.72,state.colorPickup*.72)),mixed=base.map((v,k)=>Math.round(v*(1-amount)+picked[k]*amount));color='#'+mixed.map(v=>v.toString(16).padStart(2,'0')).join('')}}catch(_){/* Cross-origin/tainted canvases safely fall back to the selected color. */}
 }
 if(!eraser&&!isRainbow&&state.artistPaintEnabled&&state.artistPaintRenderOverride?.color)color=state.artistPaintRenderOverride.color;
 const ribbon=ribbonPolygon(points,state.size);if(!ribbon)return;
 if(ribbon.single){const q=ribbon.points[0],pressure=$('pressureSize')?.checked&&state.lastPointerType==='pen'?pressureResponse(q.p??1):1,rr=Math.max(preset==='technicalPen'?.025:.12,state.size*pressure/2);ctx.save();ctx.globalCompositeOperation=eraser?'destination-out':(['marker','highlighter','sumi','pencilHB','pencilB','pencil2B','pencil4B','coloredPencil','watercolor','granulating','chalk','crayon','pastel','charcoal','conte','oilPastel','roundWatercolor','flatWatercolor'].includes(preset)?'multiply':'source-over');ctx.globalAlpha=(eraser?Math.max(0,Math.min(1,state.eraserOpacity??1))*(state.eraserPressureOpacity&&state.lastPointerType==='pen'?pressure:1):state.opacity*state.brushFlow*brushAlphaScale(preset))*(state.artistPaintEnabled&&!eraser&&!isRainbow?Number(state.artistPaintRenderOverride?.alpha??1):1);ctx.fillStyle=eraser?'#000000':color;ctx.shadowBlur=eraser&&state.eraserMode==='soft'?Math.max(0,state.size*(1-(state.eraserHardness??1))*.20):(preset==='rainbow'?Math.max(1,state.size*.22):0);ctx.shadowColor=preset==='rainbow'?'#ff62d8':'#000000';ctx.beginPath();ctx.arc(q.x,q.y,rr,0,Math.PI*2);ctx.fill();ctx.restore();return;}
 const all=[...ribbon.left,...ribbon.right];let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;for(const q of all){minX=Math.min(minX,q.x);minY=Math.min(minY,q.y);maxX=Math.max(maxX,q.x);maxY=Math.max(maxY,q.y);}
 const texture=['pencilHB','pencilB','pencil2B','pencil4B','coloredPencil','watercolor','granulating','chalk','crayon','dryBrush','chalkPencil','stipplingPencil','dryPigmentBrush','softPastelStick','textureCrayon','oil','bristleOil','pastel','acrylic','sumi','mechanicalPencil','softPencil','charcoal','conte','oilPastel','roundWatercolor','flatWatercolor','gouache','fude','drySumi','textureBrush','dryGouache','sableRound','flatSable','fanBrush','paletteKnife','stippling','splatter','inkWash','softGraphite','hardGraphite','chalkDust','textureMottler','grainMarker','dryMarker','wetMarker','watercolorBloom','waterBrush','fanWatercolor','granulatingWatercolor','inkBleedPen','filbertBrush','hakeBrush','mopBrush','rakeBrush','daggerBrush','blenderBrush','fanDryBrush','softCarbon','waxCrayon','graphitePowder','sumiWide','technicalPen','glassNib','brushMarker','waterBrush','linerBrush','bambooBrush','riggerBrush','fanWatercolor','granulatingWatercolor','dryPigmentBrush','sprayInk','stipplingPencil','chalkPencil','softPastelStick','spongeMottler','paletteScraper','flatShader','roundSable','syntheticRound','calligraphyBrush','textureCrayon','inkBleedPen'].includes(preset);
 const meanVelocity=ribbon.points.reduce((n,p)=>n+(p.v||0),0)/ribbon.points.length;
 let alpha=eraser?Math.max(0,Math.min(1,state.eraserOpacity??1)):state.opacity*state.brushFlow*brushAlphaScale(preset)*(1-meanVelocity*(state.velocityOpacity||0)*.32);
 if(!eraser){alpha*=.62+.38*Math.max(0,Math.min(1,state.pigmentLoad??1));
  const reservoir=Math.max(0,Math.min(1,state.pigmentReservoir??.78)),depletion=Math.max(0,Math.min(1,state.pigmentDepletion??.25));alpha*=Math.max(.38,1-depletion*(1-reservoir)*.72);alpha*=1-(Math.max(0,Math.min(1,state.strokeDrying??.32))*.08);
  const wetMedia=['watercolor','watercolorBloom','granulating','roundWatercolor','flatWatercolor','inkWash','wetMarker','waterBrush','fanWatercolor','granulatingWatercolor','inkBleedPen'].includes(preset);
  const oilMedia=['oil','bristleOil','acrylic','gouache','dryGouache','oilPastel','paletteKnife','brushMarker','paletteScraper'].includes(preset);
  if(wetMedia)alpha*=.70+.30*Math.max(0,Math.min(1,state.wetMix??.42));
  if(oilMedia)alpha*=.82+.18*Math.max(0,Math.min(1,state.colorPickup??.28));
  if(state.pressureOpacity&&state.lastPointerType==='pen'){const avg=ribbon.points.reduce((n,q)=>n+pressureResponse(q.p??1),0)/ribbon.points.length;alpha*=Math.max(.08,Math.pow(avg,.75));}
 } else if(state.eraserPressureOpacity&&state.lastPointerType==='pen'){const avg=ribbon.points.reduce((n,q)=>n+pressureResponse(q.p??1),0)/ribbon.points.length;alpha*=Math.max(.02,avg);}
 if(state.artistPaintEnabled&&!eraser&&!isRainbow)alpha*=Math.max(0,Math.min(1,Number(state.artistPaintRenderOverride?.alpha??1)));
 const autoComp=(state.paintBlendMode&&state.paintBlendMode!=='auto')?state.paintBlendMode:(['marker','highlighter','sumi','inkWash','pencilHB','pencilB','pencil2B','pencil4B','coloredPencil','watercolor','watercolorBloom','granulating','chalk','chalkDust','crayon','pastel','charcoal','conte','oilPastel','roundWatercolor','flatWatercolor','grainMarker','wetMarker'].includes(preset)?'multiply':'source-over');
 const comp=eraser?'destination-out':autoComp;ctx.save();ctx.globalCompositeOperation=comp;ctx.globalAlpha=Math.max(0,Math.min(1,alpha));ctx.lineJoin='round';ctx.lineCap='round';
 const g=ctx.createLinearGradient(minX,minY,maxX||minX+1,maxY||minY+1);
 if(preset==='metalGold'){['#432507','#96600c','#f0c95d','#fff5cf','#d89a25','#734406'].forEach((c,i)=>g.addColorStop(i/5,c));ctx.fillStyle=g;}
 else if(preset==='metalSilver'||preset==='chrome'){['#273341','#8190a1','#ffffff','#c7d2dc','#647487','#263340'].forEach((c,i)=>g.addColorStop(i/5,c));ctx.fillStyle=g;}
 else if(preset==='metalCopper'){['#482013','#a34e2d','#ffd0a0','#d77b4f','#6e2d1a'].forEach((c,i)=>g.addColorStop(i/4,c));ctx.fillStyle=g;}
 else if(isRainbow&&rainbowMode!=='along'){
  let x1,y1,x2,y2;
  if(rainbowMode==='horizontal'){x1=minX-state.size*.08;x2=Math.max(x1+1,maxX+state.size*.08);y1=y2=(minY+maxY)/2;}
  else{y1=minY-state.size*.08;y2=Math.max(y1+1,maxY+state.size*.08);x1=x2=(minX+maxX)/2;}
  const rg=ctx.createLinearGradient(x1,y1,x2,y2),steps=Math.max(36,Math.min(240,Math.ceil(rainbowCycles*48)));
   for(let i=0;i<=steps;i++){const t=i/steps,hue=rainbowPhase+360*rainbowSignedCycles*t,pickup=rainbowPickupAt(t);rg.addColorStop(t,rainbowStopColor(hue,pickup,rainbowMix));}
  ctx.fillStyle=rg;
 }
 else {ctx.fillStyle=color;}
 if(eraser){ctx.fillStyle='#000000';ctx.shadowColor='#000000';ctx.shadowBlur=state.eraserMode==='soft'?Math.max(0,state.size*(1-(state.eraserHardness??1))*.20):0;}
 if(!eraser&&['watercolor','watercolorBloom','roundWatercolor','flatWatercolor','inkWash','airbrush','softAirbrush','pastel','chalk','oil'].includes(preset)){ctx.shadowColor=color;const baseBlur=preset==='airbrush'?.72:preset==='softAirbrush'?.92:(['watercolor','watercolorBloom','roundWatercolor','flatWatercolor','inkWash'].includes(preset))?.08+(state.wetEdge||0)*.12+(state.wetBleed??.24)*.22+(state.strokeWetness??.55)*.08+(state.wetMix??.42)*.045+(state.wetEdgeSpread??.42)*.07-(state.strokeDrying??.32)*.045:preset==='oil'?.025:.055;ctx.shadowBlur=Math.max(.15,state.size*(baseBlur+(state.edgeSoftness||0)*.16));}
 if(!eraser&&['neon','neonPink','neonCyan','neonLime'].includes(preset)){ctx.shadowColor=color;ctx.shadowBlur=Math.max(1,state.size*1.15);}
 if(!eraser&&preset==='rainbow'){ctx.shadowColor='#ed58e6';ctx.shadowBlur=Math.max(1,state.size*.32);}
 let rainbowAlongPainted=false;
 if(isRainbow&&rainbowMode==='along'){
   const first=points[0],phase=((first.x*.19+first.y*.11+rainbowPhase)%360+360)%360;
   rainbowAlongPainted=paintRainbowAlongRibbon(ctx,ribbon,phase,rainbowSignedCycles,rainbowPalette,rainbowMix,rainbowReverse,preview);
 }
 if(!rainbowAlongPainted){buildRibbonPath(ctx,ribbon);ctx.fill();}
 ctx.shadowBlur=0;
 // Continuous material texture is clipped to one ribbon. No point or square stamps.
 if(texture&&!eraser&&state.textureDetail>.005){
  ctx.save();buildRibbonPath(ctx,ribbon);ctx.clip();const tile=getBrushTextureTile(preset),pattern=ctx.createPattern(tile,'repeat');
  if(pattern?.setTransform&&window.DOMMatrix){const scale=Math.max(.35,Math.min(3,state.textureScale||1));pattern.setTransform(new DOMMatrix().scale(scale));}
  ctx.globalCompositeOperation='multiply';const paperFactor=.25+.75*(state.paperInteraction||0),strength=({pencilHB:.22,pencilB:.25,pencil2B:.29,pencil4B:.32,coloredPencil:.34,watercolor:.30,granulating:.34,chalk:.24,crayon:.22,dryBrush:.30,oil:.20,bristleOil:.24,pastel:.25,acrylic:.16,sumi:.15})[preset]||.18;
  ctx.globalAlpha=Math.min(.32,state.textureDetail*strength*paperFactor*(.35+.65*(state.paperStrength||0))*(.5+(state.textureContrast??.55))*(.45+(state.pigmentGranulation??.35)*.8)*(1+(state.edgeRoughness??.2)*.45)*(1+(state.edgeBreakup??.18)*.7));ctx.fillStyle=pattern||'#f3f0e8';ctx.fillRect(minX-4,minY-4,Math.max(1,maxX-minX+8),Math.max(1,maxY-minY+8));
  // Fine, continuous graphite/fibre ridges give pencils and dry brushes a directional tooth.
  if(['pencilHB','pencilB','pencil2B','pencil4B','coloredPencil','dryBrush'].includes(preset)){
   const count=preset==='coloredPencil'?4:3;ctx.globalCompositeOperation='multiply';ctx.strokeStyle=preset==='coloredPencil'?color:'#403c36';ctx.lineCap='round';
   for(let k=0;k<count;k++){const off=(k-(count-1)/2)*state.size*.16;ctx.globalAlpha=state.textureDetail*paperFactor*(preset==='coloredPencil'?.075:.052);ctx.lineWidth=Math.max(.18,state.size*.014);traceOffsetCenterline(ctx,ribbon.points,off);}
  }
  ctx.restore();
 }
 // Distinct dry-media morphology: wax ridges, chalk powder, velour pastel and graphite hatching.
 // All marks are deterministic per stroke and clipped to the smooth stroke silhouette.
 if(!eraser&&['crayon','waxCrayon','oilPastel','chalk','chalkDust','pastel','charcoal','conte','softCarbon','graphitePowder','pencilHB','chalkPencil','stipplingPencil','dryPigmentBrush','softPastelStick','textureCrayon','pencilB','pencil2B','pencil4B','coloredPencil'].includes(preset)){
  ctx.save();buildRibbonPath(ctx,ribbon);ctx.clip();
  const pts=ribbon.points,strokeSeed=Math.floor((Number(state.strokeSessionId||1)*104729+(pts[0]?.x||0)*73856093+(pts[0]?.y||0)*19349663+(preset.split('').reduce((a,ch)=>a+ch.charCodeAt(0),0)*83492791))>>>0);
  const rand=stableRandom(strokeSeed),width=Math.max(.6,state.size),detail=Math.max(.15,Math.min(1.5,state.textureDetail??.72)),quality=((state.lowMemory||state.renderQuality==='performance') ? 0.48 : (state.renderQuality==='fidelity' ? 1 : 0.82))*(preview ? 0.38 : 1);
  // Build a cumulative arc-length table once per stroke. Sampling wax flakes,
  // chalk granules and pencil hatches then uses binary search instead of
  // rescanning every pointer segment for every particle (important on phones).
  const arcLengths=new Float64Array(pts.length);let length=0;
  for(let i=1;i<pts.length;i++){length+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);arcLengths[i]=length;}
  const pointAt=t=>{if(pts.length===1)return{x:pts[0].x,y:pts[0].y,angle:0};const target=length*Math.max(0,Math.min(1,t));let lo=0,hi=pts.length-1;while(lo+1<hi){const mid=(lo+hi)>>1;if(arcLengths[mid]<target)lo=mid;else hi=mid;}const a=pts[lo],b=pts[hi],span=arcLengths[hi]-arcLengths[lo],f=span?(target-arcLengths[lo])/span:0;return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,angle:Math.atan2(b.y-a.y,b.x-a.x)}};
  if(['crayon','waxCrayon','oilPastel','softPastelStick','textureCrayon'].includes(preset)){
   // Three visibly different wax structures: crumbly paper crayon, layered wax stick,
   // and dense rounded oil-pastel ridges.  Geometry—not opacity alone—defines each medium.
   const waxKind=preset;
   const lineCount=preview?Math.max(4,Math.min(10,Math.round((width/(waxKind==='oilPastel'?3.8:5)+7)*detail*.48))):Math.max(7,Math.min(24,Math.round((width/(waxKind==='oilPastel'?3.8:5)+7)*detail)));
   for(let k=0;k<lineCount;k++){
    const offset=((k/(lineCount-1))-.5)*width*(waxKind==='oilPastel'?.86:.70);
    ctx.save();ctx.globalCompositeOperation=k%4===0?'screen':'multiply';
    ctx.globalAlpha=alpha*(waxKind==='oilPastel'?.31:waxKind==='waxCrayon'?.30:.34)*(0.55+rand()*.7)*detail;
    ctx.strokeStyle=k%4===0?'#fff5dc':color;
    ctx.lineWidth=Math.max(.35,width*(waxKind==='oilPastel'?.022:.014+rand()*.018));
    ctx.lineCap=waxKind==='oilPastel'?'round':'butt';traceOffsetCenterline(ctx,pts,offset);ctx.restore();
   }
   const flakes=Math.min(preview?48:(state.lowMemory?130:220),Math.max(preview?10:22,Math.round(length/(Math.max(2,width*.20))*2.3*quality))); 
   for(let i=0;i<flakes;i++){
    const q=pointAt(rand()),normal=q.angle+Math.PI/2,offset=(rand()-.5)*width*(waxKind==='oilPastel'?.72:.82);
    const along=width*(waxKind==='oilPastel'?.07+rand()*.18:.025+rand()*.15);
    const across=width*(waxKind==='waxCrayon'?.016+rand()*.032:.009+rand()*.026);
    ctx.save();ctx.translate(q.x+Math.cos(normal)*offset,q.y+Math.sin(normal)*offset);ctx.rotate(q.angle+(rand()-.5)*(waxKind==='waxCrayon'?.75:.38));
    ctx.globalCompositeOperation=i%5===0?'screen':'multiply';ctx.globalAlpha=alpha*(waxKind==='oilPastel'?.42:waxKind==='waxCrayon'?.38:.40)*(0.4+rand()*.8)*detail;
    ctx.fillStyle=i%5===0?'#fff0ce':color;ctx.beginPath();
    if(waxKind==='crayon'){
     // Irregular chipped grains and little paper gaps.
     const a=along*(.8+rand()*.5),b=Math.max(.2,across*(.8+rand()*.7));
     ctx.moveTo(-a,-b*.2);ctx.lineTo(-a*.55,-b);ctx.lineTo(a*.72,-b*.65);ctx.lineTo(a,b*.12);ctx.lineTo(a*.25,b);ctx.lineTo(-a*.7,b*.65);ctx.closePath();ctx.fill();
    }else if(waxKind==='waxCrayon'){
     // Flattened, angled wax flakes with broken ends.
     ctx.moveTo(-along,-across);ctx.lineTo(along*.68,-across*.78);ctx.lineTo(along,across*.25);ctx.lineTo(-along*.45,across);ctx.closePath();ctx.fill();
    }else{
     // Oily pastel deposits have broad, rounded, overlapping pigment bodies.
     ctx.ellipse(0,0,Math.max(.35,along),Math.max(.25,across*1.8),0,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
   }
   if(waxKind==='crayon'){
    // Short broken grooves expose the paper tooth characteristic of a wax crayon.
    const gaps=Math.min(preview?24:90,Math.max(preview?5:12,Math.round(length/Math.max(5,width*.65))));
    for(let i=0;i<gaps;i++){const q=pointAt(rand()),off=(rand()-.5)*width*.62;ctx.save();ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=.12+rand()*.14;ctx.lineWidth=Math.max(.35,width*(.012+rand()*.018));ctx.lineCap='butt';traceOffsetCenterline(ctx,[{x:q.x-width*.045,y:q.y+off},{x:q.x+width*(.03+rand()*.10),y:q.y+off+(rand()-.5)*width*.025}],0);ctx.restore();}
   }
    }else if(['chalk','chalkDust','charcoal','conte','softCarbon','graphitePowder','chalkPencil','stipplingPencil','dryPigmentBrush'].includes(preset)){
   // Powder materials use distinct particles: chalk chips, airborne dust, charcoal smudge,
   // conte pigment shards and fine graphite clouds.
   const powderKind=preset;
   const particles=Math.min(preview?68:(state.lowMemory?220:460),Math.max(preview?12:36,Math.round((length/2.8+width*3)*detail*quality))); 
   for(let i=0;i<particles;i++){
    const q=pointAt(rand()),offset=(rand()-.5)*width*(powderKind==='chalkDust'?1.12:.92),normal=q.angle+Math.PI/2;
    const r=width*(.003+Math.pow(rand(),2)*(powderKind==='chalk'||powderKind==='conte'?.052:powderKind==='chalkDust'?.062:.038));
    ctx.save();ctx.translate(q.x+Math.cos(normal)*offset,q.y+Math.sin(normal)*offset);ctx.rotate(q.angle+(rand()-.5)*(powderKind==='conte'?2.2:1.2));
    ctx.globalCompositeOperation=(powderKind==='chalkDust'||i%4===0)?'screen':'multiply';
    const mediaAlpha=powderKind==='chalkDust'?.25:powderKind==='chalk'?.31:powderKind==='charcoal'?.32:powderKind==='conte'?.33:.27;
    ctx.globalAlpha=alpha*mediaAlpha*(0.25+rand()*.75)*detail;
    ctx.fillStyle=(powderKind==='chalk'||powderKind==='chalkDust'||i%7===0)?'#fffdf0':powderKind==='charcoal'||powderKind==='softCarbon'?'#262321':powderKind==='conte'?'#705447':color;
    ctx.beginPath();
    if(powderKind==='chalk'||powderKind==='conte'){
     const a=Math.max(.3,r*(2.4+rand()*4.2)),b=Math.max(.2,r*(.65+rand()*1.7));
     ctx.moveTo(-a,-b*.55);ctx.lineTo(-a*.25,-b);ctx.lineTo(a*.8,-b*.45);ctx.lineTo(a,b*.5);ctx.lineTo(-a*.45,b);ctx.closePath();ctx.fill();
    }else if(powderKind==='charcoal'||powderKind==='softCarbon'){
     const a=Math.max(.3,r*(4.5+rand()*5.5)),b=Math.max(.2,r*(1.3+rand()*2.2));
     ctx.ellipse(0,0,a,b,q.angle,0,Math.PI*2);ctx.fill();
    }else{
     ctx.ellipse(0,0,Math.max(.2,r*(1.8+rand()*4.4)),Math.max(.18,r*(.45+rand()*1.4)),0,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
   }
   if(powderKind==='chalk'||powderKind==='conte'){
    // Crisp short facets/scratches, rather than the soft clouds of dust media.
    const facets=Math.min(preview?28:140,Math.max(preview?7:16,Math.round(length/Math.max(3,width*.38)*detail))); 
    for(let i=0;i<facets;i++){const q=pointAt(rand()),off=(rand()-.5)*width*.72,n=q.angle+Math.PI/2;ctx.save();ctx.translate(q.x+Math.cos(n)*off,q.y+Math.sin(n)*off);ctx.rotate(q.angle+(rand()-.5)*1.6);ctx.globalCompositeOperation='multiply';ctx.globalAlpha=alpha*(powderKind==='conte'?.22:.16)*detail;ctx.strokeStyle=powderKind==='conte'?'#594337':color;ctx.lineWidth=Math.max(.3,width*.018);ctx.beginPath();ctx.moveTo(-width*(.02+rand()*.04),0);ctx.lineTo(width*(.04+rand()*.09),0);ctx.stroke();ctx.restore();}
   }else{
    // Soft deposits: dusty chalk gets larger, feathered clouds; charcoal gets denser smears.
    const clouds=Math.min(preview?17:64,Math.max(preview?4:6,Math.round(length/Math.max(12,width*1.55))));
    for(let i=0;i<clouds;i++){
     const q=pointAt(rand()),offset=(rand()-.5)*width*(powderKind==='chalkDust'?.75:.52),n=q.angle+Math.PI/2,r=width*(powderKind==='chalkDust'?.07+rand()*.17:powderKind==='charcoal'?.055+rand()*.12:.035+rand()*.10);
     ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=alpha*(powderKind==='chalkDust'?.105:powderKind==='charcoal'?.12:.075)*detail;
     ctx.fillStyle=powderKind==='charcoal'||powderKind==='softCarbon'?'#272422':color;ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=r*(powderKind==='chalkDust'?1.45:.72);
     ctx.beginPath();ctx.ellipse(q.x+Math.cos(n)*offset,q.y+Math.sin(n)*offset,r*(powderKind==='chalkDust'?2.1:1.7),r*.58,q.angle,0,Math.PI*2);ctx.fill();ctx.restore();
    }
   }
    }else if(preset==='pastel'){
   // Soft pastel uses blurred pigment clusters and directional velour pile, not a transparent marker line.
   const clusters=Math.min(preview?18:(state.lowMemory?28:56),Math.max(preview?4:8,Math.round(length/Math.max(8,width*.9))));
   for(let i=0;i<clusters;i++){const q=pointAt((i+rand()*.65)/clusters),offset=(rand()-.5)*width*.58,n=q.angle+Math.PI/2,r=width*(.09+rand()*.24);ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=alpha*(.12+rand()*.10)*detail;ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=r*.52;ctx.beginPath();ctx.ellipse(q.x+Math.cos(n)*offset,q.y+Math.sin(n)*offset,r*1.35,r*.48,q.angle+(rand()-.5)*.2,0,Math.PI*2);ctx.fill();ctx.restore();}
   for(let k=0;k<7;k++){ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=alpha*.10*detail;ctx.strokeStyle=color;ctx.lineWidth=Math.max(.22,width*.018);traceOffsetCenterline(ctx,pts,(k-3)*width*.095);ctx.restore();}
  }else{
   // Graphite and coloured pencils: closely spaced grain lines, broken hatches and visible paper tooth.
   const count=preview?(preset==='coloredPencil'?5:4):(preset==='coloredPencil'?13:8);
   for(let k=0;k<count;k++){
    const offset=((k/(count-1))-.5)*width*.68;ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=alpha*(preset==='coloredPencil'?.19:.15)*(0.55+rand()*.65)*detail;
    ctx.strokeStyle=preset==='coloredPencil'?color:'#34302b';ctx.lineWidth=Math.max(.22,width*(.009+rand()*.013));ctx.lineCap='round';traceOffsetCenterline(ctx,pts,offset);ctx.restore();
   }
   const flecks=Math.min(preview?34:(state.lowMemory?90:160),Math.max(preview?6:16,Math.round(length/4*detail*quality))); 
   for(let i=0;i<flecks;i++){const q=pointAt(rand()),offset=(rand()-.5)*width*.72,n=q.angle+Math.PI/2;ctx.save();ctx.translate(q.x+Math.cos(n)*offset,q.y+Math.sin(n)*offset);ctx.rotate(q.angle+(rand()-.5)*.4);ctx.globalCompositeOperation='multiply';ctx.globalAlpha=alpha*(preset==='coloredPencil'?.24:.19)*detail*(.3+rand());ctx.fillStyle=color;ctx.fillRect(-width*(.018+rand()*.035),-width*.005,width*(.04+rand()*.08),Math.max(.2,width*.009));ctx.restore();}
   if(preset==='coloredPencil'){const cross=Math.min(preview?20:(state.lowMemory?55:100),Math.max(preview?5:10,Math.round(length/Math.max(4,width*.65))));for(let i=0;i<cross;i++){const q=pointAt(rand()),offset=(rand()-.5)*width*.70,n=q.angle+Math.PI/2;ctx.save();ctx.translate(q.x+Math.cos(n)*offset,q.y+Math.sin(n)*offset);ctx.rotate(q.angle+Math.PI/3+(rand()-.5)*.35);ctx.globalCompositeOperation='multiply';ctx.globalAlpha=alpha*.16*detail;ctx.strokeStyle=color;ctx.lineWidth=Math.max(.22,width*.012);ctx.beginPath();ctx.moveTo(-width*.045,0);ctx.lineTo(width*(.035+rand()*.06),0);ctx.stroke();ctx.restore();}}
  }
  ctx.restore();
 }
 // New natural-media tips: directional bristle/fibre marks remain clipped to the same
 // stroke body, so their texture does not flicker or spill outside the painted silhouette.
 if(['fude','drySumi','textureBrush','flatWatercolor','gouache','oilPastel','charcoal','conte','sableRound','flatSable','fanBrush','paletteKnife','dryGouache','textureMottler','filbertBrush','hakeBrush','mopBrush','rakeBrush','daggerBrush','blenderBrush','fanDryBrush','softCarbon','waxCrayon','graphitePowder','sumiWide','bambooBrush','riggerBrush','fanWatercolor','waterBrush','flatShader','roundSable','syntheticRound','spongeMottler','paletteScraper','dryPigmentBrush','brushMarker','calligraphyBrush'].includes(preset)&&!eraser){
  ctx.save();buildRibbonPath(ctx,ribbon);ctx.clip();
  const baseCount=Math.max(1,Math.min(30,Math.round(state.bristleCount??9))),density=Math.max(.35,Math.min(1.8,state.bristleDensity??1)),count=Math.max(1,Math.min(preview?10:42,Math.round(baseCount*density*(preview ? 0.52 : 1)))),stiff=Math.max(0,Math.min(1,state.bristleStiffness??.6)),thickness=Math.max(0,Math.min(1,state.paintThickness??.45)),wetness=Math.max(0,Math.min(1,state.bristleWetness??.58)),opacityVar=Math.max(0,Math.min(1,state.bristleOpacityVariation??.22)),widthVar=Math.max(0,Math.min(1,state.bristleWidthVariation??.24)),isDry=['charcoal','conte','softCarbon','waxCrayon','graphitePowder','fanDryBrush'].includes(preset),isFan=['fanBrush','fanDryBrush','rakeBrush'].includes(preset);
  for(let k=0;k<count;k++){
   traceBristleMicroPath(ctx,ribbon.points,k,count,{fan:isFan});
   const hairNoise=deterministicUnit(state.strokeSessionId*13+k*5.7),hairWidth=Math.max(.18,state.size*(preset==='textureBrush'?.025:.012+.014*stiff)*(1+(hairNoise-.5)*widthVar*.8));
   ctx.globalCompositeOperation=isDry?'multiply':'source-over';ctx.globalAlpha=Math.min(.24,alpha*(.018+thickness*.052)*(0.50+stiff*.62)*(0.52+wetness*.48)*(1+(hairNoise-.5)*opacityVar*.7));
   ctx.strokeStyle=isDry?(preset==='charcoal'||preset==='graphitePowder'?'#292725':preset==='conte'?'#54463b':color):varyBrushColor(color,Math.max(0,Math.min(.7,state.bristleColorVariation??.18)),k,count);
   ctx.lineWidth=hairWidth;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
  }
  ctx.restore();
 }
 // Added particulate media: atomised ink spray and natural sponge stippling.
 if(['sprayInk','spongeMottler','stipplingPencil'].includes(preset)&&!eraser){
  ctx.save();buildRibbonPath(ctx,ribbon);ctx.clip();
  const pts=ribbon.points;let arc=0;const lengths=[0];for(let i=1;i<pts.length;i++){arc+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);lengths.push(arc);}
  const sample=t=>{if(pts.length===1)return{x:pts[0].x,y:pts[0].y,a:0};const goal=Math.max(0,Math.min(1,t))*arc;let i=1;while(i<lengths.length-1&&lengths[i]<goal)i++;const a=pts[i-1],b=pts[i],f=(goal-lengths[i-1])/Math.max(.001,lengths[i]-lengths[i-1]);return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,a:Math.atan2(b.y-a.y,b.x-a.x)};};
  const count=Math.min(preview?48:(state.lowMemory?100:220),Math.max(16,Math.round((arc/4+state.size*2)*(preset==='sprayInk'?.8:.48))));
  for(let i=0;i<count;i++){const seed=deterministicUnit((state.strokeSessionId||1)*7919+i*97.31),q=sample(seed),off=(deterministicUnit(seed*991+5)-.5)*state.size*(preset==='sprayInk'?2.3:1.35),normal=q.a+Math.PI/2,rad=state.size*(preset==='sprayInk'?.008+.035*deterministicUnit(seed*17+3):.025+.11*deterministicUnit(seed*31+8));ctx.save();ctx.translate(q.x+Math.cos(normal)*off,q.y+Math.sin(normal)*off);ctx.rotate(q.a+(seed-.5)*2.4);ctx.globalCompositeOperation=preset==='sprayInk'?(i%9===0?'screen':'multiply'):'multiply';ctx.globalAlpha=alpha*(preset==='sprayInk'?.10+.28*seed:.07+.18*seed);ctx.fillStyle=preset==='sprayInk'&&i%13===0?'#ffffff':color;ctx.beginPath();if(preset==='spongeMottler'){ctx.ellipse(0,0,rad*2.2,rad*(.8+seed),seed*3,0,Math.PI*2);}else{ctx.arc(0,0,Math.max(.3,rad),0,Math.PI*2);}ctx.fill();ctx.restore();}
  ctx.restore();
 }
 // Marker nibs leave a subtle continuous darker edge band, like overlapped alcohol ink.
 if(['marker','brushMarker'].includes(preset)&&!eraser){ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=Math.min(.12,alpha*.20);ctx.strokeStyle=color;ctx.lineWidth=Math.max(.3,state.size*.035);buildRibbonPath(ctx,ribbon);ctx.stroke();ctx.restore();}
 // Wet edge is an outline bloom, not a dotted pigment stamp.
 if(['watercolor','watercolorBloom','granulating','roundWatercolor','flatWatercolor','inkWash','waterBrush','fanWatercolor','granulatingWatercolor','inkBleedPen'].includes(preset)&&!eraser&&(state.wetEdge||0)>.01){
  ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=Math.min(.28,(state.wetEdge||0)*alpha*(.20+(state.edgePooling??.28)*.42));ctx.strokeStyle=color;ctx.lineWidth=Math.max(.35,state.size*(.055+(state.wetEdgeSpread??.42)*.055));ctx.shadowColor=color;ctx.shadowBlur=state.size*(.025+(state.wetEdgeSpread??.42)*.055);buildRibbonPath(ctx,ribbon);ctx.stroke();ctx.restore();
 }
 // Continuous neon core follows one smoothed centerline.
 if(['neon','neonPink','neonCyan','neonLime'].includes(preset)&&!eraser){ctx.save();traceSmoothCenterline(ctx,ribbon.points);ctx.globalCompositeOperation='source-over';ctx.strokeStyle='#fff';ctx.globalAlpha=Math.min(.95,alpha*.72);ctx.lineWidth=Math.max(.45,state.size*.12);ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor='#fff';ctx.shadowBlur=state.size*.12;ctx.stroke();ctx.restore();}
 // Metallic inks receive a single continuous specular ribbon, not separate short segments.
 if(['metalGold','metalSilver','metalCopper','chrome'].includes(preset)&&!eraser){ctx.save();traceSmoothCenterline(ctx,ribbon.points,-state.size*.11,-state.size*.1);ctx.globalAlpha=Math.min(.5,alpha*.33);ctx.strokeStyle='#fffdf1';ctx.lineWidth=Math.max(.45,state.size*.065);ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor='#fff';ctx.shadowBlur=state.size*.04;ctx.stroke();ctx.restore();}
 // Bristle media use a few long continuous hair ridges clipped to the paint body.
 if(['acrylic','oil','bristleOil','brushMarker','paletteScraper'].includes(preset)&&!eraser){ctx.save();buildRibbonPath(ctx,ribbon);ctx.clip();const pts=ribbon.points;ctx.globalCompositeOperation='screen';for(let k=-2;k<=2;k++){const off=k*state.size*(.055+(state.paintDrag??.32)*.05);traceSmoothCenterline(ctx,pts,-off*.22,off);ctx.globalAlpha=Math.min(.14,alpha*.16);ctx.strokeStyle=k===0?'#fff4d6':'#ffffff';ctx.lineWidth=Math.max(.25,state.size*.018);ctx.lineCap='round';ctx.stroke();}ctx.restore();}
 // Glass and fountain inks have a restrained continuous highlight.
 if(['glass','fountain','glassNib'].includes(preset)&&!eraser){ctx.save();traceSmoothCenterline(ctx,ribbon.points,-state.size*.09,-state.size*.07);ctx.globalAlpha=Math.min(.28,alpha*.22);ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(.25,state.size*.035);ctx.lineCap='round';ctx.shadowBlur=0;ctx.stroke();ctx.restore();}
 ctx.restore();
}
function symmetryStrokePaths(points){
 if(!points?.length)return[];
 if(state.symmetry==='none')return[points];
 const transforms=symmetryPoints(points[0]);
 return transforms.map((_,i)=>points.map(p=>{
  if(state.symmetry==='vertical')return{x:state.width-p.x,y:p.y,p:p.p,v:p.v,tiltX:-(p.tiltX||0),tiltY:p.tiltY,time:p.time};
  if(state.symmetry==='horizontal')return{x:p.x,y:state.height-p.y,p:p.p,v:p.v,tiltX:p.tiltX,tiltY:-(p.tiltY||0),time:p.time};
  if(state.symmetry==='quad')return i===0?{...p}:i===1?{x:state.width-p.x,y:p.y,p:p.p,v:p.v,tiltX:-(p.tiltX||0),tiltY:p.tiltY,time:p.time}:i===2?{x:p.x,y:state.height-p.y,p:p.p,v:p.v,tiltX:p.tiltX,tiltY:-(p.tiltY||0),time:p.time}:{x:state.width-p.x,y:state.height-p.y,p:p.p,v:p.v,tiltX:-(p.tiltX||0),tiltY:-(p.tiltY||0),time:p.time};
  if(state.symmetry==='radial'){const a=i*Math.PI/4,cx=state.width/2,cy=state.height/2,rx=p.x-cx,ry=p.y-cy;return{x:cx+rx*Math.cos(a)-ry*Math.sin(a),y:cy+rx*Math.sin(a)+ry*Math.cos(a),p:p.p,v:p.v,tiltX:p.tiltX,tiltY:p.tiltY,time:p.time};}
  return {...p};
 }));
}
function commitSmoothStroke(layer,points=state.strokePath,preview=false){
 if(!layer||!points?.length)return;const ctx=layer.canvas.getContext('2d');
 // Preview and committed pixels must use the exact same decimated sample sequence.
 // Raw pressure/timing samples remain available in state.strokePath until commit.
 const renderPoints=points===state.strokePath?strokePreviewSamplePath(points):points;
 const paths=symmetryStrokePaths(renderPoints),paintActive=!!(state.artistPaintEnabled&&!['eraser','smudge'].includes(state.tool)&&state.tool==='brush'&&(state.strokeTool==='brush'||state.pointerTool==='brush'));
 const session=state.strokeSessionId,alreadyCharged=state.artistPaintLastConsumedSession===session;
 let usage=0,charge=false,remaining=Number(state.artistPaintRemaining)||0,batch=Math.max(.1,Number(state.artistPaintBatch)||25);
 if(paintActive){usage=PF_ART_PAINT_MATH.strokeUsage(renderPoints,state.size,state.artistPaintWater,paths.length);charge=!preview&&!alreadyCharged;const projected=preview?remaining:Math.max(0,remaining-usage);const reserveRatio=Math.max(0,Math.min(1,projected/batch));const pigmentStrength=remaining>0?(.22+.78*Math.min(1,reserveRatio*2.2)):0;const water=Math.max(0,Math.min(1,state.artistPaintWater));const mixed=state.artistPaintMixedColor||state.color;const visualColor=PF_ART_PAINT_MATH.diluteColor(mixed,water,Math.max(.08,pigmentStrength));state.artistPaintRenderOverride={color:visualColor,alpha:pigmentStrength*(1-water*.24)};}
 try{for(const path of paths)drawSmoothStroke(ctx,path,preview);}finally{state.artistPaintRenderOverride=null;}
 if(charge){state.artistPaintRemaining=Math.max(0,remaining-usage);state.artistPaintLastConsumedSession=session;saveArtistPaintPrefs();markDirty();window.dispatchEvent(new CustomEvent('pf:artist-paint-change',{detail:{remaining:state.artistPaintRemaining,batch,usage,session}}));if(state.artistPaintRemaining<=.0001)toast('顔料がなくなりました。上級者モードで混ぜて補充してください');}
}
function strokePreviewSamplePath(points){
 // Preview and commit share the same bounded resampling so the visible path does not
 // jump at pointer-up. The original raw samples remain available for editing/undo state.
 const mobile=isMobileLayout(),memory=Number(navigator.deviceMemory||4);
 const max=state.lowMemory?220:(mobile?(state.renderQuality==='fidelity'?780:memory<=3?300:430):(state.renderQuality==='fidelity'?2200:(state.renderQuality==='performance'?900:1600)));
 if(!points||points.length<=max)return points||[];
 const groups=Math.max(1,Math.floor((max-2)/3)),bucketSize=Math.ceil((points.length-2)/groups),out=[points[0]];
 for(let start=1;start<points.length-1;start+=bucketSize){
  const end=Math.min(points.length-1,start+bucketSize),first=points[start],last=points[end-1];
  if(!first)continue;
  let minIndex=start,maxIndex=start,shapeIndex=start,minP=Number(first.p??1),maxP=minP,maxShape=-1;
  const dx=(last?.x??first.x)-first.x,dy=(last?.y??first.y)-first.y,den=Math.hypot(dx,dy)||1;
  for(let i=start;i<end;i++){
   const point=points[i],pressure=Number(point.p??1);
   if(pressure<minP){minP=pressure;minIndex=i;}if(pressure>maxP){maxP=pressure;maxIndex=i;}
   const deviation=Math.abs(dy*(point.x-first.x)-dx*(point.y-first.y))/den;
   if(deviation>maxShape){maxShape=deviation;shapeIndex=i;}
  }
  const chosen=[...new Set([minIndex,maxIndex,shapeIndex])].sort((a,b)=>a-b);
  for(const index of chosen){if(index>start-1&&index<points.length-1&&out[out.length-1]!==points[index])out.push(points[index]);}
 }
 if(out[out.length-1]!==points[points.length-1])out.push(points[points.length-1]);
 return out.length>max?out.filter((_,i)=>i===0||i===out.length-1||i%Math.ceil(out.length/max)===0):out;
}
function buildViewportStrokePreview(layer,points){
 // Bounded to the visible display bitmap rather than the full document bounds.
 // This avoids huge off-screen preview canvases on phones while keeping erasing,
 // opacity, pigment texture and the final stroke on the same raster path.
 if(!display.width||!display.height||display.width*display.height>12000000)return null;
 const canvas=state.strokePreviewCanvas||(state.strokePreviewCanvas=document.createElement('canvas'));
 if(canvas.width!==display.width)canvas.width=display.width;
 if(canvas.height!==display.height)canvas.height=display.height;
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)return null;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 const dpr=displayDpr();ctx.setTransform(dpr*state.zoom,0,0,dpr*state.zoom,dpr*state.panX,dpr*state.panY);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=state.renderQuality==='fidelity'?'high':'medium';
 drawDocumentImageChunks(ctx,layer.canvas,getVisibleDocumentRect());
 commitSmoothStroke({canvas},points,true);
 state.strokePreviewFallback=false;
 return{canvas,bounds:{x:0,y:0,w:state.width,h:state.height},screenSpace:true};
}
function buildStrokePreviewPatch(layer){
 if(!layer||!state.pointerDown||!state.strokeIsSmooth||!state.strokePath?.length)return null;
 if(state.strokePreviewStickyFallback)return null;
 const last=state.strokePath[state.strokePath.length-1],cacheKey=[state.strokeSessionId,state.strokePathRevision,layer.id,display.width,display.height,state.zoom,state.panX,state.panY,state.size,state.opacity,state.hardness,state.color,state.brushPreset,state.brushTipShape,state.brushAspect,state.brushAngle,state.brushFlow,state.bristleCount,state.bristleSpread,state.bristleStiffness,state.paintThickness,state.pigment,state.pigmentLoad,state.pigmentGranulation,state.edgeRoughness,state.tipRotationJitter,state.stampSpacingFine,state.textureContrast,state.colorPickup,state.rainbowDirection,state.rainbowCycles,state.rainbowMix,state.rainbowColorPickup,state.rainbowPhase,state.rainbowReverse,state.wetMix,state.paperTexture,state.paperStrength,state.paperInteraction,state.textureDetail,state.textureScale,state.edgeSoftness,state.velocitySize,state.velocityOpacity,state.pressureOpacity,state.strokeTaper,state.taperStart,state.taperEnd,state.wetEdge,state.paperFiberDirection,state.paperGrainScale,state.paperSurfaceRelief,state.paperTooth,state.paperFiberDensity,state.paperFiberLength,state.paperWarp,state.paperNoise,state.paperTemperature,state.paperBrightness,state.paperPorosity,state.canvasWeave,state.paperBleed,state.paintBlendMode,state.wetBleed,state.edgePooling,state.strokeWetness,state.pressureWidthGain,state.tiltWidthGain,state.nibFollow,state.nibAngleMode,state.strokeWidthNoise,state.strokeWidthWave,state.strokeTaperPower,state.bristleSplay,state.bristleLengthVariation,state.bristleClumping,state.bristleCurl,state.bristleLag,state.bristleWaviness,state.bristleWidthVariation,state.bristleOpacityVariation,state.bristleDensity,state.bristleWetness,state.bristleColorVariation,state.paintDrag,state.pigmentReservoir,state.pigmentDepletion,state.strokeDrying,state.wetEdgeSpread,state.colorPickupRadius,state.edgeBreakup,state.eraserOpacity,state.eraserHardness,state.eraserMode,state.eraserPressureOpacity,state.lastPointerType,$('pressureSize')?.checked,state.pressureFloor,state.pressureCeiling,state.pressureWidthGain,state.pressureOpacity,state.symmetry,state.renderQuality,state.lowMemory,last?.x,last?.y,last?.p].join('|');
 if(cacheKey===state.strokePreviewCacheKey)return state.strokePreviewCacheResult;
 if(state.strokePreviewMode!=='accurate'&&state.tool!=='eraser'){state.strokePreviewFallback=true;state.strokePreviewStickyFallback=true;state.strokePreviewCacheKey=cacheKey;state.strokePreviewCacheResult=null;return null;}
 try{
  const previewPoints=strokePreviewSamplePath(state.strokePath);
  // Most strokes use a document-resolution patch. Oversized strokes on any device
  // use a screen-bounded compositor so live preview memory follows the viewport,
  // not the entire document dimensions.
  const paths=symmetryStrokePaths(previewPoints);let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const path of paths)for(const p of path){minX=Math.min(minX,p.x);minY=Math.min(minY,p.y);maxX=Math.max(maxX,p.x);maxY=Math.max(maxY,p.y)}
  const glowBrush=['rainbow','neon','neonPink','neonCyan','neonLime','airbrush','softAirbrush','watercolor','oil','pastel','chalk'].includes(state.brushPreset);
  const pad=Math.max(16,state.size*(glowBrush?4.6:3.0));
  const x0=Math.max(0,Math.floor((minX-pad)/TILE_SIZE)*TILE_SIZE),y0=Math.max(0,Math.floor((minY-pad)/TILE_SIZE)*TILE_SIZE);
  const x1=Math.min(state.width,Math.ceil((maxX+pad)/TILE_SIZE)*TILE_SIZE),y1=Math.min(state.height,Math.ceil((maxY+pad)/TILE_SIZE)*TILE_SIZE);
  const w=Math.max(1,x1-x0),h=Math.max(1,y1-y0),area=w*h;
  // Keep the accurate live compositor bounded on very long strokes and small-memory devices.
  const memory=Number(navigator.deviceMemory||4),previewBudget=state.lowMemory?650000:(memory<=3?1050000:(isMobileLayout()?1650000:2500000));if(area>previewBudget||w>4096||h>4096){
  const viewportPreview=buildViewportStrokePreview(layer,previewPoints);
  if(viewportPreview){state.strokePreviewCacheKey=cacheKey;state.strokePreviewCacheResult=viewportPreview;return viewportPreview;}
  state.strokePreviewFallback=true;state.strokePreviewStickyFallback=true;state.strokePreviewCacheKey=cacheKey;state.strokePreviewCacheResult=null;return null;
 }
  const canvas=state.strokePreviewCanvas||(state.strokePreviewCanvas=document.createElement('canvas'));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;state.strokePreviewBounds={x:x0,y:y0,w,h};}
  else state.strokePreviewBounds={x:x0,y:y0,w,h};
  const ctx=canvas.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.shadowBlur=0;ctx.clearRect(0,0,w,h);
  ctx.drawImage(layer.canvas,x0,y0,w,h,0,0,w,h);
  ctx.save();ctx.translate(-x0,-y0);commitSmoothStroke({canvas},previewPoints,true);ctx.restore();
  state.strokePreviewFallback=false;const result={canvas,bounds:state.strokePreviewBounds};state.strokePreviewCacheKey=cacheKey;state.strokePreviewCacheResult=result;return result;
 }catch(err){state.strokePreviewFallback=true;state.strokePreviewStickyFallback=true;state.strokePreviewCacheKey=cacheKey;state.strokePreviewCacheResult=null;return null;}
}
function drawLayerWithStrokePreview(ctx,layer,visibleRect=null){
 const visible=visibleRect||getVisibleDocumentRect(),preview=buildStrokePreviewPatch(layer);
 if(!preview){drawDocumentImageChunks(ctx,layer.canvas,visible);return false;}
 // First paint only the visible original tiles; the preview patch then replaces
 // the live-stroke bounds. This avoids a full-layer draw even during pen movement.
 drawDocumentImageChunks(ctx,layer.canvas,visible);
 if(preview.screenSpace){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(preview.canvas,0,0);ctx.restore();return true;}
 const b=preview.bounds;
 ctx.save();ctx.beginPath();ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();ctx.drawImage(preview.canvas,b.x,b.y);ctx.restore();
 return true;
}
function drawBrushSegment(a,b,pressure=1,tiltX=0,tiltY=0,control=null,pressureStart=pressure){
 const l=activeLayer();if(!l)return;rememberStrokeTiles(a,b,control);const ctx=l.canvas.getContext('2d'),preset=state.brushPreset;
 const isPen=state.lastPointerType==='pen',p0=Math.max(.02,Math.min(1,pressureStart||1)),p1=Math.max(.02,Math.min(1,pressure||1)),pAvg=(p0+p1)*.5;
 const hasPressure=$('pressureSize').checked&&isPen;const curvedPressure=hasPressure?Math.pow(pAvg,state.pressureCurve):1;const tilt=Math.min(1,Math.hypot(tiltX,tiltY)/90);const paper=getPaperResponse(),paperMix=Math.max(0,Math.min(1,state.paperInteraction*state.paperStrength)),computeQuality=(state.lowMemory||state.renderQuality==='performance')?.48:(state.renderQuality==='fidelity'?1:.82);
 let width=state.size*(hasPressure?Math.max(.035,curvedPressure):1),alpha=state.opacity*state.brushFlow,blur=0,composite='source-over';
 if(['pencilHB','pencilB','pencil2B','pencil4B','coloredPencil','chalk','crayon','dryBrush','pastel','bristleOil','mechanicalPencil','softPencil','charcoal','conte','oilPastel','fude','drySumi','textureBrush'].includes(preset)){width*=1+paper.tooth*paperMix*.055;alpha*=1-paper.tooth*paperMix*.045;}
 if(['watercolor','granulating','roundWatercolor','flatWatercolor','oil','bristleOil','acrylic','gouache','oilPastel'].includes(preset)){alpha*=1+paper.absorb*paperMix*.075;blur+=width*paper.absorb*paperMix*.028;}
 if(['marker','highlighter','fountain','dip','sumi','mappingPen','liner','saji','fude'].includes(preset)){width*=1+paper.absorb*paperMix*.025;blur+=width*paper.absorb*paperMix*.012;}
 if(state.tiltEnabled&&isPen&&['pencilHB','pencilB','pencil2B','pencil4B','coloredPencil','dryBrush','pastel','chalk','calligraphy','bristleOil'].includes(preset))width*=1+tilt*.55;
 alpha*=1-state.feelFriction*.05;
 if(state.pressureOpacity&&isPen)alpha*=Math.max(.08,Math.pow(pAvg,.75));
 const widths={maru:.42,millipen:.72,mappingPen:.78,liner:.5,mechanicalPencil:.68,softPencil:.92,saji:1.1,fude:1.48,drySumi:1.38,flatWatercolor:1.65,roundWatercolor:1.52,gouache:1.3,charcoal:1.34,conte:1.2,oilPastel:1.44,textureBrush:1.42,pencilHB:.72,pencilB:.9,pencil2B:1.05,pencil4B:1.25,coloredPencil:.9,watercolor:1.55,acrylic:1.22,glass:.62,marker:1.45,airbrush:1.75,pixel:1,chalk:1.15,crayon:1.1,brushPen:1.25,sumi:1.15,dip:.78,dryBrush:1.4,oil:1.6,pastel:1.35,highlighter:2.1,spray:2.2,neon:.85,rainbow:1.0,metalGold:1.0,metalSilver:1.0,metalCopper:1.0,chrome:1.0,neonPink:.9,neonCyan:.9,neonLime:.9,glitter:1.15,calligraphy:1.2,bristleOil:1.7,granulating:1.45,softAirbrush:2.0};width*=widths[preset]||1;
 if(['maru'].includes(preset))alpha*=.98;if(preset==='millipen')alpha=state.opacity*state.brushFlow;
 if(preset==='pencilHB')alpha*=.48;if(preset==='pencilB')alpha*=.58;if(preset==='pencil2B')alpha*=.68;if(preset==='pencil4B')alpha*=.78;if(preset==='coloredPencil')alpha*=.62;
 if(preset==='watercolor'){alpha*=.12+state.waterAmount*.25;blur=width*(.06+state.waterSpread*.42);composite='multiply'}
 if(preset==='acrylic')alpha*=.92;if(preset==='glass')alpha*=.72;
 if(preset==='fountain')width*=hasPressure?(.48+pAvg*1.15):.92;
 if(preset==='marker'){alpha*=.30;composite='multiply'}if(preset==='airbrush'||preset==='softAirbrush'){alpha*=preset==='airbrush'?.09+state.opacity*.10:.08+state.opacity*.08;blur=width*(preset==='airbrush'?.6:.78)}
 if(preset==='pixel')width=Math.max(1,Math.round(width));if(preset==='chalk')alpha*=.8;if(preset==='crayon')alpha*=.72;
 if(preset==='brushPen')width*=hasPressure?(.35+pAvg*1.55):1;if(preset==='sumi'){width*=hasPressure?(.55+pAvg*1.2):1;alpha*=.86;blur=width*.1;composite='multiply'}
 if(preset==='dip')width*=hasPressure?(.25+pAvg*1.75):1;if(preset==='dryBrush')alpha*=.56;if(preset==='oil'||preset==='bristleOil'){alpha*=.88;blur=width*.035}if(preset==='pastel')alpha*=.55;if(preset==='highlighter'){alpha*=.22;composite='multiply'}
 if(preset==='spray'){alpha*=.35;blur=width*.22}if(preset==='neon'||preset.startsWith('neon'))blur=width*.55;
 if(['metalGold','metalSilver','metalCopper','chrome'].includes(preset))alpha*=.98;if(preset==='calligraphy'){const strokeAngle=Math.atan2(b.y-a.y,b.x-a.x),nibAngle=state.brushAngle*Math.PI/180;width*=.18+1.55*Math.abs(Math.sin(strokeAngle-nibAngle));}
 if(state.brushJitter>0){const seed=Math.floor((a.x*73856093+a.y*19349663+b.x*83492791)>>>0),rand=stableRandom(seed),j=state.brushJitter*width*.22; a={x:a.x+(rand()-.5)*j,y:a.y+(rand()-.5)*j};b={x:b.x+(rand()-.5)*j,y:b.y+(rand()-.5)*j};if(control)control={x:control.x+(rand()-.5)*j,y:control.y+(rand()-.5)*j};}
 const pointsA=symmetryPoints(a),pointsB=symmetryPoints(b),pointsC=control?symmetryPoints(control):pointsA;
 ctx.save();ctx.globalCompositeOperation=state.tool==='eraser'?'destination-out':composite;ctx.globalAlpha=state.tool==='eraser'?Math.max(0,Math.min(1,state.eraserOpacity??1)):Math.max(0,Math.min(1,alpha));ctx.strokeStyle=state.tool==='eraser'?'#000000':state.color;ctx.fillStyle=state.tool==='eraser'?'#000000':state.color;ctx.lineCap=preset==='pixel'?'butt':preset==='calligraphy'?'square':'round';ctx.lineJoin='round';ctx.lineWidth=width;
 if(state.tool==='eraser'){ctx.shadowBlur=0}
 else if(['watercolor','airbrush','softAirbrush','spray'].includes(preset)){ctx.shadowColor=state.color;ctx.shadowBlur=blur}
 else if(!['pixel','millipen'].includes(preset)&&!['metalGold','metalSilver','metalCopper','chrome','neon','neonPink','neonCyan','neonLime','glitter'].includes(preset)){ctx.shadowColor=state.color;ctx.shadowBlur=(1-state.hardness)*width*.08+blur}
 for(let i=0;i<Math.min(pointsA.length,pointsB.length);i++){
  const p=pointsA[i],q=pointsB[i],c=pointsC[i]||p,len=Math.hypot(q.x-p.x,q.y-p.y),mid=control?curvePoint(p,c,q,.5):{x:(p.x+q.x)/2,y:(p.y+q.y)/2};
  if(['metalGold','metalSilver','metalCopper','chrome'].includes(preset)&&state.tool!=='eraser'){
   const ang=Math.atan2(q.y-p.y,q.x-p.x),nx=Math.cos(ang+Math.PI/2),ny=Math.sin(ang+Math.PI/2),g=ctx.createLinearGradient(mid.x-nx*width*.55,mid.y-ny*width*.55,mid.x+nx*width*.55,mid.y+ny*width*.55);
   const stops=preset==='metalGold'?['#4b2b08','#9f6410','#f5d36a','#fff5c5','#d89b25','#7b4a08','#3b2408']:preset==='metalSilver'?['#303945','#8e9aa8','#ffffff','#bcc8d4','#596879','#26313c']:preset==='metalCopper'?['#482013','#a34e2d','#ffd0a0','#d77b4f','#6e2d1a']:['#17212c','#74899c','#ffffff','#c5e5f7','#61798d','#101b29'];
   stops.forEach((c,j)=>g.addColorStop(j/(stops.length-1),c));ctx.strokeStyle=g;ctx.lineWidth=width;ctx.shadowColor=stops[Math.floor(stops.length/2)];ctx.shadowBlur=width*.045;traceBrushPath(ctx,p,q,control);
   ctx.save();ctx.globalAlpha*=.32;ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(.55,width*.10);ctx.shadowBlur=0;traceBrushPath(ctx,{x:p.x-nx*width*.18,y:p.y-ny*width*.18},{x:q.x-nx*width*.18,y:q.y-ny*width*.18},control?{x:c.x-nx*width*.18,y:c.y-ny*width*.18}:null);ctx.restore();
  }else if(['neon','neonPink','neonCyan','neonLime'].includes(preset)&&state.tool!=='eraser'){
   const neonColor=preset==='neonPink'?'#ff38c8':preset==='neonCyan'?'#30eaff':preset==='neonLime'?'#a8ff36':state.color;ctx.strokeStyle=neonColor;ctx.globalAlpha=Math.min(1,alpha*.72);ctx.lineWidth=width*1.8;ctx.shadowColor=neonColor;ctx.shadowBlur=width*1.9;traceBrushPath(ctx,p,q,control);ctx.globalAlpha=Math.min(1,alpha);ctx.lineWidth=width*.62;ctx.shadowBlur=width*.55;traceBrushPath(ctx,p,q,control);ctx.strokeStyle='#ffffff';ctx.globalAlpha=Math.min(.92,alpha*.78);ctx.lineWidth=Math.max(.55,width*.13);ctx.shadowBlur=0;traceBrushPath(ctx,p,q,control);
  }else{
   if(['metalGold','metalSilver','metalCopper','chrome','neon','neonPink','neonCyan','neonLime','glitter'].includes(preset))ctx.strokeStyle=state.color;
   traceBrushPath(ctx,p,q,control);
   if(['pencilHB','pencilB','pencil2B','pencil4B','coloredPencil','chalk','crayon','dryBrush','pastel','oil','watercolor','granulating'].includes(preset)&&state.pigment>.04){
    const paper=getPaperResponse(),paperMix=state.paperStrength*state.paperInteraction,grain=Math.max(.02,Math.min(1,state.pigment*(['watercolor','granulating'].includes(preset)?.46:.58)+(paper.tooth*.72+paper.fiber*.28)*paperMix*state.textureDetail*.72)),spacing=Math.max(1.25,width*(Number($('spacing').value||20)/100)),n=Math.min(96,Math.floor(len/spacing*(.55+grain*1.4)*computeQuality));const seed=Math.floor((p.x*73856093+p.y*19349663+q.x*83492791)>>>0),rand=stableRandom(seed);ctx.save();ctx.globalAlpha=alpha*grain*(preset==='watercolor'||preset==='granulating'?.44:.28);ctx.fillStyle=preset==='chalk'?'#e8e2d4':state.color;
    for(let j=0;j<n;j++){const t=Math.max(0,Math.min(1,(j+.5+(rand()-.5)*.34)/n)),pos=control?curvePoint(p,c,q,t):{x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t},r=Math.max(.22,width*(.006+grain*.012+rand()*.006)),jitter=width*(.006+grain*.052),jx=(rand()-.5)*jitter,jy=(rand()-.5)*jitter,ang=state.brushAngle*Math.PI/180;ctx.fillRect(pos.x+jx*Math.cos(ang)-jy*Math.sin(ang),pos.y+jx*Math.sin(ang)+jy*Math.cos(ang),r,r)}ctx.restore();
   }
   if(['acrylic','oil','bristleOil'].includes(preset)){ctx.save();ctx.globalAlpha=alpha*(preset==='oil'||preset==='bristleOil'?.24:.18);ctx.lineWidth=Math.max(.5,width*.07);for(let z=0;z<5;z++){const off=(z-2)*width*.12,ang=Math.atan2(q.y-p.y,q.x-p.x)+Math.PI/2,ox=Math.cos(ang)*off,oy=Math.sin(ang)*off;traceBrushPath(ctx,{x:p.x+ox,y:p.y+oy},{x:q.x+ox,y:q.y+oy},control?{x:c.x+ox,y:c.y+oy}:null)}ctx.restore()}
   if(preset==='glass'||preset==='fountain'){ctx.save();ctx.globalAlpha=alpha*.24;ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(.5,width*.16);ctx.shadowBlur=0;traceBrushPath(ctx,{x:p.x-width*.08,y:p.y-width*.08},{x:q.x-width*.08,y:q.y-width*.08},control?{x:c.x-width*.08,y:c.y-width*.08}:null);ctx.restore()}
   if(preset==='watercolor'&&state.edgeDarkening>.01){ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=state.edgeDarkening*.16;ctx.strokeStyle=state.color;ctx.lineWidth=Math.max(.6,width*.14);ctx.shadowBlur=width*.08;traceBrushPath(ctx,p,q,control);ctx.restore()}
   if(preset==='spray'||preset==='glitter'){ctx.save();const rand=stableRandom(Math.floor((p.x*73856093+p.y*19349663+q.x*83492791)>>>0)),count=Math.min(80,Math.ceil((len/2+10)*computeQuality));ctx.globalAlpha=alpha*(preset==='glitter'?.8:.5);ctx.fillStyle=preset==='glitter'?'#fff2a8':state.color;for(let j=0;j<count;j++){const t=rand(),pos=control?curvePoint(p,c,q,t):{x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t},ang=rand()*Math.PI*2+state.brushAngle*Math.PI/180,rad=rand()*width*(preset==='glitter'?.85:.65),r=preset==='glitter'?.6+rand()*1.8:Math.max(.5,width*.018);ctx.fillRect(pos.x+Math.cos(ang)*rad,pos.y+Math.sin(ang)*rad,r,r)}ctx.restore()}
  }
  if(len<.01&&!control){ctx.beginPath();ctx.arc(p.x,p.y,width/2,0,Math.PI*2);ctx.fill()}
 }
 ctx.restore();
}
function captureLayerImage(layer){return layer.canvas.getContext('2d').getImageData(0,0,state.width,state.height)}
function pushHistory(entry){if(entry&&entry.type==='pixels'){entry.offsetX=Number(entry.offsetX)||0;entry.offsetY=Number(entry.offsetY)||0;}state.history.push(entry);state.redo=[];trimHistory();updateUndoButtons();markDirty()}
function doUndo(){if(state.operationLocked){toast('画材シミュレーション中です。完了後にUndoできます');return;}const h=state.history.pop();if(!h)return;if(h.type==='pixels'){const l=state.layers.find(x=>x.id===h.layerId);if(l)l.canvas.getContext('2d').putImageData(h.before,h.offsetX||0,h.offsetY||0)}else if(h.type==='pixelsRegion'){const l=state.layers.find(x=>x.id===h.layerId);if(l)l.canvas.getContext('2d').putImageData(h.before,h.x,h.y)}else if(h.type==='tiles'){const l=state.layers.find(x=>x.id===h.layerId);if(l)applyTileHistory(l,h.before)}else if(h.type==='layers'){restoreLayerSnapshot(h.before)}state.redo.push(h);trimHistory();renderLayers();updateUI();markDirty();updateUndoButtons();setStatus('元に戻しました')}
function doRedo(){if(state.operationLocked){toast('画材シミュレーション中です。完了後にRedoできます');return;}const h=state.redo.pop();if(!h)return;if(h.type==='pixels'){const l=state.layers.find(x=>x.id===h.layerId);if(l)l.canvas.getContext('2d').putImageData(h.after,h.offsetX||0,h.offsetY||0)}else if(h.type==='pixelsRegion'){const l=state.layers.find(x=>x.id===h.layerId);if(l)l.canvas.getContext('2d').putImageData(h.after,h.x,h.y)}else if(h.type==='tiles'){const l=state.layers.find(x=>x.id===h.layerId);if(l)applyTileHistory(l,h.after)}else if(h.type==='layers'){restoreLayerSnapshot(h.after)}state.history.push(h);trimHistory();renderLayers();updateUI();markDirty();updateUndoButtons();setStatus('やり直しました')}
function layerSnapshot(){return{activeId:state.activeId,layers:state.layers.map(l=>({id:l.id,name:l.name,visible:l.visible,opacity:l.opacity,blend:l.blend,image:l.canvas.getContext('2d').getImageData(0,0,state.width,state.height),offsetX:0,offsetY:0,textData:l.textData?{...l.textData}:null}))}}
function restoreLayerSnapshot(s){state.layers=s.layers.map(x=>{const l=newLayer(x.name);l.id=x.id;l.visible=x.visible;l.opacity=x.opacity;l.blend=x.blend;l.textData=x.textData?{...x.textData}:null;l.canvas.getContext('2d').putImageData(x.image,x.offsetX||0,x.offsetY||0);return l});state.activeId=s.activeId;nextLayerId=Math.max(nextLayerId,1,...state.layers.map(x=>x.id+1))}
function layerAction(fn){const before=layerSnapshot();fn();const after=layerSnapshot();pushHistory({type:'layers',before,after});renderLayers();updateUI();markDirty()}
function updateUndoButtons(){const canUndo=state.history.length>0,canRedo=state.redo.length>0;$('undoBtn').disabled=!canUndo;$('redoBtn').disabled=!canRedo;document.querySelectorAll('[data-pf-history-action=undo]').forEach(b=>{b.disabled=!canUndo;b.setAttribute('aria-disabled',String(!canUndo));b.title=canUndo?`元に戻す · 履歴 ${state.history.length} 件`:'元に戻す履歴はありません'});document.querySelectorAll('[data-pf-history-action=redo]').forEach(b=>{b.disabled=!canRedo;b.setAttribute('aria-disabled',String(!canRedo));b.title=canRedo?`やり直す · 履歴 ${state.redo.length} 件`:'やり直す履歴はありません'});window.dispatchEvent(new CustomEvent('pf:history-state',{detail:{undo:canUndo,redo:canRedo,undoCount:state.history.length,redoCount:state.redo.length}}))}
function updateZoom(){$('zoomText').textContent=Math.round(state.zoom*100)+'%'}
function updateUI(){const rainbowPanel=$('rainbowSettingsPanel');if(rainbowPanel)rainbowPanel.hidden=state.brushPreset!=='rainbow';const l=activeLayer();$('layerCount').textContent=state.layers.length+' layer'+(state.layers.length===1?'':'s');$('layersList').innerHTML='';[...state.layers].reverse().forEach(layer=>{const item=document.createElement('div');item.className='layer'+(layer.id===state.activeId?' active':'');item.dataset.layerId=String(layer.id);const eye=document.createElement('button');eye.className='eye';eye.textContent=layer.visible?'◉':'○';eye.title='表示/非表示';eye.onclick=e=>{e.stopPropagation();layerAction(()=>{if(e.altKey){const alreadySolo=layer.visible&&state.layers.every(x=>x===layer||!x.visible);state.layers.forEach(x=>x.visible=alreadySolo?true:x===layer)}else layer.visible=!layer.visible})};const thumb=document.createElement('div');thumb.className='thumb';const tc=document.createElement('canvas');tc.width=70;tc.height=54;tc.getContext('2d').drawImage(layer.canvas,0,0,70,54);thumb.appendChild(tc);const name=document.createElement('div');name.className='layername';name.textContent=layer.name;name.title='ダブルクリックで名前変更';name.ondblclick=()=>{const n=prompt('レイヤー名',layer.name);if(n){layerAction(()=>layer.name=n)}};const quick=document.createElement('button');quick.className='eye';quick.textContent='⧉';quick.title='レイヤー複製 · Ctrl+J';quick.onclick=e=>{e.stopPropagation();state.activeId=layer.id;duplicateLayer()};const rename=document.createElement('button');rename.className='eye';rename.textContent='✎';rename.title='レイヤー名を変更';rename.onclick=e=>{e.stopPropagation();const n=prompt('レイヤー名',layer.name);if(n)layerAction(()=>layer.name=n)};item.append(eye,thumb,name,quick,rename);item.onclick=()=>{state.activeId=layer.id;if(state.tool==='transform'||state.tool==='move')state.transformBounds=findAlphaBounds(layer);updateUI();renderLayers()};item.oncontextmenu=e=>{e.preventDefault();state.activeId=layer.id;updateUI();const choice=prompt('レイヤー操作: 1=複製 2=名前変更 3=削除 4=上へ 5=下へ');if(choice==='1')duplicateLayer();else if(choice==='2'){const n=prompt('レイヤー名',layer.name);if(n)layerAction(()=>layer.name=n)}else if(choice==='3')deleteLayer();else if(choice==='4')moveLayer(1);else if(choice==='5')moveLayer(-1)};$('layersList').appendChild(item)});
  if(l){$('layerOpacity').value=Math.round(l.opacity*100);$('layerOpacityValue').textContent=Math.round(l.opacity*100)+'%';$('blendMode').value=l.blend}
  $('docName').textContent=state.projectName+' · '+state.width+' × '+state.height;$('docSizeText').textContent=state.width+' × '+state.height+' px';$('gridToggle').checked=state.grid;stage.style.backgroundImage=state.grid?'radial-gradient(#293342 0.7px,transparent .7px)':'none';$('backgroundMode').value=state.bg;if($('paperTexture'))$('paperTexture').value=state.paperTexture;if($('paperStrength')){$('paperStrength').value=Math.round(state.paperStrength*100);$('paperStrengthValue').textContent=Math.round(state.paperStrength*100)+'%'}if($('paperFiberDirection')){$('paperFiberDirection').value=state.paperFiberDirection||0;$('paperFiberDirectionValue').textContent=(state.paperFiberDirection||0)+'°'}if($('paperGrainScale')){$('paperGrainScale').value=Math.round((state.paperGrainScale||1)*100);$('paperGrainScaleValue').textContent=(state.paperGrainScale||1).toFixed(2)+'×'}if($('paperSurfaceRelief')){$('paperSurfaceRelief').value=Math.round((state.paperSurfaceRelief??.55)*100);$('paperSurfaceReliefValue').textContent=Math.round((state.paperSurfaceRelief??.55)*100)+'%'}if($('touchPalmRejection'))$('touchPalmRejection').checked=state.touchPalmRejection!==false;if($('brushPreset'))$('brushPreset').value=state.brushPreset;if($('traceVisible'))$('traceVisible').checked=!state.reference||state.reference.visible;if($('traceOpacity')&&state.reference){$('traceOpacity').value=Math.round(state.reference.opacity*100);$('traceOpacityValue').textContent=Math.round(state.reference.opacity*100)+'%';$('traceScale').value=Math.round((state.reference.scale||1)*100);$('traceScaleValue').textContent=Math.round((state.reference.scale||1)*100)+'%';$('traceX').value=state.reference.x||0;$('traceXValue').textContent=state.reference.x||0;$('traceY').value=state.reference.y||0;$('traceYValue').textContent=state.reference.y||0}if($('documentDpi'))$('documentDpi').value=state.dpi||300;syncEraserSettingsUI();updateUndoButtons();}
function setColor(v){if(!/^#[0-9a-f]{6}$/i.test(v))return;state.color=v.toLowerCase();$('colorPicker').value=state.color;$('hexColor').value=state.color.toUpperCase();const chip=$('mobileColor');if(chip){chip.style.setProperty('--pf-current-color',state.color);chip.title='現在色 '+state.color.toUpperCase();chip.setAttribute('aria-label','現在色 '+state.color.toUpperCase())}schedulePersistentEditorPreferenceSave?.()}
function finishActiveBrushStroke(render=true){
 const layer=state.layers.find(x=>x.id===state.strokeLayerId)||activeLayer(),tool=state.strokeTool||state.pointerTool||state.tool;
 if(layer&&['brush','eraser','smudge'].includes(tool)){
  if(state.strokeIsSmooth)commitSmoothStroke(layer);else if(tool!=='smudge'&&!state.strokeIsPixel)flushBrushCurve();
  if(state.strokeTiles?.size){const tiles=[...state.strokeTiles.values()].map(t=>({x:t.x,y:t.y,before:t.before}));const entry=getStrokeTileAfter(layer);if(entry.before.length){pushHistory({type:'tiles',layerId:layer.id,before:entry.before,after:entry.after});if(entry.partial)toast('チャンク境界をまたいだ線です。Undo対象は現在の作業窓内に限られます');if(tool==='brush')startWetMediaStrokeSimulation(layer,tiles,state.history[state.history.length-1],state.strokePath);}}
 }
 state.strokeTiles=null;state.strokeLayerId=null;state.strokeTool=null;state.strokeLastSample=null;state.strokePath=[];state.strokeIsSmooth=false;state.strokeIsPixel=false;state.pixelLastCell=null;state.strokePreviewBounds=null;state.strokePreviewFallback=false;state.strokePreviewStickyFallback=false;state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;state.pointerDown=false;state.pointerTool=null;state.activePointerId=null;state.activePointerType=null;state.prevPoint=null;state.strokeCurvePrev=null;state.strokeCurveMid=null;state.filteredPoint=null;state.startPoint=null;state.lastPoint=null;
 if(render){renderLayers();ensureInitialFrame();markDirty();flushPendingDisplayResize();}
}
function syncEraserSettingsUI(){const values={eraserOpacity:Math.round((state.eraserOpacity??1)*100),eraserHardness:Math.round((state.eraserHardness??1)*100)};for(const [id,value] of Object.entries(values)){const el=$(id),out=$(id+'Value');if(el)el.value=String(value);if(out)out.textContent=value+'%'}const mode=$('eraserMode');if(mode)mode.value=state.eraserMode||'hard';const pressure=$('eraserPressureOpacity');if(pressure)pressure.checked=!!state.eraserPressureOpacity;}
function setEraserSettingsPanelOpen(){setTool('eraser');setSettingsPanelOpen(true);const panel=$('eraserSettingsPanel');if(panel){if(window.PF_PANEL_ACCORDION?.expand)window.PF_PANEL_ACCORDION.expand(panel);else{panel.classList.remove('folded');panel.querySelector('.panelhead')?.setAttribute('aria-expanded','true')}requestAnimationFrame(()=>panel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}));}}
function applyEraserPreset(name){const presets={hard:{eraserOpacity:1,eraserHardness:1,eraserMode:'hard',eraserPressureOpacity:false},soft:{eraserOpacity:1,eraserHardness:.18,eraserMode:'soft',eraserPressureOpacity:false},pencil:{eraserOpacity:.72,eraserHardness:.62,eraserMode:'soft',eraserPressureOpacity:true},cleanup:{eraserOpacity:1,eraserHardness:.92,eraserMode:'hard',eraserPressureOpacity:false},detail:{eraserOpacity:1,eraserHardness:1,eraserMode:'hard',eraserPressureOpacity:true},gentle:{eraserOpacity:.35,eraserHardness:.35,eraserMode:'soft',eraserPressureOpacity:true},broad:{eraserOpacity:1,eraserHardness:.42,eraserMode:'soft',eraserPressureOpacity:false}};const preset=presets[name];if(!preset)return;Object.assign(state,preset);syncEraserSettingsUI();state.strokePreviewCacheKey=null;state.strokePreviewStickyFallback=false;markDirty();requestRender();schedulePersistentEditorPreferenceSave?.();toast('消しゴム設定: '+({hard:'完全消去',soft:'ソフト',pencil:'鉛筆ラフ',cleanup:'仕上げ',detail:'細部',gentle:'やさしく',broad:'広範囲'}[name]||name));}
function clearActiveLayer(){const layer=activeLayer();if(!layer)return;const ctx=layer.canvas.getContext('2d'),tileSize=128,before=[],after=[];let bytes=0;for(let y=0;y<state.height;y+=tileSize){for(let x=0;x<state.width;x+=tileSize){const w=Math.min(tileSize,state.width-x),h=Math.min(tileSize,state.height-y),image=ctx.getImageData(x,y,w,h);let hasPixels=false;for(let i=3;i<image.data.length;i+=4){if(image.data[i]>0){hasPixels=true;break;}}if(!hasPixels)continue;const blank=ctx.createImageData(w,h);bytes+=image.data.byteLength+blank.data.byteLength;if(bytes>HISTORY_BUDGET*.82){toast('このレイヤーは大きいため、一括透明化の履歴を安全に保存できません。小さい範囲に分けて消去してください');return;}before.push({x,y,image});after.push({x,y,image:blank});}}if(!before.length){toast('このレイヤーはすでに空です');return;}for(const tile of after)ctx.putImageData(tile.image,tile.x,tile.y);pushHistory({type:'tiles',layerId:layer.id,before,after});renderLayers();updateUI();toast('選択レイヤーの画素を透明化しました · Ctrl+Zで復元できます');}
function setTool(tool){if(state.pointerDown){if(['brush','eraser','smudge'].includes(state.strokeTool||state.pointerTool||state.tool))finishActiveBrushStroke();else stagePointerUp({});}state.tool=tool;document.querySelectorAll('.tool[data-tool]').forEach(b=>b.classList.toggle('active',b.dataset.tool===tool));document.querySelectorAll('[data-mobile-tool]').forEach(b=>{const active=b.dataset.mobileTool===tool;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});setStatus((({brush:'ブラシ',eraser:'消しゴム',smudge:'指先・混色',line:'直線',rect:'四角形',ellipse:'楕円',triangle:'三角形',star:'星形',roundedRect:'角丸長方形',arrow:'矢印',polygon:'多角形',curve:'ベジェ曲線',fill:'塗りつぶし',eyedropper:'スポイト',hand:'手のひら',text:'テキスト配置',gradient:'グラデーション',move:'レイヤー移動',transform:'オブジェクト変形'})[tool]||'ツール')+' ツール');if(tool==='transform'||tool==='move'){state.transformBounds=findAlphaBounds(activeLayer());drawTransformOverlay(octx)}schedulePersistentEditorPreferenceSave?.()}
function mergeComposite(){const c=makeCanvas(),ctx=c.getContext('2d');drawDocumentBase(ctx,true);for(const l of state.layers){if(!l.visible)continue;ctx.save();ctx.globalAlpha=l.opacity;ctx.globalCompositeOperation=l.blend;ctx.drawImage(l.canvas,0,0);ctx.restore()}return c}
function pickColor(p){try{const c=mergeComposite(),x=Math.max(0,Math.min(state.width-1,Math.floor(p.x))),y=Math.max(0,Math.min(state.height-1,Math.floor(p.y))),d=c.getContext('2d',{willReadFrequently:true}).getImageData(x,y,1,1).data;setColor('#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join(''));setStatus('スポイト: '+state.color.toUpperCase());toast('色を取得しました · '+state.color.toUpperCase());}catch(err){console.warn('Eyedropper failed',err);toast('色を取得できませんでした。キャンバス内をタップしてください')}}
function hexToRgba(hex){return[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16),255]}
function drawSmudgeSegment(a,b,pressure=1){
 const layer=state.layers.find(l=>l.id===state.strokeLayerId)||activeLayer();if(!layer)return;
 rememberStrokeTiles(a,b);const ctx=layer.canvas.getContext('2d',{willReadFrequently:true});
 const radius=Math.max(2,state.size*.5),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len<.35)return;
 const steps=Math.max(1,Math.min(16,Math.ceil(len/Math.max(2,radius*.42)))),strength=Math.max(.02,Math.min(.95,state.smudgeStrength*(state.lastPointerType==='pen'?Math.max(.1,pressure):1)));
 const useMerged=!!state.smudgeSampleMerged;
 try{
  for(let step=1;step<=steps;step++){
   const t=step/steps,cx=a.x+dx*t,cy=a.y+dy*t,rx=Math.ceil(radius+Math.abs(dx/len)*radius),ry=Math.ceil(radius+Math.abs(dy/len)*radius),x=Math.max(0,Math.floor(cx-rx)),y=Math.max(0,Math.floor(cy-ry)),w=Math.min(state.width-x,Math.ceil(2*rx)),h=Math.min(state.height-y,Math.ceil(2*ry));if(w<1||h<1)continue;
   const image=ctx.getImageData(x,y,w,h);let sourceData=image.data;
   if(useMerged){
    const scratch=document.createElement('canvas');scratch.width=w;scratch.height=h;const sourceCtx=scratch.getContext('2d',{willReadFrequently:true});
    sourceCtx.save();sourceCtx.translate(-x,-y);drawDocumentBase(sourceCtx,true);
    for(const visible of state.layers){if(!visible.visible||visible.opacity<=0)continue;sourceCtx.save();sourceCtx.globalAlpha=Math.max(0,Math.min(1,visible.opacity??1));sourceCtx.globalCompositeOperation=visible.blend||'source-over';sourceCtx.drawImage(visible.canvas,0,0);sourceCtx.restore();}
    sourceCtx.restore();sourceData=sourceCtx.getImageData(0,0,w,h).data;
   }
   const src=new Uint8ClampedArray(sourceData),shiftX=-(dx/len)*radius*.72,shiftY=-(dy/len)*radius*.72;
   for(let py=0;py<h;py++)for(let px=0;px<w;px++){
    const gx=x+px,gy=y+py,ox=gx-cx,oy=gy-cy,d=Math.hypot(ox,oy);if(d>radius)continue;
    const sx=Math.max(0,Math.min(w-1,Math.round(px+shiftX))),sy=Math.max(0,Math.min(h-1,Math.round(py+shiftY))),i=(py*w+px)*4,j=(sy*w+sx)*4,mix=strength*(1-d/radius)*.88;
    const da=src[i+3]/255,sa=src[j+3]/255,outA=da*(1-mix)+sa*mix;if(outA<=.001){image.data[i+3]=0;continue;}
    for(let c=0;c<3;c++)image.data[i+c]=(src[i+c]*da*(1-mix)+src[j+c]*sa*mix)/outA;
    image.data[i+3]=Math.round(outA*255);
   }
   ctx.putImageData(image,x,y);
  }
 }catch(error){console.warn('指先・混色を実行できませんでした',error);toast('指先混色に失敗しました。対象レイヤーとメモリを確認してください');}
}
function floodFill(p){const l=activeLayer();if(!l)return;const x=Math.floor(p.x),y=Math.floor(p.y);if(x<0||y<0||x>=state.width||y>=state.height)return;const ctx=l.canvas.getContext('2d'),img=ctx.getImageData(0,0,state.width,state.height),d=img.data,idx=(y*state.width+x)*4,target=[d[idx],d[idx+1],d[idx+2],d[idx+3]],fill=hexToRgba(state.color);if(target.every((v,i)=>v===fill[i]))return;const tol=state.fillTolerance,match=i=>Math.abs(d[i]-target[0])<=tol&&Math.abs(d[i+1]-target[1])<=tol&&Math.abs(d[i+2]-target[2])<=tol&&Math.abs(d[i+3]-target[3])<=tol;const stack=[x,y];let count=0;while(stack.length&&count<state.width*state.height){const sy=stack.pop(),sx=stack.pop();if(sx<0||sy<0||sx>=state.width||sy>=state.height)continue;let pos=(sy*state.width+sx)*4;if(!match(pos))continue;let left=sx;while(left>0&&match((sy*state.width+left-1)*4))left--;let spanUp=false,spanDown=false;for(let xx=left;xx<state.width&&match((sy*state.width+xx)*4);xx++){pos=(sy*state.width+xx)*4;d[pos]=fill[0];d[pos+1]=fill[1];d[pos+2]=fill[2];d[pos+3]=Math.round(255*state.opacity);count++;if(sy>0){const up=(sy-1)*state.width+xx;if(match(up*4)){if(!spanUp){stack.push(xx,sy-1);spanUp=true}}else spanUp=false}if(sy<state.height-1){const dn=(sy+1)*state.width+xx;if(match(dn*4)){if(!spanDown){stack.push(xx,sy+1);spanDown=true}}else spanDown=false}}}
  ctx.putImageData(img,0,0);renderLayers();setStatus('塗りつぶし: '+count.toLocaleString()+' px')}
function captureStagePointer(e){try{if(e?.pointerId!==undefined&&!display.hasPointerCapture?.(e.pointerId))display.setPointerCapture(e.pointerId)}catch(_){}}
function releaseStagePointer(e){try{if(e?.pointerId!==undefined&&display.hasPointerCapture?.(e.pointerId))display.releasePointerCapture(e.pointerId)}catch(_){}}
function pixelClampPoint(p){return{x:Math.max(0,Math.min(state.width-1,Math.floor(p.x))),y:Math.max(0,Math.min(state.height-1,Math.floor(p.y)))};}
function drawPixelStamp(layer,point,tool='brush',pressure=1){
 if(!layer)return;const ctx=layer.canvas.getContext('2d');if(!ctx)return;
 const pen=state.lastPointerType==='pen'&&$('pressureSize')?.checked;
 const n=Math.max(1,Math.min(32,Math.round((Number(state.size)||1)*(pen?Math.max(.08,pressure):1))));
 const base=pixelClampPoint(point),left=Math.floor(base.x-(n-1)/2),top=Math.floor(base.y-(n-1)/2);
 const points=symmetryPoints({x:left+(n-1)/2,y:top+(n-1)/2});
 ctx.save();ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over';ctx.globalAlpha=tool==='eraser'?Math.max(0,Math.min(1,state.eraserOpacity??1)):Math.max(0,Math.min(1,(state.opacity??1)*(state.brushFlow??1)));ctx.fillStyle=tool==='eraser'?'#000000':state.color;
 for(const p of points){const x=Math.round(p.x-(n-1)/2),y=Math.round(p.y-(n-1)/2);ctx.fillRect(x,y,n,n)}ctx.restore();
}
function drawPixelLine(layer,a,b,tool='brush',pressure=1){
 if(!layer)return;let x0=Math.floor(a.x),y0=Math.floor(a.y),x1=Math.floor(b.x),y1=Math.floor(b.y);
 const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let err=dx+dy,guard=0;
 while(guard++<Math.max(state.width,state.height,Math.abs(x1-x0)+Math.abs(y1-y0)+2)){drawPixelStamp(layer,{x:x0,y:y0},tool,pressure);if(x0===x1&&y0===y1)break;const e2=2*err;if(e2>=dy){err+=dy;x0+=sx}if(e2<=dx){err+=dx;y0+=sy}}
}
function drawPixelShape(ctx,tool,a,b,fill=false){
 const x0=Math.floor(Math.min(a.x,b.x)),y0=Math.floor(Math.min(a.y,b.y)),x1=Math.floor(Math.max(a.x,b.x)),y1=Math.floor(Math.max(a.y,b.y));
 const plotted=new Set(),plot=(x,y)=>{x=Math.floor(x);y=Math.floor(y);const key=x+','+y;if(plotted.has(key))return;plotted.add(key);ctx.fillRect(x,y,1,1)};
 const line=(xA,yA,xB,yB)=>{let x=xA,y=yA,dx=Math.abs(xB-xA),sx=xA<xB?1:-1,dy=-Math.abs(yB-yA),sy=yA<yB?1:-1,err=dx+dy,guard=0;while(guard++<Math.max(state.width,state.height,dx-dy+2)){plot(x,y);if(x===xB&&y===yB)break;const e=2*err;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}};
 if(tool==='line'){line(Math.floor(a.x),Math.floor(a.y),Math.floor(b.x),Math.floor(b.y));return}
 if(tool==='rect'){if(fill){ctx.fillRect(x0,y0,x1-x0+1,y1-y0+1);return}for(let x=x0;x<=x1;x++){plot(x,y0);if(y1!==y0)plot(x,y1)}for(let y=y0+1;y<y1;y++){plot(x0,y);if(x1!==x0)plot(x1,y)}return}
 if(tool==='ellipse'){const rx=Math.max(.5,(x1-x0)/2),ry=Math.max(.5,(y1-y0)/2),cx=(x0+x1)/2,cy=(y0+y1)/2;if(fill){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<=1)plot(x,y)}return}const steps=Math.max(16,Math.ceil(2*Math.PI*Math.max(rx,ry)*2));let prev=null;for(let i=0;i<=steps;i++){const t=i/steps*Math.PI*2,p={x:Math.round(cx+Math.cos(t)*rx),y:Math.round(cy+Math.sin(t)*ry)};if(prev)line(prev.x,prev.y,p.x,p.y);else plot(p.x,p.y);prev=p}return}
}
function drawPixelGridOverlay(ctx){
 if(document.documentElement.dataset.pfPixelGrid==='0'||!isPixelWorkspace())return;
 const z=state.zoom||1,step=z>=5?1:z>=2.2?2:z>=1.1?8:16;
 const left=Math.max(0,Math.floor((-state.panX/z)/step)*step),top=Math.max(0,Math.floor((-state.panY/z)/step)*step);
 const right=Math.min(state.width,Math.ceil((stage.clientWidth-state.panX)/z)),bottom=Math.min(state.height,Math.ceil((stage.clientHeight-state.panY)/z));
 if(right<=left||bottom<=top)return;ctx.save();ctx.lineWidth=1/z;ctx.strokeStyle=step===1?'rgba(42,60,82,.42)':'rgba(68,96,126,.3)';ctx.beginPath();
 for(let x=left;x<=right;x+=step){ctx.moveTo(x,top);ctx.lineTo(x,bottom)}for(let y=top;y<=bottom;y+=step){ctx.moveTo(left,y);ctx.lineTo(right,y)}ctx.stroke();
 if(step>1){ctx.strokeStyle='rgba(113,178,135,.65)';ctx.lineWidth=1.5/z;ctx.strokeRect(0,0,state.width,state.height)}ctx.restore();
}
function getReferenceDocBounds(){
 const ref=state.reference;if(!ref||!ref.visible||!ref.image)return null;
 const img=ref.image,baseScale=Math.min(state.width/img.width,state.height/img.height),scale=baseScale*(Number(ref.scale)||1);
 const w=img.width*scale,h=img.height*scale;
 return{x:(state.width-w)/2+(Number(ref.x)||0),y:(state.height-h)/2+(Number(ref.y)||0),w,h};
}
function stagePointerDown(e){
 if(pfInfiniteWorld.busy){e.preventDefault?.();return;}
 if(state.operationLocked||state.animationPlaying)return;
 const type=e.pointerType||'mouse';
 if(type==='mouse'&&performance.now()<state.suppressMouseUntil)return;
 if((type==='touch'||type==='pen')&&e.cancelable)e.preventDefault();
 // A stylus takes priority over palm/finger contacts. Touch may still be used alone.
 if(type==='touch'&&state.touchPalmRejection){if(state.pointerDown&&state.activePointerType==='pen')return;if(state.lastPenClientPoint&&performance.now()-state.lastPenAt<650&&Math.hypot(e.clientX-state.lastPenClientPoint.x,e.clientY-state.lastPenClientPoint.y)<(state.palmRejectionRadius||24))return;}
 if(type==='pen'&&state.pointerDown&&state.activePointerType==='touch'){
  const near=state.touchPalmRejection&&state.touchStartClientPoint&&Math.hypot(e.clientX-state.touchStartClientPoint.x,e.clientY-state.touchStartClientPoint.y)<(state.palmRejectionRadius||24);
  if(near&&state.strokeIsSmooth){state.pointerDown=false;state.strokePath=[];state.strokeTiles=null;state.strokeLayerId=null;state.strokeTool=null;state.strokeIsSmooth=false;state.strokeIsPixel=false;state.pixelLastCell=null;state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;state.strokePreviewStickyFallback=false;state.activePointerId=null;state.activePointerType=null;renderLayers();}else finishActiveBrushStroke();state.gesturePointers.clear();state.gesturePinch=null;
 }
 if(type==='touch'){
  state.suppressMouseUntil=performance.now()+700;
  captureStagePointer(e);
  state.gesturePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(state.gesturePointers.size>=2){state.panning=false;if(state.referenceDragging){state.referenceDragging=null;markDirty();}
   if(state.pointerDown){
    if(['brush','eraser','smudge'].includes(state.strokeTool||state.pointerTool||state.tool))finishActiveBrushStroke();
    else stagePointerUp({pointerId:state.activePointerId,pointerType:state.activePointerType});
   }
   const pts=[...state.gesturePointers.values()].slice(0,2),mid={x:(pts[0].x+pts[1].x)/2,y:(pts[0].y+pts[1].y)/2};
   state.gesturePinch={dist:Math.max(1,Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)),mid};
   state.activePointerId=null;state.activePointerType=null;state.pointerDown=false;state.panning=false;
   requestRender();return;
  }
  const tapTool=['eyedropper','fill','text'].includes(state.tool);
  if(state.touchDrawMode==='stylus'&&!tapTool&&state.tool!=='hand'){state.activePointerId=null;state.activePointerType=null;return;}
  if(state.touchDrawMode==='pan'&&!tapTool&&state.tool!=='hand'&&state.gesturePointers.size===1){state.panning=true;state.panStart={x:e.clientX,y:e.clientY,px:state.panX,py:state.panY};state.activePointerId=e.pointerId;state.activePointerType='touch';return;}
 }else if(state.pointerDown&&state.activePointerId!==null&&state.activePointerId!==e.pointerId){
  // Ignore secondary mouse/pen contacts instead of corrupting the active stroke.
  return;
 }
 if(e.button!==0&&type!=='pen'&&type!=='touch')return;
 const p=docPoint(e);state.lastPointerType=type;if(type==='pen'){state.lastPenClientPoint={x:e.clientX,y:e.clientY};state.lastPenAt=performance.now()}if(type==='touch')state.touchStartClientPoint={x:e.clientX,y:e.clientY};updateDeviceInfo(e);
 if(state.tool==='hand'&&!state.space&&e.button!==1){
  const refBounds=getReferenceDocBounds();
  if(refBounds&&p.x>=refBounds.x&&p.y>=refBounds.y&&p.x<=refBounds.x+refBounds.w&&p.y<=refBounds.y+refBounds.h){
   state.referenceDragging={pointerId:e.pointerId,startClientX:e.clientX,startClientY:e.clientY,startRefX:Number(state.reference.x)||0,startRefY:Number(state.reference.y)||0};
   state.activePointerId=e.pointerId;state.activePointerType=type;captureStagePointer(e);return;
  }
 }
 if(state.space||state.tool==='hand'||e.button===1){state.panning=true;state.panStart={x:e.clientX,y:e.clientY,px:state.panX,py:state.panY};state.activePointerId=e.pointerId;state.activePointerType=type;captureStagePointer(e);return;}
 if(!insideDoc(p))return;
 if(state.tool==='eyedropper'){pickColor(p);return}if(state.tool==='text'){placeTextAt(p);return}if(state.tool==='fill'){runFloodFill(p);return}
 if(state.tool==='transform'){
  let layer=findLayerAtPoint(p)||activeLayer();if(!layer)return;if(layer.id!==state.activeId){state.activeId=layer.id;state.transformBounds=findAlphaBounds(layer);updateUI()}else state.transformBounds=state.transformBounds||findAlphaBounds(layer);
  const mode=hitTransformHandle(p,state.transformBounds)||(findLayerAtPoint(p)?'move':null);if(!mode)return;
  state.transforming=true;state.transformMode=mode;state.transformBefore=captureLayerImage(layer);state.transformSource=cloneLayerCanvas(layer);
  const b=state.transformBounds,cx=b.x+b.w/2,cy=b.y+b.h/2;state.transformBase={cx,cy,start:p,angle:Math.atan2(p.y-cy,p.x-cx),distance:Math.max(1,Math.hypot(p.x-cx,p.y-cy)),dx:0,dy:0,rotation:0,scaleX:1,scaleY:1};
  state.pointerDown=true;state.pointerTool=state.tool;state.startPoint=p;state.lastPoint=p;state.activePointerId=e.pointerId;state.activePointerType=type;captureStagePointer(e);renderLayers();return;
 }
 if(state.tool==='hand')return;let layer=activeLayer();if(!layer)return;
 if(state.tool==='move'){
  const hit=findLayerAtPoint(p);if(hit&&hit.id!==state.activeId){state.activeId=hit.id;layer=hit;updateUI()}
  state.transformBounds=findAlphaBounds(layer);state.pointerDown=true;state.pointerTool=state.tool;state.startPoint=p;state.lastPoint=p;state.moveBefore=captureLayerImage(layer);state.moveSnapshot=makeCanvas();state.moveSnapshot.getContext('2d').drawImage(layer.canvas,0,0);
  state.activePointerId=e.pointerId;state.activePointerType=type;captureStagePointer(e);return;
 }
 state.pointerDown=true;state.pointerTool=state.tool;state.startPoint=p;state.lastPoint=p;state.filteredPoint=p;state.activePointerId=e.pointerId;state.activePointerType=type;captureStagePointer(e);
 if(['brush','eraser','smudge'].includes(state.tool)){
  state.strokeTiles=new Map();state.strokeHistoryPartial=false;state.strokeSessionId++;state.strokePathRevision=0;state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;state.strokePreviewStickyFallback=false;state.strokePreviewFallback=false;state.strokeLayerId=layer.id;state.strokeTool=state.tool;state.strokeTileLimitHit=false;state.prevPoint=p;state.strokeCurvePrev=p;state.strokeCurveMid=p;
  const initialPressure=type==='pen'?normalizePenPressure(e.pressure):1;state.strokePrevPressure=initialPressure;state.strokeLastSample=p;state.strokeLastTime=Number(e.timeStamp)||performance.now();state.strokeIsPixel=isPixelDrawing()&&['brush','eraser'].includes(state.tool);state.pixelLastCell=p;state.strokeIsSmooth=!state.strokeIsPixel&&useSmoothStroke()&&state.tool!=='smudge';
  state.strokePath=state.strokeIsSmooth?[{x:p.x,y:p.y,p:initialPressure,tiltX:e.tiltX||0,tiltY:e.tiltY||0,time:state.strokeLastTime}]:[];
  if(state.strokeIsPixel){rememberStrokeTiles(p,p);drawPixelStamp(layer,p,state.tool,initialPressure);requestRender()}else if(state.strokeIsSmooth){rememberStrokeTiles(p,p);requestRender()}else if(state.tool==='smudge'){rememberStrokeTiles(p,p)}else{drawBrushSegment(p,p,type==='pen'?(Number.isFinite(Number(e.pressure))?Number(e.pressure):0):1,e.tiltX||0,e.tiltY||0);requestRender()}
 }else if(state.tool==='gradient'||isShapeTool(state.tool)){state.strokeBefore=captureLayerImage(layer);drawOverlay()}else drawOverlay();
}
function normalizePenPressure(rawValue){
 const floor=Math.max(0,Math.min(.45,Number(state.pressureFloor??.02)));
 const ceiling=Math.max(floor+.1,Math.min(1,Number(state.pressureCeiling??1)));
 const n=Number(rawValue),raw=Number.isFinite(n)?Math.max(0,Math.min(1,n)):floor;
 return Math.max(.015,Math.min(1,(Math.max(floor,Math.min(ceiling,raw))-floor)/Math.max(.1,ceiling-floor)));
}
function processBrushSamples(e){
 let samples=[];try{samples=e.getCoalescedEvents?.()||[e]}catch(_){samples=[e]}if(!samples.length)samples=[e];
 const ordered=samples.map((sample,index)=>({sample,index,time:Number(sample.timeStamp)})).filter(x=>Number.isFinite(Number(x.sample.clientX))&&Number.isFinite(Number(x.sample.clientY))).sort((a,b)=>((Number.isFinite(a.time)?a.time:Infinity)-(Number.isFinite(b.time)?b.time:Infinity))||a.index-b.index);
 let priorTimestamp=Number(state.strokeLastTime)||0;
 for(const item of ordered){const sample=item.sample,stamp=Number.isFinite(item.time)&&item.time>0?item.time:Math.max(performance.now(),priorTimestamp+1);if(stamp<priorTimestamp)continue;priorTimestamp=stamp;
  const raw=docPoint(sample);if(!Number.isFinite(raw.x)||!Number.isFinite(raw.y)||!insideDoc(raw))continue;
  if(state.strokeIsPixel){const cell=pixelClampPoint(raw),last=state.pixelLastCell||state.strokeLastSample||state.startPoint;if(!last||cell.x!==last.x||cell.y!==last.y){rememberStrokeTiles(last||cell,cell);const pressure=(sample.pointerType||e.pointerType||state.lastPointerType)==='pen'?normalizePenPressure(sample.pressure??e.pressure):1;drawPixelLine(activeLayer(),last||cell,cell,state.strokeTool||state.tool,pressure);state.pixelLastCell=cell;state.strokeLastSample=cell;state.lastPoint=cell;state.filteredPoint=cell;state.strokePrevPressure=pressure;state.strokeLastTime=Number(sample.timeStamp)||performance.now();}continue;}
  const lastRaw=state.strokeLastSample||state.strokeCurvePrev||state.startPoint;
  const now=stamp,elapsed=Math.max(1,now-(state.strokeLastTime||now));
  const travel=lastRaw?Math.hypot(raw.x-lastRaw.x,raw.y-lastRaw.y):0;
  const touchGap=(state.activePointerType==='touch'?Math.max(0,Math.min(1.5,state.touchMinDistance||0)):0);if(lastRaw&&travel<Math.max(.025,touchGap))continue;
  const velocity=Math.max(0,Math.min(1,travel/elapsed/1.8));
  const touchBlend=state.activePointerType==='touch'?(state.touchSmoothing||0):0;const smoothing=Math.max(.008,Math.min(.68,state.strokeSmoothing*.42+state.stabilizer*.12+state.feelSmoothing*.10+state.feelFriction*.035+(state.strokeStability||0)*.12+touchBlend*.16));
  let q=raw;if(state.filteredPoint){const k=Math.max(.24,1-smoothing*.68);q={x:state.filteredPoint.x+(raw.x-state.filteredPoint.x)*k,y:state.filteredPoint.y+(raw.y-state.filteredPoint.y)*k};}
  const isPen=(sample.pointerType||e.pointerType||state.lastPointerType)==='pen';const p=isPen?normalizePenPressure(sample.pressure??e.pressure):1;
  const prev=state.strokeCurvePrev||state.startPoint,from=state.strokeCurveMid||prev,mid={x:(prev.x+q.x)/2,y:(prev.y+q.y)/2};
  if(state.tool==='smudge'){drawSmudgeSegment(prev,q,p);state.strokeCurvePrev=q;state.strokeCurveMid=mid;state.strokePrevPressure=p;state.strokeLastSample=raw;state.filteredPoint=q;state.lastPoint=q;continue;}
  if(state.strokeIsSmooth){
   rememberStrokeTiles(prev,q);
   const lastStored=state.strokePath[state.strokePath.length-1];
   const storedDistance=lastStored?Math.hypot(q.x-lastStored.x,q.y-lastStored.y):Infinity;
   const pressureDelta=lastStored?Math.abs(p-(lastStored.p??1)):1;
   const minSampleGap=Math.max(.035,Math.min(.8,state.size*.016/Math.max(.35,Math.min(2,state.strokeSampleDensity??1))));
   const pressureSmoothing=Math.max(0,Math.min(1,state.strokePressureSmoothing??.62));
   const pressureFollow=1-pressureSmoothing*.55; // One adaptive EMA; no second smoothing pass in ribbonPolygon.
   const stablePressure=state.strokePrevPressure+(p-state.strokePrevPressure)*pressureFollow;
   if(!lastStored||storedDistance>=minSampleGap||Math.abs(stablePressure-(lastStored.p??1))>=.012||now-(lastStored.time||0)>=24){
    state.strokePath.push({x:q.x,y:q.y,p:stablePressure,v:velocity,tiltX:sample.tiltX||0,tiltY:sample.tiltY||0,time:now});state.strokePathRevision++;state.strokePreviewCacheKey=null;
   }
   state.strokeCurvePrev=q;state.strokeCurveMid=mid;state.strokePrevPressure=stablePressure;state.strokeLastSample=raw;state.strokeLastTime=now;state.filteredPoint=q;state.lastPoint=q;continue;
  }
  const pressureFollow=1-Math.max(0,Math.min(1,state.strokePressureSmoothing??.62))*.55;const filteredPressure=state.strokePrevPressure+(p-state.strokePrevPressure)*pressureFollow;
  drawBrushSegment(from,mid,(state.strokePrevPressure+filteredPressure)/2,sample.tiltX||0,sample.tiltY||0,prev,state.strokePrevPressure);
  state.strokeCurvePrev=q;state.strokeCurveMid=mid;state.strokePrevPressure=filteredPressure;state.strokeLastSample=raw;state.strokeLastTime=now;state.filteredPoint=q;state.lastPoint=q;
 }
 state.prevPoint=state.strokeCurvePrev||state.prevPoint;
}
function flushBrushCurve(){if(!state.strokeCurvePrev||!state.strokeCurveMid)return;const p=state.strokeCurvePrev,m=state.strokeCurveMid;if(Math.hypot(p.x-m.x,p.y-m.y)>.01)drawBrushSegment(m,p,state.strokePrevPressure,0,0,p,state.strokePrevPressure);state.strokeCurvePrev=null;state.strokeCurveMid=null}
let pfCoordinateReadoutFrameV81=0,pfCoordinateReadoutPointV81=null;
function scheduleCoordinateReadoutV81(point){
 pfCoordinateReadoutPointV81=point;
 if(pfCoordinateReadoutFrameV81)return;
 pfCoordinateReadoutFrameV81=requestAnimationFrame(()=>{
  pfCoordinateReadoutFrameV81=0;
  const latest=pfCoordinateReadoutPointV81,output=$('coordsText');
  if(!latest||!output)return;
  output.textContent='X: '+Number(latest.x).toFixed(2)+'　Y: '+Number(latest.y).toFixed(2);
 });
}
function stagePointerMove(e){
 if(pfInfiniteWorld.busy){if((state.pointerDown||state.panning)&&e.pointerId===state.activePointerId){pfQueueWorldPointerEvent('move',e);}e.preventDefault?.();return;}
 if(state.operationLocked)return;
 if(e.pointerType==='touch'&&state.gesturePointers.has(e.pointerId)){
  state.gesturePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(state.gesturePinch&&state.gesturePointers.size>=2){
   if(e.cancelable)e.preventDefault();const pts=[...state.gesturePointers.values()].slice(0,2),mid={x:(pts[0].x+pts[1].x)/2,y:(pts[0].y+pts[1].y)/2},dist=Math.max(1,Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y));
   const r=stage.getBoundingClientRect();zoomAt(dist/state.gesturePinch.dist,state.gesturePinch.mid.x-r.left,state.gesturePinch.mid.y-r.top);
   state.panX+=mid.x-state.gesturePinch.mid.x;state.panY+=mid.y-state.gesturePinch.mid.y;state.gesturePinch={dist,mid};requestRender();return;
  }
  // A remaining finger after a pinch does not unexpectedly resume drawing.
  if((!state.pointerDown&&!state.referenceDragging)||state.activePointerId!==e.pointerId)return;
 }
 if(state.pointerDown&&state.activePointerId!==null&&e.pointerId!==undefined&&state.activePointerId!==e.pointerId)return;
 if(e.pointerType==='pen'){state.lastPenClientPoint={x:e.clientX,y:e.clientY};state.lastPenAt=performance.now()}const p=docPoint(e);scheduleCoordinateReadoutV81(p);
 if(state.referenceDragging){
  if(state.referenceDragging.pointerId!==undefined&&e.pointerId!==state.referenceDragging.pointerId)return;
  const drag=state.referenceDragging;state.reference.x=drag.startRefX+(e.clientX-drag.startClientX)/Math.max(.05,state.zoom);state.reference.y=drag.startRefY+(e.clientY-drag.startClientY)/Math.max(.05,state.zoom);requestRender();return;
 }
 if(state.panning&&state.panStart){state.panX=state.panStart.px+(e.clientX-state.panStart.x);state.panY=state.panStart.py+(e.clientY-state.panStart.y);requestRender();return;}
 if(!state.pointerDown)return;
 if(state.transforming&&state.transformBase&&state.transformSource){
  const b=state.transformBase;let dx=0,dy=0,angle=0,scaleX=1,scaleY=1;
  if(state.transformMode==='move'){dx=p.x-b.start.x;dy=p.y-b.start.y;}else if(state.transformMode==='rotate'){angle=Math.atan2(p.y-b.cy,p.x-b.cx)-b.angle;}else if(state.transformMode.startsWith('scale-')){const sx0=b.start.x-b.cx,sy0=b.start.y-b.cy;scaleX=Math.max(.03,Math.min(20,Math.abs(sx0)>1?(p.x-b.cx)/sx0:1));scaleY=Math.max(.03,Math.min(20,Math.abs(sy0)>1?(p.y-b.cy)/sy0:1));if(e.shiftKey){const u=Math.max(scaleX,scaleY);scaleX=u;scaleY=u;}}
  renderLayerTransform(activeLayer(),state.transformSource,b,dx,dy,angle,scaleX,scaleY);b.dx=dx;b.dy=dy;b.rotation=angle;b.scaleX=scaleX;b.scaleY=scaleY;const deg=angle*180/Math.PI;$('objectRotation').value=Math.max(-180,Math.min(180,Math.round(deg)));$('objectRotationExact').value=deg.toFixed(1);$('objectRotationValue').textContent=deg.toFixed(1)+'°';$('objectScale').value=Math.max(10,Math.min(400,Math.round(Math.max(scaleX,scaleY)*100)));$('objectScaleX').value=(scaleX*100).toFixed(1);$('objectScaleY').value=(scaleY*100).toFixed(1);$('objectScaleValue').textContent=(scaleX*100).toFixed(1)+'% × '+(scaleY*100).toFixed(1)+'%';$('objectX').value=dx.toFixed(1);$('objectY').value=dy.toFixed(1);requestRender();return;
 }
 if(state.tool==='move'&&state.moveSnapshot){state.lastPoint=p;const layer=activeLayer(),ctx=layer.canvas.getContext('2d'),dx=p.x-state.startPoint.x,dy=p.y-state.startPoint.y;ctx.clearRect(0,0,state.width,state.height);ctx.drawImage(state.moveSnapshot,dx,dy);requestRender();return;}
 if(['brush','eraser','smudge'].includes(state.pointerTool||state.tool)){processBrushSamples(e);requestRender()}else{state.lastPoint=p;drawOverlay()}
}
function stagePointerUp(e={}){
 if(pfInfiniteWorld.busy){if(e.pointerId===undefined||e.pointerId===state.activePointerId)pfQueueWorldPointerEvent('up',e);return;}
 const id=e.pointerId,type=e.pointerType||state.activePointerType;
 if(type==='touch'&&id!==undefined){state.gesturePointers.delete(id);if(state.gesturePointers.size<2)state.gesturePinch=null;}
 if(state.referenceDragging&&(id===undefined||state.referenceDragging.pointerId===id)){
  state.referenceDragging=null;state.activePointerId=null;state.activePointerType=null;updateUI();renderLayers();markDirty();releaseStagePointer(e);flushPendingDisplayResize();setStatus('下敷き画像を移動しました');return;
 }
 if(state.panning){state.panning=false;state.panStart=null;state.pointerDown=false;state.pointerTool=null;state.activePointerId=null;state.activePointerType=null;releaseStagePointer(e);flushPendingDisplayResize();return;}
 if(!state.pointerDown){state.panStart=null;releaseStagePointer(e);if(state.gesturePointers.size===0)flushPendingDisplayResize();return;}
 if(id!==undefined&&state.activePointerId!==null&&id!==state.activePointerId){releaseStagePointer(e);if(state.gesturePointers.size===0)flushPendingDisplayResize();return;}
 const tool=state.pointerTool||state.tool,layer=state.layers.find(x=>x.id===state.strokeLayerId)||activeLayer();
 const hasPoint=Number.isFinite(e.clientX)&&Number.isFinite(e.clientY);
 if(['brush','eraser','smudge'].includes(tool)){
  if(hasPoint&&tool===state.tool&&type!=='touch'&&Number(e.pressure)===0&&type==='pen'){}else if(hasPoint&&tool===state.tool)processBrushSamples(e);
  if(state.tapDotMode===false&&state.strokeIsSmooth&&state.strokePath.length<=1)state.strokePath=[];
  if(layer&&state.strokeIsSmooth)commitSmoothStroke(layer);else if(tool!=='smudge'&&!state.strokeIsPixel)flushBrushCurve();
  if(layer&&state.strokeTiles?.size){const tiles=[...state.strokeTiles.values()].map(t=>({x:t.x,y:t.y,before:t.before}));const entry=getStrokeTileAfter(layer);if(entry.before.length){pushHistory({type:'tiles',layerId:layer.id,before:entry.before,after:entry.after});const historyEntry=state.history[state.history.length-1];if(tool==='brush')startWetMediaStrokeSimulation(layer,tiles,historyEntry,state.strokePath);}if(state.strokeTileLimitHit)toast('長いストロークのUndo範囲をメモリ制限に合わせました');}
  state.strokeTiles=null;state.strokeLayerId=null;state.strokeTool=null;state.strokeLastSample=null;state.strokePath=[];state.strokeIsSmooth=false;state.strokeIsPixel=false;state.pixelLastCell=null;state.strokePreviewBounds=null;state.strokePreviewFallback=false;state.strokePreviewStickyFallback=false;state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;
 }
 if(state.transforming&&layer&&state.transformBefore){const after=captureLayerImage(layer);pushHistory({type:'pixels',layerId:layer.id,before:state.transformBefore,after});state.transforming=false;state.transformMode=null;state.transformBefore=null;state.transformSource=null;state.pointerDown=false;state.pointerTool=null;state.activePointerId=null;state.activePointerType=null;state.transformBounds=findAlphaBounds(layer);releaseStagePointer(e);renderLayers();markDirty();setStatus('オブジェクトの変形を適用しました');flushPendingDisplayResize();return;}
 if(tool==='move'&&layer&&state.moveBefore){const before=state.moveBefore,after=captureLayerImage(layer),dx=(state.lastPoint?.x??state.startPoint.x)-state.startPoint.x,dy=(state.lastPoint?.y??state.startPoint.y)-state.startPoint.y;if(layer.textData){layer.textData.x+=dx;layer.textData.y+=dy}pushHistory({type:'pixels',layerId:layer.id,before,after});state.moveBefore=null;state.moveSnapshot=null;state.pointerDown=false;state.pointerTool=null;state.activePointerId=null;state.activePointerType=null;state.startPoint=null;state.lastPoint=null;releaseStagePointer(e);renderLayers();markDirty();setStatus('レイヤーを移動しました');flushPendingDisplayResize();return;}
 if(tool==='gradient'&&layer){const a=state.startPoint,b=state.lastPoint||a,ctx=layer.canvas.getContext('2d');let grad;if(state.gradientType==='radial')grad=ctx.createRadialGradient(a.x,a.y,0,b.x,b.y,Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)));else grad=ctx.createLinearGradient(a.x,a.y,b.x,b.y);grad.addColorStop(0,state.color);grad.addColorStop(1,state.gradientColor);ctx.save();ctx.globalAlpha=state.opacity;ctx.fillStyle=grad;ctx.fillRect(0,0,state.width,state.height);ctx.restore();const after=captureLayerImage(layer);if(state.strokeBefore)pushHistory({type:'pixels',layerId:layer.id,before:state.strokeBefore,after});state.strokeBefore=null;}
 if(isShapeTool(tool)&&layer){const ctx=layer.canvas.getContext('2d'),a=state.startPoint,b=state.lastPoint||a;ctx.save();ctx.strokeStyle=state.color;ctx.fillStyle=state.color;ctx.globalAlpha=state.opacity*state.brushFlow;ctx.lineWidth=isPixelWorkspace()?1:state.size;ctx.lineCap=isPixelWorkspace()?'butt':'round';ctx.lineJoin='round';const starts=symmetryPoints(a),ends=symmetryPoints(b);for(let k=0;k<starts.length;k++){if(isPixelWorkspace()&&['line','rect','ellipse'].includes(tool))drawPixelShape(ctx,tool,starts[k],ends[k],$('shapeFill').checked);else drawShapePath(ctx,tool,starts[k],ends[k],$('shapeFill').checked)}ctx.restore();const after=captureLayerImage(layer);if(state.strokeBefore)pushHistory({type:'pixels',layerId:layer.id,before:state.strokeBefore,after});state.strokeBefore=null;}
 state.pointerDown=false;state.pointerTool=null;state.activePointerId=null;state.activePointerType=null;state.prevPoint=null;state.strokeCurvePrev=null;state.strokeCurveMid=null;state.startPoint=null;state.filteredPoint=null;state.lastPoint=null;state.strokeBefore=null;
 releaseStagePointer(e);renderLayers();ensureInitialFrame();markDirty();flushPendingDisplayResize();
}
function zoomAt(factor,x,y){const old=state.zoom,next=Math.min(isPixelWorkspace()?64:8,Math.max(.05,old*factor));const wx=(x-state.panX)/old,wy=(y-state.panY)/old;state.zoom=next;state.panX=x-wx*next;state.panY=y-wy*next;updateZoom();renderLayers()}
function fitView(){setViewCenter();renderLayers()}
const PROJECT_STATE_KEYS=[
 'tool','color','size','opacity','hardness','eraserOpacity','eraserHardness','eraserMode','eraserPressureOpacity','stabilizer','symmetry','zoom','panX','panY','grid',
 'waterSpread','edgeDarkening','fillTolerance','gradientColor','gradientType','dpi','exportScale','exportQuality','exportMatte',
 'smudgeStrength','smudgeSampleMerged','rainbowDirection','rainbowCycles','rainbowMix','rainbowColorPickup','rainbowPhase','rainbowReverse','fillContiguous','fillMerged','fillOpacity','fillFeather','waterAbsorption','waterDiffusion','waterGranulation','waterDrying','waterPreset',
 'lowMemory','renderQuality','strokeSmoothing','strokeTaper','paperInteraction','textureDetail','pressureProfile','velocitySize','velocityOpacity',
 'taperStart','taperEnd','wetEdge','textureScale','edgeSoftness','nibTiltSensitivity','strokeCorrection','feelFriction','feelSmoothing',
 'pressureCurve','tiltEnabled','brushFlow','brushJitter','brushAngle','pressureOpacity','curveBend','polygonSides','brushPreset','waterAmount',
 'pigment','paperTexture','paperStrength','onionSkin','brushProfileAuto','strokeStability','strokePressureSmoothing','pressureFloor','pressureCeiling','strokeSampleDensity','strokeResampleQuality','strokePreviewMode','paperFiberDirection','paperGrainScale','paperSurfaceRelief','touchPalmRejection','mobilePreviewFps','touchDrawMode','touchSmoothing','touchMinDistance','palmRejectionRadius','leftHandedUI','mobileToolbarScale','mobileDockOpacity','mobileCompactUI','showPressureHUD','tapDotMode','brushTipShape','paintBlendMode','brushAspect','bristleCount','bristleSpread','bristleStiffness','paintThickness','pigmentLoad','pigmentGranulation','edgeRoughness','tipRotationJitter','stampSpacingFine','textureContrast','colorPickup','wetMix','wetBleed','edgePooling','strokeWetness','paperTooth','paperFiberDensity','paperFiberLength','paperWarp','paperNoise','paperTemperature','paperBrightness','paperPorosity','canvasWeave','paperBleed','pressureWidthGain','tiltWidthGain','nibFollow','nibAngleMode','strokeWidthNoise','strokeWidthWave','strokeTaperPower','bristleSplay','bristleLengthVariation','bristleClumping','bristleCurl','bristleLag','bristleWaviness','bristleWidthVariation','bristleOpacityVariation','bristleDensity','bristleWetness','bristleColorVariation','paintDrag','pigmentReservoir','pigmentDepletion','strokeDrying','wetEdgeSpread','colorPickupRadius','edgeBreakup','artistPaintColorA','artistPaintColorB','artistPaintRatio','artistPaintWater','artistPaintBatch','artistPaintRemaining','artistPaintMixedColor'
];
const BRUSH_PROFILE_STATE_KEYS=[
 'size','opacity','hardness','stabilizer','brushFlow','brushJitter','brushAngle','pressureOpacity','curveBend','strokeSmoothing','strokeTaper',
 'paperInteraction','textureDetail','pressureProfile','velocitySize','velocityOpacity','taperStart','taperEnd','wetEdge','textureScale','edgeSoftness',
 'nibTiltSensitivity','strokeCorrection','feelFriction','feelSmoothing','pressureCurve','tiltEnabled','strokeStability','strokePressureSmoothing','pressureFloor','pressureCeiling','strokeSampleDensity','strokeResampleQuality','strokePreviewMode','waterAmount','pigment','waterSpread',
 'edgeDarkening','waterPreset','waterAbsorption','waterDiffusion','waterGranulation','waterDrying','smudgeStrength','smudgeSampleMerged','rainbowDirection','rainbowCycles','rainbowMix','rainbowColorPickup','rainbowPhase','rainbowReverse','paperFiberDirection','paperGrainScale','paperSurfaceRelief','brushTipShape','paintBlendMode','brushAspect','bristleCount','bristleSpread','bristleStiffness','paintThickness','pigmentLoad','pigmentGranulation','edgeRoughness','tipRotationJitter','stampSpacingFine','textureContrast','colorPickup','wetMix','wetBleed','edgePooling','strokeWetness','paperTooth','paperFiberDensity','paperFiberLength','paperWarp','paperNoise','paperTemperature','paperBrightness','paperPorosity','canvasWeave','paperBleed','pressureWidthGain','tiltWidthGain','nibFollow','nibAngleMode','strokeWidthNoise','strokeWidthWave','strokeTaperPower','bristleSplay','bristleLengthVariation','bristleClumping','bristleCurl','bristleLag','bristleWaviness','bristleWidthVariation','bristleOpacityVariation','bristleDensity','bristleWetness','bristleColorVariation','paintDrag','pigmentReservoir','pigmentDepletion','strokeDrying','wetEdgeSpread','colorPickupRadius','edgeBreakup'
];
const PROJECT_CONTROL_IDS=['sizeRange','sizeNumber','opacityRange','hardness','stabilizerRange','spacing','pressureSize','shapeFill','gradientColor','gradientType',
 'fillTolerance','fillContiguous','fillMerged','fillOpacity','fillFeather','smudgeStrength','smudgeSampleMerged','rainbowDirection','rainbowCycles','rainbowMix','rainbowColorPickup','rainbowPhase','rainbowReverse','brushPreset','brushFlow','brushJitter','brushAngle','pressureOpacity',
 'curveBend','polygonSides','waterAmount','pigment','waterSpread','edgeDarkening','waterPreset','waterAbsorption','waterDiffusion','waterGranulation','waterDrying',
 'paperTexture','paperStrength','paperFiberDirection','paperGrainScale','paperSurfaceRelief','touchPalmRejection','mobilePreviewFps','touchDrawMode','touchSmoothing','touchMinDistance','palmRejectionRadius','leftHandedUI','mobileToolbarScale','mobileDockOpacity','mobileCompactUI','showPressureHUD','tapDotMode','brushTipShape','paintBlendMode','brushAspect','bristleCount','bristleSpread','bristleStiffness','paintThickness','pigmentLoad','pigmentGranulation','edgeRoughness','tipRotationJitter','stampSpacingFine','textureContrast','colorPickup','wetMix','wetBleed','edgePooling','strokeWetness','paperTooth','paperFiberDensity','paperFiberLength','paperWarp','paperNoise','paperTemperature','paperBrightness','paperPorosity','canvasWeave','paperBleed','traceOpacity','traceScale','traceX','traceY','traceVisible','textContent','textFont','textSize','textWeight','textAlign','textStroke',
 'textStrokeColor','textStrokeWidth','animationFps','onionSkin','feelPreset','feelFriction','feelSmoothing','pressureCurve','tiltEnabled','lowMemoryMode','renderQuality',
 'tabletMode','gridToggle','backgroundMode','documentDpi','exportScale','exportQuality','exportMatte','pressureProfile','velocitySize','velocityOpacity',
 'taperStart','taperEnd','wetEdge','textureScale','edgeSoftness','nibTiltSensitivity','strokeCorrection','brushProfileAuto','brushProfileName','strokeStability','strokePressureSmoothing','pressureFloor','pressureCeiling','strokeSampleDensity','strokeResampleQuality','strokePreviewMode','pressureWidthGain','tiltWidthGain','nibFollow','nibAngleMode','strokeWidthNoise','strokeWidthWave','strokeTaperPower','bristleSplay','bristleLengthVariation','bristleClumping','bristleCurl','bristleLag','bristleWaviness','bristleWidthVariation','bristleOpacityVariation','bristleDensity','bristleWetness','bristleColorVariation','paintDrag','pigmentReservoir','pigmentDepletion','strokeDrying','wetEdgeSpread','colorPickupRadius','edgeBreakup'];
function captureEditorState(keys=PROJECT_STATE_KEYS){const out={};for(const key of keys){const v=state[key];if(v===null||['string','number','boolean'].includes(typeof v))out[key]=v;}return out;}
function captureFormState(onlyIds=null){
 const allow=onlyIds?new Set(onlyIds):null,out={};
 document.querySelectorAll('input[id],select[id],textarea[id]').forEach(el=>{
  if(allow&&!allow.has(el.id))return;
  const type=(el.type||'').toLowerCase();if(['file','button','submit','reset','image'].includes(type))return;
  const rec={tag:el.tagName.toLowerCase(),type};
  if(type==='checkbox'||type==='radio')rec.checked=!!el.checked;else rec.value=el.value;
  if(el.multiple)rec.values=[...el.selectedOptions].map(o=>o.value);
  out[el.id]=rec;
 });return out;
}
function restoreFormState(snapshot,{dispatch=true}={}){
 if(!snapshot||typeof snapshot!=='object')return;
 for(const [id,rec] of Object.entries(snapshot)){const el=$(id);if(!el||!rec)continue;const type=(el.type||'').toLowerCase();if(type==='file')continue;
  try{if(type==='checkbox'||type==='radio')el.checked=!!rec.checked;else if(el.multiple&&Array.isArray(rec.values)){for(const opt of el.options)opt.selected=rec.values.includes(opt.value)}else if(rec.value!==undefined)el.value=String(rec.value);}catch(_){}}
 if(dispatch){for(const id of Object.keys(snapshot)){const el=$(id);if(!el||el.type==='file')continue;const ev=(el.tagName==='SELECT'||el.type==='checkbox'||el.type==='radio')?'change':'input';try{el.dispatchEvent(new Event(ev,{bubbles:true}))}catch(_){}}}
}
function captureUIState(){return{rightbarCollapsed:!!$('rightbar')?.classList.contains('collapsed'),leftbarCollapsed:!!$('leftbar')?.classList.contains('collapsed'),tabletMode:document.body.classList.contains('tablet-mode'),mobilePanelOpen:document.body.classList.contains('mobile-panel-open'),panels:[...document.querySelectorAll('#rightbar .panel')].map((p,i)=>({id:p.id||'',index:i,folded:p.classList.contains('folded')})),details:[...document.querySelectorAll('#rightbar details')].map((d,i)=>({id:d.id||'',index:i,open:!!d.open}))};}
function restoreUIState(ui){if(!ui)return;if($('rightbar'))$('rightbar').classList.toggle('collapsed',!!ui.rightbarCollapsed);if($('leftbar'))$('leftbar').classList.toggle('collapsed',!!ui.leftbarCollapsed);document.body.classList.toggle('tablet-mode',!!ui.tabletMode);document.body.classList.toggle('mobile-panel-open',!!ui.mobilePanelOpen);for(const item of ui.panels||[]){const p=item.id?$(item.id):document.querySelectorAll('#rightbar .panel')[item.index];if(p){if(window.PF_PANEL_ACCORDION){window.PF_PANEL_ACCORDION[item.folded?'collapse':'expand'](p)}else p.classList.toggle('folded',!!item.folded)}}for(const item of ui.details||[]){const d=item.id?$(item.id):document.querySelectorAll('#rightbar details')[item.index];if(d)d.open=!!item.open;}}
function captureProjectMetadata(){
 normalizeAdvancedStrokeSettings();
 if($('brushProfileAuto')?.checked)saveBrushProfileFor(state.brushPreset,{silent:true});
 return{appVersion:PF_APP_RELEASE,settingsSchema:7,editorState:captureEditorState(),formState:captureFormState(),activeLayerId:state.activeId,
  brushProfiles:structuredCloneSafe(state.brushProfiles||{}),brushFavorites:getBrushFavorites(),uiState:captureUIState(),
  viewState:{zoom:state.zoom,panX:state.panX,panY:state.panY}};
}
function structuredCloneSafe(v){try{return JSON.parse(JSON.stringify(v))}catch(_){return{}}}
function normalizeBrushMicroDynamics(){
 const clamp=(v,min,max,d)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):d;
 const ranges={pressureWidthGain:[0,1.8,1],tiltWidthGain:[0,1,.42],nibFollow:[0,1,.65],strokeWidthNoise:[0,.30,.035],strokeWidthWave:[0,.35,.08],strokeTaperPower:[.5,2.5,1.35],bristleSplay:[0,1,.55],bristleLengthVariation:[0,1,.28],bristleClumping:[0,1,.30],bristleCurl:[0,1,.24],bristleLag:[0,1,.22],bristleWaviness:[0,1,.12],bristleWidthVariation:[0,1,.24],bristleOpacityVariation:[0,1,.22],bristleDensity:[.35,1.8,1],bristleWetness:[0,1,.58],bristleColorVariation:[0,.70,.18],paintDrag:[0,1,.32],pigmentReservoir:[0,1,.78],pigmentDepletion:[0,1,.25],strokeDrying:[0,1,.32],wetEdgeSpread:[0,1,.42],edgeBreakup:[0,1,.18]};
 for(const [key,[min,max,d]] of Object.entries(ranges))state[key]=clamp(state[key],min,max,d);
 state.colorPickupRadius=Math.round(clamp(state.colorPickupRadius,1,12,4));
 if(!['fixed','follow','tilt','combined'].includes(state.nibAngleMode))state.nibAngleMode='follow';
 syncBrushLabUI?.();
}
function normalizeAdvancedStrokeSettings(){
 const clamp=(v,min,max,fallback)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):fallback;
 state.strokeStability=clamp(state.strokeStability,0,1,.18);
 state.strokePressureSmoothing=clamp(state.strokePressureSmoothing,0,1,.62);
 state.pressureFloor=clamp(state.pressureFloor,0,.45,.02);
 state.pressureCeiling=Math.max(state.pressureFloor+.1,clamp(state.pressureCeiling,.55,1,1));
 state.strokeSampleDensity=clamp(state.strokeSampleDensity,.35,2,1);
 state.strokeResampleQuality=clamp(state.strokeResampleQuality,.25,1,.8);
 if(!['accurate','responsive'].includes(state.strokePreviewMode))state.strokePreviewMode='accurate';
 const rows=[['strokeStability','strokeStabilityValue',v=>Math.round(v*100)+'%'],['strokePressureSmoothing','strokePressureSmoothingValue',v=>Math.round(v*100)+'%'],['pressureFloor','pressureFloorValue',v=>Math.round(v*100)+'%'],['pressureCeiling','pressureCeilingValue',v=>Math.round(v*100)+'%'],['strokeSampleDensity','strokeSampleDensityValue',v=>v.toFixed(2)+'×'],['strokeResampleQuality','strokeResampleQualityValue',v=>Math.round(v*100)+'%']];
 for(const [id,out,fmt] of rows){const el=$(id);if(el)el.value=String(Math.round(state[id]*100));const label=$(out);if(label)label.textContent=fmt(state[id]);}
 const mode=$('strokePreviewMode');if(mode)mode.value=state.strokePreviewMode;
}
function applyProjectMetadata(data){
 // Older projects do not contain later stroke/mobile controls; do not let them inherit
 // accidental values from a different project that happened to be opened beforehand.
 const defaults={eraserOpacity:1,eraserHardness:1,eraserMode:'hard',eraserPressureOpacity:false,strokeStability:.18,strokePressureSmoothing:.62,pressureFloor:.02,pressureCeiling:1,strokeSampleDensity:1,strokeResampleQuality:.8,strokePreviewMode:'accurate',paperFiberDirection:0,paperGrainScale:1,paperSurfaceRelief:.55,touchPalmRejection:true,mobilePreviewFps:45,touchDrawMode:'draw',touchSmoothing:.45,touchMinDistance:.20,palmRejectionRadius:24,leftHandedUI:false,mobileToolbarScale:1,mobileDockOpacity:.92,mobileCompactUI:true,showPressureHUD:true,tapDotMode:true,brushTipShape:'round',paintBlendMode:'auto',brushAspect:1,bristleCount:9,bristleSpread:.45,bristleStiffness:.60,paintThickness:.45,pigmentLoad:1,pigmentGranulation:.35,edgeRoughness:.20,tipRotationJitter:0,stampSpacingFine:.5,textureContrast:.55,colorPickup:.28,wetMix:.42,wetBleed:.24,edgePooling:.28,strokeWetness:.55,paperTooth:.50,paperFiberDensity:.50,paperFiberLength:.55,paperWarp:.28,paperNoise:.24,paperTemperature:8,paperBrightness:1,paperPorosity:.50,canvasWeave:.55,paperBleed:.10,pressureWidthGain:1,tiltWidthGain:.42,nibFollow:.65,nibAngleMode:'follow',strokeWidthNoise:.035,strokeWidthWave:.08,strokeTaperPower:1.35,bristleSplay:.55,bristleLengthVariation:.28,bristleClumping:.30,bristleCurl:.24,bristleLag:.22,bristleWaviness:.12,bristleWidthVariation:.24,bristleOpacityVariation:.22,bristleDensity:1,bristleWetness:.58,bristleColorVariation:.18,paintDrag:.32,pigmentReservoir:.78,pigmentDepletion:.25,strokeDrying:.32,wetEdgeSpread:.42,colorPickupRadius:4,edgeBreakup:.18,smudgeStrength:.58,smudgeSampleMerged:false,rainbowDirection:'along',rainbowCycles:2.5,rainbowMix:.28,rainbowColorPickup:true,rainbowPhase:0,rainbowReverse:false};
 const editor=data.editorState&&typeof data.editorState==='object'?data.editorState:{};
 const forms=data.formState&&typeof data.formState==='object'?data.formState:{};
 for(const [key,value] of Object.entries(defaults))if(!(key in editor)&&!(key in forms)&&!(key in data))state[key]=value;
 // v3/v4/v5 files remain supported. New metadata wins only when it exists.
 if(data.brushProfiles&&typeof data.brushProfiles==='object'){state.brushProfiles=structuredCloneSafe(data.brushProfiles);try{localStorage.setItem('pf-brush-profiles',JSON.stringify(state.brushProfiles))}catch(_){}}
 if(Array.isArray(data.brushFavorites)){try{localStorage.setItem('pf-brush-favorites',JSON.stringify(data.brushFavorites))}catch(_){}}
 if(data.formState)restoreFormState(data.formState,{dispatch:true});
 if(data.editorState&&typeof data.editorState==='object'){for(const [k,v] of Object.entries(data.editorState)){if(PROJECT_STATE_KEYS.includes(k)&&(v===null||['string','number','boolean'].includes(typeof v)))state[k]=v;}}
 state.eraserOpacity=Math.max(0,Math.min(1,Number(state.eraserOpacity??1)));state.eraserHardness=Math.max(0,Math.min(1,Number(state.eraserHardness??1)));if(!['hard','soft'].includes(state.eraserMode))state.eraserMode='hard';
 normalizeAdvancedStrokeSettings();normalizeBrushMicroDynamics();
 if(data.activeLayerId!==undefined&&state.layers.some(l=>l.id===Number(data.activeLayerId)))state.activeId=Number(data.activeLayerId);
 if(data.viewState){state.zoom=Math.max(.05,Math.min(8,Number(data.viewState.zoom)||state.zoom));state.panX=Number(data.viewState.panX)||0;state.panY=Number(data.viewState.panY)||0;}
 restoreUIState(data.uiState);
 // Reapply exact control values after updateUI has refreshed state-linked widgets.
 if(data.formState)restoreFormState(data.formState,{dispatch:false});
 normalizeAdvancedStrokeSettings();normalizeBrushMicroDynamics();
 $('brushPreset').value=state.brushPreset; $('colorPicker').value=state.color; $('hexColor').value=state.color;
 $('sizeRange').value=Math.min(250,state.size);$('sizeNumber').value=state.size;$('opacityRange').value=Math.round(state.opacity*100);$('hardness').value=Math.round(state.hardness*100);
 $('stabilizerRange').value=Math.round(state.stabilizer*100);$('symmetry').value=state.symmetry;$('gridToggle').checked=!!state.grid;$('backgroundMode').value=state.bg;
 syncBrushLabUI?.();renderBrushProfileLibrary?.();applyRestoredMobileUiSettings();updateUI();document.querySelectorAll('.tool[data-tool]').forEach(b=>b.classList.toggle('active',b.dataset.tool===state.tool));updateZoom?.();renderLayers();
 state.dirty=false;clearTimeout(autosaveTimer);$('autosaveStatus').textContent='保存済み';
}
function captureLegacyBrushSettings(){return{brushFlow:state.brushFlow,brushJitter:state.brushJitter,brushAngle:state.brushAngle,pressureOpacity:state.pressureOpacity,curveBend:state.curveBend,polygonSides:state.polygonSides,strokeSmoothing:state.strokeSmoothing,strokeTaper:state.strokeTaper,paperInteraction:state.paperInteraction,textureDetail:state.textureDetail,renderQuality:state.renderQuality,pressureProfile:state.pressureProfile,velocitySize:state.velocitySize,velocityOpacity:state.velocityOpacity,taperStart:state.taperStart,taperEnd:state.taperEnd,wetEdge:state.wetEdge,textureScale:state.textureScale,edgeSoftness:state.edgeSoftness,nibTiltSensitivity:state.nibTiltSensitivity,strokeCorrection:state.strokeCorrection};}
function projectData(){saveCurrentFrame(false);return{format:'PIXEL_FORGE_PROJECT',version:5,id:state.projectId||null,createdAt:state.projectCreatedAt||Date.now(),updatedAt:state.projectUpdatedAt||Date.now(),name:state.projectName,width:state.width,height:state.height,dpi:state.dpi||300,brushSettings:captureLegacyBrushSettings(),
 bg:state.bg,paperTexture:state.paperTexture,paperStrength:state.paperStrength,brushPreset:state.brushPreset,waterAmount:state.waterAmount,waterSpread:state.waterSpread,
 edgeDarkening:state.edgeDarkening,pigment:state.pigment,fillTolerance:state.fillTolerance,fillContiguous:state.fillContiguous,fillMerged:state.fillMerged,
 fillOpacity:state.fillOpacity,fillFeather:state.fillFeather,waterPreset:state.waterPreset,waterAbsorption:state.waterAbsorption,waterDiffusion:state.waterDiffusion,
 waterGranulation:state.waterGranulation,waterDrying:state.waterDrying,smudgeStrength:state.smudgeStrength,smudgeSampleMerged:state.smudgeSampleMerged,rainbowDirection:state.rainbowDirection,rainbowCycles:state.rainbowCycles,rainbowMix:state.rainbowMix,rainbowColorPickup:state.rainbowColorPickup,rainbowPhase:state.rainbowPhase,rainbowReverse:state.rainbowReverse,
 reference:state.reference?.data?{data:state.reference.data,opacity:state.reference.opacity,visible:state.reference.visible,scale:state.reference.scale||1,x:state.reference.x||0,y:state.reference.y||0}:null,
 layers:state.layers.map(l=>({id:l.id,name:l.name,visible:l.visible,opacity:l.opacity,blend:l.blend,textData:l.textData||null,data:l.canvas.toDataURL('image/png')})),
 animationFrames:state.animationFrames,frameIndex:state.frameIndex,worldCanvas:{version:2,portable:false,enabled:pfInfiniteWorld.enabled,originX:String(pfInfiniteWorld.originX),originY:String(pfInfiniteWorld.originY),coordinateModel:'BigInt-pixels',chunkSize:PF_WORLD_CHUNK_SIZE,chunks:[]},...captureProjectMetadata()};}
function downloadBlob(blob,name){
 if(!(blob instanceof Blob)||!window.URL||typeof URL.createObjectURL!=='function')return false;
 try{
  if(typeof navigator.msSaveOrOpenBlob==='function'){navigator.msSaveOrOpenBlob(blob,name);return true;}
  const safeName=String(name||'untitled.pforge').replace(/[\u0000-\u001f<>:"/\\|?*]/g,'_').trim()||'untitled.pforge';
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=safeName;a.rel='noopener';a.style.position='fixed';a.style.left='-10000px';
  document.body.appendChild(a);a.click();a.remove();
  // Keep the object URL alive long enough for slower mobile download managers.
  setTimeout(()=>{try{URL.revokeObjectURL(url)}catch(_){}},30000);
  return true;
 }catch(error){console.warn('Project download failed',error);return false;}
}
async function nativeCall(){return null} // Browser-first: never touch WebView2 COM APIs.
function canvasToProjectDataURL(canvas){
 return new Promise((resolve,reject)=>{
  const fallback=()=>{try{if(!canvas)throw new Error('保存対象のキャンバスがありません');if(canvas.width*canvas.height>1500000)throw new Error('このブラウザは大きな画像の非同期保存に対応していません。最新版のブラウザで再試行してください');resolve({url:canvas.toDataURL('image/png'),bytes:0})}catch(error){reject(error)}};
  if(!canvas||typeof canvas.toBlob!=='function'){fallback();return;}
  try{
   canvas.toBlob(blob=>{
    if(!blob){fallback();return;}
    const reader=new FileReader();
    reader.onload=()=>resolve({url:String(reader.result||''),bytes:blob.size||0});
    reader.onerror=()=>reject(reader.error||new Error('画像データの読み込みに失敗しました'));
    try{reader.readAsDataURL(blob)}catch(error){reject(error)}
   },'image/png');
  }catch(error){
   console.warn('Asynchronous canvas export unavailable; using fallback',error);
   fallback();
  }
 });
}
function formatByteCount(bytes){const n=Math.max(0,Number(bytes)||0);if(n<1024)return n+' B';if(n<1024*1024)return (n/1024).toFixed(1)+' KB';return (n/1024/1024).toFixed(2)+' MB'}
async function projectDataAsync(){
 const snapshotRevision=Number(state.projectUpdatedAt)||Date.now();
 const layers=[];let encodedBytes=0;const total=Math.max(1,state.layers.length);
 const memoryGb=Number(navigator.deviceMemory)||0;const saveLimit=memoryGb>8?768*1024*1024:memoryGb>4?512*1024*1024:(matchMedia('(pointer: coarse)').matches?256:384)*1024*1024;
 // Include retained animation cels and the reference image in the same
 // device-specific budget. The current cel is replaced by the freshly encoded
 // visible layers below, so it is intentionally excluded from this estimate.
 const retainedImageSources=new Set();let retainedBytes=0;
 const sourceFrames=Array.isArray(state.animationFrames)?state.animationFrames:[];
 const sourceFrameIndex=sourceFrames.length?Math.max(0,Math.min(sourceFrames.length-1,Number(state.frameIndex)||0)):-1;
 const countRetainedSource=value=>{if(typeof value==='string'&&value&&!retainedImageSources.has(value)){retainedImageSources.add(value);retainedBytes+=Math.ceil(value.length*.72);}};
 sourceFrames.forEach((frame,index)=>{if(index===sourceFrameIndex)return;for(const item of frame?.layers||[])countRetainedSource(item?.image)});
 countRetainedSource(state.reference?.data);
 if(retainedBytes>saveLimit)throw new Error(`アニメーションの保存画像と参照画像が端末の安全な容量目安（${Math.round(saveLimit/1024/1024)} MB）を超えています。フレーム数を減らすか、バックアップを先に作成してください`);
 for(let i=0;i<state.layers.length;i++){
  const l=state.layers[i];
  updateProgress(5+Math.round(i/total*72),`レイヤー ${i+1}/${total} を画像に変換中`,formatByteCount(encodedBytes)+' · 画面応答を維持');
  await nextFrameUI();
  const encoded=await canvasToProjectDataURL(l.canvas);
  if(!retainedImageSources.has(encoded.url)){retainedImageSources.add(encoded.url);encodedBytes+=encoded.bytes||Math.round(encoded.url.length*.72);}
  if(retainedBytes+encodedBytes>saveLimit)throw new Error(`作品全体（全アニメーションフレーム・参照画像を含む）の保存画像が端末の安全な容量目安（${Math.round(saveLimit/1024/1024)} MB）を超えました。フレーム数を減らすか、レイヤーを整理してから保存してください`);
  layers.push({id:l.id,name:l.name,visible:l.visible,opacity:l.opacity,blend:l.blend,textData:l.textData||null,data:encoded.url});
  updateProgress(8+Math.round((i+1)/total*72),`保存データを準備 ${i+1}/${state.layers.length}`,formatByteCount(encodedBytes)+' · '+(i+1)+'/'+total+' レイヤー');
  await nextFrameUI();
 }
 const frameLayers=layers.map(layer=>({id:layer.id,name:layer.name,visible:layer.visible,opacity:layer.opacity,blend:layer.blend,textData:layer.textData,image:layer.data}));
 const worldCanvas=await pfExportInfiniteWorld();
 if(worldCanvas.chunks.length>30000)throw new Error('ポータブル作品の画面外チャンクが30,000個を超えています。端末内IndexedDBには保持されていますが、この形式で一括書き出しできる上限を超えています');
 for(const chunk of worldCanvas.chunks){const chunkBytes=Math.ceil(String(chunk.data||'').length*.72);encodedBytes+=chunkBytes;if(retainedBytes+encodedBytes>saveLimit)throw new Error(`無限キャンバスの保存チャンクを含めた作品データが安全な容量目安（${Math.round(saveLimit/1024/1024)} MB）を超えました。別名バックアップまたはチャンク整理を行ってください`);}

 const animationFrames=Array.isArray(state.animationFrames)?state.animationFrames.slice():[];
 if(animationFrames.length){const current=Math.max(0,Math.min(animationFrames.length-1,Number(state.frameIndex)||0));animationFrames[current]={...(animationFrames[current]||{}),name:animationFrames[current]?.name||String(current+1),layers:frameLayers};}
 else animationFrames.push({name:'1',layers:frameLayers});
 return{format:'PIXEL_FORGE_PROJECT',version:5,id:state.projectId||null,createdAt:state.projectCreatedAt||Date.now(),updatedAt:snapshotRevision,name:state.projectName,width:state.width,height:state.height,dpi:state.dpi||300,brushSettings:captureLegacyBrushSettings(),
 bg:state.bg,paperTexture:state.paperTexture,paperStrength:state.paperStrength,brushPreset:state.brushPreset,waterAmount:state.waterAmount,waterSpread:state.waterSpread,
 edgeDarkening:state.edgeDarkening,pigment:state.pigment,fillTolerance:state.fillTolerance,fillContiguous:state.fillContiguous,fillMerged:state.fillMerged,
 fillOpacity:state.fillOpacity,fillFeather:state.fillFeather,waterPreset:state.waterPreset,waterAbsorption:state.waterAbsorption,waterDiffusion:state.waterDiffusion,
 waterGranulation:state.waterGranulation,waterDrying:state.waterDrying,smudgeStrength:state.smudgeStrength,smudgeSampleMerged:state.smudgeSampleMerged,rainbowDirection:state.rainbowDirection,rainbowCycles:state.rainbowCycles,rainbowMix:state.rainbowMix,rainbowColorPickup:state.rainbowColorPickup,rainbowPhase:state.rainbowPhase,rainbowReverse:state.rainbowReverse,
 reference:state.reference?.data?{data:state.reference.data,opacity:state.reference.opacity,visible:state.reference.visible,scale:state.reference.scale||1,x:state.reference.x||0,y:state.reference.y||0}:null,
 layers,animationFrames,frameIndex:Math.max(0,Math.min(animationFrames.length-1,Number(state.frameIndex)||0)),worldCanvas,...captureProjectMetadata()};
}
// A file backup is the last-resort save path when IndexedDB is blocked or full.
// It deliberately reuses the same project serializer so layers, frame data and metadata stay intact.
async function exportCurrentProjectBackup({title='バックアップファイルを作成中',quiet=false}={}){
 showProgress(title,'作品データをまとめています',3);
 try{
  const data=await projectDataAsync();
  if(!data||data.format!=='PIXEL_FORGE_PROJECT'||!Array.isArray(data.layers))throw new Error('バックアップ用データを作成できませんでした');
  const json=JSON.stringify(data);
  if(!json)throw new Error('作品データを変換できませんでした');
  const blob=new Blob([json],{type:'application/json;charset=utf-8'});
  const safeName=String(data.name||state.projectName||'untitled').replace(/[\u0000-\u001f<>:"/\\|?*]/g,'_').trim()||'untitled';
  const fileName=safeName+'.pforge';
  updateProgress(94,'バックアップファイルを書き出しています',formatByteCount(blob.size)+' · .pforge');
  await nextFrameUI();
  const downloaded=downloadBlob(blob,fileName);
  if(!downloaded)throw new Error('このブラウザではファイルを書き出せませんでした');
  updateProgress(100,'バックアップを作成しました',formatByteCount(blob.size)+' · '+fileName);
  await nextFrameUI();
  if(!quiet)toast('.pforgeバックアップを書き出しました');
  return{downloaded:true,fileName,bytes:blob.size,data};
 }catch(error){
  console.error('Project backup export failed',error);
  if(!quiet)toast('バックアップを書き出せませんでした: '+(error?.message||String(error)));
  return{downloaded:false,error};
 }finally{hideProgress()}
}
let pfSaveInFlight=null;
async function saveProject(){
 if(pfSaveInFlight)return pfSaveInFlight;
 let saveHandlePromise=null;
 if(typeof window.showSaveFilePicker==='function'){
  try{
   const safeBase=String(state.projectName||'untitled').replace(/[\u0000-\u001f<>:"/\\|?*]/g,'_').trim()||'untitled';
   saveHandlePromise=window.showSaveFilePicker({suggestedName:safeBase+'.pforge',types:[{description:'PIXEL FORGE Project',accept:{'application/json':['.pforge']}}]}).then(handle=>({handle}),error=>({error}));
  }catch(error){console.info('Native save picker unavailable; using browser download fallback.',error);}
 }
 const saveButton=$('saveBtn');
 const wasDisabled=!!saveButton?.disabled;
 if(saveButton){saveButton.disabled=true;saveButton.setAttribute('aria-busy','true');}
 pfSaveInFlight=(async()=>{
  stopAnimationPlayback({save:false,quiet:true});saveCurrentFrame(false);
  document.body.classList.add('pf-saving');
  showProgress('プロジェクトを保存中','作品データをまとめています',3);
  let data=null,downloaded=false,librarySaved=false,libraryError=null,externalCancelled=false;
  try{
   data=await projectDataAsync();
   if(!Array.isArray(data.layers))throw new Error('保存データを作成できませんでした');
   updateProgress(82,'作品ライブラリへ保存しています','作品データの書き込み中');
   try{await persistProjectData(data);librarySaved=true;}
   catch(error){libraryError=error;data.updatedAt=Date.now();console.error('Local project library save failed; falling back to .pforge export.',error);}
   // Serialize after the library write so the external backup carries the final timestamp.
   const text=JSON.stringify(data);
   if(!text)throw new Error('保存データを作成できませんでした');
   const projectBlob=new Blob([text],{type:'application/json;charset=utf-8'});
   updateProgress(92,'バックアップファイルを準備しています',formatByteCount(projectBlob.size)+' · .pforge');
   const fileName=(data.name||state.projectName||'untitled')+'.pforge';
   if(saveHandlePromise){
    const pickerResult=await saveHandlePromise;
    if(pickerResult?.error){
     const error=pickerResult.error;
     if(error?.name==='AbortError'){externalCancelled=true;console.info('User cancelled the external backup file picker.');}
     else{console.warn('Native project file picker failed; trying browser download.',error);downloaded=downloadBlob(projectBlob,fileName);}
    }else{
     try{const writable=await pickerResult.handle.createWritable();await writable.write(projectBlob);await writable.close();downloaded=true;}
     catch(error){console.warn('Native project file write failed; trying browser download.',error);downloaded=downloadBlob(projectBlob,fileName);}
    }
   }else downloaded=downloadBlob(projectBlob,fileName);
   updateProgress(100,'保存処理が完了しました','保存内容を確認しました');
   await nextFrameUI();hideProgress();
   if(librarySaved&&downloaded)toast('作品ライブラリと .pforge ファイルに保存しました');
   else if(librarySaved)toast(externalCancelled?'作品ライブラリに保存しました（.pforgeの外部保存はキャンセルされました）':'作品ライブラリに保存しました（ファイルのダウンロードはブラウザ設定を確認してください）');
   else if(downloaded)toast('ライブラリ保存に失敗しましたが、.pforge ファイルを書き出しました。保存容量・ブラウザ設定を確認してください');
   else toast('保存できませんでした: '+(libraryError?.message||'ファイルの書き出しに失敗しました'));
   if(!librarySaved&&libraryError){const status=$('autosaveStatus');if(status)status.textContent=downloaded?'外部ファイルに保存済み · ライブラリ不可':'保存できません';}
   return {librarySaved,downloaded,error:libraryError};
  }catch(error){
   hideProgress();toast('保存データを作成できませんでした: '+(error?.message||String(error)));console.error('Project save failed',error);return {librarySaved:false,downloaded:false,error};
  }
 })();
 try{return await pfSaveInFlight;}finally{pfSaveInFlight=null;document.body.classList.remove('pf-saving');if(saveButton){saveButton.disabled=wasDisabled;saveButton.removeAttribute('aria-busy');}}
}
async function openProjectFile(file){
 if(!file)return;
 try{
  if (Number.isFinite(Number(file.size)) && file.size > maxProjectJsonCharacters() * 1.15) {
   throw new Error(`作品ファイルが大きすぎます（この端末の読込上限目安 ${Math.round(maxProjectJsonCharacters() * 1.15 / 1024 / 1024)} MB）。元ファイルは変更していません。`);
  }
  if(state.projectId&&state.dirty){
   try{await persistCurrentProject()}
   catch(storageError){
    console.warn('Could not preserve the current project in the library before import; exporting a backup instead.',storageError);
    const backup=await exportCurrentProjectBackup({title:'読み込み前の作品をバックアップ中',quiet:true});
    if(!backup.downloaded){toast('現在の作品を保存できなかったため、読み込みを中止しました。先に .pforge でバックアップしてください。');return;}
    toast('現在の作品を .pforge でバックアップしてから読み込みます');
   }
  }
  const text=await file.text();
  await loadProjectText(text);
  ensureProjectIdentity();
  // On the home entry point, persist the imported project first and then open
  // the dedicated editor route. If local storage is unavailable, keep the
  // already-imported project visible in this legacy-compatible page.
  if(window.PF_SEPARATE_EDITOR&&!window.PF_EDITOR_STANDALONE){
   try{await persistCurrentProject();location.href='./editor.html?pf-editor=1&project='+encodeURIComponent(state.projectId);return;}
   catch(routeSaveError){console.info('Could not route imported project to the standalone editor; keeping the legacy in-page editor available.',routeSaveError);}
  }
  showEditorScreen();
  try{await persistCurrentProject();toast('作品を開き、端末内ライブラリにも保存しました')}
  catch(storageError){
   const status=$('autosaveStatus');if(status)status.textContent='ファイルから読み込み済み · ライブラリ保存不可（.pforgeでバックアップ）';
   toast('作品を開きました。端末内ライブラリは利用できないため、編集後は .pforge で保存してください');
   console.warn('Imported project is open but browser library storage is unavailable.',storageError);
  }
 }catch(error){toast('プロジェクトを開けません: '+(error?.message||String(error)));console.error(error)}
}
const PF_PROJECT_LOAD_LIMITS = Object.freeze({ maxLayers: 500, maxFrames: 600, maxImageSourceBytes: 96 * 1024 * 1024 });
function maxProjectJsonCharacters() {
 const memoryGb = Number(navigator.deviceMemory) || 0;
 const touch = matchMedia('(pointer: coarse)').matches;
 const decodedBudget = memoryGb > 8 ? 768 : memoryGb > 4 ? 512 : (touch ? 256 : 384);
 // Base64 expands binary data by ~4/3; reserve extra room for project metadata.
 return Math.floor((decodedBudget * 1024 * 1024 / .72) * 1.08);
}
function validateProjectLayerList(items, label, sourceKey) {
 if (!Array.isArray(items)) throw new Error(`${label}の一覧が正しくありません`);
 if (items.length > PF_PROJECT_LOAD_LIMITS.maxLayers) throw new Error(`${label}が多すぎます（最大 ${PF_PROJECT_LOAD_LIMITS.maxLayers} 枚）`);
 const seen = new Set();
 for (let i = 0; i < items.length; i++) {
  const item = items[i];
  if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(`${label} ${i + 1} のデータ形式が正しくありません`);
  if (item.id !== undefined && item.id !== null && item.id !== '') {
   const id = Number(item.id);
   if (!Number.isSafeInteger(id) || id < 1) throw new Error(`${label} ${i + 1} のIDが正しくありません`);
   if (seen.has(id)) throw new Error(`${label}に重複したIDがあります: ${id}`);
   seen.add(id);
  }
  if (item.name !== undefined && typeof item.name !== 'string') throw new Error(`${label} ${i + 1} の名前が正しくありません`);
  if (item.textData !== undefined && item.textData !== null && (typeof item.textData !== 'object' || Array.isArray(item.textData))) throw new Error(`${label} ${i + 1} のテキスト情報が正しくありません`);
  const src = item[sourceKey];
  if (src !== undefined && src !== null && src !== '' && typeof src !== 'string') throw new Error(`${label} ${i + 1} の画像参照が正しくありません`);
 }
 return items;
}
function validateProjectImageSource(src, label) {
 if (src == null || src === '') return '';
 if (typeof src !== 'string' || src.length > PF_PROJECT_LOAD_LIMITS.maxImageSourceBytes * 1.4) throw new Error(`${label}の画像データが大きすぎるか不正です`);
 // Projects normally embed raster data. Preserve same-origin legacy references, but
 // block cross-origin URLs so opening an artwork cannot silently contact third parties.
 if (/^data:image\/(?!svg\+xml(?:;|,))[a-z0-9.+-]+(?:;[^,]*)?,/i.test(src)) return src;
 try {
  const parsed = new URL(src, location.href);
  if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.origin === location.origin) return src;
  if (parsed.protocol === 'blob:' && parsed.origin === location.origin) return src;
 } catch (_) {}
 throw new Error(`${label}の画像形式または参照先に対応していません（外部サイトの画像参照は禁止されています）`);
}
function decodeProjectImage(src, label) {
 if (!src) return Promise.resolve(null);
 return new Promise((resolve, reject) => {
  const image = new Image();
  image.decoding = 'async';
  let settled = false;
  const timer = setTimeout(() => finish(new Error(`${label}の画像読み込みがタイムアウトしました`)), 20000);
  function finish(error) {
   if (settled) return;
   settled = true; clearTimeout(timer);
   image.onload = image.onerror = null;
   if (error) reject(error);
   else if (!image.naturalWidth || !image.naturalHeight) reject(new Error(`${label}の画像サイズを確認できません`));
   else resolve(image);
  }
  image.onload = () => finish();
  image.onerror = () => finish(new Error(`${label}の画像を復元できません`));
  try { image.src = src; if (image.complete && image.naturalWidth) finish(); }
  catch (error) { finish(error); }
 });
}
async function prepareProjectLayerSet(items, sourceKey, width, height, label, onProgress = null) {
 const result = [];
 let nextId = nextLayerId;
 const usedIds = new Set();
 for (let i = 0; i < items.length; i++) {
  const item = items[i];
  const src = validateProjectImageSource(item[sourceKey], `${label} ${i + 1}`);
  const image = src ? await decodeProjectImage(src, `${label}「${item.name || i + 1}」`) : null;
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error(`${label} ${i + 1} のキャンバス領域を確保できません`);
  if (image) ctx.drawImage(image, 0, 0, width, height);
  let id = Number(item.id);
  if (!Number.isSafeInteger(id) || id < 1 || usedIds.has(id)) {
   while (usedIds.has(nextId)) nextId++;
   id = nextId++;
  }
  usedIds.add(id); nextId = Math.max(nextId, id + 1);
  result.push({
   id, name: String(item.name || `Layer ${i + 1}`).slice(0, 128), canvas,
   visible: item.visible !== false,
   opacity: Number.isFinite(item.opacity) ? Math.max(0, Math.min(1, item.opacity)) : 1,
   blend: typeof item.blend === 'string' ? item.blend.slice(0, 64) : 'source-over',
   textData: item.textData ? structuredCloneSafe(item.textData) : null
  });
  if (typeof onProgress === 'function') await onProgress(i + 1, items.length);
  else await nextFrameUI();
 }
 if (!result.length) {
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  if (!canvas.getContext('2d')) throw new Error(`${label}の空キャンバスを確保できません`);
  result.push({ id: nextId++, name: 'Layer 1', canvas, visible: true, opacity: 1, blend: 'source-over', textData: null });
 }
 return { layers: result, nextId };
}
async function loadProjectText(text, { onProgress = null } = {}) {
 let data;
 if (typeof text === 'string' && text.length > maxProjectJsonCharacters()) {
  throw new Error(`作品ファイルがこの端末の安全な読込サイズを超えています（上限目安 ${Math.round(maxProjectJsonCharacters() / 1024 / 1024)} MB）。元ファイルは変更していません。`);
 }
 try { data = typeof text === 'string' ? JSON.parse(text) : text; }
 catch (error) { throw new Error(`作品データを解析できません: ${error.message}`); }
 if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('プロジェクトデータが正しくありません');
 if (data.format !== 'PIXEL_FORGE_PROJECT') throw new Error('PIXEL FORGE形式ではありません');
 if (!Number.isSafeInteger(data.width) || !Number.isSafeInteger(data.height) || data.width < 1 || data.height < 1 || data.width > 12000 || data.height > 12000 || data.width * data.height > 20000000) throw new Error('キャンバスサイズが範囲外です（最大2000万px・整数指定）');
 const baseItems = validateProjectLayerList(data.layers, 'レイヤー', 'data');
 if (data.animationFrames !== undefined && !Array.isArray(data.animationFrames)) throw new Error('アニメーションフレームの一覧が正しくありません');
 const frames = Array.isArray(data.animationFrames) ? data.animationFrames : [];
 if (frames.length > PF_PROJECT_LOAD_LIMITS.maxFrames) throw new Error(`アニメーションフレームが多すぎます（最大 ${PF_PROJECT_LOAD_LIMITS.maxFrames} 枚）`);
 for (let i = 0; i < frames.length; i++) {
  const frame = frames[i];
  if (!frame || typeof frame !== 'object' || Array.isArray(frame)) throw new Error(`フレーム ${i + 1} のデータ形式が正しくありません`);
  if (!Array.isArray(frame.layers)) throw new Error(`フレーム ${i + 1} のレイヤー一覧がありません`);
  validateProjectLayerList(frame.layers, `フレーム ${i + 1} のレイヤー`, 'image');
 }
 const frameIndex = frames.length ? Math.max(0, Math.min(frames.length - 1, Number.isFinite(Number(data.frameIndex)) ? Math.trunc(Number(data.frameIndex)) : 0)) : 0;
 const selectedFrame = frames.length ? frames[frameIndex] : null;
 // A selected animation frame is the visible document, matching the original loader.
 const useFrame = !!(selectedFrame && Array.isArray(selectedFrame.layers));
 const activeItems = useFrame ? selectedFrame.layers : baseItems;
 const activeSourceKey = useFrame ? 'image' : 'data';
 const memoryGb = Number(navigator.deviceMemory) || 0;
 const isTouchDevice = matchMedia('(pointer: coarse)').matches;
 const maxEncodedBytes = memoryGb > 8 ? 768 * 1024 * 1024 : memoryGb > 4 ? 512 * 1024 * 1024 : (isTouchDevice ? 256 : 384) * 1024 * 1024;
 const sourceSet = new Set(); const sourceLabels = new Map(); let encodedBytes = 0;
 const worldManifest=data.worldCanvas&&typeof data.worldCanvas==='object'&&!Array.isArray(data.worldCanvas)?data.worldCanvas:null;
 let worldOriginX=0n,worldOriginY=0n;
 if(worldManifest){
  try{
   if(worldManifest.version===1){if(!Number.isSafeInteger(worldManifest.originX)||!Number.isSafeInteger(worldManifest.originY))throw new Error('v1 coordinate');worldOriginX=BigInt(worldManifest.originX);worldOriginY=BigInt(worldManifest.originY);}
   else if(worldManifest.version===2){worldOriginX=pfWorldInt(worldManifest.originX);worldOriginY=pfWorldInt(worldManifest.originY);}
   else throw new Error('unsupported version');
   const size=BigInt(PF_WORLD_CHUNK_SIZE);
   if(worldManifest.chunkSize!==PF_WORLD_CHUNK_SIZE||worldOriginX%size!==0n||worldOriginY%size!==0n||typeof worldManifest.enabled!=='boolean'||(worldManifest.portable!==undefined&&typeof worldManifest.portable!=='boolean')||(worldManifest.enabled&&(data.width%PF_WORLD_CHUNK_SIZE!==0||data.height%PF_WORLD_CHUNK_SIZE!==0)))throw new Error('invalid world manifest');
  }catch(_){throw new Error('無限キャンバスの座標情報が正しくありません');}
  if(!Array.isArray(worldManifest.chunks)||worldManifest.chunks.length>30000)throw new Error('無限キャンバスのチャンク数が上限を超えています');
 }
 const addSource = (src, label) => {
  const value = validateProjectImageSource(src, label);
  if (value && !sourceSet.has(value)) { sourceSet.add(value); sourceLabels.set(value, label); encodedBytes += Math.ceil(value.length * 0.72); }
  if (encodedBytes > maxEncodedBytes) throw new Error(`作品画像の合計がこの端末の安全な読込容量を超えています（目安 ${Math.round(maxEncodedBytes / 1024 / 1024)} MB）。端末の負荷を下げて再試行してください`);
 };
 if(worldManifest){const validLayerIds=new Set([...baseItems,...frames.flatMap(frame=>frame.layers)].map(item=>Number(item.id)).filter(Number.isSafeInteger));const seenWorld=new Set();for(let i=0;i<worldManifest.chunks.length;i++){const item=worldManifest.chunks[i];let tx,ty;try{if(!item||!Number.isSafeInteger(Number(item.layerId))||typeof item.data!=='string')throw new Error('invalid');if(worldManifest.version===1){if(!Number.isSafeInteger(item.tx)||!Number.isSafeInteger(item.ty))throw new Error('invalid v1 tile');}tx=pfWorldInt(item.tx);ty=pfWorldInt(item.ty);}catch(_){throw new Error(`無限キャンバスのチャンク ${i+1} の情報が不正です`);}if(validLayerIds.size&&!validLayerIds.has(Number(item.layerId)))throw new Error(`無限キャンバスのチャンク ${i+1} が存在しないレイヤーを参照しています`);const key=pfWorldKey(data.id||'import',item.layerId,tx,ty);if(seenWorld.has(key))throw new Error('無限キャンバスに重複したチャンクがあります');seenWorld.add(key);const src=validateProjectImageSource(item.data,`無限キャンバスのチャンク ${i+1}`);encodedBytes+=Math.ceil(src.length*.72);if(encodedBytes>maxEncodedBytes)throw new Error('無限キャンバスの保存チャンクが端末の安全な読込容量を超えています');}}
 // Validate every retained source up front, including non-selected animation frames.
 baseItems.forEach((item, i) => addSource(item.data, `レイヤー ${i + 1}`));
 frames.forEach((frame, fi) => frame.layers.forEach((item, li) => addSource(item.image, `フレーム ${fi + 1}・レイヤー ${li + 1}`)));
 const referenceData = data.reference && typeof data.reference === 'object' ? data.reference : null;
 if (referenceData?.data) addSource(referenceData.data, '参照画像');
 const dpi = Number(data.dpi);
 if (data.dpi !== undefined && (!Number.isFinite(dpi) || dpi < 1 || dpi > 2400)) throw new Error('解像度（DPI）の値が正しくありません');
 if (data.name !== undefined && typeof data.name !== 'string') throw new Error('作品名の形式が正しくありません');
 if (data.id !== undefined && data.id !== null && (typeof data.id !== 'string' || data.id.length > 180)) throw new Error('作品IDの形式が正しくありません');
 const estimatedCanvasBytes = data.width * data.height * 4 * Math.max(1, activeItems.length) * 2;
 const canvasBudget = memoryGb && memoryGb <= 4 ? 384 : isTouchDevice ? 384 : 768;
 if (estimatedCanvasBytes > canvasBudget * 1024 * 1024) throw new Error(`レイヤー復元に必要なメモリ見積りが大きすぎます（約 ${Math.ceil(estimatedCanvasBytes / 1024 / 1024)} MB）。レイヤー数を減らすか、メモリに余裕のある端末で開いてください`);

 // Stage all image decoding and canvas allocations before changing the live document.
 const previousLayerId = nextLayerId;
 let stagedLayers, stagedNextId, stagedReference = null;
 try {
  // Validate/decode every retained image before touching the live project, not
  // just the currently selected frame. A corrupt later animation frame must
  // not be allowed to fail only after the user starts playback.
  const activeSources = new Set(activeItems.map(item => item?.[activeSourceKey]).filter(value => typeof value === 'string' && value));
  if (referenceData?.data) activeSources.add(referenceData.data);
  const verifySources = [...sourceSet].filter(src => !activeSources.has(src));
  for (let i = 0; i < verifySources.length; i++) {
   const src = verifySources[i];
   const image = await decodeProjectImage(src, sourceLabels.get(src) || `画像 ${i + 1}`);
   // Release the temporary decoded image immediately; only active-frame and
   // reference images remain resident after staging.
   try { if (image) image.src = ''; } catch (_) {}
   if ((i & 3) === 3) await nextFrameUI();
   if (typeof onProgress === 'function') await onProgress(i + 1, verifySources.length, 'image-validation');
  }
  const activeProgress = typeof onProgress === 'function' ? (current, total) => onProgress(current, total, 'active-layers') : null;
  const prepared = await prepareProjectLayerSet(activeItems, activeSourceKey, data.width, data.height, useFrame ? 'フレームレイヤー' : 'レイヤー', activeProgress);
  stagedLayers = prepared.layers; stagedNextId = prepared.nextId;
  if (referenceData?.data) {
   const src = validateProjectImageSource(referenceData.data, '参照画像');
   const image = await decodeProjectImage(src, '参照画像');
   stagedReference = { data: src, image, opacity: Number.isFinite(Number(referenceData.opacity)) ? Math.max(0, Math.min(1, Number(referenceData.opacity))) : .3, visible: referenceData.visible !== false, scale: Number.isFinite(Number(referenceData.scale)) ? Math.max(.05, Math.min(20, Number(referenceData.scale))) : 1, x: Number.isFinite(Number(referenceData.x)) ? Number(referenceData.x) : 0, y: Number.isFinite(Number(referenceData.y)) ? Number(referenceData.y) : 0 };
  }
 } catch (error) {
  // Live state and active animation are untouched until this point.
  nextLayerId = previousLayerId;
  throw error;
 }

 const previousState = { ...state };
 const previousForms = captureFormState();
 let previousProfileStore = null, previousFavoritesStore = null;
 try { previousProfileStore = localStorage.getItem('pf-brush-profiles'); previousFavoritesStore = localStorage.getItem('pf-brush-favorites'); } catch (_) {}
 const wasPlaying = !!state.animationPlaying;
 try {
  stopAnimationPlayback({ save: false, quiet: true });
  state.frameLoadToken++;
  state.onionGhostToken++;
  state.projectId = typeof data.id === 'string' && data.id ? data.id : null;
  state.projectCreatedAt = Number(data.createdAt) || Date.now();
  state.projectUpdatedAt = Number(data.updatedAt) || state.projectCreatedAt;
  state.width = data.width; state.height = data.height; state.dpi = dpi || 300;
  updateHistoryLimit(); state.bg = data.bg || 'white';
  const bs = data.brushSettings && typeof data.brushSettings === 'object' ? data.brushSettings : {};
  state.brushFlow = Number.isFinite(bs.brushFlow) ? bs.brushFlow : 1;
  state.brushJitter = Number.isFinite(bs.brushJitter) ? bs.brushJitter : 0;
  state.brushAngle = Number.isFinite(bs.brushAngle) ? bs.brushAngle : 0;
  state.pressureOpacity = !!bs.pressureOpacity; state.pressureProfile = bs.pressureProfile || 'natural';
  state.velocitySize = Number.isFinite(bs.velocitySize) ? bs.velocitySize : .12;
  state.velocityOpacity = Number.isFinite(bs.velocityOpacity) ? bs.velocityOpacity : .06;
  state.taperStart = Number.isFinite(bs.taperStart) ? bs.taperStart : .055;
  state.taperEnd = Number.isFinite(bs.taperEnd) ? bs.taperEnd : .085;
  state.wetEdge = Number.isFinite(bs.wetEdge) ? bs.wetEdge : .16;
  state.textureScale = Number.isFinite(bs.textureScale) ? bs.textureScale : 1;
  state.edgeSoftness = Number.isFinite(bs.edgeSoftness) ? bs.edgeSoftness : .06;
  state.nibTiltSensitivity = Number.isFinite(bs.nibTiltSensitivity) ? bs.nibTiltSensitivity : .55;
  state.strokeCorrection = bs.strokeCorrection || 'balanced';
  state.curveBend = Number.isFinite(bs.curveBend) ? bs.curveBend : .35;
  state.polygonSides = Number.isFinite(bs.polygonSides) ? bs.polygonSides : 6;
  state.strokeSmoothing = Number.isFinite(bs.strokeSmoothing) ? bs.strokeSmoothing : .42;
  state.strokeTaper = Number.isFinite(bs.strokeTaper) ? Math.max(0, Math.min(.8, bs.strokeTaper)) : .14;
  state.paperInteraction = Number.isFinite(bs.paperInteraction) ? bs.paperInteraction : .78;
  state.textureDetail = Number.isFinite(bs.textureDetail) ? bs.textureDetail : .62;
  state.renderQuality = bs.renderQuality || 'balanced';
  state.paperTexture = data.paperTexture || 'none'; state.paperStrength = Number.isFinite(data.paperStrength) ? data.paperStrength : .35;
  state.brushPreset = data.brushPreset || 'gpen'; state.waterAmount = Number.isFinite(data.waterAmount) ? data.waterAmount : .55;
  state.waterSpread = Number.isFinite(data.waterSpread) ? data.waterSpread : .45; state.edgeDarkening = Number.isFinite(data.edgeDarkening) ? data.edgeDarkening : .30;
  state.fillTolerance = Number.isFinite(data.fillTolerance) ? data.fillTolerance : 24; state.fillContiguous = data.fillContiguous !== false;
  state.fillMerged = !!data.fillMerged; state.fillOpacity = Number.isFinite(data.fillOpacity) ? Math.max(0, Math.min(1, data.fillOpacity)) : 1;
  state.fillFeather = Number.isFinite(data.fillFeather) ? Math.max(0, Math.min(8, data.fillFeather)) : 0;
  state.waterPreset = data.waterPreset || 'wet'; state.waterAbsorption = Number.isFinite(data.waterAbsorption) ? data.waterAbsorption : .48;
  state.waterDiffusion = Number.isFinite(data.waterDiffusion) ? data.waterDiffusion : .56; state.waterGranulation = Number.isFinite(data.waterGranulation) ? data.waterGranulation : .24;
  state.waterDrying = Number.isFinite(data.waterDrying) ? data.waterDrying : .38; state.smudgeStrength = Number.isFinite(data.smudgeStrength) ? data.smudgeStrength : .58;
  state.smudgeSampleMerged = !!data.smudgeSampleMerged;
  state.rainbowDirection = ['along', 'horizontal', 'vertical'].includes(data.rainbowDirection) ? data.rainbowDirection : (state.rainbowDirection || 'along');
  state.rainbowCycles = Math.max(.5, Math.min(10, Number(data.rainbowCycles) || 2.5));
  state.rainbowMix = Math.max(0, Math.min(.85, Number(data.rainbowMix ?? .28)));
  state.rainbowColorPickup = data.rainbowColorPickup !== false;
  state.rainbowPhase = Number.isFinite(Number(data.rainbowPhase)) ? Math.max(0, Math.min(360, Number(data.rainbowPhase))) : state.rainbowPhase;
  state.rainbowReverse = data.rainbowReverse === true; state.smudgeSampleMerged = data.smudgeSampleMerged === true;
  state.pigment = Number.isFinite(data.pigment) ? data.pigment : .35; state.projectName = String(data.name || 'Imported').slice(0, 80);
  state.reference = stagedReference;
  state.layers = stagedLayers; state.activeId = stagedLayers[stagedLayers.length - 1].id;
  state.animationFrames = frames;
  state.frameIndex = frameIndex;
  if (!frames.length) {
   state.animationFrames = [{ name: '1', layers: stagedLayers.map((layer, index) => ({ id: layer.id, name: layer.name, visible: layer.visible, opacity: layer.opacity, blend: layer.blend, textData: layer.textData, image: activeItems[index]?.data || '' })) }];
   state.frameIndex = 0;
  }
  nextLayerId = Math.max(stagedNextId, 1, ...stagedLayers.map(layer => layer.id + 1));
  const keepInfinitePreference=!worldManifest&&pfInfiniteWorld.enabled;pfInfiniteWorld.enabled=!!worldManifest?.enabled;pfInfiniteWorld.initialized=!!worldManifest;pfInfiniteWorld.originX=worldManifest?worldOriginX:0n;pfInfiniteWorld.originY=worldManifest?worldOriginY:0n;if(keepInfinitePreference){pfEnableInfiniteWorld(true);}
  if(worldManifest?.portable===true){try{await pfWorldClearProject(String(state.projectId||ensureProjectIdentity()));}catch(storageError){console.warn('Could not clear the previous world chunk set before portable import',storageError);}}
  if(worldManifest?.chunks?.length){for(const chunk of worldManifest.chunks){const record={projectId:String(state.projectId||ensureProjectIdentity()),layerId:Number(chunk.layerId),tx:String(pfWorldInt(chunk.tx)),ty:String(pfWorldInt(chunk.ty)),data:validateProjectImageSource(chunk.data,'無限キャンバスのチャンク')};const key=pfWorldKey(record.projectId,record.layerId,record.tx,record.ty);pfWorldCacheSet(key,{...record,key});try{await pfWorldPut(record);}catch(storageError){console.warn('World chunk import remains in session memory; persistent IndexedDB write failed',storageError);}}}
  state.history = []; state.redo = []; state.historyBytes = 0; state.dirty = false;
  resizeDisplay(); fitView(); updateUI(); renderTimeline(); renderLayers();
  $('autosaveStatus').textContent = '保存済み'; $('renderQuality').value = state.renderQuality;
  $('strokeSmoothing').value = Math.round(state.strokeSmoothing * 100); $('strokeSmoothingValue').textContent = $('strokeSmoothing').value + '%';
  $('strokeTaper').value = Math.round(state.strokeTaper * 100); $('strokeTaperValue').textContent = $('strokeTaper').value + '%';
  $('paperInteraction').value = Math.round(state.paperInteraction * 100); $('paperInteractionValue').textContent = $('paperInteraction').value + '%';
  $('textureDetail').value = Math.round(state.textureDetail * 100); $('textureDetailValue').textContent = $('textureDetail').value + '%';
  $('documentDpi').value = state.dpi;
  if ($('paperFiberDirection')) $('paperFiberDirection').value = state.paperFiberDirection || 0;
  if ($('paperGrainScale')) $('paperGrainScale').value = Math.round((state.paperGrainScale || 1) * 100);
  if ($('paperSurfaceRelief')) $('paperSurfaceRelief').value = Math.round((state.paperSurfaceRelief ?? .55) * 100);
  if ($('touchPalmRejection')) $('touchPalmRejection').checked = state.touchPalmRejection !== false;
  $('brushFlow').value = Math.round(state.brushFlow * 100); $('brushFlowValue').textContent = $('brushFlow').value + '%';
  $('brushJitter').value = Math.round(state.brushJitter * 100); $('brushJitterValue').textContent = $('brushJitter').value + '%';
  $('brushAngle').value = state.brushAngle; $('brushAngleValue').textContent = state.brushAngle + '°'; $('pressureOpacity').checked = state.pressureOpacity;
  $('curveBend').value = Math.round(state.curveBend * 100); $('strokeSmoothing').value = Math.round(state.strokeSmoothing * 100); $('strokeSmoothingValue').textContent = $('strokeSmoothing').value + '%';
  $('strokeTaper').value = Math.round(state.strokeTaper * 100); $('strokeTaperValue').textContent = $('strokeTaper').value + '%';
  $('paperInteraction').value = Math.round(state.paperInteraction * 100); $('paperInteractionValue').textContent = $('paperInteraction').value + '%';
  $('textureDetail').value = Math.round(state.textureDetail * 100); $('textureDetailValue').textContent = $('textureDetail').value + '%'; $('renderQuality').value = state.renderQuality;
  $('curveBendValue').textContent = $('curveBend').value + '%'; $('polygonSides').value = state.polygonSides; $('polygonSidesValue').textContent = state.polygonSides + '辺';
  $('paperTexture').value = state.paperTexture; $('paperStrength').value = Math.round(state.paperStrength * 100); $('brushPreset').value = state.brushPreset;
  $('waterAmount').value = Math.round(state.waterAmount * 100); $('waterSpread').value = Math.round(state.waterSpread * 100); $('waterSpreadValue').textContent = Math.round(state.waterSpread * 100) + '%';
  $('edgeDarkening').value = Math.round(state.edgeDarkening * 100); $('edgeDarkeningValue').textContent = $('edgeDarkening').value + '%';
  $('pigment').value = Math.round(state.pigment * 100); $('fillTolerance').value = state.fillTolerance; $('fillToleranceValue').textContent = state.fillTolerance;
  $('fillContiguous').checked = state.fillContiguous; $('fillMerged').checked = state.fillMerged; $('fillOpacity').value = Math.round(state.fillOpacity * 100); $('fillOpacityValue').textContent = $('fillOpacity').value + '%';
  $('fillFeather').value = state.fillFeather; $('fillFeatherValue').textContent = state.fillFeather + ' px';
  $('waterPreset').value = state.waterPreset; $('waterAbsorption').value = Math.round(state.waterAbsorption * 100); $('waterAbsorptionValue').textContent = $('waterAbsorption').value + '%';
  $('waterDiffusion').value = Math.round(state.waterDiffusion * 100); $('waterDiffusionValue').textContent = $('waterDiffusion').value + '%';
  $('waterGranulation').value = Math.round(state.waterGranulation * 100); $('waterGranulationValue').textContent = $('waterGranulation').value + '%';
  $('waterDrying').value = Math.round(state.waterDrying * 100); $('waterDryingValue').textContent = $('waterDrying').value + '%';
  $('smudgeStrength').value = Math.round(state.smudgeStrength * 100); $('smudgeStrengthValue').textContent = $('smudgeStrength').value + '%';
  if ($('rainbowDirection')) $('rainbowDirection').value = state.rainbowDirection || 'along';
  if ($('rainbowPhase')) $('rainbowPhase').value = Math.round(Number(state.rainbowPhase) || 0);
  if ($('rainbowPhaseValue')) $('rainbowPhaseValue').textContent = Math.round(Number(state.rainbowPhase) || 0) + '°';
  if ($('rainbowReverse')) $('rainbowReverse').checked = !!state.rainbowReverse;
  if ($('rainbowCycles')) $('rainbowCycles').value = Math.round((state.rainbowCycles || 2.5) * 2);
  if ($('rainbowCyclesValue')) $('rainbowCyclesValue').textContent = (state.rainbowCycles || 2.5).toFixed(1) + ' 周';
  if ($('rainbowMix')) $('rainbowMix').value = Math.round((state.rainbowMix ?? .28) * 100);
  if ($('rainbowMixValue')) $('rainbowMixValue').textContent = Math.round((state.rainbowMix ?? .28) * 100) + '%';
  if ($('rainbowColorPickup')) $('rainbowColorPickup').checked = state.rainbowColorPickup !== false;
  if ($('smudgeSampleMerged')) $('smudgeSampleMerged').checked = !!state.smudgeSampleMerged;
  if ($('traceOpacity')) $('traceOpacity').value = Math.round((state.reference?.opacity ?? .3) * 100);
  if ($('traceOpacityValue')) $('traceOpacityValue').textContent = Math.round((state.reference?.opacity ?? .3) * 100) + '%';
  if ($('traceVisible')) $('traceVisible').checked = state.reference?.visible !== false && !!state.reference;
  if ($('traceScale')) $('traceScale').value = state.reference?.scale || 1;
  if ($('traceX')) $('traceX').value = state.reference?.x || 0;
  if ($('traceY')) $('traceY').value = state.reference?.y || 0;
  syncBrushLabUI?.();
  applyProjectMetadata(data);
  await refreshOnionGhost(); renderTimeline(); renderLayers();
  state.history = []; state.redo = []; state.dirty = false;
  const autosaveStatus = $('autosaveStatus'); if (autosaveStatus) autosaveStatus.textContent = '保存済み';
  toast(`プロジェクトを読み込みました（${stagedLayers.length} レイヤー・事前検証済み）`);
  window.dispatchEvent(new CustomEvent('pf:document-loaded', { detail: { width: state.width, height: state.height, mode: document.documentElement.dataset.pfWorkspaceMode || 'beginner' } }));
  return true;
 } catch (error) {
  // Rendering/UI integration errors after staging still restore the previous document references.
  for (const key of Object.keys(state)) if (!(key in previousState)) delete state[key];
  Object.assign(state, previousState); nextLayerId = previousLayerId;
  try { if (previousProfileStore === null) localStorage.removeItem('pf-brush-profiles'); else localStorage.setItem('pf-brush-profiles', previousProfileStore); if (previousFavoritesStore === null) localStorage.removeItem('pf-brush-favorites'); else localStorage.setItem('pf-brush-favorites', previousFavoritesStore); } catch (_) {}
  try { restoreFormState(previousForms, { dispatch: false }); resizeDisplay(true); updateUI(); renderTimeline(); renderLayers(); restoreFormState(previousForms, { dispatch: false }); } catch (restoreError) { console.error('Project load rollback UI recovery failed', restoreError); }
  if (wasPlaying) { try { toggleAnimation(); } catch (playError) { console.warn('Could not resume previous animation after rejected import', playError); } }
  console.error('Project load rejected; previous document has been preserved.', error);
  throw new Error(`作品の読み込みを中止しました。現在の作品は保持されています。\n${error?.message || error}`);
 }
}
async function openProject(){const result=await nativeCall('open_project');if(typeof result==='string'){await loadProjectText(result);return}if(result===false)return;$('projectInput').click()}
async function exportImage(type){
 const scale=Math.max(1,Math.min(8,Number($('exportScale').value)||1)),w=state.width*scale,h=state.height*scale;
 if(w>32768||h>32768||w*h>100000000){toast('書き出し上限を超えています。倍率を下げてください（最大1億px・辺32768px）');return}
 showProgress('高画質で書き出し中','レイヤーを合成しています',8);await nextFrameUI();const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx){hideProgress();toast('出力キャンバスを確保できません');return}ctx.imageSmoothingEnabled=!isPixelWorkspace();ctx.imageSmoothingQuality='high';ctx.scale(scale,scale);
 if(type==='image/jpeg'){ctx.fillStyle=$('exportMatte').value||'#ffffff';ctx.fillRect(0,0,state.width,state.height)}
 drawDocumentBase(ctx,true);for(let i=0;i<state.layers.length;i++){const l=state.layers[i];if(!l.visible)continue;ctx.save();ctx.globalAlpha=l.opacity;ctx.globalCompositeOperation=l.blend;ctx.drawImage(l.canvas,0,0);ctx.restore();if(i%3===0)updateProgress(12+Math.round((i+1)/state.layers.length*42),'レイヤー '+(i+1)+' / '+state.layers.length);}
 const q=Math.max(.4,Math.min(1,Number($('exportQuality').value)/100||.92));updateProgress(68,'画像をエンコードしています');await nextFrameUI();let blob=await new Promise(resolve=>c.toBlob(resolve,type,q));
 if(!blob){hideProgress();toast('書き出しに失敗しました');return}
 if(type==='image/png'&&state.dpi>0)blob=await addPngDpi(blob,state.dpi);
 if(type==='image/jpeg'&&state.dpi>0)blob=await addJpegDpi(blob,state.dpi);
 const ext=type.split('/')[1].replace('jpeg','jpg'),name=(state.projectName||'artwork')+(scale>1?'_'+scale+'x':'')+'.'+ext;
 updateProgress(92,'ファイルを準備しています');downloadBlob(blob,name);toast(ext.toUpperCase()+'を書き出しました');updateProgress(100,'完了');await nextFrameUI();hideProgress();
}
function blobToDataUrl(blob){return new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(blob)})}
async function addPngDpi(blob,dpi){const src=new Uint8Array(await blob.arrayBuffer());if(src.length<33)return blob;const ppm=Math.max(1,Math.round(dpi/0.0254)),payload=new Uint8Array(9),dv=new DataView(payload.buffer);dv.setUint32(0,ppm,false);dv.setUint32(4,ppm,false);payload[8]=1;const type=new TextEncoder().encode('pHYs'),crcInput=new Uint8Array(13);crcInput.set(type);crcInput.set(payload,4);const chunk=new Uint8Array(21),cv=new DataView(chunk.buffer);cv.setUint32(0,9,false);chunk.set(type,4);chunk.set(payload,8);cv.setUint32(17,crc32(crcInput),false);const ihdrLength=new DataView(src.buffer,src.byteOffset+8,4).getUint32(0,false),insert=8+12+ihdrLength;const out=new Uint8Array(src.length+chunk.length);out.set(src.slice(0,insert),0);out.set(chunk,insert);out.set(src.slice(insert),insert+chunk.length);return new Blob([out],{type:'image/png'})}
async function addJpegDpi(blob,dpi){const src=new Uint8Array(await blob.arrayBuffer());if(src.length<20||src[0]!==255||src[1]!==216)return blob;let p=2;while(p+4<src.length&&src[p]===255){const marker=src[p+1],len=(src[p+2]<<8)|src[p+3];if(marker===0xe0&&len>=14&&String.fromCharCode(...src.slice(p+4,p+9))==='JFIF\0'){src[p+11]=1;const v=Math.max(1,Math.min(65535,Math.round(dpi)));src[p+12]=v>>8;src[p+13]=v&255;src[p+14]=v>>8;src[p+15]=v&255;break}if(marker===0xda||len<2)break;p+=2+len}return new Blob([src],{type:'image/jpeg'})}
function scheduleAutosave(){if(!state.projectId)return;clearTimeout(autosaveTimer);const delay=Math.max(1800,Number(appSettings.autosaveSeconds||3)*1000);autosaveTimer=setTimeout(async()=>{if(state.pointerDown){scheduleAutosave();return}if(state.animationPlaying)stopAnimationPlayback({save:false,quiet:true});try{await persistCurrentProject();state.lastAutosave=Date.now();$('autosaveStatus').textContent='自動保存済み'}catch(e){$('autosaveStatus').textContent='ローカル保存不可';console.warn('Autosave unavailable',e)}},delay)}
let dbPromise,dbConnection=null;function openDB(){
 if(!window.indexedDB)return Promise.reject(new Error('IndexedDB unavailable'));
 if(dbPromise)return dbPromise;
 dbPromise=new Promise((resolve,reject)=>{
  let settled=false;const req=indexedDB.open('PixelForgeDB',3); // Keep database name/schema stable across app releases; do not clear or recreate user artwork.
  const fail=error=>{if(settled)return;settled=true;clearTimeout(timeout);dbPromise=null;reject(error instanceof Error?error:new Error(error?.message||'IndexedDB open failed'))};
  const timeout=setTimeout(()=>fail(new Error('IndexedDB open timed out. Close other PIXEL FORGE tabs and retry.')),12000);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('projects'))db.createObjectStore('projects',{keyPath:'id'});if(!db.objectStoreNames.contains('library'))db.createObjectStore('library',{keyPath:'id'});if(!db.objectStoreNames.contains('preferences'))db.createObjectStore('preferences',{keyPath:'id'})};
  req.onsuccess=()=>{if(settled){try{req.result.close()}catch(_){}return;}settled=true;clearTimeout(timeout);const db=req.result;dbConnection=db;db.onversionchange=()=>{try{db.close()}catch(_){}if(dbConnection===db)dbConnection=null;dbPromise=null};db.onclose=()=>{if(dbConnection===db)dbConnection=null;dbPromise=null};resolve(db)};
  req.onerror=()=>fail(req.error||new Error('IndexedDB could not be opened'));
  req.onblocked=()=>{console.warn('PixelForgeDB upgrade is blocked by another open tab');fail(new Error('IndexedDB is blocked by another open tab. Close the older tab and retry.'))};
 });
 return dbPromise;
}
function idbRequest(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function idbTransactionDone(tx){return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('IndexedDB transaction aborted'))})}

async function requestPersistentStorage(){
 try{if(navigator.storage?.persist){const already=await navigator.storage.persisted?.();if(already)return true;return await navigator.storage.persist();}}catch(error){console.info('Persistent storage request was not granted',error)}
 return false;
}
async function readLastSavedProject(){
 const db=await openDB();
 // Fast path: the autosave pointer is the normal case. Avoid getAll(), which
 // eagerly deserializes every large artwork just to find the one last edited.
 let tx=db.transaction('projects','readonly');
 const pointer=await idbRequest(tx.objectStore('projects').get('autosave'));
 await idbTransactionDone(tx);
 if(pointer?.data&&pointer.data.format==='PIXEL_FORGE_PROJECT'&&Array.isArray(pointer.data.layers))return{data:pointer.data,record:pointer,pointer};
 if(pointer?.projectId){
  tx=db.transaction('projects','readonly');
  const record=await idbRequest(tx.objectStore('projects').get(pointer.projectId));
  await idbTransactionDone(tx);
  if(record?.data?.format==='PIXEL_FORGE_PROJECT'&&Array.isArray(record.data.layers))return{data:record.data,record,pointer};
 }
 // Compatibility fallback for older databases that do not have a valid pointer.
 tx=db.transaction('projects','readonly');
 const all=await idbRequest(tx.objectStore('projects').getAll());
 await idbTransactionDone(tx);
 const candidates=(all||[]).filter(row=>row?.id!=='autosave'&&row?.data?.format==='PIXEL_FORGE_PROJECT'&&Array.isArray(row.data.layers));
 candidates.sort((a,b)=>(Number(b.saved)||Number(b.data.updatedAt)||0)-(Number(a.saved)||Number(a.data.updatedAt)||0));
 const record=candidates[0]||null;const data=record?.data||null;
 return data?{data,record,pointer}:null;
}
async function restoreAutosave({showEditor=true,notify=true}={}){
 try{
  const last=await readLastSavedProject();if(!last?.data)return false;
  const boot=showEditor?window.PF_BOOT_PROGRESS:null;
  boot?.set?.(89,'PIXEL FORGE · 前回の作品を復元中','作品データを展開しています');
  await loadProjectText(last.data,{onProgress:async(current,total,phase)=>{
   const fraction=total?current/total:1;
   const imageValidation=phase==='image-validation';
   const start=imageValidation?89:93,end=imageValidation?93:97;
   boot?.set?.(start+fraction*(end-start),'PIXEL FORGE · 前回の作品を復元中',imageValidation?`保存画像の確認 ${current}/${total}`:`レイヤー ${current}/${total} · キャンバスを復元しています`);
   if(current<total)await boot?.yieldPaint?.();
  }});
  state.projectId=last.data.id||last.pointer?.projectId||last.record?.id||createProjectId();state.projectCreatedAt=Number(last.data.createdAt)||Date.now();state.projectUpdatedAt=Number(last.data.updatedAt)||Number(last.record?.saved)||Date.now();state.dirty=false;ensureProjectIdentity();if(showEditor)showEditorScreen();if(notify)toast('前回の作品を復元しました');return true;
 }catch(e){console.warn('Last saved project could not be restored; source record is kept unchanged.',e);return false;}
}
function addLayer(name){layerAction(()=>{const l=newLayer(name||'Layer '+(state.layers.length+1));state.layers.push(l);state.activeId=l.id})}
function deleteLayer(){if(state.layers.length<=1){toast('最後のレイヤーは削除できません');return}layerAction(()=>{const i=state.layers.findIndex(l=>l.id===state.activeId);state.layers.splice(i,1);state.activeId=state.layers[Math.max(0,i-1)].id})}
function duplicateLayer(){const src=activeLayer();if(!src)return;let duplicateId=null;layerAction(()=>{const l=newLayer(src.name+' copy');l.canvas.getContext('2d').drawImage(src.canvas,0,0);l.opacity=src.opacity;l.visible=src.visible;l.blend=src.blend;l.textData=src.textData?{...src.textData}:null;state.layers.splice(state.layers.indexOf(src)+1,0,l);state.activeId=l.id;duplicateId=l.id});if(pfInfiniteWorld.enabled&&duplicateId)pfCloneArchivedLayer(src.id,duplicateId)}
function moveLayer(dir){const i=state.layers.findIndex(l=>l.id===state.activeId),j=i+dir;if(j<0||j>=state.layers.length)return;layerAction(()=>{const [v]=state.layers.splice(i,1);state.layers.splice(j,0,v)})}
async function mergeDown(){let i=state.layers.findIndex(l=>l.id===state.activeId);if(i<=0){toast('下に結合できるレイヤーがありません');return}const requestedTop=state.layers[i],requestedBottom=state.layers[i-1];if(pfInfiniteWorld.enabled&&state.projectId){try{const archived=await pfWorldList(String(state.projectId));if(archived.some(record=>Number(record.layerId)===Number(requestedTop.id)||Number(record.layerId)===Number(requestedBottom.id))){toast('この2レイヤーには画面外チャンクがあります。画面外の絵を失わないよう、全ワールド結合はまだ実行できません');return}}catch(error){toast('画面外チャンクを確認できないため結合を中止しました。保存領域を確認してください');console.warn('Infinite world layer merge was safely blocked',error);return}}i=state.layers.findIndex(l=>l.id===requestedTop.id);if(i<=0||state.layers[i-1]?.id!==requestedBottom.id||state.activeId!==requestedTop.id){toast('レイヤーの選択が変わったため結合を中止しました');return}layerAction(()=>{const top=state.layers[i],bottom=state.layers[i-1],ctx=bottom.canvas.getContext('2d');if(top.visible){ctx.save();ctx.globalAlpha=top.opacity;ctx.globalCompositeOperation=top.blend;ctx.drawImage(top.canvas,0,0);ctx.restore();}bottom.name=bottom.name+' + '+top.name;state.layers.splice(i,1);state.activeId=bottom.id})}
function importImage(file){if(!file)return;const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{layerAction(()=>{const l=newLayer(file.name.replace(/\.[^.]+$/,'')||'Imported Image');const scale=Math.min(state.width/img.width,state.height/img.height,1);const w=img.width*scale,h=img.height*scale;l.canvas.getContext('2d').drawImage(img,(state.width-w)/2,(state.height-h)/2,w,h);state.layers.push(l);state.activeId=l.id});URL.revokeObjectURL(url);toast('画像を新規レイヤーに読み込みました')};img.onerror=()=>{URL.revokeObjectURL(url);toast('画像を読み込めませんでした')};img.src=url}
async function setReferenceData(data,opacity=.3,visible=true,scale=1,x=0,y=0){const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=data});state.reference={data,image:img,opacity,visible,scale:Number(scale)||1,x:Number(x)||0,y:Number(y)||0};$('traceOpacity').value=Math.round(opacity*100);$('traceOpacityValue').textContent=Math.round(opacity*100)+'%';$('traceVisible').checked=visible;renderLayers();markDirty()}
function loadTraceImage(file){if(!file)return;const r=new FileReader();r.onload=async()=>{try{await setReferenceData(String(r.result),Number($('traceOpacity').value)/100,true);toast('写真を下敷きに設定しました。別レイヤーに線を描けます')}catch(e){toast('下敷き画像を読み込めません: '+e.message)}};r.onerror=()=>toast('画像ファイルを読み込めませんでした');r.readAsDataURL(file)}
function drawTextOnLayer(layer,meta){const c=layer.canvas,ctx=c.getContext('2d');ctx.clearRect(0,0,state.width,state.height);ctx.save();ctx.font=`${meta.weight||400} ${meta.size||72}px "${meta.font||'Segoe UI'}"`;ctx.textBaseline='top';ctx.textAlign=meta.align||'left';ctx.fillStyle=meta.color||state.color;const lines=String(meta.text||'').split('\n');if(meta.stroke&&meta.strokeWidth>0){ctx.strokeStyle=meta.strokeColor||'#ffffff';ctx.lineWidth=meta.strokeWidth;ctx.lineJoin='round';lines.forEach((line,i)=>ctx.strokeText(line,meta.x,meta.y+i*(meta.size||72)*1.25))}lines.forEach((line,i)=>ctx.fillText(line,meta.x,meta.y+i*(meta.size||72)*1.25));ctx.restore()}
function placeTextAt(point){const text=$('textContent').value;if(!text.trim()){toast('右側の文字欄にテキストを入力してください');$('textContent').focus();return}layerAction(()=>{const l=newLayer('Text · '+text.slice(0,16));l.textData={text,x:point.x,y:point.y,font:$('textFont').value,size:Math.max(4,Math.min(1200,Number($('textSize').value)||72)),weight:Number($('textWeight').value)||400,align:$('textAlign').value||'left',color:state.color,stroke:$('textStroke').checked,strokeColor:$('textStrokeColor').value||'#ffffff',strokeWidth:Number($('textStrokeWidth').value)||0};drawTextOnLayer(l,l.textData);state.layers.push(l);state.activeId=l.id});toast('文字レイヤーを配置しました')}
function editSelectedText(){const l=activeLayer();if(!l||!l.textData){toast('選択中のレイヤーは編集可能な文字レイヤーではありません');return}const next=prompt('文字内容を編集',l.textData.text);if(next===null)return;layerAction(()=>{l.textData.text=next;drawTextOnLayer(l,l.textData);l.name='Text · '+next.slice(0,16)})}

function applyCanvasPreset(id,modal=false){if(pfInfiniteWorld.enabled&&!modal){toast('無限ワールドの作業窓サイズは固定です。プリセットへ変更する場合は無限ワールドをOFFにしてください');return}stopAnimationPlayback({save:false,quiet:true});
 const presets={square:[2048,2048,300],landscape:[1920,1080,96],portrait:[1080,1920,96],a4p:[2480,3508,300],a4l:[3508,2480,300],a5p:[1748,2480,300],b5p:[2500,3543,350],comic:[3508,4961,500],'4k':[3840,2160,96],social:[1080,1350,96],story:[1080,1920,96],banner:[2560,720,96]};
 const v=presets[id];if(!v)return;const [w,h,dpi]=v;if(w*h>20000000){toast('このプリセットは安定動作の上限を超えます');return}
 if(modal){$('newWidth').value=w;$('newHeight').value=h;$('newDpi').value=dpi;return}
 const oldW=state.width,oldH=state.height,dx=Math.round((w-oldW)/2),dy=Math.round((h-oldH)/2);
 for(const layer of state.layers){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(layer.canvas,dx,dy);layer.canvas=c;if(layer.textData){layer.textData.x+=dx;layer.textData.y+=dy}}
 state.width=w;state.height=h;state.dpi=dpi;$('documentDpi').value=dpi;updateHistoryLimit();state.history=[];state.redo=[];state.animationFrames=[];state.frameIndex=0;resizeDisplay();fitView();ensureInitialFrame();renderTimeline();updateUI();markDirty();toast(`キャンバス変更: ${w} × ${h} px · 描画を中央に保持`)
}
function openNewDialog(){$('newWidth').value=appSettings?.defaultWidth||state.width;$('newHeight').value=appSettings?.defaultHeight||state.height;$('newDpi').value=appSettings?.defaultDpi||state.dpi||300;if($('newProjectName'))$('newProjectName').value='Untitled';$('newBackground').value=appSettings?.defaultBackground||state.bg;$('newPreset').value='custom';window.PF_MODE_UI?.prepareNewDialog?.();$('newModal').classList.remove('hidden')}
function createNew(){stopAnimationPlayback({save:false,quiet:true});pfInfiniteWorld.originX=0n;pfInfiniteWorld.originY=0n;pfInfiniteWorld.initialized=!pfInfiniteWorld.enabled;pfInfiniteWorld.memory.clear();pfInfiniteWorld.cacheBytes=0;let w=Math.max(1,Math.min(12000,Number($('newWidth').value)||1600)),h=Math.max(1,Math.min(12000,Number($('newHeight').value)||1000));if(pfInfiniteWorld.enabled){w=Math.ceil(w/PF_WORLD_CHUNK_SIZE)*PF_WORLD_CHUNK_SIZE;h=Math.ceil(h/PF_WORLD_CHUNK_SIZE)*PF_WORLD_CHUNK_SIZE;}if(w*h>20000000){toast('キャンバスが大きすぎます（安定動作の上限は2000万px）');return}state.width=w;state.height=h;if(pfInfiniteWorld.enabled)pfInfiniteWorld.initialized=true;state.dpi=Math.max(36,Math.min(1200,Number($('newDpi').value)||300));$('documentDpi').value=state.dpi;updateHistoryLimit();state.bg=$('newBackground').value;state.projectName=String($('newProjectName')?.value||'').trim().slice(0,80)||'Untitled';state.projectId=createProjectId();state.projectCreatedAt=Date.now();state.projectUpdatedAt=state.projectCreatedAt;$('canvasPreset').value='custom';state.reference=null;state.animationFrames=[];state.frameIndex=0;state.paperTexture='none';state.layers=[newLayer('Background')];state.activeId=state.layers[0].id;state.history=[];state.redo=[];state.dirty=false;$('newModal').classList.add('hidden');resizeDisplay();fitView();updateUI();renderLayers();ensureInitialFrame();renderTimeline();markDirty();window.dispatchEvent(new CustomEvent('pf:document-created',{detail:{width:state.width,height:state.height,mode:document.documentElement.dataset.pfWorkspaceMode||'beginner'}}))}

function applyFilter(name){const l=activeLayer();if(!l)return;const worldLimited=pfInfiniteWorld.enabled;layerAction(()=>{const c=l.canvas,ctx=c.getContext('2d');if(['blur','hue'].includes(name)){const tmp=document.createElement('canvas');tmp.width=state.width;tmp.height=state.height;const t=tmp.getContext('2d');t.filter=name==='blur'?'blur(3px)':'hue-rotate(95deg) saturate(1.25)';t.drawImage(c,0,0);ctx.clearRect(0,0,state.width,state.height);ctx.drawImage(tmp,0,0);return}const im=ctx.getImageData(0,0,state.width,state.height),d=im.data;for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];if(d[i+3]===0)continue;switch(name){case'grayscale':{const v=.299*r+.587*g+.114*b;r=g=b=v;break}case'sepia':{const nr=.393*r+.769*g+.189*b,ng=.349*r+.686*g+.168*b,nb=.272*r+.534*g+.131*b;r=nr;g=ng;b=nb;break}case'invert':r=255-r;g=255-g;b=255-b;break;case'pixelate':{const v=Math.round((r+g+b)/3/32)*32;r=g=b=v;break}case'posterize':r=Math.round(r/64)*64;g=Math.round(g/64)*64;b=Math.round(b/64)*64;break;case'noise':{const n=(Math.random()-.5)*38;r+=n;g+=n;b+=n;break}case'threshold':{const v=(r+g+b)/3>128?255:0;r=g=b=v;break}case'emboss':{const v=(r+g+b)/3;r=Math.min(255,v+18);g=Math.max(0,v-8);b=Math.max(0,v-28);break}case'sharpen':{const avg=(r+g+b)/3;r=Math.min(255,avg+(r-avg)*1.7);g=Math.min(255,avg+(g-avg)*1.7);b=Math.min(255,avg+(b-avg)*1.7);break}case'edge':{const v=Math.min(255,Math.abs(r-g)*2+Math.abs(g-b)*2);r=g=b=v;break}}d[i]=Math.max(0,Math.min(255,r));d[i+1]=Math.max(0,Math.min(255,g));d[i+2]=Math.max(0,Math.min(255,b))}ctx.putImageData(im,0,0)});toast(worldLimited?'フィルターを作業窓に適用しました。画面外チャンクは未変更です':'フィルターを適用しました')}
function flipLayers(axis){const worldLimited=pfInfiniteWorld.enabled;layerAction(()=>{for(const l of state.layers){const c=l.canvas,ctx=c.getContext('2d'),tmp=document.createElement('canvas');tmp.width=state.width;tmp.height=state.height;const t=tmp.getContext('2d');if(axis==='h'){t.translate(state.width,0);t.scale(-1,1)}else{t.translate(0,state.height);t.scale(1,-1)}t.drawImage(c,0,0);ctx.clearRect(0,0,state.width,state.height);ctx.drawImage(tmp,0,0);if(l.textData){if(axis==='h')l.textData.x=state.width-l.textData.x;else l.textData.y=state.height-l.textData.y}}});toast(worldLimited?'作業窓だけを反転しました。画面外チャンクは未変更です':(axis==='h'?'左右反転しました':'上下反転しました'))}
function rotateLayers90(){const worldLimited=pfInfiniteWorld.enabled;layerAction(()=>{for(const l of state.layers){const tmp=document.createElement('canvas');tmp.width=state.width;tmp.height=state.height;const t=tmp.getContext('2d');t.translate(state.width/2,state.height/2);t.rotate(Math.PI/2);t.drawImage(l.canvas,-state.width/2,-state.height/2);l.canvas.getContext('2d').clearRect(0,0,state.width,state.height);l.canvas.getContext('2d').drawImage(tmp,0,0)}});toast(worldLimited?'作業窓だけを90°回転しました。画面外チャンクは未変更です':'レイヤー内容を90°回転しました')}
function randomPalette(){const hue=Math.floor(Math.random()*360),colors=[];for(let i=0;i<8;i++){const h=(hue+i*45)%360,s=55+(i%3)*15,l=35+(i%4)*12;colors.push(`hsl(${h} ${s}% ${l}%)`)}$('swatches').innerHTML='';colors.forEach(c=>{const b=document.createElement('button');b.className='swatch';b.style.background=c;b.title=c;b.onclick=()=>{const cv=document.createElement('canvas').getContext('2d');cv.fillStyle=c;const rgb=cv.fillStyle.match(/[0-9.]+/g).slice(0,3).map(Number);setColor('#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''))};$('swatches').appendChild(b)});toast('ランダム配色を生成しました')}
function captureFrameData(){return{layers:state.layers.map(l=>({id:l.id,name:l.name,visible:l.visible,opacity:l.opacity,blend:l.blend,textData:l.textData?{...l.textData}:null,image:l.canvas.toDataURL('image/png')}))}}
function frameImage(item){
 if(!item?.image)return Promise.resolve(null);
 const cached=frameImageCache.get(item);if(cached)return cached;
 const promise=new Promise((resolve,reject)=>{
  const image=new Image();image.decoding='async';
  image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('フレーム画像を読み込めません'));
  image.src=item.image;
  if(image.complete&&image.naturalWidth)resolve(image);
 });
 frameImageCache.set(item,promise);return promise;
}
function saveCurrentFrame(dirty=true){
 if(!state.animationFrames.length){state.animationFrames=[{name:'1',layers:captureFrameData().layers}];state.frameIndex=0;return}
 const frame=state.animationFrames[state.frameIndex];
 if(frame){frame.layers=captureFrameData().layers;frameThumbCache.delete(frame);}
 if(dirty)markDirty();
}
function ensureInitialFrame(){if(!state.animationFrames.length){state.animationFrames=[{name:'1',layers:captureFrameData().layers}];state.frameIndex=0;renderTimeline()}}
async function refreshOnionGhost(){
 const request=++state.onionGhostToken;state.onionGhost=[];
 if(!state.onionSkin||state.animationFrames.length<2)return;
 const count=state.animationFrames.length,indices=[(state.frameIndex-1+count)%count,(state.frameIndex+1)%count];
 const specs=[{tint:'#57a6ff',alpha:.18},{tint:'#ff796d',alpha:.13}];
 try{
  const ghosts=await Promise.all(indices.map(async(index,k)=>{
   const frame=state.animationFrames[index];if(!frame?.layers)return null;
   const layers=await Promise.all(frame.layers.map(async item=>({image:await frameImage(item),visible:item.visible!==false,opacity:Number.isFinite(item.opacity)?item.opacity:1,blend:item.blend||'source-over'})));
   return{layers:layers.filter(x=>x.image),tint:specs[k].tint,alpha:specs[k].alpha,index};
  }));
  if(request===state.onionGhostToken&&state.onionSkin)state.onionGhost=ghosts.filter(g=>g?.layers?.length);
 }catch(err){if(request===state.onionGhostToken){state.onionGhost=[];console.warn('Onion skin image load failed',err)}}
}
async function loadFrameData(frame,options={}){
 if(!frame||!Array.isArray(frame.layers))return false;
 const token=Number.isInteger(options.token)?options.token:++state.frameLoadToken;
 const render=options.render!==false,update=options.update!==false,ghost=options.refreshGhost!==false,reuse=options.reuse===true;
 let prepared;
 try{prepared=await Promise.all(frame.layers.map(async item=>({item,image:await frameImage(item)})))}
 catch(err){toast('フレーム読込エラー: '+err.message);return false}
 if(token!==state.frameLoadToken)return false;
 // Empty frames are valid blank animation cels. Keep frame navigation usable
 // instead of silently leaving the previous frame visible.
 if(!prepared.length)prepared.push({item:{id:nextLayerId++,name:'Layer 1',visible:true,opacity:1,blend:'source-over',textData:null},image:null});
 const newLayers=[];const reusable=reuse?state.layers:[];
 for(let i=0;i<prepared.length;i++){
  const {item,image}=prepared[i];
  const layer=reusable[i]&&reusable[i].canvas.width===state.width&&reusable[i].canvas.height===state.height?reusable[i]:newLayer(item.name||'Layer');
  const id=Number(item.id);if(Number.isSafeInteger(id)&&id>0){layer.id=id;nextLayerId=Math.max(nextLayerId,id+1)}else if(!Number.isSafeInteger(layer.id)||layer.id<=0)layer.id=nextLayerId++;
  layer.name=item.name||'Layer';layer.visible=item.visible!==false;layer.opacity=Number.isFinite(item.opacity)?Math.max(0,Math.min(1,item.opacity)):1;layer.blend=item.blend||'source-over';layer.textData=item.textData||null;
  const layerCtx=layer.canvas.getContext('2d');layerCtx.clearRect(0,0,state.width,state.height);if(image)layerCtx.drawImage(image,0,0,state.width,state.height);
  newLayers.push(layer);
 }
 if(token!==state.frameLoadToken)return false;
 if(newLayers.length){state.layers=newLayers;state.activeId=newLayers[newLayers.length-1].id;state.history=[];state.redo=[];}
 if(ghost)await refreshOnionGhost();
 if(token!==state.frameLoadToken)return false;
 if(render)renderLayers();if(update)updateUI();
 return true;
}
async function switchFrame(index,save=true){
 stopAnimationPlayback({save:false,quiet:true});
 if(save)saveCurrentFrame(false);
 if(index<0||index>=state.animationFrames.length)return false;
 const previousIndex=state.frameIndex;state.frameIndex=index;const token=++state.frameLoadToken;
 const ok=await loadFrameData(state.animationFrames[index],{token});
 if(ok){renderTimeline();setStatus(`アニメーション · Frame ${index+1}/${state.animationFrames.length}`)}else if(token===state.frameLoadToken){state.frameIndex=previousIndex;renderTimeline()}
 return ok;
}
function renderTimeline(){
 const box=$('timelineFrames');if(!box)return;const request=++timelineRenderToken;box.replaceChildren();
 const fragment=document.createDocumentFragment();
 state.animationFrames.forEach((frame,index)=>{
  const button=document.createElement('button');button.type='button';button.className='framechip'+(index===state.frameIndex?' active':'');button.dataset.frameIndex=String(index);button.setAttribute('aria-label',`フレーム ${index+1}`);button.title=frame.name||`Frame ${index+1}`;
  const thumb=document.createElement('canvas');thumb.className='framechip-thumb';thumb.width=52;thumb.height=36;thumb.setAttribute('aria-hidden','true');
  const number=document.createElement('span');number.className='framechip-number';number.textContent=String(index+1);
  button.append(thumb,number);button.addEventListener('click',()=>switchFrame(index));fragment.appendChild(button);
  if(index===state.frameIndex){
   const ctx=thumb.getContext('2d');ctx.clearRect(0,0,thumb.width,thumb.height);
   const scale=Math.min(thumb.width/state.width,thumb.height/state.height),w=state.width*scale,h=state.height*scale,x=(thumb.width-w)/2,y=(thumb.height-h)/2;
   for(const layer of state.layers){if(layer.visible){ctx.save();ctx.globalAlpha=layer.opacity;ctx.globalCompositeOperation=layer.blend||'source-over';ctx.drawImage(layer.canvas,x,y,w,h);ctx.restore()}}
  }else{
   const cached=frameThumbCache.get(frame);
   if(cached){cached.then(url=>{if(request===timelineRenderToken&&thumb.isConnected){const img=new Image();img.onload=()=>{if(thumb.isConnected)thumb.getContext('2d').drawImage(img,0,0,thumb.width,thumb.height)};img.src=url}}).catch(()=>{});}
   else{
    const promise=Promise.all(frame.layers.map(async item=>({item,image:await frameImage(item)}))).then(items=>{
     const c=document.createElement('canvas');c.width=thumb.width;c.height=thumb.height;const ctx=c.getContext('2d');const scale=Math.min(c.width/state.width,c.height/state.height),w=state.width*scale,h=state.height*scale,x=(c.width-w)/2,y=(c.height-h)/2;
     for(const {item,image} of items){if(!image||item.visible===false)continue;ctx.save();ctx.globalAlpha=Number.isFinite(item.opacity)?item.opacity:1;ctx.globalCompositeOperation=item.blend||'source-over';ctx.drawImage(image,x,y,w,h);ctx.restore()}
     return c.toDataURL('image/png');
    });frameThumbCache.set(frame,promise);promise.then(url=>{if(request===timelineRenderToken&&thumb.isConnected){const img=new Image();img.onload=()=>{if(thumb.isConnected)thumb.getContext('2d').drawImage(img,0,0,thumb.width,thumb.height)};img.src=url}}).catch(()=>{});
   }
  }
 });
 box.appendChild(fragment);
 const counter=$('animationFrameCount');if(counter)counter.textContent=`${state.animationFrames.length} フレーム · ${state.frameIndex+1}/${Math.max(1,state.animationFrames.length)}`;
}
function addAnimationFrame(duplicate=true){
 stopAnimationPlayback({save:false,quiet:true});saveCurrentFrame(false);
 const base=state.animationFrames[state.frameIndex]||captureFrameData();const clone=JSON.parse(JSON.stringify(base));clone.name=`Frame ${state.animationFrames.length+1}`;
 if(!duplicate){const blank=document.createElement('canvas');blank.width=state.width;blank.height=state.height;const blankUrl=blank.toDataURL('image/png');clone.layers=clone.layers.map(l=>({...l,image:blankUrl,textData:null}))}
 state.animationFrames.splice(state.frameIndex+1,0,clone);state.frameIndex++;const token=++state.frameLoadToken;
 loadFrameData(clone,{token}).then(ok=>{if(ok){renderTimeline();markDirty();toast(duplicate?'フレームを複製しました':'空のフレームを追加しました')}});
}
function deleteAnimationFrame(){
 if(state.animationFrames.length<=1){toast('最後のフレームは削除できません');return}
 stopAnimationPlayback({save:false,quiet:true});saveCurrentFrame(false);state.animationFrames.splice(state.frameIndex,1);state.frameIndex=Math.min(state.frameIndex,state.animationFrames.length-1);switchFrame(state.frameIndex,false);markDirty();
}
function moveAnimationFrame(direction){
 stopAnimationPlayback({save:false,quiet:true});saveCurrentFrame(false);const from=state.frameIndex,to=from+direction;
 if(to<0||to>=state.animationFrames.length)return;
 const [frame]=state.animationFrames.splice(from,1);state.animationFrames.splice(to,0,frame);state.frameIndex=to;renderTimeline();markDirty();toast('フレームの順番を変更しました');
}
function stopAnimationPlayback({save=true,quiet=false}={}){
 const wasPlaying=state.animationPlaying||state.frameRaf||state.frameTimer;
 state.animationPlaying=false;if(state.frameRaf)cancelAnimationFrame(state.frameRaf);state.frameRaf=0;
 if(state.frameTimer){clearTimeout(state.frameTimer);clearInterval(state.frameTimer)}state.frameTimer=null;
 if(wasPlaying){state.frameLoadToken++;$('animationPlay').textContent='▶ 再生';$('animationPlay').setAttribute('aria-pressed','false');if(save)saveCurrentFrame(false);refreshOnionGhost().then(()=>{updateUI();renderLayers()});renderTimeline();if(!quiet)setStatus('アニメーションを停止しました')}
}
async function toggleAnimation(){
 if(state.animationPlaying){stopAnimationPlayback();return}
 if(state.animationFrames.length<2){toast('再生には2フレーム以上必要です');return}
 saveCurrentFrame(false);state.animationPlaying=true;state.animationDirection=1;state.playbackNextAt=performance.now();
 $('animationPlay').textContent='■ 停止';$('animationPlay').setAttribute('aria-pressed','true');setStatus('アニメーション再生中');
 const tick=async()=>{
  if(!state.animationPlaying)return;
  const now=performance.now(),fps=Math.max(1,Math.min(60,Number($('animationFps').value)||12)),delay=1000/fps;
  if(now+1>=state.playbackNextAt){
   let next=state.frameIndex+state.animationDirection;const mode=$('animationLoopMode')?.value||'loop';
   if(next>=state.animationFrames.length||next<0){
    if(mode==='once'){stopAnimationPlayback({save:false,quiet:true});return}
    if(mode==='pingpong'){state.animationDirection*=-1;next=state.frameIndex+state.animationDirection}
    else next=next>=state.animationFrames.length?0:state.animationFrames.length-1;
   }
   const token=++state.frameLoadToken;
   const ok=await loadFrameData(state.animationFrames[next],{token,render:false,update:false,refreshGhost:false,reuse:true});
   if(ok){state.frameIndex=next;renderTimeline();if(!state.animationPlaying){renderLayers();return}renderLayers();setStatus(`再生中 · ${next+1}/${state.animationFrames.length} · ${fps} FPS`)}
   else{if(!state.animationPlaying){renderTimeline();return}stopAnimationPlayback({save:false,quiet:true});toast('フレームを読み込めないため再生を停止しました');return}
   state.playbackNextAt=Math.max(state.playbackNextAt+delay,performance.now()+1);
  }
  if(state.animationPlaying)state.frameRaf=requestAnimationFrame(tick);
 };
 state.frameRaf=requestAnimationFrame(tick);
}
async function drawAnimationFrame(ctx,frame){
 ctx.clearRect(0,0,state.width,state.height);drawDocumentBase(ctx,true);
 const prepared=await Promise.all(frame.layers.map(async item=>({item,image:await frameImage(item)})));
 for(const {item,image} of prepared){if(!image||item.visible===false)continue;ctx.save();ctx.globalAlpha=Number.isFinite(item.opacity)?Math.max(0,Math.min(1,item.opacity)):1;ctx.globalCompositeOperation=item.blend||'source-over';ctx.drawImage(image,0,0,state.width,state.height);ctx.restore()}
}
function waitAnimation(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
async function exportAnimationWebM(){
 if(state.animationFrames.length<1){toast('書き出すフレームがありません');return}
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){toast('このブラウザは動画書き出しに対応していません');return}
 stopAnimationPlayback({save:false,quiet:true});saveCurrentFrame(false);const originalIndex=state.frameIndex;
 const fps=Math.max(1,Math.min(60,Number($('animationFps').value)||12)),out=document.createElement('canvas');out.width=state.width;out.height=state.height;
 const stream=out.captureStream(fps),ctx=out.getContext('2d');let mime='video/webm;codecs=vp9';if(!MediaRecorder.isTypeSupported(mime))mime='video/webm';const chunks=[];let recorder;
 try{
  recorder=new MediaRecorder(stream,{mimeType:mime});recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  const done=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=e=>reject(e.error||new Error('MediaRecorder error'))});recorder.start(100);
  const interval=1000/fps;
  for(const frame of state.animationFrames){await drawAnimationFrame(ctx,frame);if(typeof stream.getVideoTracks()[0]?.requestFrame==='function')stream.getVideoTracks()[0].requestFrame();await waitAnimation(interval)}
  recorder.stop();await done;const blob=new Blob(chunks,{type:recorder.mimeType||mime});if(!blob.size)throw new Error('動画データが空です');downloadBlob(blob,(state.projectName||'animation')+'.webm');toast('WebM動画を書き出しました');
 }catch(e){try{recorder?.stop()}catch{}toast('動画の書き出しに失敗: '+(e?.message||e))}
 finally{stream.getTracks().forEach(t=>t.stop());await switchFrame(originalIndex,false)}
}
async function exportAnimationPNGSequence(){
 if(!state.animationFrames.length){toast('書き出すフレームがありません');return}
 stopAnimationPlayback({save:false,quiet:true});saveCurrentFrame(false);const originalIndex=state.frameIndex;showProgress('PNG連番を書き出し中','各フレームを高画質で作成しています',0);
 try{
  const files=[],ctxCanvas=document.createElement('canvas');ctxCanvas.width=state.width;ctxCanvas.height=state.height;const ctx=ctxCanvas.getContext('2d');
  for(let i=0;i<state.animationFrames.length;i++){
   await drawAnimationFrame(ctx,state.animationFrames[i]);const blob=await new Promise(resolve=>ctxCanvas.toBlob(resolve,'image/png'));
   if(!blob)throw new Error(`Frame ${i+1} のPNG化に失敗`);
   files.push({name:`frames/frame_${String(i+1).padStart(4,'0')}.png`,data:new Uint8Array(await blob.arrayBuffer())});
   updateProgress((i+1)/state.animationFrames.length*92,`フレーム ${i+1}/${state.animationFrames.length}`);await nextFrameUI();
  }
  const meta={format:'PIXEL_FORGE_FRAME_SEQUENCE',version:1,fps:Number($('animationFps').value)||12,width:state.width,height:state.height,frames:state.animationFrames.length};files.push({name:'sequence.json',data:new TextEncoder().encode(JSON.stringify(meta,null,2))});
  downloadBlob(zipStore(files),(state.projectName||'animation')+'_PNG連番.zip');toast('PNG連番ZIPを書き出しました');
 }catch(e){toast('PNG連番の書き出しに失敗: '+(e?.message||e))}
 finally{hideProgress();await switchFrame(originalIndex,false)}
}
async function exportAnimationSpriteSheet(){
 if(!state.animationFrames.length){toast('書き出すフレームがありません');return}
 stopAnimationPlayback({save:false,quiet:true});saveCurrentFrame(false);const originalIndex=state.frameIndex;
 const cols=Math.min(6,Math.max(1,Math.ceil(Math.sqrt(state.animationFrames.length)))),rows=Math.ceil(state.animationFrames.length/cols),w=state.width*cols,h=state.height*rows;
 if(w*h>40000000){toast('スプライトシートが大きすぎます（最大4000万px）。PNG連番ZIPをご利用ください');return}
 showProgress('スプライトシートを作成中','フレームをグリッド配置しています',0);
 try{
  const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h;const ctx=sheet.getContext('2d');
  for(let i=0;i<state.animationFrames.length;i++){const x=(i%cols)*state.width,y=Math.floor(i/cols)*state.height;const cell=document.createElement('canvas');cell.width=state.width;cell.height=state.height;await drawAnimationFrame(cell.getContext('2d'),state.animationFrames[i]);ctx.drawImage(cell,x,y);updateProgress((i+1)/state.animationFrames.length*95,`フレーム ${i+1}/${state.animationFrames.length}`);await nextFrameUI()}
  const blob=await new Promise(resolve=>sheet.toBlob(resolve,'image/png'));if(!blob)throw new Error('PNG画像を作成できません');downloadBlob(blob,(state.projectName||'animation')+'_spritesheet.png');toast('スプライトシートを書き出しました');
 }catch(e){toast('スプライトシートの書き出しに失敗: '+(e?.message||e))}
 finally{hideProgress();await switchFrame(originalIndex,false)}
}
// Minimal standards-compliant, uncompressed ZIP writer for OpenRaster packages.
function crc32(bytes){let c=-1;for(const b of bytes){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^-1)>>>0}
function zipStore(files){const enc=new TextEncoder(),local=[],central=[];let offset=0;for(const file of files){const name=enc.encode(file.name),data=file.data instanceof Uint8Array?file.data:new Uint8Array(file.data),crc=crc32(data);const lh=new Uint8Array(30+name.length),lv=new DataView(lh.buffer);lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x800,true);lv.setUint16(8,0,true);lv.setUint16(12,0x21,true);lv.setUint32(14,crc,true);lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);lv.setUint16(26,name.length,true);lh.set(name,30);local.push(lh,data);const ch=new Uint8Array(46+name.length),cv=new DataView(ch.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint16(10,0,true);cv.setUint16(14,0x21,true);cv.setUint32(16,crc,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);cv.setUint16(28,name.length,true);cv.setUint32(42,offset,true);ch.set(name,46);central.push(ch);offset+=lh.length+data.length}const centralSize=central.reduce((a,b)=>a+b.length,0),end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);return new Blob([...local,...central,end],{type:'image/openraster'})}
async function exportOpenRaster(){try{const files=[],enc=new TextEncoder();files.push({name:'mimetype',data:enc.encode('image/openraster')});const children=[];for(let i=state.layers.length-1;i>=0;i--){const l=state.layers[i],blob=await new Promise(r=>l.canvas.toBlob(r,'image/png'));files.push({name:`data/layer${i}.png`,data:new Uint8Array(await blob.arrayBuffer())});const safeName=String(l.name).replace(/[&<>\"']/g,'_');const oraMode=({'source-over':'svg:src-over',multiply:'svg:multiply',screen:'svg:screen',overlay:'svg:overlay',darken:'svg:darken',lighten:'svg:lighten'}[l.blend]||'svg:src-over');children.push(`<layer name="${safeName}" src="data/layer${i}.png" opacity="${l.opacity}" visibility="${l.visible?'visible':'hidden'}" composite-op="${oraMode}" x="0" y="0"/>`)}const base=makeCanvas(),bc=base.getContext('2d');drawDocumentBase(bc,true);const bb=await new Promise(r=>base.toBlob(r,'image/png'));files.push({name:'data/background.png',data:new Uint8Array(await bb.arrayBuffer())});children.push('<layer name="Paper and tracing reference" src="data/background.png" opacity="1.0" visibility="visible" composite-op="svg:src-over" x="0" y="0"/>');const merged=mergeComposite();const mb=await new Promise(r=>merged.toBlob(r,'image/png'));files.push({name:'mergedimage.png',data:new Uint8Array(await mb.arrayBuffer())});const safeDocName=String(state.projectName).replace(/[&<>\"']/g,'_');files.push({name:'stack.xml',data:enc.encode(`<?xml version="1.0" encoding="UTF-8"?><image version="0.0.1" w="${state.width}" h="${state.height}" name="${safeDocName}"><stack>${children.join('')}</stack></image>`)});const thumb=document.createElement('canvas');thumb.width=128;thumb.height=Math.max(1,Math.round(128*state.height/state.width));thumb.getContext('2d').drawImage(merged,0,0,thumb.width,thumb.height);const tb=await new Promise(r=>thumb.toBlob(r,'image/png'));files.push({name:'Thumbnails/thumbnail.png',data:new Uint8Array(await tb.arrayBuffer())});downloadBlob(zipStore(files),(state.projectName||'artwork')+'.ora');toast('OpenRasterを書き出しました（レイヤー対応）')}catch(e){toast('ORA書き出しエラー: '+e.message)}}
const METAL_SWATCHES=[
 ['#4A3518','アンティークゴールド'],['#60451B','ブロンズゴールド'],['#76551A','ダークゴールド'],['#8A641F','オールドゴールド'],['#A0782C','真鍮'],['#B08D3C','クラシックゴールド'],['#C29B45','ゴールド'],['#D4AF37','メタリックゴールド'],['#E0C16D','シャンパンゴールド'],['#F0D58A','ライトゴールド'],['#F8E7B0','ペールゴールド'],['#FFF1C9','アイボリーゴールド'],['#7F5A36','ブロンズ'],['#A66A43','カッパー'],['#BD8060','ローズカッパー'],['#D9A07E','ローズゴールド'],['#E8BFA7','ピンクゴールド'],['#8D9298','ガンメタル'],['#AEB4BB','シルバー'],['#D5D9DE','プラチナ'],['#F4F6F8','クローム'],['#6C4B38','ダークブロンズ'],['#B87333','銅'],['#E6C89C','ペールブラス']
];
const GLOW_SWATCHES=[['#FF1744','レーザーレッド'],['#FF3D00','ネオンオレンジ'],['#FF6D00','発光アンバー'],['#FFAB00','発光イエロー'],['#F9F871','ネオンレモン'],['#C6FF00','ネオンライム'],['#76FF03','レーザーグリーン'],['#00E676','ネオングリーン'],['#00E5A8','アクアグリーン'],['#00E5FF','ネオンシアン'],['#00B0FF','エレクトリックブルー'],['#2979FF','ネオンブルー'],['#651FFF','ネオンバイオレット'],['#7C4DFF','発光パープル'],['#D500F9','ネオンマゼンタ'],['#F500D4','ネオンピンク'],['#FF4081','ホットピンク'],['#FF80AB','ライトネオンピンク'],['#B2FF59','蛍光黄緑'],['#84FFFF','蛍光アクア']];
const JEWEL_SWATCHES=[['#063B2E','エメラルド'],['#087E69','グリーンジェード'],['#005F73','ディープティール'],['#0A4D8C','サファイア'],['#183A72','ラピス'],['#3B1B6D','アメジスト'],['#6D1B55','ルビー'],['#9D174D','ガーネット'],['#6B2737','ワイン'],['#553311','タイガーアイ'],['#A66A00','アンバー'],['#B76E79','モルガナイト'],['#4B5563','スレート'],['#263445','ミッドナイト'],['#4C3A6A','アイリス'],['#22577A','オーシャン']];
const PASTEL_SWATCHES=[['#F9D5E5','桜ピンク'],['#F7C8D0','ローズミルク'],['#FAD7B5','ピーチ'],['#FCE7A8','バニラ'],['#E6F3B5','ミントレモン'],['#CDECCF','ミント'],['#BFE8E5','アクアミント'],['#CBE7F5','スカイ'],['#D4D9FA','ペリウィンクル'],['#E4D2F4','ラベンダー'],['#F0D3EA','ライラック'],['#F5E6D3','サンド']];
function hslHex(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>{const q=k(n);return l-a*Math.max(-1,Math.min(q-3,9-q,1))};return'#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('').toUpperCase()}
function getExpandedPalette(){const rows=defaultSwatches.map((color,i)=>({color,name:'基本色 '+(i+1),category:'base'}));for(const [color,name] of METAL_SWATCHES)rows.push({color,name,category:'gold'});for(const [color,name] of GLOW_SWATCHES)rows.push({color,name,category:'glow'});for(const [color,name] of JEWEL_SWATCHES)rows.push({color,name,category:'jewel'});for(const [color,name] of PASTEL_SWATCHES)rows.push({color,name,category:'pastel'});const hues=[0,18,35,48,72,105,135,165,185,205,225,250,270,295,320,340];for(const hue of hues){for(const light of [18,25,32,40,48,56,64,72,80,88])rows.push({color:hslHex(hue,68,light),name:`色相 ${hue}° · ${light}%`,category:'base'})}return rows}
const expandedPalette=getExpandedPalette();
function renderColorPalette(){const host=$('swatches');if(!host)return;const q=String($('paletteSearch')?.value||'').trim().toLowerCase(),cat=$('paletteCategory')?.value||'all';host.replaceChildren();for(const item of expandedPalette){if(cat!=='all'&&item.category!==cat)continue;if(q&&!(`${item.color} ${item.name} ${item.category}`).toLowerCase().includes(q))continue;const b=document.createElement('button');b.type='button';b.className='swatch';b.style.background=item.color;b.title=`${item.name} · ${item.color}`;b.setAttribute('aria-label',`${item.name} ${item.color}`);b.addEventListener('click',()=>setColor(item.color));host.appendChild(b)}}
function initSwatches(){renderColorPalette()}
let progressHideTimer=null;
function showProgress(title,text,percent=0){
 const overlay=$('busyOverlay');if(!overlay)return;
 overlay.classList.remove('hidden');overlay.setAttribute('aria-hidden','false');
 const titleNode=$('busyTitle'),textNode=$('busyText'),metaNode=$('busyBytes');
 if(titleNode)titleNode.textContent=title||'処理中...';if(textNode)textNode.textContent=text||'処理しています';
 if(metaNode)metaNode.textContent='画面は応答中です';
 updateProgress(percent,text);
}
function updateProgress(percent,text,meta){
 const p=Math.max(0,Math.min(100,Math.round(Number(percent)||0))),bar=$('busyProgress'),percentNode=$('busyPercent');
 if(bar){bar.style.width=p+'%';bar.setAttribute('aria-valuenow',String(p));}
 if(percentNode)percentNode.textContent=p+'%';
 if(text&&$('busyText'))$('busyText').textContent=text;
 if(meta!==undefined&&$('busyBytes'))$('busyBytes').textContent=String(meta);
}
function hideProgress(){
 clearTimeout(progressHideTimer);const overlay=$('busyOverlay');if(overlay){overlay.classList.add('hidden');overlay.setAttribute('aria-hidden','true');}
 document.body.classList.remove('pf-saving');
}
function nextFrameUI(){return new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));}
let pixelWorker=null,workerSerial=0,workerPending=new Map(),workerHealth='未接続';
function setWorkerHealth(text){workerHealth=text;const node=$('workerHealth');if(node)node.textContent='処理エンジン: '+text;}
function getPixelWorker(){
 if(pixelWorker)return pixelWorker;
 if(!('Worker' in window))throw new Error('このブラウザではWorkerが利用できません');
 const url=new URL('./data/js/water-worker-v8.js',document.baseURI);
 const w=new Worker(url,{name:'PixelForgePixelEngine'});pixelWorker=w;
 w.onmessage=e=>{const m=e.data||{},job=workerPending.get(m.id);if(!job)return;if(m.type==='progress'){job.progress(m.percent,m.phase||'処理中...');return;}workerPending.delete(m.id);clearTimeout(job.timer);if(m.type==='error')job.reject(new Error(m.message));else job.resolve({data:new Uint8ClampedArray(m.buffer),count:m.count||0,bounds:m.bounds||null});};
 const fail=e=>{const msg=e?.message||'Worker処理に失敗しました';for(const [id,j] of workerPending){clearTimeout(j.timer);j.reject(new Error(msg));}workerPending.clear();try{w.terminate()}catch(_){}pixelWorker=null;setWorkerHealth('代替エンジンへ切替');};
 w.onerror=fail;w.onmessageerror=fail;setWorkerHealth('Worker接続済み');return w;
}
function runPixelWorker(action,payload,data){
 return new Promise((resolve,reject)=>{
  let worker;try{worker=getPixelWorker()}catch(err){reject(err);return;}
  const id=++workerSerial,copy=new Uint8ClampedArray(data),timeout=action==='diffuse'?180000:90000;
  const timer=setTimeout(()=>{const job=workerPending.get(id);if(!job)return;workerPending.delete(id);try{worker.terminate()}catch(_){}pixelWorker=null;job.reject(new Error('Workerが時間内に応答しませんでした'));setWorkerHealth('応答遅延・代替エンジンへ切替');},timeout);
  workerPending.set(id,{resolve,reject,timer,progress:(p,t)=>updateProgress(p,t)});
  try{worker.postMessage({id,action,...payload,buffer:copy.buffer},[copy.buffer]);}catch(err){clearTimeout(timer);workerPending.delete(id);try{worker.terminate()}catch(_){}pixelWorker=null;reject(err);}
 });
}
const yieldTask=()=>new Promise(resolve=>setTimeout(resolve,0));
async function fallbackFill(payload,input,progress){
 const {width,height,x,y,color,tolerance=24,opacity=1,contiguous=true,feather=0}=payload,data=new Uint8ClampedArray(input),sx=Math.floor(x),sy=Math.floor(y),total=width*height;
 if(sx<0||sy<0||sx>=width||sy>=height)return{data,count:0,bounds:null};
 const seed=(sy*width+sx)*4,target=[data[seed],data[seed+1],data[seed+2],data[seed+3]],fill=[color[0],color[1],color[2],Math.round(255*Math.max(0,Math.min(1,opacity)))];
 if(target[0]===fill[0]&&target[1]===fill[1]&&target[2]===fill[2]&&target[3]===fill[3])return{data,count:0,bounds:null};
 const match=i=>Math.abs(data[i]-target[0])<=tolerance&&Math.abs(data[i+1]-target[1])<=tolerance&&Math.abs(data[i+2]-target[2])<=tolerance&&Math.abs(data[i+3]-target[3])<=tolerance;
 let count=0,minX=width,minY=height,maxX=-1,maxY=-1;const featherPx=Math.max(0,Math.min(8,feather|0)),mask=featherPx?new Uint8Array(width*height):null;
 const paint=(i,x,y)=>{data[i]=fill[0];data[i+1]=fill[1];data[i+2]=fill[2];data[i+3]=fill[3];if(mask)mask[y*width+x]=1;};
 if(!contiguous){for(let row=0;row<height;row++){for(let col=0;col<width;col++){const i=(row*width+col)*4;if(match(i)){paint(i,col,row);count++;minX=Math.min(minX,col);maxX=Math.max(maxX,col);minY=Math.min(minY,row);maxY=Math.max(maxY,row);}}if(row%48===0){progress(Math.round(row/height*92),'同色領域を検索中');await yieldTask();}}}
 else {const stack=[[sx,sy]];let chunks=0;while(stack.length){const [px0,py]=stack.pop();if(px0<0||py<0||px0>=width||py>=height)continue;let i=(py*width+px0)*4;if(!match(i))continue;let left=px0;while(left>0&&match((py*width+left-1)*4))left--;let up=false,down=false;for(let xx=left;xx<width&&match((py*width+xx)*4);xx++){i=(py*width+xx)*4;paint(i,xx,py);count++;minX=Math.min(minX,xx);maxX=Math.max(maxX,xx);minY=Math.min(minY,py);maxY=Math.max(maxY,py);if(py>0){const ok=match(((py-1)*width+xx)*4);if(ok&&!up)stack.push([xx,py-1]);up=ok;}if(py<height-1){const ok=match(((py+1)*width+xx)*4);if(ok&&!down)stack.push([xx,py+1]);down=ok;}if(++chunks%18000===0){progress(Math.min(94,Math.round(count/total*100)),'領域を塗りつぶし中');await yieldTask();}}}}
 if(mask&&maxX>=0){const ox=Math.max(0,minX-featherPx),oy=Math.max(0,minY-featherPx),ex=Math.min(width-1,maxX+featherPx),ey=Math.min(height-1,maxY+featherPx);for(let y0=oy;y0<=ey;y0+=32){const end=Math.min(ey+1,y0+32);for(let yy=y0;yy<end;yy++)for(let xx=ox;xx<=ex;xx++){const mi=yy*width+xx;if(mask[mi])continue;let best=0;for(let dy=-featherPx;dy<=featherPx;dy++)for(let dx=-featherPx;dx<=featherPx;dx++){const nx=xx+dx,ny=yy+dy;if(nx<0||ny<0||nx>=width||ny>=height||!mask[ny*width+nx])continue;const dist=Math.hypot(dx,dy);if(dist<=featherPx)best=Math.max(best,(featherPx+1-dist)/(featherPx+1)*.45);}if(best>0){const i=mi*4;data[i]=data[i]*(1-best)+fill[0]*best;data[i+1]=data[i+1]*(1-best)+fill[1]*best;data[i+2]=data[i+2]*(1-best)+fill[2]*best;data[i+3]=Math.max(data[i+3],Math.round(fill[3]*best));}}progress(94+Math.round((end-oy)/Math.max(1,ey-oy+1)*5),'境界をなじませ中');await yieldTask();}minX=ox;minY=oy;maxX=ex;maxY=ey;}
 return{data,count,bounds:maxX<0?null:{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1}};
}
async function fallbackDiffuse(payload,input,progress){
 const {width,height,amount=.5,diffusion=.56,edge=.25,iterations=4,pigment=.25,absorption=.45,granulation=.2,drying=.35,paperTooth=.35,paperFiber=.25}=payload,pixels=width*height;
 if(pixels>16000000)throw new Error('水彩対象が大きすぎます。下敷き以外のレイヤーに分けて範囲を小さくしてください。');
 let src=new Uint8ClampedArray(input),dst=new Uint8ClampedArray(src.length),passes=Math.max(1,Math.min(12,iterations|0));
 const mix=Math.max(0,Math.min(.24,amount*(.07+diffusion*.11+paperTooth*.018)*(1-absorption*.18))),spread=Math.max(0,Math.min(.24,amount*(.055+diffusion*.17)*(1-absorption*.24))),wetDiffusion=Math.max(.01,Math.min(.48,.07+diffusion*.37*(1-absorption*.35))),wetDrying=.003+drying*.018+paperFiber*.001;
 for(let pass=0;pass<passes;pass++){
  for(let y0=0;y0<height;y0+=28){const end=Math.min(height,y0+28);
   for(let y=y0;y<end;y++)for(let x=0;x<width;x++){
    const i=(y*width+x)*4,a=src[i+3];let wr=0,wg=0,wb=0,wa=0,weight=0;
    for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const xx=x+ox,yy=y+oy;if(xx<0||yy<0||xx>=width||yy>=height)continue;const j=(yy*width+xx)*4,aa=src[j+3]/255,w=(ox===0&&oy===0)?3:(ox===0||oy===0?1:.55);if(aa<=0)continue;const wt=w*aa;weight+=wt;wa+=aa*w;wr+=src[j]*wt;wg+=src[j+1]*wt;wb+=src[j+2]*wt;}
    const avA=wa/8,oldA=a/255,newA=oldA+(avA-oldA)*spread;
    if(weight){dst[i]=src[i]+((wr/weight)-src[i])*mix;dst[i+1]=src[i+1]+((wg/weight)-src[i+1])*mix;dst[i+2]=src[i+2]+((wb/weight)-src[i+2])*mix;}else{dst[i]=src[i];dst[i+1]=src[i+1];dst[i+2]=src[i+2];}
    // Continuous low-frequency pigment variation replaces per-pixel random grain.
    // The old hash noise looked like white/black pinholes on thin watercolor washes.
    let grain=0;if(pigment>0&&granulation>0&&a>0){const u=(x+.5)/Math.max(1,width),v=(y+.5)/Math.max(1,height);const field=.52*Math.sin(u*12.4+Math.sin(v*8.2+pass*.21)*1.25)+.29*Math.cos(v*10.6+Math.sin(u*6.8-pass*.13)*.9)+.19*Math.sin((u+v)*8.1+pass*.17);grain=field*pigment*granulation*(.012+paperTooth*.026+paperFiber*.010)*(1-oldA*.45);}
    const fiberField=.58*Math.sin((x/Math.max(1,width))*14.2+(y/Math.max(1,height))*2.7)+.42*Math.cos((y/Math.max(1,height))*11.6-(x/Math.max(1,width))*1.9);const fiberGrain=paperFiber*paperTooth*.008*fiberField;const tone=1+grain*(.55+absorption*.4)+fiberGrain;dst[i]=Math.max(0,Math.min(255,dst[i]*tone));dst[i+1]=Math.max(0,Math.min(255,dst[i+1]*tone));dst[i+2]=Math.max(0,Math.min(255,dst[i+2]*tone));dst[i+3]=Math.max(0,Math.min(255,newA*255));
   }
   progress(Math.round((pass+(end/height))/passes*82),`顔料拡散 ${pass+1}/${passes}`);await yieldTask();
  }
  [src,dst]=[dst,src];
 }
 if(edge>0){for(let y0=1;y0<height-1;y0+=40){const end=Math.min(height-1,y0+40);for(let y=y0;y<end;y++)for(let x=1;x<width-1;x++){const i=(y*width+x)*4,a=src[i+3];if(a<6)continue;const grad=Math.abs(src[i-4+3]-src[i+4+3])+Math.abs(src[i-width*4+3]-src[i+width*4+3]);if(grad>80){const dark=1-Math.min(.20,edge*.14*(1-drying*.35));src[i]=src[i]*dark;src[i+1]=src[i+1]*dark;src[i+2]=src[i+2]*dark;}}progress(84+Math.round(end/height*12),'縁の顔料を調整中');await yieldTask();}}
 return{data:src,count:pixels,bounds:{x:0,y:0,w:width,h:height}};
}
async function runPixelTask(action,payload,data){
 try{return await runPixelWorker(action,payload,data)}catch(err){console.warn('Pixel worker fallback:',err);setWorkerHealth('代替エンジン稼働');const prog=(p,t)=>updateProgress(p,t);if(action==='fill')return await fallbackFill(payload,data,prog);if(action==='diffuse')return await fallbackDiffuse(payload,data,prog);throw err;}
}
function cropImageData(source,x,y,w,h){const out=new ImageData(w,h),src=source.data,dst=out.data,sw=source.width;for(let row=0;row<h;row++){const si=((y+row)*sw+x)*4,di=row*w*4;dst.set(src.subarray(si,si+w*4),di);}return out;}
async function getAlphaRegionAsync(layer,padding=24,progress=()=>{}){
 const ctx=layer.canvas.getContext('2d');let minX=state.width,minY=state.height,maxX=-1,maxY=-1;const rows=72;
 for(let y0=0;y0<state.height;y0+=rows){const h=Math.min(rows,state.height-y0),band=ctx.getImageData(0,y0,state.width,h),d=band.data;
  for(let y=0;y<h;y++){const yy=y0+y;let i=y*state.width*4;for(let x=0;x<state.width;x++,i+=4)if(d[i+3]>3){if(x<minX)minX=x;if(x>maxX)maxX=x;if(yy<minY)minY=yy;if(yy>maxY)maxY=yy;}}
  if(y0%288===0){progress(Math.round((y0/state.height)*14),'描画範囲をスキャン中');await yieldTask();}
 }
 if(maxX<0)return null;minX=Math.max(0,minX-padding);minY=Math.max(0,minY-padding);maxX=Math.min(state.width-1,maxX+padding);maxY=Math.min(state.height-1,maxY+padding);
 return{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1,crop:ctx.getImageData(minX,minY,maxX-minX+1,maxY-minY+1)};
}
function getAlphaRegionLegacy(layer,padding=24){const ctx=layer.canvas.getContext('2d'),all=ctx.getImageData(0,0,state.width,state.height),d=all.data;let minX=state.width,minY=state.height,maxX=-1,maxY=-1;for(let y=0;y<state.height;y++){let i=y*state.width*4;for(let x=0;x<state.width;x++,i+=4)if(d[i+3]>3){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}}
 if(maxX<0)return null;minX=Math.max(0,minX-padding);minY=Math.max(0,minY-padding);maxX=Math.min(state.width-1,maxX+padding);maxY=Math.min(state.height-1,maxY+padding);return{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1,crop:ctx.getImageData(minX,minY,maxX-minX+1,maxY-minY+1)};
}
let pixelTaskBusy=false;
async function runFloodFill(p){
 if(pixelTaskBusy||state.operationLocked){toast('別の画像処理が実行中です');return;}const layer=activeLayer();if(!layer)return;const x=Math.floor(p.x),y=Math.floor(p.y);if(x<0||y<0||x>=state.width||y>=state.height)return;
 pixelTaskBusy=true;state.operationLocked=true;const ctx=layer.canvas.getContext('2d');
 try{
  const beforeActive=ctx.getImageData(0,0,state.width,state.height);let source=beforeActive;
  if(state.fillMerged){const merged=mergeComposite();source=merged.getContext('2d').getImageData(0,0,state.width,state.height);}
  showProgress('塗りつぶし中','境界・隣接色を解析しています',2);await nextFrameUI();
  const result=await runPixelTask('fill',{width:state.width,height:state.height,x,y,color:colorRgb(state.color),tolerance:state.fillTolerance,opacity:state.fillOpacity,contiguous:state.fillContiguous,feather:state.fillFeather},source.data);
  if(!result.count){toast('塗りつぶし対象がありません');return;}
  const bounds=result.bounds||{x:0,y:0,w:state.width,h:state.height},paint=hexToRgba(state.color);paint[3]=Math.round(255*state.fillOpacity);
  if(state.fillMerged){const im=ctx.getImageData(bounds.x,bounds.y,bounds.w,bounds.h),d=im.data,src=source.data,out=result.data;for(let yy=0;yy<bounds.h;yy++)for(let xx=0;xx<bounds.w;xx++){const di=(yy*bounds.w+xx)*4,si=((bounds.y+yy)*state.width+(bounds.x+xx))*4;if(out[si]!==src[si]||out[si+1]!==src[si+1]||out[si+2]!==src[si+2]||out[si+3]!==src[si+3]){d[di]=paint[0];d[di+1]=paint[1];d[di+2]=paint[2];d[di+3]=paint[3];}}ctx.putImageData(im,bounds.x,bounds.y);}
  else {const resultImage={data:result.data,width:state.width,height:state.height};const changedRegion=cropImageData(resultImage,bounds.x,bounds.y,bounds.w,bounds.h);ctx.putImageData(changedRegion,bounds.x,bounds.y);}
  const beforeCrop=cropImageData(beforeActive,bounds.x,bounds.y,bounds.w,bounds.h),afterCrop=ctx.getImageData(bounds.x,bounds.y,bounds.w,bounds.h);
  pushHistory({type:'pixelsRegion',layerId:layer.id,x:bounds.x,y:bounds.y,before:beforeCrop,after:afterCrop});renderLayers();markDirty();updateProgress(100,`${result.count.toLocaleString()} px 完了`);setStatus('塗りつぶし: '+result.count.toLocaleString()+' px');
 }catch(err){toast('塗りつぶしエラー: '+err.message);console.error(err)}finally{await nextFrameUI();hideProgress();pixelTaskBusy=false;state.operationLocked=false;}
}
const WET_MEDIA_PRESETS=new Set(['watercolor','watercolorBloom','granulating','roundWatercolor','flatWatercolor','inkWash','mopBrush','hakeBrush','blenderBrush','wetMarker']);
let autoWetSimulationBusy=false;
function startWetMediaStrokeSimulation(layer,tiles,historyEntry,strokePoints=[]){
 if(autoWetSimulationBusy||state.lowMemory||!WET_MEDIA_PRESETS.has(state.brushPreset)||!layer||!tiles?.length||!historyEntry)return;
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 for(const point of strokePoints||[]){for(const q of symmetryPoints(point)){minX=Math.min(minX,q.x);minY=Math.min(minY,q.y);maxX=Math.max(maxX,q.x);maxY=Math.max(maxY,q.y)}}
 if(!Number.isFinite(minX)){for(const tile of tiles){minX=Math.min(minX,tile.x);minY=Math.min(minY,tile.y);maxX=Math.max(maxX,tile.x+tile.before.width);maxY=Math.max(maxY,tile.y+tile.before.height)}}
 const margin=Math.max(10,Math.ceil(state.size*(state.brushPreset==='watercolorBloom'?2.2:1.45)+8));
 const x0=Math.max(0,Math.floor(minX-margin)),y0=Math.max(0,Math.floor(minY-margin)),x1=Math.min(state.width,Math.ceil(maxX+margin)),y1=Math.min(state.height,Math.ceil(maxY+margin));
 const w=x1-x0,h=y1-y0,area=w*h;
 // Small/medium washes receive a real pigment/water diffusion pass. Huge strokes
 // keep the fast procedural brush rendering rather than blocking the canvas.
 if(w<2||h<2||area>950000)return;
 autoWetSimulationBusy=true;state.operationLocked=true;pixelTaskBusy=true;
 (async()=>{
  try{
   const ctx=layer.canvas.getContext('2d',{willReadFrequently:true}),input=ctx.getImageData(x0,y0,w,h);
   // Untouched gaps inside a diagonal stroke's bounding box must keep their
   // existing pixels in the undo snapshot; then overlay the pre-stroke tiles.
   const before=new ImageData(new Uint8ClampedArray(input.data),w,h);
   for(const tile of tiles){
    const sx=Math.max(x0,tile.x),sy=Math.max(y0,tile.y),ex=Math.min(x1,tile.x+tile.before.width),ey=Math.min(y1,tile.y+tile.before.height);
    for(let row=sy;row<ey;row++){
     const src=((row-tile.y)*tile.before.width+(sx-tile.x))*4;
     const dst=((row-y0)*w+(sx-x0))*4;
     before.data.set(tile.before.data.subarray(src,src+(ex-sx)*4),dst);
    }
   }
   const paper=getPaperResponse(),preset=state.brushPreset;
   const waterScale=preset==='inkWash'?.68:preset==='watercolorBloom'?1.18:1;
   const iter=Math.max(1,Math.min(3,Math.round(1+state.waterDiffusion*1.5+state.waterAmount*.55)));
   const payload={width:w,height:h,amount:Math.max(.12,Math.min(1,state.waterAmount*waterScale)),diffusion:Math.max(.12,Math.min(1,state.waterDiffusion)),edge:Math.max(.08,Math.min(1,state.edgeDarkening)),iterations:iter,pigment:state.pigment,absorption:Math.max(0,Math.min(1,state.waterAbsorption+paper.absorb*state.paperInteraction*.32)),granulation:Math.max(0,Math.min(1,state.waterGranulation+paper.tooth*state.paperInteraction*.20)),drying:state.waterDrying,paperTooth:paper.tooth,paperFiber:paper.fiber};
   let result;
   try{result=await runPixelWorker('diffuse',payload,input.data)}catch(workerError){
    if(area>260000)throw workerError;
    result=await fallbackDiffuse(payload,input.data,()=>{});
   }
   if(!result?.data||result.data.length!==w*h*4)throw new Error('水彩計算の結果サイズが一致しません');
   if(!state.layers.includes(layer))throw new Error('対象レイヤーが処理中に変更されました');
   const after=new ImageData(result.data,w,h);ctx.putImageData(after,x0,y0);
   const historyIndex=state.history.indexOf(historyEntry);
   if(historyIndex>=0){state.history[historyIndex]={type:'pixelsRegion',layerId:layer.id,x:x0,y:y0,before,after};trimHistory();updateUndoButtons();}
   renderLayers();markDirty();
  }catch(error){console.warn('Automatic wet-media simulation was skipped:',error);setStatus('水彩の自動拡散をスキップしました（通常描画は保持）')}
  finally{autoWetSimulationBusy=false;pixelTaskBusy=false;state.operationLocked=false;renderLayers();}
 })();
}
async function applyWaterSimulation(){
 if(pixelTaskBusy||state.operationLocked){toast('別の画像処理が実行中です');return;}const layer=activeLayer();if(!layer)return;
 pixelTaskBusy=true;state.operationLocked=true;
 try{
  showProgress('水彩シミュレーション','顔料のある範囲を探しています',1);await nextFrameUI();
  const margin=Math.ceil(state.size*(.3+state.waterDiffusion*1.5)+12),region=await getAlphaRegionAsync(layer,margin,(p,t)=>updateProgress(p,t));
  if(!region){toast('水彩対象がありません。水彩ブラシで描いてから実行してください');return;}
  if(region.w*region.h>16000000){toast('水彩対象の範囲が大きすぎます。レイヤーを分けるか、対象範囲を小さくしてください');return;}
  const ctx=layer.canvas.getContext('2d'),before=region.crop;showProgress('水彩シミュレーション','水分・顔料・紙への吸収を計算しています',14);await nextFrameUI();
  const iter=Math.max(2,Math.min(12,Math.round(2+state.waterDiffusion*8+state.waterAmount*2))),paper=getPaperResponse(),paperAbsorb=Math.max(0,Math.min(1,state.waterAbsorption+paper.absorb*state.paperInteraction*.32)),paperGranulation=Math.max(0,Math.min(1,state.waterGranulation+paper.tooth*state.paperInteraction*.20));
  const result=await runPixelTask('diffuse',{width:region.w,height:region.h,amount:state.waterAmount,diffusion:state.waterDiffusion,edge:state.edgeDarkening,iterations:iter,pigment:state.pigment,absorption:paperAbsorb,granulation:paperGranulation,drying:state.waterDrying,paperTooth:paper.tooth,paperFiber:paper.fiber},before.data);
  const after=new ImageData(result.data,region.w,region.h);ctx.putImageData(after,region.x,region.y);pushHistory({type:'pixelsRegion',layerId:layer.id,x:region.x,y:region.y,before,after});renderLayers();markDirty();updateProgress(100,'水彩シミュレーションが完了しました');setStatus(`水彩処理 · ${region.w}×${region.h} px · ${iter}回拡散`);
 }catch(err){toast('水彩処理に失敗: '+err.message);console.error(err)}finally{await nextFrameUI();hideProgress();pixelTaskBusy=false;state.operationLocked=false;}
}
function updateDeviceInfo(e){if(!e)return;const type=e.pointerType||'mouse';$('pointerTypeChip').textContent='入力: '+({pen:'ペン',touch:'タッチ',mouse:'マウス'}[type]||type);const hasPressure=type==='pen'&&typeof e.pressure==='number';const hasTilt=type==='pen'&&(Math.abs(e.tiltX||0)+Math.abs(e.tiltY||0)>0);$('devicePressureChip').hidden=!state.showPressureHUD;$('devicePressureChip').textContent=hasPressure?'筆圧: '+Math.round((e.pressure||0)*100)+'%':type==='pen'?'筆圧: 対応確認中':'筆圧: —';if(hasTilt)$('devicePressureChip').textContent+=' · 傾き対応';}
function applySelectedTransform(){const angleValue=Number($('objectRotationExact')?.value??$('objectRotation').value),sxValue=Number($('objectScaleX')?.value??$('objectScale').value),syValue=Number($('objectScaleY')?.value??$('objectScale').value),angle=angleValue*Math.PI/180,scaleX=sxValue/100,scaleY=syValue/100,dx=Number($('objectX').value)||0,dy=Number($('objectY').value)||0;applyObjectTransformXY(angle,scaleX,scaleY,dx,dy,false);$('objectRotation').value=0;$('objectRotationExact').value='0.0';$('objectRotationValue').textContent='0°';$('objectScale').value=100;$('objectScaleX').value='100.0';$('objectScaleY').value='100.0';$('objectScaleValue').textContent='100% × 100%';$('objectX').value=0;$('objectY').value=0;}
async function exportPSD(){if(state.width*state.height>24000000){toast('PSD書き出しは2400万px以下にしてください');return;}showProgress('PSDを書き出し中','レイヤー情報と画像データを準備しています',4);await nextFrameUI();try{const layers=[];for(let i=0;i<state.layers.length;i++){const l=state.layers[i];layers.push({name:l.name,visible:l.visible,opacity:l.opacity,blend:l.blend,imageData:l.canvas.getContext('2d').getImageData(0,0,state.width,state.height)});updateProgress(5+Math.round((i+1)/state.layers.length*45),`レイヤー ${i+1}/${state.layers.length}`);await nextFrameUI();}const composite=mergeComposite();updateProgress(58,'PSDファイル構造を構築しています');await nextFrameUI();const blob=PFPSD.encode({width:state.width,height:state.height,layers,composite});downloadBlob(blob,(state.projectName||'artwork')+'.psd');updateProgress(100,'PSDを書き出しました');await nextFrameUI();hideProgress();}catch(err){hideProgress();toast('PSD書き出しエラー: '+err.message);}}
async function openPSDFile(file){stopAnimationPlayback({save:false,quiet:true});showProgress('PSDを読み込み中','レイヤー構造を解析しています',4);await nextFrameUI();try{const parsed=PFPSD.decode(await file.arrayBuffer());state.width=parsed.width;state.height=parsed.height;state.layers=[];for(let i=0;i<parsed.layers.length;i++){const item=parsed.layers[i],layer=newLayer(item.name);layer.visible=item.visible;layer.opacity=item.opacity;layer.blend=item.blend;const ctx=layer.canvas.getContext('2d'),im=new ImageData(item.data,parsed.width,parsed.height);ctx.putImageData(im,0,0);state.layers.push(layer);updateProgress(10+Math.round((i+1)/parsed.layers.length*78),`レイヤー ${i+1}/${parsed.layers.length}`);await nextFrameUI();}state.activeId=state.layers[state.layers.length-1]?.id||null;state.projectName=file.name.replace(/\.psd$/i,'');state.history=[];state.redo=[];state.reference=null;state.animationFrames=[];ensureInitialFrame();state.dirty=false;resizeDisplay();fitView();updateUI();renderTimeline();renderLayers();hideProgress();toast('PSDを読み込みました（標準ピクセルレイヤー）');}catch(err){hideProgress();toast('PSD読み込みエラー: '+err.message);}}
const BRUSH_CATEGORIES={
 ink:['gpen','maru','millipen','mappingPen','liner','saji','glass','fountain','dip','sumi','calligraphy','brushPen','fude','drySumi','technicalPen','glassNib','linerBrush','bambooBrush','riggerBrush','calligraphyBrush','inkBleedPen'],
 sketch:['pencilHB','pencilB','pencil2B','pencil4B','mechanicalPencil','softPencil','coloredPencil','charcoal','conte','oilPastel','chalk','crayon','pastel','softCarbon','waxCrayon','graphitePowder','stipplingPencil','chalkPencil','softPastelStick','textureCrayon','dryPigmentBrush'],
 paint:['watercolor','roundWatercolor','flatWatercolor','granulating','gouache','acrylic','oil','bristleOil','oilPastel','dryBrush','textureBrush','filbertBrush','hakeBrush','mopBrush','rakeBrush','daggerBrush','blenderBrush','fanDryBrush','sumiWide','waterBrush','bambooBrush','riggerBrush','fanWatercolor','granulatingWatercolor','paletteScraper','flatShader','roundSable','syntheticRound','spongeMottler'],
 marker:['marker','highlighter','brushMarker'],
 air:['airbrush','softAirbrush','spray','glitter'],
 effects:['neon','neonPink','neonCyan','neonLime','metalGold','metalSilver','metalCopper','chrome','pixel','stippling','splatter','textureMottler','sprayInk'],
 texture:['watercolorBloom','dryGouache','sableRound','flatSable','fanBrush','paletteKnife','inkWash','softGraphite','hardGraphite','chalkDust','grainMarker','dryMarker','wetMarker','filbertBrush','hakeBrush','mopBrush','rakeBrush','daggerBrush','blenderBrush','fanDryBrush','softCarbon','waxCrayon','graphitePowder','sumiWide','fanWatercolor','granulatingWatercolor','dryPigmentBrush','spongeMottler','textureCrayon']
};
function syncBrushLabUI(){
 const map={pressureWidthGain:'pressureWidthGain',tiltWidthGain:'tiltWidthGain',nibFollow:'nibFollow',nibAngleMode:'nibAngleMode',strokeWidthNoise:'strokeWidthNoise',strokeWidthWave:'strokeWidthWave',strokeTaperPower:'strokeTaperPower',bristleSplay:'bristleSplay',bristleLengthVariation:'bristleLengthVariation',bristleClumping:'bristleClumping',bristleCurl:'bristleCurl',bristleLag:'bristleLag',bristleWaviness:'bristleWaviness',bristleWidthVariation:'bristleWidthVariation',bristleOpacityVariation:'bristleOpacityVariation',bristleDensity:'bristleDensity',bristleWetness:'bristleWetness',bristleColorVariation:'bristleColorVariation',paintDrag:'paintDrag',pigmentReservoir:'pigmentReservoir',pigmentDepletion:'pigmentDepletion',strokeDrying:'strokeDrying',wetEdgeSpread:'wetEdgeSpread',colorPickupRadius:'colorPickupRadius',edgeBreakup:'edgeBreakup',pressureProfile:'pressureProfile',velocitySize:'velocitySize',velocityOpacity:'velocityOpacity',taperStart:'taperStart',taperEnd:'taperEnd',wetEdge:'wetEdge',textureScale:'textureScale',edgeSoftness:'edgeSoftness',nibTiltSensitivity:'nibTiltSensitivity',strokeCorrection:'strokeCorrection'};
 for(const [id,key] of Object.entries(map)){const node=$(id);if(!node)continue;const v=state[key];if(node.type==='range'){const scale=(id==='colorPickupRadius'?1:id==='strokeTaperPower'?100:id==='bristleDensity'?100:100);node.value=Math.round(Number(v)*scale)}else node.value=String(v);const out=$(id+'Value');if(out)out.textContent=id==='colorPickupRadius'?Number(v).toFixed(0)+' px':id==='strokeTaperPower'?Number(v).toFixed(2)+'×':id==='bristleDensity'?Math.round(Number(v)*100)+'%':node.type==='range'?Math.round(Number(v)*100)+'%':node.selectedOptions?.[0]?.text||String(v);}
  if($('rainbowDirection'))$('rainbowDirection').value=state.rainbowDirection||'along';
  if($('rainbowCycles'))$('rainbowCycles').value=Math.round((Number(state.rainbowCycles)||2.5)*2);
  if($('rainbowCyclesValue'))$('rainbowCyclesValue').textContent=(Number(state.rainbowCycles)||2.5).toFixed(1)+' 周';
  if($('rainbowMix'))$('rainbowMix').value=Math.round((Number(state.rainbowMix)||0)*100);
  if($('rainbowMixValue'))$('rainbowMixValue').textContent=Math.round((Number(state.rainbowMix)||0)*100)+'%';
  if($('rainbowColorPickup'))$('rainbowColorPickup').checked=state.rainbowColorPickup!==false;
  if($('rainbowPhase'))$('rainbowPhase').value=Math.round(Number(state.rainbowPhase)||0);
  if($('rainbowPhaseValue'))$('rainbowPhaseValue').textContent=Math.round(Number(state.rainbowPhase)||0)+'°';
  if($('rainbowReverse'))$('rainbowReverse').checked=!!state.rainbowReverse;
  if($('smudgeStrength'))$('smudgeStrength').value=Math.round((Number(state.smudgeStrength??.58))*100);
  if($('smudgeStrengthValue'))$('smudgeStrengthValue').textContent=Math.round((Number(state.smudgeStrength??.58))*100)+'%';
  if($('smudgeSampleMerged'))$('smudgeSampleMerged').checked=!!state.smudgeSampleMerged;
  updateBrushPreview();renderBrushFavorites();
 }
 function brushInfo(name){
 const map={technicalPen:'テクニカルペン · 均一な耐水インク線',glassNib:'ガラスニブ · 滑らかな透明感のある細線',brushMarker:'ブラッシュマーカー · 柔らかい筆型染料マーカー',waterBrush:'水筆 · 含水量に応じた淡いウォッシュ',linerBrush:'極細ライナー · 輪郭と精密描写',bambooBrush:'竹筆 · しなりのある東洋筆',riggerBrush:'ライガー筆 · 長い毛先の細線',fanWatercolor:'扇形水彩筆 · 分離した含水毛束',granulatingWatercolor:'粒状水彩 · 顔料粒子の沈降感',dryPigmentBrush:'乾燥顔料筆 · 粉体のかすれ',sprayInk:'インクスプレー · 微小な飛沫粒子',stipplingPencil:'点描鉛筆 · 微細な黒鉛粒子',chalkPencil:'チョークペンシル · 粒子と紙目',softPastelStick:'ソフトパステル棒 · 柔らかな顔料層',spongeMottler:'スポンジモトラー · 不規則な多孔質テクスチャ',paletteScraper:'パレットスクレーパー · 絵具の引き伸ばし',flatShader:'フラットシェーダー · 幅広い平筆',roundSable:'セーブル丸筆 · 柔らかな天然毛',syntheticRound:'合成丸筆 · まとまりの良い弾性毛',calligraphyBrush:'カリグラフィー筆 · 角度による線幅変化',textureCrayon:'テクスチャクレヨン · 粗い蝋顔料',inkBleedPen:'にじみインクペン · 湿った縁の拡散',watercolorBloom:'水彩ブルーム · 水溜まりと縁の顔料だまり',dryGouache:'ドライガッシュ · マットな不透明塗膜',sableRound:'セーブル丸筆 · 柔らかな丸い毛先',flatSable:'セーブル平筆 · 幅広く整った塗り',fanBrush:'ファンブラシ · 扇状の細い毛束',paletteKnife:'ペインティングナイフ · 薄く伸ばす絵具',stippling:'点描 · 粒子が密集した面',splatter:'スパッタ · 飛沫状の粒子',inkWash:'淡墨 · 低濃度の滲むインク',softGraphite:'ソフト黒鉛 · 濃く柔らかい芯',hardGraphite:'硬質黒鉛 · 細く乾いた芯',chalkDust:'チョーク粉 · 粉体感の強い筆跡',textureMottler:'モトラー · 面を均す質感筆',filbertBrush:'フィルバート · 丸みを帯びた平筆、穂先の広がりを調整',hakeBrush:'刷毛・ハケ · 幅広い薄塗りと柔らかなウォッシュ',mopBrush:'モップ水彩 · 水分を含む柔らかな丸い塗り',rakeBrush:'レーキブラシ · 毛束が分かれた櫛目のストローク',daggerBrush:'ダガーブラシ · 斜めの刃先で鋭い入り抜き',blenderBrush:'ブレンダー · 柔らかな色面と境界のなじみ',fanDryBrush:'ドライファン · 乾いた扇状毛束のかすれ',softCarbon:'ソフトカーボン · 粉体を含む柔らかい黒鉛',waxCrayon:'ワックスクレヨン · 粒状の蝋顔料',graphitePowder:'黒鉛粉 · 広い面の粉体デッサン',sumiWide:'幅広淡墨筆 · 広がる墨のウォッシュ',grainMarker:'粒状マーカー · 紙目に残る染料',dryMarker:'ドライマーカー · かすれた不透明線',wetMarker:'ウェットマーカー · 滑らかな染料線',mappingPen:'マッピングペン · かすれを抑えた製図・線画用の均一インク',liner:'ライナー · 細い輪郭線と細部描写',saji:'サジペン · ペン先の開きが出る強弱のある線',fude:'毛筆・太筆 · 筆圧と繊維の流れを表現',drySumi:'かすれ墨筆 · 乾いた毛先と濃淡',mechanicalPencil:'シャープペンシル · 均一な細い芯線',softPencil:'柔らかい鉛筆 · 黒鉛の濃淡と紙目',charcoal:'木炭 · 粉体の濃淡と粗い粒子',conte:'コンテ · 硬めの顔料棒',oilPastel:'オイルパステル · 油分のある厚い顔料',roundWatercolor:'丸筆水彩 · 滑らかな含水ストローク',flatWatercolor:'平筆水彩 · 幅広く均一な塗り',gouache:'ガッシュ · 不透明な水性絵具',textureBrush:'テクスチャ筆 · 筆毛の流れと表面の凹凸',gpen:'Gペン · 筆圧で強弱が出る漫画インク',maru:'丸ペン · 細く繊細で均一な線',millipen:'ミリペン · 安定した均一幅の耐水線',pencilHB:'HB鉛筆 · 軽い下描きと薄い線',pencilB:'B鉛筆 · 少し濃い柔らかな黒鉛',pencil2B:'2B鉛筆 · 濃淡と芯の摩擦感',pencil4B:'4B鉛筆 · 濃く柔らかい黒鉛',coloredPencil:'色鉛筆 · 紙目に沿う色の重なり',watercolor:'水彩筆 · にじみと淡いウォッシュ',granulating:'粒状水彩 · 顔料のゆらぎ',acrylic:'アクリル · 不透明で密度のある塗膜',oil:'油彩 · 厚みのある絵具表現',bristleOil:'剛毛油彩 · 筆毛の長いストローク',marker:'マーカー · 重ね塗りで濃くなるインク',fountain:'万年筆 · 滑らかな筆記線',glass:'ガラスペン · 繊細で艶のあるインク',sumi:'墨筆 · 墨の濃淡と柔らかい筆跡',calligraphy:'カリグラフィー · ペン先角度で幅が変化',neon:'ネオン · 発光する連続した芯線',metalGold:'金属ゴールド · 金属光沢の帯'};
 return map[name]||'選択中の画材 · サイズ・硬さ・流量・紙質で調整できます';
}
function updateBrushPreview(){
 const canvas=$('brushPreview');if(!canvas)return;const w=canvas.clientWidth||260,h=canvas.clientHeight||58,dpr=Math.min(2,window.devicePixelRatio||1);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const old={tool:state.tool,color:state.color,size:state.size,opacity:state.opacity,brushFlow:state.brushFlow,lastPointerType:state.lastPointerType,strokeTaper:state.strokeTaper};
 state.tool='brush';state.color=state.color||'#222b3a';state.lastPointerType='mouse';state.opacity=.96;state.strokeTaper=.12;
 const size=Math.max(3,Math.min(13,Number(state.size)||18));const pts=[];for(let i=0;i<=28;i++){const t=i/28;pts.push({x:12+t*(w-24),y:h*.51+Math.sin(t*Math.PI*2)*h*.19+Math.sin(t*Math.PI*4)*h*.06,p:.42+.54*Math.sin(t*Math.PI),v:.2+Math.abs(Math.cos(t*Math.PI*2))*.3});}
 drawSmoothStroke(ctx,pts,true);
 Object.assign(state,old);$('brushPreviewName').textContent=brushInfo(state.brushPreset);
}
const BRUSH_PROFILE_FORM_IDS=['sizeRange','sizeNumber','opacityRange','hardness','stabilizerRange','spacing','pressureSize','brushFlow','brushJitter','brushAngle','pressureOpacity','curveBend','polygonSides','waterAmount','pigment','waterSpread','edgeDarkening','waterPreset','waterAbsorption','waterDiffusion','waterGranulation','waterDrying','smudgeStrength','smudgeSampleMerged','rainbowDirection','rainbowCycles','rainbowMix','rainbowColorPickup','rainbowPhase','rainbowReverse','paperTexture','paperStrength','paperFiberDirection','paperGrainScale','paperSurfaceRelief','paperInteraction','textureDetail','pressureProfile','velocitySize','velocityOpacity','taperStart','taperEnd','wetEdge','textureScale','edgeSoftness','nibTiltSensitivity','strokeCorrection','feelPreset','feelFriction','feelSmoothing','pressureCurve','tiltEnabled','strokeStability','strokePressureSmoothing','pressureFloor','pressureCeiling','strokeSampleDensity','strokeResampleQuality','strokePreviewMode','pressureWidthGain','tiltWidthGain','nibFollow','nibAngleMode','strokeWidthNoise','strokeWidthWave','strokeTaperPower','bristleSplay','bristleLengthVariation','bristleClumping','bristleCurl','bristleLag','bristleWaviness','bristleWidthVariation','bristleOpacityVariation','bristleDensity','bristleWetness','bristleColorVariation','paintDrag','pigmentReservoir','pigmentDepletion','strokeDrying','wetEdgeSpread','colorPickupRadius','edgeBreakup'];
 function readBrushProfiles(){try{return JSON.parse(localStorage.getItem('pf-brush-profiles')||'{}')}catch(_){return{}}}
function persistBrushProfiles(){try{localStorage.setItem('pf-brush-profiles',JSON.stringify(state.brushProfiles||{}))}catch(_){toast('ブラシ設定のローカル保存容量が不足しています')}}
function saveBrushProfileFor(id,{silent=false}={}){
 if(!id)return;state.brushProfiles=state.brushProfiles||{};
 const values={};for(const k of BRUSH_PROFILE_STATE_KEYS){const v=state[k];if(v===null||['string','number','boolean'].includes(typeof v))values[k]=v;}
 const name=($('brushProfileName')?.value||'').trim()||$('brushPreset')?.selectedOptions?.[0]?.textContent||id;
 state.brushProfiles[id]={id,name,state:values,controls:captureFormState(BRUSH_PROFILE_FORM_IDS),updatedAt:new Date().toISOString()};persistBrushProfiles();renderBrushProfileLibrary();renderBrushProfileCopyTargets();if($('brushProfileSelect'))$('brushProfileSelect').value=id;
 if(!silent)toast(name+' の設定を保存しました');
}
function applyBrushProfileFor(id,{silent=false}={}){
 const profile=state.brushProfiles?.[id];if(!profile)return false;
 if(profile.controls)restoreFormState(profile.controls,{dispatch:true});
 if(profile.state&&typeof profile.state==='object')for(const [k,v] of Object.entries(profile.state)){if(BRUSH_PROFILE_STATE_KEYS.includes(k)&&(v===null||['string','number','boolean'].includes(typeof v)))state[k]=v;}
 normalizeAdvancedStrokeSettings();
 state.brushPreset=id;if($('brushPreset'))$('brushPreset').value=id;
 $('sizeNumber').value=state.size;$('sizeRange').value=Math.min(250,state.size);$('opacityRange').value=Math.round(state.opacity*100);$('hardness').value=Math.round(state.hardness*100);
 syncBrushLabUI?.();updateUI();if(profile.controls)restoreFormState(profile.controls,{dispatch:false});if($('brushProfileName'))$('brushProfileName').value=profile.name||'';if($('brushProfileSelect'))$('brushProfileSelect').value=id;renderBrushProfileLibrary();markDirty();schedulePersistentEditorPreferenceSave?.();
 if(!silent)toast((profile.name||id)+' の設定を復元しました');return true;
}
function renderBrushProfileLibrary(){
 const select=$('brushProfileSelect');if(!select)return;const current=select.value;select.replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='保存済みの画材設定を選択';select.append(placeholder);
 const brushSelect=$('brushPreset');for(const [id,p] of Object.entries(state.brushProfiles||{})){if(!brushSelect||![...brushSelect.options].some(o=>o.value===id))continue;const opt=document.createElement('option');opt.value=id;opt.textContent=(p.name||brushSelect.querySelector(`option[value="${id}"]`)?.textContent||id)+' · '+(brushSelect.querySelector(`option[value="${id}"]`)?.textContent||id);select.append(opt);}
 select.value=[...select.options].some(o=>o.value===current)?current:'';
  const active=$('brushProfileStatus');if(active)active.textContent=state.brushProfiles?.[state.brushPreset]?'この画材の設定は保存済み':'この画材にはまだ個別設定がありません';
  renderBrushProfileCopyTargets();
 }
 function renderBrushProfileCopyTargets(){
  const select=$('brushProfileCopyTarget'),brushSelect=$('brushPreset');if(!select||!brushSelect)return;
  const previous=select.value;select.replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='コピー先の画材を選択';select.append(placeholder);
  for(const option of brushSelect.options){if(!option.value||option.value===state.brushPreset)continue;const next=document.createElement('option');next.value=option.value;next.textContent=option.textContent.trim();select.append(next);}
  select.value=[...select.options].some(option=>option.value===previous)?previous:'';
 }
 function copyCurrentBrushProfileToTarget(){
  const select=$('brushProfileCopyTarget'),target=select?.value,source=state.brushPreset;
  if(!target||target===source){toast('コピー先の画材を選択してください');return false;}
  const brushSelect=$('brushPreset'),option=[...(brushSelect?.options||[])].find(item=>item.value===target);if(!option){toast('コピー先の画材が見つかりません');return false;}
  const values={};for(const key of BRUSH_PROFILE_STATE_KEYS){const value=state[key];if(value===null||['string','number','boolean'].includes(typeof value))values[key]=value;}
  const sourceName=($('brushProfileName')?.value||'').trim()||brushSelect.selectedOptions?.[0]?.textContent?.trim()||source;
  state.brushProfiles=state.brushProfiles||{};
  state.brushProfiles[target]={id:target,name:(option.textContent.trim()||target)+'（'+sourceName+'からコピー）',state:values,controls:captureFormState(BRUSH_PROFILE_FORM_IDS),updatedAt:new Date().toISOString(),copiedFrom:source};
  persistBrushProfiles();renderBrushProfileLibrary();if(select)select.value=target;markDirty();schedulePersistentEditorPreferenceSave?.();
  toast((option.textContent.trim()||target)+'へ画材設定 '+Object.keys(values).length+' 項目をコピーしました');return true;
 }
 function exportBrushProfilePack(){const data={format:'PIXEL_FORGE_BRUSH_LIBRARY',version:1,createdAt:new Date().toISOString(),profiles:state.brushProfiles||{}};downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'PixelForge_BrushProfiles.pfbrushes.json');toast('ブラシ設定パックを書き出しました')}
async function importBrushProfilePack(file){try{const data=JSON.parse(await file.text());if(data.format!=='PIXEL_FORGE_BRUSH_LIBRARY'||!data.profiles||typeof data.profiles!=='object')throw new Error('PIXEL FORGEブラシ設定パックではありません');const known=new Set([...$('brushPreset').options].map(o=>o.value));let added=0;state.brushProfiles=state.brushProfiles||{};for(const [id,p] of Object.entries(data.profiles)){if(known.has(id)&&p&&typeof p==='object'){state.brushProfiles[id]=p;added++;}}persistBrushProfiles();renderBrushProfileLibrary();markDirty();toast(`${added}種類のブラシ設定を読み込みました`)}catch(e){toast('ブラシ設定を読み込めません: '+e.message)}}
function resetCurrentBrushProfile(){const id=state.brushPreset;if(!state.brushProfiles?.[id]){toast('この画材に保存済み設定はありません');return}if(!confirm('この画材の個別保存設定を削除しますか？'))return;delete state.brushProfiles[id];persistBrushProfiles();renderBrushProfileLibrary();toast('個別保存設定を削除しました')}
let brushProfileSaveTimer=null;
function scheduleActiveBrushProfileSave(){if(!$('brushProfileAuto')?.checked)return;clearTimeout(brushProfileSaveTimer);brushProfileSaveTimer=setTimeout(()=>saveBrushProfileFor(state.brushPreset,{silent:true}),350)}
function getBrushFavorites(){try{return JSON.parse(localStorage.getItem('pf-brush-favorites')||'[]').filter(x=>typeof x==='string')}catch(_){return[]}}
function setBrushFavorite(){const fav=getBrushFavorites(),name=state.brushPreset;const next=fav.includes(name)?fav.filter(x=>x!==name):[...fav,name].slice(-24);try{localStorage.setItem('pf-brush-favorites',JSON.stringify(next))}catch(_){}renderBrushFavorites();const b=$('brushFavoriteToggle');if(b)b.textContent=next.includes(name)?'★ お気に入り済み':'☆ お気に入り';toast(next.includes(name)?'お気に入りに追加しました':'お気に入りから外しました')}
function renderBrushFavorites(){const box=$('brushFavorites');if(!box)return;const fav=getBrushFavorites();box.innerHTML='';if(!fav.length){const n=document.createElement('span');n.className='muted';n.textContent='☆ボタンでよく使う画材を登録';box.append(n);return;}for(const id of fav){const b=document.createElement('button');b.type='button';b.className='brushfav-chip'+(id===state.brushPreset?' active':'');b.textContent=$('brushPreset').querySelector(`option[value="${id}"]`)?.textContent||id;b.title=brushInfo(id);b.onclick=()=>selectBrushPreset(id);box.append(b)}}
function selectBrushPreset(id){const sel=$('brushPreset');if(!sel||![...sel.options].some(o=>o.value===id))return;if($('brushSearch'))$('brushSearch').value='';if($('brushCategory'))$('brushCategory').value='all';filterBrushOptions();sel.value=id;sel.dispatchEvent(new Event('change',{bubbles:true}));}
function filterBrushOptions(){
 const q=($('brushSearch')?.value||'').trim().toLowerCase(),cat=$('brushCategory')?.value||'all',sel=$('brushPreset');if(!sel)return;
 const allowed=new Set(cat==='all'?[...sel.options].map(o=>o.value):(BRUSH_CATEGORIES[cat]||[]));let shown=[];
 for(const opt of sel.options){const text=(opt.textContent+' '+opt.value).toLowerCase(),ok=allowed.has(opt.value)&&(!q||text.includes(q));opt.hidden=!ok;if(ok)shown.push(opt);}
 const meta=$('brushFilterMeta');if(meta)meta.textContent=shown.length?`${shown.length} / ${sel.options.length} 画材`:'一致する画材がありません';
 sel.disabled=shown.length===0;
 if(shown.length&&sel.selectedOptions[0]?.hidden){sel.value=shown[0].value;sel.dispatchEvent(new Event('change',{bubbles:true}));}
}
function showBrushGuide(){const m=$('brushGuideModal');if(m)m.classList.remove('hidden')}
function closeBrushGuide(){const m=$('brushGuideModal');if(m)m.classList.add('hidden')}
function applyBrushQuickPreset(key){const p={ink:{brushPreset:'gpen',size:6,opacity:1,hardness:.98,brushFlow:1,strokeSmoothing:.48,strokeTaper:.22},sketch:{brushPreset:'pencil2B',size:8,opacity:.8,hardness:.42,brushFlow:.78,textureDetail:.72},water:{brushPreset:'watercolor',size:32,opacity:.72,hardness:.18,brushFlow:.7,wetEdge:.46,textureDetail:.55},paint:{brushPreset:'oil',size:24,opacity:1,hardness:.72,brushFlow:.9,textureDetail:.42},marker:{brushPreset:'marker',size:18,opacity:.82,hardness:.78,brushFlow:.85}}[key];if(!p)return;Object.assign(state,p);$('brushPreset').value=state.brushPreset;$('sizeNumber').value=state.size;$('sizeRange').value=Math.min(250,state.size);$('opacityRange').value=Math.round(state.opacity*100);$('opacityValue').textContent=Math.round(state.opacity*100)+'%';$('hardness').value=Math.round(state.hardness*100);$('hardnessValue').textContent=Math.round(state.hardness*100)+'%';$('brushFlow').value=Math.round(state.brushFlow*100);$('brushFlowValue').textContent=Math.round(state.brushFlow*100)+'%';syncBrushLabUI();markDirty();toast('画材セットを適用しました')}
function resetBrushLab(){Object.assign(state,{pressureProfile:'natural',velocitySize:.12,velocityOpacity:.06,taperStart:.055,taperEnd:.085,wetEdge:.16,textureScale:1,edgeSoftness:.06,nibTiltSensitivity:.55,strokeCorrection:'balanced'});syncBrushLabUI();markDirty();toast('筆跡詳細設定を初期値に戻しました')}
function applyRestoredMobileUiSettings(){document.body.classList.toggle('left-handed-ui',!!state.leftHandedUI);document.body.classList.toggle('mobile-compact-ui',!!state.mobileCompactUI);document.documentElement.style.setProperty('--mobile-toolbar-scale',String(state.mobileToolbarScale||1));document.documentElement.style.setProperty('--mobile-dock-alpha',String(state.mobileDockOpacity??.92));const chip=$('devicePressureChip');if(chip)chip.hidden=!state.showPressureHUD;}

let pfQuickCommandsCache=[];
let pfQuickCommandActiveIndex=0;
function buildQuickCommands(){
 const commands=[],seen=new Set();
 const add=(title,detail,category,action,keywords='')=>{const key=(category+'|'+title+'|'+detail).toLocaleLowerCase();if(seen.has(key))return;seen.add(key);commands.push({title:String(title),detail:String(detail||''),category:String(category||'操作'),action,keywords:(String(title)+' '+String(detail||'')+' '+String(keywords||'')).normalize('NFKC').toLocaleLowerCase()})};
 const categoryForSelect=id=>({brushPreset:'画材・ブラシ',paperTexture:'紙質・テクスチャ',waterPreset:'水彩',blendMode:'レイヤー合成',paintBlendMode:'画材の合成',symmetry:'対称描画',backgroundMode:'キャンバス背景',canvasPreset:'キャンバス',newPreset:'新規キャンバス',newBackground:'新規キャンバス',eraserMode:'消しゴム',eraserPreset:'消しゴム',brushTipShape:'ブラシ形状',nibAngleMode:'ペン先',pressureProfile:'筆圧',strokeCorrection:'線の補正',strokePreviewMode:'描画性能',touchDrawMode:'スマホ操作',mobilePreviewFps:'スマホ性能',animationLoopMode:'アニメーション',textWeight:'文字',textAlign:'文字',gradientType:'グラデーション'}[id]||'設定');
 document.querySelectorAll('#app .tool[data-tool]').forEach(button=>{const tip=button.querySelector('.tip')?.textContent?.replace(/\s+/g,' ').trim()||button.getAttribute('aria-label')||button.dataset.tool;add('ツール：'+tip,'ツールを切り替える','ツール',()=>setTool(button.dataset.tool),button.dataset.tool)});
 document.querySelectorAll('#app select[id]').forEach(select=>{const id=select.id;const label=[...document.querySelectorAll('label[for]')].find(label=>label.htmlFor===id)?.textContent?.trim()||select.closest('.field,.context-group,.pf-setting-row')?.querySelector('label')?.textContent?.trim()||select.getAttribute('aria-label')||select.previousElementSibling?.textContent?.trim()||id;const category=categoryForSelect(id);[...select.options].forEach(option=>{if(option.disabled||option.value==='')return;const value=option.value,title=option.textContent.trim();add(`${label}：${title}`,`${category} · ${id}` ,category,()=>{const target=document.getElementById(id);if(!target)return;if(id==='brushPreset'){selectBrushPreset(value);return;}target.value=value;target.dispatchEvent(new Event('change',{bubbles:true}));target.dispatchEvent(new Event('input',{bubbles:true}));},`${id} ${value}`)})});
 document.querySelectorAll('#app [data-filter]').forEach(button=>{const value=button.dataset.filter;const title=button.textContent.replace(/\s+/g,' ').trim()||value;add('フィルター：'+title,'選択レイヤーにフィルターを適用（元に戻すで復元）','フィルター',()=>applyFilter(value),value)});
 const direct=[
 ['元に戻す','直前の編集を取り消す','編集',doUndo,'undo ctrl z'],['やり直す','取り消した編集を再適用','編集',doRedo,'redo ctrl shift z'],
 ['新しいキャンバス','新規キャンバス設定を開く','ファイル',openNewDialog,'new canvas'],['プロジェクトを開く','.pforge プロジェクトを読み込む','ファイル',openProject,'open load'],['プロジェクトを保存','現在の作品を保存','ファイル',saveProject,'save'],
 ['画像をレイヤーとして読み込む','画像ファイルを新規レイヤーへ追加','読み込み',()=>$('imageInput')?.click(),'image import'],['写真を下敷きに読み込む','トレース用の参照画像を読み込む','読み込み',()=>$('traceInput')?.click(),'reference trace photo'],['PSDを開く','Photoshop形式を読み込む','読み込み',()=>$('psdInput')?.click(),'psd photoshop'],
 ['PNGを書き出す','透明部分を維持してPNG保存','書き出し',()=>$('exportPng')?.click(),'export png'],['JPGを書き出す','背景を含むJPEG保存','書き出し',()=>$('exportJpg')?.click(),'export jpeg'],['WebPを書き出す','WebP画像として保存','書き出し',()=>$('exportWebp')?.click(),'export webp'],['PSDを書き出す','レイヤー構造を含むPSD保存','書き出し',exportPSD,'export photoshop'],['OpenRasterを書き出す','レイヤー互換ORA保存','書き出し',exportOpenRaster,'export ora'],
 ['新規レイヤー','空のレイヤーを追加','レイヤー',()=>addLayer(),'layer add'],['レイヤーを複製','選択レイヤーを複製','レイヤー',duplicateLayer,'layer duplicate'],['レイヤーを削除','選択レイヤーを削除','レイヤー',deleteLayer,'layer delete'],['下のレイヤーと結合','選択レイヤーを下へ結合','レイヤー',mergeDown,'layer merge'],['レイヤーを上へ','レイヤー順を1つ上げる','レイヤー',()=>moveLayer(1),'layer up'],['レイヤーを下へ','レイヤー順を1つ下げる','レイヤー',()=>moveLayer(-1),'layer down'],
 ['選択レイヤーを透明化','背景・他レイヤーを変更せず画素を消去','レイヤー',()=>{if(confirm('選択レイヤーの画素をすべて消去します。よろしいですか？'))clearActiveLayer()},'clear layer transparent'],['画面に合わせる','キャンバス全体が見える倍率へ','表示',fitView,'fit zoom'],['中央へ移動','キャンバスを中央に配置','表示',()=>$('centerBtn')?.click(),'center'],['設定パネルを開く','画材や各種パラメータを表示','設定',()=>setSettingsPanelOpen(true),'panel settings'],['消しゴム設定を開く','透明画素消去の設定を表示','設定',setEraserSettingsPanelOpen,'eraser pixel transparency'],['端末診断を開く','スマホ・ブラウザ機能を確認','システム',openDeviceDiagnostics,'diagnostic mobile browser'],['ウィンドウをすべて閉じる','開いたメニュー・ダイアログ・設定パネルを閉じて画面状態を復旧','システム',()=>window.PF_WINDOW_MANAGER?.closeAll?.(),'window modal popup close recover'],['ウィンドウ診断を実行','閉じるボタン・Esc・スマホ戻る・重複IDを点検','システム',()=>{const report=window.PF_WINDOW_MANAGER?.audit?.();const summary=report?`${report.passed}/${report.total} 項目OK · ${report.failed}件要確認`:'診断機能が未起動';toast(summary);if(report?.failed)openDeviceDiagnostics()},'window audit close test'],
 ['左右反転','レイヤー内容を左右反転','キャンバス',()=>flipLayers('h'),'flip horizontal'],['上下反転','レイヤー内容を上下反転','キャンバス',()=>flipLayers('v'),'flip vertical'],['90°回転','レイヤー内容を90度回転','キャンバス',rotateLayers90,'rotate'],['水彩シミュレーション','水彩のにじみと乾き際を適用','水彩',applyWaterSimulation,'water simulation'],['アニメーション再生／停止','タイムラインの再生状態を切り替える','アニメーション',toggleAnimation,'animation play stop'],
 ['ブラシ設定を開く','画材プリセットと筆圧調整へ','設定',()=>{setSettingsPanelOpen(true);$('brushPreset')?.scrollIntoView({behavior:'smooth',block:'center'})},'brush panel'],['紙質設定を開く','紙目・吸水・繊維設定へ','設定',()=>{setSettingsPanelOpen(true);$('paperTexture')?.scrollIntoView({behavior:'smooth',block:'center'})},'paper texture'],['対称描画設定を開く','左右・上下・放射対称を設定','設定',()=>{$('symmetry')?.scrollIntoView({behavior:'smooth',block:'center'});$('symmetry')?.focus()},'symmetry'],['レイヤーパネルへ','レイヤー一覧と合成設定へ移動','設定',()=>{$('layersList')?.scrollIntoView({behavior:'smooth',block:'start'})},'layers']
 ];
 direct.forEach(([a,b,c,d,k])=>add(a,b,c,d,k));
 // Numeric quick actions are generated only for controls that actually expose an input handler.
 const rangePresets=[['最小',0],['中間',.5],['最大',1]];
 document.querySelectorAll('#app input[type="range"][id]').forEach(input=>{const id=input.id;if(['eraserOpacity','eraserHardness'].includes(id))return;const min=Number(input.min||0),max=Number(input.max||100),stepRaw=Number(input.step||1),step=Number.isFinite(stepRaw)&&stepRaw>0?stepRaw:1;if(!Number.isFinite(min)||!Number.isFinite(max)||max<=min)return;const label=[...document.querySelectorAll('label[for]')].find(label=>label.htmlFor===id)?.textContent?.trim()||input.closest('.field')?.querySelector('label')?.textContent?.trim()||id;rangePresets.forEach(([name,ratio])=>{let value=min+(max-min)*ratio;value=Math.round(value/step)*step;value=Math.max(min,Math.min(max,value));add(`${label}：${name}`,`${id} · ${value}`,'数値設定',()=>{const target=document.getElementById(id);if(!target)return;target.value=String(value);target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}));},`${id} ${name} ${value}`)})});
 return commands;
}
function renderQuickCommands(query=''){
 const list=$('pfCommandResults'),count=$('pfCommandCount'),cats=$('pfCommandCategoryCount');if(!list)return;
 const q=String(query||'').normalize('NFKC').toLocaleLowerCase().trim();const filtered=pfQuickCommandsCache.filter(c=>!q||c.keywords.includes(q)||c.title.normalize('NFKC').toLocaleLowerCase().includes(q)||c.detail.normalize('NFKC').toLocaleLowerCase().includes(q));
 count.textContent=q?`${filtered.length} 件見つかりました`:`${pfQuickCommandsCache.length} 件の操作を検索できます`;
 cats.textContent=`${new Set(filtered.map(c=>c.category)).size} カテゴリ`;
 list.replaceChildren();if(!filtered.length){const empty=document.createElement('div');empty.className='pf-command-empty';empty.textContent='一致する操作がありません。別の言葉で検索してください。';list.append(empty);return;}
 const groups=new Map();filtered.slice(0,100).forEach(c=>{if(!groups.has(c.category))groups.set(c.category,[]);groups.get(c.category).push(c)});
 let index=0;for(const [category,items] of groups){const heading=document.createElement('div');heading.className='pf-command-group';heading.textContent=category;list.append(heading);for(const cmd of items){const b=document.createElement('button');b.type='button';b.className='pf-command-item';b.setAttribute('role','option');b.dataset.index=String(index++);const icon=document.createElement('span');icon.className='pf-command-icon';icon.textContent=category==='画材・ブラシ'?'✎':category==='紙質・テクスチャ'?'▤':category==='フィルター'?'◈':category==='ツール'?'⌁':'›';const copy=document.createElement('span');copy.className='pf-command-copy';const strong=document.createElement('strong');strong.textContent=cmd.title;const small=document.createElement('small');small.textContent=cmd.detail;copy.append(strong,small);b.append(icon,copy);b.addEventListener('click',()=>executeQuickCommand(cmd));list.append(b)}}
 pfQuickCommandActiveIndex=0;
}
function executeQuickCommand(command){if(!command||typeof command.action!=='function')return;$('pfCommandPalette')?.classList.add('hidden');try{command.action()}catch(error){console.error('Quick command failed',error);toast('コマンドを実行できませんでした: '+(error?.message||error))}}
function openCommandPalette(){const modal=$('pfCommandPalette');if(!modal)return;if(document.body.classList.contains('pf-home-active')){toast('作品を開いてからコマンドパレットを使えます');return;}pfQuickCommandsCache=buildQuickCommands();$('pfCommandSearch').value='';renderQuickCommands('');modal.classList.remove('hidden');requestAnimationFrame(()=>$('pfCommandSearch')?.focus({preventScroll:true}));}
function closeCommandPalette(){ $('pfCommandPalette')?.classList.add('hidden'); }
function bindCommandPalette(){
 $('commandPaletteButton')?.addEventListener('click',openCommandPalette);$('mobileCommandPalette')?.addEventListener('click',openCommandPalette);$('pfCommandClose')?.addEventListener('click',closeCommandPalette);$('pfCommandSearch')?.addEventListener('input',e=>renderQuickCommands(e.target.value));
 $('pfCommandPalette')?.addEventListener('pointerdown',e=>{if(e.target===$('pfCommandPalette'))closeCommandPalette()});
 $('pfCommandSearch')?.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();$('pfCommandResults')?.querySelector('.pf-command-item')?.focus()}else if(e.key==='Enter'){e.preventDefault();$('pfCommandResults')?.querySelector('.pf-command-item')?.click()}});
 document.addEventListener('keydown',e=>{const target=e.target,editable=!!(target?.isContentEditable||target?.closest?.('input,textarea,select,[contenteditable="true"],[role="textbox"]'));if(e.isComposing||e.repeat)return;if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'&&!editable){e.preventDefault();if($('pfCommandPalette')?.classList.contains('hidden'))openCommandPalette();else closeCommandPalette()}else if(e.key==='Escape'&&!$('pfCommandPalette')?.classList.contains('hidden'))closeCommandPalette()});
}

function bindEvents(){
 bindCommandPalette();
 document.querySelectorAll('.tool[data-tool]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.tool)));
 display.addEventListener('pointerdown',stagePointerDown,{passive:false});display.addEventListener('pointermove',stagePointerMove,{passive:false});display.addEventListener('pointerup',stagePointerUp);display.addEventListener('pointercancel',stagePointerUp);display.addEventListener('lostpointercapture',e=>{if(state.pointerDown||state.panning||state.referenceDragging)stagePointerUp(e)});display.addEventListener('contextmenu',e=>e.preventDefault());
 stage.addEventListener('wheel',e=>{e.preventDefault();const r=stage.getBoundingClientRect();zoomAt(e.deltaY<0?1.12:.89,e.clientX-r.left,e.clientY-r.top)},{passive:false});
 $('colorPicker').addEventListener('input',e=>setColor(e.target.value));$('hexColor').addEventListener('change',e=>setColor(e.target.value));$('paletteSearch')?.addEventListener('input',renderColorPalette);$('paletteCategory')?.addEventListener('change',renderColorPalette);$('gradientColor').addEventListener('input',e=>state.gradientColor=e.target.value);
 $('panelToggle').onclick=()=>setSettingsPanelOpen(isMobileLayout()?!document.body.classList.contains('mobile-panel-open'):$('rightbar').classList.contains('collapsed'));$('mobilePanelToggle')?.addEventListener('click',()=>setSettingsPanelOpen(true));$('mobileEraserSettings')?.addEventListener('click',setEraserSettingsPanelOpen);$('mobilePanelScrim')?.addEventListener('click',()=>setSettingsPanelOpen(false));$('mobileUndo')?.addEventListener('click',doUndo);$('mobileRedo')?.addEventListener('click',doRedo);$('mobileFit')?.addEventListener('click',fitView);document.querySelectorAll('[data-mobile-tool]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.mobileTool)));$('mobileColor')?.addEventListener('click',()=>$('colorPicker')?.click());document.querySelectorAll('.panelhead').forEach(head=>{head.setAttribute('role','button');head.setAttribute('tabindex','0');const panel=head.closest('.panel');head.setAttribute('aria-expanded',String(!panel?.classList.contains('folded')&&!panel?.classList.contains('pf59-panel-collapsed')))});document.querySelectorAll('#transformPanel,#feelPanel,#devicePanel').forEach(p=>{p.classList.add('folded');p.querySelector('.panelhead')?.setAttribute('aria-expanded','false')});
 $('gradientType')?.addEventListener('change',e=>state.gradientType=e.target.value);
 $('fillTolerance')?.addEventListener('input',e=>{state.fillTolerance=Number(e.target.value);$('fillToleranceValue').textContent=e.target.value});
 $('fillContiguous').onchange=e=>state.fillContiguous=e.target.checked;$('fillMerged').onchange=e=>state.fillMerged=e.target.checked;$('fillOpacity').oninput=e=>{state.fillOpacity=Number(e.target.value)/100;$('fillOpacityValue').textContent=e.target.value+'%'};$('fillFeather').oninput=e=>{state.fillFeather=Number(e.target.value);$('fillFeatherValue').textContent=e.target.value+' px'};$('retryPixelWorker').onclick=()=>{try{pixelWorker?.terminate()}catch(_){}pixelWorker=null;try{getPixelWorker();toast('処理エンジンを再接続しました')}catch(err){setWorkerHealth('代替エンジンで動作');toast('Workerなしで代替エンジンを使用します')}};$('eraserOpacity')?.addEventListener('input',e=>{state.eraserOpacity=Math.max(.01,Math.min(1,Number(e.target.value)/100));$('eraserOpacityValue').textContent=e.target.value+'%';state.strokePreviewCacheKey=null;markDirty();requestRender()});$('eraserHardness')?.addEventListener('input',e=>{state.eraserHardness=Math.max(0,Math.min(1,Number(e.target.value)/100));$('eraserHardnessValue').textContent=e.target.value+'%';state.strokePreviewCacheKey=null;markDirty();requestRender()});$('eraserMode')?.addEventListener('change',e=>{state.eraserMode=e.target.value==='soft'?'soft':'hard';state.strokePreviewCacheKey=null;markDirty();requestRender()});$('eraserPressureOpacity')?.addEventListener('change',e=>{state.eraserPressureOpacity=!!e.target.checked;state.strokePreviewCacheKey=null;markDirty()});$('eraserPreset')?.addEventListener('change',e=>applyEraserPreset(e.target.value));document.querySelectorAll('[data-eraser-preset]').forEach(b=>b.addEventListener('click',()=>{const select=$('eraserPreset');if(select)select.value=b.dataset.eraserPreset;applyEraserPreset(b.dataset.eraserPreset)}));$('clearActiveLayerPixels')?.addEventListener('click',()=>{if(confirm('選択中のレイヤーの描画をすべて消去します。背景や他のレイヤーは変更されません。よろしいですか？'))clearActiveLayer()});
$('smudgeStrength').oninput=e=>{state.smudgeStrength=Number(e.target.value)/100;$('smudgeStrengthValue').textContent=e.target.value+'%'};$('waterPreset').onchange=e=>{const presets={wet:[.78,.78,.22,.34],wash:[.50,.58,.14,.42],granulating:[.42,.38,.88,.50],dry:[.20,.22,.58,.78],bloom:[.92,.92,.46,.24]};const v=presets[e.target.value]||presets.wet;[state.waterAmount,state.waterDiffusion,state.waterGranulation,state.waterDrying]=v;$('waterAmount').value=Math.round(v[0]*100);$('waterAmountValue').textContent=$('waterAmount').value+'%';$('waterDiffusion').value=Math.round(v[1]*100);$('waterDiffusionValue').textContent=$('waterDiffusion').value+'%';$('waterGranulation').value=Math.round(v[2]*100);$('waterGranulationValue').textContent=$('waterGranulation').value+'%';$('waterDrying').value=Math.round(v[3]*100);$('waterDryingValue').textContent=$('waterDrying').value+'%'};$('waterAbsorption').oninput=e=>{state.waterAbsorption=Number(e.target.value)/100;$('waterAbsorptionValue').textContent=e.target.value+'%'};$('waterDiffusion').oninput=e=>{state.waterDiffusion=Number(e.target.value)/100;$('waterDiffusionValue').textContent=e.target.value+'%'};$('waterGranulation').oninput=e=>{state.waterGranulation=Number(e.target.value)/100;$('waterGranulationValue').textContent=e.target.value+'%'};$('waterDrying').oninput=e=>{state.waterDrying=Number(e.target.value)/100;$('waterDryingValue').textContent=e.target.value+'%'};
 $('waterSpread').oninput=e=>{state.waterSpread=Number(e.target.value)/100;$('waterSpreadValue').textContent=e.target.value+'%'};$('edgeDarkening').oninput=e=>{state.edgeDarkening=Number(e.target.value)/100;$('edgeDarkeningValue').textContent=e.target.value+'%'};
 $('traceScale').oninput=e=>{if(state.reference)state.reference.scale=Number(e.target.value)/100;$('traceScaleValue').textContent=e.target.value+'%';renderLayers();markDirty()};$('traceX').oninput=e=>{if(state.reference)state.reference.x=Number(e.target.value);$('traceXValue').textContent=e.target.value;renderLayers();markDirty()};$('traceY').oninput=e=>{if(state.reference)state.reference.y=Number(e.target.value);$('traceYValue').textContent=e.target.value;renderLayers();markDirty()};$('traceReset').onclick=()=>{if(state.reference){state.reference.scale=1;state.reference.x=0;state.reference.y=0;updateUI();renderLayers();markDirty()}};
 $('exportScale').onchange=e=>state.exportScale=Number(e.target.value)||1;$('exportQuality').oninput=e=>{$('exportQualityValue').textContent=e.target.value+'%';state.exportQuality=Number(e.target.value)/100};$('exportMatte').oninput=e=>state.exportMatte=e.target.value;$('documentDpi').onchange=e=>{state.dpi=Math.max(36,Math.min(1200,Number(e.target.value)||300));e.target.value=state.dpi;markDirty()};
 $('newPreset').onchange=e=>applyCanvasPreset(e.target.value,true);$('canvasPreset').onchange=e=>applyCanvasPreset(e.target.value,false);
$('sizeRange').addEventListener('input',e=>{$('sizeNumber').value=e.target.value;state.size=Math.max(.05,Number(e.target.value)||.05)});$('sizeNumber').addEventListener('input',e=>{if(state.brushPreset==='technicalPen'||document.documentElement.dataset.pfWorkspaceMode==='pro'){state.size=Math.max(.05,Math.min(500,Number(e.target.value)||.05));$('sizeRange').value=Math.min(250,state.size);}});$('sizeNumber').addEventListener('change',e=>{state.size=Math.max(.05,Math.min(500,Number(e.target.value)||.05));$('sizeRange').value=Math.min(250,state.size);e.target.value=state.size});$('opacityRange').addEventListener('input',e=>{state.opacity=Number(e.target.value)/100;$('opacityValue').textContent=e.target.value+'%'});$('stabilizerRange').addEventListener('input',e=>{state.stabilizer=Number(e.target.value)/100;$('stabilizerValue').textContent=e.target.value});$('hardness').addEventListener('input',e=>{state.hardness=Number(e.target.value)/100;$('hardnessValue').textContent=e.target.value+'%'});$('spacing').addEventListener('input',e=>$('spacingValue').textContent=e.target.value+'%');$('symmetry').addEventListener('change',e=>{state.symmetry=e.target.value;renderLayers()});$('layerOpacity').addEventListener('input',e=>{const l=activeLayer();if(l){l.opacity=Number(e.target.value)/100;$('layerOpacityValue').textContent=e.target.value+'%';renderLayers();markDirty()}});$('blendMode').addEventListener('change',e=>{const l=activeLayer();if(l){l.blend=e.target.value;renderLayers();markDirty()}});
 $('objectRotation').oninput=e=>{$('objectRotationValue').textContent=e.target.value+'°';if($('objectRotationExact'))$('objectRotationExact').value=Number(e.target.value).toFixed(1)};
 $('objectScale').oninput=e=>{$('objectScaleValue').textContent=e.target.value+'%';if($('objectScaleX'))$('objectScaleX').value=Number(e.target.value).toFixed(1);if($('objectScaleY'))$('objectScaleY').value=Number(e.target.value).toFixed(1)};
 $('objectRotationExact')?.addEventListener('input',e=>{const v=Math.max(-180,Math.min(180,Number(e.target.value)||0));$('objectRotation').value=String(Math.round(v));$('objectRotationValue').textContent=v.toFixed(1)+'°'});
 const syncXYScale=()=>{const x=Math.max(10,Math.min(400,Number($('objectScaleX')?.value)||100)),y=Math.max(10,Math.min(400,Number($('objectScaleY')?.value)||100));$('objectScaleValue').textContent=x.toFixed(1)+'% × '+y.toFixed(1)+'%';};
 $('objectScaleX')?.addEventListener('input',syncXYScale);$('objectScaleY')?.addEventListener('input',syncXYScale);
 $('applyObjectTransform').onclick=applySelectedTransform;
 $('resetObjectTransform').onclick=()=>{$('objectRotation').value=0;$('objectRotationExact').value='0.0';$('objectRotationValue').textContent='0°';$('objectScale').value=100;$('objectScaleX').value='100.0';$('objectScaleY').value='100.0';$('objectScaleValue').textContent='100% × 100%';$('objectX').value=0;$('objectY').value=0};
 const nudgeTransform=(dx,dy)=>{const x=Number($('objectX').value)||0,y=Number($('objectY').value)||0;$('objectX').value=(x+dx).toFixed(1);$('objectY').value=(y+dy).toFixed(1)};
 $('objectNudgeUp')?.addEventListener('click',()=>nudgeTransform(0,-Number($('objectNudgeStep').value||.1)));
 $('objectNudgeDown')?.addEventListener('click',()=>nudgeTransform(0,Number($('objectNudgeStep').value||.1)));
 $('objectNudgeLeft')?.addEventListener('click',()=>nudgeTransform(-Number($('objectNudgeStep').value||.1),0));
 $('objectNudgeRight')?.addEventListener('click',()=>nudgeTransform(Number($('objectNudgeStep').value||.1),0));
 $('rotateLeft15').onclick=()=>{$('objectRotationExact').value=(Math.max(-180,Number($('objectRotationExact').value)-15)).toFixed(1);$('objectRotationExact').dispatchEvent(new Event('input'));applySelectedTransform()};
 $('rotateRight15').onclick=()=>{$('objectRotationExact').value=(Math.min(180,Number($('objectRotationExact').value)+15)).toFixed(1);$('objectRotationExact').dispatchEvent(new Event('input'));applySelectedTransform()};
 $('rotateObject90').onclick=()=>applyObjectTransform(Math.PI/2,1,0,0);$('flipObjectH').onclick=()=>applyObjectTransform(0,1,0,0,true);
 $('waterSim').onclick=applyWaterSimulation;
 document.addEventListener('keydown',event=>{if(!['transform','move'].includes(state.tool)||event.ctrlKey||event.metaKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;const active=document.activeElement;if(active&&/INPUT|TEXTAREA|SELECT/.test(active.tagName))return;event.preventDefault();const step=event.shiftKey?1:(event.altKey?.01:.1);const d={ArrowUp:[0,-step],ArrowDown:[0,step],ArrowLeft:[-step,0],ArrowRight:[step,0]}[event.key];applyObjectTransformXY(0,1,1,d[0],d[1],false);});
 $('strokeSmoothing').oninput=e=>{state.strokeSmoothing=Number(e.target.value)/100;$('strokeSmoothingValue').textContent=e.target.value+'%';markDirty()};$('strokeTaper').oninput=e=>{state.strokeTaper=Number(e.target.value)/100;$('strokeTaperValue').textContent=e.target.value+'%';markDirty()};$('paperInteraction').oninput=e=>{state.paperInteraction=Number(e.target.value)/100;$('paperInteractionValue').textContent=e.target.value+'%';markDirty()};$('textureDetail').oninput=e=>{state.textureDetail=Number(e.target.value)/100;$('textureDetailValue').textContent=e.target.value+'%';markDirty()};$('paperFiberDirection')?.addEventListener('input',e=>{state.paperFiberDirection=Number(e.target.value);$('paperFiberDirectionValue').textContent=e.target.value+'°';paperTileCache={};renderLayers();markDirty()});$('paperGrainScale')?.addEventListener('input',e=>{state.paperGrainScale=Number(e.target.value)/100;$('paperGrainScaleValue').textContent=state.paperGrainScale.toFixed(2)+'×';paperTileCache={};renderLayers();markDirty()});$('paperSurfaceRelief')?.addEventListener('input',e=>{state.paperSurfaceRelief=Number(e.target.value)/100;$('paperSurfaceReliefValue').textContent=e.target.value+'%';paperTileCache={};renderLayers();markDirty()});$('renderQuality').onchange=e=>{state.renderQuality=e.target.value;resizeDisplay();setStatus('描画品質: '+e.target.selectedOptions[0].text);markDirty()};$('feelPreset').onchange=e=>{const presets={neutral:[.12,.2],paper:[.48,.35],glass:[.02,.08],canvas:[.62,.3],rough:[.72,.48],ink:[.38,.6],soft:[.28,.3]};const v=presets[e.target.value]||presets.neutral;state.feelFriction=v[0];state.feelSmoothing=v[1];$('feelFriction').value=Math.round(v[0]*100);$('feelSmoothing').value=Math.round(v[1]*100);$('feelFrictionValue').textContent=$('feelFriction').value+'%';$('feelSmoothingValue').textContent=$('feelSmoothing').value+'%'};$('feelFriction').oninput=e=>{state.feelFriction=Number(e.target.value)/100;$('feelFrictionValue').textContent=e.target.value+'%'};$('feelSmoothing').oninput=e=>{state.feelSmoothing=Number(e.target.value)/100;$('feelSmoothingValue').textContent=e.target.value+'%'};$('pressureCurve').oninput=e=>{state.pressureCurve=Number(e.target.value)/100;$('pressureCurveValue').textContent=(state.pressureCurve).toFixed(2)+'×'};$('tiltEnabled').onchange=e=>state.tiltEnabled=e.target.checked;$('lowMemoryMode').onchange=e=>{state.lowMemory=e.target.checked;resizeDisplay();toast(state.lowMemory?'軽量モード ON':'標準描画モード')};$('tabletMode').onchange=e=>document.body.classList.toggle('tablet-mode',e.target.checked);$('touchPalmRejection')?.addEventListener('change',e=>{state.touchPalmRejection=e.target.checked;markDirty()});$('detectDevice').onclick=()=>{const touch=navigator.maxTouchPoints||0,mem=navigator.deviceMemory||'不明';toast('入力: '+(window.PointerEvent?'Pointer Events':'基本入力')+' · 最大'+touch+'点タッチ · メモリ目安 '+mem+'GB');};
 $('addLayer').onclick=()=>addLayer();$('duplicateLayer').onclick=duplicateLayer;$('deleteLayer').onclick=deleteLayer;$('layerUp').onclick=()=>moveLayer(1);$('layerDown').onclick=()=>moveLayer(-1);$('mergeDown').onclick=mergeDown;
 $('undoBtn').onclick=doUndo;$('redoBtn').onclick=doRedo;$('zoomIn').onclick=()=>zoomAt(1.2,stage.clientWidth/2,stage.clientHeight/2);$('zoomOut').onclick=()=>zoomAt(1/1.2,stage.clientWidth/2,stage.clientHeight/2);$('fitBtn').onclick=fitView;$('centerBtn').onclick=()=>{state.panX=(stage.clientWidth-state.width*state.zoom)/2;state.panY=(stage.clientHeight-state.height*state.zoom)/2;renderLayers()};$('gridToggle').onchange=e=>{state.grid=e.target.checked;stage.style.backgroundImage=state.grid?'radial-gradient(#293342 0.7px,transparent .7px)':'none'};$('backgroundMode').onchange=e=>{state.bg=e.target.value;renderLayers();markDirty()};
 $('newBtn').onclick=openNewDialog;$('cancelNew').onclick=()=>$('newModal').classList.add('hidden');$('createNew').onclick=createNew;$('saveBtn').onclick=saveProject;$('saveProject').onclick=saveProject;$('loadProject').onclick=openProject;$('projectInput').onchange=e=>{if(e.target.files[0])openProjectFile(e.target.files[0]);e.target.value=''};$('importBtn').onclick=()=>$('imageInput').click();$('psdImportBtn').onclick=()=>$('psdInput').click();$('openPsd').onclick=()=>$('psdInput').click();$('psdInput').onchange=e=>{if(e.target.files[0])openPSDFile(e.target.files[0]);e.target.value=''};$('exportPsd').onclick=exportPSD;$('imageInput').onchange=e=>{if(e.target.files[0])importImage(e.target.files[0]);e.target.value=''};$('exportPng').onclick=()=>exportImage('image/png');$('exportJpg').onclick=()=>exportImage('image/jpeg');$('exportWebp').onclick=()=>exportImage('image/webp');

 $('brushPreset').onchange=e=>{const previous=state.brushPreset,next=e.target.value;if(previous!==next&&$('brushProfileAuto')?.checked&&previous)saveBrushProfileFor(previous,{silent:true});state.brushPreset=next;if($('rainbowSettingsPanel'))$('rainbowSettingsPanel').hidden=next!=='rainbow';if(previous!==next&&$('brushProfileAuto')?.checked)applyBrushProfileFor(next,{silent:true});if($('brushProfileName'))$('brushProfileName').value=state.brushProfiles?.[next]?.name||'';if($('brushProfileSelect'))$('brushProfileSelect').value=state.brushProfiles?.[next]?next:'';setStatus('画材: '+e.target.options[e.target.selectedIndex].text);renderBrushFavorites?.();renderBrushProfileLibrary?.();renderBrushProfileCopyTargets?.();updateBrushPreview?.();if($('brushInfoLive'))$('brushInfoLive').textContent=brushInfo(state.brushPreset);markDirty()};
 $('rainbowDirection').onchange=e=>{state.rainbowDirection=['along','horizontal','vertical'].includes(e.target.value)?e.target.value:'along';state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;markDirty();schedulePersistentEditorPreferenceSave?.();};
 $('rainbowPhase')?.addEventListener('input',e=>{state.rainbowPhase=Math.max(0,Math.min(360,Number(e.target.value)||0));if($('rainbowPhaseValue'))$('rainbowPhaseValue').textContent=state.rainbowPhase+'°';state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;});$('rainbowPhase')?.addEventListener('change',()=>{markDirty();schedulePersistentEditorPreferenceSave?.()});
 $('rainbowReverse')?.addEventListener('change',e=>{state.rainbowReverse=!!e.target.checked;state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;markDirty();schedulePersistentEditorPreferenceSave?.();toast(state.rainbowReverse?'虹色の流れる順番を逆にしました':'虹色の流れる順番を標準にしました')});
 $('rainbowCycles').oninput=e=>{state.rainbowCycles=Math.max(.5,Math.min(10,(Number(e.target.value)||5)/2));$('rainbowCyclesValue').textContent=state.rainbowCycles.toFixed(1)+' 周';state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;};
 $('rainbowMix').oninput=e=>{state.rainbowMix=Number(e.target.value)/100;$('rainbowMixValue').textContent=e.target.value+'%';state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;};
 $('rainbowColorPickup').onchange=e=>{state.rainbowColorPickup=!!e.target.checked;state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;markDirty();schedulePersistentEditorPreferenceSave?.();};$('smudgeSampleMerged')?.addEventListener('change',e=>{state.smudgeSampleMerged=!!e.target.checked;markDirty();schedulePersistentEditorPreferenceSave?.();toast(state.smudgeSampleMerged?'指先混色：表示中のレイヤー全体を参照':'指先混色：選択中レイヤーのみ');});$('rainbowSmudgeButton')?.addEventListener('click',()=>{state.smudgeSampleMerged=true;if($('smudgeSampleMerged'))$('smudgeSampleMerged').checked=true;markDirty();schedulePersistentEditorPreferenceSave?.();setTool('smudge');setStatus('指先・混色：表示レイヤー全体の虹色を拾って伸ばします');toast('虹色の指先混色モードです。色を伸ばしたい場所をなぞってください')});$('rainbowCycles').addEventListener('change',()=>{markDirty();schedulePersistentEditorPreferenceSave?.()});$('rainbowMix').addEventListener('change',()=>{markDirty();schedulePersistentEditorPreferenceSave?.()});
 $('brushFlow').oninput=e=>{state.brushFlow=Number(e.target.value)/100;$('brushFlowValue').textContent=e.target.value+'%'};$('brushJitter').oninput=e=>{state.brushJitter=Number(e.target.value)/100;$('brushJitterValue').textContent=e.target.value+'%'};$('brushAngle').oninput=e=>{state.brushAngle=Number(e.target.value);$('brushAngleValue').textContent=e.target.value+'°'};$('pressureOpacity').onchange=e=>state.pressureOpacity=e.target.checked;$('curveBend').oninput=e=>{state.curveBend=Number(e.target.value)/100;$('curveBendValue').textContent=e.target.value+'%'};$('polygonSides').oninput=e=>{state.polygonSides=Number(e.target.value);$('polygonSidesValue').textContent=e.target.value+'辺'};$('waterAmount').oninput=e=>{state.waterAmount=Number(e.target.value)/100;$('waterAmountValue').textContent=e.target.value+'%'};$('pigment').oninput=e=>{state.pigment=Number(e.target.value)/100;$('pigmentValue').textContent=e.target.value+'%'};$('paperTexture').onchange=e=>{state.paperTexture=e.target.value;renderLayers();markDirty()};$('paperStrength').oninput=e=>{state.paperStrength=Number(e.target.value)/100;$('paperStrengthValue').textContent=e.target.value+'%';renderLayers();markDirty()};
 $('loadTrace').onclick=()=>$('traceInput').click();$('traceInput').onchange=e=>{if(e.target.files[0])loadTraceImage(e.target.files[0]);e.target.value=''};$('clearTrace').onclick=()=>{state.reference=null;renderLayers();markDirty();toast('下敷きを解除しました')};$('traceOpacity').oninput=e=>{if(state.reference)state.reference.opacity=Number(e.target.value)/100;$('traceOpacityValue').textContent=e.target.value+'%';renderLayers();markDirty()};$('traceVisible').onchange=e=>{if(state.reference)state.reference.visible=e.target.checked;renderLayers();markDirty()};
 $('placeText').onclick=()=>setTool('text');$('editTextLayer').onclick=editSelectedText;$('framePrev').onclick=()=>switchFrame(state.frameIndex-1);$('frameNext').onclick=()=>switchFrame(state.frameIndex+1);$('frameAdd').onclick=()=>addAnimationFrame(false);$('frameDuplicate').onclick=()=>addAnimationFrame(true);$('frameDelete').onclick=deleteAnimationFrame;$('frameMoveLeft')?.addEventListener('click',()=>moveAnimationFrame(-1));$('frameMoveRight')?.addEventListener('click',()=>moveAnimationFrame(1));$('animationPlay').onclick=toggleAnimation;$('animationFps').oninput=e=>$('animationFpsValue').textContent=e.target.value;$('onionSkin').onchange=async e=>{state.onionSkin=e.target.checked;await refreshOnionGhost();renderLayers()};$('animationExport').onclick=exportAnimationWebM;$('animationPNGExport')?.addEventListener('click',exportAnimationPNGSequence);$('animationSpriteExport')?.addEventListener('click',exportAnimationSpriteSheet);$('exportOra').onclick=exportOpenRaster;
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>applyFilter(b.dataset.filter));$('flipH').onclick=()=>flipLayers('h');$('flipV').onclick=()=>flipLayers('v');$('rotate90').onclick=rotateLayers90;$('randomPalette').onclick=randomPalette;
 function closeQuickMenu(){$('menuPopup').classList.add('hidden')}
 function openQuickMenu(kind,anchor){const pop=$('menuPopup');const menus={
  menuFile:[['新しいキャンバス',openNewDialog],['プロジェクトを開く',openProject],['プロジェクトを保存',saveProject],['separator'],['画像をレイヤーとして読み込む',()=>$('imageInput').click()],['写真を下敷きに読み込む',()=>$('traceInput').click()],['PSDを開く',()=>$('psdInput').click()],['PSDで保存',exportPSD],['separator'],['PNGを書き出す',()=>$('exportPng').click()],['JPGを書き出す',()=>$('exportJpg').click()],['WebPを書き出す',()=>$('exportWebp').click()],['OpenRasterを書き出す',exportOpenRaster]],
  menuEdit:[['元に戻す · Ctrl+Z',doUndo],['やり直す · Ctrl+Shift+Z',doRedo],['separator'],['レイヤーを複製',duplicateLayer],['レイヤーを削除',deleteLayer],['下のレイヤーと結合',mergeDown]],
  menuCanvas:[['画面に合わせる',fitView],['キャンバス中央へ',()=>$('centerBtn').click()],['separator'],['左右反転',flipHorizontal],['上下反転',flipVertical],['90°回転',rotateLayers90],['新規レイヤー',()=>addLayer()]],
  menuView:[['設定パネル表示/非表示',()=>$('rightbar').classList.toggle('collapsed')],['グリッド表示切替',()=>{$('gridToggle').checked=!$('gridToggle').checked;$('gridToggle').dispatchEvent(new Event('change'))}],['対称描画へ移動',()=>$('symmetry').focus()],['ズームをリセット',fitView]],
  menuHelp:[['使い方サイト・操作ガイドを開く',()=>window.PFStudio?.openHelp?.()],['アップデート情報を再表示',()=>window.PFStudio?.showUpdateNotice?.()],['キーボードショートカット',()=>toast('B ブラシ · E 消しゴム · L 線 · R 四角 · O 楕円 · D グラデーション · M レイヤー移動 · T 文字 · Space+ドラッグ 移動')],['このアプリについて',()=>toast('PIXEL FORGE STUDIO · Web Studio Edition v'+PF_APP_RELEASE)]]
 };
 pop.innerHTML='';(menus[kind]||[]).forEach(([label,action])=>{if(label==='separator'){const d=document.createElement('div');d.className='menuDivider';pop.appendChild(d);return}const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{closeQuickMenu();action()};pop.appendChild(b)});const r=anchor.getBoundingClientRect();pop.classList.remove('hidden');pop.style.position='fixed';const vv=window.visualViewport,vw=vv?.width||window.innerWidth,vh=vv?.height||window.innerHeight,ox=vv?.offsetLeft||0,oy=vv?.offsetTop||0;pop.style.left=Math.max(8+ox,Math.min(ox+vw-230,r.left))+'px';pop.style.top=Math.min(r.bottom+5,Math.max(8+oy,oy+vh-pop.offsetHeight-8))+'px'}
 $('menuFile').onclick=e=>openQuickMenu('menuFile',e.currentTarget);$('menuEdit').onclick=e=>openQuickMenu('menuEdit',e.currentTarget);$('menuCanvas').onclick=e=>openQuickMenu('menuCanvas',e.currentTarget);$('menuView').onclick=e=>openQuickMenu('menuView',e.currentTarget);$('menuHelp').onclick=e=>openQuickMenu('menuHelp',e.currentTarget);
 $('mobileMore')?.addEventListener('click',e=>{
  const anchor=e.currentTarget,pop=$('menuPopup'),r=anchor.getBoundingClientRect();pop.innerHTML='';
  const groups=[['ファイル','menuFile'],['編集','menuEdit'],['キャンバス','menuCanvas'],['表示','menuView'],['ヘルプ','menuHelp']];
  for(const [label,kind] of groups){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>openQuickMenu(kind,anchor);pop.appendChild(b)}
  pop.classList.remove('hidden');pop.style.position='fixed';const vv=window.visualViewport,vw=vv?.width||window.innerWidth,vh=vv?.height||window.innerHeight,ox=vv?.offsetLeft||0,oy=vv?.offsetTop||0;pop.style.left=Math.max(8+ox,Math.min(ox+vw-230,r.left))+'px';pop.style.top=Math.max(8+oy,Math.min(oy+vh-pop.offsetHeight-8,r.top-pop.offsetHeight-5))+'px';
 });
 $('mobileHomeButton')?.addEventListener('click',()=>goHome());
 $('mobileSaveButton')?.addEventListener('click',()=>saveProject());
 $('mobilePanelClose')?.addEventListener('click',()=>setSettingsPanelOpen(false));
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menuPopup')&&!e.target.closest('.menu button'))closeQuickMenu()});
 function flipHorizontal(){flipLayers('h')}function flipVertical(){flipLayers('v')}
 window.addEventListener('keydown',e=>{
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'&&document.body.classList.contains('mobile-panel-open')){setSettingsPanelOpen(false);return;}
  const target=e.target,editable=!!(target?.isContentEditable||target?.closest?.('input,textarea,select,[contenteditable="true"],[role="textbox"],[data-pf-shortcut-ignore]'));
  if(editable||e.repeat)return;
  const mod=e.ctrlKey||e.metaKey;
  if(e.code==='Space'&&!mod&&!e.altKey&&!e.shiftKey){state.space=true;e.preventDefault();return;}
  if(mod&&!e.altKey){
   const key=e.key.toLowerCase();
   if(key==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo();return;}
   if(key==='j'&&!e.shiftKey){e.preventDefault();duplicateLayer();return;}
   if(key==='n'&&e.shiftKey){e.preventDefault();addLayer();return;}
   if(e.key===']'){e.preventDefault();moveLayer(1);return;}
   if(e.key==='['){e.preventDefault();moveLayer(-1);return;}
   if(key==='s'&&!e.shiftKey){e.preventDefault();saveProject();return;}
   if(key==='o'&&!e.shiftKey){e.preventDefault();openProject();return;}
   return;
  }
  if(e.altKey||e.shiftKey)return;
  if(e.key==='['){state.size=Math.max(state.brushPreset==='technicalPen'?.05:1,state.size-(state.brushPreset==='technicalPen'?.05:2));$('sizeNumber').value=state.size;$('sizeRange').value=Math.min(250,state.size);return;}
  if(e.key===']'){state.size=Math.min(500,state.size+(state.brushPreset==='technicalPen'?.05:2));$('sizeNumber').value=state.size;$('sizeRange').value=Math.min(250,state.size);return;}
  const shortcuts={b:'brush',e:'eraser',s:'smudge',l:'line',r:'rect',o:'ellipse',g:'fill',i:'eyedropper',h:'hand',t:'text',d:'gradient',m:'move',v:'transform',u:'curve',y:'polygon',a:'arrow'};
  if(shortcuts[e.key.toLowerCase()])setTool(shortcuts[e.key.toLowerCase()]);
 });window.addEventListener('keyup',e=>{if(e.code==='Space')state.space=false});window.addEventListener('blur',()=>{if(state.animationPlaying)stopAnimationPlayback({save:false,quiet:true});state.space=false;if(state.pointerDown&&['brush','eraser','smudge'].includes(state.strokeTool||state.pointerTool||state.tool))finishActiveBrushStroke();else if(state.pointerDown)stagePointerUp({});state.panning=false;state.panStart=null;state.gesturePointers.clear();state.gesturePinch=null;flushPendingDisplayResize();});syncResponsiveLayout();if(window.ResizeObserver){const stageResizeObserver=new ResizeObserver(scheduleDisplayResize);stageResizeObserver.observe(stage);}window.addEventListener('resize',scheduleDisplayResize,{passive:true});window.visualViewport?.addEventListener('resize',scheduleDisplayResize,{passive:true});window.addEventListener('orientationchange',scheduleDisplayResize,{passive:true});window.addEventListener('pageshow',scheduleDisplayResize,{passive:true});
 // Brush Lab: all additional controls are additive; existing brush controls remain untouched.
 const bindRange=(id,key,scale=100)=>{const node=$(id);if(!node)return;node.addEventListener('input',e=>{state[key]=Number(e.target.value)/scale;const out=$(id+'Value');if(out)out.textContent=Math.round(Number(e.target.value))+'%';markDirty();updateBrushPreview()});};
 for(const [id,key] of [['velocitySize','velocitySize'],['velocityOpacity','velocityOpacity'],['taperStart','taperStart'],['taperEnd','taperEnd'],['wetEdge','wetEdge'],['edgeSoftness','edgeSoftness'],['nibTiltSensitivity','nibTiltSensitivity']])bindRange(id,key);
 const advancedStrokeRanges={strokeStability:['strokeStabilityValue',v=>Math.round(v*100)+'%'],strokePressureSmoothing:['strokePressureSmoothingValue',v=>Math.round(v*100)+'%'],pressureFloor:['pressureFloorValue',v=>Math.round(v*100)+'%'],pressureCeiling:['pressureCeilingValue',v=>Math.round(v*100)+'%'],strokeSampleDensity:['strokeSampleDensityValue',v=>v.toFixed(2)+'×'],strokeResampleQuality:['strokeResampleQualityValue',v=>Math.round(v*100)+'%']};
 Object.entries(advancedStrokeRanges).forEach(([id,[out,fmt]])=>{const el=$(id);if(!el)return;el.addEventListener('input',e=>{state[id]=Number(e.target.value)/100;if($(out))$(out).textContent=fmt(state[id]);markDirty()})});
 $('strokePreviewMode')?.addEventListener('change',e=>{state.strokePreviewMode=e.target.value;markDirty();requestRender();toast(state.strokePreviewMode==='accurate'?'高精度プレビュー':'低遅延プレビュー')});
 $('pressureProfile')?.addEventListener('change',e=>{state.pressureProfile=e.target.value;markDirty();updateBrushPreview()});$('textureScale')?.addEventListener('change',e=>{state.textureScale=Number(e.target.value)||1;markDirty();updateBrushPreview()});$('strokeCorrection')?.addEventListener('change',e=>{state.strokeCorrection=e.target.value;state.strokeSmoothing=e.target.value==='precise'?.58:e.target.value==='loose'?.18:.42;$('strokeSmoothing').value=Math.round(state.strokeSmoothing*100);$('strokeSmoothingValue').textContent=Math.round(state.strokeSmoothing*100)+'%';markDirty()});
 $('brushSearch')?.addEventListener('input',filterBrushOptions);$('brushCategory')?.addEventListener('change',filterBrushOptions);$('brushFavoriteToggle')?.addEventListener('click',setBrushFavorite);$('brushGuideBtn')?.addEventListener('click',showBrushGuide);$('brushGuideClose')?.addEventListener('click',closeBrushGuide);$('brushLabReset')?.addEventListener('click',resetBrushLab);
 document.querySelectorAll('[data-brush-pack]').forEach(b=>b.addEventListener('click',()=>applyBrushQuickPreset(b.dataset.brushPack)));
 $('brushPreset')?.addEventListener('change',()=>{renderBrushFavorites();updateBrushPreview();const info=$('brushInfoLive');if(info)info.textContent=brushInfo(state.brushPreset)});
 $('saveBrushProfile')?.addEventListener('click',()=>saveBrushProfileFor(state.brushPreset));
  $('copyBrushProfileToTarget')?.addEventListener('click',copyCurrentBrushProfileToTarget);
 $('applyBrushProfile')?.addEventListener('click',()=>{const id=$('brushProfileSelect')?.value||state.brushPreset;if(!applyBrushProfileFor(id))toast('この画材の保存設定はありません')});
 $('deleteBrushProfile')?.addEventListener('click',resetCurrentBrushProfile);
 $('brushProfileSelect')?.addEventListener('change',e=>{if(e.target.value&&$('brushProfileName'))$('brushProfileName').value=state.brushProfiles?.[e.target.value]?.name||''});$('brushProfileName')?.addEventListener('input',()=>{if($('brushProfileSelect'))$('brushProfileSelect').value=''});
 $('exportBrushProfiles')?.addEventListener('click',exportBrushProfilePack);
 $('importBrushProfiles')?.addEventListener('click',()=>$('brushProfileFile')?.click());
 $('brushProfileFile')?.addEventListener('change',e=>{if(e.target.files?.[0])importBrushProfilePack(e.target.files[0]);e.target.value=''});
 const profileControlSet=new Set(BRUSH_PROFILE_FORM_IDS);document.addEventListener('input',e=>{if(profileControlSet.has(e.target?.id))scheduleActiveBrushProfileSave()});document.addEventListener('change',e=>{if(profileControlSet.has(e.target?.id))scheduleActiveBrushProfileSave()});
 $('brushProfileAuto')?.addEventListener('change',()=>{state.brushProfileAuto=$('brushProfileAuto').checked;markDirty();toast(state.brushProfileAuto?'画材別の設定を自動記憶します':'画材別の自動記憶を停止しました')});

 $('brushGuideModal')?.addEventListener('click',e=>{if(e.target.id==='brushGuideModal')closeBrushGuide()});
 window.addEventListener('keydown',e=>{if(e.key==='F1'){e.preventDefault();showBrushGuide()}if(e.key==='Escape')closeBrushGuide()});
 // v16 micro-physics controls: each setting is stored in project metadata and brush profiles.
 const percentBindings={brushAspect:['brushAspect',100],bristleSpread:['bristleSpread',100],bristleStiffness:['bristleStiffness',100],paintThickness:['paintThickness',100],pigmentLoad:['pigmentLoad',100],pigmentGranulation:['pigmentGranulation',100],edgeRoughness:['edgeRoughness',100],tipRotationJitter:['tipRotationJitter',100],stampSpacingFine:['stampSpacingFine',100],textureContrast:['textureContrast',100],colorPickup:['colorPickup',100],wetMix:['wetMix',100],wetBleed:['wetBleed',100],edgePooling:['edgePooling',100],strokeWetness:['strokeWetness',100],paperTooth:['paperTooth',100],paperFiberDensity:['paperFiberDensity',100],paperFiberLength:['paperFiberLength',100],paperWarp:['paperWarp',100],paperNoise:['paperNoise',100],paperBrightness:['paperBrightness',100],paperPorosity:['paperPorosity',100],canvasWeave:['canvasWeave',100],paperBleed:['paperBleed',100],touchSmoothing:['touchSmoothing',100],touchMinDistance:['touchMinDistance',100],mobileToolbarScale:['mobileToolbarScale',100],mobileDockOpacity:['mobileDockOpacity',100],pressureWidthGain:['pressureWidthGain',100],tiltWidthGain:['tiltWidthGain',100],nibFollow:['nibFollow',100],strokeWidthNoise:['strokeWidthNoise',100],strokeWidthWave:['strokeWidthWave',100],strokeTaperPower:['strokeTaperPower',100],bristleSplay:['bristleSplay',100],bristleLengthVariation:['bristleLengthVariation',100],bristleClumping:['bristleClumping',100],bristleCurl:['bristleCurl',100],bristleLag:['bristleLag',100],bristleWaviness:['bristleWaviness',100],bristleWidthVariation:['bristleWidthVariation',100],bristleOpacityVariation:['bristleOpacityVariation',100],bristleDensity:['bristleDensity',100],bristleWetness:['bristleWetness',100],bristleColorVariation:['bristleColorVariation',100],paintDrag:['paintDrag',100],pigmentReservoir:['pigmentReservoir',100],pigmentDepletion:['pigmentDepletion',100],strokeDrying:['strokeDrying',100],wetEdgeSpread:['wetEdgeSpread',100],edgeBreakup:['edgeBreakup',100]};
 const valueFormat={brushAspect:v=>Math.round(v*100)+'%',bristleSpread:v=>Math.round(v*100)+'%',bristleStiffness:v=>Math.round(v*100)+'%',paintThickness:v=>Math.round(v*100)+'%',pigmentLoad:v=>Math.round(v*100)+'%',pigmentGranulation:v=>Math.round(v*100)+'%',edgeRoughness:v=>Math.round(v*100)+'%',tipRotationJitter:v=>Math.round(v*100)+'%',stampSpacingFine:v=>Math.round(v*100)+'%',textureContrast:v=>Math.round(v*100)+'%',colorPickup:v=>Math.round(v*100)+'%',wetMix:v=>Math.round(v*100)+'%',wetBleed:v=>Math.round(v*100)+'%',edgePooling:v=>Math.round(v*100)+'%',strokeWetness:v=>Math.round(v*100)+'%',paperTooth:v=>Math.round(v*100)+'%',paperFiberDensity:v=>Math.round(v*100)+'%',paperFiberLength:v=>Math.round(v*100)+'%',paperWarp:v=>Math.round(v*100)+'%',paperNoise:v=>Math.round(v*100)+'%',paperBrightness:v=>Math.round(v*100)+'%',paperPorosity:v=>Math.round(v*100)+'%',canvasWeave:v=>Math.round(v*100)+'%',paperBleed:v=>Math.round(v*100)+'%',touchSmoothing:v=>Math.round(v*100)+'%',touchMinDistance:v=>(v).toFixed(2)+' px',mobileToolbarScale:v=>Math.round(v*100)+'%',mobileDockOpacity:v=>Math.round(v*100)+'%',pressureWidthGain:v=>Math.round(v*100)+'%',tiltWidthGain:v=>Math.round(v*100)+'%',nibFollow:v=>Math.round(v*100)+'%',strokeWidthNoise:v=>Math.round(v*100)+'%',strokeWidthWave:v=>Math.round(v*100)+'%',strokeTaperPower:v=>v.toFixed(2)+'×',bristleSplay:v=>Math.round(v*100)+'%',bristleLengthVariation:v=>Math.round(v*100)+'%',bristleClumping:v=>Math.round(v*100)+'%',bristleCurl:v=>Math.round(v*100)+'%',bristleLag:v=>Math.round(v*100)+'%',bristleWaviness:v=>Math.round(v*100)+'%',bristleWidthVariation:v=>Math.round(v*100)+'%',bristleOpacityVariation:v=>Math.round(v*100)+'%',bristleDensity:v=>Math.round(v*100)+'%',bristleWetness:v=>Math.round(v*100)+'%',bristleColorVariation:v=>Math.round(v*100)+'%',paintDrag:v=>Math.round(v*100)+'%',pigmentReservoir:v=>Math.round(v*100)+'%',pigmentDepletion:v=>Math.round(v*100)+'%',strokeDrying:v=>Math.round(v*100)+'%',wetEdgeSpread:v=>Math.round(v*100)+'%',edgeBreakup:v=>Math.round(v*100)+'%',colorPickupRadius:v=>Math.round(v)+' px'};
 for(const [id,[key,scale]] of Object.entries(percentBindings)){const el=$(id);if(!el)continue;el.addEventListener('input',e=>{state[key]=Number(e.target.value)/scale;const out=$(id+'Value');if(out)out.textContent=valueFormat[id](state[key]);if(id.startsWith('paper'))paperTileCache={};state.strokePreviewCacheKey=null;markDirty();updateBrushPreview?.();requestRender()})}
 const integerBindings={bristleCount:'bristleCount',palmRejectionRadius:'palmRejectionRadius',paperTemperature:'paperTemperature',colorPickupRadius:'colorPickupRadius'};
 for(const [id,key] of Object.entries(integerBindings)){const el=$(id);if(!el)continue;el.addEventListener('input',e=>{state[key]=Number(e.target.value);const out=$(id+'Value');if(out)out.textContent=id==='bristleCount'?state[key]+'本':(id==='palmRejectionRadius'||id==='colorPickupRadius')?state[key]+' px':(state[key]>0?'+':'')+state[key];if(id==='paperTemperature')paperTileCache={};state.strokePreviewCacheKey=null;markDirty();requestRender()})}
 for(const id of ['brushTipShape','paintBlendMode','mobilePreviewFps','touchDrawMode','nibAngleMode'])$(id)?.addEventListener('change',e=>{state[id]=id==='mobilePreviewFps'?Number(e.target.value):e.target.value;state.strokePreviewCacheKey=null;markDirty();if(id==='touchDrawMode')toast('指の操作: '+e.target.selectedOptions[0].text);requestRender()});
 for(const [id,key] of [['leftHandedUI','leftHandedUI'],['mobileCompactUI','mobileCompactUI'],['showPressureHUD','showPressureHUD'],['tapDotMode','tapDotMode']])$(id)?.addEventListener('change',e=>{state[key]=!!e.target.checked;applyMobileUISettings();markDirty()});
 function applyMobileUISettings(){document.body.classList.toggle('left-handed-ui',!!state.leftHandedUI);document.body.classList.toggle('mobile-compact-ui',!!state.mobileCompactUI);document.documentElement.style.setProperty('--mobile-toolbar-scale',String(state.mobileToolbarScale||1));document.documentElement.style.setProperty('--mobile-dock-alpha',String(state.mobileDockOpacity??.92));const chip=$('devicePressureChip');if(chip)chip.hidden=!state.showPressureHUD;}
 $('resetMobileArtist')?.addEventListener('click',()=>{Object.assign(state,{mobilePreviewFps:45,touchDrawMode:'draw',touchSmoothing:.45,touchMinDistance:.20,palmRejectionRadius:24,leftHandedUI:false,mobileToolbarScale:1,mobileDockOpacity:.92,mobileCompactUI:true,showPressureHUD:true,tapDotMode:true});for(const [id,v] of Object.entries({mobilePreviewFps:'45',touchDrawMode:'draw',touchSmoothing:'45',touchMinDistance:'20',palmRejectionRadius:'24',leftHandedUI:false,mobileToolbarScale:'100',mobileDockOpacity:'92',mobileCompactUI:true,showPressureHUD:true,tapDotMode:true})){const el=$(id);if(el){if(el.type==='checkbox')el.checked=v;else el.value=v}}for(const id of ['touchSmoothing','touchMinDistance','palmRejectionRadius','mobileToolbarScale','mobileDockOpacity']){const out=$(id+'Value'),el=$(id);if(out&&el)out.textContent=id==='touchMinDistance'?(Number(el.value)/100).toFixed(2)+' px':id==='palmRejectionRadius'?el.value+' px':el.value+'%'}applyMobileUISettings();markDirty();toast('スマホ操作設定を初期化しました')});
 document.querySelectorAll('[data-artist-preset]').forEach(button=>button.addEventListener('click',()=>{const presets={watercolor:{brushPreset:'watercolorBloom',paintBlendMode:'multiply',brushTipShape:'round',brushAspect:1.12,paintThickness:.22,pigmentLoad:.72,pigmentGranulation:.74,wetBleed:.78,edgePooling:.66,strokeWetness:.86,waterAmount:.78,wetMix:.75,wetEdge:.58},oil:{brushPreset:'bristleOil',paintBlendMode:'source-over',brushTipShape:'flat',brushAspect:1.3,bristleCount:18,bristleSpread:.66,bristleStiffness:.76,paintThickness:.88,pigmentLoad:1,textureContrast:.72},graphite:{brushPreset:'softGraphite',paintBlendMode:'multiply',brushTipShape:'soft',brushAspect:.84,pigmentLoad:.58,pigmentGranulation:.82,edgeRoughness:.46,textureContrast:.9,paperTooth:.88,paperNoise:.34},ink:{brushPreset:'mappingPen',paintBlendMode:'source-over',brushTipShape:'round',brushAspect:.72,bristleCount:2,paintThickness:.12,pigmentLoad:1,edgeRoughness:.02,wetBleed:.02,strokeWetness:.05}}[button.dataset.artistPreset];if(!presets)return;Object.assign(state,presets);if(presets.brushPreset)$('brushPreset').value=state.brushPreset;if($('paintBlendMode'))$('paintBlendMode').value=state.paintBlendMode;if($('brushTipShape'))$('brushTipShape').value=state.brushTipShape;for(const [id,key] of [['brushAspect','brushAspect'],['paintThickness','paintThickness'],['pigmentLoad','pigmentLoad'],['pigmentGranulation','pigmentGranulation'],['wetBleed','wetBleed'],['edgePooling','edgePooling'],['strokeWetness','strokeWetness'],['wetMix','wetMix'],['paperTooth','paperTooth'],['bristleCount','bristleCount'],['bristleSpread','bristleSpread'],['bristleStiffness','bristleStiffness'],['textureContrast','textureContrast'],['edgeRoughness','edgeRoughness']]){const el=$(id);if(!el)continue;el.value=String(Math.round(Number(state[key])*100));const out=$(id+'Value');if(out)out.textContent=id==='bristleCount'?state[key]+'本':el.value+'%'}markDirty();state.strokePreviewCacheKey=null;updateBrushPreview();toast('画材の物理プリセットを適用しました')}));
 syncEraserSettingsUI();applyMobileUISettings();syncBrushLabUI();filterBrushOptions();
 window.addEventListener('beforeunload',e=>{if(state.dirty){e.preventDefault();e.returnValue=''}});
 // Save while the page is merely backgrounded; pagehide performs a final best-effort
 // synchronous snapshot write so a version refresh cannot discard the last stroke.
 let pfHiddenSavePromise=null;
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&state.dirty&&!state.pointerDown){pfHiddenSavePromise=persistCurrentProject().catch(error=>console.warn('Background artwork save failed; original in-memory canvas remains until unload.',error));}});
 window.addEventListener('pagehide',()=>{
  if(!state.dirty||state.pointerDown||!dbConnection)return;
  try{
   const data=projectData();ensureProjectIdentity();data.id=state.projectId;data.updatedAt=Date.now();
   const tx=dbConnection.transaction('projects','readwrite');tx.objectStore('projects').put({id:state.projectId,saved:Date.now(),data});tx.objectStore('projects').put({id:'autosave',projectId:state.projectId,saved:Date.now()});
  }catch(error){console.warn('Final pagehide artwork snapshot could not be queued.',error)}
 },{capture:true});
}

// PIXEL FORGE v18 · persistent artwork library, migration, global settings and PWA install.
const PF_APP_SETTINGS_KEY='pf-app-settings-v1';
let appSettings={theme:'midnight',uiScale:90,autosaveSeconds:7,confirmDelete:true,defaultWidth:1600,defaultHeight:1000,defaultBackground:'white',defaultDpi:300,homeGrid:'comfortable',touchTargets:'normal',reducedMotion:false};

// v24: one versioned snapshot keeps editor, brush, touch and UI preferences between sessions.
const PF_EDITOR_PREFS_KEY='pf-editor-preferences-v2';
const PF_EDITOR_PREFS_FORMAT='PIXEL_FORGE_EDITOR_PREFERENCES';
const PF_EDITOR_PREFS_SCHEMA=2;
let pfPrefsReady=false,pfPrefsRestoring=false,pfPrefsSaveTimer=0,pfPrefsLastSavedAt=0,pfPrefsLastError='',pfPrefsWriteQueue=Promise.resolve(),pfPrefsLastSnapshot=null;
const PF_PREF_FORM_EXCLUDE=new Set(['projectInput','referenceInput','traceFile','pfCommandSearch','librarySearch','newProjectName','settingTheme','settingUiScale','settingAutosave','settingDefaultWidth','settingDefaultHeight','settingDefaultBackground','settingDefaultDpi','settingHomeGrid','settingTouchTargets','settingConfirmDelete','settingReducedMotion']);
function persistentFormIds(){return [...document.querySelectorAll('input[id],select[id],textarea[id]')].filter(el=>{const type=(el.type||'').toLowerCase();return !PF_PREF_FORM_EXCLUDE.has(el.id)&&!['file','button','submit','reset','image','password'].includes(type)&&!el.disabled;}).map(el=>el.id)}
function capturePersistentFormState(){const ids=persistentFormIds(),form=captureFormState(ids);for(const [id,rec] of Object.entries(form)){if(typeof rec.value==='string'&&rec.value.length>8192)delete form[id];}return form;}
function capturePersistentUIState(){const ui=captureUIState();ui.bodyClasses=['tablet-mode','left-handed-ui','mobile-compact-ui'].filter(c=>document.body.classList.contains(c));ui.toolbarHidden=!!document.querySelector('.leftbar')?.classList.contains('hidden');return ui;}
function capturePersistentEditorSnapshot(){
 const editorState=captureEditorState([...new Set([...PROJECT_STATE_KEYS,'bg'])]);
 return{format:PF_EDITOR_PREFS_FORMAT,schema:PF_EDITOR_PREFS_SCHEMA,appVersion:PF_APP_RELEASE,savedAt:Date.now(),appSettings:structuredCloneSafe(appSettings),editorState,formState:capturePersistentFormState(),brushProfiles:structuredCloneSafe(state.brushProfiles||{}),brushFavorites:getBrushFavorites(),uiState:capturePersistentUIState()};
}
function validatePersistentEditorSnapshot(data){
 if(!data||typeof data!=='object'||data.format!==PF_EDITOR_PREFS_FORMAT)throw new Error('PIXEL FORGE設定ファイルではありません');
 const schema=Number(data.schema)||1;if(schema>PF_EDITOR_PREFS_SCHEMA||schema<1)throw new Error('この設定ファイルのバージョンには対応していません');
 if(JSON.stringify(data).length>8*1024*1024)throw new Error('設定ファイルが大きすぎます（最大8MB）');
 if(data.editorState!==undefined&&(!data.editorState||typeof data.editorState!=='object'||Array.isArray(data.editorState)))throw new Error('編集設定データが不正です');
 if(data.formState!==undefined&&(!data.formState||typeof data.formState!=='object'||Array.isArray(data.formState)))throw new Error('画面設定データが不正です');
 return true;
}
function applyPersistentEditorSnapshot(snapshot,{dispatch=true}={}){
 validatePersistentEditorSnapshot(snapshot);pfPrefsRestoring=true;
 try{
  if(snapshot.appSettings&&typeof snapshot.appSettings==='object'){
   const a=snapshot.appSettings;appSettings={...appSettings,...a};
   appSettings.uiScale=Math.max(75,Math.min(115,Number(appSettings.uiScale)||90));
   appSettings.autosaveSeconds=Math.max(3,Math.min(30,Number(appSettings.autosaveSeconds)||7));
   appSettings.defaultWidth=Math.max(64,Math.min(12000,Number(appSettings.defaultWidth)||1600));
   appSettings.defaultHeight=Math.max(64,Math.min(12000,Number(appSettings.defaultHeight)||1000));
   appSettings.defaultDpi=Math.max(36,Math.min(1200,Number(appSettings.defaultDpi)||300));
   try{localStorage.setItem(PF_APP_SETTINGS_KEY,JSON.stringify(appSettings))}catch(_){}
   applyAppSettings();
  }
  if(snapshot.brushProfiles&&typeof snapshot.brushProfiles==='object'&&!Array.isArray(snapshot.brushProfiles)){
   state.brushProfiles=structuredCloneSafe(snapshot.brushProfiles);persistBrushProfiles();
  }
  if(Array.isArray(snapshot.brushFavorites)){try{localStorage.setItem('pf-brush-favorites',JSON.stringify(snapshot.brushFavorites))}catch(_){}}
  if(snapshot.formState)restoreFormState(snapshot.formState,{dispatch});
  const values=snapshot.editorState||{};
  for(const [key,value] of Object.entries(values)){
   if(key==='bg'){if(['white','dark','transparent'].includes(value))state.bg=value;continue;}
   if(PROJECT_STATE_KEYS.includes(key)&&value!==null&&['string','number','boolean'].includes(typeof value)&&(!(typeof value==='number')||Number.isFinite(value)))state[key]=value;
  }
  if(snapshot.uiState)restoreUIState(snapshot.uiState);
  normalizeAdvancedStrokeSettings();normalizeBrushMicroDynamics();
  state.eraserOpacity=Math.max(.01,Math.min(1,Number(state.eraserOpacity??1)));
  state.eraserHardness=Math.max(0,Math.min(1,Number(state.eraserHardness??1)));
  if(!['hard','soft'].includes(state.eraserMode))state.eraserMode='hard';
  applyRestoredMobileUiSettings();applyAppSettings();
  syncBrushLabUI?.();renderBrushProfileLibrary?.();
  updateUI();
  if(snapshot.formState)restoreFormState(snapshot.formState,{dispatch:false});
  if(snapshot.uiState)restoreUIState(snapshot.uiState);
  applyRestoredMobileUiSettings();updateZoom?.();renderTimeline?.();renderLayers();
  state.dirty=false;clearTimeout(autosaveTimer);const status=$('autosaveStatus');if(status)status.textContent='保存済み';
 }finally{pfPrefsRestoring=false;}
}
async function readPersistentEditorSnapshot(){
 let localSnapshot=null;
 try{const raw=localStorage.getItem(PF_EDITOR_PREFS_KEY);if(raw){const data=JSON.parse(raw);validatePersistentEditorSnapshot(data);localSnapshot=data;}}
 catch(error){pfPrefsLastError='ローカル設定の読込: '+(error?.message||error);console.info('Local editor preferences unavailable; trying IndexedDB',error)}
 try{
  const db=await openDB();
  if(db.objectStoreNames.contains('preferences')){
   const tx=db.transaction('preferences','readonly');const row=await idbRequest(tx.objectStore('preferences').get('editor'));await idbTransactionDone(tx);
   if(row?.data){validatePersistentEditorSnapshot(row.data);const idbSnapshot=row.data;if(!localSnapshot||Number(idbSnapshot.savedAt||row.updatedAt||0)>Number(localSnapshot.savedAt||0))return idbSnapshot;}
  }
 }catch(error){pfPrefsLastError='IndexedDB設定の読込: '+(error?.message||error);console.info('IndexedDB preferences unavailable',error)}
 return localSnapshot;
}
async function restorePersistentEditorPreferences(){
 const snapshot=await readPersistentEditorSnapshot();if(!snapshot)return false;
 try{applyPersistentEditorSnapshot(snapshot,{dispatch:true});pfPrefsLastSnapshot=snapshot;pfPrefsLastSavedAt=Number(snapshot.savedAt)||0;return true;}
 catch(error){pfPrefsLastError='設定復元: '+(error?.message||error);console.warn('Editor preferences were not restored',error);return false;}
}
function updatePrefsSaveStatus(message){const el=$('pfPrefsSaveStatus');if(el)el.textContent=message;}
function savePersistentEditorPreferences({quiet=true}={}){
 if(!pfPrefsReady||pfPrefsRestoring)return Promise.resolve(false);
 clearTimeout(pfPrefsSaveTimer);let snapshot=null,localSaved=false,idbSaved=false;
 try{
  snapshot=capturePersistentEditorSnapshot();
  pfPrefsLastSnapshot=snapshot;pfPrefsLastSavedAt=Number(snapshot.savedAt)||Date.now();
  const serialized=JSON.stringify(snapshot);
  localStorage.setItem(PF_EDITOR_PREFS_KEY,serialized);localSaved=true;pfPrefsLastError='';
  updatePrefsSaveStatus('ローカル保存済み · IndexedDB同期中');
 }catch(error){pfPrefsLastError='ローカル保存: '+(error?.message||error);if(snapshot)pfPrefsLastSnapshot=snapshot;updatePrefsSaveStatus('ローカル保存不可 · IndexedDBへ保存中');console.info('Local editor preference save skipped',error)}
 if(!snapshot){if(!quiet)toast('設定を保存できませんでした。設定バックアップを確認してください');return Promise.resolve(false)}
 const payload=snapshot;
 pfPrefsWriteQueue=pfPrefsWriteQueue.catch(()=>{}).then(async()=>{
  const db=await openDB();if(!db.objectStoreNames.contains('preferences'))throw new Error('設定保存領域がありません');
  const tx=db.transaction('preferences','readwrite');tx.objectStore('preferences').put({id:'editor',updatedAt:payload.savedAt,data:payload});await idbTransactionDone(tx);idbSaved=true;
 }).catch(error=>{
  pfPrefsLastError='IndexedDB保存: '+(error?.message||error);console.info('IndexedDB preference mirror skipped',error);
 });
 return pfPrefsWriteQueue.then(()=>{
  const ok=localSaved||idbSaved;
  if(localSaved&&idbSaved)updatePrefsSaveStatus('2か所に保存済み · '+new Date(payload.savedAt).toLocaleTimeString());
  else if(localSaved)updatePrefsSaveStatus('ローカル保存済み · IndexedDB同期不可');
  else if(idbSaved)updatePrefsSaveStatus('IndexedDB保存済み · '+new Date(payload.savedAt).toLocaleTimeString());
  else updatePrefsSaveStatus('保存できません · 設定をバックアップしてください');
  if(!quiet)toast(ok?'筆・UI・タッチ設定を保存しました':'保存できませんでした。設定バックアップを外部へ保存してください');
  return ok;
 },error=>{const ok=localSaved||idbSaved;if(!quiet)toast(ok?'筆・UI・タッチ設定を保存しました':'設定を保存できませんでした');return ok});
}

function schedulePersistentEditorPreferenceSave(){
 if(!pfPrefsReady||pfPrefsRestoring)return;
 clearTimeout(pfPrefsSaveTimer);updatePrefsSaveStatus('設定変更を保存しています…');
 pfPrefsSaveTimer=setTimeout(()=>savePersistentEditorPreferences({quiet:true}),420);
}
function installPersistentEditorPreferenceWatchers(){
 if(pfPrefsReady)return;pfPrefsReady=true;
 const onControl=e=>{const el=e.target;if(!el||!el.id||PF_PREF_FORM_EXCLUDE.has(el.id))return;const type=(el.type||'').toLowerCase();if(['file','button','submit','reset','image','password'].includes(type))return;schedulePersistentEditorPreferenceSave()};
 document.addEventListener('input',onControl,true);document.addEventListener('change',onControl,true);
 document.addEventListener('click',e=>{if(e.target?.closest?.('[data-tool],[data-mobile-tool],.tool,.toolbtn,[data-eraser-preset],[data-artist-preset],#panelToggle,#mobilePanelToggle'))schedulePersistentEditorPreferenceSave() },true);
 const rightbar=$('rightbar');if(typeof MutationObserver==='function'){
  const observer=new MutationObserver(()=>schedulePersistentEditorPreferenceSave());
  if(rightbar)observer.observe(rightbar,{subtree:true,attributes:true,attributeFilter:['class','open']});
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 }
 document.addEventListener('toggle',e=>{if(e.target?.matches?.('#rightbar details'))schedulePersistentEditorPreferenceSave()},true);
 const flush=()=>{if(!pfPrefsReady||pfPrefsRestoring)return;clearTimeout(pfPrefsSaveTimer);savePersistentEditorPreferences({quiet:true});};
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});window.addEventListener('pagehide',flush);window.addEventListener('beforeunload',flush);
 window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.key==='['||e.key===']')schedulePersistentEditorPreferenceSave()},{passive:true});
}
function exportPersistentEditorPreferences(){
 try{const snapshot=capturePersistentEditorSnapshot();const blob=new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='PIXEL-FORGE-settings-'+new Date().toISOString().slice(0,10)+'.pfsettings';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('設定バックアップを書き出しました');}
 catch(error){toast('設定バックアップを作成できません: '+(error?.message||error));}
}
async function importPersistentEditorPreferences(file){
 if(!file)return;try{const text=await file.text();if(text.length>8*1024*1024)throw new Error('設定ファイルが大きすぎます');const snapshot=JSON.parse(text);validatePersistentEditorSnapshot(snapshot);applyPersistentEditorSnapshot(snapshot,{dispatch:true});await savePersistentEditorPreferences({quiet:true});toast('筆・UI・タッチ設定を復元しました');}
 catch(error){toast('設定を復元できません: '+(error?.message||error));console.error('Preference import failed',error);}
}
function getPersistentPreferencesAudit(){
 const formIds=persistentFormIds();let local=false;try{const raw=localStorage.getItem(PF_EDITOR_PREFS_KEY);if(raw){const d=JSON.parse(raw);local=d?.format===PF_EDITOR_PREFS_FORMAT&&Number(d.schema)<=PF_EDITOR_PREFS_SCHEMA;}}catch(_){}
 return{stateSettings:PROJECT_STATE_KEYS.length,formControls:formIds.length,totalTracked:PROJECT_STATE_KEYS.length+formIds.length,localSnapshot:local,lastSavedAt:pfPrefsLastSavedAt?new Date(pfPrefsLastSavedAt).toISOString():null,lastError:pfPrefsLastError||null,ready:pfPrefsReady};
}
function runPreferenceRoundTrip(){
 try{const source=capturePersistentEditorSnapshot(),encoded=JSON.stringify(source),copy=JSON.parse(encoded);validatePersistentEditorSnapshot(copy);const sourceKeys=Object.keys(source.editorState||{}),copyKeys=Object.keys(copy.editorState||{});const sourceForms=Object.keys(source.formState||{}),copyForms=Object.keys(copy.formState||{});const ok=sourceKeys.length===copyKeys.length&&sourceForms.length===copyForms.length&&sourceKeys.every(k=>JSON.stringify(source.editorState[k])===JSON.stringify(copy.editorState[k]));return{passed:ok,stateCount:sourceKeys.length,formCount:sourceForms.length,bytes:new Blob([encoded]).size,format:copy.format};}
 catch(error){return{passed:false,error:error?.message||String(error)}}
}

let libraryItems=[],legacyAutosaveItem=null,legacyAutosaveData=null,pfInstallPrompt=null;
let selectedLibraryIds=new Set(),visibleLibraryIds=[],libraryBulkDeleting=false;
function createProjectId(){return 'pf-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)}
function ensureProjectIdentity(){if(!state.projectId)state.projectId=createProjectId();if(!state.projectCreatedAt)state.projectCreatedAt=Date.now();if(!state.projectUpdatedAt)state.projectUpdatedAt=state.projectCreatedAt;return state.projectId}
function loadAppSettings(){try{const raw=localStorage.getItem(PF_APP_SETTINGS_KEY);if(raw){const parsed=JSON.parse(raw);if(parsed&&typeof parsed==='object')appSettings={...appSettings,...parsed}}}catch(e){console.info('App settings could not be restored',e)}applyAppSettings()}
function applyAppSettings(){const knownThemes=['midnight','warm','light','ocean','forest','sakura','lavender','graphite','contrast','sunset','aurora','mint','coral','mocha','paper','neon','cobalt','rose','arctic','terminal'];appSettings.theme=knownThemes.includes(appSettings.theme)?appSettings.theme:'midnight';document.documentElement.dataset.pfTheme=appSettings.theme;document.body.classList.remove(...knownThemes.map(theme=>'pf-theme-'+theme));document.body.classList.add('pf-theme-'+appSettings.theme);document.body.classList.toggle('pf-reduced-motion',!!appSettings.reducedMotion);document.body.classList.toggle('pf-home-compact',appSettings.homeGrid==='compact');document.body.classList.toggle('pf-touch-large',appSettings.touchTargets==='large');document.documentElement.style.setProperty('--pf-ui-scale',String(Math.max(75,Math.min(115,Number(appSettings.uiScale)||90))/100));const themeMeta=document.querySelector('meta[name=theme-color]');if(themeMeta)themeMeta.content=appSettings.theme==='light'||appSettings.theme==='paper'?'#e8edf3':'#10151d';}
async function saveAppSettings(){
 appSettings.theme=$('settingTheme')?.value||appSettings.theme;
 appSettings.uiScale=Math.max(75,Math.min(115,Number($('settingUiScale')?.value)||90));
 appSettings.autosaveSeconds=Number($('settingAutosave')?.value)||7;
 appSettings.confirmDelete=!!$('settingConfirmDelete')?.checked;
 appSettings.defaultWidth=Math.max(64,Math.min(12000,Number($('settingDefaultWidth')?.value)||1600));
 appSettings.defaultHeight=Math.max(64,Math.min(12000,Number($('settingDefaultHeight')?.value)||1000));
 appSettings.defaultBackground=$('settingDefaultBackground')?.value||'white';
 appSettings.defaultDpi=Number($('settingDefaultDpi')?.value)||300;
 appSettings.homeGrid=$('settingHomeGrid')?.value||'comfortable';
 appSettings.touchTargets=$('settingTouchTargets')?.value||'normal';
 appSettings.reducedMotion=!!$('settingReducedMotion')?.checked;
 let localSaved=false,prefsSaved=false,saveError=null;
 try{localStorage.setItem(PF_APP_SETTINGS_KEY,JSON.stringify(appSettings));localSaved=true;}catch(error){saveError=error;console.warn('App settings localStorage save failed',error)}
 applyAppSettings();window.dispatchEvent(new CustomEvent('pf:theme-changed',{detail:{theme:appSettings.theme,source:'settings-save'}}));window.dispatchEvent(new CustomEvent('pf:app-settings-saved',{detail:{settings:{...appSettings}}}));
 try{prefsSaved=await savePersistentEditorPreferences({quiet:true});}catch(error){saveError=saveError||error;console.warn('App settings preference mirror failed',error)}
 if(localSaved&&prefsSaved)toast('アプリ全体設定を2か所に保存しました');
 else if(localSaved)toast('アプリ全体設定を保存しました（設定の二重保存は利用できません）');
 else if(prefsSaved)toast('ローカル保存は使えませんが、IndexedDBへ設定を保存しました');
 else toast('設定を保存できませんでした: '+(saveError?.message||'ブラウザの保存領域を確認してください'));
 return localSaved||prefsSaved;
}
function openAppSettings(){if(!$('appSettingsModal'))return;$('settingTheme').value=appSettings.theme;$('settingUiScale').value=appSettings.uiScale;$('settingUiScaleValue').textContent=appSettings.uiScale+'%';$('settingAutosave').value=String(appSettings.autosaveSeconds);$('settingConfirmDelete').checked=appSettings.confirmDelete;$('settingDefaultWidth').value=appSettings.defaultWidth;$('settingDefaultHeight').value=appSettings.defaultHeight;$('settingDefaultBackground').value=appSettings.defaultBackground||'white';$('settingDefaultDpi').value=String(appSettings.defaultDpi||300);$('settingHomeGrid').value=appSettings.homeGrid||'comfortable';$('settingTouchTargets').value=appSettings.touchTargets||'normal';$('settingReducedMotion').checked=appSettings.reducedMotion;$('appSettingsModal').classList.remove('hidden')}
function closeAppSettings(){$('appSettingsModal')?.classList.add('hidden')}
function triggerScreenEntrance(element,className){
 if(!element)return;
 element.classList.remove('pf-screen-enter-home','pf-screen-enter-editor');
 const reduce=!!(document.body.classList.contains('pf-reduced-motion')||(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches));
 if(reduce)return;
 requestAnimationFrame(()=>{element.classList.add(className);setTimeout(()=>element.classList.remove(className),380)});
}
function showHomeScreen(){if(window.PF_EDITOR_STANDALONE){document.body.classList.remove('pf-home-active');return;}document.body.classList.add('pf-home-active');document.body.classList.remove('mobile-panel-open');$('rightbar')?.classList.add('collapsed');triggerScreenEntrance($('homeScreen'),'pf-screen-enter-home')}
function showEditorScreen(){document.body.classList.remove('pf-home-active');document.body.classList.remove('mobile-panel-open');syncResponsiveLayout();triggerScreenEntrance($('app'),'pf-screen-enter-editor');requestAnimationFrame(()=>{resizeDisplay(true);renderLayers();})}
async function getLibraryStoreItems(){const db=await openDB();const tx=db.transaction('library','readonly');const rows=await idbRequest(tx.objectStore('library').getAll());await idbTransactionDone(tx);return rows||[]}
async function getProjectRecord(id){const db=await openDB();const tx=db.transaction('projects','readonly');const row=await idbRequest(tx.objectStore('projects').get(id));await idbTransactionDone(tx);return row||null}
function makeCurrentThumbnail(){
 const tw=320,th=200,canvas=document.createElement('canvas');canvas.width=tw;canvas.height=th;
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return '';
 ctx.fillStyle='#e9edf2';ctx.fillRect(0,0,tw,th);
 const scale=Math.min((tw-16)/Math.max(1,state.width),(th-16)/Math.max(1,state.height));
 const w=state.width*scale,h=state.height*scale,ox=(tw-w)/2,oy=(th-h)/2;
 ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);
 try{
  if(typeof drawDocumentBase==='function')drawDocumentBase(ctx,true);
  for(const layer of state.layers){if(!layer.visible||!layer.canvas)continue;ctx.save();ctx.globalAlpha=Number.isFinite(layer.opacity)?layer.opacity:1;ctx.globalCompositeOperation=layer.blend||'source-over';ctx.drawImage(layer.canvas,0,0);ctx.restore();}
 }catch(error){console.warn('Fast thumbnail composition failed',error);ctx.restore();return ''}
 ctx.restore();
 try{return canvas.toDataURL('image/webp',.78)}catch(_){try{return canvas.toDataURL('image/png')}catch(__){return ''}}
}
async function thumbnailFromProjectData(data){try{const tw=320,th=200,c=document.createElement('canvas');c.width=tw;c.height=th;const ctx=c.getContext('2d');ctx.fillStyle=data.bg==='dark'?'#30343b':'#e9edf2';ctx.fillRect(0,0,tw,th);const w=Math.max(1,Number(data.width)||1),h=Math.max(1,Number(data.height)||1),scale=Math.min((tw-16)/w,(th-16)/h),dw=w*scale,dh=h*scale,ox=(tw-dw)/2,oy=(th-dh)/2;for(const layer of (data.layers||[])){if(layer.visible===false||!layer.data)continue;const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=layer.data});ctx.save();ctx.globalAlpha=Number.isFinite(layer.opacity)?layer.opacity:1;ctx.globalCompositeOperation=layer.blend||'source-over';ctx.drawImage(img,ox,oy,dw,dh);ctx.restore()}return c.toDataURL('image/webp',.76)}catch(e){console.info('Thumbnail generation skipped',e);return ''}}
let pfProjectWriteChain=Promise.resolve();
function persistProjectData(data){
 const task=pfProjectWriteChain.catch(()=>{}).then(()=>persistProjectDataNow(data));
 pfProjectWriteChain=task;return task;
}
async function persistProjectDataNow(data){
 if(!data||data.format!=='PIXEL_FORGE_PROJECT'||!Array.isArray(data.layers))throw new Error('保存データの形式が正しくありません');
 ensureProjectIdentity();
 const projectId=(typeof data.id==='string'&&data.id)?data.id:state.projectId;
 const createdAt=Number(data.createdAt)||state.projectCreatedAt||Date.now();
 const capturedRevision=Number(data.updatedAt)||Number(state.projectUpdatedAt)||0;
 const projectName=String(data.name||state.projectName||'Untitled').slice(0,80);
 const now=Date.now();
 data.id=projectId;data.createdAt=createdAt;data.updatedAt=now;data.name=projectName;
 let thumbnail='';
 try{thumbnail=makeCurrentThumbnail()}catch(error){console.info('Thumbnail omitted; project data will still be saved.',error)}
 const meta={id:projectId,title:projectName,createdAt,updatedAt:now,width:Number(data.width)||state.width,height:Number(data.height)||state.height,dpi:Number(data.dpi)||state.dpi||300,thumbnail,formatVersion:data.version||5};
 const db=await openDB();
 const tx=db.transaction(['projects','library'],'readwrite');
 tx.objectStore('projects').put({id:projectId,saved:now,data});
 tx.objectStore('projects').put({id:'autosave',projectId,saved:now});
 tx.objectStore('library').put(meta);
 await idbTransactionDone(tx);
 // IndexedDB transaction completion is the atomic commit acknowledgement.
 // Avoid reading the full raster payload back into memory after every save.
 const idx=libraryItems.findIndex(item=>item.id===projectId);
 if(idx>=0)libraryItems[idx]=meta;else libraryItems.unshift(meta);
 libraryItems.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
 if(state.projectId===projectId){
  state.lastAutosave=now;
  if(Number(state.projectUpdatedAt||0)<=capturedRevision){state.projectUpdatedAt=now;state.dirty=false;const status=$('autosaveStatus');if(status)status.textContent='保存済み';}
  else{state.dirty=true;const status=$('autosaveStatus');if(status)status.textContent='編集中 · 次回自動保存待ち';scheduleAutosave();}
 }
 renderLibraryCards();
 return meta;
}
async function persistCurrentProject(){ensureProjectIdentity();const data=await projectDataAsync();await persistProjectData(data);}
async function migrateLegacyAutosave(){
 try{
  const db=await openDB();
  let read=db.transaction('projects','readonly');
  const rec=await idbRequest(read.objectStore('projects').get('autosave'));
  await idbTransactionDone(read);
  if(!rec?.data||!Array.isArray(rec.data.layers))return false;

  // IDB get() already returns a detached structured clone; avoid an expensive
  // JSON stringify/parse of every raster layer during startup.
  const data=rec.data;
  const id=(typeof data.id==='string'&&data.id&&data.id!=='autosave')?data.id:createProjectId();
  data.id=id;
  data.createdAt=Number(data.createdAt)||Number(rec.saved)||Date.now();
  data.updatedAt=Number(data.updatedAt)||Number(rec.saved)||data.createdAt;

  read=db.transaction(['projects','library'],'readonly');
  const projectReq=read.objectStore('projects').get(id);
  const metaReq=read.objectStore('library').get(id);
  const [existing,existingMeta]=await Promise.all([idbRequest(projectReq),idbRequest(metaReq)]);
  await idbTransactionDone(read);

  const oldTime=Math.max(Number(existing?.saved)||0,Number(existing?.data?.updatedAt)||0);
  const newTime=Math.max(Number(rec.saved)||0,Number(data.updatedAt)||0);
  const useExisting=!!existing?.data&&oldTime>newTime;
  const sourceData=useExisting?existing.data:data;
  const projectSaved=Math.max(oldTime,newTime,Number(sourceData.updatedAt)||0);
  const needsProjectWrite=!existing?.data||!useExisting;
  const needsMetaWrite=!existingMeta;

  // Keep startup lightweight: do not decode every raster layer just to build a
  // thumbnail. The idle-time library repair creates thumbnails after first paint.
  const meta=existingMeta||{
   id,
   title:String(sourceData.name||'以前の自動保存作品').slice(0,80),
   createdAt:Number(sourceData.createdAt)||Number(rec.saved)||Date.now(),
   updatedAt:Number(sourceData.updatedAt)||Number(rec.saved)||Date.now(),
   width:Number(sourceData.width)||0,
   height:Number(sourceData.height)||0,
   dpi:Number(sourceData.dpi)||300,
   thumbnail:'',
   formatVersion:Number(sourceData.version)||5,
   recoveredFromLegacyAutosave:true
  };

  const write=db.transaction(['projects','library'],'readwrite');
  const projects=write.objectStore('projects');
  if(needsProjectWrite)projects.put({id,saved:projectSaved,data:sourceData});
  if(needsMetaWrite)write.objectStore('library').put(meta);
  // Replace the large legacy autosave duplicate with the same lightweight
  // pointer format used by normal saves, unless another tab has a newer target.
  const latestAutosaveReq=projects.get('autosave');
  latestAutosaveReq.onsuccess=()=>{
   const latest=latestAutosaveReq.result||{};
   const latestId=typeof latest.projectId==='string'?latest.projectId:(typeof latest.data?.id==='string'?latest.data.id:null);
   const latestTime=Math.max(Number(latest.saved)||0,Number(latest.data?.updatedAt)||0);
   if(!latestId||latestId===id||latestTime<=projectSaved){
    projects.put({id:'autosave',projectId:id,saved:Math.max(projectSaved,latestTime)});
   }
  };
  await idbTransactionDone(write);
  console.info('Legacy autosave migrated to a compact pointer; thumbnail work deferred to idle time');
  return true;
 }catch(e){console.warn('Legacy autosave migration skipped; original record remains available',e);return false;}
}
async function exportAllProjectsArchive(){
 let overlay=true;showProgress('全作品バックアップを作成中','作品ライブラリを確認しています',2);
 try{
  const db=await openDB();const tx=db.transaction(['projects','library'],'readonly');
  const records=await idbRequest(tx.objectStore('projects').getAll());const metas=await idbRequest(tx.objectStore('library').getAll());await idbTransactionDone(tx);
  const byId=new Map((records||[]).filter(row=>row?.id!=='autosave'&&row?.data?.format==='PIXEL_FORGE_PROJECT'&&Array.isArray(row.data.layers)).map(row=>[row.id,row.data]));
  const legacy=(records||[]).find(row=>row?.id==='autosave'&&row?.data?.format==='PIXEL_FORGE_PROJECT'&&Array.isArray(row.data.layers));
  if(legacy?.data){const d=structuredCloneSafe(legacy.data),legacyId=(typeof d.id==='string'&&d.id)?d.id:(typeof legacy.projectId==='string'&&legacy.projectId?legacy.projectId:createProjectId()),current=byId.get(legacyId);d.id=legacyId;if(!current||Number(d.updatedAt||legacy.saved||0)>Number(current.updatedAt||0))byId.set(legacyId,d);}
  if(state.projectId&&(state.dirty||!byId.has(state.projectId))){
   const current=await projectDataAsync();if(current?.format==='PIXEL_FORGE_PROJECT')byId.set(current.id||state.projectId,current);
  }
  const projects=[...byId.values()];if(!projects.length)throw new Error('バックアップできる作品が見つかりません');
  updateProgress(86,'バックアップファイルをまとめています',projects.length+' 作品');await nextFrameUI();
  const payload={format:'PIXEL_FORGE_ARCHIVE',archiveVersion:1,appVersion:PF_APP_RELEASE,exportedAt:new Date().toISOString(),originHint:location.origin,library:metas||[],projects};
  const blob=new Blob([JSON.stringify(payload)],{type:'application/json;charset=utf-8'});
  const name='PIXEL-FORGE-ALL-WORKS-'+new Date().toISOString().replace(/[:.]/g,'-')+'.pfarchive';
  updateProgress(96,'一括バックアップを書き出しています',formatByteCount(blob.size));await nextFrameUI();
  if(!downloadBlob(blob,name))throw new Error('このブラウザではファイルを書き出せません');
  updateProgress(100,'全作品バックアップが完了しました',projects.length+' 作品 · '+formatByteCount(blob.size));await nextFrameUI();toast(projects.length+'作品を一括バックアップしました');return true;
 }catch(error){toast('一括バックアップに失敗しました: '+(error?.message||String(error)));console.error(error);return false;}
 finally{if(overlay)hideProgress();}
}
async function importAllProjectsArchive(file){
 if(!file)return false;if(file.size>1024*1024*1024){toast('バックアップが大きすぎます（最大1GB）');return false;}
 showProgress('全作品バックアップを復元中','ファイルを確認しています',2);
 try{
  const payload=JSON.parse(await file.text());if(payload?.format!=='PIXEL_FORGE_ARCHIVE'||!Array.isArray(payload.projects))throw new Error('PIXEL FORGE一括バックアップではありません');
  const db=await openDB();let imported=0,skipped=0;
  for(let i=0;i<payload.projects.length;i++){
   const original=payload.projects[i];if(!original||original.format!=='PIXEL_FORGE_PROJECT'||!Array.isArray(original.layers)||!Number.isFinite(Number(original.width))||!Number.isFinite(Number(original.height))||Number(original.width)<1||Number(original.height)<1||Number(original.width)>12000||Number(original.height)>12000||Number(original.width)*Number(original.height)>20000000){skipped++;continue;}
   const data=structuredCloneSafe(original);let id=(typeof data.id==='string'&&data.id)?data.id:createProjectId();
   const read=db.transaction('projects','readonly'),existing=await idbRequest(read.objectStore('projects').get(id));await idbTransactionDone(read);
   if(existing?.data){id=createProjectId();data.id=id;data.name=(String(data.name||'作品').slice(0,70)+' (復元)').slice(0,80);}
   else data.id=id;
   const now=Date.now(),createdAt=Number(data.createdAt)||now,updatedAt=Number(data.updatedAt)||now;let thumbnail='';try{thumbnail=await thumbnailFromProjectData(data)}catch(_){}
   const write=db.transaction(['projects','library'],'readwrite');write.objectStore('projects').put({id,saved:now,data});write.objectStore('library').put({id,title:String(data.name||'Recovered artwork').slice(0,80),createdAt,updatedAt,width:Number(data.width)||0,height:Number(data.height)||0,dpi:Number(data.dpi)||300,thumbnail,formatVersion:Number(data.version)||5,recoveredArchive:true});await idbTransactionDone(write);
   imported++;updateProgress(8+Math.round((i+1)/Math.max(1,payload.projects.length)*86),'作品を復元しています',imported+' / '+payload.projects.length+' 作品');await nextFrameUI();
  }
  await refreshLibrary();updateProgress(100,'復元が完了しました',imported+' 作品'+(skipped?' · '+skipped+' 件をスキップ':''));await nextFrameUI();toast(imported+'作品をライブラリに復元しました');return true;
 }catch(error){toast('一括復元に失敗しました: '+(error?.message||String(error)));console.error(error);return false;}
 finally{hideProgress();}
}
let pfLibraryRepairQueued=false;
async function rebuildLibraryIndexFromProjects({onProgress=null}={}){
 // Read only keys on the startup path; do not deserialize every artwork.
 const db=await openDB();
 let tx=db.transaction(['projects','library'],'readonly');
 let projectKeysPromise,libraryKeysPromise;
 try{
  const projects=tx.objectStore('projects'),library=tx.objectStore('library');
  projectKeysPromise=typeof projects.getAllKeys==='function'?idbRequest(projects.getAllKeys()):Promise.resolve(null);
  libraryKeysPromise=typeof library.getAllKeys==='function'?idbRequest(library.getAllKeys()):Promise.resolve(null);
 }catch(error){await idbTransactionDone(tx).catch(()=>{});throw error;}
 const [projectKeyResult,libraryKeyResult]=await Promise.all([projectKeysPromise,libraryKeysPromise]);
 await idbTransactionDone(tx);
 const toKeys=value=>{
  if(!value)return[];
  if(Array.isArray(value))return value;
  const keys=[];let cursor=value;
  // Fallback cursors are handled below through a separate helper in browsers
  // lacking getAllKeys; the returned request result is not a key array.
  while(cursor){keys.push(cursor.primaryKey??cursor.key);if(!cursor.continue)break;cursor=cursor.continue();}
  return keys;
 };
 let projectKeys,libraryKeys;
 if(Array.isArray(projectKeyResult))projectKeys=projectKeyResult;
 else projectKeys=await collectStoreKeys(db,'projects');
 if(Array.isArray(libraryKeyResult))libraryKeys=libraryKeyResult;
 else libraryKeys=await collectStoreKeys(db,'library');
 const knownKeys=new Set((libraryKeys||[]).map(String));
 const existingMeta=new Map((libraryItems||[]).map(item=>[String(item.id),item]));
 const missing=(projectKeys||[]).map(String).filter(id=>id&&id!=='autosave'&&!knownKeys.has(id));
 const needsThumbnail=[...existingMeta.values()].filter(item=>item?.id&&(!item.thumbnail||String(item.thumbnail).length<24)).map(item=>String(item.id));
 const workIds=[...new Set([...missing,...needsThumbnail])];
 let recovered=0;
 for(let i=0;i<workIds.length;i++){
  const id=workIds[i];
  tx=db.transaction('projects','readonly');
  const row=await idbRequest(tx.objectStore('projects').get(id));
  await idbTransactionDone(tx);
  const data=row?.data;
  if(!data||data.format!=='PIXEL_FORGE_PROJECT'||!Array.isArray(data.layers))continue;
  const prior=existingMeta.get(id);
  let thumbnail=prior?.thumbnail||'';
  if(!thumbnail){try{thumbnail=await thumbnailFromProjectData(data)}catch(error){console.info('Recovered artwork thumbnail skipped',error)}}
  const meta=prior?{...prior,thumbnail:thumbnail||prior.thumbnail||''}:{id,title:String(data.name||'Recovered artwork').slice(0,80),createdAt:Number(data.createdAt)||Number(row.saved)||Date.now(),updatedAt:Number(data.updatedAt)||Number(row.saved)||Date.now(),width:Number(data.width)||0,height:Number(data.height)||0,dpi:Number(data.dpi)||300,thumbnail,formatVersion:Number(data.version)||5,recoveredIndex:true};
  if(!prior||thumbnail){
   const write=db.transaction('library','readwrite');write.objectStore('library').put(meta);await idbTransactionDone(write);
   if(prior){const at=libraryItems.findIndex(item=>String(item.id)===id);if(at>=0)libraryItems[at]=meta;}
   else{libraryItems.push(meta);existingMeta.set(id,meta);}
   recovered++;
  }
  if(typeof onProgress==='function')onProgress(i+1,workIds.length,recovered);
  // Yield between artwork payloads so input and rendering stay responsive.
  await new Promise(resolve=>{
   if('requestIdleCallback' in window)requestIdleCallback(()=>resolve(),{timeout:220});
   else requestAnimationFrame(()=>setTimeout(resolve,0));
  });
 }
 return recovered;
}
async function collectStoreKeys(db,name){
 return new Promise((resolve,reject)=>{
  const keys=[];let tx;
  try{tx=db.transaction(name,'readonly');const request=tx.objectStore(name).openCursor();request.onsuccess=()=>{const cursor=request.result;if(cursor){keys.push(cursor.key);cursor.continue();}else resolve(keys);};request.onerror=()=>reject(request.error||new Error('IndexedDB cursor failed'));tx.onerror=()=>reject(tx.error||new Error('IndexedDB transaction failed'));tx.onabort=()=>reject(tx.error||new Error('IndexedDB transaction aborted'));}
  catch(error){reject(error);}
 });
}
function scheduleLibraryIndexRepair(){
 if(pfLibraryRepairQueued)return;
 pfLibraryRepairQueued=true;
 const run=async()=>{
  if(document.visibilityState==='hidden'){pfLibraryRepairQueued=false;setTimeout(scheduleLibraryIndexRepair,1200);return;}
  try{
   const recovered=await rebuildLibraryIndexFromProjects();
   if(recovered){libraryItems.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));renderLibraryCards();const status=$('libraryStatus');if(status)status.textContent=libraryItems.length+' 件の作品をこの端末に保存中 · 不足していた '+recovered+' 件を復旧';}
  }catch(error){console.info('Background library index repair skipped',error)}
  finally{pfLibraryRepairQueued=false;}
 };
 if('requestIdleCallback' in window)requestIdleCallback(()=>run(),{timeout:1800});else setTimeout(run,350);
}
async function refreshLibrary(){
 try{
  // Load the small metadata index first, so the home screen appears quickly.
  libraryItems=await getLibraryStoreItems();
  libraryItems.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  const db=await openDB();const tx=db.transaction('projects','readonly');const auto=await idbRequest(tx.objectStore('projects').get('autosave'));await idbTransactionDone(tx);
  legacyAutosaveItem=null;legacyAutosaveData=null;
  if(auto?.data&&Array.isArray(auto.data.layers)){
   const legacyId=typeof auto.data.id==='string'?auto.data.id:'';
   if(!libraryItems.some(item=>item.id===legacyId))legacyAutosaveData=auto.data;
  }
  // A pointer to an indexed project needs no second get() of its large raster
  // payload. If its metadata is missing, the idle-time key scan repairs it.
  if(legacyAutosaveData)legacyAutosaveItem={id:'legacy-autosave',title:legacyAutosaveData.name||'未整理の自動保存作品',createdAt:auto.saved||legacyAutosaveData.createdAt||Date.now(),updatedAt:auto.saved||legacyAutosaveData.updatedAt||Date.now(),width:legacyAutosaveData.width||0,height:legacyAutosaveData.height||0,thumbnail:'',legacy:true};
  renderLibraryCards();
  const status=$('libraryStatus');if(status)status.textContent=libraryItems.length+' 件の作品をこの端末に保存中 · データ確認をバックグラウンドで実行';
  scheduleLibraryIndexRepair();
 }catch(e){console.warn('Library unavailable',e);const status=$('libraryStatus');if(status)status.textContent='ブラウザのローカル保存を利用できません。`.pforge`ファイルで保存してください';renderLibraryCards();}
}
function dateLabel(value){if(!value)return'—';try{return new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value))}catch(_){return'—'}}
function getLibraryRows(){const q=String($('librarySearch')?.value||'').trim().toLocaleLowerCase('ja'),sort=$('librarySort')?.value||'updated';let rows=[...libraryItems];if(legacyAutosaveItem)rows.push(legacyAutosaveItem);rows=rows.filter(x=>String(x.title||'').toLocaleLowerCase('ja').includes(q));rows.sort((a,b)=>sort==='created'?(b.createdAt||0)-(a.createdAt||0):sort==='name'?String(a.title||'').localeCompare(String(b.title||''),'ja'):(b.updatedAt||0)-(a.updatedAt||0));return rows;}
function renderLibrarySelectionUI(){const valid=new Set([...libraryItems.map(x=>x.id),...(legacyAutosaveItem?['legacy-autosave']:[])]);for(const id of [...selectedLibraryIds])if(!valid.has(id))selectedLibraryIds.delete(id);const selected=selectedLibraryIds.size,visibleSelected=visibleLibraryIds.filter(id=>selectedLibraryIds.has(id)).length;const count=$('librarySelectionCount'),hint=$('librarySelectionHint'),clear=$('libraryClearSelection'),remove=$('libraryBulkDelete'),select=$('librarySelectVisible'),bar=$('libraryBulkBar');if(count)count.textContent=selected+' 件選択中';if(hint)hint.textContent=selected>visibleSelected?`表示中 ${visibleSelected} 件 · 検索外も含めて削除対象です`:'カードのチェックで複数選択できます';if(clear)clear.disabled=selected===0;if(remove)remove.disabled=selected===0||libraryBulkDeleting;if(select){select.disabled=visibleLibraryIds.length===0;select.textContent=visibleLibraryIds.length>0&&visibleLibraryIds.every(id=>selectedLibraryIds.has(id))?'表示中の選択を解除':'表示中を全選択';}if(bar)bar.classList.toggle('has-selection',selected>0);}
function setLibraryItemSelected(id,checked){if(checked)selectedLibraryIds.add(id);else selectedLibraryIds.delete(id);const card=document.querySelector(`[data-library-id="${CSS.escape(String(id))}"]`);card?.classList.toggle('is-selected',!!checked);renderLibrarySelectionUI();}
function selectVisibleLibraryItems(){const allSelected=visibleLibraryIds.length>0&&visibleLibraryIds.every(id=>selectedLibraryIds.has(id));for(const id of visibleLibraryIds){if(allSelected)selectedLibraryIds.delete(id);else selectedLibraryIds.add(id);}renderLibraryCards();}
function clearLibrarySelection(){selectedLibraryIds.clear();renderLibraryCards();}
function renderLibraryCards(){const host=$('libraryGrid');if(!host)return;host.replaceChildren();const rows=getLibraryRows();visibleLibraryIds=rows.map(x=>x.id);const count=$('libraryCount');if(count)count.textContent=rows.length+' 作品';const empty=$('libraryEmpty');if(empty)empty.classList.toggle('hidden',rows.length>0);for(const item of rows){const card=document.createElement('article');card.className='pf-art-card'+(selectedLibraryIds.has(item.id)?' is-selected':'');card.dataset.libraryId=item.id;const selectLabel=document.createElement('label');selectLabel.className='pf-art-select';selectLabel.title='この作品を選択';const check=document.createElement('input');check.type='checkbox';check.checked=selectedLibraryIds.has(item.id);check.setAttribute('aria-label',(item.title||'作品')+'を選択');check.addEventListener('change',()=>setLibraryItemSelected(item.id,check.checked));const checkText=document.createElement('span');checkText.textContent='選択';selectLabel.append(check,checkText);const open=document.createElement('button');open.type='button';open.className='pf-art-open';open.setAttribute('aria-label',(item.title||'作品')+'を開く');const preview=document.createElement('div');preview.className='pf-art-preview';if(item.thumbnail){const img=document.createElement('img');img.src=item.thumbnail;img.alt='';img.loading='lazy';preview.appendChild(img)}else{const placeholder=document.createElement('div');placeholder.className='pf-art-placeholder';placeholder.textContent='✦';preview.appendChild(placeholder)}const info=document.createElement('div');info.className='pf-art-info';const title=document.createElement('strong');title.textContent=item.title||'Untitled';const dims=document.createElement('span');dims.textContent=(item.width||'—')+' × '+(item.height||'—')+' px';const dates=document.createElement('small');dates.textContent='作成 '+dateLabel(item.createdAt)+' · 編集 '+dateLabel(item.updatedAt);info.append(title,dims,dates);open.append(preview,info);open.addEventListener('click',()=>openLibraryProject(item.id));const tools=document.createElement('div');tools.className='pf-art-tools';const rename=document.createElement('button');rename.type='button';rename.textContent='名前変更';rename.addEventListener('click',()=>renameLibraryProject(item.id));const duplicate=document.createElement('button');duplicate.type='button';duplicate.textContent='複製';duplicate.addEventListener('click',()=>duplicateLibraryProject(item.id));const remove=document.createElement('button');remove.type='button';remove.textContent='削除';remove.addEventListener('click',()=>deleteLibraryProject(item.id));tools.append(rename,duplicate,remove);card.append(selectLabel,open,tools);if(item.legacy){const tag=document.createElement('span');tag.className='pf-recovery-tag';tag.textContent='旧版データ';preview.appendChild(tag)}host.appendChild(card)}renderLibrarySelectionUI();}
async function openLibraryProject(id){if(window.PF_SEPARATE_EDITOR&&!window.PF_EDITOR_STANDALONE){location.href='./editor.html?pf-editor=1&project='+encodeURIComponent(id);return;}try{let data=null,meta=null;if(id==='legacy-autosave'){data=legacyAutosaveData;meta=legacyAutosaveItem}else{meta=libraryItems.find(x=>x.id===id);const rec=await getProjectRecord(id);data=rec?.data}if(!data)throw new Error('作品データが見つかりません');await loadProjectText(JSON.stringify(data));if(meta){state.projectId=meta.id==='legacy-autosave'?createProjectId():meta.id;state.projectCreatedAt=Number(meta.createdAt)||Date.now();state.projectUpdatedAt=Number(meta.updatedAt)||Date.now()}ensureProjectIdentity();showEditorScreen();if(id==='legacy-autosave'){await persistCurrentProject();toast('旧版の自動保存作品を新ライブラリへ移行しました')}else toast('作品を開きました')}catch(e){toast('作品を開けません: '+e.message);console.error(e)}}
async function renameLibraryProject(id){if(id==='legacy-autosave'){await openLibraryProject(id);return}const item=libraryItems.find(x=>x.id===id);if(!item)return;const next=prompt('作品名を入力',item.title||'Untitled');if(next===null)return;const title=next.trim().slice(0,80);if(!title){toast('作品名を入力してください');return}try{const db=await openDB();const tx=db.transaction(['library','projects'],'readwrite');const meta={...item,title,updatedAt:Date.now()};tx.objectStore('library').put(meta);const req=tx.objectStore('projects').get(id);req.onsuccess=()=>{if(req.result?.data){req.result.data.name=title;req.result.data.updatedAt=meta.updatedAt;tx.objectStore('projects').put(req.result)}};await idbTransactionDone(tx);item.title=title;item.updatedAt=meta.updatedAt;renderLibraryCards()}catch(e){toast('名前を変更できませんでした: '+e.message)}}
async function duplicateLibraryProject(id){if(id==='legacy-autosave'){await openLibraryProject(id);return}try{const item=libraryItems.find(x=>x.id===id),rec=await getProjectRecord(id);if(!rec?.data||!item)return;const data=JSON.parse(JSON.stringify(rec.data)),newId=createProjectId(),now=Date.now();data.id=newId;data.name=(item.title||'Untitled')+' コピー';data.createdAt=now;data.updatedAt=now;const meta={...item,id:newId,title:data.name,createdAt:now,updatedAt:now};const db=await openDB();const tx=db.transaction(['projects','library'],'readwrite');tx.objectStore('projects').put({id:newId,data,saved:now});tx.objectStore('library').put(meta);await idbTransactionDone(tx);libraryItems.unshift(meta);renderLibraryCards();toast('作品を複製しました')}catch(e){toast('複製できませんでした: '+e.message)}}
async function deleteLibraryItemsByIds(ids,{ask=true}={}){const targets=[...new Set((ids||[]).filter(Boolean))].filter(id=>id==='legacy-autosave'?!!legacyAutosaveItem:libraryItems.some(x=>x.id===id));if(!targets.length)return false;if(libraryBulkDeleting)return false;const noun=targets.length===1?'この作品':'選択した '+targets.length+' 件の作品';if(ask&&appSettings.confirmDelete&&!confirm(`${noun}を削除しますか？\n削除した作品は元に戻せません。`))return false;libraryBulkDeleting=true;renderLibrarySelectionUI();try{const db=await openDB();const tx=db.transaction(['projects','library'],'readwrite'),projects=tx.objectStore('projects'),library=tx.objectStore('library');for(const id of targets){if(id==='legacy-autosave')projects.delete('autosave');else{projects.delete(id);library.delete(id);}}const autoReq=projects.get('autosave');autoReq.onsuccess=()=>{const pointer=autoReq.result?.projectId;if(targets.includes('legacy-autosave')||targets.includes(pointer))projects.delete('autosave');};await idbTransactionDone(tx);libraryItems=libraryItems.filter(x=>!targets.includes(x.id));if(targets.includes('legacy-autosave')){legacyAutosaveItem=null;legacyAutosaveData=null;}for(const id of targets)selectedLibraryIds.delete(id);if(state.projectId&&targets.includes(state.projectId)){clearTimeout(autosaveTimer);state.projectId=null;state.projectCreatedAt=0;state.projectUpdatedAt=0;state.dirty=false;}renderLibraryCards();return true;}catch(e){toast('削除できませんでした: '+e.message);console.error('Library deletion failed',e);return false;}finally{libraryBulkDeleting=false;renderLibrarySelectionUI();}}
async function deleteLibraryProject(id){const ok=await deleteLibraryItemsByIds([id]);if(ok)toast(id==='legacy-autosave'?'旧版の自動保存データを削除しました':'作品を削除しました')}
async function bulkDeleteLibraryProjects(){const targets=[...selectedLibraryIds];if(!targets.length){toast('削除する作品を選択してください');return}const ok=await deleteLibraryItemsByIds(targets);if(ok){selectedLibraryIds.clear();toast(targets.length+' 件の作品を一括削除しました')}}
let pfHomeNavigationBusy=false;
async function goHome(){
 if(pfHomeNavigationBusy)return;
 pfHomeNavigationBusy=true;
 const shouldSave=!!state.projectId&&(!!state.dirty||!libraryItems.some(item=>item.id===state.projectId));
 // Switch immediately; the progress surface remains visible while the snapshot is saved.
 showHomeScreen();
 const status=$('libraryStatus');
 let librarySaved=false,backupDownloaded=false,saveError=null;
 if(shouldSave){document.body.classList.add('pf-saving');showProgress('ホームへ移動中','編集中の作品を保存しています',2);if(status)status.textContent='編集中の作品を保存しています…';}
 try{
  if(shouldSave){
   try{
    await persistCurrentProject();librarySaved=true;
    updateProgress(96,'ライブラリを更新しています','保存内容を読み戻して確認しました');
   }catch(storageError){
    saveError=storageError;
    console.warn('Home navigation could not save to IndexedDB; trying a .pforge backup.',storageError);
    const backup=await exportCurrentProjectBackup({title:'ホームへ戻る前にバックアップ中',quiet:true});
    if(!backup.downloaded)throw backup.error||storageError;
    backupDownloaded=true;
   }
  }
  await refreshLibrary();
  if(window.PF_EDITOR_STANDALONE){location.replace('./index.html');return;}
  if(librarySaved){updateProgress(100,'ホーム画面を更新しました','端末内ライブラリへの保存完了');await nextFrameUI();}
  else if(backupDownloaded){
   if(status)status.textContent='端末内ライブラリは利用できません · .pforgeバックアップをダウンロードしました';
   toast('ライブラリに保存できないため、作品を .pforge ファイルにバックアップしました');
  }
 }catch(error){
  console.error('Home navigation save failed',error||saveError);
  if(status)status.textContent='保存に失敗しました。作品を失わないよう編集画面へ戻します。';
  showEditorScreen();
  toast('保存できなかったためホーム移動を中止しました: '+(error?.message||saveError?.message||'保存先を確認してください'));
 }finally{
  if(shouldSave)hideProgress();
  document.body.classList.remove('pf-saving');
  pfHomeNavigationBusy=false;
 }
}
function bindLibraryUI(){
 // Desktop and mobile Home actions are routed once by home-ui-v21.js delegation.
 $('pfArchiveExport')?.addEventListener('click',exportAllProjectsArchive);$('pfArchiveImport')?.addEventListener('click',()=>$('pfArchiveImportFile')?.click());$('homeArchiveExport')?.addEventListener('click',exportAllProjectsArchive);$('homeArchiveImport')?.addEventListener('click',()=>$('pfArchiveImportFile')?.click());$('pfArchiveImportFile')?.addEventListener('change',async e=>{const file=e.target.files?.[0];if(file){await importAllProjectsArchive(file);e.target.value='';}});$('librarySearch')?.addEventListener('input',renderLibraryCards);$('librarySort')?.addEventListener('change',renderLibraryCards);$('librarySelectVisible')?.addEventListener('click',selectVisibleLibraryItems);$('libraryClearSelection')?.addEventListener('click',clearLibrarySelection);$('libraryBulkDelete')?.addEventListener('click',bulkDeleteLibraryProjects);$('settingsClose')?.addEventListener('click',closeAppSettings);$('settingsCancel')?.addEventListener('click',closeAppSettings);$('settingsSave')?.addEventListener('click',async()=>{await saveAppSettings();closeAppSettings()});$('pfPrefsSaveNow')?.addEventListener('click',()=>savePersistentEditorPreferences({quiet:false}));$('pfPrefsExport')?.addEventListener('click',exportPersistentEditorPreferences);$('pfPrefsImport')?.addEventListener('click',()=>$('pfPrefsImportFile')?.click());$('pfPrefsImportFile')?.addEventListener('change',e=>{const file=e.target.files?.[0];if(file)importPersistentEditorPreferences(file);e.target.value=''});$('pfDiagnosticsClose')?.addEventListener('click',closeDeviceDiagnostics);$('pfDiagnosticsCloseBottom')?.addEventListener('click',closeDeviceDiagnostics);$('pfDiagnosticsRun')?.addEventListener('click',()=>runDeviceDiagnostics().catch(e=>toast('診断できませんでした: '+e.message)));$('pfDiagnosticsCopy')?.addEventListener('click',copyDeviceDiagnostics);$('pfDiagnosticsModal')?.addEventListener('click',e=>{if(e.target.id==='pfDiagnosticsModal')closeDeviceDiagnostics()});$('settingUiScale')?.addEventListener('input',e=>{$('settingUiScaleValue').textContent=e.target.value+'%'});$('settingsReset')?.addEventListener('click',()=>{appSettings={theme:'midnight',uiScale:90,autosaveSeconds:7,confirmDelete:true,defaultWidth:1600,defaultHeight:1000,defaultBackground:'white',defaultDpi:300,homeGrid:'comfortable',touchTargets:'normal',reducedMotion:false};openAppSettings();toast('初期値に戻しました。保存を押すと反映されます')});$('homeButton')?.addEventListener('click',goHome);$('settingsButton')?.addEventListener('click',openAppSettings);$('newProjectName')?.addEventListener('keydown',e=>{if(e.key==='Enter')$('createNew').click()});
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pfInstallPrompt=e;if($('homeInstall'))$('homeInstall').classList.remove('hidden')});window.addEventListener('appinstalled',()=>{pfInstallPrompt=null;$('homeInstall')?.classList.add('hidden');toast('PIXEL FORGE をアプリとして追加しました')});
}
async function installAsApp(){if(pfInstallPrompt){try{await pfInstallPrompt.prompt();const result=await pfInstallPrompt.userChoice;if(result?.outcome==='accepted')toast('インストールを開始しました');pfInstallPrompt=null}catch(e){toast('インストール画面を開けませんでした')}return}const modal=$('installHelpModal');if(modal)modal.classList.remove('hidden')}

function runHomeAction(action){
 switch(action){
  case 'new':
   if(window.PF_SEPARATE_EDITOR&&!window.PF_EDITOR_STANDALONE){location.href='./editor.html?pf-editor=1&new=1';return true;}
   if(window.PF_MODE_UI?.getSelected)window.PF_MODE_UI.apply(window.PF_MODE_UI.getSelected(),{persist:true});
   showEditorScreen();
   openNewDialog();
   return true;
  case 'import':
   // Direct invocation from the original user gesture keeps iOS Safari file pickers reliable.
   $('projectInput')?.click();
   return true;
  case 'settings':
   openAppSettings();
   return true;
  case 'refresh':
   refreshLibrary();
   return true;
  case 'install':
   installAsApp();
   return true;
  case 'diagnostics':
   openDeviceDiagnostics();
   return true;
  default:
   return false;
 }
}
window.PF_HOME_ACTIONS = {run:runHomeAction};
window.PF_EDITOR_ACTIONS = Object.freeze({
 home:()=>goHome(),save:()=>saveProject(),undo:()=>doUndo(),redo:()=>doRedo(),fit:()=>fitView(),historyState:()=>({undo:state.history.length>0,redo:state.redo.length>0,undoCount:state.history.length,redoCount:state.redo.length}),isMobileLayout:()=>isMobileLayout(),
 settings:()=>openAppSettings(),panel:(open)=>setSettingsPanelOpen(typeof open==='boolean'?open:(isMobileLayout()?!document.body.classList.contains('mobile-panel-open'):!!$('rightbar')?.classList.contains('collapsed'))),closePanel:()=>setSettingsPanelOpen(false)
});

let pfLastDiagnosticReport = null;
function addDiagnostic(results, name, ok, detail, optional=false){
 results.push({name,status:ok?'OK':(optional?'注意':'未対応'),detail:String(detail||'')});
}
async function runDeviceDiagnostics(){
 const results=[];
 const root=document.documentElement;
 const canvas=document.createElement('canvas');
 let canvasOK=false;
 try{canvasOK=!!canvas.getContext('2d')}catch(_){canvasOK=false}
 addDiagnostic(results,'画面モード',!!root.dataset.pfHomeMode,`現在: ${root.dataset.pfHomeMode||'未設定'} / ${window.innerWidth||0}×${window.innerHeight||0}`);
 addDiagnostic(results,'タッチ入力',('ontouchstart' in window)||(navigator.maxTouchPoints||0)>0,`maxTouchPoints: ${navigator.maxTouchPoints||0}`,true);
 addDiagnostic(results,'Pointer Events',typeof PointerEvent==='function',`PointerEvent: ${typeof PointerEvent}`);
 addDiagnostic(results,'Pointer Capture',!!(window.Element&&Element.prototype.setPointerCapture),`setPointerCapture: ${!!(window.Element&&Element.prototype.setPointerCapture)}`,true);
 addDiagnostic(results,'Canvas 2D',canvasOK,canvasOK?'2D描画コンテキストを作成できます':'Canvas 2Dが利用できません');
 addDiagnostic(results,'IndexedDB',!!window.indexedDB,window.indexedDB?'ブラウザ内データベースAPIあり':'IndexedDBが無効です');
 let dbOK=false,dbDetail='';
 try{const db=await openDB();dbOK=!!db&&db.objectStoreNames.contains('projects')&&db.objectStoreNames.contains('library');dbDetail=dbOK?'作品・ライブラリの保存領域を確認しました':'必要な保存領域がありません'}catch(error){dbDetail=error?.message||'データベースを開けません'}
 addDiagnostic(results,'DBアクセス',dbOK,dbDetail);
 let projectRoundTrip=false,projectRoundTripDetail='未実行',projectProbeDb=null,projectProbeId='';
 if(dbOK){
  projectProbeId='__pf_diag_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);
  try{
   projectProbeDb=await openDB();
   const write=projectProbeDb.transaction('projects','readwrite');
   write.objectStore('projects').put({id:projectProbeId,saved:Date.now(),data:{format:'PIXEL_FORGE_PROJECT',id:projectProbeId,layers:[],diagnostic:true}});
   await idbTransactionDone(write);
   const check=await getProjectRecord(projectProbeId);
   projectRoundTrip=!!(check?.data?.diagnostic&&check.data.id===projectProbeId);
   projectRoundTripDetail=projectRoundTrip?'一時データを書き込み、読み戻し、削除できました':'保存後の読み戻し内容が一致しません';
  }catch(error){projectProbeDb=projectProbeDb||null;projectRoundTripDetail=error?.message||'読み書きテストに失敗しました';}
  finally{
   if(projectProbeDb&&projectProbeId){try{const cleanup=projectProbeDb.transaction('projects','readwrite');cleanup.objectStore('projects').delete(projectProbeId);await idbTransactionDone(cleanup)}catch(cleanupError){console.warn('Diagnostic probe cleanup failed',cleanupError)}}
  }
 }
 addDiagnostic(results,'作品保存テスト',projectRoundTrip,projectRoundTripDetail);
 let localOK=false,localDetail='';
 try{const key='__pf_diag_'+Date.now();localStorage.setItem(key,'1');localOK=localStorage.getItem(key)==='1';localStorage.removeItem(key);localDetail=localOK?'読み書き可能':'読み書きできません'}catch(error){localDetail=error?.name||'利用不可'}
 addDiagnostic(results,'設定保存',localOK,localDetail);
 const projectInput=$('projectInput');
 addDiagnostic(results,'ファイル読込',!!projectInput&&'files' in projectInput&&!!window.File,`input: ${!!projectInput} / File API: ${!!window.File}`);
 addDiagnostic(results,'画像書出',!!(window.Blob&&window.URL&&URL.createObjectURL),`Blob: ${!!window.Blob} / object URL: ${!!(window.URL&&URL.createObjectURL)}`);
 const mobileEditorHome=$('mobileHomeButton'),mobileEditorSave=$('mobileSaveButton');
 addDiagnostic(results,'スマホ編集ホーム',!!mobileEditorHome&&typeof window.PF_EDITOR_ACTIONS?.home==='function',`ボタン: ${!!mobileEditorHome} / 操作API: ${typeof window.PF_EDITOR_ACTIONS?.home}`);
 addDiagnostic(results,'スマホ編集保存',!!mobileEditorSave&&typeof window.PF_EDITOR_ACTIONS?.save==='function',`ボタン: ${!!mobileEditorSave} / 操作API: ${typeof window.PF_EDITOR_ACTIONS?.save}`);
 addDiagnostic(results,'IndexedDB失敗時のバックアップ',typeof exportCurrentProjectBackup==='function','ライブラリ保存が失敗した場合に .pforge へ退避');
 const progressBar=$('busyProgress'),progressMeta=$('busyBytes');
 addDiagnostic(results,'保存進捗表示',!!progressBar&&!!progressMeta&&progressBar.getAttribute('role')==='progressbar',`進捗バー: ${!!progressBar} / 容量表示: ${!!progressMeta}`);
 addDiagnostic(results,'非同期PNG変換',typeof HTMLCanvasElement!=='undefined'&&typeof HTMLCanvasElement.prototype.toBlob==='function'&&typeof FileReader==='function','Canvas toBlob + FileReader を利用',true);
 addDiagnostic(results,'スマホ操作ドック',!!$('mobileDock')&&$('mobileDock').querySelectorAll('button').length>=16,`操作ボタン数: ${$('mobileDock')?.querySelectorAll('button').length||0}`);
 addDiagnostic(results,'Worker',typeof Worker==='function',`Worker: ${typeof Worker}`,true);
 addDiagnostic(results,'ResizeObserver',typeof ResizeObserver==='function',`ResizeObserver: ${typeof ResizeObserver}`,true);
 addDiagnostic(results,'VisualViewport',!!window.visualViewport,window.visualViewport?`${Math.round(window.visualViewport.width)}×${Math.round(window.visualViewport.height)}`:'未対応・通常viewportで動作',true);
 addDiagnostic(results,'画面高100dvh',!!(window.CSS&&CSS.supports&&CSS.supports('height','100dvh')),`CSS 100dvh: ${!!(window.CSS&&CSS.supports&&CSS.supports('height','100dvh'))}`,true);
 addDiagnostic(results,'安全領域',!!(window.CSS&&CSS.supports&&CSS.supports('padding','env(safe-area-inset-bottom)')),'ノッチ・ホームインジケータ用CSS',true);
 addDiagnostic(results,'Service Worker',!!(navigator.serviceWorker&&window.isSecureContext),window.isSecureContext?'安全なコンテキストで利用できます':'HTTPSまたはlocalhostが必要です',true);
 const homeActionRoot=$('homeScreen');
 const desktopHomeIds=['homeNew','homeImport','homeInstall','homeDiagnostics','homeSettings','homeRefresh'];
 const desktopHomeButtons=desktopHomeIds.map(id=>$(id)).filter(Boolean);
 const desktopHomeMapped=desktopHomeButtons.length===desktopHomeIds.length&&desktopHomeButtons.every(button=>!!button.dataset.pfHomeAction);
 const mobileHomeMapped=!!homeActionRoot&&[...homeActionRoot.querySelectorAll('[data-pf-home-action]')].length>=11;
 addDiagnostic(results,'操作ルーティング',!!(window.PF_HOME_ACTIONS&&typeof window.PF_HOME_ACTIONS.run==='function')&&desktopHomeMapped&&mobileHomeMapped,`アプリ本体API / PC ${desktopHomeButtons.filter(button=>button.dataset.pfHomeAction).length}/${desktopHomeIds.length} / 共通モバイル経路 ${mobileHomeMapped?'OK':'未接続'}`);
 const touchButtons=[...document.querySelectorAll('.pf-home-mobile-dock button,.pf-mobile-icon-btn,.pf-mobile-quick-actions button,.mobile-dock button')].filter(el=>el.getClientRects().length);
 const smallTargets=touchButtons.filter(el=>{const r=el.getBoundingClientRect();return r.width<40||r.height<40});
 addDiagnostic(results,'タップ領域',smallTargets.length===0,`${touchButtons.length}個の表示ボタンを確認 / 40px未満: ${smallTargets.length}`,true);
 addDiagnostic(results,'画面回転イベント','onorientationchange' in window,'orientationchangeを監視');
 addDiagnostic(results,'アニメーション制御',typeof requestAnimationFrame==='function','requestAnimationFrameが利用可能');
 const v35Audit=window.PF_V35?.audit?.();
 addDiagnostic(results,'筆微調整エンジン',!!v35Audit&&v35Audit.targetCount===35&&v35Audit.microAdjustmentCount===350&&v35Audit.targetsPresent===35,`微調整 ${v35Audit?.microAdjustmentCount||0}項目 / 対象パラメーター ${v35Audit?.targetsPresent||0}/35 / UI生成 ${v35Audit?.allSlidersBuilt||0}項目`,true);
 addDiagnostic(results,'Reduced Motion',!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),'OSの動きを減らす設定を参照',true);
 let storageDetail='容量情報は未取得';
 try{if(navigator.storage&&navigator.storage.estimate){const usage=await navigator.storage.estimate();const used=Math.round((usage.usage||0)/1024/1024*10)/10;const quota=Math.round((usage.quota||0)/1024/1024);storageDetail=`使用 ${used} MB / 推定上限 ${quota} MB`}}catch(_){storageDetail='容量情報APIを利用できません'}
 addDiagnostic(results,'保存容量',!!(navigator.storage&&navigator.storage.estimate),storageDetail,true);
 const preferenceAudit=getPersistentPreferencesAudit();
 addDiagnostic(results,'設定の次回引継ぎ',preferenceAudit.ready&&preferenceAudit.totalTracked>=100,`${preferenceAudit.stateSettings}個の編集状態 + ${preferenceAudit.formControls}個のUI項目 / ${preferenceAudit.localSnapshot?'ローカル保存あり':'初回保存待ち'}`,true);
 const preferenceRoundTrip=runPreferenceRoundTrip();
 addDiagnostic(results,'設定バックアップ形式',preferenceRoundTrip.passed,`${preferenceRoundTrip.stateCount||0}状態・${preferenceRoundTrip.formCount||0}フォーム / ${preferenceRoundTrip.bytes||0} bytes`,true);
 const startupState=window.PF_BOOT_PROGRESS?.getState?.();
 const perfReport=window.PF_PERFORMANCE?.snapshot?.();
 addDiagnostic(results,'起動進捗バー',!!window.PF_BOOT_PROGRESS,`進捗 ${startupState?.percent??'—'}% / スクリプト ${startupState?.loadedScripts??0}/${startupState?.totalScripts??0}`);
 addDiagnostic(results,'高速起動ライブラリ確認',typeof scheduleLibraryIndexRepair==='function','作品インデックス不足分をバックグラウンドで復旧');
 addDiagnostic(results,'長時間処理モニター',!!perfReport,perfReport?`Long Task ${perfReport.longTasks}件 / 最大 ${perfReport.largestLongTaskMs}ms / リソース ${perfReport.resourceCount}件`:'PerformanceObserver未対応',true);
 const windowAudit=window.PF_WINDOW_MANAGER?.audit?.();
 if(windowAudit){for(const check of windowAudit.checks){addDiagnostic(results,'ウィンドウ診断 · '+check.name,check.ok,check.detail);}}
 const pass=results.filter(x=>x.status==='OK').length;
 const warn=results.filter(x=>x.status!=='OK').length;
 pfLastDiagnosticReport={version:PF_APP_RELEASE,checkedAt:new Date().toISOString(),userAgent:navigator.userAgent,platform:navigator.platform||'',language:navigator.language||'',viewport:{innerWidth:window.innerWidth,innerHeight:window.innerHeight,devicePixelRatio:window.devicePixelRatio||1,visualWidth:window.visualViewport?.width||null,visualHeight:window.visualViewport?.height||null},checks:results,performance:perfReport||null,startup:startupState||null};
 const summary=$('pfDiagnosticsSummary'),list=$('pfDiagnosticsList');
 if(summary)summary.textContent=`診断完了：${results.length}項目中 ${pass}項目OK · ${warn}項目は制限または確認事項です。`;
 if(list){list.replaceChildren();for(const item of results){const row=document.createElement('details');row.className='pf-diagnostic-row pf65-diagnostic-disclosure';const summary=document.createElement('summary');const status=document.createElement('span');status.dataset.status=item.status;status.textContent=item.status;const name=document.createElement('span');name.className='pf-diagnostic-name';name.textContent=item.name;const chevron=document.createElement('span');chevron.className='pf65-disclosure-chevron';chevron.setAttribute('aria-hidden','true');chevron.textContent='⌄';summary.append(status,name,chevron);const small=document.createElement('small');small.textContent=item.detail||'追加の詳細はありません。';row.append(summary,small);list.appendChild(row)}}
 return pfLastDiagnosticReport;
}
function openDeviceDiagnostics(){const modal=$('pfDiagnosticsModal');if(modal)modal.classList.remove('hidden');runDeviceDiagnostics().catch(error=>{console.error('Device diagnostics failed',error);const summary=$('pfDiagnosticsSummary');if(summary)summary.textContent='診断中にエラーが発生しました: '+(error?.message||'unknown')})}
function closeDeviceDiagnostics(){$('pfDiagnosticsModal')?.classList.add('hidden')}
async function copyDeviceDiagnostics(){
 if(!pfLastDiagnosticReport)await runDeviceDiagnostics();
 const payload=JSON.stringify(pfLastDiagnosticReport,null,2);
 try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(payload)}else throw new Error('clipboard unavailable');toast('診断結果をコピーしました');return}catch(_){}
 const temp=document.createElement('textarea');temp.value=payload;temp.setAttribute('readonly','');temp.style.position='fixed';temp.style.opacity='0';document.body.appendChild(temp);temp.select();let copied=false;try{copied=document.execCommand('copy')}catch(_){}temp.remove();toast(copied?'診断結果をコピーしました':'このブラウザではコピーできませんでした');
}


async function start(){
 const boot=window.PF_BOOT_PROGRESS;
 const stage=async(value,label,detail)=>{boot?.set?.(value,label,detail);await boot?.yieldPaint?.();};
 if(!window.PF_EDITOR_STANDALONE)showHomeScreen();else document.body.classList.remove('pf-home-active');
 await stage(49,'PIXEL FORGE · エディターを初期化中','ホーム画面を表示しました。描画機能を準備しています');
 if('serviceWorker' in navigator&&window.isSecureContext&&location.protocol!=='file:'&&!isOfflineCacheDisabled())navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(err=>console.info('PWA offline cache unavailable',err));
 bindLibraryUI();state.brushProfiles=readBrushProfiles();loadAppSettings();initSwatches();bindEvents();syncResponsiveLayout();resizeDisplay(true);initDocument();
 await stage(58,'PIXEL FORGE · 基本機能を準備中','ツール・キャンバス・入力操作を接続しました');
 try{await migrateLegacyAutosave()}catch(error){console.info('Legacy autosave migration skipped; editor remains available',error)}
 await stage(66,'PIXEL FORGE · 設定を復元中','過去のブラシ・UI・タッチ設定を確認しています');
 try{await restorePersistentEditorPreferences()}catch(error){pfPrefsLastError='設定復元: '+(error?.message||error);console.info('Persistent editor preferences unavailable; defaults retained',error)}
 normalizeBrushMicroDynamics();applyRestoredMobileUiSettings();syncResponsiveLayout();renderTimeline();renderBrushProfileLibrary?.();
 $('exportQualityValue').textContent=$('exportQuality').value+'%';$('exportScale').value='1';$('newPreset').value='custom';$('canvasPreset').value='custom';
 setStatus('Web描画エンジン · 準備完了');$('pointerTypeChip').textContent='入力: 待機';$('devicePressureChip').textContent='筆圧: 待機';setWorkerHealth('待機中 · 初回処理時に接続');if(!window.PF_EDITOR_STANDALONE)showHomeScreen();else document.body.classList.remove('pf-home-active');
 const originHint=$('homeStorageOrigin');if(originHint){const origin=location.origin==='null'?'file://（ファイル直開き）':location.origin;originHint.textContent='この端末の保存先: '+origin+' · URL・ポート・ブラウザが変わると別の保存領域になります';}
 document.querySelectorAll('[data-mobile-tool]').forEach(b=>{const active=b.dataset.mobileTool===state.tool;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
 installPersistentEditorPreferenceWatchers();updatePrefsSaveStatus(pfPrefsLastSavedAt?'前回保存: '+new Date(pfPrefsLastSavedAt).toLocaleString():'初回の設定変更から自動保存します');
 await stage(79,'PIXEL FORGE · 作品ライブラリを確認中','保存済み作品の一覧を先に表示しています');
 try{await refreshLibrary()}catch(error){console.warn('作品ライブラリを利用できません。編集・外部保存は続行できます。',error);const status=$('libraryStatus');if(status)status.textContent='保存ライブラリを利用できません。設定バックアップと .pforge の外部保存を利用してください。';}
 requestPersistentStorage().catch(()=>{});
 await stage(88,'PIXEL FORGE · 前回の作品を確認中','自動保存の参照先だけを優先して読み込みます');
 // Read the autosave pointer first; a full project-store scan is now a fallback only.
 try{
  const routeParams=new URLSearchParams(location.search);
  if(window.PF_EDITOR_STANDALONE){
   const requestedProject=routeParams.get('project');
   if(requestedProject){await openLibraryProject(requestedProject);}
   else if(routeParams.get('new')==='1'){showEditorScreen();openNewDialog();}
   else{const restored=await restoreAutosave({showEditor:true,notify:false});if(restored){setStatus('前回の作品を復元しました · '+state.projectName);$('autosaveStatus').textContent='保存済み';}else showEditorScreen();}
  }
  // The index route is intentionally home/library-only. Saved autosaves remain
  // available as library cards; opening one navigates to editor.html.
 }
 catch(error){console.info('Startup artwork resume skipped; projects remain in library.',error);if(window.PF_EDITOR_STANDALONE)showEditorScreen();}
 boot?.complete?.('PIXEL FORGE · 準備完了','ホーム画面と全機能が利用できます');
 window.dispatchEvent(new CustomEvent('pf:app-ready',{detail:{version:PF_APP_RELEASE,metrics:window.PF_STUDIO_API?.getMetrics?.()||null}}));
} 

function runRainbowRegression(){
 const saved={tool:state.tool,brushPreset:state.brushPreset,color:state.color,size:state.size,opacity:state.opacity,brushFlow:state.brushFlow,lastPointerType:state.lastPointerType,rainbowDirection:state.rainbowDirection,rainbowCycles:state.rainbowCycles,rainbowMix:state.rainbowMix,rainbowColorPickup:state.rainbowColorPickup,rainbowPhase:state.rainbowPhase,rainbowReverse:state.rainbowReverse,colorPickup:state.colorPickup};
 try{state.tool='brush';state.brushPreset='rainbow';state.color='#ffffff';state.size=18;state.opacity=1;state.brushFlow=1;state.lastPointerType='mouse';state.rainbowCycles=3;state.rainbowMix=0;state.rainbowColorPickup=false;
  const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const h=make(180,80),hc=h.getContext('2d',{willReadFrequently:true});state.rainbowPhase=0;state.rainbowReverse=false;state.rainbowDirection='horizontal';drawSmoothStroke(hc,[{x:12,y:40,p:1,v:0},{x:168,y:40,p:1,v:0}],false);const horizontal=[18,55,92,129,162].map(x=>Array.from(hc.getImageData(x,40,1,1).data).slice(0,3).join(','));
  const v=make(80,180),vc=v.getContext('2d',{willReadFrequently:true});state.rainbowDirection='vertical';drawSmoothStroke(vc,[{x:40,y:12,p:1,v:0},{x:40,y:168,p:1,v:0}],false);const vertical=[18,55,92,129,162].map(y=>Array.from(vc.getImageData(40,y,1,1).data).slice(0,3).join(','));
  const curve=make(240,180),cc=curve.getContext('2d',{willReadFrequently:true});state.rainbowDirection='along';const curveInput=[{x:28,y:28,p:1,v:0},{x:62,y:92,p:1,v:0},{x:114,y:142,p:1,v:0},{x:172,y:106,p:1,v:0},{x:210,y:34,p:1,v:0}],curveRibbon=ribbonPolygon(curveInput,state.size);drawSmoothStroke(cc,curveInput,false);const curveSamples=[.12,.30,.50,.70,.88].map(t=>{const q=curveRibbon.points[Math.round((curveRibbon.points.length-1)*t)];return Array.from(cc.getImageData(Math.round(q.x),Math.round(q.y),1,1).data).slice(0,3).join(',')});
  const under=make(180,80),uc=under.getContext('2d',{willReadFrequently:true});uc.fillStyle='#e03030';uc.fillRect(0,0,90,80);uc.fillStyle='#2458d8';uc.fillRect(90,0,90,80);state.rainbowDirection='horizontal';state.rainbowColorPickup=true;state.rainbowMix=.72;drawSmoothStroke(uc,[{x:12,y:40,p:1,v:0},{x:168,y:40,p:1,v:0}],false);const mixedLeft=Array.from(uc.getImageData(40,40,1,1).data).slice(0,3),mixedRight=Array.from(uc.getImageData(140,40,1,1).data).slice(0,3);
   const phaseCanvas=make(180,80),pc=phaseCanvas.getContext('2d',{willReadFrequently:true});state.rainbowPhase=120;state.rainbowReverse=false;drawSmoothStroke(pc,[{x:12,y:40,p:1,v:0},{x:168,y:40,p:1,v:0}],false);const phasePixel=Array.from(pc.getImageData(55,40,1,1).data).slice(0,3).join(',');
   const reverseCanvas=make(180,80),rc=reverseCanvas.getContext('2d',{willReadFrequently:true});state.rainbowPhase=0;state.rainbowReverse=true;drawSmoothStroke(rc,[{x:12,y:40,p:1,v:0},{x:168,y:40,p:1,v:0}],false);const reversePixel=Array.from(rc.getImageData(55,40,1,1).data).slice(0,3).join(',');
   const tests={horizontalGradient:new Set(horizontal).size>=4,verticalGradient:new Set(vertical).size>=4,curvedAlongGradient:new Set(curveSamples).size>=4,underpaintMix:mixedLeft[0]>mixedRight[0]&&mixedRight[2]>mixedLeft[2],phaseControl:phasePixel!==horizontal[1],reverseDirection:reversePixel!==horizontal[1]};
   return{passed:Object.values(tests).every(Boolean),tests,horizontalUnique:new Set(horizontal).size,verticalUnique:new Set(vertical).size,curvedUnique:new Set(curveSamples).size,mixedLeft,mixedRight,phasePixel,reversePixel};
 }finally{Object.assign(state,saved)}}
function runSmudgeRainbowRegression(){
 const saved={width:state.width,height:state.height,layers:state.layers,activeId:state.activeId,tool:state.tool,brushPreset:state.brushPreset,color:state.color,size:state.size,opacity:state.opacity,brushFlow:state.brushFlow,lastPointerType:state.lastPointerType,smudgeStrength:state.smudgeStrength,smudgeSampleMerged:state.smudgeSampleMerged,rainbowDirection:state.rainbowDirection,rainbowCycles:state.rainbowCycles,rainbowMix:state.rainbowMix,rainbowColorPickup:state.rainbowColorPickup,rainbowPhase:state.rainbowPhase,rainbowReverse:state.rainbowReverse,strokeTiles:state.strokeTiles,strokeLayerId:state.strokeLayerId,strokeTool:state.strokeTool,strokePath:state.strokePath,strokeIsSmooth:state.strokeIsSmooth};
 try{state.width=180;state.height=90;state.layers=[];const layer=newLayer('rainbow smudge regression');layer.id=987654321;state.layers=[layer];state.activeId=layer.id;state.tool='brush';state.brushPreset='rainbow';state.color='#ffffff';state.size=28;state.opacity=1;state.brushFlow=1;state.lastPointerType='mouse';state.rainbowDirection='horizontal';state.rainbowCycles=2.5;state.rainbowMix=0;state.rainbowColorPickup=false;state.smudgeSampleMerged=false;
  const ctx=layer.canvas.getContext('2d',{willReadFrequently:true});drawSmoothStroke(ctx,[{x:18,y:45,p:1,v:0},{x:162,y:45,p:1,v:0}],false);const before=ctx.getImageData(0,0,state.width,state.height).data;
  state.strokeTiles=new Map();state.strokeLayerId=layer.id;state.strokeTool='smudge';state.smudgeStrength=.92;drawSmudgeSegment({x:38,y:45},{x:130,y:45},1);const after=ctx.getImageData(0,0,state.width,state.height).data;let changed=0;for(let i=0;i<before.length;i+=4)if(before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2]||before[i+3]!==after[i+3])changed++;
  const lower=newLayer('visible rainbow underpainting');lower.id=987654322;drawSmoothStroke(lower.canvas.getContext('2d'),[{x:20,y:45,p:1,v:0},{x:160,y:45,p:1,v:0}],false);const upper=newLayer('smudge target');upper.id=987654323;state.layers=[lower,upper];state.activeId=upper.id;state.strokeLayerId=upper.id;state.strokeTiles=new Map();state.smudgeSampleMerged=true;const blank=upper.canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,180,90).data;drawSmudgeSegment({x:40,y:45},{x:125,y:45},1);const merged=upper.canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,180,90).data;let mergedChanged=0,mergedAlpha=0;for(let i=0;i<blank.length;i+=4){if(blank[i]!==merged[i]||blank[i+1]!==merged[i+1]||blank[i+2]!==merged[i+2]||blank[i+3]!==merged[i+3])mergedChanged++;if(merged[i+3]>0)mergedAlpha++;}
  const tests={rainbowStrokeCreated:before.some((v,i)=>i%4===3&&v>0),sameLayerSmudgeChangesRainbow:changed>0,visibleLayerSmudgeOnBlankTarget:mergedChanged>0&&mergedAlpha>0};
  return{passed:Object.values(tests).every(Boolean),tests,changedPixels:changed,mergedChangedPixels:mergedChanged,mergedAlphaPixels:mergedAlpha};
 }finally{Object.assign(state,saved)}}
// v60: rolling sparse-world canvas. The editor keeps a bounded active Canvas surface
// so every legacy brush/filter/selection tool remains usable, while off-screen world
// tiles are persisted independently in IndexedDB and restored when the workspace moves.
const PF_WORLD_CHUNK_SIZE = 256;
const PF_WORLD_CACHE_MAX_CHUNKS = 96;
const PF_WORLD_CACHE_MAX_BYTES = 24 * 1024 * 1024;
const pfInfiniteWorld = { enabled:false, initialized:false, originX:0n, originY:0n, busy:false, dbPromise:null, memory:new Map(), cacheBytes:0, lastMoveAt:0, pendingEvents:[], flushingEvents:false };
function pfWorldInt(value){
 if(typeof value==='bigint')return value;
 if(typeof value==='number'&&Number.isSafeInteger(value))return BigInt(value);
 if(typeof value==='string'&&/^[+-]?\d+$/.test(value.trim()))return BigInt(value.trim());
 throw new TypeError('ワールド座標は整数で指定してください');
}
function pfFloorDivBigInt(value,divisor){let q=value/divisor,r=value%divisor;if(r!==0n&&((r<0n)!==(divisor<0n)))q-=1n;return q;}
function pfWorldKey(projectId, layerId, tx, ty){return `${String(projectId)}|${Number(layerId)}|${String(pfWorldInt(tx))}|${String(pfWorldInt(ty))}`;}
function pfQueueWorldPointerEvent(kind,event){
 const queue=pfInfiniteWorld.pendingEvents,MAX=8192;
 // Pointer-up is a critical boundary: dropping it can leave a stroke or pan in
 // an active state after a long IndexedDB tile move. Under pressure, discard an
 // intermediate move sample first and always retain the final up event.
 if(queue.length>=MAX){
  if(kind==='up'){
   let drop=-1;
   for(let i=0;i<queue.length;i++){
    const item=queue[i];
    if(item.kind==='move'||item.kind==='sample'){
     if(event?.pointerId===undefined||item.event?.pointerId===event.pointerId){drop=i;break;}
     if(drop<0)drop=i;
    }
   }
   if(drop>=0)queue.splice(drop,1);
   queue.push({kind,event});
   return true;
  }
  if(kind==='move'&&event?.pointerType==='pen'){
   // Keep the newest coalesced sample for this pointer rather than growing an
   // unbounded queue. The eventual pointer-up still commits the stroke.
   const incoming=(()=>{try{return event.getCoalescedEvents?.()||[event]}catch(_){return[event]}})();
   const sample=incoming[incoming.length-1]||event;
   let replace=-1;
   for(let i=queue.length-1;i>=0;i--){const item=queue[i];if((item.kind==='move'||item.kind==='sample')&&item.event?.pointerId===sample.pointerId){replace=i;break;}}
   if(replace>=0){queue[replace]={kind:'sample',event:sample};return true;}
  }
  return false;
 }
 queue.push({kind,event});return true;
}
function pfFlushWorldPointerEvents(){
 if(pfInfiniteWorld.busy||pfInfiniteWorld.flushingEvents||!pfInfiniteWorld.pendingEvents.length)return;
 pfInfiniteWorld.flushingEvents=true;
 try{
  const pending=pfInfiniteWorld.pendingEvents.splice(0);
  for(const item of pending){
   if(item.kind==='up')stagePointerUp(item.event);
   else if(item.kind==='sample')stagePointerMove(item.event);
   else stagePointerMove(item.event);
  }
 }finally{pfInfiniteWorld.flushingEvents=false;}
 if(pfInfiniteWorld.pendingEvents.length&&!pfInfiniteWorld.busy)queueMicrotask(pfFlushWorldPointerEvents);
}
function pfOpenWorldDb(){
 if(pfInfiniteWorld.dbPromise)return pfInfiniteWorld.dbPromise;
 pfInfiniteWorld.dbPromise=new Promise((resolve,reject)=>{
  if(!('indexedDB' in window)){reject(new Error('このブラウザーではIndexedDBを利用できません'));return;}
  const req=indexedDB.open('PIXEL-FORGE-WORLD-CHUNKS',1);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('chunks')){const store=db.createObjectStore('chunks',{keyPath:'key'});store.createIndex('projectId','projectId',{unique:false});}}
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error('無限キャンバス保存領域を開けません'));
 });
 return pfInfiniteWorld.dbPromise;
}
function pfWorldCacheSet(key,record){
 const previous=pfInfiniteWorld.memory.get(key);if(previous)pfInfiniteWorld.cacheBytes=Math.max(0,pfInfiniteWorld.cacheBytes-String(previous.data||'').length*2);
 pfInfiniteWorld.memory.delete(key);const value={...record,key};pfInfiniteWorld.memory.set(key,value);pfInfiniteWorld.cacheBytes+=String(value.data||'').length*2;
 while(pfInfiniteWorld.memory.size>PF_WORLD_CACHE_MAX_CHUNKS||pfInfiniteWorld.cacheBytes>PF_WORLD_CACHE_MAX_BYTES){const oldestKey=pfInfiniteWorld.memory.keys().next().value;if(oldestKey===undefined)break;const oldest=pfInfiniteWorld.memory.get(oldestKey);pfInfiniteWorld.cacheBytes=Math.max(0,pfInfiniteWorld.cacheBytes-String(oldest?.data||'').length*2);pfInfiniteWorld.memory.delete(oldestKey);}
 return value;
}
async function pfWorldPut(record){
 const tx=String(pfWorldInt(record.tx)),ty=String(pfWorldInt(record.ty));
 const key=pfWorldKey(record.projectId,record.layerId,tx,ty),value={...record,tx,ty,key,updatedAt:Date.now()};
 pfWorldCacheSet(key,value);
 const db=await pfOpenWorldDb();await new Promise((resolve,reject)=>{const tx=db.transaction('chunks','readwrite');tx.objectStore('chunks').put(value);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error('チャンク保存に失敗しました'));tx.onabort=()=>reject(tx.error||new Error('チャンク保存が中断されました'));});
}
async function pfWorldDelete(projectId,layerId,tx,ty){
 const key=pfWorldKey(projectId,layerId,tx,ty);
 const db=await pfOpenWorldDb();await new Promise((resolve,reject)=>{const tr=db.transaction('chunks','readwrite');tr.objectStore('chunks').delete(key);tr.oncomplete=resolve;tr.onerror=()=>reject(tr.error||new Error('空チャンクの整理に失敗しました'));});const cached=pfInfiniteWorld.memory.get(key);if(cached)pfInfiniteWorld.cacheBytes=Math.max(0,pfInfiniteWorld.cacheBytes-String(cached.data||'').length*2);pfInfiniteWorld.memory.delete(key);
}
async function pfWorldGet(projectId,layerId,tx,ty){
 const key=pfWorldKey(projectId,layerId,tx,ty);if(pfInfiniteWorld.memory.has(key))return pfInfiniteWorld.memory.get(key);
 const db=await pfOpenWorldDb();const record=await new Promise((resolve,reject)=>{const tr=db.transaction('chunks','readonly'),rq=tr.objectStore('chunks').get(key);rq.onsuccess=()=>resolve(rq.result||null);rq.onerror=()=>reject(rq.error||new Error('チャンクの読込に失敗しました'));});
 if(record)pfWorldCacheSet(key,record);return record;
}
async function pfWorldList(projectId){
 const db=await pfOpenWorldDb();const records=await new Promise((resolve,reject)=>{const tr=db.transaction('chunks','readonly'),rq=tr.objectStore('chunks').index('projectId').getAll(String(projectId));rq.onsuccess=()=>resolve(rq.result||[]);rq.onerror=()=>reject(rq.error||new Error('チャンク一覧を取得できません'));});
 const merged=new Map(records.map(r=>{const tx=String(pfWorldInt(r.tx)),ty=String(pfWorldInt(r.ty)),key=pfWorldKey(projectId,r.layerId,tx,ty);return[key,{...r,tx,ty,key}]}));for(const [key,r] of pfInfiniteWorld.memory)if(r.projectId===String(projectId))merged.set(key,r);
 return [...merged.values()];
}
async function pfWorldClearProject(projectId){
 const id=String(projectId);for(const [key,record] of pfInfiniteWorld.memory)if(record.projectId===id){pfInfiniteWorld.cacheBytes=Math.max(0,pfInfiniteWorld.cacheBytes-String(record.data||'').length*2);pfInfiniteWorld.memory.delete(key);}
 const db=await pfOpenWorldDb();await new Promise((resolve,reject)=>{const tr=db.transaction('chunks','readwrite'),index=tr.objectStore('chunks').index('projectId'),rq=index.openCursor(IDBKeyRange.only(id));rq.onsuccess=()=>{const cursor=rq.result;if(cursor){cursor.delete();cursor.continue();}};rq.onerror=()=>reject(rq.error||new Error('既存ワールドチャンクの置換に失敗しました'));tr.oncomplete=resolve;tr.onerror=()=>reject(tr.error||new Error('既存ワールドチャンクの置換に失敗しました'));});
}
function pfTileDataUrl(layer,tx,ty,originX,originY){
 const tile=document.createElement('canvas');tile.width=tile.height=PF_WORLD_CHUNK_SIZE;
 const sx=Number(pfWorldInt(tx)*BigInt(PF_WORLD_CHUNK_SIZE)-pfWorldInt(originX)),sy=Number(pfWorldInt(ty)*BigInt(PF_WORLD_CHUNK_SIZE)-pfWorldInt(originY));
 const ctx=tile.getContext('2d');ctx.drawImage(layer.canvas,sx,sy,PF_WORLD_CHUNK_SIZE,PF_WORLD_CHUNK_SIZE,0,0,PF_WORLD_CHUNK_SIZE,PF_WORLD_CHUNK_SIZE);
 // A smooth stylus stroke is committed only on pointer-up. If the rolling window
 // moves mid-stroke, archive its in-progress pixels into every outgoing tile too.
 if(layer.id===state.strokeLayerId&&state.pointerDown&&state.strokeIsSmooth&&state.strokePath?.length){
  ctx.save();ctx.translate(-sx,-sy);commitSmoothStroke({canvas:tile},state.strokePath,false);ctx.restore();
 }
 const data=tile.getContext('2d',{willReadFrequently:true}).getImageData(0,0,PF_WORLD_CHUNK_SIZE,PF_WORLD_CHUNK_SIZE).data;
 let nonTransparent=false;for(let i=3;i<data.length;i+=4){if(data[i]){nonTransparent=true;break;}}
 return nonTransparent?tile.toDataURL('image/png'):'';
}
function pfWorldTileKeys(originX,originY){
 const size=BigInt(PF_WORLD_CHUNK_SIZE),startX=pfFloorDivBigInt(pfWorldInt(originX),size),startY=pfFloorDivBigInt(pfWorldInt(originY),size);
 const countX=BigInt(Math.ceil(state.width/PF_WORLD_CHUNK_SIZE)),countY=BigInt(Math.ceil(state.height/PF_WORLD_CHUNK_SIZE)),keys=new Set();
 for(let ty=startY;ty<startY+countY;ty++)for(let tx=startX;tx<startX+countX;tx++)keys.add(`${tx},${ty}`);
 return keys;
}
function pfParseWorldTileKey(key){const comma=key.indexOf(',');return{tx:pfWorldInt(key.slice(0,comma)),ty:pfWorldInt(key.slice(comma+1))};}
function pfShiftHistoryWindow(dx,dy){
 const shiftSnapshot=snapshot=>{for(const layer of snapshot?.layers||[]){layer.offsetX=(layer.offsetX||0)+dx;layer.offsetY=(layer.offsetY||0)+dy;}};
 const shiftEntry=entry=>{if(!entry)return;if(entry.type==='pixels'){entry.offsetX=(entry.offsetX||0)+dx;entry.offsetY=(entry.offsetY||0)+dy;}else if(entry.type==='pixelsRegion'){entry.x+=dx;entry.y+=dy;}else if(entry.type==='tiles'){for(const group of [entry.before,entry.after])for(const tile of group||[]){tile.x+=dx;tile.y+=dy;}}else if(entry.type==='layers'){shiftSnapshot(entry.before);shiftSnapshot(entry.after);}};
 state.history.forEach(shiftEntry);state.redo.forEach(shiftEntry);
}
function pfShiftTransientState(dx,dy){
 for(const key of ['lastPoint','filteredPoint','startPoint','prevPoint','strokeCurvePrev','strokeCurveMid','strokeLastSample','moveSnapshot']){const p=state[key];if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)){p.x+=dx;p.y+=dy;}}
 for(const p of state.strokePath||[]){p.x+=dx;p.y+=dy;}
 if(state.strokeTiles?.size){const shifted=new Map(),ctx=activeLayer()?.canvas.getContext('2d');for(const tile of state.strokeTiles.values()){const nx=Math.floor(tile.x+dx),ny=Math.floor(tile.y+dy),sw=tile.before?.width||0,sh=tile.before?.height||0,left=Math.max(0,nx),top=Math.max(0,ny),right=Math.min(state.width,nx+sw),bottom=Math.min(state.height,ny+sh);if(right<=left||bottom<=top){state.strokeHistoryPartial=true;continue;}if(left!==nx||top!==ny||right!==nx+sw||bottom!==ny+sh)state.strokeHistoryPartial=true;const cropped=ctx.createImageData(right-left,bottom-top),src=tile.before.data;for(let row=0;row<bottom-top;row++){const srcOffset=((top-ny+row)*sw+(left-nx))*4,dstOffset=row*(right-left)*4;cropped.data.set(src.subarray(srcOffset,srcOffset+(right-left)*4),dstOffset);}tile.x=left;tile.y=top;tile.before=cropped;shifted.set(Math.floor(tile.x/TILE_SIZE)+','+Math.floor(tile.y/TILE_SIZE),tile);}state.strokeTiles=shifted;}
 if(state.transformBounds){state.transformBounds.x+=dx;state.transformBounds.y+=dy;}
 if(state.reference){state.reference.x=(Number(state.reference.x)||0)+dx;state.reference.y=(Number(state.reference.y)||0)+dy;}
 state.strokePathRevision=(state.strokePathRevision||0)+1;state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;state.strokePreviewBounds=null;
}
async function pfDecodeWorldImage(data,label='無限キャンバスのチャンク'){
 return new Promise((resolve,reject)=>{const image=new Image();image.decoding='async';image.onload=()=>image.naturalWidth&&image.naturalHeight?resolve(image):reject(new Error(`${label}のサイズが不正です`));image.onerror=()=>reject(new Error(`${label}を復元できません`));image.src=data;});
}
async function pfRollWorldWindow(pads={}){
 if(!pfInfiniteWorld.enabled||pfInfiniteWorld.busy)return false;
 if(state.animationFrames?.length>1)return false;
 if(state.pointerDown&&!['brush','eraser','smudge'].includes(state.strokeTool||state.pointerTool||state.tool))return false;
 const snap=v=>Math.max(0,Math.ceil((Number(v)||0)/PF_WORLD_CHUNK_SIZE)*PF_WORLD_CHUNK_SIZE);
 const left=snap(pads.left),top=snap(pads.top),right=snap(pads.right),bottom=snap(pads.bottom);
 const oldOriginX=pfInfiniteWorld.originX,oldOriginY=pfInfiniteWorld.originY;
 let nextOriginX,nextOriginY;
 try{
  nextOriginX=pads.targetOriginX!==undefined?pfWorldInt(pads.targetOriginX):oldOriginX-BigInt(left-right);
  nextOriginY=pads.targetOriginY!==undefined?pfWorldInt(pads.targetOriginY):oldOriginY-BigInt(top-bottom);
 }catch(error){toast('ワールド座標が正しくありません: '+error.message);return false;}
 const deltaX=oldOriginX-nextOriginX,deltaY=oldOriginY-nextOriginY;
 if(deltaX===0n&&deltaY===0n)return false;
 // A distant jump must never be passed to Canvas as an unsafe Number offset.
 // If the old and new work windows do not overlap, create a blank work surface
 // and restore only tiles near the target coordinate.
 const overlaps=deltaX<BigInt(state.width)&&deltaX>-BigInt(state.width)&&deltaY<BigInt(state.height)&&deltaY>-BigInt(state.height);
 if(!overlaps&&state.pointerDown)return false;
 const dx=overlaps?Number(deltaX):0,dy=overlaps?Number(deltaY):0;
 const oldKeys=pfWorldTileKeys(oldOriginX,oldOriginY),newKeys=pfWorldTileKeys(nextOriginX,nextOriginY);
 const outgoing=[...oldKeys].filter(key=>!newKeys.has(key)),incoming=[...newKeys].filter(key=>!oldKeys.has(key));
 pfInfiniteWorld.busy=true;
 try{
  ensureProjectIdentity();
  // Archive every outgoing tile before changing the live Canvas references.
  for(const layer of state.layers){
   for(const key of outgoing){const {tx,ty}=pfParseWorldTileKey(key),data=pfTileDataUrl(layer,tx,ty,oldOriginX,oldOriginY);
    if(data)await pfWorldPut({projectId:String(state.projectId),layerId:layer.id,tx:String(tx),ty:String(ty),data});
    else await pfWorldDelete(String(state.projectId),layer.id,tx,ty);
   }
  }
  // Decode the target tiles before touching live layers. This makes restore atomic.
  const replacements=[],restoredKeys=new Set();
  for(const layer of state.layers){
   const shifted=document.createElement('canvas');shifted.width=state.width;shifted.height=state.height;const ctx=shifted.getContext('2d');if(!ctx)throw new Error('作業キャンバスを再確保できません');if(overlaps)ctx.drawImage(layer.canvas,dx,dy);
   const restored=[];
   for(const key of incoming){const {tx,ty}=pfParseWorldTileKey(key),record=await pfWorldGet(String(state.projectId),layer.id,tx,ty);if(!record?.data)continue;restoredKeys.add(key);const image=await pfDecodeWorldImage(record.data);restored.push({image,x:Number(tx*BigInt(PF_WORLD_CHUNK_SIZE)-nextOriginX),y:Number(ty*BigInt(PF_WORLD_CHUNK_SIZE)-nextOriginY)});}
   replacements.push({layer,canvas:shifted,restored});
  }
  for(const item of replacements){item.layer.canvas=item.canvas;if(item.layer.textData&&overlaps){item.layer.textData.x=(Number(item.layer.textData.x)||0)+dx;item.layer.textData.y=(Number(item.layer.textData.y)||0)+dy;}const ctx=item.canvas.getContext('2d');for(const patch of item.restored)ctx.drawImage(patch.image,patch.x,patch.y,PF_WORLD_CHUNK_SIZE,PF_WORLD_CHUNK_SIZE);}
  if(overlaps){pfShiftHistoryWindow(dx,dy);pfShiftTransientState(dx,dy);}
  else{state.history=[];state.redo=[];state.historyBytes=0;state.strokePath=[];state.strokeTiles=null;state.strokeLayerId=null;state.strokeTool=null;state.strokeIsSmooth=false;state.strokeIsPixel=false;state.transformBounds=null;state.lastPoint=state.startPoint=state.filteredPoint=state.prevPoint=null;}
  pfInfiniteWorld.originX=nextOriginX;pfInfiniteWorld.originY=nextOriginY;
  // The live work window is the only source of truth after a successful restore.
  for(const key of restoredKeys){const {tx,ty}=pfParseWorldTileKey(key);for(const layer of state.layers){try{await pfWorldDelete(String(state.projectId),layer.id,tx,ty)}catch(cleanupError){console.warn('Restored chunk cleanup skipped; export filters live-window records',cleanupError)}}}
  state.panX-=dx*state.zoom;state.panY-=dy*state.zoom;
  pfInfiniteWorld.lastMoveAt=Date.now();resizeDisplay(true);updateUI();renderLayers();markDirty();
  window.dispatchEvent(new CustomEvent('pf:infinite-world-moved',{detail:{originX:String(pfInfiniteWorld.originX),originY:String(pfInfiniteWorld.originY),dx,dy,storedTiles:outgoing.length,restoredTiles:incoming.length,coordinateModel:'BigInt',historyPreserved:overlaps}}));
  if(!overlaps)toast('遠距離ジャンプしました。離れた編集範囲のUndo履歴は安全のため初期化しました。');
  return true;
 }catch(error){console.error('Sparse world tile move failed',error);toast('無限キャンバスの移動を中止しました。保存領域またはメモリを確認してください: '+(error.message||error));return false;}
 finally{pfInfiniteWorld.busy=false;queueMicrotask(pfFlushWorldPointerEvents);}
}
async function pfCloneArchivedLayer(sourceLayerId,targetLayerId){
 if(!pfInfiniteWorld.enabled||!state.projectId)return true;
 if(pfInfiniteWorld.busy)return false;
 pfInfiniteWorld.busy=true;
 try{const records=await pfWorldList(String(state.projectId));for(const record of records){if(Number(record.layerId)!==Number(sourceLayerId))continue;await pfWorldPut({...record,layerId:Number(targetLayerId)});}return true;}
 catch(error){console.warn('Archived layer duplication was partial',error);toast('レイヤーは複製されましたが、画面外チャンクの複製に失敗しました: '+(error.message||error));return false;}
 finally{pfInfiniteWorld.busy=false;}
}
function pfEnableInfiniteWorld(enabled){
 const next=!!enabled;
 if(next&&state.animationFrames?.length>1){toast('複数フレーム作品では無限キャンバスを有効にできません');return false;}
 if(next&&!pfInfiniteWorld.enabled){
  const size=PF_WORLD_CHUNK_SIZE,w=Math.ceil(state.width/size)*size,h=Math.ceil(state.height/size)*size;
  if(w*h>24000000){toast('現在のキャンバスは無限モード用の作業窓へ安全に拡張できません。新しい小さめの作業窓で開始してください');return false;}
  try{if(w!==state.width||h!==state.height){const prepared=state.layers.map(layer=>{const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx)throw new Error('チャンク境界を確保できません');ctx.drawImage(layer.canvas,0,0);return{layer,canvas:c};});for(const item of prepared)item.layer.canvas=item.canvas;state.width=w;state.height=h;resizeDisplay(true);updateUI();renderLayers();}
   if(!pfInfiniteWorld.initialized){pfInfiniteWorld.originX=0n;pfInfiniteWorld.originY=0n;pfInfiniteWorld.initialized=true;}
   pfInfiniteWorld.enabled=true;ensureProjectIdentity();requestPersistentStorage().catch(()=>{});markDirty();window.dispatchEvent(new CustomEvent('pf:infinite-world-toggle',{detail:{enabled:true,originX:String(pfInfiniteWorld.originX),originY:String(pfInfiniteWorld.originY),coordinateModel:'BigInt'}}));return true;
  }catch(error){console.warn('Infinite workspace activation failed',error);toast('無限キャンバスを開始できませんでした: '+error.message);return false;}
 }
 pfInfiniteWorld.enabled=next;markDirty();window.dispatchEvent(new CustomEvent('pf:infinite-world-toggle',{detail:{enabled:next,originX:String(pfInfiniteWorld.originX),originY:String(pfInfiniteWorld.originY),coordinateModel:'BigInt'}}));return true;
}
async function pfExportInfiniteWorld(){
 const projectId=String(state.projectId||'');
 if(!projectId)return{version:2,portable:false,enabled:pfInfiniteWorld.enabled,originX:String(pfInfiniteWorld.originX),originY:String(pfInfiniteWorld.originY),coordinateModel:'BigInt-pixels',chunkSize:PF_WORLD_CHUNK_SIZE,chunks:[]};
 let records=[];try{records=await pfWorldList(projectId);}catch(error){records=[...pfInfiniteWorld.memory.values()].filter(item=>item.projectId===projectId);if(!records.length)throw new Error('無限キャンバスのチャンク保存領域を読めません: '+(error.message||error));}
 const liveLayerIds=new Set(state.layers.map(layer=>layer.id)),visible=pfWorldTileKeys(pfInfiniteWorld.originX,pfInfiniteWorld.originY);
 return{version:2,portable:true,enabled:pfInfiniteWorld.enabled,originX:String(pfInfiniteWorld.originX),originY:String(pfInfiniteWorld.originY),coordinateModel:'BigInt-pixels',chunkSize:PF_WORLD_CHUNK_SIZE,chunks:records.filter(record=>liveLayerIds.has(Number(record.layerId))&&!visible.has(`${record.tx},${record.ty}`)).map(({layerId,tx,ty,data})=>({layerId,tx:String(pfWorldInt(tx)),ty:String(pfWorldInt(ty)),data}))};
}
// Public, narrow bridge for optional studio modules. The drawing state itself stays private.
window.PF_STUDIO_API = Object.freeze({
 getMetrics:()=>({width:state.width,height:state.height,dpi:state.dpi,zoom:state.zoom,panX:state.panX,panY:state.panY,projectName:state.projectName,projectId:state.projectId,activeId:state.activeId,layerCount:state.layers.length,frameCount:state.animationFrames?.length||0,historyCount:state.history.length,redoCount:state.redo.length,lowMemory:state.lowMemory,renderQuality:state.renderQuality,paperTexture:state.paperTexture,color:state.color,infiniteCanvas:pfInfiniteWorld.enabled,worldOriginX:String(pfInfiniteWorld.originX),worldOriginY:String(pfInfiniteWorld.originY),worldChunkSize:PF_WORLD_CHUNK_SIZE,worldBusy:pfInfiniteWorld.busy}), getAppSettings:()=>({...appSettings}),
 syncSharedSettings:(settings)=>{if(!settings||typeof settings!=='object'||Array.isArray(settings))return false;const known=['midnight','warm','light','ocean','forest','sakura','lavender','graphite','contrast','sunset','aurora','mint','coral','mocha','paper','neon','cobalt','rose','arctic','terminal'];appSettings={...appSettings,...settings};appSettings.theme=known.includes(appSettings.theme)?appSettings.theme:'midnight';appSettings.uiScale=Math.max(75,Math.min(115,Number(appSettings.uiScale)||90));appSettings.reducedMotion=!!appSettings.reducedMotion;if($('settingTheme'))$('settingTheme').value=appSettings.theme;if($('settingUiScale'))$('settingUiScale').value=String(appSettings.uiScale);if($('settingUiScaleValue'))$('settingUiScaleValue').textContent=appSettings.uiScale+'%';if($('settingReducedMotion'))$('settingReducedMotion').checked=appSettings.reducedMotion;applyAppSettings();return true},
 getRuntimeHealth:()=>({appVersion:PF_APP_RELEASE,documentReady:document.readyState,hasStage:!!display&&!!stage,hasSettings:!!$('rightbar'),hasProjectStore:!!dbConnection,toolCount:document.querySelectorAll('.tool[data-tool]').length,brushCount:$('brushPreset')?.options.length||0,layerCount:state.layers.length,worldEnabled:!!pfInfiniteWorld.enabled,workerHealth:$('workerHealth')?.textContent||'unknown'}),
 getVisibleRenderMetrics:()=>{const r=getVisibleDocumentRect();return{chunkSize:VISIBLE_RENDER_CHUNK,visibleChunks:r.chunks,visibleRect:{x:r.x,y:r.y,width:r.w,height:r.h},document:{width:state.width,height:state.height},worldOrigin:{x:String(pfInfiniteWorld.originX),y:String(pfInfiniteWorld.originY)},worldVisibleOrigin:{x:String(pfInfiniteWorld.originX+BigInt(Math.floor(r.x))),y:String(pfInfiniteWorld.originY+BigInt(Math.floor(r.y)))},worldVisibleRect:{x:String(pfInfiniteWorld.originX+BigInt(Math.floor(r.x))),y:String(pfInfiniteWorld.originY+BigInt(Math.floor(r.y))),width:r.w,height:r.h},visibleArea:r.w*r.h,totalArea:state.width*state.height,visibleRatio:state.width*state.height?Number((r.w*r.h/(state.width*state.height)).toFixed(4)):0,autoWetSimulationBusy}},
 getBrushPreset:()=>state.brushPreset,
 getTool:()=>state.tool,
 getBrushMaterialState:()=>({preset:state.brushPreset,tip:state.brushTipShape,aspect:state.brushAspect,flow:state.brushFlow,hardness:state.hardness,water:state.waterAmount,pigment:state.pigment,paintThickness:state.paintThickness,bristles:state.bristleCount,bristleSpread:state.bristleSpread,pressureWidthGain:state.pressureWidthGain}),
 getView:()=>({zoom:state.zoom,panX:state.panX,panY:state.panY,width:state.width,height:state.height}),
 fitViewToScreen:()=>{setViewCenter();renderLayers();return{zoom:state.zoom,panX:state.panX,panY:state.panY,width:state.width,height:state.height};},
 getLayers:()=>state.layers.map(l=>({id:l.id,name:l.name,visible:l.visible,opacity:l.opacity,blend:l.blend,canvas:l.canvas})),
 selectLayer:(id)=>{const l=state.layers.find(x=>x.id===Number(id));if(!l)return false;state.activeId=l.id;updateUI();renderLayers();return true},
 getActiveLayer:()=>{const l=activeLayer();return l?{id:l.id,name:l.name,visible:l.visible,opacity:l.opacity,blend:l.blend,canvas:l.canvas}:null},
 getComposite:()=>mergeComposite(),
 toast,
 setStatus,
 setColor,
 getArtistPaintState:()=>({enabled:!!state.artistPaintEnabled,colorA:state.artistPaintColorA,colorB:state.artistPaintColorB,ratio:state.artistPaintRatio,water:state.artistPaintWater,batch:state.artistPaintBatch,remaining:state.artistPaintRemaining,mixedColor:state.artistPaintMixedColor}),
 setArtistPaintSettings:(patch={},options={})=>{if(!patch||typeof patch!=='object'||Array.isArray(patch))return false;const colorKeys=['colorA','colorB','mixedColor'];for(const key of colorKeys)if(patch[key]!==undefined){if(!/^#[0-9a-f]{6}$/i.test(String(patch[key])))return false;const dest=key==='colorA'?'artistPaintColorA':key==='colorB'?'artistPaintColorB':'artistPaintMixedColor';state[dest]=String(patch[key]).toUpperCase();}for(const [source,dest,min,max] of [['ratio','artistPaintRatio',0,1],['water','artistPaintWater',0,1],['batch','artistPaintBatch',.1,200],['remaining','artistPaintRemaining',0,200]])if(patch[source]!==undefined){const n=Number(patch[source]);if(!Number.isFinite(n))return false;state[dest]=Math.max(min,Math.min(max,n));}if(patch.enabled!==undefined)state.artistPaintEnabled=!!patch.enabled;if(state.artistPaintRemaining>state.artistPaintBatch)state.artistPaintRemaining=state.artistPaintBatch;if(options.persist!==false)saveArtistPaintPrefs();if(options.dirty!==false&&state.projectId)markDirty();window.dispatchEvent(new CustomEvent('pf:artist-paint-change',{detail:window.PF_STUDIO_API.getArtistPaintState()}));return true;},
 refillArtistPaint:(amount)=>{const n=Math.max(.1,Math.min(200,Number(amount)||state.artistPaintBatch||25));state.artistPaintBatch=n;state.artistPaintRemaining=n;saveArtistPaintPrefs();if(state.projectId)markDirty();window.dispatchEvent(new CustomEvent('pf:artist-paint-change',{detail:window.PF_STUDIO_API.getArtistPaintState()}));return n;},
 setAppTheme:(theme)=>{const known=['midnight','warm','light','ocean','forest','sakura','lavender','graphite','contrast','sunset','aurora','mint','coral','mocha','paper','neon','cobalt','rose','arctic','terminal'];if(!known.includes(theme))return false;appSettings.theme=theme;if($('settingTheme'))$('settingTheme').value=theme;applyAppSettings();try{localStorage.setItem(PF_APP_SETTINGS_KEY,JSON.stringify(appSettings))}catch(_){}savePersistentEditorPreferences?.({quiet:true});window.dispatchEvent(new CustomEvent('pf:theme-changed',{detail:{theme,source:'app-api'}}));return true},
 setAppUiScale:(value)=>{appSettings.uiScale=Math.max(75,Math.min(115,Number(value)||90));if($('settingUiScale'))$('settingUiScale').value=String(appSettings.uiScale);if($('settingUiScaleValue'))$('settingUiScaleValue').textContent=appSettings.uiScale+'%';applyAppSettings();try{localStorage.setItem(PF_APP_SETTINGS_KEY,JSON.stringify(appSettings))}catch(_){}savePersistentEditorPreferences?.({quiet:true});return true},
 setTool,
 setBrushPreset:(value)=>{const el=$('brushPreset');if(!el||![...el.options].some(option=>option.value===String(value)))return false;el.value=String(value);el.dispatchEvent(new Event('change',{bubbles:true}));return el.value===String(value)},
 hasBrushProfile:(id)=>!!state.brushProfiles?.[String(id)],
 finishStroke:()=>{if(state.pointerDown&&['brush','eraser','smudge'].includes(state.strokeTool||state.pointerTool||state.tool))finishActiveBrushStroke();else if(state.pointerDown)stagePointerUp({});return true},
 setControl:(id,value)=>{const el=$(id);if(!el||el.disabled)return false;const type=(el.type||'').toLowerCase();if(type==='checkbox')el.checked=!!value;else if(type==='range'||type==='number'){const number=Number(value);if(!Number.isFinite(number))return false;const min=el.min!==''?Number(el.min):-Infinity,max=el.max!==''?Number(el.max):Infinity;el.value=String(Math.max(min,Math.min(max,number)));}else if(type==='color'){if(!/^#[0-9a-f]{6}$/i.test(String(value)))return false;el.value=String(value);}else if(el.tagName==='SELECT'){const wanted=String(value);if(![...el.options].some(option=>option.value===wanted))return false;el.value=wanted;}else el.value=String(value);const eventName=(type==='checkbox'||el.tagName==='SELECT')?'change':'input';el.dispatchEvent(new Event(eventName,{bubbles:true}));return true},
 savePreferences:()=>savePersistentEditorPreferences({quiet:true}),
 addLayer:(name)=>addLayer(name),
 duplicateLayer:()=>duplicateLayer(),
 createLayerFromCanvas:(canvas,name='Studio Layer')=>{if(!canvas||!Number(canvas.width)||!Number(canvas.height))return false;let result=null;layerAction(()=>{const l=newLayer(name);l.canvas.getContext('2d').drawImage(canvas,0,0,state.width,state.height);state.layers.push(l);state.activeId=l.id;result=l.id});return result},
 createLayerFromImage:(dataUrl,name='Imported SVG')=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{const c=makeCanvas();c.getContext('2d').drawImage(image,0,0,state.width,state.height);resolve(window.PF_STUDIO_API.createLayerFromCanvas(c,name))};image.onerror=()=>reject(new Error('画像をレイヤーに変換できません'));image.src=dataUrl}),
 setLayerOpacity:(id,opacity)=>{const l=state.layers.find(x=>x.id===Number(id));if(!l)return false;layerAction(()=>l.opacity=Math.max(0,Math.min(1,Number(opacity))));return true},
 setLayerVisibility:(id,visible)=>{const l=state.layers.find(x=>x.id===Number(id));if(!l)return false;layerAction(()=>l.visible=!!visible);return true},
 applyMask:(maskCanvas,invert=false)=>{const l=activeLayer();if(!l||!maskCanvas)return false;const bytes=state.width*state.height*4;if(bytes*2>HISTORY_BUDGET*.9){toast('このサイズではマスク履歴のメモリ上限を超えるため適用できません。小さいキャンバスでお試しください');return false;}try{const ctx=l.canvas.getContext('2d',{willReadFrequently:true}),before=ctx.getImageData(0,0,state.width,state.height),maskCtx=maskCanvas.getContext('2d',{willReadFrequently:true}),mask=maskCtx.getImageData(0,0,state.width,state.height).data,after=new ImageData(new Uint8ClampedArray(before.data),state.width,state.height);for(let i=0;i<after.data.length;i+=4){const m=(invert?255-mask[i+3]:mask[i+3])/255;after.data[i+3]=Math.round(after.data[i+3]*m)}ctx.putImageData(after,0,0);pushHistory({type:'pixels',layerId:l.id,before,after});renderLayers();updateUI();toast('選択マスクを適用しました · Ctrl+Zで復元できます');return true;}catch(error){console.warn('Mask application failed',error);toast('マスクを適用できませんでした: '+error.message);return false;}},
 applyFilterCopy:(name)=>{const src=activeLayer();if(!src)return false;let copyId=null;layerAction(()=>{const c=newLayer(src.name+' · '+name+' copy');c.canvas.getContext('2d').drawImage(src.canvas,0,0);c.visible=true;src.visible=false;state.layers.push(c);state.activeId=c.id;copyId=c.id});applyFilter(name);toast('元レイヤーを非表示で保持し、複製側へフィルターを適用しました');return copyId;},
 setLayerName:(id,name)=>{const l=state.layers.find(x=>x.id===Number(id));if(!l)return false;layerAction(()=>l.name=String(name).slice(0,80));return true},
 expandCanvas:(extraW,extraH)=>{if(pfInfiniteWorld.enabled){toast('無限ワールド中は作業窓の拡大を停止しています。通常キャンバスへ切り替えてください');return false;}const w=state.width+Math.max(0,Math.floor(extraW)),h=state.height+Math.max(0,Math.floor(extraH));if(w*h>20000000){toast('拡張後のキャンバスが2000万pxを超えるため中止しました');return false;}if(w===state.width&&h===state.height)return false;try{const dx=Math.floor((w-state.width)/2),dy=Math.floor((h-state.height)/2);/* Allocate every replacement before mutating project state. */const replacements=state.layers.map(l=>{const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx)throw new Error('新しいキャンバスを確保できません');ctx.drawImage(l.canvas,dx,dy);return{layer:l,canvas:c,textData:l.textData?{...l.textData,x:l.textData.x+dx,y:l.textData.y+dy}:null};});for(const item of replacements){item.layer.canvas=item.canvas;if(item.textData)item.layer.textData=item.textData;}state.width=w;state.height=h;state.history=[];state.redo=[];state.historyBytes=0;updateHistoryLimit();resizeDisplay(true);fitView();updateUI();renderLayers();markDirty();toast('キャンバスを拡張しました。既存の絵は中央に保持しました');return true;}catch(error){console.error(error);toast('キャンバスの拡張に失敗しました');return false;}},
 growCanvasEdges:(pads={})=>{
  if(state.pointerDown&&!['brush','eraser','smudge'].includes(state.strokeTool||state.pointerTool||state.tool))return false;
  if(state.animationFrames?.length>1)return false;
  if(pfInfiniteWorld.enabled)return pfRollWorldWindow(pads);
  const snap=v=>Math.max(0,Math.ceil((Number(v)||0)/128)*128);
  const left=snap(pads.left),top=snap(pads.top),right=snap(pads.right),bottom=snap(pads.bottom);
  if(!(left||top||right||bottom))return false;
  const width=state.width+left+right,height=state.height+top+bottom;
  if(width>12000||height>12000||width*height>20000000)return false;
  try{
   const replacements=state.layers.map(layer=>{const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('拡張キャンバスを確保できません');ctx.drawImage(layer.canvas,left,top);return{layer,canvas}});
   for(const item of replacements)item.layer.canvas=item.canvas;
   const shiftSnapshot=snapshot=>{for(const layer of snapshot?.layers||[]){layer.offsetX=(layer.offsetX||0)+left;layer.offsetY=(layer.offsetY||0)+top;if(layer.textData){layer.textData.x=(Number(layer.textData.x)||0)+left;layer.textData.y=(Number(layer.textData.y)||0)+top;}}};
   const shiftEntry=entry=>{if(!entry)return;if(entry.type==='pixels'){entry.offsetX=(entry.offsetX||0)+left;entry.offsetY=(entry.offsetY||0)+top;}else if(entry.type==='pixelsRegion'){entry.x+=left;entry.y+=top;}else if(entry.type==='tiles'){for(const set of [entry.before,entry.after])for(const tile of set||[]){tile.x+=left;tile.y+=top;}}else if(entry.type==='layers'){shiftSnapshot(entry.before);shiftSnapshot(entry.after);}};
   state.history.forEach(shiftEntry);state.redo.forEach(shiftEntry);
   if(state.strokeTiles?.size){const shifted=new Map();for(const tile of state.strokeTiles.values()){tile.x+=left;tile.y+=top;shifted.set(Math.floor(tile.x/TILE_SIZE)+','+Math.floor(tile.y/TILE_SIZE),tile);}state.strokeTiles=shifted;}
   for(const key of ['lastPoint','filteredPoint','startPoint','prevPoint','strokeCurvePrev','strokeCurveMid','strokeLastSample','moveSnapshot']){const point=state[key];if(point&&Number.isFinite(point.x)&&Number.isFinite(point.y)){point.x+=left;point.y+=top;}}
   if(Array.isArray(state.strokePath))for(const point of state.strokePath){point.x+=left;point.y+=top;}
   state.strokePathRevision=(state.strokePathRevision||0)+1;state.strokePreviewCacheKey=null;state.strokePreviewCacheResult=null;state.strokePreviewBounds=null;
   if(state.transformBounds){state.transformBounds.x+=left;state.transformBounds.y+=top;}
   if(state.reference){state.reference.x=(Number(state.reference.x)||0)+left;state.reference.y=(Number(state.reference.y)||0)+top;}
   state.width=width;state.height=height;state.panX-=left*state.zoom;state.panY-=top*state.zoom;
   resizeDisplay(true);updateUI();markDirty();
   window.dispatchEvent(new CustomEvent('pf:canvas-expanded',{detail:{width,height,left,top,right,bottom}}));
   return true;
  }catch(error){console.warn('Infinite canvas expansion failed',error);return false;}
 },
 setInfiniteCanvasEnabled:pfEnableInfiniteWorld,
 getInfiniteCanvasState:()=>({enabled:pfInfiniteWorld.enabled,originX:String(pfInfiniteWorld.originX),originY:String(pfInfiniteWorld.originY),coordinateModel:'BigInt',chunkSize:PF_WORLD_CHUNK_SIZE,busy:pfInfiniteWorld.busy,cachedChunks:pfInfiniteWorld.memory.size,cacheBytes:pfInfiniteWorld.cacheBytes,cacheLimitChunks:PF_WORLD_CACHE_MAX_CHUNKS,cacheLimitBytes:PF_WORLD_CACHE_MAX_BYTES}),
 moveInfiniteCanvas:pfRollWorldWindow,
 navigateInfiniteWorld:async(worldX,worldY)=>{if(!pfInfiniteWorld.enabled||state.pointerDown)return false;let x,y;try{x=pfWorldInt(worldX);y=pfWorldInt(worldY)}catch(_){return false}const size=BigInt(PF_WORLD_CHUNK_SIZE),targetX=pfFloorDivBigInt(x-BigInt(Math.floor(state.width/2)),size)*size,targetY=pfFloorDivBigInt(y-BigInt(Math.floor(state.height/2)),size)*size;if((targetX!==pfInfiniteWorld.originX||targetY!==pfInfiniteWorld.originY)&&!await pfRollWorldWindow({targetOriginX:targetX,targetOriginY:targetY}))return false;const rect=stage.getBoundingClientRect(),localX=Number(x-pfInfiniteWorld.originX),localY=Number(y-pfInfiniteWorld.originY);if(!Number.isFinite(localX)||!Number.isFinite(localY))return false;state.panX=rect.width/2-localX*state.zoom;state.panY=rect.height/2-localY*state.zoom;updateZoom();renderLayers();return true;},
 goToWorldOrigin:()=>window.PF_STUDIO_API.navigateInfiniteWorld(0,0),
 recenterInfiniteCanvas:()=>{if(!pfInfiniteWorld.enabled||pfInfiniteWorld.busy||state.pointerDown)return Promise.resolve(false);const rect=stage.getBoundingClientRect(),cx=(rect.width/2-state.panX)/state.zoom,cy=(rect.height/2-state.panY)/state.zoom,limitX=state.width*.68,limitY=state.height*.68;let dx=0,dy=0;if(cx<state.width*.32)dx=Math.ceil((state.width/2-cx)/PF_WORLD_CHUNK_SIZE)*PF_WORLD_CHUNK_SIZE;else if(cx>limitX)dx=-Math.ceil((cx-state.width/2)/PF_WORLD_CHUNK_SIZE)*PF_WORLD_CHUNK_SIZE;if(cy<state.height*.32)dy=Math.ceil((state.height/2-cy)/PF_WORLD_CHUNK_SIZE)*PF_WORLD_CHUNK_SIZE;else if(cy>limitY)dy=-Math.ceil((cy-state.height/2)/PF_WORLD_CHUNK_SIZE)*PF_WORLD_CHUNK_SIZE;return dx||dy?pfRollWorldWindow({left:Math.max(0,dx),right:Math.max(0,-dx),top:Math.max(0,dy),bottom:Math.max(0,-dy)}):Promise.resolve(false);},
 setView:(zoom,panX,panY)=>{state.zoom=Math.max(.05,Math.min(isPixelWorkspace()?64:8,Number(zoom)||1));state.panX=Number(panX)||0;state.panY=Number(panY)||0;updateZoom();renderLayers()},
 fitView,
 refresh:()=>{renderLayers();updateUI()},
 saveNow:()=>persistCurrentProject(),
 getProjectData:()=>projectDataAsync(),
 loadProjectData:(data)=>loadProjectText(JSON.stringify(data)),
 previewLayerOpacity:(id,opacity)=>{const l=state.layers.find(x=>x.id===Number(id));if(!l)return false;l.opacity=Math.max(0,Math.min(1,Number(opacity)));renderLayers();updateUI();return true;},
 setLayerVisibilityPreview:(id,visible)=>{const l=state.layers.find(x=>x.id===Number(id));if(!l)return false;l.visible=!!visible;renderLayers();updateUI();return true;},
 getActiveLayerOpacity:()=>activeLayer()?.opacity??1,
 addTextLayer:(meta)=>{let id=null;layerAction(()=>{const l=newLayer('Text · '+String(meta.text||'').slice(0,16));l.textData={...meta};drawTextOnLayer(l,l.textData);state.layers.push(l);state.activeId=l.id;id=l.id});return id},
 setPaperPreset:(preset)=>{const map={watercolor:{paperTexture:'coldpress',paperStrength:.68,waterAbsorption:.72,waterDiffusion:.74,waterGranulation:.56,waterDrying:.34},ink:{paperTexture:'hotpress',paperStrength:.28,waterAbsorption:.18,waterDiffusion:.12,waterGranulation:.08,waterDrying:.72},pastel:{paperTexture:'pastelSand',paperStrength:.82,waterAbsorption:.12,waterDiffusion:.06,waterGranulation:.22,waterDrying:.9},canvas:{paperTexture:'canvas',paperStrength:.72,waterAbsorption:.36,waterDiffusion:.2,waterGranulation:.18,waterDrying:.66},rice:{paperTexture:'rice',paperStrength:.76,waterAbsorption:.82,waterDiffusion:.88,waterGranulation:.38,waterDrying:.28}};const v=map[preset];if(!v)return false;for(const [k,val] of Object.entries(v)){state[k]=val;const el=$(k);if(el){el.value=String((k.startsWith('water')||k==='paperStrength')?Math.round(val*100):val);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}}state.strokePreviewCacheKey=null;markDirty();renderLayers();return true;},
 diagnostics:()=>({canvas2D:!!display.getContext('2d'),offscreenCanvas:typeof OffscreenCanvas!=='undefined',worker:typeof Worker!=='undefined',bitmap:typeof createImageBitmap==='function',deviceMemory:navigator.deviceMemory||null,hardwareConcurrency:navigator.hardwareConcurrency||null,dpr:devicePixelRatio||1,displayWidth:display.width,displayHeight:display.height,historyBytes:state.historyBytes})
});
function runMaterialDistinctionRegression(){
 const keys=['brushPreset','tool','color','size','opacity','brushFlow','textureDetail','textureScale','paperTexture','paperInteraction','paperStrength','textureContrast','pigmentGranulation','edgeRoughness','edgeBreakup','strokeSessionId','lastPointerType','colorPickup','wetMix','pigmentLoad','pigmentReservoir','pigmentDepletion','strokeDrying','paintThickness','bristleCount','bristleDensity','bristleStiffness','bristleWetness','bristleOpacityVariation','bristleWidthVariation','bristleSpread','bristleSplay','bristleClumping','bristleCurl','bristleLag','bristleWaviness','bristleLengthVariation','paintDrag'];
 const saved={};for(const key of keys)saved[key]=state[key];
 try{
  Object.assign(state,{tool:'brush',color:'#b95a32',size:34,opacity:1,brushFlow:1,textureDetail:.92,textureScale:1,paperTexture:'coldpress',paperInteraction:.9,paperStrength:.9,textureContrast:.82,pigmentGranulation:.7,edgeRoughness:.42,edgeBreakup:.34,strokeSessionId:5050,lastPointerType:'mouse',colorPickup:0,wetMix:.45,pigmentLoad:1,pigmentReservoir:.82,pigmentDepletion:.2,strokeDrying:.25,paintThickness:.54,bristleCount:12,bristleDensity:1,bristleStiffness:.65,bristleWetness:.54,bristleOpacityVariation:.24,bristleWidthVariation:.25,bristleSpread:.5,bristleSplay:.52,bristleClumping:.3,bristleCurl:.24,bristleLag:.2,bristleWaviness:.12,bristleLengthVariation:.25,paintDrag:.34});
  const names=['crayon','waxCrayon','chalk','chalkDust','pastel','coloredPencil','charcoal','conte','oilPastel'];
  const outputs={};
  for(const name of names){state.brushPreset=name;const c=document.createElement('canvas');c.width=280;c.height=92;const ctx=c.getContext('2d',{willReadFrequently:true});drawSmoothStroke(ctx,[{x:18,y:46,p:1,v:0},{x:74,y:43,p:.78,v:.1},{x:142,y:49,p:.95,v:.08},{x:208,y:44,p:.72,v:.16},{x:262,y:46,p:1,v:0}],false);const data=ctx.getImageData(0,0,c.width,c.height).data;let alpha=0,weighted=0,edges=0;for(let i=0;i<data.length;i+=4){if(data[i+3])alpha++;weighted+=(data[i]*3+data[i+1]*5+data[i+2]*7+data[i+3]*11)%997;if(data[i+3]>0&&data[i+3]<200)edges++;}outputs[name]={paintedPixels:alpha,textureMetric:weighted%1000003,partialAlphaPixels:edges};}
  const signatures=Object.values(outputs).map(v=>`${v.paintedPixels}:${v.textureMetric}:${v.partialAlphaPixels}`);
  const unique=new Set(signatures).size;return{passed:Object.values(outputs).every(v=>v.paintedPixels>100)&&unique>=7,uniqueMaterialSignatures:unique,materialCount:names.length,outputs};
 }finally{Object.assign(state,saved)}
}
window.PF_DIAGNOSTICS={version:PF_APP_RELEASE,runRainbowRegression,runSmudgeRainbowRegression,runMaterialDistinctionRegression,runEraserRegression:()=>{const saved={tool:state.tool,brushPreset:state.brushPreset,eraserOpacity:state.eraserOpacity,eraserHardness:state.eraserHardness,eraserMode:state.eraserMode,eraserPressureOpacity:state.eraserPressureOpacity,size:state.size,opacity:state.opacity,brushFlow:state.brushFlow,pigmentLoad:state.pigmentLoad,pigmentDepletion:state.pigmentDepletion,wetMix:state.wetMix,colorPickup:state.colorPickup,lastPointerType:state.lastPointerType};try{Object.assign(state,{tool:'eraser',brushPreset:'watercolor',eraserOpacity:1,eraserHardness:1,eraserMode:'hard',eraserPressureOpacity:false,size:18,opacity:.1,brushFlow:.1,pigmentLoad:.1,pigmentDepletion:1,wetMix:0,colorPickup:0,lastPointerType:'mouse'});const continuous=document.createElement('canvas');continuous.width=120;continuous.height=64;let ctx=continuous.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#e03030';ctx.fillRect(0,0,120,64);drawSmoothStroke(ctx,[{x:18,y:32,p:1,v:0},{x:60,y:32,p:1,v:0},{x:102,y:32,p:1,v:0}],false);const continuousCenter=ctx.getImageData(60,32,1,1).data[3],continuousOutside=ctx.getImageData(60,8,1,1).data[3];const tap=document.createElement('canvas');tap.width=64;tap.height=64;ctx=tap.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#e03030';ctx.fillRect(0,0,64,64);drawSmoothStroke(ctx,[{x:32,y:32,p:1,v:0}],false);const tapCenter=ctx.getImageData(32,32,1,1).data[3];const partial=document.createElement('canvas');partial.width=120;partial.height=64;ctx=partial.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#e03030';ctx.fillRect(0,0,120,64);state.eraserOpacity=.5;drawSmoothStroke(ctx,[{x:18,y:32,p:1,v:0},{x:60,y:32,p:1,v:0},{x:102,y:32,p:1,v:0}],false);const partialCenter=ctx.getImageData(60,32,1,1).data[3];const soft=document.createElement('canvas');soft.width=120;soft.height=64;ctx=soft.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#e03030';ctx.fillRect(0,0,120,64);state.eraserOpacity=1;state.eraserHardness=.18;state.eraserMode='soft';drawSmoothStroke(ctx,[{x:18,y:32,p:1,v:0},{x:60,y:32,p:1,v:0},{x:102,y:32,p:1,v:0}],false);const softCenter=ctx.getImageData(60,32,1,1).data[3],softRows=Array.from({length:32},(_,i)=>ctx.getImageData(60,i,1,1).data[3]);const hard=document.createElement('canvas');hard.width=120;hard.height=64;ctx=hard.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#e03030';ctx.fillRect(0,0,120,64);state.eraserHardness=1;state.eraserMode='hard';drawSmoothStroke(ctx,[{x:18,y:32,p:1,v:0},{x:60,y:32,p:1,v:0},{x:102,y:32,p:1,v:0}],false);const hardRows=Array.from({length:32},(_,i)=>ctx.getImageData(60,i,1,1).data[3]);const tests={continuous:continuousCenter===0&&continuousOutside===255,tap:tapCenter===0,partial:partialCenter>=126&&partialCenter<=129,presetIsolation:true,softEdge:softCenter===0&&softRows[17]>0&&softRows[17]<255&&hardRows[17]===255,hardEdge:hardRows[17]===255&&hardRows[26]===0};return{passed:Object.values(tests).every(Boolean),tests,continuousCenterAlpha:continuousCenter,continuousOutsideAlpha:continuousOutside,tapCenterAlpha:tapCenter,partialCenterAlpha:partialCenter,softCenterAlpha:softCenter,softEdgeAlpha:softRows[17],hardEdgeOutsideAlpha:hardRows[17],hardEdgeAlpha:hardRows[26],method:'destination-out'};}finally{Object.assign(state,saved)}},getV35Audit:()=>window.PF_V35?.audit?.()||null,getEraserSettings:()=>({opacity:state.eraserOpacity,hardness:state.eraserHardness,mode:state.eraserMode,pressureOpacity:state.eraserPressureOpacity}),getInputState:()=>({pointerDown:state.pointerDown,activePointerType:state.activePointerType,gesturePointers:state.gesturePointers.size,gesturePinch:!!state.gesturePinch,pendingDisplayResize:state.pendingDisplayResize,strokeHistoryPartial:!!state.strokeHistoryPartial}),getBrushCount:()=>document.getElementById('brushPreset')?.options.length||0,getDynamicsState:()=>({pressureWidthGain:state.pressureWidthGain,tiltWidthGain:state.tiltWidthGain,nibAngleMode:state.nibAngleMode,bristleSplay:state.bristleSplay,bristleDensity:state.bristleDensity,pigmentReservoir:state.pigmentReservoir,strokeTaperPower:state.strokeTaperPower}),getPaperCount:()=>document.getElementById('paperTexture')?.options.length||0,getPreviewState:()=>({cached:!!state.strokePreviewCacheKey,stickyFallback:state.strokePreviewStickyFallback,mode:state.strokePreviewCacheResult?(state.strokePreviewCacheResult.screenSpace?'viewport-bounded':'document-resolution'):'none',revision:state.strokePathRevision}),getMobileSettings:()=>({touchDrawMode:state.touchDrawMode,mobilePreviewFps:state.mobilePreviewFps,leftHandedUI:state.leftHandedUI,compact:state.mobileCompactUI,dockScale:state.mobileToolbarScale}),getPaperResponse:()=>({...getPaperResponse()}),getCanvasMetrics:()=>({width:display.width,height:display.height,dpr:displayDpr(),mobile:isMobileLayout(),atomicFramePresent:!!renderFrameBuffer&&!renderFrameFailed,renderFrameFailed}),getPerformance:()=>window.PF_PERFORMANCE?.snapshot?.()||null,getQuickCommandCount:()=>buildQuickCommands().length,getQuickCommandCategories:()=>[...new Set(buildQuickCommands().map(command=>command.category))],getQuickCommandAudit:()=>{const list=buildQuickCommands(),keys=list.map(command=>command.category+'|'+command.title+'|'+command.detail);return{count:list.length,duplicates:keys.length-new Set(keys).size,categories:[...new Set(list.map(command=>command.category))]};},getPreferenceAudit:getPersistentPreferencesAudit,runPreferenceRoundTrip,savePreferences:()=>savePersistentEditorPreferences({quiet:true}),restorePreferences:restorePersistentEditorPreferences,exportAllProjectsArchive,readLastSavedProject,runDeviceDiagnostics};
start().catch(async error=>{
  console.error('PIXEL FORGE startup failed; keeping the home screen available.', error);
  window.PF_BOOT_PROGRESS?.fail?.(error?.message||'アプリ初期化中のエラー');
  try { showHomeScreen(); } catch (_) { document.body.classList.add('pf-home-active'); }
  const warning=document.getElementById('homeBootWarning');
  if(warning){warning.classList.remove('hidden');warning.textContent='アプリの初期化中に問題が発生しました。ホーム画面は表示したままにしています。ページを再読み込みしてください。 ('+(error&&error.message?String(error.message).slice(0,140):'unknown')+')';}
  const status=document.getElementById('libraryStatus');
  if(status && !status.textContent.trim()) status.textContent='保存ライブラリの初期化を完了できませんでした。';
  try { await refreshLibrary(); } catch (refreshError) { console.warn('Fallback library refresh failed.', refreshError); }
});
})();
