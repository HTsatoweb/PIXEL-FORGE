/* Test-only compatibility reader: historic module files are now sections in ordered bundles. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const originalReadFileSync = fs.readFileSync.bind(fs);
const originalExistsSync = fs.existsSync.bind(fs);
const bundlePaths = {
  js: [
    'data/js/studio-home.bundle.js',
    'data/js/studio-editor.bundle.js',
    'data/js/camera-prelude.bundle.js',
    'data/js/camera-extensions.bundle.js',
    'data/js/help-support.bundle.js',
    'data/js/bundle-sources.archive.txt'
  ],
  css: ['data/css/studio.bundle.css', 'data/css/camera.bundle.css']
};
function extractSection(text, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`/\\* === PF-SOURCE: ${escaped} === \\*/\\s*([\\s\\S]*?)\\s*/\\* === PF-END-SOURCE === \\*/`);
  const match = text.match(re);
  return match ? match[1] : null;
}
function virtualRead(absPath) {
  const rel = path.relative(root, absPath).replace(/\\/g, '/');
  const jsMatch = rel.match(/^data\/js\/([^/]+\.js)$/);
  const cssMatch = rel.match(/^data\/css\/([^/]+\.css)$/);
  const docMatch = rel.match(/^data\/docs\/([^/]+\.(?:md|json))$/);
  const groups = jsMatch ? bundlePaths.js : cssMatch ? bundlePaths.css : null;
  if (groups) {
    for (const candidate of groups) {
      try {
        const section = extractSection(originalReadFileSync(path.join(root, candidate), 'utf8'), path.basename(rel));
        if (section !== null) return section;
      } catch (_) {}
    }
  }
  if (docMatch) {
    let archive;
    try { archive = originalReadFileSync(path.join(root, 'data/docs/PROJECT_DOCUMENTATION_v88.md'), 'utf8'); }
    catch (_) { return null; }
    const marker = `<!-- PF-DOC: ${path.basename(rel)} -->`;
    const start = archive.indexOf(marker);
    if (start < 0) return null;
    let end = archive.indexOf('<!-- PF-DOC:', start + marker.length);
    if (end < 0) end = archive.length;
    let content = archive.slice(start + marker.length, end).trim();
    if (path.extname(rel).toLowerCase() === '.json') {
      const fence = content.match(/```json\s*([\s\S]*?)\s*```/);
      if (fence) content = fence[1];
    }
    return content;
  }
  return null;
}
fs.readFileSync = function(file, options, ...rest) {
  try { return originalReadFileSync(file, options, ...rest); }
  catch (error) {
    if (error?.code !== 'ENOENT') throw error;
    let absPath;
    try { absPath = path.resolve(typeof file === 'string' || file instanceof URL ? file.toString() : String(file)); }
    catch (_) { throw error; }
    const value = virtualRead(absPath);
    if (value === null) throw error;
    if (typeof options === 'string' || options?.encoding) return value;
    return Buffer.from(value);
  }
};
fs.existsSync = function(file) {
  if (originalExistsSync(file)) return true;
  let absPath;
  try { absPath = path.resolve(typeof file === 'string' || file instanceof URL ? file.toString() : String(file)); }
  catch (_) { return false; }
  return virtualRead(absPath) !== null;
};
