'use strict';
// Auralis-Launcher (ohne WebView2): Kernlogik, testbar ohne Electron.
// Das Spiel bleibt exakt das Live-Spiel von GitHub Pages – der Launcher
// laedt index.html + voice-audio-*.js frisch herunter und liefert sie
// lokal aus (gleiche Origin 127.0.0.1:47831 wie der alte Launcher).
const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const crypto = require('crypto');

const LAUNCHER_VERSION = 1;
const GAME_INDEX_URL = 'https://geforce008.github.io/RoV/index.html';
const PREFERRED_PORT = 47831;
const RENDERER_MODES = ['vulkan', 'd3d12', 'd3d11', 'gl'];

function parseRendererMode(s) {
  switch (String(s || '').trim().toLowerCase()) {
    case 'd3d12': case 'dx12': case 'directx12': case 'd3d11on12': return 'd3d12';
    case 'd3d11': case 'dx11': case 'directx11': return 'd3d11';
    case 'gl': case 'opengl': case 'open-gl': return 'gl';
    default: return 'vulkan';
  }
}

// ANGLE-Backend je Modus. gl = echtes Desktop-OpenGL, vulkan = WebGL
// ueber Vulkan, d3d12 = D3D11 auf DX12-Runtime, d3d11 = alter Pfad.
function angleSwitches(mode) {
  switch (parseRendererMode(mode)) {
    case 'd3d12': return [['use-angle', 'd3d11on12']];
    case 'd3d11': return [['use-angle', 'd3d11']];
    case 'gl': return [['use-angle', 'gl']];
    default: return [['use-angle', 'vulkan'], ['enable-features', 'Vulkan']];
  }
}

const GPU_COMMON_SWITCHES = [
  ['force_high_performance_gpu', null],
  ['enable-gpu-rasterization', null],
  ['enable-zero-copy', null],
  ['enable-accelerated-2d-canvas', null],
  ['enable-native-gpu-memory-buffers', null],
  ['gpu-program-cache-size-kb', '262144'],
  ['num-raster-threads', '4'],
  ['disable-background-timer-throttling', null],
  ['disable-backgrounding-occluded-windows', null],
  ['disable-renderer-backgrounding', null],
  ['disable-features', 'CalculateNativeWinOcclusion'],
];

function rendererModeFromEnvOrFile(exeDir, env) {
  env = env || process.env;
  if (env.AURALIS_RENDERER && env.AURALIS_RENDERER.trim()) return parseRendererMode(env.AURALIS_RENDERER);
  try {
    return parseRendererMode(fs.readFileSync(path.join(exeDir, 'auralis-renderer.txt'), 'utf8'));
  } catch { return 'vulkan'; }
}

function voiceFilesIn(html) {
  const found = new Set();
  const re = /voice-audio-[0-9]+\.js/g;
  let m;
  while ((m = re.exec(html)) !== null) found.add(m[0]);
  return [...found].sort();
}

function validateGameHtml(html) {
  if (!html || html.length < 1000000) return 'Spieldatei zu klein (' + (html ? html.length : 0) + ' Bytes)';
  if (!html.includes('__auralisCloud')) return 'Cloud-Marker fehlt – keine gueltige Auralis-Datei';
  if (html.includes('data-hatch-cvm-bundle')) return 'Artifact-Bundle erkannt – abgelehnt';
  return null;
}

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

function fetchBuffer(url, redirects) {
  redirects = redirects || 0;
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https:') ? https : http;
    const req = lib.get(url, { headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'Auralis-Launcher/' + LAUNCHER_VERSION } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects < 5) {
        res.resume();
        resolve(fetchBuffer(new URL(res.headers.location, url).toString(), redirects + 1));
        return;
      }
      if (res.statusCode !== 200) { res.resume(); reject(new Error('HTTP ' + res.statusCode + ' bei ' + url)); return; }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ body: Buffer.concat(chunks), etag: res.headers.etag || '', lastModified: res.headers['last-modified'] || '' }));
    });
    req.setTimeout(60000, () => req.destroy(new Error('Zeitueberschreitung bei ' + url)));
    req.on('error', reject);
  });
}

