const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./bundle-test-compat.cjs');
const root = path.resolve(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const pages = ['index.html', 'editor.html', 'help.html', 'data/camera/index.html'];

function localRefs(html) {
  const out = [];
  for (const m of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
    const ref = m[1].trim();
    if (!ref || ref.startsWith('#') || /^(?:https?:|data:|blob:|mailto:|javascript:|tel:)/i.test(ref)) continue;
    out.push(ref);
  }
  return out;
}
function resolvePageRef(page, ref) {
  const u = new URL(ref, `http://pixelforge.local/${page}`);
  return path.join(root, decodeURIComponent(u.pathname.replace(/^\//, '')));
}

test('v75 media-device policy allows same-origin camera and microphone', () => {
  const server = read('server.py');
  assert.match(server, /camera=\(self\), microphone=\(self\)/);
  assert.doesNotMatch(server, /camera=\(\), microphone=\(\)/);
  for (const page of ['index.html', 'editor.html', 'help.html']) {
    const html = read(page);
    assert.match(html, /camera=\(self\), microphone=\(self\)/, `${page} meta policy`);
  }
});

test('v75 app resources are consolidated under data without duplicate root folders', () => {
  for (const dir of ['assets','camera','css','docs','js','tests']) assert.ok(fs.existsSync(path.join(root,'data',dir)), `data/${dir}`);
  for (const dir of ['assets','camera','css','docs','js','tests']) assert.ok(!fs.existsSync(path.join(root,dir)), `root-level ${dir} should stay consolidated`);
  const top = fs.readdirSync(root).filter(name => fs.statSync(path.join(root,name)).isDirectory());
  assert.deepEqual(top, ['data']);
});

test('all four entry HTML files resolve every local href and src after folder migration', () => {
  for (const page of pages) {
    const html = read(page);
    for (const ref of localRefs(html)) {
      const target = resolvePageRef(page, ref);
      assert.ok(fs.existsSync(target), `${page}: ${ref} -> ${path.relative(root,target)}`);
    }
  }
});

test('all four entry pages have unique IDs', () => {
  for (const page of pages) {
    const htmlOnly = read(page).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'');
    const ids = [...htmlOnly.matchAll(/\bid=["']([^"']+)["']/gi)].map(m=>m[1]);
    const dupes = ids.filter((id,i)=>ids.indexOf(id)!==i);
    assert.deepEqual([...new Set(dupes)], [], `${page} duplicate ids`);
  }
});

test('v76 service worker precaches current migrated resources', () => {
  const sw = read('sw.js');
  assert.match(sw, /CACHE_NAME = 'pixel-forge-v92\.0\.0'/);
  for (const name of ['CORE_FILES','OPTIONAL_FILES']) {
    const body = sw.match(new RegExp(`const ${name} = \\[(.*?)\\];`, 's'))?.[1];
    assert.ok(body, `${name} defined`);
    for (const m of body.matchAll(/["']([^"']+)["']/g)) {
      const ref = m[1];
      if (!ref.startsWith('./')) continue;
      assert.ok(fs.existsSync(path.join(root,ref.slice(2))), `${name}: missing ${ref}`);
    }
  }
  assert.match(sw, /\.\/data\/camera\/index\.html/);
  assert.match(sw, /\.\/data\/js\/water-worker-v8\.js/);
});

test('PWA manifest icons resolve from the data folder', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.name, 'PIXEL FORGE STUDIO v92.0');
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(root,icon.src)), icon.src);
});

test('camera uses the full viewport instead of retaining the empty 390px grid track', () => {
  const css = read('data/css/experience-v74.css');
  assert.match(css, /body\.pf-v74-camera-shell>main\.app\s*\{[^}]*display:block!important/s);
  assert.match(css, /body\.pf-v74-camera-shell>main\.app>\.maincol/);
  assert.match(read('data/js/interop-precision-v72.js'), /pf-v74-camera-shell/);
});

