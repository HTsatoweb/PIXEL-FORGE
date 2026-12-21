/* PIXEL FORGE STUDIO v89 — real GPU presentation compositor.
 * Existing brush/layer/history rasterization remains Canvas 2D for compatibility.
 * The completed viewport frame is uploaded and presented through WebGPU or WebGL2.
 * Fallback order: WebGPU -> WebGL2 -> original Canvas 2D display.
 */
(() => {
  'use strict';
  if (window.PF_GPU_RENDERER_V89) return;

  const $ = id => document.getElementById(id);
  const display = $('display');
  const stage = $('stage');
  const overlay = $('overlay');
  if (!display || !stage || !overlay) return;

  const PREF_KEY = 'pf-gpu-renderer-v89';
  const VALID_MODES = new Set(['auto', 'webgpu', 'webgl2', 'canvas2d']);
  let desiredMode = 'auto';
  try {
    const saved = localStorage.getItem(PREF_KEY);
    if (VALID_MODES.has(saved)) desiredMode = saved;
  } catch (_) {}

  let output = null;
  let backend = 'canvas2d';
  let details = 'GPU表示を初期化しています';
  let initGeneration = 0;
  let renderQueued = 0;
  let resizeObserver = null;
  let uiObserver = null;
  let dirty = true;
  let frameCount = 0;
  let lastStatsAt = performance.now();
  let fps = 0;
  let currentWebGL = null;
  let currentWebGPU = null;
  let lastError = '';
  let disposed = false;

  function makeCanvas() {
    output?.remove();
    const canvas = document.createElement('canvas');
    canvas.id = 'pfGpuPresentCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.pfGpuRenderer = 'v89';
    Object.assign(canvas.style, {
      position: 'absolute', inset: '0', width: '100%', height: '100%',
      display: 'block', pointerEvents: 'none', zIndex: '1',
      contain: 'strict', background: 'transparent'
    });
    stage.insertBefore(canvas, overlay);
    display.style.position = 'absolute';
    display.style.zIndex = '0';
    overlay.style.zIndex = '2';
    output = canvas;
    return canvas;
  }

  function releaseCurrentBackend() {
    const webgpu = currentWebGPU;
    const webgl = currentWebGL;
    currentWebGPU = null;
    currentWebGL = null;
    try { webgpu?.texture?.destroy?.(); } catch (_) {}
    try { webgpu?.device?.destroy?.(); } catch (_) {}
    try {
      if (webgl) {
        webgl.gl.deleteTexture(webgl.texture);
        webgl.gl.deleteBuffer(webgl.buffer);
        webgl.gl.deleteVertexArray(webgl.vao);
        webgl.gl.deleteProgram(webgl.program);
      }
    } catch (_) {}
  }

  function restoreCanvas2D(reason = '') {
    try { output?.remove(); } catch (_) {}
    output = null;
    releaseCurrentBackend();
    display.style.opacity = '1';
    display.style.visibility = 'visible';
    backend = 'canvas2d';
    details = reason ? `Canvas 2Dへ安全に復帰 · ${reason}` : 'Canvas 2Dで表示中';
    dirty = false;
    updateUI();
  }

  function sizeOfDisplay() {
    return {
      width: Math.max(1, Number(display.width) || Math.round(stage.clientWidth * (devicePixelRatio || 1)) || 1),
      height: Math.max(1, Number(display.height) || Math.round(stage.clientHeight * (devicePixelRatio || 1)) || 1)
    };
  }

  function updateFps() {
    const now = performance.now();
    frameCount++;
    if (now - lastStatsAt >= 1000) {
      fps = Math.round(frameCount * 1000 / (now - lastStatsAt));
      frameCount = 0;
      lastStatsAt = now;
      const fpsEl = $('pf89GpuFps');
      if (fpsEl) fpsEl.textContent = `${fps} FPS`;
    }
  }

  function markDirty() {
    if (disposed || backend === 'canvas2d') return;
    dirty = true;
    if (!renderQueued) renderQueued = requestAnimationFrame(renderIfDirty);
  }

  function renderIfDirty() {
    renderQueued = 0;
    if (disposed || !dirty || !output || backend === 'canvas2d') return;
    dirty = false;
    try {
      if (backend === 'webgl2') renderWebGL();
      else if (backend === 'webgpu') renderWebGPU();
      updateFps();
    } catch (error) {
      console.error('GPU presentation failed; switching to Canvas 2D', error);
      lastError = error?.message || String(error);
      restoreCanvas2D(lastError);
    }
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('WebGL2 shaderを確保できません');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader) || 'shader compile failed';
      gl.deleteShader(shader);
      throw new Error(message);
    }
    return shader;
  }

  function initWebGL2() {
    const canvas = makeCanvas();
    const gl = canvas.getContext('webgl2', {
      alpha: true, premultipliedAlpha: true, antialias: false,
      depth: false, stencil: false, preserveDrawingBuffer: false,
      powerPreference: 'high-performance'
    });
    if (!gl) throw new Error('WebGL2コンテキストを作成できません');

    const vertexSource = `#version 300 es
      in vec2 aPosition;
      in vec2 aUv;
      out vec2 vUv;
      void main(){ gl_Position=vec4(aPosition,0.0,1.0); vUv=aUv; }
    `;
    const fragmentSource = `#version 300 es
      precision highp float;
      uniform sampler2D uFrame;
      in vec2 vUv;
      out vec4 outColor;
      void main(){ outColor=texture(uFrame,vUv); }
    `;
    const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    if (!program) throw new Error('WebGL2 programを確保できません');
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'WebGL2 program link failed');

    const vertices = new Float32Array([
      -1,-1, 0,0,  1,-1, 1,0,  -1, 1, 0,1,
      -1, 1, 0,1,  1,-1, 1,0,   1, 1, 1,1
    ]);
    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    const texture = gl.createTexture();
    if (!vao || !buffer || !texture) throw new Error('WebGL2 resourceを確保できません');
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, 'aPosition');
    const uvLoc = gl.getAttribLocation(program, 'aUv');
    gl.enableVertexAttribArray(posLoc); gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(uvLoc); gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 16, 8);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program, 'uFrame'), 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 0;
    const state = { gl, canvas, program, vao, buffer, texture, width: 0, height: 0, maxTexture };
    currentWebGL = state;
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      if (currentWebGL === state) restoreCanvas2D('WebGL2コンテキストが失われました');
    });
    backend = 'webgl2';
    details = `WebGL2 GPU合成 · 最大テクスチャ ${maxTexture || '不明'} px`;
    display.style.opacity = '0';
    display.style.visibility = 'visible';
    markDirty();
  }

  function renderWebGL() {
    const s = currentWebGL;
    if (!s || !output) return;
    const { width, height } = sizeOfDisplay();
    if (width > s.maxTexture || height > s.maxTexture) throw new Error(`キャンバス ${width}×${height} がWebGL2最大テクスチャ ${s.maxTexture}px を超えています`);
    if (output.width !== width || output.height !== height) {
      output.width = width; output.height = height; s.width = width; s.height = height;
    }
    const gl = s.gl;
    gl.viewport(0, 0, width, height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, s.texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, display);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(s.program);
    gl.bindVertexArray(s.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    const err = gl.getError();
    if (err !== gl.NO_ERROR) throw new Error(`WebGL2 error ${err}`);
  }

  async function initWebGPU(generation) {
    if (!navigator.gpu?.requestAdapter) throw new Error('このブラウザーではWebGPUが利用できません');
    const canvas = makeCanvas();
    const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (generation !== initGeneration) throw new Error('GPU設定が変更されました');
    if (!adapter) throw new Error('WebGPU adapterを取得できません');
    const device = await adapter.requestDevice();
    if (generation !== initGeneration) { device.destroy?.(); throw new Error('GPU設定が変更されました'); }
    const context = canvas.getContext('webgpu');
    if (!context) { device.destroy?.(); throw new Error('WebGPU canvas contextを作成できません'); }
    const format = navigator.gpu.getPreferredCanvasFormat?.() || 'bgra8unorm';
    context.configure({ device, format, alphaMode: 'premultiplied' });

    const shader = device.createShaderModule({ code: `
      struct VertexOut { @builtin(position) position: vec4<f32>, @location(0) uv: vec2<f32> };
      @vertex fn vs(@builtin(vertex_index) index: u32) -> VertexOut {
        var positions = array<vec2<f32>,6>(
          vec2<f32>(-1.0,-1.0), vec2<f32>(1.0,-1.0), vec2<f32>(-1.0,1.0),
          vec2<f32>(-1.0,1.0), vec2<f32>(1.0,-1.0), vec2<f32>(1.0,1.0));
        var uvs = array<vec2<f32>,6>(
          vec2<f32>(0.0,1.0), vec2<f32>(1.0,1.0), vec2<f32>(0.0,0.0),
          vec2<f32>(0.0,0.0), vec2<f32>(1.0,1.0), vec2<f32>(1.0,0.0));
        var out: VertexOut;
        out.position = vec4<f32>(positions[index],0.0,1.0);
        out.uv = uvs[index];
        return out;
      }
      @group(0) @binding(0) var frameSampler: sampler;
      @group(0) @binding(1) var frameTexture: texture_2d<f32>;
      @fragment fn fs(input: VertexOut) -> @location(0) vec4<f32> {
        return textureSample(frameTexture, frameSampler, input.uv);
      }
    ` });
    const pipeline = device.createRenderPipeline({
      layout: 'auto',
      vertex: { module: shader, entryPoint: 'vs' },
      fragment: { module: shader, entryPoint: 'fs', targets: [{ format }] },
      primitive: { topology: 'triangle-list' }
    });
    const sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
    const state = { device, adapter, context, format, pipeline, sampler, texture: null, bindGroup: null, width: 0, height: 0, canvas };
    currentWebGPU = state;
    device.lost.then(info => {
      if (currentWebGPU !== state || disposed) return;
      console.warn('WebGPU device lost', info);
      currentWebGPU = null;
      const why = info?.message || info?.reason || 'WebGPU device lost';
      if (desiredMode === 'webgpu') {
        try { initWebGL2(); } catch (error) { restoreCanvas2D(`${why} · ${error.message}`); }
      } else {
        try { initWebGL2(); } catch (error) { restoreCanvas2D(`${why} · ${error.message}`); }
      }
    });
    backend = 'webgpu';
    details = `WebGPU GPU合成 · ${adapter.info?.description || adapter.info?.vendor || 'GPU adapter'}`;
    display.style.opacity = '0';
    display.style.visibility = 'visible';
    markDirty();
  }

  function resizeWebGPU(state, width, height) {
    if (state.texture && state.width === width && state.height === height) return;
    state.texture?.destroy?.();
    const max = Number(state.device.limits?.maxTextureDimension2D) || 8192;
    if (width > max || height > max) throw new Error(`キャンバス ${width}×${height} がWebGPU最大テクスチャ ${max}px を超えています`);
    state.texture = state.device.createTexture({
      size: { width, height, depthOrArrayLayers: 1 },
      format: 'rgba8unorm',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
    });
    state.bindGroup = state.device.createBindGroup({
      layout: state.pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: state.sampler },
        { binding: 1, resource: state.texture.createView() }
      ]
    });
    state.width = width; state.height = height;
    output.width = width; output.height = height;
  }

  function renderWebGPU() {
    const s = currentWebGPU;
    if (!s || !output) return;
    const { width, height } = sizeOfDisplay();
    resizeWebGPU(s, width, height);
    s.device.queue.copyExternalImageToTexture(
      { source: display },
      { texture: s.texture },
      { width, height, depthOrArrayLayers: 1 }
    );
    const encoder = s.device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [{
        view: s.context.getCurrentTexture().createView(),
        clearValue: { r: 0, g: 0, b: 0, a: 0 },
        loadOp: 'clear', storeOp: 'store'
      }]
    });
    pass.setPipeline(s.pipeline);
    pass.setBindGroup(0, s.bindGroup);
    pass.draw(6, 1, 0, 0);
    pass.end();
    s.device.queue.submit([encoder.finish()]);
  }

  function detectSupport() {
    let webgl2 = false;
    try { const c = document.createElement('canvas'); webgl2 = !!c.getContext('webgl2'); } catch (_) {}
    return {
      webgpu: !!navigator.gpu?.requestAdapter,
      webgl2,
      offscreenCanvas: typeof OffscreenCanvas !== 'undefined',
      imageBitmap: typeof createImageBitmap === 'function',
      worker: typeof Worker !== 'undefined',
      webCodecs: typeof VideoFrame !== 'undefined' && typeof VideoEncoder !== 'undefined',
      resizeObserver: typeof ResizeObserver !== 'undefined'
    };
  }

  function statusText() {
    const name = backend === 'webgpu' ? 'WebGPU' : backend === 'webgl2' ? 'WebGL2' : 'Canvas 2D';
    return `${name} · ${details}`;
  }

  function updateUI() {
    const status = $('pf89GpuStatus');
    const select = $('pf89GpuMode');
    const note = $('pf84GraphicsNote');
    if (select && select.value !== desiredMode) select.value = desiredMode;
    if (status) {
      status.textContent = statusText();
      status.dataset.backend = backend;
    }
    if (note) note.textContent = `表示合成：${backend === 'webgpu' ? 'WebGPU' : backend === 'webgl2' ? 'WebGL2' : 'Canvas 2D'} · ブラシ/レイヤー処理：Canvas 2D互換エンジン · Pointer Events / coalesced samples`;
    const support = $('pf89GpuSupport');
    if (support) {
      const s = detectSupport();
      support.textContent = `API: WebGPU ${s.webgpu ? '○' : '—'} / WebGL2 ${s.webgl2 ? '○' : '—'} / OffscreenCanvas ${s.offscreenCanvas ? '○' : '—'} / ImageBitmap ${s.imageBitmap ? '○' : '—'} / WebCodecs ${s.webCodecs ? '○' : '—'}`;
    }
  }

  function mountPanel() {
    const nav = $('pf84PanelNav');
    const rightbar = $('rightbar');
    const host = nav || rightbar;
    if (!host) return false;
    let panel = $('pf89GpuPanel');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'pf89GpuPanel';
      panel.className = 'pf89-gpu-panel';
      panel.setAttribute('aria-label', 'GPUレンダリング設定');
      panel.innerHTML = `
        <div class="pf89-gpu-head"><span><b>GPU RENDERER</b><small>表示エンジン / API診断</small></span><span class="pf89-gpu-chip">v89</span></div>
        <label class="pf89-gpu-row"><span>レンダリング方式</span>
          <select id="pf89GpuMode" aria-label="GPUレンダリング方式">
            <option value="auto">自動（WebGPU → WebGL2 → 2D）</option>
            <option value="webgpu">WebGPU優先</option>
            <option value="webgl2">WebGL2</option>
            <option value="canvas2d">Canvas 2D互換</option>
          </select>
        </label>
        <div id="pf89GpuStatus" class="pf89-gpu-status" role="status" aria-live="polite">GPUを初期化しています…</div>
        <div class="pf89-gpu-foot"><span id="pf89GpuSupport">対応APIを確認中…</span><button id="pf89GpuRecheck" type="button">再診断</button></div>
        <p class="pf89-gpu-note">GPUは完成フレームの合成・表示に使用します。筆圧、画材、レイヤー、履歴の内部処理は既存エンジンを維持します。</p>`;
    }
    if (panel.parentElement !== host) {
      if (nav) nav.append(panel);
      else host.insertBefore(panel, host.firstChild);
    }
    const select = $('pf89GpuMode');
    if (select && select.dataset.pfBound !== '1') {
      select.dataset.pfBound = '1';
      select.value = desiredMode;
      select.addEventListener('change', () => selectMode(select.value));
    }
    const recheck = $('pf89GpuRecheck');
    if (recheck && recheck.dataset.pfBound !== '1') {
      recheck.dataset.pfBound = '1';
      recheck.addEventListener('click', () => selectMode(desiredMode));
    }
    updateUI();
    return true;
  }

  async function selectMode(mode) {
    if (!VALID_MODES.has(mode)) mode = 'auto';
    desiredMode = mode;
    try { localStorage.setItem(PREF_KEY, mode); } catch (_) {}
    const generation = ++initGeneration;
    releaseCurrentBackend();
    if (renderQueued) cancelAnimationFrame(renderQueued);
    renderQueued = 0;
    dirty = true;
    if (mode === 'canvas2d') {
      restoreCanvas2D();
      desiredMode = mode;
      updateUI();
      return backend;
    }
    lastError = '';
    try {
      if (mode === 'auto' || mode === 'webgpu') {
        try {
          await initWebGPU(generation);
          if (generation !== initGeneration) return backend;
          display.style.opacity = '0';
          markDirty();
          updateUI();
          return backend;
        } catch (error) {
          lastError = error?.message || String(error);
          if (generation !== initGeneration) return backend;
          console.info('WebGPU unavailable; trying WebGL2:', error);
        }
      }
      if (mode === 'auto' || mode === 'webgpu' || mode === 'webgl2') {
        try {
          initWebGL2();
          if (generation !== initGeneration) return backend;
          markDirty();
          updateUI();
          return backend;
        } catch (error) {
          lastError = error?.message || String(error);
          if (generation !== initGeneration) return backend;
          console.info('WebGL2 unavailable; using Canvas 2D:', error);
        }
      }
      restoreCanvas2D(lastError || 'GPU APIを利用できません');
      desiredMode = mode;
      updateUI();
      return backend;
    } catch (error) {
      restoreCanvas2D(error?.message || String(error));
      desiredMode = mode;
      updateUI();
      return backend;
    }
  }

  function diagnostics() {
    return {
      version: '89.0.0', desiredMode, backend, details, fps,
      width: output?.width || display.width, height: output?.height || display.height,
      support: detectSupport(), lastError
    };
  }

  window.PF_GPU_RENDERER_V89 = Object.freeze({
    version: '89.0.0',
    select: selectMode,
    markDirty,
    diagnostics,
    get backend() { return backend; },
    get desiredMode() { return desiredMode; }
  });

  function boot() {
    if (disposed) return;
    mountPanel();
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(() => markDirty());
      resizeObserver.observe(stage);
      resizeObserver.observe(display);
    } else {
      window.addEventListener('resize', markDirty, { passive: true });
    }
    uiObserver = new MutationObserver(() => mountPanel());
    const rightbar = $('rightbar');
    // Observe only direct children: mountPanel updates descendant text and must not
    // recursively trigger itself through a subtree MutationObserver.
    if (rightbar) uiObserver.observe(rightbar, { childList: true });
    selectMode(desiredMode);
  }

  window.addEventListener('pf:app-ready', markDirty);
  window.addEventListener('pf:document-created', markDirty);
  window.addEventListener('pf:document-loaded', markDirty);
  window.addEventListener('pagehide', () => {
    disposed = true;
    if (renderQueued) cancelAnimationFrame(renderQueued);
    resizeObserver?.disconnect(); uiObserver?.disconnect();
    releaseCurrentBackend();
  }, { once: true });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