function atomicWrite(file, buf) {
  const tmp = file + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, buf);
  fs.renameSync(tmp, file);
}

// Laedt das Live-Spiel komplett frisch (Auto-Update). Alte Version bleibt
// spielbar, wenn der Download fehlschlaegt (offline -> lokale Kopie).
async function ensureGame(dataDir, indexUrl, onStatus, fetchFn) {
  fetchFn = fetchFn || fetchBuffer;
  indexUrl = indexUrl || GAME_INDEX_URL;
  fs.mkdirSync(dataDir, { recursive: true });
  const gamePath = path.join(dataDir, 'index.html');
  const metaPath = path.join(dataDir, 'meta.json');
  const bust = (indexUrl.includes('?') ? '&' : '?') + '_cb=' + Date.now();
  let fetched;
  try {
    if (onStatus) onStatus('Pruefe Live-Version …');
    fetched = await fetchFn(indexUrl + bust);
  } catch (err) {
    if (fs.existsSync(gamePath)) return { ok: true, updated: false, offline: true, error: String(err.message || err) };
    return { ok: false, updated: false, offline: true, error: String(err.message || err) };
  }
  const html = fetched.body.toString('utf8');
  const problem = validateGameHtml(html);
  if (problem) {
    if (fs.existsSync(gamePath)) return { ok: true, updated: false, offline: false, error: problem };
    return { ok: false, updated: false, offline: false, error: problem };
  }
  const newHash = sha256(fetched.body);
  let oldHash = '';
  try { oldHash = sha256(fs.readFileSync(gamePath)); } catch { /* keine lokale Kopie */ }
  const voices = voiceFilesIn(html);
  const missingVoices = voices.filter((v) => !fs.existsSync(path.join(dataDir, v)));
  const updated = newHash !== oldHash;
  if (updated || missingVoices.length) {
    // Erst Zusatzdateien, dann index.html – nie halber Stand.
    const base = indexUrl.slice(0, indexUrl.lastIndexOf('/') + 1);
    for (const v of voices) {
      if (onStatus) onStatus('Lade ' + v + ' …');
      const vf = await fetchFn(base + v + bust);
      atomicWrite(path.join(dataDir, v), vf.body);
    }
    if (onStatus) onStatus('Speichere neue Spielversion …');
    atomicWrite(gamePath, fetched.body);
    atomicWrite(metaPath, Buffer.from(JSON.stringify({
      size: fetched.body.length, etag: fetched.etag, lastModified: fetched.lastModified,
      sha256: newHash, voices, fetchedAt: new Date().toISOString(),
    }, null, 2)));
  }
  return { ok: true, updated, offline: false, size: fetched.body.length, voices };
}

function readMeta(dataDir) {
  try { return JSON.parse(fs.readFileSync(path.join(dataDir, 'meta.json'), 'utf8')); } catch { return null; }
}

