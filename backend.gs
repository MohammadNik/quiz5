// آزمون کلاس پنجم (ب) — Google Apps Script Web App (نسخه چندآزمونی)
// Deploy: Deploy > Manage deployments > Edit > New version (همان URL قبلی)
// داده‌ها: exams_v2 (تکه‌تکه)، history_v1 (تکه‌تکه، فقط افزودنی)، students_v1
// سازگاری: آزمون اول همان EXAM_ID قدیمی است؛ وضعیت/نمره‌های قبلی با همان کلید خوانده می‌شوند.
var TEACHER_KEY = "110112";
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
function jsonOut(obj){ return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function uid_(p){ return p + Date.now().toString(36) + Math.floor(Math.random()*1e6).toString(36); }

// ذخیره تکه‌تکه (سقف هر مقدار در Apps Script حدود ۹ کیلوبایت است)
function putChunked_(key, obj){
  var s = JSON.stringify(obj), CH = 6500, n = Math.max(1, Math.ceil(s.length/CH)), p = props_();
  var old = parseInt(p.getProperty(key+'_n')||'0',10);
  for (var i=0;i<n;i++) p.setProperty(key+'_'+i, s.substr(i*CH,CH));
  p.setProperty(key+'_n', String(n));
  for (var j=n;j<old;j++) p.deleteProperty(key+'_'+j);
}
function getChunked_(key){
  var p = props_(), n = parseInt(p.getProperty(key+'_n')||'0',10);
  if (!n) return null;
  var s = '';
  for (var i=0;i<n;i++){ var part = p.getProperty(key+'_'+i); if (part===null) return null; s += part; }
  try { return JSON.parse(s); } catch(e){ return null; }
}

function getStudents(){
  var raw = props_().getProperty('students_v1');
  if (!raw){ props_().setProperty('students_v1', JSON.stringify(SEED_STUDENTS)); return JSON.parse(JSON.stringify(SEED_STUDENTS)); }
  try { return JSON.parse(raw); } catch(e){ return JSON.parse(JSON.stringify(SEED_STUDENTS)); }
}
function saveStudents(s){ props_().setProperty('students_v1', JSON.stringify(s)); }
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
function normExamConfig(cfg){
  cfg = cfg||{};
  return { maxAttempts: normMaxAttempts(cfg.maxAttempts), showAnswersMode: normShowMode(cfg),
           showAnswersCodes: normCodes(cfg.showAnswersCodes) };
}
function canSeeAnswers(cfg, code){
  var m = normShowMode(cfg);
  if (m==='all') return true;
  if (m==='specific') return normCodes(cfg.showAnswersCodes).indexOf(String(code))!==-1;
  return false;
}
function configForStudent(cfg, code){
  var c = normExamConfig(cfg);
  return { maxAttempts:c.maxAttempts, showAnswersMode:c.showAnswersMode, showAnswers:canSeeAnswers(c,code) };
}
function isTestName(name){ return String(name||'').indexOf('تست')===0; }
function canRetake(cfg, name, state){
  if (!state.finished) return false;
  if (isTestName(name)) return true;
  var max = normMaxAttempts(cfg.maxAttempts);
  return max===0 || (state.attempts||0) < max;
}

// ---- آزمون‌ها ----
function legacyConfig_(){
  var raw = props_().getProperty(EXAM_ID+'_config');
  var def = {"فارسی":false,"علوم":true,"مطالعات":true,"هدیه":false};
  if (!raw) return {locks:def, config:normExamConfig({})};
  try {
    var cfg = JSON.parse(raw), locks = {};
    for (var i=0;i<SEED_SUBJECTS.length;i++){ var nm=SEED_SUBJECTS[i].name;
      locks[nm] = cfg.hasOwnProperty(nm) ? !!cfg[nm] : def[nm]; }
    return {locks:locks, config:normExamConfig(cfg)};
  } catch(e){ return {locks:def, config:normExamConfig({})}; }
}
function getExams(){
  var exams = getChunked_('exams_v2');
  if (exams && exams.length) return exams;
  // مهاجرت: آزمون قبلی می‌شود آزمون اول با همان قفل‌ها/تنظیم‌ها/سؤال‌ها
  var leg = legacyConfig_(), subjects = [];
  for (var i=0;i<SEED_SUBJECTS.length;i++){
    var s = SEED_SUBJECTS[i];
    subjects.push({ id:s.id, name:s.name, icon:s.icon, locked:!leg.locks[s.name],
                    questions: SEED_QUESTIONS[s.name]||[] });
  }
  exams = [{ id:EXAM_ID, title:'آزمون جزوه‌ها', date:'', config:leg.config, subjects:subjects }];
  putChunked_('exams_v2', exams);
  return exams;
}
function saveExams(exams){ putChunked_('exams_v2', exams); }
function findExam(exams, id){
  for (var i=0;i<exams.length;i++) if (exams[i].id===id) return exams[i];
  return null;
}
function findSubject(exam, id){
  if (!exam) return null;
  for (var i=0;i<exam.subjects.length;i++)
    if (exam.subjects[i].id===id || exam.subjects[i].name===id) return exam.subjects[i];
  return null;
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
  return { id: q.id?String(q.id):uid_('q'), q:text, options:opts, answer:ans,
           lesson: (q.lesson===undefined||q.lesson===null)?null:q.lesson };
}

// ---- وضعیت هر دانش‌آموز/درس ----
function stateKey_(examId, code, subjectId){ return examId+'_'+code+'_'+subjectId; }
function getState(examId, code, subjectId){
  var raw = props_().getProperty(stateKey_(examId,code,subjectId));
  if (!raw) return {answers:{},finished:false,correct:null,wrong:null,percent:null,finishedAt:null,attempts:0,history:[]};
  var st; try { st = JSON.parse(raw); } catch(e){ st = {}; }
  if (!st.answers) st.answers={};
  if (!st.history) st.history=[];
  if (typeof st.attempts!=='number') st.attempts = st.finished?Math.max(1,st.history.length):st.history.length;
  return st;
}
function setState(examId, code, subjectId, state){
  props_().setProperty(stateKey_(examId,code,subjectId), JSON.stringify(state));
}
function subjectSummary(exam, subject, code, name){
  var s = getState(exam.id, code, subject.id);
  var max = normMaxAttempts(exam.config.maxAttempts);
  return { answered:Object.keys(s.answers).length, finished:s.finished, correct:s.correct,
    wrong:s.wrong, percent:s.percent, finishedAt:s.finishedAt, attempts:s.attempts||0,
    history:s.history||[], canRetake:canRetake(exam.config,name,s),
    attemptsLeft:(isTestName(name)||max===0)?-1:Math.max(0,max-(s.attempts||0)) };
}
function examForStudent(exam, code, name){
  var subs = [];
  for (var i=0;i<exam.subjects.length;i++){
    var s = exam.subjects[i];
    subs.push({ id:s.id, name:s.name, icon:s.icon||'📚', locked:!!s.locked,
                qcount:(s.questions||[]).length, status:subjectSummary(exam,s,code,name) });
  }
  return { id:exam.id, title:exam.title, date:exam.date||'',
           config:configForStudent(exam.config,code), subjects:subs };
}
function studentsList(exam){
  var students = getStudents(), list = [];
  for (var code in students){
    var subjects = {};
    for (var i=0;i<exam.subjects.length;i++){
      var s = exam.subjects[i];
      subjects[s.id] = subjectSummary(exam,s,code,students[code]);
    }
    list.push({ code:code, name:students[code], subjects:subjects });
  }
  return list;
}

// ---- تاریخچه همیشگی نمره‌ها (فقط افزودنی؛ هیچ‌وقت پاک/بازنویسی نمی‌شود) ----
function getHistory(){ return getChunked_('history_v1') || []; }
function appendHistory(rec){
  var h = getHistory(); h.push(rec); putChunked_('history_v1', h); return rec;
}

function doPost(e){
  var lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    var body = JSON.parse(e.postData.contents);
    var exams = getExams();
    // سازگاری قدیمی
    if (body.action==='config'){
      var ex0 = exams[0], out = configForStudent(ex0.config,'');
      for (var i0=0;i0<ex0.subjects.length;i0++) out[ex0.subjects[i0].name] = !ex0.subjects[i0].locked;
      return jsonOut({ok:true, config:out});
    }
    // ---- مدیریت ----
    if (String(body.action||'').indexOf('admin')===0 || body.action==='setConfig' ||
        body.action==='addStudent'||body.action==='deleteStudent'||body.action==='editStudent'){
      if (body.key!==TEACHER_KEY) return jsonOut({ok:false,error:'forbidden'});
      var exam = findExam(exams, body.examId) || exams[0];
      if (body.action==='adminData'){
        return jsonOut({ok:true, exams:exams, examId:exam.id,
          students:studentsList(exam), history:getHistory()});
      }
      if (body.action==='adminHistory') return jsonOut({ok:true, history:getHistory()});
      if (body.action==='adminSaveExam'){
        var title = String(body.title||'').trim();
        if (!title) return jsonOut({ok:false,error:'bad_title'});
        if (body.examId && findExam(exams,body.examId)){
          exam = findExam(exams,body.examId); exam.title=title; exam.date=String(body.date||'').trim();
        } else {
          exam = { id:uid_('exam'), title:title, date:String(body.date||'').trim(),
                   config:normExamConfig({}), subjects:[] };
          exams.push(exam);
        }
        saveExams(exams);
        return jsonOut({ok:true, exams:exams, examId:exam.id, students:studentsList(exam)});
      }
      if (body.action==='adminDeleteExam'){
        if (exams.length<=1) return jsonOut({ok:false,error:'last_exam'});
        exams = exams.filter(function(x){return x.id!==body.examId;});
        saveExams(exams);
        return jsonOut({ok:true, exams:exams, examId:exams[0].id, students:studentsList(exams[0])});
      }
      if (body.action==='adminSaveSubject'){
        var sname = String(body.name||'').trim();
        if (!sname) return jsonOut({ok:false,error:'bad_name'});
        var subj = body.subjectId ? findSubject(exam,body.subjectId) : null;
        if (subj){ subj.name=sname; if(body.icon) subj.icon=String(body.icon); }
        else { subj = {id:uid_('sub'), name:sname, icon:String(body.icon||'📚'), locked:false, questions:[]};
               exam.subjects.push(subj); }
        saveExams(exams);
        return jsonOut({ok:true, exams:exams, examId:exam.id, subjectId:subj.id, students:studentsList(exam)});
      }
      if (body.action==='adminDeleteSubject'){
        exam.subjects = exam.subjects.filter(function(x){return x.id!==body.subjectId;});
        saveExams(exams);
        return jsonOut({ok:true, exams:exams, examId:exam.id, students:studentsList(exam)});
      }
      if (body.action==='adminToggleLock'){
        var ls = findSubject(exam,body.subjectId);
        if (!ls) return jsonOut({ok:false,error:'bad_subject'});
        ls.locked = !!body.locked; saveExams(exams);
        return jsonOut({ok:true, exams:exams, examId:exam.id});
      }
      if (body.action==='setConfig'){
        var patch = body.config||{}, cur = normExamConfig(exam.config);
        if (patch.hasOwnProperty('maxAttempts')) cur.maxAttempts = normMaxAttempts(patch.maxAttempts);
        if (patch.hasOwnProperty('showAnswersMode')) cur.showAnswersMode = normShowMode(patch);
        if (patch.hasOwnProperty('showAnswersCodes')) cur.showAnswersCodes = normCodes(patch.showAnswersCodes);
        // قفل‌های قدیمی به شکل {نام درس:true/false}
        for (var li=0;li<exam.subjects.length;li++){
          var nm = exam.subjects[li].name;
          if (patch.hasOwnProperty(nm)) exam.subjects[li].locked = !patch[nm];
        }
        exam.config = cur; saveExams(exams);
        return jsonOut({ok:true, exams:exams, examId:exam.id, config:cur});
      }
      if (body.action==='adminSaveQuestion'){
        var qs2 = findSubject(exam,body.subjectId);
        if (!qs2) return jsonOut({ok:false,error:'bad_subject'});
        var cq = cleanQuestion(body.question);
        if (!cq) return jsonOut({ok:false,error:'bad_question'});
        var replaced = false;
        for (var qi=0;qi<qs2.questions.length;qi++)
          if (qs2.questions[qi].id===cq.id){ qs2.questions[qi]=cq; replaced=true; }
        if (!replaced) qs2.questions.push(cq);
        saveExams(exams);
        return jsonOut({ok:true, exams:exams, examId:exam.id, subjectId:qs2.id});
      }
      if (body.action==='adminDeleteQuestion'){
        var ds = findSubject(exam,body.subjectId);
        if (!ds) return jsonOut({ok:false,error:'bad_subject'});
        ds.questions = ds.questions.filter(function(x){return x.id!==body.questionId;});
        saveExams(exams);
        return jsonOut({ok:true, exams:exams, examId:exam.id, subjectId:ds.id});
      }
      if (body.action==='adminImportQuestions'){
        var is2 = findSubject(exam,body.subjectId);
        if (!is2) return jsonOut({ok:false,error:'bad_subject'});
        var added = 0, skipped = 0, list = body.questions||[];
        for (var ii=0;ii<list.length;ii++){
          var iq = cleanQuestion(list[ii]);
          if (!iq){ skipped++; continue; }
          iq.id = uid_('q'); is2.questions.push(iq); added++;
        }
        saveExams(exams);
        return jsonOut({ok:true, exams:exams, examId:exam.id, subjectId:is2.id, added:added, skipped:skipped});
      }
      if (body.action==='adminResults'){
        return jsonOut({ok:true, exams:exams, examId:exam.id, config:exam.config, students:studentsList(exam)});
      }
      if (body.action==='adminDetail'){
        var dStudents = getStudents(), dCode = String(body.code||'');
        if (!dStudents[dCode]) return jsonOut({ok:false,error:'bad_code'});
        var dSubj = findSubject(exam, body.subjectId||body.subject);
        if (!dSubj) return jsonOut({ok:false,error:'bad_subject'});
        var dState = getState(exam.id,dCode,dSubj.id);
        return jsonOut({ok:true, code:dCode, name:dStudents[dCode], examId:exam.id,
          examTitle:exam.title, examDate:exam.date||'', subjectId:dSubj.id, subject:dSubj.name,
          questions:dSubj.questions, answers:dState.answers, finished:dState.finished,
          correct:dState.correct, wrong:dState.wrong, percent:dState.percent,
          finishedAt:dState.finishedAt, attempts:dState.attempts||0, history:dState.history||[]});
      }
      // دانش‌آموزان
      var students = getStudents();
      if (body.action==='addStudent'){
        var newName = String(body.name||'').trim();
        if (!newName) return jsonOut({ok:false,error:'bad_name'});
        var newCode = newStudentCode(students);
        if (!newCode) return jsonOut({ok:false,error:'no_code'});
        students[newCode]=newName; saveStudents(students);
        return jsonOut({ok:true, code:newCode, name:newName, students:studentsList(exam)});
      }
      var targetCode = String(body.code||'');
      if (!students[targetCode]) return jsonOut({ok:false,error:'bad_code'});
      if (body.action==='editStudent'){
        var editName = String(body.name||'').trim();
        if (!editName) return jsonOut({ok:false,error:'bad_name'});
        students[targetCode]=editName; saveStudents(students);
        return jsonOut({ok:true, code:targetCode, name:editName, students:studentsList(exam)});
      }
      if (body.action==='deleteStudent'){
        var deletedName = students[targetCode];
        delete students[targetCode]; saveStudents(students);
        // وضعیت جاری حذف می‌شود ولی تاریخچه نمره‌ها برای همیشه می‌ماند
        for (var ei=0;ei<exams.length;ei++)
          for (var si2=0;si2<exams[ei].subjects.length;si2++)
            props_().deleteProperty(stateKey_(exams[ei].id,targetCode,exams[ei].subjects[si2].id));
        return jsonOut({ok:true, code:targetCode, name:deletedName, students:studentsList(exam)});
      }
      return jsonOut({ok:false,error:'bad_action'});
    }
    // ---- دانش‌آموز ----
    var code = String(body.code||''), allStudents = getStudents();
    if (!allStudents[code]) return jsonOut({ok:false,error:'bad_code'});
    var name = allStudents[code];
    if (body.action==='start' && !body.subject && !body.subjectId){
      var list2 = [];
      for (var e2=0;e2<exams.length;e2++) list2.push(examForStudent(exams[e2],code,name));
      var first = list2[0], subsMap = {}, cfgMap = {};
      for (var s3=0;s3<first.subjects.length;s3++){
        subsMap[first.subjects[s3].name] = first.subjects[s3].status;
        cfgMap[first.subjects[s3].name] = !first.subjects[s3].locked;
      }
      cfgMap.maxAttempts = first.config.maxAttempts;
      cfgMap.showAnswersMode = first.config.showAnswersMode;
      cfgMap.showAnswers = first.config.showAnswers;
      return jsonOut({ok:true, name:name, exams:list2, config:cfgMap, subjects:subsMap});
    }
    var exam2 = findExam(exams, body.examId) || exams[0];
    var subj2 = findSubject(exam2, body.subjectId||body.subject);
    if (!subj2) return jsonOut({ok:false,error:'bad_subject'});
    var state = getState(exam2.id, code, subj2.id);
    if (body.action==='start'){
      if (canRetake(exam2.config,name,state)){
        state = {answers:{},finished:false,correct:null,wrong:null,percent:null,finishedAt:null,
                 attempts:state.attempts||0, history:state.history||[]};
        setState(exam2.id,code,subj2.id,state);
      }
      var sum = subjectSummary(exam2,subj2,code,name);
      return jsonOut({ok:true, name:name, examId:exam2.id, subjectId:subj2.id, subject:subj2.name,
        questions:subj2.questions, answers:state.answers,
        config:configForStudent(exam2.config,code), finished:state.finished,
        attempts:sum.attempts, history:sum.history, canRetake:sum.canRetake,
        attemptsLeft:sum.attemptsLeft,
        result:state.finished?{correct:state.correct,wrong:state.wrong,percent:state.percent}:null});
    }
    if (body.action==='save'){
      if (state.finished) return jsonOut({ok:false,error:'finished'});
      state.answers = body.answers||{};
      setState(exam2.id,code,subj2.id,state);
      return jsonOut({ok:true});
    }
    if (body.action==='finish'){
      if (state.finished){
        return jsonOut({ok:true, already:true, name:name,
          config:configForStudent(exam2.config,code), attempts:state.attempts||0,
          history:state.history||[],
          result:{correct:state.correct,wrong:state.wrong,percent:state.percent}});
      }
      state.answers = body.answers||{};
      state.correct = body.correct; state.wrong = body.wrong; state.percent = body.percent;
      state.finished = true; state.finishedAt = new Date().toISOString();
      state.attempts = (state.attempts||0)+1;
      if (!state.history) state.history=[];
      state.history.push({percent:state.percent,correct:state.correct,wrong:state.wrong,finishedAt:state.finishedAt});
      setState(exam2.id,code,subj2.id,state);
      appendHistory({ id:uid_('h'), code:code, name:name, examId:exam2.id,
        examTitle:exam2.title, examDate:exam2.date||'', subjectId:subj2.id, subject:subj2.name,
        percent:state.percent, correct:state.correct, wrong:state.wrong,
        total:(subj2.questions||[]).length, attempt:state.attempts, finishedAt:state.finishedAt });
      var fsum = subjectSummary(exam2,subj2,code,name);
      return jsonOut({ok:true, name:name, config:configForStudent(exam2.config,code),
        attempts:fsum.attempts, history:fsum.history, canRetake:fsum.canRetake,
        attemptsLeft:fsum.attemptsLeft,
        result:{correct:state.correct,wrong:state.wrong,percent:state.percent}});
    }
    return jsonOut({ok:false,error:'bad_action'});
  } catch(err){
    return jsonOut({ok:false,error:String(err)});
  } finally { lock.releaseLock(); }
}
function doGet(e){
  if (e.parameter.action==='results' && e.parameter.key===TEACHER_KEY){
    var exams = getExams();
    return jsonOut({ok:true, exams:exams, students:studentsList(exams[0]), history:getHistory()});
  }
  return jsonOut({ok:false,error:'forbidden'});
}
