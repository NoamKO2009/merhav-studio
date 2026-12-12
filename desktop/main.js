// מרחב סטודיו – אפליקציית מחשב למעצבים
// כל מעצב מקבל תיקייה משלו: מסמכים › מרחב סטודיו › מעצבים › <שם המעצב>
'use strict';
const {app, BrowserWindow, protocol, net, ipcMain, shell, dialog, Menu, session} = require('electron');
const path = require('path');
const fs = require('fs');
const {pathToFileURL} = require('url');
const crypto = require('crypto');

app.setAppUserModelId('com.merhav.studio');
if (process.env.MERHAV_USERDATA) app.setPath('userData', process.env.MERHAV_USERDATA);
if (!app.requestSingleInstanceLock()) { app.quit(); }

const APPDIR = path.join(__dirname, 'app');
let ROOT = '';            // מסמכים/מרחב סטודיו
let win = null;

protocol.registerSchemesAsPrivileged([{scheme: 'app', privileges: {standard: true, secure: true, supportFetchAPI: true, stream: true}}]);

/* ---------- folders ---------- */
const safeName = s => (String(s || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '') || 'מעצב').slice(0, 60);
const today = () => new Date().toISOString().slice(0, 10);
const mk = d => { fs.mkdirSync(d, {recursive: true}); return d; };
const dirs = () => ({
  designers: mk(path.join(ROOT, 'מעצבים')),
  settings: mk(path.join(ROOT, 'הגדרות')),
  deleted: path.join(ROOT, 'נמחקו'),
});

/* ---------- storage: one cache, debounced atomic writes ---------- */
const cache = new Map();
const timers = new Map();
let whoPrev = null;
const who = () => { try { return JSON.parse(get('hd3who')) || {list: [], cur: ''}; } catch (e) { return {list: [], cur: ''}; } };
const designerDir = id => {
  const d = (who().list || []).find(x => x.id === id);
  return path.join(dirs().designers, safeName(d ? d.name : id));
};
const fileFor = k => {
  if (k.startsWith('hd3:')) return path.join(designerDir(k.slice(4)), 'פרויקטים.json');
  if (k === 'hd3who') return path.join(dirs().settings, 'מעצבים.json');
  return path.join(dirs().settings, encodeURIComponent(k) + '.json');
};
function get(k) {
  if (cache.has(k)) return cache.get(k);
  let v = null;
  try { v = fs.readFileSync(fileFor(k), 'utf8'); } catch (e) {}
  cache.set(k, v);
  return v;
}
function writeNow(k) {
  timers.delete(k);
  const v = cache.get(k);
  if (v == null) return;
  const f = fileFor(k);
  mk(path.dirname(f));
  // גיבוי יומי לכל מעצב (נשמרים 14 הימים האחרונים)
  if (k.startsWith('hd3:') && fs.existsSync(f)) {
    const bd = mk(path.join(path.dirname(f), 'גיבויים'));
    const bf = path.join(bd, today() + '.json');
    if (!fs.existsSync(bf)) {
      try { fs.copyFileSync(f, bf); } catch (e) {}
      try { fs.readdirSync(bd).filter(n => n.endsWith('.json')).sort().slice(0, -14).forEach(n => fs.unlinkSync(path.join(bd, n))); } catch (e) {}
    }
  }
  const tmp = f + '.tmp';
  fs.writeFileSync(tmp, v, 'utf8');
  fs.renameSync(tmp, f);
}
function flushAll() { for (const [k, t] of timers) { clearTimeout(t); try { writeNow(k); } catch (e) { console.error(e); } } }
function renameDesignerDirs(prev, next) {
  if (!prev) return;
  for (const d of next.list || []) {
    const o = (prev.list || []).find(x => x.id === d.id);
    if (!o || o.name === d.name) continue;
    const from = path.join(dirs().designers, safeName(o.name)), to = path.join(dirs().designers, safeName(d.name));
    try { if (fs.existsSync(from) && !fs.existsSync(to)) fs.renameSync(from, to); } catch (e) { console.error(e); }
  }
}
function set(k, v) {
  if (k === 'hd3who') {
    let next = null; try { next = JSON.parse(v); } catch (e) {}
    if (next) { renameDesignerDirs(whoPrev || who(), next); whoPrev = next; }
    cache.set(k, v);
    flushAll();
  }
  cache.set(k, v);
  clearTimeout(timers.get(k));
  timers.set(k, setTimeout(() => { try { writeNow(k); } catch (e) { console.error(e); } }, k === 'hd3who' ? 50 : 600));
  return true;
}
function del(k) {
  if (k.startsWith('hd3:')) {
    clearTimeout(timers.get(k)); timers.delete(k);
    const src = designerDir(k.slice(4));
    try {
      if (fs.existsSync(src)) {
        mk(dirs().deleted);
        fs.renameSync(src, path.join(dirs().deleted, path.basename(src) + ' ' + today() + ' ' + Date.now().toString(36)));
      }
    } catch (e) { console.error(e); }
  } else {
    try { fs.unlinkSync(fileFor(k)); } catch (e) {}
  }
  cache.delete(k);
  return true;
}

