const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../..');

function centralNames(buffer) {
  const names = [];
  let cursor = 0;
  const signature = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
  while (true) {
    const at = buffer.indexOf(signature, cursor);
    if (at < 0) break;
    const nameLength = buffer.readUInt16LE(at + 28);
    const extraLength = buffer.readUInt16LE(at + 30);
    const commentLength = buffer.readUInt16LE(at + 32);
    names.push(buffer.subarray(at + 46, at + 46 + nameLength).toString('utf8'));
    cursor = at + 46 + nameLength + extraLength + commentLength;
  }
  return names;
}

function createContext(extra = {}) {
  return vm.createContext({
    Blob, TextEncoder, TextDecoder, Uint8Array, Uint16Array, Uint32Array,
    ArrayBuffer, DataView, BigInt, Date, Math, Map, Set, Promise,
    console, setTimeout, clearTimeout,
    ...extra,
  });
}

async function buildHomeZip(records) {
  const source = fs.readFileSync(path.join(root, 'data/js/studio-home.bundle.js'), 'utf8');
  const start = source.indexOf('  const homeZipEncoder = new TextEncoder();');
  const end = source.indexOf('  function showHomeDownloadReady', start);
  assert.ok(start >= 0 && end > start, 'home ZIP builder source exists');
  const context = createContext({
    safeMediaName: (value, fallback = 'media') => String(value || fallback).replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').trim() || fallback,
    updateStatus: () => {},
  });
  vm.runInContext(`${source.slice(start, end)}\nthis.__buildHomeZip = createHomeZipBlob;`, context);
  return context.__buildHomeZip(records);
}

async function buildCameraZip(files) {
  const source = fs.readFileSync(path.join(root, 'data/camera/index.html'), 'utf8');
  const start = source.indexOf('const crcTable=');
  const end = source.indexOf('\nasync function exportZip', start);
  assert.ok(start >= 0 && end > start, 'camera ZIP builder source exists');
  const context = createContext({
    $: () => ({ style: {}, textContent: '' }),
    formatBytes: value => String(value),
    readMediaBlob: async () => null,
  });
  vm.runInContext(`${source.slice(start, end)}\nthis.__buildCameraZip = createZip64Blob;`, context);
  return context.__buildCameraZip(files);
}

const sampleRecords = () => [
  {
    blob: new Blob(['photo-payload-check'], { type: 'image/jpeg' }),
    name: 'photo sample.jpg', type: 'photo', time: new Date('2026-12-21T10:00:00Z'),
  },
  {
    blob: new Blob(['video-payload-check'], { type: 'video/webm' }),
    name: 'clip sample.webm', type: 'video', time: new Date('2026-12-21T10:01:00Z'),
  },
];

test('v90 Home ZIP builder creates a readable ZIP containing selected photo/video payloads', async () => {
  const records = sampleRecords();
  const blob = await buildHomeZip(records);
  const bytes = Buffer.from(await blob.arrayBuffer());
  assert.equal(blob.type, 'application/zip');
  assert.deepEqual(centralNames(bytes), ['00001_photo sample.jpg', '00002_clip sample.webm']);
  assert.ok(bytes.includes(Buffer.from('photo-payload-check')));
  assert.ok(bytes.includes(Buffer.from('video-payload-check')));
  assert.equal(bytes.readUInt32LE(0), 0x04034b50);
  assert.ok(bytes.includes(Buffer.from([0x50, 0x4b, 0x06, 0x06]))); // ZIP64 end record
});

test('v90 Camera ZIP builder creates a readable ZIP containing selected photo/video payloads', async () => {
  const records = sampleRecords();
  const files = records.map(item => ({ blob: item.blob, name: item.name, time: item.time }));
  const blob = await buildCameraZip(files);
  const bytes = Buffer.from(await blob.arrayBuffer());
  assert.equal(blob.type, 'application/zip');
  assert.deepEqual(centralNames(bytes), ['photo sample.jpg', 'clip sample.webm']);
  assert.ok(bytes.includes(Buffer.from('photo-payload-check')));
  assert.ok(bytes.includes(Buffer.from('video-payload-check')));
  assert.equal(bytes.readUInt32LE(0), 0x04034b50);
  assert.ok(bytes.includes(Buffer.from([0x50, 0x4b, 0x06, 0x06]))); // ZIP64 end record
});
