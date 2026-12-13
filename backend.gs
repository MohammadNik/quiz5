// آزمون کلاس پنجم (ب) — Google Apps Script Web App
// Deploy: Extensions > Apps Script > Deploy > Web app
//   Execute as: Me | Who has access: Anyone
var TEACHER_KEY = "110112";
// کد هر دانش‌آموز ثابت است و برای آزمون‌های بعدی هم استفاده می‌شود؛
// برای آزمون جدید فقط EXAM_ID را عوض کنید تا وضعیت تازه شروع شود.
var EXAM_ID = "quiz5-jozvat-1";
var SEED_STUDENTS = {
  "2321": "امیرمهدی رستمی",
  "2280": "امیرعلی رسولی",
  "2409": "امیرعلی رضایی",
  "7051": "علی‌اصغر رمضانی",
  "4359": "محمداسماعیل رمضانی",
  "2847": "مهرسام زارع",
  "8989": "آرتین شهانی",
  "3807": "آرش شیرزاد",
  "3315": "محمدامیر صداقت",
  "8926": "محمد علی‌اکبری",
  "1564": "بنیامین علی‌نیا",
  "6861": "امیرمهدی فرهادی",
  "4397": "ارسلان محمدی",
  "4059": "احمدرضا مرکان",
  "8888": "ابوالفضل مفرد",
  "6583": "ویهان ملکی",
  "7989": "پارسا موسوی",
  "2698": "علیسان نوایی فر",
  "5517": "عرفان نوبری",
  "8899": "ارشان نودهی",
  "6066": "امیرعلی نودهی پدر محمد",
  "7534": "امیرعلی نودهی پدر محمدرضا",
  "1843": "بنیامین نودهی",
  "3569": "عرفان نودهی",
  "1936": "رادین ولیپور",
  "5968": "تست ۱",
  "1646": "تست ۲",
  "2764": "تست ۳",
  "8211": "تست ۴",
  "7316": "تست ۵"
};

