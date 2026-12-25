/* PIXEL FORGE STUDIO v92 — consolidated offline app shell with GPU presentation module. */
const CACHE_NAME = 'pixel-forge-v92.0.0';
const CORE_FILES = [
  "./",
  "./index.html",
  "./editor.html",
  "./help.html",
  "./credits.html",
  "./manifest.webmanifest",
  "./data/camera/index.html",
  "./data/css/studio.bundle.css",
  "./data/css/camera.bundle.css",
  "./data/js/studio-home.bundle.js",
  "./data/js/studio-editor.bundle.js",
  "./data/js/render-engine-v91.js",
  "./data/js/camera-prelude.bundle.js",
  "./data/js/camera-extensions.bundle.js",
  "./data/js/help-support.bundle.js",
  "./data/js/water-worker-v8.js",
  "./data/assets/images/apple-touch-icon.png",
  "./data/assets/images/icon-192.png",
  "./data/assets/images/icon-512.png",
  "./data/assets/images/icon.svg"
];
const OPTIONAL_FILES = [
  "./data/docs/README_JA.md",
  "./data/docs/PROJECT_DOCUMENTATION_v92.md",
  "./data/docs/PROJECT_DOCUMENTATION_v88.md",
  "./data/docs/FILE_MANIFEST_v92.json"
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const results = await Promise.allSettled(CORE_FILES.map(async path => {
      const response = await fetch(new Request(new URL(path, self.registration.scope), {cache:'reload'}));
      if (!response.ok) throw new Error(path + ' returned HTTP ' + response.status);
      await cache.put(path, response);
    }));
    const failed = results.map((r,i) => r.status === 'rejected' ? CORE_FILES[i] : null).filter(Boolean);
    if (failed.length) throw new Error('Required app-shell files could not be cached: ' + failed.join(', '));
    await Promise.allSettled(OPTIONAL_FILES.map(async path => {
      try { const response = await fetch(new Request(new URL(path, self.registration.scope), {cache:'reload'})); if (response.ok) await cache.put(path,response); }
      catch (error) { console.info('Optional offline asset skipped:',path,error); }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith('pixelforge-web-') || key.startsWith('pixel-forge-v')) && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request; if (request.method !== 'GET') return;
  let url; try { url = new URL(request.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    const scopeURL = new URL(self.registration.scope);
    const relativePath = url.pathname.startsWith(scopeURL.pathname) ? './' + url.pathname.slice(scopeURL.pathname.length) : './index.html';
    const cachePath = relativePath === './' ? './index.html' : relativePath;
    event.respondWith(fetch(request).then(response => { if (response && response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(cachePath, copy)).catch(()=>{}); } return response; }).catch(async () => (await caches.match(request)) || (await caches.match(cachePath)) || (await caches.match('./index.html')) || Response.error()));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => { if (response && response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request,response.clone())).catch(()=>{}); return response; })));
});

