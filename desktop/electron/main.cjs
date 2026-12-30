const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('./updater.cjs');

// Central web app URL — override with ARPHARMA_URL env var or
// %APPDATA%\ARPharma\config.json { "url": "..." }
const DEFAULT_URL = 'https://aparma.vercel.app/';

function appUrl() {
  try {
    const cfg = path.join(process.env.APPDATA || app.getPath('userData'), 'ARPharma', 'config.json');
    if (fs.existsSync(cfg)) {
      const u = JSON.parse(fs.readFileSync(cfg, 'utf8')).url;
      if (u) return u;
    }
  } catch {}
  return process.env.ARPHARMA_URL || DEFAULT_URL;
}

const APP_URL = appUrl();
let win = null;

function log(...args) {
  try {
    const dir = path.join(process.env.APPDATA || app.getPath('userData'), 'ARPharma', 'logs');
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, 'app.log'), `[${new Date().toISOString()}] ${args.join(' ')}\n`);
  } catch {}
}

const OFFLINE_HTML = `<!doctype html><html><body style="margin:0;background:#0f172a;color:#e2e8f0;font-family:Segoe UI,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh">
<div style="text-align:center;max-width:420px;padding:32px">
  <div style="font-size:56px">📡</div>
  <h2 style="margin:12px 0 6px">You're offline</h2>
  <p style="color:#94a3b8;margin:0 0 24px">AR Pharma could not reach the server. Check your internet connection and try again.</p>
  <button onclick="location.href='${APP_URL}'" style="background:#2563eb;color:#fff;border:0;border-radius:8px;padding:12px 32px;font-size:15px;cursor:pointer">Retry</button>
</div></body></html>`;

function createWindow() {
  win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'AR Pharma',
    autoHideMenuBar: true,
    backgroundColor: '#0f172a',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      // persist session data (cookies, localStorage, sessionStorage) across restarts
      partition: 'persist:arpharma',
    },
  });

  // External links open in the system browser, not inside the app
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('did-fail-load', (_e, code, desc, url) => {
    log('did-fail-load', code, desc, url);
    // -3 = aborted (e.g. user navigated away) — ignore
    if (code === -3) return;
    if (win && !win.isDestroyed()) {
      win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(OFFLINE_HTML)}`);
    }
  });

  win.loadURL(APP_URL);
}

// ---- auto-updater ---------------------------------------------------------
let updateDownloaded = false;

autoUpdater.autoDownload = false;          // download only after user says Yes
autoUpdater.autoInstallOnAppQuit = true;   // install on next quit if already downloaded
autoUpdater.logger = { info: log, warn: log, error: log, debug: () => {} };

function checkForUpdates() {
  if (!app.isPackaged) return;              // dev mode: skip
  autoUpdater.checkForUpdates().catch(e => log('update check failed:', e && e.message));
}

autoUpdater.on('update-available', info => {
  log('update available:', info.version);
  dialog.showMessageBox(win, {
    type: 'info',
    title: 'Update Available',
    message: `An update is available for AR Pharma (v${info.version}).`,
    detail: 'Would you like to update now? The app will restart automatically after installing.',
    buttons: ['Update Now', 'Later'],
    defaultId: 0,
    cancelId: 1,
    noLink: true,
  }).then(({ response }) => {
    if (response === 0) {
      log('user accepted update, downloading...');
      autoUpdater.downloadUpdate().catch(e => {
        log('update download failed:', e && e.message);
        dialog.showMessageBox(win, { type: 'error', title: 'Update failed', message: 'Could not download the update. Please try again later.', buttons: ['OK'] });
      });
    } else {
      log('user deferred update');
    }
  });
});

autoUpdater.on('download-progress', p => log(`update download: ${Math.round(p.percent)}%`));

autoUpdater.on('update-downloaded', () => {
  updateDownloaded = true;
  log('update downloaded — installing and restarting silently');
  // User already consented via the update-available dialog: install silently.
  setTimeout(() => autoUpdater.quitAndInstall(false, true), 800);
});

autoUpdater.on('error', e => log('updater error:', e && e.message));

app.whenReady().then(() => {
  log('app ready, url=' + APP_URL);
  createWindow();
  checkForUpdates();
  setInterval(checkForUpdates, 4 * 60 * 60 * 1000); // re-check every 4h
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
