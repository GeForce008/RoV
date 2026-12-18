'use strict';
// Auralis-Launcher ohne WebView2: eigenes Chromium (Electron/CEF-Familie).
// Laedt exakt das Live-Spiel, ANGLE-Backend per F1/Menue umschaltbar.
const { app, BrowserWindow, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const lib = require('./lib');

const exeDir = path.dirname(process.execPath);
const activeMode = lib.rendererModeFromEnvOrFile(exeDir);

// Chromium-Schalter muessen vor app-ready gesetzt sein.
for (const [name, value] of [...lib.angleSwitches(activeMode), ...lib.GPU_COMMON_SWITCHES]) {
  if (value === null) app.commandLine.appendSwitch(name);
  else app.commandLine.appendSwitch(name, value);
}
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) { app.quit(); }

let mainWindow = null;
const dataDir = path.join(app.getPath('appData'), 'Auralis-Launcher', 'game');

function logLine(msg) {
  const line = '[' + new Date().toISOString() + '] [LAUNCHER] ' + msg + '\n';
  try { fs.appendFileSync(path.join(exeDir, 'auralis-debug.log'), line); } catch { /* egal */ }
}

// Windows-GPU-Praeferenz "Hohe Leistung" fuer diese EXE (ohne CMD-Fenster).
function setGpuPreference() {
  if (process.platform !== 'win32') return;
  execFile('reg.exe', [
    'add', 'HKCU\\Software\\Microsoft\\DirectX\\UserGpuPreferences',
    '/v', process.execPath, '/t', 'REG_SZ', '/d', 'GpuPreference=2;', '/f',
  ], { windowsHide: true }, () => { /* best effort */ });
}

function restart() {
  logLine('Neustart (Renderer-Wechsel), aktiver Modus war ' + activeMode);
  app.relaunch();
  app.exit(0);
}

function setRendererAndRestart(mode) {
  try { fs.writeFileSync(path.join(exeDir, 'auralis-renderer.txt'), mode + '\n'); } catch { /* egal */ }
  restart();
}

function buildMenu() {
  const modeItem = (label, mode) => ({
    label, type: 'radio', checked: activeMode === mode,
    click: () => { if (mode !== activeMode) setRendererAndRestart(mode); },
  });
  const menu = Menu.buildFromTemplate([
    {
      label: 'Auralis',
      submenu: [
        { label: 'Live-Update jetzt laden', click: async () => {
          const r = await lib.ensureGame(dataDir, lib.GAME_INDEX_URL, null);
          logLine('Manuelles Update: updated=' + r.updated + ' offline=' + r.offline);
          if (mainWindow) mainWindow.webContents.reloadIgnoringCache();
        } },
        { label: 'Vollbild an/aus', click: () => { if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen()); } },
        { type: 'separator' },
        { label: 'Beenden', click: () => app.quit() },
      ],
    },
    {
      label: 'Renderer (F1 im Spiel)',
      submenu: [
        modeItem('Vulkan (Standard)', 'vulkan'),
        modeItem('DirectX 12 (D3D11on12)', 'd3d12'),
        modeItem('DirectX 11', 'd3d11'),
        modeItem('OpenGL (Desktop-GL)', 'gl'),
        { type: 'separator' },
        { label: 'Aktiv: ' + activeMode + ' – Wechsel startet neu', enabled: false },
      ],
    },
  ]);
  Menu.setApplicationMenu(menu);
}

const SPLASH = 'data:text/html;charset=utf-8,' + encodeURIComponent(`<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>Auralis</title></head>
<body style="margin:0;background:#0b0f1a;color:#e8d9a0;font-family:Segoe UI,sans-serif;
display:flex;align-items:center;justify-content:center;height:100vh">
<div style="text-align:center"><h1 style="letter-spacing:4px">AURALIS</h1>
<p id="status">Starte …</p><p style="color:#8a93a8;font-size:13px">Launcher ohne WebView2 · Renderer: ${activeMode}</p></div>
</body></html>`);

async function start() {
  setGpuPreference();
  buildMenu();
  logLine('Launcher v' + lib.LAUNCHER_VERSION + ' (Electron/Chromium, kein WebView2), Renderer=' + activeMode);

  mainWindow = new BrowserWindow({
    width: 1600, height: 900, backgroundColor: '#0b0f1a',
    autoHideMenuBar: true, // Alt zeigt Menue (Renderer/Update)
    icon: path.join(__dirname, 'auralis.ico'),
    webPreferences: {
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      backgroundThrottling: false,
    },
  });
  mainWindow.on('closed', () => { mainWindow = null; });
  await mainWindow.loadURL(SPLASH);
  const status = (t) => {
    if (mainWindow) mainWindow.webContents.executeJavaScript(
      'document.getElementById("status").textContent=' + JSON.stringify(t)).catch(() => {});
  };

  const result = await lib.ensureGame(dataDir, lib.GAME_INDEX_URL, status);
  logLine('Live-Spiel: ok=' + result.ok + ' updated=' + result.updated + ' offline=' + result.offline +
    (result.error ? ' Fehler=' + result.error : ''));
  if (!result.ok) {
    dialog.showErrorBox('Auralis konnte nicht geladen werden',
      'Das Live-Spiel konnte nicht heruntergeladen werden und es gibt keine lokale Kopie.\n\n' +
      (result.error || '') + '\n\nInternet pruefen und Launcher neu starten.');
    app.quit();
    return;
  }

  const server = lib.createGameServer({
    dataDir, exeDir, activeMode, onRestart: restart, log: logLine,
  });
  const port = await lib.listen(server);
  logLine('Lokaler Server auf 127.0.0.1:' + port);
  await mainWindow.loadURL('http://127.0.0.1:' + port + '/');
}

app.whenReady().then(start).catch((err) => {
  logLine('Startfehler: ' + (err && err.stack || err));
  dialog.showErrorBox('Auralis-Launcher Fehler', String(err && err.message || err));
  app.quit();
});

app.on('second-instance', () => {
  if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.focus(); }
});
app.on('window-all-closed', () => app.quit());