ipcMain.on('st:get', (e, k) => { e.returnValue = get(String(k)); });
ipcMain.on('st:set', (e, k, v) => { try { e.returnValue = set(String(k), String(v)); } catch (err) { console.error(err); e.returnValue = false; } });
ipcMain.on('st:del', (e, k) => { e.returnValue = del(String(k)); });
ipcMain.on('info', e => { e.returnValue = {root: ROOT, version: app.getVersion(), build: curBuild(), company: companyFile() || ''}; });

const curDir = () => { const w = who(); return w.cur ? designerDir(w.cur) : ROOT; };
ipcMain.handle('open-folder', async () => { const d = mk(curDir()); await shell.openPath(d); return d; });
ipcMain.handle('pdf', async (e, name) => {
  const wc = e.sender;
  const def = path.join(mk(curDir()), safeName(name || 'סיכום') + '.pdf');
  const r = await dialog.showSaveDialog(BrowserWindow.fromWebContents(wc), {title: 'שמירת PDF', defaultPath: def, filters: [{name: 'PDF', extensions: ['pdf']}]});
  if (r.canceled || !r.filePath) return '';
  const bw = BrowserWindow.fromWebContents(wc);
  bw && bw.setBackgroundColor('#ffffff');   // אחרת השוליים של ה־PDF יוצאים בצבע החלון
  let data;
  try { data = await wc.printToPDF({printBackground: true, pageSize: 'A4', margins: {marginType: 'default'}}); }
  finally { bw && bw.setBackgroundColor('#131418'); }
  fs.writeFileSync(r.filePath, data);
  shell.showItemInFolder(r.filePath);
  return r.filePath;
});

/* ---------- company file (prices + logo) ---------- */
function companyFile() {
  const c = [path.join(ROOT, 'company.js'), path.join(path.dirname(process.execPath), 'company.js')];
  return c.find(f => { try { return fs.statSync(f).isFile(); } catch (e) { return false; } });
}
async function loadCompanyFile() {
  const r = await dialog.showOpenDialog(win, {title: 'בחירת קובץ חברה (company.js)', properties: ['openFile'], filters: [{name: 'קובץ חברה', extensions: ['js']}]});
  if (r.canceled || !r.filePaths[0]) return;
  const txt = fs.readFileSync(r.filePaths[0], 'utf8');
  if (!/HD_COMPANY\s*=/.test(txt)) { dialog.showMessageBox(win, {type: 'warning', message: 'זה לא קובץ חברה', detail: 'בוחרים את הקובץ company.js שנשמר מדף המחירון (הכפתור "📦 קובץ חברה").'}); return; }
  fs.writeFileSync(path.join(ROOT, 'company.js'), txt, 'utf8');
  win.webContents.reloadIgnoringCache();
  dialog.showMessageBox(win, {type: 'info', message: 'קובץ החברה נטען', detail: 'המחירון, הלוגו ופרטי החברה עודכנו במחשב הזה.'});
}

function serve(req) {
  const u = new URL(req.url);
  let p = decodeURIComponent(u.pathname);
  if (p === '/' || p === '') p = '/index.html';
  if (p === '/company.js') { const f = companyFile(); if (f) return net.fetch(pathToFileURL(f).toString()); }
  if (UPD) {
    const uf = path.normalize(path.join(UPD.dir, p));
    if (uf.startsWith(UPD.dir + path.sep) && fs.existsSync(uf)) return net.fetch(pathToFileURL(uf).toString());
  }
  const f = path.normalize(path.join(APPDIR, p));
  if (!f.startsWith(APPDIR + path.sep)) return new Response('Not found', {status: 404});
  return net.fetch(pathToFileURL(f).toString());
}

/* ---------- automatic updates (app files only) ----------
   The installed app checks version.json in the GitHub repository. A newer build is downloaded
   into userData/updates/b<build>, checked against sha256, and used from the next launch.
   If a new build does not start properly, the app goes back to the previous one by itself. */
