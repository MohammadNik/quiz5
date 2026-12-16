// آزمون کلاسی (چندمعلمه) — Google Apps Script Web App (نسخه درس ← آزمون)
// Deploy: Deploy > Manage deployments > Edit > New version (همان URL قبلی)
// داده‌ها: subjects_v3 (تکه‌تکه)، teach_v1 (دسته‌ها و فیلم‌های آموزش، تکه‌تکه)، history_v1 (تکه‌تکه، فقط افزودنی)، students_v1
// مهاجرت: exams_v2 قدیمی (آزمون ← درس) در اولین اجرا به subjects_v3 (درس ← آزمون) تبدیل می‌شود؛
// exams_v2، تاریخچه و وضعیت/نمره‌ها دست‌نخورده می‌مانند و کلید وضعیت هر آزمون مهاجرت‌کرده همان قبلی است.
var TEACHER_KEY = "110112";
var TENANT_ID = 'main';
var AUTH = null;
function tenantSuffix_(){ return TENANT_ID==='main' ? '' : '_t_'+TENANT_ID; }
function subjectsKey_(){ return 'subjects_v3'+tenantSuffix_(); }
function studentsKey_(){ return 'students_v1'+tenantSuffix_(); }
function teachKey_(){ return 'teach_v1'+tenantSuffix_(); }
function historyKey_(){ return 'history_v1'+tenantSuffix_(); }
function masterKey_(){ return propGet_('master_key_v1') || TEACHER_KEY; }
function getTeachers(){ var raw=propGet_('teachers_v1'); if(!raw) return []; try{return JSON.parse(raw)||[];}catch(e){return [];} }
function saveTeachers(t){ propSet_('teachers_v1', JSON.stringify(t)); }
function mainProfile_(){ var raw=propGet_('main_profile_v1'); var d={name:'',className:'کلاس پنجم (ب)'}; if(!raw) return d; try{var o=JSON.parse(raw)||{}; return {name:String(o.name||''),className:String(o.className||d.className)};}catch(e){return d;} }
function profileForTenant_(tenantId){
  if(!tenantId||tenantId==='main') return mainProfile_();
  var ts=getTeachers();
  for(var i=0;i<ts.length;i++) if(ts[i].id===tenantId)
    return {name:String(ts[i].name||''), className:String(ts[i].className||'')||'آزمون کلاسی'};
  return {name:'',className:'آزمون کلاسی'};
}
function authAdmin_(key){
  key=String(key||'');
  if (key && key===masterKey_()){ var mp=mainProfile_(); return {role:'super', tenantId:'main', name:mp.name||'مدیر اصلی', className:mp.className}; }
  var ts=getTeachers();
  for (var i=0;i<ts.length;i++) if (ts[i].key===key && !ts[i].disabled)
    return {role:'teacher', tenantId:ts[i].id, name:ts[i].name, className:String(ts[i].className||'')||'آزمون کلاسی'};
  return null;
}
function studentsOf_(tenantId){
  var keep=TENANT_ID; TENANT_ID=tenantId;
  var st=getStudents(); TENANT_ID=keep; return st;
}
function findStudentTenant_(code){
  var main=getStudents();
  if (main[code]) return {tenantId:'main', name:main[code]};
  var ts=getTeachers();
  for (var i=0;i<ts.length;i++){
    if (ts[i].disabled) continue;
    var st=studentsOf_(ts[i].id);
    if (st[code]) return {tenantId:ts[i].id, name:st[code]};
  }
  return null;
}
function codeTakenElsewhere_(code){
  var keep=TENANT_ID, ts=getTeachers(), found=false;
  var all=['main']; for(var i=0;i<ts.length;i++) all.push(ts[i].id);
  for (var j=0;j<all.length;j++){ if(all[j]===keep) continue;
    if (studentsOf_(all[j])[code]) found=true; }
  TENANT_ID=keep; return found;
}
function cleanDevice_(d){ return String(d||'').replace(/[<>]/g,'').substr(0,120); }
function cleanTimes_(t){
  var out={}; if(!t) return out;
  for (var k in t){ var v=parseFloat(t[k]); if(v>=0&&v<=3600) out[k]=Math.round(v*10)/10; }
  return out;
}
function speedOf_(times){
  var vals=[]; for(var k in (times||{})) vals.push(times[k]);
  if(!vals.length) return {totalTime:null,avgTime:null};
  var tot=0; for(var i=0;i<vals.length;i++) tot+=vals[i];
  return {totalTime:Math.round(tot), avgTime:Math.round(tot/vals.length*10)/10};
}
var EXAM_ID = "quiz5-jozvat-1";
var SEED_STUDENTS = {
  "2321":"امیرمهدی رستمی","2280":"امیرعلی رسولی","2409":"امیرعلی رضایی","7051":"علی‌اصغر رمضانی",
  "4359":"محمداسماعیل رمضانی","2847":"مهرسام زارع","8989":"آرتین شهانی","3807":"آرش شیرزاد",
  "3315":"محمدامیر صداقت","8926":"محمد علی‌اکبری","1564":"بنیامین علی‌نیا","6861":"امیرمهدی فرهادی",
  "4397":"ارسلان محمدی","4059":"احمدرضا مرکان","8888":"ابوالفضل مفرد","6583":"ویهان ملکی",
  "7989":"پارسا موسوی","2698":"علیسان نوایی فر","5517":"عرفان نوبری","8899":"ارشان نودهی",
  "6066":"امیرعلی نودهی پدر محمد","7534":"امیرعلی نودهی پدر محمدرضا","1843":"بنیامین نودهی",
  "3569":"عرفان نودهی","1936":"رادین ولیپور","5968":"تست ۱","1646":"تست ۲","2764":"تست ۳","8211":"تست ۴","7316":"تست ۵"
};
var SEED_SUBJECTS = [
  {id:"فارسی",name:"فارسی",icon:"📖"},{id:"علوم",name:"علوم",icon:"🔬"},
  {id:"مطالعات",name:"مطالعات",icon:"🌍"},{id:"هدیه",name:"هدیه",icon:"🌙"}
];
var SEED_QUESTIONS = {"فارسی": [{"id": "0", "q": "متن درس «چنار و کدوبن» از کیست؟", "options": ["سعدی شیرازی", "حافظ شیرازی", "ناصر خسرو", "فردوسی طوسی"], "answer": 2, "lesson": 5}, {"id": "1", "q": "چنار گفت چند ساله است؟", "options": ["پنجاه سال", "صد سال", "دویست سال", "سیصد سال"], "answer": 2, "lesson": 5}, {"id": "2", "q": "بوتهٔ کدو در چند روز از چنار برتر و بلندتر شد؟", "options": ["یک سال تمام", "بیست روز", "دوازده روز", "سی روز"], "answer": 1, "lesson": 5}, {"id": "3", "q": "معنی «کاهلی» چیست؟", "options": ["سستی و تنبلی", "شادی و نشاط", "قدرت و توانایی", "زرنگی و چابکی"], "answer": 0, "lesson": 5}, {"id": "4", "q": "«باد مهرگان» یعنی چه؟", "options": ["باد بهاری", "باد تابستانی", "باد پاییزی", "باد زمستانی"], "answer": 2, "lesson": 5}, {"id": "5", "q": "حکایت «زیرکی» از کدام کتاب انتخاب و بازنویسی شده است؟", "options": ["جوامع‌الحکایات", "شاهنامهٔ فردوسی", "کلیله و دمنه", "گلستان سعدی"], "answer": 0, "lesson": 5}, {"id": "6", "q": "حاکم از همهٔ چه کسانی پرسید؟", "options": ["جارچیان شهر", "سربازان شهر", "طبیبان شهر", "بازرگانان شهر"], "answer": 2, "lesson": 5}, {"id": "7", "q": "شعر «ای ایران» اثر کیست؟", "options": ["اسدالله شعبانی", "علی‌اکبر دهخدا", "محمد دهریزی", "حسین گل‌گلاب"], "answer": 3, "lesson": 6}, {"id": "8", "q": "معنی «مهر خاوران» در سرود ملی چیست؟", "options": ["ستارهٔ صبحگاهی", "خورشید مشرق‌زمین", "ماه روشن مشرق‌زمین", "نور ماه در آسمان"], "answer": 1, "lesson": 6}, {"id": "9", "q": "«پاینده» یعنی چه؟", "options": ["استوار و جاویدان", "دور و دست‌نیافتنی", "گذرا و ناپایدار", "ضعیف و ناتوان"], "answer": 0, "lesson": 6}, {"id": "10", "q": "خاک ایران از چه چیزی گرامی‌تر است؟", "options": ["از کوه و دشت", "از زر و سیم", "از درخت و گل", "از آب و هوا"], "answer": 1, "lesson": 6}, {"id": "11", "q": "«عنبر نسیم» یعنی چه؟", "options": ["پر از گل", "باد سرد", "خوش‌بو", "روشن"], "answer": 2, "lesson": 6}, {"id": "12", "q": "مخالف «خاوران» چیست؟", "options": ["مشرق‌زمین", "جنوب غربی", "شمال شرقی", "باختران"], "answer": 3, "lesson": 6}, {"id": "13", "q": "«گهر» مخفف چیست؟", "options": ["گوهر", "گل سرخ", "گردن‌بند", "گندم‌زار"], "answer": 0, "lesson": 6}, {"id": "14", "q": "بیت «چو ایران نباشد، تن من مباد» سرودهٔ کیست؟", "options": ["گل‌گلاب", "فردوسی", "ناصر خسرو", "دهخدا"], "answer": 1, "lesson": 8}, {"id": "15", "q": "کوروش کدام سلسله را در ایران بنیان نهاد؟", "options": ["صفویان", "قاجاریان", "ساسانیان", "هخامنشی"], "answer": 3, "lesson": 8}, {"id": "16", "q": "متن درس «آوازی برای وطن» نوشتهٔ کیست؟", "options": ["محمد دهریزی", "احمد بهمنیار", "محمد میرکیانی", "اسدالله شعبانی"], "answer": 0, "lesson": 8}, {"id": "17", "q": "اسکندر از کدام سمت به ایران حمله کرد؟", "options": ["جنوب شرقی", "شمال غربی", "خاور دور", "باختر"], "answer": 3, "lesson": 8}, {"id": "18", "q": "معنی «بوم و بر» چیست؟", "options": ["دریای بزرگ", "کوه بلند", "باغ و بوستان", "سرزمین"], "answer": 3, "lesson": 8}, {"id": "19", "q": "آریوبرزن با شمار اندکی از سپاهیان به چه چیزی یورش برد؟", "options": ["کاخ بزرگ کوروش", "سپاه عظیم دشمن", "شهر مقدونیه", "سپاهیان خودی"], "answer": 1, "lesson": 8}], "علوم": [{"id": "20", "q": "رنگین‌کمان چگونه تشکیل می‌شود؟", "options": ["نور خورشید به ذره‌های آب می‌تابد و به رنگ‌های سازنده‌اش تجزیه می‌شود", "نور ماه در آسمان به ذره‌های آب می‌تابد و به رنگ‌های سازنده‌اش تجزیه می‌شود", "ابرهای آسمان خودشان رنگی می‌شوند و نور را در هوا پخش می‌کنند", "باد رنگ‌های نور خورشید را در آسمان از هم جدا و پخش می‌کند"], "answer": 0, "lesson": 3}, {"id": "21", "q": "چرا همیشه رنگین‌کمان در آسمان نیست؟", "options": ["چون رنگین‌کمان فقط در شب و هنگام تابش ماه دیده می‌شود", "چون ابرها همیشه جلوی نور خورشید و ذره‌های آب را می‌گیرند", "چون باد ذره‌های آب و رنگ‌های نور را از آسمان می‌برد", "چون همیشه رطوبت کافی و ذره‌های آب در هوا وجود ندارد"], "answer": 3, "lesson": 3}, {"id": "22", "q": "برای درست کردن رنگین‌کمان باید کجا بایستیم؟", "options": ["رو به خورشید", "داخل خانه", "زیر سایهٔ درخت", "پشت به خورشید"], "answer": 3, "lesson": 3}, {"id": "23", "q": "نوری که از خورشید به زمین می‌رسد از چه رنگ‌هایی تشکیل شده است؟", "options": ["فقط قرمز، آبی، زرد، سبز و بنفش", "سفید، سیاه، خاکستری، قهوه‌ای و صورتی", "قرمز، نارنجی، زرد، سبز، آبی، نیلی، بنفش", "قرمز، نارنجی، زرد، سبز، آبی، خاکستری، سیاه"], "answer": 2, "lesson": 3}, {"id": "24", "q": "در آزمایشگاه نور را به وسیلهٔ چه چیزی می‌توان تجزیه کرد؟", "options": ["شیشهٔ رنگی", "منشور", "ذره‌بین", "آینه"], "answer": 1, "lesson": 3}, {"id": "25", "q": "کانون عدسی چیست؟", "options": ["نقطه‌ای که نور خورشید در آن جمع می‌شود", "سایه‌ای که عدسی روی کاغذ می‌اندازد", "لبهٔ بیرونی عدسی و قاب آن", "نقطه‌ای که نور خورشید از عدسی دور می‌شود"], "answer": 0, "lesson": 3}, {"id": "26", "q": "اگر نقطهٔ نورانی تشکیل‌شده توسط عدسی را مدت طولانی روی کاغذ ثابت نگه داریم چه می‌شود؟", "options": ["کاغذ رنگی می‌شود", "هیچ اتفاقی نمی‌افتد", "کاغذ می‌سوزد", "کاغذ خیس می‌شود"], "answer": 2, "lesson": 3}, {"id": "27", "q": "فسیل‌ها در بین چه سنگ‌هایی محفوظ می‌مانند؟", "options": ["سنگ‌های رسوبی", "سنگ‌های آتشفشانی", "سنگ‌های دگرگونی", "سنگ‌های آذرین"], "answer": 0, "lesson": 4}, {"id": "28", "q": "فسیل چیست؟", "options": ["آثار و بقایای به‌جا مانده از گیاهان و جانوران پس از گذشت سال‌ها", "آثار و بقایای گیاهان و جانوران امروزی که روی زمین مانده‌اند", "رد پای انسان‌های امروزی روی گل و خاک نرم", "سنگ‌های قدیمی کوه‌ها که از رسوب‌ها ساخته شده‌اند"], "answer": 0, "lesson": 4}, {"id": "29", "q": "چرا از قسمت‌های نرم بدن جانداران فسیل تشکیل نمی‌شود؟", "options": ["چون قسمت‌های نرم بدن در آب حل می‌شوند و به سنگ تبدیل می‌شوند", "چون قسمت‌های نرم بدن سنگین‌اند و زیر رسوب‌ها فرو می‌روند", "چون قسمت‌های نرم بدن بسیار کوچک‌اند و در رسوب جا نمی‌شوند", "چون قسمت‌های نرم بدن با گذشت زمان از بین می‌رود و تجزیه می‌شود"], "answer": 3, "lesson": 4}, {"id": "30", "q": "کدام قسمت‌های بدن جاندار در فسیل باقی می‌ماند؟", "options": ["چشم، گوش و دیگر قسمت‌های نرم", "قسمت‌های سخت مانند استخوان، دندان و صدف", "قسمت‌های نرم مانند پوست، گوشت و چشم", "پوست، مو و قسمت‌های نرم بدن"], "answer": 1, "lesson": 4}, {"id": "31", "q": "خزندگان بزرگی مانند دایناسورها حدود چند میلیون سال پیش از بین رفتند؟", "options": ["۱۰۰ میلیون سال", "۱۰ میلیون سال", "۶۵ میلیون سال", "۵ میلیون سال"], "answer": 2, "lesson": 4}, {"id": "32", "q": "چرا از جانداران خشکی فسیل کمتری تشکیل می‌شود؟", "options": ["چون خشکی همیشه سرد است و بدن جان‌داران مرده خیلی زود یخ می‌زند", "چون در خشکی رسوب‌گذاری بسیار زیاد است و بدن جان‌دار مرده در مدت کوتاهی زیر خاک پنهان می‌شود", "چون در خشکی شرایط رسوب‌گذاری کمتر است و بدن جان‌دار مرده توسط جانداران دیگر خورده یا تجزیه می‌شود", "چون در خشکی سنگ رسوبی فراوان است و بدن جان‌دار مرده سالم می‌ماند"], "answer": 2, "lesson": 4}, {"id": "33", "q": "در بین موجودات زنده تعداد کدام بیشتر از سایر جانداران است؟", "options": ["پرندگان", "ماهی‌ها", "پستانداران", "حشرات"], "answer": 3, "lesson": 4}, {"id": "34", "q": "ماهیچه چگونه باعث حرکت استخوان می‌شود؟", "options": ["ماهیچه خون را به استخوان می‌رساند و آن را حرکت می‌دهد", "وقتی ماهیچه کوتاه می‌شود، استخوانی را که به آن وصل است می‌کشد", "ماهیچه با بلند شدن، استخوانی را که به آن وصل است هل می‌دهد", "ماهیچه استخوان را می‌چرخاند و آن را از مفصل جدا می‌کند"], "answer": 1, "lesson": 5}, {"id": "35", "q": "ماهیچهٔ قلب چه کاری انجام می‌دهد؟", "options": ["استخوان‌های بدن را حرکت می‌دهد", "خون را در رگ‌ها به جریان درمی‌آورد", "غذا را در معده گوارش می‌دهد", "هوا را وارد شش‌ها می‌کند"], "answer": 1, "lesson": 5}, {"id": "36", "q": "اسکلت از چه چیزی تشکیل شده است؟", "options": ["مجموع ماهیچه‌های بدن", "مجموع رگ‌های بدن", "مجموع مفصل‌های بدن", "مجموع استخوان‌ها"], "answer": 3, "lesson": 5}, {"id": "37", "q": "تعداد استخوان‌های بدن ما چقدر است؟", "options": ["بیش از ۲۰۰ عدد", "دقیقاً ۵۰ عدد", "کمتر از ۱۰۰ عدد", "بیش از ۵۰۰ عدد"], "answer": 0, "lesson": 5}, {"id": "38", "q": "مفصل چیست؟", "options": ["قسمت نرم بدن که استخوان‌ها را می‌پوشاند", "داخل استخوان که مغز آن قرار دارد", "جایی که دو استخوان به هم وصل شده‌اند", "پوشش روی ماهیچه‌های بدن"], "answer": 2, "lesson": 5}, {"id": "39", "q": "پزشکان سفارش می‌کنند هر فرد روزانه چند لیوان شیر بنوشد؟", "options": ["سه لیوان", "یک لیوان", "نیم لیوان", "دو لیوان"], "answer": 1, "lesson": 5}], "مطالعات": [{"id": "40", "q": "سرچشمهٔ اصلی آب شیرین مورد نیاز انسان چیست؟", "options": ["برف و باران", "دریا و اقیانوس", "باد و طوفان", "خاک و سنگ"], "answer": 0, "lesson": 6}, {"id": "41", "q": "قنات چیست؟", "options": ["رودخانهٔ زیرزمینی که آب آن از دریا به خشکی و شهرها جاری می‌شود", "تونل زیرزمینی که آب در آن خودبه‌خود از مناطق پرآب به نواحی کم‌آب جاری می‌شود", "چاه عمیقی که آب آن با دلو از زیر زمین بالا کشیده می‌شود", "چشمهٔ بزرگی که آب آن از کوه به دشت سرازیر می‌شود"], "answer": 1, "lesson": 6}, {"id": "42", "q": "اولین کسانی که با کندن قنات از آب‌های زیرزمینی استفاده کردند چه کسانی بودند؟", "options": ["چینی‌های باستان", "رومیان باستان", "مصریان باستان", "ایرانیان"], "answer": 3, "lesson": 6}, {"id": "43", "q": "کدام رود ایران به خلیج فارس می‌ریزد؟", "options": ["اروندرود", "زاینده‌رود", "سفیدرود", "اترک"], "answer": 0, "lesson": 6}, {"id": "44", "q": "رود کارون از کدام شهر عبور می‌کند؟", "options": ["اصفهان", "مشهد", "اهواز", "تهران"], "answer": 2, "lesson": 6}, {"id": "45", "q": "میزان متوسط بارندگی سالانه در ایران چقدر است؟", "options": ["دقیقاً ۱۰۰۰ میلی‌متر", "کمتر از ۵۰ میلی‌متر", "کمتر از ۲۵۰ میلی‌متر", "بیشتر از ۵۰۰ میلی‌متر"], "answer": 2, "lesson": 6}, {"id": "46", "q": "مهم‌ترین منبع آب شیرین چیست؟", "options": ["رودها", "قنات‌ها", "دریاها", "چاه‌ها"], "answer": 0, "lesson": 6}, {"id": "47", "q": "همهٔ کالاهایی که استفاده می‌کنیم از چه چیزی به دست می‌آیند؟", "options": ["کارخانه‌های بزرگ", "منابع طبیعی", "بازارهای شهر", "معدن‌های زیرزمینی"], "answer": 1, "lesson": 7}, {"id": "48", "q": "صنایع کارخانه‌ای به چه دسته‌هایی تقسیم می‌شوند؟", "options": ["صنایع شهری و صنایع روستایی", "صنایع بزرگ و صنایع کوچک", "صنایع مادر و صنایع مصرفی", "صنایع قدیمی و صنایع جدید"], "answer": 2, "lesson": 7}, {"id": "49", "q": "مهم‌ترین استان صنعتی ایران که بیشترین صنایع مصرفی را دارد کدام است؟", "options": ["خراسان", "اصفهان", "تهران", "خوزستان"], "answer": 2, "lesson": 7}, {"id": "50", "q": "اولین کارخانهٔ ذوب‌آهن ایران در نزدیکی کدام شهر ساخته شده است؟", "options": ["اصفهان", "شهر تهران", "شهر تبریز", "شهر اهواز"], "answer": 0, "lesson": 7}, {"id": "51", "q": "سنگ‌آهن مورد نیاز کارخانهٔ ذوب‌آهن اصفهان از معادن کدام استان تأمین می‌شود؟", "options": ["اصفهان", "سمنان", "تهران", "یزد"], "answer": 3, "lesson": 7}, {"id": "52", "q": "مواد اولیهٔ صنایع مادر از کجا تأمین می‌شود؟", "options": ["از بازار", "از معدن‌ها", "از خارج کشور", "از کارخانه‌های مصرفی"], "answer": 1, "lesson": 7}, {"id": "53", "q": "در کارخانه‌های پتروشیمی چه کاری انجام می‌شود؟", "options": ["ماشین و قطعات آن ساخته و آماده می‌شود", "پارچه و لباس‌های گوناگون بافته می‌شود", "آهن و فولاد در کوره‌های بزرگ ذوب می‌شود", "نفت و گاز به مواد شیمیایی مختلف تبدیل می‌شود"], "answer": 3, "lesson": 7}, {"id": "54", "q": "راه‌های حمل‌ونقل به طور کلی به چه دسته‌هایی تقسیم می‌شوند؟", "options": ["شهری، روستایی و بین‌شهری", "ریلی، جاده‌ای و هوایی", "زمینی، هوایی، آبی", "داخلی، خارجی و بین‌المللی"], "answer": 2, "lesson": 8}, {"id": "55", "q": "به کسی که قطار را هدایت می‌کند چه می‌گویند؟", "options": ["خلبان هواپیما در آسمان", "راهبر قطار یا لوکوموتیوران", "رانندهٔ قطار باری", "ناخدای کشتی در دریا"], "answer": 1, "lesson": 8}, {"id": "56", "q": "راه‌آهن سراسری ایران در کنار دریای خزر به کدام بندر مربوط می‌شود؟", "options": ["بندر امام خمینی", "بندر خرمشهر", "بندرعباس", "بندر ترکمن"], "answer": 3, "lesson": 8}, {"id": "57", "q": "به کسی که کشتی را هدایت می‌کند چه می‌گویند؟", "options": ["راهبر قطار در راه‌آهن", "لوکوموتیوران قطار", "خلبان هواپیما", "ناخدا یا کاپیتان"], "answer": 3, "lesson": 8}, {"id": "58", "q": "کالاها و خدماتی که از یک کشور به کشورهای دیگر فرستاده می‌شوند چه نام دارند؟", "options": ["صادرات", "بازرگانی", "ترانزیت", "واردات"], "answer": 0, "lesson": 8}, {"id": "59", "q": "بخش عمدهٔ صادرات و واردات کشور ایران از طریق کجا صورت می‌گیرد؟", "options": ["جاده‌های اصلی کشور", "بندرها و به وسیلهٔ کشتی‌ها", "راه‌آهن سراسری کشور", "فرودگاه‌های بزرگ کشور"], "answer": 1, "lesson": 8}], "هدیه": [{"id": "60", "q": "چه کسانی بر پیامبر درود و سلام می‌فرستند؟", "options": ["فقط مسلمانان شهر مدینه و مکه", "خدای مهربان، فرشتگان و همهٔ مسلمانان در سراسر زمین", "فقط پیامبران و فرشتگان مقرب خدا", "فقط فرشتگان آسمان و پیامبران گذشته و آینده"], "answer": 1, "lesson": 5}, {"id": "61", "q": "نام چه کسی را در تمام نمازهایمان می‌بریم؟", "options": ["حضرت موسی", "حضرت علی", "حضرت ابراهیم", "حضرت محمد"], "answer": 3, "lesson": 5}, {"id": "62", "q": "پیامبر فرمود نماز چه چیزی است؟", "options": ["بهترین کار", "نور چشم من", "خواب و استراحت من", "خوراک روزانهٔ من"], "answer": 1, "lesson": 5}, {"id": "63", "q": "به فرمودهٔ پیامبر انجام چه کاری ثواب نماز را هفتاد برابر می‌کند؟", "options": ["مسواک زدن قبل از نماز", "دعا کردن پس از نماز", "وضو گرفتن پیش از نماز", "صدقه دادن به نیازمندان"], "answer": 0, "lesson": 5}, {"id": "64", "q": "پیامبر فرمود دانش مانند چیست و کلید آن چیست؟", "options": ["دانش مانند نور است و کلید آن خواندن است", "دانش مانند آب است و کلید آن تشنگی است", "دانش مانند گنج است و کلید آن پرسش است", "دانش مانند درخت است و کلید آن تلاش است"], "answer": 2, "lesson": 5}, {"id": "65", "q": "چه رفتاری کینه را از بین می‌برد؟", "options": ["سکوت کردن", "دعا کردن", "قهر کردن", "خوش‌رویی"], "answer": 3, "lesson": 5}, {"id": "66", "q": "دو مسلمان نباید بیشتر از چند روز با هم قهر باشند؟", "options": ["هفت روز", "ده روز", "سه روز", "یک روز"], "answer": 2, "lesson": 5}, {"id": "67", "q": "اموال و وسایلی که مربوط به شخص خاصی است چه نام دارد؟", "options": ["اموال شخصی", "اموال مشترک", "اموال عمومی", "اموال دولتی"], "answer": 0, "lesson": 6}, {"id": "68", "q": "استفاده از اموال شخصی دیگران بدون اجازه چه حکمی دارد؟", "options": ["اشکالی ندارد", "مستحب است", "حرام است", "مکروه است"], "answer": 2, "lesson": 6}, {"id": "69", "q": "اموال عمومی چیست؟", "options": ["اموالی که فقط متعلق به یک خانواده و بستگان اوست", "اموال ثروتمندان و صاحبان کارخانه‌ها", "اموالی که متعلق به شخص خاصی نیست و متعلق به همه است", "اموالی که فقط متعلق به یک نفر و خانوادهٔ اوست"], "answer": 2, "lesson": 6}, {"id": "70", "q": "کم‌فروشی به چه معناست؟", "options": ["گران فروختن جنس به مشتری", "فروشنده جنس کمتر تحویل دهد", "دیر تحویل دادن جنس به مشتری", "جنس خراب و کهنه فروختن"], "answer": 1, "lesson": 6}, {"id": "71", "q": "کدام‌یک نمونهٔ وسایل عمومی است؟", "options": ["دوچرخهٔ شخصی", "کیف مدرسه", "نیمکت پارک", "کتاب خودمان"], "answer": 2, "lesson": 6}, {"id": "72", "q": "در اسلام برداشتن مال دیگران بدون اجازه چه حکمی دارد؟", "options": ["حرام است", "اشکالی ندارد", "حلال است", "مکروه است"], "answer": 0, "lesson": 6}, {"id": "73", "q": "نیمکت‌های داخل پارک جزء چه اموالی هستند؟", "options": ["اموال هیچ‌کس", "اموال شخصی", "اموال یک خانواده", "اموال عمومی"], "answer": 3, "lesson": 6}, {"id": "74", "q": "به فرمودهٔ امام علی (ع) بهترین ماه سال و بهترین شب سال و بهترین روز هفته کدام‌اند؟", "options": ["شعبان، شب نیمهٔ شعبان، دوشنبه", "محرم، شب عاشورا، پنجشنبه", "ذی‌الحجه، شب عرفه، شنبه", "رمضان، شب قدر، جمعه"], "answer": 3, "lesson": 7}, {"id": "75", "q": "پیامبر خدا سفارش کرده است که خانواده روز جمعه چه کنند؟", "options": ["خانوادهٔ خود را شادمان کنند", "به مسافرت دور بروند", "روزه بگیرند", "در خانه استراحت کنند"], "answer": 0, "lesson": 7}, {"id": "76", "q": "خداوند در روز جمعه مؤمنان را به چه چیزی دعوت می‌کند؟", "options": ["نماز جمعه", "صدقه دادن", "دعای کمیل", "زیارت عاشورا"], "answer": 0, "lesson": 7}, {"id": "77", "q": "نماز جمعه چند رکعت دارد؟", "options": ["یک رکعت", "دو رکعت", "سه رکعت", "چهار رکعت"], "answer": 1, "lesson": 7}, {"id": "78", "q": "در دو خطبهٔ نماز جمعه دربارهٔ چه مسائلی صحبت می‌شود؟", "options": ["فقط دربارهٔ خرید و فروش و بازار شهر", "فقط دربارهٔ نماز و روزه و احکام آن‌ها", "فقط دربارهٔ تاریخ گذشته و زندگی مردم", "دربارهٔ دین و اخلاق و اوضاع کشور و جهان اسلام"], "answer": 3, "lesson": 7}, {"id": "79", "q": "غسل جمعه چگونه است؟", "options": ["بدون ترتیب، هر قسمت بدن را که خواستیم می‌شوییم", "اول سر و گردن را می‌شوییم، بعد سمت راست و بعد سمت چپ بدن را", "فقط دست و صورت و پاها را می‌شوییم", "اول پاها، بعد سمت چپ و بعد سمت راست بدن را می‌شوییم"], "answer": 1, "lesson": 7}]};
function props_(){ return PropertiesService.getScriptProperties(); }
var PROP_CACHE={};
function propGet_(k){
  // فقط همان کلید خوانده می‌شود؛ getProperties() همه‌چیز (نسل‌های قدیمی، تاریخچه، وضعیت‌ها)
  // را در هر درخواست برمی‌گرداند و با انباشته‌شدن کلیدهای یتیم درخواست را خفه می‌کرد.
  if (Object.prototype.hasOwnProperty.call(PROP_CACHE,k)) return PROP_CACHE[k];
  var v=props_().getProperty(k); PROP_CACHE[k]=v; return v;
}
function propPreload_(){ var all=props_().getProperties(); for(var k in all) PROP_CACHE[k]=all[k]; }
function propSet_(k,v){ props_().setProperty(k,v); PROP_CACHE[k]=v; }
function propSetMany_(map){ props_().setProperties(map); for(var k in map) PROP_CACHE[k]=map[k]; }
function propDel_(k){ props_().deleteProperty(k); delete PROP_CACHE[k]; }
function jsonOut(obj){ return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function uid_(p){ return p + Date.now().toString(36) + Math.floor(Math.random()*1e6).toString(36); }
// ذخیره تکه‌تکه (سقف هر مقدار در Apps Script حدود ۹ کیلوبایت است)
function putChunked_(key, obj){
  // دو اسلات ثابت a/b به‌نوبت بازنویسی می‌شوند: اول اسلات غیرفعال کامل (یک setProperties)،
  // بعد اشاره‌گر عوض می‌شود. خواندن همزمان داده پاره نمی‌بیند و هیچ نسل یتیمی ساخته نمی‌شود.
  // قبلاً هر ذخیره یک نسل جدید می‌ساخت و پاک‌سازی، همه کلیدها را اسکن و تک‌تک حذف می‌کرد؛
  // با چند پاک‌سازی ناتمام، حذف صدها کلید تک‌تک ذخیره را به چند دقیقه می‌کشاند.
  var str = JSON.stringify(obj), CH = 2800, n = Math.max(1, Math.ceil(str.length/CH));
  var meta = propGet_(key+'_gen'), cur = null;
  if (meta && String(meta).indexOf('slot:')===0) cur = String(meta).split('|')[0].substr(5);
  var slot = (cur==='a') ? 'b' : 'a';
  var map = {};
  for (var i=0;i<n;i++) map[key+'_'+slot+'_'+i] = str.substr(i*CH,CH);
  propSetMany_(map);
  propSet_(key+'_gen', 'slot:'+slot+'|'+n);
  sweepOrphans_(key);
}
function sweepOrphans_(key){
  // پاک‌سازی یک‌باره نسل‌های قدیمی/قالب قدیمی، حداکثر ۳۰ حذف در هر ذخیره تا هیچ‌وقت هنگ نکند؛
  // ذخیره‌های بعدی ادامه‌اش می‌دهند و وقتی تمام شد پرچم می‌خورد و دیگر اسکن نمی‌شود.
  try{
    if (propGet_(key+'_swept')==='1') return;
    var keys = props_().getKeys(), removed = 0, left = 0;
    var legacy = new RegExp('^'+key+'_\\d+$');
    for (var i=0;i<keys.length;i++){
      var k = keys[i];
      var orphan = (k.indexOf(key+'_g')===0 && k!==key+'_gen') || legacy.test(k) || k===key+'_n';
      if (!orphan) continue;
      if (removed<30){ propDel_(k); removed++; } else left++;
    }
    if (!left) propSet_(key+'_swept','1');
  }catch(e){}
}
function getChunked_(key){
  var meta = propGet_(key+'_gen');
  if (meta){
    var parts = String(meta).split('|'), head = parts[0], n = parseInt(parts[1]||'0',10);
    if (!head || !n) return null;
    var prefix = (head.indexOf('slot:')===0) ? key+'_'+head.substr(5)+'_' : key+'_g'+head+'_';
    var s = '';
    for (var i=0;i<n;i++){ var part = propGet_(prefix+i); if (part===null) return null; s += part; }
    try { return JSON.parse(s); } catch(e){ return null; }
  }
  var n2 = parseInt(propGet_(key+'_n')||'0',10);
  if (!n2) return null;
  var s2 = '';
  for (var j=0;j<n2;j++){ var p2 = propGet_(key+'_'+j); if (p2===null) return null; s2 += p2; }
  try { return JSON.parse(s2); } catch(e){ return null; }
}
function chunkedExists_(key){ return !!(propGet_(key+'_gen') || propGet_(key+'_n')); }
function getStudents(){
  var raw = propGet_(studentsKey_());
  if (!raw){
    if (TENANT_ID!=='main') return {};
    propSet_(studentsKey_(), JSON.stringify(SEED_STUDENTS));
    return JSON.parse(JSON.stringify(SEED_STUDENTS));
  }
  try { return JSON.parse(raw); } catch(e){ return TENANT_ID==='main'?JSON.parse(JSON.stringify(SEED_STUDENTS)):{}; }
}
function saveStudents(s){ propSet_(studentsKey_(), JSON.stringify(s)); }
function newStudentCode(students){
  for (var t=0;t<10000;t++){ var c=String(Math.floor(1000+Math.random()*9000)); if(!students[c]) return c; }
  return null;
}
function normMaxAttempts(v){ v=parseInt(v,10); return (v===0||v===1||v===2||v===3)?v:1; }
function normShowMode(cfg){
  if (cfg && (cfg.showAnswersMode==='none'||cfg.showAnswersMode==='all'||cfg.showAnswersMode==='specific')) return cfg.showAnswersMode;
  return (cfg && cfg.showAnswers)?'all':'none';
}
function normCodes(v){
  var out=[]; if(v&&v.length) for(var i=0;i<v.length;i++){var c=String(v[i]); if(/^\d{4}$/.test(c)&&out.indexOf(c)===-1) out.push(c);}
  return out;
}
function normTimePerQuestion(v){ v=parseInt(v,10); if(!(v>=5)) return 25; return Math.min(v,600); }
function normExamConfig(cfg){
  cfg = cfg||{};
  return { maxAttempts: normMaxAttempts(cfg.maxAttempts), showAnswersMode: normShowMode(cfg),
           showAnswersCodes: normCodes(cfg.showAnswersCodes),
           timePerQuestion: normTimePerQuestion(cfg.timePerQuestion) };
}
function canSeeAnswers(cfg, code){
  var m = normShowMode(cfg);
  if (m==='all') return true;
  if (m==='specific') return normCodes(cfg.showAnswersCodes).indexOf(String(code))!==-1;
  return false;
}
function configForStudent(cfg, code){
  var c = normExamConfig(cfg);
  return { maxAttempts:c.maxAttempts, showAnswersMode:c.showAnswersMode, showAnswers:canSeeAnswers(c,code), timePerQuestion:c.timePerQuestion };
}
function isTestName(name){ return String(name||'').indexOf('تست')===0; }
function canRetake(cfg, name, state){
  if (!state.finished) return false;
  if (isTestName(name)) return true;
  var max = normMaxAttempts(cfg.maxAttempts);
  return max===0 || (state.attempts||0) < max;
}
// ---- مدل جدید: درس ← آزمون‌ها ← سؤال‌ها ----
// subjects_v3: [{id,name,icon,exams:[{id,title,date,locked,config,stateSubjectId,questions}]}]
// stateSubjectId برای آزمون‌های مهاجرت‌کرده همان subjectId قدیمی است تا کلید وضعیت
// (examId_code_subjectId) دقیقاً مثل قبل خوانده شود و هیچ نمره‌ای جابه‌جا نشود.
function legacyConfig_(){
  var raw = propGet_(EXAM_ID+'_config');
  var def = {"فارسی":false,"علوم":true,"مطالعات":true,"هدیه":false};
  if (!raw) return {locks:def, config:normExamConfig({})};
  try {
    var cfg = JSON.parse(raw), locks = {};
    for (var i=0;i<SEED_SUBJECTS.length;i++){ var nm=SEED_SUBJECTS[i].name;
      locks[nm] = cfg.hasOwnProperty(nm) ? !!cfg[nm] : def[nm]; }
    return {locks:locks, config:normExamConfig(cfg)};
  } catch(e){ return {locks:def, config:normExamConfig({})}; }
}
function oldExams_(){
  var exams = getChunked_('exams_v2');
  if (exams && exams.length) return exams;
  // داده خیلی قدیمی (قبل از چندآزمونی): از بذر و قفل‌های قدیمی ساخته می‌شود
  var leg = legacyConfig_(), subjects = [];
  for (var i=0;i<SEED_SUBJECTS.length;i++){
    var s = SEED_SUBJECTS[i];
    subjects.push({ id:s.id, name:s.name, icon:s.icon, locked:!leg.locks[s.name],
                    questions: SEED_QUESTIONS[s.name]||[] });
  }
  return [{ id:EXAM_ID, title:'آزمون جزوه‌ها', date:'', config:leg.config, subjects:subjects }];
}
function getSubjects(){
  var existing = getChunked_(subjectsKey_());
  if (existing) return existing;
  if (TENANT_ID!=='main') return [];
  if (chunkedExists_(subjectsKey_())) throw new Error('subjects_data_unreadable'); // مهاجرت قبلاً انجام شده؛ اجرای دوباره چیزی را تکثیر نمی‌کند
  // مهاجرت از مدل قدیمی (آزمون ← درس) به مدل جدید (درس ← آزمون)
  // exams_v2 دست‌نخورده می‌ماند (پشتیبان)؛ تاریخچه و وضعیت‌ها هم اصلاً جابه‌جا نمی‌شوند.
  var old = oldExams_(), subjects = [];
  for (var e=0;e<old.length;e++){
    var oldExam = old[e], cfg = normExamConfig(oldExam.config);
    var oldSubs = oldExam.subjects||[];
    for (var i=0;i<oldSubs.length;i++){
      var os = oldSubs[i], name = String(os.name||'').trim();
      if (!name) continue;
      var top = null;
      for (var k=0;k<subjects.length;k++) if (subjects[k].name===name) top = subjects[k];
      if (!top){
        top = { id: os.id?String(os.id):uid_('sub'), name:name, icon:os.icon||'📚', exams:[] };
        subjects.push(top);
      }
      var exam = { id: oldExam.id?String(oldExam.id):uid_('exam'),
                   title: String(oldExam.title||'').trim()||'آزمون جزوه',
                   date: String(oldExam.date||'').trim(),
                   locked: !!os.locked,
                   config: { maxAttempts:cfg.maxAttempts, showAnswersMode:cfg.showAnswersMode,
                             showAnswersCodes:cfg.showAnswersCodes.slice() },
                   stateSubjectId: os.id?String(os.id):top.id,
                   questions: os.questions||[] };
      var dup = false;
      for (var d=0;d<top.exams.length;d++)
        if (top.exams[d].id===exam.id && top.exams[d].stateSubjectId===exam.stateSubjectId) dup = true;
      if (!dup) top.exams.push(exam);
    }
  }
  putChunked_(subjectsKey_(), subjects);
  return subjects;
}
function saveSubjects(subjects){ putChunked_(subjectsKey_(), subjects); }
function findTopSubject(subjects, idOrName){
  if (!idOrName) return null;
  for (var i=0;i<subjects.length;i++)
    if (subjects[i].id===idOrName || subjects[i].name===idOrName) return subjects[i];
  return null;
}
function findExamIn(subject, examId){
  if (!subject || !examId) return null;
  for (var i=0;i<subject.exams.length;i++) if (subject.exams[i].id===examId) return subject.exams[i];
  return null;
}
function resolveSubjectExam(subjects, body){
  var subject = findTopSubject(subjects, body.subjectId||body.subject);
  if (!subject && body.examId){
    for (var i=0;i<subjects.length;i++)
      if (findExamIn(subjects[i], body.examId)){ subject = subjects[i]; break; }
  }
  if (!subject) subject = subjects[0]||null;
  var exam = subject ? (findExamIn(subject, body.examId) || subject.exams[0] || null) : null;
  return { subject:subject, exam:exam };
}
function cleanQuestion(q){
  if (!q) return null;
  var text = String(q.q||'').trim();
  var opts = [];
  if (q.options && q.options.length) for (var i=0;i<q.options.length;i++) opts.push(String(q.options[i]||'').trim());
  var ans = parseInt(q.answer,10);
  if (!text || opts.length<2 || opts.length>6) return null;
  for (var j=0;j<opts.length;j++) if (!opts[j]) return null;
  if (!(ans>=0 && ans<opts.length)) return null;
  var sec = parseInt(q.seconds,10);
  return { id: q.id?String(q.id):uid_('q'), q:text, options:opts, answer:ans,
           seconds: (sec>=5)?Math.min(sec,600):null,
           lesson: (q.lesson===undefined||q.lesson===null)?null:q.lesson };
}
// ---- آموزش: دسته‌ها و فیلم‌ها (آپارات/MP4) ----
// teach_v1: {categories:[{id,name,icon,videos:[{id,kind,title,url,videoHash,embedUrl,createdAt}]}]}
// دسته ریاضی با دو فیلم مرور فصل در اولین اجرا ساخته می‌شود؛ حذفش توسط معلم ماندگار است.
var SEED_TEACH = { categories: [
  { id:'teach-math', name:'ریاضی', icon:'➗', videos: [
    { id:'math-ch1', kind:'mp4', title:'مرور فصل ۱',
      url:'https://az5.s3-website.ir-central1.arvanstorage.ir/math-ch1.mp4' },
    { id:'math-ch2', kind:'mp4', title:'مرور فصل ۲',
      url:'https://az5.s3-website.ir-central1.arvanstorage.ir/math-ch2.mp4' }
  ] }
] };
function getTeach(){
  var existing = getChunked_(teachKey_());
  if (existing && existing.categories) return existing;
  if (TENANT_ID!=='main') return {categories:[]};
  var teach = JSON.parse(JSON.stringify(SEED_TEACH));
  // مهاجرت فیلم‌های تخت قبلی (videos_v1) زیر دسته برچسبشان
  var flat = getChunked_('videos_v1') || [];
  for (var i=0;i<flat.length;i++){
    var v = flat[i], label = String(v.subjectLabel||'').trim() || 'عمومی';
    var cat = null;
    for (var k=0;k<teach.categories.length;k++)
      if (teach.categories[k].name===label) cat = teach.categories[k];
    if (!cat){ cat = {id:uid_('tcat'), name:label, icon:'🎬', videos:[]}; teach.categories.push(cat); }
    var dup=false;
    for (var d=0;d<cat.videos.length;d++) if (cat.videos[d].id===v.id) dup=true;
    if (!dup) cat.videos.push(v);
  }
  putChunked_(teachKey_(), teach);
  return teach;
}
function saveTeach(teach){ putChunked_(teachKey_(), teach); }
function flatVideos(teach){
  var out = [];
  for (var i=0;i<teach.categories.length;i++){
    var cat = teach.categories[i];
    for (var j=0;j<cat.videos.length;j++){
      var v = {}, src = cat.videos[j];
      for (var k in src) v[k] = src[k];
      v.categoryId = cat.id; v.categoryName = cat.name;
      v.subjectLabel = cat.name;
      out.push(v);
    }
  }
  return out;
}
function findTeachCategory(teach, idOrName){
  if (!idOrName) return null;
  for (var i=0;i<teach.categories.length;i++)
    if (teach.categories[i].id===idOrName || teach.categories[i].name===idOrName)
      return teach.categories[i];
  return null;
}
function aparatHash_(url){
  var s = String(url||'').trim(), m;
  m = s.match(/videohash\/([A-Za-z0-9_-]+)/);
  if (m) return m[1];
  m = s.match(/aparat\.com\/v\/([A-Za-z0-9_-]+)/);
  if (m) return m[1];
  return null;
}
function cleanVideo(body){
  var title = String(body.title||'').trim();
  var url = String(body.url||body.link||'').trim();
  if (!title || !url) return null;
  var hash = aparatHash_(url);
  if (hash) return { id: body.videoId?String(body.videoId):uid_('vid'), kind:'aparat',
    title:title, url:url, videoHash:hash,
    embedUrl:'https://www.aparat.com/video/video/embed/videohash/'+hash+'/vt/frame',
    createdAt:new Date().toISOString() };
  if (/^https?:\/\/.+\.mp4(\?.*)?$/i.test(url))
    return { id: body.videoId?String(body.videoId):uid_('vid'), kind:'mp4',
      title:title, url:url, createdAt:new Date().toISOString() };
  return null;
}
// ---- وضعیت هر دانش‌آموز/آزمون ----
function stateKey_(examId, code, subjectId){ return examId+'_'+code+'_'+subjectId; }
function stateKeyFor(subject, exam, code){
  return stateKey_(exam.id, code, exam.stateSubjectId||subject.id);
}
function getState(subject, exam, code){
  var raw = propGet_(stateKeyFor(subject,exam,code));
  if (!raw) return {answers:{},finished:false,correct:null,wrong:null,percent:null,finishedAt:null,attempts:0,history:[]};
  var st; try { st = JSON.parse(raw); } catch(e){ st = {}; }
  if (!st.answers) st.answers={};
  if (!st.history) st.history=[];
  if (typeof st.attempts!=='number') st.attempts = st.finished?Math.max(1,st.history.length):st.history.length;
  return st;
}
function setState(subject, exam, code, state){
  propSet_(stateKeyFor(subject,exam,code), JSON.stringify(state));
}
function examSummary(subject, exam, code, name){
  var s = getState(subject, exam, code);
  var max = normMaxAttempts(exam.config.maxAttempts);
  var spd=speedOf_(s.times);
  return { answered:Object.keys(s.answers).length, finished:s.finished, correct:s.correct,
    wrong:s.wrong, percent:s.percent, finishedAt:s.finishedAt, attempts:s.attempts||0,
    device:s.device||'', totalTime:spd.totalTime, avgTime:spd.avgTime,
    history:s.history||[], canRetake:canRetake(exam.config,name,s),
    attemptsLeft:(isTestName(name)||max===0)?-1:Math.max(0,max-(s.attempts||0)) };
}
function examForStudent(subject, exam, code, name){
  return { id:exam.id, title:exam.title, date:exam.date||'', locked:!!exam.locked,
           qcount:(exam.questions||[]).length,
           config:configForStudent(exam.config,code),
           status:examSummary(subject,exam,code,name) };
}
function subjectForStudent(subject, code, name){
  var exams = [];
  for (var i=0;i<subject.exams.length;i++) exams.push(examForStudent(subject,subject.exams[i],code,name));
  return { id:subject.id, name:subject.name, icon:subject.icon||'📚', exams:exams };
}
function studentsList(subjects){
  var students = getStudents(), list = [];
  for (var code in students){
    var results = {};
    for (var i=0;i<subjects.length;i++)
      for (var j=0;j<subjects[i].exams.length;j++)
        results[subjects[i].id+'|'+subjects[i].exams[j].id] =
          examSummary(subjects[i], subjects[i].exams[j], code, students[code]);
    list.push({ code:code, name:students[code], results:results });
  }
  return list;
}
// سازگاری با صفحه قدیمی (گیت‌هاب/قبل از آپلود آروان): همان داده به شکل آزمون←درس
function legacyExams(subjects, code, name, forAdmin){
  var groups = [], byKey = {};
  for (var i=0;i<subjects.length;i++){
    var sub = subjects[i];
    for (var j=0;j<sub.exams.length;j++){
      var ex = sub.exams[j], key = ex.id+'|'+ex.title+'|'+(ex.date||'');
      if (!byKey[key]){
        byKey[key] = { id:ex.id, title:ex.title, date:ex.date||'',
          config: forAdmin ? normExamConfig(ex.config) : configForStudent(ex.config,code),
          subjects:[] };
        groups.push(byKey[key]);
      }
      var entry = { id:sub.id, name:sub.name, icon:sub.icon||'📚', locked:!!ex.locked,
                    qcount:(ex.questions||[]).length };
      if (forAdmin) entry.questions = ex.questions||[];
      else entry.status = examSummary(sub,ex,code,name);
      byKey[key].subjects.push(entry);
    }
  }
  return groups;
}
// بررسی سبک تأیید ذخیره: فقط اسکلت درس‌ها/آزمون‌ها، بدون سؤال/دانش‌آموز/تاریخچه/آموزش
function adminCheckPayload(subjects){
  var out = { ok:true, lightCheck:true, backendVersion:BACKEND_VERSION, checkSubjects:[],
              role:AUTH?AUTH.role:'', tenantId:TENANT_ID, teacherName:profileForTenant_(TENANT_ID).name, className:profileForTenant_(TENANT_ID).className };
  try{ var cm=JSON.parse(propGet_('client_ops_v1')||'{}'); out.clientIds=Object.keys(cm); }catch(e){ out.clientIds=[]; }
  for (var i=0;i<subjects.length;i++){
    var sub = subjects[i], cs = { id:sub.id, name:sub.name, icon:sub.icon||'📚', exams:[] };
    for (var j=0;j<(sub.exams||[]).length;j++){
      var ex = sub.exams[j], qids = [];
      for (var k=0;k<(ex.questions||[]).length;k++) qids.push(ex.questions[k].id);
      cs.exams.push({ id:ex.id, title:ex.title, date:ex.date||'', locked:!!ex.locked,
        config:normExamConfig(ex.config), qcount:qids.length, questionIds:qids });
    }
    out.checkSubjects.push(cs);
  }
  return out;
}
function adminPayload(subjects, teach, subject, exam, extra, includeStudents){
  // پاسخ کامل فقط برای adminData (ورود/تازه‌سازی)؛ videos تکراری حذف شد (از teach ساخته می‌شود)
  var out = { ok:true, subjects:subjects, teach:teach,
              subjectId: subject?subject.id:'', examId: exam?exam.id:'',
              role:AUTH?AUTH.role:'', tenantId:TENANT_ID,
              teacherName:profileForTenant_(TENANT_ID).name, className:profileForTenant_(TENANT_ID).className };
  if (AUTH && AUTH.role==='super') out.teachers = getTeachers();
  if (includeStudents) out.students = studentsList(subjects);
  if (extra) for (var k in extra) out[k] = extra[k];
  return out;
}
// پاسخ سبک بعد از هر ذخیره: فقط تکه تغییرکرده، نه کل داده‌ها
function subjectPayload(subject, exam, extra){
  var out = { ok:true, light:true, subject:subject||null,
              subjectId: subject?subject.id:'', examId: exam?exam.id:'' };
  if (extra) for (var k in extra) out[k] = extra[k];
  return out;
}
function teachPayload(teach, extra){
  var out = { ok:true, light:true, teach:teach };
  if (extra) for (var k in extra) out[k] = extra[k];
  return out;
}
function studentsLightList(){
  var students = getStudents(), list = [];
  for (var code in students) list.push({code:code, name:students[code]});
  return list;
}
function studentsPayload(extra){
  var out = { ok:true, light:true, studentsLight:studentsLightList() };
  if (extra) for (var k in extra) out[k] = extra[k];
  return out;
}
// ضدتکرار: اگر پاسخ گم شد و ادمین دوباره فرستاد، همان عملیات دوباره ساخته نمی‌شود
function processedClient_(id){
  if (!id) return null;
  var raw = propGet_('client_ops_v1'); if (!raw) return null;
  try { var map = JSON.parse(raw); return map[id]||null; } catch(e){ return null; }
}
function rememberClient_(id, info){
  if (!id) return;
  var map = {}, raw = propGet_('client_ops_v1');
  if (raw) try { map = JSON.parse(raw)||{}; } catch(e){ map = {}; }
  map[id] = info;
  var keys = Object.keys(map);
  while (keys.length>50){ delete map[keys[0]]; keys.shift(); }
  propSet_('client_ops_v1', JSON.stringify(map));
}
function done_(body, payload, kind){
  if (body.clientId) rememberClient_(body.clientId, { kind:kind,
    subjectId:payload.subjectId||'', examId:payload.examId||'',
    categoryId:payload.categoryId||'', videoId:payload.videoId||'',
    code:payload.code||'', name:payload.name||'',
    added:payload.added, skipped:payload.skipped });
  return jsonOut(payload);
}
// ---- تاریخچه همیشگی نمره‌ها (فقط افزودنی؛ هیچ‌وقت پاک/بازنویسی نمی‌شود) ----
function getHistory(){ return getChunked_(historyKey_()) || []; }
function appendHistory(rec){
  var h = getHistory(); h.push(rec); putChunked_(historyKey_(), h); return rec;
}

function normDigits_(s){s=String(s==null?'':s);var out='';for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(c>=48&&c<=57)out+=s.charAt(i);else if(c>=0x6F0&&c<=0x6F9)out+=String(c-0x6F0);else if(c>=0x660&&c<=0x669)out+=String(c-0x660);else if(c>=0xFF10&&c<=0xFF19)out+=String(c-0xFF10);else if(c>=0x966&&c<=0x96F)out+=String(c-0x966);else if(c>=0x9E6&&c<=0x9EF)out+=String(c-0x9E6);}return out;}
var BACKEND_VERSION = '20261216110000';
function doPost(e){
  var body;
  try { body = JSON.parse(e.postData.contents); }
  catch(err){ return jsonOut({ok:false,error:'bad_json'}); }
  // خواندنی‌ها قفل نمی‌گیرند (اشاره‌گر تکه‌ها اتمی عوض می‌شود) تا پشت ذخیره معلم صف نکشند؛
  // فقط اگر مهاجرت/بذر اولیه لازم باشد قفل می‌گیریم.
  var readOnly = {config:1,adminData:1,adminCheck:1,adminHistory:1,adminResults:1,adminDetail:1};
  var isRead = !!readOnly[body.action] ||
    (body.action==='start' && !body.examId && !body.subjectId && !body.subject);
  var needLock = !isRead || (TENANT_ID==='main' && (!chunkedExists_('subjects_v3') || !propGet_('students_v1'))) ||
    ((body.action==='adminData'||body.action==='start') && TENANT_ID==='main' && !chunkedExists_('teach_v1'));
  var lock = null;
  if (needLock){
    lock = LockService.getScriptLock();
    if (!lock.tryLock(20000)) return jsonOut({ok:false,error:'busy',retry:true});
  }
  try {
    if (body.code!=null) body.code = normDigits_(body.code);
    if (body.newCode!=null) body.newCode = normDigits_(body.newCode);
    if (body.key!=null) body.key = normDigits_(body.key);
    if (body.newKey!=null) body.newKey = normDigits_(body.newKey);
    if (body.confirmKey!=null) body.confirmKey = normDigits_(body.confirmKey);
    TENANT_ID='main'; AUTH=null;
    var isAdminAction = String(body.action||'').indexOf('admin')===0 || body.action==='setConfig' ||
        body.action==='addStudent'||body.action==='deleteStudent'||body.action==='editStudent';
    if (isAdminAction){
      AUTH = authAdmin_(body.key);
      if (AUTH){
        TENANT_ID = AUTH.tenantId;
        if (AUTH.role==='super' && body.tenantId && body.tenantId!=='main'){
          var allT=getTeachers(), foundT=null;
          for (var ti=0;ti<allT.length;ti++) if(allT[ti].id===body.tenantId) foundT=allT[ti];
          if (foundT) TENANT_ID=foundT.id;
        }
      }
    } else if (body.code){
      var stTenant=findStudentTenant_(String(body.code));
      if (stTenant) TENANT_ID=stTenant.tenantId;
    }
    var subjects = getSubjects();
    var teachActions = {adminData:1,adminSaveTeachCategory:1,adminDeleteTeachCategory:1,
      adminAddVideo:1,adminSaveVideo:1,adminDeleteVideo:1};
    var needTeach = !!teachActions[body.action] ||
      (body.action==='start' && !body.subject && !body.subjectId && !body.examId);
    var teach = needTeach ? getTeach() : null;
    // سازگاری قدیمی
    if (body.action==='config'){
      var out = {};
      for (var ci=0;ci<subjects.length;ci++){
        var cex = subjects[ci].exams[0];
        out[subjects[ci].name] = cex ? !cex.locked : false;
        if (ci===0 && cex){
          var cc = configForStudent(cex.config,'');
          out.maxAttempts = cc.maxAttempts; out.showAnswersMode = cc.showAnswersMode;
          out.showAnswers = cc.showAnswers;
        }
      }
      return jsonOut({ok:true, config:out});
    }
    // ---- مدیریت ----
    if (String(body.action||'').indexOf('admin')===0 || body.action==='setConfig' ||
        body.action==='addStudent'||body.action==='deleteStudent'||body.action==='editStudent'){
      if (!AUTH) return jsonOut({ok:false,error:'forbidden'});
      var resolved = resolveSubjectExam(subjects, body);
      var subject = resolved.subject, exam = resolved.exam;
      // عملیات وابسته به آزمون: هرگز بی‌سروصدا روی آزمون/درس دیگری اعمال نشود
      var examScoped = {adminSaveExam:1,adminDeleteExam:1,adminToggleLock:1,setConfig:1,
        adminSaveQuestion:1,adminDeleteQuestion:1,adminImportQuestions:1,adminDetail:1};
      if (examScoped[body.action]){
        if (body.subjectId && findTopSubject(subjects,body.subjectId)!==subject)
          return jsonOut({ok:false,error:'bad_subject'});
        if (body.examId && (!exam || exam.id!==body.examId))
          return jsonOut({ok:false,error:'bad_exam'});
        if (!body.examId && body.action!=='adminSaveExam' && !exam)
          return jsonOut({ok:false,error:'bad_exam'});
      }
      var idempotent = {adminSaveSubject:1,adminSaveExam:1,adminSaveQuestion:1,
        adminImportQuestions:1,adminSaveTeachCategory:1,adminAddVideo:1,addStudent:1};
      if (body.clientId && idempotent[body.action]){
        var prev = processedClient_(body.clientId);
        if (prev){
          prev.duplicate = true;
          if (prev.kind==='teach') return jsonOut(teachPayload(getTeach(), prev));
          if (prev.kind==='students') return jsonOut(studentsPayload(prev));
          var pSubj = findTopSubject(subjects, prev.subjectId);
          var pExam = pSubj ? findExamIn(pSubj, prev.examId) : null;
          return jsonOut(subjectPayload(pSubj, pExam, prev));
        }
      }
      if (body.action==='adminCheck'){
        return jsonOut(adminCheckPayload(subjects));
      }
      if (body.action==='adminData'){
        propPreload_();
        return jsonOut(adminPayload(subjects, teach, subject, exam,
          { history:getHistory() }, true));
      }
      if (body.action==='adminHistory') return jsonOut({ok:true, history:getHistory()});
      if (body.action==='adminAddTeacher'||body.action==='adminEditTeacher'||
          body.action==='adminDeleteTeacher'||body.action==='adminChangeMasterKey'){
        if (AUTH.role!=='super') return jsonOut({ok:false,error:'forbidden'});
        var teachers=getTeachers();
        function keyTaken(k,exceptId){
          if (k===masterKey_()) return true;
          for(var ki=0;ki<teachers.length;ki++)
            if(teachers[ki].key===k && teachers[ki].id!==exceptId) return true;
          return false;
        }
        if (body.action==='adminChangeMasterKey'){
          var nk=String(body.newKey||''), ck=String(body.confirmKey||'');
          if (!/^\d{4,10}$/.test(nk)) return jsonOut({ok:false,error:'bad_key_format'});
          if (nk!==ck) return jsonOut({ok:false,error:'key_mismatch'});
          if (keyTaken(nk,null) && nk!==masterKey_()) return jsonOut({ok:false,error:'duplicate_key'});
          propSet_('master_key_v1', nk);
          return done_(body,{ok:true,light:true,role:'super',tenantId:'main',teachers:teachers},'teachers');
        }
        if (body.action==='adminAddTeacher'){
          var tname=String(body.name||'').trim();
          if(!tname) return jsonOut({ok:false,error:'bad_name'});
          var tkey=String(body.teacherKey||'').trim();
          tkey=normDigits_(tkey);
          if(tkey && !/^\d{4,10}$/.test(tkey)) return jsonOut({ok:false,error:'bad_key_format'});
          if(!tkey){ do{ tkey=String(Math.floor(100000+Math.random()*900000)); }while(keyTaken(tkey,null)); }
          if(keyTaken(tkey,null)) return jsonOut({ok:false,error:'duplicate_key'});
          var nt={id:uid_('t'),name:tname,className:String(body.className||'').trim().substr(0,80),key:tkey,disabled:false,createdAt:new Date().toISOString()};
          teachers.push(nt); saveTeachers(teachers);
          return done_(body,{ok:true,light:true,role:'super',tenantId:TENANT_ID,teachers:teachers,teacher:nt},'teachers');
        }
        var target=null;
        for(var tj=0;tj<teachers.length;tj++) if(teachers[tj].id===body.teacherId) target=teachers[tj];
        if(!target) return jsonOut({ok:false,error:'bad_teacher'});
        if (body.action==='adminEditTeacher'){
          if(body.name!=null && String(body.name).trim()) target.name=String(body.name).trim();
          if(body.className!=null) target.className=String(body.className).trim().substr(0,80);
          if(body.teacherKey!=null && String(body.teacherKey).trim()){
            var ek=normDigits_(String(body.teacherKey).trim());
            if(!/^\d{4,10}$/.test(ek)) return jsonOut({ok:false,error:'bad_key_format'});
            if(keyTaken(ek,target.id)) return jsonOut({ok:false,error:'duplicate_key'});
            target.key=ek;
          }
          if(body.disabled!=null) target.disabled=!!body.disabled;
          saveTeachers(teachers);
          return done_(body,{ok:true,light:true,role:'super',tenantId:TENANT_ID,teachers:teachers,teacher:target},'teachers');
        }
        // حذف معلم و داده کلاسش
        teachers=teachers.filter(function(x){return x.id!==target.id;});
        saveTeachers(teachers);
        var keepT=TENANT_ID; TENANT_ID=target.id;
        propDel_(studentsKey_());
        var chunkKeys=[subjectsKey_(),teachKey_(),historyKey_()];
        for(var ci2=0;ci2<chunkKeys.length;ci2++){
          propDel_(chunkKeys[ci2]+'_gen'); propDel_(chunkKeys[ci2]+'_swept');
          for(var si2=0;si2<300;si2++){ propDel_(chunkKeys[ci2]+'_a_'+si2); propDel_(chunkKeys[ci2]+'_b_'+si2); }
        }
        TENANT_ID=keepT;
        return done_(body,{ok:true,light:true,role:'super',tenantId:TENANT_ID,teachers:teachers,deletedTeacherId:target.id},'teachers');
      }
      if (body.action==='adminSaveProfile'){
        var pname=String(body.name||'').trim().substr(0,80);
        var pclass=String(body.className||'').trim().substr(0,80);
        if (TENANT_ID==='main'){
          if (AUTH.role!=='super') return jsonOut({ok:false,error:'forbidden'});
          propSet_('main_profile_v1', JSON.stringify({name:pname,className:pclass||'کلاس پنجم (ب)'}));
        } else {
          var pts=getTeachers(), ptarget=null;
          for(var pi=0;pi<pts.length;pi++) if(pts[pi].id===TENANT_ID) ptarget=pts[pi];
          if(!ptarget) return jsonOut({ok:false,error:'bad_teacher'});
          if(pname) ptarget.name=pname;
          ptarget.className=pclass;
          saveTeachers(pts);
        }
        var prof=profileForTenant_(TENANT_ID);
        return done_(body,{ok:true,light:true,role:AUTH.role,tenantId:TENANT_ID,teacherName:prof.name,className:prof.className,teachers:(AUTH.role==='super'?getTeachers():undefined)},'profile');
      }
      if (body.action==='adminSaveSubject'){
        var sname = String(body.name||'').trim();
        if (!sname) return jsonOut({ok:false,error:'bad_name'});
        var subj = body.subjectId ? findTopSubject(subjects,body.subjectId) : null;
        for (var di=0;di<subjects.length;di++)
          if (subjects[di].name===sname && (!subj || subjects[di].id!==subj.id))
            return jsonOut({ok:false,error:'duplicate_subject'});
        if (subj){ subj.name=sname; if(body.icon) subj.icon=String(body.icon); }
        else { subj = {id:uid_('sub'), name:sname, icon:String(body.icon||'📚'), exams:[]};
               subjects.push(subj); }
        saveSubjects(subjects);
        return done_(body, subjectPayload(subj, subj.exams[0]||null), 'subject');
      }
      if (body.action==='adminDeleteSubject'){
        var delSubj = findTopSubject(subjects, body.subjectId||body.subject);
        if (!delSubj) return jsonOut({ok:false,error:'bad_subject'});
        subjects = subjects.filter(function(x){return x.id!==delSubj.id;});
        saveSubjects(subjects);
        return done_(body,{ok:true, light:true, deletedSubjectId:delSubj.id},'subject');
      }
      if (body.action==='adminSaveExam'){
        if (!subject) return jsonOut({ok:false,error:'bad_subject'});
        var title = String(body.title||'').trim();
        if (!title) return jsonOut({ok:false,error:'bad_title'});
        var existingExam = body.examId ? findExamIn(subject,body.examId) : null;
        if (existingExam){
          existingExam.title=title; existingExam.date=String(body.date||'').trim();
          exam = existingExam;
        } else {
          exam = { id:uid_('exam'), title:title, date:String(body.date||'').trim(),
                   locked:false, config:normExamConfig({}),
                   stateSubjectId:subject.id, questions:[] };
          subject.exams.push(exam);
        }
        saveSubjects(subjects);
        return done_(body, subjectPayload(subject, exam,
          {examTitle:exam.title, examDate:exam.date||''}), 'subject');
      }
      if (body.action==='adminDeleteExam'){
        if (!subject || !exam) return jsonOut({ok:false,error:'bad_exam'});
        subject.exams = subject.exams.filter(function(x){return x.id!==exam.id;});
        saveSubjects(subjects);
        return done_(body, subjectPayload(subject, subject.exams[0]||null), 'subject');
      }
      if (body.action==='adminToggleLock'){
        if (!subject || !exam) return jsonOut({ok:false,error:'bad_exam'});
        exam.locked = !!body.locked; saveSubjects(subjects);
        return done_(body, subjectPayload(subject, exam), 'subject');
      }
      if (body.action==='setConfig'){
        if (!subject || !exam) return jsonOut({ok:false,error:'bad_exam'});
        var patch = body.config||{}, cur = normExamConfig(exam.config);
        if (patch.hasOwnProperty('maxAttempts')) cur.maxAttempts = normMaxAttempts(patch.maxAttempts);
        if (patch.hasOwnProperty('timePerQuestion')) cur.timePerQuestion = normTimePerQuestion(patch.timePerQuestion);
        if (patch.hasOwnProperty('showAnswersMode')) cur.showAnswersMode = normShowMode(patch);
        if (patch.hasOwnProperty('showAnswersCodes')) cur.showAnswersCodes = normCodes(patch.showAnswersCodes);
        if (!patch.hasOwnProperty('showAnswersMode') && patch.hasOwnProperty('showAnswers'))
          cur.showAnswersMode = patch.showAnswers ? 'all' : 'none';
        if (patch.hasOwnProperty(subject.name)) exam.locked = !patch[subject.name];
        exam.config = cur; saveSubjects(subjects);
        return done_(body, subjectPayload(subject, exam, {config:cur}), 'subject');
      }
      if (body.action==='adminSaveQuestion'){
        if (!subject || !exam) return jsonOut({ok:false,error:'bad_exam'});
        var cq = cleanQuestion(body.question);
        if (!cq) return jsonOut({ok:false,error:'bad_question'});
        var replaced = false;
        for (var qi=0;qi<exam.questions.length;qi++)
          if (exam.questions[qi].id===cq.id){ exam.questions[qi]=cq; replaced=true; }
        if (!replaced) exam.questions.push(cq);
        saveSubjects(subjects);
        return done_(body, subjectPayload(subject, exam, {questionId:cq.id}), 'subject');
      }
      if (body.action==='adminDeleteQuestion'){
        if (!subject || !exam) return jsonOut({ok:false,error:'bad_exam'});
        exam.questions = exam.questions.filter(function(x){return x.id!==body.questionId;});
        saveSubjects(subjects);
        return done_(body, subjectPayload(subject, exam), 'subject');
      }
      if (body.action==='adminImportQuestions'){
        if (!subject || !exam) return jsonOut({ok:false,error:'bad_exam'});
        var added = 0, skipped = 0, list = body.questions||[];
        for (var ii=0;ii<list.length;ii++){
          var iq = cleanQuestion(list[ii]);
          if (!iq){ skipped++; continue; }
          iq.id = uid_('q'); exam.questions.push(iq); added++;
        }
        saveSubjects(subjects);
        return done_(body, subjectPayload(subject, exam,
          {added:added, skipped:skipped}), 'subject');
      }
      if (body.action==='adminSaveTeachCategory'){
        var cname = String(body.name||'').trim();
        if (!cname) return jsonOut({ok:false,error:'bad_name'});
        var cat = body.categoryId ? findTeachCategory(teach,body.categoryId) : null;
        for (var cdi=0;cdi<teach.categories.length;cdi++)
          if (teach.categories[cdi].name===cname && (!cat || teach.categories[cdi].id!==cat.id))
            return jsonOut({ok:false,error:'duplicate_category'});
        if (cat){ cat.name=cname; if(body.icon) cat.icon=String(body.icon); }
        else { cat = {id:uid_('tcat'), name:cname, icon:String(body.icon||'🎬'), videos:[]};
               teach.categories.push(cat); }
        saveTeach(teach);
        return done_(body, teachPayload(teach, {categoryId:cat.id,
          subjectId:subject?subject.id:'', examId:exam?exam.id:''}), 'teach');
      }
      if (body.action==='adminDeleteTeachCategory'){
        var delCat = findTeachCategory(teach, body.categoryId);
        if (!delCat) return jsonOut({ok:false,error:'bad_category'});
        teach.categories = teach.categories.filter(function(x){return x.id!==delCat.id;});
        saveTeach(teach);
        return jsonOut(teachPayload(teach, {subjectId:subject?subject.id:'',
          examId:exam?exam.id:''}));
      }
      if (body.action==='adminAddVideo' || body.action==='adminSaveVideo'){
        var vcat = findTeachCategory(teach, body.categoryId||body.subjectLabel) ||
                   teach.categories[0] || null;
        if (!vcat) return jsonOut({ok:false,error:'bad_category'});
        var cv = cleanVideo(body);
        if (!cv) return jsonOut({ok:false,error:'bad_aparat_link'});
        // ویرایش: نسخه قبلی از هر دسته‌ای که هست برداشته می‌شود (جابه‌جایی دسته هم ممکن است)
        for (var rci=0;rci<teach.categories.length;rci++)
          teach.categories[rci].videos = teach.categories[rci].videos.filter(
            function(x){return x.id!==cv.id;});
        vcat.videos.push(cv);
        saveTeach(teach);
        return done_(body, teachPayload(teach, {videoId:cv.id, categoryId:vcat.id,
          subjectId:subject?subject.id:'', examId:exam?exam.id:''}), 'teach');
      }
      if (body.action==='adminDeleteVideo'){
        for (var dci=0;dci<teach.categories.length;dci++)
          teach.categories[dci].videos = teach.categories[dci].videos.filter(
            function(x){return x.id!==body.videoId;});
        saveTeach(teach);
        return jsonOut(teachPayload(teach, {subjectId:subject?subject.id:'',
          examId:exam?exam.id:''}));
      }
      if (body.action==='adminResults'){
        return jsonOut(subjectPayload(subject, exam,
          {config: exam?exam.config:null}));
      }
      if (body.action==='adminDetail'){
        var dStudents = getStudents(), dCode = String(body.code||'');
        if (!dStudents[dCode]) return jsonOut({ok:false,error:'bad_code'});
        if (!subject || !exam) return jsonOut({ok:false,error:'bad_exam'});
        var dState = getState(subject,exam,dCode);
        return jsonOut({ok:true, code:dCode, name:dStudents[dCode],
          subjectId:subject.id, subject:subject.name,
          examId:exam.id, examTitle:exam.title, examDate:exam.date||'',
          questions:exam.questions, answers:dState.answers, finished:dState.finished,
          correct:dState.correct, wrong:dState.wrong, percent:dState.percent,
          total:(exam.questions||[]).length, device:dState.device||'',
          totalTime:speedOf_(dState.times).totalTime, avgTime:speedOf_(dState.times).avgTime,
          times:dState.times||{},
          finishedAt:dState.finishedAt, attempts:dState.attempts||0, history:dState.history||[]});
      }
      // دانش‌آموزان
      var students = getStudents();
      if (body.action==='addStudent'){
        var newName = String(body.name||'').trim();
        if (!newName) return jsonOut({ok:false,error:'bad_name'});
        var wantCode = String(body.code||'').trim(), newCode;
        if (wantCode){
          if (!/^\d{4}$/.test(wantCode)) return jsonOut({ok:false,error:'bad_code_format'});
          if (students[wantCode]||codeTakenElsewhere_(wantCode)) return jsonOut({ok:false,error:'duplicate_code'});
          newCode = wantCode;
        } else {
          do { newCode = newStudentCode(students); } while(newCode && codeTakenElsewhere_(newCode));
          if (!newCode) return jsonOut({ok:false,error:'no_code'});
        }
        students[newCode]=newName; saveStudents(students);
        return done_(body, studentsPayload({code:newCode, name:newName}), 'students');
      }
      var targetCode = String(body.code||'');
      if (!students[targetCode]) return jsonOut({ok:false,error:'bad_code'});
      if (body.action==='editStudent'){
        var editName = String(body.name||'').trim();
        if (!editName) return jsonOut({ok:false,error:'bad_name'});
        var editCode = String(body.newCode||targetCode).trim();
        if (!/^\d{4}$/.test(editCode)) return jsonOut({ok:false,error:'bad_code_format'});
        if (editCode!==targetCode && (students[editCode]||codeTakenElsewhere_(editCode)))
          return jsonOut({ok:false,error:'duplicate_code'});
        if (editCode!==targetCode){
          // کد عوض شد: وضعیت/نمره جاری، مجوز دیدن جواب‌ها و کدِ تاریخچه هم منتقل می‌شوند
          for (var msi=0;msi<subjects.length;msi++)
            for (var mei=0;mei<subjects[msi].exams.length;mei++){
              var mExam = subjects[msi].exams[mei];
              var oldKey = stateKeyFor(subjects[msi], mExam, targetCode);
              var rawState = propGet_(oldKey);
              if (rawState!==null){
                propSet_(stateKeyFor(subjects[msi], mExam, editCode), rawState);
                propDel_(oldKey);
              }
              var codes = (mExam.config && mExam.config.showAnswersCodes)||[];
              var cIdx = codes.indexOf(targetCode);
              if (cIdx!==-1) codes[cIdx] = editCode;
            }
          saveSubjects(subjects);
          var hist = getHistory(), histChanged = false;
          for (var hi2=0;hi2<hist.length;hi2++)
            if (hist[hi2].code===targetCode){ hist[hi2].code = editCode; histChanged = true; }
          if (histChanged) putChunked_(historyKey_(), hist);
          delete students[targetCode];
        }
        students[editCode]=editName; saveStudents(students);
        return jsonOut(studentsPayload(
          {code:editCode, oldCode:targetCode, name:editName}));
      }
      if (body.action==='deleteStudent'){
        var deletedName = students[targetCode];
        delete students[targetCode]; saveStudents(students);
        // وضعیت جاری حذف می‌شود ولی تاریخچه نمره‌ها برای همیشه می‌ماند
        for (var si=0;si<subjects.length;si++)
          for (var ei=0;ei<subjects[si].exams.length;ei++)
            propDel_(stateKeyFor(subjects[si],subjects[si].exams[ei],targetCode));
        return jsonOut(studentsPayload({code:targetCode, name:deletedName}));
      }
      return jsonOut({ok:false,error:'bad_action'});
    }
    // ---- دانش‌آموز ----
    var code = String(body.code||''), allStudents = getStudents();
    if (!allStudents[code]) return jsonOut({ok:false,error:'bad_code'});
    var name = allStudents[code];
    if (body.action==='start' && !body.subject && !body.subjectId && !body.examId){
      var homeSubjects = [];
      for (var hi=0;hi<subjects.length;hi++) homeSubjects.push(subjectForStudent(subjects[hi],code,name));
      var sprof=profileForTenant_(TENANT_ID);
      return jsonOut({ok:true, name:name, teacherName:sprof.name, className:sprof.className, subjects:homeSubjects, teach:teach,
                      videos:flatVideos(teach),
                      exams:legacyExams(subjects,code,name,false)});
    }
    var subj2 = findTopSubject(subjects, body.subjectId||body.subject);
    if (!subj2 && body.examId){
      for (var fi=0;fi<subjects.length;fi++)
        if (findExamIn(subjects[fi],body.examId)){ subj2 = subjects[fi]; break; }
    }
    if (!subj2) return jsonOut({ok:false,error:'bad_subject'});
    var exam2 = body.examId ? findExamIn(subj2,body.examId) : (subj2.exams[0]||null);
    if (!exam2) return jsonOut({ok:false,error:'bad_exam'});
    var state = getState(subj2,exam2,code);
    if (body.action==='start'){
      if (exam2.locked && !canSeeAnswers(exam2.config,code))
        return jsonOut({ok:false,error:'locked'});
      if (body.device){ state.device=cleanDevice_(body.device); setState(subj2,exam2,code,state); }
      if (!exam2.locked && canRetake(exam2.config,name,state)){
        state = {answers:{},finished:false,correct:null,wrong:null,percent:null,finishedAt:null,
                 attempts:state.attempts||0, history:state.history||[]};
        setState(subj2,exam2,code,state);
      }
      var sum = examSummary(subj2,exam2,code,name);
      return jsonOut({ok:true, name:name, subjectId:subj2.id, subject:subj2.name,
        examId:exam2.id, examTitle:exam2.title, examDate:exam2.date||'',
        questions:exam2.questions, answers:state.answers,
        config:configForStudent(exam2.config,code), finished:state.finished,
        locked:!!exam2.locked, answersOnly:!!exam2.locked,
        attempts:sum.attempts, history:sum.history, canRetake:sum.canRetake,
        attemptsLeft:sum.attemptsLeft,
        result:state.finished?{correct:state.correct,wrong:state.wrong,percent:state.percent}:null});
    }
    if (body.action==='save'){
      if (exam2.locked) return jsonOut({ok:false,error:'locked'});
      if (state.finished) return jsonOut({ok:false,error:'finished'});
      state.answers = body.answers||{};
      if (body.device) state.device=cleanDevice_(body.device);
      if (body.times) state.times=cleanTimes_(body.times);
      setState(subj2,exam2,code,state);
      return jsonOut({ok:true});
    }
    if (body.action==='finish'){
      if (exam2.locked && !state.finished) return jsonOut({ok:false,error:'locked'});
      if (state.finished){
        var asum = examSummary(subj2,exam2,code,name);
        return jsonOut({ok:true, already:true, name:name,
          config:configForStudent(exam2.config,code), attempts:state.attempts||0,
          history:state.history||[], canRetake:asum.canRetake, attemptsLeft:asum.attemptsLeft,
          result:{correct:state.correct,wrong:state.wrong,percent:state.percent}});
      }
      state.answers = body.answers||{};
      if (body.device) state.device=cleanDevice_(body.device);
      if (body.times) state.times=cleanTimes_(body.times);
      state.correct = body.correct; state.wrong = body.wrong; state.percent = body.percent;
      state.finished = true; state.finishedAt = new Date().toISOString();
      state.attempts = (state.attempts||0)+1;
      if (!state.history) state.history=[];
      var spd2=speedOf_(state.times);
      state.history.push({percent:state.percent,correct:state.correct,wrong:state.wrong,finishedAt:state.finishedAt,
        device:state.device||'',totalTime:spd2.totalTime,avgTime:spd2.avgTime});
      setState(subj2,exam2,code,state);
      appendHistory({ id:uid_('h'), code:code, name:name,
        subjectId:subj2.id, subject:subj2.name,
        examId:exam2.id, examTitle:exam2.title, examDate:exam2.date||'',
        percent:state.percent, correct:state.correct, wrong:state.wrong,
        total:(exam2.questions||[]).length, attempt:state.attempts, finishedAt:state.finishedAt,
        device:state.device||'', totalTime:spd2.totalTime, avgTime:spd2.avgTime });
      var fsum = examSummary(subj2,exam2,code,name);
      return jsonOut({ok:true, name:name, config:configForStudent(exam2.config,code),
        attempts:fsum.attempts, history:fsum.history, canRetake:fsum.canRetake,
        attemptsLeft:fsum.attemptsLeft,
        result:{correct:state.correct,wrong:state.wrong,percent:state.percent}});
    }
    return jsonOut({ok:false,error:'bad_action'});
  } catch(err){
    return jsonOut({ok:false,error:String(err)});
  } finally { if (lock) lock.releaseLock(); }
}
function jsonpOut_(callback, obj){
  var cb = String(callback||'');
  // فقط نام تابع معتبر؛ جلوی تزریق کد از پارامتر callback گرفته می‌شود
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*(\.[A-Za-z_$][A-Za-z0-9_$]*)*$/.test(cb)) return jsonOut(obj);
  return ContentService.createTextOutput(cb+'('+JSON.stringify(obj)+');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}
function doGet(e){
  try{
  // تأیید ذخیره با JSONP: پاسخ POST در مرورگر به‌خاطر ریدایرکت/CORS خوانده نمی‌شود،
  // ولی اسکریپت‌تگ GET از همان دامنه گوگل بدون CORS اجرا می‌شود.
  if (e.parameter.action==='adminCheck'){
    AUTH=authAdmin_(normDigits_(e.parameter.key));
    if (!AUTH) return jsonpOut_(e.parameter.callback, {ok:false,error:'forbidden'});
    TENANT_ID=AUTH.tenantId;
    if (AUTH.role==='super' && e.parameter.t && e.parameter.t!=='main'){
      var ts2=getTeachers();
      for(var i2=0;i2<ts2.length;i2++) if(ts2[i2].id===e.parameter.t) TENANT_ID=ts2[i2].id;
    }
    return jsonpOut_(e.parameter.callback, adminCheckPayload(getSubjects()));
  }
  if (e.parameter.action==='results' && normDigits_(e.parameter.key)===masterKey_()){
    propPreload_();
    var subjects = getSubjects(), teach = getTeach();
    return jsonOut({ok:true, subjects:subjects, teach:teach, videos:flatVideos(teach),
      exams:legacyExams(subjects,'','',true),
      students:studentsList(subjects), history:getHistory()});
  }
  return jsonOut({ok:false,error:'forbidden'});
  } catch(err){ return jsonOut({ok:false,error:String(err)}); }
}