/* v92 full workspace and theme refinements; renderer module remains v91: ./data/js/render-engine-v91.js
 * Historical consolidated module source map (not cache URLs):
 * ./data/docs/CHANGELOG_v78_JA.md
 * ./data/docs/CHANGELOG_v79_JA.md
 * ./data/docs/CHANGELOG_v80_JA.md
 * ./data/docs/CHANGELOG_v81_JA.md
 * ./data/docs/CHANGELOG_v82_JA.md
 * ./data/docs/CHANGELOG_v83_JA.md
 * ./data/docs/CHANGELOG_v84_JA.md
 * ./data/docs/CHANGELOG_v85_JA.md
 * ./data/docs/CHANGELOG_v86_JA.md
 * ./data/docs/CHANGELOG_v87_JA.md
 * ./data/docs/ENHANCEMENT_IDEAS_600_JA.md
 * ./data/docs/FEATURES_JA.md
 * ./data/docs/IMPLEMENTATION_SCOPE_v78_JA.md
 * ./data/docs/IMPLEMENTATION_SCOPE_v79_JA.md
 * ./data/docs/IMPLEMENTATION_SCOPE_v80_JA.md
 * ./data/docs/IMPLEMENTATION_SCOPE_v81_JA.md
 * ./data/docs/IMPLEMENTATION_SCOPE_v82_JA.md
 * ./data/docs/IMPLEMENTATION_SCOPE_v83_JA.md
 * ./data/docs/IMPLEMENTATION_SCOPE_v84_JA.md
 * ./data/docs/IMPLEMENTATION_SCOPE_v85_JA.md
 * ./data/docs/IMPLEMENTATION_SCOPE_v86_JA.md
 * ./data/docs/IMPLEMENTATION_SCOPE_v87_JA.md
 * ./data/docs/MOBILE_REPAIR_CHECKLIST_100_JA.md
 * ./data/docs/README_JA.md
 * ./data/docs/SOURCE_STRUCTURE_v84_JA.md
 * ./data/docs/SOURCE_STRUCTURE_v85_JA.md
 * ./data/docs/START_HERE_JA.md
 * ./data/docs/TEST_RESULTS_v78_JA.md
 * ./data/docs/TEST_RESULTS_v79_JA.md
 * ./data/docs/TEST_RESULTS_v80_JA.md
 * ./data/docs/TEST_RESULTS_v81_JA.md
 * ./data/docs/TEST_RESULTS_v82_JA.md
 * ./data/docs/TEST_RESULTS_v83_JA.md
 * ./data/docs/TEST_RESULTS_v84_JA.md
 * ./data/docs/TEST_RESULTS_v85_JA.md
 * ./data/docs/TEST_RESULTS_v86_JA.md
 * ./data/docs/TEST_RESULTS_v87_JA.md
 * ./data/docs/WINDOW_RECOVERY_CHECKLIST_220_JA.md
 * ./data/docs/FILE_MANIFEST_v78.json
 * ./data/docs/FILE_MANIFEST_v79.json
 * ./data/docs/FILE_MANIFEST_v80.json
 * ./data/docs/FILE_MANIFEST_v81.json
 * ./data/docs/FILE_MANIFEST_v82.json
 * ./data/docs/FILE_MANIFEST_v83.json
 * ./data/docs/FILE_MANIFEST_v84.json
 * ./data/docs/FILE_MANIFEST_v85.json
 * ./data/docs/FILE_MANIFEST_v86.json
 * ./data/docs/FILE_MANIFEST_v87.json


 * ./data/js/adaptive-experience-v50.js
 * ./data/js/adaptive-experience-v51.js
 * ./data/js/adaptive-experience-v53.js
 * ./data/js/app-integration-v66.js
 * ./data/js/app.js
 * ./data/js/artist-quest-v80.js
 * ./data/js/camera-media-store-v76.js
 * ./data/js/camera-recipes-v73.js
 * ./data/js/camera-recovery-v76.js
 * ./data/js/camera-reliability-v79.js
 * ./data/js/camera-settings-shortcut-v80.js
 * ./data/js/camera-workflows-v72.js
 * ./data/js/compatibility.js
 * ./data/js/editor-enhancements-v72.js
 * ./data/js/editor-recipes-v73.js
 * ./data/js/forge-enhancement-suite-v48.js
 * ./data/js/forge-upgrade-v55.js
 * ./data/js/forge-upgrade-v56.js
 * ./data/js/global-settings-v72.js
 * ./data/js/home-camera-recent-v81.js
 * ./data/js/home-ui-v21.js
 * ./data/js/interop-precision-v72.js
 * ./data/js/material-preview.js
 * ./data/js/mobile-experience-v29.js
 * ./data/js/mobile-experience-v30.js
 * ./data/js/mobile-experience-v31.js
 * ./data/js/mobile-experience-v32.js
 * ./data/js/mobile-studio-v39.js
 * ./data/js/mobile-workflow-v54.js
 * ./data/js/mode-engines-v38.js
 * ./data/js/mode-palette-v83.js
 * ./data/js/mode-workspaces-v37.js
 * ./data/js/modern-workflow-v72.js
 * ./data/js/motion-engine-v26.js
 * ./data/js/panel-accordion-v65.js
 * ./data/js/precision-motion-v35.js
 * ./data/js/psd-compat.js
 * ./data/js/reference-ui-repair-v57.js
 * ./data/js/reference-ui-repair-v58.js
 * ./data/js/reference-ui-repair-v59.js
 * ./data/js/reliability-v85.js
 * ./data/js/startup-performance-v45.js
 * ./data/js/studio-expansion-v36.js
 * ./data/js/studio-v60.js
 * ./data/js/studio-v61.js
 * ./data/js/studio-v62.js
 * ./data/js/studio-v63.js
 * ./data/js/studio-v64.js
 * ./data/js/ui-enhance.js
 * ./data/js/ui-layout-studio-v43.js
 * ./data/js/ui-reform-v84.js
 * ./data/js/window-manager-v45.js
 * ./data/js/workbench-personalizer-v40.js
 * ./data/css/adaptive-experience-v50.css
 * ./data/css/adaptive-experience-v51.css
 * ./data/css/adaptive-experience-v52.css
 * ./data/css/adaptive-experience-v53.css
 * ./data/css/app-integration-v66.css
 * ./data/css/artist-paint-v78.css
 * ./data/css/experience-v73.css
 * ./data/css/experience-v74.css
 * ./data/css/experience-v75.css
 * ./data/css/experience-v76.css
 * ./data/css/experience-v77.css
 * ./data/css/experience-v79.css
 * ./data/css/experience-v80.css
 * ./data/css/experience-v82.css
 * ./data/css/experience-v85.css
 * ./data/css/experience-v86.css
 * ./data/css/experience-v87.css
 * ./data/css/forge-enhancement-suite-v48.css
 * ./data/css/forge-upgrade-v55.css
 * ./data/css/forge-upgrade-v56.css
 * ./data/css/global-settings-v72.css
 * ./data/css/home-ui-v21.css
 * ./data/css/mobile-experience-v29.css
 * ./data/css/mobile-experience-v30.css
 * ./data/css/mobile-experience-v31.css
 * ./data/css/mobile-experience-v32.css
 * ./data/css/mobile-fix-v19.css
 * ./data/css/mobile-studio-v39.css
 * ./data/css/mobile-workflow-v54.css
 * ./data/css/mode-engines-v38.css
 * ./data/css/mode-palette-v83.css
 * ./data/css/mode-workspaces-v37.css
 * ./data/css/modern-workflow-v68.css
 * ./data/css/motion-engine-v26.css
 * ./data/css/panel-accordion-v65.css
 * ./data/css/precision-camera-ui-v72.css
 * ./data/css/precision-motion-v35.css
 * ./data/css/reference-ui-repair-v57.css
 * ./data/css/reference-ui-repair-v59.css
 * ./data/css/studio-expansion-v36.css
 * ./data/css/studio-v60.css
 * ./data/css/studio-v61.css
 * ./data/css/studio-v62.css
 * ./data/css/studio-v63.css
 * ./data/css/studio-v64.css
 * ./data/css/style.css
 * ./data/css/ui-compact-v43.css
 * ./data/css/ui-layout-studio-v41.css
 * ./data/css/ui-polish-v72.css
 * ./data/css/ui-reform-v84.css
 * ./data/css/v34-fine-settings.css
 * ./data/css/window-manager-v44.css
 * ./data/css/window-manager-v45.css
 * ./data/css/workbench-personalizer-v40.css
 */
