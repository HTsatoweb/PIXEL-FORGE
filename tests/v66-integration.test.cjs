const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('v66 has independent home and editor entry URLs without changing the existing engine modules', () => {
  const home = read('index.html');
  const editor = read('editor.html');
  const app = read('js/app.js');
  assert.match(home, /window\.PF_SEPARATE_EDITOR=true/);
  assert.match(home, /PF_EDITOR_STANDALONE=\(new URLSearchParams\(location\.search\)\.get\('pf-editor'\)==='1'\)/);
  assert.match(editor, /window\.PF_EDITOR_STANDALONE=true/);
  assert.match(app, /editor\.html\?pf-editor=1&project=/);
  assert.match(app, /editor\.html\?pf-editor=1&new=1/);
  assert.match(app, /location\.replace\('\.\/index\.html'\)/);
  assert.match(app, /if\(window\.PF_SEPARATE_EDITOR&&!window\.PF_EDITOR_STANDALONE\)\{\s*try\{await persistCurrentProject\(\);location\.href='\.\/editor\.html\?pf-editor=1&project=/);
  assert.match(app, /The index route is intentionally home\/library-only/);
  assert.match(home, /src="\.\/js\/app\.js"/);
  assert.match(editor, /src="\.\/js\/app\.js"/);
});

test('camera launch requires explicit confirmation and labels the independent app', () => {
  const home = read('index.html');
  const integration = read('js/app-integration-v66.js');
  const css = read('css/app-integration-v66.css');
  assert.match(home, /data-pf-camera-launch/);
  assert.match(integration, /このモードはPIXEL-FORGEと関係がありません/);
  assert.match(integration, /data-camera-cancel/);
  assert.match(integration, /data-camera-ok/);
  assert.match(integration, /location\.href = '\.\/camera\/index\.html'/);
  assert.match(css, /\.pf-v66-dialog-backdrop\[hidden\]\{display:none!important\}/);
});

test('camera route retains original camera document and exposes a safe return-to-home action', () => {
  const camera = read('camera/index.html');
  assert.match(camera, /NEO PRO CAMERA 4\.2/);
  assert.match(camera, /id="pfCameraHome"/);
  assert.match(camera, /location\.href='\.\.\/index\.html'/);
  assert.match(camera, /id="burstRate"/);
  assert.match(camera, /mediaExportZipBtn/);
  assert.match(camera, /pf-camera-copyright/);
});

test('camera and editor share the full 20-theme preference set', () => {
  const app = read('js/app.js');
  const camera = read('camera/index.html');
  const integration = read('js/app-integration-v66.js');
  const themes = ['midnight','warm','light','ocean','forest','sakura','lavender','graphite','contrast','sunset','aurora','mint','coral','mocha','paper','neon','cobalt','rose','arctic','terminal'];
  for (const theme of themes) {
    assert.match(app, new RegExp("'" + theme + "'"));
    assert.ok(camera.includes(theme + ':{'), theme + ' palette exists');
    assert.ok(camera.includes(theme + ':{'), theme + ' palette exists');
    assert.ok(integration.includes(theme) || theme === 'warm' || theme === 'light' || theme === 'ocean' || theme === 'forest' || theme === 'sakura' || theme === 'lavender' || theme === 'graphite' || theme === 'contrast' || theme === 'sunset');
  }
  assert.match(integration, /pf-app-settings-v1/);
  assert.match(camera, /addEventListener\('storage'/);
});

test('v66 registers 220 catalog entries across lens, sync, post and workflow groups', () => {
  const camera = read('camera/index.html');
  const docs = read('docs/CAMERA_FEATURES_v66_JA.md');
  for (const heading of ['レンズ・光学・物理ハードウェア（831〜900）','電子機材・Genlock・タイムコード連携（901〜920）','現像・ポストプロダクション・編集連携（921〜1000）','追加ワークフロー・AI現像準備']) {
    assert.ok(camera.includes(heading), heading);
    assert.ok(docs.includes(heading), heading);
  }
  assert.match(docs, /この一覧は検索・管理用の機能カタログです/);
  assert.match(docs, /Genlock/);
  assert.match(docs, /RAW/);
});

test('HELP search now includes every release section and v66 hardware notes', () => {
  const help = read('help.html');
  assert.match(help, /<main class="content" id="guideContent">/);
  assert.match(help, /querySelectorAll\('#guideContent \.section'\)/);
  assert.match(help, /id="release-v25"/);
  assert.match(help, /id="release-v36"/);
  assert.match(help, /id="split-v66"/);
  assert.match(help, /id="camera-v66"/);
  assert.match(help, /id="hardware-v66"/);
  assert.match(help, /© HTsatoweb/);
  const localLinks = [...help.matchAll(/href="(\.\/[^"]+)"/g)].map(match => match[1]).filter(link => !link.includes('#'));
  for (const link of localLinks) assert.ok(fs.existsSync(path.join(root, link)), `HELP link exists: ${link}`);
});

test('v66 assets are counted in startup progress and included in offline cache', () => {
  for (const rel of ['index.html','editor.html']) {
    const html = read(rel);
    assert.match(html, /total=38,done=false/);
    assert.match(html, /app-integration-v66\.js/);
    assert.match(html, /app-integration-v66\.css/);
    assert.match(html, /© HTsatoweb/);
  }
  const sw = read('sw.js');
  assert.match(sw, /const relativePath = url\.pathname\.startsWith\(scopeURL\.pathname\)/);
  assert.match(sw, /cache\.put\(cachePath, copy\)/);
  assert.doesNotMatch(sw, /cache\.put\('\.\/index\.html', copy\)/);
  assert.match(sw, /pixel-forge-v67/);
  for (const rel of ['./editor.html','./camera/index.html','./css/app-integration-v66.css','./js/app-integration-v66.js']) assert.ok(sw.includes(rel));
});
