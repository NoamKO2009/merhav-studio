{
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nis=n=>'₪'+Math.round(n||0).toLocaleString('he-IL');
const uid=()=>Math.random().toString(36).slice(2,9);
const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)};
const T=window.THREE;
if(!T){$('load').textContent='ספריית התלת־ממד לא נטענה. נסו לרענן את הדף.';throw new Error('no three')}

/* ---------- catalog ---------- */
const TYPES={base:'ארון תחתון',wall:'ארון עליון',fridge:'מקרר',oven:'תנור וכיריים',sink:'כיור',dish:'מדיח כלים',island:'אי מטבח',table:'שולחן',chair:'כיסא',stool:'כיסא בר',sofa:'ספה',arm:'כורסה',coffee:'שולחן קפה',tv:'מזנון וטלוויזיה',rug:'שטיח',bed:'מיטה',wardrobe:'ארון בגדים',night:'שידה',desk:'שולחן כתיבה',lamp:'מנורה תלויה',floor:'מנורה עומדת',spot:'ספוט תקרה',ring:'מנורת טבעת',tall:'ארון גבוה',tower:'מגדל תנור',panel:'חיפוי פלוטד',plant:'עציץ',shelf:'כוננית',art:'תמונת קיר',mirror:'מראה',hob:'כיריים (משטח)',hood:'קולט אדים',bin:'פח אשפה',acc:'אביזר לשיש',box:'מוצר כללי'};
const CAT=[
 {g:'מטבח',t:'base',n:'ארון תחתון 60',w:60,d:60,h:90,e:0,c:'#e9e3d8'},
 {g:'מטבח',t:'base',n:'ארון מגירות 40',w:40,d:60,h:90,e:0,c:'#e9e3d8',dr:1},
 {g:'מטבח',t:'wall',n:'ארון עליון 60',w:60,d:35,h:70,e:145,c:'#f2eee7'},
 {g:'מטבח',t:'wall',n:'ארון עליון זכוכית',w:60,d:35,h:70,e:145,c:'#2b2d30',p:{fin:'smoked',hd:'none'}},
 {g:'מטבח',t:'tower',n:'מגדל תנור + מיקרו',w:60,d:60,h:220,e:0,c:'#d8d1c8',p:{hd:'none'}},
 {g:'מטבח',t:'tall',n:'ארון גבוה (מזווה)',w:60,d:60,h:220,e:0,c:'#d8d1c8',p:{hd:'none'}},
 {g:'מטבח',t:'fridge',n:'מקרר',w:70,d:70,h:185,e:0,c:'#c3c7cc'},
 {g:'מטבח',t:'oven',n:'תנור + כיריים',w:60,d:60,h:90,e:0,c:'#e9e3d8'},
 {g:'מטבח',t:'sink',n:'כיור',w:80,d:60,h:90,e:0,c:'#e9e3d8'},
 {g:'מטבח',t:'sink',n:'כיור כפול',w:100,d:60,h:90,e:0,c:'#e9e3d8',p:{sk:'steel2',fc:'black'}},
 {g:'מטבח',t:'dish',n:'מדיח כלים',w:60,d:60,h:90,e:0,c:'#c3c7cc'},
 {g:'מטבח',t:'island',n:'אי מטבח',w:200,d:100,h:92,e:0,c:'#2f3a45'},
 {g:'מטבח',t:'stool',n:'כיסא בר',w:44,d:46,h:98,e:0,c:'#cdb59a'},
 {g:'מטבח',t:'stool',n:'כיסא בר עץ ללא גב',w:40,d:40,h:66,e:0,c:'#b98a5a',p:{sv:'wood'}},
 {g:'מטבח',t:'stool',n:'כיסא בר מסתובב',w:46,d:46,h:92,e:0,c:'#3c4148',p:{sv:'swivel'}},
 {g:'מטבח',t:'stool',n:'כיסא בר מרופד עם גב',w:44,d:48,h:100,e:0,c:'#cdbfae',p:{sv:'back'}},
 {g:'מטבח',t:'stool',n:'כיסא בר תעשייתי',w:40,d:40,h:90,e:0,c:'#8a5a36',p:{sv:'metal'}},
 {g:'מטבח',t:'table',n:'שולחן אוכל',w:180,d:90,h:75,e:0,c:'#a8784a'},
 {g:'מטבח',t:'chair',n:'כיסא אוכל',w:45,d:50,h:85,e:0,c:'#3c4148'},
 {g:'סלון',t:'sofa',n:'ספה תלת',w:230,d:95,h:82,e:0,c:'#8792a0'},
 {g:'סלון',t:'arm',n:'כורסה',w:85,d:85,h:85,e:0,c:'#b98a63'},
 {g:'סלון',t:'coffee',n:'שולחן קפה',w:110,d:60,h:40,e:0,c:'#a8784a'},
 {g:'סלון',t:'tv',n:'מזנון + טלוויזיה',w:180,d:42,h:50,e:0,c:'#2b2e33'},
 {g:'סלון',t:'rug',n:'שטיח',w:240,d:170,h:1,e:0,c:'#c9b79c'},
 {g:'סלון',t:'shelf',n:'כוננית ספרים',w:80,d:35,h:180,e:0,c:'#f0ece5'},
 {g:'שינה',t:'bed',n:'מיטה זוגית',w:160,d:205,h:50,e:0,c:'#a7b4bd'},
 {g:'שינה',t:'wardrobe',n:'ארון בגדים',w:200,d:60,h:236,e:0,c:'#f1ede6'},
 {g:'שינה',t:'night',n:'שידת לילה',w:45,d:40,h:50,e:0,c:'#a8784a'},
 {g:'שינה',t:'desk',n:'שולחן כתיבה',w:120,d:60,h:75,e:0,c:'#d8c4a6'},
 {g:'תאורה',t:'lamp',n:'מנורה תלויה',w:38,d:38,h:30,e:175,c:'#1f2226'},
 {g:'תאורה',t:'lamp',n:'מנורת כדור',w:35,d:35,h:35,e:170,c:'#f4f1ea',p:{ls:'globe'}},
 {g:'תאורה',t:'lamp',n:'מנורה לינארית',w:120,d:12,h:8,e:180,c:'#1f2226',p:{ls:'linear',lt:'neutral'}},
 {g:'תאורה',t:'floor',n:'מנורה עומדת',w:40,d:40,h:165,e:0,c:'#e8dfd0'},
 {g:'תאורה',t:'ring',n:'מנורת טבעת תקרה',w:60,d:60,h:6,e:252,c:'#ffffff'},
 {g:'כללי',t:'panel',n:'חיפוי עץ פלוטד',w:60,d:3,h:258,e:0,c:'#c9a77c',p:{fin:'oak'}},
 {g:'תאורה',t:'spot',n:'ספוט תקרה',w:12,d:12,h:4,e:256,c:'#f4f2ee'},
 {g:'כללי',t:'plant',n:'עציץ',w:45,d:45,h:120,e:0,c:'#d9d2c6'},
 {g:'מטבח',t:'tall',n:'ויטרינה גבוהה מוארת',w:60,d:45,h:220,e:0,c:'#2b2d30',p:{fin:'smoked',hd:'none'}},
 {g:'מטבח',t:'fridge',n:'מקרר אינטגרלי (חזית ארון)',w:60,d:60,h:220,e:0,c:'#e9e3d8',p:{fv:'int',hd:'none'}},
 {g:'מטבח',t:'dish',n:'מדיח אינטגרלי',w:60,d:60,h:90,e:0,c:'#e9e3d8',p:{di:1}},
 {g:'מטבח',t:'bin',n:'פח דוושה עגול נירוסטה',w:30,d:30,h:65,e:0,c:'#c9cdd2',p:{bv:'round'}},
 {g:'מטבח',t:'bin',n:'פח מגע מרובע שחור',w:40,d:30,h:72,e:0,c:'#1d1e20',p:{bv:'square'}},
 {g:'מטבח',t:'bin',n:'פח מחזור כפול',w:50,d:34,h:70,e:0,c:'#e8e4dd',p:{bv:'dual'}},
 {g:'מטבח',t:'acc',n:'מכונת אספרסו',w:30,d:36,h:38,e:0,c:'#c9cdd2',p:{av:'coffee'}},
 {g:'מטבח',t:'acc',n:'מכונת קפסולות',w:15,d:38,h:28,e:0,c:'#1d1e20',p:{av:'capsule'}},
 {g:'מטבח',t:'acc',n:'מיקרוגל',w:48,d:36,h:28,e:0,c:'#d5d8dc',p:{av:'mw'}},
 {g:'מטבח',t:'acc',n:'טוסטר',w:30,d:18,h:19,e:0,c:'#efe9df',p:{av:'toaster'}},
 {g:'מטבח',t:'acc',n:'מיקסר',w:24,d:36,h:36,e:0,c:'#b8453a',p:{av:'mixer'}},
 {g:'מטבח',t:'acc',n:'בלנדר',w:18,d:20,h:42,e:0,c:'#1d1e20',p:{av:'blender'}},
 {g:'מטבח',t:'acc',n:'סיר טיגון באוויר',w:28,d:36,h:32,e:0,c:'#1d1e20',p:{av:'airfryer'}},
 {g:'מטבח',t:'acc',n:'קומקום מעוצב',w:22,d:18,h:25,e:0,c:'#efe9df',p:{av:'kettle'}},
 {g:'מטבח',t:'acc',n:'קערת פירות',w:30,d:30,h:12,e:0,c:'#a8784a',p:{av:'bowl'}},
 {g:'מטבח',t:'acc',n:'קרשי חיתוך מעץ',w:40,d:10,h:45,e:0,c:'#b98a5a',p:{av:'boards'}},
 {g:'מטבח',t:'acc',n:'אגרטל עם ענפים',w:16,d:16,h:55,e:0,c:'#d8d2c8',p:{av:'vase'}},
 {g:'מטבח',t:'hob',n:'אינדוקציה 60',w:60,d:52,h:1,e:0,c:'#111214',p:{ck:'ind'}},
 {g:'מטבח',t:'hob',n:'אינדוקציה Flex 80',w:80,d:52,h:1,e:0,c:'#111214',p:{ck:'flex'}},
 {g:'מטבח',t:'hob',n:'אינדוקציה עם קולט מובנה 83',w:83,d:52,h:1,e:0,c:'#111214',p:{ck:'down'}},
 {g:'מטבח',t:'hob',n:'כיריים גז 75',w:75,d:52,h:1,e:0,c:'#111214',p:{ck:'gas'}},
 {g:'מטבח',t:'hood',n:'קולט ארובה נירוסטה',w:90,d:50,h:8,e:150,c:'#9ea3a8',p:{hv:'chimney'}},
 {g:'מטבח',t:'hood',n:'קולט אי תלוי',w:90,d:60,h:8,e:165,c:'#1d1e20',p:{hv:'island'}},
 {g:'מטבח',t:'hood',n:'קולט ארובה זכוכית שחורה',w:90,d:48,h:8,e:150,c:'#1d1e20',p:{hv:'glass'}},
 {g:'מטבח',t:'fridge',n:'מקרר דלתות צרפתיות',w:90,d:72,h:182,e:0,c:'#c3c7cc',p:{fv:'french'}},
 {g:'מטבח',t:'fridge',n:'מקרר צד־לצד',w:91,d:72,h:178,e:0,c:'#2e3135',p:{fv:'side'}},
 {g:'מטבח',t:'fridge',n:'מקרר רטרו',w:60,d:68,h:153,e:0,c:'#9cc3b8',p:{fv:'retro'}},
 {g:'מטבח',t:'fridge',n:'מקרר יין',w:60,d:57,h:88,e:0,c:'#1d1e20',p:{fv:'wine'}},
 {g:'מטבח',t:'oven',n:'תנור + אינדוקציה עם קולט',w:90,d:60,h:90,e:0,c:'#e9e3d8',p:{ck:'down',ov:'steel'}},
 {g:'תאורה',t:'lamp',n:'שלישיית מנורות לאי',w:150,d:30,h:28,e:175,c:'#1f2226',p:{ls:'trio',lt:'warm'}},
 {g:'כללי',t:'panel',n:'חיפוי שיש לקיר',w:120,d:3,h:258,e:0,c:'#f2efe9',p:{pv:'marble',topF:'calacatta'}},
 {g:'כללי',t:'panel',n:'חיפוי אקוסטי סלאטים',w:120,d:4,h:258,e:0,c:'#c9a77c',p:{pv:'slat'}},
 {g:'כללי',t:'panel',n:'חיפוי אבן טבעית',w:120,d:4,h:258,e:0,c:'#b9ad9c',p:{pv:'stone'}},
 {g:'כללי',t:'panel',n:'קיר מיקרוסמנט',w:150,d:2,h:258,e:0,c:'#cfc6b8',p:{pv:'micro'}},
 {g:'סלון',t:'art',n:'תמונת קיר',w:100,d:3,h:70,e:120,c:'#b5654a'},
 {g:'סלון',t:'mirror',n:'מראה עגולה',w:70,d:3,h:70,e:130,c:'#c8a046'},
];
const FLOORS={porcelain:'פורצלן מבריק 80×80',oak:'פרקט אלון',walnut:'פרקט כהה',tile:'אריחים',terrazzo:'טרצו',concrete:'בטון'};
const mk=(c,x,y,rot,ex)=>({id:uid(),t:c.t,name:c.n,w:c.w,d:c.d,h:c.h,elev:c.e,color:c.c,dr:c.dr||0,x,y,rot:rot||0,price:0,store:'',url:'',img:'',...(c.p||{}),...ex});
const C=n=>CAT.find(c=>c.n===n);
function sample(){
  const G='#d8d1c8',cab={hd:'none',dr:1,store:'נגרייה',color:G},k=[];
  k.push(mk(C('מקרר'),35,35,0,{color:'#f3f3f1',price:6490,store:'מחסני חשמל'}));
  k.push(mk(C('ארון עליון 60'),35,30,0,{w:70,d:60,h:58,elev:190,...cab,dr:0,price:900}));
  k.push(mk(C('מגדל תנור + מיקרו'),100,30,0,{h:248,...cab,dr:0,price:5900}));
  let x=130;[[60,'ארון מגירות 40',1800],[60,'ארון מגירות 40',1800],[80,'כיור',2100],[60,'ארון מגירות 40',1800],[80,'ארון מגירות 40',2200]].forEach(([w,n,p])=>{const c=C(n);k.push(mk(c,x+w/2,30,0,{w,...cab,price:p,...(c.t==='sink'?{dr:0,sk:'integ',fc:'chrome'}:{})}));x+=w});
  k.push(mk(C('ארון עליון 60'),160,17.5,0,{h:100,elev:148,...cab,dr:0,price:950}));
  [220,280,340,400].forEach(cx=>k.push(mk(C('ארון עליון זכוכית'),cx,17.5,0,{h:100,elev:148,price:1650,store:'נגרייה'})));
  k.push(mk(C('ארון עליון 60'),450,17.5,0,{w:40,h:100,elev:148,...cab,dr:0,price:800}));
  k.push(mk(C('אי מטבח'),350,220,0,{w:240,d:100,color:G,hd:'none',wf:1,cook:1,price:9800,store:'נגרייה'}));
  [320,385].forEach(cx=>k.push(mk(C('כיסא בר'),cx,292,180,{price:690,store:'חנות רהיטים'})));
  k.push(mk(C('מנורה לינארית'),350,215,0,{w:130,d:8,h:6,elev:182,price:1290,lt:'neutral'}));
  k.push(mk(C('מנורת טבעת תקרה'),170,210,0,{price:890,lt:'neutral'}));
  k.push(mk(C('חיפוי עץ פלוטד'),1.5,230,270,{w:80,price:1100}));
  return {cur:0,night:true,rooms:[
   {name:'מטבח',W:470,D:430,floor:'porcelain',wall:'#f4f2ef',topF:'taj',splash:true,items:k},
   {name:'סלון',W:560,D:460,floor:'walnut',wall:'#ebe6df',topF:'quartz',items:[mk(C('שטיח'),280,240),mk(C('ספה תלת'),280,360,180,{price:5400}),mk(C('כורסה'),110,220,90,{price:1890}),mk(C('שולחן קפה'),280,235,0,{price:690}),mk(C('מזנון + טלוויזיה'),280,24,0,{price:1290}),mk(C('כוננית ספרים'),510,20,0,{price:450}),mk(C('עציץ'),40,420),mk(C('מנורה תלויה'),280,235),mk(C('תמונת קיר'),280,458.5,180,{w:140,h:80,price:450}),mk(C('מנורה עומדת'),60,330,0,{price:690})]},
   {name:'חדר שינה',W:420,D:420,floor:'oak',wall:'#ece8e2',topF:'quartz',items:[mk(C('מיטה זוגית'),210,105,0,{price:2900}),mk(C('שידת לילה'),100,22),mk(C('שידת לילה'),320,22),mk(C('ארון בגדים'),210,388,180,{price:3400}),mk(C('עציץ'),390,240),mk(C('תמונת קיר'),210,1.5,0,{w:110,h:65,elev:120,price:450}),mk(C('שטיח'),210,170,0,{w:240,d:170,c:'#d8cbb8',color:'#d8cbb8'})]}]};
}
/* storage (browser or desktop files) + designer profiles */
const DSK=(window.merhavDesktop&&typeof merhavDesktop.get==='function')?merhavDesktop:null;
const ST={get(k){try{return DSK?DSK.get(k):localStorage.getItem(k)}catch(e){return null}},set(k,v){if(DSK){if(DSK.set(k,v)===false)throw new Error('disk');return}localStorage.setItem(k,v)},del(k){try{DSK?DSK.del(k):localStorage.removeItem(k)}catch(e){}}};
let DS;try{DS=JSON.parse(ST.get('hd3who'))}catch(e){}
if(!DS||!Array.isArray(DS.list))DS={list:[],cur:''};
const ME=DS.list.find(d=>d.id===DS.cur)||null,SKEY=ME?'hd3:'+ME.id:'hd3';
const saveDS=()=>{try{ST.set('hd3who',JSON.stringify(DS))}catch(e){}};
let S;try{S=JSON.parse(ST.get(SKEY))}catch(e){}
const FIRST=!S||!Array.isArray(S?.rooms)||!S.rooms.length;if(!S||!Array.isArray(S.rooms)||!S.rooms.length)S=sample();
S.rooms.forEach(r=>{r.topF=r.topF||'quartz'});S.tex=S.tex||{};setTimeout(()=>{if(S.seatFix>=2)return;S.seatFix=2;let n=0;S.rooms.forEach(r=>r.items.forEach(it=>{if(faceSeat(it,r))n++}));if(n){buildItems();save();toast('תוקן כיוון של '+n+' כיסאות – עכשיו הם פונים אל השולחן/האי')}},0);
let sel=null,hist=[];const msel=new Set();
const SI=()=>R().items.filter(i=>msel.has(i.id));
const LIT=['lamp','spot','ring'];
const R=()=>S.rooms[S.cur];
let triNeed=true;const save=()=>{triNeed=true;try{ST.set(SKEY,JSON.stringify(S));if(ME){ME.n=S.rooms.length;ME.at=Date.now();clearTimeout(save._d);save._d=setTimeout(saveDS,800)}}catch(e){toast(DSK?'השמירה לקובץ נכשלה – בדקו שיש מקום פנוי בדיסק':'השמירה בדפדפן נכשלה (אולי יש יותר מדי תמונות)')}};
let fut=[];const updUR=()=>{const u=document.getElementById('undo'),r=document.getElementById('redo');if(u)u.classList.toggle('dis',!hist.length);if(r){r.classList.toggle('dis',!fut.length)}};
const snap=()=>{hist.push(JSON.stringify(S));if(hist.length>80)hist.shift();fut=[];setTimeout(updUR,0)};
const foot=it=>(it.rot%180)?[it.d,it.w]:[it.w,it.d];
const clamp=it=>{const[fw,fd]=foot(it),r=R();it.x=Math.min(Math.max(it.x,fw/2),r.W-fw/2);it.y=Math.min(Math.max(it.y,fd/2),r.D-fd/2)};
const AVRE=[['capsule',/קפסול|capsule|nespresso|נספרסו|dolce gusto|dolce|lavazza a modo|ורטו|vertuo/],['coffee',/מכונת קפה|מכונות קפה|אספרסו|espresso|coffee.?machine|coffee.?maker|barista|בריסטה|delonghi|דלונגי|קפה טחון|bean/],['kettle',/קומקום|kettle/],['toaster',/טוסטר|toaster/],['mw',/מיקרוגל|microwave/],['mixer',/מיקסר|mixer|kitchenaid|קיטשן/],['blender',/בלנדר|blender|מעבד מזון|food processor|נוטריבולט/],['airfryer',/סיר טיגון|air ?fryer|אייר פרייר|נינג'ה|ninja/]];
const guessV=n=>{n=(n||'').toLowerCase();for(const[v,re]of AVRE)if(re.test(n))return v;return null};
const guess=n=>{n=(n||'').toLowerCase();if(guessV(n))return 'acc';const m=[['hood',/קולט|hood/],['hob',/^(?!.*(תנור|oven)).*(אינדוקציה|induction|כיריים)/],['bin',/פח אשפה|פח |trash|bin\b/],['mirror',/מראה|mirror/],['art',/תמונה|פוסטר|poster|canvas|הדפס/],['wardrobe',/ארון בגדים|wardrobe|pax/],['wall',/ארון עליון|ארון תלוי|wall cabinet/],['fridge',/מקרר|refrigerator|fridge|מקפיא/],['dish',/מדיח|dishwasher/],['oven',/תנור|כיריים|oven|cooktop|hob|range|גז/],['sink',/כיור|sink|ברז/],['island',/אי מטבח|island/],['stool',/בר|stool|שרפרף/],['coffee',/שולחן קפה|שולחן סלון|coffee/],['desk',/שולחן כתיבה|desk|שולחן מחשב/],['table',/שולחן|table/],['chair',/כיסא|כסא|chair/],['arm',/כורסה|כורסא|armchair/],['sofa',/ספה|sofa|couch/],['tv',/מזנון|טלוויזיה|tv/],['rug',/שטיח|rug|carpet/],['bed',/מיטה|bed|מזרן/],['night',/שידה|nightstand|commode|dresser/],['shelf',/כוננית|מדף|shelf|bookcase/],['lamp',/מנורה|lamp|pendant|גוף תאורה/],['plant',/עציץ|צמח|plant/],['base',/ארון|cabinet|מגירות|drawer/]];for(const[t,re]of m)if(re.test(n))return t;return 'box'};

/* ---------- three setup ---------- */
const stage=$('stage');
const rn=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});
rn.setPixelRatio(Math.min(2,devicePixelRatio));rn.outputEncoding=T.sRGBEncoding;rn.toneMapping=T.ACESFilmicToneMapping;rn.toneMappingExposure=1.05;
rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;rn.physicallyCorrectLights=false;
stage.appendChild(rn.domElement);$('load').remove();
const scene=new T.Scene();
const pmrem=new T.PMREMGenerator(rn);const ENV=pmrem.fromScene(new T.RoomEnvironment(),0.04).texture;scene.environment=ENV;
const cam=new T.PerspectiveCamera(42,1,5,8000);
const hemi=new T.HemisphereLight(0xffffff,0x6b5a48,.35);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff1dc,1.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0004;sun.shadow.normalBias=1.2;sun.shadow.radius=4;scene.add(sun,sun.target);
let roomG=null,itemsG=new T.Group(),splashG=new T.Group(),nightLights=[];scene.add(itemsG,splashG);

/* textures */
function ctex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=rn.capabilities.getMaxAnisotropy();return t}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const noise=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.5?0:255},${rnd()<.5?0:255},${rnd()<.5?0:255},${a*rnd()})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}};
const FT={};
const FLT={p6060:{n:'אריחים 60×60 בז׳',tw:60,th:60,c:[226,217,202],gr:'#b8ad9c',v:6,vein:2},p12060:{n:'פורצלן 60×120 אפור בהיר',tw:120,th:60,c:[214,212,207],gr:'#a9a6a0',v:5,vein:3,st:.5},
 p120:{n:'פורצלן ענק 120×120 שיש לבן',tw:120,th:120,c:[240,238,234],gr:'#c8c4bc',v:3,vein:6,dark:1},p8080g:{n:'פורצלן 80×80 אפור',tw:80,th:80,c:[170,168,164],gr:'#8e8c88',v:6,vein:0},
 anth:{n:'אנתרציט 60×120',tw:120,th:60,c:[72,73,76],gr:'#3a3b3e',v:5,vein:0,st:.33},wlong:{n:'פורצלן דמוי עץ 20×120',tw:20,th:120,c:[176,134,92],gr:'#6b4d33',v:22,vein:0,st:.37,wood:1},
 sq30:{n:'אריחים קטנים 30×30 לבנים',tw:30,th:30,c:[236,234,230],gr:'#bdb9b2',v:4,vein:0}};
function tileTex(f){const N=Math.max(1,Math.round(240/Math.max(f.tw,f.th))),cols=Math.max(1,Math.round(N*Math.max(f.tw,f.th)/f.tw)),rows=Math.max(1,Math.round(N*Math.max(f.tw,f.th)/f.th));
  const t=ctex(1024,1024,(g,w,h)=>{const sw=w/cols,sh=h/rows,gw=Math.max(1.5,w/(cols*f.tw)*.35);g.fillStyle=f.gr;g.fillRect(0,0,w,h);
    for(let j=0;j<rows;j++){const off=f.st?((j*f.st)%1)*sw:0;for(let i=-1;i<=cols;i++){const x=i*sw+off,v=(rnd()-.5)*f.v;const[r0,g0,b0]=f.c;g.fillStyle=`rgb(${r0+v},${g0+v*.95},${b0+v*.9})`;g.fillRect(x+gw/2,j*sh+gw/2,sw-gw,sh-gw);
      g.save();g.beginPath();g.rect(x+gw/2,j*sh+gw/2,sw-gw,sh-gw);g.clip();
      if(f.wood){for(let k=0;k<18;k++){g.strokeStyle=`rgba(60,35,15,${.06+rnd()*.1})`;g.lineWidth=.8+rnd()*1.4;g.beginPath();const x0=x+rnd()*sw;g.moveTo(x0,j*sh);g.bezierCurveTo(x0+(rnd()-.5)*10,j*sh+sh*.3,x0+(rnd()-.5)*10,j*sh+sh*.7,x0+(rnd()-.5)*6,j*sh+sh);g.stroke()}}
      for(let k=0;k<f.vein;k++){g.strokeStyle=f.dark?`rgba(110,110,118,${.12+rnd()*.15})`:`rgba(150,140,128,${.1+rnd()*.12})`;g.lineWidth=1+rnd()*2.5;g.beginPath();const y0=j*sh+rnd()*sh;g.moveTo(x,y0);g.bezierCurveTo(x+sw*.3,y0+(rnd()-.5)*sh*.6,x+sw*.6,y0+(rnd()-.5)*sh*.6,x+sw,y0+(rnd()-.5)*sh*.4);g.stroke()}
      const gr=g.createLinearGradient(x,j*sh,x+sw,j*sh+sh);gr.addColorStop(0,'rgba(255,255,255,.05)');gr.addColorStop(1,'rgba(0,0,0,.04)');g.fillStyle=gr;g.fillRect(x,j*sh,sw,sh);g.restore()}}noise(g,w,h,7000,.035)});
  t.userData={size:cols*f.tw};return t}
const UT={},UIMG={};
function utex(id){const u=S.tex?.[id];if(!u)return null;if(UT[id])return UT[id];let im=UIMG[id];if(!im){im=UIMG[id]=new Image();im.onload=()=>{Object.values(UT).forEach(t=>t.needsUpdate=true);buildRoom();buildItems();dirty=true};im.src=u.url}
  const t=new T.Texture(im);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=rn.capabilities.getMaxAnisotropy();if(im.complete&&im.naturalWidth)t.needsUpdate=true;t.userData={size:u.size||80};return UT[id]=t}
function regTex(id){const u=S.tex[id];TOPS['u'+id]={n:u.n,t:()=>utex(id),r:.25,user:id};FIN['u'+id]={n:u.n,user:id};
  const rf=$('rf');if(rf&&!rf.querySelector(`option[value="u${id}"]`)){const o=document.createElement('option');o.value='u'+id;o.textContent=u.n;rf.appendChild(o)}}
function floorTex(kind){if(FT[kind])return FT[kind];if(/^u/.test(kind)&&S.tex?.[kind.slice(1)]){const t=utex(kind.slice(1));if(t){t.userData={size:S.tex[kind.slice(1)].size||80};return t}}seed=11;let t;if(FLT[kind]){return FT[kind]=tileTex(FLT[kind])}
  if(kind==='oak'||kind==='walnut'){const base=kind==='oak'?[196,154,108]:[112,78,52];
    t=ctex(1024,1024,(g,w,h)=>{const pw=w/10;for(let c=0;c<10;c++){let y=-rnd()*h;while(y<h){const L=h*(.45+rnd()*.35),v=(rnd()-.5)*34;g.fillStyle=`rgb(${base[0]+v},${base[1]+v*.8},${base[2]+v*.6})`;g.fillRect(c*pw,y,pw,L);
      for(let k=0;k<14;k++){g.strokeStyle=`rgba(60,35,15,${.05+rnd()*.08})`;g.lineWidth=.6+rnd();g.beginPath();const x0=c*pw+rnd()*pw;g.moveTo(x0,y);g.bezierCurveTo(x0+(rnd()-.5)*12,y+L*.3,x0+(rnd()-.5)*12,y+L*.7,x0+(rnd()-.5)*6,y+L);g.stroke()}
      g.fillStyle='rgba(40,25,10,.35)';g.fillRect(c*pw,y,pw,1.5);y+=L}g.fillStyle='rgba(40,25,10,.3)';g.fillRect(c*pw,0,1.5,h)}noise(g,w,h,6000,.04)});t.userData={size:200}}
  else if(kind==='porcelain'){t=ctex(1024,1024,(g,w,h)=>{g.fillStyle='#cfc6b9';g.fillRect(0,0,w,h);const s=w/2;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const v=(rnd()-.5)*6;g.fillStyle=`rgb(${230+v},${223+v},${212+v})`;g.fillRect(i*s+1.5,j*s+1.5,s-3,s-3);g.strokeStyle='rgba(170,160,145,.12)';g.lineWidth=3;for(let k=0;k<4;k++){g.beginPath();g.moveTo(i*s+rnd()*s,j*s);g.bezierCurveTo(i*s+rnd()*s,j*s+s*.4,i*s+rnd()*s,j*s+s*.7,i*s+rnd()*s,j*s+s);g.stroke()}}noise(g,w,h,5000,.03)});t.userData={size:160}}
  else if(kind==='tile'){t=ctex(1024,1024,(g,w,h)=>{g.fillStyle='#b9b6b0';g.fillRect(0,0,w,h);const s=w/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=(rnd()-.5)*10;g.fillStyle=`rgb(${222+v},${219+v},${213+v})`;g.fillRect(i*s+2,j*s+2,s-4,s-4)}noise(g,w,h,9000,.05)});t.userData={size:240}}
  else if(kind==='terrazzo'){t=ctex(1024,1024,(g,w,h)=>{g.fillStyle='#ebe6de';g.fillRect(0,0,w,h);const cols=['#c9a58a','#8f9aa3','#d8cbb8','#6f6a64','#e3b9a0','#a9b3a0'];for(let i=0;i<1600;i++){g.fillStyle=cols[i%6];g.beginPath();const x=rnd()*w,y=rnd()*h,r=2+rnd()*7;g.ellipse(x,y,r,r*(.5+rnd()*.5),rnd()*3,0,7);g.fill()}});t.userData={size:160}}
  else{t=ctex(1024,1024,(g,w,h)=>{g.fillStyle='#a7a49f';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=rnd()*w,y=rnd()*h,r=60+rnd()*160,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${rnd()<.5?80:220},${rnd()<.5?80:220},${rnd()<.5?80:220},.07)`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}noise(g,w,h,14000,.06)});t.userData={size:300}}
  return FT[kind]=t}
const plasterT=ctex(512,512,(g,w,h)=>{seed=3;g.fillStyle='#fff';g.fillRect(0,0,w,h);noise(g,w,h,9000,.035)});
const quartzT=ctex(512,512,(g,w,h)=>{seed=5;g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${90+rnd()*80},${90+rnd()*80},${90+rnd()*80},${.15+rnd()*.35})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2.5,1+rnd()*2.5)}g.strokeStyle='rgba(140,140,150,.18)';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.moveTo(rnd()*w,0);g.bezierCurveTo(rnd()*w,h*.3,rnd()*w,h*.6,rnd()*w,h);g.stroke()}});
const fabricT=ctex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){g.fillStyle=`rgba(0,0,0,${.03+(y%4?0:.03)})`;g.fillRect(0,y,w,1)}for(let x=0;x<w;x+=2){g.fillStyle='rgba(0,0,0,.025)';g.fillRect(x,0,1,h)}});fabricT.repeat.set(3,3);
const woodT=ctex(512,512,(g,w,h)=>{seed=9;g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.strokeStyle=`rgba(80,50,20,${.04+rnd()*.1})`;g.lineWidth=.5+rnd()*1.5;g.beginPath();const y=rnd()*h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+(rnd()-.5)*20,w*.6,y+(rnd()-.5)*20,w,y+(rnd()-.5)*10);g.stroke()}});
const skyDay=ctex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#8fc3f2');gr.addColorStop(.7,'#dcecf8');gr.addColorStop(1,'#f5efe2');g.fillStyle=gr;g.fillRect(0,0,w,h);seed=4;for(let i=0;i<9;i++){g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(rnd()*w,rnd()*h*.5,30+rnd()*30,8+rnd()*6,0,0,7);g.fill()}g.fillStyle='#9fb79a';g.fillRect(0,h*.86,w,h);});
const skyNight=ctex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0a1230');gr.addColorStop(1,'#26315a');g.fillStyle=gr;g.fillRect(0,0,w,h);seed=8;for(let i=0;i<90;i++){g.fillStyle=`rgba(255,255,255,${rnd()})`;g.fillRect(rnd()*w,rnd()*h*.8,1.2,1.2)}g.fillStyle='#fff6d0';g.beginPath();g.arc(w*.75,h*.22,12,0,7);g.fill();g.fillStyle='#141a2e';g.fillRect(0,h*.86,w,h)});
const tvT=ctex(320,180,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#ff8a5b');gr.addColorStop(.5,'#7a4cff');gr.addColorStop(1,'#1d2b6b');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,230,170,.9)';g.beginPath();g.arc(w*.62,h*.58,26,0,7);g.fill();g.fillStyle='#120d2a';g.beginPath();g.moveTo(0,h);g.lineTo(w*.3,h*.6);g.lineTo(w*.55,h*.82);g.lineTo(w*.8,h*.55);g.lineTo(w,h*.75);g.lineTo(w,h);g.fill()});
function rugTex(col){return ctex(512,512,(g,w,h)=>{seed=6;g.fillStyle=col;g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=10;g.strokeRect(26,26,w-52,h-52);g.lineWidth=3;g.strokeRect(46,46,w-92,h-92);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;for(let i=0;i<7;i++){g.beginPath();g.moveTo(w/2,70+i*20);g.lineTo(w-70-i*20,h/2);g.lineTo(w/2,h-70-i*20);g.lineTo(70+i*20,h/2);g.closePath();g.stroke()}noise(g,w,h,20000,.08)})}

/* materials (cached) */
const MC=new Map();
const DSC=new Map();function dsM(m){if(m.side===T.DoubleSide)return m;if(!m.userData.keep){m.side=T.DoubleSide;return m}let d=DSC.get(m.uuid);if(!d){d=m.clone();d.side=T.DoubleSide;d.userData={keep:1};DSC.set(m.uuid,d)}return d}
function M(color,o={}){const k=color+'|'+Object.entries(o).map(([a,b])=>a+':'+(b&&b.uuid||b)).join(',');if(MC.has(k))return MC.get(k);const m=new T.MeshStandardMaterial({userData:{keep:1},color,roughness:o.r??.62,metalness:o.m??0,envMapIntensity:o.env??.55,map:o.map||null,transparent:!!o.op,opacity:o.op||1});if(o.em){m.emissive=new T.Color(o.em);m.emissiveIntensity=o.ei??1;m.emissiveMap=o.emap||null}MC.set(k,m);return m}
const steel=()=>M('#c9cdd2',{r:.28,m:.9,env:1.2}),blackGlass=()=>M('#0d0e10',{r:.08,m:.3,env:1.4}),dark=()=>M('#26282c',{r:.7}),fab=c=>M(c,{r:.95,map:fabricT,env:.4}),wood=c=>M(c,{r:.55,map:woodT});
const RT={};const rugT=c=>RT[c]||(RT[c]=rugTex(c));

/* finishes */
function marble(base,veins,sd){return ctex(1024,1024,(g,w,h)=>{seed=sd*101+7;g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*h,r=90+rnd()*220,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,veins[1]+'26');gr.addColorStop(1,veins[1]+'00');g.fillStyle=gr;g.fillRect(0,0,w,h)}
  g.translate(w/2,h/2);g.rotate(.55);g.translate(-w,-h);
  for(let i=0;i<22;i++){const col=veins[i%veins.length];let x=rnd()*w*2,y=0;g.strokeStyle=col;g.globalAlpha=.2+rnd()*.55;g.lineWidth=i<5?2+rnd()*5:.5+rnd()*1.4;g.filter=i<5?'blur(1.6px)':'none';g.beginPath();g.moveTo(x,y);
    while(y<h*2){const nx=x+(rnd()-.5)*90,ny=y+30+rnd()*50;g.quadraticCurveTo(x+(rnd()-.5)*40,(y+ny)/2,nx,ny);x=nx;y=ny;if(rnd()<.06){g.moveTo(x+(rnd()-.5)*200,y)}}g.stroke()}
  g.globalAlpha=1;g.filter='none';g.setTransform(1,0,0,1,0,0);noise(g,w,h,5000,.03)})}
const speck=(base,cols,sd)=>ctex(512,512,(g,w,h)=>{seed=sd;g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=cols[i%cols.length];g.globalAlpha=.3+rnd()*.7;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}g.globalAlpha=1});
const flutT=ctex(256,256,(g,w,h)=>{for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#bdbdbd');gr.addColorStop(.35,'#fff');gr.addColorStop(.8,'#e6e6e6');gr.addColorStop(1,'#9e9e9e');g.fillStyle=gr;g.fillRect(x,0,16,h)}});
const vwoodT=ctex(512,512,(g,w,h)=>{seed=13;g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<110;i++){g.strokeStyle=`rgba(70,40,15,${.04+rnd()*.12})`;g.lineWidth=.5+rnd()*1.6;g.beginPath();const x=rnd()*w;g.moveTo(x,0);g.bezierCurveTo(x+(rnd()-.5)*24,h*.3,x+(rnd()-.5)*24,h*.6,x+(rnd()-.5)*10,h);g.stroke()}});
const TOPS={
 quartz:{n:'קוורץ לבן',t:()=>quartzT,r:.22},
 taj:{n:'טאג׳ מהאל אפור בהיר',t:()=>marble('#e8e5df',['#b9b3aa','#d3cdc3','#a19b91'],9),r:.2},
 calacatta:{n:'שיש קלקטה',t:()=>marble('#f7f4ef',['#b39867','#8f8c88','#c9b48c'],1),r:.14},
 carrara:{n:'שיש קררה',t:()=>marble('#eef0f2',['#98a0a8','#b9bfc6'],2),r:.16},
 statuario:{n:'סטטואריו',t:()=>marble('#fbfbfa',['#55575c','#a7a8ab'],6),r:.12},
 nero:{n:'נרו מרקינה',t:()=>marble('#151618',['#efede8','#a9a6a0'],3),r:.12},
 emperador:{n:'אמפרדור חום',t:()=>marble('#5a3f2f',['#e2cfae','#8c6c54'],4),r:.18},
 verde:{n:'שיש ירוק',t:()=>marble('#1d3a30',['#d8e6da','#5f8c74'],5),r:.14},
 travertine:{n:'טרוורטין',t:()=>marble('#d9c7a8',['#b8a17d','#efe3cc'],8),r:.5},
 granite:{n:'גרניט שחור',t:()=>speck('#1d1d1f',['#5b5b60','#8d8d92','#2e2e33','#c7c3bb'],21),r:.25},
 greyg:{n:'גרניט אפור',t:()=>speck('#9b9a97',['#5a5957','#d9d6d0','#2f2e2c','#b9b2a6'],22),r:.3},
 concrete:{n:'בטון',t:()=>floorTex('concrete'),r:.6},
 terrazzo:{n:'טרצו',t:()=>floorTex('terrazzo'),r:.35},
 oak:{n:'עץ אלון',c:'#cfa576',t:()=>woodT,r:.5},
 walnut:{n:'עץ אגוז',c:'#6f4a33',t:()=>woodT,r:.45},
 glass:{n:'זכוכית',glass:1},
 sglass:{n:'זכוכית מעושנת',glass:2}};
const MF={paint:{n:'צבע (מט)'},gloss:{n:'צבע מבריק'},brushed:{n:'נירוסטה מוברשת',c:'#b9bdc1',r:.4,m:1},polished:{n:'נירוסטה מבריקה',c:'#d7dade',r:.1,m:1},nickel:{n:'ניקל מוברש',c:'#b8b2a6',r:.35,m:1},blackc:{n:'שחור כרום',c:'#2c2d30',r:.18,m:1},gold:{n:'זהב מוברש',c:'#c8a046',r:.3,m:1},copper:{n:'נחושת',c:'#b9734f',r:.28,m:1}};
let brushedT=null;function mfMat(it,def){const f=MF[it.mf];if(!f||it.mf==='paint')return def;if(it.mf==='gloss')return M(it.color,{r:.08,env:1.5});if(!brushedT){brushedT=ctex(256,256,(g,w,h)=>{seed=17;g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${.02+rnd()*.05})`;g.fillRect(0,rnd()*h,w,.6+rnd())}});brushedT.repeat.set(2,2)}
  return M(f.c,{r:f.r,m:f.m,env:1.4,...(/brushed|nickel|gold/.test(it.mf)?{map:brushedT}:{})})}
const FIN={matte:{n:'מט'},gloss:{n:'מבריק'},oak:{n:'פורניר אלון'},walnut:{n:'פורניר אגוז'},fluted:{n:'פסים (פלוטד)'},glass:{n:'זכוכית שקופה'},smoked:{n:'זכוכית מעושנת'}};
Object.keys(S.tex||{}).forEach(id=>regTex(id));
const HD={bar:{n:'ידית נירוסטה',c:'#c9cdd2'},black:{n:'ידית שחורה',c:'#151515'},gold:{n:'ידית זהב',c:'#c8a046'},none:{n:'ללא ידית (גולה)',c:'transparent'}};
const SK={integ:{n:'משולב במשטח'},steel1:{n:'כיור מתכת בודד'},steel2:{n:'כיור מתכת כפול'},granite:{n:'גרניט קומפוזיט'},ceramic:{n:'חרס לבן (פרמהאוס)'}};
const SC={granite:{n:'גרניט שחור',c:'#1c1c1e',r:.45,m:0},beige:{n:'גרניט בז׳',c:'#d4c8b4',r:.5,m:0},grey:{n:'גרניט אפור',c:'#8b8a87',r:.5,m:0},concrete:{n:'בטון',c:'#a9a6a0',r:.7,m:0},steel:{n:'נירוסטה מבריקה',c:'#cfd3d7',r:.16,m:1},brushed:{n:'נירוסטה מוברשת',c:'#b9bdc1',r:.42,m:.95},gold:{n:'זהב מוברש',c:'#b8913f',r:.26,m:1},black:{n:'שחור מט',c:'#1f2022',r:.55,m:.35},gun:{n:'גאנמטל',c:'#55585c',r:.35,m:.95},copper:{n:'נחושת',c:'#b9734f',r:.3,m:1},white:{n:'לבן',c:'#f2f0ec',r:.25,m:0}};
const FC={chrome:{n:'כרום',c:'#d5d8dc',r:.15,m:1},nickel:{n:'ניקל מוברש',c:'#b9b6ae',r:.38,m:1},black:{n:'שחור מט',c:'#1a1a1a',r:.5,m:.4},gold:{n:'זהב מוברש',c:'#c8a046',r:.3,m:1},rose:{n:'רוז גולד',c:'#c99a86',r:.3,m:1},gun:{n:'גאנמטל',c:'#4f5256',r:.32,m:.95},copper:{n:'נחושת',c:'#b9734f',r:.3,m:1},white:{n:'לבן מט',c:'#f1efea',r:.45,m:0}};
const FST={arc:'קשת',square:'מרובע',spring:'מקצועי עם קפיץ',lever:'ידית צד קלאסי'};
const LS={cone:{n:'קונוס מתכת'},globe:{n:'כדור זכוכית חלבית'},drum:{n:'אהיל בד'},cage:{n:'כלוב גאומטרי'},linear:{n:'לינארית'},trio:{n:'שלישיית כדורים'}};
const LT={warm:{n:'חם 2700K',c:'#ffc58a'},neutral:{n:'ניטרלי 4000K',c:'#fff1dc'},cool:{n:'קר 6000K',c:'#e4efff'}};
const CPAL=[['לבנים ושמנת',[['#ffffff','לבן'],['#f2ede4','לבן שבור'],['#efe6d4','שמנת'],['#f1e3c2','וניל'],['#d8d1c8','קשמיר']]],
 ['בז׳ וסהרה',[['#e4d9c6','בז׳ בהיר'],['#cbbba2','סהרה'],['#d8c3a0','חול'],['#b8a088','קפוצ׳ינו'],['#a39a8f','טאופ']]],
 ['חומים',[['#a8784a','קרמל'],['#7a4f35','אגוז'],['#4e3427','שוקולד'],['#b5654a','טרקוטה']]],
 ['אפורים ושחור',[['#dcd5cc','אבן בהירה'],['#c9c1b6','אבן'],['#b9b7b2','אפור יוני'],['#6b6f75','אפור עכבר'],['#3f444a','אנתרציט'],['#1d1f22','שחור']]],
 ['כחולים',[['#c9d6e0','תכלת'],['#8fa3b5','כחול מעושן'],['#2f4f5f','כחול פטרול'],['#2f3a45','כחול לילה'],['#24324f','נייבי']]],
 ['ירוקים',[['#cfdccb','מנטה'],['#a7b59a','מרווה'],['#6f7d5c','זית'],['#3d4f45','ירוק יער'],['#2c4a3b','ירוק בקבוק']]],
 ['צבעים נוספים',[['#d4a24c','חרדל'],['#c97d84','ורוד עתיק'],['#e8c4b8','אפרסק'],['#6e2f36','בורדו']]]];
const HOBC=[['זכוכית',[['#111214','שחור'],['#2b2d31','שחור מט'],['#4a4d52','גרפיט'],['#9a9da2','אפור'],['#f2f2f0','לבן']]],['מתכת וצבעים',[['#c9cdd2','נירוסטה'],['#b08d57','ברונזה'],['#d8c3a0','שמפניה'],['#24324f','כחול'],['#b5654a','נחושת']]]];
const WPAL=[['לבנים ושמנת',[['#ffffff','לבן נקי'],['#f4f1ec','לבן שבור'],['#efe8dc','שמנת'],['#e8dfd0','פשתן'],['#f3ead8','וניל']]],['גרייג׳ וחול',[['#e2ddd5','גרייג׳ בהיר'],['#d9d0c3','חול'],['#c9c2b8','גרייג׳'],['#bfb3a3','טאופ בהיר'],['#a89d90','טאופ']]],['אפורים',[['#e6e7e6','אפור ערפל'],['#d4d6d6','אפור פנינה'],['#b7b9ba','אפור יוני'],['#8e9194','אפור בטון'],['#5f6367','גרפיט']]],['ירוקים וכחולים',[['#dfe4e6','כחול קרח'],['#c8d3d6','כחול אבקה'],['#d8dccf','מרווה בהירה'],['#b9c2ad','מרווה'],['#8fa39a','אקליפטוס']]],['חמים וכהים',[['#e8d9cc','ורוד עתיק'],['#d9b8a0','טרקוטה בהירה'],['#3f444a','אנתרציט'],['#2f3a45','כחול לילה'],['#2b2d30','פחם']]]];
const CNAME=Object.fromEntries([...HOBC,...WPAL,...CPAL].flatMap(([,a])=>a)),colorName=c=>{c=(c||'').toLowerCase();if(CNAME[c])return CNAME[c];if(!/^#[0-9a-f]{6}$/.test(c))return c;const v=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=v(c);let best='',bd=1e9;for(const k in CNAME){const b=v(k),d=(a[0]-b[0])**2*.3+(a[1]-b[1])**2*.59+(a[2]-b[2])**2*.11;if(d<bd){bd=d;best=CNAME[k]}}return bd<40?best:best+' (מותאם)'};
const PAL=['#ffffff','#f2ede4','#dcd5cc','#c9c1b6','#e4d9c6','#cbbba2','#a39a8f','#6b6f75','#3f444a','#1d1f22','#2f3a45','#24324f','#3d4f45','#6f7d5c','#a8784a','#7a4f35','#b5654a','#d4a24c','#c97d84','#8fa3b5'];
const TM={};
const TILE=150;function tbox(g,w,h,d,m,x=0,y=0,z=0,ox=0,oz=0){let geo;
  {geo=new T.BoxGeometry(w,h,d);const uv=geo.attributes.uv,dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const j=f*4+i;uv.setXY(j,uv.getX(j)*dims[f][0]/TILE+ox/TILE,uv.getY(j)*dims[f][1]/TILE+oz/TILE)}}
  const o=new T.Mesh(geo,m);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=!m.transparent;g.add(o);return o}
function rrect(sh,x0,y0,x1,y1,r){sh.moveTo(x0+r,y0);sh.lineTo(x1-r,y0);sh.quadraticCurveTo(x1,y0,x1,y0+r);sh.lineTo(x1,y1-r);sh.quadraticCurveTo(x1,y1,x1-r,y1);sh.lineTo(x0+r,y1);sh.quadraticCurveTo(x0,y1,x0,y1-r);sh.lineTo(x0,y0+r);sh.quadraticCurveTo(x0,y0,x0+r,y0);return sh}
function slabHole(W,D,cz,hl,depth,m,uvs){const sh=rrect(new T.Shape(),-W/2,-cz-D/2,W/2,-cz+D/2,.4);const hp=rrect(new T.Path(),-hl.w/2,-hl.z-hl.d/2,hl.w/2,-hl.z+hl.d/2,hl.r??2.5);sh.holes.push(hp);
  const geo=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:6});geo.rotateX(-Math.PI/2);if(uvs){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+uvs[0])/TILE,(uv.getY(i)+uvs[1])/TILE)}const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;return o}
function holeTop(g,W,tt,D,m,y,cz,hl,it){const o=slabHole(W,D,cz,hl,tt,m,[it.x+it.y*.37,it.y]);o.position.y=y;g.add(o)}
function topMat(k){k=TOPS[k]?k:'quartz';if(TM[k])return TM[k];const f=TOPS[k];
  if(f.glass)return TM[k]=new T.MeshStandardMaterial({userData:{keep:1},color:f.glass===2?'#3c4247':'#d7ece9',roughness:.03,metalness:.1,transparent:true,opacity:f.glass===2?.6:.32,envMapIntensity:1.6});
  const t=f.t();t.wrapS=t.wrapT=T.RepeatWrapping;const wood=k==='oak'||k==='walnut';return TM[k]=new T.MeshPhysicalMaterial({userData:{keep:1},color:f.c||'#fff',map:t,roughness:wood?f.r:Math.max(.18,f.r),clearcoat:wood?.1:.55,clearcoatRoughness:.12,envMapIntensity:.85})}
const swatchURL={};function topSwatch(k){if(swatchURL[k])return swatchURL[k];const f=TOPS[k];if(f.user)return S.tex[f.user]?.url||'';if(f.glass)return swatchURL[k]='';const t=f.t(),c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.drawImage(t.image,0,0,t.image.width*.35,t.image.height*.35,0,0,96,96);if(f.c){g.globalCompositeOperation='multiply';g.fillStyle=f.c;g.fillRect(0,0,96,96)}return swatchURL[k]=c.toDataURL()}
function frontMat(it){const c=it.color;if(FIN[it.fin]?.user)return M('#ffffff',{r:.5,map:utex(FIN[it.fin].user)});switch(it.fin){case 'gloss':return M(c,{r:.1,env:1.4});case 'oak':return M('#d6b088',{r:.5,map:vwoodT});case 'walnut':return M('#77503a',{r:.45,map:vwoodT});case 'fluted':return M(c,{r:.55,map:flutT});default:return M(c,{r:.6})}}
const VB={oak:'עץ אלון',walnut:'עץ אגוז',color:'בצבע שנבחר',black:'שחור',white:'לבן'},VF={black:'שחור',gold:'זהב',bronze:'ברונזה',steel:'נירוסטה',white:'לבן',color:'בצבע הגוף'};
const isGl=it=>it.fin==='glass'||it.fin==='smoked';
const bodyMat=it=>{if(!isGl(it))return frontMat(it);switch(it.vb||'oak'){case 'walnut':return M('#77503a',{r:.45,map:vwoodT});case 'color':return M(it.color,{r:.55});case 'black':return M('#1d1f22',{r:.5});case 'white':return M('#f2f0ec',{r:.5});default:return M('#d9b98f',{r:.5,map:vwoodT})}};
const frameMat=it=>{const v=it.vf||(it.fin==='smoked'?'black':'color');return v==='black'?M('#18191b',{r:.35,m:.7}):v==='gold'?M('#c8a046',{r:.28,m:1,env:1.3}):v==='bronze'?M('#8a6a48',{r:.32,m:1,env:1.2}):v==='steel'?M('#c9cdd2',{r:.28,m:.9,env:1.2}):v==='white'?M('#f4f2ee',{r:.4}):M(it.color,{r:.5})};
const handleM=it=>it.hd==='none'?null:it.hd==='black'?M('#141414',{r:.35,m:.6}):it.hd==='gold'?M('#c8a046',{r:.26,m:1,env:1.4}):steel();
const glassM=s=>s?M('#3a3f44',{r:.04,op:.55,env:1.6}):M('#dcefee',{r:.03,op:.25,env:1.6});
const lightC=it=>(LT[it.lt]||LT.warm).c,lampOn=it=>it.on!==false,lb=it=>(it.lb??70)/100;

/* geometry helpers: y = bottom */
const BG=new T.BoxGeometry(1,1,1);
function box(g,w,h,d,m,x=0,y=0,z=0){const o=new T.Mesh(BG,m);o.scale.set(w,h,d);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=!m.transparent;g.add(o);return o}

const GC=new Proxy({},{set(t,k,v){if(v&&v.userData)v.userData.keep=1;t[k]=v;return true}});
function freeObj(root){root.traverse(o=>{if(o.geometry&&o.geometry!==BG&&!o.geometry.userData.keep)o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];ms.forEach(m=>{if(!m.userData.keep)m.dispose()})})}
function rbox(g,w,h,d,rr,m,x=0,y=0,z=0){const k=['rb',w,h,d,rr].map(v=>+(+v).toFixed(1)).join();let geo=GC[k];if(!geo){const b=Math.min(rr,h/2-.1,w/2-.1,d/2-.1),iw=w/2-b,id=d/2-b,c=Math.min(rr,iw,id)*.9,sh=new T.Shape();
  sh.moveTo(-iw+c,-id);sh.lineTo(iw-c,-id);sh.quadraticCurveTo(iw,-id,iw,-id+c);sh.lineTo(iw,id-c);sh.quadraticCurveTo(iw,id,iw-c,id);sh.lineTo(-iw+c,id);sh.quadraticCurveTo(-iw,id,-iw,id-c);sh.lineTo(-iw,-id+c);sh.quadraticCurveTo(-iw,-id,-iw+c,-id);
  geo=GC[k]=new T.ExtrudeGeometry(sh,{depth:Math.max(.1,h-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:6});geo.rotateX(-Math.PI/2);geo.translate(0,b,0);geo.computeVertexNormals()}
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function shell(g,w,hb,t,depthZ,m,y,curve=.8){const R=w*curve,sMax=Math.asin(Math.min(.99,(w/2)/R)),zc=R-depthZ,k=['sh3',w,hb,t,depthZ,curve].join();let geo=GC[k];
  if(!geo){const sh=new T.Shape(),N=18;for(let i=0;i<=N;i++){const f=-sMax+2*sMax*i/N;const x=(R+t)*Math.sin(f),z=zc-(R+t)*Math.cos(f);i?sh.lineTo(x,-z):sh.moveTo(x,-z)}for(let i=N;i>=0;i--){const f=-sMax+2*sMax*i/N;sh.lineTo(R*Math.sin(f),-(zc-R*Math.cos(f)))}
    geo=GC[k]=new T.ExtrudeGeometry(sh,{depth:hb,bevelEnabled:true,bevelSize:Math.min(1.4,t/2.2),bevelThickness:1.2,bevelSegments:3,curveSegments:4});geo.rotateX(-Math.PI/2);geo.computeVertexNormals()}
  const o=new T.Mesh(geo,m);o.position.y=y;o.castShadow=o.receiveShadow=true;g.add(o);return o}
function leg(g,rt,rb,h,m,x,z,ax=0,az=0){const o=cyl(g,rt,rb,h,m,x,0,z,14);o.rotation.set(ax,0,az);return o}

function cyl(g,rt,rb,h,m,x=0,y=0,z=0,seg=20){const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),m);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
/* handle spec: shared by 3D, editor and quote. off = cm from door edge to handle centre line */
function hSpec(it,pw,ph,{drawer=false,vert=false,up=false}={}){if(it.hd==='none')return null;const o=drawer?'h':(it.ho||(vert?'v':'h')),span=o==='v'?ph:pw;
  let len=it.hl==='full'?span-6:(+it.hl||(o==='v'?Math.min(40,ph*.5):Math.min(22,pw*.55)));len=Math.max(6,Math.min(len,span-4));
  const mx=o==='v'?pw/2:ph/2,off=Math.max(1.5,Math.min(mx,it.he!=null&&it.he!==''?+it.he:(o==='v'?4:(up?5:6))));return{o,len,off,up}}
function doors(g,w,h,y,z,n,it,{vert=false,hy=null,drawers=0,up=false}={}){const gap=.5,dw=(w-gap*(n+1))/n,fm=frontMat(it),hm=handleM(it),f=it.fin,gl=f==='glass'||f==='smoked';up=up||(hy!=null&&hy<y+h/2);
  const panel=(pw,ph,px,py)=>{if(gl){const fr=frameMat(it),b=3.2;box(g,pw,b,2,fr,px,py,z);box(g,pw,b,2,fr,px,py+ph-b,z);box(g,b,ph-2*b,2,fr,px-pw/2+b/2,py+b,z);box(g,b,ph-2*b,2,fr,px+pw/2-b/2,py+b,z);box(g,pw-2*b,ph-2*b,.6,glassM(f==='smoked'),px,py+b,z);
      box(g,pw-2*b,.8,d0(it)-6,M('#f4f2ee',{r:.3}),px,py+ph/2,z-d0(it)/2+1)}else box(g,pw,ph,2,fm,px,py,z)};
  const gola=(pw,px,yy)=>box(g,pw,1.6,.5,M('#77726b',{r:.4,m:.5}),px,yy-.8,z+1.05);
  /* side: +1 = handle on the panel's +x edge */
  const handle=(pw,ph,px,py,drawer,side)=>{if(!hm)return gola(pw,px,drawer||!up?py+ph-1:py+.3);const s=hSpec(it,pw,ph,{drawer,vert,up});
    if(s.o==='h'){const cy=vert&&!drawer?(hy!=null?hy+20:py+ph*.45):up&&!drawer?py+s.off:py+ph-s.off;box(g,s.len,1.3,1.6,hm,px,cy-.65,z+1.6)}
    else{const x=px+side*(pw/2-s.off);let b0=hy!=null?hy:(up?py+6:py+ph-6-s.len);b0=Math.max(py+1,Math.min(py+ph-1-s.len,b0));box(g,1.4,s.len,1.6,hm,x,b0,z+1.6)}};
  if(drawers){const dh=(h-gap*(drawers+1))/drawers;for(let i=0;i<drawers;i++){const yy=y+gap+i*(dh+gap);panel(w-1,dh,0,yy);handle(w-1,dh,0,yy,true,1)}return}
  for(let i=0;i<n;i++){const x=-w/2+gap+dw/2+i*(dw+gap);panel(dw,h,x,y);handle(dw,h,x,y,false,n===1?1:(i%2?-1:1))}}
const d0=it=>it.d;
function carcass(g,it,top,{doorsOn=true,hole=null}={}){const{w,d,h}=it,body=bodyMat(it);
  box(g,w-1,10,d-8,dark(),0,0,-3);const tt=R().topT||4;box(g,w,h-10-tt-(hole?24:0),d-2,body,0,10,-1);if(hole&&hole.open){/* U-shaped top around an apron-front sink: hole runs out to the front edge */const tm=topMat(it.topF||top),F=d/2+2,Bk=-d/2,hb=hole.z-hole.d/2,sw=(w+1-hole.w)/2,ox=it.x+it.y*.37;tbox(g,w+1,tt,hb-Bk,tm,0,h-tt,(Bk+hb)/2,ox,it.y);if(sw>.3)[-1,1].forEach(a=>tbox(g,sw,tt,F-hb,tm,a*(hole.w/2+sw/2),h-tt,(hb+F)/2,ox,it.y))}else if(hole)holeTop(g,w+1,tt,d+2,topMat(it.topF||top),h-tt,1,hole,it);else tbox(g,w+1,tt,d+2,topMat(it.topF||top),0,h-tt,1,it.x+it.y*.37,it.y);
  if(doorsOn){if(it.fs)fronts(g,w,h-tt-13,11.5,d/2-2,it,false);else doors(g,w,h-tt-13,11.5,d/2-2,w>=70?2:1,it,{drawers:it.dr?3:0})}return body}
/* front layout: it.fs=[[fraction,kind],...] top→bottom; kind dr=drawer, d1/d2/d3=doors */
const FSK={dr:'מגירה',d1:'דלת',d2:'2 דלתות',d3:'3 דלתות'},FSTY=['base','sink','wall'];
const fsAuto=it=>it.w>=70?'d2':'d1';
function fsOf(it){const ok=Array.isArray(it.fs)&&it.fs.length&&it.fs.every(x=>Array.isArray(x)&&+x[0]>0&&FSK[x[1]]);if(ok){const t=it.fs.reduce((a,x)=>a+ +x[0],0);return it.fs.map(([f,k])=>[f/t,it.t==='wall'&&k==='dr'?'d1':k])}
  return it.t!=='wall'&&it.dr?[[1/3,'dr'],[1/3,'dr'],[1/3,'dr']]:[[1,fsAuto(it)]]}
const fsH=it=>it.t==='wall'?it.h-1:it.t==='sink'&&it.sk==='ceramic'?it.h-37:it.h-(R().topT||4)-13;
/* panels of a cabinet front, matching build(): [{k:'dr'|'d',n,pw,ph,s:handleSpec}] top→bottom */
function frontSpec(it){const w=it.w,G=.5,P=[],tt=R().topT||4,vert=it.t==='tall';
  const dps=(ph,n,up)=>{const pw=(w-G*(n+1))/n;P.push({k:'d',n,pw,ph,s:hSpec(it,pw,ph,{vert,up})})},drs=(ph,n)=>{for(let i=0;i<n;i++)P.push({k:'dr',n:1,pw:w-1,ph,s:hSpec(it,w-1,ph,{drawer:true})})};
  const t=it.t==='dish'&&it.di?'base':it.t;
  if(t==='base'||t==='sink'||t==='wall'){const H=fsH(it),up=t==='wall';
    if(it.fs)fsOf(it).forEach(([f,k])=>{const sh=H*f;if(k==='dr')drs(sh-2*G,1);else dps(sh-.5,+k[1],up)});
    else if(t!=='wall'&&it.dr)drs((H-G*4)/3,3);else dps(H,w>=70?2:1,up)}
  else if(t==='tall'&&!it.fv)dps(it.h-12,w>=70?2:1,false);
  else if(t==='tower'){dps(it.h-166,1,true);drs((50-G*3)/2,2)}
  else if(t==='island')dps(it.h-(tt+1)-13,Math.max(1,Math.round(w/60)),false);
  return P}
const cm1=v=>{const r=Math.round(v*10)/10;return (r%1?r.toFixed(1):String(r))};
function frontRows(it){const P=frontSpec(it);if(!P.length)return null;const grp=[];P.forEach(p=>{const key=p.k+'|'+cm1(p.pw)+'|'+cm1(p.ph),g=grp.find(x=>x.key===key);if(g)g.c+=p.n;else grp.push({key,c:p.n,p})});
  const rows=grp.map(({c,p})=>({t:p.k==='dr'?'מגירה':'דלת',c,w:cm1(p.pw),h:cm1(p.ph)}));
  const hn=it.hd==='none'?null:HD[it.hd||'bar'].n,sd=P.find(p=>p.k==='d')?.s,sr=P.find(p=>p.k==='dr')?.s;
  const htx=(s,dr)=>!s?'':s.o==='v'?`${dr?'מגירות':'דלתות'}: ידית אנכית באורך ${cm1(s.len)} ס״מ · מרכז הידית ${cm1(s.off)} ס״מ מקצה הדלת בצד הפתיחה${it.t==='tall'?` · תחתית הידית ${cm1(it.h*.4+11)} ס״מ מהרצפה`:''}`:`${dr?'מגירות':'דלתות'}: ידית אופקית באורך ${cm1(s.len)} ס״מ · במרכז הרוחב · ${it.t==='tall'&&!dr?`בגובה ${cm1(it.h*.4+31)} ס״מ מהרצפה`:`מרכז הידית ${cm1(s.off)} ס״מ מהקצה ה${s.up&&!dr?'תחתון':'עליון'}`}`;
  return{rows,hn,hs:[htx(sd,false),htx(sr,true)].filter(Boolean),gola:!hn}}
function frontSVG(it){const P=frontSpec(it);if(!P.length||it.t==='tower')return '';const W=it.w,G=.5,rows=[];let H=G;
  P.forEach(p=>{rows.push({...p,y:H});H+=p.ph+G});const TL=it.t==='tall';
  const sc=Math.min(230/W,190/H),L=46,T=30,B=34,R2=46,vw=L+W*sc+R2,vh=T+H*sc+B,X=v=>L+v*sc,Y=v=>T+v*sc,hc=(HD[it.hd]||HD.bar).c;
  let o=`<svg class="qfs" viewBox="0 0 ${Math.round(vw)} ${Math.round(vh)}" xmlns="http://www.w3.org/2000/svg" font-family="Heebo,Arial" direction="ltr"><rect x="${X(0)}" y="${Y(0)}" width="${W*sc}" height="${H*sc}" fill="#3a3631" rx="2"/>`;
  const dim=(x1,y1,x2,y2,t,vert)=>{const mx=(x1+x2)/2,my=(y1+y2)/2;return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8a6a48" stroke-width="1" marker-start="url(#qa)" marker-end="url(#qa)"/><rect x="${mx-(vert?15:17)}" y="${my-8}" width="${vert?30:34}" height="16" rx="8" fill="#fff" stroke="#c9b49c"/><text x="${mx}" y="${my+4}" font-size="10.5" font-weight="700" text-anchor="middle" fill="#3b3833">${t}</text>`};
  let dd='',first=null;
  rows.forEach(p=>{const n=p.n,pw=p.pw;for(let i=0;i<n;i++){const x0=G+i*(pw+G),y0=p.y;o+=`<rect x="${X(x0)}" y="${Y(y0)}" width="${pw*sc}" height="${p.ph*sc}" fill="#f6f2ec" stroke="#b9ad9c" stroke-width="1" rx="1.5"/>`;
    const s=p.s;if(!s){o+=`<rect x="${X(x0)}" y="${Y(y0)}" width="${pw*sc}" height="${Math.max(2,1.6*sc)}" fill="#77726b"/>`;continue}
    if(s.o==='h'){const cy=TL?y0+p.ph-Math.min(p.ph-2,it.h*.4+20):s.up&&p.k!=='dr'?y0+p.ph-s.off:y0+s.off,cx=x0+pw/2;o+=`<rect x="${X(cx-s.len/2)}" y="${Y(cy)-2}" width="${s.len*sc}" height="4" rx="2" fill="${hc}" stroke="#555" stroke-width=".6"/>`;if(!first)first={s,x0,y0,pw,ph:p.ph,cx,cy,k:p.k}}
    else{const side=n===1?1:(i%2?-1:1),cx=x0+pw/2+side*(pw/2-s.off),rb=Math.max(1,Math.min(p.ph-1-s.len,TL?it.h*.4:s.up?6:p.ph-6-s.len)),top=y0+p.ph-rb-s.len;o+=`<rect x="${X(cx)-2}" y="${Y(top)}" width="4" height="${s.len*sc}" rx="2" fill="${hc}" stroke="#555" stroke-width=".6"/>`;if(!first)first={s,x0,y0,pw,ph:p.ph,cx,top,side}}}
    dd+=dim(X(W)+16,Y(p.y),X(W)+16,Y(p.y+p.ph),cm1(p.ph),true)});
  const fd=rows.find(p=>p.n>1);if(fd)dd+=dim(X(G),T-14,X(G+fd.pw),T-14,cm1(fd.pw));
  dd+=dim(X(0),Y(H)+18,X(W),Y(H)+18,cm1(W));
  if(first){const s=first.s;if(s.o==='h'){const ly=Y(first.cy)+(first.k==='dr'||!s.up?12:-12);o+=`<text x="${X(first.cx)}" y="${ly+3}" font-size="9.5" text-anchor="middle" fill="#7a5330">${cm1(s.len)}</text>`;
      const ey=s.up&&first.k!=='dr'?first.y0+first.ph:first.y0;if(!TL)dd+=dim(X(first.x0)-14,Y(ey),X(first.x0)-14,Y(first.cy),cm1(s.off),true)}
    else{o+=`<text x="${X(first.cx)+(first.side>0?-6:6)}" y="${Y(first.top)+s.len*sc/2}" font-size="9.5" text-anchor="${first.side>0?'end':'start'}" fill="#7a5330">${cm1(s.len)}</text>`;const ex=first.side>0?first.x0+first.pw:first.x0;dd+=dim(X(ex),Y(first.y0+first.ph)+0-10,X(first.cx),Y(first.y0+first.ph)-10,cm1(s.off))}}
  return o+`<defs><marker id="qa" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1.5 7 4 0 6.5" fill="none" stroke="#8a6a48" stroke-width="1.3"/></marker></defs>${dd}</svg>`}
/* production list: every door / drawer front in the room grouped by size + colour + finish, and handles by type + length */
function cutList(r){const F={},H={};r.items.forEach(it=>{const P=frontSpec(it);if(!P.length)return;const fin=FIN[it.fin||'matte']?.n||'',col=(it.color||'').toLowerCase();
  P.forEach(p=>{const k=[p.k,cm1(p.pw),cm1(p.ph),col,fin].join('|');F[k]=(F[k]||0)+p.n;if(p.s){const hk=[HD[it.hd||'bar']?.n||'',p.s.o,cm1(p.s.len)].join('|');H[hk]=(H[hk]||0)+p.n}})});
  const fk=Object.keys(F);if(!fk.length)return '';const tot=fk.reduce((a,k)=>a+F[k],0);
  const rows=fk.sort((a,b)=>{const[ka,wa,ha]=a.split('|'),[kb,wb,hb]=b.split('|');return ka.localeCompare(kb)||(+hb)-(+ha)||(+wb)-(+wa)}).map(k=>{const[t,w,h,hx,f]=k.split('|');return `<tr><td>${t==='dr'?'חזית מגירה':'דלת'}</td><td class="n">${w} × ${h}</td><td><i class="qsw" style="background:${esc(hx)}"></i>${esc(colorName(hx))}${f?' · '+esc(f):''} <small><bdi>${esc(hx.toUpperCase())}</bdi></small></td><td class="n">${F[k]}</td></tr>`}).join('');
  const hrows=Object.keys(H).map(k=>{const[n,o,l]=k.split('|');return `<tr><td>${esc(n)}</td><td>${o==='v'?'אנכית':'אופקית'}</td><td class="n">${l} ס״מ</td><td class="n">${H[k]}</td></tr>`}).join('');
  return `<h2>רשימת חזיתות לייצור</h2><table class="qdt qct"><thead><tr><th>סוג</th><th class="n">רוחב × גובה (ס״מ)</th><th>צבע וגימור</th><th class="n">כמות</th></tr></thead><tbody>${rows}<tr><td colspan="3"><b>סה״כ חזיתות</b></td><td class="n"><b>${tot}</b></td></tr></tbody></table>${hrows?`<table class="qdt qct" style="margin-top:10px"><thead><tr><th>ידית</th><th>כיוון</th><th class="n">אורך</th><th class="n">כמות</th></tr></thead><tbody>${hrows}</tbody></table>`:''}<p class="qnote">המידות הן של החזית עצמה, עם מרווח של 0.5 ס״מ בין דלתות. יש לאשר מידות סופיות מול מדידה באתר.</p>`}
function frontHTML(it){const f=frontRows(it);if(!f)return '';return `<table class="qft"><tbody>${f.rows.map(r=>`<tr><td>${r.t}${r.c>1?` ×${r.c}`:''}</td><td class="n">${r.w} × ${r.h}</td></tr>`).join('')}</tbody></table><div class="qfh">${f.gola?'ללא ידיות · פרופיל גולה':`<b>${esc(f.hn)}</b><br>${f.hs.join('<br>')}`}</div>`}

const fsCount=it=>fsOf(it).reduce((a,[,k])=>a+(k==='dr'?1:+k[1]),0);
function fronts(g,w,h,y,z,it,up){let top=y+h;fsOf(it).forEach(([f,k])=>{const sh=h*f,yy=top-sh;top=yy;
  if(k==='dr')doors(g,w,sh,yy,z,1,it,{drawers:1});else doors(g,w,sh-.5,yy+.25,z,+k[1],it,{up})})}
function bulbLight(g,it,y,kind='point'){if(!lampOn(it))return;const k=lb(it)*(S.night?.9:.12);if(k<=0)return;
  if(kind==='spot'){const L=new T.SpotLight(lightC(it),k*1.6,600,.62,.6,1.4);L.position.y=y;const tg=new T.Object3D();tg.position.y=y-200;g.add(L,tg);L.target=tg}
  else{const L=new T.PointLight(lightC(it),k,540,1.6);L.position.y=y;g.add(L)}}
const glow=it=>M('#fff',{em:lightC(it),ei:lampOn(it)?(S.night?2.4:.9)*Math.max(.15,lb(it)):0});

/* ---------- models ---------- */
function build(it,top='quartz'){const g=new T.Group(),{w,d,h}=it,c=it.color;
  if(it.imf&&it.imgF){photoModel(g,it);return g}
  switch(it.t){
  case 'base':carcass(g,it,top);break;
  case 'wall':{const body=bodyMat(it),gl=it.fin==='glass'||it.fin==='smoked',led=it.led!==false,N=S.night;
    if(gl)vitrine(g,it,w,h,d,it.inl!==false);else box(g,w,h,d-2,body,0,0,-1);
    if(it.fs)fronts(g,w,h-1,.5,d/2-2,it,true);else doors(g,w,h-1,.5,d/2-2,w>=70?2:1,it,{up:true});
    box(g,w-4,.6,1.6,M('#fff',{em:'#fff2d6',ei:led?(N?2.4:.5):0}),0,-.6,d/2-6);
    if(led&&N){const L=new T.PointLight(0xffe9c8,.16,150,1);L.position.set(0,-30,d/2+25);g.add(L);wash(g,w,d,0,Math.min(-20,90+(R().topT||4)-4-it.elev))}break}
  case 'tall':case 'tower':{const body=bodyMat(it),hm=handleM(it),tg2=it.t==='tall'&&(it.fin==='glass'||it.fin==='smoked');if(!tg2){box(g,w,10,d-8,dark(),0,0,-3);box(g,w,h-10,d-2,body,0,10,-1)}
    if(it.t==='tower'){doors(g,w,50,11,d/2-2,1,it,{drawers:2});box(g,w-1,60,2.5,blackGlass(),0,62,d/2-2);box(g,w-14,30,.4,M('#121212',{r:.15,em:'#ff9a4a',ei:S.night?.2:0}),0,72,d/2+.4);box(g,w-1,40,2.5,blackGlass(),0,124,d/2-2);box(g,w*.5,22,.4,M('#1a1a1a',{r:.1}),-5,133,d/2+.4);box(g,6,2,.4,M('#3a8bff',{em:'#3a8bff',ei:1.2}),w/2-10,155,d/2+.4);doors(g,w,h-166,165,d/2-2,1,it,{hy:166})}
    else if(it.fin==='glass'||it.fin==='smoked'){box(g,w,10,d-8,dark(),0,0,-3);const v=new T.Group();vitrine(v,it,w,h-10,d,it.inl!==false);v.position.y=10;g.add(v);doors(g,w,h-12,11,d/2-2,w>=70?2:1,it,{vert:!!hm,hy:11+h*.4})}
    else doors(g,w,h-12,11,d/2-2,w>=70?2:1,it,{vert:!!hm,hy:11+h*.4});break}
  case 'ring':{const k=lampOn(it);const rim=new T.Mesh(new T.TorusGeometry(w/2-2,2.2,14,64),M('#c8a046',{r:.3,m:1,env:1.3}));rim.rotation.x=Math.PI/2;rim.position.y=h/2;g.add(rim);
    const disc=new T.Mesh(new T.CylinderGeometry(w/2-3,w/2-3,h,48),M('#fff',{em:lightC(it),ei:k?(S.night?1.6:.6)*Math.max(.2,lb(it)):0}));disc.position.y=h/2;g.add(disc);bulbLight(g,it,-10);break}
  case 'panel':{const pv=it.pv||'fluted';box(g,w,h,1,M('#6b5640',{r:.8}),0,0,-d/2+.5);
    if(pv==='marble'){const tm=topMat(it.topF||'calacatta'),n=Math.max(1,Math.ceil(h/140));for(let i=0;i<n;i++)box(g,w,h/n-.3,d-1,tm,0,i*h/n,.5);break}
    if(pv==='stone'){const t=stoneT.clone();t.needsUpdate=true;t.repeat.set(w/120,h/120);box(g,w,h,d-1,M('#fff',{r:.85,map:t}),0,0,.5);break}
    if(pv==='micro'){const t=microT.clone();t.needsUpdate=true;t.repeat.set(w/150,h/150);box(g,w,h,d-1,M(c,{r:.9,map:t}),0,0,.5);break}
    if(pv==='slat'){box(g,w,h,1.2,M('#1d1d1f',{r:1,map:fabricT}),0,0,-d/2+1.6);const m=it.fin==='walnut'?M('#77503a',{r:.45,map:vwoodT}):M('#c9a77c',{r:.55,map:vwoodT}),n=Math.max(2,Math.round(w/4.2));for(let i=0;i<n;i++)box(g,w/n*.55,h,d-2,m,-w/2+w/n*(i+.5),0,1);break}
    const m=it.fin==='matte'||it.fin==='gloss'?frontMat(it):it.fin==='walnut'?M('#77503a',{r:.45,map:vwoodT}):M('#c9a77c',{r:.55,map:vwoodT});const n=Math.max(2,Math.round(w/3.4));for(let i=0;i<n;i++)box(g,w/n*.7,h,d-1,m,-w/2+w/n*(i+.5),0,.5);break}
  case 'fridge':{const fv=it.fv||'bottom',body=mfMat(it,M(c,{r:fv==='retro'?.25:.3,m:fv==='retro'?.05:.6,env:1.2})),hm=handleM(it)||steel(),z=d/2-3,gap=dark();
    if(fv==='retro'){rbox(g,w,h,d-4,6,body,0,0,-2);const lh=h*.3;box(g,w-8,.8,1,gap,0,lh,d/2-2.2);const ch=M('#d9dde1',{r:.15,m:1,env:1.5});box(g,3,22,3,ch,-w/2+8,lh+18,d/2-1);box(g,3,14,3,ch,-w/2+8,lh-18,d/2-1);box(g,w*.3,5,1,ch,0,h-14,d/2-1.5);break}
    if(fv==='int'){box(g,w,h,d-4,bodyMat(it),0,0,-2);const lh=Math.round(h*.38);doors(g,w,lh-11,10.5,d/2-2,1,it,{vert:true,hy:lh-14});doors(g,w,h-lh-1,lh,d/2-2,1,it,{vert:true,hy:lh+8});box(g,w-1,10,d-8,dark(),0,0,-3);break}
    box(g,w,h,d-4,body,0,0,-2);
    if(fv==='wine'){box(g,w-1,h-12,3,M('#111214',{r:.3,m:.5}),0,10,z);box(g,w-9,h-20,.6,glassM(true),0,14,z+1.6);const n=Math.floor((h-24)/14);for(let i=0;i<n;i++){const yy=16+i*14;box(g,w-10,.6,d-14,M('#6b4a32',{r:.6,map:woodT}),0,yy,-2);for(let k=0;k<Math.floor((w-12)/9);k++){const b=cyl(g,3,3,d-18,M('#2d1a1f',{r:.2,env:1.3}),-w/2+10+k*9,yy+3.6,-2,10);b.rotation.x=Math.PI/2;b.position.y=yy+3.6}}box(g,2,h-40,2.5,hm,-w/2+5,30,d/2+.5);if(S.night){const L=new T.PointLight(0xffd7a8,.25,80,2);L.position.set(0,h/2,0);g.add(L)};box(g,w-12,.8,.8,M('#fff',{em:'#ffe0b8',ei:S.night?2:.5}),0,h-14,z);break}
    if(fv==='french'){const lh=h*.3;box(g,w-1,lh-1,3,body,0,1,z);[-1,1].forEach(a=>{box(g,w/2-1,h-lh-2,3,body,a*w/4,lh+1,z);box(g,2,(h-lh)*.55,2.5,hm,a*3,lh+(h-lh)*.2,d/2+.5)});box(g,w*.55,2,2.5,hm,0,lh-8,d/2+.5);box(g,w,1,3,gap,0,lh,z-.5);box(g,.6,h-lh,3.2,gap,0,lh,z);break}
    if(fv==='side'){[-1,1].forEach(a=>{box(g,w/2-1,h-2,3,body,a*w/4,1,z);box(g,2,h*.55,2.5,hm,a*3,h*.22,d/2+.5)});box(g,.6,h,3.2,gap,0,0,z);box(g,w*.2,26,1,M('#1a1b1d',{r:.2}),-w/4,h*.55,z+1.6);box(g,w*.08,2,1,M('#5ab0ff',{em:'#5ab0ff',ei:1}),-w/4,h*.55+22,z+2.2);break}
    if(fv==='single'){box(g,w-1,h-2,3,body,0,1,z);box(g,2,h*.45,2.5,hm,-w/2+6,h*.3,d/2+.5);break}
    const lh=h*.36;box(g,w-1,lh-1,3,body,0,1,z);box(g,w-1,h-lh-2,3,body,0,lh+1,z);box(g,w,1,3,gap,0,lh,z-.5);
    box(g,2,lh*.6,2.5,hm,-w/2+6,lh*.2,d/2+.5);box(g,2,(h-lh)*.45,2.5,hm,-w/2+6,lh+12,d/2+.5);break}
  case 'oven':{const ov=it.ov||'glass',ck=it.ck||'ind';carcass(g,it,top,{doorsOn:false});const fm=ov==='retro'?M(c,{r:.3,env:1.2}):ov==='steel'?steel():frontMat(it);box(g,w-2,h-62,2,fm,0,11,d/2-2);
    if(ov==='steel'){box(g,w-2,46,2,steel(),0,24,d/2-1.5);box(g,w-14,24,.5,blackGlass(),0,33,d/2-.4);box(g,w-12,1.6,2.4,M('#e3e6ea',{r:.15,m:1}),0,66,d/2+1.4);box(g,w-2,10,1.5,blackGlass(),0,75,d/2-1.2)}
    else if(ov==='retro'){box(g,w-2,46,2,fm,0,24,d/2-1.5);rbox(g,w-16,26,.8,4,blackGlass(),0,32,d/2-.6);const ch=M('#d9dde1',{r:.15,m:1,env:1.5});box(g,w-14,1.6,2.6,ch,0,67,d/2+1.2);for(let i=0;i<5;i++)cyl(g,2.6,2.6,2.4,ch,-w/2+9+i*(w-18)/4,h-15,d/2+.8,16).rotation.x=Math.PI/2}
    else{box(g,w-4,46,2,blackGlass(),0,24,d/2-1.5);box(g,w-14,22,.5,M('#33302c',{r:.2,em:'#ff8a3a',ei:S.night?.25:0}),0,34,d/2+.6);box(g,w-12,1.4,1.8,handleM(it)||steel(),0,66,d/2+1);for(let i=0;i<4;i++)cyl(g,1.8,1.8,2,steel(),-w/2+12+i*(w-24)/3,h-14,d/2+.5,12).rotation.x=Math.PI/2}
    cooktop(g,ck,w-4,d-8,h,0);break}
  case 'sink':{const sk=it.sk||'steel1',fcc=FC[it.fc]||FC.chrome,fm=M(fcc.c,{r:fcc.r,m:fcc.m,env:1.3}),sc=SC[it.sc]||(sk==='granite'?SC.granite:sk==='ceramic'?SC.white:SC.steel);
    const bw=sk==='steel2'?Math.min(w-8,84):Math.min(w-14,62),bd=Math.min(44,d*.72),z0=sk==='ceramic'?d/2-bd/2-1:3,dep=sk==='ceramic'?22:20;
    const bm=sk==='integ'?topMat(it.topF||top):M(sc.c,{r:sc.r,m:sc.m,env:1.3});
    const CER=sk==='ceramic',top_=h,rimW=sk==='integ'||CER?0:1.6,hf=d/2+2.6,hl=CER?{w:bw+4,d:hf-(z0-bd/2-2),z:(hf+(z0-bd/2-2))/2,r:.8,open:true}:{w:bw,d:bd,z:z0,r:3};carcass(g,it,top,{hole:hl,doorsOn:!CER});
    if(CER){const Hc=fsH(it),ay=top_-dep-3;if(it.fs)fronts(g,w,Hc,11.5,d/2-2,it,false);else doors(g,w,Hc,11.5,d/2-2,w>=70?2:1,it);
      const sw=(w-(bw+4))/2;if(sw>.6)[-1,1].forEach(a=>box(g,sw-.5,top_-(R().topT||4)-ay,2,frontMat(it),a*(bw/2+2+sw/2),ay,d/2-2));
      const ap=box(g,bw+4,dep+3,3.2,bm,0,ay,d/2+.4);ap.castShadow=true;box(g,bw+4,.5,3.4,M("#e9e6e0",{r:.25}),0,ay,d/2+.4)}
    const wall=(ww,hh,dd,x,y,z)=>{const o=box(g,ww,hh,dd,bm,x,y,z);o.castShadow=false;return o};const by=top_-dep;
    {const t2=sk==='ceramic'?2:.6;wall(bw,t2,bd,0,by,z0);wall(t2,dep,bd+(sk==='ceramic'?2:0),-bw/2-(sk==='ceramic'?1:-.3),by,z0+(sk==='ceramic'?1:0));wall(t2,dep,bd+(sk==='ceramic'?2:0),bw/2+(sk==='ceramic'?1:-.3),by,z0+(sk==='ceramic'?1:0));wall(bw+(sk==='ceramic'?4:0),dep,t2,0,by,z0-bd/2+(sk==='ceramic'?-1:.3))}if(sk!=='ceramic')wall(bw,dep,.6,0,by,z0+bd/2-.3);
    if(sk==='steel2')wall(1,dep-3,bd,bw*.1,by,z0);const dm=M('#2a2b2d',{r:.3,m:.8});(sk==='steel2'?[-bw*.2,bw*.32]:[0]).forEach(x=>cyl(g,2.6,2.6,.3,dm,x,by+(sk==='ceramic'?2.05:.6),z0,20));
    
    const zf=z0-bd/2-4.6;
    if(rimW){const rim=slabHole(bw+2*rimW,bd+2*rimW+9,z0-4.5,{w:bw,d:bd,z:z0,r:3},.45,bm);rim.position.y=top_;g.add(rim)}
    const yb=top_+(rimW?.45:0),sx=Math.min(w/2-4,bw/2-6),wt=it.wt||'';
    if(it.soap!==0){cyl(g,2.1,2.1,.6,fm,sx,yb,zf,20);cyl(g,1,1.1,5,fm,sx,yb+.6,zf,14);const nz=cyl(g,.45,.45,4.5,fm,sx,0,0,8);nz.rotation.x=Math.PI/2;nz.position.set(sx,yb+5.2,zf+2.4);cyl(g,1.5,1.5,1.2,fm,sx,yb+5.6,zf,14)}
    if(wt){const tx=-sx,tm=wt==='boil'?M('#d5d8dc',{r:.2,m:1,env:1.4}):fm;cyl(g,1.9,1.9,.8,tm,tx,yb,zf,20);cyl(g,.9,.9,24,tm,tx,yb+.8,zf,12);const a2=new T.Mesh(new T.TorusGeometry(5,.9,8,18,Math.PI),tm);a2.position.set(tx,yb+24.8,zf+5);a2.rotation.y=Math.PI/2;g.add(a2);cyl(g,.8,.8,4,tm,tx,yb+20.8,zf+10,10);
      if(wt==='boil'){const ring=new T.Mesh(new T.TorusGeometry(1.5,.25,8,24),M('#ff4b2b',{em:'#ff4b2b',ei:S.night?2:.6}));ring.rotation.x=Math.PI/2;ring.position.set(tx,yb+8,zf);g.add(ring)}
      box(g,1.2,1.2,6,tm,tx+(wt==='boil'?2.2:-2.2),yb+14,zf)}
    const fs=it.fs||'arc';cyl(g,2.4,2.4,.8,fm,0,yb,zf,24);
    if(fs==='square'){box(g,3,32,3,fm,0,yb,zf);box(g,3,3,19,fm,0,yb+29,zf+8);box(g,3,5,3,fm,0,yb+24,zf+16);box(g,1.2,1.2,7,fm,3,yb+18,zf)}
    else if(fs==='spring'){cyl(g,1.6,1.9,8,fm,0,yb,zf);for(let i=0;i<9;i++){const t2=new T.Mesh(new T.TorusGeometry(2.4,.45,6,20),fm);t2.rotation.x=Math.PI/2;t2.position.set(0,yb+10+i*2.2,zf);g.add(t2)}cyl(g,1,1,22,fm,0,yb+8,zf);const arc=new T.Mesh(new T.TorusGeometry(6,1.1,10,24,Math.PI),fm);arc.position.set(0,yb+30,zf+6);arc.rotation.y=Math.PI/2;g.add(arc);cyl(g,1.5,1.2,8,fm,0,yb+22,zf+12);const sp=cyl(g,.7,.7,20,fm,0,0,0,8);sp.rotation.x=Math.PI/2;sp.position.set(0,yb+16,zf+2);box(g,1.2,1.2,7,fm,3,yb+6,zf)}
    else if(fs==='lever'){cyl(g,1.8,2.1,16,fm,0,yb,zf);const sp=cyl(g,1,1,16,fm,0,0,0,12);sp.rotation.x=Math.PI/2-.25;sp.position.set(0,yb+17,zf+7.5);cyl(g,1.1,1.1,2,fm,0,yb+14.6,zf+15,12);const lv=box(g,1.2,1.2,9,fm,0,yb+17,zf-4);lv.rotation.x=-.5}
    else{cyl(g,1.6,1.9,30,fm,0,yb,zf);const arc=new T.Mesh(new T.TorusGeometry(8,1.4,10,24,Math.PI),fm);arc.position.set(0,yb+30,zf+8);arc.rotation.y=Math.PI/2;arc.castShadow=true;g.add(arc);cyl(g,1.3,1.3,6,fm,0,yb+24,zf+16);box(g,1.2,1.2,7,fm,3,yb+20,zf)}break}
  case 'dish':{if(it.di){carcass(g,it,top);box(g,w-4,1.2,1,M('#ff4f3a',{em:'#ff4f3a',ei:S.night?1.5:.3}),0,.6,d/2-.5);break}box(g,w-1,10,d-8,dark(),0,0,-3);box(g,w,h-14,d-2,M('#d8d5cf'),0,10,-1);box(g,w-1,h-(R().topT||4)-13,2.5,it.fin&&it.fin!=='matte'?frontMat(it):M(c,{r:.3,m:.7,env:1.2}),0,11.5,d/2-2);box(g,w-12,1.5,2,handleM(it)||dark(),0,h-14,d/2+.8);tbox(g,w+1,R().topT||4,d+2,topMat(it.topF||top),0,h-(R().topT||4),1,it.x+it.y*.37,it.y);break}
  case 'island':{const body=bodyMat(it);box(g,w-6,10,d-38,dark(),0,0,-14);box(g,w,h-15,d-30,body,0,10,-15);const tt=(R().topT||4)+1,tmI=topMat(it.topF||top);tbox(g,it.wf?w+6-2*tt:w+6,tt,d+4,tmI,0,h-tt,0,it.x,it.y);
    const n=Math.max(1,Math.round(w/60));const back=new T.Group();doors(back,w,h-tt-13,11.5,0,n,it);back.rotation.y=Math.PI;back.position.z=-d/2-1;g.add(back);box(g,w,h-15,2,frontMat(it),0,10,d/2-31);
    if(it.wf)[-1,1].forEach(a=>tbox(g,tt,h,d+4,tmI,a*(w/2+3-tt/2),0,0,it.y,0));
    if(it.cook)cooktop(g,it.ck||'ind',Math.min(it.ck==='down'?84:72,w*.42),52,h,-6);
    if(it.kick){const N=S.night,col='#ffd9a8';box(g,w-8,.8,.8,M('#fff',{em:'#ffe2bd',ei:N?2.4:.4}),0,1,d/2-31.5);box(g,w-8,.8,.8,M('#fff',{em:'#ffe2bd',ei:N?2.4:.4}),0,1,-d/2+1.5);
      if(N){[[0,d/2-30,w-8,0],[0,-d/2,w-8,Math.PI]].forEach(([x,zz,ln,ry])=>{const pl=new T.Mesh(new T.PlaneGeometry(ln,40),washMat(col,.5));pl.rotation.set(-Math.PI/2,0,ry);pl.position.set(x,.3,zz+(ry?-20:20));g.add(pl)});const L=new T.PointLight(0xffd9a8,.18,120,2);L.position.set(0,4,0);g.add(L)}}break}
  case 'table':case 'coffee':case 'desk':{const tm=it.topF?topMat(it.topF):wood(c),lm=it.topF&&TOPS[it.topF]?.glass?M(c,{r:.3,m:.6}):wood(c),th=it.t==='desk'?3:4;rbox(g,w,th,d,it.t==='coffee'?Math.min(12,d/3):1.2,tm,0,h-th,0);
    if(it.t==='table')[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(g,5,h-th,5,lm,a*(w/2-8),0,b*(d/2-8)));
    else if(it.t==='coffee'){box(g,w-10,2,d-10,lm,0,10,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>cyl(g,2,1.5,h-th,dark(),a*(w/2-5),0,b*(d/2-5),10))}
    else{box(g,3,h-th,d-4,lm,-w/2+1.5,0,0);box(g,3,h-th,d-4,lm,w/2-1.5,0,0);box(g,w-6,20,2,lm,0,h-23,-d/2+3);box(g,45,28,2,blackGlass(),0,h+10,-d/2+14);box(g,10,10,8,dark(),0,h,-d/2+14)}break}
  case 'stool':{if(it.sv&&it.sv!=='shell'){const sv=it.sv,blk=M('#1b1b1c',{r:.35,m:.8,env:1}),chr=M('#d5d8dc',{r:.15,m:1,env:1.5}),wd=M(c,{r:.5,map:woodT,env:.6}),up=M(c,{r:.85,map:fabricT,env:.35});
    if(sv==='wood'){const seat=h;rbox(g,w-2,3.5,d-2,6,wd,0,seat-3.5,0);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>leg(g,1.6,1.3,seat-3,wd,a*(w/2-6),b*(d/2-6),b*.06,-a*.06));
      [[0,1],[0,-1]].forEach(([a,b])=>{const r2=cyl(g,.9,.9,w-10,wd,0,0,0,10);r2.rotation.z=Math.PI/2;r2.position.set(0,seat*.32,b*(d/2-5.4))});[-1,1].forEach(a=>{const r2=cyl(g,.9,.9,d-10,wd,0,0,0,10);r2.rotation.x=Math.PI/2;r2.position.set(a*(w/2-5.6),seat*.55,0)});break}
    const seat=Math.round(h*.68);
    if(sv==='swivel'){const prof=[[0,0],[w/2-3,0],[w/2-.5,1],[w/2,3.5],[w/2-.5,6],[w/2-3,7.5],[0,8]].map(([a,b])=>new T.Vector2(a,b));const cu=new T.Mesh(new T.LatheGeometry(prof,40),up);cu.position.y=seat-8;cu.castShadow=cu.receiveShadow=true;g.add(cu);
      cyl(g,4,4,2,chr,0,seat-10,0,24);cyl(g,2.4,2.4,seat-14,chr,0,2,0,20);cyl(g,w/2-4,w/2-3,2,chr,0,0,0,40);
      const fr=new T.Mesh(new T.TorusGeometry(w/2-6,.9,10,48),chr);fr.rotation.x=Math.PI/2;fr.position.y=seat*.38;fr.castShadow=true;g.add(fr);[0,1,2].forEach(i=>{const a=i*Math.PI*2/3,s2=cyl(g,.6,.6,w/2-8,chr,0,0,0,8);s2.rotation.z=Math.PI/2;s2.rotation.y=a;s2.position.set(Math.cos(a)*(w/4-4),seat*.38,-Math.sin(a)*(w/4-4))});
      shell(g,w*.86,h-seat-1,3,d/2-4,up,seat-.5,.6);break}
    if(sv==='back'){rbox(g,w-2,7,d-6,3,up,0,seat-7,2);const bk=rbox(g,w-4,h-seat-4,5,2.5,up,0,0,0);bk.position.set(0,seat+1,-d/2+5);bk.rotation.x=-.12;
      [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>leg(g,1.1,1,seat-7,blk,a*(w/2-4),b*(d/2-5),0,0));[-1,1].forEach(a=>box(g,1.4,h-seat+2,1.4,blk,a*(w/2-4),seat-7,-d/2+5));
      const fb=box(g,w-8,1.6,1.6,blk,0,seat*.3,d/2-5);box(g,w-8,1.6,1.6,blk,0,seat*.3,-d/2+5);[-1,1].forEach(a=>box(g,1.6,1.6,d-10,blk,a*(w/2-4),seat*.45,0));break}
    if(sv==='metal'){rbox(g,w-2,3,d-2,w/2-2,wd,0,seat-3,0);cyl(g,w/2-3,w/2-3,1.2,blk,0,seat-4.2,0,32);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>leg(g,1.1,1.1,seat-4,blk,a*(w/2-7),b*(d/2-7),b*.09,-a*.09));const fr=new T.Mesh(new T.TorusGeometry(w/2-4.5,.8,8,40),blk);fr.rotation.x=Math.PI/2;fr.position.y=seat*.32;g.add(fr);
      [-1,1].forEach(a=>{const p=box(g,1.4,h-seat,1.4,blk,a*(w*.3),seat-1,-d/2+5)});const band=shell(g,w*.72,7,1,d/2-4,wd,h-8,.7);break}}
    const seat=Math.round(h*.68),mt=M('#1b1b1c',{r:.32,m:.75,env:1}),up=M(c,{r:.85,map:fabricT,env:.35}),sr=w/2-2;
    const prof=[[0,0],[sr-3,0],[sr-.6,.8],[sr,3],[sr-.4,5.4],[sr-2.6,7.2],[sr-6,7.8],[0,8]].map(([a,b])=>new T.Vector2(a,b));const cu=new T.Mesh(GC['stc'+sr]||(GC['stc'+sr]=new T.LatheGeometry(prof,40)),up);cu.position.y=seat-8;cu.castShadow=cu.receiveShadow=true;g.add(cu);
    cyl(g,sr-4,sr-6,2,mt,0,seat-10,0,32);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>leg(g,1.05,.8,seat-9,mt,a*(sr-7),b*(sr-7),b*.07,-a*.07));
    const fr=new T.Mesh(new T.TorusGeometry(sr-4.2,.75,10,48),mt);fr.rotation.x=Math.PI/2;fr.position.y=seat*.33;g.add(fr);
    shell(g,w*.82,h-seat-2,2.6,d/2-3,up,seat+1,.62);[-1,1].forEach(a=>{const p=cyl(g,.7,.7,12,mt,a*(w*.3),seat-3,-d/2+5.5,8)});break}
  case 'chair':{const seat=46,up=M(c,{r:.88,map:fabricT,env:.35}),lw=M('#5b3e2a',{r:.45,map:woodT,env:.6});
    rbox(g,w-2,7,d*.8,3.2,up,0,seat-7,d*.05);rbox(g,w-6,2,d*.72,.9,lw,0,seat-9,d*.04);
    [[-1,1],[1,1]].forEach(([a,b])=>leg(g,1.7,1.15,seat-8.5,lw,a*(w/2-6),b*(d*.34),.05,-a*.04));[[-1,-1],[1,-1]].forEach(([a,b])=>leg(g,1.7,1.15,seat-8.5,lw,a*(w/2-6),b*(d*.3),-.09,-a*.04));
    shell(g,w,h-seat-3,3.4,d*.42,up,seat-2,.78);break}
  case 'sofa':case 'arm':{const f=M(c,{r:.92,map:fabricT,env:.3}),arm=it.t==='arm'?15:18,n=it.t==='arm'?1:Math.max(1,Math.round((w-2*arm)/72)),lg=M('#2a2420',{r:.5,map:woodT});
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>leg(g,1.6,1.1,11,lg,a*(w/2-9),b*(d/2-9),b*.06,-a*.06));
    rbox(g,w,16,d,3,f,0,11,0);rbox(g,w,h-11,17,4,f,0,11,-d/2+8.5);[-1,1].forEach(a=>rbox(g,arm,h*.7-11,d,5,f,a*(w/2-arm/2),11,0));
    const sw=(w-2*arm)/n;for(let i=0;i<n;i++){const x=-w/2+arm+sw/2+i*sw;rbox(g,sw-1,15,d-24,6,f,x,26,5.5);const bk=rbox(g,sw-3,h-44,17,7,f,x,38,-d/2+22);bk.rotation.x=-.13}
    if(it.t==='sofa'){[[-1,'#e8dfd0',.25],[-1,'#b5654a',-.05],[1,'#e8dfd0',-.2]].forEach(([a,pc,rz],i)=>{const pp=rbox(g,40,38,13,8,M(pc,{r:.95,map:fabricT,env:.3}),a*(w/2-arm-26-i%2*16),40,-d/2+30+i%2*4);pp.rotation.set(-.25,a*.15,rz)});
      const th=rbox(g,arm+6,3,d*.75,1.5,M('#cbbba2',{r:1,map:fabricT}),w/2-arm/2,h*.7,4);th.rotation.z=.05}
    else{const pp=rbox(g,38,34,12,8,M('#e8dfd0',{r:.95,map:fabricT}),0,40,-d/2+28);pp.rotation.x=-.25}break}
  case 'tv':{box(g,w,8,d-4,dark(),0,0,-2);const fm=it.fin?frontMat(it):wood(c);box(g,w,h-8,d,fm,0,8,0);const n=Math.max(2,Math.round(w/60)),dw=w/n;for(let i=1;i<n;i++)box(g,.6,h-12,.4,dark(),-w/2+i*dw,10,d/2+.1);
    const tw=Math.min(w*.75,145),th=tw*9/16;box(g,20,2,18,dark(),0,h,-2);box(g,4,8,4,dark(),0,h+2,-4);box(g,tw,th,3,blackGlass(),0,h+9,-4);
    box(g,tw-2,th-2,.2,M('#000',{em:'#fff',ei:S.night?.9:.35,emap:tvT,map:tvT,r:.2}),0,h+10,-2.4);break}
  case 'rug':{const o=box(g,w,Math.max(.8,h),d,M('#fff',{r:1,map:rugT(c)}),0,0,0);o.castShadow=false;break}
  case 'bed':{const f=M(c,{r:.92,map:fabricT,env:.3}),wh=M('#fbfaf7',{r:.95,map:fabricT,env:.3}),lin=M('#e9e1d3',{r:.97,map:fabricT,env:.3}),lg=M('#2a2420',{r:.5,map:woodT});
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>leg(g,1.8,1.4,7,lg,a*(w/2-8),b*(d/2-8)));rbox(g,w,22,d,3,f,0,7,0);rbox(g,w-6,20,d-8,6,wh,0,27,3);
    const hb=rbox(g,w+10,112,10,5,f,0,7,-d/2-3);const nS=Math.max(4,Math.round(w/22));for(let i=1;i<nS;i++)box(g,.5,74,.6,M(c,{r:1}),-w/2-5+(w+10)*i/nS,36,-d/2+2.2);
    rbox(g,w+3,7,d*.7,3.5,lin,0,42,d*.15+1);rbox(g,w+3,9,20,4.5,lin,0,43,-d*.2+1);
    [-1,1].forEach(a=>{const pp=rbox(g,w*.42,15,36,7,wh,a*w*.24,46,-d/2+26);pp.rotation.x=-.32;const dp=rbox(g,w*.3,30,11,6,M(a<0?'#cbbba2':'#b5654a',{r:.95,map:fabricT}),a*w*.15,49,-d/2+38);dp.rotation.set(-.3,0,a*.05)});
    rbox(g,w+5,3,48,1.4,M('#6d5a48',{r:1,map:fabricT}),0,48.5,d/2-34);break}
  case 'wardrobe':{const body=bodyMat(it);box(g,w,8,d-6,dark(),0,0,-3);box(g,w,h-8,d-2,body,0,8,-1);doors(g,w,h-10,9,d/2-2,Math.max(2,Math.round(w/50)),it,{vert:true,hy:8+h*.42});break}
  case 'night':{const m=it.fin?frontMat(it):wood(c);box(g,w,h-8,d,m,0,8,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(g,3,8,3,dark(),a*(w/2-4),0,b*(d/2-4)));box(g,w-3,.5,.5,dark(),0,8+(h-8)/2,d/2);[.25,.75].forEach(k=>cyl(g,1.2,1.2,2,handleM(it)||steel(),0,8+(h-8)*k,d/2,10).rotation.x=Math.PI/2);
    cyl(g,6,7,3,M('#e9e3d8'),-w*.2,h,0);cyl(g,.7,.7,22,steel(),-w*.2,h+3,0);cyl(g,7,11,14,M('#f4efe6',{em:'#ffdca8',ei:S.night?.8:0,op:.95}),-w*.2,h+22,0);break}
  case 'shelf':{const m=it.fin?frontMat(it):M(c,{r:.5});box(g,2,h,d,m,-w/2+1,0,0);box(g,2,h,d,m,w/2-1,0,0);box(g,w,h,1,m,0,0,-d/2+.5);const n=5;seed=w*3+h;
    for(let i=0;i<=n;i++){const y=i*(h-2)/n;box(g,w-4,2,d-1,m,0,y,.5);if(i<n){let x=-w/2+4;while(x<w/2-8){const bw=2.5+rnd()*3,bh=(h/n-6)*(.6+rnd()*.35);box(g,bw,bh,d*.7,M(['#b4553c','#2f4a6b','#d9b44a','#4f6b5a','#e8e2d6','#6b3f5a'][Math.floor(rnd()*6)],{r:.8}),x+bw/2,y+2,0);x+=bw+.4;if(rnd()<.08)x+=10}}}break}
  case 'lamp':{const ls=it.ls||'cone',ceil=WH-it.elev,cordM=dark(),cord=o=>{o.userData.cord=1;o.visible=mode==='walk';return o};
    if(ls==='trio'){const n=3;cord(box(g,w,3,6,M(c,{r:.4,m:.5}),0,ceil-3,0));for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n;cord(cyl(g,.3,.3,ceil-h,cordM,x,h,0,6));const s=new T.Mesh(new T.SphereGeometry(Math.min(14,h/2),28,18),M('#fff',{r:.08,em:lightC(it),ei:lampOn(it)?(S.night?1.2:.3)*Math.max(.2,lb(it)):0,op:.9,env:1.4}));s.position.set(x,h/2,0);g.add(s);cyl(g,3.5,3.5,3,M('#c8a046',{r:.3,m:1}),x,h-2,0,16);if(i===1)bulbLight(g,it,h/2)}break}
    if(ls==='linear'){const cx=Math.min(w*.35,w/2-8);[-1,1].forEach(a=>{cord(cyl(g,.18,.18,ceil-h-2.5,cordM,a*cx,h,0,6));cord(cyl(g,2.2,2.2,1.6,M(c,{r:.4,m:.5}),a*cx,ceil-1.6,0,20))});box(g,w,1.5,d,M(c,{r:.35,m:.6}),0,h-1.5,0);box(g,w,h-1.5,d*.55,M('#fff',{em:lightC(it),ei:lampOn(it)?(S.night?2.6:1)*Math.max(.2,lb(it)):0,op:.95}),0,0,0);bulbLight(g,it,-4);if(lampOn(it)&&S.night){[-1,1].forEach(a=>{const L=new T.PointLight(lightC(it),lb(it)*.6,420,1.6);L.position.set(a*w*.3,-6,0);g.add(L)})}break}
    cord(cyl(g,.4,.4,ceil-h,cordM,0,h,0,6));
    if(ls==='globe'){const s=new T.Mesh(new T.SphereGeometry(w/2,32,20),M(c,{r:.25,em:lightC(it),ei:lampOn(it)?(S.night?1.1:.35)*Math.max(.2,lb(it)):0,op:.93}));s.position.y=h/2;g.add(s);cyl(g,3,3,3,M('#c8a046',{r:.3,m:1}),0,h-1,0)}
    else if(ls==='drum'){const s=new T.Mesh(new T.CylinderGeometry(w/2,w/2,h,40,1,true),M(c,{r:.95,map:fabricT,em:lightC(it),ei:lampOn(it)&&S.night?.35*lb(it):0}));s.material=dsM(s.material);s.position.y=h/2;s.castShadow=true;g.add(s)}
    else if(ls==='cage'){const s=new T.Mesh(new T.IcosahedronGeometry(w/2,1),new T.MeshStandardMaterial({color:c,wireframe:true,roughness:.4,metalness:.8}));s.position.y=h/2;g.add(s)}
    else{const s=new T.Mesh(new T.ConeGeometry(w/2,h,32,1,true),M(c,{r:.35,m:.5,env:1}));s.material=dsM(s.material);s.position.y=h/2;s.castShadow=true;g.add(s)}
    const b=new T.Mesh(new T.SphereGeometry(Math.min(5,w/6),16,10),glow(it));b.position.y=ls==='globe'||ls==='cage'?h/2:2;g.add(b);bulbLight(g,it,ls==='cone'?-4:h/2);break}
  case 'floor':{const m=M(c,{r:.9,map:fabricT,em:lightC(it),ei:lampOn(it)&&S.night?.45*lb(it):0});cyl(g,w*.38,w*.4,3,dark(),0,0,0,28);cyl(g,1,1,h-30,M('#c8a046',{r:.3,m:1}),0,3,0,10);
    const s=new T.Mesh(new T.CylinderGeometry(w*.35,w/2,32,36,1,true),m);s.material=dsM(s.material);s.position.y=h-16;s.castShadow=true;g.add(s);const b=new T.Mesh(new T.SphereGeometry(4,12,8),glow(it));b.position.y=h-18;g.add(b);bulbLight(g,it,h-18);break}
  case 'bin':{const bv=it.bv||'round',bm=mfMat(it,M(c,{r:c.toLowerCase()==='#c9cdd2'?.32:.45,m:c.toLowerCase()==='#c9cdd2'?.55:.1,env:1.4})),blk=M('#1a1a1b',{r:.5});
    if(bv==='round'){cyl(g,w/2-.3,w/2-1,h-6,bm,0,1.5,0,40);const lid=cyl(g,w/2-.2,w/2-.2,4,bm,0,h-4.5,0,40);const dm=new T.Mesh(new T.SphereGeometry(w/2-.2,32,8,0,Math.PI*2,0,.35),bm);dm.position.y=h-5.5;dm.scale.y=.5;g.add(dm);cyl(g,w/2-.8,w/2-.6,1.5,blk,0,0,0,40);box(g,10,1.6,6,blk,0,1,w/2+1)}
    else if(bv==='square'){rbox(g,w,h-3,d,3,bm,0,0,0);rbox(g,w+.4,3,d+.4,3,bm,0,h-3,0);box(g,w*.7,.3,.6,M('#666',{r:.3,m:.8}),0,h-3,d/2+.1);box(g,8,.4,.4,M('#fff',{em:'#cfe8ff',ei:.6}),0,h-1,d/2-1)}
    else{rbox(g,w,h,d,2.5,bm,0,0,0);box(g,.5,h-14,.5,dark(),0,7,d/2+.05);[-1,1].forEach(a=>{box(g,w*.3,1.6,2,M(a<0?'#4b7a5a':'#2d2e30',{r:.4}),a*w/4,h-10,d/2+.8)})}break}
  case 'acc':{const av=it.av||'bowl',mt=mfMat(it,M(c,{r:.35,m:.2,env:1}));
    if(av==='coffee'){const st=M('#c9cdd2',{r:.22,m:.95,env:1.4}),bk=M('#1b1c1e',{r:.4});const zf=d*.25;rbox(g,w,h,d*.75,2.5,mt,0,0,-d/2+d*.375);
      box(g,w*.78,1.6,d/2-zf-1,bk,0,0,zf+(d/2-zf-1)/2);box(g,w*.7,.3,d/2-zf-2.5,st,0,1.6,zf+(d/2-zf-1)/2);
      box(g,w*.6,5,d*.18,mt,0,h*.52,zf+d*.09);cyl(g,1.6,1.4,3.5,st,0,h*.52-3.5,zf+d*.12,16);cyl(g,2.6,2.1,6.5,M('#f4f1ea',{r:.2}),0,1.9,zf+d*.12,20);
      box(g,w*.62,4.5,.5,blackGlass(),0,h-10,zf+.25);[[-1,0],[0,0],[1,0]].forEach(([a])=>cyl(g,.9,.9,.4,M('#fff',{em:'#cfe7ff',ei:.5}),a*w*.15,h-7.8,zf+.6,12).rotation.x=Math.PI/2);
      const wand=cyl(g,.5,.5,h*.35,st,w*.38,h*.25,zf-1,8);box(g,w*.85,.6,d*.6,st,0,h,-d*.15)}
    else if(av==='capsule'){const bk=M('#1b1c1e',{r:.35}),st=M('#c9cdd2',{r:.25,m:.9,env:1.3});rbox(g,w,h*.82,d*.85,3,mt,0,0,-d*.07);rbox(g,w,h*.18,d*.7,3,mt,0,h*.82,-d*.15);box(g,w*.7,1.5,d*.3,bk,0,1,d*.3);box(g,w*.5,.4,d*.25,st,0,9,d*.3);
      cyl(g,2.6,2.2,6,M('#f4f1ea',{r:.2}),0,9.4,d*.3,16);box(g,w*.5,3,3,bk,0,h*.62,d*.35);box(g,w*.8,1.2,d*.4,st,0,h,-d*.05).rotation.x=.12}
    else if(av==='mw'){rbox(g,w,h,d,1.5,mt,0,0,0);box(g,w*.68,h*.76,.6,blackGlass(),-w*.13,h*.12,d/2);box(g,w*.2,h*.76,.6,M('#1d1e20',{r:.3}),w*.37,h*.12,d/2);box(g,1.5,h*.5,1.5,M('#c9cdd2',{r:.2,m:.9}),w*.22,h*.25,d/2+.7);for(let i=0;i<3;i++)box(g,w*.12,1.2,.3,M('#9fd3ff',{em:'#9fd3ff',ei:.5}),w*.37,h*.7-i*4,d/2+.4)}
    else if(av==='toaster'){rbox(g,w,h,d,Math.min(5,d/2-1),mt,0,0,0);[-1,1].forEach(a=>box(g,w*.75,.4,2.6,M('#111',{r:.6}),0,h-.1,a*d*.18));box(g,2,1.5,3,M('#1b1c1e',{r:.4}),w/2+.5,h*.6,0);cyl(g,1.3,1.3,1.5,M('#1b1c1e',{r:.4}),w/2,h*.3,0,12).rotation.z=Math.PI/2}
    else if(av==='mixer'){const st=M('#d5d8dc',{r:.2,m:1,env:1.4});rbox(g,w*.6,h*.12,d,3,mt,0,0,0);rbox(g,w*.35,h*.6,d*.3,4,mt,0,h*.12,-d*.35);const hd=rbox(g,w*.4,h*.28,d*.95,h*.13,mt,0,h*.7,-d*.02);
      const bowl=new T.Mesh(new T.LatheGeometry([[0,0],[w*.18,0],[w*.26,h*.2],[w*.27,h*.36]].map(([a,b])=>new T.Vector2(a,b)),32),M('#e3e6ea',{r:.25,m:.6,env:1.6}));bowl.material=dsM(bowl.material);bowl.position.set(0,h*.12,d*.12);bowl.castShadow=true;g.add(bowl);cyl(g,.8,.8,h*.25,st,0,h*.45,d*.12,8)}
    else if(av==='blender'){rbox(g,w,h*.25,d,3,mt,0,0,0);const jar=cyl(g,w*.45,w*.32,h*.65,new T.MeshPhysicalMaterial({color:'#e8f0f2',roughness:.05,transmission:.6,transparent:true,opacity:.45,thickness:1}),0,h*.25,0,24);cyl(g,w*.46,w*.46,h*.08,M('#1b1c1e',{r:.4}),0,h*.9,0,24);box(g,w*.25,.6,.6,M('#9fd3ff',{em:'#9fd3ff',ei:.6}),0,h*.12,d/2+.1)}
    else if(av==='airfryer'){rbox(g,w,h,d,Math.min(8,w/3),mt,0,0,0);rbox(g,w*.8,h*.45,1.5,4,M('#1b1c1e',{r:.35}),0,h*.08,d/2-.5);box(g,w*.3,2.5,3,M('#2a2b2d',{r:.4}),0,h*.32,d/2+1);box(g,w*.5,h*.12,.4,blackGlass(),0,h*.72,d/2-.2)}
    else if(av==='kettle'){const k=new T.Mesh(new T.LatheGeometry([[0,0],[w*.38,0],[w*.42,h*.15],[w*.4,h*.6],[w*.3,h*.82],[w*.12,h*.88],[0,h*.9]].map(([a,b])=>new T.Vector2(a,b)),36),mt);k.castShadow=true;g.add(k);const hd=new T.Mesh(new T.TorusGeometry(h*.28,1,8,24,Math.PI),M('#1b1c1e',{r:.4}));hd.position.set(-w*.2,h*.55,0);hd.rotation.z=Math.PI/2;g.add(hd);const sp=cyl(g,.9,1.6,w*.3,mt,w*.42,h*.55,0,10);sp.rotation.z=-1}
    else if(av==='bowl'){const b=new T.Mesh(new T.LatheGeometry([[0,0],[w*.2,0],[w*.45,h*.55],[w*.5,h]].map(([a,b])=>new T.Vector2(a,b)),40),M(c,{r:.45,map:woodT}));b.material=dsM(b.material);b.castShadow=true;g.add(b);
      [['#e8b830',5],['#d6452c',4.4],['#7cae3a',4.2],['#f08a24',4.6],['#e8b830',4.8],['#d6452c',4]].forEach(([col,r],i)=>{const a=i*1.1;const f=new T.Mesh(new T.SphereGeometry(r,16,12),M(col,{r:.4,env:.8}));f.position.set(Math.cos(a)*w*.2*(i%3?1:.3),h*.55+r*.6+(i>3?3:0),Math.sin(a)*w*.2*(i%3?1:.3));f.castShadow=true;g.add(f)})}
    else if(av==='boards'){[[w*.95,h,0,'#b98a5a'],[w*.7,h*.78,3,'#6f4a33'],[w*.5,h*.6,6,'#cfa576']].forEach(([bw,bh,z,col],i)=>{const o=rbox(g,bw,bh,2,bw*.12,M(col,{r:.55,map:woodT}),(i-1)*3,0,-d/2+2+z);o.rotation.x=-.08})}
    else{const v=new T.Mesh(new T.LatheGeometry([[0,0],[w*.32,0],[w*.48,h*.18],[w*.3,h*.38],[w*.2,h*.42]].map(([a,b])=>new T.Vector2(a,b)),32),M(c,{r:.85}));v.castShadow=true;g.add(v);const sm=M('#5a4a35',{r:.8}),lf=M('#6e8a55',{r:.8});
      for(let i=0;i<5;i++){const a=i*1.3,t2=.15+i*.06,L=h*.6+i*3;const st=cyl(g,.25,.35,L,sm,0,h*.38,0,5);st.rotation.set(Math.cos(a)*t2,0,Math.sin(a)*t2);for(let j=0;j<6;j++){const l=new T.Mesh(new T.SphereGeometry(1.6,6,4),lf);l.scale.set(1,.3,1.8);const yy=h*.38+L*(.4+j*.1);l.position.set(Math.sin(a)*t2*(yy-h*.38)*-1+((j%2)?1.5:-1.5),yy,Math.cos(a)*t2*(yy-h*.38));g.add(l)}}}break}
  case 'hob':{cooktop(g,it.ck||'ind',w,d,0,0,/^#[0-9a-f]{6}$/i.test(it.color||'')?it.color:null);break}
  case 'hood':{const hv=it.hv||'chimney',ceil=WH-it.elev,mt=mfMat(it,M(c,{r:.3,m:hv==='glass'?.2:.9,env:1.3})),fl=hv==='island'?0:-d/2+14;
    if(hv==='glass'){box(g,w,4,d*.55,mt,0,0,-d/2+d*.275);const gl=box(g,w,.8,d,blackGlass(),0,3,0);gl.rotation.x=-.45;gl.position.set(0,10,0)}
    else{rbox(g,w,h,d,1.2,mt,0,0,0);const tp=new T.Mesh(new T.CylinderGeometry(.72,1,1,4,1),mt);tp.rotation.y=Math.PI/4;tp.scale.set(Math.SQRT2*15,14,Math.SQRT2*Math.min(d,26)/2*(hv==='island'?1:1));tp.position.set(0,h+7,fl);tp.castShadow=true;g.add(tp)}
    const fh=Math.max(0,ceil-(hv==='glass'?4:h+14));box(g,30,fh,hv==='island'?30:24,mt,0,ceil-fh,hv==='island'?0:-d/2+12);
    box(g,w*.7,.3,d*.5,M('#3a3b3d',{r:.5,m:.6}),0,-.2,0);if(lampOn(it)||S.night){box(g,w*.5,.2,1.6,M('#fff',{em:'#fff3dc',ei:S.night?2:.4}),0,-.3,d*.1);if(S.night){const L=new T.SpotLight(0xfff0d8,.5,160,1,.8,1.5);L.position.set(0,-1,0);const tg=new T.Object3D();tg.position.set(0,-100,0);g.add(L,tg);L.target=tg}}break}
  case 'spot':{cyl(g,w/2,w/2,h,M(c,{r:.4}),0,0,0,24);const b=new T.Mesh(new T.CircleGeometry(w*.32,24),glow(it));b.rotation.x=Math.PI/2;b.position.y=-.1;g.add(b);bulbLight(g,it,-2,'spot');break}
  case 'plant':{seed=[...it.id].reduce((a,ch)=>a+ch.charCodeAt(0),1)*97;const pot=M(c,{r:.75,map:microT,env:.4});const ph=Math.min(45,h*.33);const pr=[[0,0],[w*.28,0],[w*.36,ph*.6],[w*.38,ph],[w*.35,ph],[0,ph-3]].map(([a,b])=>new T.Vector2(a,b));const pm=new T.Mesh(new T.LatheGeometry(pr,32),pot);pm.castShadow=pm.receiveShadow=true;g.add(pm);
    cyl(g,w*.34,w*.34,1,M('#3b2f25',{r:1}),0,ph-2.5,0);const lm=[M('#3f7d4a',{r:.55,env:.6}),M('#5b9a58',{r:.55,env:.6}),M('#2f6a40',{r:.55,env:.6})],lg=new T.SphereGeometry(1,10,6),sm=M('#4b5d33',{r:.8});
    const stems=5+Math.floor(rnd()*3);for(let s2=0;s2<stems;s2++){const a=rnd()*6.28,tilt=.15+rnd()*.35,len=(h-ph)*(.6+rnd()*.4);const st=cyl(g,.5,.8,len,sm,0,ph-2,0,6);st.rotation.set(Math.cos(a)*tilt,0,Math.sin(a)*tilt);
      const nl=7+Math.floor(rnd()*5);for(let i=0;i<nl;i++){const t=.3+.7*i/nl,px=Math.sin(Math.sin(a)*tilt)*len*t*-1,py=ph-2+Math.cos(tilt)*len*t,pz=Math.sin(Math.cos(a)*tilt)*len*t;const l=new T.Mesh(lg,lm[(i+s2)%3]);const sz=w*(.09+rnd()*.07);l.scale.set(sz*.55,sz*.08,sz*1.25);l.position.set(-px,py,pz);l.rotation.set(rnd()*.9-.2,rnd()*6.28,rnd()*.6);l.castShadow=true;g.add(l)}}break}
  case 'art':{const fr=M('#1d1b19',{r:.5}),gd=M('#c8a046',{r:.3,m:1});box(g,w,h,d,it.fin==='oak'?wood('#c9a77c'):fr,0,0,0);box(g,w-6,h-6,.4,M('#f4efe6',{r:.9}),0,3,d/2);const a=new T.Mesh(new T.PlaneGeometry(w-14,h-14),new T.MeshStandardMaterial({map:artT(it),roughness:.85}));a.position.set(0,h/2,d/2+.25);g.add(a);break}
  case 'mirror':{const r0=Math.min(w,h)/2;const fr=new T.Mesh(new T.TorusGeometry(r0-1.5,1.6,12,64),M('#c8a046',{r:.25,m:1,env:1.4}));fr.position.set(0,r0,0);g.add(fr);const mi=new T.Mesh(new T.CircleGeometry(r0-2,64),M('#e9eef0',{r:.02,m:1,env:2.2}));mi.position.set(0,r0,.2);g.add(mi);break}
  default:{const m=M(c,{r:.55});const mats=[m,m,m,m,it.img?new T.MeshStandardMaterial({map:imgTex(it.img),roughness:.6}):m,m];const o=new T.Mesh(new T.BoxGeometry(w,h,d),mats);o.position.y=h/2;o.castShadow=o.receiveShadow=true;g.add(o)}}
  return g}
const IT={};function imgTex(u){if(!IT[u]){IT[u]=new T.TextureLoader().load(u,()=>dirty=true);IT[u].encoding=T.sRGBEncoding}return IT[u]}

/* ---------- room ---------- */
let WH=260;const WT=12,roomH=r=>Math.max(220,Math.min(400,Math.round(+r?.H||260)));let walls=[],ceiling=null;
const CUR={linen:{n:'פשתן',c:'#e9e1d3',op:.92},sheer:{n:'וילון שקוף',c:'#f7f5f0',op:.5},dark:{n:'האפלה',c:'#4a4f57',op:1},velvet:{n:'קטיפה',c:'#6d5a48',op:1},sage:{n:'ירוק מרווה',c:'#9aa58c',op:.95}};
function wins(r){if(!r.wins)r.wins=[{id:uid(),k:'e',u:r.D/2,w:Math.min(140,r.D*.4),y:90,h:130,cur:/סלון|שינה/.test(r.name)?'linen':''}];if(!r.wins._m&&/סלון|שינה/.test(r.name)&&r.wins.length===1&&r.wins[0].k==='e'&&!r._wm){r._wm=1;r.wins[0].k='w';r.wins[0].u=r.D/2}return r.wins}
function curtains(wg,o,lc){const c=CUR[o.cur]||CUR.linen,top=WH-5,ph=top-1,pw=Math.max(30,o.w*.32+18),m=new T.MeshStandardMaterial({color:c.c,roughness:.95,map:fabricT,side:T.DoubleSide,transparent:c.op<1,opacity:c.op,envMapIntensity:.35});
  const cc=Math.max(0,Math.min(1,o.cc||0)),outer=o.w/2+pw-14,inner=(o.w/2-14)*(1-cc)-(cc>.98?1.5:0),cw=Math.round(outer-inner),k='cur'+cw;let geo=GC[k];if(!geo){geo=GC[k]=new T.PlaneGeometry(cw,ph,Math.round(cw/2),1);const P=geo.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,Math.sin(P.getX(i)/cw*Math.PI*2*Math.max(3,pw/14)*cw/pw)*3.2);geo.computeVertexNormals()}
  [-1,1].forEach(a=>{const cm=new T.Mesh(geo,m);cm.position.set(lc+a*(inner+cw/2),1+ph/2,WT/2+8);cm.castShadow=c.op===1;cm.receiveShadow=true;cm.userData.win=o.id;wg.add(cm)});
  const rod=cyl(wg,1.1,1.1,o.w+pw*2-10,M('#2a2a2c',{r:.35,m:.8}),0,0,0,10);rod.rotation.z=Math.PI/2;rod.position.set(lc,top+1,WT/2+8);}
const onWallT=it=>['art','mirror','panel','wardrobe','tall','tower','wall','shelf'].includes(it.t)||(it.t==='fridge'&&it.h>=150);
function ghost(m,on){if(!!m.userData.gh===on)return;m.userData.gh=on;m.traverse(c=>{if(!c.isMesh)return;if(on){c.userData.om=c.material;const mk1=x=>{const n=x.clone();n.transparent=true;n.opacity=Math.min(x.opacity??1,.3);n.depthWrite=false;return n};c.material=Array.isArray(c.material)?c.material.map(mk1):mk1(c.material);c.castShadow=false}
  else if(c.userData.om){(Array.isArray(c.material)?c.material:[c.material]).forEach(x=>x.dispose());c.material=c.userData.om;delete c.userData.om;c.castShadow=true}})}
let wivT=0;function wallItemsVis(all){clearTimeout(wivT);wivT=setTimeout(()=>wallItemsVisNow(all),0)}
function wallItemsVisNow(all){{const r=R(),vis={},plan=mode!=='walk'&&O.ph<=.08;walls.forEach(w=>vis[w.k]=all||plan||mode==='walk'||w.g.visible);
  r.items.forEach(it=>{const m=meshes[it.id];if(m)ghost(m,plan&&['wall','hood'].includes(it.t)&&it.elev>=100);if(!onWallT(it))return;if(!m)return;const[fw,fd]=foot(it);const k=it.rot===0&&it.y-fd/2<6?'n':it.rot===180&&it.y+fd/2>r.D-6?'s':it.rot===270&&it.x-fw/2<6?'w':it.rot===90&&it.x+fw/2>r.W-6?'e':null;m.visible=!k||vis[k]!==false});dirty=true}}
function buildRoom(){WH=roomH(R());if($("nightL"))nightUI();if(roomG){scene.remove(roomG);freeObj(roomG)}
  const r=R(),g=new T.Group(),W=r.W,D=r.D;walls=[];
  const ft=floorTex(r.floor).clone();ft.needsUpdate=true;ft.repeat.set(W/ft.userData.size,D/ft.userData.size);
  const fl=new T.Mesh(new T.BoxGeometry(W,2,D),[dark(),dark(),new T.MeshStandardMaterial({map:ft,roughness:r.floor==='porcelain'?.17:r.floor==='tile'||r.floor==='concrete'?.35:.6,envMapIntensity:r.floor==='porcelain'?1:.5}),dark(),dark(),dark()]);fl.position.y=-1;fl.receiveShadow=true;g.add(fl);
  const plinth=new T.Mesh(new T.BoxGeometry(W+WT*2+30,24,D+WT*2+30),M('#e9e4dc',{r:.9}));plinth.position.y=-14;plinth.receiveShadow=true;g.add(plinth);
  const wm=M(r.wall,{r:.92,map:plasterT,env:.5}),cap=M('#f7f5f1',{r:.8});
  const mkWall=(len,x,z,ry,nx,nz,k)=>{const wg=new T.Group();wg.position.set(x,0,z);wg.rotation.y=ry;
    const add=(w,h,px,py)=>{if(w>.5&&h>.5)box(wg,w,h,WT,wm,px,py,0)};
    const ws=wins(r).filter(o=>o.k===k).map(o=>({o,lc:k==='n'?o.u-W/2:k==='s'?W/2-o.u:k==='e'?o.u-D/2:D/2-o.u})).sort((a,b)=>a.lc-b.lc);let cur=-len/2;
    ws.forEach(({o,lc})=>{const a=lc-o.w/2,b=lc+o.w/2,wy=o.y,wh=o.h;if(a>cur)add(a-cur,WH,(cur+a)/2,0);add(o.w,wy,lc,0);add(o.w,WH-wy-wh,lc,wy+wh);
      const fr=M('#f4f2ee',{r:.4}),tag=m=>{m.userData.win=o.id;return m};if(wy>2)tag(box(wg,o.w,4,WT+4,fr,lc,wy-4,0));tag(box(wg,o.w,4,WT,fr,lc,wy+wh,0));tag(box(wg,4,wh,WT,fr,lc-o.w/2+2,wy,0));tag(box(wg,4,wh,WT,fr,lc+o.w/2-2,wy,0));if(o.w>90)tag(box(wg,3,wh,6,fr,lc,wy,0));
      const sky=new T.Mesh(new T.PlaneGeometry(o.w,wh),new T.MeshBasicMaterial({map:S.night?skyNight:skyDay,toneMapped:false}));sky.position.set(lc,wy+wh/2,-WT/2+1);tag(sky);wg.add(sky);
      const gl=new T.Mesh(new T.PlaneGeometry(o.w-6,wh-6),glassM(false));gl.position.set(lc,wy+wh/2,0);tag(gl);wg.add(gl);
      if(o.cur)curtains(wg,o,lc);cur=b});
    add(len/2-cur,WH,(cur+len/2)/2,0);
    box(wg,len,2,WT+1,cap,0,WH,0);
    const stub=new T.Group();box(stub,len,14,WT,wm,0,0,0);box(stub,len,1,WT+1,cap,0,14,0);stub.position.copy(wg.position);stub.rotation.y=ry;stub.visible=false;g.add(stub);
    g.add(wg);walls.push({k,g:wg,stub,n:new T.Vector3(nx,0,nz),p:new T.Vector3(x,0,z)})};
  mkWall(W+WT*2,0,-D/2-WT/2,0,0,-1,'n');mkWall(W+WT*2,0,D/2+WT/2,Math.PI,0,1,'s');mkWall(D,-W/2-WT/2,0,Math.PI/2,-1,0,'w');mkWall(D,W/2+WT/2,0,-Math.PI/2,1,0,'e');
  ceiling=new T.Mesh(new T.PlaneGeometry(W,D),M('#f5f3ef',{r:.95}));ceiling.rotation.x=Math.PI/2;ceiling.position.y=WH;ceiling.visible=mode==='walk';g.add(ceiling);
  nightLights=[];ceilBits=[];if(S.night){[[.28,.3],[.72,.3],[.28,.72],[.72,.72]].forEach(([a,b])=>{const L=new T.PointLight(0xffd6a0,r.items.some(i=>['lamp','ring','spot','floor'].includes(i.t))?.14:.45,700,1.4);L.position.set((a-.5)*W,WH-15,(b-.5)*D);g.add(L);nightLights.push(L);const s=new T.Mesh(new T.CylinderGeometry(5,5,1,20),M('#fff',{em:'#fff1d6',ei:2}));s.position.copy(L.position).y=WH-.5;s.visible=mode==='walk';ceilBits.push(s);g.add(s)})}
  const S2=Math.max(W,D);sun.position.set(W*.9,420,-D*.2);sun.target.position.set(0,0,0);Object.assign(sun.shadow.camera,{left:-S2*.8,right:S2*.8,top:S2*.8,bottom:-S2*.8,near:10,far:2400});sun.shadow.camera.updateProjectionMatrix();
  sun.intensity=S.night?.04:1.4;sun.color.set(S.night?0x8aa0ff:0xffe9d2);hemi.intensity=S.night?.05:.12;scene.environment=S.night?null:ENV;rn.toneMappingExposure=S.night?1.05:.6;
  stage.style.background=S.night?'radial-gradient(120% 90% at 50% 35%,#1d2338,#07080d)':'';
  wallAO(g,W,D);envScale(g);scene.add(roomG=g);envScale(itemsG);dirty=true}
const meshes={};
function lightBudget(){const L=[];itemsG.traverse(o=>{if(o.isPointLight||o.isSpotLight)L.push(o)});L.sort((a,b)=>b.intensity*(b.distance||999)-a.intensity*(a.distance||999));L.forEach((l,i)=>l.visible=i<10)}
const ENVK=.55;function envScale(root){const k=S.night?1:ENVK;(root||scene).traverse(o=>{const ms=o.material?[].concat(o.material):[];ms.forEach(m=>{if(m.envMapIntensity==null)return;if(m.userData.env0==null)m.userData.env0=m.envMapIntensity;m.envMapIntensity=m.userData.env0*k})})}
const CSHT=new Map(),CSHM=new Map(),CST={base:.5,sink:.5,dish:.5,oven:.5,fridge:.5,island:.5,tall:.5,tower:.5,wardrobe:.45,bed:.4,sofa:.45,arm:.4,tv:.4,night:.4,shelf:.35,bin:.35,box:.35,plant:.3,desk:.25,table:.22,chair:.22,stool:.2,coffee:.3,floor:.2};
function cshMat(fx,fz,o){const k=fx+'|'+fz+'|'+o;if(CSHM.has(k))return CSHM.get(k);let t=CSHT.get(fx+'|'+fz);if(!t){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),ix=64*fx,iz=64*fz,bl=Math.max(6,Math.min(64-ix,64-iz)*.9);g.shadowColor='#000';g.shadowBlur=bl;g.shadowOffsetX=400;g.fillStyle='#000';g.fillRect(64-ix-400,64-iz,ix*2,iz*2);t=new T.CanvasTexture(c);CSHT.set(fx+'|'+fz,t)}
  const m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:o,userData:{keep:1}});CSHM.set(k,m);return m}
function contact(g,it){const o=CST[it.t];if(!o||(it.elev||0)>3)return;const pad=it.t==='chair'||it.t==='stool'?6:11,w=it.w+pad*2,d=it.d+pad*2,q=v=>Math.round(v*20)/20;
  const m=new T.Mesh(new T.PlaneGeometry(w,d),cshMat(q(it.w/w),q(it.d/d),o));m.rotation.x=-Math.PI/2;m.position.y=-((it.elev||0)+(g.userData.drop||0))+.35;m.renderOrder=1;m.raycast=()=>{};m.userData.csh=1;g.add(m)}
function wallAO(g,W,D){const c=document.createElement('canvas');c.width=4;c.height=64;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.35,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,4,64);const t=new T.CanvasTexture(c);
  const mat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:S.night?.35:.22});const A=34;
  [[W,0,-D/2+A/2,0],[W,0,D/2-A/2,Math.PI],[D,-W/2+A/2,0,-Math.PI/2],[D,W/2-A/2,0,Math.PI/2]].forEach(([len,x0,z0,ry])=>{const m=new T.Mesh(new T.PlaneGeometry(len,A),mat);m.rotation.set(-Math.PI/2,0,ry);m.position.set(x0,.25,z0);m.raycast=()=>{};m.renderOrder=1;g.add(m)})}
function buildItems(){WH=roomH(R());wallItemsVis();itemsG.children.forEach(freeObj);itemsG.clear();for(const k in meshes)delete meshes[k];const r=R();
  r.items.forEach(it=>{const g=build(it,r.topF);place(g,it);contact(g,it);g.userData.id=it.id;itemsG.add(g);meshes[it.id]=g});envScale(itemsG);lightBudget();selBox();buildSplash();dirty=true}
function buildSplash(){splashG.children.forEach(freeObj);splashG.clear();const r=R();splashG.userData.walls=[];if(!r.splash){dirty=true;return}const tm=topMat(r.splashF||r.topF),top=r.splashTop||148,seg={n:[],s:[],e:[],w:[]};
  r.items.forEach(it=>{if(!['base','sink','oven','dish'].includes(it.t)||it.elev>0)return;const[fw,fd]=foot(it);
    if(it.rot===0&&it.y-fd/2<8)seg.n.push([it.x-fw/2,it.x+fw/2,it.h]);else if(it.rot===180&&it.y+fd/2>r.D-8)seg.s.push([it.x-fw/2,it.x+fw/2,it.h]);
    else if(it.rot===90&&it.x+fw/2>r.W-8)seg.e.push([it.y-fd/2,it.y+fd/2,it.h]);else if(it.rot===270&&it.x-fw/2<8)seg.w.push([it.y-fd/2,it.y+fd/2,it.h])});
  for(const k in seg)if(seg[k].length)splashG.userData.walls.push(k);const sp=r.splashSpan||{};for(const k in sp)if(sp[k])seg[k].push([...sp[k]]);
  for(const k in seg){const L=seg[k].sort((p,q)=>p[0]-q[0]),M2=[];L.forEach(v=>{const l=M2[M2.length-1];if(l&&v[0]<=l[1]+2){l[1]=Math.max(l[1],v[1]);l[2]=Math.max(l[2],v[2])}else M2.push([...v])});
    M2.forEach(([a0,b0,h])=>{let parts=[[a0,b0]];wins(r).filter(o=>o.k===k&&o.y<top&&o.y+o.h>h).forEach(o=>{const w0=o.u-o.w/2-3,w1=o.u+o.w/2+3;parts=parts.flatMap(([a,b])=>[[a,Math.min(b,w0)],[Math.max(a,w1),b]]).filter(q=>q[1]-q[0]>1)});
      parts.forEach(([a,b])=>{const len=b-a,c=(a+b)/2,hh=top-h;if(hh<=0)return;let m;
      if(k==='n')m=box(splashG,len,hh,1.5,tm,c-r.W/2,h,-r.D/2+.75);else if(k==='s')m=box(splashG,len,hh,1.5,tm,c-r.W/2,h,r.D/2-.75);
      else if(k==='e')m=box(splashG,1.5,hh,len,tm,r.W/2-.75,h,c-r.D/2);else m=box(splashG,1.5,hh,len,tm,-r.W/2+.75,h,c-r.D/2);m.userData.spl={k,a,b,h}})})}dirty=true}
function visUp(o){while(o){if(!o.visible)return false;o=o.parent}return true}
function hitWin(e){setNdc(e);const hs=ray.intersectObjects(walls.map(w=>w.g),true);for(const h of hs){if(!visUp(h.object))continue;const id=h.object.userData.win;return id?R().wins.find(o=>o.id===id)||null:null}return null}
function hitSplash(e){if(!splashG.children.length)return null;setNdc(e);const h=ray.intersectObjects(splashG.children,false)[0];return h?{...h.object.userData.spl,p:h.point}:null}
const splLen=k=>k==='n'||k==='s'?R().W:R().D,splU=(k,p)=>k==='n'||k==='s'?p.x+R().W/2:p.z+R().D/2;
function splMode(q){const u=splU(q.k,q.p),ed=Math.min(22,(q.b-q.a)*.2);return u-q.a<ed?'a':q.b-u<ed?'b':'h'}
function splPlane(k){const r=R();return k==='n'?new T.Plane(new T.Vector3(0,0,1),r.D/2):k==='s'?new T.Plane(new T.Vector3(0,0,-1),r.D/2):k==='e'?new T.Plane(new T.Vector3(-1,0,0),r.W/2):new T.Plane(new T.Vector3(1,0,0),r.W/2)}
function hobY(it){const r=R();let y=90;for(const o of r.items){if(o===it||!['base','sink','oven','dish','island','tall','table','coffee','desk','night','tv','shelf'].includes(o.t))continue;const[fw,fd]=foot(o);if(Math.abs(it.x-o.x)<fw/2&&Math.abs(it.y-o.y)<fd/2){y=o.elev+o.h;break}}return y}
function place(g,it){const r=R();if(it.t==='hob'||it.t==='acc')it.elev=hobY(it);g.position.set(it.x-r.W/2,it.elev+(g.userData.drop||0),it.y-r.D/2);g.rotation.y=-it.rot*Math.PI/180;for(const c of g.children)if(c.userData.csh){c.position.y=-((it.elev||0)+(g.userData.drop||0))+.35;c.visible=(it.elev||0)<=3}}
let selMesh=null;
const selMatA=new T.LineBasicMaterial({color:0xc08a45,depthTest:false,transparent:true}),selMatB=new T.LineBasicMaterial({color:0xe0b46e,depthTest:false,transparent:true,opacity:.85}),selMatL=new T.LineBasicMaterial({color:0xd9534f,depthTest:false,transparent:true});
function selBox(){if(selMesh){scene.remove(selMesh);selMesh.children.forEach(c=>c.geometry.dispose())}selMesh=null;if(sel&&!msel.has(sel))msel.add(sel);
  for(const id of [...msel])if(!R().items.some(i=>i.id===id))msel.delete(id);if(sel&&!msel.has(sel))sel=null;
  const its=SI();if(!its.length){dimClear();return}selMesh=new T.Group();
  its.forEach(it=>{const l=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(it.w+4,Math.max(2,it.h)+4,it.d+4)),it.lock?selMatL:it.id===sel?selMatA:selMatB);l.renderOrder=10;l.userData.id=it.id;selMesh.add(l)});syncSel()}
function syncSel(){if(!selMesh)return;const r=R();selMesh.children.forEach(l=>{const it=r.items.find(i=>i.id===l.userData.id);if(!it)return;l.position.set(it.x-r.W/2,it.elev+Math.max(2,it.h)/2,it.y-r.D/2);l.rotation.y=-it.rot*Math.PI/180});if(!selMesh.parent)scene.add(selMesh);dimDirty=true}
function rebuildOne(it){if(onWallT(it)||it.t==='hood')wallItemsVis();const old=meshes[it.id];if(old){itemsG.remove(old);freeObj(old)}const g=build(it,R().topF);place(g,it);contact(g,it);envScale(g);g.userData.id=it.id;itemsG.add(g);meshes[it.id]=g;lightBudget();selBox();buildSplash();dirty=true}

/* ---------- camera ---------- */
let mode='orbit',dirty=true,ceilBits=[];
const DEF={th:.75,ph:.9};
const O={th:.75,ph:.9,rad:900,tgt:new T.Vector3(0,40,0)},Ot={th:.75,ph:.9,rad:900,tgt:new T.Vector3(0,40,0)};
const Wk={pos:new T.Vector3(),yaw:0,pitch:-.08,keys:new Set(),goal:null};
const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
function fitCam(){const r=R(),a=cam.aspect||1.5;Ot.rad=Math.max(r.W,r.D)*(a<1?2.5:1.75);Ot.tgt.set(0,mode==='top'?0:50,0)}
function resetView(){fitCam();if(mode==='top'){Ot.ph=.0001;Ot.th=0}else{Ot.ph=DEF.ph;Ot.th=Math.round(O.th/(Math.PI/2))*(Math.PI/2)+Math.PI/4}dirty=true}
function blocked(x,z){const r=R();for(const it of r.items){if(it.elev>100||it.h<35||['rug','lamp','spot','ring','panel','art','mirror'].includes(it.t))continue;const[fw,fd]=foot(it),cx=it.x-r.W/2,cz=it.y-r.D/2;if(Math.abs(x-cx)<fw/2+16&&Math.abs(z-cz)<fd/2+16)return true}return false}
function walkStep(dx,dz){const r=R(),free=blocked(Wk.pos.x,Wk.pos.z),lim=(v,m)=>Math.max(-m+22,Math.min(m-22,v));const nx=lim(Wk.pos.x+dx,r.W/2),nz=lim(Wk.pos.z+dz,r.D/2);let moved=false;
  if(free||!blocked(nx,Wk.pos.z)){moved=moved||nx!==Wk.pos.x;Wk.pos.x=nx}if(free||!blocked(Wk.pos.x,nz)){moved=moved||nz!==Wk.pos.z;Wk.pos.z=nz}return moved}
function freeSpot(x,z){const r=R();if(!blocked(x,z))return[x,z];for(let rad=20;rad<Math.max(r.W,r.D);rad+=20)for(let a=0;a<6.28;a+=.4){const px=x+Math.cos(a)*rad,pz=z+Math.sin(a)*rad;if(Math.abs(px)<r.W/2-25&&Math.abs(pz)<r.D/2-25&&!blocked(px,pz))return[px,pz]}return[x,z]}
function enterWalk(x,z,yaw){const r=R(),cl=(v,m)=>Math.max(-m+30,Math.min(m-30,v));const[px,pz]=freeSpot(cl(x??0,r.W/2),cl(z??r.D/2-60,r.D/2));Wk.pos.set(px,160,pz);Wk.yaw=yaw??Math.atan2(px,pz);Wk.pitch=-.1;Wk.goal=null;setMode('walk',true)}
function setMode(m,keep){mode=m;triNeed=true;document.querySelectorAll('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
  $('pad').style.display=m==='walk'?'grid':'none';stage.classList.toggle('walking',m==='walk');
  hint(m==='walk'?'גררו רהיט כדי להזיז אותו · לחיצה על הרצפה כדי ללכת · גררו את הרקע כדי להסתכל · Esc ליציאה':m==='top'?'גררו את הרקע כדי להזיז את התוכנית · גלגלת לזום · לחיצה כפולה להתמקד':'גררו רהיט כדי להזיז · Shift+לחיצה לבחירת כמה פריטים · Shift+גרירה על הרקע לבחירה במלבן · כפתור ימני להזזת המבט');
  itemsG.traverse(o=>{if(o.userData.cord)o.visible=m==='walk'});cam.fov=m==='walk'?62:42;cam.updateProjectionMatrix();ceilBits.forEach(b=>b.visible=m==='walk');
  if(m==='walk'){if(!keep){const r=R();enterWalk(0,r.D/2-60,0);return}ceiling.visible=true}else{ceiling.visible=false;fitCam();if(m==='top'){Ot.ph=.0001;Ot.th=0}else{Ot.ph=DEF.ph;Ot.th=DEF.th}}
  dirty=true}
let hintT;function hint(t){const h=$('hint');h.textContent=t;h.classList.add('show');clearTimeout(hintT);hintT=setTimeout(()=>h.classList.remove('show'),7000)}
function clampTgt(){const r=R();Ot.tgt.x=Math.max(-r.W/2-60,Math.min(r.W/2+60,Ot.tgt.x));Ot.tgt.z=Math.max(-r.D/2-60,Math.min(r.D/2+60,Ot.tgt.z))}
function focusItem(it){if(!it)return;const r=R();if(mode==='walk'){const cx=it.x-r.W/2,cz=it.y-r.D/2;Wk.yaw=Math.atan2(-(cx-Wk.pos.x),-(cz-Wk.pos.z));dirty=true;return}
  Ot.tgt.set(it.x-r.W/2,Math.min(120,it.elev+it.h/2),it.y-r.D/2);Ot.rad=Math.max(220,Math.max(it.w,it.d,it.h)*3);if(mode==='orbit'&&Ot.ph>1.1)Ot.ph=.95;dirty=true}
function updCam(dt){let moving=false;
  if(mode==='walk'){const k=Wk.keys,sp=230*dt,f=new T.Vector3(-Math.sin(Wk.yaw),0,-Math.cos(Wk.yaw)),s=new T.Vector3(-f.z,0,f.x);let mx=0,mz=0;
    if(k.has('f')){mx+=f.x;mz+=f.z}if(k.has('b')){mx-=f.x;mz-=f.z}if(k.has('r')){mx+=s.x;mz+=s.z}if(k.has('l')){mx-=s.x;mz-=s.z}
    if(k.has('tl')){Wk.yaw+=1.6*dt;moving=true}if(k.has('tr')){Wk.yaw-=1.6*dt;moving=true}
    if(mx||mz){const n=Math.hypot(mx,mz);walkStep(mx/n*sp,mz/n*sp);Wk.goal=null;moving=true}
    if(Wk.goal){const dx=Wk.goal.x-Wk.pos.x,dz=Wk.goal.z-Wk.pos.z,d=Math.hypot(dx,dz);Wk.yaw+=angDiff(Wk.yaw,Math.atan2(-dx,-dz))*Math.min(1,dt*5);
      if(d<6||!walkStep(dx/d*Math.min(d,260*dt),dz/d*Math.min(d,260*dt)))Wk.goal=null;moving=true}
    cam.position.copy(Wk.pos);cam.rotation.set(Wk.pitch,Wk.yaw,0,'YXZ');walls.forEach(w=>{w.g.visible=true;w.stub.visible=false});wallItemsVis(true);return moving}
  const e=1-Math.pow(.0008,dt);
  for(const k of['th','ph','rad']){const d=Ot[k]-O[k];if(Math.abs(d)>1e-4){O[k]+=d*e;moving=true}else O[k]=Ot[k]}
  if(O.tgt.distanceTo(Ot.tgt)>.05){O.tgt.lerp(Ot.tgt,e);moving=true}
  cam.position.set(O.tgt.x+O.rad*Math.sin(O.ph)*Math.sin(O.th),O.tgt.y+O.rad*Math.cos(O.ph),O.tgt.z+O.rad*Math.sin(O.ph)*Math.cos(O.th));cam.lookAt(O.tgt);
  walls.forEach(w=>{const out=new T.Vector3().subVectors(cam.position,w.p).dot(w.n)>0;const show=!out&&O.ph>.08;if(w.g.visible!==show)wallItemsVis();w.g.visible=show;w.stub.visible=!show});
  return moving}
function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;rn.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}
const ro=new ResizeObserver(resize);ro.observe(stage);

/* ---------- interaction ---------- */
const ray=new T.Raycaster(),ndc=new T.Vector2(),floorP=new T.Plane(new T.Vector3(0,1,0),0);
const ptrs=new Map();let drag=null,orbit=null,pinch=null;
function setNdc(e){const b=rn.domElement.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(ndc,cam)}
let winHit_=null,hitP=null,lastEv=null,marq=null,splDrag=null,splHit=null,splSel=false,winDrag=null,winSel=null,topSel=false,rsz=null;function hitItem(e,skipFlat){setNdc(e);const hs=ray.intersectObjects(itemsG.children,true).filter(x=>x.object.type==='Mesh'&&x.object.visible);for(const h of hs){let o=h.object;while(o&&!o.userData.id)o=o.parent;const it=o&&R().items.find(i=>i.id===o.userData.id);if(!it||skipFlat&&it.t==='rug')continue;hitP=h.point;return it}return null}
function floorPt(e,y=0){setNdc(e);floorP.constant=-y;const p=new T.Vector3();return ray.ray.intersectPlane(floorP,p)?p:null}
function panBy(dx,dy){const s=Ot.rad/(stage.clientHeight||800)*1.15;const fx=new T.Vector3(Math.cos(O.th),0,-Math.sin(O.th)),fz=new T.Vector3(Math.sin(O.th),0,Math.cos(O.th));Ot.tgt.addScaledVector(fx,-dx*s).addScaledVector(fz,-dy*s);clampTgt()}
function select(id,add){const r=R();splSel=false;winSel=null;topSel=false;
  if(add&&id){if(msel.has(id)&&msel.size>1){const it=r.items.find(i=>i.id===id);const ids=it?.grp?r.items.filter(o=>o.grp===it.grp).map(o=>o.id):[id];ids.forEach(x=>msel.delete(x));if(!msel.has(sel))sel=[...msel].pop()||null}
    else{if(sel)msel.add(sel);const it=r.items.find(i=>i.id===id);(it?.grp?r.items.filter(o=>o.grp===it.grp):[it]).forEach(o=>o&&msel.add(o.id));sel=id}}
  else{msel.clear();sel=id;if(id){const it=r.items.find(i=>i.id===id);if(it?.grp)r.items.forEach(o=>o.grp===it.grp&&msel.add(o.id));msel.add(id)}}
  selBox();renderSel();renderList();dirty=true}
const cv=rn.domElement;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2){if(drag){if(!drag.moved)hist.pop();drag=null}orbit=null;const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};return}
  const it=e.button===0?hitItem(e,mode==='walk'):null;
  if(it&&(e.shiftKey||e.ctrlKey||e.metaKey)){select(it.id,true);if(msel.size>1)toast(`${msel.size} פריטים נבחרו · גררו אחד מהם כדי להזיז את כולם`);return}
  if(it){const wasSel=msel.size===1&&sel===it.id,r=R(),py=mode==='walk'?Math.max(it.elev,Math.min(hitP.y,it.elev+it.h)):it.elev,p=floorPt(e,py);if(!p)return;if(!msel.has(it.id))select(it.id);else if(sel!==it.id){sel=it.id;selBox();renderSel()}
    const grp=SI();if(grp.some(o=>o.lock)){toast('פריט נעול · אפשר לבטל את הנעילה בפאנל');return}
    const sd=wasSel&&rszSide(it,hitP);if(sd){snap();rszStart(it,sd,py);return}
    snap();drag={topHit:TOPT.includes(it.t)&&!['table','coffee','desk'].includes(it.t)&&hitP.y>it.elev+it.h-6,it,py,ox:it.x-(p.x+r.W/2),oy:it.y-(p.z+r.D/2),moved:false,sx:e.clientX,sy:e.clientY,rx:it.x,ry:it.y,lx:e.clientX,ly:e.clientY,x0:it.x,y0:it.y,rot0:it.rot,grp:grp.filter(o=>o!==it).map(o=>({o,x0:o.x,y0:o.y}))};cv.style.cursor='grabbing';Wk.goal=null}
  else if(e.button===0&&!e.shiftKey&&(winHit_=hitWin(e))){snap();winDrag={o:winHit_,moved:false,sx:e.clientX,sy:e.clientY,u0:winHit_.u};Wk.goal=null}
  else if(e.button===0&&!e.shiftKey&&(splHit=hitSplash(e))){snap();splDrag={...splHit,mode:splMode(splHit),moved:false,sx:e.clientX,sy:e.clientY};Wk.goal=null}
  else if(e.button===0&&(e.shiftKey||mode!=='walk'&&outsideRoom(e))){startMarq(e)}
  else{if(e.button===0&&mode!=='walk'){clearTimeout(lpT);const x0=e.clientX,y0=e.clientY;lpT=setTimeout(()=>{if(orbit&&!orbit.moved&&Math.hypot((lastEv?.clientX??x0)-x0,(lastEv?.clientY??y0)-y0)<6){orbit=null;startMarq({clientX:x0,clientY:y0});hint('בחירה מרובה: גררו מסגרת סביב הפריטים')}},380)}orbit={x:e.clientX,y:e.clientY,pan:e.button===2||e.button===1||(mode==='top'&&e.button===0),rot:mode==='top'&&e.button===2,moved:false,it}}});
cv.addEventListener('pointermove',e=>{lastEv=e;
  if(!ptrs.has(e.pointerId)){if(e.pointerType==='mouse'){const it=hitItem(e,mode==='walk');let c=it?'grab':'';if(it&&it.id===sel&&msel.size===1&&rszSide(it,hitP))c='ew-resize';if(!it){if(hitWin(e))c='move';else{const q=hitSplash(e);if(q)c=splMode(q)==='h'?'ns-resize':'ew-resize'}}cv.style.cursor=c}return}
  const prev=ptrs.get(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2&&pinch){const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    if(mode==='walk'){walkStep(-Math.sin(Wk.yaw)*(d-pinch.d)*1.2,-Math.cos(Wk.yaw)*(d-pinch.d)*1.2);dirty=true}else{Ot.rad=Math.max(120,Math.min(4000,Ot.rad*pinch.d/d));panBy(mx-pinch.mx,my-pinch.my)}pinch={d,mx,my};return}
  if(winDrag){if(!winDrag.moved&&Math.abs(e.clientX-winDrag.sx)+Math.abs(e.clientY-winDrag.sy)<5)return;winDrag.moved=true;setNdc(e);const pt=new T.Vector3(),o=winDrag.o;if(!ray.ray.intersectPlane(splPlane(o.k),pt))return;const L=splLen(o.k);o.u=Math.round(Math.max(o.w/2+4,Math.min(L-o.w/2-4,splU(o.k,pt))));if(Math.abs(o.u-L/2)<6)o.u=L/2;hint(`חלון: ${Math.round(o.u-o.w/2)} ס״מ מהפינה`);buildRoom();buildSplash();return}
  if(rsz){rszMove(e);return}
  if(splDrag){if(!splDrag.moved&&Math.abs(e.clientX-splDrag.sx)+Math.abs(e.clientY-splDrag.sy)<4)return;splDrag.moved=true;setNdc(e);const pt=new T.Vector3();if(!ray.ray.intersectPlane(splPlane(splDrag.k),pt))return;const r=R(),q=splDrag;
    if(q.mode==='h'){let t=Math.round(pt.y);t=Math.max(100,Math.min(WH,t));if(Math.abs(t-148)<6)t=148;if(WH-t<8)t=WH;r.splashTop=t;hint(`גובה החיפוי: ${t} ס״מ${t===WH?' (עד התקרה)':t===148?' (עד הארונות העליונים)':''}`)}
    else{const L=splLen(q.k);let u=Math.round(splU(q.k,pt));if(u<8)u=0;if(u>L-8)u=L;r.splashSpan=r.splashSpan||{};const cur=r.splashSpan[q.k]||[q.a,q.b,q.h];
      if(q.mode==='a'){u=Math.min(u,q.b-10);r.splashSpan[q.k]=[u,Math.max(cur[1],q.b),q.h]}else{u=Math.max(u,q.a+10);r.splashSpan[q.k]=[Math.min(cur[0],q.a),u,q.h]}hint(`רוחב החיפוי: ${Math.round(r.splashSpan[q.k][1]-r.splashSpan[q.k][0])} ס״מ`)}
    buildSplash();return}
  if(marq){marq.x2=e.clientX;marq.y2=e.clientY;marqDraw(stage.getBoundingClientRect());return}
  if(drag){if(!drag.moved&&Math.abs(e.clientX-drag.sx)+Math.abs(e.clientY-drag.sy)<4)return;const r=R(),it=drag.it;
    if(mode==='walk'){const ddx=e.clientX-drag.lx,ddy=e.clientY-drag.ly;drag.lx=e.clientX;drag.ly=e.clientY;const cx=it.x-r.W/2,cz=it.y-r.D/2,dist=Math.max(90,Math.hypot(cx-Wk.pos.x,cz-Wk.pos.z)),k=dist*2*Math.tan(cam.fov*Math.PI/360)/(stage.clientHeight||800);
      const fx=-Math.sin(Wk.yaw),fz=-Math.cos(Wk.yaw),sx=-fz,sz=fx;drag.rx+=(sx*ddx-fx*ddy*1.6)*k;drag.ry+=(sz*ddx-fz*ddy*1.6)*k;
      const[fw,fd]=foot(it);drag.rx=Math.min(Math.max(drag.rx,fw/2),r.W-fw/2);drag.ry=Math.min(Math.max(drag.ry,fd/2),r.D-fd/2);it.x=drag.rx;it.y=drag.ry}
    else{const p=floorPt(e,drag.py);if(!p)return;it.x=p.x+r.W/2+drag.ox;it.y=p.z+r.D/2+drag.oy}
    if(!drag.grp.length&&!e.altKey){autoFace(it,drag);if(faceSeat(it))selBox()}snapItem(it,e.altKey);
    if(drag.grp.length){let dx=it.x-drag.x0,dy=it.y-drag.y0;for(const g of drag.grp){const[fw,fd]=foot(g.o);dx=Math.min(Math.max(dx,fw/2-g.x0),r.W-fw/2-g.x0);dy=Math.min(Math.max(dy,fd/2-g.y0),r.D-fd/2-g.y0)}
      it.x=drag.x0+dx;it.y=drag.y0+dy;for(const g of drag.grp){g.o.x=g.x0+dx;g.o.y=g.y0+dy;place(meshes[g.o.id],g.o)}}
    drag.moved=true;place(meshes[it.id],it);syncSel();dirty=true;return}
  if(orbit){const dx=e.clientX-prev.x,dy=e.clientY-prev.y;if(Math.abs(e.clientX-orbit.x)+Math.abs(e.clientY-orbit.y)>5)orbit.moved=true;if(!orbit.moved)return;
    if(mode==='walk'){Wk.yaw+=dx*.0045;Wk.pitch=Math.max(-1.1,Math.min(1.1,Wk.pitch+dy*.0035));Wk.goal=null;dirty=true}
    else if(orbit.rot){Ot.th-=dx*.006}
    else if(orbit.pan)panBy(dx,dy);
    else{Ot.th-=dx*.006;Ot.ph=Math.max(.1,Math.min(1.48,Ot.ph-dy*.005))}}});
let lastTap=0;
const endPtr=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;cv.style.cursor='';
  clearTimeout(lpT);if(marq){marqEnd();return}
  if(winDrag){const m=winDrag.moved,o=winDrag.o;winDrag=null;if(!m){hist.pop();selectWin(o.id)}else{save();if(winSel)renderSel()}return}
  if(rsz){if(!rsz.moved)hist.pop();rsz=null;save();buildSplash();renderSel();return}
  if(splDrag){const m=splDrag.moved;splDrag=null;if(!m){hist.pop();selectSplash()}else{save();if(splSel)renderSel()}return}
  if(drag){if(!drag.moved){hist.pop();if(drag.topHit&&msel.size===1)topSel=true}else{if(!drag.grp.length&&!e.altKey&&dropOut(drag.it)){place(meshes[drag.it.id],drag.it);syncSel()}save();buildSplash();if(drag.it.rot!==drag.rot0)selBox()}drag=null;renderSel();if(smartOpen())renderSmart();return}
  if(orbit&&!orbit.moved&&e.type==='pointerup'){
    if(mode==='walk'){if(sel)select(null);{const p=floorPt(e,0),r=R();if(p&&Math.abs(p.x)<r.W/2&&Math.abs(p.z)<r.D/2){const[gx,gz]=freeSpot(p.x,p.z);Wk.goal=new T.Vector3(gx,160,gz);ripple(p)}}}
    else if(sel)select(null)}
  orbit=null};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('dblclick',e=>{const it=hitItem(e);if(it){select(it.id);focusItem(it);return}const p=floorPt(e,0),r=R();if(!p)return;
  if(mode==='walk')return;if(Math.abs(p.x)<r.W/2&&Math.abs(p.z)<r.D/2){if(mode==='orbit'){const dx=p.x-cam.position.x,dz=p.z-cam.position.z;enterWalk(p.x,p.z,Math.atan2(-dx,-dz));toast('מצב סיור · Esc ליציאה')}else{Ot.tgt.set(p.x,0,p.z);Ot.rad=Math.max(250,Ot.rad*.6)}}});
cv.addEventListener('wheel',e=>{e.preventDefault();const dy=Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?40:1)));
  if(mode==='walk'){walkStep(-Math.sin(Wk.yaw)*-dy*.5,-Math.cos(Wk.yaw)*-dy*.5);dirty=true;return}
  const f=Math.exp(dy*.0018),nr=Math.max(120,Math.min(4000,Ot.rad*f));
  if(nr<Ot.rad){const p=floorPt(e,0);if(p){const k=1-nr/Ot.rad;Ot.tgt.x+=(p.x-Ot.tgt.x)*k;Ot.tgt.z+=(p.z-Ot.tgt.z)*k;clampTgt()}}Ot.rad=nr},{passive:false});
function ripple(p){const m=new T.Mesh(new T.RingGeometry(8,11,40),new T.MeshBasicMaterial({color:0xc9965a,transparent:true,depthTest:false}));m.rotation.x=-Math.PI/2;m.position.set(p.x,.5,p.z);m.renderOrder=11;scene.add(m);const t0=performance.now();
  anims.push(now=>{const k=Math.min(1,(now-t0)/700);m.scale.setScalar(1+k*2.5);m.material.opacity=1-k;if(k>=1){scene.remove(m);m.geometry.dispose();m.material.dispose()}return k<1})}
function snapItem(it,free){const r=R(),[fw,fd]=foot(it),T8=8,wallish=it.elev>0&&!['hob','acc'].includes(it.t);
  if(!free){let bx=null,by=null,dx=T8,dy=T8;const tryX=(edge,target)=>{const d=Math.abs(edge-target);if(d<dx){dx=d;bx=target-edge}},tryY=(edge,target)=>{const d=Math.abs(edge-target);if(d<dy){dy=d;by=target-edge}};
    const L=it.x-fw/2,Rr=it.x+fw/2,Tp=it.y-fd/2,B=it.y+fd/2;tryX(L,0);tryX(Rr,r.W);tryY(Tp,0);tryY(B,r.D);
    for(const o of r.items){if(o===it||msel.size>1&&msel.has(o.id)||['hob','acc'].includes(o.t)||(o.elev>0)!==wallish||o.t==='rug'||it.t==='rug')continue;const[ow,od]=foot(o),oL=o.x-ow/2,oR=o.x+ow/2,oT=o.y-od/2,oB=o.y+od/2;if(it.x>oL&&it.x<oR&&it.y>oT&&it.y<oB)continue;
      if(B>oT-30&&Tp<oB+30){tryX(L,oR);tryX(Rr,oL);tryX(L,oL);tryX(Rr,oR)}if(Rr>oL-30&&L<oR+30){tryY(Tp,oB);tryY(B,oT);tryY(Tp,oT);tryY(B,oB)}}
    if(bx!==null)it.x+=bx;else it.x=Math.round(it.x);if(by!==null)it.y+=by;else it.y=Math.round(it.y)}
  clamp(it)}

/* keyboard */
let kbT;const KM={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',KeyQ:'tl',KeyE:'tr'};
function camAxis(){const v=new T.Vector3();cam.getWorldDirection(v);return Math.abs(v.x)>Math.abs(v.z)?{fx:Math.sign(v.x),fy:0}:{fx:0,fy:Math.sign(v.z)}}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){e.preventDefault();return $('cmd').hidden?openCmd():closeCmd()}if(!$('qv').hidden||!$('adm').hidden){if(e.key==='Escape'){if(!$('adm').hidden)$('adm').hidden=true;else $('qv').hidden=true}return}if(e.target.closest&&e.target.closest('input,select,textarea,[contenteditable],.paste'))return;if(e.altKey)return;
  if(e.ctrlKey||e.metaKey){if(e.code==='KeyZ'){e.preventDefault();e.shiftKey?redo():undo()}else if(e.code==='KeyY'){e.preventDefault();redo()}else if(e.code==='KeyA'){e.preventDefault();msel.clear();R().items.forEach(i=>msel.add(i.id));sel=R().items.at(-1)?.id||null;selBox();renderSel();renderList();dirty=true;toast(`נבחרו כל ${msel.size} הפריטים`)}
    else if(e.code==='KeyD'){e.preventDefault();dupSel()}else if(e.code==='KeyC'){if(SI().length){e.preventDefault();copySel()}}else if(e.code==='KeyX'){if(SI().length){e.preventDefault();copySel();del(SI()[0])}}else if(e.code==='KeyV'){if(clip&&!$('ipaste').classList.contains('pulse')){e.preventDefault();pasteClip()}}else if(e.code==='KeyK'){e.preventDefault();openCmd()}else if(e.code==='KeyG'){e.preventDefault();groupSel()}else if(e.code==='KeyL'){e.preventDefault();lockSel()}return}
  if(e.code==='Digit1')return setMode('orbit');if(e.code==='Digit2')return setMode('top');if(e.code==='Digit3')return setMode('walk');if(e.code==='KeyH')return togglePanels();
  if(mode==='walk'){if(KM[e.code]){Wk.keys.add(KM[e.code]);e.preventDefault();return}if(e.key==='Escape'){if(sel)select(null);else setMode('orbit');return}}
  const it=R().items.find(i=>i.id===sel);
  if(e.key==='Escape'){if(it)select(null);return}
  if(e.key==='+'||e.key==='='){Ot.rad=Math.max(120,Ot.rad*.85);return}if(e.key==='-'||e.key==='_'){Ot.rad=Math.min(4000,Ot.rad*1.18);return}
  if(e.code==='KeyQ'){Ot.th+=Math.PI/4;return}if(e.code==='KeyE'){Ot.th-=Math.PI/4;return}if(e.code==='Home'||e.code==='KeyC'&&!it){resetView();return}
  if(it&&e.code==='KeyF'){focusItem(it);return}
  if(it){if(e.code==='KeyR'){rotate(it);return}if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();del(it);return}
    if(e.code.startsWith('Arrow')){e.preventDefault();const its=SI();if(its.some(o=>o.lock))return toast('יש פריט נעול בבחירה');if(!e.repeat)snap();const s=e.shiftKey?10:1,{fx,fy}=camAxis(),dir={ArrowUp:[fx,fy],ArrowDown:[-fx,-fy],ArrowLeft:[fy,-fx],ArrowRight:[-fy,fx]}[e.code];
      moveBy(its,dir[0]*s,dir[1]*s);save();clearTimeout(kbT);kbT=setTimeout(()=>{buildSplash();if(smartOpen())renderSmart()},250);return}}
  if(e.code==='ArrowLeft'){Ot.th+=.12;e.preventDefault()}else if(e.code==='ArrowRight'){Ot.th-=.12;e.preventDefault()}else if(e.code==='ArrowUp'){Ot.ph=Math.max(.1,Ot.ph-.08);e.preventDefault()}else if(e.code==='ArrowDown'){Ot.ph=Math.min(1.48,Ot.ph+.08);e.preventDefault()}
  else if(e.code==='KeyW')panBy(0,40);else if(e.code==='KeyS')panBy(0,-40);else if(e.code==='KeyA')panBy(40,0);else if(e.code==='KeyD')panBy(-40,0)});
document.addEventListener('keyup',e=>{if(KM[e.code])Wk.keys.delete(KM[e.code])});
window.addEventListener('blur',()=>Wk.keys.clear());
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);Wk.keys.add(k)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>Wk.keys.delete(k)});

/* nav widget + minimap */
const navAct={rl:()=>mode==='walk'?(Wk.yaw+=Math.PI/4):(Ot.th+=Math.PI/4),rr:()=>mode==='walk'?(Wk.yaw-=Math.PI/4):(Ot.th-=Math.PI/4),zi:()=>mode==='walk'?walkStep(-Math.sin(Wk.yaw)*60,-Math.cos(Wk.yaw)*60):(Ot.rad=Math.max(120,Ot.rad*.75)),zo:()=>mode==='walk'?walkStep(Math.sin(Wk.yaw)*60,Math.cos(Wk.yaw)*60):(Ot.rad=Math.min(4000,Ot.rad*1.3)),
  up:()=>mode==='walk'?(Wk.pitch=Math.min(1.1,Wk.pitch+.2)):(Ot.ph=Math.max(.1,Ot.ph-.2)),dn:()=>mode==='walk'?(Wk.pitch=Math.max(-1.1,Wk.pitch-.2)):(Ot.ph=Math.min(1.48,Ot.ph+.2)),home:()=>mode==='walk'?enterWalk():resetView(),panel:()=>togglePanels(),full:()=>{const a=document.querySelector('.app');(document.fullscreenElement?document.exitFullscreen():a.requestFullscreen?.())?.catch?.(()=>toast('מסך מלא לא זמין כאן'))},
  shot:()=>realRender(),shotOld:async()=>{rn.render(scene,cam);try{const b=await new Promise(r=>rn.domElement.toBlob(r,'image/png'));await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('צילום החדר הועתק – אפשר להדביק בוואטסאפ')}catch(e){toast('הדפדפן לא מאפשר להעתיק תמונה כאן')}}};
document.querySelectorAll('#nav [data-n]').forEach(b=>b.onclick=()=>{navAct[b.dataset.n]();dirty=true});
function togglePanels(){document.body.classList.toggle('clean');setTimeout(resize,50);$('navP').classList.toggle('on',document.body.classList.contains('clean'))}
const mini=$('mini'),mg=mini.getContext('2d');let miniS=1,miniO=[0,0];
function drawMini(){const r=R(),dpr=Math.min(2,devicePixelRatio),cw=mini.clientWidth,ch=mini.clientHeight;if(!cw)return;if(mini.width!==cw*dpr){mini.width=cw*dpr;mini.height=ch*dpr}
  mg.setTransform(dpr,0,0,dpr,0,0);mg.clearRect(0,0,cw,ch);const s=miniS=Math.min((cw-16)/r.W,(ch-16)/r.D),ox=miniO[0]=(cw-r.W*s)/2,oy=miniO[1]=(ch-r.D*s)/2;
  mg.fillStyle=S.night?'#3a3326':'#efe6d8';mg.fillRect(ox,oy,r.W*s,r.D*s);mg.strokeStyle=S.night?'#cfc6b6':'#2b2d31';mg.lineWidth=3;mg.strokeRect(ox-1.5,oy-1.5,r.W*s+3,r.D*s+3);
  const ord=[...r.items].sort((a,b)=>(a.t==='rug'?-1:0)-(b.t==='rug'?-1:0)||a.elev-b.elev);
  for(const it of ord){if(['lamp','spot','ring'].includes(it.t))continue;mg.save();mg.translate(ox+it.x*s,oy+it.y*s);mg.rotate(it.rot*Math.PI/180);mg.globalAlpha=it.elev>0?.45:it.t==='rug'?.5:.9;mg.fillStyle=it.color;mg.fillRect(-it.w*s/2,-it.d*s/2,it.w*s,it.d*s);mg.globalAlpha=1;mg.strokeStyle=msel.has(it.id)?'#b8864f':'rgba(0,0,0,.35)';mg.lineWidth=msel.has(it.id)?2.5:.8;mg.strokeRect(-it.w*s/2,-it.d*s/2,it.w*s,it.d*s);mg.restore()}
  let px,pz,yaw;if(mode==='walk'){px=Wk.pos.x;pz=Wk.pos.z;yaw=Wk.yaw}else{px=O.tgt.x;pz=O.tgt.z;yaw=Math.atan2(-(O.tgt.x-cam.position.x),-(O.tgt.z-cam.position.z))}
  const cx=ox+(px+r.W/2)*s,cy=oy+(pz+r.D/2)*s,fov=mode==='walk'?.75:.5,L=mode==='walk'?60:46;
  mg.fillStyle='rgba(201,160,99,.3)';mg.beginPath();mg.moveTo(cx,cy);mg.arc(cx,cy,L,-Math.PI/2-yaw-fov,-Math.PI/2-yaw+fov);mg.closePath();mg.fill();
  if(mode==='walk'&&Wk.goal){mg.strokeStyle='#b8864f';mg.setLineDash([3,3]);mg.beginPath();mg.moveTo(cx,cy);mg.lineTo(ox+(Wk.goal.x+r.W/2)*s,oy+(Wk.goal.z+r.D/2)*s);mg.stroke();mg.setLineDash([])}
  mg.fillStyle='#b8864f';mg.strokeStyle='#fff';mg.lineWidth=2;mg.beginPath();mg.arc(cx,cy,mode==='walk'?6:4.5,0,7);mg.fill();mg.stroke()}
let miniDrag=false;const miniGo=e=>{const b=mini.getBoundingClientRect(),r=R(),x=(e.clientX-b.left-miniO[0])/miniS-r.W/2,z=(e.clientY-b.top-miniO[1])/miniS-r.D/2;if(Math.abs(x)>r.W/2+5||Math.abs(z)>r.D/2+5)return;
  if(mode==='walk'){const[gx,gz]=freeSpot(x,z);Wk.goal=new T.Vector3(gx,160,gz)}else{Ot.tgt.x=x;Ot.tgt.z=z;clampTgt()}dirty=true};
mini.onpointerdown=e=>{miniDrag=true;mini.setPointerCapture(e.pointerId);miniGo(e)};mini.onpointermove=e=>{if(miniDrag&&mode!=='walk')miniGo(e)};mini.onpointerup=mini.onpointercancel=()=>miniDrag=false;
mini.ondblclick=e=>{if(mode!=='walk'){const b=mini.getBoundingClientRect(),r=R();enterWalk((e.clientX-b.left-miniO[0])/miniS-r.W/2,(e.clientY-b.top-miniO[1])/miniS-r.D/2)}};

/* ---------- actions ---------- */
function moveBy(its,dx,dy){const r=R();for(const o of its){const[fw,fd]=foot(o);dx=Math.min(Math.max(dx,fw/2-o.x),r.W-fw/2-o.x);dy=Math.min(Math.max(dy,fd/2-o.y),r.D-fd/2-o.y)}its.forEach(o=>{o.x+=dx;o.y+=dy;place(meshes[o.id],o)});syncSel();dirty=true}
function rotate(it){const its=msel.size>1?SI():[it];if(its.some(o=>o.lock))return toast('יש פריט נעול בבחירה');snap();
  if(its.length>1){const cx=its.reduce((a,o)=>a+o.x,0)/its.length,cy=its.reduce((a,o)=>a+o.y,0)/its.length;its.forEach(o=>{const dx=o.x-cx,dy=o.y-cy;o.x=cx-dy;o.y=cy+dx;o.rot=(o.rot+90)%360});
    const r=R();let ox=0,oy=0;its.forEach(o=>{const[fw,fd]=foot(o);ox=Math.max(ox,fw/2-o.x);oy=Math.max(oy,fd/2-o.y)});its.forEach(o=>{o.x+=ox;o.y+=oy});let mx=0,my=0;its.forEach(o=>{const[fw,fd]=foot(o);mx=Math.min(mx,r.W-fw/2-o.x);my=Math.min(my,r.D-fd/2-o.y)});its.forEach(o=>{o.x+=mx;o.y+=my;clamp(o)})}
  else{it.rot=(it.rot+90)%360;clamp(it)}its.forEach(o=>place(meshes[o.id],o));selBox();buildSplash();dirty=true;save();renderSel()}
function del(it){const its=msel.size>1?SI():[it];snap();const ids=new Set(its.map(o=>o.id));R().items=R().items.filter(i=>!ids.has(i.id));sel=null;msel.clear();buildItems();renderSel();renderList();save();toast((its.length>1?`${its.length} פריטים נמחקו`:'נמחק')+' · אפשר לבטל עם Ctrl+Z')}
let clip=null,pasteN=0;
function copySel(){const its=SI();clip={room:S.cur,items:JSON.parse(JSON.stringify(its))};pasteN=0;toast(its.length>1?`הועתקו ${its.length} פריטים · Ctrl+V להדבקה (גם בחדר אחר)`:`הועתק: ${its[0].name} · Ctrl+V להדבקה`)}
function pasteClip(){const r=R();snap();pasteN++;const same=clip.room===S.cur,off=same?30*pasteN:0,gm={};
  const nw=clip.items.map(o=>{const n=JSON.parse(JSON.stringify(o));n.id=uid();delete n.lock;if(o.grp)n.grp=gm[o.grp]||(gm[o.grp]=uid());n.x+=off;n.y+=off;clamp(n);return n});
  r.items.push(...nw);msel.clear();nw.forEach(n=>msel.add(n.id));sel=nw.at(-1).id;buildItems();renderSel();renderList();save();toast(nw.length>1?`הודבקו ${nw.length} פריטים`:'הודבק')}
function dupSel(){const its=SI();if(!its.length)return;const r=R();snap();const gm={};
  let L=1e9,Rr=-1e9;its.forEach(o=>{const[fw]=foot(o);L=Math.min(L,o.x-fw/2);Rr=Math.max(Rr,o.x+fw/2)});let dx=Rr-L,dy=0;if(Rr+dx>r.W){dx=-(Rr-L);if(L+dx<0){dx=30;dy=30}}
  const nw=its.map(o=>{const n=JSON.parse(JSON.stringify(o));n.id=uid();n.x=o.x+dx;n.y=o.y+dy;delete n.lock;if(o.grp)n.grp=gm[o.grp]||(gm[o.grp]=uid());clamp(n);return n});
  r.items.push(...nw);msel.clear();nw.forEach(n=>msel.add(n.id));sel=nw.at(-1).id;buildItems();renderSel();renderList();save();toast(nw.length>1?`שוכפלו ${nw.length} פריטים`:'שוכפל')}
function groupSel(){const its=SI();if(its.length<2){const it=its[0];if(it?.grp){snap();const g=it.grp;R().items.forEach(o=>{if(o.grp===g)delete o.grp});save();renderSel();toast('הקבוצה פורקה')}else toast('בחרו כמה פריטים עם Shift כדי לקבץ');return}
  snap();const same=its.every(o=>o.grp&&o.grp===its[0].grp);if(same){its.forEach(o=>delete o.grp);toast('הקבוצה פורקה')}else{const g=uid();its.forEach(o=>o.grp=g);toast('קובצו יחד · לחיצה על אחד בוחרת את כולם')}save();renderSel();renderList()}
function lockSel(){const its=SI();if(!its.length)return;snap();const v=!its.every(o=>o.lock);its.forEach(o=>{if(v)o.lock=1;else delete o.lock});selBox();save();renderSel();toast(v?'ננעל · לא יזוז בטעות':'הנעילה בוטלה')}
const AF=['art','mirror','base','wall','tall','tower','fridge','oven','sink','dish','wardrobe','tv','shelf','sofa','bed','desk','night','panel'];
function faceSeat(it,r=R()){if(!['chair','stool'].includes(it.t)||it.lock)return false;let best=null,bd=Math.max(it.d,46)*.5+38;
  for(const o of r.items){if(o===it||!['island','table','desk','base','sink','oven','dish'].includes(o.t)||o.elev>10)continue;const b=bx(o),cx=Math.max(b.L,Math.min(it.x,b.R)),cy=Math.max(b.T,Math.min(it.y,b.B)),dd=Math.hypot(cx-it.x,cy-it.y);if(dd<bd){bd=dd;const hw=(b.R-b.L)/2,hd=(b.B-b.T)/2,ox=(it.x-(b.L+hw))/Math.max(1,hw),oy=(it.y-(b.T+hd))/Math.max(1,hd);best=Math.abs(oy)>=Math.abs(ox)?[0,-oy]:[-ox,0]}}
  if(!best)return false;const[dx,dy]=best,rot=Math.abs(dy)>=Math.abs(dx)?(dy>0?0:180):(dx>0?270:90);if(rot===it.rot)return false;it.rot=rot;return true}
function autoFace(it,d){if(!AF.includes(it.t)||it.lock)return;const r=R(),[fw,fd]=foot(it),TH=22;
  const dist={0:it.y-fd/2,180:r.D-(it.y+fd/2),270:it.x-fw/2,90:r.W-(it.x+fw/2)};
  if(dist[it.rot]!=null&&dist[it.rot]<TH)return;let best=null,bd=TH;for(const k of[0,180,270,90])if(dist[k]<bd){bd=dist[k];best=+k}
  if(best===null||best===it.rot)return;it.rot=best;const[nw,nd]=foot(it);if(best===0)it.y=nd/2;else if(best===180)it.y=r.D-nd/2;else if(best===270)it.x=nw/2;else it.x=r.W-nw/2;
  clamp(it);d.rx=it.x;d.ry=it.y;const p=floorPt(lastEv||{clientX:0,clientY:0},d.py);if(p&&mode!=='walk'){d.ox=it.x-(p.x+r.W/2);d.oy=it.y-(p.z+r.D/2)}selBox();hint('הפריט הסתובב אוטומטית כך שהגב צמוד לקיר · Alt לגרירה חופשית')}
function addItem(it){const r=R();snap();if(it.fv==='int'||(it.t==='dish'&&it.di)){const cb=r.items.find(o=>o.t==='base'&&o.elev===0)||r.items.find(o=>o.t==='tall');if(cb){it.color=cb.color;if(cb.fin)it.fin=cb.fin;if(cb.hd)it.hd=cb.hd;it.d=it.t==='dish'?cb.d:it.d}}
  if(it.x==null){const p=findSpot(it);it.x=p[0];it.y=p[1]}clamp(it);r.items.push(it);sel=it.id;msel.clear();msel.add(it.id);
  const g=build(it,r.topF);g.userData.id=it.id;g.userData.drop=60;place(g,it);itemsG.add(g);meshes[it.id]=g;lightBudget();selBox();
  const t0=performance.now(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;anims.push(now=>{const k=reduce?1:Math.min(1,(now-t0)/550),b=1-Math.pow(1-k,3);g.userData.drop=60*(1-b)+(k<1?0:0);if(k>=1)g.userData.drop=0;place(g,it);return k<1});
  buildSplash();renderSel();renderList();save()}
function findSpot(it){const r=R();let cx,cy;if(mode==='walk'){const k=110+it.d/2;cx=Wk.pos.x+r.W/2-Math.sin(Wk.yaw)*k;cy=Wk.pos.z+r.D/2-Math.cos(Wk.yaw)*k}else{cx=O.tgt.x+r.W/2;cy=O.tgt.z+r.D/2}
  const wallish=['wall','panel','art','mirror'].includes(it.t),light=['lamp','spot','ring'].includes(it.t);
  const ok=(x,y)=>x>=it.w/2&&x<=r.W-it.w/2&&y>=it.d/2&&y<=r.D-it.d/2&&(light||it.t==='rug'||!r.items.some(o=>o!==it&&o.t!=='rug'&&(o.elev>0)===(it.elev>0)&&!['lamp','spot','ring'].includes(o.t)&&Math.abs(o.x-x)<(foot(o)[0]+it.w)/2+1&&Math.abs(o.y-y)<(foot(o)[1]+it.d)/2+1));
  if(wallish){for(let dx=0;dx<r.W;dx+=10)for(const sgn of[1,-1]){const x=cx+sgn*dx;if(ok(x,it.d/2))return[x,it.d/2]}}
  for(let rad=0;rad<Math.max(r.W,r.D)*1.5;rad+=10)for(let a=0;a<6.3;a+=rad?Math.min(.5,10/rad):7){const x=cx+Math.cos(a)*rad,y=cy+Math.sin(a)*rad;if(ok(x,y))return[x,y]}return[r.W/2,r.D/2]}
const anims=[];let liveSnap=null;
function undo(){const h=hist.pop();if(!h){updUR();return toast('אין מה לבטל')}fut.push(JSON.stringify(S));if(fut.length>80)fut.shift();S=JSON.parse(h);if(!R().items.some(i=>i.id===sel))sel=null;msel.clear();if(sel)msel.add(sel);selBox();all();updUR()}
function redo(){const f=fut.pop();if(!f){updUR();return toast('אין מה לשחזר')}hist.push(JSON.stringify(S));S=JSON.parse(f);if(!R().items.some(i=>i.id===sel))sel=null;msel.clear();if(sel)msel.add(sel);selBox();all();updUR();toast('בוצע שוב')}
$('undo').onclick=undo;$('redo').onclick=redo;setTimeout(updUR,0);
$('trot').onclick=()=>{const it=R().items.find(i=>i.id===sel);it&&rotate(it)};$('tlock').onclick=lockSel;$('tfill').onclick=()=>fillGap(R().items.find(i=>i.id===sel));
$('tup').onclick=()=>elev(5);$('tdn').onclick=()=>elev(-5);
function elev(dv){const its=SI();if(!its.length)return;snap();its.forEach(it=>{it.elev=Math.max(0,Math.min(WH-it.h,it.elev+dv));if(LIT.includes(it.t))rebuildOne(it);else place(meshes[it.id],it)});syncSel();dirty=true;buildSplash();save();renderSel()}
$('tdel').onclick=()=>{const it=R().items.find(i=>i.id===sel);it&&del(it)};
$('tdup').onclick=()=>{if(msel.size>1)return dupSel();const it=R().items.find(i=>i.id===sel);if(!it)return;const n={...it,id:uid()};delete n.lock;delete n.grp;const[fw]=foot(it);n.x=it.x+fw;n.y=it.y;addItem(n)};
function nightUI(){$('nightL').textContent=S.night?'מצב יום':'מצב לילה';const sv=$('night').querySelector('svg');if(sv)sv.innerHTML=S.night?'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>':'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'}
$('night').onclick=()=>{S.night=!S.night;nightUI();buildRoom();buildItems();save()};
document.querySelectorAll('#modes button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));

/* ---------- UI: rooms ---------- */
document.addEventListener('dblclick',e=>{const b=e.target.closest('#rooms [data-i]');if(!b)return;const i=+b.dataset.i,r=S.rooms[i];ask({title:'שם החדר',val:r.name,max:30,ok:'שמירה'}).then(n=>{if(n&&n.trim()){snap();r.name=n.trim().slice(0,30);renderRooms();save();renderSel()}})});
function renderRooms(){$('rooms').innerHTML=S.rooms.map((r,i)=>`<button data-i="${i}" class="${i===S.cur?'on':''}">${r.done?'<span class="dn" title="הסתיים">✓</span>':''}${esc(r.name)}${S.rooms.length>1?`<span class="rx" data-del="${i}" title="מחיקת החדר" role="button" aria-label="מחיקת ${esc(r.name)}">×</span>`:''}</button>`).join('')+'<button id="addRoom" title="חדר חדש">+</button>'}
$('rooms').onclick=e=>{const dx=e.target.closest('[data-del]');if(dx){const i=+dx.dataset.del,n=S.rooms[i].name;snap();S.rooms.splice(i,1);if(S.cur>=i&&S.cur>0)S.cur--;sel=null;msel.clear();all();toast(`החדר ״${n}״ נמחק · Ctrl+Z לביטול`);return}const b=e.target.closest('button');if(!b)return;if(b.dataset.i!=null&&+b.dataset.i===S.cur)return;
  if(b.id==='addRoom'){snap();S.rooms.push({name:'חדר '+(S.rooms.length+1),W:420,D:380,floor:'oak',wall:'#ece8e2',topF:'quartz',splash:true,items:[]});S.cur=S.rooms.length-1}else S.cur=+b.dataset.i;sel=null;msel.clear();
  sel=null;all();setMode(mode==='walk'?'orbit':mode)};
const UI=(()=>{try{return JSON.parse(localStorage.getItem('hd3ui'))||{}}catch(e){return{}}})(),saveUI=()=>{try{localStorage.setItem('hd3ui',JSON.stringify(UI))}catch(e){}};
function setPC(v){UI.pc=v;document.body.classList.toggle('pc',v);saveUI();setTimeout(()=>{dirty=true},220)}
setPC(!!UI.pc);
$('pclose').onclick=()=>setPC(!document.body.classList.contains('pc'));
function openTab(t){const b=document.querySelector(`#ptabs [data-t="${t}"]`);if(!b)return;if(document.body.classList.contains('pc'))setPC(false);if(!b.classList.contains('on'))b.click();else if(t==='smart')renderSmart();else if(t==='room')renderRS()}
document.querySelectorAll('#ptabs button[data-t]').forEach(b=>b.onclick=()=>{if(document.body.classList.contains('pc'))setPC(false);else if(b.classList.contains('on')&&innerWidth>1000)return setPC(true);document.querySelectorAll('#ptabs button[data-t]').forEach(x=>x.classList.toggle('on',x===b));['cat','imp','room','smart'].forEach(t=>$('t-'+t).hidden=t!==b.dataset.t);if(b.dataset.t==='smart')renderSmart();if(b.dataset.t==='room')renderRS()});
function renderRoomForm(){const r=R();$('rn').value=r.name;$('rw').value=r.W;$('rd').value=r.D;$('rf').value=r.floor;$('rc').value=r.wall;$('rt').innerHTML=Object.entries(TOPS).map(([k,v])=>`<option value="${k}" ${k===r.topF?'selected':''}>${v.n}</option>`).join('');$('rs').checked=!!r.splash}
$('rn').onchange=e=>{snap();R().name=e.target.value.trim()||'חדר';renderRooms();save()};
$('rw').onchange=e=>{snap();R().W=Math.max(150,Math.min(2000,+e.target.value||400));R().items.forEach(clamp);all();fitCam()};
$('rd').onchange=e=>{snap();R().D=Math.max(150,Math.min(2000,+e.target.value||400));R().items.forEach(clamp);all();fitCam()};
$('rf').onchange=e=>{snap();R().floor=e.target.value;buildRoom();save()};
$('rc').onchange=e=>{snap();R().wall=e.target.value;buildRoom();save()};
$('rt').onchange=e=>{snap();R().topF=e.target.value;buildItems();renderSel();save()};
$('rs').onchange=e=>{snap();R().splash=e.target.checked;buildSplash();save()};$('rwin').onclick=addWin;$('rsp').onclick=()=>{if(!R().splash){snap();R().splash=true;$('rs').checked=true;buildSplash();save()}selectSplash()};
$('rdel').onclick=()=>{if(S.rooms.length<2)return toast('צריך להשאיר לפחות חדר אחד');snap();S.rooms.splice(S.cur,1);S.cur=0;sel=null;all();toast('החדר נמחק · אפשר לבטל')};
/* ---------- project export / import ---------- */
let DL=null;(async()=>{try{DL=await window.claude?.use?.('downloads')}catch(e){}})();
function projBlob(one){let st=S;if(one){const r=R(),js=JSON.stringify(r),tex={};for(const id in S.tex||{})if(js.includes('u'+id))tex[id]=S.tex[id];st={rooms:[r],cur:0,night:S.night,tex}}return new Blob([JSON.stringify({app:'home-designer',v:1,kind:one?'room':'project',saved:new Date().toLocaleString('he-IL'),state:st})],{type:'application/json'})}
async function exportProj(one){one=one===true;const d=new Date(),p=n=>String(n).padStart(2,'0'),fn=`home-design-${one?'room'+(S.cur+1)+'-':''}${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`,bl=projBlob(one),kb=Math.round(bl.size/1024);
  if(DL){try{await DL.save({filename:fn,data:bl});toast(`${one?'החדר':'הפרויקט'} נשמר לקובץ (${kb>1024?(kb/1024).toFixed(1)+' MB':kb+' KB'})`);return}catch(e){if(e?.code==='declined')return toast('השמירה בוטלה');if(e?.code==='rate_limited')return toast('חלון שמירה כבר פתוח');}}
  try{const u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('הקובץ ירד · '+fn)}catch(e){toast('לא הצלחתי לשמור קובץ בתצוגה הזו')}}
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
function normState(o){if(o&&o.app==='home-designer'&&o.state)o=o.state;if(!o||!Array.isArray(o.rooms)||!o.rooms.length)throw new Error('bad');
  o.rooms=o.rooms.filter(r=>r&&typeof r==='object').map(r=>({...r,name:String(r.name||'חדר'),W:cl(+r.W||400,150,2000),D:cl(+r.D||400,150,2000),topF:r.topF||'quartz',items:(Array.isArray(r.items)?r.items:[]).filter(i=>i&&i.t&&TYPES[i.t]).map(i=>({...i,id:String(i.id||Math.random().toString(36).slice(2,9)),x:+i.x||0,y:+i.y||0,w:+i.w||60,d:+i.d||60,h:+i.h||80,rot:[0,90,180,270].includes(+i.rot)?+i.rot:0,elev:+i.elev||0}))}));
  if(!o.rooms.length)throw new Error('bad');o.tex=o.tex&&typeof o.tex==='object'?o.tex:{};return o}
function applyImport(o,mode){snap();const tex=o.tex||{};S.tex=S.tex||{};for(const id in tex){if(tex[id]?.url&&/^data:image\//.test(tex[id].url)){delete UT[id];delete UIMG[id];S.tex[id]=tex[id];regTex(id)}}
  if(mode==='add'){const ids=new Set(S.rooms.flatMap(r=>r.items.map(i=>i.id)));o.rooms.forEach(r=>{r.items.forEach(i=>{while(ids.has(i.id))i.id=Math.random().toString(36).slice(2,9);ids.add(i.id)});S.rooms.push(r)});S.cur=S.rooms.length-o.rooms.length}
  else{const keep=S.tex;Object.keys(o).forEach(k=>{if(k!=='tex')S[k]=o[k]});S.tex=keep;S.cur=cl(+o.cur||0,0,S.rooms.length-1)}
  sel=null;msel.clear();Object.keys(swatchURL).forEach(k=>delete swatchURL[k]);all();nightUI();toast(mode==='add'?`נוספו ${o.rooms.length} חדרים · אפשר לבטל`:'הפרויקט נטען · אפשר לבטל (Ctrl+Z)')}
$('pexp').onclick=()=>exportProj(true);$('pexpA').onclick=()=>exportProj(false);$('pfin').onclick=finishRoom;$('pimpB').onclick=()=>$('pimp').click();
$('pimp').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const rd=new FileReader();rd.onload=()=>{let o;try{o=normState(JSON.parse(rd.result))}catch(er){$('pimpQ').innerHTML='';return toast('הקובץ לא נראה כמו פרויקט של מרחב')}
  const n=o.rooms.length,it=o.rooms.reduce((a,r)=>a+r.items.length,0),q=$('pimpQ');q.innerHTML=`<div class="impq"><b>${esc(f.name)}</b><br>${n===1?'חדר אחד':n+' חדרים'} · ${it} פריטים: ${o.rooms.map(r=>esc(r.name)).join(', ')}<div class="row"><button class="out" data-im="add">${n===1?'הוספה כחדר חדש':'הוספה כחדרים נוספים'}</button><button class="out del" data-im="rep">החלפת הפרויקט הנוכחי</button><button class="out" data-im="x">ביטול</button></div></div>`;
  {const tb=document.querySelector('#ptabs [data-t=room]');if(document.body.classList.contains('pc'))setPC(false);if(tb&&!tb.classList.contains('on'))tb.click()}setTimeout(()=>q.scrollIntoView({block:'center',behavior:'smooth'}),60);q.onclick=ev=>{const b=ev.target.closest('[data-im]');if(!b)return;q.innerHTML='';if(b.dataset.im!=='x')applyImport(o,b.dataset.im==='add'?'add':'rep')}};rd.onerror=()=>toast('קריאת הקובץ נכשלה');rd.readAsText(f)};
/* ---------- price list (admin) ---------- */
const PDEF={biz:{name:'',phone:'',mail:'',addr:'',note:'המחירים הם הערכה ראשונית ואינם הצעת מחיר מחייבת. המחיר הסופי ייקבע אחרי מדידה בשטח ובחירת ספקים.',valid:30,logo:'',color:'',wa:''},
 cab:{base:2400,wall:1900,tall:3600,island:3200,wardrobe:3400,tv:1800,panel:650,drawer:320},
 fin:{matte:1,gloss:1.15,oak:1.35,walnut:1.45,fluted:1.4,glass:1.3,smoked:1.35,user:1.3},
 top:{quartz:1500,taj:2300,calacatta:3600,carrara:2200,statuario:4200,nero:2900,emperador:2600,verde:3300,travertine:2000,granite:1300,greyg:1200,concrete:1800,terrazzo:2200,oak:1600,walnut:1900,glass:2600,sglass:2800,user:2500},
 topx:{sink:350,hob:250,splash:150},
 hd:{bar:45,black:55,gold:85,none:70},
 sink:{integ:1900,steel1:650,steel2:950,granite:1300,ceramic:1700,faucet:750,soap:140,filter:1400,boil:3900},
 light:{led:190,kick:160,inl:450,point:250},
 floor:{porcelain:280,oak:340,walnut:380,tile:220,p6060:230,p12060:300,p120:420,p8080g:280,anth:300,sq30:210,wlong:320,terrazzo:420,concrete:380,user:300,waste:8},
 paint:{m2:45},
 work:{cab:280,delivery:450,design:0},
 type:{fridge:6500,oven:3500,dish:2900,hob:2600,hood:2200,tower:4200,acc:600,bin:450,stool:650,chair:450,table:2500,sofa:5500,arm:1900,coffee:900,rug:900,bed:3500,night:600,desk:1400,lamp:650,floor:700,spot:180,ring:1200,plant:250,shelf:900,art:450,mirror:650,box:500},
 tax:{vat:18,incl:1,disc:0}};
const PGRP=[['biz','פרטי העסק (מופיעים בדף הסיכום)',{name:'שם העסק',phone:'טלפון',mail:'אימייל',addr:'כתובת',note:'הערה בתחתית הדף',valid:'תוקף ההצעה (ימים)',logo:'לוגו החברה',color:'צבע המותג',wa:'וואטסאפ לקבלת פניות מלקוחות'}],
 ['cab','ארונות – מחיר למטר אורך (₪)',{base:'ארונות תחתונים',wall:'ארונות עליונים',tall:'ארונות גבוהים / מגדלים',island:'אי מטבח (גוף)',wardrobe:'ארון בגדים',tv:'מזנון',panel:'חיפוי פלוטד (למ״ר)',drawer:'תוספת לכל מגירה (ליח׳)'}],
 ['fin','תוספת לפי גימור חזיתות (מכפיל, 1 = בלי תוספת)',null],
 ['top','משטח עבודה – מחיר למ״ר כולל התקנה (₪)',null],
 ['topx','עיבודים במשטח (₪)',{sink:'חור לכיור',hob:'חור לכיריים',splash:'עבודת חיפוי קיר (למ״ר, בנוסף לחומר)'}],
 ['hd','ידיות – מחיר ליחידה (₪)',null],
 ['sink','כיורים וברזים (₪)',{integ:'כיור משולב במשטח',steel1:'כיור מתכת בודד',steel2:'כיור מתכת כפול',granite:'כיור גרניט',ceramic:'כיור חרס',faucet:'ברז',soap:'מתקן סבון מובנה',filter:'ברז מים מסוננים',boil:'ברז מים רותחים'}],
 ['light','תאורה (₪)',{led:'פס לד מתחת לארונות (למטר)',kick:'לד צוקל (למטר)',inl:'תאורה פנימית בוויטרינה (ליחידה)',point:'התקנת נקודת תאורה (חשמלאי)'}],
 ['floor','ריצוף – מחיר למ״ר כולל התקנה (₪)',null],
 ['paint','צבע',{m2:'צביעת קירות (למ״ר)'}],
 ['work','עבודה והובלה (₪)',{cab:'התקנת ארונות (למטר)',delivery:'הובלה (קבוע)',design:'שכר תכנון (קבוע)'}],
 ['type','מחיר ברירת מחדל למוצרים בלי מחיר (₪)',null],
 ['tax','מע״מ והנחה',{vat:'מע״מ (%)',incl:'המחירים כוללים מע״מ (1 = כן, 0 = לא)',disc:'הנחה כללית (%)'}]];
const plab=(g,k)=>{const L=PGRP.find(x=>x[0]===g)?.[2];if(L&&L[k])return L[k];if(g==='fin')return k==='user'?'מרקם שהועלה':FIN[k]?.n||k;if(g==='top')return k==='user'?'מרקם שהועלה':TOPS[k]?.n||k;if(g==='hd')return HD[k]?.n||k;
  if(g==='floor'){if(k==='waste')return 'תוספת פחת (%)';if(k==='user')return 'מרקם שהועלה';const o=$('rf')?.querySelector(`option[value="${k}"]`);return o?o.textContent:k}if(g==='type')return k==='tower'?'תנור + מיקרו בנויים':TYPES[k]||k;return k};
const PRK='hd3pr',CO=(window.HD_COMPANY&&typeof HD_COMPANY==='object'&&HD_COMPANY.p)?HD_COMPANY:null;let PR=JSON.parse(JSON.stringify(PDEF)),PRsrc='ברירת מחדל',PRDB=null,ADMIN=!window.claude&&!CO;
function mergeP(o){const out=JSON.parse(JSON.stringify(PDEF));if(o&&typeof o==='object')for(const g in out){if(o[g]&&typeof o[g]==='object')for(const k in out[g]){const v=o[g][k];if(v===undefined||v===null||v==='')continue;if(g==='biz'&&k==='logo'){if(/^data:image\/(png|jpe?g|webp|svg\+xml);base64,/.test(v)&&v.length<6e5)out.biz.logo=v;continue}if(g==='biz'&&k==='color'){if(/^#[0-9a-f]{6}$/i.test(v))out.biz.color=v;continue}out[g][k]=typeof out[g][k]==='number'?(isFinite(+v)?+v:out[g][k]):String(v).slice(0,400)}}return out}
if(CO){PR=mergeP(CO.p);PRsrc='קובץ החברה'}
try{const l=JSON.parse(ST.get(PRK)),la=+ST.get(PRK+'At')||0;if(l&&(!CO||la>(+CO.at||0))){PR=mergeP(l);PRsrc='נשמר בדפדפן הזה'}}catch(e){}
(async()=>{const use=window.claude?.use;if(!use)return;try{const u=await use('user');ADMIN=!!(await u?.isOwner());if(ADMIN&&!sel)renderSel()}catch(e){}
  try{PRDB=await use('db');if(!PRDB)return;PRDB.doc('config/prices').onSnapshot(s=>{if(s.exists){PR=mergeP(s.data()?.p);PRsrc='מחירון המנהל';applyBrand();try{ST.set(PRK,JSON.stringify(PR))}catch(e){}if(!$('qv').hidden)openQuote(true)}},()=>{})}catch(e){}})();
const fmul=it=>{const f=it.fin||'matte';return /^u/.test(f)?PR.fin.user:(PR.fin[f]??1)};
const tpr=k=>/^u/.test(k||'')?PR.top.user:(PR.top[k]??2000);

/* ---------- quantities & price for a room ---------- */
function quoteData(r){const its=r.items,rows=[],M={},add=(sec,n,q,u,unit,src)=>{const t=Math.round(q*u);if(t<=0&&!(q>0))return;rows.push({sec,n,q,u,unit,t,src})};
  const m=v=>Math.round(v*100)/100,own=it=>+it.price>0&&!!it.url;
  const cat={lower:[],upper:[],tall:[],island:[],ward:[],tv:[],panel:[]};
  its.forEach(it=>{if(own(it))return;if(['base','sink'].includes(it.t))cat.lower.push(it);else if(it.t==='wall')cat.upper.push(it);else if(['tall','tower'].includes(it.t)||(it.t==='fridge'&&it.fv==='int'))cat.tall.push(it);else if(it.t==='island')cat.island.push(it);else if(it.t==='wardrobe')cat.ward.push(it);else if(it.t==='tv'&&!(+it.price>0))cat.tv.push(it);else if(it.t==='panel')cat.panel.push(it)});
  const lin=a=>a.reduce((s,i)=>s+i.w/100,0),cost=(a,rate)=>a.reduce((s,i)=>s+i.w/100*rate*fmul(i),0),finN=a=>[...new Set(a.map(i=>/^u/.test(i.fin||'')?'מרקם שלי':FIN[i.fin||'matte']?.n||'מט'))].join(', ');
  const cabRow=(a,n,rate)=>{if(!a.length)return;const L=lin(a);rows.push({sec:'ארונות',n:`${n} · ${a.length} יח׳ · ${finN(a)}`,q:m(L),unit:'מ׳',u:Math.round(cost(a,rate)/L),t:Math.round(cost(a,rate)),src:'מחירון'})};
  cabRow(cat.lower,'ארונות תחתונים',PR.cab.base);cabRow(cat.upper,'ארונות עליונים',PR.cab.wall);cabRow(cat.tall,'ארונות גבוהים / מגדלים',PR.cab.tall);cabRow(cat.island,'אי מטבח',PR.cab.island);cabRow(cat.ward,'ארון בגדים',PR.cab.wardrobe);cabRow(cat.tv,'מזנון',PR.cab.tv);
  if(cat.panel.length){const A=cat.panel.reduce((s,i)=>s+i.w*i.h/1e4,0);add('ארונות','חיפוי פלוטד',m(A),PR.cab.panel,'מ״ר','מחירון')}
  const HDC=[...cat.lower,...cat.upper,...cat.tall,...cat.island,...cat.ward];const hcount={};let doors=0;
  let drw=0;HDC.forEach(i=>{const fsd=i.fs&&FSTY.includes(i.t);if(FSTY.includes(i.t)&&i.t!=='wall')drw+=fsOf(i).filter(x=>x[1]==='dr').length;const n=i.t==='island'?Math.max(2,Math.round(i.w/60)):fsd?fsCount(i):i.dr?3:Math.max(1,Math.round(i.w/45));doors+=n;const k=i.hd||'bar';hcount[k]=(hcount[k]||0)+n});
  if(drw)add('ארונות','מגירות · מסילות טריקה שקטה',drw,PR.cab.drawer??320,'יח׳','מחירון');
  for(const k in hcount)add('ארונות',k==='none'?'פתיחת לחיצה (בלי ידיות)':HD[k]?.n||'ידית',hcount[k],PR.hd[k]??50,'יח׳','מחירון');
  // countertop
  const tops=its.filter(o=>TOPT.includes(o.t)&&!['table','coffee','desk'].includes(o.t)),byM={};let topA=0,topL=0;
  tops.forEach(o=>{const k=o.topF||r.topF,a=(o.w+2)*(o.d+2)/1e4;byM[k]=(byM[k]||0)+a;topA+=a;topL+=o.w/100;if(o.t==='island'&&o.wf){const w=2*o.d*o.h/1e4;byM[k]+=w;topA+=w;M.wf=(M.wf||0)+2}});
  for(const k in byM)add('משטח עבודה',`${TOPS[k]?.n||'משטח'} · עובי ${r.topT||4} ס״מ${M.wf?' · כולל מפל':''}`,m(byM[k]),tpr(k),'מ״ר','מחירון');
  const sinks=its.filter(o=>o.t==='sink'),hobs=its.filter(o=>o.t==='hob').length+its.filter(o=>o.t==='island'&&o.cook).length;
  if(sinks.length)add('משטח עבודה','חור לכיור',sinks.length,PR.topx.sink,'יח׳','מחירון');if(hobs)add('משטח עבודה','חור לכיריים',hobs,PR.topx.hob,'יח׳','מחירון');
  let spA=0;splashG.children.forEach(o=>{if(o.isMesh)spA+=Math.max(o.scale.x,o.scale.z)*o.scale.y/1e4});if(!r.splash)spA=0;
  if(spA>0){const k=r.splashF||r.topF;add('משטח עבודה',`חיפוי קיר · ${TOPS[k]?.n||''}`,m(spA),tpr(k)+PR.topx.splash,'מ״ר','מחירון')}
  // sinks & taps
  sinks.forEach(o=>{if(own(o))return;const sk=o.sk||'steel1';add('כיור וברז',plab('sink',sk),1,PR.sink[sk]??900,'יח׳','מחירון');add('כיור וברז','ברז',1,PR.sink.faucet,'יח׳','מחירון');if(o.soap)add('כיור וברז','מתקן סבון מובנה',1,PR.sink.soap,'יח׳','מחירון');if(o.wt==='filter'||o.wt==='boil')add('כיור וברז',o.wt==='boil'?'ברז מים רותחים':'ברז מים מסוננים',1,PR.sink[o.wt],'יח׳','מחירון')});
  // lighting
  const ledL=its.filter(o=>o.t==='wall'&&o.led!==false).reduce((s,o)=>s+o.w/100,0),kickL=its.filter(o=>o.kick).reduce((s,o)=>s+o.w/100,0),inl=its.filter(o=>o.inl).length,pts=its.filter(o=>LIGHTS.includes(o.t)).length;
  if(ledL)add('תאורה','פס לד מתחת לארונות',m(ledL),PR.light.led,'מ׳','מחירון');if(kickL)add('תאורה','לד צוקל',m(kickL),PR.light.kick,'מ׳','מחירון');if(inl)add('תאורה','תאורה פנימית בוויטרינה',inl,PR.light.inl,'יח׳','מחירון');if(pts)add('תאורה','התקנת נקודות תאורה',pts,PR.light.point,'יח׳','מחירון');
  // products & furniture
  const used=new Set([...cat.lower,...cat.upper,...cat.island,...cat.ward,...cat.tv,...cat.panel].map(i=>i.id));cat.tall.forEach(i=>{if(i.t!=='tower'&&i.t!=='fridge')used.add(i.id)});
  const grp={};its.forEach(it=>{if(used.has(it.id))return;if(['base','sink','island','wall','tall','wardrobe','panel'].includes(it.t)&&!own(it))return;const p=+it.price>0?+it.price:(PR.type[it.t]??0);if(!p)return;const n=it.name||TYPES[it.t]||'מוצר',k=n+'|'+p;grp[k]=grp[k]||{n,p,q:0,src:+it.price>0?(it.store||'מחיר מוצר'):'מחירון',sec:LIGHTS.includes(it.t)?'גופי תאורה':['fridge','oven','dish','hob','hood','tower','acc'].includes(it.t)?'מכשירי חשמל':'ריהוט ומוצרים'};grp[k].q++});
  Object.values(grp).forEach(g=>add(g.sec,g.n,g.q,g.p,'יח׳',g.src));
  // floor & walls
  const fA=r.W*r.D/1e4,per=2*(r.W+r.D)/100,winA=wins(r).reduce((s,o)=>s+o.w*o.h/1e4,0),wA=Math.max(0,per*WH/100-winA),fk=/^u/.test(r.floor||'')?'user':(r.floor||'porcelain');
  add('ריצוף וקירות',`ריצוף · ${plab('floor',fk)}${PR.floor.waste?` · כולל ${PR.floor.waste}% פחת`:''}`,m(fA*(1+PR.floor.waste/100)),PR.floor[fk]??300,'מ״ר','מחירון');add('ריצוף וקירות','צביעת קירות',m(wA),PR.paint.m2,'מ״ר','מחירון');
  // work
  const cabL=lin(cat.lower)+lin(cat.upper)+lin(cat.tall)+lin(cat.island)+lin(cat.ward);if(cabL)add('עבודה והובלה','התקנת ארונות',m(cabL),PR.work.cab,'מ׳','מחירון');
  if(its.length&&PR.work.delivery)add('עבודה והובלה','הובלה',1,PR.work.delivery,'קבוע','מחירון');if(PR.work.design)add('עבודה והובלה','תכנון ועיצוב',1,PR.work.design,'קבוע','מחירון');
  const sub=rows.reduce((s,x)=>s+x.t,0),disc=Math.round(sub*PR.tax.disc/100),net=sub-disc,vat=PR.tax.incl?Math.round(net*PR.tax.vat/(100+PR.tax.vat)):Math.round(net*PR.tax.vat/100),total=PR.tax.incl?net:net+vat;
  const meas=[['שטח רצפה',m(fA)+' מ״ר'],['היקף החדר',m(per)+' מ׳'],['שטח קירות לצביעה',m(wA)+' מ״ר'],['גובה תקרה',WH/100+' מ׳'],['שטח משטח עבודה',m(topA)+' מ״ר'],['אורך משטח',m(topL)+' מ׳'],['חיפוי קיר',m(spA)+' מ״ר'],
    ['ארונות תחתונים',m(lin(cat.lower))+' מ׳'],['ארונות עליונים',m(lin(cat.upper))+' מ׳'],['ארונות גבוהים',m(lin(cat.tall))+' מ׳'],['אי מטבח',m(lin(cat.island))+' מ׳'],['יחידות ארון',HDC.length+' יח׳'],['ידיות / חזיתות',doors+' יח׳'],['כיורים',sinks.length+' יח׳'],['גופי תאורה',pts+' יח׳'],['פסי לד',m(ledL+kickL)+' מ׳'],['פריטים בחדר',its.length+' יח׳']]
    .filter(x=>!/^0(\.0+)? /.test(x[1])||['שטח רצפה','פריטים בחדר'].includes(x[0]));
  return {rows,meas,sub,disc,vat,total}}

const QCSS=`.ql{max-height:58px;max-width:190px;object-fit:contain;margin-bottom:4px}
.qc{margin:4px 0 6px}.qc p{margin:0;font-size:14px}.qcf{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}.qcf label{font-size:12.5px;color:var(--m);display:flex;flex-direction:column;gap:4px;margin:0}
.qcf input,.qcf textarea{font:15px Heebo,Arial,sans-serif;padding:9px 11px;border:1.5px solid var(--l);border-radius:9px;background:#faf9f7;color:var(--q);resize:vertical}.qcf input:focus,.qcf textarea:focus{outline:2px solid var(--a);border-color:transparent}.qcf .w{grid-column:1/-1}
@media(max-width:640px){.qcf{grid-template-columns:1fr}}
.qd3 img{width:100%;border-radius:12px;border:1px solid var(--l);display:block;margin-bottom:10px}
.qdoc .qdt th:nth-child(1){width:40px}.qdoc .qdt th:nth-child(2){width:auto}.qdoc .qdt th:nth-child(n+3){width:60px}.qdoc .qdt th:nth-child(7){width:96px}.qdoc .qdt td.c,.qdoc .qdt th.c{text-align:center}.qdoc .qdt td small{display:block}.qnote{font-size:12px;color:var(--m);margin:6px 0 0}
.qel{display:grid;gap:14px}.qw3{display:grid;gap:14px}.qw3 figure,.qic figure{margin:0;border:1px solid var(--l);border-radius:12px;overflow:hidden;break-inside:avoid;page-break-inside:avoid;background:#fff}.qw3 figcaption{font-weight:700;font-size:14px;padding:8px 12px;background:#faf8f5;border-bottom:1px solid var(--l)}.qw3 img,.qic img{width:100%;display:block}.qic{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.qic figcaption{padding:8px 10px 10px;display:grid;gap:2px;font-size:13px;border-top:1px solid var(--l)}.qic figcaption>b{font-size:14px}.qic .qdm b{font-size:14px}.qic figcaption small{color:#6b6f78;font-size:12px}@media print{.qic{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important}.qic img{max-height:150px;object-fit:contain}.qic .qfs{max-height:120px}.qic figcaption{font-size:10.5px!important;padding:5px 7px 7px!important}.qic .qft,.qic .qfh{font-size:10px}.qic figure{break-inside:avoid}.qw3 img{max-height:330px;object-fit:contain}}.qdoc .qdt.qct{table-layout:fixed;width:100%}.qdoc .qct th:nth-child(1){width:18%}.qdoc .qct th:nth-child(2){width:22%}.qdoc .qct th:nth-child(3){width:auto}.qdoc .qct th:nth-child(4){width:12%}.qdoc .qct td small{display:inline;color:#8a847b;font-size:11px}.qsw{display:inline-block;width:12px;height:12px;border-radius:50%;vertical-align:-1px;margin-inline-end:6px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}.qfr{margin-top:8px;padding-top:8px;border-top:1px dashed var(--l)}.qft0{font-size:12.5px;font-weight:700;color:#3b3833;margin-bottom:4px}.qft0 small{font-weight:400}.qfs{display:block;width:100%;max-height:260px;margin:2px auto 4px}.qft{width:100%;border-collapse:collapse;font-size:12.5px;margin:4px 0 6px}.qft td{padding:4px 6px;border-bottom:1px solid var(--l)}.qft td.n{text-align:left;direction:ltr;font-variant-numeric:tabular-nums;font-weight:700;white-space:nowrap}.qfh{font-size:12px;line-height:1.6;color:#55504a;background:#f6f1ea;border-radius:8px;padding:7px 9px}.qfh b{color:#3b3833}.qel figure{margin:0;border:1px solid var(--l);border-radius:12px;overflow:hidden;break-inside:avoid;page-break-inside:avoid}.qel figcaption{font-weight:700;font-size:14px;padding:8px 12px;background:#faf8f5;border-bottom:1px solid var(--l)}.qel img{width:100%;display:block}
@media(max-width:640px){.qdoc .qdt th:nth-child(n+3){width:40px}.qdoc .qdt th:nth-child(7){width:64px}.qdoc .qdt th:nth-child(1){width:28px}.qdt{font-size:12.5px}.qdoc .qdt td,.qdoc .qdt th{padding:6px 3px}}
.qpw{font-size:11.5px;color:var(--m);text-align:center;margin-top:16px;opacity:.8}
.qdoc{--q:#1b1d22;--m:#6b6f78;--l:#e6e3de;--a:#a0703f;font:15px/1.5 Heebo,Arial,sans-serif;color:var(--q);background:#fff;direction:rtl;max-width:920px;margin:0 auto;padding:34px 38px 46px}
.qdoc .qlg svg{width:44px;height:44px;display:inline-block;margin-bottom:4px}.qdoc h1{font-family:"Frank Ruhl Libre",Heebo,Arial,serif;font-size:32px;line-height:1.1;margin:0}.qdoc .qh{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;border-bottom:3px solid var(--q);padding-bottom:14px;margin-bottom:18px;flex-wrap:wrap}
.qdoc .qh small,.qdoc .mut{color:var(--m)}.qdoc .qb{text-align:left;font-size:13.5px;color:var(--m)}.qdoc .qb b{color:var(--q);font-size:15px}
.qdoc .qi{display:grid;grid-template-columns:1.35fr 1fr;gap:12px;margin-bottom:18px}.qdoc .qi img{width:100%;border-radius:12px;border:1px solid var(--l);display:block;background:#f4f2ee;object-fit:cover}.qdoc .qi img.pl{object-fit:contain;background:#fff;height:100%;max-height:420px}
.qdoc h2{font-size:17px;margin:22px 0 8px;display:flex;justify-content:space-between;border-bottom:1px solid var(--l);padding-bottom:5px}.qdoc h2 span{font-weight:600}
.qdoc .qm{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.qdoc .qm div{background:#f6f4f0;border-radius:10px;padding:8px 10px}.qdoc .qm small{display:block;color:var(--m);font-size:12.5px}.qdoc .qm b{font-size:16px;white-space:nowrap}
.qdoc table{width:100%;border-collapse:collapse;font-size:14px;table-layout:fixed}.qdoc th:nth-child(1){width:52%}.qdoc th:nth-child(n+2){width:16%}.qdoc td,.qdoc th{padding:7px 6px;border-bottom:1px solid var(--l);text-align:right;vertical-align:top}.qdoc th{font-size:12.5px;color:var(--m);font-weight:500}
.qdoc td.n,.qdoc th.n{text-align:left;white-space:nowrap;font-variant-numeric:tabular-nums}.qdoc td small{color:var(--m);display:block;font-size:12px}
.qdoc .qt{margin-top:22px;margin-right:auto;max-width:360px;border:2px solid var(--q);border-radius:14px;padding:12px 16px}.qdoc .qt div{display:flex;justify-content:space-between;padding:3px 0}.qdoc .qt .big{font-size:22px;font-weight:800;border-top:1px solid var(--l);margin-top:6px;padding-top:8px}
.qdoc .qn{margin-top:20px;font-size:13px;color:var(--m);border-top:1px solid var(--l);padding-top:10px}
@media(max-width:640px){.qdoc{padding:20px 16px}.qdoc .qi{grid-template-columns:1fr}.qdoc .qb{text-align:right}.qdoc td small{display:none}}`;
/* ---------- summary: dimensions (3D numbers, wall elevations, table) ---------- */
const DIMX=['acc','rug','plant','stool','chair','bin','art','mirror','curtain'];
const WALLN={n:'קיר אחורי',e:'קיר ימין',s:'קיר קדמי',w:'קיר שמאל'};
function wallOf(it,r){const[fw,fd]=foot(it),t=14;return it.rot===0&&it.y-fd/2<t?'n':it.rot===180&&it.y+fd/2>r.D-t?'s':it.rot===270&&it.x-fw/2<t?'w':it.rot===90&&it.x+fw/2>r.W-t?'e':null}
const alongU=(it,k,r)=>k==='n'?it.x:k==='s'?r.W-it.x:k==='w'?r.D-it.y:it.y;
function dimItems(r){const L=r.items.filter(it=>!LIGHTS.includes(it.t)&&!DIMX.includes(it.t)).map(it=>{const k=wallOf(it,r);return {it,k,u:k?alongU(it,k,r):0}});
  const ord={n:0,e:1,s:2,w:3};L.sort((a,b)=>(a.k?ord[a.k]:9)-(b.k?ord[b.k]:9)||a.u-b.u||a.it.elev-b.it.elev);L.forEach((o,i)=>o.n=i+1);return L}
const fsTxt=it=>{const f=frontRows(it);if(!f)return '';return f.rows.map(r=>`${r.t}${r.c>1?' ×'+r.c:''} ${r.w}×${r.h}`).join(' + ')};
function elevImg(r,title,L,list,opt={}){const WHt=opt.h||WH,P=1500,pl=70,pr=150,pt=86,pb=130,sc=(P-pl-pr)/L,c=document.createElement('canvas');c.width=P;c.height=Math.round(WHt*sc+pt+pb);const g=c.getContext('2d'),X=u=>pl+u*sc,Y=h=>pt+(WHt-h)*sc;
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.direction='rtl';g.textBaseline='middle';
  if(!opt.free){g.fillStyle='#f6f3ee';g.fillRect(X(0),Y(WHt),L*sc,WHt*sc);g.strokeStyle='#b9b2a8';g.setLineDash([8,6]);g.lineWidth=1.5;g.strokeRect(X(0),Y(WHt),L*sc,WHt*sc);g.setLineDash([])}
  g.strokeStyle='#17181b';g.lineWidth=4;g.beginPath();g.moveTo(X(0)-20,Y(0));g.lineTo(X(L)+20,Y(0));g.stroke();
  g.font='800 30px Heebo,Arial';g.fillStyle='#17181b';g.textAlign='right';g.fillText(title,P-24,34);
  const box=(x,y,w,h,fill,lw=2)=>{g.fillStyle=fill;g.fillRect(x,y,w,h);g.strokeStyle='#3b3833';g.lineWidth=lw;g.strokeRect(x,y,w,h)};
  const fillOf=it=>/glass|smoked/.test(it.fin||'')?'#e6eef0':['fridge','oven','dish','hood','tv'].includes(it.t)?'#e2e6ea':it.t==='panel'?'#dcc7a8':['sofa','bed','arm','table','desk'].includes(it.t)?'#e6dfe8':'#efe7da';
  const fronts=(it,x0,w,y0,h)=>{let top=y0+h;const up=it.t==='wall',hc=it.hd==='none'?null:'#5c574f';fsOf(it).forEach(([q,k])=>{const sh=h*q;top-=sh;const yy=top;g.strokeStyle='#6d665d';g.lineWidth=1.6;g.strokeRect(x0+2,Y(yy+sh)+1.5,w*sc-4,sh*sc-3);
      const hl=(xa,ya,xb,yb)=>{g.strokeStyle=hc;g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(xa,ya);g.lineTo(xb,yb);g.stroke();g.lineCap='butt'};
      if(k==='dr'){const sp=hSpec(it,w-1,sh-1,{drawer:true});if(!hc){g.fillStyle='#8d867c';g.fillRect(x0+3,Y(yy+sh)+2,w*sc-6,3);return}const cy=Y(yy+sh-sp.off),cx=x0+w*sc/2;hl(cx-sp.len*sc/2,cy,cx+sp.len*sc/2,cy);return}
      const n=+k[1],pw=(w-.5*(n+1))/n;g.strokeStyle='#6d665d';for(let i=1;i<n;i++){const xx=x0+w*sc*i/n;g.lineWidth=1.6;g.beginPath();g.moveTo(xx,Y(yy+sh)+2);g.lineTo(xx,Y(yy)-2);g.stroke()}
      for(let i=0;i<n;i++){const dc=.5+i*(pw+.5)+pw/2,X0=x0+dc*sc;if(!hc){g.fillStyle='#8d867c';g.fillRect(X0-pw*sc/2+2,up?Y(yy)-5:Y(yy+sh)+2,pw*sc-4,3);continue}
        const sp=hSpec(it,pw,sh-.5,{up});if(sp.o==='h'){const cy=up?Y(yy+sp.off):Y(yy+sh-sp.off);hl(X0-sp.len*sc/2,cy,X0+sp.len*sc/2,cy)}
        else{const side=n===1?1:(i%2?-1:1),hx=X0+side*(pw/2-sp.off)*sc,b0=up?yy+6:yy+sh-6-sp.len;hl(hx,Y(b0),hx,Y(b0+sp.len))}}})};
  const pill=(t,x,y,f)=>{g.font=f;g.direction='ltr';g.textAlign='center';const tw=g.measureText(t).width+14;g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.roundRect(x-tw/2,y-12,tw,24,12);g.fill();g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=1;g.stroke();g.fillStyle='#3b3833';g.fillText(t,x,y+1);g.direction='rtl'};
  const sorted=[...list].sort((a,b)=>a.it.elev-b.it.elev);
  sorted.forEach(o=>{const it=o.it,u0=o.u-it.w/2,x0=X(u0),top=it.elev+it.h;
    if(['base','sink','dish'].includes(it.t)||it.t==='oven'){const tt=R().topT||4;box(x0,Y(10),it.w*sc,10*sc,'#c9c1b6',1.5);box(x0,Y(top),it.w*sc,(it.h-10-tt)*sc,fillOf(it));box(x0-1,Y(top),it.w*sc+2,tt*sc,'#bdb6ab',1.5);
      if(FSTY.includes(it.t))fronts(it,x0,it.w,11.5,fsH(it))}
    else{box(x0,Y(top),it.w*sc,it.h*sc,fillOf(it));if(it.t==='wall')fronts(it,x0,it.w,it.elev+.5,it.h-1);
      if(it.t==='island'){const tt=R().topT||4;box(x0-2,Y(top),it.w*sc+4,tt*sc,'#bdb6ab',1.5)}}
    const cx=x0+it.w*sc/2,cy=Y(top)+Math.min(28,it.h*sc/2);g.fillStyle='#17181b';g.beginPath();g.arc(cx,cy,17,0,7);g.fill();g.fillStyle='#fff';g.font='800 19px Heebo,Arial';g.textAlign='center';g.fillText(o.n,cx,cy+1);
    if(it.w*sc>70&&it.h*sc>70)pill(`${Math.round(it.w)}×${Math.round(it.h)}`,cx,Math.min(Y(it.elev)-16,cy+36),'600 17px Heebo,Arial')});
  // width chains
  const chain=(arr,y,up)=>{arr.sort((a,b)=>a.u-b.u);let last=null;arr.forEach(o=>{const a=o.u-o.it.w/2,b=o.u+o.it.w/2;dimH(a,b,y,Math.round(o.it.w),'#17181b');if(last!==null&&a-last>1)dimH(last,a,y,Math.round(a-last),'#9a948b');last=Math.max(last??-1e9,b)})};
  const dimH=(a,b,y,txt,col)=>{g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.6;g.beginPath();g.moveTo(X(a),y);g.lineTo(X(b),y);[a,b].forEach(v=>{g.moveTo(X(v),y-9);g.lineTo(X(v),y+9);g.moveTo(X(v)-5,y+5);g.lineTo(X(v)+5,y-5)});g.stroke();
    if((b-a)*sc>26){g.font='700 18px Heebo,Arial';g.textAlign='center';const tw=g.measureText(String(txt)).width+8,mx=(X(a)+X(b))/2;g.fillStyle='#fff';g.fillRect(mx-tw/2,y-12,tw,22);g.fillStyle=col;g.fillText(txt,mx,y)}};
  const low=list.filter(o=>o.it.elev<100),high=list.filter(o=>o.it.elev>=100);
  if(low.length)chain(low,Y(0)+32);if(high.length)chain(high,pt-26);
  if(!opt.free)dimH(0,L,Y(0)+78,`${Math.round(L)} ס״מ`,'#17181b');
  // vertical levels
  const lv=new Set([0]);list.forEach(o=>{lv.add(Math.round(o.it.elev));lv.add(Math.round(o.it.elev+o.it.h))});if(!opt.free)lv.add(WHt);const vs=[...lv].sort((a,b)=>a-b).filter((v,i,a)=>i===0||v-a[i-1]>=3);
  const vx=X(L)+56;g.strokeStyle='#17181b';g.lineWidth=1.6;g.beginPath();g.moveTo(vx,Y(vs[0]));g.lineTo(vx,Y(vs[vs.length-1]));g.stroke();
  let lastLY=1e9;vs.forEach((v,i)=>{const ly=Math.min(Y(v),lastLY-19);lastLY=ly;g.beginPath();g.moveTo(vx-9,Y(v));g.lineTo(vx+9,Y(v));g.stroke();g.setLineDash([4,5]);g.strokeStyle='#c9c2b8';g.beginPath();g.moveTo(X(L)+4,Y(v));g.lineTo(vx-10,Y(v));g.stroke();g.setLineDash([]);g.strokeStyle='#17181b';
    g.fillStyle='#17181b';g.font='700 17px Heebo,Arial';g.textAlign='left';g.fillText(String(v),vx+14,ly);if(i>0&&(Y(vs[i-1])-Y(v))>40){g.fillStyle='#8a847b';g.font='600 15px Heebo,Arial';g.fillText(`(${v-vs[i-1]})`,vx+14,(Y(v)+Y(vs[i-1]))/2)}});
  return c.toDataURL('image/png')}
function elevs(r,D){const out=[];['n','e','s','w'].forEach(k=>{const list=D.filter(o=>o.k===k);if(!list.length)return;out.push({t:WALLN[k],d:`${k==='n'||k==='s'?r.W:r.D} ס״מ`,img:elevImg(r,WALLN[k],k==='n'||k==='s'?r.W:r.D,list)})});
  D.filter(o=>!o.k&&(KC.includes(o.it.t)||o.it.t==='island')).forEach(o=>{const it=o.it;out.push({t:it.name||TYPES[it.t],d:`${Math.round(it.w)}×${Math.round(it.d)}×${Math.round(it.h)}`,img:elevImg(r,`${it.name||TYPES[it.t]} (חזית)`,it.w,[{...o,u:it.w/2}],{free:1,h:it.h+20})})});return out}
function itBox(it,r){const b=bx(it);return new T.Box3(new T.Vector3(b.L-r.W/2,it.elev||0,b.T-r.D/2),new T.Vector3(b.R-r.W/2,(it.elev||0)+it.h,b.B-r.D/2))}
function visBox(root,bb){const tb=new T.Box3();root.updateMatrixWorld(true);root.traverseVisible(o=>{if(!o.isMesh||!o.geometry||o.userData.csh||o.material?.transparent&&o.material.opacity<.2)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();tb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);bb.union(tb)});return bb}
function fitCamTo(c2,ctr,dir,bb,mx=.92,my=.88){c2.far=80000;c2.near=5;const pts=[];for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z])pts.push(new T.Vector3(x,y,z));
  const fits=d=>{c2.position.copy(ctr).addScaledVector(dir,d);c2.lookAt(ctr);c2.updateMatrixWorld();c2.updateProjectionMatrix();return pts.every(p=>{const v=p.clone().project(c2);return v.z<1&&v.z>-1&&Math.abs(v.x)<mx&&Math.abs(v.y)<my})};
  let lo=30,hi=40000;if(!fits(hi))return false;for(let i=0;i<32;i++){const m=(lo+hi)/2;if(fits(m))hi=m;else lo=m}fits(hi);return true}
function dimCam(){const c2=cam.clone(),r=R(),bb=new T.Box3();walls.forEach(w=>{if(w.g.visible)visBox(w.g,bb);else if(w.stub)visBox(w.stub.parent?w.stub:w.g,bb)});
  bb.expandByPoint(new T.Vector3(-r.W/2,-20,-r.D/2));bb.expandByPoint(new T.Vector3(r.W/2,0,r.D/2));r.items.forEach(it=>{const m=meshes[it.id];if(m&&m.visible)bb.union(itBox(it,r))});
  const ctr=bb.getCenter(new T.Vector3()),dir=cam.position.clone().sub(ctr);if(dir.lengthSq()<1)dir.set(0,1,1);dir.normalize();const ok=fitCamTo(c2,ctr,dir,bb,.95,.92);const cc=ok?c2:cam.clone();cc.userData.bb=bb;return cc}
function dimShot(D){const r=R(),c2=dimCam();rn.render(scene,c2);const src=rn.domElement,c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,c.height);gr.addColorStop(0,'#f3f1ed');gr.addColorStop(1,'#dcd8d1');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);g.drawImage(src,0,0);
  const s=c.width/1400,rad=Math.max(12,15*s*1.4),P=[],L=[];const bx=new T.Box3();
  D.forEach(o=>{const it=o.it,m=meshes[it.id];if(!m||!m.visible)return;bx.setFromObject(m);if(bx.isEmpty())return;const ctr=bx.getCenter(new T.Vector3());const v=ctr.project(c2);if(v.z>1||Math.abs(v.x)>1||Math.abs(v.y)>1)return;const ax=(v.x+1)/2*c.width,ay=(1-v.y)/2*c.height;
    const free=(x,y)=>!P.some(p=>Math.hypot(p.x-x,p.y-y)<rad*2.15)&&x>rad&&y>rad&&x<c.width-rad&&y<c.height-rad;let x=ax,y=ay;
    if(!free(x,y)){let ok=false;for(let ring=1;ring<=4&&!ok;ring++){const R2=rad*2.3*ring;for(const deg of [-90,-50,-130,-10,-170,30,150,90]){if(ok)break;const t=deg*Math.PI/180;const nx=ax+Math.cos(t)*R2,ny=ay+Math.sin(t)*R2;if(free(nx,ny)){x=nx;y=ny;ok=true}}}}
    P.push({x,y,ax,ay,n:o.n})});
  P.forEach(p=>{if(Math.hypot(p.x-p.ax,p.y-p.ay)>2){g.strokeStyle='rgba(23,24,27,.85)';g.lineWidth=1.6*s+.6;g.beginPath();g.moveTo(p.ax,p.ay);g.lineTo(p.x,p.y);g.stroke();g.fillStyle='#17181b';g.beginPath();g.arc(p.ax,p.ay,3*s+1.5,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.2;g.stroke()}});
  P.forEach(p=>{g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(p.x+1.5,p.y+2.5,rad,0,7);g.fill();g.fillStyle='#17181b';g.beginPath();g.arc(p.x,p.y,rad,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2.2*s+1;g.stroke();
    g.fillStyle='#fff';g.font=`800 ${Math.round(rad*1.05)}px Heebo,Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText(p.n,p.x,p.y+1)});
  rn.render(scene,cam);return cropShot(c,c2,c2.userData.bb||new T.Box3(new T.Vector3(-1,0,-1),new T.Vector3(1,1,1)),{P,rad,pill:0},1.5).toDataURL('image/jpeg',.86)}
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
function drawMarks(g,c,c2,list,dims){const s=c.width/1400,rad=Math.max(12,15*s*1.4),P=[],pill=dims?rad*1.05:0;
  list.forEach(o=>{const v=o.p.clone().project(c2);if(v.z>1||Math.abs(v.x)>1.02||Math.abs(v.y)>1.02)return;const ax=(v.x+1)/2*c.width,ay=(1-v.y)/2*c.height;
    const free=(x,y)=>!P.some(p=>Math.abs(p.x-x)<(dims?rad*3.4:rad*2.15)&&Math.abs(p.y-y)<rad*2.1+pill)&&x>rad*1.7&&y>rad&&x<c.width-rad*1.7&&y<c.height-rad-pill;let x=ax,y=ay;
    if(!free(x,y)){let ok=false;for(let ring=1;ring<=5&&!ok;ring++){const R2=rad*2.3*ring;for(const deg of [-90,-50,-130,-10,-170,30,150,90]){if(ok)break;const t=deg*Math.PI/180,nx=ax+Math.cos(t)*R2,ny=ay+Math.sin(t)*R2;if(free(nx,ny)){x=nx;y=ny;ok=true}}}}
    P.push({x,y,ax,ay,n:o.n,lb:o.lb})});
  P.forEach(p=>{if(Math.hypot(p.x-p.ax,p.y-p.ay)>2){g.strokeStyle='rgba(23,24,27,.85)';g.lineWidth=1.6*s+.6;g.beginPath();g.moveTo(p.ax,p.ay);g.lineTo(p.x,p.y);g.stroke();g.fillStyle='#17181b';g.beginPath();g.arc(p.ax,p.ay,3*s+1.5,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.2;g.stroke()}});
  P.forEach(p=>{g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(p.x+1.5,p.y+2.5,rad,0,7);g.fill();g.fillStyle='#17181b';g.beginPath();g.arc(p.x,p.y,rad,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2.2*s+1;g.stroke();
    g.fillStyle='#fff';g.font=`800 ${Math.round(rad*1.05)}px Heebo,Arial`;g.textAlign='center';g.textBaseline='middle';g.direction='ltr';g.fillText(p.n,p.x,p.y+1);
    if(dims&&p.lb){g.font=`700 ${Math.round(rad*.82)}px Heebo,Arial`;const tw=g.measureText(p.lb).width+rad*.9,ph=rad*1.25,py=p.y+rad+ph/2+3;g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.roundRect(p.x-tw/2,py-ph/2,tw,ph,ph/2);g.fill();g.strokeStyle='rgba(23,24,27,.25)';g.lineWidth=1;g.stroke();g.fillStyle='#17181b';g.fillText(p.lb,p.x,py+1)}});return{P,rad,pill}}
function shotCanvas(c2){rn.render(scene,c2);const src=rn.domElement,c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,c.height);gr.addColorStop(0,'#f3f1ed');gr.addColorStop(1,'#dcd8d1');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);g.drawImage(src,0,0);return[c,g]}
const NIN={n:[0,0,1],s:[0,0,-1],w:[1,0,0],e:[-1,0,0]};
function cropShot(c,c2,bb,M,minA=1.45){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const add=(x,y)=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)};
  for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z]){const v=new T.Vector3(x,y,z).project(c2);add((v.x+1)/2*c.width,(1-v.y)/2*c.height)}
  if(M)M.P.forEach(p=>{add(p.x-M.rad*1.9,p.y-M.rad-2);add(p.x+M.rad*1.9,p.y+M.rad+M.pill*1.6+6)});const m=Math.round(c.width*.03);x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(c.width,x1+m);y1=Math.min(c.height,y1+m);
  let w=x1-x0,h=y1-y0;if(w/h<minA){const nw=Math.min(c.width,h*minA),cx=(x0+x1)/2;x0=Math.max(0,Math.min(c.width-nw,cx-nw/2));w=nw}if(w<40||h<40)return c;const o=document.createElement('canvas');o.width=Math.round(w);o.height=Math.round(h);o.getContext('2d').drawImage(c,x0,y0,w,h,0,0,o.width,o.height);return o}
function wallShots(r,D){const out=[],keepW=walls.map(w=>[w,w.g.visible,w.stub?.visible]),keepM={};for(const id in meshes)keepM[id]=meshes[id].visible;const ceil=ceiling?.visible;if(ceiling)ceiling.visible=false;
    try{const groups=[...['n','e','s','w'].map(k=>[k,D.filter(o=>o.k===k)]),['c',D.filter(o=>!o.k)]];
    for(const [k,list] of groups){if(!list.length)continue;const ids=new Set(list.map(o=>o.it.id));
      for(const id in meshes)meshes[id].visible=ids.has(id);walls.forEach(w=>{const on=w.k===k;w.g.visible=on;if(w.stub)w.stub.visible=false});
      const bb=new T.Box3();list.forEach(o=>bb.union(itBox(o.it,r)));bb.expandByScalar(8);const ctr=bb.getCenter(new T.Vector3());let dir;
      if(k==='c'){dir=cam.position.clone().sub(ctr);dir.y=Math.max(dir.y,0);dir.normalize();dir.y=Math.max(dir.y,.55);dir.normalize()}else{const n=NIN[k];dir=new T.Vector3(n[0],0,n[2]).multiplyScalar(Math.cos(.2)).add(new T.Vector3(0,Math.sin(.2),0)).normalize();
        const turn=new T.Vector3(-n[2],0,n[0]).multiplyScalar(.18);dir.add(turn).normalize()}
      splashG.visible=k!=='c';const c2=cam.clone();if(!fitCamTo(c2,ctr,dir,bb,.86,.78))continue;const[c,g]=shotCanvas(c2);
      const L=list.map(o=>{const it=o.it,b=itBox(it,r),p=b.getCenter(new T.Vector3());if(k!=='c'){const n=NIN[k];p.x+=n[0]*(b.max.x-b.min.x)/2;p.z+=n[2]*(b.max.z-b.min.z)/2}else p.y=b.max.y;return{p,n:o.n,lb:`${Math.round(it.w)}×${Math.round(it.h)}`}});
      const M=drawMarks(g,c,c2,L,true);out.push({t:k==='c'?'פריטים במרכז החדר':WALLN[k],k,img:cropShot(c,c2,bb,M).toDataURL('image/jpeg',.86)})}}
  finally{keepW.forEach(([w,a,b])=>{w.g.visible=a;if(w.stub)w.stub.visible=b});for(const id in keepM)if(meshes[id])meshes[id].visible=keepM[id];if(ceiling)ceiling.visible=ceil;splashG.visible=true;rn.render(scene,cam);dirty=true}
  return out}
function itemCards(r,D){const out=[];if(!D.length)return out;let tr;try{tr=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){return out}
  const W0=520,H0=400;tr.setPixelRatio(1);tr.setSize(W0,H0);tr.outputEncoding=T.sRGBEncoding;tr.toneMapping=T.ACESFilmicToneMapping;tr.toneMappingExposure=.95;
  const pm2=new T.PMREMGenerator(tr),env2=pm2.fromScene(new T.RoomEnvironment(),.04).texture;const sc=new T.Scene();sc.environment=env2;const dl=new T.DirectionalLight(0xffffff,1.1);dl.position.set(260,420,380);sc.add(dl,new T.HemisphereLight(0xffffff,0x887766,.35));const tc=new T.PerspectiveCamera(28,W0/H0,1,20000);
  try{for(const o of D){const it=JSON.parse(JSON.stringify(o.it));it.rot=0;it.elev=0;let g;try{g=build(it,it.topF||r.topF)}catch(e){continue}g.position.set(0,0,0);sc.add(g);
      const bb=new T.Box3();visBox(g,bb);if(bb.isEmpty()){sc.remove(g);freeObj(g);continue}const ctr=bb.getCenter(new T.Vector3()),dir=new T.Vector3(.5,.38,1).normalize();fitCamTo(tc,ctr,dir,bb,.72,.68);
      tr.render(sc,tc);const c=document.createElement('canvas');c.width=W0;c.height=H0;const x=c.getContext('2d');x.fillStyle='#fbfaf8';x.fillRect(0,0,W0,H0);x.drawImage(tr.domElement,0,0);
      const P=(a,b,cc)=>{const v=new T.Vector3(a,b,cc).project(tc);return[(v.x+1)/2*W0,(1-v.y)/2*H0]},mn=bb.min,mx=bb.max;
      const dim=(p1,p2,off,txt)=>{const[ax,ay]=p1,[bx_,by]=p2,dx=bx_-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,nx=-dy/l*off,ny=dx/l*off,a1=[ax+nx,ay+ny],b1=[bx_+nx,by+ny];
        x.strokeStyle='#17181b';x.lineWidth=1.6;x.setLineDash([4,4]);x.beginPath();x.moveTo(ax,ay);x.lineTo(a1[0],a1[1]);x.moveTo(bx_,by);x.lineTo(b1[0],b1[1]);x.stroke();x.setLineDash([]);x.lineWidth=2.2;x.beginPath();x.moveTo(a1[0],a1[1]);x.lineTo(b1[0],b1[1]);x.stroke();
        const ah=(p,q)=>{const ang=Math.atan2(q[1]-p[1],q[0]-p[0]);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+Math.cos(ang+.4)*12,p[1]+Math.sin(ang+.4)*12);x.lineTo(p[0]+Math.cos(ang-.4)*12,p[1]+Math.sin(ang-.4)*12);x.closePath();x.fillStyle='#17181b';x.fill()};ah(a1,b1);ah(b1,a1);
        const mx_=(a1[0]+b1[0])/2,my_=(a1[1]+b1[1])/2;x.font='700 23px Heebo,Arial';x.direction='ltr';x.textAlign='center';x.textBaseline='middle';const tw=x.measureText(txt).width+18;x.fillStyle='#fff';x.beginPath();x.roundRect(mx_-tw/2,my_-16,tw,32,16);x.fill();x.strokeStyle='#17181b';x.lineWidth=1.2;x.stroke();x.fillStyle='#17181b';x.fillText(txt,mx_,my_+1)};
      dim(P(mn.x,mn.y,mx.z),P(mx.x,mn.y,mx.z),34,Math.round(o.it.w)+'');dim(P(mn.x,mn.y,mx.z),P(mn.x,mx.y,mx.z),-34,Math.round(o.it.h)+'');dim(P(mx.x,mn.y,mx.z),P(mx.x,mn.y,mn.z),34,Math.round(o.it.d)+'');
      x.fillStyle='#17181b';x.beginPath();x.arc(36,36,24,0,7);x.fill();x.fillStyle='#fff';x.font='800 24px Heebo,Arial';x.textAlign='center';x.textBaseline='middle';x.direction='ltr';x.fillText(o.n,36,37);
      out.push({o,img:c.toDataURL('image/jpeg',.85)});sc.remove(g);freeObj(g)}}
  finally{try{env2.dispose();pm2.dispose()}catch(e){}tr.dispose();try{tr.forceContextLoss()}catch(e){}}return out}
function dimTable(r,D){return `<table class="qdt"><thead><tr><th class="c">#</th><th>פריט</th><th class="n">רוחב</th><th class="n">עומק</th><th class="n">גובה</th><th class="n">מהרצפה</th><th>מיקום</th></tr></thead><tbody>${D.map(o=>{const it=o.it,f=fsTxt(it);return `<tr><td class="c"><b>${o.n}</b></td><td>${esc(it.name||TYPES[it.t])}${f?`<small>חזית (רוחב×גובה): ${esc(f)}</small>`:''}</td><td class="n">${Math.round(it.w)}</td><td class="n">${Math.round(it.d)}</td><td class="n">${Math.round(it.h)}</td><td class="n">${Math.round(it.elev)}</td><td>${o.k?WALLN[o.k]:'במרכז החדר'}</td></tr>`}).join('')}</tbody></table><p class="qnote">כל המידות בס״מ. "מהרצפה" = גובה תחתית הפריט מהרצפה.</p>`}
let QDIM='',QELEV=[],QD=[],QWALL=[],QCARD=[];
function quoteHTML(r,img,plan,live){const q=quoteData(r),d=new Date(),ds=d.toLocaleDateString('he-IL'),no=String(d.getFullYear()).slice(2)+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+String(S.cur+1),b=PR.biz;
  const secs=[...new Set(q.rows.map(x=>x.sec))];
  return `<div class="qdoc"${b.color?` style="--a:${b.color}"`:''}><div class="qh"><div><small>סיכום חדר והערכת מחיר</small><h1>${esc(r.name)}</h1><small>${ds} · מס׳ ${no}${b.valid?` · בתוקף ${+b.valid} יום`:''}${ME?` · תכנון: ${esc(ME.name)}`:''}</small></div><div class="qb">${b.logo?`<img class="ql" src="${b.logo}" alt=""><br>`:b.name?'':`<span class="qlg">${LOGO_SVG.replace(/lg([BG])2/g,'lq$1')}</span><br>`}<b>${esc(b.name||'מרחב · סטודיו לתכנון')}</b>${b.phone?`<br><bdi dir="ltr">${esc(b.phone)}</bdi>`:''}${b.mail?`<br><bdi dir="ltr">${esc(b.mail)}</bdi>`:''}${b.addr?`<br>${esc(b.addr)}`:''}</div></div>
  ${img?`<div class="qi"><img src="${img}" alt="הדמיה של ${esc(r.name)}">${plan?`<img class="pl" src="${plan}" alt="תוכנית מלמעלה">`:''}</div>`:''}
  ${live?custHTML(r):(r.cust&&(r.cust.n||r.cust.p)?`<div class="qc"><h2>פרטי הלקוח</h2><p>${esc(custText(r)).replace(/\n/g,'<br>')}</p></div>`:'')}
  <h2>מידות וכמויות</h2><div class="qm">${q.meas.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>
  ${QD.length?`<h2>מידות כל פריט</h2>${QDIM?`<div class="qd3"><img src="${QDIM}" alt="הדמיה עם מספרי פריטים"></div>`:''}${dimTable(r,QD)}`:''}
  ${QWALL.length?`<h2>מבט תלת־ממד לכל קיר</h2><div class="qw3">${QWALL.map(w=>`<figure><figcaption>${esc(w.t)}</figcaption><img src="${w.img}" alt="${esc(w.t)} בתלת־ממד עם מספרי פריטים ומידות"></figure>`).join('')}</div>`:''}
  ${QELEV.length?`<h2>חזיתות ומידות לפי קיר</h2><div class="qel">${QELEV.map(e=>`<figure><figcaption>${esc(e.t)} · ${/×/.test(e.d)?`<bdi dir="ltr">${esc(e.d)}</bdi> <small>(רוחב×עומק×גובה)</small>`:esc(e.d)}</figcaption><img src="${e.img}" alt="${esc(e.t)}"></figure>`).join('')}</div>`:''}
  ${cutList(r)}${QCARD.length?`<h2>כל פריט בנפרד</h2><div class="qic">${QCARD.map(({o,img})=>{const it=o.it,f=fsTxt(it);return `<figure><img src="${img}" alt="${esc(it.name||TYPES[it.t])} עם מידות"><figcaption><b>${o.n}. ${esc(it.name||TYPES[it.t])}</b><span class="qdm">רוחב <b>${Math.round(it.w)}</b> · עומק <b>${Math.round(it.d)}</b> · גובה <b>${Math.round(it.h)}</b> ס״מ</span>${CABS.includes(it.t)&&it.color?`<small>צבע: <b><bdi>${esc(colorName(it.color))}</bdi></b>${FIN[it.fin||'matte']?` · ${esc(FIN[it.fin||'matte'].n)}`:''}</small>`:''}<small>${o.k?WALLN[o.k]:'במרכז החדר'}${it.elev?` · ${Math.round(it.elev)} ס״מ מהרצפה`:''}</small>${f?`<div class="qfr"><div class="qft0">דלתות, מגירות וידיות <small>(רוחב × גובה, ס״מ)</small></div>${frontSVG(it)}${frontHTML(it)}</div>`:''}</figcaption></figure>`}).join('')}</div>`:''}
  ${secs.map(s=>{const R_=q.rows.filter(x=>x.sec===s);return `<h2>${esc(s)}<span>${nis(R_.reduce((a,x)=>a+x.t,0))}</span></h2><table><thead><tr><th>פריט</th><th class="n">כמות</th><th class="n">מחיר ליחידה</th><th class="n">סה״כ</th></tr></thead><tbody>${R_.map(x=>`<tr><td>${esc(x.n)}<small>${esc(x.src)}</small></td><td class="n">${x.q} ${esc(x.unit)}</td><td class="n">${nis(x.u)}</td><td class="n">${nis(x.t)}</td></tr>`).join('')}</tbody></table>`}).join('')}
  <div class="qt"><div><span>סכום ביניים</span><b>${nis(q.sub)}</b></div>${q.disc?`<div><span>הנחה ${PR.tax.disc}%</span><b>−${nis(q.disc)}</b></div>`:''}<div><span>${PR.tax.incl?`מתוכו מע״מ ${PR.tax.vat}%`:`מע״מ ${PR.tax.vat}%`}</span><b>${nis(q.vat)}</b></div><div class="big"><span>סה״כ לתשלום</span><span>${nis(q.total)}</span></div></div>
  <p class="qn">${esc(b.note)}</p>${b.name?'<p class="qpw">נבנה עם מרחב · סטודיו לתכנון בתלת־ממד</p>':''}</div>`}
function quoteText(r){const q=quoteData(r);return [`סיכום חדר: ${r.name} · ${new Date().toLocaleDateString('he-IL')}`,'',...q.meas.map(([k,v])=>`${k}: ${v}`),'',...q.rows.map(x=>`${x.n} — ${x.q} ${x.unit} × ${nis(x.u)} = ${nis(x.t)}`),'',`סכום ביניים: ${nis(q.sub)}`,q.disc?`הנחה: −${nis(q.disc)}`:'',`${PR.tax.incl?'מתוכו מע״מ':'מע״מ'}: ${nis(q.vat)}`,`סה״כ: ${nis(q.total)}`].filter(x=>x!==null).join('\n')}
function planImg(r){const P=900,pad=80,sc=Math.min((P-2*pad)/r.W,(P-2*pad)/r.D),c=document.createElement('canvas');c.width=P;c.height=Math.round(r.D*sc+2*pad);const g=c.getContext('2d'),ox=(P-r.W*sc)/2,oy=pad,X=v=>ox+v*sc,Y=v=>oy+v*sc;
  g.direction='rtl';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#f6f3ee';g.fillRect(X(0),Y(0),r.W*sc,r.D*sc);
  const col=o=>KC.includes(o.t)||['tall','tower','panel'].includes(o.t)?'#d9cdbd':['fridge','oven','dish','hob','hood','acc'].includes(o.t)?'#c9d3dc':LIGHTS.includes(o.t)?'#f3e3a6':o.t==='rug'?'#ece6dc':'#e3d7e6';
  const its=[...r.items].sort((a,b)=>(a.t==='rug'?-1:0)-(b.t==='rug'?-1:0)||(a.elev||0)-(b.elev||0));
  its.forEach(o=>{if(['art','mirror','lamp','spot','ring'].includes(o.t))return;const b=bx(o),up=o.elev>=100&&!LIGHTS.includes(o.t);g.globalAlpha=up?.55:1;g.fillStyle=col(o);g.fillRect(X(b.L),Y(b.T),(b.R-b.L)*sc,(b.B-b.T)*sc);g.globalAlpha=1;g.strokeStyle=up?'#9a8f80':'#5b5248';g.lineWidth=1.4;g.setLineDash(up?[5,4]:[]);g.strokeRect(X(b.L),Y(b.T),(b.R-b.L)*sc,(b.B-b.T)*sc);g.setLineDash([])});
  g.font='600 21px Heebo,Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#3b352f';
  {const PL=[];its.forEach(o=>{if(['art','mirror','rug','lamp','spot','ring','hob','acc','hood'].includes(o.t)||o.elev>=100)return;const b=bx(o),w=(b.R-b.L)*sc,h=(b.B-b.T)*sc;if(w<46||h<26)return;const t=String(Math.round(o.w)),tw=g.measureText(t).width+8;let cx=X((b.L+b.R)/2),cy=Y((b.T+b.B)/2);
    const hit=(x,y)=>PL.some(q=>Math.abs(q[0]-x)<(q[2]+tw)/2&&Math.abs(q[1]-y)<24);if(hit(cx,cy)){const alt=[cy-h/2+14,cy+h/2-14].find(y=>!hit(cx,y));if(alt==null)return;cy=alt}PL.push([cx,cy,tw]);g.fillText(t,cx,cy)})}
  g.strokeStyle='#1b1d22';g.lineWidth=7;g.strokeRect(X(0)-3.5,Y(0)-3.5,r.W*sc+7,r.D*sc+7);
  g.strokeStyle='#7fb2e6';g.lineWidth=7;wins(r).forEach(o=>{g.beginPath();const a=o.u-o.w/2,b=o.u+o.w/2;if(o.k==='n'){g.moveTo(X(a),Y(0)-3.5);g.lineTo(X(b),Y(0)-3.5)}else if(o.k==='s'){g.moveTo(X(a),Y(r.D)+3.5);g.lineTo(X(b),Y(r.D)+3.5)}else if(o.k==='w'){g.moveTo(X(0)-3.5,Y(a));g.lineTo(X(0)-3.5,Y(b))}else{g.moveTo(X(r.W)+3.5,Y(a));g.lineTo(X(r.W)+3.5,Y(b))}g.stroke()});
  g.strokeStyle='#8a8f98';g.lineWidth=1.2;g.fillStyle='#1b1d22';g.font='700 28px Heebo,Arial';const dl=(x1,y1,x2,y2,t,tx,ty,rot)=>{g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.save();g.translate(tx,ty);if(rot)g.rotate(rot);g.fillStyle='#fff';const tw=g.measureText(t).width+16;g.fillRect(-tw/2,-17,tw,34);g.fillStyle='#1b1d22';g.fillText(t,0,1);g.restore()};
  dl(X(0),Y(0)-44,X(r.W),Y(0)-44,`${r.W} ס״מ`,X(r.W/2),Y(0)-44);dl(X(0)-44,Y(0),X(0)-44,Y(r.D),`${r.D} ס״מ`,X(0)-44,Y(r.D/2),-Math.PI/2);
  return c.toDataURL('image/png')}
let QIMG='',QPLAN='';
/* render the summary images from the standard 3D view, whatever view (walk / plan / zoom) the user is in */
function withBestView(fn){const pm=mode,sv=o=>({th:o.th,ph:o.ph,rad:o.rad,tgt:o.tgt.clone()}),oO=sv(O),oT=sv(Ot),fov=cam.fov,cv=ceiling.visible,cb=ceilBits.map(b=>b.visible),cords=[];itemsG.traverse(o=>{if(o.userData.cord){cords.push([o,o.visible]);o.visible=false}});
  const put=(d,s2)=>{d.th=s2.th;d.ph=s2.ph;d.rad=s2.rad;d.tgt.copy(s2.tgt)};
  try{mode='orbit';ceiling.visible=false;ceilBits.forEach(b=>b.visible=false);cam.fov=42;cam.updateProjectionMatrix();fitCam();Ot.th=DEF.th;Ot.ph=DEF.ph;put(O,Ot);updCam(0);clearTimeout(wivT);wallItemsVisNow();return fn()}
  finally{mode=pm;put(O,oO);put(Ot,oT);cam.fov=fov;cam.updateProjectionMatrix();ceiling.visible=cv;ceilBits.forEach((b,i)=>b.visible=cb[i]);cords.forEach(([o,v])=>o.visible=v);updCam(0);clearTimeout(wivT);wallItemsVisNow(pm==='walk');dirty=true}}
function snapImgs(){return withBestView(snapImgs_)}
function snapImgs_(){try{const ps=sel;sel=null;msel.clear();selBox();document.querySelectorAll('.dimL').forEach(d=>d.style.display='none');rn.render(scene,cam);const src=rn.domElement,c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,c.height);gr.addColorStop(0,'#f3f1ed');gr.addColorStop(1,'#dcd8d1');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);g.drawImage(src,0,0);QIMG=c.toDataURL('image/jpeg',.86);QD=dimItems(R());try{QDIM=dimShot(QD)}catch(e){console.warn(e);QDIM=''}try{QWALL=wallShots(R(),QD)}catch(e){console.warn(e);QWALL=[]}try{QCARD=itemCards(R(),QD)}catch(e){console.warn(e);QCARD=[]}sel=ps;if(ps)msel.add(ps);selBox()}catch(e){QIMG=''}try{QPLAN=planImg(R())}catch(e){QPLAN=''}try{QD=dimItems(R());QELEV=elevs(R(),QD)}catch(e){console.warn(e);QELEV=[]}}
function openQuote(keep){const r=R();if(!keep)snapImgs();const v=$('qv');v.hidden=false;$('qvb').innerHTML=quoteHTML(r,QIMG,QPLAN,true);$('qadm').hidden=!ADMIN;$('qwa').hidden=!PR.biz.wa;$('qmail').hidden=!PR.biz.mail;$('qprint').hidden=!!window.claude;$('qpdf').hidden=!DSK?.pdf;if(!keep){v.scrollTop=0;if(!r.done){r.done=new Date().toLocaleDateString('he-IL');save();renderRooms()}}}
function applyBrand(){const b=PR.biz,br=document.querySelector('.brand');if(!br)return;const co=!!(b.name||b.logo);
  br.classList.toggle('co',co);const bt=br.querySelector('.bt');if(!br._orig)br._orig=bt.innerHTML;
  bt.innerHTML=co?`<h1>${esc(b.name||'')}</h1><small>תכנון מטבח בתלת־ממד</small>`:br._orig;
  let im=br.querySelector('img.colog');if(b.logo){if(!im){im=document.createElement('img');im.className='colog';im.alt='';br.insertBefore(im,br.firstChild)}im.src=b.logo}else im?.remove();
  document.documentElement.style.setProperty('--brand',b.color||'#c9925a');document.documentElement.style.setProperty('--brand2',b.color?`color-mix(in srgb,${b.color} 70%,#000)`:'#8a5a2f');
  if(co)document.title=`${b.name||'תכנון מטבח'} – תכנון מטבח בתלת־ממד`}
function custHTML(r){const c=r.cust||{};return `<div class="qc"><h2>פרטי הלקוח</h2><div class="qcf"><label>שם מלא<input data-cu="n" value="${esc(c.n||'')}" autocomplete="name"></label><label>טלפון<input data-cu="p" value="${esc(c.p||'')}" type="tel" dir="ltr" autocomplete="tel"></label><label>עיר / כתובת<input data-cu="a" value="${esc(c.a||'')}" autocomplete="street-address"></label><label class="w">הערות<textarea data-cu="note" rows="2">${esc(c.note||'')}</textarea></label></div></div>`}
function custText(r){const c=r.cust||{};return [c.n&&`שם: ${c.n}`,c.p&&`טלפון: ${c.p}`,c.a&&`כתובת: ${c.a}`,c.note&&`הערות: ${c.note}`].filter(Boolean).join('\n')}
function needCust(r){const c=r.cust||{};if(!(c.n||'').trim()||!(c.p||'').trim()){toast('מלאו שם וטלפון בפרטי הלקוח');const el=$('qvb').querySelector(`[data-cu="${(c.n||'').trim()?'p':'n'}"]`);el?.focus();el?.scrollIntoView({block:'center',behavior:'smooth'});return false}return true}
function sendText(r){return `שלום, תכננתי מטבח ואשמח להצעת מחיר 🙏\n\n${custText(r)}\n\n${quoteText(r)}`}
function custSendText(r){const c=r.cust||{},b=PR.biz||{},nm=(c.n||'').trim(),sig=[ME?.name,b.name,b.phone].filter(Boolean).join(' · '),nt=(b.note||'').trim();return [`שלום${nm?' '+nm:''},`,`מצורף סיכום התכנון שעשינו יחד${b.name?' ב'+b.name:''}:`,'',quoteText(r),nt?'\n'+nt:'',sig?'\n'+sig:''].filter(x=>x!==false).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
function waNum(p){let n=(p||'').replace(/\D/g,'');if(n.startsWith('00'))n=n.slice(2);if(n.startsWith('0'))n='972'+n.slice(1);return n}
function openLink(u){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
$('qvb').addEventListener('input',e=>{const k=e.target.dataset?.cu;if(!k)return;const r=R();r.cust=r.cust||{};r.cust[k]=e.target.value.slice(0,400);save()});
$('qwa').onclick=()=>{const r=R(),n=(PR.biz.wa||'').replace(/\D/g,'').replace(/^0/,'972');if(!n)return;if(!needCust(r))return;openLink(`https://wa.me/${n}?text=${encodeURIComponent(sendText(r).slice(0,3500))}`)};
$('qwc').onclick=()=>{const r=R(),c=r.cust||{},n=waNum(c.p);if(n.length<9){toast('מלאו את הטלפון של הלקוח בפרטי הלקוח');const el=$('qvb').querySelector('[data-cu="p"]');el?.focus();el?.scrollIntoView({block:'center',behavior:'smooth'});return}openLink(`https://wa.me/${n}?text=${encodeURIComponent(custSendText(r).slice(0,3500))}`)};
$('qmail').onclick=()=>{const r=R();if(!PR.biz.mail)return;if(!needCust(r))return;openLink(`mailto:${encodeURIComponent(PR.biz.mail)}?subject=${encodeURIComponent('בקשה להצעת מחיר – '+r.name+((r.cust||{}).n?' · '+r.cust.n:''))}&body=${encodeURIComponent(sendText(r).slice(0,1800))}`)};
$('qpdf').onclick=async()=>{const r=R(),b=$('qpdf');b.disabled=true;try{const f=await DSK.pdf([r.name,(r.cust||{}).n].filter(Boolean).join(' - '));if(f)toast('ה־PDF נשמר'+(ME?' בתיקייה של '+ME.name:''))}catch(e){toast('שמירת ה־PDF נכשלה')}b.disabled=false};
$('qprint').onclick=()=>{try{window.print()}catch(e){toast('ההדפסה לא זמינה כאן – שמרו את הדף והדפיסו ממנו')}};
applyBrand();
function finishRoom(){if(!R().items.length)return toast('החדר ריק – הוסיפו פריטים לפני הסיכום');openQuote()}
async function saveQuote(){const r=R(),html=`<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(r.name)} – סיכום והערכת מחיר</title><link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700&family=Frank+Ruhl+Libre:wght@500;700&display=swap" rel="stylesheet"><style>body{margin:0;background:#f1efeb}${QCSS}@media print{body{background:#fff}}</style></head><body>${quoteHTML(r,QIMG,QPLAN)}</body></html>`,fn=`room-summary-${S.cur+1}-${new Date().toISOString().slice(0,10)}.html`;
  if(DL){try{await DL.save({filename:fn,data:new Blob([html],{type:'text/html'})});return toast('דף הסיכום נשמר · אפשר לפתוח בדפדפן ולהדפיס')}catch(e){if(e?.code==='declined')return toast('השמירה בוטלה');if(e?.code==='rate_limited')return toast('חלון שמירה כבר פתוח')}}
  try{const u=URL.createObjectURL(new Blob([html],{type:'text/html'})),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('דף הסיכום ירד')}catch(e){toast('לא הצלחתי לשמור קובץ בתצוגה הזו')}}
{const st=document.createElement('style');st.textContent=QCSS;document.head.appendChild(st)}
$('qx').onclick=()=>{$('qv').hidden=true};$('qsave').onclick=saveQuote;
$('qcopy').onclick=async()=>{try{await navigator.clipboard.writeText(quoteText(R()));toast('הסיכום הועתק')}catch(e){toast('הדפדפן חסם את ההעתקה')}};
$('qadm').onclick=()=>openAdmin();

/* ---------- admin page ---------- */
let ADR=null;
function openAdmin(){ADR=JSON.parse(JSON.stringify(PR));const v=$('adm');v.hidden=false;renderAdmin();v.scrollTop=0}
function renderAdmin(){const f=(g,k)=>{if(g==='biz'&&k==='logo'){const v=ADR.biz.logo;return `<label><span>${esc(plab(g,k))}</span><div class="admlogo">${v?`<img src="${v}" alt="לוגו">`:'<i>אין לוגו</i>'}<label class="qbtn" style="cursor:pointer">העלאה<input type="file" id="ad_logo" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden></label>${v?'<button type="button" class="qbtn" id="ad_logox">הסרה</button>':''}</div></label>`}
   if(g==='biz'&&k==='color'){const v=ADR.biz.color||'#c9925a';return `<label for="ad_biz_color"><span>${esc(plab(g,k))}</span><div class="admlogo"><input type="color" id="ad_biz_color" data-ag="biz" data-ak="color" value="${esc(v)}">${ADR.biz.color?'<button type="button" class="qbtn" id="ad_colx">ברירת מחדל</button>':''}</div></label>`}
   const val=ADR[g][k],num=typeof PDEF[g][k]==='number',id=`ad_${g}_${k}`;return `<label for="${id}"><span>${esc(plab(g,k))}</span>${g==='biz'&&k==='note'?`<textarea id="${id}" data-ag="${g}" data-ak="${k}" rows="3">${esc(val)}</textarea>`:`<input id="${id}" data-ag="${g}" data-ak="${k}" ${num?`type="number" step="${g==='fin'?'0.05':'1'}" min="0" inputmode="decimal"`:'type="text"'} value="${esc(val)}" dir="${num||k==='phone'||k==='mail'?'ltr':'rtl'}">`}</label>`};
  $('admb').innerHTML=`<div class="admh"><div><h1>מחירון והגדרות</h1><p>${CO?'<b>גרסת חברה.</b> ':''}כאן קובעים את כל המחירים שמשמשים בדף "סיום חדר". ${PRDB?'השמירה חלה על כל מי שפותח את האתר.':'השמירה נשמרת בדפדפן הזה.'} <small>מקור נוכחי: ${esc(PRsrc)}</small></p></div></div>`+
    PGRP.map(([g,t])=>`<details class="admg" ${['biz','cab','top','tax'].includes(g)?'open':''}><summary>${esc(t)}</summary><div class="admf">${Object.keys(PDEF[g]).map(k=>f(g,k)).join('')}</div></details>`).join('')}
$('admb').addEventListener('input',e=>{const el=e.target.closest('[data-ag]');if(!el)return;const g=el.dataset.ag,k=el.dataset.ak;ADR[g][k]=typeof PDEF[g][k]==='number'?(el.value===''?PDEF[g][k]:+el.value):el.value});
$('admb').addEventListener('change',e=>{if(e.target.id!=='ad_logo')return;const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{let src=rd.result;if(!/svg/.test(f.type)){const sc=Math.min(1,320/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);src=c.toDataURL('image/png')}
  if(src.length>6e5)return toast('הלוגו גדול מדי – נסו קובץ קטן יותר');ADR.biz.logo=src;renderAdmin()};im.onerror=()=>toast('לא הצלחתי לקרוא את התמונה');im.src=rd.result};rd.readAsDataURL(f)});
$('admb').addEventListener('click',e=>{if(e.target.id==='ad_logox'){ADR.biz.logo='';renderAdmin()}if(e.target.id==='ad_colx'){ADR.biz.color='';renderAdmin()}});
async function sha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function ask(o){return new Promise(res=>{const w=document.createElement('div');w.className='dlg';w.innerHTML=`<form class="dlgb" role="dialog" aria-modal="true" aria-labelledby="dlgT"><h2 id="dlgT"></h2><p class="note"></p>${o.input===false?'':`<input id="dlgI" autocomplete="off">`}<div class="row"><button class="pri" type="submit"></button><button class="out" type="button" data-x>ביטול</button></div></form>`;
  w.querySelector('h2').textContent=o.title||'';w.querySelector('.note').textContent=o.text||'';w.querySelector('.note').hidden=!o.text;w.querySelector('.pri').textContent=o.ok||'אישור';const inp=w.querySelector('#dlgI');if(inp){inp.value=o.val||'';inp.placeholder=o.ph||'';if(o.type)inp.type=o.type;if(o.max)inp.maxLength=o.max}
  const done=v=>{w.remove();document.removeEventListener('keydown',kd,true);res(v)},kd=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done(null)}};document.addEventListener('keydown',kd,true);
  w.querySelector('form').onsubmit=e=>{e.preventDefault();done(inp?inp.value:'')};w.querySelector('[data-x]').onclick=()=>done(null);w.onclick=e=>{if(e.target===w)done(null)};document.body.appendChild(w);setTimeout(()=>(inp||w.querySelector('.pri')).focus(),30)})}
async function exportCompany(){const p=mergeP(ADR);let pin=await ask({title:'קובץ חברה (company.js)',text:'בחרו קוד מנהל לגרסת החברה. רק מי שיודע אותו יוכל לפתוח את המחירון בכתובת האתר עם ?admin. אפשר להשאיר ריק בלי קוד.',ph:'קוד מנהל (לא חובה)',ok:'יצירת הקובץ',max:40});if(pin===null)return;pin=pin.trim();
  const o={v:1,at:Date.now(),p,...(pin?{pinH:await sha('hd:'+pin)}:{})};const js=`/* הגדרות החברה עבור מרחב – נוצר ${new Date().toLocaleString('he-IL')} */\nwindow.HD_COMPANY=${JSON.stringify(o)};\n`,blob=new Blob([js],{type:'text/javascript'});
  if(DL){try{await DL.save({filename:'company.js',data:blob});return toast('company.js נשמר · מעתיקים אותו לתיקיית האתר של החברה')}catch(e){if(e?.code==='declined')return toast('השמירה בוטלה')}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='company.js';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('company.js הורד')}
$('admco').onclick=()=>exportCompany();
/* company admin access (standalone): ?admin in the address */
(async()=>{if(!CO||!/[?&#]admin\b/.test(location.search+location.hash))return;let ok=sessionStorage.getItem('hdadm')===String(CO.at);
  if(!ok&&CO.pinH){const t=await ask({title:'כניסת מנהל',text:'הקלידו את קוד המנהל כדי לערוך מחירים והגדרות.',type:'password',ok:'כניסה'});if(t!=null&&await sha('hd:'+t.trim())===CO.pinH)ok=true;else if(t!=null)toast('קוד שגוי')}else if(!CO.pinH)ok=true;
  if(ok){sessionStorage.setItem('hdadm',String(CO.at));ADMIN=true;if(!sel)renderSel();toast('מצב מנהל פעיל')}})();
$('admx').onclick=()=>{$('adm').hidden=true};
$('admr').onclick=()=>{ADR=JSON.parse(JSON.stringify(PDEF));renderAdmin();toast('הוחזרו מחירי ברירת המחדל · לחצו "שמירה" כדי להחיל')};
$('adms').onclick=async()=>{const np=mergeP(ADR),b=$('adms');b.disabled=true;let msg=DSK?'המחירון נשמר במחשב הזה':'המחירון נשמר בדפדפן הזה';
  try{ST.set(PRK,JSON.stringify(np));ST.set(PRK+'At',Date.now())}catch(e){}
  if(PRDB){try{await PRDB.doc('config/prices').set({p:np,at:Date.now()});msg='המחירון נשמר לכל המשתמשים';PRsrc='מחירון המנהל'}catch(e){msg='השמירה לכולם נכשלה (רק בעל האתר יכול לשמור). נשמר בדפדפן הזה'}}else PRsrc='נשמר בדפדפן הזה';
  PR=np;applyBrand();b.disabled=false;toast(msg);$('adm').hidden=true;if(!$('qv').hidden)openQuote(true)};

$('rreset').onclick=()=>{snap();const n=sample();S.rooms=n.rooms;S.cur=0;sel=null;all();toast('חזרנו לחדרי הדוגמה · אפשר לבטל')};

/* catalog */
let catG='הכל';const thumbs={};
function renderCat(){const gs=['הכל',...new Set(CAT.map(c=>c.g))];$('chips').innerHTML=gs.map(g=>`<button class="${g===catG?'on':''}" data-g="${esc(g)}">${esc(g)}</button>`).join('');
  $('cat').innerHTML=CAT.map((c,i)=>catG!=='הכל'&&c.g!==catG?'':`<button class="card" data-i="${i}"><div class="im" style="${thumbs[i]?`background-image:url(${thumbs[i]})`:''}"></div><b>${esc(c.n)}</b><small><bdi dir="ltr">${c.w}×${c.d}×${c.h}</bdi> ס״מ</small></button>`).join('')}
$('chips').onclick=e=>{const b=e.target.closest('button');if(b){catG=b.dataset.g;renderCat()}};
$('cat').onclick=e=>{const b=e.target.closest('.card');if(!b)return;addItem(mk(CAT[b.dataset.i],null,null))};
function makeThumbs(){const tr=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tr.setSize(240,180);tr.outputEncoding=T.sRGBEncoding;tr.toneMapping=T.ACESFilmicToneMapping;
  const sc=new T.Scene();sc.environment=pmrem.fromScene(new T.RoomEnvironment(),.04).texture;const dl=new T.DirectionalLight(0xffffff,1.2);dl.position.set(200,400,300);sc.add(dl,new T.HemisphereLight(0xffffff,0x887766,.4));const tc=new T.PerspectiveCamera(30,4/3,1,5000);
  let i=0;const step=()=>{if(i>=CAT.length){tr.dispose();tr.forceContextLoss();return}const c=CAT[i],it=mk(c,0,0),g=build(it);if(c.t==='wall'||c.t==='lamp')g.position.y=0;sc.add(g);
    const bb=new T.Box3().setFromObject(g),sz=bb.getSize(new T.Vector3()),ctr=bb.getCenter(new T.Vector3()),m=Math.max(sz.x,sz.y*1.2,sz.z);tc.position.set(ctr.x+m*1.15,ctr.y+m*.85,ctr.z+m*1.6);tc.lookAt(ctr);tr.render(sc,tc);thumbs[i]=tr.domElement.toDataURL('image/png');sc.remove(g);
    const card=document.querySelector(`.card[data-i="${i}"] .im`);if(card)card.style.backgroundImage=`url(${thumbs[i]})`;i++;setTimeout(step,16)};step()}

/* selected */
const CABS=['base','wall','island','tall','tower','wardrobe','tv','night','shelf','dish','oven','sink','panel'],TOPT=['base','sink','oven','dish','island','table','coffee','desk'],HDT=['base','wall','island','tall','tower','wardrobe','night','fridge','dish','oven','sink'],LIGHTS=['lamp','floor','spot','ring'];
const finStyle=(k,c)=>FIN[k]?.user?`background-image:url(${S.tex[FIN[k].user]?.url});background-size:cover`:({matte:`background:${c}`,gloss:`background:linear-gradient(135deg,#fff8 0 18%,transparent 40%),${c}`,oak:`background-image:url(${topSwatch('oak')})`,walnut:`background-image:url(${topSwatch('walnut')})`,fluted:`background:repeating-linear-gradient(90deg,#0002 0 2px,#fff4 3px 6px,#0001 7px 8px),${c}`,glass:'background:linear-gradient(135deg,#ffffffcc,#bfe0dd88);border-color:#888',smoked:'background:linear-gradient(135deg,#55606a,#1d2124);box-shadow:inset 0 0 0 4px #111'})[k];
const topStyle=k=>TOPS[k].user?`background-image:url(${S.tex[TOPS[k].user]?.url});background-size:cover`:TOPS[k].glass?`background:linear-gradient(135deg,#ffffffcc,${TOPS[k].glass===2?'#3c4247':'#bfe0dd'})`:`background-image:url(${topSwatch(k)})`;
const gq=q=>`<a class="gl" href="https://www.google.com/search?tbm=shop&q=${encodeURIComponent(q)}" target="_blank" rel="noopener">חיפוש בגוגל</a>`;
const sw=(g,k,label,style,on)=>`<button class="swb${on?' on':''}" data-g="${g}" data-k="${esc(k)}" title="${esc(label)}" aria-label="${esc(label)}" style="${style}"></button>`;
const chip=(g,k,label,on,dot)=>`<button class="chip${on?' on':''}" data-g="${g}" data-k="${esc(k)}">${dot?`<i style="background:${dot}"></i>`:''}${esc(label)}</button>`;
const sec=(t,cur,body,q)=>`<div class="sec"><h3>${t}<span>${esc(cur||'')}</span></h3>${body}${q?`<div class="glr">${gq(q)}</div>`:''}</div>`;
const msw=(m,k,label,style,on)=>`<button class="swb${on?' on':''}" data-m="${m}" data-k="${esc(k)}" title="${esc(label)}" aria-label="${esc(label)}" style="${style}"></button>`;
const mch=(m,label,k='',on,cls='')=>`<button class="chip${on?' on':''} ${cls}" data-m="${m}" data-k="${esc(k)}">${label}</button>`;
function renderMulti(box_,sc){const its=SI(),r=R(),tot=its.reduce((a,o)=>a+(+o.price||0),0),grouped=its.every(o=>o.grp&&o.grp===its[0].grp),locked=its.every(o=>o.lock),cabs=its.filter(o=>CABS.includes(o.t)&&o.t!=='panel'),hds=its.filter(o=>HDT.includes(o.t));
  let h=`<h2>${its.length} פריטים נבחרו <button class="lnk" data-m="clear" style="margin:0">ביטול הבחירה</button></h2><p class="note">גררו אחד מהם כדי להזיז את כולם יחד · Shift+לחיצה מוסיפה או מסירה · Ctrl+A בוחר הכל</p>
  <div class="msum"><span>סה״כ לבחירה</span><b class="price">${nis(tot)}</b></div>`;
  h+=sec('פעולות','',`<div class="chips">${mch('rot','↻ סיבוב 90°')}${mch('dup','⧉ שכפול (Ctrl+D)')}${mch('grp',grouped?'פירוק קבוצה':'קיבוץ (Ctrl+G)','',grouped)}${mch('lock',locked?'🔒 נעול':'🔓 נעילה','',locked)}${mch('up','↑ 5 ס״מ')}${mch('dn','↓ 5 ס״מ')}${mch('del','מחיקה','',false,'delc')}</div>`);
  {const I=d=>`<svg class="i" viewBox="0 0 24 24">${d}</svg>`,ab=(m,k,ic,t)=>`<button class="alb" data-m="${m}" data-k="${k}" title="${t}">${I(ic)}<span>${t}</span></button>`;
  h+=sec('יישור וסידור','כיוונים לפי המסך',`<div class="alg"><span>יישור בשורה</span><div class="alr">${ab('al','R','<path d="M20 3v18"/><rect x="8" y="6" width="9" height="4" rx="1"/><rect x="4" y="14" width="13" height="4" rx="1"/>','ימין')}${ab('al','CX','<path d="M12 3v18"/><rect x="7" y="6" width="10" height="4" rx="1"/><rect x="4" y="14" width="16" height="4" rx="1"/>','מרכז')}${ab('al','L','<path d="M4 3v18"/><rect x="7" y="6" width="9" height="4" rx="1"/><rect x="7" y="14" width="13" height="4" rx="1"/>','שמאל')}</div>
  <div class="alr">${ab('al','T','<path d="M3 4h18"/><rect x="6" y="7" width="4" height="9" rx="1"/><rect x="14" y="7" width="4" height="13" rx="1"/>','למעלה')}${ab('al','CY','<path d="M3 12h18"/><rect x="6" y="7" width="4" height="10" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>','אמצע')}${ab('al','B','<path d="M3 20h18"/><rect x="6" y="8" width="4" height="9" rx="1"/><rect x="14" y="4" width="4" height="13" rx="1"/>','למטה')}</div>
  <span>רווחים</span><div class="alr">${its.length>2?ab('dist','x','<path d="M3 4v16M21 4v16"/><rect x="9" y="8" width="6" height="8" rx="1"/>','רווח שווה ↔'):''}${ab('pack','x','<path d="M12 4v16"/><rect x="4" y="8" width="7" height="8" rx="1"/><rect x="13" y="8" width="7" height="8" rx="1"/>','צמודים ↔')}</div>
  <div class="alr">${its.length>2?ab('dist','y','<path d="M4 3h16M4 21h16"/><rect x="8" y="9" width="8" height="6" rx="1"/>','רווח שווה ↕'):''}${ab('pack','y','<path d="M4 12h16"/><rect x="8" y="4" width="8" height="7" rx="1"/><rect x="8" y="13" width="8" height="7" rx="1"/>','צמודים ↕')}</div></div>`)}
  h+=sec('צבע לכולם','',`<div class="swg">${CPAL.flatMap(([,a])=>a).map(([c,n])=>msw('color',c,n,`background:${c}`,its.every(o=>o.color.toLowerCase()===c))).join('')}</div>`);
  if(cabs.length)h+=sec('גימור לארונות','',`<div class="swg">${Object.entries(FIN).map(([k,v])=>msw('fin',k,v.n,finStyle(k,cabs[0].color),cabs.every(o=>(o.fin||'matte')===k))).join('')}</div>`);
  if(hds.length)h+=sec('ידיות לכולם','',`<div class="chips">${Object.entries(HD).map(([k,v])=>`<button class="chip${hds.every(o=>(o.hd||'bar')===k)?' on':''}" data-m="hd" data-k="${k}"><i style="background:${v.c}"></i>${v.n}</button>`).join('')}</div>`);
  h+=sec('בבחירה','',`<div class="mlist">${its.map(o=>`<div><span class="sw" style="background:${esc(o.color)}"></span><span>${o.lock?'🔒 ':''}${esc(o.name)}</span><button class="lnk" data-m="un" data-k="${o.id}" aria-label="הסרה מהבחירה" style="margin:0">✕</button></div>`).join('')}</div>`);
  box_.innerHTML=h;box_.scrollTop=sc}
function scrAxes(){const f=new T.Vector3();cam.getWorldDirection(f);let fx=f.x,fz=f.z;if(Math.hypot(fx,fz)<1e-3){fx=-Math.sin(Ot.th);fz=-Math.cos(Ot.th)}const rx=-fz,rz=fx,hX=Math.abs(rx)>=Math.abs(rz);
  return{h:hX?'x':'y',hs:Math.sign(hX?rx:rz)||1,v:hX?'y':'x',vs:Math.sign(hX?fz:fx)||1}}
function scrKey(k){const a=scrAxes(),mn=ax=>ax==='x'?'L':'T',mx=ax=>ax==='x'?'R':'B';
  if(k==='L')return a.hs>0?mn(a.h):mx(a.h);if(k==='R')return a.hs>0?mx(a.h):mn(a.h);if(k==='T')return a.vs>0?mx(a.v):mn(a.v);if(k==='B')return a.vs>0?mn(a.v):mx(a.v);
  if(k==='CX')return a.h==='x'?'CX':'CY';if(k==='CY')return a.v==='x'?'CX':'CY';if(k==='x'||k==='y')return k==='x'?a.h:a.v;return k}
function alignSel(k){k=scrKey(k);const its=SI();if(its.length<2)return;if(its.some(o=>o.lock))return toast('יש פריט נעול בבחירה');snap();const b=its.map(o=>{const[w,d]=foot(o);return{o,w,d,L:o.x-w/2,R:o.x+w/2,T:o.y-d/2,B:o.y+d/2}});
  const L=Math.min(...b.map(q=>q.L)),Rr=Math.max(...b.map(q=>q.R)),Tp=Math.min(...b.map(q=>q.T)),B=Math.max(...b.map(q=>q.B));
  b.forEach(q=>{if(k==='L')q.o.x=L+q.w/2;if(k==='R')q.o.x=Rr-q.w/2;if(k==='T')q.o.y=Tp+q.d/2;if(k==='B')q.o.y=B-q.d/2;if(k==='CX')q.o.x=(L+Rr)/2;if(k==='CY')q.o.y=(Tp+B)/2});fitGroup(its);finishMove(its)}
function distSel(ax,pack){ax=scrKey(ax);const its=SI();if(its.length<2)return;if(its.some(o=>o.lock))return toast('יש פריט נעול בבחירה');snap();const X=ax==='x',b=its.map(o=>{const[w,d]=foot(o);return{o,s:X?w:d,c:X?o.x:o.y}}).sort((p,q)=>p.c-q.c||(p.o.id<q.o.id?-1:1));
  const a0=Math.min(...b.map(q=>q.c-q.s/2)),a1=Math.max(...b.map(q=>q.c+q.s/2)),tot=b.reduce((a,q)=>a+q.s,0),span=a1-a0,mid=(a0+a1)/2;
  /* equal gaps when there is room; otherwise (or when closing gaps) a touching row centred on the group */
  const tight=pack||tot>=span,gap=tight?0:(span-tot)/(b.length-1);let pos=tight?mid-tot/2:a0;
  b.forEach(q=>{const c=pos+q.s/2;if(X)q.o.x=c;else q.o.y=c;pos+=q.s+gap});
  if(!pack&&tot>span)toast('אין מספיק מקום לפיזור – הפריטים סודרו בשורה צמודה');fitGroup(its);finishMove(its)}
/* shift a group as one so it stays inside the room (keeps the spacing) */
function fitGroup(its){const r=R(),b=its.map(o=>{const[w,d]=foot(o);return{L:o.x-w/2,R:o.x+w/2,T:o.y-d/2,B:o.y+d/2}}),L=Math.min(...b.map(q=>q.L)),Rr=Math.max(...b.map(q=>q.R)),T0=Math.min(...b.map(q=>q.T)),B=Math.max(...b.map(q=>q.B));
  const dx=L<0?-L:Rr>r.W?r.W-Rr:0,dy=T0<0?-T0:B>r.D?r.D-B:0;if(dx||dy)its.forEach(o=>{o.x+=dx;o.y+=dy})}
function finishMove(its){its.forEach(o=>{clamp(o);place(meshes[o.id],o)});syncSel();buildSplash();dirty=true;save();renderSel();if(smartOpen())renderSmart()}
$('sel').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;e.stopImmediatePropagation();const m=b.dataset.m,k=b.dataset.k,its=SI();
  if(m==='clear')return select(null);if(m==='un'){select(k,true);return}
  if(m==='rot')return rotate(its[0]);if(m==='dup')return dupSel();if(m==='grp')return groupSel();if(m==='lock')return lockSel();if(m==='up')return elev(5);if(m==='dn')return elev(-5);if(m==='del')return del(its[0]);
  if(m==='chairs'){const it=R().items.find(i=>i.id===sel);return it&&autoChairs(it)}if(m==='fill'){const it=R().items.find(i=>i.id===sel);return fillGap(it)}if(m==='m3d'){const it=R().items.find(i=>i.id===sel);if(it){snap();make3D(it,false,true)}return}if(m==='al')return alignSel(k);if(m==='dist')return distSel(k);if(m==='pack')return distSel(k,true);
  snap();its.forEach(o=>{if(m==='color')o.color=k;else if(m==='fin'&&CABS.includes(o.t)&&o.t!=='panel'){if(!['glass','smoked'].includes(k)||['wall','tall','shelf'].includes(o.t))o.fin=k}else if(m==='hd'&&HDT.includes(o.t))o.hd=k});
  buildItems();selBox();renderSel();renderList();save()},true);
function selectSplash(){select(null);splSel=true;renderSel()}
function renderSplash(box_){const r=R(),top=r.splashTop||148,mk_=(k,l,on)=>`<button class="chip${on?' on':''}" data-sp="top" data-k="${k}">${l}</button>`,cur=r.splashF||'';
  box_.innerHTML=`<h2>חיפוי קיר מאבן <button class="lnk" data-sp="close" style="margin:0">סגירה</button></h2><p class="note">גררו את החיפוי למעלה או למטה כדי לשנות גובה · גררו את הקצה הימני או השמאלי כדי להרחיב לצדדים</p>`+
  sec('גובה',top+' ס״מ',`<div class="chips">${mk_(120,'נמוך 120',top===120)}${mk_(148,'עד הארונות העליונים',top===148)}${mk_(WH,'עד התקרה',top===WH)}</div><input type="range" id="spH" min="100" max="${WH}" value="${top}" style="min-height:30px;padding:0">`)+
  sec('רוחב','',`<div class="chips"><button class="chip" data-sp="full">↔ לאורך כל הקיר</button><button class="chip" data-sp="wreset">רק מעל הארונות</button></div>`)+
  sec('חומר',cur?TOPS[cur].n:'כמו המשטח',`<div class="swg"><button class="swb${cur?'':' on'}" data-sp="mat" data-k="" title="כמו המשטח" style="${topStyle(r.topF)}"></button>${Object.keys(TOPS).map(k=>`<button class="swb${cur===k?' on':''}" data-sp="mat" data-k="${k}" title="${esc(TOPS[k].n)}" style="${topStyle(k)}"></button>`).join('')}</div>`,`חיפוי קיר ${cur?TOPS[cur].n:TOPS[r.topF].n}`)+
  `<div class="row"><button class="out del" data-sp="off">הסרת החיפוי</button></div>`;
  $('spH').oninput=e=>{if(liveSnap!=='spl'){snap();liveSnap='spl'}r.splashTop=+e.target.value;buildSplash()};$('spH').onchange=()=>{liveSnap=null;save();renderSel()}}
$('sel').addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(!b)return;e.stopImmediatePropagation();const r=R(),k=b.dataset.k,m=b.dataset.sp;
  if(m==='close'){splSel=false;renderSel();return}snap();
  if(m==='top')r.splashTop=+k;else if(m==='mat'){if(k)r.splashF=k;else delete r.splashF}
  else if(m==='full'){r.splashSpan=r.splashSpan||{};const ws=splashG.userData.walls.length?splashG.userData.walls:Object.keys(r.splashSpan);if(!ws.length){hist.pop();return toast('אין ארונות תחתונים צמודים לקיר')}ws.forEach(w=>r.splashSpan[w]=[0,splLen(w),90]);toast('החיפוי הורחב לאורך כל הקיר')}
  else if(m==='wreset')delete r.splashSpan;else if(m==='off'){r.splash=false;splSel=false;$('rs').checked=false;toast('החיפוי הוסר · אפשר להחזיר בלשונית החדר')}
  buildSplash();save();renderSel()},true);
/* ---------- front layout editor (drawers / door splits) ---------- */
let fsSel=0,fsDrag=null;
const FSP={base:[['דלתות',it=>[[1,fsAuto(it)]]],['2 מגירות',()=>[[.5,'dr'],[.5,'dr']]],['3 מגירות',()=>[[.24,'dr'],[.38,'dr'],[.38,'dr']]],['4 מגירות',()=>[[.25,'dr'],[.25,'dr'],[.25,'dr'],[.25,'dr']]],['מגירה + דלתות',it=>[[.24,'dr'],[.76,fsAuto(it)]]]],
 wall:[['דלת אחת',()=>[[1,'d1']]],['2 דלתות',()=>[[1,'d2']]],['3 דלתות',()=>[[1,'d3']]],['עליון + תחתון',it=>[[.5,fsAuto(it)],[.5,fsAuto(it)]]],['קלפה + דלתות',it=>[[.32,'d1'],[.68,fsAuto(it)]]]]};
function fsSec(it){const H=fsH(it),fs=fsOf(it),up=it.t==='wall',i0=Math.min(fsSel,fs.length-1),sc_=Math.min(230/it.w,200/H),bw=Math.round(Math.max(60,it.w*sc_)),bh=Math.round(Math.max(80,H*sc_));
  const pc=v=>Math.max(0,Math.min(100,v)).toFixed(1)+'%',inner=(k,f)=>{const sh=f*H;if(k==='dr'){const sp=hSpec(it,it.w-1,sh-1,{drawer:true});return sp?`<i class="fsh" style="width:${pc(sp.len/(it.w-1)*100)};top:calc(${pc(sp.off/sh*100)} - 1.5px)"></i>`:'<i class="fsh gola"></i>'}
    const n=+k[1],pw=(it.w-.5*(n+1))/n,ph=sh-.5,sp=hSpec(it,pw,ph,{up});return `<div class="fsR">${Array.from({length:n},(_,i)=>{if(!sp)return `<b><em class="g${up?' up':''}"></em></b>`;const side=n===1?1:(i%2?-1:1);
      return sp.o==='h'?`<b><em style="left:50%;width:${pc(sp.len/pw*100)};transform:translateX(-50%);${up?'bottom':'top'}:calc(${pc(sp.off/ph*100)} - 1.5px);height:3px"></em></b>`:`<b><em style="${side>0?'right':'left'}:calc(${pc(sp.off/pw*100)} - 1.5px);width:3px;height:${pc(sp.len/ph*100)};${up?'bottom':'top'}:${pc(6/ph*100)}"></em></b>`}).join('')}</div>`};
  let bx='';fs.forEach(([f,k],i)=>{bx+=`<div class="fsS${i===i0?' on':''}${k==='dr'?' dr':''}" data-fsi="${i}" style="flex:${f} 1 0">${inner(k,f)}<span>${FSK[k]} · ${Math.round(f*H)}</span></div>`;if(i<fs.length-1)bx+=`<div class="fsD" data-fsd="${i}" title="גררו כדי להזיז את החיתוך"><i></i></div>`});
  const kinds=Object.keys(FSK).filter(k=>!(up&&k==='dr'));const cur=fs[i0][1];
  return sec('חלוקת חזית',fs.length>1?`${fs.length} חלקים`:FSK[fs[0][1]],
   `<div class="chips">${FSP[up?'wall':'base'].map(([n],j)=>`<button class="chip" data-fsp="${j}">${n}</button>`).join('')}</div>
   <div class="fsWrap"><div class="fsBox" style="width:${bw}px;height:${bh}px">${bx}</div><div class="fsInfo">רוחב <b>${Math.round(it.w)}</b> · גובה החזית <b>${Math.round(H)}</b> ס״מ<br>מידות כל דלת ומגירה מופיעות בחלק ״ידיות״<br>לחצו על חלק כדי לבחור אותו · גררו את הקו שבין החלקים כדי להזיז את החיתוך</div></div>
   <label>החלק שנבחר (${i0+1} מלמעלה · ${Math.round(fs[i0][0]*H)} ס״מ)</label>
   <div class="chips">${kinds.map(k=>`<button class="chip${k===cur?' on':''}" data-fsk="${k}">${FSK[k]}</button>`).join('')}</div>
   <div class="chips" style="margin-top:6px"><button class="chip" data-fsa="split">✂ חיתוך לשניים</button>${fs.length>1?'<button class="chip" data-fsa="del">✕ איחוד עם השכן</button>':''}${it.fs?'<button class="chip" data-fsa="reset">↺ ברירת מחדל</button>':''}</div>`)}
function cpalHTML(on,attr,inpId,cur,G=CPAL){const custom=!G.some(([,a])=>a.some(([c])=>c===(cur||'').toLowerCase()));
  return `<div class="cpal">${G.map(([g,a])=>`<div class="cpg"><span>${g}</span><div class="cpr">${a.map(([c,n])=>`<button class="cps${on(c)?' on':''}" ${attr} data-k="${c}" title="${n}" aria-label="${n}"><i style="background:${c}"></i><small>${n}</small></button>`).join('')}</div></div>`).join('')}
  <label class="cpc${custom?' on':''}"><i style="background:${esc(cur||'#ffffff')}"></i><span><b>צבע משלי</b><small>${custom?'<bdi>'+esc((cur||'').toUpperCase())+'</bdi> · ':''}בוחרים כל גוון שרוצים</small></span><input type="color" id="${inpId}" value="${esc(cur||'#ffffff')}"></label></div>`}
function hxSec(it){const P=frontSpec(it);if(!P.length)return '';const fr=frontHTML(it);if(it.hd==='none')return `<div class="hxs">${fr}</div>`;
  const d=P.find(p=>p.k==='d'),s0=(d||P[0]).s,c=(k,v,n,on)=>`<button class="chip${on?' on':''}" data-hx="${k}" data-v="${v}">${n}</button>`,hl=it.hl==null?'':String(it.hl);
  return `<div class="hxs">${d?`<label>כיוון הידית</label><div class="chips">${c('ho','','אוטומטי',!it.ho)}${c('ho','h','אופקית',it.ho==='h')}${c('ho','v','אנכית',it.ho==='v')}</div>`:''}
  <label>אורך הידית <small>(עכשיו ${cm1(s0.len)} ס״מ)</small></label><div class="chips">${c('hl','','אוטומטי',hl==='')}${[12,16,22,32,45].map(n=>c('hl',n,n,hl===String(n))).join('')}${c('hl','full','לכל הרוחב',hl==='full')}</div>
  <label for="hx_he">מרחק מרכז הידית מקצה הדלת (ס״מ)</label><div class="hxr"><input id="hx_he" type="number" inputmode="decimal" min="1.5" max="40" step="0.5" value="${it.he!=null&&it.he!==''?it.he:''}" placeholder="${cm1(s0.off)} (אוטומטי)">${it.he!=null&&it.he!==''?c('he','','אוטומטי',false):''}</div>
  <div class="hxt">מידות לייצור</div>${fr}</div>`}
const hxApply=(k,v)=>{const its=SI().filter(o=>HDT.includes(o.t));if(!its.length)return;snap();its.forEach(o=>{if(v===''||v==null)delete o[k];else o[k]=k==='he'?Math.max(1.5,Math.min(40,+v)):k==='hl'&&v!=='full'?+v:v;rebuildOne(o)});save();renderSel()};
$('sel').addEventListener('click',e=>{const b=e.target.closest('[data-hx]');if(!b)return;e.stopImmediatePropagation();hxApply(b.dataset.hx,b.dataset.v)},true);
$('sel').addEventListener('change',e=>{if(e.target.id==='hx_he')hxApply('he',e.target.value)});
function fsSet(it,fs){it.fs=fs.map(([f,k])=>[Math.round(f*1e4)/1e4,k]);rebuildOne(it);save()}
$('sel').addEventListener('click',e=>{const b=e.target.closest('[data-fsi],[data-fsk],[data-fsa],[data-fsp]');if(!b||fsDrag)return;const it=R().items.find(i=>i.id===sel);if(!it||!FSTY.includes(it.t))return;e.stopImmediatePropagation();
  const fs=fsOf(it),H=fsH(it),i=Math.min(fsSel,fs.length-1),mn=Math.min(.5,10/H);
  if(b.dataset.fsi!=null){fsSel=+b.dataset.fsi;return renderSel()}
  snap();
  if(b.dataset.fsp!=null){const P=FSP[it.t==='wall'?'wall':'base'][+b.dataset.fsp];fsSel=0;fsSet(it,P[1](it))}
  else if(b.dataset.fsk){fs[i][1]=b.dataset.fsk;fsSet(it,fs)}
  else{const a=b.dataset.fsa;
    if(a==='reset'){delete it.fs;fsSel=0;rebuildOne(it);save()}
    else if(a==='split'){if(fs[i][0]/2<mn){hist.pop();return toast('החלק קטן מדי לחיתוך נוסף (מינימום 10 ס״מ)')}const[f,k]=fs[i];fs.splice(i,1,[f/2,k],[f/2,k==='dr'?'dr':k]);fsSet(it,fs);toast('נוצר חיתוך – גררו את הקו כדי למקם אותו')}
    else if(a==='del'&&fs.length>1){const j=i<fs.length-1?i+1:i-1;fs[j][0]+=fs[i][0];fs.splice(i,1);fsSel=Math.min(i,j);fsSet(it,fs)}}
  renderSel();renderList()});
$('sel').addEventListener('pointerdown',e=>{const d=e.target.closest('[data-fsd]');if(!d)return;const it=R().items.find(i=>i.id===sel);if(!it)return;e.preventDefault();e.stopPropagation();
  const box_=d.parentElement,secs=[...box_.querySelectorAll('.fsS')],px=secs.reduce((a,x)=>a+x.getBoundingClientRect().height,0);
  snap();fsDrag={it,i:+d.dataset.fsd,y:e.clientY,fs:fsOf(it),px,secs,H:fsH(it),raf:0};try{d.setPointerCapture(e.pointerId)}catch(_){}d.classList.add('on')});
$('sel').addEventListener('pointermove',e=>{const D=fsDrag;if(!D)return;const{i,fs,H}=D,tot=fs[i][0]+fs[i+1][0],mn=Math.min(tot/2,10/H);
  let a=fs[i][0]+(e.clientY-D.y)/D.px;a=Math.round(Math.max(mn,Math.min(tot-mn,a))*H)/H;const nf=fs.map(x=>[...x]);nf[i][0]=a;nf[i+1][0]=tot-a;D.cur=nf;
  [i,i+1].forEach(j=>{D.secs[j].style.flexGrow=nf[j][0];D.secs[j].querySelector('span').textContent=`${FSK[nf[j][1]]} · ${Math.round(nf[j][0]*H)}`});
  if(!D.raf)D.raf=requestAnimationFrame(()=>{D.raf=0;if(fsDrag===D&&D.cur){D.it.fs=D.cur.map(x=>[...x]);rebuildOne(D.it)}})});
const fsUp=()=>{const D=fsDrag;if(!D)return;setTimeout(()=>{fsDrag=null},0);if(D.cur){fsSet(D.it,D.cur);fsSel=D.i}else hist.pop();renderSel()};
$('sel').addEventListener('pointerup',fsUp);$('sel').addEventListener('pointercancel',fsUp);
function renderSel(){try{_renderSel()}finally{if(!$('t-room').hidden)renderRS()}}
function _renderSel(){const box_=$('sel'),sc=box_.scrollTop,it=R().items.find(i=>i.id===sel),r=R();
  document.body.classList.toggle('hassel',true);if(!(it||msel.size||splSel||winSel))return renderRoomMini(box_);
  if(splSel)return renderSplash(box_);if(winSel)return renderWin(box_);if(topSel&&it)return renderTop(box_,it);
  if(msel.size>1)return renderMulti(box_,sc);
  if(!it){box_.innerHTML='<h2>פריט נבחר</h2><p class="empty">לחצו על רהיט בחדר כדי לשנות צבע, גימור, משטח, ידיות, תאורה ומידות.</p><p class="note">טיפ: Shift+לחיצה על כמה רהיטים (או Shift+גרירה על הרקע) כדי לבחור ולהזיז כמה יחד.</p>';return}
  const t=it.t,TN=TYPES[t]||'';let h=`<h2>${esc(it.name)}</h2>${it.img?`<img src="${esc(it.img)}" alt="">`:''}`;
  h+=`<div class="chips" style="margin:0 0 4px">${mch('lock',it.lock?'🔒 נעול':'🔓 נעילה','',!!it.lock)}${RSZ.includes(t)?mch('fill','↔ מילוי רווח'):''}${['table','island','desk'].includes(t)?mch('chairs',t==='island'?'✨ הוספת כיסאות בר':'✨ סידור כיסאות אוטומטי'):''}${it.grp?mch('grp','פירוק קבוצה'):''}${mch('dup','⧉ שכפול')}</div>`;
  if(LIGHTS.includes(t)){const on=lampOn(it);h+=sec('תאורה',on?'דולקת':'כבויה',`<div class="row" style="margin:0"><button class="chip${on?' on':''}" data-g="on" data-k="${on?'0':'1'}">${on?'כבה':'הדלק'}</button><label style="flex:1;margin:0">עוצמה<input type="range" id="e_lb" min="5" max="100" value="${Math.round(lb(it)*100)}" style="min-height:30px;padding:0"></label></div>
      <div class="chips" style="margin:8px 0 0">${Object.entries(LT).map(([k,v])=>chip('lt',k,v.n,(it.lt||'warm')===k,v.c)).join('')}</div>${t==='lamp'?`<div class="chips" style="margin:8px 0 0">${Object.entries(LS).map(([k,v])=>chip('ls',k,v.n,(it.ls||'cone')===k)).join('')}</div>`:''}`,`גוף תאורה ${t==='lamp'?LS[it.ls||'cone'].n:TN}`)}
  h+=sec(t==='hob'?'צבע הכיריים':CABS.includes(t)?'צבע חזיתות':'צבע',t==='hob'?colorName(it.color):'',(t==='hob'?cpalHTML(c=>it.color.toLowerCase()===c,'data-g="color"','e_color',it.color,HOBC):CABS.includes(t)?cpalHTML(c=>it.color.toLowerCase()===c,'data-g="color"','e_color',it.color):`<div class="swg">${PAL.map(c=>sw('color',c,colorName(c),`background:${c}`,it.color.toLowerCase()===c)).join('')}<label class="swb cc" title="צבע אחר" style="background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red)"><input type="color" id="e_color" value="${esc(it.color)}"></label></div>`));
  if(CABS.includes(t)&&t!=='panel'||t==='panel')h+=sec('גימור',FIN[it.fin||'matte'].n,`<div class="swg">${Object.entries(FIN).filter(([k])=>t==='wall'||t==='tall'||t==='shelf'||!['glass','smoked'].includes(k)).map(([k,v])=>sw('fin',k,v.n,finStyle(k,it.color),(it.fin||'matte')===k)).join('')}</div><div class="chips" style="margin-top:6px"><button class="chip up" data-up="fin">⬆ העלאת מרקם משלי</button></div>${CABS.includes(t)&&t!=='panel'?'<button class="lnk" data-act="allcab">החל צבע, גימור וידיות על כל הארונות בחדר</button>':''}`,`חזית ארון מטבח ${FIN[it.fin||'matte'].n}`);
  if(isGl(it)&&['wall','tall','shelf'].includes(t)){h+=sec('גוף הוויטרינה',VB[it.vb||'oak'],`<div class="chips">${Object.entries(VB).map(([k,v])=>chip('vb',k,v,(it.vb||'oak')===k,k==='color'?it.color:k==='oak'?'#d9b98f':k==='walnut'?'#77503a':k==='black'?'#1d1f22':'#f2f0ec')).join('')}</div>`);h+=sec('מסגרת הזכוכית',VF[it.vf||(it.fin==='smoked'?'black':'color')],`<div class="chips">${Object.entries(VF).map(([k,v])=>chip('vf',k,v,(it.vf||(it.fin==='smoked'?'black':'color'))===k,{black:'#18191b',gold:'#c8a046',bronze:'#8a6a48',steel:'#c9cdd2',white:'#f4f2ee',color:it.color}[k])).join('')}</div>`)}
  if(TOPT.includes(t)){const tbl=['table','coffee','desk'].includes(t),cur=it.topF||(tbl?'':r.topF);h+=sec(tbl?'פלטה':'משטח עבודה',cur?TOPS[cur].n:'עץ',`<div class="swg">${tbl?sw('topF','','עץ',`background-image:url(${topSwatch('oak')})`,!cur):''}${Object.keys(TOPS).map(k=>sw('topF',k,TOPS[k].n,topStyle(k),cur===k)).join('')}</div><div class="chips" style="margin-top:6px"><button class="chip up" data-up="top" data-sc="item">⬆ העלאת מרקם משלי</button></div>${tbl?'':`<p class="note">${it.topF?'משטח מיוחד לפריט הזה':'כמו בכל המטבח'}</p><button class="lnk" data-act="alltop">החל את המשטח הזה על כל המטבח</button>`}`,`משטח ${cur?TOPS[cur].n:'עץ'}`)}
  if(HDT.includes(t))h+=sec('ידיות',HD[it.hd||'bar'].n,`<div class="chips">${Object.entries(HD).map(([k,v])=>chip('hd',k,v.n,(it.hd||'bar')===k,v.c)).join('')}</div>${hxSec(it)}`,`ידיות למטבח ${HD[it.hd||'bar'].n}`);
  if(FSTY.includes(t))h+=fsSec(it);
  if(t==='sink')h+=sec('כיור וברז',SK[it.sk||'steel1'].n+' · '+FC[it.fc||'chrome'].n,`<div class="chips">${Object.entries(SK).map(([k,v])=>chip('sk',k,v.n,(it.sk||'steel1')===k)).join('')}</div>${true?`<label style="margin-top:6px">צבע / גימור הכיור${(it.sk||'steel1')==='integ'?' <small class="mute">(בחירה תהפוך את הכיור לכיור נפרד)</small>':''}</label><div class="chips">${Object.entries(SC).map(([k,v])=>chip('sc',k,v.n,(it.sc||((it.sk==='granite')?'granite':it.sk==='ceramic'?'white':'steel'))===k,v.c)).join('')}</div>`:''}<label style="margin-top:6px">סגנון ברז</label><div class="chips">${Object.entries(FST).map(([k,v])=>chip('fs',k,v,(it.fs||'arc')===k)).join('')}</div><label style="margin-top:6px">צבע ברז וסבון</label><div class="chips">${Object.entries(FC).map(([k,v])=>chip('fc',k,'ברז '+v.n,(it.fc||'chrome')===k,v.c)).join('')}</div>`,`כיור מטבח ${SK[it.sk||'steel1'].n}`);
  if(t==='island')h+=sec('אפשרויות אי','',`<div class="chips">${chip('wf',it.wf?0:1,'דופן מפל (Waterfall)',!!it.wf)}${chip('cook',it.cook?0:1,'כיריים אינדוקציה',!!it.cook)}</div>`);
  if(t==='wall')h+=sec('תאורת לד',it.led!==false?'דולקת':'כבויה',`<div class="chips">${chip('led',it.led!==false?0:1,it.led!==false?'כבה לד':'הדלק לד',it.led!==false)}</div>`);
  const gls=it.fin==='glass'||it.fin==='smoked';
  if(['wall','tall'].includes(t)&&gls)h+=sec('תאורה פנימית בוויטרינה',it.inl!==false?'דולקת':'כבויה',`<div class="chips">${chip('inl',it.inl!==false?0:1,it.inl!==false?'💡 דולקת':'כבויה',it.inl!==false)}</div><p class="note">נראית הכי יפה במצב לילה</p>`);
  if(t==='island')h+=sec('תאורה צפה מתחת לאי',it.kick?'דולקת':'',`<div class="chips">${chip('kick',it.kick?0:1,it.kick?'✨ דולקת':'הדלקה',!!it.kick)}</div>`);
  if(t==='sink')h+=sec('תוספות לכיור',[it.soap!==0?'סבון כלים':'',it.wt?{filter:'ברז מים מסוננים',boil:'בר מים רותחים'}[it.wt]:''].filter(Boolean).join(' · '),`<div class="chips">${chip('soap',it.soap===0?1:0,'מתקן סבון כלים מובנה',it.soap!==0)}</div><label style="margin-top:6px">מערכת מים תת־כיורית</label><div class="chips">${chip('wt','','ללא',!it.wt)}${chip('wt','filter','מסנן + ברז מים',it.wt==='filter')}${chip('wt','boil','בר מים רותחים וקרים',it.wt==='boil')}</div><p class="note">יחידת הסינון/הרתחה מותקנת בתוך הארון שמתחת לכיור; על השיש רואים רק את הברז הנוסף</p>`,it.wt==='boil'?'ברז מים רותחים תת כיורי':it.wt?'מערכת סינון מים תת כיורית':'');
  if(t==='dish')h+=sec('סוג מדיח',it.di?'אינטגרלי':'גלוי',`<div class="chips">${chip('di',0,'חזית נירוסטה',!it.di)}${chip('di',1,'אינטגרלי (חזית ארון)',!!it.di)}</div>`);
  if(t==='bin')h+=sec('סוג פח',{round:'עגול',square:'מרובע',dual:'מחזור כפול'}[it.bv||'round'],`<div class="chips">${chip('bv','round','עגול דוושה',(it.bv||'round')==='round')}${chip('bv','square','מרובע מגע',it.bv==='square')}${chip('bv','dual','מחזור כפול',it.bv==='dual')}</div>`,'פח אשפה מעוצב למטבח');
  if(t==='acc')h+=sec('אביזר',ACCV[it.av||'bowl'],`<div class="chips">${Object.entries(ACCV).map(([k,v])=>chip('av',k,v,(it.av||'bowl')===k)).join('')}</div><p class="note">גררו אל השיש או האי – האביזר יושב על המשטח לבד</p>`);
  if(t==='stool')h+=sec('דגם כיסא בר',{shell:'קונכייה',wood:'עץ ללא גב',swivel:'מסתובב',back:'מרופד עם גב',metal:'תעשייתי'}[it.sv||'shell'],`<div class="chips">${[['shell','קונכייה מרופדת'],['wood','עץ ללא גב'],['swivel','מסתובב'],['back','מרופד עם גב'],['metal','תעשייתי']].map(([k,v])=>chip('sv',k,v,(it.sv||'shell')===k)).join('')}</div><button class="lnk" data-rc="space">↔ רווח שווה בין כל הכיסאות ומקצוות השיש</button>`,'כיסא בר');
  if(['acc','hood','bin','fridge'].includes(t)&&it.fv!=='int')h+=sec('גימור / חומר',MF[it.mf||'paint'].n,`<div class="chips">${Object.entries(MF).map(([k,v])=>chip('mf',k,v.n,(it.mf||'paint')===k,v.c||it.color)).join('')}</div><p class="note">צבע: בחרו מהפלטה למעלה (במצב "צבע")</p>`);
  if(t==='hood')h+=sec('סוג קולט',{chimney:'ארובה',island:'אי',glass:'זכוכית'}[it.hv||'chimney'],`<div class="chips">${chip('hv','chimney','ארובה',(it.hv||'chimney')==='chimney')}${chip('hv','island','אי (מהתקרה)',it.hv==='island')}${chip('hv','glass','זכוכית משופעת',it.hv==='glass')}</div>`);
  if(t==='oven'||t==='hob'||t==='island'&&it.cook)h+=sec('כיריים',CK[it.ck||'ind'],`<div class="chips">${Object.entries(CK).map(([k,v])=>chip('ck',k,v,(it.ck||'ind')===k)).join('')}</div>`,`כיריים ${CK[it.ck||'ind']}`);
  if(t==='oven')h+=sec('חזית תנור',OV[it.ov||'glass'],`<div class="chips">${Object.entries(OV).map(([k,v])=>chip('ov',k,v,(it.ov||'glass')===k)).join('')}</div>`,`תנור בנוי ${OV[it.ov||'glass']}`);
  if(t==='fridge')h+=sec('סוג מקרר',FV[it.fv||'bottom'],`<div class="chips">${Object.entries(FV).map(([k,v])=>chip('fv',k,v,(it.fv||'bottom')===k)).join('')}</div>`,`מקרר ${FV[it.fv||'bottom']}`);
  if(t==='panel'){const pv=it.pv||'fluted';h+=sec('סוג חיפוי קיר',PV[pv],`<div class="chips">${Object.entries(PV).map(([k,v])=>chip('pv',k,v,pv===k)).join('')}</div>${pv==='marble'?`<div class="swg" style="margin-top:6px">${Object.keys(TOPS).map(k=>sw('topF',k,TOPS[k].n,topStyle(k),(it.topF||'calacatta')===k)).join('')}</div>`:''}`,`חיפוי קיר ${PV[pv]}`)}
  if(it.img)h+=sec('מודל תלת־ממד מהתמונה',it.imf?'פעיל':'',`<div class="chips">${it.imf?chip('imf',0,'חזרה למודל רגיל',true):`<button class="chip" data-m="m3d">✨ חזית מהתמונה</button>`}</div><p class="note">חזית המוצר נלקחת מהתמונה (הרקע מוסר) והצבע מזוהה אוטומטית</p>`);
  const opts=Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${k===t?'selected':''}>${v}</option>`).join('');
  h+=`<details class="sec" ${it.url||it.price?'':''}><summary>מידות, מחיר וקישור</summary><div class="stack" style="margin-top:8px">
   <div class="grid2"><div><label for="e_name">שם</label><input id="e_name" value="${esc(it.name)}"></div><div><label for="e_t">דגם תלת־ממד</label><select id="e_t">${opts}</select></div></div>
   <div class="grid3"><div><label for="e_w">רוחב</label><input id="e_w" type="number" min="1" value="${it.w}"></div><div><label for="e_d">עומק</label><input id="e_d" type="number" min="1" value="${it.d}"></div><div><label for="e_h">גובה</label><input id="e_h" type="number" min="1" value="${it.h}"></div></div>
   <div class="grid2"><div><label for="e_elev">גובה מהרצפה</label><input id="e_elev" type="number" min="0" value="${it.elev}"></div><div><label for="e_price">מחיר ₪</label><input id="e_price" type="number" min="0" value="${+it.price||0}"></div></div>
   <div class="grid2"><div><label for="e_store">חנות</label><input id="e_store" value="${esc(it.store)}"></div><div><label for="e_url">קישור</label><input id="e_url" type="url" dir="ltr" value="${esc(it.url)}"></div></div>
   <div class="row" style="margin:0">${/^https:\/\//.test(it.url)?`<a class="btn out" href="${esc(it.url)}" target="_blank" rel="noopener">לעמוד המוצר</a>`:''}<a class="btn out" href="https://www.google.com/search?tbm=shop&q=${encodeURIComponent(it.name)}" target="_blank" rel="noopener">חיפוש המוצר בגוגל</a><label class="btn out" for="e_img" style="cursor:pointer">${it.img?'החלפת תמונה':'הוספת תמונה'}</label><input id="e_img" type="file" accept="image/*" hidden></div></div></details>`;
  box_.innerHTML=h;box_.scrollTop=sc;
  ['name','store','url'].forEach(k=>$('e_'+k).onchange=ev=>{snap();it[k]=ev.target.value.trim();renderList();save();renderSel()});
  $('e_color').oninput=ev=>{if(liveSnap!==it.id){snap();liveSnap=it.id}it.color=ev.target.value;rebuildOne(it)};$('e_color').onchange=ev=>{if(liveSnap!==it.id)snap();liveSnap=null;it.color=ev.target.value;rebuildOne(it);renderList();save();renderSel()};
  $('e_t').onchange=ev=>{snap();it.t=ev.target.value;rebuildOne(it);save();renderSel()};
  if($('e_lb')){$('e_lb').oninput=ev=>{if(liveSnap!==it.id){snap();liveSnap=it.id}it.lb=+ev.target.value;rebuildOne(it)};$('e_lb').onchange=()=>{liveSnap=null;save()}}
  ['price','w','d','h','elev'].forEach(k=>$('e_'+k).onchange=ev=>{snap();let v=Math.max(0,+ev.target.value||0);if('wdh'.includes(k))v=Math.max(1,Math.min(1000,v));it[k]=v;clamp(it);rebuildOne(it);renderList();save()});
  $('e_img').onchange=ev=>readImg(ev.target.files[0]).then(u=>{snap();it.img=u;rebuildOne(it);renderSel();renderList();save()})}
$('sel').addEventListener('click',e=>{const b0=e.target.closest('[data-m]');if(b0&&b0.dataset.m==='chairs'){const it=R().items.find(i=>i.id===sel);it&&autoChairs(it);return}
  const b=e.target.closest('[data-g],[data-act]');if(!b||b.tagName==='LABEL')return;const it=R().items.find(i=>i.id===sel);if(!it)return;snap();
  if(b.dataset.act==='allcab'){R().items.forEach(o=>{if(o!==it&&CABS.includes(o.t)&&o.t!=='panel'){o.color=it.color;o.hd=it.hd;if(!(['glass','smoked'].includes(o.fin)))o.fin=['glass','smoked'].includes(it.fin)?o.fin:it.fin}});buildItems();toast('הוחל על כל הארונות')}
  else if(b.dataset.act==='alltop'){R().topF=it.topF||R().topF;R().items.forEach(o=>{if(TOPT.includes(o.t)&&!['table','coffee','desk'].includes(o.t))delete o.topF});buildItems();renderRoomForm();toast('המשטח הוחל על כל המטבח')}
  else{const g=b.dataset.g,k=b.dataset.k;if(['on','wf','cook','led','inl','kick','imf','soap','di'].includes(g))it[g]=k==='1'?(['on','led','inl'].includes(g)?true:1):(['on','led','inl'].includes(g)?false:0);else if(g==='topF'&&!k)delete it.topF;else{it[g]=k;if(g==='color'&&MF[it.mf]?.m)it.mf='paint';if(g==='color'&&isGl(it)&&!it.vb)it.vb='color';if(g==='sc'&&it.t==='sink'&&(it.sk||'steel1')==='integ')it.sk=['granite','beige','grey','concrete'].includes(k)?'granite':k==='white'?'ceramic':'steel1'}
    if(g==='topF'&&!['table','coffee','desk','panel'].includes(it.t)&&k===R().topF)delete it.topF;rebuildOne(it)}
  renderSel();renderList();save()});

/* list */
function renderList(){emptyHint();_renderList()}
function _renderList(){const its=R().items;let t=0;
  $('list').innerHTML=its.length?its.map(it=>{t+=+it.price||0;return `<div class="li${msel.has(it.id)?' on':''}" data-id="${it.id}" tabindex="0"><span class="sw" style="background-color:${esc(it.color)};${it.img?`background-image:url('${esc(it.img)}')`:''}"></span><span><b>${it.lock?'🔒 ':''}${esc(it.name)}</b><small>${esc(it.store||'ללא חנות')} · <bdi dir="ltr">${it.w}×${it.d}×${it.h}</bdi></small></span><span class="price">${it.price?nis(it.price):'—'}</span></div>`}).join(''):'<p class="empty">החדר ריק. הוסיפו רהיט מהקטלוג או ייבאו מוצר מקישור.</p>';
  $('tot').textContent=nis(t);$('totMini').textContent=`${its.length} פריטים · ${nis(t)}`;const all=S.rooms.reduce((s,r)=>s+r.items.reduce((a,i)=>a+(+i.price||0),0),0);$('allT').textContent=S.rooms.length>1?`כל הבית ${nis(all)}`:''}
$('list').onclick=e=>{const l=e.target.closest('.li');if(!l)return;if(e.shiftKey||e.ctrlKey||e.metaKey){select(l.dataset.id,true);return}select(l.dataset.id);focusItem(R().items.find(i=>i.id===sel))};
$('listH').onclick=e=>{if(e.target.closest('#copy'))return;const l=$('listBox');l.classList.toggle('min');UI.list=!l.classList.contains('min');saveUI()};if(UI.list)$('listBox').classList.remove('min');
$('copy').onclick=async()=>{const its=R().items;const txt=`${R().name}:\n`+its.map(i=>`• ${i.name}${i.store?' ('+i.store+')':''} – ${i.price?nis(i.price):'ללא מחיר'}${i.url?' '+i.url:''}`).join('\n')+`\nסה״כ: ${nis(its.reduce((s,i)=>s+(+i.price||0),0))}`;
  try{await navigator.clipboard.writeText(txt);toast('הרשימה הועתקה')}catch(e){toast('הדפדפן חסם את ההעתקה')}};

/* ---------- images ---------- */
function readImg(f){return new Promise((res,rej)=>{if(!f)return rej();const rd=new FileReader();rd.onload=()=>shrink(rd.result).then(res,rej);rd.onerror=rej;rd.readAsDataURL(f)})}
function shrink(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const s=Math.min(1,520/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.84))};im.onerror=rej;im.src=src})}

/* ---------- import ---------- */
let DESK=null,SAMPLE=null;
const STORES={'ikea':'איקאה','homecenter':'הום סנטר','ace.co.il':'ACE','ksp':'KSP','ivory':'Ivory','payngo':'מחסני חשמל','machsanei':'מחסני חשמל','shufersal':'שופרסל','zap':'זאפ','amazon':'Amazon','aliexpress':'AliExpress','tambour':'טמבור','fox-home':'פוקס הום','foxhome':'פוקס הום','golfco':'גולף','hamashbir':'המשביר','electra':'אלקטרה','bug.co.il':'באג','lastprice':'לאסט פרייס','istore':'iStore','beitili':'ביתילי','retailer':'','castro':'קסטרו','tiv-taam':'','zara':'Zara Home','hm.com':'H&M Home','wayfair':'Wayfair','westelm':'West Elm'};
const storeOf=u=>{try{const h=new URL(u).hostname.replace(/^www\./,'');for(const k in STORES)if(h.includes(k)&&STORES[k])return STORES[k];return h}catch(e){return ''}};
const st=(html,cls='')=>{const s=$('istat');s.hidden=!html;s.className='status '+cls;s.innerHTML=html};
function setS(){const q=encodeURIComponent($('q').value.trim()||'ריהוט למטבח');$('sG').href='https://www.google.com/search?tbm=shop&q='+q;$('sZ').href='https://www.zap.co.il/search.aspx?keyword='+q;$('sI').href='https://www.google.com/search?q=site%3Aikea.co.il+'+q}
$('q').oninput=setS;setS();

function findDims(text){const t=text.replace(/\s+/g,' ');let w,d,h,unit=1;
  const lab=(re)=>{const m=t.match(re);return m?parseFloat(m[1].replace(',','.')):undefined};
  const cmmm=s=>/מ["״']?מ|mm/i.test(s)?.1:1;
  w=lab(/(?:רוחב|width|Width|ширина)[^0-9]{0,25}(\d+(?:[.,]\d+)?)/);d=lab(/(?:עומק|depth|Depth)[^0-9]{0,25}(\d+(?:[.,]\d+)?)/);h=lab(/(?:גובה|height|Height)[^0-9]{0,25}(\d+(?:[.,]\d+)?)/);
  const m=t.match(/(\d+(?:[.,]\d+)?)\s*[x×X*]\s*(\d+(?:[.,]\d+)?)(?:\s*[x×X*]\s*(\d+(?:[.,]\d+)?))?\s*(ס["״']?מ|מ["״']?מ|cm|mm)?/);
  if(m&&(!w||!d||!h)){unit=cmmm(m[4]||'');const a=[m[1],m[2],m[3]].filter(Boolean).map(v=>parseFloat(v.replace(',','.'))*unit);if(a.length===3){w=w||a[0];d=d||a[1];h=h||a[2]}else if(a.length===2){w=w||a[0];d=d||a[1]}}
  const fix=v=>v==null||isNaN(v)?undefined:(v>400?Math.round(v/10):Math.round(v));return{w:fix(w),d:fix(d),h:fix(h)}}
function findProductLD(j){if(!j)return null;if(Array.isArray(j)){for(const x of j){const p=findProductLD(x);if(p)return p}return null}if(typeof j!=='object')return null;
  const ty=[].concat(j['@type']||[]).join(',');if(/Product/i.test(ty))return j;if(j['@graph'])return findProductLD(j['@graph']);if(j.mainEntity)return findProductLD(j.mainEntity);return null}
function parseHTML(html,url){const doc=new DOMParser().parseFromString(html,'text/html'),r={url},meta=n=>doc.querySelector(`meta[property="${n}"],meta[name="${n}"],meta[itemprop="${n}"]`)?.getAttribute('content');
  for(const s of doc.querySelectorAll('script[type="application/ld+json"]')){let j;try{j=JSON.parse(s.textContent)}catch(e){continue}const p=findProductLD(j);if(!p)continue;
    r.name=r.name||p.name;let im=p.image;if(Array.isArray(im))im=im[0];if(im&&typeof im==='object')im=im.url||im.contentUrl;r.image=r.image||im;
    let of=p.offers;if(Array.isArray(of))of=of[0];if(of){r.price=r.price||+(of.price??of.lowPrice??(of.priceSpecification||{}).price)||undefined;r.cur=of.priceCurrency}
    const q=v=>v&&(typeof v==='object'?+v.value*(/MMT/i.test(v.unitCode||'')?.1:1):parseFloat(v));r.w=r.w||q(p.width);r.d=r.d||q(p.depth);r.h=r.h||q(p.height);
    if(p.brand)r.brand=typeof p.brand==='object'?p.brand.name:p.brand;if(p.color)r.colorName=p.color}
  r.name=r.name||meta('og:title')||doc.title;r.image=r.image||meta('og:image')||meta('twitter:image');r.price=r.price||+(meta('product:price:amount')||meta('og:price:amount')||meta('price')||doc.querySelector('[itemprop=price]')?.getAttribute('content'))||undefined;
  doc.querySelectorAll('script,style,noscript,svg').forEach(e=>e.remove());const text=(doc.body?.textContent||'').replace(/\s+/g,' ').trim();
  const dd=findDims(text);r.w=Math.round(r.w||dd.w||0)||undefined;r.d=Math.round(r.d||dd.d||0)||undefined;r.h=Math.round(r.h||dd.h||0)||undefined;
  if(r.image)try{r.image=new URL(r.image,url).href}catch(e){}r.store=meta('og:site_name')&&!/^www\./.test(meta('og:site_name'))?meta('og:site_name'):storeOf(url);r.name=(r.name||'').replace(/\s*[|–-]\s*[^|–-]{2,30}$/,'').trim();
  const idx=text.search(/מידות|רוחב|width|dimensions/i);r.text=(r.name+' | '+text.slice(0,2500)+(idx>2500?' … '+text.slice(idx-200,idx+1800):'')).slice(0,6000);return r}

const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const ACCV={coffee:'מכונת אספרסו',capsule:'מכונת קפסולות',kettle:'קומקום',toaster:'טוסטר',mw:'מיקרוגל',mixer:'מיקסר',blender:'בלנדר',airfryer:'סיר טיגון באוויר',bowl:'קערת פירות',boards:'קרשי חיתוך',vase:'אגרטל'};
const ACCD={capsule:{w:15,d:38,h:28,c:'#1d1e20'},toaster:{w:30,d:18,h:19,c:'#efe9df'},mw:{w:48,d:36,h:28,c:'#d5d8dc'},mixer:{w:24,d:36,h:36,c:'#b8453a'},blender:{w:18,d:20,h:42,c:'#1d1e20'},airfryer:{w:28,d:36,h:32,c:'#1d1e20'}};
const BOT=/captcha|incapsula|_Incapsula_|cf-chl|challenge-platform|Access Denied|Request unsuccessful|Pardon Our Interruption|are you a robot/i;
function prodId(u){try{const m=new URL(u).pathname.match(/(\d{4,})/);return m?m[1]:''}catch(e){return''}}
function guide(url,why){const store=storeOf(url),id=prodId(url);$('rev').innerHTML='';
  const s=$('istat');s.hidden=false;s.className='status guide';
  s.innerHTML=`<b>${why?why+'. ':''}עוד 10 שניות וזה מוכן:</b>
  <ol><li><a class="btn out sm" href="${esc(url)}" target="_blank" rel="noopener">פתחו את עמוד המוצר ↗</a></li>
  <li>בעמוד: <kbd>Ctrl</kbd>+<kbd>A</kbd> ואז <kbd>Ctrl</kbd>+<kbd>C</kbd> <small>(או צלמו מסך: <kbd>Win</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd>)</small></li>
  <li>חזרו לכאן ולחצו <kbd>Ctrl</kbd>+<kbd>V</kbd> במסגרת המהבהבת למטה</li></ol>
  <small>${SAMPLE?'Claude ימלא שם, מחיר, מידות וסוג, ויבנה מודל תלת־ממד מהתמונה.':'המערכת תזהה מהטקסט שם, מחיר ומידות – ותוכלו לתקן לפני ההוספה.'} ${store?'החנות ('+esc(store)+(id?', מק״ט '+id:'')+') והקישור יישמרו.':''}</small>
  ${DESK?'':'<small class="mute">למה? דף אינטרנט לא יכול לקרוא אתרים של חנות אחרת. באפליקציה למחשב זה קורה אוטומטית.</small>'}`;
  const pz=$('ipaste');pz.classList.add('pulse');pz.focus({preventScroll:true});pz.scrollIntoView({block:'nearest',behavior:'smooth'});setTimeout(()=>pz.classList.remove('pulse'),12000)}
function curl(args){return new Promise((res,rej)=>{let out='',err='';const p=DESK.childProcess.spawn('curl',args);p.stdout.on('data',c=>out+=c);p.stderr.on('data',c=>err+=c);p.on('error',rej);p.on('close',code=>code===0?res(out):rej(new Error(err.trim()||('curl יצא עם קוד '+code))))})}
async function fetchImage(u){const plat=await DESK.os.platform(),tmp=await DESK.os.tmpdir(),f=tmp+(plat==='win32'?'\\':'/')+'hd-img-'+uid();
  await curl(['-sL','--max-time','25','-A',UA,'-o',f,u]);const b64=await DESK.fs.readFile(f,'base64');DESK.fs.rm(f).catch(()=>{});
  const mime=b64.startsWith('/9j/')?'image/jpeg':b64.startsWith('iVBOR')?'image/png':b64.startsWith('UklGR')?'image/webp':b64.startsWith('R0lG')?'image/gif':'image/avif';return shrink(`data:${mime};base64,${b64}`)}
async function askClaude(input,images){if(!SAMPLE)return null;
  const prompt=`You extract furniture/appliance product data for a home-design app (Israel). Return ONLY a JSON object:
{"name":string (product name, keep original language),"store":string|null,"price":number|null (in ILS, number only),"w":number|null,"d":number|null,"h":number|null (width, depth, height in centimetres; convert mm),"type":one of ${JSON.stringify(Object.keys(TYPES))},"color":"#rrggbb" main visible colour,"elev":number (cm above floor; 145 for wall cabinets, else 0),"photo":[x0,y0,x1,y1]|null (ONLY for a screenshot: bounding box of the main product photo as fractions 0-1 of the image width/height),"variant":string|null (small countertop appliance -> type "acc" with variant one of coffee,capsule,kettle,toaster,mw,mixer,blender,airfryer; NOTE type "coffee" means a living-room coffee TABLE, never a coffee machine; fridge: one of bottom,french,side,single,retro,wine; oven/cooktop: one of ind,flex,down,gas; else null)}
Use null for anything not stated in the source. Never invent a price or dimensions.
${input}`;
  try{const opts=images?{images}:{};const v=SAMPLE.json?await SAMPLE.json(prompt,opts):JSON.parse((await SAMPLE(prompt,opts)).text.match(/\{[\s\S]*\}/)[0]);return v&&typeof v==='object'?v:null}
  catch(e){if(e&&e.code==='not_granted')toast('Claude לא אושר לדף הזה');else if(e&&e.code==='rate_limited')toast('יותר מדי בקשות, נסו שוב בעוד רגע');return null}}

$('ifetch').onclick=async()=>{const url=$('iu').value.trim();if(!/^https?:\/\//.test(url)){st('הדביקו קישור מלא שמתחיל ב־https://','err');return}
  const btn=$('ifetch');btn.disabled=true;
  try{
    if(DESK?.childProcess){
      const perm=await DESK.permissions.state('full-access').catch(()=>'unavailable');if(perm==='prompt')await DESK.permissions.request(['full-access']).catch(()=>{});
      st('<span class="spin"></span> מוריד את עמוד המוצר…');let html;
      try{html=await curl(['-sL','--compressed','--max-time','25','-A',UA,'-H','Accept-Language: he-IL,he;q=0.9,en;q=0.8',url])}catch(e){html=await curl(['-sL','--max-time','25','-A',UA,url])}
      if(!html||html.length<300||BOT.test(html.slice(0,20000))&&!/application\/ld\+json|og:title/.test(html)){guide(url,'האתר חסם קריאה אוטומטית');return}
      st('<span class="spin"></span> קורא שם, מחיר ומידות…');const p=parseHTML(html,url);
      if(SAMPLE&&(!p.w||!p.d||!p.h||!p.price||!p.name)){st('<span class="spin"></span> Claude משלים את הפרטים החסרים…');const a=await askClaude(`Source URL: ${url}\nAlready found: ${JSON.stringify({name:p.name,price:p.price,w:p.w,d:p.d,h:p.h})}\nPage text:\n${p.text}`);if(a)for(const k of['name','price','w','d','h','type','color','elev'])if(p[k]==null||p[k]===''||k==='type'||k==='color')p[k]=a[k]??p[k]}
      if(p.image){st('<span class="spin"></span> מוריד את תמונת המוצר…');try{p.img=await fetchImage(p.image)}catch(e){}}
      review(p);st('הפרטים נמשכו מהעמוד. בדקו אותם ולחצו "הוסף לחדר".','ok')}
    else guide(url)
  }catch(e){guide(url,'לא הצלחתי לקרוא את העמוד ('+esc(e.message||e).slice(0,80)+')')}
  btn.disabled=false};

async function fromPaste(text,blob){if(!SAMPLE){if(text){const d=findDims(text),pm=text.match(/(?:₪|ש["״]ח|NIS)[ \t]*(\d[\d,]*(?:\.\d+)?)/)||text.match(/(?:^|[^\w.])(\d[\d,]*(?:\.\d+)?)[ \t]*(?:₪|ש["״]ח)/);review({...d,price:pm?+pm[1].replace(/,/g,''):undefined,name:text.split('\n').find(l=>l.trim().length>3)?.trim().slice(0,80),url:$('iu').value.trim(),store:storeOf($('iu').value.trim())});st('מילאתי לפי הטקסט. בדקו את הפרטים.','ok')}else st('קריאת צילומי מסך זמינה רק כש־Claude מחובר לדף.','err');return}
  st('<span class="spin"></span> Claude קורא את '+(blob?'צילום המסך':'הטקסט')+'…');
  let images=null;if(blob){const lim=SAMPLE.limits?await SAMPLE.limits().catch(()=>({})):{};if(!lim.images){st('קריאת תמונות לא זמינה כאן. הדביקו את הטקסט של העמוד במקום.','err');return}images=[blob]}
  const u=$('iu').value.trim();const a=await askClaude((u?`Source URL: ${u}\n`:'')+(text?`Page text:\n${text.slice(0,8000)}`:'The attached image is a screenshot of the product page.'),images);
  if(!a){st('לא הצלחתי לחלץ פרטים. נסו שוב או מלאו ידנית.','err');return}
  const p={...a,url:u,store:a.store||storeOf(u)};if(!p.name&&u)p.name='מוצר מ'+(p.store||'החנות')+(prodId(u)?' #'+prodId(u):'');if(blob)try{const du=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blob)});p.img=await shrink(await cropFrac(du,a.photo))}catch(e){}
  review(p);st('Claude מילא את הפרטים. בדקו ולחצו "הוסף לחדר".','ok')}
function onPaste(e){e.preventDefault();$('ipaste').classList.remove('pulse');const items=[...(e.clipboardData?.items||[])],im=items.find(i=>i.type.startsWith('image/'));
  if(im)fromPaste('',im.getAsFile());else{const t=e.clipboardData.getData('text');if(t.trim())/^https?:\/\/\S+$/.test(t.trim())?($('iu').value=t.trim(),$('ifetch').click()):fromPaste(t)}}
$('ipaste').addEventListener('paste',onPaste);
document.addEventListener('paste',e=>{if(e.target.closest?.('#ipaste,input,textarea,select,[contenteditable]'))return;if($('t-imp').hidden||!$('ipaste').classList.contains('pulse')&&!e.target.closest?.('#t-imp'))return;onPaste(e)});
$('ipaste').addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))e.preventDefault()});
$('ishot').onchange=e=>{const f=e.target.files[0];if(f)fromPaste('',f);e.target.value=''};
$('iman').onclick=()=>review({url:$('iu').value.trim(),store:storeOf($('iu').value.trim())});

let pend=null;
function review(p){const gtxt=(p.name||'')+' '+(p.url?decodeURIComponent(p.url).replace(/[\/_\-.]+/g,' '):'');let t=p.type&&TYPES[p.type]?p.type:guess(gtxt);const gv=guessV(gtxt);if(gv&&['coffee','box','oven','base','table'].includes(t))t='acc';const av=t==='acc'?(ACCV[p.variant]?p.variant:gv||'coffee'):null;const cat=CAT.find(c=>c.t===t&&(!av||c.p?.av===av))||CAT.find(c=>c.t===t)||(av?ACCD[av]:null);
  pend={id:uid(),t,name:(p.name||'').slice(0,90)||'מוצר חדש',store:p.store||'',price:Math.round(+p.price||0),url:/^https?:\/\//.test(p.url||'')?p.url:'',
    w:Math.round(+p.w||cat?.w||60),d:Math.round(+p.d||cat?.d||60),h:Math.round(+p.h||cat?.h||85),elev:+p.elev||(t==='wall'?145:t==='lamp'?175:0),color:/^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:(cat?.c||'#d9d4cc'),img:p.img||'',rot:0,dr:0,...(t==='fridge'&&FV[p.variant]?{fv:p.variant}:{}),...(t==='oven'&&CK[p.variant]?{ck:p.variant}:{}),...(av?{av}:{}),...(t==='hob'&&CK[p.variant]?{ck:p.variant}:{})};pend._c=!!p.color;
  const miss=['w','d','h'].filter(k=>!p[k]);const opts=Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${k===t?'selected':''}>${v}</option>`).join('');
  $('rev').innerHTML=`<div class="rev stack">${pend.img?`<img src="${esc(pend.img)}" alt="">`:''}
   <div><label for="v_name">שם המוצר</label><input id="v_name" value="${esc(pend.name)}"></div>
   <div class="grid2"><div><label for="v_store">חנות</label><input id="v_store" value="${esc(pend.store)}"></div><div><label for="v_price">מחיר ₪</label><input id="v_price" type="number" min="0" value="${pend.price||''}"></div></div>
   <div class="grid3"><div><label for="v_w">רוחב</label><input id="v_w" type="number" min="1" value="${pend.w}"></div><div><label for="v_d">עומק</label><input id="v_d" type="number" min="1" value="${pend.d}"></div><div><label for="v_h">גובה</label><input id="v_h" type="number" min="1" value="${pend.h}"></div></div>
   ${miss.length?`<p class="note">לא נמצאו ${miss.map(k=>({w:'רוחב',d:'עומק',h:'גובה'})[k]).join(', ')} בעמוד — הכנסתי מידה סטנדרטית. כדאי לבדוק.</p>`:''}
   <div class="grid2"><div><label for="v_t">דגם תלת־ממד</label><select id="v_t">${opts}</select></div><div><label for="v_color">צבע</label><input id="v_color" type="color" value="${esc(pend.color)}"></div></div>
   <div class="grid2"><div><label for="v_elev">גובה מהרצפה</label><input id="v_elev" type="number" min="0" value="${pend.elev}"></div><div><label for="v_img">תמונה</label><input id="v_img" type="file" accept="image/*"></div></div>
   <label class="tg"><input type="checkbox" id="v_3d" ${pend.img?'checked':''}> יצירת מודל תלת־ממד מתמונת המוצר</label>
   <button class="pri" id="v_add">הוסף לחדר</button></div>`;
  let imgP=null;$('v_img').onchange=e=>{const pp=pend;imgP=readImg(e.target.files[0]).then(u=>{pp.img=u;$('v_3d').checked=true}).catch(()=>{})};
  $('v_add').onclick=async()=>{if(!pend)return;if(imgP){$('v_add').disabled=true;await imgP;$('v_add').disabled=false}if(!pend)return;const g=k=>$('v_'+k).value;Object.assign(pend,{name:g('name').trim()||'מוצר',store:g('store').trim(),price:+g('price')||0,w:Math.max(1,+g('w')),d:Math.max(1,+g('d')),h:Math.max(1,+g('h')),t:g('t'),color:g('color'),elev:Math.max(0,+g('elev')||0),x:null,y:null});
    const it3=pend,m3=$('v_3d').checked&&pend.img;addItem(pend);pend=null;$('rev').innerHTML='';st('');$('iu').value='';toast('המוצר נוסף לחדר');if(m3)make3D(it3,it3._c)};
  $('rev').scrollIntoView({behavior:'smooth',block:'nearest'})}

function renderDesk(){const el=$('dsk');
  if(DESK?.childProcess){el.innerHTML='<div class="status ok">אפליקציית מחשב: משיכה אוטומטית מכל קישור פעילה</div>';return}
  if(DESK?.install){DESK.install.state().then(s=>{if(s==='available'||s==='installed'&&DESK.install.open){el.innerHTML=`<div class="status" style="flex-direction:column;align-items:stretch"><span>כדי למשוך שם, מחיר, תמונה ומידות ישירות מכל קישור, התקינו את מרחב כאפליקציה במחשב.</span><button class="pri" id="inst">${s==='installed'?'פתיחת האפליקציה':'התקנה כאפליקציה במחשב'}</button></div>`;
    $('inst').onclick=()=>DESK.install[s==='installed'?'open':'request']().then(r=>{if(r==='installed')toast('מתקין… פתחו את מרחב סטודיו מהאפליקציות שלכם')}).catch(()=>{})}
    else el.innerHTML='<p class="note">משיכה ישירה מכל קישור עובדת באפליקציית המחשב, שמותקנת מתוך אפליקציית Claude למחשב. כאן אפשר להדביק צילום מסך.</p>'}).catch(()=>{})}
  else el.innerHTML='<p class="note">משיכה ישירה מכל קישור עובדת באפליקציית המחשב, שמותקנת מתוך אפליקציית Claude למחשב. כאן אפשר להדביק צילום מסך.</p>'}


/* ---------- smart: distances ---------- */
let dimDirty=true,dimOn=true;const dimG=new T.Group();dimG.renderOrder=12;scene.add(dimG);const dimMat=new T.LineBasicMaterial({color:0xff7a1a,depthTest:false,transparent:true});const dimEls=[];
function dropOut(it){const r=R();if(!solidOf(it)||it.elev>10||['hob','acc','rug','panel','art','mirror'].includes(it.t))return false;let moved=false;
  for(let pass=0;pass<3;pass++){let hit=null;const[fw,fd]=foot(it);for(const o of r.items){if(o===it||!solidOf(o)||o.elev>10||['hob','acc','rug','panel','art','mirror'].includes(o.t))continue;if(['chair','stool'].includes(it.t)&&['table','island','desk','coffee'].includes(o.t)&&false)continue;const[ow,od]=foot(o);
      const px=Math.min(it.x+fw/2,o.x+ow/2)-Math.max(it.x-fw/2,o.x-ow/2),py=Math.min(it.y+fd/2,o.y+od/2)-Math.max(it.y-fd/2,o.y-od/2);if(px>4&&py>4){hit={o,ow,od};break}}
    if(!hit)break;const{o,ow,od}=hit,seat=['chair','stool'].includes(it.t),tuck=seat&&['island','table','desk'].includes(o.t)?(o.t==='island'?14:22):0;
    // move to the side the item is closest to (where the user let go)
    const ex=[o.x-ow/2-fw/2+tuck,o.x+ow/2+fw/2-tuck],ey=[o.y-od/2-fd/2+tuck,o.y+od/2+fd/2-tuck],c=[[Math.abs(it.x-ex[0]),'x',ex[0]],[Math.abs(it.x-ex[1]),'x',ex[1]],[Math.abs(it.y-ey[0]),'y',ey[0]],[Math.abs(it.y-ey[1]),'y',ey[1]]].sort((a,b)=>a[0]-b[0]);
    let done=false;for(const[,ax,v] of c){const ox=it.x,oy=it.y;if(ax==='x')it.x=v;else it.y=v;const[w2,d2]=foot(it);if(it.x-w2/2>=-1&&it.x+w2/2<=r.W+1&&it.y-d2/2>=-1&&it.y+d2/2<=r.D+1){done=true;break}it.x=ox;it.y=oy}
    if(!done)break;moved=true;if(seat){faceSeat(it);if(tuck)break}}
  if(moved){clamp(it);hint('הפריט הוזז לצד הפנוי הקרוב')}return moved}
function solidOf(o){return !['rug','lamp','spot','ring'].includes(o.t)}
function bx(o){const[w,d]=foot(o);return{L:o.x-w/2,R:o.x+w/2,T:o.y-d/2,B:o.y+d/2,lo:o.elev,hi:o.elev+o.h}}
function gaps(it,skip){const r=R(),a=bx(it),g={L:{v:a.L,o:null},R:{v:r.W-a.R,o:null},T:{v:a.T,o:null},B:{v:r.D-a.B,o:null}};
  for(const o of r.items){if(o===it||!solidOf(o)||skip&&skip(o))continue;const b=bx(o);if(b.lo>=a.hi-1||b.hi<=a.lo+1)continue;
    if(b.T<a.B-1&&b.B>a.T+1){if(b.R<=a.L+1&&a.L-b.R<g.L.v)g.L={v:a.L-b.R,o};if(b.L>=a.R-1&&b.L-a.R<g.R.v)g.R={v:b.L-a.R,o}}
    if(b.L<a.R-1&&b.R>a.L+1){if(b.B<=a.T+1&&a.T-b.B<g.T.v)g.T={v:a.T-b.B,o};if(b.T>=a.B-1&&b.T-a.B<g.B.v)g.B={v:b.T-a.B,o}}}
  return g}
function dimClear(){dimG.children.forEach(c=>c.geometry.dispose());dimG.clear();dimEls.forEach(d=>d.style.display='none');dimSegs=[]}
let dimSegs=[];
function occl(x,y){if(document.body.classList.contains('clean'))return false;const st=$('stage').getBoundingClientRect(),X=x+st.left,Y=y+st.top;for(const el of [$('sel'),document.querySelector('.pS'),document.querySelector('.minibox'),$('listBox')]){if(!el||!el.offsetWidth)continue;const b=el.getBoundingClientRect();if(X>b.left-6&&X<b.right+6&&Y>b.top-6&&Y<b.bottom+6)return true}return false}
function dimUpdate(){let it=msel.size===1&&R().items.find(i=>i.id===sel),multi=null;if(msel.size>1){const its=SI();if(its.length>1){const bs=its.map(bx),L=Math.min(...bs.map(b=>b.L)),Rr=Math.max(...bs.map(b=>b.R)),Tp=Math.min(...bs.map(b=>b.T)),B=Math.max(...bs.map(b=>b.B)),lo=Math.min(...bs.map(b=>b.lo)),hi=Math.max(...bs.map(b=>b.hi));multi=new Set(its);it={t:'box',x:(L+Rr)/2,y:(Tp+B)/2,w:Rr-L,d:B-Tp,h:hi-lo,elev:lo,rot:0}}}
  if(!it||!solidOf(it)||!dimOn){if(dimSegs.length||dimG.children.length){dimClear();dirty=true}return}
  const r=R(),a=bx(it),g=gaps(it,multi?o=>multi.has(o):null),y=it.elev+(it.elev>0?0:1.5),cx=it.x,cy=it.y,segs=[];if(multi){segs.push([a.L,a.B+14,a.R,a.B+14,a.R-a.L,null,1]);segs.push([a.R+14,a.T,a.R+14,a.B,a.B-a.T,null,1])}
  if(g.L.v>.5&&g.L.v<900)segs.push([a.L-g.L.v,cy,a.L,cy,g.L.v,g.L.o]);if(g.R.v>.5&&g.R.v<900)segs.push([a.R,cy,a.R+g.R.v,cy,g.R.v,g.R.o]);
  if(g.T.v>.5&&g.T.v<900)segs.push([cx,a.T-g.T.v,cx,a.T,g.T.v,g.T.o]);if(g.B.v>.5&&g.B.v<900)segs.push([cx,a.B,cx,a.B+g.B.v,g.B.v,g.B.o]);
  const key=segs.map(q=>q.slice(0,5).map(Math.round).join()).join('|')+y;
  if(key!==dimG.userData.key){dimG.userData.key=key;dimG.children.forEach(c=>c.geometry.dispose());dimG.clear();const P=[];
    segs.forEach(([x1,y1,x2,y2])=>{const vx=x1===x2,t=6;P.push(x1,y,y1,x2,y,y2);if(vx){P.push(x1-t,y,y1,x1+t,y,y1,x2-t,y,y2,x2+t,y,y2)}else{P.push(x1,y,y1-t,x1,y,y1+t,x2,y,y2-t,x2,y,y2+t)}});
    if(P.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));const l=new T.LineSegments(geo,dimMat);l.position.set(-r.W/2,0,-r.D/2);l.renderOrder=12;dimG.add(l)}dirty=true}
  dimSegs=segs;const W=stage.clientWidth,H=stage.clientHeight;
  for(let i=0;i<6;i++){let d=dimEls[i];if(!d){d=document.createElement('div');d.className='dimL';stage.appendChild(d);dimEls[i]=d}const q=segs[i];if(!q){d.style.display='none';continue}
    const v=new T.Vector3((q[0]+q[2])/2-r.W/2,y,(q[1]+q[3])/2-r.D/2).project(cam);if(v.z>1||Math.abs(v.x)>1.1||Math.abs(v.y)>1.1){d.style.display='none';continue}
    if(occl((v.x+1)/2*W,(1-v.y)/2*H)){d.style.display='none';continue}d.style.display='block';d.style.left=((v.x+1)/2*W)+'px';d.style.top=((1-v.y)/2*H)+'px';const cm=Math.round(q[4]);d.textContent=(q[6]?'סה״כ ':'')+cm+' ס״מ';d.classList.toggle('tot',!!q[6]);d.classList.toggle('tight',!!q[5]&&cm<90&&cm>2&&it.elev===0&&it.h>40&&q[5].h>40&&!['chair','stool'].includes(it.t)&&!['chair','stool'].includes(q[5].t))}}

/* ---------- marquee ---------- */
let lpT=0;function startMarq(e){marq={x:e.clientX,y:e.clientY,x2:e.clientX,y2:e.clientY};$('marq').style.display='block';marqDraw(stage.getBoundingClientRect())}
function outsideRoom(e){setNdc(e);return !ray.intersectObjects([roomG,itemsG].filter(Boolean),true).some(x=>x.object.visible!==false&&x.object.type==='Mesh')}
function marqDraw(b){const m=$('marq');Object.assign(m.style,{left:Math.min(marq.x,marq.x2)-b.left+'px',top:Math.min(marq.y,marq.y2)-b.top+'px',width:Math.abs(marq.x2-marq.x)+'px',height:Math.abs(marq.y2-marq.y)+'px'})}
function marqEnd(){const b=stage.getBoundingClientRect(),x1=Math.min(marq.x,marq.x2)-b.left,x2=Math.max(marq.x,marq.x2)-b.left,y1=Math.min(marq.y,marq.y2)-b.top,y2=Math.max(marq.y,marq.y2)-b.top;$('marq').style.display='none';marq=null;
  if(x2-x1<6&&y2-y1<6){if(msel.size)select(null);return}const r=R(),W=stage.clientWidth,H=stage.clientHeight;
  const hits=r.items.filter(it=>{const v=new T.Vector3(it.x-r.W/2,it.elev+Math.max(2,it.h)/2,it.y-r.D/2).project(cam);if(v.z>1)return false;const sx=(v.x+1)/2*W,sy=(1-v.y)/2*H;return sx>=x1&&sx<=x2&&sy>=y1&&sy<=y2});
  if(!hits.length){toast('לא נמצאו פריטים במלבן');return}hits.forEach(h=>{msel.add(h.id);if(h.grp)r.items.forEach(o=>o.grp===h.grp&&msel.add(o.id))});sel=hits.at(-1).id;selBox();renderSel();renderList();dirty=true;toast(`${msel.size} פריטים נבחרו · גררו אחד מהם כדי להזיז את כולם`)}

/* ---------- smart: auto chairs, mirror, lights, styles ---------- */
function autoChairs(t){const r=R(),isl=t.t==='island',c=CAT.find(x=>x.t===(isl?'stool':'chair'));if(!c)return;snap();const g=t.grp||(t.grp=uid());
  const a=bx(t);r.items=r.items.filter(o=>{if(o===t||!['chair','stool'].includes(o.t))return true;if(o.grp===g)return false;const b=bx(o);return !(b.L<a.R+40&&b.R>a.L-40&&b.T<a.B+40&&b.B>a.T-40)});const [fw,fd]=foot(t),out=[],cd=c.d,off=isl?cd/2+3:cd/2-14;
  const along=(side,len,n)=>{for(let k=0;k<n;k++){const f=(k+.5)/n;let x,y,rot;
      if(side==='T'){x=a.L+len*f;y=a.T-off;rot=0}else if(side==='B'){x=a.L+len*f;y=a.B+off;rot=180}else if(side==='L'){x=a.L-off;y=a.T+len*f;rot=270}else{x=a.R+off;y=a.T+len*f;rot=90}
      const n2=mk(c,x,y,rot,{grp:g,price:+(r.items.find(o=>o.t===c.t)?.price)||0});const[w2,d2]=foot(n2);if(n2.x-w2/2<-2||n2.x+w2/2>r.W+2||n2.y-d2/2<-2||n2.y+d2/2>r.D+2)continue;clamp(n2);out.push(n2)}};
  const gp=gaps(t,o=>o.grp===g),X=fw>=fd,per=isl?58:62;
  if(t.t==='desk'){const s={0:'B',180:'T',90:'L',270:'R'}[t.rot];along(s,s==='T'||s==='B'?fw:fd,1)}
  else if(isl){const s=X?(gp.B.v>=gp.T.v?'B':'T'):(gp.R.v>=gp.L.v?'R':'L');if(gp[s].v<70){toast('אין מספיק מקום ליד האי לכיסאות');hist.pop();return}along(s,X?fw:fd,Math.max(1,Math.floor((X?fw:fd)/per)))}
  else{const len=X?fw:fd,n=Math.max(1,Math.floor((len-10)/per)),sides=X?['T','B']:['L','R'];sides.forEach(s=>{if(gp[s].v>=55)along(s,len,n)});const ends=X?['L','R']:['T','B'];if(len>=150&&(X?fd:fw)>=70)ends.forEach(s=>{if(gp[s].v>=55)along(s,X?fd:fw,1)})}
  if(!out.length){toast('אין מקום לכיסאות סביב הפריט');hist.pop();return}r.items.push(...out);msel.clear();[t,...out].forEach(o=>msel.add(o.id));sel=t.id;buildItems();renderSel();renderList();save();toast(`נוספו ${out.length} כיסאות וקובצו עם ה${TYPES[t.t]} · אפשר להזיז הכל יחד`)}
function fixIt(q){const r=R();if(q.act==='lights')return autoLights();
  if(q.act==='sep'){const o=q.mv;if(!o)return;snap();o.x=null;const p=findSpot(o);o.x=p[0];o.y=p[1];clamp(o);place(meshes[o.id],o);buildSplash();save();select(o.id);toast(`${o.name} הוזז למקום פנוי`);renderSmart();return}
  if(q.act==='dish'){const sk=q.sink,c=CAT.find(x=>x.t==='dish');snap();const a=bx(sk);const nb=r.items.filter(o=>o.t==='base'&&o.elev===0&&o.rot===sk.rot&&o.w>=45&&o.w<=65&&!o.lock).map(o=>{const b=bx(o);return{o,g:Math.min(Math.abs(b.L-a.R),Math.abs(a.L-b.R))+Math.abs((sk.rot%180?o.x-sk.x:o.y-sk.y))}}).filter(z=>z.g<4).sort((p,q2)=>p.g-q2.g)[0];
    if(nb){const o=nb.o;o.t='dish';o.name=c?.n||'מדיח כלים';o.w=60;o.price=+(c?.p?.price)||o.price;delete o.dr;rebuildOne(o);buildSplash();save();renderList();select(o.id);toast('הארון ליד הכיור הוחלף במדיח כלים');renderSmart();return}
    hist.pop();const n=mk(c,null,null,sk.rot,{color:sk.color,hd:sk.hd,fin:sk.fin});addItem(n);toast('נוסף מדיח · גררו אותו ליד הכיור');renderSmart()}}
function mirrorRoom(){const r=R();snap();r.items.forEach(o=>{o.x=r.W-o.x;o.rot=(360-o.rot)%360;clamp(o)});buildRoom();buildItems();selBox();save();toast('החדר שוקף · Ctrl+Z לביטול');if(smartOpen())renderSmart()}
function autoLights(){const r=R(),c=CAT.find(x=>x.t==='spot');if(!c)return;snap();const nx=Math.max(2,Math.round(r.W/130)),ny=Math.max(2,Math.round(r.D/130)),g=uid(),out=[];
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=r.W*(i+.5)/nx,y=r.D*(j+.5)/ny;if(r.items.some(o=>LIT.includes(o.t)&&Math.hypot(o.x-x,o.y-y)<70))continue;out.push(mk(c,x,y,0,{grp:g,lt:r.items.find(o=>o.lt)?.lt||'warm'}))}
  if(!out.length){hist.pop();return toast('כבר יש תאורה בכל האזורים')}r.items.push(...out);buildItems();save();renderList();toast(`נוספו ${out.length} ספוטים בפריסה שווה${S.night?'':' · עברו למצב לילה כדי לראות אותם'}`);renderSmart()}
const KC=['base','wall','island','tall','tower','sink','dish'];
const STYLES=[
 {n:'מודרני גרייג׳',d:'כמו בתמונות שלכם',c:'#d8d1c8',fin:'matte',hd:'none',top:'taj',floor:'porcelain',wall:'#f4f2ef',lt:'neutral'},
 {n:'סקנדינבי',d:'לבן, אלון ואור חם',c:'#f2ede4',fin:'matte',hd:'bar',top:'quartz',floor:'oak',wall:'#f6f4f0',lt:'warm'},
 {n:'כפרי ירוק',d:'מרווה, זהב ושיש',c:'#6f7d5c',fin:'matte',hd:'gold',top:'calacatta',floor:'oak',wall:'#efe6d8',lt:'warm'},
 {n:'יוקרה כהה',d:'שחור פלוטד וזהב',c:'#1d1f22',fin:'fluted',hd:'gold',top:'calacatta',floor:'walnut',wall:'#e9e4dc',lt:'warm'},
 {n:'תעשייתי',d:'אפור, בטון ושחור',c:'#3f444a',fin:'matte',hd:'black',top:'concrete',floor:'concrete',wall:'#d9d6d0',lt:'neutral'},
 {n:'נייבי קלאסי',d:'כחול עמוק וקררה',c:'#24324f',fin:'matte',hd:'gold',top:'carrara',floor:'oak',wall:'#f2efe9',lt:'warm'},
 {n:'אגוז חם',d:'פורניר אגוז וטרוורטין',c:'#7a4f35',fin:'walnut',hd:'black',top:'travertine',floor:'tile',wall:'#efe9e0',lt:'warm'}];
function applyStyle(i){const st=STYLES[i],r=R();snap();r.topF=st.top;r.floor=st.floor;r.wall=st.wall;
  r.items.forEach(o=>{if(KC.includes(o.t)){if(!['glass','smoked'].includes(o.fin)){o.color=st.c;o.fin=st.fin}delete o.topF}if(HDT.includes(o.t)&&KC.includes(o.t))o.hd=st.hd;if(o.t==='panel'&&st.fin==='walnut')o.fin='walnut';if(LIGHTS.includes(o.t))o.lt=st.lt});
  buildRoom();buildItems();selBox();renderRoomForm();renderSel();renderList();save();toast(`הוחל סגנון ${st.n} · Ctrl+Z לביטול`);renderSmart()}

/* ---------- smart: kitchen check ---------- */
function front(o){const t=o.rot*Math.PI/180;return[o.x-Math.sin(t)*o.d/2,o.y+Math.cos(t)*o.d/2]}
const FS={0:'B',180:'T',90:'L',270:'R'};
function analyze(){const r=R(),its=r.items,F=[],ok=[],nm=o=>o.name||TYPES[o.t];
  const sol=its.filter(o=>solidOf(o)&&o.t!=='panel'),seat=o=>['chair','stool'].includes(o.t),tbl=o=>['table','island','desk','coffee'].includes(o.t);
  for(let i=0;i<sol.length;i++)for(let j=i+1;j<sol.length;j++){const p=sol[i],q=sol[j];if((seat(p)&&tbl(q))||(seat(q)&&tbl(p))||(p.t==='coffee'&&q.t==='sofa')||(p.t==='sofa'&&q.t==='coffee'))continue;const a=bx(p),b=bx(q);
    if(Math.min(a.R,b.R)-Math.max(a.L,b.L)>3&&Math.min(a.B,b.B)-Math.max(a.T,b.T)>3&&Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo)>3)F.push({l:'bad',t:`${nm(p)} ו${nm(q)} נכנסים אחד בשני`,ids:[p.id,q.id],act:'sep',mv:q})}
  const big=sol.filter(o=>o.elev<40&&o.h>=60&&!seat(o)&&!['plant','floor','night','coffee','arm'].includes(o.t)),wl=[];
  for(let i=0;i<big.length;i++)for(let j=i+1;j<big.length;j++){const a=bx(big[i]),b=bx(big[j]);let g=null;
    if(Math.min(a.B,b.B)-Math.max(a.T,b.T)>25){g=Math.max(b.L-a.R,a.L-b.R)}else if(Math.min(a.R,b.R)-Math.max(a.L,b.L)>25){g=Math.max(b.T-a.B,a.T-b.B)}
    if(g!==null&&g>2&&g<90){const A2=bx(big[i]),B2=bx(big[j]),gx0=Math.min(A2.R,B2.R)<Math.max(A2.L,B2.L)?Math.min(A2.R,B2.R):Math.max(A2.L,B2.L),gx1=Math.min(A2.R,B2.R)<Math.max(A2.L,B2.L)?Math.max(A2.L,B2.L):Math.min(A2.R,B2.R),gy0=Math.min(A2.B,B2.B)<Math.max(A2.T,B2.T)?Math.min(A2.B,B2.B):Math.max(A2.T,B2.T),gy1=Math.min(A2.B,B2.B)<Math.max(A2.T,B2.T)?Math.max(A2.T,B2.T):Math.min(A2.B,B2.B);
      if(sol.some(o=>o!==big[i]&&o!==big[j]&&o.elev<100&&(()=>{const c=bx(o);return c.L<gx1-1&&c.R>gx0+1&&c.T<gy1-1&&c.B>gy0+1})()))g=null}
    if(g!==null&&g>2&&g<90)wl.push({l:'warn',t:`מעבר צר: ${Math.round(g)} ס״מ בין ${nm(big[i])} ל${nm(big[j])} (מומלץ 90–120)`,ids:[big[i].id,big[j].id]})}
  F.push(...wl.slice(0,4));if(!wl.length&&big.length>1)ok.push('מעברים רחבים מספיק בין הרהיטים');
  const kitchen=its.some(o=>['sink','oven','fridge','dish'].includes(o.t)||o.t==='island'&&o.cook),tri=[];
  if(kitchen){const sink=its.find(o=>o.t==='sink'),cook=its.find(o=>o.t==='oven')||its.find(o=>o.t==='island'&&o.cook),fr=its.find(o=>o.t==='fridge');
    const pt=o=>o.t==='island'?[o.x,o.y]:front(o);
    if(sink&&cook&&fr){const P=[['מקרר',fr],['כיור',sink],['בישול',cook]].map(([n,o])=>({n,o,p:pt(o)}));let sum=0,badLeg=[];
      for(let i=0;i<3;i++){const a=P[i],b=P[(i+1)%3],d=Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1]);sum+=d;tri.push({a:a.p,b:b.p,an:a.n,bn:b.n,d,ok:d>=120&&d<=275});if(d<120)badLeg.push(`${a.n}–${b.n} קצר מדי (${Math.round(d)})`);if(d>275)badLeg.push(`${a.n}–${b.n} ארוך מדי (${Math.round(d)})`)}
      if(badLeg.length||sum>790||sum<400)F.push({l:'warn',t:`משולש העבודה: סה״כ ${Math.round(sum)} ס״מ (מומלץ 400–790). ${badLeg.join(' · ')}`,ids:[fr.id,sink.id,cook.id]});else ok.push(`משולש עבודה מצוין: ${Math.round(sum)} ס״מ`)}
    else F.push({l:'tip',t:`חסר ${[!sink&&'כיור',!cook&&'משטח בישול',!fr&&'מקרר'].filter(Boolean).join(', ')} לחישוב משולש העבודה`,ids:[]});
    if(fr){const g=gaps(fr)[FS[fr.rot]];if(g.v<95)F.push({l:'warn',t:`אין מספיק מקום לפתוח את דלת המקרר (${Math.round(g.v)} ס״מ, מומלץ לפחות 95)`,ids:[fr.id]});else ok.push('יש מקום לפתיחת המקרר')}
    const dw=its.find(o=>o.t==='dish');if(sink&&!dw)F.push({l:'tip',t:'כדאי לשלב מדיח כלים צמוד לכיור (ארון 60 ס״מ)',ids:[sink.id],act:'dish',sink});else if(sink&&dw){const d=Math.hypot(dw.x-sink.x,dw.y-sink.y);if(d>110)F.push({l:'warn',t:`המדיח רחוק מהכיור (${Math.round(d)} ס״מ) – עדיף צמוד`,ids:[dw.id,sink.id]});else ok.push('המדיח צמוד לכיור')}
    its.filter(o=>o.t==='wall').forEach(w=>{const a=bx(w),under=its.find(o=>['base','sink','oven','dish'].includes(o.t)&&o.elev===0&&Math.min(a.R,bx(o).R)-Math.max(a.L,bx(o).L)>10&&Math.min(a.B,bx(o).B)-Math.max(a.T,bx(o).T)>-20);if(under&&w.elev-under.h<45)F.push({l:'warn',t:`${nm(w)} נמוך מדי מעל המשטח (${Math.round(w.elev-under.h)} ס״מ, מומלץ 50–60)`,ids:[w.id]})});
    if(cook){const near=its.filter(o=>['base','island'].includes(o.t)&&o!==cook&&Math.hypot(o.x-cook.x,o.y-cook.y)<120);if(cook.t==='oven'&&!near.length)F.push({l:'tip',t:'אין משטח עבודה ליד הכיריים – מומלץ לפחות 40 ס״מ מכל צד',ids:[cook.id]})}}
  const area=r.W*r.D/1e4,lights=its.filter(o=>LIGHTS.includes(o.t)).length,need=Math.ceil(area/4.5);
  if(lights<need)F.push({l:'warn',t:`מעט תאורה: ${lights} גופי תאורה ל־${area.toFixed(1)} מ״ר (מומלץ לפחות ${need})`,ids:[],act:'lights'});else ok.push(`תאורה מספקת (${lights} גופים)`);
  const sofa=its.find(o=>o.t==='sofa'),tv=its.find(o=>o.t==='tv');if(sofa&&tv){const d=Math.hypot(sofa.x-tv.x,sofa.y-tv.y);if(d<180||d>400)F.push({l:'tip',t:`מרחק ספה–טלוויזיה ${Math.round(d)} ס״מ (נוח: 200–350)`,ids:[sofa.id,tv.id]});else ok.push('מרחק צפייה נוח מהטלוויזיה')}
  const bed=its.find(o=>o.t==='bed');if(bed){const g=gaps(bed),s=bed.rot%180?['T','B']:['L','R'],tight=s.filter(k=>g[k].v<50);if(tight.length)F.push({l:'warn',t:`צפוף ליד המיטה (${tight.map(k=>Math.round(g[k].v)).join(' / ')} ס״מ, מומלץ לפחות 60 בכל צד)`,ids:[bed.id]});else ok.push('יש מעבר נוח סביב המיטה')}
  const pen={bad:15,warn:7,tip:2};const score=Math.max(0,100-F.reduce((a,f)=>a+pen[f.l],0));return{F,ok,score,tri}}
let triG=null,triDirty=false,triT=0,triDr=false;const triEls=[],TRY=96;
function triClear(){if(triG){scene.remove(triG);triG.traverse(c=>{c.geometry?.dispose();c.material?.dispose()});triG=null;dirty=true}triEls.forEach(e=>e.style.display='none')}
const triOn=()=>!!S.tri&&mode!=='walk';
function refreshTri(){triNeed=false;if(!triOn())return triClear();buildTri(analyze().tri)}
function buildTri(tri){triClear();if(!tri.length||!triOn())return;const r=R();triG=new T.Group();const P=([x,z])=>new T.Vector3(x-r.W/2,TRY,z-r.D/2);
  const mat=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false,side:T.DoubleSide});
  const allOk=tri.every(l=>l.ok);
  const sh=new T.Shape();tri.forEach((l,i)=>{const[x,z]=l.a;i?sh.lineTo(x-r.W/2,-(z-r.D/2)):sh.moveTo(x-r.W/2,-(z-r.D/2))});
  const fill=new T.Mesh(new T.ShapeGeometry(sh),mat(allOk?0x1f9d55:0xe0752d,.16));fill.rotation.x=-Math.PI/2;fill.position.y=TRY;fill.renderOrder=10;triG.add(fill);
  tri.forEach(l=>{const a=P(l.a),b=P(l.b),len=a.distanceTo(b),m=new T.Mesh(new T.BoxGeometry(len,.8,5),mat(l.ok?0x1f9d55:0xe0752d,.95));m.position.copy(a).add(b).multiplyScalar(.5);m.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);m.renderOrder=11;triG.add(m);
    const pin=new T.Mesh(new T.CylinderGeometry(9,9,1.2,28),mat(0xffffff,1));pin.position.copy(a);pin.renderOrder=12;triG.add(pin);const dot=new T.Mesh(new T.CylinderGeometry(6,6,1.6,28),mat(0x17181b,1));dot.position.copy(a);dot.renderOrder=13;triG.add(dot)});
  triG.userData.tri=tri;scene.add(triG);triDirty=true;dirty=true}
function triLabels(){if(!triG)return;const r=R(),W=stage.clientWidth,H=stage.clientHeight,tri=triG.userData.tri,L=[];
  tri.forEach(l=>{L.push({p:[(l.a[0]+l.b[0])/2,(l.a[1]+l.b[1])/2],t:Math.round(l.d)+' ס״מ',bad:!l.ok,v:0});L.push({p:l.a,t:l.an,v:1})});
  L.forEach((o,i)=>{let d=triEls[i];if(!d){d=document.createElement('div');stage.appendChild(d);triEls[i]=d}d.className='dimL tri'+(o.v?' trv':'');
    const v=new T.Vector3(o.p[0]-r.W/2,TRY,o.p[1]-r.D/2).project(cam);if(v.z>1){d.style.display='none';return}const x=(v.x+1)/2*W,y=(1-v.y)/2*H;if(occl(x,y)){d.style.display='none';return}
    d.style.display='block';d.classList.toggle('bad',!!o.bad);d.style.left=x+'px';d.style.top=(y-(o.v?22:0))+'px';d.textContent=o.t});
  for(let i=L.length;i<triEls.length;i++)triEls[i].style.display='none'}
const smartOpen=()=>!$('t-smart').hidden;
const CATG=[['ארונות ומשטחים',o=>KC.includes(o.t)||['panel','shelf','wardrobe','night'].includes(o.t),'#2a5bff'],['מכשירי חשמל',o=>['fridge','oven','dish','tv'].includes(o.t),'#e0752d'],['ריהוט',o=>['table','chair','stool','sofa','arm','coffee','bed','desk','rug'].includes(o.t),'#1f9d55'],['תאורה',o=>LIGHTS.includes(o.t),'#d4a24c'],['אחר',()=>true,'#8b8f96']];
function renderSmart(){const el=$('smart');if(!el)return;const r=R(),A=analyze(),col=A.score>=85?'#1f9d55':A.score>=65?'#d4a24c':'#d9534f';
  const spent=r.items.reduce((a,o)=>a+(+o.price||0),0),bud=+r.budget||0,pct=bud?Math.min(100,spent/bud*100):0,houseS=S.rooms.reduce((a,q)=>a+q.items.reduce((b,o)=>b+(+o.price||0),0),0),houseB=S.rooms.reduce((a,q)=>a+(+q.budget||0),0);
  const cats=CATG.map(([n])=>[n,0]);r.items.forEach(o=>{const i=CATG.findIndex(c=>c[1](o));cats[i][1]+=+o.price||0});
  let h=`<div class="score"><div class="ring" style="--p:${R().items.length?A.score:0};--c:${col}"><b>${R().items.length?A.score:'—'}</b><small>ציון</small></div><div><h3>בדיקה חכמה · ${esc(r.name)}</h3><p class="note">${!R().items.length?'החדר ריק – הוסיפו פריטים מהקטלוג או בחרו סגנון מוכן למטה.':A.F.length?`${A.F.length} נקודות לשיפור. לחיצה על שורה מראה את הפריט.`:'הכל נראה מעולה! ✓'}</p></div></div>
  <label class="tg"><input type="checkbox" id="triT" ${S.tri?'checked':''}> הצגת משולש העבודה במטבח</label><label class="tg"><input type="checkbox" id="dimT2" ${dimOn?'checked':''}> מרחקים חיים ממה שנבחר לקירות ולרהיטים</label>
  <div class="finds">${A.F.map((f,i)=>`<button class="fd ${f.l}" data-f="${i}"><i></i><span>${esc(f.t)}</span>${f.act?`<em>${{lights:'הוספה אוטומטית',dish:'הוספה אוטומטית',sep:'תיקון אוטומטי'}[f.act]}</em>`:''}</button>`).join('')}${A.ok.map(t=>`<div class="fd okk"><i></i><span>${esc(t)}</span></div>`).join('')}</div>`;
  h+=`<div class="sec"><h3>תקציב<span>${bud?Math.round(spent/bud*100)+'% נוצל':'הגדירו יעד'}</span></h3><div class="grid2"><div><label for="bud">תקציב ל${esc(r.name)} ₪</label><input id="bud" type="number" min="0" step="500" value="${bud||''}" placeholder="למשל 60000"></div><div><label>הוצאה</label><div class="bnum">${nis(spent)}</div></div></div>
   ${bud?`<div class="bar"><span style="width:${pct}%;background:${spent>bud?'#d9534f':'#1f9d55'}"></span></div><p class="note">${spent>bud?`חריגה של ${nis(spent-bud)}`:`נשארו ${nis(bud-spent)}`}</p>`:''}
   ${spent?`<div class="stk">${cats.filter(c=>c[1]).map(([n,v])=>`<span style="flex:${v};background:${CATG.find(c=>c[0]===n)[2]}" title="${n} ${nis(v)}"></span>`).join('')}</div><div class="lgd">${cats.filter(c=>c[1]).map(([n,v])=>`<span><i style="background:${CATG.find(c=>c[0]===n)[2]}"></i>${n} ${nis(v)}</span>`).join('')}</div>`:''}
   ${S.rooms.length>1?`<p class="note" style="margin-top:6px">כל הבית: ${nis(houseS)}${houseB?` מתוך ${nis(houseB)}`:''}</p>`:''}</div>`;
  h+=`<div class="sec"><h3>סגנון בלחיצה<span>ארונות, משטח, ריצוף, קירות ותאורה</span></h3><div class="styles">${STYLES.map((s,i)=>`<button class="stc" data-s="${i}"><span class="pv"><i style="background:${s.c}"></i><i style="background-image:url(${topSwatch(s.top)})"></i><i style="background:${s.wall}"></i></span><b>${s.n}</b><small>${s.d}</small></button>`).join('')}</div></div>`;
  h+=`<div class="sec"><h3>סצנות תאורה<span>בלחיצה אחת, במצב לילה</span></h3><div class="styles">${SCENES.map((q,i)=>`<button class="stc" data-sc="${i}"><b>${['🍳','🌙','🥂','🎬'][i]} ${q.n}</b><small>${q.d}</small></button>`).join('')}</div></div>`;
  const vs=r.vers||[];h+=`<div class="sec"><h3>גרסאות של החדר<span>להשוואה בין רעיונות</span></h3><div class="vers">${vs.map((v,i)=>`<div><button class="chip" data-v="${i}">↺ ${esc(v.n)}</button><small>${esc(v.t)} · ${v.c} פריטים</small><button class="lnk" data-vd="${i}" aria-label="מחיקת הגרסה" style="margin:0">✕</button></div>`).join('')||'<p class="note">שמרו את העיצוב הנוכחי, נסו רעיון אחר, וחזרו בלחיצה.</p>'}</div><button class="out" data-x="ver" style="margin-top:8px">＋ שמירת גרסה נוכחית</button></div>`;
  h+=`<div class="sec"><h3>כלים חכמים</h3><div class="chips"><button class="chip" data-x="decor">🪴 השלמת עיצוב אוטומטית</button><button class="chip" data-x="win">🪟 הוספת חלון</button><button class="chip" data-x="lights">💡 תאורה אוטומטית</button><button class="chip" data-x="mirror">⇋ שיקוף החדר</button><button class="chip" data-x="chairs">🪑 כיסאות לכל השולחנות</button><button class="chip" data-x="unlock">🔓 ביטול כל הנעילות</button></div>
   <p class="note" style="margin-top:8px">קיצורים: Ctrl+K חיפוש ופעולות · Ctrl+C / Ctrl+V העתקה והדבקה (גם לחדר אחר) · Shift+לחיצה בחירה מרובה · Shift+גרירה על הרקע בחירה במלבן · Ctrl+A הכל · Ctrl+D שכפול · Ctrl+G קיבוץ · Ctrl+L נעילה · R סיבוב · Alt בגרירה ביטול הצמדה</p></div>`;
  el.innerHTML=h;el._A=A;triNeed=true;
  $('bud').onchange=e=>{snap();r.budget=Math.max(0,+e.target.value||0);save();renderSmart()};
  $('triT').onchange=e=>{S.tri=e.target.checked;save();refreshTri();if(S.tri&&!A.tri.length)toast('כדי לראות את המשולש צריך כיור, כיריים או תנור, ומקרר בחדר')};$('dimT2').onchange=e=>{dimOn=e.target.checked;dimDirty=true}}
$('t-smart').addEventListener('click',e=>{const f=e.target.closest('[data-f]'),s=e.target.closest('[data-s]'),x=e.target.closest('[data-x]'),A=$('smart')._A;
  if(f){const q=A.F[+f.dataset.f];if(q.act&&e.target.closest('em'))return fixIt(q);if(q.ids.length){msel.clear();q.ids.forEach(i=>msel.add(i));sel=q.ids[0];selBox();renderSel();renderList();focusItem(R().items.find(i=>i.id===sel));dirty=true}else if(q.act==='lights')autoLights();return}
  if(s)return applyStyle(+s.dataset.s);const scn=e.target.closest('[data-sc]');if(scn)return applyScene(+scn.dataset.sc);const v=e.target.closest('[data-v]'),vd=e.target.closest('[data-vd]');
  if(v){const r=R(),q=r.vers[+v.dataset.v];snap();const keep=r.vers;Object.assign(r,JSON.parse(q.d));r.vers=keep;sel=null;msel.clear();all();toast(`שוחזרה ${q.n} · Ctrl+Z לביטול`);return}
  if(vd){R().vers.splice(+vd.dataset.vd,1);save();renderSmart();return}
  if(x){const k=x.dataset.x;if(k==='decor')decorate();else if(k==='win')addWin();else if(k==='ver'){const r=R(),{vers,...rest}=r;r.vers=vers||[];if(r.vers.length>=8)r.vers.shift();const d=new Date();r.vers.push({n:'גרסה '+((r.vn=(r.vn||0)+1)),t:d.toLocaleDateString('he-IL')+' '+d.toTimeString().slice(0,5),c:r.items.length,d:JSON.stringify(rest)});save();renderSmart();toast('הגרסה נשמרה')}
    else if(k==='lights')autoLights();else if(k==='mirror')mirrorRoom();else if(k==='unlock'){snap();R().items.forEach(o=>delete o.lock);selBox();save();renderList();toast('כל הנעילות בוטלו')}
    else if(k==='chairs'){const ts=R().items.filter(o=>['table','island'].includes(o.t)&&!R().items.some(c=>c!==o&&c.grp&&c.grp===o.grp&&['chair','stool'].includes(c.t)));if(!ts.length)return toast('לכל השולחנות כבר יש כיסאות');ts.forEach(autoChairs);renderSmart()}}});


/* ---------- resize / fill gap ---------- */
const RSZ=['base','wall','tall','tower','island','sink','oven','dish','wardrobe','tv','shelf','panel','table','desk','sofa','rug','coffee','bed','night','box','fridge','art'];
function rszSide(it,hp){if(!hp||!RSZ.includes(it.t)||it.lock)return 0;const r=R(),a=it.rot*Math.PI/180,dx=hp.x-(it.x-r.W/2),dz=hp.z-(it.y-r.D/2),lx=dx*Math.cos(a)+dz*Math.sin(a),e=Math.min(9,it.w*.16);return lx>it.w/2-e?1:lx<-it.w/2+e?-1:0}
function sideGap(it,side){const g=gaps(it),m={0:{1:'R','-1':'L'},180:{1:'L','-1':'R'},90:{1:'B','-1':'T'},270:{1:'T','-1':'B'}}[it.rot];return g[m[side]].v}
function rszStart(it,side,py){rsz={it,side,py,w0:it.w,x0:it.x,y0:it.y,gap:sideGap(it,side)};cv.style.cursor='ew-resize'}
function rszMove(e){rsz.moved=true;const q=rsz,it=q.it,r=R(),p=floorPt(e,q.py);if(!p)return;const a=it.rot*Math.PI/180,dx=p.x-(q.x0-r.W/2),dz=p.z-(q.y0-r.D/2),lx=dx*Math.cos(a)+dz*Math.sin(a),fixed=-q.side*q.w0/2;
  let w=Math.round((lx-fixed)*q.side);const full=q.w0+q.gap;if(Math.abs(w-full)<7&&q.gap<400)w=Math.round(full);else for(const s0 of[30,40,45,50,60,70,80,90,100,120,150,180,200,240])if(Math.abs(w-s0)<2.5){w=s0;break}
  w=Math.max(12,Math.min(Math.min(500,full>0?full:500),w));const c=fixed+q.side*w/2;it.w=w;it.x=q.x0+c*Math.cos(a);it.y=q.y0+c*Math.sin(a);rebuildOne(it);syncSel();hint(`רוחב: ${w} ס״מ${w===Math.round(full)?' · ממלא את הרווח':''}`)}
function fillGap(it){if(!it||!RSZ.includes(it.t))return;const L=sideGap(it,-1),Rr=sideGap(it,1),gl=L>.5&&L<=160?L:0,gr=Rr>.5&&Rr<=160?Rr:0;if(!gl&&!gr)return toast('אין רווח פתוח ליד הפריט (עד 160 ס״מ)');
  snap();const a=it.rot*Math.PI/180,span=it.w+gl+gr,cab=['base','wall','sink','dish','tall'].includes(it.t),max=cab?(it.t==='tall'?90:120):500,n=Math.ceil(span/max),pw=Math.round(span/n*10)/10,start=-it.w/2-gl,r=R(),x0=it.x,y0=it.y;
  const put=(o,i)=>{const c=start+pw*(i+.5);o.w=pw;o.x=x0+c*Math.cos(a);o.y=y0+c*Math.sin(a)};put(it,0);const add=[];for(let i=1;i<n;i++){const o=JSON.parse(JSON.stringify(it));o.id=uid();delete o.grp;delete o.lock;if(o.t==='sink'||o.t==='dish')o.t='base';put(o,i);add.push(o)}
  r.items.push(...add);buildItems();msel.clear();[it,...add].forEach(o=>msel.add(o.id));sel=it.id;selBox();buildSplash();save();renderSel();renderList();toast(n>1?`הרווח מולא ב־${n} ארונות של ${pw} ס״מ`:`נמתח ל־${pw} ס״מ ומילא את הרווח`)}

/* ---------- window panel ---------- */
const WN={n:'קיר עליון',s:'קיר תחתון',e:'קיר ימני',w:'קיר שמאלי'};
function selectWin(id){select(null);winSel=id;renderSel()}
function renderWin(box_){const r=R(),o=(r.wins||[]).find(q=>q.id===winSel);if(!o){winSel=null;return renderSel()}const L=splLen(o.k),ch=(g,k,l,on)=>`<button class="chip${on?' on':''}" data-wn="${g}" data-k="${k}">${l}</button>`;
  box_.innerHTML=`<h2>חלון <button class="lnk" data-wn="close" style="margin:0">סגירה</button></h2><p class="note">גררו את החלון לאורך הקיר כדי להזיז אותו</p>`+
  sec('קיר',WN[o.k],`<div class="chips">${Object.entries(WN).map(([k,v])=>ch('k',k,v,o.k===k)).join('')}</div>`)+
  sec('סוג','',`<div class="chips">${ch('pre','std','חלון רגיל')}${ch('pre','big','חלון גדול')}${ch('pre','door','דלת מרפסת')}${ch('pre','high','חלון עליון')}</div>`)+
  sec('מידות',`${o.w}×${o.h}`,`<div class="grid3"><div><label for="wn_w">רוחב</label><input id="wn_w" type="number" min="40" max="${L-10}" value="${o.w}"></div><div><label for="wn_h">גובה</label><input id="wn_h" type="number" min="30" max="240" value="${o.h}"></div><div><label for="wn_y">מהרצפה</label><input id="wn_y" type="number" min="0" max="200" value="${o.y}"></div></div><label for="wn_u" style="margin-top:8px">מיקום לאורך הקיר</label><input type="range" id="wn_u" min="${o.w/2+4}" max="${L-o.w/2-4}" value="${o.u}" style="min-height:30px;padding:0">`)+
  sec('וילונות',o.cur?CUR[o.cur].n:'ללא',`<div class="chips">${ch('cur','','ללא',!o.cur)}${Object.entries(CUR).map(([k,v])=>`<button class="chip${o.cur===k?' on':''}" data-wn="cur" data-k="${k}"><i style="background:${v.c}"></i>${v.n}</button>`).join('')}</div>`,`וילון ${o.cur?CUR[o.cur].n:''}`)+
  (o.cur?sec('סגירת הווילון',Math.round((o.cc||0)*100)+'%',`<div class="chips">${ch('cc','0','פתוח',!(o.cc>0))}${ch('cc','.5','חצי',o.cc===.5)}${ch('cc','1','סגור על כל החלון',o.cc===1)}</div><input type="range" id="wn_cc" min="0" max="100" value="${Math.round((o.cc||0)*100)}" style="min-height:30px;padding:0;margin-top:6px">`):'')+
  `<div class="row"><button class="out" data-wn="add">＋ חלון נוסף</button><button class="out del" data-wn="del">מחיקת החלון</button></div>`;
  const live=(k,f)=>{$('wn_'+k).oninput=$('wn_'+k).onchange=e=>{if(liveSnap!=='win'){snap();liveSnap='win'}f(+e.target.value);clampWin(o);buildRoom();buildSplash();save();if(e.type==='change'){liveSnap=null;renderSel()}}};
  live('w',v=>o.w=v);live('h',v=>o.h=v);if($('wn_cc'))live('cc',v=>o.cc=v/100);live('y',v=>o.y=v);live('u',v=>o.u=v)}
function growRoom(side,dlt){const r=R(),hz=side==='w'||side==='e',cur=hz?r.W:r.D,nv=Math.max(150,Math.min(2000,cur+dlt)),d=nv-cur;if(!d)return toast(d<0?'החדר בגודל המינימלי':'החדר בגודל המקסימלי');snap();
  if(hz)r.W=nv;else r.D=nv;
  if(side==='w'||side==='n'){r.items.forEach(it=>{if(side==='w')it.x+=d;else it.y+=d});(r.wins||[]).forEach(o=>{if(side==='w'?(o.k==='n'||o.k==='s'):(o.k==='e'||o.k==='w'))o.u+=d});
    const sp=r.splashSpan||{};for(const k in sp)if(sp[k]&&(side==='w'?(k==='n'||k==='s'):(k==='e'||k==='w'))){sp[k][0]=Math.max(0,sp[k][0]+d);sp[k][1]+=d}}
  r.items.forEach(clamp);(r.wins||[]).forEach(clampWin);all();fitCam();toast(`${hz?'רוחב':'אורך'} החדר: ${nv} ס״מ · Ctrl+Z לביטול`)}
let upCtx=null;
function texUpload(kind,sc){upCtx={kind,sc};let f=$('utexf');if(!f){f=document.createElement('input');f.type='file';f.accept='image/*';f.id='utexf';f.hidden=true;document.body.appendChild(f);
  f.onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;const url=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const sc2=Math.min(1,768/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc2);c.height=Math.round(im.height*sc2);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.84))};im.onerror=()=>res(null);im.src=fr.result};fr.readAsDataURL(file)});
    if(!url)return toast('לא הצלחתי לקרוא את התמונה');const id=uid(),r=R(),{kind,sc}=upCtx||{};const nm=(file.name||'').replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ').slice(0,22)||'מרקם שלי';
    snap();S.tex[id]={url,n:'שלי: '+nm,size:kind==='floor'?80:kind==='top'?150:60};regTex(id);const key='u'+id;
    if(kind==='floor')r.floor=key;else if(kind==='top'){const it=r.items.find(o=>o.id===sel);if(sc==='item'&&it)it.topF=key;else{r.topF=key;r.items.forEach(o=>{if(o.topF&&TOPT.includes(o.t)&&!['table','coffee','desk'].includes(o.t))delete o.topF})}}
    else if(kind==='fin'){SI().forEach(o=>{if(CABS.includes(o.t))o.fin=key})}
    utex(id);buildRoom();buildItems();save();renderRoomForm();renderSel();toast('המרקם הועלה והוחל ✓ · אפשר לבחור אותו שוב מהרשימה')}}
  f.click()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-up]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();texUpload(b.dataset.up,b.dataset.sc)},true);
function seatTarget(it,r){let best=null,bd=Math.max(it.d,46)*.5+45;for(const o of r.items){if(o===it||!['island','table','desk','base','sink','oven','dish'].includes(o.t)||o.elev>10)continue;const b=bx(o),cx=Math.max(b.L,Math.min(it.x,b.R)),cy=Math.max(b.T,Math.min(it.y,b.B)),dd=Math.hypot(cx-it.x,cy-it.y);if(dd<bd){bd=dd;best=o}}return best}
function spaceSeats(){const r=R(),seats=r.items.filter(o=>['chair','stool'].includes(o.t)&&!o.lock);if(!seats.length)return toast('אין כיסאות בחדר');snap();const grp={};
  seats.forEach(it=>{const t=seatTarget(it,r);if(!t)return;faceSeat(it,r);const k=t.id+'|'+it.rot;(grp[k]=grp[k]||{t,list:[]}).list.push(it)});let n=0;
  for(const k in grp){const{t,list}=grp[k],b=bx(t),hz=list[0].rot===0||list[0].rot===180;const run=t.t==='island'||t.t==='table'||t.t==='desk'?[hz?b.L:b.T,hz?b.R:b.B]:(()=>{const ids=r.items.filter(o=>['base','sink','oven','dish'].includes(o.t)&&o.elev<10&&o.rot===t.rot);let a0=hz?b.L:b.T,a1=hz?b.R:b.B,ch=true;while(ch){ch=false;for(const o of ids){const q=bx(o);const lo=hz?q.L:q.T,hi=hz?q.R:q.B,same=hz?Math.abs(o.y-t.y)<5:Math.abs(o.x-t.x)<5;if(same&&lo<a1+2&&hi>a0-2&&(lo<a0-.5||hi>a1+.5)){a0=Math.min(a0,lo);a1=Math.max(a1,hi);ch=true}}}return[a0,a1]})();
    list.sort((p,q)=>hz?p.x-q.x:p.y-q.y);const ws=list.map(o=>foot(o)[hz?0:1]),tot=ws.reduce((a,v)=>a+v,0),L=run[1]-run[0],gap=(L-tot)/(list.length+1);if(gap<0){toast('אין מספיק מקום לכל הכיסאות – הסירו כיסא');continue}
    let pos=run[0]+gap;list.forEach((o,i)=>{const c=pos+ws[i]/2;if(hz)o.x=c;else o.y=c;pos+=ws[i]+gap;clamp(o);n++});grp[k].gap=Math.round(gap)}
  buildItems();selBox();save();renderSel();const gs=Object.values(grp).map(g=>g.gap).filter(v=>v!=null);toast(n?`${n} כיסאות סודרו ברווח שווה${gs.length?' ('+gs.join(', ')+' ס״מ בין כיסא לכיסא ומהקצוות)':''}`:'לא נמצאו כיסאות ליד אי/שולחן')}
const RSI={"size": "<path d=\"M4 9V4h5M20 15v5h-5M4 4l7 7M20 20l-7-7\"/>", "walls": "<path d=\"M3 21h18M5 21V5h14v16\"/><path d=\"M9 9h6v5H9z\"/>", "floor": "<path d=\"M3 17 12 21l9-4-9-4z\"/><path d=\"M3 12l9 4 9-4\"/>", "top": "<rect x=\"3\" y=\"9\" width=\"18\" height=\"4\" rx=\"1\"/><path d=\"M6 13v7M18 13v7\"/>", "cabs": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><path d=\"M12 3v18M9 11v2M15 11v2\"/>", "light": "<path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z\"/>", "seats": "<path d=\"M6 10h12v4H6zM7 14v7M17 14v7M8 10V4h8v6\"/>", "backup": "<path d=\"M12 3v12m0 0-4-4m4 4 4-4\"/><path d=\"M4 17v3h16v-3\"/>", "manage": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z\"/>"};
if(!UI.rs)UI.rs={size:1};
const rsec=(id,t,cur,body)=>`<details class="rs" data-rs="${id}"${UI.rs[id]?' open':''}><summary><i class="rsi"><svg class="i" viewBox="0 0 24 24">${RSI[id]||''}</svg></i><b>${t}</b><span>${esc(cur||'')}</span><svg class="i rsc" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary><div class="rsb">${body}</div></details>`;
const FTH={};function floorThumb(k){if(FTH[k])return FTH[k];try{let src=null;if(/^u/.test(k))return S.tex?.[k.slice(1)]?.url||'';const t=floorTex(k);src=t&&t.image;if(!src)return'';const c=document.createElement('canvas');c.width=c.height=72;c.getContext('2d').drawImage(src,0,0,src.width*.5,src.height*.5,0,0,72,72);return FTH[k]=c.toDataURL('image/jpeg',.8)}catch(e){return''}}
function renderRS(){const el=$('rset');if(!el)return;const sc=$('t-room').scrollTop;renderRoomCard(el);$('t-room').scrollTop=sc}
function openSettings(id){const tb=document.querySelector('#ptabs [data-t=room]');if(document.body.classList.contains('pc'))setPC(false);if(tb&&!tb.classList.contains('on'))tb.click();else renderRS();if(id){UI.rs[id]=1;saveUI();renderRS();setTimeout(()=>{const d=document.querySelector(`#rset [data-rs="${id}"]`);d&&d.scrollIntoView({block:'start',behavior:'smooth'})},40)}if(innerWidth<=1000)setTimeout(()=>$('t-room').scrollIntoView({block:'start',behavior:'smooth'}),60)}
function renderRoomMini(box_){const r=R(),tot=r.items.reduce((a,i)=>a+(+i.price||0),0),n=r.items.length;
  box_.innerHTML=`<div class="rmh"><h2>${esc(r.name)}</h2><span class="rmA">${Math.round(r.W*r.D/1e4*10)/10} מ״ר</span></div><p class="rmM">${r.W}×${r.D} ס״מ · ${n} פריטים${tot?` · ${nis(tot)}`:''}</p>
  <div class="finrow"><button class="finb" data-rc="fin">✓ סיום חדר · סיכום ומחיר</button>${ADMIN?'<button class="admb" data-rc="adm" title="מחירון והגדרות (מנהל)">⚙ מחירון</button>':''}</div>
  ${UI.qs?'':`<div class="qs"><b>איך מתחילים</b><ol><li>בוחרים פריט <b>בקטלוג</b> והוא נכנס לחדר</li><li>גוררים אותו למקום. לחיצה על פריט פותחת את העריכה שלו</li><li><b>סיום חדר</b> מכין סיכום, מידות ומחיר</li></ol><button class="lnk" data-rc="qsx">הבנתי, להסתיר</button></div>`}
  <div class="rmq">${[['size','מידות'],['walls','קירות'],['floor','ריצוף'],['top','משטח'],['light','תאורה'],['backup','גיבוי']].map(([k,l])=>`<button data-rc="set" data-k="${k}"><svg class="i" viewBox="0 0 24 24">${RSI[k]}</svg>${l}</button>`).join('')}</div>
  <button class="setb" data-rc="set"><svg class="i" viewBox="0 0 24 24">${RSI.manage}</svg>כל הגדרות החדר</button>`}
function renderRoomCard(box_){const r=R(),nw=(r.wins||[]).length,cu=(r.wins||[]).filter(o=>o.cur),tot=r.items.reduce((a,i)=>a+(+i.price||0),0),
  gb=(sd,lbl)=>`<div class="gr"><b>${lbl}</b><button data-rc="g" data-s="${sd}" data-k="-50" title="הקטנה">−</button><button data-rc="g" data-s="${sd}" data-k="50" title="הרחבה">＋</button></div>`;
  box_.innerHTML=`<div class="rsh"><div><small>הגדרות החדר</small><h2>${esc(r.name)}</h2></div><span>${Math.round(r.W*r.D/1e4*10)/10} מ״ר${tot?`<br><b>${nis(tot)}</b>`:''}</span></div>`+
  rsec('size','שם ומידות',`${r.W}×${r.D} · גובה ${roomH(r)}`,`<label for="rc_n">שם החדר</label><input id="rc_n" value="${esc(r.name)}" maxlength="30" placeholder="למשל: מטבח, סלון, חדר ילדים" style="margin-bottom:10px">`+`<div class="grid2"><div><label for="rc_w">רוחב</label><input id="rc_w" type="number" step="10" min="150" max="2000" value="${r.W}"></div><div><label for="rc_d">אורך</label><input id="rc_d" type="number" step="10" min="150" max="2000" value="${r.D}"></div></div>
    <label style="margin-top:8px">הרחבה לכל כיוון (50 ס״מ, הרהיטים נשארים במקום)</label><div class="growpad">${gb('n','קיר אחורי')}${gb('w','קיר שמאל')}${gb('e','קיר ימין')}${gb('s','קיר קדמי')}</div>
    <div class="chips" style="margin-top:8px">${[[300,300],[400,350],[500,400],[600,450]].map(([a,b])=>`<button class="chip${r.W===a&&r.D===b?' on':''}" data-rc="sz" data-k="${a},${b}">${a/100}×${b/100}</button>`).join('')}</div>
    <label for="rc_h" style="margin-top:12px">גובה תקרה</label><div class="rch"><input id="rc_h" type="number" step="5" min="220" max="400" value="${roomH(r)}"><span>ס״מ</span><div class="chips">${[250,260,270,280,300].map(v=>`<button class="chip${roomH(r)===v?' on':''}" data-rc="ch" data-k="${v}">${v}</button>`).join('')}</div></div>`)+
  rsec('walls','קירות וחלונות',`${nw} חלונות`,`<label>צבע קירות <small class="cnm"><bdi>${esc(colorName(r.wall||'#ffffff'))}</bdi></small></label>${cpalHTML(c=>(r.wall||'#ffffff').toLowerCase()===c,'data-rc="wall"','rc_wc',r.wall||'#ffffff',WPAL)}<label style="margin-top:12px">חלונות ווילונות</label>
<div class="chips"><button class="chip" data-rc="win">＋ חלון</button>${cu.length?`<button class="chip" data-rc="cc" data-k="1">סגירת כל הווילונות</button><button class="chip" data-rc="cc" data-k="0">פתיחת כל הווילונות</button>`:nw?`<button class="chip" data-rc="addcur">＋ וילונות לכל החלונות</button>`:''}</div><p class="note" style="margin:6px 0 0">לחצו על חלון בתלת־ממד כדי להזיז אותו או לשנות וילון</p>`)+
  (()=>{const its=r.items,cabs=its.filter(o=>CABS.includes(o.t)&&o.t!=='panel'),lts=its.filter(o=>['lamp','floor','spot','ring'].includes(o.t)),sts=its.filter(o=>['chair','stool'].includes(o.t)),c0=cabs[0];let h='';
    if(cabs.length)h+=rsec('cabs','כל הארונות',`${cabs.length} ארונות`,`<label>צבע <small class="cnm">${cabs.every(o=>(o.color||'').toLowerCase()===(c0.color||'').toLowerCase())?'<bdi>'+esc(colorName(c0.color))+'</bdi>':'צבעים שונים'}</small></label>${cpalHTML(c=>cabs.every(o=>(o.color||'').toLowerCase()===c),'data-rc="cab" data-f="color"','rc_cabc',c0.color)}<label style="margin-top:6px">גימור</label><div class="swg">${Object.entries(FIN).filter(([k])=>!['glass','smoked'].includes(k)).map(([k,v])=>`<button class="swb${cabs.every(o=>(o.fin||'matte')===k)?' on':''}" data-rc="cab" data-f="fin" data-k="${k}" title="${esc(v.n)}" style="${finStyle(k,c0.color)}"></button>`).join('')}</div><label style="margin-top:6px">ידיות</label><div class="chips">${Object.entries(HD).map(([k,v])=>`<button class="chip${cabs.every(o=>(o.hd||'bar')===k)?' on':''}" data-rc="cab" data-f="hd" data-k="${k}"><i style="background:${v.c}"></i>${v.n}</button>`).join('')}</div>${cabs.some(o=>o.hd!=='none')?`<label style="margin-top:8px">כיוון הידיות</label><div class="chips">${[['','אוטומטי'],['h','אופקי'],['v','אנכי']].map(([k,n])=>`<button class="chip${cabs.every(o=>(o.ho||'')===k)?' on':''}" data-rc="cab" data-f="ho" data-k="${k}">${n}</button>`).join('')}</div><label style="margin-top:6px">אורך הידיות</label><div class="chips">${[['','אוטומטי'],['16','16'],['22','22'],['32','32'],['45','45'],['full','לכל האורך']].map(([k,n])=>`<button class="chip${cabs.every(o=>String(o.hl??'')===k)?' on':''}" data-rc="cab" data-f="hl" data-k="${k}">${n}${/^\d/.test(n)?' ס״מ':''}</button>`).join('')}</div>`:''}<p class="note" style="margin:6px 0 0">כל ארון אפשר לכוונן בנפרד: לוחצים עליו בתלת־ממד</p>`);
    {const wl=its.filter(o=>o.t==='wall'),vt=its.filter(o=>['glass','smoked'].includes(o.fin)&&['wall','tall'].includes(o.t)),isl=its.filter(o=>o.t==='island');
     if(lts.length||wl.length||vt.length||isl.length){const on=lts.some(lampOn)||wl.some(o=>o.led!==false)||vt.some(o=>o.inl!==false),avg=lts.length?Math.round(lts.reduce((a,o)=>a+(o.lb??70),0)/lts.length):70;
      const tg=(id,lbl,onn,n)=>`<div class="lrow"><span>${lbl}${n?` <small class="mute">(${n})</small>`:''}</span><button class="chip${onn?' on':''}" data-rc="lb2" data-k="${id}">${onn?'דולק':'כבוי'}</button></div>`;
      h+=rsec('light','תאורה ואווירה',S.night?'מצב לילה':'מצב יום',`<div class="chips"><button class="chip${on?' on':''}" data-rc="lt" data-f="on" data-k="${on?0:1}">${on?'כיבוי כל האורות':'הדלקת כל האורות'}</button><button class="chip" data-rc="night">${S.night?'☀ מצב יום':'☾ מצב לילה'}</button></div>
        ${lts.length?`<label style="margin-top:6px">גוון לכל המנורות</label><div class="chips">${Object.entries(LT).map(([k,v])=>`<button class="chip${lts.every(o=>(o.lt||'warm')===k)?' on':''}" data-rc="lt" data-f="lt" data-k="${k}"><i style="background:${v.c}"></i>${v.n}</button>`).join('')}</div><label style="margin-top:6px">עוצמה כללית: <b id="rc_lbv">${avg}%</b></label><input type="range" id="rc_lb" min="5" max="100" value="${avg}" style="min-height:30px;padding:0">`:''}
        <label style="margin-top:8px">תאורה מובנית</label>${wl.length?tg('led','לד מתחת לארונות העליונים',wl.some(o=>o.led!==false),wl.length):''}${vt.length?tg('inl','פסי לד בוויטרינות',vt.some(o=>o.inl!==false),vt.length):''}${isl.length?tg('kick','לד צוקל מתחת לאי',isl.some(o=>o.kick),0):''}
        ${lts.length?`<label style="margin-top:8px">כל מנורה בנפרד</label>${lts.map(o=>`<div class="lrow lr2"><span>${esc(o.name||TYPES[o.t])}</span><button class="chip${lampOn(o)?' on':''}" data-rc="l1" data-k="${o.id}">${lampOn(o)?'דולק':'כבוי'}</button><input type="range" class="l1r" data-id="${o.id}" min="5" max="100" value="${o.lb??70}"><select class="l1t" data-id="${o.id}">${Object.entries(LT).map(([k,v])=>`<option value="${k}" ${(o.lt||'warm')===k?'selected':''}>${v.n.split(' ')[0]}</option>`).join('')}</select></div>`).join('')}`:''}`)}}
    if(sts.length){const st0=sts.filter(o=>o.t==='stool');h+=rsec('seats','כיסאות',`${sts.length} כיסאות`,`<div class="chips"><button class="chip pri2" data-rc="space">↔ רווח שווה בין הכיסאות ומקצוות השיש</button>${its.some(o=>o.t==='island')?'<button class="chip" data-rc="autos">סידור כיסאות אוטומטי לאי</button>':''}</div>${st0.length?`<label style="margin-top:6px">דגם לכל כיסאות הבר</label><div class="chips">${[['shell','קונכייה'],['wood','עץ ללא גב'],['swivel','מסתובב'],['back','מרופד עם גב'],['metal','תעשייתי']].map(([k,v])=>`<button class="chip${st0.every(o=>(o.sv||'shell')===k)?' on':''}" data-rc="st" data-f="sv" data-k="${k}">${v}</button>`).join('')}</div>`:''}<label style="margin-top:6px">צבע לכל הכיסאות <small class="cnm">${sts.every(o=>(o.color||'').toLowerCase()===(sts[0].color||'').toLowerCase())?'<bdi>'+esc(colorName(sts[0].color))+'</bdi>':'צבעים שונים'}</small></label>${cpalHTML(c=>sts.every(o=>(o.color||'').toLowerCase()===c),'data-rc="st" data-f="color"','rc_stc',sts[0].color)}`)}
    return h})()+
  rsec('floor','ריצוף',(FLT[r.floor]?.n)||$('rf')?.selectedOptions?.[0]?.textContent||'',`<div class="fgrid">${[...$('rf').options].map(o=>`<button class="fcard${r.floor===o.value?' on':''}" data-rc="fl" data-k="${o.value}" title="${esc(o.textContent)}"><span style="background-color:${FLT[o.value]?`rgb(${FLT[o.value].c})`:'#ddd'};background-image:url(${UI.rs.floor?floorThumb(o.value):''})"></span><b>${esc(o.textContent)}</b></button>`).join('')}</div><div class="chips" style="margin-top:8px"><button class="chip up" data-up="floor">⬆ העלאת מרקם משלי</button></div>${/^u/.test(r.floor)&&S.tex?.[r.floor.slice(1)]?`<label style="margin-top:6px">גודל המרקם בחדר</label><div class="chips">${[30,60,80,120,200].map(v=>`<button class="chip${(S.tex[r.floor.slice(1)].size||80)===v?' on':''}" data-rc="tsz" data-k="${v}">${v} ס״מ</button>`).join('')}</div>`:''}`)+
  rsec('top','משטח עבודה וחיפוי',TOPS[r.topF]?.n||'',`<div class="tgrid">${Object.keys(TOPS).map(k=>`<button class="tcard${r.topF===k?' on':''}" data-rc="top" data-k="${k}"><span style="${UI.rs.top?topStyle(k):''}"></span><b>${esc(TOPS[k].n)}</b></button>`).join('')}</div><div class="chips" style="margin-top:8px"><button class="chip up" data-up="top" data-sc="room">⬆ העלאת מרקם משלי</button></div><label style="margin-top:10px">חיפוי קיר מעל המשטח</label><div class="chips"><button class="chip${r.splash?' on':''}" data-rc="spl">${r.splash?'✓ יש חיפוי':'ללא חיפוי'}</button><button class="chip" data-rc="spo">הגדרות חיפוי: גובה, רוחב וחומר</button></div>`)+
  rsec('backup','גיבוי והעברה','',`<div class="chips"><button class="chip" data-rc="pexp">⬇ ייצוא החדר הזה</button><button class="chip" data-rc="pexpA">⬇ ייצוא כל החדרים</button><button class="chip" data-rc="pimp">⬆ ייבוא קובץ</button></div><p class="note">הקובץ נשמר בתיקיית ההורדות. כדי לפתוח אותו: ⬆ ייבוא קובץ ובוחרים אותו – החדר נוסף כחדר חדש.</p><p class="note">הכל נשמר בדפדפן הזה, אז כדאי לייצא גיבוי מדי פעם.</p>`)+
  rsec('manage','ניהול החדר','',`<div class="chips"><button class="chip" data-rc="smart">✨ סגנונות מוכנים בלחיצה</button><button class="chip" data-rc="reset">איפוס לחדרי הדוגמה</button><button class="chip delc" data-rc="rdel">מחיקת החדר</button></div>`)+
''}
['sel','rset'].forEach(_id=>$(_id).addEventListener('click',e=>{const b=e.target.closest('[data-rc]');if(!b)return;e.stopImmediatePropagation();const r=R(),m=b.dataset.rc,k=b.dataset.k;
  if(m==='g')return growRoom(b.dataset.s,+k);
  if(m==='set')return openSettings(k);if(m==='qsx'){UI.qs=1;saveUI();return renderSel()}if(m==='smart')return openTab('smart');if(m==='reset')return $('rreset').click();if(m==='rdel')return $('rdel').click();if(m==='spo')return selectSplash();
  if(m==='spl'){snap();r.splash=!r.splash;buildSplash();save();renderRoomForm();renderSel();return}if(m==='top'){snap();r.topF=k;r.items.forEach(o=>{if(TOPT.includes(o.t)&&!['table','coffee','desk'].includes(o.t))delete o.topF});buildItems();save();renderRoomForm();renderSel();return}
  if(m==='sz'){const[a,c]=k.split(',').map(Number);snap();r.W=a;r.D=c;r.items.forEach(clamp);(r.wins||[]).forEach(clampWin);all();fitCam();return}
  if(m==='win')return addWin();
  if(m==='tab')return openTab(k);
  if(m==='night'){$('night')?.click();setTimeout(renderSel,0);return}if(m==='pexp'){exportProj(true);return}if(m==='pexpA'){exportProj(false);return}if(m==='fin'){finishRoom();return}if(m==='adm'){openAdmin();return}if(m==='pimp'){$('pimp').click();return}if(m==='lb2'){snap();const set=k==='led'?r.items.filter(o=>o.t==='wall'):k==='inl'?r.items.filter(o=>['glass','smoked'].includes(o.fin)&&['wall','tall'].includes(o.t)):r.items.filter(o=>o.t==='island');const cur=k==='kick'?set.some(o=>o.kick):set.some(o=>o[k]!==false);set.forEach(o=>{o[k]=k==='kick'?(cur?0:1):!cur});buildItems();save();renderSel();return}
  if(m==='l1'){snap();const o=r.items.find(x=>x.id===k);if(o){o.on=!lampOn(o);rebuildOne(o);save();renderSel()}return}
  if(m==='ch'){snap();setCeil(r,+k);return}if(m==='space')return spaceSeats();if(m==='wall'){snap();r.wall=k;buildRoom();save();renderRoomForm();renderSel();return}if(m==='autos'){const isl=r.items.find(o=>o.t==='island');if(isl)autoChairs(isl);return}
  if(m==='cab'||m==='st'||m==='lt'){snap();const f=b.dataset.f,set=m==='cab'?r.items.filter(o=>CABS.includes(o.t)&&o.t!=='panel'):m==='st'?r.items.filter(o=>(f==='sv'?['stool']:['chair','stool']).includes(o.t)):r.items.filter(o=>['lamp','floor','spot','ring'].includes(o.t));
    if(m==='lt'&&f==='on')r.items.forEach(o=>{if(o.t==='wall')o.led=k==='1';if(['glass','smoked'].includes(o.fin))o.inl=k==='1'});set.forEach(o=>{if(f==='fin'&&['glass','smoked'].includes(o.fin))return;if(f==='on')o.on=k==='1';else if(k===''&&(f==='ho'||f==='hl'))delete o[f];else o[f]=k;if(m==='cab'&&f==='color'&&isGl(o)&&!o.vb)o.vb='color';if(f==='sv'){const c2=CAT.find(c=>c.t==='stool'&&(c.p?.sv||'shell')===k);if(c2){o.h=c2.h;o.w=c2.w;o.d=c2.d}}});buildItems();save();renderSel();return}
  if(m==='tsz'){const id=r.floor.slice(1);if(S.tex[id]){S.tex[id].size=+k;buildRoom();save();renderSel()}return}if(m==='fl'){snap();r.floor=k;buildRoom();save();renderRoomForm();renderSel();return}
  snap();if(m==='cc')r.wins.forEach(o=>{if(o.cur)o.cc=+k});if(m==='addcur')r.wins.forEach(o=>{o.cur=o.cur||'linen';o.cc=o.cc||0});buildRoom();buildSplash();save();renderSel()},true));
['sel','rset'].forEach(_id=>$(_id).addEventListener('input',e=>{if(e.target.classList.contains('l1r')){const o=R().items.find(x=>x.id===e.target.dataset.id);if(o){o.lb=+e.target.value;clearTimeout(window._l1T);window._l1T=setTimeout(()=>{rebuildOne(o);save()},90)}return}if(e.target.id!=='rc_lb')return;const v=+e.target.value;R().items.forEach(o=>{if(['lamp','floor','spot','ring'].includes(o.t))o.lb=v});$('rc_lbv').textContent=v+'%';clearTimeout(window._lbT);window._lbT=setTimeout(()=>{buildItems();save()},120)}));
['sel','rset'].forEach(_id=>$(_id).addEventListener('change',e=>{if(!e.target.classList.contains('l1t'))return;const o=R().items.find(x=>x.id===e.target.dataset.id);if(o){snap();o.lt=e.target.value;rebuildOne(o);save()}}));
['sel','rset'].forEach(_id=>$(_id).addEventListener('change',e=>{if(e.target.id!=='rc_n')return;snap();R().name=e.target.value.trim()||'חדר';renderRooms();save();renderSel()}));
['sel','rset'].forEach(_id=>$(_id).addEventListener('change',e=>{if(e.target.id!=='rc_w'&&e.target.id!=='rc_d')return;const r=R(),v=Math.max(150,Math.min(2000,+e.target.value||400));growRoom(e.target.id==='rc_w'?'e':'s',v-(e.target.id==='rc_w'?r.W:r.D))}));
$('rset').addEventListener('toggle',e=>{const d=e.target.closest?.('details[data-rs]');if(!d)return;const id=d.dataset.rs;if(!!UI.rs[id]===d.open)return;if(d.open)UI.rs[id]=1;else delete UI.rs[id];saveUI();if(d.open&&(id==='floor'||id==='top'))renderRS()},true);
$('rset').addEventListener('input',e=>{if(e.target.id==='rc_cabc'||e.target.id==='rc_stc'){const v=e.target.value,r=R(),cb=e.target.id==='rc_cabc';if(!window._cabSnap){snap();window._cabSnap=1}r.items.filter(o=>cb?CABS.includes(o.t)&&o.t!=='panel':['chair','stool'].includes(o.t)).forEach(o=>{o.color=v;if(cb&&isGl(o)&&!o.vb)o.vb='color'});clearTimeout(window._ccT);window._ccT=setTimeout(()=>{buildItems();save()},120);return}if(e.target.id!=='rc_wc')return;const r=R();if(!window._wcSnap){snap();window._wcSnap=1}r.wall=e.target.value;clearTimeout(window._wcT);window._wcT=setTimeout(()=>{buildRoom();save();renderRoomForm()},120)});
$('rset').addEventListener('change',e=>{const id=e.target.id;if(id==='rc_wc'){window._wcSnap=0;buildRoom();save();renderRS()}if(id==='rc_cabc'||id==='rc_stc'){window._cabSnap=0;buildItems();save();renderRS();renderSel();renderList();toast(id==='rc_cabc'?'הצבע הוחל על כל הארונות':'הצבע הוחל על כל הכיסאות')}if(id==='rc_h'){snap();setCeil(R(),+e.target.value||260)}});
function setCeil(r,v){v=Math.max(220,Math.min(400,Math.round(v)));r.H=v;let n=0;r.items.forEach(o=>{if(o.t==='panel'&&o.h>v-(+o.elev||0)){o.h=Math.max(20,v-(+o.elev||0));n++}else if((+o.elev||0)+o.h>v){o.elev=Math.max(0,v-o.h);n++}});if(r.splashTop>v)r.splashTop=v;all();toast('גובה התקרה: '+v+' ס״מ'+(n?` · ${n} פריטים הונמכו כדי להיכנס מתחת לתקרה`:''))}
function clampWin(o){const L=splLen(o.k);o.w=Math.max(40,Math.min(L-10,o.w||100));o.h=Math.max(30,Math.min(WH-5,o.h||120));o.y=Math.max(0,Math.min(WH-5-o.h,o.y||0));o.u=Math.max(o.w/2+4,Math.min(L-o.w/2-4,o.u))}
function addWin(){const r=R(),ws=wins(r);snap();const k=['n','s','w','e'].map(k=>[k,splLen(k)-ws.filter(o=>o.k===k).reduce((a,o)=>a+o.w+60,0)]).sort((a,b)=>b[1]-a[1])[0][0],o={id:uid(),k,u:splLen(k)/2,w:120,y:90,h:130,cur:''};
  const taken=ws.filter(q=>q.k===k);if(taken.length){const L=splLen(k);let best=L/2,bd=-1;for(let u=70;u<L-70;u+=10){const d=Math.min(...taken.map(q=>Math.abs(q.u-u)-q.w/2));if(d>bd){bd=d;best=u}}o.u=best}clampWin(o);ws.push(o);buildRoom();buildSplash();save();selectWin(o.id);toast('נוסף חלון · גררו אותו למקום')}
$('sel').addEventListener('click',e=>{const b=e.target.closest('[data-wn]');if(!b)return;e.stopImmediatePropagation();const r=R(),o=(r.wins||[]).find(q=>q.id===winSel),m=b.dataset.wn,k=b.dataset.k;
  if(m==='close'){winSel=null;return renderSel()}if(m==='add')return addWin();if(!o)return;snap();
  if(m==='k'){o.k=k;o.u=splLen(k)/2}else if(m==='cur'){o.cur=k;if(k&&o.cc==null)o.cc=0}else if(m==='cc')o.cc=+k;else if(m==='pre')Object.assign(o,{std:{w:120,h:130,y:90},big:{w:200,h:150,y:70},door:{w:180,h:225,y:0},high:{w:100,h:50,y:180}}[k]);
  else if(m==='del'){r.wins=r.wins.filter(q=>q!==o);winSel=null;toast('החלון נמחק · Ctrl+Z לביטול')}
  if(r.wins.includes(o))clampWin(o);buildRoom();buildSplash();save();renderSel()},true);

/* ---------- countertop panel ---------- */
const PM2={quartz:1500,taj:2300,calacatta:3600,carrara:2200,statuario:4200,nero:2900,emperador:2600,verde:3300,travertine:2000,granite:1300,greyg:1200,concrete:1800};
function renderTop(box_,it){const r=R(),cur=it.topF||r.topF,tt=r.topT||4,tops=r.items.filter(o=>TOPT.includes(o.t)&&!['table','coffee','desk'].includes(o.t)),m2=tops.reduce((a,o)=>a+(o.w+2)*(o.d+2)/1e4,0),pm=PM2[cur]||2000,isl=r.items.find(o=>o.t==='island');
  box_.innerHTML=`<h2>משטח עבודה <button class="lnk" data-tp="close" style="margin:0">לפרטי הארון</button></h2><p class="note">${esc(TOPS[cur]?.n||'')} · ${tt} ס״מ · בערך ${m2.toFixed(1)} מ״ר</p>`+
  sec('אבן למשטח',TOPS[cur]?.n,`<div class="tgrid">${Object.keys(TOPS).map(k=>`<button class="tcard${cur===k?' on':''}" data-tp="mat" data-k="${k}"><span style="${topStyle(k)}"></span><b>${esc(TOPS[k].n)}</b><small>~${nis(PM2[k]||2000)} למ״ר</small></button>`).join('')}</div>
    <div class="chips" style="margin-top:8px"><button class="chip up" data-up="top" data-sc="room">⬆ העלאת מרקם משלי</button></div><div class="chips" style="margin-top:8px"><button class="chip${it.topF?'':' on'}" data-tp="scope" data-k="all">לכל המטבח</button><button class="chip${it.topF?' on':''}" data-tp="scope" data-k="one">רק לארון הזה</button></div>`,`משטח ${TOPS[cur]?.n}`)+
  sec('עובי',tt+' ס״מ',`<div class="chips">${[2,3,4,6,8].map(v=>`<button class="chip${tt===v?' on':''}" data-tp="tt" data-k="${v}">${v} ס״מ</button>`).join('')}</div>`)+
  (isl?sec('אי המטבח','',`<div class="chips"><button class="chip${isl.wf?' on':''}" data-tp="wf">דופן מפל (Waterfall)</button><button class="chip${isl.cook?' on':''}" data-tp="cook">כיריים באי</button><button class="chip${isl.kick?' on':''}" data-tp="kick">✨ תאורה צפה מתחת לאי</button></div>`):'')+
  sec('חיפוי הקיר מעל המשטח',r.splash?(r.splashTop||148)+' ס״מ':'ללא',`<div class="chips"><button class="chip" data-tp="sp" data-k="148">עד הארונות</button><button class="chip" data-tp="sp" data-k="${WH}">עד התקרה</button><button class="chip" data-tp="spw">לאורך כל הקיר</button><button class="chip" data-tp="spm">חיפוי באותה אבן</button><button class="chip" data-tp="spo">עוד הגדרות…</button></div>`)+
  `<div class="msum"><span>הערכת מחיר משטח (גסה)</span><b class="price">${nis(m2*pm)}</b></div><p class="note" style="margin-top:4px">לפי ${m2.toFixed(1)} מ״ר × ~${nis(pm)} למ״ר כולל התקנה. מחיר אמיתי לפי הצעת ספק.</p>`}
$('sel').addEventListener('click',e=>{const b=e.target.closest('[data-tp]');if(!b)return;e.stopImmediatePropagation();const r=R(),it=r.items.find(i=>i.id===sel),m=b.dataset.tp,k=b.dataset.k;if(!it)return;
  if(m==='close'){topSel=false;return renderSel()}if(m==='spo')return selectSplash();snap();const isl=r.items.find(o=>o.t==='island');
  if(m==='mat'){if(it.topF){it.topF=k}else{r.topF=k;r.items.forEach(o=>{if(TOPT.includes(o.t)&&!['table','coffee','desk'].includes(o.t))delete o.topF})}buildItems();renderRoomForm()}
  else if(m==='scope'){if(k==='one')it.topF=it.topF||r.topF;else{r.topF=it.topF||r.topF;r.items.forEach(o=>{if(TOPT.includes(o.t)&&!['table','coffee','desk'].includes(o.t))delete o.topF})}buildItems()}
  else if(m==='tt'){r.topT=+k;buildItems()}else if(m==='wf'||m==='cook'||m==='kick'){isl[m]=isl[m]?0:1;rebuildOne(isl)}
  else if(m==='sp'){r.splash=true;r.splashTop=+k}else if(m==='spw'){r.splash=true;r.splashSpan=r.splashSpan||{};(splashG.userData.walls||[]).forEach(w=>r.splashSpan[w]=[0,splLen(w),90])}else if(m==='spm'){r.splash=true;delete r.splashF}
  $('rs').checked=!!r.splash;buildSplash();selBox();topSel=true;save();renderSel()},true);

/* ---------- lighting helpers ---------- */
const washT=ctex(64,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);const g2=g.createLinearGradient(0,0,w,0);g2.addColorStop(0,'rgba(0,0,0,1)');g2.addColorStop(.12,'rgba(0,0,0,0)');g2.addColorStop(.88,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=g2;g.fillRect(0,0,w,h)},false);
const washL=ctex(8,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)},false);
function washMat(col,op,tx=washT){return new T.MeshBasicMaterial({map:tx,color:col,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})}
function wash(g,w,d,y0,top,col='#ffd9a8'){const wm=washMat(col,.6,washL),p1=new T.Mesh(new T.PlaneGeometry(w+.5,Math.max(10,-top)),wm);p1.position.set(0,top/2,-d/2+1.9);g.add(p1);
  const p2=new T.Mesh(new T.PlaneGeometry(w+.5,52),washMat(col,.42,washL));p2.rotation.x=-Math.PI/2;p2.position.set(0,top+.35,-d/2+27);g.add(p2)}
function vitrine(g,it,w,h,d,inl){const N=S.night,body=bodyMat(it),t=1.6;box(g,t,h,d-2,body,-w/2+t/2,0,-1);box(g,t,h,d-2,body,w/2-t/2,0,-1);box(g,w,t,d-2,body,0,0,-1);box(g,w,t,d-2,body,0,h-t,-1);
  box(g,w-2*t,h-2*t,1.2,M(it.fin==='smoked'?'#2a2420':'#d9c3a3',{r:.55,map:vwoodT,em:'#ffcf96',ei:inl?(N?.22:.04):0}),0,t,-d/2+1);
  const n=Math.max(1,Math.round(h/36)),gm=M('#dfeae8',{r:.05,op:.45,env:1.5}),pm=M('#f6f3ee',{r:.25}),cm=M('#e9f1f2',{r:.03,op:.5,env:1.6});seed=w*7+h;
  for(let i=0;i<=n;i++){const y=t+i*(h-2*t)/(n+1)*(i?1:0)+(i?0:0);if(i){box(g,w-2*t,.8,d-6,gm,0,y,-1)}const yy=i?y+.8:t;let x=-w/2+t+5;while(x<w/2-t-6){const kind=rnd();if(kind<.4){for(let s2=0;s2<4;s2++)cyl(g,6,5.5,1.1,pm,x+4,yy+s2*1.2,-d/2+9,24);x+=15}else if(kind<.8){cyl(g,2.4,2,9,cm,x+2,yy,-1,16);x+=7}else{const bw=new T.Mesh(new T.SphereGeometry(6,20,10,0,Math.PI*2,0,Math.PI/2),pm);bw.rotation.x=Math.PI;bw.position.set(x+6,yy+6,-1);g.add(bw);x+=15}}}
  const ei=inl?(N?2.6:.7):0,alu=M('#b9bcc0',{r:.3,m:.9,env:1.2}),led=M('#fff',{em:'#ffe7c4',ei,r:.4});
  [-1,1].forEach(a=>{const x=a*(w/2-t-.5);box(g,1,h-2*t-1,1.8,alu,x,t+.5,d/2-5);box(g,.25,h-2*t-2,1.1,led,x-a*.55,t+1,d/2-5);
    if(inl){const pl=new T.Mesh(new T.PlaneGeometry(d-8,h-2*t-2),vwashMat(N?.55:.18));pl.rotation.y=a<0?Math.PI/2:-Math.PI/2;if(a>0)pl.scale.x=-1;pl.position.set(a*(w/2-t-.05),t+1+(h-2*t-2)/2,-1);g.add(pl)}});
  if(inl){const bp=new T.Mesh(new T.PlaneGeometry(w-2*t-2,h-2*t-2),new T.MeshBasicMaterial({color:'#ffd9a8',transparent:true,opacity:N?.22:.06,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));bp.position.set(0,t+1+(h-2*t-2)/2,-d/2+1.75);g.add(bp)}}
let vwT=null;function vwashMat(op){if(!vwT)vwT=ctex(128,8,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,.05)');g.fillStyle=gr;g.fillRect(0,0,w,h)},false);
  return new T.MeshBasicMaterial({map:vwT,color:'#ffd9a8',transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,side:T.DoubleSide})}
function cooktop(g,ck,cw,cd,y,z,gc){const lum=gc?(c=>(.299*c.r+.587*c.g+.114*c.b))(new T.Color(gc)):0,BG2=gc?M(gc,{r:.08,m:.3,env:1.4}):blackGlass(),rm=M(lum>.45?'#6d6e72':'#4b4b4e',{r:.35});box(g,cw,.6,cd,ck==='gas'?M(gc||'#1c1c1e',{r:.4,m:gc&&lum>.45?.6:.3}):BG2,0,y,z);
  if(ck==='gas'){const ir=M('#0d0d0e',{r:.7,m:.4}),br=M('#3b3b3d',{r:.3,m:.8});[[-1,-1,1.2],[1,-1,1],[-1,1,1],[1,1,.8]].forEach(([a,b,s2])=>{const x=a*cw*.24,zz=z+b*cd*.24;cyl(g,5*s2,5.5*s2,1.6,br,x,y+.6,zz,24);cyl(g,2.6*s2,2.6*s2,.8,ir,x,y+2.2,zz,16)});
    for(let i=-1;i<=1;i+=2){box(g,cw-4,1,1.2,ir,0,y+3,z+i*cd*.24);box(g,1.2,1,cd-4,ir,i*cw*.24,y+3,z)}box(g,1.2,1,cd-4,ir,0,y+3,z);return}
  const ring=(x,zz,r)=>{const o=new T.Mesh(new T.RingGeometry(r-.7,r,40),rm);o.rotation.x=-Math.PI/2;o.position.set(x,y+.65,zz);g.add(o)};
  if(ck==='flex'){[-1,1].forEach(a=>{const fx=a*cw*.25,fw=cw*.4,fd=cd*.78;[[fx,z-fd/2,fw,.6],[fx,z+fd/2,fw,.6],[fx-fw/2,z,.6,fd],[fx+fw/2,z,.6,fd]].forEach(([x,zz,ww,dd])=>box(g,ww,.08,dd,rm,x,y+.6,zz));box(g,fw*.6,.06,.4,rm,fx,y+.6,z)});box(g,cw*.5,.1,1.2,M('#222',{em:'#ff5a3c',ei:S.night?.6:.25}),0,y+.62,z+cd/2-3);return}
  if(ck==='down'){box(g,10,.4,cd-6,M('#0c0c0d',{r:.6}),0,y+.4,z);for(let i=0;i<8;i++)box(g,8,.3,.6,M('#6a6c70',{r:.3,m:.8}),0,y+.7,z-cd/2+6+i*(cd-12)/7);[-1,1].forEach(a=>{ring(a*cw*.3,z-cd*.2,7.5);ring(a*cw*.3,z+cd*.2,6.5)});return}
  [[-1,-1,9],[1,-1,7],[-1,1,7],[1,1,9]].forEach(([a,b,r])=>ring(a*cw*.22,z+b*cd*.2,r));box(g,cw*.3,.1,1,M('#222',{em:'#ff5a3c',ei:S.night?.5:.2}),0,y+.62,z+cd/2-3)}
const CK={ind:'אינדוקציה',flex:'אינדוקציה Flex',down:'אינדוקציה עם קולט מובנה',gas:'גז'},OV={glass:'זכוכית שחורה',steel:'נירוסטה',retro:'רטרו'},FV={int:'אינטגרלי (חזית ארון)',bottom:'מקפיא תחתון',french:'דלתות צרפתיות',side:'צד־לצד',single:'דלת אחת',retro:'רטרו',wine:'מקרר יין'},PV={fluted:'עץ פלוטד',slat:'סלאטים אקוסטי',marble:'שיש',stone:'אבן טבעית',micro:'מיקרוסמנט'};
const stoneT=ctex(512,512,(g,w,h)=>{seed=33;g.fillStyle='#3d3a36';g.fillRect(0,0,w,h);let y=0;while(y<h){const rh=18+rnd()*22;let x=-rnd()*40;while(x<w){const rw=40+rnd()*90,v=150+rnd()*70|0;g.fillStyle=`rgb(${v},${v-8|0},${v-20|0})`;g.fillRect(x+1.5,y+1.5,rw-3,rh-3);for(let i=0;i<30;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.12})`;g.fillRect(x+rnd()*rw,y+rnd()*rh,2,2)}x+=rw}y+=rh}});
const microT=ctex(256,256,(g,w,h)=>{seed=44;g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(${rnd()<.5?0:120},${rnd()<.5?0:110},90,${rnd()*.06})`;const r=4+rnd()*26;g.beginPath();g.arc(rnd()*w,rnd()*h,r,0,7);g.fill()}});
function artT(it){const k='art'+it.id+it.color;if(IT[k])return IT[k];seed=[...it.id].reduce((a,c)=>a+c.charCodeAt(0),3)*31;return IT[k]=ctex(256,256*it.h/Math.max(1,it.w),(g,w,h)=>{const P=['#e7dccb','#c9a27e','#8c5a3c','#2f3a45','#d4a24c','#6f7d5c','#f4efe6',it.color];g.fillStyle=P[6];g.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){g.fillStyle=P[Math.floor(rnd()*P.length)];g.globalAlpha=.75+rnd()*.25;g.beginPath();const t=rnd();if(t<.4)g.arc(rnd()*w,rnd()*h,20+rnd()*w*.35,0,7);else if(t<.7){g.ellipse(rnd()*w,rnd()*h,20+rnd()*w*.4,10+rnd()*h*.2,rnd()*3,0,7)}else g.rect(rnd()*w,rnd()*h,30+rnd()*w*.5,10+rnd()*h*.4);g.fill()}g.globalAlpha=1;for(let i=0;i<3000;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.04})`;g.fillRect(rnd()*w,rnd()*h,1,1)}})}

/* ---------- light scenes ---------- */
const SCENES=[{n:'בישול',d:'הכל דולק, אור ניטרלי',f:o=>({on:true,lb:100,lt:'neutral'}),led:true,inl:true,kick:false},{n:'ערב נעים',d:'אור חם ועמום, לד דולק',f:o=>({on:o.t!=='spot',lb:o.t==='lamp'?55:35,lt:'warm'}),led:true,inl:true,kick:true},{n:'אירוח',d:'חם ומואר, הכל מודגש',f:o=>({on:true,lb:80,lt:'warm'}),led:true,inl:true,kick:true},{n:'לילה / סרט',d:'רק לדים ותאורה נסתרת',f:o=>({on:o.t==='floor',lb:20,lt:'warm'}),led:true,inl:true,kick:true}];
function applyScene(i){const sc=SCENES[i],r=R();snap();S.night=true;nightUI();r.items.forEach(o=>{if(LIGHTS.includes(o.t))Object.assign(o,sc.f(o));if(o.t==='wall')o.led=sc.led;if(o.fin==='glass'||o.fin==='smoked')o.inl=sc.inl;if(o.t==='island')o.kick=sc.kick?1:0});buildRoom();buildItems();save();toast(`סצנת תאורה: ${sc.n}`);if(smartOpen())renderSmart()}

/* ---------- auto decor ---------- */
function decorate(){const r=R(),its=r.items,add=[],did=[];snap();wins(r).forEach(o=>{if(!o.cur){o.cur='linen';did.push('וילונות')}});
  const above=(base,ww,hh,el)=>{const g=gaps(base),back={0:'T',180:'B',90:'R',270:'L'}[base.rot];if(g[back].v>40)return null;const[fw,fd]=foot(base);const rot=base.rot;let x=base.x,y=base.y;if(rot===0)y=1.5;else if(rot===180)y=r.D-1.5;else if(rot===90)x=r.W-1.5;else x=1.5;return mk({t:'art',n:'תמונת קיר',w:ww,d:3,h:hh,e:el,c:'#b5654a'},x,y,rot,{price:450})};
  const has=t=>its.some(o=>o.t===t);const sofa=its.find(o=>o.t==='sofa'),bed=its.find(o=>o.t==='bed');
  if(!has('art')){const a=sofa?above(sofa,Math.min(140,sofa.w*.55),80,125):bed?above(bed,Math.min(120,bed.w*.7),65,118):null;if(a){add.push(a);did.push('תמונה מעל ה'+(sofa?'ספה':'מיטה'))}}
  if(sofa&&!has('floor')){const f=mk(CAT.find(c=>c.t==='floor'),null,null,0,{price:690});add.push(f);did.push('מנורה עומדת')}
  if(!has('plant')&&(sofa||bed)){add.push(mk(CAT.find(c=>c.t==='plant'),null,null,0,{price:250}));did.push('עציץ')}
  if(!has('rug')&&(sofa||bed)){const base=sofa?(its.find(o=>o.t==='coffee')||sofa):bed;const rg=mk(CAT.find(c=>c.t==='rug'),base.x,base.y+(bed?bed.d*.15:0),0,{w:bed?240:240,d:bed?170:170,price:890});add.push(rg);did.push('שטיח')}
  if(bed&&!has('night')){[-1,1].forEach(a=>{const n=mk(CAT.find(c=>c.t==='night'),null,null,bed.rot,{price:390});add.push(n)});did.push('שידות לילה')}
  if(!add.length&&!did.length){hist.pop();return toast('החדר כבר מעוצב 👌')}
  add.forEach(o=>{if(o.x==null){const p=findSpot(o);o.x=p[0];o.y=p[1]}clamp(o);its.push(o)});buildRoom();buildItems();buildSplash();save();renderList();toast('נוסף: '+[...new Set(did)].join(', '));if(smartOpen())renderSmart()}

/* ---------- photo → 3D ---------- */
function cropFrac(src,b){return new Promise(res=>{if(!Array.isArray(b)||b.length!==4||b.some(v=>typeof v!=='number'))return res(src);let[x0,y0,x1,y1]=b.map(v=>Math.max(0,Math.min(1,v>1?v/100:v)));if(x1-x0<.05||y1-y0<.05)return res(src);
  const im=new Image();im.onload=()=>{const W=im.width,H=im.height,c=document.createElement('canvas');c.width=Math.round((x1-x0)*W);c.height=Math.round((y1-y0)*H);c.getContext('2d').drawImage(im,x0*W,y0*H,c.width,c.height,0,0,c.width,c.height);res(c.toDataURL('image/png'))};im.onerror=()=>res(src);im.src=src})}
function trimPhoto(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),W=c.width=im.width,H=c.height=im.height,g=c.getContext('2d');g.drawImage(im,0,0);const A=g.getImageData(0,0,W,H).data,ai=(x,y)=>A[(y*W+x)*4+3],tr=[ai(1,1),ai(W-2,1),ai(1,H-2),ai(W-2,H-2)].some(v=>v<200);g.globalCompositeOperation='destination-over';g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';const d=g.getImageData(0,0,W,H).data,px=(x,y)=>{const i=(y*W+x)*4;return[d[i],d[i+1],d[i+2]]};
  const cs=[px(1,1),px(W-2,1),px(1,H-2),px(W-2,H-2)],bg=[0,1,2].map(k=>cs.reduce((a,q)=>a+q[k],0)/4),far=(q,x,y)=>tr?ai(x,y)>60:Math.abs(q[0]-bg[0])+Math.abs(q[1]-bg[1])+Math.abs(q[2]-bg[2])>42;let x0=W,y0=H,x1=0,y1=0,sr=0,sg=0,sb=0,n=0;
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const q=px(x,y);if(far(q,x,y)){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(x>W*.3&&x<W*.7&&y>H*.3&&y<H*.7){sr+=q[0];sg+=q[1];sb+=q[2];n++}}}
  if(x1-x0<20||y1-y0<20){x0=0;y0=0;x1=W-1;y1=H-1}const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
  const hex=n?'#'+[sr,sg,sb].map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join(''):null;res({url:o.toDataURL('image/jpeg',.9),color:hex,ar:o.height/o.width})};im.onerror=rej;im.src=src})}
async function make3D(it,quiet,force){if(!it.img)return;try{const p=await trimPhoto(it.img);it.imgF=p.url;const para=!force&&!['box','art','mirror'].includes(it.t);it.imf=para?0:1;if(p.color&&!quiet)it.color=p.color;if(it.t==='fridge'&&!it.fv&&it.w>=85)it.fv='french';if(!quiet&&p.ar>0&&it.h&&Math.abs(p.ar-it.h/it.w)>.25&&!it._dimsOk){}rebuildOne(it);save();renderSel();if(!quiet)toast(para?'נבנה מודל תלת־ממד בצבע ובסגנון של המוצר · אפשר לעבור ל"מודל מהתמונה" בפאנל':'נוצר מודל תלת־ממד מתמונת המוצר')}catch(e){toast('לא הצלחתי לעבד את התמונה')}}
function photoModel(g,it){const{w,d,h}=it,body=M(it.color,{r:.4,m:0,env:.8});rbox(g,w,h,d-1.5,1.2,body,0,0,-.75);const tx=imgTex(it.imgF);
  const f=new T.Mesh(new T.PlaneGeometry(w-.6,h-.6),new T.MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:.35,roughness:.4,metalness:0,envMapIntensity:.6}));f.position.set(0,h/2,d/2+.05);f.receiveShadow=true;g.add(f)}

/* ---------- realistic render ---------- */
async function realRender(){const ov=$('rr');ov.hidden=false;const im=$('rrImg'),st=$('rrSt');im.removeAttribute('src');st.textContent='מרנדר… 0%';
  const W=stage.clientWidth,H=stage.clientHeight,pr=rn.getPixelRatio(),Q=Math.min(2.5,2400/W),N=40;rn.setPixelRatio(Q);rn.setSize(W,H,false);
  const cw=rn.domElement.width,ch=rn.domElement.height,acc=document.createElement('canvas');acc.width=cw;acc.height=ch;const ag=acc.getContext('2d');
  const sp=sun.position.clone(),ms=sun.shadow.mapSize.x;sun.shadow.mapSize.set(4096,4096);sun.shadow.map?.dispose();sun.shadow.map=null;const oldR=sun.shadow.radius;sun.shadow.radius=2;
  const hid=[selMesh,dimG,triG].filter(Boolean).map(o=>[o,o.visible]);hid.forEach(([o])=>o.visible=false);document.querySelectorAll('.dimL').forEach(d=>d.style.visibility='hidden');
  const lamps=[];scene.traverse(o=>{if((o.isPointLight||o.isSpotLight)&&o.castShadow)lamps.push([o,o.position.clone()])});
  for(let i=0;i<N;i++){const a=i*2.399,rad=Math.sqrt((i+.5)/N);sun.position.set(sp.x+Math.cos(a)*rad*38,sp.y+Math.sin(a)*rad*20,sp.z+Math.sin(a)*rad*38);
    lamps.forEach(([o,p])=>o.position.set(p.x+Math.cos(a)*rad*4,p.y,p.z+Math.sin(a)*rad*4));
    cam.setViewOffset(cw,ch,(((i*.618)%1)-.5),(((i*.382+.5)%1)-.5),cw,ch);rn.render(scene,cam);ag.globalAlpha=1/(i+1);ag.drawImage(rn.domElement,0,0);
    if(i%4===3){st.textContent=`מרנדר… ${Math.round((i+1)/N*100)}%`;await new Promise(r=>setTimeout(r,0))}}
  cam.clearViewOffset();hid.forEach(([o,v])=>o.visible=v);document.querySelectorAll('.dimL').forEach(d=>d.style.visibility='');sun.position.copy(sp);lamps.forEach(([o,p])=>o.position.copy(p));sun.shadow.mapSize.set(ms,ms);sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.radius=oldR;rn.setPixelRatio(pr);resize();dirty=true;
  const out=document.createElement('canvas');out.width=cw;out.height=ch;const og=out.getContext('2d');og.filter='contrast(1.06) saturate(1.08)';og.drawImage(acc,0,0);og.filter='none';
  og.globalCompositeOperation='screen';og.globalAlpha=.22;og.filter=`blur(${Math.round(cw/90)}px) brightness(.9) contrast(1.6)`;og.drawImage(acc,0,0);og.filter='none';og.globalAlpha=1;og.globalCompositeOperation='source-over';
  const vg=og.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.35,cw/2,ch/2,Math.hypot(cw,ch)*.6);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,6,0,.38)');og.fillStyle=vg;og.fillRect(0,0,cw,ch);
  const gr=og.getImageData(0,0,cw,ch),dd=gr.data;seed=5;for(let i=0;i<dd.length;i+=4){const n=(rnd()-.5)*7;dd[i]+=n;dd[i+1]+=n;dd[i+2]+=n}og.putImageData(gr,0,0);
  out.toBlob(b=>{im.src=URL.createObjectURL(b);im._b=b;st.textContent='הרינדור מוכן · צללים רכים, החלקת קצוות ותאורה קולנועית'},'image/png')}
$('rrX').onclick=()=>{$('rr').hidden=true};$('rr').onclick=e=>{if(e.target.id==='rr')$('rr').hidden=true};
$('rrC').onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':$('rrImg')._b})]);toast('התמונה הועתקה – אפשר להדביק בוואטסאפ')}catch(e){toast('הדפדפן לא מאפשר להעתיק תמונה כאן')}};

/* ---------- command palette ---------- */
let cmdSel=0,cmdRes=[];
function cmdItems(){const r=R(),A=[],a=(ic,t,sub,run)=>A.push({ic,t,sub,run});
  a('🧊','מבט תלת־ממד','מצב',()=>setMode('orbit'));a('📐','תוכנית מלמעלה','מצב',()=>setMode('top'));a('🚶','סיור בתוך החדר','מצב',()=>setMode('walk'));
  a(S.night?'☀️':'🌙',S.night?'מצב יום':'מצב לילה','תאורה',()=>$('night').click());a('↶','ביטול פעולה אחרונה','Ctrl+Z',undo);a('✓','סיום חדר · סיכום ומחיר','חדר',finishRoom);a('⬇','ייצוא החדר הזה לקובץ','גיבוי',()=>exportProj(true));a('⬇','ייצוא כל החדרים לקובץ','גיבוי',()=>exportProj(false));if(ADMIN)a('⚙','מחירון והגדרות','מנהל',openAdmin);a('⬆','ייבוא פרויקט מקובץ','גיבוי',()=>{$('pimp').click()});
  a('✨','בדיקה חכמה וציון לחדר','חכם',()=>openTab('smart'));
  a('💡','תאורה אוטומטית','חכם',autoLights);a('⇋','שיקוף החדר','חכם',mirrorRoom);a('🪑','כיסאות לכל השולחנות','חכם',()=>{const x=document.createElement('button');x.dataset.x='chairs';$('t-smart').appendChild(x);x.click();x.remove()});
  a('🧱','חיפוי שיש עד התקרה','חיפוי',()=>{snap();r.splash=true;r.splashTop=WH;buildSplash();save();selectSplash()});a('🧱','הגדרות חיפוי קיר','חיפוי',()=>{r.splash=true;buildSplash();selectSplash()});
  a('💾','שמירת גרסה של החדר','גרסאות',()=>{openTab('smart');document.querySelector('[data-x="ver"]')?.click()});
  a('📸','רינדור מציאותי','צילום',()=>realRender());a('🪴','השלמת עיצוב אוטומטית','חכם',decorate);a('🪟','הוספת חלון','חלונות',addWin);SCENES.forEach((q,i)=>a('💡','סצנת תאורה: '+q.n,q.d,()=>applyScene(i)));a('↔','מילוי רווח עם הפריט הנבחר','מתיחה',()=>fillGap(R().items.find(i=>i.id===sel)));a('▦','הסתרת/הצגת פאנלים','H',togglePanels);a('☑','בחירת כל הפריטים','Ctrl+A',()=>{msel.clear();r.items.forEach(i=>msel.add(i.id));sel=r.items.at(-1)?.id||null;selBox();renderSel();renderList()});
  if(SI().length){a('⧉','העתקת הבחירה','Ctrl+C',copySel);a('🔒','נעילת הבחירה','Ctrl+L',lockSel);a('🗑','מחיקת הבחירה','Delete',()=>del(SI()[0]))}if(clip)a('📋','הדבקה','Ctrl+V',pasteClip);
  STYLES.forEach((st,i)=>a('🎨','סגנון '+st.n,st.d,()=>applyStyle(i)));
  S.rooms.forEach((q,i)=>i!==S.cur&&a('🚪','מעבר ל'+q.name,'חדר',()=>document.querySelector(`#rooms [data-i="${i}"]`).click()));
  r.items.forEach(it=>a('📍',it.name,'בחדר · '+(TYPES[it.t]||''),()=>{select(it.id);focusItem(it)}));
  CAT.forEach(c=>a('＋','הוספת '+c.n,c.g,()=>addItem(mk(c,null,null))));return A}
function openCmd(){$('cmd').hidden=false;$('cmdq').value='';cmdSel=0;cmdRender();$('cmdq').focus()}
function closeCmd(){$('cmd').hidden=true}
function cmdRender(){const q=$('cmdq').value.trim().toLowerCase().split(/\s+/).filter(Boolean),all_=cmdItems();cmdRes=(q.length?all_.filter(x=>q.every(w=>(x.t+' '+x.sub).toLowerCase().includes(w))):all_.slice(0,14)).slice(0,14);cmdSel=Math.min(cmdSel,Math.max(0,cmdRes.length-1));
  $('cmdl').innerHTML=cmdRes.map((x,i)=>`<button data-c="${i}" class="${i===cmdSel?'act':''}"><span class="ic">${x.ic}</span>${esc(x.t)}<small>${esc(x.sub)}</small></button>`).join('')||'<p class="empty">לא נמצא. נסו מילה אחרת.</p>'}
function cmdRun(i){const x=cmdRes[i];if(!x)return;closeCmd();x.run();dirty=true}
$('cmdq').oninput=()=>{cmdSel=0;cmdRender()};
$('cmdq').onkeydown=e=>{if(e.key==='ArrowDown'){cmdSel=Math.min(cmdRes.length-1,cmdSel+1);cmdRender();e.preventDefault()}else if(e.key==='ArrowUp'){cmdSel=Math.max(0,cmdSel-1);cmdRender();e.preventDefault()}else if(e.key==='Enter'){cmdRun(cmdSel)}else if(e.key==='Escape')closeCmd()};
$('cmdl').onclick=e=>{const b=e.target.closest('[data-c]');b&&cmdRun(+b.dataset.c)};$('cmd').onclick=e=>{if(e.target.id==='cmd')closeCmd()};$('cmdB').onclick=openCmd;

/* ---------- loop ---------- */
const tool=$('tool');let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const moving=updCam(dt);let anim=false;for(let i=anims.length-1;i>=0;i--){if(anims[i](now))anim=true;else anims.splice(i,1)}
  if(drag&&triG&&now-triT>110){triT=now;triNeed=true}if(!drag&&triDr)triNeed=true;triDr=!!drag;if(triNeed)refreshTri();
  if(dimDirty||moving){dimDirty=false;dimUpdate()}if(triG&&(moving||triDirty)){triDirty=false;triLabels()}
  if(moving||anim||dirty){rn.render(scene,cam);dirty=false;drawMini()}
  const it=R().items.find(i=>i.id===sel);
  if(it&&!drag&&!marq){const r=R(),its=msel.size>1?SI():[it],cx=its.reduce((a,o)=>a+o.x,0)/its.length,cy=its.reduce((a,o)=>a+o.y,0)/its.length,mt=Math.max(...its.map(o=>o.elev+Math.max(2,o.h))),top=mode==='walk'?Math.min(mt+8,215):mt+8,v=new T.Vector3(cx-r.W/2,top,cy-r.D/2).project(cam),W=stage.clientWidth,H=stage.clientHeight;
    if(v.z<1&&Math.abs(v.x)<1.15&&Math.abs(v.y)<1.3){tool.style.display='flex';const tw=tool.offsetWidth||260;let lo=8,hi=W-8;if(innerWidth>1000&&!document.body.classList.contains('clean')){const sb=$('sel').getBoundingClientRect(),pb=document.querySelector('.pS').getBoundingClientRect();if(sb.width)lo=sb.right+8;hi=pb.left-8}tool.style.left=Math.max(lo+tw/2,Math.min(hi-tw/2,(v.x+1)/2*W))+'px';tool.style.top=Math.max(176,Math.min(H-90,(1-v.y)/2*H-6))+'px';tool.style.transform='translate(-50%,-100%)';$('tdim').dir=its.length>1?'rtl':'ltr';$('tdim').textContent=its.length>1?`${its.length} פריטים`:`${it.w}×${it.d}×${it.h}`;$('tlock').classList.toggle('on',its.every(o=>o.lock));$('tfill').style.display=its.length===1&&RSZ.includes(it.t)?'':'none'}else tool.style.display='none'}
  else tool.style.display='none';
  requestAnimationFrame(frame)}

function emptyHint(){let e=$('emptyH');const n=R().items.length;if(n){if(e)e.hidden=true;return}if(!e){e=document.createElement('div');e.id='emptyH';e.className='emptyH glass';e.innerHTML='<b>החדר עדיין ריק</b><span>בחרו ארון, מכשיר או רהיט מהקטלוג והוא ייכנס לחדר</span><button class="pri" data-eh>לפתיחת הקטלוג</button>';e.querySelector('[data-eh]').onclick=()=>{openTab('cat');if(innerWidth<=1000)$('t-cat').scrollIntoView({block:'start',behavior:'smooth'})};$('stage').appendChild(e)}e.hidden=false}
function all(){renderRooms();renderRoomForm();buildRoom();buildItems();selBox();renderSel();renderList();save();if(smartOpen())renderSmart()}
renderCat();all();setMode('orbit');O.rad=Ot.rad*1.6;O.th=Ot.th-.9;O.ph=.6;nightUI();
requestAnimationFrame(frame);setTimeout(makeThumbs,300);renderDesk();

/* welcome */
const LOGO_SVG='<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lgB2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2d33"/><stop offset="1" stop-color="#111216"/></linearGradient><linearGradient id="lgG2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dcaa"/><stop offset=".55" stop-color="#c9a063"/><stop offset="1" stop-color="#8f6534"/></linearGradient></defs><rect width="40" height="40" rx="11" fill="url(#lgB2)"/><rect x=".6" y=".6" width="38.8" height="38.8" rx="10.4" fill="none" stroke="url(#lgG2)" stroke-opacity=".5" stroke-width="1.2"/><path d="M9 25V14l11-6v11z" fill="url(#lgG2)" fill-opacity=".2"/><path d="M20 19V8l11 6v11z" fill="url(#lgG2)" fill-opacity=".38"/><path d="M9 25l11-6 11 6-11 6z" fill="url(#lgG2)"/><path d="M9 25V14l11-6 11 6v11M20 19V8" fill="none" stroke="url(#lgG2)" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/></svg>';
function welcome(){if(document.querySelector('.wel'))return;const b=PR.biz||{},nm=b.name||'מרחב סטודיו',w=document.createElement('div');w.className='dlg wel';
  w.innerHTML=`<div class="welb" role="dialog" aria-modal="true" aria-labelledby="welT"><button class="welx" data-w="x" aria-label="סגירה">×</button>
  <div class="welh"><div class="welm">${b.logo?`<img src="${esc(b.logo)}" alt="">`:LOGO_SVG}</div><div><small>ברוכים הבאים ל</small><h2 id="welT">${esc(nm)}</h2></div></div>
  <p class="weld">מתכננים חדר בתלת־ממד, מוסיפים ארונות ומכשירים, ובסוף מקבלים תמונות, מידות ומחיר. בלי הרשמה, והכול נשמר אוטומטית.</p>
  <div class="welo">
   <button data-w="demo"><span class="rsi"><svg class="i" viewBox="0 0 24 24"><path d="M12 3 3 8l9 5 9-5z"/><path d="m3 8v8l9 5 9-5V8"/></svg></span><b>להתחיל מהדוגמה</b><small>מטבח מעוצב מוכן, משנים מה שרוצים</small></button>
   <div class="welnew"><span class="rsi"><svg class="i" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/></svg></span><b>חדר ריק במידות שלי</b>
    <div class="welf"><label>רוחב<input id="welW" type="number" inputmode="numeric" value="400" min="150" max="2000"></label><label>אורך<input id="welD" type="number" inputmode="numeric" value="350" min="150" max="2000"></label><span>ס״מ</span></div>
    <button class="pri" data-w="new">יצירת החדר</button></div>
   <button data-w="open"><span class="rsi"><svg class="i" viewBox="0 0 24 24"><path d="M4 7h6l2 2h8v9a2 2 0 0 1-2 2H4z"/></svg></span><b>לפתוח פרויקט שמור</b><small>קובץ ‎.json ששמרתם קודם</small></button>
  </div>
  <ol class="welst"><li><i>1</i>בוחרים פריט בקטלוג</li><li><i>2</i>גוררים ומסדרים בחדר</li><li><i>3</i>״סיום חדר״ – סיכום ומחיר</li></ol><details class="welkb"><summary>קיצורי מקלדת</summary><div class="kbg"><div><kbd>Ctrl+Z</kbd><span>ביטול</span></div><div><kbd>Ctrl+Y</kbd><span>שחזור</span></div><div><kbd>Ctrl+D</kbd><span>שכפול</span></div><div><kbd>Ctrl+C / V</kbd><span>העתקה והדבקה</span></div><div><kbd>Ctrl+G</kbd><span>קיבוץ</span></div><div><kbd>Ctrl+L</kbd><span>נעילה</span></div><div><kbd>Ctrl+K</kbd><span>חיפוש ופעולות</span></div><div><kbd>Ctrl+A</kbd><span>בחירת הכול</span></div><div><kbd>1 / 2 / 3</kbd><span>תלת־ממד / תוכנית / סיור</span></div><div><kbd>Q / E</kbd><span>סיבוב המבט</span></div><div><kbd>+ / −</kbd><span>זום</span></div><div><kbd>H</kbd><span>הסתרת הפאנלים</span></div><div><kbd>Esc</kbd><span>ביטול הבחירה</span></div></div></details></div>`;
  const close=()=>{w.remove();document.removeEventListener('keydown',kd,true);UI.welcomed=1;saveUI()},kd=e=>{if(e.key==='Escape'){e.preventDefault();close()}};document.addEventListener('keydown',kd,true);
  w.onclick=e=>{if(e.target===w)return close();const t=e.target.closest('[data-w]');if(!t)return;const k=t.dataset.w;
    if(k==='new'){const W=Math.max(150,Math.min(2000,+$('welW').value||400)),D=Math.max(150,Math.min(2000,+$('welD').value||350));snap();S.rooms.push({name:'החדר שלי',W,D,floor:'oak',wall:'#ece8e2',topF:'quartz',splash:true,items:[]});S.cur=S.rooms.length-1;sel=null;msel.clear();close();all();fitCam();openTab('cat');toast('החדר נוצר · בחרו פריט מהקטלוג כדי להוסיף אותו');return}
    if(k==='open'){close();$('pimp').click();return}close()};
  w.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('.welf')){e.preventDefault();w.querySelector('[data-w="new"]').click()}});
  document.body.appendChild(w);setTimeout(()=>w.querySelector('[data-w="demo"]').focus(),30)}
if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.claude&&!DSK)navigator.serviceWorker.register('sw.js').catch(()=>{});
$('helpB').onclick=welcome;
/* designers: who is planning today */
const AVC=['#b8864f','#5f7d6a','#6b6f9e','#a25d5d','#3f6f8a','#8a6f3f','#7a5a86','#4f7f7a'];
const sgs=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};
const pinH=p=>{let h=2166136261>>>0,t='merhav|'+p;for(let r=0;r<3;r++)for(let i=0;i<t.length;i++){h^=t.charCodeAt(i)+r;h=Math.imul(h,16777619)>>>0}return 'p'+h.toString(36)};
const ini=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('')||'?';
const avHTML=d=>`<span class="av" style="background:${AVC[(d.c||0)%AVC.length]}">${esc(ini(d.name))}</span>`;
function whoChip(){const b=$('whoB');if(!b)return;b.innerHTML=ME?`${avHTML(ME)}<span>${esc(ME.name)}</span>`:`<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><span>מעצבים</span>`;b.title=ME?`${ME.name} · החלפת מעצב`:'פרופיל לכל מעצב'}
function useDesigner(id){DS.cur=id;saveDS();sgs('hd3whoOk',id||'-');if(id!==(ME?.id||'')){try{ST.set(SKEY,JSON.stringify(S))}catch(e){}location.reload();return true}return false}
function whoScreen(mode){document.querySelector('.who')?.closest('.dlg')?.remove();const forced=mode==='start',b=PR.biz||{},w=document.createElement('div');w.className='dlg whod';
  const card=d=>{const at=d.at?new Date(d.at).toLocaleDateString('he-IL'):'';return `<div class="whoc${d.id===ME?.id?' on':''}"><button type="button" class="whop" data-who="${esc(d.id)}">${avHTML(d)}<b>${esc(d.name)}</b><small>${d.n?d.n+' פרויקטים':'עוד אין פרויקטים'}${at?' · '+at:''}${d.pin?' · 🔒':''}</small></button><button type="button" class="whom" data-wm="${esc(d.id)}" aria-label="אפשרויות עבור ${esc(d.name)}" title="שינוי שם, קוד או מחיקה">⋯</button></div>`};
  const draw=()=>{w.innerHTML=`<div class="welb who" role="dialog" aria-modal="true" aria-labelledby="whoT">${forced?'':'<button class="welx" data-wx aria-label="סגירה">×</button>'}
   <div class="welh"><div class="welm">${b.logo?`<img src="${esc(b.logo)}" alt="">`:LOGO_SVG}</div><div><small>${esc(b.name||'מרחב סטודיו')}</small><h2 id="whoT">${DS.list.length?'מי מתכנן היום?':'ברוכים הבאים'}</h2></div></div>
   ${DS.list.length?`<div class="whol">${DS.list.map(card).join('')}</div>`:`<p class="weld">לכל מעצב יש פרופיל משלו, עם הפרויקטים שלו בלבד. כתבו את השם שלכם כדי להתחיל.</p>`}
   <form class="whon" autocomplete="off"><b>${DS.list.length?'מעצב חדש':'הפרופיל שלי'}</b><div class="welf"><label>שם<input id="who_n" maxlength="40" placeholder="למשל: דנה לוי" required></label><label>קוד אישי (לא חובה)<input id="who_p" inputmode="numeric" type="password" maxlength="8" placeholder="4 ספרות"></label><button class="pri" type="submit">${DS.list.length?'הוספה':'התחלה'}</button></div></form>
   <p class="note whonote">${DSK?'הפרויקטים של כל מעצב נשמרים בתיקייה משלו: <b>מסמכים › מרחב סטודיו › מעצבים</b>.':'הפרויקטים נשמרים במחשב הזה, בנפרד לכל מעצב.'} הקוד האישי מונע פתיחה בטעות של פרופיל של מישהו אחר.</p>
   ${!forced&&!DS.list.length?'':''}</div>`;
   const f=w.querySelector('.whon');f.onsubmit=e=>{e.preventDefault();const n=$('who_n').value.trim().replace(/\s+/g,' ');if(!n){$('who_n').focus();return}
    if(DS.list.some(d=>d.name===n)){toast('כבר יש מעצב בשם הזה');$('who_n').select();return}
    const pv=$('who_p').value.trim();if(pv&&!/^\d{4,8}$/.test(pv)){toast('הקוד צריך להיות 4 עד 8 ספרות');$('who_p').focus();return}
    const id='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),d={id,name:n,c:DS.list.length,pin:pv?pinH(pv):'',n:0,at:0};
    if(!DS.list.length&&!ME){const old=ST.get('hd3');if(old){try{ST.set('hd3:'+id,old);d.n=(JSON.parse(old).rooms||[]).length;d.at=Date.now()}catch(e){}}}
    DS.list.push(d);if(!useDesigner(id)){w.remove();whoChip()}};
   setTimeout(()=>(w.querySelector('.whoc.on .whop')||w.querySelector('.whop')||$('who_n'))?.focus(),50)};
  const unlock=async d=>{if(!d.pin)return true;const v=await ask({title:`הקוד של ${d.name}`,ph:'קוד אישי',type:'password',ok:'כניסה',max:8});if(v===null)return false;if(pinH(v.trim())!==d.pin){toast('הקוד לא נכון');return false}return true};
  w.addEventListener('click',async e=>{if(e.target.closest('[data-wx]')){w.remove();return}
   const pb=e.target.closest('[data-who]');if(pb){const d=DS.list.find(x=>x.id===pb.dataset.who);if(!d)return;if(d.id===ME?.id&&!forced){w.remove();return}if(!await unlock(d))return;if(!useDesigner(d.id)){w.remove();whoChip()}return}
   const mb=e.target.closest('[data-wm]');if(mb){const d=DS.list.find(x=>x.id===mb.dataset.wm);if(!d)return;whoMenu(d,mb,unlock,draw)}});
  draw();document.body.appendChild(w);
  if(!forced){const kd=e=>{if(e.key==='Escape'&&document.body.contains(w)&&!document.querySelector('.dlg:not(.whod)')){w.remove();document.removeEventListener('keydown',kd)}};document.addEventListener('keydown',kd)}}
function whoMenu(d,anchor,unlock,draw){document.querySelector('.whomenu')?.remove();const m=document.createElement('div');m.className='whomenu';m.innerHTML=`<button data-a="ren">שינוי שם</button><button data-a="pin">${d.pin?'שינוי או הסרה של הקוד':'הוספת קוד אישי'}</button><button data-a="del" class="dan">מחיקת המעצב והפרויקטים שלו</button>`;
  anchor.closest('.whoc').appendChild(m);const off=e=>{if(!m.contains(e.target)&&e.target!==anchor){m.remove();document.removeEventListener('pointerdown',off,true)}};setTimeout(()=>document.addEventListener('pointerdown',off,true),0);
  m.onclick=async e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;m.remove();if(!await unlock(d))return;
   if(a==='ren'){const v=await ask({title:'שינוי שם',val:d.name,ok:'שמירה',max:40});if(v&&v.trim()){d.name=v.trim().replace(/\s+/g,' ');saveDS();if(d.id===ME?.id){ME.name=d.name;whoChip()}draw()}}
   else if(a==='pin'){const v=await ask({title:`קוד אישי ל${d.name}`,text:'4 עד 8 ספרות. השאירו ריק כדי להסיר את הקוד.',type:'password',ph:'קוד חדש',ok:'שמירה',max:8});if(v===null)return;const t=v.trim();if(t&&!/^\d{4,8}$/.test(t)){toast('הקוד צריך להיות 4 עד 8 ספרות');return}d.pin=t?pinH(t):'';saveDS();toast(t?'הקוד נשמר':'הקוד הוסר');draw()}
   else if(a==='del'){const v=await ask({title:`למחוק את ${d.name}?`,text:`כל הפרויקטים של ${d.name} יימחקו${DSK?' (הקובץ עובר לתיקיית "נמחקו")':''}. כדי לאשר, כתבו את השם.`,ph:d.name,ok:'מחיקה'});if(v===null)return;if(v.trim()!==d.name){toast('השם לא תואם, לא נמחק');return}
    DS.list=DS.list.filter(x=>x!==d);ST.del('hd3:'+d.id);if(d.id===ME?.id){DS.cur='';saveDS();location.reload();return}saveDS();toast('המעצב נמחק');draw()}}}
$('whoB')?.addEventListener('click',()=>whoScreen('switch'));whoChip();
const WHO_AT_START=(()=>{const ok=sgs('hd3whoOk');if(ok&&ok===(ME?.id||'-'))return false;if(!DS.list.length)return !!(DSK||CO);if(!ME)return true;return DS.list.length>1||!!ME.pin})();
if(WHO_AT_START)setTimeout(()=>whoScreen('start'),300);
else if(/[?&]welcome/.test(location.search)||(FIRST&&(!UI.welcomed||ME)&&!navigator.webdriver))setTimeout(welcome,600);

/* desktop: tell the app we started fine (an update that fails to start is rolled back), and show update notices */
if(DSK){try{DSK.onUpdate?.(d=>toast(d.kind==='ready'?'גרסה חדשה של מרחב סטודיו ירדה ✓ היא תיכנס בפתיחה הבאה':'יש גרסה חדשה של מרחב סטודיו שדורשת התקנה מחדש'));DSK.ready?.()}catch(e){}}
/* capabilities */
(async()=>{const use=window.claude?.use;if(!use)return;
  try{DESK=await use('desktop')}catch(e){}renderDesk();
  if(DESK?.app?.dock){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const im=new Image();im.onload=()=>{g.drawImage(im,0,0,256,256);DESK.app.dock.setIcon(c.toDataURL('image/png')).catch(()=>{})};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(LOGO_SVG.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" '))}
  try{SAMPLE=await use('sample')}catch(e){}if(!SAMPLE)$('ipaste').textContent='או הדביקו כאן (Ctrl+V) את הטקסט מעמוד המוצר, והמידות והמחיר יזוהו'})();
}
