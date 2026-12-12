// מעתיק את קבצי האפליקציה (index.html, app.js, lib) לתיקייה app/ לפני הבנייה.
// company.js שמוכנס לבנייה הוא ברירת המחדל; אפשר להחליף אותו גם אחרי ההתקנה (קובץ › טעינת קובץ חברה).
const fs = require('fs'), path = require('path');
// מקור הקבצים: בתיקיית העבודה – התיקייה שמעל; במאגר GitHub – התיקייה app שליד
const SRC = process.env.MERHAV_SRC || (fs.existsSync(path.join(__dirname, '..', 'app', 'app.js')) ? path.join(__dirname, '..', 'app') : path.join(__dirname, '..'));
const OUT = path.join(__dirname, 'app');
fs.rmSync(OUT, {recursive: true, force: true});
fs.mkdirSync(path.join(OUT, 'lib'), {recursive: true});
for (const f of ['index.html', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png']) if (fs.existsSync(path.join(SRC, f))) fs.copyFileSync(path.join(SRC, f), path.join(OUT, f));
for (const f of fs.readdirSync(path.join(SRC, 'lib'))) fs.copyFileSync(path.join(SRC, 'lib', f), path.join(OUT, 'lib', f));
const co = process.env.COMPANY || path.join(SRC, 'company.js');
if (fs.existsSync(co)) fs.copyFileSync(co, path.join(OUT, 'company.js')); else fs.writeFileSync(path.join(OUT, 'company.js'), 'window.HD_COMPANY=null;\n');
const build = +fs.readFileSync(path.join(__dirname, 'BUILD'), 'utf8').trim() || 0;
fs.writeFileSync(path.join(OUT, 'build.json'), JSON.stringify({build}));
console.log('app/ ready · build ' + build + ' · · company file:', co);
