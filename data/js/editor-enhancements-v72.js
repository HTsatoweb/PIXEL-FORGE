/* PIXEL FORGE v72 — compact brush cockpit using existing controls. */
(() => {
  'use strict';
  if(window.PF_EDITOR_ENHANCEMENTS_V72)return;
  const init=()=>{
    if(!document.body||document.getElementById('pfEditorQuickBrush'))return;
    const ids=[['sizeRange','サイズ','px'],['opacityRange','不透明度','%'],['stabilizerRange','手ブレ補正','']];
    const root=document.createElement('div');root.id='pfEditorQuickBrush';root.className='pf-editor-quick-brush';
    root.innerHTML='<div class="pf-editor-quick-panel" id="pfEditorQuickPanel" hidden><div class="pf-editor-quick-head"><span>クイック筆設定</span><button type="button" id="pfEditorQuickClose">×</button></div><div id="pfEditorQuickFields"></div><small>元のブラシ設定と同期します</small></div><button type="button" id="pfEditorQuickToggle" aria-expanded="false" aria-controls="pfEditorQuickPanel">✎ 筆</button>';
    document.body.append(root);const panel=root.querySelector('#pfEditorQuickPanel'),host=root.querySelector('#pfEditorQuickFields'),toggle=root.querySelector('#pfEditorQuickToggle');
    ids.forEach(([id,label,unit])=>{const source=document.getElementById(id);if(!source)return;const row=document.createElement('label');row.className='pf-editor-quick-field';const name=document.createElement('span');name.textContent=label;const range=document.createElement('input');range.type='range';range.min=source.min;range.max=source.max;range.step=source.step||'1';range.value=source.value;const out=document.createElement('output');out.textContent=source.value+unit;range.addEventListener('input',()=>{const api=window.PF_STUDIO_API;if(api?.setControl)api.setControl(id,range.value);else{source.value=range.value;source.dispatchEvent(new Event('input',{bubbles:true}));}out.textContent=range.value+unit;});source.addEventListener('input',()=>{range.value=source.value;out.textContent=source.value+unit;});row.append(name,range,out);host.append(row);});
    const close=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');};toggle.addEventListener('click',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));});root.querySelector('#pfEditorQuickClose').addEventListener('click',close);document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))close();});document.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.shiftKey&&(e.key==='['||e.key===']')&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){const el=document.getElementById('opacityRange');if(!el)return;e.preventDefault();const next=Math.max(Number(el.min)||0,Math.min(Number(el.max)||100,Number(el.value)+(e.key===']'?5:-5)));window.PF_STUDIO_API?.setControl?.('opacityRange',next);}});
    window.PF_EDITOR_ENHANCEMENTS_V72={open:()=>{panel.hidden=false;toggle.setAttribute('aria-expanded','true');},close,get open(){return !panel.hidden;}};
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
