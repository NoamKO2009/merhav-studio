/* מרחב סטודיו – בוט שאלות ותשובות לאתר. עובד בלי שרת: מחפש את התשובה המתאימה לפי מילים בשאלה,
   וכשאין תשובה טובה מעביר לוואטסאפ עם השאלה כבר כתובה. כדי לשנות תשובות, עורכים את הרשימה T למטה. */
(()=>{
'use strict';
const WA='972585888590';
const MAIL='merhavstudio.il@gmail.com';

// btn: d=הורדה, a=פתיחה בדפדפן, w=וואטסאפ, v=סרטון, m=מייל
const T=[
 {k:'מחיר עולה עלות כמה כסף תשלום מנוי חודשי הקמה תמחור שקל ₪ יקר זול',q:'כמה זה עולה?',
  a:'הקמה ומיתוג: <b>₪1,200</b> פעם אחת. מנוי: <b>₪290 לחודש</b>. המחירים לפני מע״מ.<br>זה כולל לוגו, צבעים ומחירון של החברה, קישור אחד לכל המעצבים, עדכונים שוטפים ותמיכה בוואטסאפ. אין התחייבות ארוכה.',btn:'w'},
 {k:'נסיון ניסיון לנסות חינם בחינם דמו הדגמה טעימה לראות',q:'אפשר לנסות בחינם?',
  a:'כן. אפשר להוריד את אפליקציית Windows או לפתוח ישר בדפדפן, ולתכנן מטבח כבר עכשיו. לגרסה עם הלוגו והמחירון שלכם, או להדגמה אישית, כתבו לנו.',btn:'adw'},
 {k:'מה זה בכלל מה עושה תוכנה אפליקציה מערכת כלי מרחב סטודיו בקצרה',q:'מה זה מרחב סטודיו?',
  a:'כלי לתכנון מטבחים בתלת־ממד, למעצבים ולחברות מטבחים. מתכננים מול הלקוח, הוא רואה את המטבח שלו נבנה, ובסוף יוצאים עם תוכנית, רשימת חזיתות לייצור ומחיר לפי המחירון שלכם.',btn:'va'},
 {k:'מי עובד מעצב לקוח מעצבת משתמש איש מכירות',q:'מי עובד עם זה, המעצב או הלקוח?',
  a:'המעצב. אתם מתכננים, והלקוח יושב לידכם או בשיחת וידאו ורואה את המטבח שלו נבנה. בסוף שולחים לו את הסיכום והמחיר.'},
 {k:'התקנה להתקין מתקינים הורדה להוריד הורדתי קובץ exe setup ווינדוס windows חלונות',q:'איך מורידים ומתקינים?',
  a:'לוחצים "הורדה ל־Windows" ופותחים את הקובץ שירד.<br>אם מופיע <b>Windows protected your PC</b>, לוחצים <b>More info</b> ואז <b>Run anyway</b>. זה קורה כי הקובץ עדיין לא חתום דיגיטלית.<br>לוחצים "הבא" עד הסוף, ופותחים את מרחב סטודיו משולחן העבודה.',btn:'d'},
 {k:'מק mac אפל apple מקבוק macbook לינוקס linux כרום chrome',q:'עובד על Mac?',
  a:'כן, דרך הדפדפן. פותחים ב־Chrome, ואפשר ללחוץ על אייקון ההתקנה בצד שורת הכתובת כדי לקבל אייקון משלו. אפליקציה נפרדת יש כרגע רק ל־Windows.',btn:'a'},
 {k:'טאבלט אייפד ipad טלפון נייד סמארטפון אנדרואיד אייפון iphone מכשיר',q:'עובד בטאבלט ובטלפון?',
  a:'כן. פותחים את האתר בדפדפן ולוחצים "לנסות בדפדפן". נוח במיוחד בטאבלט, בביקור אצל הלקוח.',btn:'a'},
 {k:'אינטרנט אופליין בלי חיבור רשת',q:'עובד בלי אינטרנט?',
  a:'אפליקציית Windows עובדת גם בלי אינטרנט. צריך חיבור רק כדי לקבל עדכונים ולשלוח בוואטסאפ.'},
 {k:'עדכון עדכונים מתעדכן גרסה חדשה שיפורים באג באגים תקלה',q:'איך מקבלים עדכונים?',
  a:'אוטומטית. האפליקציה בודקת לבד אם יש עדכון, מורידה אותו ברקע, והוא נכנס בפעם הבאה שפותחים אותה. אם עדכון לא עובד טוב, היא חוזרת לבד לגרסה הקודמת.'},
 {k:'נשמר נשמרים שמירה לשמור פרויקט פרויקטים גיבוי תיקייה איבוד ללכת לאיבוד',q:'איפה נשמרים הפרויקטים?',
  a:'באפליקציית Windows, לכל מעצב יש תיקייה משלו במסמכים, תחת "מרחב סטודיו", עם גיבוי יומי אוטומטי. בדפדפן, הפרויקטים נשמרים בדפדפן של המכשיר, ואפשר לייצא פרויקט לקובץ ולפתוח אותו במחשב אחר.'},
 {k:'כמה מעצבים פרופיל פרופילים משתמשים צוות עובדים כל מעצב קוד אישי',q:'כמה מעצבים יכולים לעבוד?',
  a:'כמה שרוצים. לכל מעצב יש פרופיל משלו, עם אפשרות לקוד אישי, והעבודות של כל אחד נשמרות בנפרד. שם המעצב מופיע גם בסיכום שנשלח ללקוח.'},
 {k:'מחירון מחירים לעדכן לשנות מחיר ניהול אדמין',q:'מי מעדכן את המחירים?',
  a:'אתם, בדף הניהול הנעול בקוד. קובעים מחיר למטר אורך לכל סוג ארון, מחיר למ״ר לכל משטח ותוספות. שומרים קובץ חברה מעודכן, והמחירים החדשים מופיעים אצל כל המעצבים.'},
 {k:'מחייב הצעה הצעת מחיר הערכה סופי',q:'המחיר בסיכום מחייב אותנו?',
  a:'לא. בסיכום מופיעה הערה שאתם כותבים, למשל שהמחיר הוא הערכה ראשונית ונקבע סופית אחרי מדידה בשטח.'},
 {k:'נגרייה נגר ייצור מפעל חזיתות רשימה שרטוט מידות דלתות מגירות סיכום',q:'הנגרייה יכולה לעבוד מהסיכום?',
  a:'הסיכום כולל רשימת חזיתות עם מידה, גוון וגימור לכל דלת ומגירה, טבלת ידיות ושרטוט חזית לכל קיר. כדאי לאמת מידות בשטח לפני ייצור, כמו בכל תכנון.'},
 {k:'pdf פי די אף להדפיס הדפסה',q:'אפשר לשמור PDF?',
  a:'כן. באפליקציית Windows שומרים PDF של הסיכום בלחיצה, והוא נשמר בתיקייה של המעצב. בדפדפן אפשר להדפיס או לשמור PDF דרך ההדפסה.'},
 {k:'וואטסאפ ווצאפ whatsapp לשלוח שליחה ללקוח',q:'איך שולחים ללקוח?',
  a:'בסיכום לוחצים "שליחה ללקוח". נפתח וואטסאפ עם הודעה מוכנה: מידות, תוכנית ומחיר, עם השם שלכם בסוף.'},
 {k:'לוגו מיתוג מותג צבע צבעים שם החברה ממותג משלנו כתובת אתר',q:'אפשר עם הלוגו שלנו?',
  a:'כן. אנחנו מכינים לכם גרסה עם הלוגו, צבע המותג, פרטי העסק והמחירון שלכם, ומעלים אותה לכתובת משלכם או לאתר הקיים.',btn:'w'},
 {k:'גוונים גוון צבע צבעים גימור גימורים ידיות ידית חומר',q:'אילו גוונים וגימורים יש?',
  a:'33 גווני ארונות בשמות, וגם כל צבע שתבחרו. 25 גווני קירות, 7 גימורים (מט, מבריק, פורניר, פלוטד, זכוכית ועוד) ו־17 סוגי אבן ומשטחי עבודה. ידיות לפי ארון: סוג, כיוון וגוון.'},
 {k:'סלון חדר שינה ארון בגדים רק מטבח מטבחים אמבטיה רהיטים',q:'זה רק למטבחים?',
  a:'המטבח הוא העיקר, אבל יש גם קטלוג לסלון ולחדר שינה, כולל ארונות בגדים. בקטלוג יש 73 פריטים.'},
 {k:'מחליף שרטוט מקצועית אוטוקאד autocad קאד תוכנת תוכנה אחרת',q:'זה מחליף תוכנת שרטוט?',
  a:'זה כלי לתכנון מהיר ולמכירה מול הלקוח, עם רשימת חזיתות ושרטוט חזית לכל קיר. בפרויקט מורכב אפשר להמשיך לתוכנה שלכם עם המידות מהסיכום.'},
 {k:'קשה ללמוד למידה הדרכה מסובך פשוט זמן ללמוד',q:'קשה ללמוד?',
  a:'לא. גוררים ארונות לקיר ומשנים מידות וגוונים בלחיצה. רוב המעצבים מתכננים מטבח ראשון תוך דקות. ונשמח לעשות איתכם הדרכה קצרה.',btn:'w'},
 {k:'עברית שפה אנגלית',q:'יש עברית?',
  a:'כן, הכל בעברית מלאה.'},
 {k:'תמיכה עזרה שירות בעיה לא עובד נתקע קשר טלפון מספר לדבר נציג אדם בן אדם שלכם אליכם ליצור',q:'איך מדברים איתכם?',
  a:'בוואטסאפ או בטלפון <a href="tel:+972585888590" dir="ltr">058-588-8590</a>, או במייל <a href="mailto:'+MAIL+'" dir="ltr">'+MAIL+'</a>.',btn:'wm'},
 {k:'בטוח אבטחה פרטיות וירוס אנטי וירוס protected אזהרה חתום',q:'הקובץ בטוח?',
  a:'כן. האזהרה של Windows מופיעה כי הקובץ עדיין לא חתום דיגיטלית, וזה קורה בהרבה תוכנות חדשות. לוחצים <b>More info</b> ואז <b>Run anyway</b>.'},
 {k:'תלת ממד תלת־ממד 3d סיור תאורה לילה הדמיה',q:'מה רואים בתלת־ממד?',
  a:'את כל המטבח בתלת־ממד, עם סיור בגובה העיניים כאילו הוא כבר בנוי, תאורה ומצב לילה, וחזית לכל קיר עם מידות.',btn:'v'},
];
const START=['כמה זה עולה?','אפשר לנסות בחינם?','איך מורידים ומתקינים?','עובד על Mac?','אפשר עם הלוגו שלנו?','איך מדברים איתכם?'];

const PRE=/^(ו|ה|ב|ל|מ|ש|כ|וה|וב|ול|ומ|וש|שה|שב|של|מה|כש)(?=[א-ת]{2,})/;
const STOP=new Set('זה את של יש אפשר עם על לא כן אני אתם הוא היא גם רק אם או זאת'.split(' '));
const norm=s=>String(s).toLowerCase().replace(/[״"'׳?!.,:;()\-־]/g,' ').split(/\s+/).filter(w=>w&&!STOP.has(w));
const stem=w=>[w,w.replace(PRE,''),w.replace(/^(ו|ה|ב|ל|מ|ש|כ)/,'')];
const IDX=T.map(t=>({t,words:new Set(norm(t.k+' '+t.q).flatMap(stem))}));
function find(text){
  const ws=norm(text);let best=null,bs=0;
  for(const it of IDX){let s=0;for(const w of ws){if(w.length<2)continue;const v=stem(w);
    if(v.some(x=>it.words.has(x)))s+=1+(w.length>3?.5:0);
    else if(w.length>3&&[...it.words].some(x=>x.length>3&&(x.startsWith(w.slice(0,4))||w.startsWith(x.slice(0,4)))))s+=.6;}
    if(s>bs){bs=s;best=it.t}}
  return bs>=1?best:null;
}

const css=`#mbot,#mbot *{box-sizing:border-box}
#mbotB{position:fixed;left:20px;bottom:20px;z-index:60;width:60px;height:60px;border-radius:50%;border:0;cursor:pointer;background:linear-gradient(135deg,#e7c999,#b98a52);color:#16171b;box-shadow:0 10px 30px rgba(0,0,0,.35);display:grid;place-items:center;transition:transform .2s}
#mbotB:hover{transform:scale(1.06)}#mbotB svg{width:28px;height:28px}
#mbotB i{position:absolute;top:-2px;right:-2px;width:16px;height:16px;border-radius:50%;background:#25d366;border:3px solid #fff}
#mbotT{position:fixed;left:90px;bottom:30px;z-index:60;background:#fff;color:#16171b;padding:10px 14px;border-radius:14px;font-family:inherit;font-size:14px;font-weight:600;line-height:1.3;box-shadow:0 8px 24px rgba(0,0,0,.2);cursor:pointer;animation:mbIn .4s}
#mbotW{position:fixed;left:20px;bottom:92px;z-index:61;width:370px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 120px);display:flex;flex-direction:column;background:#f6f2ea;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.4);direction:rtl;animation:mbIn .25s;font-family:inherit}
#mbotW[hidden],#mbotT[hidden]{display:none}
@keyframes mbIn{from{opacity:0;transform:translateY(12px)}}
.mbH{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#16171b;color:#fff}
.mbH b{display:block;font-size:15px}.mbH small{color:#9fd8a8;font-size:12px}
.mbH .lg{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#e7c999,#b98a52);display:grid;place-items:center;color:#16171b;font-weight:800}
.mbH button{margin-inline-start:auto;background:none;border:0;color:#fff;font-size:22px;cursor:pointer;opacity:.7}
.mbL{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px}
.mbM{max-width:86%;padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.55;color:#1d1e22}
.mbM.b{background:#fff;align-self:flex-start;border-bottom-right-radius:4px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.mbM.u{background:#e9d6b4;align-self:flex-end;border-bottom-left-radius:4px}
.mbM a{color:#8a5d22}
.mbA{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:92%}
.mbA button,.mbA a{font-family:inherit;font-size:13px;font-weight:600;line-height:1;padding:9px 12px;border-radius:999px;border:1px solid #c9a46d;background:#fff;color:#6b4a1c;cursor:pointer;text-decoration:none}
.mbA .g{background:#1f9d55;border-color:#1f9d55;color:#fff}.mbA .k{background:#16171b;border-color:#16171b;color:#e7c999}
.mbF{display:flex;gap:8px;padding:10px;background:#fff;border-top:1px solid #eadfcd}
.mbF input{flex:1;border:1px solid #e1d5c1;border-radius:999px;padding:11px 14px;font-family:inherit;font-size:16px;outline:none;direction:rtl;background:#fff;color:#1d1e22;box-shadow:none}
.mbF input::placeholder{color:#9a8f80}
.mbF input:focus{border-color:#c9a46d}
.mbF button{width:44px;height:44px;border-radius:50%;border:0;background:#16171b;color:#e7c999;cursor:pointer;display:grid;place-items:center}
.mbDots{display:inline-flex;gap:4px}.mbDots i{width:6px;height:6px;border-radius:50%;background:#b9a17c;animation:mbD 1s infinite}.mbDots i:nth-child(2){animation-delay:.15s}.mbDots i:nth-child(3){animation-delay:.3s}
@keyframes mbD{50%{opacity:.3;transform:translateY(-3px)}}
@media(max-width:520px){#mbotW{left:8px;right:8px;width:auto;bottom:84px;height:calc(100vh - 100px)}#mbotB{left:14px;bottom:14px}#mbotT{left:82px;bottom:24px}}`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);

const root=document.createElement('div');root.id='mbot';
root.innerHTML=`<button id="mbotB" aria-label="שאלות? צ'אט עם מרחב סטודיו"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><i></i></button>
<div id="mbotT" hidden>יש שאלות? אני כאן 👋</div>
<div id="mbotW" hidden role="dialog" aria-label="צ'אט מרחב סטודיו">
 <div class="mbH"><span class="lg">מ</span><span><b>מרחב סטודיו</b><small>● עונים מיד</small></span><button aria-label="סגירה">×</button></div>
 <div class="mbL" aria-live="polite"></div>
 <form class="mbF"><input placeholder="כתבו שאלה…" aria-label="שאלה" autocomplete="off"><button aria-label="שליחה"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="transform:scaleX(-1)"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg></button></form>
</div>`;
document.body.append(root);
const $=s=>root.querySelector(s),L=$('.mbL'),W=$('#mbotW'),B=$('#mbotB'),Tip=$('#mbotT'),inp=$('.mbF input');
const waLink=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);
let lastQ='',started=false;

function msg(h,who){const d=document.createElement('div');d.className='mbM '+who;d.innerHTML=h;L.append(d);L.scrollTop=L.scrollHeight;return d}
function actions(list){const d=document.createElement('div');d.className='mbA';
  for(const x of list){let e;if(x.href){e=document.createElement('a');e.href=x.href;if(/^http/.test(x.href)){e.target='_blank';e.rel='noopener'}}else{e=document.createElement('button');e.type='button';e.onclick=x.on}
    e.textContent=x.t;if(x.c)e.className=x.c;d.append(e)}
  L.append(d);L.scrollTop=L.scrollHeight}
const go=sel=>()=>{close();const el=document.querySelector(sel);if(el)el.scrollIntoView({behavior:'smooth'})};
const BTN={
 d:{t:'⬇ הורדה ל־Windows',c:'k',on:go('#download')},
 a:{t:'פתיחה בדפדפן',href:'app/'},
 v:{t:'▶ לצפות בסרטון',on:()=>{close();const v=document.getElementById('v');if(v){v.scrollIntoView({behavior:'smooth',block:'center'});document.getElementById('vp')?.click()}}},
 w:{t:'וואטסאפ',c:'g',href:null},
 m:{t:'מייל',href:'mailto:'+MAIL},
};
function chips(){actions(START.map(q=>({t:q,on:()=>ask(q)})))}
function reply(text){
  const t=find(text);
  if(t){msg(t.a,'b');const bs=(t.btn||'').split('').map(c=>c==='w'?{...BTN.w,href:waLink('שלום, '+text)}:BTN[c]).filter(Boolean);
    actions([...bs,{t:'עוד שאלה',on:chips}]);}
  else{msg('לא בטוח שהבנתי. אפשר לבחור שאלה מהרשימה, או לשלוח לנו את השאלה בוואטסאפ ונענה בהקדם.','b');
    actions([{t:'שליחה בוואטסאפ',c:'g',href:waLink('שלום, יש לי שאלה על מרחב סטודיו: '+text)},{t:'שאלות נפוצות',on:chips}]);}
}
function ask(text){text=String(text).trim();if(!text)return;lastQ=text;msg(text.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c])),'u');
  const ty=msg('<span class="mbDots"><i></i><i></i><i></i></span>','b');setTimeout(()=>{ty.remove();reply(text)},550)}
function open(){W.hidden=false;Tip.hidden=true;sessionStorage.setItem('mbotSeen','1');
  if(!started){started=true;msg('שלום! 👋 אני הבוט של מרחב סטודיו. אפשר לשאול אותי כל שאלה על התוכנה, או לבחור מהרשימה:','b');chips()}
  if(matchMedia('(min-width:521px)').matches)setTimeout(()=>inp.focus(),50)}
function close(){W.hidden=true}
B.onclick=()=>W.hidden?open():close();Tip.onclick=open;$('.mbH button').onclick=close;
$('.mbF').onsubmit=e=>{e.preventDefault();const v=inp.value;inp.value='';ask(v)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!W.hidden)close()});
if(!sessionStorage.getItem('mbotSeen'))setTimeout(()=>{if(W.hidden)Tip.hidden=false},6000);
window.merhavBot={ask,open,find};
})();