const UPD_BASE = (process.env.MERHAV_UPDATE_URL || 'https://raw.githubusercontent.com/NoamKO2009/merhav-studio/main/').replace(/\/?$/, '/');
let UPD = null;          // {build, dir} – the update in use, or null for the files that came with the installer
let appReady = false, healthT = null;
const updRoot = () => mk(path.join(app.getPath('userData'), 'updates'));
const readJSON = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
const bundledBuild = () => (readJSON(path.join(APPDIR, 'build.json')) || {}).build || 0;
const curBuild = () => UPD ? UPD.build : bundledBuild();
const cmpVer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
function loadActive() {
  const a = readJSON(path.join(updRoot(), 'active.json'));
  if (a && a.build > bundledBuild() && a.dir && fs.existsSync(path.join(a.dir, 'index.html'))) return a;
  return null;
}
function rollback(why) {
  if (!UPD) return;
  console.error('update rollback:', why);
  try { fs.writeFileSync(path.join(updRoot(), 'bad.json'), JSON.stringify({build: UPD.build, why, at: Date.now()})); } catch (e) {}
  const prev = UPD.prev && UPD.prev.dir && fs.existsSync(path.join(UPD.prev.dir, 'index.html')) && UPD.prev.build > bundledBuild() ? UPD.prev : null;
  try { if (prev) fs.writeFileSync(path.join(updRoot(), 'active.json'), JSON.stringify(prev)); else fs.unlinkSync(path.join(updRoot(), 'active.json')); } catch (e) {}
  UPD = prev;
  // מפעילים מחדש את כל האפליקציה, כדי שלא יישאר בזיכרון שום קובץ מהגרסה הבעייתית
  flushAll();
  if (!process.env.MERHAV_NO_RELAUNCH) app.relaunch();
  app.exit(0);
}
let checking = false;
async function checkUpdates(manual) {
  if (checking) return; checking = true;
  try {
    const r = await net.fetch(UPD_BASE + 'version.json?t=' + Date.now(), {cache: 'no-store'});
    if (!r.ok) throw new Error('version.json ' + r.status);
    const v = await r.json();
    const bad = readJSON(path.join(updRoot(), 'bad.json'));
    if (!(v.build > curBuild()) || (bad && bad.build === v.build)) {
      if (manual) dialog.showMessageBox(win, {type: 'info', message: 'יש לכם את הגרסה העדכנית', detail: 'גרסה ' + app.getVersion() + ' · עדכון ' + curBuild()});
      return;
    }
    if (v.shell_min && cmpVer(app.getVersion(), v.shell_min) < 0) {
      send('upd', {kind: 'shell'});
      if (manual) dialog.showMessageBox(win, {type: 'info', message: 'יש גרסה חדשה שדורשת התקנה מחדש', detail: 'הורידו את קובץ ההתקנה החדש והתקינו אותו מעל הקיים. העבודות נשמרות.'});
      return;
    }
    const dir = path.join(updRoot(), 'b' + v.build), tmp = dir + '.part';
    fs.rmSync(tmp, {recursive: true, force: true}); mk(tmp);
    for (const f of v.files || []) {
      if (!/^[\w\-.\/]+$/.test(f.path) || f.path.includes('..') || f.path.startsWith('/')) throw new Error('bad path ' + f.path);
      const res = await net.fetch(UPD_BASE + 'app/' + f.path + '?b=' + v.build, {cache: 'no-store'});
      if (!res.ok) throw new Error(f.path + ' ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      if (crypto.createHash('sha256').update(buf).digest('hex') !== f.sha256) throw new Error('checksum ' + f.path);
      const out = path.join(tmp, f.path); mk(path.dirname(out)); fs.writeFileSync(out, buf);
    }
    if (!fs.existsSync(path.join(tmp, 'index.html')) || !fs.existsSync(path.join(tmp, 'app.js'))) throw new Error('incomplete update');
    fs.rmSync(dir, {recursive: true, force: true}); fs.renameSync(tmp, dir);
    fs.writeFileSync(path.join(updRoot(), 'active.json'), JSON.stringify({build: v.build, dir, notes: v.notes || '', at: Date.now(), prev: UPD ? {build: UPD.build, dir: UPD.dir} : null}));
    for (const n of fs.readdirSync(updRoot())) {   // keep only the new update and the one in use
      const d = path.join(updRoot(), n);
      if (/^b\d+/.test(n) && d !== dir && (!UPD || d !== UPD.dir)) fs.rmSync(d, {recursive: true, force: true});
    }
    send('upd', {kind: 'ready', build: v.build, notes: v.notes || ''});
    if (manual) {
      const a = await dialog.showMessageBox(win, {type: 'info', message: 'גרסה חדשה הורדה', detail: (v.notes ? v.notes + '\n\n' : '') + 'היא תיכנס בפתיחה הבאה של האפליקציה.', buttons: ['להפעיל מחדש עכשיו', 'אחר כך'], defaultId: 0});
      if (a.response === 0) { flushAll(); app.relaunch(); app.exit(0); }
    }
  } catch (e) {
    console.error('update check failed:', e.message);
    if (manual) dialog.showMessageBox(win, {type: 'warning', message: 'לא הצלחנו לבדוק עדכונים', detail: 'בדקו את החיבור לאינטרנט ונסו שוב.'});
  } finally { checking = false; }
}
const send = (ch, d) => { try { if (win && !win.isDestroyed()) win.webContents.send(ch, d); } catch (e) {} };
ipcMain.on('app:ready', () => { appReady = true; clearTimeout(healthT); });

/* ---------- window ---------- */
const HOME = 'app://merhav/index.html';
function isExternal(url) { return !url.startsWith('app://'); }
function openExternal(url) { if (/^(https?:|mailto:|tel:|whatsapp:)/i.test(url)) shell.openExternal(url); }

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 980, minHeight: 640, show: false,
    backgroundColor: '#131418', title: 'מרחב סטודיו', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', process.platform === 'win32' ? 'icon.ico' : 'icon512.png'),
    webPreferences: {preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false, nodeIntegration: false, spellcheck: false},
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.setWindowOpenHandler(({url}) => { openExternal(url); return {action: 'deny'}; });
  win.webContents.on('will-navigate', (e, url) => { if (isExternal(url)) { e.preventDefault(); openExternal(url); } });
  win.on('close', flushAll);
  win.webContents.on('did-finish-load', () => {
    appReady = false; clearTimeout(healthT);
    if (UPD) healthT = setTimeout(() => { if (!appReady) rollback('did not start'); }, 25000);
  });
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => { if (isMain && UPD) rollback('load failed ' + desc); });
  win.webContents.on('render-process-gone', (e, d) => { if (UPD && d.reason !== 'clean-exit') rollback('renderer ' + d.reason); });
  win.loadURL(HOME);
}

