/* PIXEL FORGE STUDIO v91 — stable, user-configurable presentation renderer.
 * The editable document, brushes, layers, history and export pipeline remain Canvas 2D
 * for full backward compatibility. This module only presents the already-composed frame.
 * Auto order: WebGPU -> WebGL2 -> Canvas 2D. The 2D display remains visible until a
 * GPU frame has actually rendered, and every GPU failure restores it immediately.
 */
(() => {
  'use strict';
  if (window.PF_RENDER_ENGINE_V91) return;

  const $ = id => document.getElementById(id);
  const display = $('display');
  const stage = $('stage');
  const overlay = $('overlay');
  if (!display || !stage || !overlay) return;

  const VALID_MODES = new Set(['auto', 'webgpu', 'webgl2', 'canvas2d']);
  const VALID_FPS = new Set([30, 45, 60]);
  const VALID_MEMORY = new Set([64, 96, 128, 192]);
  const APP_SETTINGS_KEY = 'pf-app-settings-v1';
  const config = {
    mode: 'auto', fps: 60, powerPreference: 'high-performance', maxBufferMB: 128
  };

  function readSettings() {
    try {
      const value = JSON.parse(localStorage.getItem(APP_SETTINGS_KEY) || '{}');
      if (value && typeof value === 'object') {
        if (VALID_MODES.has(value.renderEngine)) config.mode = value.renderEngine;
        if (VALID_FPS.has(Number(value.renderFps))) config.fps = Number(value.renderFps);
        if (value.renderPowerPreference === 'low-power' || value.renderPowerPreference === 'high-performance') config.powerPreference = value.renderPowerPreference;
        if (VALID_MEMORY.has(Number(value.renderMaxGpuMB))) config.maxBufferMB = Number(value.renderMaxGpuMB);
      }
    } catch (_) {}
  }
  readSettings();

  let output = null;
  let backend = 'canvas2d';
  let details = '互換表示で起動しています';
  let lastError = '';
  let generation = 0;
  let queuedFrame = 0;
  let dirty = false;
  let disposed = false;
  let resizeObserver = null;
  let lastPresentAt = 0;
  let fpsFrames = 0;
  let fpsStartedAt = performance.now();
  let fps = 0;
  let currentGL = null;
  let currentGPU = null;
  let supportCache = null;

  const labelFor = value => value === 'webgpu' ? 'WebGPU' : value === 'webgl2' ? 'WebGL2' : 'Canvas 2D';
  const getModeFromSettings = () => VALID_MODES.has(config.mode) ? config.mode : 'auto';

  function show2D() {
    display.style.opacity = '1';
    display.style.visibility = 'visible';
    if (output) output.style.opacity = '0';
  }

  function makeCanvas() {
    try { output?.remove(); } catch (_) {}
    const canvas = document.createElement('canvas');
    canvas.id = 'pfRenderOutputCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.pfRenderEngine = 'v91';
    Object.assign(canvas.style, {
      position: 'absolute', inset: '0', width: '100%', height: '100%',
      display: 'block', opacity: '0', pointerEvents: 'none', zIndex: '1',
      contain: 'strict', background: 'transparent'
    });
    stage.insertBefore(canvas, overlay);
    display.style.position = 'absolute';
    display.style.zIndex = '0';
    display.style.opacity = '1';
    display.style.visibility = 'visible';
    overlay.style.zIndex = '2';
    output = canvas;
    return canvas;
  }

  function releaseBackends() {
    const gpu = currentGPU;
    const glState = currentGL;
    currentGPU = null;
    currentGL = null;
    try { gpu?.texture?.destroy?.(); } catch (_) {}
    try { gpu?.device?.destroy?.(); } catch (_) {}
    try {
      if (glState) {
        const gl = glState.gl;
        gl.deleteTexture(glState.texture);
        gl.deleteBuffer(glState.buffer);
        gl.deleteVertexArray(glState.vao);
        gl.deleteProgram(glState.program);
      }
    } catch (_) {}
  }

  function restoreCanvas2D(reason = '') {
    try { output?.remove(); } catch (_) {}
    output = null;
    releaseBackends();
    show2D();
    backend = 'canvas2d';
    details = reason ? `互換表示へ復帰 · ${reason}` : 'Canvas 2D互換表示';
    dirty = false;
    lastPresentAt = 0;
    updateUI();
  }

  function getSize() {
    return {
      width: Math.max(1, Number(display.width) || Math.round(stage.clientWidth * (devicePixelRatio || 1)) || 1),
      height: Math.max(1, Number(display.height) || Math.round(stage.clientHeight * (devicePixelRatio || 1)) || 1)
    };
  }

  function checkBudget(width, height, maxTexture = Infinity) {
    if (width > maxTexture || height > maxTexture) {
      throw new Error(`表示サイズ ${width}×${height} がGPUの最大テクスチャ寸法を超えています`);
    }
    const bytes = width * height * 4;
    const budget = config.maxBufferMB * 1024 * 1024;
    if (!Number.isSafeInteger(bytes) || bytes > budget) {
      throw new Error(`GPU表示バッファ ${Math.ceil(bytes / 1048576)} MB が設定上限 ${config.maxBufferMB} MB を超えています`);
    }
  }

  function notePresented() {
    // Never hide the original 2D drawing surface until the GPU output has a real frame.
    display.style.opacity = '0';
    display.style.visibility = 'visible';
    if (output) output.style.opacity = '1';
    fpsFrames++;
    const now = performance.now();
    if (now - fpsStartedAt >= 1000) {
      fps = Math.round(fpsFrames * 1000 / (now - fpsStartedAt));
      fpsFrames = 0;
      fpsStartedAt = now;
      updateUI();
    }
    lastPresentAt = now;
  }

  function scheduleFrame() {
    if (disposed || queuedFrame || backend === 'canvas2d') return;
    queuedFrame = requestAnimationFrame(renderIfDirty);
  }

  function markDirty() {
    if (disposed || backend === 'canvas2d') return;
    dirty = true;
    scheduleFrame();
  }

  function renderIfDirty(timestamp) {
    queuedFrame = 0;
    if (disposed || !dirty || !output || backend === 'canvas2d') return;
    const now = Number.isFinite(timestamp) ? timestamp : performance.now();
    const interval = 1000 / Math.max(1, config.fps);
    if (lastPresentAt && now - lastPresentAt + .5 < interval) {
      scheduleFrame();
      return;
    }
    dirty = false;
    try {
      if (backend === 'webgl2') renderWebGL();
      else if (backend === 'webgpu') renderWebGPU();
      notePresented();
    } catch (error) {
      lastError = error?.message || String(error);
      console.error('PIXEL FORGE GPU presentation failed; restoring Canvas 2D', error);
      restoreCanvas2D(lastError);
    }
    if (dirty) scheduleFrame();
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('WebGL2シェーダーを確保できません');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader) || 'WebGL2 shader compile failed';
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
      powerPreference: config.powerPreference
    });
    if (!gl) throw new Error('WebGL2コンテキストを作成できません');

    const vs = compileShader(gl, gl.VERTEX_SHADER, `#version 300 es
      in vec2 aPosition; in vec2 aUv; out vec2 vUv;
      void main(){ gl_Position=vec4(aPosition,0.0,1.0); vUv=aUv; }
    `);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; uniform sampler2D uFrame; in vec2 vUv; out vec4 outColor;
      void main(){ outColor=texture(uFrame,vUv); }
    `);
    const program = gl.createProgram();
    if (!program) throw new Error('WebGL2プログラムを確保できません');
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'WebGL2 program link failed');

    const vertices = new Float32Array([
      -1,-1,0,0, 1,-1,1,0, -1,1,0,1,
      -1,1,0,1, 1,-1,1,0, 1,1,1,1
    ]);
    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    const texture = gl.createTexture();
    if (!vao || !buffer || !texture) throw new Error('WebGL2リソースを確保できません');
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aPosition');
    const uv = gl.getAttribLocation(program, 'aUv');
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(uv); gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 16, 8);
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
    currentGL = { gl, canvas, program, vao, buffer, texture, width: 0, height: 0, maxTexture };
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      if (currentGL?.canvas === canvas) restoreCanvas2D('WebGL2コンテキストが失われました');
    });
    backend = 'webgl2';
    details = `WebGL2 · GPU表示合成 · ${config.maxBufferMB} MB上限`;
    markDirty();
  }

  function renderWebGL() {
    const state = currentGL;
    if (!state || !output) throw new Error('WebGL2 renderer is not ready');
    const { width, height } = getSize();
    checkBudget(width, height, state.maxTexture || Infinity);
    const gl = state.gl;
    if (state.width !== width || state.height !== height) {
      gl.bindTexture(gl.TEXTURE_2D, state.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      state.width = width; state.height = height;
      output.width = width; output.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    // Reuse the allocated texture storage; texImage2D per frame caused avoidable GPU churn.
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, display);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(state.program);
    gl.bindVertexArray(state.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (gl.isContextLost()) throw new Error('WebGL2コンテキストが失われました');
  }

  async function initWebGPU(requestGeneration) {
    if (!navigator.gpu?.requestAdapter) throw new Error('このブラウザーではWebGPUが利用できません');
    const canvas = makeCanvas();
    const adapter = await navigator.gpu.requestAdapter({ powerPreference: config.powerPreference });
    if (requestGeneration !== generation) throw new Error('GPU設定が更新されました');
    if (!adapter) throw new Error('WebGPU adapterを取得できません');
    const device = await adapter.requestDevice();
    if (requestGeneration !== generation) { device.destroy?.(); throw new Error('GPU設定が更新されました'); }
    try {
      const context = canvas.getContext('webgpu');
      if (!context) throw new Error('WebGPU canvas contextを作成できません');
      const format = navigator.gpu.getPreferredCanvasFormat?.() || 'bgra8unorm';
      context.configure({ device, format, alphaMode: 'premultiplied' });
      const shader = device.createShaderModule({ code: `
        struct VertexOut { @builtin(position) position: vec4<f32>, @location(0) uv: vec2<f32> };
        @vertex fn vs(@builtin(vertex_index) index: u32) -> VertexOut {
          var positions = array<vec2<f32>,6>(vec2<f32>(-1.0,-1.0),vec2<f32>(1.0,-1.0),vec2<f32>(-1.0,1.0),vec2<f32>(-1.0,1.0),vec2<f32>(1.0,-1.0),vec2<f32>(1.0,1.0));
          var uvs = array<vec2<f32>,6>(vec2<f32>(0.0,1.0),vec2<f32>(1.0,1.0),vec2<f32>(0.0,0.0),vec2<f32>(0.0,0.0),vec2<f32>(1.0,1.0),vec2<f32>(1.0,0.0));
          var out: VertexOut; out.position=vec4<f32>(positions[index],0.0,1.0); out.uv=uvs[index]; return out;
        }
        @group(0) @binding(0) var frameSampler: sampler;
        @group(0) @binding(1) var frameTexture: texture_2d<f32>;
        @fragment fn fs(input: VertexOut) -> @location(0) vec4<f32> { return textureSample(frameTexture,frameSampler,input.uv); }
      ` });
      const pipeline = device.createRenderPipeline({
        layout: 'auto', vertex: { module: shader, entryPoint: 'vs' },
        fragment: { module: shader, entryPoint: 'fs', targets: [{ format }] },
        primitive: { topology: 'triangle-list' }
      });
      const sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
      const state = { device, adapter, context, format, pipeline, sampler, texture: null, bindGroup: null, width: 0, height: 0, canvas };
      currentGPU = state;
      device.lost.then(info => {
        if (currentGPU !== state || disposed) return;
        const reason = info?.message || info?.reason || 'WebGPU device lost';
        lastError = String(reason);
        // A lost device is isolated from the document data; re-present the 2D canvas through WebGL2.
        releaseBackends();
        try { initWebGL2(); }
        catch (error) { restoreCanvas2D(`${reason} · ${error?.message || error}`); }
        updateUI();
      });
      backend = 'webgpu';
      details = `WebGPU · ${adapter.info?.description || adapter.info?.vendor || 'GPU adapter'} · ${config.maxBufferMB} MB上限`;
      markDirty();
    } catch (error) {
      try { device.destroy?.(); } catch (_) {}
      throw error;
    }
  }

  function resizeWebGPU(state, width, height) {
    if (state.texture && state.width === width && state.height === height) return;
    const max = Number(state.device.limits?.maxTextureDimension2D) || 8192;
    checkBudget(width, height, max);
    state.texture?.destroy?.();
    state.texture = state.device.createTexture({
      size: { width, height, depthOrArrayLayers: 1 }, format: 'rgba8unorm',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
    });
    state.bindGroup = state.device.createBindGroup({
      layout: state.pipeline.getBindGroupLayout(0),
      entries: [ { binding: 0, resource: state.sampler }, { binding: 1, resource: state.texture.createView() } ]
    });
    state.width = width; state.height = height;
    output.width = width; output.height = height;
  }

  function renderWebGPU() {
    const state = currentGPU;
    if (!state || !output) throw new Error('WebGPU renderer is not ready');
    const { width, height } = getSize();
    resizeWebGPU(state, width, height);
    state.device.queue.copyExternalImageToTexture(
      // WebGPU texture coordinates use a top-left origin in this fullscreen pass.
      // Do not invert the source: doing so mirrors the document vertically.
      { source: display, flipY: false },
      { texture: state.texture },
      { width, height, depthOrArrayLayers: 1 }
    );
    const encoder = state.device.createCommandEncoder();
    const pass = encoder.beginRenderPass({ colorAttachments: [{
      view: state.context.getCurrentTexture().createView(),
      clearValue: { r: 0, g: 0, b: 0, a: 0 }, loadOp: 'clear', storeOp: 'store'
    }] });
    pass.setPipeline(state.pipeline);
    pass.setBindGroup(0, state.bindGroup);
    pass.draw(6, 1, 0, 0);
    pass.end();
    state.device.queue.submit([encoder.finish()]);
  }

  function detectSupport() {
    // Probe graphics support once. Repeatedly creating throwaway WebGL contexts
    // from the status/FPS refresh loop can exhaust the browser's context budget.
    if (supportCache) return supportCache;
    let webgl2 = false;
    try { webgl2 = !!document.createElement('canvas').getContext('webgl2'); } catch (_) {}
    supportCache = Object.freeze({
      webgpu: !!navigator.gpu?.requestAdapter,
      webgl2,
      offscreenCanvas: typeof OffscreenCanvas !== 'undefined',
      imageBitmap: typeof createImageBitmap === 'function',
      worker: typeof Worker !== 'undefined'
    });
    return supportCache;
  }

  function updateUI() {
    const status = $('pfRenderEngineStatus');
    const mode = $('settingRenderEngine');
    const fpsSelect = $('settingRenderFps');
    const powerSelect = $('settingRenderPowerPreference');
    const memorySelect = $('settingRenderMaxGpuMB');
    if (mode && mode.value !== config.mode) mode.value = config.mode;
    if (fpsSelect && Number(fpsSelect.value) !== config.fps) fpsSelect.value = String(config.fps);
    if (powerSelect && powerSelect.value !== config.powerPreference) powerSelect.value = config.powerPreference;
    if (memorySelect && Number(memorySelect.value) !== config.maxBufferMB) memorySelect.value = String(config.maxBufferMB);
    if (status) {
      const support = detectSupport();
      status.textContent = `${labelFor(backend)} · ${details} · ${fps || 0} FPS　|　WebGPU ${support.webgpu ? '利用可' : '非対応'} / WebGL2 ${support.webgl2 ? '利用可' : '非対応'}${lastError ? '　|　前回エラー: ' + String(lastError).slice(0, 110) : ''}`;
      status.dataset.backend = backend;
    }
  }

  async function selectMode(mode) {
    if (!VALID_MODES.has(mode)) mode = 'auto';
    config.mode = mode;
    const requestGeneration = ++generation;
    if (queuedFrame) cancelAnimationFrame(queuedFrame);
    queuedFrame = 0;
    dirty = false;
    show2D();
    try { output?.remove(); } catch (_) {}
    output = null;
    releaseBackends();
    lastError = '';
    lastPresentAt = 0;
    fps = 0;
    fpsFrames = 0;
    fpsStartedAt = performance.now();

    if (mode === 'canvas2d') {
      backend = 'canvas2d';
      details = '互換性・安定性を優先';
      updateUI();
      return backend;
    }

    let webgpuError = '';
    if (mode === 'auto' || mode === 'webgpu') {
      try {
        await initWebGPU(requestGeneration);
        if (requestGeneration !== generation) return backend;
        updateUI();
        markDirty();
        return backend;
      } catch (error) {
        if (requestGeneration !== generation) return backend;
        webgpuError = error?.message || String(error);
        lastError = webgpuError;
      }
    }

    if (mode === 'auto' || mode === 'webgpu' || mode === 'webgl2') {
      try {
        initWebGL2();
        if (requestGeneration !== generation) return backend;
        details += webgpuError ? ` · WebGPU不使用: ${webgpuError}` : '';
        updateUI();
        markDirty();
        return backend;
      } catch (error) {
        if (requestGeneration !== generation) return backend;
        lastError = [webgpuError, error?.message || String(error)].filter(Boolean).join(' / ');
      }
    }

    restoreCanvas2D(lastError || 'GPU APIを利用できません');
    updateUI();
    return backend;
  }

  function configure(options = {}) {
    if (!options || typeof options !== 'object') return diagnostics();
    if (VALID_FPS.has(Number(options.fps))) config.fps = Number(options.fps);
    if (options.powerPreference === 'low-power' || options.powerPreference === 'high-performance') config.powerPreference = options.powerPreference;
    if (VALID_MEMORY.has(Number(options.maxBufferMB))) config.maxBufferMB = Number(options.maxBufferMB);
    if (options.mode && VALID_MODES.has(options.mode)) config.mode = options.mode;
    updateUI();
    if (dirty) scheduleFrame();
    return diagnostics();
  }

  function diagnostics() {
    return {
      version: '91.0.0', requestedMode: config.mode, backend, details, fps,
      width: output?.width || display.width, height: output?.height || display.height,
      config: { ...config }, support: detectSupport(), lastError
    };
  }

  function refreshSettingsStatus() { updateUI(); markDirty(); }

  window.PF_RENDER_ENGINE_V91 = Object.freeze({
    version: '91.0.0',
    select: selectMode,
    configure,
    markDirty,
    diagnostics,
    refresh: () => selectMode(config.mode),
    get backend() { return backend; },
    get requestedMode() { return config.mode; }
  });

  window.addEventListener('pf:app-settings-saved', event => {
    const settings = event.detail?.settings || {};
    const previous = { mode: config.mode, powerPreference: config.powerPreference, maxBufferMB: config.maxBufferMB };
    configure({
      fps: settings.renderFps,
      powerPreference: settings.renderPowerPreference,
      maxBufferMB: settings.renderMaxGpuMB
    });
    const nextMode = VALID_MODES.has(settings.renderEngine) ? settings.renderEngine : previous.mode;
    const needsRestart = nextMode !== previous.mode || config.powerPreference !== previous.powerPreference || config.maxBufferMB !== previous.maxBufferMB;
    if (needsRestart) selectMode(nextMode);
    else { updateUI(); markDirty(); }
  });
  window.addEventListener('pf:document-created', markDirty);
  window.addEventListener('pf:document-loaded', markDirty);
  window.addEventListener('pf:app-ready', markDirty);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { lastPresentAt = 0; markDirty(); }
  });
  window.addEventListener('resize', markDirty, { passive: true });
  window.addEventListener('pageshow', () => { if (!disposed) { lastPresentAt = 0; markDirty(); } });
  window.addEventListener('pagehide', event => {
    // Keep the GPU context alive when the page is entering the back-forward cache.
    if (event.persisted) return;
    disposed = true;
    if (queuedFrame) cancelAnimationFrame(queuedFrame);
    resizeObserver?.disconnect();
    releaseBackends();
  });

  function boot() {
    if (disposed) return;
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(markDirty);
      resizeObserver.observe(stage);
      resizeObserver.observe(display);
    }
    configure({ fps: config.fps, powerPreference: config.powerPreference, maxBufferMB: config.maxBufferMB });
    selectMode(getModeFromSettings());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