test('camera tune popover follows the actual quick-control row dimensions', () => {
  const js = read('data/js/interop-precision-v72.js');
  const css = read('data/css/experience-v74.css');
  assert.match(js, /new ResizeObserver\(updateTuneAnchor\)/);
  assert.match(js, /visualViewport\?\.addEventListener\('resize', updateTuneAnchor/);
  assert.match(css, /bottom:var\(--pf-v74-tune-popover-bottom/);
});

test('camera range changes do not persist on every pointer movement', () => {
  const js = read('data/js/modern-workflow-v72.js');
  assert.match(js, /cameraSetControl\(id,value,\{commit=true,dispatchInput=true\}=\{\}\)/);
  assert.match(js, /cameraSetControl\(sourceId,mirror\.value,\{commit:false\}\)/);
  assert.match(js, /cameraSetControl\(sourceId,mirror\.value,\{commit:true,dispatchInput:false\}\)/);
});

test('camera and editor recipe decks each expose at least 500 unique operations', () => {
  const camera = read('data/js/camera-recipes-v73.js');
  const editor = read('data/js/editor-recipes-v73.js');
  const countArrayEntries = (source, name, kind) => {
    const marker = `const ${name} = [`;
    const start = source.indexOf(marker);
    assert.notEqual(start, -1, `${name} array exists`);
    const end = source.indexOf('\n  ];', start);
    assert.notEqual(end, -1, `${name} array closes`);
    const block = source.slice(start + marker.length, end);
    if (kind === 'string') return (block.match(/'[^']*'/g) || []).length;
    return (block.match(/\['[^']*'/g) || []).length;
  };
  assert.equal(countArrayEntries(camera, 'scenes', 'tuple'), 25);
  assert.equal(countArrayEntries(camera, 'looks', 'tuple'), 20);
  assert.equal(countArrayEntries(editor, 'categories', 'string'), 25);
  assert.equal(countArrayEntries(editor, 'looks', 'string'), 20);
  assert.match(camera,/recipes\.push\(\{id:`C/);
  assert.match(editor,/recipes\.push\(\{\s*id: `E/);
});

test('dynamic watercolor worker resolves under data/js', () => {
  const app = read('data/js/app.js');
  assert.match(app, /new URL\('\.\/data\/js\/water-worker-v8\.js',document\.baseURI\)/);
  assert.ok(fs.existsSync(path.join(root,'data/js/water-worker-v8.js')));
});

test('old orphan modules and obsolete release markdown are not shipped', () => {
  for (const rel of ['data/js/global-settings-v67.js','data/js/interop-precision-v71.js','data/js/modern-workflow-v68.js','data/js/ui-layout-studio-v41.js','data/js/window-manager-v44.js','data/css/global-settings-v67.css','data/css/precision-camera-ui-v71.css']) {
    assert.ok(!fs.existsSync(path.join(root,rel)), `${rel} removed`);
  }
  for (const name of fs.readdirSync(path.join(root,'data/docs'))) {
    assert.doesNotMatch(name,/^(?:CHANGELOG|IMPLEMENTATION_SCOPE|TEST_RESULTS)_v(?:5[0-9]|6[0-9]|7[0-3])_JA\.md$/);
  }
});

test('v76 release help and README document shared camera storage contract', () => {
  const help = read('help.html');
  const readme = read('data/docs/README_JA.md');
  assert.match(help,/id="release-v77-media-recovery"/);
  assert.match(help,/Permissions-Policy/);
  assert.match(readme,/data\/camera/);
  assert.match(readme,/v78/);
  assert.match(readme,/camera-media-store-v76/);
});


test('v88 SHA-256 file manifest covers every shipped file except itself', () => {
  const crypto = require('node:crypto');
  const manifest = JSON.parse(read('data/docs/FILE_MANIFEST_v92.json'));
  const listed = new Map(manifest.files.map(entry => [entry.path, entry]));
  const actual = [];
  const walk = dir => {
    for (const item of fs.readdirSync(path.join(root, dir), {withFileTypes:true})) {
      const rel = path.posix.join(dir, item.name);
      if (item.isDirectory()) walk(rel);
      else if (rel !== 'data/docs/FILE_MANIFEST_v92.json') actual.push(rel);
    }
  };
  walk('.');
  assert.equal(manifest.file_count, actual.length);
  assert.equal(listed.size, actual.length);
  for (const rel of actual) {
    const entry = listed.get(rel);
    assert.ok(entry, `manifest entry: ${rel}`);
    const bytes = fs.readFileSync(path.join(root, rel));
    assert.equal(entry.size, bytes.length, `size: ${rel}`);
    assert.equal(entry.sha256, crypto.createHash('sha256').update(bytes).digest('hex'), `sha256: ${rel}`);
  }
});

test('unreferenced legacy media adapters are removed while current compatibility aliases remain',()=>{
 assert.ok(!fs.existsSync(path.join(root,'data/js/home-camera-recent-v72.js')));
 assert.ok(!fs.existsSync(path.join(root,'data/js/camera-media-store-v75.js')));
 const store=read('data/js/camera-media-store-v76.js');
 assert.match(store,/window\.PF_CAMERA_MEDIA_STORE_V75 = api/);
 assert.match(store,/window\.PF_CAMERA_MEDIA_STORE_V76 = api/);
 assert.doesNotMatch(read('sw.js'),/home-camera-recent-v72\.js/);
});
