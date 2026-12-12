// מכין עדכון אוטומטי במאגר GitHub: מעתיק את קבצי האפליקציה ל-<repo>/app וכותב version.json.
// שימוש:  node publish-update.js <תיקיית המאגר> "מה השתנה"
// אחרי זה: commit + push במאגר. כל אפליקציה מותקנת תוריד את העדכון בפתיחה הבאה.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const repo = process.argv[2], notes = process.argv[3] || '';
if (!repo || !fs.existsSync(repo)) { console.error('usage: node publish-update.js <repo dir> "notes"'); process.exit(1); }
const SRC = process.env.MERHAV_SRC || path.join(__dirname, '..');
const shellMin = require('./package.json').updateShellMin || '1.1.0';
const prev = (() => { try { return JSON.parse(fs.readFileSync(path.join(repo, 'version.json'), 'utf8')); } catch (e) { return {build: 0}; } })();
const local = +fs.readFileSync(path.join(__dirname, 'BUILD'), 'utf8').trim() || 0;
// הקבצים (בלי company.js – הוא של כל חברה בנפרד)
const list = ['index.html', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', ...fs.readdirSync(path.join(SRC, 'lib')).map(f => 'lib/' + f)];
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const out = path.join(repo, 'app');
const inPlace = path.resolve(SRC) === path.resolve(out);   // כשעובדים ישירות בתוך המאגר
if (!inPlace) fs.rmSync(out, {recursive: true, force: true});
const files = [];
let changed = !fs.existsSync(path.join(repo, 'version.json'));
for (const f of list) {
  const b = fs.readFileSync(path.join(SRC, f));
  if (!inPlace) { fs.mkdirSync(path.dirname(path.join(out, f)), {recursive: true}); fs.writeFileSync(path.join(out, f), b); }
  const h = sha(b);
  if (!(prev.files || []).some(x => x.path === f && x.sha256 === h)) changed = true;
  files.push({path: f, sha256: h, size: b.length});
}
const build = changed ? Math.max(prev.build || 0, local) + (prev.build >= local ? 1 : 0) : prev.build;
const v = {build, shell_min: shellMin, date: new Date().toISOString(), notes: changed ? notes : (prev.notes || ''), files};
fs.writeFileSync(path.join(repo, 'version.json'), JSON.stringify(v, null, 2) + '\n');
fs.writeFileSync(path.join(__dirname, 'BUILD'), String(build) + '\n');
console.log(changed ? 'עדכון ' + build + ' מוכן במאגר' : 'אין שינוי בקבצים – העדכון נשאר ' + build);
