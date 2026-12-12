// בונה את קובץ ההתקנה dist/MerhavStudio-Setup-<version>.exe מתוך dist/win-unpacked בעזרת NSIS.
// עובד על Windows (NSIS מותקן) ועל Linux/Mac (makensis), בלי wine.
const {execFileSync} = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const version = require('./package.json').version;
if (!fs.existsSync(path.join(__dirname, 'dist', 'win-unpacked'))) { console.error('חסר dist/win-unpacked – הריצו קודם electron-builder --win dir'); process.exit(1); }
function findNsis() {
  if (process.env.MAKENSIS) return {bin: process.env.MAKENSIS};
  const cache = process.env.ELECTRON_BUILDER_CACHE || (process.platform === 'win32' ? path.join(process.env.LOCALAPPDATA || '', 'electron-builder', 'Cache') : process.platform === 'darwin' ? path.join(os.homedir(), 'Library', 'Caches', 'electron-builder') : path.join(os.homedir(), '.cache', 'electron-builder'));
  try {
    for (const v of fs.readdirSync(cache).filter(n => /^nsis-\d/.test(n)).sort().reverse()) {
      for (const d of fs.readdirSync(path.join(cache, v)).filter(n => !n.endsWith('.state'))) {
        const root = path.join(cache, v, d);
        const bin = process.platform === 'win32' ? path.join(root, 'makensis.exe') : path.join(root, process.platform === 'darwin' ? 'mac' : 'linux', 'makensis');
        if (fs.existsSync(bin)) return {bin, nsisdir: root};
      }
    }
  } catch (e) {}
  for (const p of ['C:\\Program Files (x86)\\NSIS\\makensis.exe', 'C:\\Program Files\\NSIS\\makensis.exe']) if (fs.existsSync(p)) return {bin: p};
  return {bin: 'makensis'};
}
const n = findNsis();
const env = {...process.env}; if (n.nsisdir) env.NSISDIR = n.nsisdir;
console.log('NSIS:', n.bin);
execFileSync(n.bin, ['-V2', '-DVERSION=' + version, path.join(__dirname, 'build', 'installer.nsi')], {stdio: 'inherit', env, cwd: path.join(__dirname, 'build')});
console.log('נוצר: dist/MerhavStudio-Setup-' + version + '.exe');
