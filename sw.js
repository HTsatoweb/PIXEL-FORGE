/* PIXEL FORGE STUDIO v65.0 — BigInt world coordinates, brush library and responsive workspace. */
const CACHE_NAME = 'pixel-forge-v65';
const CORE_FILES = [
  "./",
  "./index.html",
  "./help.html",
  "./manifest.webmanifest",
  "./css/home-ui-v21.css",
  "./css/mobile-experience-v29.css",
  "./css/mobile-experience-v30.css",
  "./css/mobile-experience-v31.css",
  "./css/mobile-experience-v32.css",
  "./css/mobile-fix-v19.css",
  "./css/motion-engine-v26.css",
  "./css/style.css",
  "./css/v34-fine-settings.css",
  "./css/precision-motion-v35.css",
  "./css/studio-expansion-v36.css",
  "./css/mode-workspaces-v37.css",
  "./css/mode-engines-v38.css",
  "./css/mobile-studio-v39.css",
  "./css/workbench-personalizer-v40.css",
  "./css/ui-layout-studio-v41.css",
  "./css/ui-compact-v43.css",
  "./css/window-manager-v44.css",
  "./css/window-manager-v45.css",
  "./css/forge-enhancement-suite-v48.css",
  "./css/adaptive-experience-v50.css",
  "./css/adaptive-experience-v51.css",
  "./css/adaptive-experience-v52.css",
  "./css/adaptive-experience-v53.css",
  "./css/mobile-workflow-v54.css",
  "./css/forge-upgrade-v55.css",
  "./css/forge-upgrade-v56.css",
  "./css/reference-ui-repair-v57.css",
  "./css/reference-ui-repair-v59.css",
  "./css/studio-v60.css",
  "./css/studio-v61.css",
  "./css/studio-v62.css",
  "./css/studio-v63.css",
  "./css/studio-v64.css",
  "./css/panel-accordion-v65.css",
  "./js/startup-performance-v45.js",
  "./js/window-manager-v45.js",
  "./js/forge-enhancement-suite-v48.js",
  "./js/app.js",
  "./js/studio-v61.js",
  "./js/studio-v62.js",
  "./js/studio-v63.js",
  "./js/studio-v64.js",
  "./js/panel-accordion-v65.js",
  "./js/compatibility.js",
  "./js/home-ui-v21.js",
  "./js/material-preview.js",
  "./js/mobile-experience-v29.js",
  "./js/mobile-experience-v30.js",
  "./js/mobile-experience-v31.js",
  "./js/mobile-experience-v32.js",
  "./js/motion-engine-v26.js",
  "./js/precision-motion-v35.js",
  "./js/studio-expansion-v36.js",
  "./js/mode-workspaces-v37.js",
  "./js/mode-engines-v38.js",
  "./js/mobile-studio-v39.js",
  "./js/workbench-personalizer-v40.js",
  "./js/ui-layout-studio-v43.js",
  "./js/psd-compat.js",
  "./js/ui-enhance.js",
  "./js/adaptive-experience-v50.js",
  "./js/adaptive-experience-v51.js",
  "./js/adaptive-experience-v53.js",
  "./js/mobile-workflow-v54.js",
  "./js/forge-upgrade-v55.js",
  "./js/forge-upgrade-v56.js",
  "./js/reference-ui-repair-v57.js",
  "./js/reference-ui-repair-v58.js",
  "./js/reference-ui-repair-v59.js",
  "./js/studio-v60.js",
  "./js/water-worker-v8.js",
  "./assets/images/apple-touch-icon.png",
  "./assets/images/icon-192.png",
  "./assets/images/icon-512.png",
  "./assets/images/icon.svg"
];
const OPTIONAL_FILES = [
  "./docs/CHANGELOG_v51_JA.md",
  "./docs/CHANGELOG_v52_JA.md",
  "./docs/CHANGELOG_v53_JA.md",
  "./docs/CHANGELOG_v54_JA.md",
  "./docs/CHANGELOG_v55_JA.md",
  "./docs/CHANGELOG_v56_JA.md",
  "./docs/CHANGELOG_v57_JA.md",
  "./docs/CHANGELOG_v58_JA.md",
  "./docs/CHANGELOG_v59_JA.md",
  "./docs/CHANGELOG_v60_JA.md",
  "./docs/CHANGELOG_v61_JA.md",
  "./docs/CHANGELOG_v62_JA.md",
  "./docs/CHANGELOG_v63_JA.md",
  "./docs/FILE_MANIFEST_v64.json",
  "./docs/UI_MODES_v64_JA.md",
  "./docs/IMPLEMENTATION_SCOPE_v64_JA.md",
  "./docs/TEST_RESULTS_v64_JA.md",
  "./docs/CHANGELOG_v64_JA.md",
  "./docs/CHANGELOG_v65_JA.md",
  "./docs/IMPLEMENTATION_SCOPE_v65_JA.md",
  "./docs/TEST_RESULTS_v65_JA.md",
  "./docs/FILE_MANIFEST_v65.json",
  "./docs/TEST_RESULTS_v63_JA.md",
  "./docs/IMPLEMENTATION_SCOPE_v63_JA.md",
  "./docs/FEATURE_SUPPORT_MATRIX_v63_JA.md",
  "./docs/FILE_MANIFEST_v63.json",
  "./docs/TEST_RESULTS_v62_JA.md",
  "./docs/IMPLEMENTATION_SCOPE_v62_JA.md",
  "./docs/FEATURE_CATALOG_v62_JA.md",
  "./docs/FILE_MANIFEST_v62.json",
  "./docs/TEST_RESULTS_v61_JA.md",
  "./docs/IMPLEMENTATION_SCOPE_v61_JA.md",
  "./docs/FEATURE_REGISTRY_v61_JA.md",
  "./docs/ENHANCEMENT_IDEAS_600_JA.md",
  "./docs/FEATURES_JA.md",
  "./docs/FEATURE_REGISTRY_v60_JA.md",
  "./docs/FILE_MANIFEST_v39.json",
  "./docs/FILE_MANIFEST_v46.json",
  "./docs/FILE_MANIFEST_v47.json",
  "./docs/FILE_MANIFEST_v48.json",
  "./docs/FILE_MANIFEST_v49.json",
  "./docs/FILE_MANIFEST_v50.json",
  "./docs/FILE_MANIFEST_v51.json",
  "./docs/FILE_MANIFEST_v54.json",
  "./docs/FILE_MANIFEST_v55.json",
  "./docs/FILE_MANIFEST_v56.json",
  "./docs/FILE_MANIFEST_v57.json",
  "./docs/FILE_MANIFEST_v58.json",
  "./docs/FILE_MANIFEST_v59.json",
  "./docs/FILE_MANIFEST_v60.json",
  "./docs/FILE_MANIFEST_v61.json",
  "./docs/IMPLEMENTATION_SCOPE_v55_JA.md",
  "./docs/IMPLEMENTATION_SCOPE_v56_JA.md",
  "./docs/IMPLEMENTATION_SCOPE_v57_JA.md",
  "./docs/IMPLEMENTATION_SCOPE_v58_JA.md",
  "./docs/IMPLEMENTATION_SCOPE_v59_JA.md",
  "./docs/IMPLEMENTATION_SCOPE_v60_JA.md",
  "./docs/MOBILE_REPAIR_CHECKLIST_100_JA.md",
  "./docs/README_JA.md",
  "./docs/START_HERE_JA.md",
  "./docs/TEST_RESULTS_v51_JA.md",
  "./docs/TEST_RESULTS_v52_JA.md",
  "./docs/TEST_RESULTS_v53_JA.md",
  "./docs/TEST_RESULTS_v54_JA.md",
  "./docs/TEST_RESULTS_v55_JA.md",
  "./docs/TEST_RESULTS_v56_JA.md",
  "./docs/TEST_RESULTS_v57_JA.md",
  "./docs/TEST_RESULTS_v58_JA.md",
  "./docs/TEST_RESULTS_v59_JA.md",
  "./docs/TEST_RESULTS_v60_JA.md",
  "./docs/UI_REVIEW_v53_JA.md",
  "./docs/UI_REVIEW_v54_JA.md",
  "./docs/WINDOW_RECOVERY_CHECKLIST_220_JA.md"
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const coreResults = await Promise.allSettled(CORE_FILES.map(async path => {
      const response = await fetch(new Request(new URL(path, self.registration.scope), {cache:'reload'}));
      if (!response.ok) throw new Error(path + ' returned HTTP ' + response.status);
      await cache.put(path, response);
    }));
    const failedCore = coreResults.map((result, index) => result.status === 'rejected' ? CORE_FILES[index] : null).filter(Boolean);
    if (failedCore.length) throw new Error('Required app-shell files could not be cached: ' + failedCore.join(', '));
    await Promise.allSettled(OPTIONAL_FILES.map(async path => {
      try {
        const response = await fetch(new Request(new URL(path, self.registration.scope), {cache:'reload'}));
        if (response.ok) await cache.put(path, response);
      } catch (error) { console.info('Optional offline asset skipped:', path, error); }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => (key.startsWith('pixelforge-web-') || key.startsWith('pixel-forge-v')) && key !== CACHE_NAME).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  let url; try { url = new URL(request.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response && response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy)).catch(()=>{}); }
      return response;
    }).catch(async () => (await caches.match(request)) || (await caches.match('./index.html')) || Response.error()));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(()=>{}); }
    return response;
  })));
});
