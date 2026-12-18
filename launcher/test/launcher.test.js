'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const lib = require('../app/lib');

test('Renderer-Modi inkl. OpenGL', () => {
  assert.equal(lib.parseRendererMode('vulkan'), 'vulkan');
  assert.equal(lib.parseRendererMode('DX12'), 'd3d12');
  assert.equal(lib.parseRendererMode('directx11'), 'd3d11');
  assert.equal(lib.parseRendererMode('opengl'), 'gl');
  assert.equal(lib.parseRendererMode('quatsch'), 'vulkan');
  assert.deepEqual(lib.angleSwitches('gl'), [['use-angle', 'gl']]);
  assert.deepEqual(lib.angleSwitches('d3d12'), [['use-angle', 'd3d11on12']]);
  assert.ok(lib.angleSwitches('vulkan').some(([n, v]) => n === 'use-angle' && v === 'vulkan'));
});

test('Voice-Dateien + Validierung', () => {
  const html = 'x'.repeat(1100000) + '__auralisCloud voice-audio-1.js voice-audio-8.js voice-audio-1.js';
  assert.deepEqual(lib.voiceFilesIn(html), ['voice-audio-1.js', 'voice-audio-8.js']);
  assert.equal(lib.validateGameHtml(html), null);
  assert.ok(lib.validateGameHtml('klein'));
  assert.ok(lib.validateGameHtml(html + 'data-hatch-cvm-bundle'));
});

test('Auto-Update laedt Live-Spiel + Voice, zweiter Lauf ohne Aenderung', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auralis-test-'));
  const html = '<html>' + 'x'.repeat(1100000) + '__auralisCloud voice-audio-1.js</html>';
  const fetchFn = async (url) => ({
    body: Buffer.from(url.includes('voice-audio') ? 'VOICE' : html),
    etag: '"abc"', lastModified: '',
  });
  const r1 = await lib.ensureGame(dir, 'https://example.invalid/RoV/index.html', null, fetchFn);
  assert.equal(r1.ok, true); assert.equal(r1.updated, true);
  assert.equal(fs.readFileSync(path.join(dir, 'voice-audio-1.js'), 'utf8'), 'VOICE');
  const r2 = await lib.ensureGame(dir, 'https://example.invalid/RoV/index.html', null, fetchFn);
  assert.equal(r2.updated, false);
  // Offline: lokale Kopie bleibt spielbar
  const r3 = await lib.ensureGame(dir, 'https://example.invalid/RoV/index.html', null,
    async () => { throw new Error('offline'); });
  assert.equal(r3.ok, true); assert.equal(r3.offline, true);
});

test('Server-Endpunkte: version/renderer/log/update + Spielauslieferung', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auralis-srv-'));
  const exeDir = fs.mkdtempSync(path.join(os.tmpdir(), 'auralis-exe-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<html>SPIEL</html>');
  fs.writeFileSync(path.join(dir, 'voice-audio-1.js'), 'VOICE');
  let restarted = false;
  const server = lib.createGameServer({
    dataDir: dir, exeDir, activeMode: 'vulkan',
    onRestart: () => { restarted = true; },
    fetchFn: async () => { throw new Error('offline'); },
  });
  const port = await lib.listen(server, 47931);
  const base = 'http://127.0.0.1:' + port;
  try {
    assert.match(await (await fetch(base + '/')).text(), /SPIEL/);
    assert.equal(await (await fetch(base + '/voice-audio-1.js')).text(), 'VOICE');
    const ver = await (await fetch(base + '/__auralis/version')).json();
    assert.equal(ver.engine, 'electron-chromium');
    const rend = await (await fetch(base + '/__auralis/renderer')).json();
    assert.equal(rend.activeMode, 'vulkan');
    const post = await fetch(base + '/__auralis/renderer', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'gl' }),
    });
    assert.equal(post.status, 200);
    assert.equal(fs.readFileSync(path.join(exeDir, 'auralis-renderer.txt'), 'utf8').trim(), 'gl');
    const bad = await fetch(base + '/__auralis/renderer', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'metal' }),
    });
    assert.equal(bad.status, 400);
    const upd = await (await fetch(base + '/__auralis/update', { method: 'POST' })).json();
    assert.equal(upd.ok, true); assert.equal(upd.offline, true);
    await fetch(base + '/__auralis/log', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lines: ['[TEST] zeile'] }),
    });
    assert.match(fs.readFileSync(path.join(exeDir, 'auralis-debug.log'), 'utf8'), /TEST/);
    await fetch(base + '/__auralis/restart', { method: 'POST' });
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(restarted, true);
  } finally { server.close(); }
});