// Lokaler Server, gleiche Endpunkte wie der alte WebView2-Launcher,
// damit F1-Renderer, Update-Knopf und Debug-Log im Spiel weiter gehen.
function createGameServer(opts) {
  const { dataDir, exeDir, activeMode, onRestart, log } = opts;
  const indexUrl = opts.indexUrl || GAME_INDEX_URL;
  let updateRunning = null;

  function json(res, code, obj) {
    const body = JSON.stringify(obj);
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(body);
  }

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const p = url.pathname;

    if (p === '/__auralis/update') {
      if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'Nur POST' });
      if (!updateRunning) {
        updateRunning = ensureGame(dataDir, indexUrl, null, opts.fetchFn)
          .finally(() => { updateRunning = null; });
      }
      updateRunning.then((r) => {
        if (log) log('Update-Check aus dem Spiel: updated=' + r.updated + ' offline=' + r.offline);
        json(res, r.ok ? 200 : 502, { ok: r.ok, updated: !!r.updated, offline: !!r.offline, error: r.error || undefined });
      }).catch((e) => json(res, 502, { ok: false, error: String(e.message || e) }));
      return;
    }

    if (p === '/__auralis/renderer') {
      if (req.method === 'GET') {
        const fileMode = rendererModeFromEnvOrFile(exeDir);
        return json(res, 200, { ok: true, activeMode, fileMode, restartRequired: activeMode !== fileMode, launcherVersion: LAUNCHER_VERSION, engine: 'electron-chromium' });
      }
      if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'Nur POST' });
      let body = '';
      req.on('data', (c) => { if (body.length < 4096) body += c; });
      req.on('end', () => {
        let mode = '';
        try { mode = JSON.parse(body).mode || ''; } catch { /* leer */ }
        if (!RENDERER_MODES.includes(mode)) return json(res, 400, { ok: false, error: 'mode muss vulkan|d3d12|d3d11|gl sein' });
        try {
          fs.writeFileSync(path.join(exeDir, 'auralis-renderer.txt'), mode + '\n');
        } catch (e) { return json(res, 500, { ok: false, error: String(e.message || e) }); }
        if (log) log('Renderer-Modus aus F1-Menue gespeichert: ' + mode);
        json(res, 200, { ok: true, mode, restartRequired: true });
      });
      return;
    }

    if (p === '/__auralis/restart') {
      if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'Nur POST' });
      json(res, 200, { ok: true });
      if (onRestart) setTimeout(() => { try { onRestart(); } catch { /* egal */ } }, 150);
      return;
    }

    if (p === '/__auralis/log') {
      if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'Nur POST' });
      let body = '';
      req.on('data', (c) => { if (body.length < 2 * 1024 * 1024) body += c; });
      req.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          const lines = Array.isArray(parsed.lines) ? parsed.lines : [parsed.line || body];
          const text = lines.filter(Boolean).join('\n') + '\n';
          try { fs.appendFileSync(path.join(exeDir, 'auralis-debug.log'), text); }
          catch { fs.appendFileSync(path.join(dataDir, 'auralis-debug.log'), text); }
        } catch {
          try { fs.appendFileSync(path.join(exeDir, 'auralis-debug.log'), body + '\n'); } catch { /* egal */ }
        }
        json(res, 200, { ok: true });
      });
      return;
    }

    if (p === '/__auralis/version') {
      const meta = readMeta(dataDir);
      return json(res, 200, {
        launcherVersion: LAUNCHER_VERSION, engine: 'electron-chromium', renderer: activeMode,
        haveGame: !!meta, size: meta ? meta.size : 0, etag: meta ? meta.etag : '',
        lastModified: meta ? meta.lastModified : '',
      });
    }

    if (p === '/favicon.ico') { res.writeHead(204); return res.end(); }

    if (/^\/voice-audio-[0-9]+\.js$/.test(p)) {
      const file = path.join(dataDir, path.basename(p));
      if (!fs.existsSync(file)) { res.writeHead(404); return res.end('nicht gefunden'); }
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
      return fs.createReadStream(file).pipe(res);
    }

    if (p === '/' || p === '/index.html') {
      const file = path.join(dataDir, 'index.html');
      if (!fs.existsSync(file)) { res.writeHead(500); return res.end('Spiel nicht gefunden'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return fs.createReadStream(file).pipe(res);
    }

    res.writeHead(404); res.end('nicht gefunden');
  });
  return server;
}

function listen(server, preferred) {
  preferred = preferred || PREFERRED_PORT;
  return new Promise((resolve, reject) => {
    let port = preferred;
    const tryListen = () => {
      const onError = (err) => {
        if (err.code === 'EADDRINUSE' && port < preferred + 10) { port++; tryListen(); }
        else if (err.code === 'EADDRINUSE') { server.listen(0, '127.0.0.1', () => resolve(server.address().port)); }
        else reject(err);
      };
      server.once('error', onError);
      server.listen(port, '127.0.0.1', () => { server.removeListener('error', onError); resolve(port); });
    };
    tryListen();
  });
}

module.exports = {
  LAUNCHER_VERSION, GAME_INDEX_URL, PREFERRED_PORT, RENDERER_MODES,
  parseRendererMode, angleSwitches, GPU_COMMON_SWITCHES,
  rendererModeFromEnvOrFile, voiceFilesIn, validateGameHtml,
  ensureGame, createGameServer, listen, readMeta, sha256,
};