function getStudents() {
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty('students_v1');
  if (!raw) {
    props.setProperty('students_v1', JSON.stringify(SEED_STUDENTS));
    return JSON.parse(JSON.stringify(SEED_STUDENTS));
  }
  try { return JSON.parse(raw); } catch (e) { return JSON.parse(JSON.stringify(SEED_STUDENTS)); }
}
function saveStudents(students) {
  PropertiesService.getScriptProperties().setProperty('students_v1', JSON.stringify(students));
}
function newStudentCode(students) {
  for (var tries = 0; tries < 10000; tries++) {
    var code = String(Math.floor(1000 + Math.random() * 9000));
    if (!students[code]) return code;
  }
  return null;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

var SUBJECTS = ["فارسی", "علوم", "مطالعات", "هدیه"];
// پیش‌فرض: فارسی و هدیه قفل، علوم و مطالعات باز
var DEFAULT_CONFIG = { "فارسی": false, "علوم": true, "مطالعات": true, "هدیه": false,
  "showAnswers": false, "showAnswersMode": "none", "showAnswersCodes": [], "maxAttempts": 1 };
// maxAttempts: 1/2/3 = تعداد دفعات مجاز هر درس برای هر دانش‌آموز، 0 = نامحدود (تست‌ها همیشه نامحدود)
// showAnswersMode: "none" هیچ‌کس، "all" همه، "specific" فقط کدهای showAnswersCodes
function normMaxAttempts(v) {
  v = parseInt(v, 10);
  return (v === 0 || v === 1 || v === 2 || v === 3) ? v : 1;
}
function normShowMode(cfg) {
  if (cfg && (cfg.showAnswersMode === 'none' || cfg.showAnswersMode === 'all' || cfg.showAnswersMode === 'specific'))
    return cfg.showAnswersMode;
  return (cfg && cfg.showAnswers) ? 'all' : 'none'; // سازگاری با تنظیم قدیمی
}
function normCodes(v) {
  var out = [];
  if (v && v.length) for (var i = 0; i < v.length; i++) {
    var c = String(v[i]);
    if (/^\d{4}$/.test(c) && out.indexOf(c) === -1) out.push(c);
  }
  return out;
}
function canSeeAnswers(cfg, code) {
  var mode = normShowMode(cfg);
  if (mode === 'all') return true;
  if (mode === 'specific') return normCodes(cfg.showAnswersCodes).indexOf(String(code)) !== -1;
  return false;
}
// تنظیماتی که به دانش‌آموز می‌رسد: بدون لیست کدهای افراد خاص
function configForStudent(cfg, code) {
  var out = {};
  for (var i = 0; i < SUBJECTS.length; i++) out[SUBJECTS[i]] = !!cfg[SUBJECTS[i]];
  out.maxAttempts = normMaxAttempts(cfg.maxAttempts);
  out.showAnswersMode = normShowMode(cfg);
  out.showAnswers = canSeeAnswers(cfg, code);
  return out;
}
function isTestName(name) { return String(name || '').indexOf('تست') === 0; }
function canRetake(cfg, name, state) {
  if (!state.finished) return false;
  if (isTestName(name)) return true;
  var max = normMaxAttempts(cfg.maxAttempts);
  return max === 0 || (state.attempts || 0) < max;
}

function getConfig() {
  var raw = PropertiesService.getScriptProperties().getProperty(EXAM_ID + '_config');
  if (!raw) return DEFAULT_CONFIG;
  try {
    var cfg = JSON.parse(raw), out = {};
    for (var i = 0; i < SUBJECTS.length; i++)
      out[SUBJECTS[i]] = cfg.hasOwnProperty(SUBJECTS[i]) ? !!cfg[SUBJECTS[i]] : DEFAULT_CONFIG[SUBJECTS[i]];
    out.showAnswersMode = normShowMode(cfg);
    out.showAnswersCodes = normCodes(cfg.showAnswersCodes);
    out.showAnswers = out.showAnswersMode === 'all';
    out.maxAttempts = normMaxAttempts(cfg.maxAttempts);
    return out;
  } catch (e) { return DEFAULT_CONFIG; }
}
function setConfig(cfg) {
  var out = {};
  for (var i = 0; i < SUBJECTS.length; i++) out[SUBJECTS[i]] = !!(cfg && cfg[SUBJECTS[i]]);
  var prev = getConfig();
  out.showAnswersMode = (cfg && cfg.hasOwnProperty('showAnswersMode')) ? normShowMode(cfg)
    : (cfg && cfg.hasOwnProperty('showAnswers')) ? (cfg.showAnswers ? 'all' : 'none') : prev.showAnswersMode;
  out.showAnswersCodes = (cfg && cfg.hasOwnProperty('showAnswersCodes')) ? normCodes(cfg.showAnswersCodes) : prev.showAnswersCodes;
  out.showAnswers = out.showAnswersMode === 'all';
  out.maxAttempts = (cfg && cfg.hasOwnProperty('maxAttempts')) ? normMaxAttempts(cfg.maxAttempts) : prev.maxAttempts;
  PropertiesService.getScriptProperties().setProperty(EXAM_ID + '_config', JSON.stringify(out));
  return out;
}
function subjectSummary(code, subject, name, cfg) {
  var s = getState(code, subject);
  var max = normMaxAttempts(cfg ? cfg.maxAttempts : 1);
  return { answered: Object.keys(s.answers).length, finished: s.finished,
    correct: s.correct, wrong: s.wrong, percent: s.percent, finishedAt: s.finishedAt,
    attempts: s.attempts || 0, history: s.history || [],
    canRetake: canRetake(cfg || DEFAULT_CONFIG, name, s),
    attemptsLeft: isTestName(name) || max === 0 ? -1 : Math.max(0, max - (s.attempts || 0)) };
}
function studentsList() {
  var cfg = getConfig();
  var students = getStudents();
  var list = [];
  for (var code in students) {
    var subjects = {};
    for (var i = 0; i < SUBJECTS.length; i++)
      subjects[SUBJECTS[i]] = subjectSummary(code, SUBJECTS[i], students[code], cfg);
    list.push({ code: code, name: students[code], subjects: subjects });
  }
  return list;
}

function getState(code, subject) {
  var raw = PropertiesService.getScriptProperties().getProperty(EXAM_ID + '_' + code + '_' + subject);
  if (!raw) return { answers: {}, finished: false, correct: null, wrong: null, percent: null, finishedAt: null, attempts: 0, history: [] };
  var st = JSON.parse(raw);
  if (!st.answers) st.answers = {};
  if (!st.history) st.history = [];
  if (typeof st.attempts !== 'number') st.attempts = st.finished ? Math.max(1, st.history.length) : st.history.length;
  return st;
}

function setState(code, subject, state) {
  PropertiesService.getScriptProperties().setProperty(EXAM_ID + '_' + code + '_' + subject, JSON.stringify(state));
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var body = JSON.parse(e.postData.contents);
    if (body.action === 'config') {
      return jsonOut({ ok: true, config: getConfig() });
    }
    if (body.action === 'setConfig') {
      if (body.key !== TEACHER_KEY) return jsonOut({ ok: false, error: 'forbidden' });
      return jsonOut({ ok: true, config: setConfig(body.config) });
    }
    if (body.action === 'adminResults') {
      if (body.key !== TEACHER_KEY) return jsonOut({ ok: false, error: 'forbidden' });
      return jsonOut({ ok: true, config: getConfig(), students: studentsList() });
    }
    if (body.action === 'adminDetail') {
      if (body.key !== TEACHER_KEY) return jsonOut({ ok: false, error: 'forbidden' });
      var dStudents = getStudents();
      var dCode = String(body.code || '');
      if (!dStudents[dCode]) return jsonOut({ ok: false, error: 'bad_code' });
      var dSubject = String(body.subject || '');
      if (SUBJECTS.indexOf(dSubject) === -1) return jsonOut({ ok: false, error: 'bad_subject' });
      var dState = getState(dCode, dSubject);
      return jsonOut({ ok: true, code: dCode, name: dStudents[dCode], subject: dSubject,
        answers: dState.answers, finished: dState.finished,
        correct: dState.correct, wrong: dState.wrong, percent: dState.percent,
        finishedAt: dState.finishedAt, attempts: dState.attempts || 0, history: dState.history || [] });
    }
    if (body.action === 'addStudent' || body.action === 'deleteStudent' || body.action === 'editStudent') {
      if (body.key !== TEACHER_KEY) return jsonOut({ ok: false, error: 'forbidden' });
      var students = getStudents();
      if (body.action === 'addStudent') {
        var newName = String(body.name || '').trim();
        if (!newName) return jsonOut({ ok: false, error: 'bad_name' });
        var newCode = newStudentCode(students);
        if (!newCode) return jsonOut({ ok: false, error: 'no_code' });
        students[newCode] = newName;
        saveStudents(students);
        return jsonOut({ ok: true, code: newCode, name: newName, students: studentsList() });
      }
      var targetCode = String(body.code || '');
      if (!students[targetCode]) return jsonOut({ ok: false, error: 'bad_code' });
      if (body.action === 'editStudent') {
        var editName = String(body.name || '').trim();
        if (!editName) return jsonOut({ ok: false, error: 'bad_name' });
        students[targetCode] = editName;
        saveStudents(students);
        return jsonOut({ ok: true, code: targetCode, name: editName, students: studentsList() });
      }
      // deleteStudent
      var deletedName = students[targetCode];
      delete students[targetCode];
      saveStudents(students);
      var props = PropertiesService.getScriptProperties();
      for (var si = 0; si < SUBJECTS.length; si++)
        props.deleteProperty(EXAM_ID + '_' + targetCode + '_' + SUBJECTS[si]);
      return jsonOut({ ok: true, code: targetCode, name: deletedName, students: studentsList() });
    }
    var code = String(body.code || '');
    var allStudents = getStudents();
    if (!allStudents[code]) return jsonOut({ ok: false, error: 'bad_code' });
    var name = allStudents[code];
    var cfg = getConfig();
    if (body.action === 'start' && !body.subject) {
      var subjects = {};
      for (var i = 0; i < SUBJECTS.length; i++)
        subjects[SUBJECTS[i]] = subjectSummary(code, SUBJECTS[i], name, cfg);
      return jsonOut({ ok: true, name: name, config: configForStudent(cfg, code), subjects: subjects });
    }
    var subject = String(body.subject || '');
    if (SUBJECTS.indexOf(subject) === -1) return jsonOut({ ok: false, error: 'bad_subject' });
    var state = getState(code, subject);

    if (body.action === 'start') {
      // اگر آزمون تمام شده و هنوز دفعات مجاز مانده (یا تست/نامحدود)، با کلیک روی کارت از اول شروع می‌شود؛
      // سابقه دفعات قبلی (attempts/history) حفظ می‌شود.
      if (canRetake(cfg, name, state)) {
        state = { answers: {}, finished: false, correct: null, wrong: null, percent: null, finishedAt: null,
          attempts: state.attempts || 0, history: state.history || [] };
        setState(code, subject, state);
      }
      var sum = subjectSummary(code, subject, name, cfg);
      return jsonOut({ ok: true, name: name, answers: state.answers, config: configForStudent(cfg, code),
        finished: state.finished, attempts: sum.attempts, history: sum.history,
        canRetake: sum.canRetake, attemptsLeft: sum.attemptsLeft,
        result: state.finished ? { correct: state.correct, wrong: state.wrong, percent: state.percent } : null });
    }
    if (body.action === 'save') {
      if (state.finished) return jsonOut({ ok: false, error: 'finished' });
      state.answers = body.answers || {};
      setState(code, subject, state);
      return jsonOut({ ok: true });
    }
    if (body.action === 'finish') {
      if (state.finished) {
        return jsonOut({ ok: true, already: true, name: name, config: configForStudent(cfg, code),
          attempts: state.attempts || 0, history: state.history || [],
          result: { correct: state.correct, wrong: state.wrong, percent: state.percent } });
      }
      state.answers = body.answers || {};
      state.correct = body.correct;
      state.wrong = body.wrong;
      state.percent = body.percent;
      state.finished = true;
      state.finishedAt = new Date().toISOString();
      state.attempts = (state.attempts || 0) + 1;
      if (!state.history) state.history = [];
      state.history.push({ percent: state.percent, correct: state.correct, wrong: state.wrong, finishedAt: state.finishedAt });
      setState(code, subject, state);
      var fsum = subjectSummary(code, subject, name, cfg);
      return jsonOut({ ok: true, name: name, config: configForStudent(cfg, code),
        attempts: fsum.attempts, history: fsum.history, canRetake: fsum.canRetake, attemptsLeft: fsum.attemptsLeft,
        result: { correct: state.correct, wrong: state.wrong, percent: state.percent } });
    }
    return jsonOut({ ok: false, error: 'bad_action' });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  if (e.parameter.action === 'results' && e.parameter.key === TEACHER_KEY) {
    return jsonOut({ ok: true, config: getConfig(), students: studentsList() });
  }
  return jsonOut({ ok: false, error: 'forbidden' });
}