function buildMenu() {
  const t = [
    {label: 'קובץ', submenu: [
      {label: 'פתיחת התיקייה של המעצב', accelerator: 'CmdOrCtrl+Shift+O', click: () => shell.openPath(mk(curDir()))},
      {label: 'פתיחת תיקיית מרחב סטודיו', click: () => shell.openPath(ROOT)},
      {type: 'separator'},
      {label: 'טעינת קובץ חברה (מחירון ולוגו)…', click: loadCompanyFile},
      {label: 'ניהול מחירון', click: () => win && win.loadURL(HOME + '?admin')},
      {label: 'חזרה למסך התכנון', click: () => win && win.loadURL(HOME)},
      {type: 'separator'},
      {role: 'quit', label: 'יציאה'},
    ]},
    {label: 'עריכה', submenu: [
      {role: 'cut', label: 'גזירה'}, {role: 'copy', label: 'העתקה'}, {role: 'paste', label: 'הדבקה'}, {role: 'selectAll', label: 'בחירת הכול'},
    ]},
    {label: 'תצוגה', submenu: [
      {role: 'reload', label: 'רענון'},
      {role: 'zoomIn', label: 'הגדלה'}, {role: 'zoomOut', label: 'הקטנה'}, {role: 'resetZoom', label: 'גודל רגיל'},
      {type: 'separator'},
      {role: 'togglefullscreen', label: 'מסך מלא'},
      {role: 'toggleDevTools', label: 'כלי מפתחים', visible: false},
    ]},
    {label: 'עזרה', submenu: [
      {label: 'בדיקת עדכונים', click: () => checkUpdates(true)},
      {label: 'אודות מרחב סטודיו', click: () => dialog.showMessageBox(win, {type: 'info', title: 'מרחב סטודיו', message: 'מרחב סטודיו · גרסה ' + app.getVersion() + ' · עדכון ' + curBuild(), detail: 'תכנון מטבחים בתלת־ממד.\n\nהעבודות נשמרות בתיקייה:\n' + ROOT + '\n\nקובץ חברה: ' + (companyFile() || 'לא נטען (מחירון ברירת מחדל)')})},
    ]},
  ];
  if (process.platform === 'darwin') t.unshift({role: 'appMenu', label: 'מרחב סטודיו'});
  Menu.setApplicationMenu(Menu.buildFromTemplate(t));
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  ROOT = mk(process.env.MERHAV_ROOT || path.join(app.getPath('documents'), 'מרחב סטודיו'));
  dirs();
  protocol.handle('app', serve);
  session.defaultSession.on('will-download', (e, item) => {
    item.setSaveDialogOptions({defaultPath: path.join(mk(curDir()), item.getFilename())});
  });
  UPD = loadActive();
  buildMenu();
  createWindow();
  setTimeout(() => checkUpdates(false), 8000);
  setInterval(() => checkUpdates(false), 6 * 3600 * 1000);
});
app.on('before-quit', flushAll);
app.on('window-all-closed', () => { flushAll(); app.quit(); });
