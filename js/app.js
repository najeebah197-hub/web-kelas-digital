(function () {
'use strict';

/* =====================================================================
   1. ASAS
   ===================================================================== */
var BOOT = window.BOOT || {};
var store = {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
};
var $ = function (id) { return document.getElementById(id); };
var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function h(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
function uid() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
function by(list, id) { return (list || []).filter(function (x) { return x.id === id; })[0]; }
function upsert(list, obj) {
  var lama = by(list, obj.id);
  if (lama) Object.keys(obj).forEach(function (k) { lama[k] = obj[k]; }); else list.push(obj);
}
function ymd(d) {
  d = d ? new Date(d) : new Date();
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
function sum(list, f) { return list.reduce(function (a, x) { return a + (Number(f(x)) || 0); }, 0); }
function urlOk(u) { return /^https?:\/\/[^\s"'<>]+$/i.test(u || ''); }
function lines(s) { return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }

/* =====================================================================
   2. BAHASA (BM, English, Arabic)
   ===================================================================== */
var LANGS = ['bm', 'en', 'ar'];
var T = {
  preview: ['Pratonton', 'Preview', 'معاينة'],
  urlBad: ['Pautan belum lengkap. Mulakan dengan https://', 'Incomplete link. Start with https://', 'الرابط غير مكتمل. يبدأ بـ https://'],
  pvNote: ['Jika kotak ini kosong, laman tersebut tidak membenarkan paparan. Tekan Buka.', 'If this box is empty, that site does not allow embedding. Press Open.', 'إذا كان المربع فارغًا فالموقع لا يسمح بالعرض. اضغط فتح.'],
  openLink: ['Buka', 'Open', 'فتح'],
  lampu: ['Lampu Isyarat', 'Traffic Light', 'إشارة المرور'],
  lBetul: ['BETUL', 'TRUE', 'صحيح'],
  lSalah: ['SALAH', 'FALSE', 'خطأ'],
  lTidak: ['TIDAK TAHU', 'NOT SURE', 'لا أدري'],
  lampuHint: ['Tulis soalan atau pernyataan, kemudian tekan Hantar. Boleh juga disebut secara lisan.', 'Type a question or statement, then press Send. You may also just say it aloud.', 'اكتب السؤال ثم اضغط إرسال، أو اقرأه شفهيًا.'],
  sendQ: ['Hantar soalan', 'Send question', 'إرسال السؤال'],
  newQ: ['Soalan baharu', 'New question', 'سؤال جديد'],
  correctIs: ['Jawapan sebenar', 'Correct answer', 'الإجابة الصحيحة'],
  tkShow: ['Tunjuk jawapan', 'Show answers', 'أظهر الإجابات'], tkHide: ['Sembunyi jawapan', 'Hide answers', 'أخفِ الإجابات'],
  unhideNames: ['Tunjuk nama', 'Unhide names', 'أظهر الأسماء'], hideNames: ['Sembunyi nama', 'Hide names', 'أخفِ الأسماء'],
  tkHeld: ['{n} jawapan sudah diterima. Tekan "Tunjuk jawapan" bila cikgu bersedia.', '{n} answers received. Press "Show answers" when you are ready.', 'وصلت {n} إجابات. اضغط «أظهر الإجابات» عندما تكون مستعدًا.'],
  tkNone: ['Menunggu jawapan pelajar…', 'Waiting for student answers…', 'في انتظار إجابات الطلاب…'],
  showNames: ['Tunjuk nama', 'Show names', 'أظهر الأسماء'],
  answeredN: ['{n} sudah jawab', '{n} answered', 'أجاب {n}'],
  liveN: ['LANGSUNG · {n} pelajar', 'LIVE · {n} students', 'مباشر · {n} طالبًا'],
  notLive: ['Pelajar tidak nampak: topik belum diterbitkan', 'Students cannot see this: topic not published', 'الدرس غير منشور فلا يراه الطلاب'],
  teaching: ['Guru sedang mengajar', 'Your teacher is teaching', 'المعلم يدرّس الآن'],
  join: ['Sertai', 'Join', 'انضم'],
  leave: ['Keluar', 'Leave', 'خروج'],
  answerSent: ['Jawapan anda dihantar ✓', 'Your answer is sent ✓', 'أُرسلت إجابتك ✓'],
  pickOne: ['Tekan jawapan anda', 'Tap your answer', 'اضغط إجابتك'],
  noAnswer: ['Masa menjawab sudah tamat', 'Answering has closed', 'انتهى وقت الإجابة'],
  submitQuiz: ['Hantar kuiz untuk disemak guru', 'Submit quiz for your teacher to check', 'أرسل الاختبار للمعلم'],
  openTicketBtn: ['Lengkapkan tiket ini', 'Complete this ticket', 'أكمل هذه البطاقة'],
  dontKnow: ['Tidak tahu', 'Not sure', 'لا أدري'],
  send1: ['Hantar', 'Send', 'إرسال'],
  objCheck: ['Objektif yang sudah dikuasai pelajar (anda tentukan)', 'Objectives this student has mastered (you decide)', 'الأهداف التي أتقنها الطالب'],
  waitReview: ['Jawapan dihantar. Guru akan semak dahulu.', 'Sent. Your teacher will check it first.', 'أُرسلت. سيراجعها المعلم أولًا.'],
  objDone: ['Objektif dikuasai: {n}', 'Objectives mastered: {n}', 'الأهداف المتقنة: {n}'],
  bell: ['Pemberitahuan', 'Notifications', 'الإشعارات'],
  noNotif: ['Tiada pemberitahuan lagi.', 'No notifications yet.', 'لا توجد إشعارات بعد.'],
  newNotif: ['Pemberitahuan baharu', 'New notification', 'إشعار جديد'],
  nReview: ['Guru telah menyemak jawapan anda: {t}', 'Your teacher checked your answers: {t}', 'راجع المعلم إجابتك: {t}'],
  nWork: ['Guru telah menyemak hasil kerja anda ({s}): {t}', 'Your teacher reviewed your work ({s}): {t}', 'راجع المعلم عملك ({s}): {t}'],
  nTasmie: ['Guru telah merekod tasmik anda: {t}', 'Your teacher recorded your tasmie: {t}', 'سجّل المعلم تسميعك: {t}'],
  nStamp: ['Guru memberi anda cop: {t}', 'Your teacher gave you a stamp: {t}', 'منحك المعلم ختمًا: {t}'],
  nDone: ['{n} sudah menjawab semua kerja: {t}', '{n} has answered all the work: {t}', '{n} أجاب عن جميع الأعمال: {t}'],
  nUpload: ['{n} menghantar hasil kerja: {t}', '{n} sent a piece of work: {t}', '{n} أرسل عملًا: {t}'],
  teach: ['Mod Mengajar', 'Teaching mode', 'وضع التدريس'],
  nextAct: ['Aktiviti seterusnya', 'Next activity', 'النشاط التالي'],
  prevAct: ['Sebelum', 'Back', 'السابق'],
  showAns: ['Tunjuk jawapan', 'Show answer', 'أظهر الإجابة'],
  questionN: ['Soalan {n}', 'Question {n}', 'السؤال {n}'],
  endTeach: ['Tamat. Syabas semua!', 'The end. Well done, everyone!', 'انتهى الدرس. أحسنتم جميعًا!'],
  cheerBtn: ['Sorak', 'Cheer', 'تشجيع'],
  fullScreen: ['Skrin penuh', 'Full screen', 'ملء الشاشة'],
  tapObj: ['Tekan objektif yang sudah dicapai.', 'Tap an objective once it is achieved.', 'اضغط على الهدف بعد تحقيقه.'],
  titleStep: ['Tajuk', 'Title', 'العنوان'],
  endStep: ['Tamat', 'End', 'الختام'],
  fontTitle: ['Pilih fon tulisan Arab', 'Choose Arabic font', 'اختر الخط العربي'],
  fontSchool: ['Pilihan guru akan digunakan untuk semua pelajar.', "The teacher's choice applies to all students.", 'اختيار المعلم يُطبَّق على جميع الطلاب.'],
  soundOwn: ['Bunyi selepas dihantar (5 saat). Pilihan: muat naik fail audio sendiri (maks. 2 MB)', 'Sound after submitting (5 seconds). Optional: upload your own audio file (max 2 MB)', 'الصوت بعد الإرسال (5 ثوانٍ). يمكنك رفع ملفك الصوتي'],
  soundSaved: ['Fail bunyi sendiri digunakan.', 'Your own sound file is in use.', 'ملفك الصوتي مستخدم.'],
  useBuiltin: ['Guna bunyi asal', 'Use built-in sound', 'استخدم الصوت الأصلي'],
  objLabel: ['Objektif yang diuji', 'Objective tested', 'الهدف المقيس'],
  auto: ['Automatik (ikut susunan)', 'Automatic (by order)', 'تلقائي'],
  mastered: ['Tahniah! Anda sudah menguasai objektif {n}.', 'Well done! You have mastered objective {n}.', 'أحسنت! لقد أتقنت الهدف رقم {n}.'],
  drum: ['Sedia…', 'Get ready…', 'استعد…'],
  next: ['Seterusnya', 'Next', 'التالي'],
  achieved: ['Dikuasai', 'Mastered', 'مُتقَن'],
  remind: ['Peringatan: siapkan kerja anda', 'Reminder: finish your work', 'تذكير: أكمل أعمالك'],
  remindTicket: ['{n} tiket keluar belum dijawab', '{n} exit ticket(s) not answered', 'بطاقات خروج لم تُجَب: {n}'],
  remindFix: ['Hasil kerja perlu dibaiki', 'Work that needs fixing', 'عمل يحتاج إلى تصحيح'],
  later: ['Nanti', 'Later', 'لاحقًا'],
  train: ['Tiket Kereta Api', 'Train Ticket', 'تذكرة القطار'],
  rumusan: ['Rumusan Satu Ayat', 'One Sentence Summary', 'تلخيص في جملة واحدة'],
  oneAsk: ['Rumuskan pelajaran hari ini dalam SATU ayat.', "Summarise today's lesson in ONE sentence.", 'لخّص درس اليوم في جملة واحدة.'],
  exportBtn: ['Eksport ke Excel / Google Sheets', 'Export to Spreadsheet / Excel', 'تصدير إلى جدول البيانات'],
  exporting: ['Sedang menyediakan hamparan…', 'Preparing spreadsheet…', 'جارٍ إعداد الجدول…'],
  exportReady: ['Hamparan siap', 'Spreadsheet ready', 'الجدول جاهز'],
  openSheet: ['Buka Google Sheets', 'Open Google Sheets', 'فتح جداول جوجل'],
  dlExcel: ['Muat turun Excel', 'Download Excel', 'تنزيل Excel'],
  rows: ['baris', 'rows', 'سطرًا'],
  hearIt: ['Dengar bunyi', 'Play sound', 'استمع'],
  newStamp: ['Anda mendapat cop baharu!', 'You got a new stamp!', 'حصلت على ختم جديد!'],
  bigFile: ['Fail melebihi 30 MB. Muat naik ke Google Drive dan tampal pautannya di sini.', 'File is over 30 MB. Upload it to Google Drive and paste the link here.', 'حجم الملف أكبر من 30 ميغابايت. ارفعه إلى Google Drive والصق الرابط هنا.'],
  matHint: ['Muat naik terus: maksimum 30 MB. Fail lebih besar: letak di Google Drive, tampal pautannya.', 'Direct upload: up to 30 MB. Larger files: put them in Google Drive and paste the link.', 'الرفع المباشر حتى 30 ميغابايت. أما الملفات الأكبر فضعها في Google Drive والصق الرابط.'],
  openMyDrive: ['Buka Google Drive', 'Open Google Drive', 'فتح درايف'],
  answersTab: ['Jawapan Kuiz & Tiket Keluar', 'Quiz & Exit Ticket Answers', 'إجابات الاختبار وبطاقات الخروج'],
  unchecked: ['Belum disemak', 'Not checked', 'لم تُراجَع'],
  checked: ['Sudah disemak', 'Checked', 'تمت المراجعة'],
  markCheck: ['Simpan semakan', 'Save review', 'حفظ المراجعة'],
  fullMarks: ['Markah penuh', 'Out of', 'الدرجة الكاملة'],
  answerLbl: ['Jawapan', 'Answer', 'الإجابة'],
  quizLink: ['Pautan kuiz luar (pilihan): Wordwall, Google Form, Quizizz atau kod embed', 'External quiz link (optional): Wordwall, Google Form, Quizizz or embed code', 'رابط اختبار خارجي (اختياري)'],
  qLink: ['Pautan / kod embed untuk soalan ini (pilihan)', 'Link / embed code for this question (optional)', 'رابط أو رمز تضمين للسؤال (اختياري)'],
  extHint: ['Jika kotak tidak keluar, tekan "Buka di tab baru".', 'If the box stays empty, press "Open in new tab".', 'إذا لم يظهر المحتوى فاضغط "فتح في تبويب جديد".'],
  scoreReq: ['Markah saya (wajib)', 'My score (required)', 'درجتي (إلزامي)'],
  shotLbl: ['Tangkapan skrin markah (wajib, gambar)', 'Screenshot of your score (required, image)', 'لقطة شاشة للدرجة (إلزامي، صورة)'],
  shotNeed: ['Sila muat naik tangkapan skrin markah anda.', 'Please upload a screenshot of your score.', 'يرجى رفع لقطة شاشة لدرجتك.'],
  scoreNeed: ['Sila tulis markah anda.', 'Please write your score.', 'يرجى كتابة درجتك.'],
  shotView: ['Lihat tangkapan skrin', 'View screenshot', 'عرض لقطة الشاشة'],
  ansDel: ['Padam jawapan ini', 'Delete this answer', 'حذف هذه الإجابة'],
  ansDelHint: ['Jawapan dan tangkapan skrin akan dipadam. Pelajar boleh menjawab semula.', 'The answer and screenshot will be deleted. The student can answer again.', 'ستُحذف الإجابة ولقطة الشاشة ويمكن للطالب الإجابة مجددًا.'],
  myScore: ['Markah saya di laman kuiz (pilihan)', 'My score on the quiz site (optional)', 'درجتي في موقع الاختبار (اختياري)'],
  passText: ['Teks tiket (kosong = automatik, tanda - = sembunyi)', 'Boarding pass text (blank = automatic, - = hide)', 'نصوص البطاقة'],
  themeLight: ['Cerah', 'Light', 'فاتح'],
  themeSunset: ['Senja', 'Sunset', 'الغروب'],
  themeDark: ['Gelap', 'Dark', 'داكن'],
  soundOn: ['Bunyi: hidup', 'Sound: on', 'الصوت: مفعَّل'],
  soundOff: ['Bunyi: senyap', 'Sound: muted', 'الصوت: مكتوم'],
  studentCard: ['Kad Cop Digital', 'Digital Stamp Card', 'بطاقة الأختام'],
  studentId: ['ID Pelajar', 'Student ID', 'رقم الطالب'],
  tapStamps: ['Tekan untuk lihat cop', 'Tap to see stamps', 'اضغط لرؤية الأختام'],
  tapBack: ['Tekan untuk pusing semula', 'Tap to flip back', 'اضغط للعودة'],
  stampCount: ['cop dikumpul', 'stamps collected', 'من الأختام'],
  card: ['Kad', 'Card', 'البطاقة'],
  fields: ['Ruang tiket (satu baris satu: TAJUK | Soalan | nombor objektif)', 'Boarding pass fields (one per line: LABEL | Question)', 'خانات البطاقة (سطر لكل خانة: العنوان | السؤال)'],
  fillAll: ['Isi semua ruang dahulu.', 'Fill in every field first.', 'املأ جميع الخانات أولًا.'],
  tagline: ['Pelajaran harian, tiket keluar dan pasport cop digital dalam satu tempat.', 'Your daily lessons, exit tickets and digital stamp passport in one place.', 'دروسك اليومية وبطاقات الخروج وجواز الأختام في مكان واحد.'],
  signin: ['Log masuk dengan Google', 'Sign in with Google', 'تسجيل الدخول بحساب Google'],
  preparing: ['Menyediakan…', 'Preparing…', 'جارٍ التحضير…'],
  signinHint: ['Guna akaun Google sekolah atau peribadi.', 'Use your school or personal Google account.', 'استخدم حساب Google المدرسي أو الشخصي.'],
  notSetup: ['Log masuk guru belum disiapkan. Guru: tambah GURU_ID (nombor 8-12 digit) dalam Script Properties.', 'Teacher sign-in is not set up yet. Teacher: add GURU_ID (8-12 digits) in Script Properties.', 'لم يتم إعداد دخول المعلم بعد. أضف GURU_ID في Script Properties.'],
  retry: ['Cuba lagi', 'Try again', 'أعد المحاولة'],
  welcome: ['Selamat datang', 'Welcome', 'مرحبًا'],
  fullName: ['Nama penuh', 'Full name', 'الاسم الكامل'],
  chooseClass: ['Pilih kelas', 'Choose your class', 'اختر صفك'],
  start: ['Mula', 'Start', 'ابدأ'],
  saving: ['Menyimpan…', 'Saving…', 'جارٍ الحفظ…'],
  blocked: ['Akaun ini telah dinyahaktifkan. Sila hubungi guru.', 'This account has been deactivated. Please contact your teacher.', 'تم تعطيل هذا الحساب. يرجى التواصل مع المعلم.'],
  logout: ['Log keluar', 'Log out', 'تسجيل الخروج'],
  refresh: ['Muat semula data', 'Refresh data', 'تحديث البيانات'],
  theme: ['Tukar tema', 'Toggle theme', 'تغيير المظهر'],
  menu: ['Menu', 'Menu', 'القائمة'],
  syncing: ['Menyimpan', 'Syncing', 'جارٍ المزامنة'],
  offline: ['Menunggu rangkaian', 'Waiting for network', 'بانتظار الشبكة'],
  saved: ['Disimpan', 'Saved', 'تم الحفظ'],
  home: ['Utama', 'Home', 'الرئيسية'],
  dashboard: ['Papan Pemuka', 'Dashboard', 'لوحة المتابعة'],
  topics: ['Topik', 'Topics', 'الدروس'],
  tickets: ['Tiket Keluar', 'Exit Tickets', 'بطاقات الخروج'],
  tasmie: ['Tasmik', 'Tasmie', 'التسميع'],
  review: ['Semak Hasil Kerja', 'Review Work', 'مراجعة الأعمال'],
  reports: ['Laporan', 'Reports', 'التقارير'],
  settings: ['Tetapan', 'Settings', 'الإعدادات'],
  passport: ['Pasport Cop', 'Stamp Passport', 'جواز الأختام'],
  records: ['Rekod Saya', 'My Records', 'سجلي'],
  leaderboard: ['Kedudukan', 'Leaderboard', 'لوحة الصدارة'],
  greeting: ['Assalamualaikum, {n}', 'Assalamualaikum, {n}', 'السلام عليكم، {n}'],
  stamps: ['Cop', 'Stamps', 'الأختام'],
  points: ['Mata kuiz', 'Quiz points', 'نقاط الاختبار'],
  pending: ['Belum dijawab', 'Pending tickets', 'بطاقات لم تُنجَز'],
  todayTopic: ['Topik hari ini', "Today's topic", 'درس اليوم'],
  openTopic: ['Buka topik', 'Open topic', 'افتح الدرس'],
  allTopics: ['Semua topik', 'All topics', 'كل الدروس'],
  noTopics: ['Belum ada topik diterbitkan.', 'No published topics yet.', 'لا توجد دروس منشورة بعد.'],
  topicN: ['Topik {n}', 'Topic {n}', 'الدرس {n}'],
  done: ['Selesai', 'Completed', 'مكتمل'],
  todo: ['Belum', 'Pending', 'لم يكتمل'],
  accepted: ['Diterima', 'Accepted', 'مقبول'],
  fix: ['Perlu dibaiki', 'Needs fixing', 'يحتاج إلى تصحيح'],
  waiting: ['Menunggu semakan', 'Awaiting review', 'بانتظار المراجعة'],
  fresh: ['Baharu', 'New', 'جديد'],
  draft: ['Draf', 'Draft', 'مسودة'],
  published: ['Diterbitkan', 'Published', 'منشور'],
  hidden: ['Disorok', 'Hidden', 'مخفي'],
  back: ['Kembali', 'Back', 'رجوع'],
  objectives: ['Objektif Pembelajaran', 'Lesson Objectives', 'أهداف الدرس'],
  materials: ['Bahan / ABM', 'Materials', 'المواد'],
  slides: ['Slaid', 'Slides', 'الشرائح'],
  video: ['Video', 'Video', 'فيديو'],
  game: ['Permainan', 'Game', 'لعبة'],
  exit: ['Tiket Keluar', 'Exit Ticket', 'بطاقة الخروج'],
  myWork: ['Hasil Kerja', 'My Work', 'أعمالي'],
  empty: ['Belum ada apa-apa di sini.', 'Nothing here yet.', 'لا يوجد شيء هنا بعد.'],
  openNew: ['Buka di tab baharu', 'Open in new tab', 'فتح في تبويب جديد'],
  openGame: ['Buka permainan', 'Open game', 'افتح اللعبة'],
  gameHint: ['Jika permainan tidak muncul di sini, tekan "Buka permainan".', 'If the game does not appear here, press "Open game".', 'إذا لم تظهر اللعبة، اضغط «افتح اللعبة».'],
  plane: ['Tiket Kapal Terbang', 'Plane Ticket', 'تذكرة الطائرة'],
  kuiz: ['Kuiz', 'Quiz', 'اختبار'],
  refleksi: ['Refleksi', 'Reflection', 'تأمل'],
  boarding: ['Pas Masuk Ilmu', 'Boarding Pass', 'بطاقة الصعود'],
  learned: ['Apa yang saya pelajari', 'What I learned', 'ماذا تعلمت'],
  confused: ['Apa yang masih keliru', 'What still confuses me', 'ما الذي لا يزال غامضًا'],
  mood: ['Bagaimana perasaan anda tentang pelajaran ini?', 'How do you feel about this lesson?', 'كيف تشعر تجاه هذا الدرس؟'],
  comment: ['Ulasan ringkas', 'Short comment', 'تعليق قصير'],
  tasmieTitle: ['Tajuk', 'Title', 'الموضوع'],
  section: ['Subtajuk / Bahagian', 'Subtitle / Section', 'العنوان الفرعي'],
  audio: ['Fail audio (pilihan)', 'Audio file (optional)', 'ملف صوتي (اختياري)'],
  choose: ['Pilih…', 'Select…', 'اختر…'],
  submit: ['Hantar', 'Submit', 'إرسال'],
  submitted: ['Sudah dihantar', 'Submitted', 'تم الإرسال'],
  marking: ['Dihantar. Markah sedang disemak…', 'Sent. Marking your answers…', 'تم الإرسال. جارٍ التصحيح…'],
  score: ['Markah: {a} / {b}', 'Score: {a} / {b}', 'الدرجة: {a} / {b}'],
  correctAns: ['Jawapan betul', 'Correct answer', 'الإجابة الصحيحة'],
  yourAns: ['Jawapan anda', 'Your answer', 'إجابتك'],
  answerAll: ['Jawab semua soalan dahulu.', 'Answer every question first.', 'أجب عن جميع الأسئلة أولًا.'],
  'true': ['Betul', 'True', 'صحيح'],
  'false': ['Salah', 'False', 'خطأ'],
  rwChecking: ['Menyemak jawapan anda…', 'Checking your answers…', 'جارٍ تصحيح إجاباتك…'],
  rwSad: ['Ada jawapan yang salah. Tak mengapa, semak dan cuba lagi!', 'Some answers were wrong. That is okay, review and try again!', 'بعض الإجابات خاطئة. لا بأس، راجع وحاول مرة أخرى!'],
  rwBoard: ['Kad Boarding', 'Boarding Pass', 'بطاقة الصعود'],
  rwPassenger: ['Penumpang', 'Passenger', 'الراكب'],
  rwTo: ['Destinasi', 'Destination', 'الوجهة'],
  rwStamped: ['TELAH DICOP', 'BOARDED', 'تم الختم'],
  rwFly: ['Terbang ke', 'Flying to', 'نطير إلى'],
  rwRide: ['Dalam perjalanan ke', 'Riding to', 'في الطريق إلى'],
  rwArrived: ['Selamat tiba!', 'Arrived!', 'وصلنا!'],
  rwSkip: ['Langkau ⏭', 'Skip ⏭', 'تخطي ⏭'],
  rwGift: ['Tahniah! Hadiah untuk anda 🎁', 'Congratulations! A gift for you 🎁', 'مبروك! هدية لك 🎁'],
  rwScroll: ['Tahniah! Ringkasan yang bagus 📜', 'Congratulations! Great summary 📜', 'مبروك! ملخص رائع 📜'],
  rwTrophy: ['Tahniah! Piala untuk anda 🏆', 'Congratulations! A trophy for you 🏆', 'مبروك! كأس لك 🏆'],
  rwMedal_gold: ['Pingat Emas 🥇', 'Gold Medal 🥇', 'ميدالية ذهبية 🥇'],
  rwMedal_silver: ['Pingat Perak 🥈', 'Silver Medal 🥈', 'ميدالية فضية 🥈'],
  rwMedal_bronze: ['Pingat Gangsa 🥉', 'Bronze Medal 🥉', 'ميدالية برونزية 🥉'],
  rwDay: ['Dihantar pada hari ke-{n} selepas guru menerbitkan', 'Submitted on day {n} after the teacher published', 'أُرسل في اليوم {n} بعد نشر المعلم'],
  stampEarned: ['Cop diperoleh!', 'Stamp earned!', 'حصلت على ختم!'],
  close: ['Tutup', 'Close', 'إغلاق'],
  uploadTitle: ['Muat naik hasil kerja', 'Upload your work', 'ارفع عملك'],
  uploadHint: ['PDF, gambar, audio, video, Word atau PowerPoint (maks. 10 MB)', 'PDF, image, audio, video, Word or PowerPoint (max 10 MB)', 'PDF أو صورة أو صوت أو Word (بحد أقصى 10 ميغابايت)'],
  orLink: ['Atau tampal pautan', 'Or paste a link', 'أو الصق رابطًا'],
  send: ['Hantar hasil kerja', 'Send work', 'أرسل العمل'],
  needFile: ['Pilih fail atau tampal pautan yang sah.', 'Choose a file or paste a valid link.', 'اختر ملفًا أو الصق رابطًا صحيحًا.'],
  tooBig: ['Fail melebihi 10 MB.', 'File is larger than 10 MB.', 'الملف أكبر من 10 ميغابايت.'],
  badType: ['Jenis fail ini tidak dibenarkan.', 'This file type is not allowed.', 'نوع الملف غير مسموح.'],
  teacherNote: ['Ulasan guru', "Teacher's comment", 'تعليق المعلم'],
  locked: ['Belum diperoleh', 'Locked', 'لم يُفتح بعد'],
  teacherStamp: ['Anugerah guru', 'Teacher award', 'جائزة المعلم'],
  dlPdf: ['Muat turun PDF', 'Download PDF', 'تنزيل PDF'],
  makingPdf: ['Menjana PDF…', 'Creating PDF…', 'جارٍ إنشاء الملف…'],
  pdfReady: ['PDF sudah siap', 'Your PDF is ready', 'الملف جاهز'],
  download: ['Muat turun', 'Download', 'تنزيل'],
  quizRecords: ['Tiket keluar & kuiz', 'Exit tickets & quizzes', 'بطاقات الخروج والاختبارات'],
  tasmieHistory: ['Sejarah tasmik', 'Tasmie history', 'سجل التسميع'],
  date: ['Tarikh', 'Date', 'التاريخ'],
  topic: ['Topik', 'Topic', 'الدرس'],
  type: ['Jenis', 'Type', 'النوع'],
  mark: ['Markah', 'Marks', 'الدرجة'],
  level: ['Tahap', 'Level', 'المستوى'],
  note: ['Catatan', 'Note', 'ملاحظة'],
  lancar: ['Lancar', 'Fluent', 'متقن'],
  kurang: ['Kurang Lancar', 'Partly fluent', 'متوسط'],
  tidak: ['Tidak Lancar', 'Not fluent', 'ضعيف'],
  myClass: ['Kedudukan kelas saya', 'My class ranking', 'ترتيب صفي'],
  name: ['Nama', 'Name', 'الاسم'],
  cls: ['Kelas', 'Class', 'الصف'],
  allClasses: ['Semua kelas', 'All classes', 'كل الصفوف'],
  todayDash: ['Papan Pemuka Hari Ini', "Today's Dashboard", 'متابعة اليوم'],
  addTopic: ['Tambah topik', 'Add topic', 'إضافة درس'],
  recordTasmie: ['Rekod tasmik', 'Record tasmie', 'تسجيل التسميع'],
  activeStudents: ['Aktif hari ini', 'Active today', 'النشطون اليوم'],
  ticketsSent: ['Tiket dihantar', 'Tickets submitted', 'البطاقات المرسلة'],
  stampsGiven: ['Cop diberikan', 'Stamps awarded', 'الأختام الممنوحة'],
  pendingReview: ['Menunggu semakan', 'Pending review', 'بانتظار المراجعة'],
  todayN: ['{n} hari ini', '{n} today', 'اليوم: {n}'],
  ofStudents: ['daripada {n} pelajar', 'of {n} students', 'من أصل {n} من الطلاب'],
  trend: ['Trend Hantaran & Cop', 'Submission & Stamp Trend', 'الإرسال والأختام'],
  submissions: ['Hantaran', 'Submissions', 'الإرسال'],
  notYet: ['Belum Hantar', 'Not Submitted Yet', 'لم يرسلوا بعد'],
  allSent: ['Semua sudah hantar. Alhamdulillah!', 'Everyone has submitted. Alhamdulillah!', 'أرسل الجميع. الحمد لله!'],
  noToday: ['Tetapkan "topik hari ini" di halaman Topik.', 'Set a "today\'s topic" on the Topics page.', 'حدد درس اليوم من صفحة الدروس.'],
  search: ['Cari…', 'Search…', 'بحث…'],
  order: ['Susunan', 'Order', 'الترتيب'],
  title: ['Tajuk', 'Title', 'العنوان'],
  status: ['Status', 'Status', 'الحالة'],
  actions: ['Tindakan', 'Actions', 'إجراءات'],
  edit: ['Sunting', 'Edit', 'تعديل'],
  view: ['Lihat', 'View', 'عرض'],
  publish: ['Terbit', 'Publish', 'نشر'],
  hide: ['Sorok', 'Hide', 'إخفاء'],
  setToday: ['Jadikan topik hari ini', "Set as today's topic", 'اجعله درس اليوم'],
  isToday: ['Hari ini', 'Today', 'اليوم'],
  del: ['Padam', 'Delete', 'حذف'],
  cancel: ['Batal', 'Cancel', 'إلغاء'],
  confirmDelTopic: ['Padam topik ini bersama bahan dan tiket keluarnya? Rekod pelajar dikekalkan.', 'Delete this topic with its materials and tickets? Student records are kept.', 'حذف هذا الدرس ومواده؟ تبقى سجلات الطلاب.'],
  confirmDel: ['Padam item ini?', 'Delete this item?', 'حذف هذا العنصر؟'],
  newTopic: ['Topik baharu', 'New topic', 'درس جديد'],
  editTopic: ['Sunting topik', 'Edit topic', 'تعديل الدرس'],
  titleBM: ['Tajuk (Bahasa Melayu) *', 'Title (Malay) *', 'العنوان (بالملايوية) *'],
  titleEN: ['Tajuk (English)', 'Title (English)', 'العنوان (بالإنجليزية)'],
  titleAR: ['Tajuk (Arab)', 'Title (Arabic)', 'العنوان (بالعربية)'],
  objLines: ['Objektif (satu baris satu objektif)', 'Objectives (one per line)', 'الأهداف (هدف في كل سطر)'],
  classNone: ['Kelas (tidak dipilih = semua kelas)', 'Classes (none selected = all)', 'الصفوف (بدون اختيار = الكل)'],
  stampDesign: ['Reka bentuk cop', 'Stamp design', 'تصميم الختم'],
  content: ['Bahan pengajaran', 'Teaching content', 'محتوى الدرس'],
  drivePick: ['📂 Pilih dari Google Drive', '📂 Choose from Google Drive', '📂 اختيار من جوجل درايف'],
  driveBtn: ['📂 Drive', '📂 Drive', '📂 درايف'],
  driveTitle: ['Pilih fail dari Google Drive', 'Choose a file from Google Drive', 'اختر ملفاً من جوجل درايف'],
  driveHint: ['Fail akan dikongsi sebagai "sesiapa yang ada pautan: lihat sahaja" supaya pelajar boleh membukanya.', 'The file is shared as "anyone with the link: view only" so students can open it.', 'تتم مشاركة الملف كـ «أي شخص لديه الرابط: عرض فقط» ليتمكن الطلاب من فتحه.'],
  driveNone: ['Tiada fail dijumpai. Cuba kata kunci lain.', 'No files found. Try another keyword.', 'لا توجد ملفات. جرّب كلمة أخرى.'],
  driveShared: ['Fail dipilih dan dikongsi untuk pelajar.', 'File chosen and shared with students.', 'تم اختيار الملف ومشاركته مع الطلاب.'],
  driveLinked: ['Fail dipilih.', 'File chosen.', 'تم اختيار الملف.'],
  ytPrivHint: ['Video YouTube mesti "Unlisted" atau "Public". Video "Private" tidak boleh dimainkan oleh pelajar.', 'YouTube videos must be "Unlisted" or "Public". "Private" videos cannot be played by students.', 'يجب أن يكون فيديو يوتيوب «غير مدرج» أو «عام». لا يمكن تشغيل الفيديو «الخاص».'],
  addFile: ['+ Fail nota / ABM', '+ Note / material file', '+ ملف'],
  addLink: ['+ Pautan nota', '+ Note link', '+ رابط'],
  addSlides: ['+ Google Slides', '+ Google Slides', '+ شرائح'],
  addVideo: ['+ YouTube', '+ YouTube', '+ يوتيوب'],
  addGame: ['+ Permainan', '+ Game', '+ لعبة'],
  itemTitle: ['Nama paparan', 'Display name', 'اسم العرض'],
  link: ['Pautan', 'Link', 'الرابط'],
  fileSaved: ['Fail tersimpan di Drive', 'File saved in Drive', 'الملف محفوظ'],
  saveDraft: ['Simpan draf', 'Save draft', 'حفظ كمسودة'],
  needTitle: ['Isi tajuk Bahasa Melayu.', 'Enter the Malay title.', 'أدخل العنوان بالملايوية.'],
  badLink: ['Ada pautan tidak sah. Pautan mesti bermula https://', 'A link is invalid. It must start with https://', 'يوجد رابط غير صحيح.'],
  totalBig: ['Jumlah fail dalam satu simpanan melebihi 30 MB. Simpan dahulu, kemudian tambah bakinya.', 'Files in one save exceed 30 MB. Save first, then add the rest.', 'حجم الملفات أكبر من 30 ميغابايت.'],
  newTicket: ['+ Tiket baharu', '+ New ticket', '+ بطاقة جديدة'],
  linkedTopic: ['Topik berkaitan', 'Linked topic', 'الدرس المرتبط'],
  ticketType: ['Jenis tiket keluar', 'Ticket type', 'نوع البطاقة'],
  instruction: ['Arahan kepada pelajar', 'Instructions for students', 'التعليمات'],
  question: ['Soalan {n}', 'Question {n}', 'السؤال {n}'],
  questionText: ['Teks soalan', 'Question text', 'نص السؤال'],
  mcq: ['Aneka pilihan', 'Multiple choice', 'اختيار من متعدد'],
  tf: ['Betul / Salah', 'True / False', 'صح / خطأ'],
  fill: ['Isi tempat kosong', 'Fill in the blank', 'املأ الفراغ'],
  optionN: ['Pilihan {n}', 'Option {n}', 'الخيار {n}'],
  markCorrect: ['Tandakan bulatan pada jawapan betul.', 'Select the circle of the correct answer.', 'حدد الإجابة الصحيحة.'],
  marks: ['Markah', 'Marks', 'الدرجة'],
  addQ: ['+ Tambah soalan', '+ Add question', '+ سؤال'],
  preview: ['Pratonton pelajar', 'Student preview', 'معاينة الطالب'],
  qInvalid: ['Lengkapkan setiap soalan dan tandakan jawapan betul.', 'Complete every question and mark the correct answer.', 'أكمل كل سؤال وحدد الإجابة.'],
  reuse: ['Guna semula untuk topik lain', 'Reuse for another topic', 'إعادة الاستخدام لدرس آخر'],
  copy: ['Salin', 'Copy', 'نسخ'],
  reopen: ['Buka semula', 'Reopen', 'إعادة فتح'],
  reopenAll: ['Buka semula untuk semua', 'Reopen for everyone', 'إعادة الفتح للجميع'],
  reopenHint: ['Membuka semula akan memadam jawapan lama supaya pelajar boleh jawab lagi.', 'Reopening removes the old answer so the student can try again.', 'إعادة الفتح تحذف الإجابة السابقة.'],
  selAll: ['Pilih semua', 'Select all', 'تحديد الكل'], selNone: ['Nyahpilih semua', 'Unselect all', 'إلغاء تحديد الكل'],
  selN: ['{n} pelajar dipilih – rekod yang sama disimpan untuk semua', '{n} students selected – the same record is saved for all', 'تم تحديد {n} طالبًا – يُحفظ السجل نفسه للجميع'],
  selSaved: ['Disimpan untuk {n} pelajar.', 'Saved for {n} students.', 'تم الحفظ لـ {n} طالبًا.'],
  chooseStudent: ['Pilih pelajar di senarai.', 'Choose a student from the list.', 'اختر طالبًا من القائمة.'],
  recordings: ['Rakaman pelajar', "Student's recordings", 'تسجيلات الطالب'],
  play: ['Mainkan', 'Play', 'تشغيل'],
  loading: ['Memuatkan…', 'Loading…', 'جارٍ التحميل…'],
  save: ['Simpan', 'Save', 'حفظ'],
  needTasmie: ['Pilih tajuk dan tahap kelancaran.', 'Choose a title and fluency level.', 'اختر العنوان والمستوى.'],
  queue: ['Senarai semakan', 'Queue', 'قائمة المراجعة'],
  all: ['Semua', 'All', 'الكل'],
  previewFile: ['Pratonton fail', 'Preview file', 'معاينة الملف'],
  openDrive: ['Buka di Drive', 'Open in Drive', 'فتح في Drive'],
  accept: ['Terima', 'Accept', 'قبول'],
  award: ['Anugerahkan cop', 'Award stamp', 'منح ختم'],
  chooseItem: ['Pilih satu hasil kerja.', 'Choose an item.', 'اختر عملًا.'],
  tabRancang: ['Pelan Mengajar', 'Lesson Plan', 'برنامج التدريس'],
  tabProgram: ['Program Kerja', 'Scheme of Work', 'برنامج العمل'],
  visitorName: ['Pelawat', 'Visitor', 'زائر'],
  lwTab: ['Pelawat', 'Visitors', 'الزائرون'],
  lwName: ['Nama anda', 'Your name', 'اسمك'],
  lwVisitors: ['{n} pelawat', '{n} visitors', '{n} زائرين'],
  lwComments: ['{n} komen', '{n} comments', '{n} تعليقات'],
  lwStamps: ['{n} cop', '{n} stamps', '{n} أختام'],
  lwVisits: ['{n} kali masuk', 'entered {n} times', 'دخل {n} مرات'],
  lwLast: ['Terakhir', 'Last', 'الأخيرة'],
  lwDelAll: ['Padam semua daripada pelawat ini', 'Delete everything from this visitor', 'حذف كل ما من هذا الزائر'],
  lwDelAllAsk: ['Padam semua komen dan cop daripada pelawat ini?', 'Delete all comments and stamps from this visitor?', 'حذف جميع التعليقات والأختام من هذا الزائر؟'],
  lwSeeAll: ['Lihat semua', 'See all', 'عرض الكل'],
  dkBack: ['Kembali ke semua lesson', 'Back to all lessons', 'العودة إلى جميع الدروس'],
  dkOpenHint: ['Tekan kad untuk buka, zum dan edit.', 'Click a card to open, zoom and edit.', 'اضغطي على البطاقة لفتحها وتكبيرها وتعديلها.'],
  dkOther: ['Peperiksaan / cuti / catatan', 'Exam / holiday / note', 'اختبار / إجازة / ملاحظة'],
  dkEditedMark: ['disunting', 'edited', 'معدَّل'],
  dkWeekAll: ['Semua', 'All', 'الكل'],
  dkNoWeek: ['Tiada minggu', 'No week', 'بلا أسبوع'],
  dkPeriodNo: ['Sesi', 'Period', 'الحصة'],
  dkAddLesson: ['Tambah lesson', 'Add lesson', 'إضافة درس'],
  dkDelLesson: ['Padam lesson ini', 'Delete this lesson', 'حذف هذا الدرس'],
  dkDelLessonAsk: ['Padam lesson ini daripada dokumen?', 'Delete this lesson from the document?', 'حذف هذا الدرس من الملف؟'],
  dkClass: ['Kelas yang diajar', 'Class taught', 'الفصل المُدرَّس'],
  dkClassPick: ['— pilih kelas —', '— choose class —', '— اختر الفصل —'],
  dkAkhlak: ['Cadangan akhlak', 'Suggest a value', 'اقتراح سلوك'],
  dkAkhlakNew: ['Idea lain', 'Another idea', 'فكرة أخرى'],
  dkAkhlakHint: ['Cadangan mengikut tajuk. Edit atau tekan "Idea lain" jika tidak sesuai.', 'Suggested from the topic. Edit it or press "Another idea" if it does not fit.', 'اقتراح بحسب الموضوع. عدّليه أو اضغطي «فكرة أخرى» إن لم يناسب.'],
  dkLessonAdded: ['Lesson baharu ditambah. Isi dan tekan Simpan.', 'New lesson added. Fill it in and press Save.', 'أُضيف درس جديد. املئيه ثم اضغطي حفظ.'],
  dkTopicsN: ['{n} topik', '{n} topics', '{n} موضوعًا'],
  dkFullDoc: ['Papar dokumen penuh', 'Show the full document', 'عرض الملف كاملًا'],
  dkAllTopics: ['Semua topik Program Kerja', 'All Scheme of Work topics', 'جميع موضوعات برنامج العمل'],
  dkOpenProg: ['Buka Program Kerja', 'Open Scheme of Work', 'فتح برنامج العمل'],
  lwTitle: ['Lawatan pelawat', 'Visitor visits', 'زيارات الزائرين'],
  lwStamp: ['Telah dilawat', 'Visited', 'تمت الزيارة'],
  lwComment: ['Komen / Cadangan', 'Comment / Suggestion', 'تعليق / اقتراح'],
  lwSend: ['Hantar komen', 'Send comment', 'إرسال التعليق'],
  lwGive: ['Beri cop "Telah dilawat"', 'Give the "Visited" stamp', 'وضع ختم «تمت الزيارة»'],
  lwSent: ['Dihantar kepada guru.', 'Sent to the teacher.', 'تم الإرسال إلى المعلمة.'],
  lwNone: ['Belum ada lawatan.', 'No visits yet.', 'لا توجد زيارات بعد.'],
  lwEntered: ['{n} masuk sebagai pelawat', '{n} entered as a visitor', '{n} دخل/ت كزائر'],
  lwCommented: ['{n} menghantar komen', '{n} sent a comment', '{n} أرسل/ت تعليقًا'],
  lwMine: ['Komen anda', 'Your comments', 'تعليقاتك'],
  lwPh: ['Tulis komen atau cadangan untuk guru...', 'Write a comment or suggestion for the teacher...', 'اكتب تعليقًا أو اقتراحًا للمعلمة...'],
  dkUpload: ['Muat naik fail', 'Upload file', 'رفع ملف'],
  dkEmptyG: ['Belum ada fail. Muat naik fail Word, Excel, PDF atau lain-lain; fail kekal seperti asal.', 'No files yet. Upload Word, Excel, PDF or any file; files stay exactly as they are.', 'لا توجد ملفات بعد. ارفع ملف Word أو Excel أو PDF أو غيرها؛ تبقى الملفات كما هي.'],
  dkEmptyV: ['Belum ada fail.', 'No files yet.', 'لا توجد ملفات بعد.'],
  dkOpen: ['Buka', 'Open', 'فتح'],
  tabKal: ['Kalendar', 'Calendar', 'التقويم'],
  kalTitle: ['Kalendar', 'Calendar', 'التقويم'],
  kalYear: ['Kalendar setahun', 'Year calendar', 'التقويم السنوي'],
  kalStart: ['bermula', 'starts', 'يبدأ'],
  kalEnd: ['tamat', 'ends', 'ينتهي'],
  kalCat_pub: ['Cuti kelepasan awam', 'Public holiday', 'إجازة رسمية'],
  kalCat_brk: ['Cuti penggal', 'Term holiday', 'إجازة الفصل'],
  kalCat_evt: ['Program / acara', 'Programme / event', 'برنامج / فعالية'],
  kalCat_exm: ['Peperiksaan', 'Examination', 'امتحان'],
  kalCat_trm: ['Penggal (mula/tamat)', 'Term (start/end)', 'الفصل (بداية/نهاية)'],
  kalHjNote: ['Tarikh Hijri dikira automatik; mungkin berbeza sehari daripada penetapan rasmi.', 'Hijri dates are calculated automatically and may differ by a day from the official announcement.', 'التواريخ الهجرية محسوبة تلقائيًا وقد تختلف بيوم عن الإعلان الرسمي.'],
  kalSched: ['Jadual Penggal', 'Term Schedule', 'جدول الفصول الدراسية'],
  kalBreak: ['Cuti Penggal', 'Term Holidays', 'إجازات الفصول'],
  kalPub: ['Cuti Kelepasan Awam', 'Public Holidays', 'الإجازات الرسمية'],
  kalExam: ['Peperiksaan Awam', 'Public Examinations', 'الامتحانات العامة'],
  kalWhat: ['Perkara', 'Item', 'البند'],
  kalFrom: ['Dari', 'From', 'من'],
  kalTo: ['Hingga', 'To', 'إلى'],
  kalDays: ['Hari', 'Days', 'أيام'],
  kalHijri: ['Hijri (kiraan)', 'Hijri (calculated)', 'هجري (حساب)'],
  kalDate: ['Tarikh', 'Date', 'التاريخ'],
  kalInTerm: ['Sekarang: {n}', 'Now: {n}', 'الآن: {n}'],
  kalOff: ['Tiada dalam penggal (cuti)', 'Not in term (holiday)', 'خارج الفصل (إجازة)'],
  kalNext: ['Seterusnya: {n} — {d}', 'Next: {n} — {d}', 'التالي: {n} — {d}'],
  kalSrc: ['Sumber: Kalendar JPI, Kementerian Hal Ehwal Ugama, dan perancang guru. Cuti ganti dan peristiwa lain: rujuk kalendar rasmi.', 'Source: JPI Calendar, Ministry of Religious Affairs, and the teacher\'s planner. Replacement holidays and other events: see the official calendar.', 'المصدر: تقويم JPI، وزارة الشؤون الدينية، ومخطط المعلم. الإجازات البديلة وأحداث أخرى: راجع التقويم الرسمي.'],
  kalOpen: ['Buka kalendar rasmi (PDF)', 'Open official calendar (PDF)', 'فتح التقويم الرسمي (PDF)'],
  kalCN: ['Tarikh cuti ganti dan peristiwa lain: rujuk kalendar rasmi.', 'Replacement holidays and other events: see the official calendar.', 'الإجازات البديلة وأحداث أخرى: راجع التقويم الرسمي.'],
  dkAddSame: ['Tambah lesson (Minggu {n})', 'Add lesson (Week {n})', 'إضافة درس (الأسبوع {n})'],
  dkMata: ['Subjek (المادة)', 'Subject (المادة)', 'المادة'],
  dkMataAll: ['Semua subjek', 'All subjects', 'كل المواد'],
  dkNoMata: ['Tanpa subjek', 'No subject', 'بلا مادة'],
  dkMataAsk: ['Fail ini untuk subjek (المادة) apa?', 'Which subject (المادة) is this file for?', 'لأي مادة هذا الملف؟'],
  dkMataOk: ['Teruskan', 'Continue', 'متابعة'],
  dkMataSaved: ['Subjek disimpan.', 'Subject saved.', 'تم حفظ المادة.'],
  dkMataSet: ['Tetapkan subjek', 'Set subject', 'تحديد المادة'],
  dkExpAll: ['Buka semua', 'Expand all', 'فتح الكل'],
  dkColAll: ['Tutup semua', 'Collapse all', 'طي الكل'],
  dkRen: ['Tukar nama fail', 'Rename file', 'تغيير اسم الملف'],
  dkRenOk: ['Simpan nama', 'Save name', 'حفظ الاسم'],
  dkRenDone: ['Nama fail dikemas kini.', 'File renamed.', 'تم تغيير اسم الملف.'],
  dkRenName: ['Nama fail baharu', 'New file name', 'اسم الملف الجديد'],
  dkDup: ['Duplikasi fail ini', 'Duplicate this file', 'نسخ هذا الملف'],
  dkDuped: ['Salinan dibuat.', 'Copy created.', 'تم إنشاء نسخة.'],
  dkCopy: ['salinan', 'copy', 'نسخة'],
  dkPickWk: ['— minggu —', '— week —', '— الأسبوع —'],
  dkPickDay: ['— hari —', '— day —', '— اليوم —'],
  dkHjD: ['Hari', 'Day', 'اليوم'],
  dkHjM: ['Bulan', 'Month', 'الشهر'],
  dkHjY: ['Tahun', 'Year', 'السنة'],
  dkDateAuto: ['Pilih tarikh Masihi: hari dan tarikh Hijri diisi automatik.', 'Pick the Gregorian date: day and Hijri date fill in automatically.', 'اختر التاريخ الميلادي: يُملأ اليوم والتاريخ الهجري تلقائيًا.'],
  dkDown: ['Muat turun', 'Download', 'تنزيل'],
  dkDownEdit: ['Muat turun Word (disunting)', 'Download Word (edited)', 'تنزيل Word (بعد التعديل)'],
  dkSave: ['Simpan ke fail', 'Save to file', 'حفظ في الملف'],
  dkSaved: ['Disimpan.', 'Saved.', 'تم الحفظ.'],
  dkDelAsk: ['Padam fail ini?', 'Delete this file?', 'حذف هذا الملف؟'],
  dkLesson: ['Pelajaran {n}', 'Lesson {n}', 'الدرس {n}'],
  dkAuto: ['Isi automatik daripada Program Kerja', 'Auto-fill from Work Program', 'تعبئة تلقائية من برنامج العمل'],
  dkPick: ['— pilih topik —', '— choose a topic —', '— اختر الموضوع —'],
  dkNoProg: ['Muat naik fail Program Kerja (Word) untuk isi automatik.', 'Upload a Scheme of Work (Word) file to auto-fill.', 'ارفع ملف برنامج العمل (Word) للتعبئة التلقائية.'],
  dkWeekNow: ['Minggu semasa', 'Current week', 'الأسبوع الحالي'],
  dkNoPrev: ['Tiada pratonton untuk jenis fail ini. Muat turun untuk membukanya.', 'No preview for this file type. Download to open it.', 'لا توجد معاينة لهذا النوع. نزّله لفتحه.'],
  dkLoading: ['Memuatkan fail…', 'Loading file…', 'جارٍ تحميل الملف…'],
  dkBig: ['Fail melebihi 30 MB.', 'File is over 30 MB.', 'الملف أكبر من 30 ميغابايت.'],
  dkUploading: ['Memuat naik…', 'Uploading…', 'جارٍ الرفع…'],
  dkUploaded: ['Fail dimuat naik.', 'File uploaded.', 'تم رفع الملف.'],
  dkWeek: ['Minggu', 'Week', 'الأسبوع'],
  dkDates: ['Tarikh', 'Dates', 'التاريخ'],
  dkTopic: ['Topik', 'Topic', 'الموضوع'],
  dkObj: ['Objektif', 'Objectives', 'الأغراض'],
  dkFilled: ['Diisi: {t}', 'Filled: {t}', 'تمت التعبئة: {t}'],
  dkEdited: ['Ada perubahan yang belum disimpan.', 'You have unsaved changes.', 'توجد تعديلات غير محفوظة.'],
  dkEditHint: ['Fon dan jadual asal kekal. Hanya medan yang anda ubah ditulis semula.', 'Original fonts and tables are kept. Only fields you change are rewritten.', 'تبقى الخطوط والجداول كما هي. تُعاد كتابة الحقول المعدّلة فقط.'],
  dkErr: ['Fail tidak dapat dibuka.', 'The file could not be opened.', 'تعذر فتح الملف.'],
  viewOnly: ['Mod paparan sahaja (guru pelawat). Tiada perubahan boleh dibuat.', 'View-only mode (visiting teacher). No changes can be made.', 'وضع العرض فقط (معلم زائر).'],
  marksTab: ['Markah', 'Marks', 'الدرجات'],
  subsTab: ['Penghantaran', 'Submissions', 'الإرسال'],
  tasmieTab: ['Kemajuan Tasmik', 'Tasmie Progress', 'تقدم التسميع'],
  allDates: ['Semua tarikh', 'All dates', 'كل التواريخ'],
  allTop: ['Semua topik', 'All topics', 'كل الدروس'],
  emailRep: ['E-mel laporan', 'Email report', 'إرسال بالبريد'],
  emailed: ['Laporan dihantar ke {e}', 'Report sent to {e}', 'أُرسل التقرير إلى {e}'],
  school: ['Nama guru', 'Teacher name', 'اسم المعلم'],
  fullName: ['Nama penuh guru (untuk ucapan)', 'Full teacher name (for greeting)', 'الاسم الكامل للمعلم (للتحية)'],
  defLang: ['Bahasa lalai', 'Default language', 'اللغة الافتراضية'],
  repEmail: ['E-mel laporan', 'Report email', 'بريد التقارير'],
  daily: ['Hantar ringkasan harian melalui e-mel', 'Send a daily summary email', 'إرسال ملخص يومي'],
  classes: ['Kelas', 'Classes', 'الصفوف'],
  addClass: ['Tambah kelas', 'Add class', 'إضافة صف'],
  tasmieTitles: ['Tajuk tasmik – Umum, semua subjek (satu baris satu)', 'Tasmie titles – General, all subjects (one per line)', 'عناوين التسميع – عام لكل المواد (سطر لكل عنوان)'],
  tasmieSubTitles: ['Tajuk tasmik ikut subjek (satu baris satu)', 'Tasmie titles by subject (one per line)', 'عناوين التسميع حسب المادة (سطر لكل عنوان)'],
  tasmieSubHint: ['Jika subjek ada tajuk sendiri, ia dipaparkan dahulu dalam tiket keluar topik subjek itu.', 'If a subject has its own titles they are shown first in that subject\'s exit tickets.', 'إذا كان للمادة عناوينها الخاصة فتظهر أولًا في بطاقات الخروج لتلك المادة.'],
  tasmieAllSubj: ['Umum (semua subjek)', 'General (all subjects)', 'عام (كل المواد)'],
  tsMy: ['Tasmik Saya', 'My Tasmie', 'تسميعي'],
  tsDone: ['Selesai', 'Done', 'مكتمل'], tsDoing: ['Sedang', 'In progress', 'قيد التقدم'], tsTodo: ['Belum', 'Not yet', 'لم يبدأ'],
  tsOf: ['{a} / {b} tajuk selesai', '{a} / {b} titles done', '{a} / {b} عنوانًا مكتملًا'],
  tsNone: ['Cikgu belum menyediakan tajuk tasmik.', 'Your teacher has not added tasmie titles yet.', 'لم يضف المعلم عناوين التسميع بعد.'],
  tsHint: ['Selesai = cikgu telah merekod bacaan lancar. Sedang = sudah dibaca tetapi belum lancar.', 'Done = your teacher recorded a fluent reading. In progress = read but not fluent yet.', 'مكتمل = سجّل المعلم قراءة سلسة. قيد التقدم = قُرئ ولكن ليس بسلاسة بعد.'],
  tsDashHead: ['Kemajuan Tasmik Pelajar', 'Student Tasmie Progress', 'تقدم تسميع الطلاب'],
  tsFull: ['{a} daripada {b} pelajar sudah lancar semua tajuk', '{a} of {b} students are fluent in every title', '{a} من {b} طالبًا أتقنوا كل العناوين'],
  tsUpload: ['Muat naik senarai (.txt / .csv)', 'Upload list (.txt / .csv)', 'رفع قائمة (.txt / .csv)'],
  tsUpHint: ['Atau taip sendiri. Dari Excel: salin satu lajur dan tampal dalam kotak.', 'Or type your own. From Excel: copy one column and paste it into the box.', 'أو اكتب بنفسك. من إكسل: انسخ عمودًا والصقه في الصندوق.'],
  tsUpDone: ['{n} tajuk ditambah. Tekan Simpan.', '{n} titles added. Press Save.', 'أُضيف {n} عنوانًا. اضغط حفظ.'],
  peerClass: ['Kelas', 'Class', 'الصف'],
  peerOn: ['Benarkan pelajar menasmi sesama pelajar (guru sahaja nampak komen)', 'Let students tasmie each other (only the teacher sees comments)', 'السماح للطلاب بالتسميع لبعضهم (المعلم فقط يرى التعليقات)'],
  peerTitle: ['Tasmik rakan', 'Peer tasmie', 'تسميع الزملاء'],
  peerHint: ['Pilih rakan yang telah kamu tasmik, tajuk dan beri komen. Hanya cikgu yang nampak komen kamu.', 'Choose the friend you listened to, the title, and add a comment. Only your teacher sees your comment.', 'اختر الزميل الذي سمّعت له والعنوان وأضف تعليقًا. المعلم وحده يرى تعليقك.'],
  peerPick: ['Pilih rakan', 'Choose a friend', 'اختر زميلًا'],
  peerComment: ['Komen untuk cikgu (maks. 300 huruf)', 'Comment for the teacher (max 300 characters)', 'تعليق للمعلم (٣٠٠ حرف كحد أقصى)'],
  peerSend: ['Hantar', 'Send', 'إرسال'],
  peerSent: ['Dihantar kepada cikgu.', 'Sent to your teacher.', 'أُرسل إلى المعلم.'],
  peerNeed: ['Pilih rakan dan isi tajuk.', 'Choose a friend and fill in the title.', 'اختر زميلًا واكتب العنوان.'],
  peerBadge: ['Kamu telah ditasmik oleh rakan ✔', 'A friend has listened to your tasmie ✔', 'سمّع لك زميل ✔'],
  peerMine: ['Tasmik yang saya buat', 'Tasmie I did', 'التسميع الذي قمت به'],
  peerHead: ['Tasmik sesama pelajar (cikgu sahaja nampak)', 'Peer tasmie (teacher only)', 'تسميع الطلاب لبعضهم (للمعلم فقط)'],
  peerBy: ['Penasmik', 'Assessor', 'المسمِّع'], peerTo: ['Ditasmik', 'Assessed', 'المسمَّع له'],
  peerOff: ['Fungsi ini ditutup. Buka di Tetapan.', 'This feature is off. Turn it on in Settings.', 'هذه الميزة مغلقة. فعّلها من الإعدادات.'],
  visitors: ['E-mel guru pelawat (satu baris satu)', 'Visiting teacher emails (one per line)', 'بريد المعلمين الزائرين'],
  accounts: ['Akaun pelajar', 'Student accounts', 'حسابات الطلاب'],
  active: ['Aktif', 'Active', 'نشط'],
  inactive: ['Tidak aktif', 'Inactive', 'غير نشط'],
  activate: ['Aktifkan', 'Activate', 'تفعيل'],
  deactivate: ['Nyahaktifkan', 'Deactivate', 'تعطيل'],
  removeStu: ['Buang', 'Remove', 'إزالة'], removeStuQ: ['Buang pelajar ini daripada senarai (nama dan ID dipadam)? Rekod kerja lama dikekalkan.', 'Remove this student from the list (name and ID are deleted)? Past work records are kept.', 'إزالة هذا الطالب من القائمة (يُحذف الاسم والرمز)؟ تبقى سجلات العمل السابقة.'],
  unsaved: ['Masih ada data belum dihantar. Tetap log keluar?', 'Some data is not sent yet. Log out anyway?', 'توجد بيانات لم تُرسل. هل تريد الخروج؟'],
  yesOut: ['Ya, log keluar', 'Yes, log out', 'نعم'],
  rejected: ['Tidak disimpan: {m}', 'Not saved: {m}', 'لم يُحفظ: {m}'],
  hwSet: ['Set sebagai Homework', 'Set as Homework', 'تعيين واجبًا منزليًا'],
  hwOff: ['Buang Homework', 'Remove Homework', 'إلغاء الواجب'],
  hwHint: ['Pelajar akan nampak bar pen untuk video dan kerja topik ini.', 'Students will see a pen progress bar for this topic\'s videos and work.', 'سيرى الطلاب شريط التقدم للفيديو والواجبات.'],
  hwTime: ['Waktu hantar', 'Due time', 'وقت التسليم'],
  hwDue: ['Tarikh akhir', 'Due date', 'آخر موعد'],
  hwDone: ['siap', 'done', 'مكتمل'],
  hwEmpty: ['Belum ada video atau exit ticket.', 'No video or exit ticket yet.', 'لا يوجد فيديو أو بطاقة خروج بعد.'],
  hwStudentsDone: ['pelajar sudah siap', 'students finished', 'طالبًا أكملوا'],
  hwProgress: ['Lihat kemajuan setiap pelajar', 'Show each student\'s progress', 'عرض تقدم كل طالب'],
  watchedBtn: ['Saya sudah tonton', 'I have watched it', 'شاهدت الفيديو'],
  watched: ['Sudah ditonton', 'Watched', 'تمت المشاهدة'],
  nHw: ['Homework baharu: {t}', 'New homework: {t}', 'واجب جديد: {t}'],
  remindVideo: ['Tonton video', 'Watch the video', 'شاهد الفيديو'],
  lbTitle: ['Leaderboard: sudah siap', 'Leaderboard: finished', 'لوحة المنجزين'],
  lbNone: ['Belum ada yang siap. Jadilah yang pertama!', 'Nobody has finished yet. Be the first!', 'لم يكمل أحد بعد. كن الأول!'],
  bkTitle: ['Soalan Lampu Isyarat', 'Traffic Light questions', 'أسئلة إشارة المرور'],
  bkEdit: ['Tambah soalan', 'Add questions', 'إضافة أسئلة'],
  bkHint: ['Soalan ini akan keluar satu persatu dalam Mod Mengajar. Tekan Simpan selepas selesai.', 'These appear one by one in Teaching Mode. Press Save when done.', 'تظهر هذه الأسئلة واحدًا تلو الآخر في وضع التدريس. اضغط حفظ عند الانتهاء.'],
  bkQ: ['Soalan atau pernyataan', 'Question or statement', 'السؤال أو العبارة'],
  bkLater: ['Jawapan: tentukan nanti', 'Answer: decide later', 'الجواب لاحقًا'],
  bkAdd: ['Tambah baris', 'Add row', 'إضافة سطر'],
  bkFile: ['Muat naik Excel (.xlsx) atau CSV: lajur A soalan, lajur B Betul/Salah', 'Upload Excel (.xlsx) or CSV: column A question, column B True/False', 'ارفع ملف Excel أو CSV: العمود A السؤال، العمود B صحيح/خطأ'],
  bkSample: ['Muat turun contoh', 'Download sample', 'تنزيل نموذج'],
  bkPaste: ['Atau salin daripada Excel / Sheets dan tampal di sini', 'Or copy from Excel / Sheets and paste here', 'أو انسخ من Excel / Sheets والصق هنا'],
  bkSheet: ['Atau tampal pautan Google Sheets', 'Or paste a Google Sheets link', 'أو الصق رابط Google Sheets'],
  bkImport: ['Masukkan', 'Import', 'استيراد'],
  bkImported: ['{n} soalan dimasukkan. Semak dan tekan Simpan.', '{n} questions imported. Check them and press Save.', 'تم استيراد {n} سؤالًا. راجعها ثم اضغط حفظ.'],
  bkFail: ['Tiada soalan dapat dibaca daripada fail ini.', 'No questions could be read from this file.', 'تعذر قراءة الأسئلة من هذا الملف.'],
  bkOld: ['Pelayar ini tidak boleh membaca .xlsx. Simpan sebagai CSV atau salin dan tampal.', 'This browser cannot read .xlsx. Save as CSV or copy and paste.', 'هذا المتصفح لا يقرأ xlsx. احفظه بصيغة CSV أو انسخ والصق.'],
  lpRight: ['betul', 'correct', 'صحيحة'],
  lpScore: ['Markah setiap pelajar', 'Score per student', 'درجة كل طالب'],
  lpNone: ['Belum ada jawapan direkodkan. Jawapan disimpan apabila anda mengajar dengan Mod Mengajar.', 'No answers recorded yet. They are saved while you use Teaching Mode.', 'لا توجد إجابات بعد. تُحفظ أثناء وضع التدريس.'],
  wbNo: ['Laman ini tidak membenarkan paparan di dalam web. Ini pratontonnya.', 'This site does not allow display inside another page. This is its preview.', 'هذا الموقع لا يسمح بالعرض داخل الصفحة. هذه معاينته.'],
  brWarn: ['Buka pautan ini dalam Chrome atau Safari. Log masuk Google tidak berfungsi dalam pelayar aplikasi ini.', 'Open this link in Chrome or Safari. Google sign-in does not work in this in-app browser.', 'افتح الرابط في Chrome أو Safari. تسجيل دخول Google لا يعمل داخل هذا التطبيق.'],
  copyLink: ['Salin pautan', 'Copy link', 'نسخ الرابط'],
  copied: ['Pautan disalin', 'Link copied', 'تم نسخ الرابط'],
  subject: ['Subjek', 'Subject', 'المادة'],
  subjectHint: ['Topik akan disusun ikut tab subjek. Contoh: Aqidah, Fiqah, Sirah.', 'Topics are grouped into subject tabs. E.g. Aqidah, Fiqh, Sirah.', 'تُرتب المواضيع حسب المادة.'],
  others: ['Lain-lain', 'Others', 'أخرى'],
  friends: ['Kawan yang sudah siap', 'Friends who have finished', 'الزملاء الذين أكملوا'],
  friendsHint: ['Jom siapkan kerja supaya nama anda naik di sini!', 'Finish your work to get your name up here!', 'أكمل عملك ليظهر اسمك هنا!'],
  cpReached: ['Checkpoint {n} daripada {m} dicapai!', 'Checkpoint {n} of {m} reached!', 'تم بلوغ المحطة {n} من {m}!'],
  scanJoin: ['Imbas untuk sertai kelas', 'Scan to join the class', 'امسح الرمز للانضمام'],
  scanHint: ['Buka kamera, imbas kod, log masuk. Paparan guru akan keluar sendiri.', 'Open the camera, scan, sign in. The teacher\'s screen appears by itself.', 'افتح الكاميرا وامسح الرمز ثم سجل الدخول.'],
  draftWarn: ['Topik ini belum diterbitkan. Pelajar tidak akan nampak apa-apa.', 'This topic is not published. Students will see nothing.', 'هذا الموضوع غير منشور ولن يراه الطلاب.'],
  webStep: ['Laman web', 'Web page', 'صفحة ويب'],
  webAskT: ['Tampal pautan laman yang mahu ditunjukkan kepada kelas', 'Paste the link you want to show the class', 'الصق الرابط الذي تريد عرضه على الفصل'],
  showClass: ['Paparkan kepada kelas', 'Show to the class', 'اعرض على الفصل'],
  webWait: ['Guru akan memaparkan laman di sini.', 'Your teacher will show a page here.', 'سيعرض المعلم صفحة هنا.'],
  fullTab: ['Buka web dalam tab penuh', 'Open in a full tab', 'افتح في نافذة كاملة'],
  fullTabHint: ['Di iPad atau telefon, tekan butang ini untuk log masuk.', 'On iPad or phone, press this button to sign in.', 'على iPad أو الهاتف اضغط هذا الزر لتسجيل الدخول.'],
  trBtn: ['Terjemah ke dua bahasa lain', 'Translate to the other two', 'ترجمة إلى اللغتين الأخريين'],
  trHint: ['Taip satu tajuk (BM, English atau Arab); dua lagi diisi sendiri. Sila semak.', 'Type one title (Malay, English or Arabic); the other two fill in. Please check.', 'اكتب عنوانًا واحدًا فيُملأ الباقي تلقائيًا.'],
  trBusy: ['Sedang menterjemah…', 'Translating…', 'جارٍ الترجمة…'],
  trDone: ['Siap. Anda boleh edit.', 'Done. You can edit.', 'تمّت. يمكنك التعديل.'],
  trFail: ['Terjemahan tidak berjaya.', 'Translation failed.', 'تعذّرت الترجمة.'],
  trNeed: ['Taip tajuk dahulu.', 'Type a title first.', 'اكتب العنوان أولًا.'],
  setWeb: ['Tunjukkan langkah Interaksi (whiteboard, poll, word cloud) dalam Mod Mengajar', 'Show the Interaction step (whiteboard, poll, word cloud) in Teaching Mode', 'إظهار خطوة التفاعل (سبورة، استطلاع، سحابة كلمات) في وضع التدريس'],
  setPick: ['Papar butang "Pilih Nama"', 'Show the "Pick a Name" button', 'إظهار زر "اختيار اسم"'],
  namesByClass: ['Senarai nama pelajar mengikut kelas', 'Student name list by class', 'قوائم أسماء الطلاب حسب الفصل'],
  namesHint: ['Tampal nama, satu nama satu baris. Digunakan oleh Pilih Nama.', 'Paste names, one per line. Used by Pick a Name.', 'ألصق الأسماء، اسم في كل سطر. تُستخدم في اختيار اسم.'],
  nNames: ['{n} nama', '{n} names', 'الأسماء: {n}'],
  subjectsT: ['Senarai subjek', 'Subjects', 'المواد الدراسية'],
  addSubject: ['Tambah subjek', 'Add subject', 'إضافة مادة'],
  newSubject: ['Nama subjek baharu', 'New subject name', 'اسم المادة الجديدة'],
  subjUsed: ['Subjek ini masih digunakan oleh {n} topik. Tukar subjek topik itu dahulu.', 'This subject is still used by {n} topic(s). Change those topics first.', 'المادة مستخدمة في {n} موضوع. غيّرها أولاً.'],
  nTopics: ['{n} topik', '{n} topics', 'المواضيع: {n}'],
  followOn: ['Pelajar sedang melihat:', 'Students are viewing:', 'يشاهد الطلاب الآن:'],
  followStop: ['Henti', 'Stop', 'إيقاف'],
  followStudent: ['Guru membuka laman ini', 'Your teacher opened this page', 'فتح المعلم هذه الصفحة'],
  openSite: ['Buka laman', 'Open the page', 'افتح الصفحة'],
  pickName: ['Pilih Nama', 'Pick a Name', 'اختيار اسم'],
  pkList: ['Senarai nama', 'Name list', 'قائمة الأسماء'],
  pkPaste: ['Tampal nama murid (satu nama satu baris)', 'Paste student names (one per line)', 'ألصق أسماء الطلاب (اسم في كل سطر)'],
  pkStart: ['Mula Pilih', 'Start', 'ابدأ الاختيار'],
  pkReset: ['Masukkan semula semua nama', 'Restore all names', 'إعادة جميع الأسماء'],
  pkEmpty: ['Masukkan nama murid dahulu', 'Add student names first', 'أضف أسماء الطلاب أولًا'],
  pkAllDone: ['Semua nama sudah dipanggil', 'Everyone has been called', 'تمّت المناداة على الجميع'],
  pkChosen: ['Nama terpilih', 'Chosen name', 'الاسم المختار'],
  pkRemove: ['Singkir Nama Terpilih', 'Remove this name', 'استبعاد الاسم المختار'],
  pkKeep: ['Kekalkan', 'Keep', 'إبقاء'],
  pkYou: ['Giliran anda!', 'Your turn!', 'جاء دورك!'],
  themeClaw: ['Mesin Sepit', 'Claw Machine', 'آلة الالتقاط'],
  themeWheel: ['Roda Impian', 'Lucky Wheel', 'عجلة الحظ'],
  themeCard: ['Kad Rawak', 'Flip Cards', 'البطاقات'],
  loginAs: ['Log Masuk Sebagai:', 'Log In As:', 'تسجيل الدخول كـ:'],
  teacherT: ['Guru', 'Teacher', 'المعلم'],
  teacherSub: ['Akaun Google guru', 'Teacher Google account', 'حساب Google للمعلم'],
  chooseYourName: ['Pilih nama anda daripada senarai kelas', 'Choose your name from the class list', 'اختر اسمك من قائمة الفصل'],
  nameTaken: ['Sudah didaftarkan', 'Already registered', 'مسجَّل مسبقًا'],
  studentT: ['Pelajar', 'Student', 'الطالب'],
  studentSub: ['Masukkan ID nombor daripada guru', 'Enter the ID number from your teacher', 'أدخل رقم الهوية من معلمك'],
  noNames: ['Guru belum memasukkan senarai nama kelas.', 'Your teacher has not added the class name list yet.', 'لم يضف المعلم قائمة الأسماء بعد.'],
  chooseName: ['Pilih nama anda', 'Choose your name', 'اختر اسمك'],
  enterPin: ['Masukkan PIN 4 digit anda', 'Enter your 4-digit PIN', 'أدخل رمزك المكوّن من 4 أرقام'],
  createPin: ['Cipta PIN 4 digit (kali pertama)', 'Create a 4-digit PIN (first time)', 'أنشئ رمزًا من 4 أرقام (أول مرة)'],
  pinHint: ['PIN mestilah 4 digit. Ingat PIN ini.', 'PIN must be 4 digits. Remember it.', 'يجب أن يكون الرمز 4 أرقام. تذكّره.'],
  forgotPin: ['Lupa PIN? Minta guru set semula.', 'Forgot your PIN? Ask your teacher to reset it.', 'نسيت الرمز؟ اطلب من المعلم إعادته.'],
  pinReset: ['PIN telah di set semula.', 'PIN has been reset.', 'تمت إعادة الرمز.'],
  resetPinBtn: ['Set semula PIN', 'Reset PIN', 'إعادة الرمز'],
  enterIdGuru: ['Pelajar: ID 6 digit. Guru: ID guru anda.', 'Students: 6-digit ID. Teacher: your teacher ID.', 'الطالب: 6 أرقام. المعلم: رقم المعلم.'],
  enterId: ['Masukkan ID nombor anda (6 digit)', 'Enter your ID number (6 digits)', 'أدخل رقم هويتك (6 أرقام)'],
  idHint: ['ID mesti 6 digit. Minta guru jika lupa. Jangan beritahu kawan.', 'The ID has 6 digits. Ask your teacher if you forgot it. Keep it secret.', 'الرقم من 6 أرقام. اسأل معلمك إن نسيته. لا تخبر أحدًا.'],
  notRegistered: ['Akaun ini bukan pelajar berdaftar. Log keluar dan masuk menggunakan ID nombor daripada guru.', 'This account is not a registered student. Log out and sign in with the ID number from your teacher.', 'هذا الحساب ليس لطالب مسجّل. اخرج وسجّل بالرقم من معلمك.'],
  studentIds: ['ID nombor pelajar', 'Student ID numbers', 'أرقام هوية الطلاب'],
  copyIds: ['Salin senarai (Nama + ID)', 'Copy list (Name + ID)', 'نسخ القائمة (الاسم + الرقم)'],
  idsCopied: ['Senarai disalin. Tampal dalam Sheets atau dokumen.', 'List copied. Paste it into Sheets or a document.', 'تم النسخ. الصقها في جدول أو مستند.'],
  newId: ['ID baharu', 'New ID', 'رقم جديد'],
  idsHint: ['ID dijana automatik selepas Simpan. Beri ID kepada setiap pelajar secara peribadi. Pelajar tidak perlu akaun Google.', 'IDs are generated automatically after Save. Give each student their ID privately. Students do not need a Google account.', 'تُنشأ الأرقام تلقائيًا بعد الحفظ. أعطِ كل طالب رقمه سرًّا. لا يحتاج الطلاب إلى حساب Google.'],
  mqTitle: ['Soalan untuk bahan ini', 'Questions for this material', 'أسئلة لهذه المادة'],
  mqHint: ['Pelajar melihat bahan ini, kemudian menjawab soalan di bawahnya. Bahan dikira siap selepas semua soalan dijawab.', 'Students view this material, then answer the questions below it. The material counts as done once every question is answered.', 'يطّلع الطلاب على المادة ثم يجيبون عن الأسئلة أسفلها. تُحتسب المادة منجزة بعد الإجابة عن كل الأسئلة.'],
  mqNo: ['Soalan', 'Question', 'السؤال'],
  mqStatus: ['Soalan dijawab', 'Questions answered', 'الأسئلة المجابة'],
  mqRule: ['Lihat bahan di atas, kemudian jawab semua soalan.', 'View the material above, then answer all questions.', 'اطّلع على المادة أعلاه ثم أجب عن جميع الأسئلة.'],
  mqDone: ['Siap! Semua soalan sudah dijawab.', 'Done! All questions answered.', 'تم! أُجيب عن جميع الأسئلة.'],
  ytCheck: ['Semak video', 'Check video', 'فحص الفيديو'],
  ytChk_wait: ['Menyemak…', 'Checking…', 'جارٍ الفحص…'],
  ytChk_ok: ['✅ Video boleh dimainkan pelajar.', '✅ Students can play this video.', '✅ يمكن للطلاب تشغيل الفيديو.'],
  ytChk_privat: ['❌ Video ini Private (atau tidak dibenarkan embed). Tukar kepada Unlisted dalam YouTube Studio.', '❌ This video is Private (or embedding is off). Change it to Unlisted in YouTube Studio.', '❌ هذا الفيديو خاص (أو التضمين معطّل). غيّره إلى «غير مدرج» في YouTube Studio.'],
  ytChk_tiada: ['❌ Video tidak ditemui. Semak pautan.', '❌ Video not found. Check the link.', '❌ لم يتم العثور على الفيديو. تحقق من الرابط.'],
  ytChk_tidak: ['⚠️ Tidak dapat disemak sekarang.', '⚠️ Could not check right now.', '⚠️ تعذّر الفحص الآن.'],
  vqTitle: ['Soalan dalam video', 'Questions inside the video', 'أسئلة داخل الفيديو'],
  vqAdd: ['+ Tambah soalan', '+ Add question', '+ إضافة سؤال'],
  vqTime: ['Masa (minit:saat)', 'Time (min:sec)', 'الوقت (دقيقة:ثانية)'],
  vqQ: ['Soalan', 'Question', 'السؤال'],
  vqMcq: ['Pilihan', 'Multiple choice', 'اختيار'],
  vqShort: ['Jawapan pendek', 'Short answer', 'إجابة قصيرة'],
  vqOpt: ['Pilihan', 'Option', 'خيار'],
  vqRight: ['Jawapan betul', 'Correct answer', 'الإجابة الصحيحة'],
  vqKey: ['Jawapan guru (pilihan, untuk semakan)', 'Teacher answer (optional, for checking)', 'إجابة المعلم (اختياري)'],
  vqHint: ['Pelajar mesti jawab setiap soalan semasa video berhenti. Pelajar boleh langkau ke soalan seterusnya yang belum dijawab (soalan yang sudah dijawab tidak ditanya semula). Video dikira siap selepas semua soalan dijawab dan video sampai habis. Berfungsi untuk video YouTube.', 'Students must answer each question when the video pauses. The video counts as done after it is fully watched and all questions are answered. Works with YouTube videos.', 'يجب على الطالب الإجابة عند توقف الفيديو. يُحتسب الفيديو بعد مشاهدته كاملاً والإجابة عن كل الأسئلة. يعمل مع فيديوهات يوتيوب.'],
  vqBadTime: ['Masa soalan video tidak sah (contoh 1:30).', 'Invalid question time (example 1:30).', 'وقت السؤال غير صحيح (مثال 1:30).'],
  vqNeedOpts: ['Soalan pilihan perlu sekurang-kurangnya 2 pilihan.', 'A multiple choice question needs at least 2 options.', 'يلزم خياران على الأقل.'],
  vqAnswer: ['Hantar jawapan', 'Submit answer', 'إرسال الإجابة'],
  vqContinue: ['Teruskan video ▶', 'Continue the video ▶', 'تابع الفيديو ▶'],
  vqRightMsg: ['Betul! 🎉', 'Correct! 🎉', 'صحيح! 🎉'],
  vqWrongMsg: ['Belum tepat. Jawapan yang betul ialah:', 'Not quite. The correct answer is:', 'غير دقيق. الإجابة الصحيحة هي:'],
  vqSaved: ['Jawapan anda telah dihantar kepada guru.', 'Your answer was sent to your teacher.', 'تم إرسال إجابتك إلى المعلم.'],
  vqStatus: ['Soalan dijawab', 'Questions answered', 'أسئلة تمت الإجابة عنها'],
  vqRule: ['Anda boleh langkau ke soalan seterusnya yang belum dijawab. Soalan yang sudah dijawab tidak ditanya semula.', 'You can skip ahead to the next unanswered question. Answered questions are not asked again.', 'يمكنك التقدم إلى السؤال التالي غير المُجاب. لا تُعاد الأسئلة المُجابة.'],
  vqProg: ['Tontonan pelajar (minit terjauh)', 'Student viewing (furthest minute)', 'مشاهدة الطلاب (أبعد دقيقة)'],
  vqDone: ['Video siap ditonton ✅', 'Video completed ✅', 'اكتمل الفيديو ✅'],
  vqLoading: ['Memuatkan video…', 'Loading video…', 'جارٍ تحميل الفيديو…'],
  vqWaitBtn: ['Saya sudah tonton (tunggu', 'I have watched it (wait', 'شاهدت الفيديو (انتظر'],
  vqReview: ['Jawapan soalan video', 'Video question answers', 'إجابات أسئلة الفيديو'],
  vqNoAns: ['(belum jawab)', '(no answer yet)', '(لم يُجب بعد)'],
  ixStep: ['Interaksi', 'Interaction', 'تفاعل'],
  ixPoll: ['Poll', 'Poll', 'استطلاع'],
  ixCloud: ['Word cloud', 'Word cloud', 'سحابة كلمات'],
  ixBoard: ['Whiteboard', 'Whiteboard', 'سبورة'],
  ixQ: ['Soalan atau arahan untuk pelajar', 'Question or instruction for students', 'سؤال أو تعليمات للطلاب'],
  ixOpt: ['Pilihan', 'Option', 'خيار'],
  ixSend: ['Paparkan kepada pelajar', 'Show to students', 'اعرض للطلاب'],
  ixNew: ['Aktiviti baharu', 'New activity', 'نشاط جديد'],
  ixWait: ['Guru akan memulakan aktiviti sebentar lagi.', 'Your teacher will start an activity soon.', 'سيبدأ المعلم النشاط قريباً.'],
  ixCloudPh: ['1–3 perkataan, pisahkan dengan koma', '1–3 words, separated by commas', '١–٣ كلمات مفصولة بفواصل'],
  ixBoardPh: ['Tulis nota anda di sini…', 'Write your note here…', 'اكتب ملاحظتك هنا…'],
  ixNeed: ['Taip soalan dahulu (poll perlukan sekurang-kurangnya 2 pilihan).', 'Type the question first (a poll needs at least 2 options).', 'اكتب السؤال أولاً (الاستطلاع يحتاج خيارين على الأقل).'],
  ixLive: ['Sedang dipaparkan kepada pelajar', 'Now showing to students', 'يُعرض الآن للطلاب'],
  ixPreHint: ['Sediakan awal soalan Interaksi. Ia akan terus dipaparkan kepada pelajar apabila Mod Mengajar sampai langkah itu.', 'Prepare Interaction questions in advance. They appear to students automatically when Teaching Mode reaches that step.', 'جهّز أسئلة التفاعل مسبقاً. تظهر للطلاب تلقائياً عند الوصول إلى الخطوة.'],
  ixAddPre: ['+ Tambah aktiviti Interaksi', '+ Add Interaction activity', '+ إضافة نشاط تفاعل'],
  ixNoAns: ['Belum ada jawapan.', 'No answers yet.', 'لا توجد إجابات بعد.'],
  slTitle: ['Waktu Sembahyang', 'Prayer Times', 'مواقيت الصلاة'],
  slImsak: ['Imsak', 'Imsak', 'الإمساك'], slSubuh: ['Subuh', 'Fajr', 'الفجر'], slSyuruk: ['Syuruk', 'Sunrise', 'الشروق'], slDoha: ['Doha', 'Duha', 'الضحى'],
  slZohor: ['Zohor', 'Dhuhr', 'الظهر'], slAsar: ['Asar', 'Asr', 'العصر'], slMaghrib: ['Maghrib', 'Maghrib', 'المغرب'], slIsyak: ['Isyak', 'Isha', 'العشاء'],
  slNext: ['Seterusnya', 'Next', 'التالي'], slIn: ['dalam {n}', 'in {n}', 'بعد {n}'], slNote: ['Waktu dikira untuk Brunei Darussalam; rujuk jadual rasmi MORA (mora.gov.bn) untuk kepastian.', 'Calculated for Brunei Darussalam; check the official MORA timetable (mora.gov.bn) to confirm.', 'محسوبة لبروناي دار السلام؛ راجع الجدول الرسمي لوزارة الشؤون الدينية للتأكد.'],
  appName: ['Web Kelas Digital', 'Digital Classroom', 'الفصل الرقمي'],
  dlTitle: ['Pautan pembelajaran', 'Learning links', 'روابط التعلم'],
  dlEdit: ['Sunting pautan', 'Edit links', 'تعديل الروابط'],
  dlName: ['Nama / topik', 'Name / topic', 'الاسم / الموضوع'],
  dlUrl: ['Pautan atau kod embed (https)', 'Link or embed code (https)', 'رابط أو كود التضمين (https)'],
  dlAdd: ['Tambah pautan', 'Add link', 'إضافة رابط'],
  dlHint: ['Tampal pautan Sway, Google Slides, Canva, YouTube atau mana-mana laman. Untuk Sway: Share → Embed → salin kod. Sehingga 20 pautan.', 'Paste a Sway, Google Slides, Canva, YouTube or any web link. For Sway: Share → Embed → copy the code. Up to 20 links.', 'الصق رابط Sway أو Google Slides أو Canva أو يوتيوب أو أي موقع. لـ Sway: مشاركة ← تضمين ← انسخ الكود. حتى 20 رابطا.'],
  dlEmpty: ['Belum ada pautan. Tekan “Sunting pautan” untuk menambah.', 'No links yet. Press “Edit links” to add.', 'لا توجد روابط بعد. اضغط «تعديل الروابط» للإضافة.'],
  netErr: ['Sambungan bermasalah. Akan dicuba lagi.', 'Connection problem. Will retry.', 'مشكلة في الاتصال. ستتم إعادة المحاولة.']
};
var lang = BOOT.bahasa || store.get('wkd_sbahasa', '') || 'bm';
/** Bahasa ikut pilihan guru (tetapan sekolah). Pelajar tidak boleh mengubahnya. */
function applyLang() {
  var b = S.data && S.data.tetapan.bahasa;
  if (S.data && S.data.me.peranan === 'pelawat') { var pl = store.get('wkd_plang', ''); if (LANGS.indexOf(pl) >= 0) b = pl; }
  if (b && LANGS.indexOf(b) >= 0) { lang = b; store.set('wkd_sbahasa', b); }
}
function isGuru() { return !!(typeof S !== 'undefined' && S.data && S.data.me.peranan === 'guru'); }
function arDigits(s) { return String(s).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(d); }); }
function t(k, v) {
  var row = T[k];
  var s = row ? row[LANGS.indexOf(lang)] || row[0] : k;
  if (v) Object.keys(v).forEach(function (p) { s = s.replace('{' + p + '}', v[p]); });
  return lang === 'ar' ? arDigits(s) : s;
}

/* =====================================================================
   3. IKON (SVG terus dalam halaman, tiada muat turun luar)
   ===================================================================== */
var P = {
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 8 2 8H4s2-2 2-8M10 21h4"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  book: '<path d="M12 7a4 4 0 0 0-4-3H2v15h7a3 3 0 0 1 3 2 3 3 0 0 1 3-2h7V4h-6a4 4 0 0 0-4 3zv14"/>',
  ticket: '<path d="M2 9a3 3 0 0 0 0 6v4h20v-4a3 3 0 0 1 0-6V5H2zM13 5v2m0 4v2m0 4v2"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/>',
  check: '<path d="M14 2H6v20h12V6zM14 2v4h4M9 14l2 2 4-4"/>',
  chart: '<path d="M3 3v18h18M8 17v-5M13 17V7M18 17v-8"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M9 13.5 7 22l5-3 5 3-2-8.5"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3v1a4 4 0 0 0 4 4m10-5h4v1a4 4 0 0 1-4 4M12 14v4m-4 3h8"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V3h6v4"/>',
  out: '<path d="M10 17l5-5-5-5M15 12H3M13 3h8v18h-8"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7M21 3v6h-6"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 17v3h16v-3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  back: '<path d="M19 12H5m7-7-7 7 7 7"/>',
  download: '<path d="M12 4v12m-5-5 5 5 5-5M4 20h16"/>',
  sunset: '<path d="M12 9v1M5 17a7 7 0 0 1 14 0M2 17h2m16 0h2M4.500 10.500 6 12m13.500-1.500L18 12M3 21h18"/>',
  volume: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>',
  train: '<path d="M7 3h10a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM5 10h14M9 14h.01M15 14h.01M8 17l-2 4M16 17l2 4M9 6h6"/>',
  plane: '<path d="M21 16v-2l-8-5V4a1.500 1.500 0 0 0-3 0v5l-8 5v2l8-2.500V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500z"/>',
  star: '<path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.6-6.2 3.6 1.4-7L2 9.300l7-.8z"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  heart: '<path d="M12 21C5 16 3 12 3 8.5A4.5 4.5 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 12 19 16 12 21z"/>',
  flag: '<path d="M5 22V3h12l-2 4 2 4H5"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'
};
var STAMPS = ['star', 'moon', 'book', 'heart', 'flag', 'award'];
function ic(n, size) {
  return '<svg viewBox="0 0 24 24" width="' + (size || 18) + '" height="' + (size || 18) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.star) + '</svg>';
}

/* =====================================================================
   BUNYI BUTANG (dijana oleh pelayar, tiada fail audio atau pautan luar)
   ===================================================================== */
var sound = { on: store.get('wkd_sound', true), ctx: null };
var NADA = { tap: [[720, 0, .05]], flip: [[430, 0, .07], [640, .06, .09]], win: [[523, 0, .12], [659, .1, .12], [784, .2, .22]], err: [[220, 0, .18]],
  // Bunyi cop dahulu, kemudian nada mengikut jenis stamp
  s_kuiz: [[150, 0, .14], [523, .16, .12], [659, .26, .12], [784, .36, .25]], s_refleksi: [[150, 0, .14], [659, .16, .3], [880, .34, .45]],
  s_tasmie: [[150, 0, .14], [988, .16, .6], [1319, .2, .6]], s_rumusan: [[150, 0, .14], [784, .16, .1], [988, .26, .1], [1175, .36, .35]],
  s_guru: [[160, 0, .12], [90, .03, .2], [880, .2, .18], [1175, .34, .3]], s_plane: [[150, 0, .14]], s_train: [[150, 0, .14]],
  rw_stamp: [[110, 0, .2], [70, .03, .3]],
  rw_sad: [[392, 0, .25], [330, .25, .25], [262, .5, .25], [196, .75, .6]] };
function beep(jenis) {
  if (!sound.on) return;
  try {
    var c = audioCtx();
    NADA[jenis].forEach(function (n) {
      var o = c.createOscillator(), g = c.createGain(), mula = c.currentTime + n[1];
      o.type = 'sine'; o.frequency.value = n[0];
      g.gain.setValueAtTime(.12, mula); g.gain.exponentialRampToValueAtTime(.001, mula + n[2]);
      o.connect(g); g.connect(c.destination); o.start(mula); o.stop(mula + n[2]);
    });
  } catch (e) {}
}
/* Bunyi tiket 5 saat dijana oleh pelayar; guru boleh ganti dengan fail audio sendiri */
function audioCtx() {
  var AC = window.AudioContext || window.webkitAudioContext;
  var c = sound.ctx || (sound.ctx = new AC());
  if (c.state !== 'running') { try { var pr = c.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
  return c;
}
var playing = [];
function stopSound() { playing.forEach(function (n) { try { n.stop(); } catch (e) {} }); playing = []; }
function env(c, node, mula, points) {
  var g = c.createGain();
  g.gain.setValueAtTime(.0001, c.currentTime + mula);
  points.forEach(function (p) { g.gain.exponentialRampToValueAtTime(Math.max(.0001, p[1]), c.currentTime + mula + p[0]); });
  node.connect(g); g.connect(c.destination);
  return g;
}
function tone(c, type, freq, mula, dur, vol) {
  var o = c.createOscillator(); o.type = type; o.frequency.value = freq;
  env(c, o, mula, [[.03, vol], [dur, .0001]]);
  o.start(c.currentTime + mula); o.stop(c.currentTime + mula + dur); playing.push(o);
}
/** Bunyi desir (enjin, stim, dram, sorakan) melalui penapis. */
function noise(c, mula, dur, type, f0, f1, points) {
  var buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = buf.getChannelData(0);
  for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  var s = c.createBufferSource(), f = c.createBiquadFilter();
  s.buffer = buf; f.type = type;
  f.frequency.setValueAtTime(f0, c.currentTime + mula); f.frequency.exponentialRampToValueAtTime(f1, c.currentTime + mula + dur);
  s.connect(f); env(c, f, mula, points);
  s.start(c.currentTime + mula); playing.push(s);
}
var BUNYI = {
  plane: function (c) {                       // loceng kabin, kemudian enjin berlepas
    tone(c, 'sine', 784, 0, .7, .22); tone(c, 'sine', 622, .45, .9, .22);
    noise(c, 1, 4, 'lowpass', 180, 2800, [[.8, .08], [2.6, .45], [4, .0001]]);
    var o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(70, c.currentTime + 1.2); o.frequency.exponentialRampToValueAtTime(330, c.currentTime + 5);
    env(c, o, 1.2, [[1.6, .05], [3.8, .0001]]); o.start(c.currentTime + 1.2); o.stop(c.currentTime + 5); playing.push(o);
  },
  train: function (c) {                       // wisel wap, kemudian roda semakin laju
    [0, .75].forEach(function (mula, k) { [370, 440, 554].forEach(function (f) { tone(c, 'triangle', f, mula, k ? .8 : .6, .09); }); });
    var masa = 1.6, jarak = .34;
    while (masa < 4.3) { noise(c, masa, .14, 'bandpass', 900, 500, [[.015, .5], [.13, .0001]]); masa += jarak; jarak = Math.max(.14, jarak * .9); }
    [370, 440, 554].forEach(function (f) { tone(c, 'triangle', f, 4.35, .65, .09); });
  },
  kuiz: function (c) {                        // rancangan kuiz: ding-ding, tangga nada naik, fanfare
    [0, .22].forEach(function (m) { tone(c, 'sine', 1319, m, .5, .2); });
    [523, 587, 659, 784, 880, 1047].forEach(function (f, i) { tone(c, 'triangle', f, .7 + i * .16, .35, .14); });
    [523, 659, 784, 1047].forEach(function (f) { tone(c, 'triangle', f, 1.9, 1.3, .12); });
    [1568, 1760, 2093, 2349].forEach(function (f, i) { tone(c, 'sine', f, 2.2 + i * .35, .5, .08); });
    noise(c, 3.9, 1, 'highpass', 5000, 8000, [[.02, .15], [.9, .0001]]);
  },
  rumusan: function (c) {                     // pen menulis, kemudian loceng "siap"
    for (var k = 0; k < 9; k++) noise(c, k * .18, .16, 'bandpass', 2500 + (k % 3) * 600, 3500, [[.03, .18], [.15, .0001]]);
    [784, 988, 1175, 1568].forEach(function (f, i) { tone(c, 'sine', f, 2 + i * .22, 1.6 - i * .2, .16); });
    tone(c, 'triangle', 392, 2, 2.6, .1);
  },
  refleksi: function (c) {                    // petikan harpa lembut dan nada tenang
    [392, 494, 587, 740, 988, 740, 587, 494].forEach(function (f, i) { tone(c, 'sine', f, i * .32, 1.4, .13); });
    [294, 370, 440].forEach(function (f) { tone(c, 'triangle', f, 2.8, 2.1, .07); });
  },
  tasmie: function (c) {                      // nada khusyuk berayun, bergema panjang
    [[440, 0, 1.1], [494, .9, 1.1], [523, 1.8, 1.4], [494, 2.9, .9], [440, 3.7, 1.3]].forEach(function (n) {
      tone(c, 'sine', n[0], n[1], n[2], .17); tone(c, 'triangle', n[0] / 2, n[1], n[2], .08);
    });
    [880, 1047, 1319].forEach(function (f, i) { tone(c, 'sine', f, 4.1 + i * .14, .9, .07); });
  },
  drum: function (c) {                        // dram gulung dan simbal
    for (var t0 = 0, j = .07; t0 < 1.3; t0 += j, j = Math.max(.028, j * .95)) noise(c, t0, .06, 'bandpass', 260, 200, [[.006, .15 + t0 * .25], [.055, .0001]]);
    noise(c, 1.35, 1, 'highpass', 5000, 7000, [[.01, .3], [.95, .0001]]);
  },
  cheer: function (c) {                       // sorakan gembira
    for (var k = 0; k < 7; k++) noise(c, k * .08, 1.9 - k * .08, 'bandpass', 700 + k * 170, 1100 + k * 190, [[.35, .12], [1, .08], [1.75 - k * .08, .0001]]);
    [523, 659, 784, 1047].forEach(function (f, i) { tone(c, 'triangle', f, .1 + i * .11, i === 3 ? .9 : .16, .12); });
  }
};
function play(nama) { if (!sound.on) return; try { BUNYI[nama](audioCtx()); } catch (e) {} }
var clips = {};
/** Muat awal fail bunyi guru supaya boleh dimainkan serta-merta selepas Hantar. */
function loadClip(tk) {
  if (!tk.soalan.bunyiId || clips[tk.id] !== undefined) return;
  clips[tk.id] = null;
  call('ambilBunyi', { ticketId: tk.id }).then(function (r) {
    if (!r.ok) return;
    var bin = atob(r.data.data), a = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    var d = audioCtx().decodeAudioData(a.buffer, function (b) { clips[tk.id] = b; }, function () {});
    if (d && d.catch) d.catch(function () {});
  }).catch(function () { delete clips[tk.id]; });
}
function preloadClips() {
  preloadRewards();
  if (!S.data || !S.data.ticket || !sound.on) return;
  S.data.ticket.forEach(function (tk) { if (tk.soalan && tk.soalan.bunyiId && tk.status === 'terbit') loadClip(tk); });
}
/* ---------- ganjaran selepas hantar tiket keluar ---------- */
var RW_IMG = ['gift1', 'gift2', 'gift3', 'scroll1', 'scroll2', 'scroll3', 'trophy', 'medal-gold', 'medal-silver', 'medal-bronze'];
function preloadRewards() {
  if (S.rwPre || !S.data || S.data.me.peranan !== 'pelajar') return;
  S.rwPre = 1; RW_IMG.forEach(function (n) { var i = new Image(); i.src = 'img/reward/' + n + '.jpg'; });
}
/** Hari ke-n selepas guru menerbitkan (hari menerbitkan = hari ke-1). Emas 1-2, Perak 3-4, Gangsa 5+. */
function medalTier(tk) {
  var a = new Date(tk.terbit || ''), b = new Date(), n = 1;
  if (!isNaN(a.getTime())) n = Math.max(1, Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000) + 1);
  return { n: n, k: n <= 2 ? 'gold' : n <= 4 ? 'silver' : 'bronze' };
}
var RW_TRAIN = '<svg viewBox="0 0 420 100" width="330" aria-hidden="true"><g><rect x="6" y="34" width="96" height="46" rx="6" fill="#38bdf8"/><rect x="16" y="42" width="24" height="18" rx="3" fill="#e0f2fe"/><rect x="48" y="42" width="24" height="18" rx="3" fill="#e0f2fe"/><rect x="108" y="34" width="96" height="46" rx="6" fill="#38bdf8"/><rect x="118" y="42" width="24" height="18" rx="3" fill="#e0f2fe"/><rect x="150" y="42" width="24" height="18" rx="3" fill="#e0f2fe"/><rect x="210" y="34" width="96" height="46" rx="6" fill="#38bdf8"/><rect x="220" y="42" width="24" height="18" rx="3" fill="#e0f2fe"/><rect x="252" y="42" width="24" height="18" rx="3" fill="#e0f2fe"/><path d="M312 34h46l34 24v22h-80z" fill="#ef4444"/><rect x="326" y="42" width="26" height="16" rx="3" fill="#fee2e2"/><rect x="312" y="22" width="14" height="14" fill="#475569"/><circle cx="36" cy="84" r="9" fill="#1e293b"/><circle cx="76" cy="84" r="9" fill="#1e293b"/><circle cx="138" cy="84" r="9" fill="#1e293b"/><circle cx="178" cy="84" r="9" fill="#1e293b"/><circle cx="240" cy="84" r="9" fill="#1e293b"/><circle cx="280" cy="84" r="9" fill="#1e293b"/><circle cx="332" cy="84" r="9" fill="#1e293b"/><circle cx="372" cy="84" r="9" fill="#1e293b"/></g></svg>';
function rewardShow(tk, tp, res) {
  var me = S.data.me, tok = S.rw = Date.now(), live = function () { return S.rw === tok && !$('modal').hidden; };
  var stamp = '<div class="stamp stamp-pop">' + ic(tp.stampIkon, 44) + '<span>' + h(topicTitle(tp)) + '</span></div><h2>' + t('stampEarned') + '</h2>';
  var img = function (n, c) { return '<img class="' + c + '" src="img/reward/' + n + '.jpg" alt="">'; };
  var body = '', cls = '', fx = [];
  if (isPass(tk)) {
    var plane = tk.jenis === 'plane';
    cls = 'rw-travel';
    body = '<div class="rw-stage rw-' + tk.jenis + '" dir="ltr">' +
      '<div class="rw-pass"><div class="rw-pass-in"><b class="rw-pass-t">' + (plane ? '✈ ' : '🚆 ') + t('rwBoard') + '</b><div class="rw-pass-row"><div><small>' + t('rwPassenger') + '</small><b dir="auto">' + h(me.nama) + '</b></div><div><small>' + t('rwTo') + '</small><b dir="auto">' + h(topicTitle(tp)) + '</b></div></div><div class="rw-slam">' + t('rwStamped') + '</div></div></div>' +
      '<div class="rw-sail"><div class="rw-stars"></div><span class="rw-cl rw-cl1">☁</span><span class="rw-cl rw-cl2">☁</span><span class="rw-cl rw-cl3">☁</span>' + (plane ? '' : '<div class="rw-hill"></div><div class="rw-rail"></div>') +
      '<div class="rw-veh">' + (plane ? '<span class="rw-ac">' + ic('plane', 84) + '</span>' : RW_TRAIN) + '</div><p class="rw-cap">' + t(plane ? 'rwFly' : 'rwRide') + ' <b dir="auto">' + h(topicTitle(tp)) + '</b></p></div>' +
      '<div class="rw-end"><h2>🎉 ' + t('rwArrived') + '</h2>' + stamp + '</div></div>' +
      '<button type="button" class="btn rw-skip" data-a="rwSkip">' + t('rwSkip') + '</button>';
    fx = [[1250, function () { beep('rw_stamp'); }], [15000, function () { play('cheer'); confetti($('modal').querySelector('.rw-stage')); }]];
  } else if (tk.jenis === 'kuiz' && res && res.penuh > 0 && res.markah < res.penuh) {
    cls = 'rw-sadbox';
    body = '<div class="rw-card rw-sad"><div class="rw-emoji">😢</div></div><h2>' + t('rwSad') + '</h2><p class="muted small">' + t('score', { a: res.markah, b: res.penuh }) + '</p>' + stamp;
    fx = [[250, function () { beep('rw_sad'); }]];
  } else if (tk.jenis === 'kuiz' || tk.jenis === 'rumusan') {
    var g = tk.jenis === 'kuiz' ? 'gift' : 'scroll';
    cls = 'rw-' + g;
    body = '<div class="rw-card rw-frames">' + img(g + '1', 'rw-f1') + img(g + '2', 'rw-f2') + img(g + '3', 'rw-f3') + '</div><h2 class="rw-late">' + t(g === 'gift' ? 'rwGift' : 'rwScroll') + '</h2><div class="rw-late">' + stamp + '</div>';
    fx = [[2700, function () { play('cheer'); confetti($('modal').querySelector('.rw-card')); }]];
  } else if (tk.jenis === 'refleksi') {
    cls = 'rw-trophy';
    body = '<div class="rw-card rw-dark">' + img('trophy', 'rw-troph') + '</div><h2>' + t('rwTrophy') + '</h2>' + stamp;
    fx = [[700, function () { play('cheer'); confetti($('modal').querySelector('.rw-card')); }]];
  } else {
    var md = medalTier(tk);
    cls = 'rw-medalbox';
    body = '<div class="rw-card rw-light">' + img('medal-' + md.k, 'rw-medal') + '</div><h2>' + t('rwMedal_' + md.k) + '</h2><p class="muted small">' + t('rwDay', { n: md.n }) + '</p>' + stamp;
    fx = [[1300, function () { play('cheer'); confetti($('modal').querySelector('.rw-card')); }]];
  }
  modal('<div class="rw ' + cls + '">' + body + '<button class="btn pri" data-a="close">' + t('close') + '</button></div>');
  fx.forEach(function (x) { setTimeout(function () { if (live()) { try { x[1](); } catch (e) {} } }, x[0]); });
}
function ticketSound(tk) {
  if (!sound.on) return;
  stopSound();
  var b = clips[tk.id];
  if (!b) return play(tk.jenis);
  try { var c = audioCtx(), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(); s.stop(c.currentTime + 5); playing.push(s); } catch (e) {}
}

/* ---------- objektif dikuasai: satu persatu ---------- */
function masteredObj(topikId) {
  var o = {};
  S.data.jawapan.forEach(function (j) { if (j.topikId === topikId && j.userId === S.data.me.id && (j.jawapan || {}).semakan) ((j.jawapan || {}).objektif || []).forEach(function (n) { o[n] = 1; }); });
  return o;
}
/** Sorakan hanya untuk objektif yang sudah disemak guru dan belum pernah diraikan. */
function cheerCheck() {
  if (!S.data || S.data.me.peranan !== 'pelajar') return;
  var key = 'wkd_sorak_' + S.data.me.id, sudah = store.get(key, {}), baru = [];
  sorted().forEach(function (tp) {
    Object.keys(masteredObj(tp.id)).forEach(function (n) {
      var k = tp.id + ':' + n;
      if (!sudah[k] && tp.objektif[n - 1]) { sudah[k] = 1; baru.push({ n: Number(n), teks: tp.objektif[n - 1] }); }
    });
  });
  if (!baru.length) return;
  store.set(key, sudah);
  S.cheer = (S.cheer || []).concat(baru);
  setTimeout(showCheer, 100);
}
function showCheer() {
  if (!S.cheer || !S.cheer.length || !$('modal').hidden) return;
  var x = S.cheer.shift();
  modal('<div class="cheer stack"><div class="cheer-drum">🥁</div><h2>' + t('drum') + '</h2></div><button class="btn" data-a="close">' + t('next') + '</button>');
  play('drum');
  setTimeout(function () {
    var box = document.querySelector('#modal .cheer'); if (!box) return;
    var confetti = ''; for (var i = 0; i < 26; i++) confetti += '<i style="--x:' + (i * 37 % 100) + '%;--d:' + (i % 7) / 10 + 's;--c:' + ['#F59E0B', '#EC4899', '#22C55E', '#3B82F6', '#A855F7'][i % 5] + '"></i>';
    box.innerHTML = '<div class="confetti" aria-hidden="true">' + confetti + '</div><div class="cheer-tick">✓</div><h2>' + t('mastered', { n: x.n }) + '</h2><p dir="auto">' + h(x.teks) + '</p>';
    play('cheer');
  }, 1400);
}

var FON = ['Noto Sans Arabic', 'Noto Naskh Arabic', 'Amiri', 'Scheherazade New', 'Cairo', 'Tajawal', 'Almarai', 'Reem Kufi', 'Aref Ruqaa', 'Lalezar', 'Baloo Bhaijaan 2', 'Marhey', 'Lemonada'];
function fontNow() { return (S && S.data && S.data.tetapan.fontArab) || BOOT.font || store.get('wkd_sfont', '') || FON[0]; }
function applyFont() { var f = fontNow(); store.set('wkd_sfont', f); document.documentElement.style.setProperty('--font-ar', "'" + f + "'"); }
var THEMES = [['light', 'sun', 'themeLight'], ['sunset', 'sunset', 'themeSunset'], ['dark', 'moon', 'themeDark']];
function dock() {
  var now = document.documentElement.dataset.theme || 'light';
  var i = THEMES.map(function (x) { return x[0]; }).indexOf(now);
  paint($('dock'), '<div class="switch" role="group" aria-label="' + t('theme') + '" style="--i:' + i + '"><span class="knob"></span>' + THEMES.map(function (x) {
    return '<button type="button" data-a="theme" data-v="' + x[0] + '" aria-pressed="' + (x[0] === now) + '" aria-label="' + t(x[2]) + '" title="' + t(x[2]) + '">' + ic(x[1], 16) + '</button>';
  }).join('') + '</div>' + (isGuru() ? '<button type="button" class="snd" data-a="fonts" aria-label="' + t('fontTitle') + '" title="' + t('fontTitle') + '">خط</button>' : '') + '<button type="button" class="snd" data-a="sound" aria-pressed="' + sound.on + '" aria-label="' + t(sound.on ? 'soundOn' : 'soundOff') + '" title="' + t(sound.on ? 'soundOn' : 'soundOff') + '">' + ic(sound.on ? 'volume' : 'mute', 18) + '</button>');
}

/* =====================================================================
   4. KEADAAN, PANGGILAN SERVER, SYNC LATAR BELAKANG
   ===================================================================== */
var S = {
  token: store.get('wkd_token', ''),
  data: null, view: '', p: {}, forms: {}, ui: {}, stale: false,
  outbox: [], sending: false, offline: false, seq: 0, refreshing: false, lastSync: 0,
  kunci: {}, blobs: {}
};

function emailToken(tok) {
  try {
    var b = tok.split('.')[0].replace(/-/g, '+').replace(/_/g, '/');
    while (b.length % 4) b += '=';
    return JSON.parse(atob(b)).e || '';
  } catch (e) { return ''; }
}

function call(act, data, token) {
  return new Promise(function (ok, fail) {
    WKD.api(act, token === undefined ? S.token : token, data || {}).then(ok, fail);
  });
}

function saveSnap() {
  if (!S.data) return;
  store.set('wkd_snap', { email: S.data.me.email, data: S.data });
  // Fail yang sedang dihantar disimpan dalam memori sahaja (terlalu besar untuk localStorage)
  store.set('wkd_outbox', { email: S.data.me.email, ops: S.outbox.filter(function (o) { return !hasFile(o.data); }) });
  store.set('wkd_kunci', { email: S.data.me.email, k: S.kunci });
}
function hasFile(d) { return !!(d && (d.fail || (d.bahan || []).some(function (b) { return b.fail; }))); }

/* Kemas kini optimistik: setiap fungsi mesti selamat diulang */
var APPLY = {
  hantar: function (D, p) {
    var id = p.ticketId + '_' + D.me.id;
    if (!by(D.jawapan, id)) D.jawapan.push({ id: id, ticketId: p.ticketId, topikId: p._topikId, userId: D.me.id, jawapan: p.jawapan, markah: 0, penuh: 0, fileId: '', masa: p._masa, pending: true });
    var sid = D.me.id + '_' + p._topikId + '_' + p._jenis;
    if (!by(D.stamp, sid)) D.stamp.push({ id: sid, userId: D.me.id, topikId: p._topikId, jenis: p._jenis, ikon: p._ikon, masa: p._masa });
  },
  tambahKerja: function (D, p) {
    if (!by(D.kerja, p.clientId)) D.kerja.push({ id: p.clientId, userId: D.me.id, topikId: p.topikId, fileId: '', url: p.url || '', nama: p.fail ? p.fail.nama : (p.url || ''), mime: p.fail ? p.fail.mime : 'link', status: 'menunggu', ulasan: '', masa: p._masa, pending: true });
  },
  simpanTopik: function (D, p) {
    if (p.subjek !== undefined) { D.subjek = D.subjek || {}; D.subjek[p.id || p.clientId] = p.subjek; }
    if (p.subjek && (D.senaraiSubjek || []).indexOf(p.subjek) < 0) D.senaraiSubjek = (D.senaraiSubjek || []).concat(p.subjek);
    var id = p.id || p.clientId, lama = by(D.topik, id);
    upsert(D.topik, { id: id, tajuk: p.tajuk, objektif: p.objektif, kelas: p.kelas, status: p.status, stampIkon: p.stampIkon, susunan: lama ? lama.susunan : D.topik.length + 1 });
    D.bahan = D.bahan.filter(function (b) { return b.topikId !== id; }).concat(p.bahan.map(function (b) {
      return { id: b.id, topikId: id, jenis: b.jenis, tajuk: b.tajuk || (b.fail && b.fail.nama) || '', url: b.url || '', fileId: b.fileId || '', pending: !!b.fail };
    }));
    D.interaksi = D.interaksi || {};
    if (p.interaksi && p.interaksi.length) D.interaksi[id] = p.interaksi; else delete D.interaksi[id];
    D.soalanVideo = D.soalanVideo || {};
    p.bahan.forEach(function (b) { if (b.soalan && b.soalan.length) D.soalanVideo[b.id] = b.soalan; else delete D.soalanVideo[b.id]; });
    if (p.hariIni) D.tetapan.topikHariIni = id;
    else if (D.tetapan.topikHariIni === id) D.tetapan.topikHariIni = '';
  },
  statusTopik: function (D, p) { var x = by(D.topik, p.id); if (x) x.status = p.status; },
  susunTopik: function (D, p) {
    p.ids.forEach(function (id, i) { var x = by(D.topik, id); if (x) x.susunan = i + 1; });
    D.topik.sort(function (a, b) { return a.susunan - b.susunan; });
  },
  padamTopik: function (D, p) {
    D.topik = D.topik.filter(function (x) { return x.id !== p.id; });
    D.bahan = D.bahan.filter(function (x) { return x.topikId !== p.id; });
    D.ticket = D.ticket.filter(function (x) { return x.topikId !== p.id; });
  },
  simpanTicket: function (D, p) { upsert(D.ticket, { id: p.id || p.clientId, topikId: p.topikId, jenis: p.jenis, status: p.status, soalan: p.soalan }); },
  padamTicket: function (D, p) { D.ticket = D.ticket.filter(function (x) { return x.id !== p.id; }); },
  padamJawapan: function (D, p) { D.jawapan = D.jawapan.filter(function (x) { return x.id !== p.id; }); },
  bukaSemula: function (D, p) { D.jawapan = D.jawapan.filter(function (x) { return !(x.ticketId === p.ticketId && (!p.userId || x.userId === p.userId)); }); },
  simpanTasmieBanyak: function (D, p) { p.userIds.forEach(function (id, i) { upsert(D.tasmie, { id: p.clientId + '-' + i, userId: id, tajuk: p.tajuk, bahagian: p.bahagian, tahap: p.tahap, catatan: p.catatan, tarikh: p.tarikh, masa: new Date().toISOString() }); }); },
  simpanTasmie: function (D, p) { upsert(D.tasmie, { id: p.clientId, userId: p.userId, tajuk: p.tajuk, bahagian: p.bahagian, tahap: p.tahap, catatan: p.catatan, tarikh: p.tarikh, masa: p._masa }); },
  semakJawapan: function (D, p) {
    var x = by(D.jawapan, p.id); if (!x) return;
    x.jawapan = x.jawapan || {};
    x.jawapan.semakan = { ulasan: p.ulasan, masa: p._masa };
    if (p.objektif) x.jawapan.objektif = p.objektif;
    if (String(p.penuh) !== '') { x.penuh = Number(p.penuh) || 0; x.markah = Math.max(0, Math.min(x.penuh, Number(p.markah) || 0)); }
  },
  semakKerja: function (D, p) { var x = by(D.kerja, p.id); if (x) { x.status = p.status; x.ulasan = p.ulasan; } },
  anugerahStamp: function (D, p) {
    var id = p.userId + '_' + p.topikId + '_guru', top = by(D.topik, p.topikId);
    if (!by(D.stamp, id)) D.stamp.push({ id: id, userId: p.userId, topikId: p.topikId, jenis: 'guru', ikon: top ? top.stampIkon : 'star', masa: p._masa });
  },
  simpanTetapan: function (D, p) { Object.keys(p).forEach(function (k) { if (k.charAt(0) !== '_') D.tetapan[k] = p[k]; }); if (p.namaGuru && D.me.peranan === 'guru') D.me.nama = p.namaGuru; },
  simpanPautan: function (D, p) { D.tetapan.pautanDash = p.senarai; },
  simpanJawabVideo: function (D, p) {
    D.jawabVideo = D.jawabVideo || [];
    var x = D.jawabVideo.filter(function (r) { return r.userId === D.me.id && r.bahanId === p.bahanId; })[0];
    if (!x) { x = { userId: D.me.id, topikId: p._topikId, bahanId: p.bahanId, jawapan: {}, masa: p._masa }; D.jawabVideo.push(x); }
    x.jawapan[p.idx] = { a: p.jawapan, b: p._benar === undefined ? null : p._benar };
  },
  tonton: function (D, p) {
    D.tonton = D.tonton || [];
    var id = D.me.id + '_' + p.bahanId;
    if (!by(D.tonton, id)) D.tonton.push({ id: id, userId: D.me.id, bahanId: p.bahanId, topikId: p._topikId, masa: p._masa });
  },
  setHomework: function (D, p) {
    D.homework = D.homework || {};
    if (p.aktif) D.homework[p.topikId] = { tarikh: p.tarikh || '', waktu: p.waktu || '' }; else delete D.homework[p.topikId];
  },
  simpanLampu: function (D, p) { D.soalanLampu = D.soalanLampu || {}; D.soalanLampu[p.topikId] = p.senarai; },
  simpanNama: function (D, p) { D.senaraiNama = D.senaraiNama || {}; if (p.teks) D.senaraiNama[p.kelasId] = p.teks; else delete D.senaraiNama[p.kelasId]; },
  simpanSubjek: function (D, p) {
    if (p.senarai) D.senaraiSubjek = p.senarai.slice();
    if (p.buang) D.subjekBuang = p.buang.slice();
    if (p.tr) { D.subjekTr = D.subjekTr || {}; Object.keys(p.tr).forEach(function (k) { D.subjekTr[k] = p.tr[k]; }); }
  },
  simpanKelas: function (D, p) { upsert(D.kelas, { id: p.id || p.clientId, nama: p.nama }); },
  tasmieRakan: function (D, p) {
    (D.tasmieKu = D.tasmieKu || []).push({ id: 'tr_' + p.clientId, pelajarId: p.pelajarId, tajuk: p.tajuk, komen: p.komen, masa: new Date().toISOString() });
  },
  padamTasmieRakan: function (D, p) { D.tasmieRakan = (D.tasmieRakan || []).filter(function (x) { return x.id !== p.id; }); },
  buangPelajar: function (D, p) { D.pelajar = D.pelajar.filter(function (x) { return x.id !== p.id; }); },
  statusPelajar: function (D, p) { var x = by(D.pelajar, p.id); if (x) x.aktif = p.aktif; }
};

/** Hantar satu tindakan: UI berubah serta-merta, server disegerakkan di belakang. */
function send(act, data, draftBack) {
  data._masa = new Date().toISOString();
  S.outbox.push({ oid: uid(), act: act, data: data, tries: 0, back: draftBack });
  S.seq++;
  APPLY[act](S.data, data);
  saveSnap();
  render();
  pump();
}

var retryTimer = null;
function pump() {
  if (S.sending || !S.outbox.length || !S.data) return badge();
  var op = S.outbox[0];
  S.sending = true; badge();
  var bersih = {};
  Object.keys(op.data).forEach(function (k) { if (k.charAt(0) !== '_') bersih[k] = op.data[k]; });
  call(op.act, bersih).then(function (r) {
    S.sending = false; S.offline = false;
    if (r && r.ok) {
      S.outbox.shift(); S.seq++;
      if (op.act === 'hantar') terimaJawapan(op.data, r.data);
      saveSnap(); badge();
      if (S.outbox.length) pump(); else { toast(t('saved')); refresh(); }
    } else if (r && r.code === 'SIBUK') {
      later(op);
    } else if (r && (r.code === 'AUTH' || r.code === 'SEKAT')) {
      endSession(r.code);                 // kekalkan baris gilir untuk log masuk semula
    } else {
      S.outbox.shift(); S.seq++;
      if (op.back) op.back();
      toast(t('rejected', { m: (r && r.message) || '' }), true);
      saveSnap(); refresh(true); pump();
    }
  }, function () {
    S.sending = false; S.offline = true; toast(t('netErr'), true); later(op);
  });
}
function later(op) {
  op.tries++; badge();
  clearTimeout(retryTimer);
  retryTimer = setTimeout(pump, Math.min(30000, 2000 * Math.pow(2, op.tries - 1)));
}
window.addEventListener('online', function () { S.offline = false; pump(); });
window.addEventListener('beforeunload', function (e) {
  if (S.outbox.some(function (o) { return hasFile(o.data); })) { e.preventDefault(); e.returnValue = ''; }
});

function terimaJawapan(p, r) {
  var j = r.jawapan;
  S.data.jawapan = S.data.jawapan.filter(function (x) { return x.id !== j.id; }).concat([j]);
  if (r.kunci) {
    S.kunci[j.ticketId] = r.kunci;
    toast(t('score', { a: j.markah, b: j.penuh }));
    var me = by(S.data.kedudukan, S.data.me.id);
    if (me) me.mata += j.markah;
    var w = S.rwWait;
    if (w && w.tk.id === j.ticketId) {
      S.rwWait = null;
      if (!(j.penuh > 0 && j.markah < j.penuh)) ticketSound(w.tk);
      rewardShow(w.tk, w.tp, j);
    }
  }
  render();
}

/** Ambil data terkini (stale-while-revalidate). Skrin tidak dikosongkan. */
function refresh(force) {
  if (!S.token || S.refreshing) { if (force) S.again = true; return Promise.resolve(); }
  S.refreshing = true; badge();
  var seq = S.seq;
  return call('bootstrap').then(function (r) {
    S.refreshing = false; S.offline = false;
    if (!r.ok) {
      if (r.code === 'AUTH' || r.code === 'SEKAT') return endSession(r.code);
      if (!S.data) return fatal(r.message);
      return toast(r.message, true);
    }
    if (seq !== S.seq) return refresh();          // ada perubahan semasa menunggu; ambil semula
    var D = r.data;
    if (D.me.peranan !== 'baru') S.outbox.forEach(function (o) { APPLY[o.act](D, o.data); });
    var first = !S.data;
    S.data = D; S.lastSync = Date.now();
    store.set('wkd_school', D.tetapan.namaSekolah);
    saveSnap();
    if (first) start(); else render(true);
    badge(); pump();
    bellCheck(); cheerCheck(); siarMula();
    maybeRemind();
    if (S.again) { S.again = false; refresh(); }
  }, function () {
    S.refreshing = false; S.offline = true; badge();
    if (!S.data) fatal(t('netErr'));
  });
}
document.addEventListener('visibilitychange', function () {
  if (!document.hidden && S.data && Date.now() - S.lastSync > 45000) refresh();
});
setInterval(function () { if (!document.hidden && S.data && Date.now() - S.lastSync > 55000) refresh(); }, 20000);

/* =====================================================================
   5. LUKISAN SKRIN (hanya kawasan yang berubah dilukis semula)
   ===================================================================== */
function paint(el, html) {
  if (!el || el.__h === html) return;
  var a = document.activeElement, key = null, s, e;
  if (a && el.contains(a) && a.dataset.k) {
    key = [a.dataset.f, a.dataset.k, a.value];
    try { s = a.selectionStart; e = a.selectionEnd; } catch (x) {}
  }
  el.innerHTML = html; el.__h = html;
  if (key) {
    var b = Array.prototype.filter.call(el.querySelectorAll('[data-k]'), function (n) {
      return n.dataset.f === key[0] && n.dataset.k === key[1] && (n.type !== 'radio' || n.value === key[2]);
    })[0];
    if (b) { b.focus({ preventScroll: true }); try { if (s !== null) b.setSelectionRange(s, e); } catch (x) {} }
  }
}
/** Susun atur kekal selagi `sig` sama; setiap kawasan data-r dikemas kini berasingan. */
function layout(root, sig, shell, regions) {
  if (root.__sig !== sig) { root.__sig = sig; root.__h = null; paint(root, shell); }
  Object.keys(regions).forEach(function (k) { paint(root.querySelector('[data-r="' + k + '"]'), regions[k]); });
}

function toast(msg, bad) {
  var box = $('toasts');
  if (box.lastChild && box.lastChild.textContent === msg) return;
  var d = document.createElement('div');
  d.className = 'toast' + (bad ? ' err' : '');
  d.textContent = msg;
  box.appendChild(d);
  if (bad) beep('err');
  setTimeout(function () { d.remove(); }, bad ? 6000 : 2600);
}
function modal(html) {
  var m = $('modal');
  m.innerHTML = '<div class="box stack" role="dialog" aria-modal="true">' + html + '</div>';
  m.hidden = false;
  var f = m.querySelector('a.btn,button'); if (f) f.focus();
}
function closeModal() { var m = $('modal'); m.hidden = true; m.innerHTML = ''; S.confirm = null; setTimeout(showCheer, 200); }
function confirmBox(msg, yes, fn) {
  modal('<p>' + h(msg) + '</p><div class="row"><button class="btn bad" data-a="yes">' + h(yes) + '</button><button class="btn" data-a="close">' + t('cancel') + '</button></div>');
  S.confirm = fn;
}

function badge() {
  var el = $('sync'); if (!el) return;
  var n = S.outbox.length;
  el.textContent = S.offline ? t('offline') : (n ? t('syncing') + ' ' + n + '…' : '');
  var r = document.querySelector('[data-a="refresh"] svg');
  if (r) r.style.opacity = S.refreshing ? '.35' : '1';
}

function langSwitch() {
  if (!isGuru() && !(S.data && S.data.me.peranan === 'pelawat')) return '';
  return '<div class="lang" role="group" aria-label="Language">' + LANGS.map(function (l) {
    return '<button type="button" data-a="lang" data-v="' + l + '" aria-pressed="' + (l === lang) + '">' + l.toUpperCase() + '</button>';
  }).join('') + '</div>';
}
function setDir() {
  document.documentElement.lang = lang === 'bm' ? 'ms' : lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}
function school() { return (S.data && S.data.tetapan.namaSekolah) || store.get('wkd_school', '') || t('appName'); }

/* =====================================================================
   6. SKRIN SEBELUM MASUK
   ===================================================================== */
var loginTimer = null;
var LG = { mod: '', kelas: '', nama: '', data: null, busy: false, ralat: '' };
function loginScreen(err) {
  setDir();
  var app = $('app'); app.__sig = app.__h = null;
  LG.mod = ''; LG.kelas = ''; LG.nama = ''; LG.ralat = err || '';
  app.innerHTML = '<div class="login-hero"><div class="row between login-top"><b>' + h(store.get('wkd_school', '')) + '</b>' + langSwitch() + '</div>' +
    '<main class="login-main"><div class="login-crest">' + LOGO + '</div><h1 class="login-title">' + t('appName') + '</h1><p class="login-sub">' + t('tagline') + '</p>' +
    '<div class="login-as"><span>' + t('loginAs') + '</span></div><div id="loginBox" class="login-box"></div></main></div>';
  loginRender();
}
function loginRender() {
  var box = $('loginBox'); if (!box) return;
  var ralat = LG.ralat ? '<p class="banner" role="alert">' + h(LG.ralat) + '</p>' : '';
  if (LG.mod === 'murid') return loginMurid(box, ralat);
  box.innerHTML = ralat + '<div class="login-cards">' +
    '<button type="button" class="login-card guru" data-a="lgGuru"><span class="lc-ic">' + ic('book', 30) + '</span><span class="grow"><b>' + t('teacherT') + '</b><small>' + t('teacherSub') + '</small></span><span class="lc-go">›</span></button>' +
    '<button type="button" class="login-card murid" data-a="lgMurid"><span class="lc-ic">' + ic('award', 30) + '</span><span class="grow"><b>' + t('studentT') + '</b><small>' + t('studentSub') + '</small></span><span class="lc-go">›</span></button></div>' +
    '<div id="loginBtn"></div>';
}
function loginMurid(box, ralat) {
  var back = '<button type="button" class="btn sm" data-a="lgBack">◀ ' + t('back') + '</button>';
  box.innerHTML = back + ralat + '<p class="login-step">' + t(BOOT.idGuru ? 'enterIdGuru' : 'enterId') + '</p>' +
    '<div class="row aj-center-row"><input id="lgKod" class="lg-pin lg-id" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="12" autocomplete="off" aria-label="ID" placeholder="••••••">' +
    '<button type="button" class="btn pri" data-a="lgMasuk"' + (LG.busy ? ' disabled' : '') + '>' + (LG.busy ? t('saving') : t('start')) + '</button></div>' +
    '<p class="small muted">' + t('idHint') + '</p>';
  if ($('lgKod')) $('lgKod').focus();
}
function lgActions() {
A.lgBack = function () { LG.mod = ''; LG.ralat = ''; loginRender(); };
A.lgMurid = function () { LG.mod = 'murid'; LG.ralat = ''; loginRender(); };
document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'lgKod') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 12);
});
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'lgKod') A.lgMasuk(); });
function clientId() {
  var c = store.get('wkd_cid', '');
  if (!/^[\w-]{8,64}$/.test(c)) { c = 'c' + Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('wkd_cid', c); }
  return c;
}
A.lgMasuk = function () {
  var kod = $('lgKod') ? $('lgKod').value : '';
  if (!/^(\d{6}|\d{8,12})$/.test(kod)) { LG.ralat = t('idHint'); loginRender(); return; }
  if (LG.busy) return;
  LG.busy = true; LG.ralat = ''; loginRender();
  call('loginKod', { kod: kod, clientId: clientId() }, '').then(function (r) {
    LG.busy = false;
    if (!r.ok) { LG.ralat = r.message; return loginRender(); }
    S.token = r.data.token; store.set('wkd_token', S.token);
    var app = $('app'); app.innerHTML = '<div class="splash"><p class="muted">⏳ ' + t('preparing') + '</p></div>';
    refresh().then(pump);
  }, function () { LG.busy = false; LG.ralat = t('netErr'); loginRender(); });
};
A.lgGuru = function () {
  if (BOOT.idGuru) { LG.mod = 'murid'; LG.ralat = ''; loginRender(); return; }
  var box = $('loginBtn'); if (!box) return;
  box.innerHTML = '<p class="banner small">' + t('notSetup') + '</p>';
};
A.resetPin = function (el) {
  call('resetPin', { id: val(el) }).then(function (r) { toast(r.ok ? t('pinReset') : r.message, !r.ok); }, function () { toast(t('netErr'), true); });
};

}

function registerScreen() {
  applyLang(); setDir(); applyFont(); dock();
  var app = $('app'); app.__sig = null; app.__h = null;
  app.innerHTML = '<div class="splash" style="min-height:100vh;padding:16px"><main class="card stack" style="width:min(520px,100%)">' +
    '<div class="row between"><h1>' + t('welcome') + '</h1>' + langSwitch() + '</div><p class="banner">' + t('notRegistered') + '</p>' +
    '<button class="btn pri full" data-a="logout">' + t('logout') + '</button></main></div>';
}

function fatal(msg) {
  var app = $('app'); app.__sig = app.__h = null;
  app.innerHTML = '<div class="splash"><p class="banner">' + h(msg) + '</p><button class="btn pri" data-a="reload">' + t('retry') + '</button><button class="btn" data-a="logout">' + t('logout') + '</button></div>';
}

function endSession(code) {
  closeAjar(true); siarHenti(); S.known = null;
  S.token = ''; store.del('wkd_token'); store.del('wkd_snap'); S.data = null;
  closeModal();
  loginScreen(code === 'SEKAT' ? t('blocked') : '');
}

/* =====================================================================
   7. RANGKA APLIKASI
   ===================================================================== */
var NAV = {
  pelajar: [['home', 'home', 'home'], ['pautan', 'link', 'dlTitle'], ['tasmieku', 'mic', 'tasmie'], ['passport', 'award', 'passport'], ['records', 'list', 'records'], ['ranks', 'trophy', 'leaderboard']],
  guru: [['dash', 'home', 'dashboard'], ['kalendar', 'cal', 'tabKal'], ['rancang', 'doc', 'tabRancang'], ['program', 'cal', 'tabProgram'], ['pautan', 'link', 'dlTitle'], ['topics', 'book', 'topics'], ['builder', 'ticket', 'tickets'], ['tasmie', 'mic', 'tasmie'], ['review', 'check', 'review'], ['lawatan', 'star', 'lwTab'], ['reports', 'chart', 'reports'], ['settings', 'gear', 'settings']],
  pelawat: [['dash', 'home', 'dashboard'], ['kalendar', 'cal', 'tabKal'], ['rancang', 'doc', 'tabRancang'], ['program', 'cal', 'tabProgram'], ['pautan', 'link', 'dlTitle'], ['topics', 'book', 'topics'], ['review', 'check', 'review'], ['reports', 'chart', 'reports']]
};
var PARENT = { topic: { pelajar: 'home', guru: 'topics', pelawat: 'topics' }, edit: { guru: 'topics' } };

function role() { return S.data.me.peranan; }
/** Guru pelawat: nama ikut bahasa; e-mel dalaman bagi log masuk ID tidak dipaparkan. */
function idVisitor() { return S.data.me.peranan === 'pelawat' && /@id\.kelas$/.test(S.data.me.email || ''); }
function myName() { var m = S.data.me; return m.peranan === 'pelawat' ? t('visitorName') : (m.nama || m.email); }
function myEmail() { return idVisitor() ? '' : S.data.me.email; }
function navButtons(short) {
  var r = role(), cur = PARENT[S.view] ? PARENT[S.view][r] : S.view;
  return NAV[r].map(function (n) {
    var label = t(n[2]);
    if (short && n[0] === 'passport') label = lang === 'bm' ? 'Pasport' : lang === 'en' ? 'Passport' : 'الجواز';
    if (short && n[0] === 'records') label = lang === 'bm' ? 'Rekod' : lang === 'en' ? 'Records' : 'سجلي';
    var c = n[0] === 'review' ? S.data.kerja.filter(function (k) { return k.status === 'menunggu'; }).length : 0;
    return '<button type="button" data-a="go" data-v="' + n[0] + '"' + (cur === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[1]) + '<span>' + label + '</span>' + (c ? '<span class="count">' + c + '</span>' : '') + '</button>';
  }).join('');
}
function tools() {
  var bell = role() === 'pelawat' ? '' : '<button class="btn icon-btn bell" data-a="bell" aria-label="' + t('bell') + '" title="' + t('bell') + '">' + ic('bell') + '<span class="count" data-bell hidden></span></button>';
  return '<span id="sync" class="sync" aria-live="polite"></span>' + langSwitch() + bell +
    '<button class="btn icon-btn" data-a="refresh" aria-label="' + t('refresh') + '" title="' + t('refresh') + '">' + ic('refresh') + '</button>' +
    '<button class="btn icon-btn" data-a="logout" aria-label="' + t('logout') + '" title="' + t('logout') + '">' + ic('out') + '</button>';
}
function brand() { return '<div class="brand"><img class="logo" src="img/logo.png" alt="" width="44" height="44"><div style="min-width:0"><b>' + h(school()) + '</b></div></div>'; }

/** soft = kemas kini daripada server: jangan ganggu pengguna yang sedang menaip. */
function render(soft) {
  if (!S.data) return;
  var r = role();
  if (r === 'baru') { if (!soft) registerScreen(); return; }
  var a = document.activeElement;
  if (soft && a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'radio' && a.type !== 'checkbox') { S.stale = true; return; }
  S.stale = false;
  applyLang(); applyFont();
  setDir(); dock();
  var app = $('app'), staff = r !== 'pelajar';
  var sig = 'shell|' + r + '|' + lang;
  if (app.__sig !== sig) {
    app.__sig = sig; app.__h = null;
    document.body.classList.toggle('rail', !staff);
    app.innerHTML = staff
      ? '<div class="shell"><aside class="side" id="side"></aside><div class="main"><header class="top"><div class="in">' +
        '<button class="btn icon-btn only-m" data-a="menu" aria-label="' + t('menu') + '">' + ic('menu') + '</button>' +
        '<b class="only-m">' + h(school()) + '</b><span class="grow"></span>' + tools() + '</div></header><main class="page" id="main"></main></div></div><div class="scrim" id="scrim" data-a="menu" hidden></div>'
      : '<div class="has-tabbar"><header class="top"><div class="in"><div id="brand" class="grow" style="max-width:230px"></div><nav class="nav" id="nav"></nav><span class="spacer grow"></span>' + tools() +
        '</div></header><main class="page" id="main"></main><nav class="tabbar" id="tabbar"></nav></div>';
  }
  if (staff) {
    paint($('side'), brand() + navButtons() + '<span class="grow"></span>' +
      '<div class="card small" style="margin-top:8px;padding:10px"><b>' + h(myName()) + '</b><div style="overflow-wrap:anywhere;opacity:.75">' + h(myEmail()) + '</div></div>');
  } else {
    paint($('brand'), brand());
    paint($('nav'), navButtons());
    paint($('tabbar'), navButtons(true));
  }
  if (!S.view || !VIEWS[S.view] || !allowed(S.view)) S.view = NAV[r][0][0];
  VIEWS[S.view]($('main'));
  badge();
  bellPaint();
  pvAll();
  siarPaint();
}

function allowed(v) {
  var r = role();
  return NAV[r].some(function (n) { return n[0] === v; }) || !!(PARENT[v] && PARENT[v][r]);
}

function go(view, p, fromHistory) {
  closeAjar(true);
  S.view = view; S.p = p || {};
  if (!fromHistory) try { history.pushState({ v: view, p: S.p }, ''); } catch (e) {}
  drawer(false);
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  var m = $('main'); if (m) m.__sig = null;
  render();
  window.scrollTo(0, 0);
}
function drawer(open) {
  var s = $('side'), c = $('scrim'); if (!s) return;
  s.classList.toggle('open', open); c.hidden = !open;
}

/* ---------- pembantu paparan ---------- */
function topicTitle(tp) { return tp ? (tp.tajuk[lang] || tp.tajuk.bm) : '-'; }
function className(id) { var k = by(S.data.kelas, id); return k ? k.nama : '-'; }
function classNames(ids) { return ids.length ? ids.map(className).join(', ') : t('allClasses'); }
function studentName(id) { var u = by(S.data.pelajar, id); return u ? u.nama : '-'; }
function sorted() { return S.data.topik.slice().sort(function (a, b) { return a.susunan - b.susunan; }); }
function number(tp) { return sorted().map(function (x) { return x.id; }).indexOf(tp.id) + 1; }
function lbl(cls, text) { return '<span class="badge ' + cls + '">' + h(text) + '</span>'; }
function statusBadge(s) { return s === 'terbit' ? lbl('b-ok', t('published')) : s === 'sorok' ? lbl('b-warn', t('hidden')) : lbl('b-off', t('draft')); }
function workBadge(s) { return s === 'diterima' ? lbl('b-ok', t('accepted')) : s === 'baiki' ? lbl('b-bad', t('fix')) : lbl('b-warn', t('waiting')); }
function levelBadge(s) { return lbl(s === 'lancar' ? 'b-ok' : s === 'kurang' ? 'b-warn' : 'b-bad', t(s)); }
function emptyBox(msg) { return '<div class="card empty">' + h(msg || t('empty')) + '</div>'; }
function options(list, val, first) {
  return (first !== undefined ? '<option value="">' + h(first) + '</option>' : '') + list.map(function (o) {
    return '<option value="' + h(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + h(o[1]) + '</option>';
  }).join('');
}
function classOpts(val) { return options(S.data.kelas.map(function (k) { return [k.id, k.nama]; }), val, t('allClasses')); }
function topicOpts(val, first) { return options(sorted().map(function (x) { return [x.id, topicTitle(x)]; }), val, first); }
function table(head, rows) {
  if (!rows.length) return '<p class="empty">' + t('empty') + '</p>';
  return '<div class="table-wrap"><table><thead><tr>' + head.map(function (x) { return '<th>' + h(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
}
function stat(label, value, sub, cls) {
  return '<div class="card"><div class="small muted">' + h(label) + '</div><div class="stat"><div class="v num ' + (cls || '') + '">' + value + '</div></div>' + (sub ? '<div class="small muted">' + h(sub) + '</div>' : '') + '</div>';
}
function chart(groups, two) {
  if (!groups.length) return '<p class="empty">' + t('empty') + '</p>';
  var max = Math.max.apply(null, groups.map(function (g) { return Math.max(g.a, g.b || 0); })) || 1;
  return '<div class="chart" role="img" aria-label="' + h(groups.map(function (g) { return g.label + ': ' + g.a + (two ? ', ' + g.b : ''); }).join('; ')) + '">' +
    groups.map(function (g) {
      return '<div class="col"><small class="num">' + g.a + (two ? ' · ' + g.b : '') + '</small><div class="bars"><i style="height:' + Math.round(g.a / max * 100) + '%"></i>' +
        (two ? '<i class="g" style="height:' + Math.round(g.b / max * 100) + '%"></i>' : '') + '</div><small title="' + h(g.label) + '">' + h(g.label) + '</small></div>';
    }).join('') + '</div>';
}

/* =====================================================================
   8. SKRIN PELAJAR
   ===================================================================== */
function topicState(tp) {
  var D = S.data;
  var tk = D.ticket.filter(function (x) { return x.topikId === tp.id; });
  var doneN = tk.filter(function (x) { return D.jawapan.some(function (j) { return j.ticketId === x.id; }); }).length;
  var work = D.kerja.filter(function (k) { return k.topikId === tp.id; }).sort(function (a, b) { return a.masa < b.masa ? 1 : -1; })[0];
  var pct = tk.length ? Math.round(doneN / tk.length * 100) : 0;
  var b = work && work.status === 'baiki' ? lbl('b-bad', t('fix'))
    : work && work.status === 'diterima' && doneN === tk.length ? lbl('b-ok', t('accepted'))
    : tk.length && doneN === tk.length ? lbl('b-ok', t('done'))
    : tk.length ? lbl('b-warn', t('todo')) : lbl('b-pri', t('fresh'));
  var open = tk.length - doneN, video = 0;
  if (role() === 'pelajar' && videosOf(tp.id).length) {
    var list = tasksOf(tp, D.me.id), n = countDone(list);
    pct = list.length ? Math.round(n / list.length * 100) : 0;
    video = list.filter(function (x) { return x.tab !== 'exit' && !x.done; }).length;
    if (video) b = lbl('b-warn', t('todo'));
  }
  return { pct: pct, badge: b, open: open, video: video };
}
function progress(p) { return '<div class="row"><div class="bar grow"><i style="width:' + p + '%"></i></div><span class="small tone num">' + p + '%</span></div>'; }

function topicBar(tp, pct) {
  if (!hwOf(tp.id)) return progress(pct);
  var list = tasksOf(tp, S.data.me.id);
  return penBar(countDone(list), list.length);
}

var VIEWS = {};

VIEWS.home = function (root) {
  var D = S.data, list = sorted();
  var today = by(list, D.tetapan.topikHariIni) || list[list.length - 1];
  var pending = sum(list, function (x) { return topicState(x).open; });
  var hero = '';
  if (today) {
    var st = topicState(today);
    hero = '<section class="card hl stack"><div class="row">' + lbl('b-pri', t('todayTopic')) + st.badge + '</div><h2>' + t('topicN', { n: number(today) }) + ': ' + h(topicTitle(today)) + '</h2>' +
      (today.objektif[0] ? '<p class="muted">' + h(today.objektif[0]) + '</p>' : '') + topicBar(today, st.pct) +
      '<div><button class="btn pri" data-a="topic" data-v="' + h(today.id) + '">' + t('openTopic') + '</button></div></section>';
  }
  var cards = bySubject(list).map(function (x) {
    var st = topicState(x);
    return '<button type="button" class="card solid" data-a="topic" data-v="' + h(x.id) + '"><div class="stack tight"><div class="row between"><span class="small muted">' + t('topicN', { n: number(x) }) + (subjectOf(x.id) ? ' · ' + h(subjL(subjectOf(x.id))) : '') + '</span>' + st.badge +
      '</div><h3>' + h(topicTitle(x)) + '</h3>' + (hwOf(x.id) ? '<span>📌 Homework' + dueText(hwOf(x.id)) + '</span>' : '') + topicBar(x, st.pct) + '</div></button>';
  }).join('');
  layout(root, 'home|' + lang, '<div data-r="a"></div>', {
    a: '<div class="stack" style="gap:20px">' + hello() + '<div><p class="small tone">' + h(className(D.me.kelasId)) + '</p></div>' +
      (pendingWork().ada ? '<section class="banner stack tight remind"><b>🔔 ' + t('remind') + '</b>' + reminderList(pendingWork()) + '</section>' : '') +
      '<div class="stats three">' + stat(t('stamps'), D.stamp.length, '', 'gold') + stat(t('points'), sum(D.jawapan, function (j) { return j.markah; })) + stat(t('pending'), pending) + '</div>' +
      hero + friendsBoard(list, today) + '<div class="row between"><h2>' + t('allTopics') + '</h2><span class="small muted num">' + list.length + '</span></div>' + subjectTabs(list) +
      (cards ? '<div class="grid">' + cards + '</div>' : emptyBox(t('noTopics'))) + '</div>'
  });
};

/* ---------- halaman topik (pelajar, dan pratonton guru) ---------- */
var TABS = [['nota', 'materials'], ['slaid', 'slides'], ['video', 'video'], ['game', 'game'], ['exit', 'exit'], ['kerja', 'myWork']];

function embedUrl(u) {
  var m;
  if ((m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/))) return 'https://www.youtube-nocookie.com/embed/' + m[1];
  if ((m = u.match(/docs\.google\.com\/presentation\/d\/(e\/)?([\w-]+)/))) return 'https://docs.google.com/presentation/d/' + (m[1] || '') + m[2] + '/embed';
  if ((m = u.match(/docs\.google\.com\/(document|spreadsheets)\/d\/([\w-]+)/))) return 'https://docs.google.com/' + m[1] + '/d/' + m[2] + '/preview';
  if ((m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#\s]*&)?id=)([\w-]+)/))) return 'https://drive.google.com/file/d/' + m[1] + '/preview';
  if ((m = u.match(/canva\.com\/design\/([\w-]+(?:\/[\w-]+)?)\/(?:view|watch)/))) return 'https://www.canva.com/design/' + m[1] + '/view?embed';
  return '';
}
/** Laman lain: cuba bentuk "embed" jika ada (Sway), dan server semak sama ada ia boleh dipaparkan. */
function webSrc(u) {
  var m = u.match(/^https?:\/\/(?:sway\.cloud\.microsoft|sway\.office\.com)\/(?:s\/)?([\w-]{6,})/);
  if (m) return 'https://sway.cloud.microsoft/s/' + m[1] + '/embed';
  if (/docs\.google\.com\/forms\//.test(u) && !/embedded=true/.test(u)) return u + (u.indexOf('?') < 0 ? '?' : '&') + 'embedded=true';
  return u;
}
function frameFor(u, cls) {
  if (!/^https:/i.test(u)) return '';
  var kenal = embedUrl(u) || (/docs\.google\.com\/forms\//.test(u) ? webSrc(u) : '');
  if (kenal) return '<iframe class="' + cls + '" src="' + h(kenal) + '" title="' + t('preview') + '" loading="lazy" allowfullscreen allow="autoplay; encrypted-media; fullscreen; picture-in-picture"></iframe>';
  if (/\.(png|jpe?g|gif|webp)(\?|$)/i.test(u)) return '<img class="frame-img" src="' + h(u) + '" alt="">';
  return webSlot(webSrc(u), u, cls);
}
function material(b) {
  var head = '<div class="row between"><h3>' + h(b.tajuk || t(b.jenis === 'slaid' ? 'slides' : b.jenis === 'video' ? 'video' : b.jenis === 'game' ? 'game' : 'materials')) + '</h3>';
  if (b.pending) return '<div class="card solid stack">' + head + '</div><p class="muted">' + t('saving') + '</p></div>';
  if (!urlOk(b.url)) return '';
  var pelVid = b.jenis === 'video' && role() === 'pelajar';
  var open = pelVid ? '</div>' : '<a class="btn sm" target="_blank" rel="noopener" href="' + h(b.url.replace(/\/preview$/, '/view')) + '">' + (b.jenis === 'game' ? t('openGame') : t('openNew')) + '</a></div>';
  var frame = frameFor(b.url, 'frame' + (b.jenis === 'game' || b.jenis === 'nota' ? ' tall' : ''));
  var pel = b.jenis === 'video' && role() === 'pelajar', yt = pel && ytId(b.url);
  if (yt) return '<div class="card solid stack">' + head + open + '<div class="vp" data-bid="' + h(b.id) + '" data-yt="' + h(yt) + '"></div></div>';
 if (role() === 'pelajar' && ((S.data.soalanVideo || {})[b.id] || []).length) return '<div class="card solid stack">' + head + open + frame + mqPanel(b) + '</div>';
  var tonton = pel ? '<button type="button" class="btn pri full" data-a="tonton" data-v="' + h(b.id) + '" data-wait="1" disabled>👀 ' + t('watchedBtn') + '</button>' : '';
  return '<div class="card solid stack">' + head + open + frame + (b.jenis === 'game' ? '<p class="small muted">' + t('gameHint') + '</p>' : '') + tonton + '</div>';
}
function tabContent(tp, tab) {
  if (tab === 'exit') return exitPanel(tp);
  if (tab === 'kerja') return workPanel(tp);
  var list = S.data.bahan.filter(function (b) { return b.topikId === tp.id && b.jenis === tab; });
  return list.length ? '<div class="stack">' + list.map(material).join('') + '</div>' : emptyBox();
}

VIEWS.topic = function (root) {
  var tp = by(S.data.topik, S.p.id);
  if (!tp) { S.view = NAV[role()][0][0]; return render(); }
  var student = role() === 'pelajar';
  var tabs = TABS.filter(function (x) { return student || x[0] !== 'kerja'; });
  var tab = S.p.tab || (tabs.filter(function (x) { return S.data.bahan.some(function (b) { return b.topikId === tp.id && b.jenis === x[0]; }); })[0] || ['exit'])[0];
  S.p.tab = tab;
  S.p.seen = S.p.seen || {}; S.p.seen[tab] = 1;
  // Setiap tab yang pernah dibuka kekal dalam halaman (video tidak dimuat semula)
  var shell = '<div data-r="head"></div><div data-r="obj" class="objectives card"></div><div data-r="hw"></div><div data-r="bank"></div><div data-r="tabs"></div>' +
    tabs.map(function (x) { return '<div data-r="p_' + x[0] + '" data-panel="' + x[0] + '" role="tabpanel"></div>'; }).join('');
  var regions = {
    hw: student ? hwStudent(tp) : hwTeacher(tp),
    bank: student ? '' : bankPanel(tp),
    head: '<button class="btn sm" data-a="go" data-v="' + PARENT.topic[role()] + '">' + ic('back', 16) + t('back') + '</button>' + (student ? '' : ' <button class="btn pri ajar-btn" data-a="ajar" data-v="' + h(tp.id) + '">▶ ' + t('teach') + '</button>') + '<p class="small tone" style="margin-top:10px">' + t('topicN', { n: number(tp) }) + (subjectOf(tp.id) ? ' · ' + h(subjL(subjectOf(tp.id))) : '') + '</p><h1>' + h(topicTitle(tp)) + '</h1>',
    obj: '<div class="row gold">' + ic('target', 16) + '<h3>' + t('objectives') + '</h3></div><ol>' + tp.objektif.map(function (o, i) { var ok = student && masteredObj(tp.id)[i + 1]; return '<li' + (ok ? ' class="ok"' : '') + '><span dir="auto">' + h(o) + '</span>' + (ok ? ' ' + lbl('b-ok', '✓ ' + t('achieved')) : '') + '</li>'; }).join('') + '</ol>',
    tabs: '<div class="tabs" role="tablist">' + tabs.map(function (x) {
      return '<button type="button" role="tab" class="chip" data-a="tab" data-v="' + x[0] + '" aria-pressed="' + (x[0] === tab) + '" aria-selected="' + (x[0] === tab) + '">' + t(x[1]) + '</button>';
    }).join('') + '</div>'
  };
  tabs.forEach(function (x) { if (S.p.seen[x[0]]) regions['p_' + x[0]] = tabContent(tp, x[0]); });
  layout(root, 'topic|' + tp.id + '|' + lang, shell, regions);
  root.querySelector('[data-r="obj"]').hidden = !tp.objektif.length;
  if (student) checkpointCheer(tp);
  Array.prototype.forEach.call(root.querySelectorAll('[data-panel]'), function (el) { el.hidden = el.dataset.panel !== tab; });
};

/* ---------- exit ticket ---------- */
function answerForm(id) {
  var key = 'ans_' + id;
  return S.forms[key] || (S.forms[key] = store.get('wkd_' + key + '_' + S.data.me.id, { pilihan: [] }));
}
function ticketFields(tk, f, fname, ro) {
  var dis = ro ? ' disabled' : '', s = tk.soalan, out = s.arahan ? '<p class="muted" dir="auto">' + h(s.arahan) + '</p>' : '';
  var attr = function (k) { return ' data-f="' + fname + '" data-k="' + k + '"' + dis; };
  if (tk.jenis === 'kuiz') {
    if (s.pautan) out += embedBox(s.pautan);
    if (s.pautan && !(s.senarai || []).length) {
      out += '<label class="f">' + t('scoreReq') + ' *<input' + attr('skor') + ' value="' + h(f.skor || '') + '" maxlength="40"></label>' +
        '<div class="f"><label>' + t('shotLbl') + ' *<input type="file" accept="image/*" data-file="' + fname + '"' + dis + '></label>' +
        (f.fail ? '<b class="tone small">' + h(f.fail.nama) + '</b>' : '') + '</div>';
    }
    out += (s.senarai || []).map(function (q, i) {
      var opts = q.type === 'tf' ? [['Betul', t('true')], ['Salah', t('false')]] : (q.options || []).map(function (o) { return [o, o]; });
      return '<fieldset class="stack tight" style="border:0"><legend dir="auto"><b>' + (i + 1) + '. ' + h(q.q) + '</b> <span class="small muted">(' + h(q.marks) + ')</span></legend>' + embedBox(q.url) +
        (q.type === 'fill' ? '<input' + attr('pilihan.' + i) + ' value="' + h((f.pilihan || [])[i] || '') + '" aria-label="' + h(q.q) + '">'
          : opts.map(function (o) {
            return '<label class="check"><input type="radio" name="' + fname + '_' + i + '"' + attr('pilihan.' + i) + ' value="' + h(o[0]) + '"' + ((f.pilihan || [])[i] === o[0] ? ' checked' : '') + '><span dir="auto">' + h(o[1]) + '</span></label>';
          }).join('')) + '</fieldset>';
    }).join('');
  } else if (isPass(tk) && s.medan) {
    out += s.medan.map(function (m, i) {
      return step(m, i, '<textarea dir="auto"' + attr('medan.' + i) + ' maxlength="800" aria-label="' + h(m.q) + '">' + h((f.medan || [])[i] || '') + '</textarea>', passText(tk).step);
    }).join('');
  } else if (isPass(tk)) {
    out += '<label class="f">' + t('learned') + '<textarea' + attr('belajar') + ' maxlength="1500">' + h(f.belajar || '') + '</textarea></label>' +
      '<label class="f">' + t('confused') + '<textarea' + attr('keliru') + ' maxlength="1500">' + h(f.keliru || '') + '</textarea></label>';
  } else if (tk.jenis === 'rumusan') {
    out += '<label class="f">' + t('oneAsk') + '<input dir="auto"' + attr('ayat') + ' value="' + h(f.ayat || '') + '" maxlength="250"></label>';
  } else if (tk.jenis === 'refleksi') {
    out += '<p>' + t('mood') + '</p><div class="chips emoji">' + ['😟', '😕', '😐', '🙂', '🤩'].map(function (e, i) {
      return '<button type="button" class="chip" data-a="mood" data-t="' + h(tk.id) + '" data-v="' + (i + 1) + '" aria-pressed="' + (Number(f.skala) === i + 1) + '" aria-label="' + (i + 1) + '/5"' + dis + '>' + e + '</button>';
    }).join('') + '</div><label class="f">' + t('comment') + '<textarea' + attr('ulasan') + ' maxlength="1500">' + h(f.ulasan || '') + '</textarea></label>';
  } else {
    out += '<label class="f">' + t('tasmieTitle') + '<select' + attr('tajuk') + '>' + options(tasmieTitles(subjectOf(tk.topikId)).map(function (x) { return [x, x]; }), f.tajuk, t('choose')) + '</select></label>' +
      '<label class="f">' + t('section') + '<input' + attr('bahagian') + ' value="' + h(f.bahagian || '') + '" maxlength="200"></label>' +
      '<label class="f">' + t('audio') + '<input type="file" accept="audio/*" data-file="' + fname + '"' + dis + '></label>' +
      (f.fail ? '<p class="small tone">' + h(f.fail.nama) + '</p>' : '');
  }
  return out;
}
var TIKET = {
  plane: {
    bm: ['PENERBANGAN USULUDDIN', 'PAS MASUK · TIKET KELUAR', 'NAMA', 'PENERBANGAN', 'KELAS', 'PINTU / LANGKAH', 'G-07', 'S2S', 'KERATAN PENUMPANG', 'DESTINASI', 'AL-IMAN & AL-TASDIQ', 'STATUS', 'LULUS ✓', 'TANDATANGAN GURU', 'NO. TIKET', '', ''],
    en: ['USULUDDIN AIRLINES', 'BOARDING PASS · EXIT TICKET', 'NAME', 'FLIGHT', 'CLASS', 'GATE / STEP', 'G-07', 'S2S', 'PASSENGER STUB', 'DESTINATION', 'AL-IMAN & AL-TASDIQ', 'BOARDING', 'PASSED ✓', "TEACHER'S SIGNATURE", 'TICKET NO', '', ''],
    ar: ['خطوط أصول الدين الجوية', 'بطاقة الصعود · بطاقة الخروج', 'الاسم', 'الرحلة', 'الصف', 'البوابة', 'G-07', 'خطوة', 'قسيمة المسافر', 'الوجهة', 'الإيمان والتصديق', 'الحالة', 'ناجح ✓', 'توقيع المعلم', 'رقم التذكرة', '', '']
  },
  train: {
    bm: ['USULUDDIN EKSPRES', 'TIKET KERETA API · TIKET KELUAR', 'PENUMPANG', 'KERETA API', 'GERABAK', 'PELANTAR', '1', 'STESEN', 'KERATAN TIKET', 'DESTINASI', 'AMAL', 'STATUS', 'TIBA ✓', 'TANDATANGAN GURU', 'NO. TIKET', 'DARI', 'ILMU'],
    en: ['USULUDDIN EXPRESS', 'TRAIN TICKET · EXIT TICKET', 'PASSENGER', 'TRAIN', 'COACH', 'PLATFORM', '1', 'STATION', 'TICKET STUB', 'DESTINATION', 'ACTION', 'STATUS', 'ARRIVED ✓', "TEACHER'S SIGNATURE", 'TICKET NO', 'FROM', 'KNOWLEDGE'],
    ar: ['قطار أصول الدين السريع', 'تذكرة القطار · بطاقة الخروج', 'المسافر', 'القطار', 'العربة', 'الرصيف', '1', 'محطة', 'قسيمة التذكرة', 'الوجهة', 'العمل', 'الحالة', 'وصل ✓', 'توقيع المعلم', 'رقم التذكرة', 'من', 'العلم']
  }
};
var KUNCI_TIKET = ['syarikat', 'sub', 'lNama', 'lFlight', 'lKelas', 'lGate', 'gate', 'step', 'stub', 'lDest', 'dest', 'lBoard', 'board', 'ttd', 'lNo', 'lFrom', 'from'];
var KEPALA_SUSUNAN = ['syarikat', 'sub', 'tajuk', 'lNama', 'lFlight', 'flight', 'lKelas', 'kelas', 'lGate', 'gate', 'step', 'stub', 'lDest', 'dest', 'lBoard', 'board', 'ttd', 'lNo', 'no', 'lFrom', 'from'];
// Teks lalai versi lama yang mungkin tersimpan dalam tiket: dianggap kosong supaya ikut bahasa
var LAMA = { syarikat: 'AIR USULUDDIN LINES', sub: 'BOARDING PASS · EXIT TICKET', lFlight: 'FLIGHT', lKelas: 'CLASS', lGate: 'GATE / STEP', gate: 'G-07 (Refine)', stub: 'PASSENGER STUB', lDest: 'DESTINATION', lBoard: 'BOARDING', board: 'PASSED ✓', lNo: 'TICKET NO' };
function passBase(jenis) {
  var o = { tajuk: '', flight: '', kelas: '', no: '' }, list = TIKET[jenis === 'train' ? 'train' : 'plane'][lang];
  KUNCI_TIKET.forEach(function (k, i) { o[k] = list[i]; });
  return o;
}
function isPass(tk) { return tk.jenis === 'plane' || tk.jenis === 'train'; }
function passCard(tk, body, footer, extra, sentFor) { return (tk.jenis === 'train' ? trainTicket : boardingPass)(tk, body, footer, extra, sentFor); }
/** Rupa tiket keretapi: laluan DARI → DESTINASI, landasan stesen dan keratan berlubang. */
function trainTicket(tk, body, footer, extra, sentFor) {
  var tp = by(S.data.topik, tk.topikId), me = S.data.me, student = me.peranan === 'pelajar', p = passText(tk);
  var who = sentFor ? by(S.data.pelajar, sentFor.userId) : student ? me : null;
  var j = sentFor || (student && S.data.jawapan.filter(function (x) { return x.ticketId === tk.id; })[0]);
  var no = p.no || 'KT-' + studentId(tk.id).slice(4);
  var tren = p.flight || (tp ? 'UE-' + ('0' + number(tp)).slice(-2) : 'UE');
  var v = function (x) { return x === '-' ? '' : h(x); };
  var cell = function (k, val) { return val === '-' ? '' : '<div class="kt-cell"><small>' + v(k) + '</small><b dir="auto">' + h(val) + '</b></div>'; };
  var stop = function (k, val) { return '<span class="kt-stop"><small>' + v(k) + '</small><b dir="auto">' + v(val) + '</b></span>'; };
  return '<article class="kt"><header class="kt-head"><span class="kt-ico">' + ic('train', 30) + '</span><span><b dir="auto">' + v(p.syarikat) + '</b><small dir="auto">' + v(p.sub) + '</small></span>' + (extra || '') + '</header>' +
    '<div class="kt-route">' + stop(p.lFrom, p.from) + '<span class="kt-line" aria-hidden="true">' + ic('train', 22) + '</span>' + stop(p.lDest, p.dest) + '</div>' +
    '<div class="kt-main"><p class="bp-topic" dir="auto">' + v(p.tajuk || topicTitle(tp)) + '</p><div class="kt-info">' + cell(p.lNama, who ? who.nama : '________') + cell(p.lFlight, tren) +
    cell(p.lKelas, p.kelas || (who ? className(who.kelasId) : (tp ? classNames(tp.kelas) : '-'))) + cell(p.lGate, p.gate) + '</div>' +
    '<div class="kt-track stack">' + body + '</div>' + (footer || '') + '</div>' +
    '<aside class="kt-stub"><b dir="auto">' + v(p.stub) + '</b><div class="kt-info">' + cell(p.lFlight, tren) + cell(p.lBoard, j ? p.board : '—') + '</div>' +
    (p.ttd === '-' ? '' : '<div class="sign">' + (j && (j.jawapan || {}).semakan ? '<b>✓</b>' : '') + '<small>' + h(p.ttd) + '</small></div>') +
    '<div class="barcode" aria-hidden="true"></div>' + (no === '-' ? '' : '<small>' + v(p.lNo) + ': ' + h(no) + '</small>') + '</aside></article>';
}
function passText(tk) {
  var o = {}, x = (tk.soalan || {}).kepala || {}, base = passBase(tk.jenis);
  Object.keys(base).forEach(function (k) { var v = String(x[k] || '').trim(); o[k] = (v && v !== LAMA[k] ? v : '') || base[k]; });
  return o;
}
function step(m, i, isi, label) {
  return '<div class="step s' + (i % 4) + '"><div class="step-tag"><small>' + h(label === '-' ? '' : label + ' ' + (i + 1)) + '</small>' + h(m.tag) + '</div><div class="step-ans"><p dir="auto">' + h(m.q) + '</p>' + isi + '</div></div>';
}
/** Rupa boarding pass: badan tiket + keratan penumpang. */
function boardingPass(tk, body, footer, extra, sentFor) {
  var tp = by(S.data.topik, tk.topikId), me = S.data.me, student = me.peranan === 'pelajar', p = passText(tk);
  var who = sentFor ? by(S.data.pelajar, sentFor.userId) : student ? me : null;
  var j = sentFor || (student && S.data.jawapan.filter(function (x) { return x.ticketId === tk.id; })[0]);
  var no = p.no || 'TK-' + studentId(tk.id).slice(4);
  var flight = p.flight || (tp ? 'S2S-' + ('0' + number(tp)).slice(-2) : 'S2S');
  var v = function (x) { return x === '-' ? '' : h(x); };
  var cell = function (k, val) { return val === '-' ? '' : '<div class="neo"><small>' + v(k) + '</small><b dir="auto">' + h(val) + '</b></div>'; };
  return '<article class="bp"><div class="bp-main"><header class="bp-head"><span class="bp-ico">' + ic('plane', 30) + '</span><span><b dir="auto">' + v(p.syarikat) + '</b><small dir="auto">' + v(p.sub) + '</small></span>' + (extra || '') + '</header>' +
    '<p class="bp-topic" dir="auto">' + v(p.tajuk || topicTitle(tp)) + '</p><div class="bp-info">' + cell(p.lNama, who ? who.nama : '________') + cell(p.lFlight, flight) +
    cell(p.lKelas, p.kelas || (who ? className(who.kelasId) : (tp ? classNames(tp.kelas) : '-'))) + cell(p.lGate, p.gate) + '</div>' +
    '<div class="stack">' + body + '</div>' + (footer || '') + '</div>' +
    '<aside class="bp-stub"><b dir="auto">' + v(p.stub) + '</b>' + cell(p.lFlight, flight) + cell(p.lDest, p.dest) + cell(p.lBoard, j ? p.board : '—') +
    (p.ttd === '-' ? '' : '<div class="sign">' + (j && (j.jawapan || {}).semakan ? '<b>✓</b>' : '') + '<small>' + h(p.ttd) + '</small></div>') +
    '<div class="barcode" aria-hidden="true"></div>' + (no === '-' ? '' : '<small>' + v(p.lNo) + ': ' + h(no) + '</small>') + '</aside></article>';
}
function answeredView(tk, j, teacher) {
  if (j.pending) return '<p class="banner">' + (tk.jenis === 'kuiz' ? t('marking') : t('saving')) + '</p>';
  var a = j.jawapan || {}, out = '<div class="row">' + lbl('b-ok', t('submitted')) + (j.penuh ? '<b class="tone">' + t('score', { a: j.markah, b: j.penuh }) + '</b>' : '') + (a.semakan ? lbl('b-ok', t('checked')) : '') + '</div>' +
    (!teacher && a.semakan && a.semakan.ulasan ? '<p class="banner"><b>' + t('teacherNote') + ':</b> ' + h(a.semakan.ulasan) + '</p>' : '') +
    (a.skor ? '<p><b>' + t('scoreReq').replace(/\s*\(.*\)$/, '') + ':</b> ' + h(a.skor) + '</p>' : '') +
    (j.fileId ? '<div><button class="btn" data-a="file" data-j="jawapan" data-v="' + h(j.id) + '">' + ic('image', 16) + t('shotView') + '</button></div>' : '') +
    (teacher && j.id ? '<div><button class="btn sm bad" data-a="delAns" data-v="' + h(j.id) + '">' + t('ansDel') + '</button></div>' : '');
  if (tk.jenis === 'kuiz') {
    var key = teacher ? (tk.soalan.senarai || []).map(function (q) { return q.answer; }) : S.kunci[tk.id];
    var show = function (v, q) { return q.type === 'tf' ? t(v === 'Salah' ? 'false' : 'true') : v; };
    out += '<ul class="list">' + (tk.soalan.senarai || []).map(function (q, i) {
      var mine = (a.pilihan || [])[i] || '-';
      var ok = key && String(mine).trim().toLowerCase() === String(key[i]).trim().toLowerCase();
      return '<li><div><b dir="auto">' + (i + 1) + '. ' + h(q.q) + '</b><div class="small">' + t(teacher ? 'answerLbl' : 'yourAns') + ': ' + h(show(mine, q)) + '</div>' +
        (key && !ok ? '<div class="small tone">' + t('correctAns') + ': ' + h(show(key[i], q)) + '</div>' : '') + '</div>' + (key ? lbl(ok ? 'b-ok' : 'b-bad', ok ? '✓' : '✗') : '') + '</li>';
    }).join('') + '</ul>';
  } else if (isPass(tk) && a.medan) {
    out += (tk.soalan.medan || []).map(function (m, i) { return step(m, i, '<b dir="auto">' + h(a.medan[i]) + '</b>', passText(tk).step); }).join('');
  } else if (tk.jenis === 'rumusan') {
    out += '<p class="banner" dir="auto"><b>' + h(a.ayat) + '</b></p>';
  } else if (isPass(tk)) {
    out += '<p><b>' + t('learned') + ':</b> ' + h(a.belajar) + '</p><p><b>' + t('confused') + ':</b> ' + h(a.keliru || '-') + '</p>';
  } else if (tk.jenis === 'refleksi') {
    out += '<p style="font-size:30px">' + ['😟', '😕', '😐', '🙂', '🤩'][(a.skala || 1) - 1] + '</p><p>' + h(a.ulasan) + '</p>';
  } else {
    out += '<p><b>' + h(a.tajuk) + '</b> ' + h(a.bahagian) + '</p>';
  }
  return out;
}
function exitPanel(tp) {
  var student = role() === 'pelajar';
  var list = S.data.ticket.filter(function (x) { return x.topikId === tp.id; });
  if (!list.length) return emptyBox();
  if (student) list.forEach(loadClip);
  return '<div class="stack">' + list.map(function (tk) {
    var j = student && S.data.jawapan.filter(function (x) { return x.ticketId === tk.id; })[0];
    var body = j ? answeredView(tk, j) : ticketFields(tk, student ? answerForm(tk.id) : {}, student ? 'ans_' + tk.id : 'ro', !student);
    var btn = student && !j ? '<button class="btn pri full" data-a="answer" data-v="' + h(tk.id) + '">' + t('submit') + '</button>' : '';
    if (isPass(tk)) return passCard(tk, body, btn, student ? '' : statusBadge(tk.status));
    var head = t(tk.jenis === 'tasmie' ? 'tasmie' : tk.jenis);
    return '<article class="pass"><header><span>' + head + '</span>' + (student ? '' : statusBadge(tk.status)) + '</header><div class="body stack">' + body + '</div>' + (btn ? '<div class="stub">' + btn + '</div>' : '') + '</article>';
  }).join('') + '</div>';
}

/* ---------- logo, ucapan, tarikh dan masa ---------- */
function pendingWork() {
  var open = sorted().filter(function (x) { return topicState(x).open; });
  var video = sorted().filter(function (x) { return topicState(x).video; });
  var fix = sorted().filter(function (x) { return S.data.kerja.some(function (k) { return k.topikId === x.id && k.status === 'baiki'; }); });
  return { open: open, fix: fix, video: video, ada: open.length || fix.length || video.length };
}
function reminderList(w) {
  var btn = function (x, tab, label) { return '<button class="btn sm" data-a="todo" data-v="' + h(x.id) + '" data-t="' + tab + '">' + h(topicTitle(x)) + ' · ' + label + '</button>'; };
  return '<div class="row">' + w.open.map(function (x) { return btn(x, 'exit', t('remindTicket', { n: topicState(x).open })); }).join('') +
    w.fix.map(function (x) { return btn(x, 'kerja', t('remindFix')); }).join('') + w.video.map(function (x) { return btn(x, 'video', t('remindVideo')); }).join('') + '</div>';
}
/** Sekali sehari, apabila pelajar membuka web dan masih ada kerja. */
function maybeRemind() {
  if (!S.data || S.data.me.peranan !== 'pelajar' || !$('modal').hidden || store.get('wkd_ingat', '') === ymd()) return;
  var w = pendingWork(); if (!w.ada) return;
  store.set('wkd_ingat', ymd());
  modal('<h2>🔔 ' + t('remind') + '</h2>' + reminderList(w) + '<button class="btn" data-a="close">' + t('later') + '</button>');
}
var LOGO = '<div class="sekolah" role="img" aria-label="Sekolah Tinggi Arab Hassanal Bolkiah"><span class="logo-crest"></span><span class="logo-text"></span></div>';
function greetText() {
  var j = new Date().getHours();
  if (lang === 'ar') return 'السلام عليكم، ' + (j < 12 ? 'صباح الخير' : 'مساء الخير');
  if (lang === 'en') return 'Assalamualaikum, ' + (j < 12 ? 'good morning' : j < 18 ? 'good afternoon' : 'good evening');
  return 'Assalamualaikum, ' + (j < 12 ? 'selamat pagi' : j < 14 ? 'selamat tengah hari' : j < 19 ? 'selamat petang' : 'selamat malam');
}
var HARI_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
function clockText() {
  var d = new Date(), loc = lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : lang === 'en' ? 'en-GB' : 'ms-MY';
  var tarikh = lang === 'ar' ? HARI_AR[d.getDay()] + '، ' + d.toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' })
    : d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  var s = tarikh + ' · ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2);
  return lang === 'ar' ? arDigits(s) : s;
}

/* ---------- waktu sembahyang Brunei Darussalam (dikira dalam web, tanpa server) ---------- */
var DAERAH = { bm: ['Brunei-Muara', 4.9031, 114.9398], tb: ['Temburong', 4.7114, 115.0617], tt: ['Tutong', 4.8030, 114.6500], kb: ['Kuala Belait', 4.5842, 114.2306] };
var SOLAT_KEY = ['imsak', 'subuh', 'syuruk', 'doha', 'zohor', 'asar', 'maghrib', 'isyak'];
function solatHitung(y, m, d, lat, lon) {
  var R = Math.PI / 180, jd = Date.UTC(y, m - 1, d, 12) / 864e5 + 2440587.5, n = jd - 2451545.0,
    L = (280.46 + 0.9856474 * n) % 360, g = ((357.528 + 0.9856003 * n) % 360) * R,
    lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, eps = (23.439 - 0.0000004 * n) * R,
    dec = Math.asin(Math.sin(eps) * Math.sin(lam)), RA = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) / R / 15,
    eqt = ((((L / 15 - RA + 12) % 24) + 24) % 24) - 12, noon = 12 + 8 - lon / 15 - eqt;
  function ha(a) { var c = (Math.sin(a * R) - Math.sin(lat * R) * Math.sin(dec)) / (Math.cos(lat * R) * Math.cos(dec)); return Math.acos(Math.max(-1, Math.min(1, c))) / R / 15; }
  var asar = Math.atan(1 / (1 + Math.tan(Math.abs(lat * R - dec)))) / R;
  var subuh = noon - ha(-20), syuruk = noon - ha(-0.833) - 1 / 60;
  return [subuh - 10 / 60, subuh, syuruk, syuruk + 25 / 60, noon + 1 / 60, noon + ha(asar), noon + ha(-0.833), noon + ha(-18)].map(function (x) { return Math.round(x * 60); });
}
function solatFmt(m) { m = ((m % 1440) + 1440) % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
function solatShow(m) { var s = solatFmt(m); return lang === 'ar' ? arDigits(s) : s; }
function solatNow() {
  var b = new Date(Date.now() + 8 * 3600000), mm = b.getUTCHours() * 60 + b.getUTCMinutes(), dr = DAERAH[store.get('wkd_daerah', 'bm')] || DAERAH.bm;
  var hari = solatHitung(b.getUTCFullYear(), b.getUTCMonth() + 1, b.getUTCDate(), dr[1], dr[2]), esok = new Date(b.getTime() + 864e5);
  var s2 = solatHitung(esok.getUTCFullYear(), esok.getUTCMonth() + 1, esok.getUTCDate(), dr[1], dr[2]);
  var cur = -1; hari.forEach(function (x, i) { if (mm >= x) cur = i; });
  var nxt = hari.findIndex ? hari.findIndex(function (x) { return x > mm; }) : -1, nm = nxt < 0 ? s2[0] + 1440 : hari[nxt];
  return { hari: hari, mm: mm, cur: cur, nxt: nxt < 0 ? 0 : nxt, bil: nm - mm };
}
function solatGrid() {
  var s = solatNow(), mnt = s.bil, txt = mnt >= 60 ? Math.floor(mnt / 60) + (lang === 'ar' ? ' س ' : ' j ') + (mnt % 60) + (lang === 'ar' ? ' د' : ' min') : mnt + (lang === 'ar' ? ' د' : ' min');
  if (lang === 'en') txt = txt.replace(' j ', ' h ');
  if (lang === 'ar') txt = arDigits(txt);
  return '<div class="sl-row">' + SOLAT_KEY.map(function (k, i) {
    return '<div class="sl-c' + (i === s.cur ? ' now' : '') + (i === s.nxt ? ' next' : '') + '"><span>' + t('sl' + k.charAt(0).toUpperCase() + k.slice(1)) + '</span><b class="num">' + solatShow(s.hari[i]) + '</b></div>';
  }).join('') + '</div><p class="small sl-n">⏳ ' + t('slNext') + ': <b>' + t('sl' + SOLAT_KEY[s.nxt].charAt(0).toUpperCase() + SOLAT_KEY[s.nxt].slice(1)) + '</b> · ' + t('slIn', { n: txt }) + '</p>';
}
function solatBox() {
  var cur = store.get('wkd_daerah', 'bm');
  return '<div class="solat card solid stack tight"><div class="row between"><b>🕌 ' + t('slTitle') + '</b><select class="solat-d" aria-label="' + t('slTitle') + '">' + Object.keys(DAERAH).map(function (k) {
    return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + DAERAH[k][0] + '</option>'; }).join('') + '</select></div><div class="sl-g" data-solat>' + solatGrid() + '</div><p class="small muted">' + t('slNote') + '</p></div>';
}
document.addEventListener('change', function (e) {
  if (e.target && e.target.classList && e.target.classList.contains('solat-d')) {
    store.set('wkd_daerah', e.target.value);
    Array.prototype.forEach.call(document.querySelectorAll('.solat-d'), function (s) { s.value = e.target.value; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-solat]'), function (el) { el.innerHTML = solatGrid(); });
  }
});
setInterval(function () {
  Array.prototype.forEach.call(document.querySelectorAll('[data-solat]'), function (el) { var g = solatGrid(); if (el.__g !== g) { el.__g = g; el.innerHTML = g; } });
}, 5000);

/* ---------- pautan embed pada dashboard (Sway, Slides, dll.) ---------- */
function dashLinks() {
  var D = S.data, guru = role() === 'guru', L = (D.tetapan.pautanDash || []).filter(function (x) { return x && x.url; });
  if (!L.length && !guru) return '';
  var body;
  if (guru && S.p.dlEdit) {
    var f = S.forms.dl = S.forms.dl || { rows: [] };
    body = '<div class="card solid stack"><p class="small muted">' + t('dlHint') + '</p>' + f.rows.map(function (r, i) {
      return '<div class="dl-edit"><input data-f="dl" data-k="rows.' + i + '.tajuk" value="' + h(r.tajuk) + '" maxlength="60" dir="auto" placeholder="' + t('dlName') + '" aria-label="' + t('dlName') + ' ' + (i + 1) + '">' +
        '<input data-f="dl" data-k="rows.' + i + '.url" value="' + h(r.url) + '" dir="ltr" placeholder="' + t('dlUrl') + '" aria-label="' + t('dlUrl') + ' ' + (i + 1) + '">' +
        '<button type="button" class="btn sm danger" data-a="dlDel" data-v="' + i + '" aria-label="' + t('del') + '">🗑</button></div>';
    }).join('') + (f.rows.length < 20 ? '<button type="button" class="btn" data-a="dlAdd">➕ ' + t('dlAdd') + '</button>' : '') + '<div class="row"><button type="button" class="btn pri" data-a="dlSave">' + t('save') + '</button><button type="button" class="btn" data-a="dlEdit">' + t('cancel') + '</button></div></div>';
  } else if (!L.length) body = '<p class="muted">' + t('dlEmpty') + '</p>';
  else body = '<div class="dl-grid">' + L.map(function (x) {
    return '<div class="card solid stack tight dl-card"><div class="row between"><b dir="auto">' + h(x.tajuk || '') + '</b><a class="btn sm" target="_blank" rel="noopener" href="' + h(x.url) + '">' + t('openNew') + '</a></div>' + frameFor(x.url, 'frame dl-frame') + '</div>';
  }).join('') + '</div>';
  return '<section class="stack"><div class="row between"><h2>🔗 ' + t('dlTitle') + '</h2>' + (guru && !S.p.dlEdit ? '<button type="button" class="btn sm" data-a="dlEdit">✏️ ' + t('dlEdit') + '</button>' : '') + '</div>' + body + '</section>';
}
function hello() {
  return LOGO + '<div class="hello card solid"><b><span data-greet>' + greetText() + '</span>' + (lang === 'ar' ? '، ' : ', ') + '<span dir="auto">' + h(myName()) + '</span></b><span class="num" data-clock>' + clockText() + '</span></div>' + solatBox();
}
setInterval(function () {
  Array.prototype.forEach.call(document.querySelectorAll('[data-clock]'), function (el) { el.textContent = clockText(); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-greet]'), function (el) { el.textContent = greetText(); });
}, 1000);

/* ---------- kuiz daripada pautan luar ---------- */
/** Terima pautan biasa atau kod <iframe ...> yang ditampal. */
function cleanUrl(s) { var m = String(s || '').match(/src\s*=\s*["']([^"']+)/i); return (m ? m[1] : String(s || '')).trim(); }
function embedBox(u) {
  if (!u || !urlOk(u) || !/^https:/i.test(u)) return '';
  return '<div class="stack tight">' + frameFor(u, 'frame tall') + '<div class="row between"><span class="small muted">' + t('extHint') + '</span><a class="btn sm" target="_blank" rel="noopener" href="' + h(u) + '">' + t('openNew') + '</a></div></div>';
}

/* ---------- hasil kerja ---------- */
function workPanel(tp) {
  var f = S.forms['work_' + tp.id] || (S.forms['work_' + tp.id] = { url: '' });
  var mine = S.data.kerja.filter(function (k) { return k.topikId === tp.id; });
  return '<div class="stack"><div class="card solid stack"><h3>' + t('uploadTitle') + '</h3><div class="drop">' + ic('upload', 30) + '<p class="small muted">' + t('uploadHint') + '</p>' +
    '<input type="file" data-file="work_' + h(tp.id) + '" accept=".pdf,.doc,.docx,.ppt,.pptx,image/*,audio/*,video/*">' + (f.fail ? '<b class="tone small">' + h(f.fail.nama) + '</b>' : '') + '</div>' +
    '<label class="f">' + t('orLink') + '<input type="url" data-f="work_' + h(tp.id) + '" data-k="url" value="' + h(f.url) + '" placeholder="https://"></label>' +
    '<button class="btn pri" data-a="sendWork" data-v="' + h(tp.id) + '">' + t('send') + '</button></div>' +
    mine.map(function (k) {
      return '<div class="card solid stack tight"><div class="row between"><b style="overflow-wrap:anywhere">' + h(k.nama) + '</b>' + (k.pending ? lbl('b-pri', t('saving')) : workBadge(k.status)) + '</div>' +
        (k.ulasan ? '<p class="small"><b>' + t('teacherNote') + ':</b> ' + h(k.ulasan) + '</p>' : '') +
        (!k.fileId && k.url ? '<div class="pv-slot" data-pv="' + h(k.url) + '"></div>' : '') +
        '<div class="row">' + (k.fileId ? '<button class="btn sm" data-a="file" data-j="kerja" data-v="' + h(k.id) + '">' + t('previewFile') + '</button>'
          : urlOk(k.url) ? '<a class="btn sm" target="_blank" rel="noopener" href="' + h(k.url) + '">' + t('openNew') + '</a>' : '') + '</div></div>';
    }).join('') + '</div>';
}

function studentId(id) {
  var n = 0; for (var i = 0; i < id.length; i++) n = (n * 31 + id.charCodeAt(i)) >>> 0;
  return 'PLJ-' + ('000000' + n.toString(36).toUpperCase()).slice(-6);
}
/** Depan: identiti dan ID pelajar. Belakang: jumlah dan koleksi stamp. */
function idCard(u, stamps, flipped) {
  var initials = String(u.nama).split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join('').toUpperCase();
  return '<button type="button" class="flip' + (flipped ? ' flipped' : '') + '" data-a="flip" aria-pressed="' + !!flipped + '"><span class="flip-in">' +
    '<span class="face front"><span class="face-top"><b>' + h(school()) + '</b><small>' + t('studentCard') + '</small></span>' +
    '<span class="who"><span class="avatar">' + h(initials) + '</span><span><b class="nm">' + h(u.nama) + '</b><span>' + h(className(u.kelasId)) + '</span></span></span>' +
    '<span class="face-bottom"><span><small>' + t('studentId') + '</small><b class="sid" dir="ltr">' + studentId(u.id) + '</b></span><small>' + t('tapStamps') + ' ↻</small></span></span>' +
    '<span class="face back"><span class="total"><b class="num">' + stamps.length + '</b><span>' + t('stampCount') + '</span></span>' +
    '<span class="minis">' + (stamps.map(function (s) { var tp = by(S.data.topik, s.topikId); return '<span class="mini">' + ic(s.ikon, 24) + '<small>' + h(topicTitle(tp)) + '</small></span>'; }).join('') || '<span>' + t('empty') + '</span>') + '</span>' +
    '<small>' + t('tapBack') + ' ↻</small></span></span></button>';
}

VIEWS.passport = function (root) {
  var D = S.data;
  var cells = [];
  sorted().forEach(function (tp) {
    var got = D.stamp.filter(function (s) { return s.topikId === tp.id; });
    if (!got.length) cells.push('<div class="stamp lock">' + ic('lock', 34) + '<span>' + h(topicTitle(tp)) + '</span><span>' + t('locked') + '</span></div>');
    got.forEach(function (s) {
      cells.push('<div class="stamp">' + ic(s.ikon, 34) + '<span>' + h(topicTitle(tp)) + '</span><span>' + (s.jenis === 'guru' ? t('teacherStamp') : t(s.jenis)) + ' · ' + ymd(s.masa) + '</span></div>');
    });
  });
  layout(root, 'passport|' + lang, '<div data-r="a"></div>', {
    a: '<div class="stack"><div class="row between"><h1>' + t('passport') + ' <span class="gold num">' + D.stamp.length + '</span></h1><button class="btn" data-a="pdf" data-v="stamp">' + ic('download', 16) + t('dlPdf') + '</button></div>' +
      idCard(D.me, D.stamp, S.ui.flipped) +
      '<div class="card solid">' + (cells.length ? '<div class="stamps">' + cells.join('') + '</div>' : '<p class="empty">' + t('empty') + '</p>') + '</div></div>'
  });
};

VIEWS.records = function (root) {
  var D = S.data;
  var rows = D.jawapan.slice().sort(function (a, b) { return a.masa < b.masa ? 1 : -1; }).map(function (j) {
    var tk = by(D.ticket, j.ticketId);
    return [h(ymd(j.masa)), h(topicTitle(by(D.topik, j.topikId))), tk ? t(tk.jenis === 'tasmie' ? 'tasmie' : tk.jenis) : '-', j.penuh ? '<b class="num">' + j.markah + ' / ' + j.penuh + '</b>' : lbl('b-ok', t('submitted'))];
  });
  var tas = D.tasmie.slice().sort(function (a, b) { return a.tarikh < b.tarikh ? 1 : -1; }).map(function (x) {
    return [h(x.tarikh.slice(0, 10)), h(x.tajuk) + '<div class="small muted">' + h(x.bahagian) + '</div>', levelBadge(x.tahap), h(x.catatan)];
  });
  layout(root, 'records|' + lang, '<div data-r="a"></div>', {
    a: '<div class="stack"><div class="row between"><h1>' + t('records') + '</h1><button class="btn" data-a="pdf" data-v="pelajar">' + ic('download', 16) + t('dlPdf') + '</button></div>' +
      '<div class="card solid stack"><h2>' + t('quizRecords') + '</h2>' + table([t('date'), t('topic'), t('type'), t('mark')], rows) + '</div>' +
      '<div class="card solid stack"><h2>' + t('tasmieHistory') + '</h2>' + table([t('date'), t('tasmieTitle'), t('level'), t('note')], tas) + '</div></div>'
  });
};

VIEWS.ranks = function (root) {
  var D = S.data, list = D.kedudukan;
  var podium = list.length >= 3 ? '<div class="podium">' + [1, 0, 2].map(function (i) {
    var x = list[i];
    return '<div class="card solid"><div style="font-size:30px">' + ['🥇', '🥈', '🥉'][i] + '</div><b>' + h(x.nama) + '</b><div class="small num tone">' + x.mata + ' · ' + x.stamp + ' ' + t('stamps') + '</div></div>';
  }).join('') + '</div>' : '';
  layout(root, 'ranks|' + lang, '<div data-r="a"></div>', {
    a: '<div class="stack"><div><p class="small tone">' + h(className(D.me.kelasId)) + '</p><h1>' + t('myClass') + '</h1></div>' + podium + '<div class="card solid">' +
      table(['#', t('name'), t('points'), t('stamps')], list.map(function (x, i) {
        var me = x.id === D.me.id;
        return ['<span class="num">' + (i + 1) + '</span>', me ? '<b class="tone">' + h(x.nama) + ' ★</b>' : h(x.nama), '<span class="num">' + x.mata + '</span>', '<span class="num gold">' + x.stamp + '</span>'];
      })) + '</div>' + sorted().filter(function (tp) { return tasksOf(tp, D.me.id).length; }).sort(function (a, b) { return (hwOf(b.id) ? 1 : 0) - (hwOf(a.id) ? 1 : 0); }).map(function (tp) {
        return '<div class="card solid stack tight"><h3>🏁 ' + h(topicTitle(tp)) + (hwOf(tp.id) ? ' 📌' : '') + '</h3><p class="small muted">' + t('lbTitle') + '</p>' + lbRows(tp) + '</div>';
      }).join('') + '</div>'
  });
};

/* =====================================================================
   9. SKRIN GURU
   ===================================================================== */
function activeStudents(kelasId) { return S.data.pelajar.filter(function (u) { return u.aktif && (!kelasId || u.kelasId === kelasId); }); }
function eligible(tp, kelasId) { return activeStudents(kelasId).filter(function (u) { return !tp || !tp.kelas.length || tp.kelas.indexOf(u.kelasId) >= 0; }); }
function banner() { return role() === 'pelawat' ? '<div class="banner">' + ic('lock') + '<span>' + t('viewOnly') + '</span></div>' : ''; }

VIEWS.dash = function (root) {
  var D = S.data, today = by(D.topik, D.tetapan.topikHariIni);
  var f = S.forms.dash || (S.forms.dash = { kelas: '' });
  var students = eligible(today, f.kelas);
  var sentIds = {};
  D.jawapan.forEach(function (j) { if (today && j.topikId === today.id) sentIds[j.userId] = 1; });
  var missing = today ? students.filter(function (u) { return !sentIds[u.id]; }) : [];
  var groups = sorted().filter(function (x) { return x.status === 'terbit'; }).slice(-4).map(function (x) {
    var people = {};
    D.jawapan.forEach(function (j) { if (j.topikId === x.id) people[j.userId] = 1; });
    return { label: topicTitle(x), a: Object.keys(people).length, b: D.stamp.filter(function (s) { return s.topikId === x.id; }).length };
  });
  var todayStamps = D.stamp.filter(function (s) { return ymd(s.masa) === ymd(); }).length;
  layout(root, 'dash|' + lang, '<div data-r="a"></div>', {
    a: '<div class="stack" style="gap:20px">' + banner() + hello() + '<div class="row between"><div><h1>' + t('todayDash') + '</h1><p class="muted">' + t('todayTopic') + ': <b>' + h(today ? topicTitle(today) : '-') + '</b></p></div>' +
      (role() !== 'guru' ? '' : '<div class="row">' + (today ? '<button class="btn gold ajar-btn" data-a="ajar" data-v="' + h(today.id) + '">▶ ' + t('teach') + '</button>' : '') + '' + (S.data.tetapan.butangPilih === 'tidak' ? '' : '<button class="btn" data-a="pkBuka">🎯 ' + t('pickName') + '</button>') + '<button class="btn" data-a="go" data-v="tasmie">' + ic('mic') + t('recordTasmie') + '</button><button class="btn pri" data-a="newTopic">' + ic('plus') + t('addTopic') + '</button></div>') + '</div>' +
      '<div class="stats">' +
      stat(t('activeStudents'), (D.aktifHariIni || []).length, t('ofStudents', { n: activeStudents('').length })) +
      stat(t('ticketsSent'), (students.length - missing.length) + ' / ' + students.length, today ? topicTitle(today) : '', 'tone') +
      stat(t('stampsGiven'), D.stamp.length, t('todayN', { n: todayStamps }), 'gold') +
      stat(t('pendingReview'), D.kerja.filter(function (k) { return k.status === 'menunggu'; }).length, '') + '</div>' +
      dkDashProgram() + lawatanCard() +
      '<div class="split rev"><div class="stack"><section class="card solid stack"><div class="row between"><h2>' + t('trend') + '</h2><span class="small"><span class="tone">■</span> ' + t('submissions') + ' <span class="gold">■</span> ' + t('stamps') + '</span></div>' + chart(groups, true) + '</section>' +
      '<section class="card solid stack"><div class="row between"><h2>' + t('notYet') + '</h2>' + lbl('b-warn', String(missing.length)) + '</div>' +
      '<select data-f="dash" data-k="kelas" aria-label="' + t('cls') + '">' + classOpts(f.kelas) + '</select>' +
      (!today ? '<p class="empty">' + t('noToday') + '</p>' : missing.length ? '<ul class="list" style="max-height:320px;overflow:auto">' + missing.map(function (u) {
        return '<li><div>' + h(u.nama) + '<div class="small muted">' + h(className(u.kelasId)) + '</div></div>' + lbl('b-warn', t('todo')) + '</li>';
      }).join('') + '</ul>' : '<p class="empty">' + t('allSent') + '</p>') + '</section></div>' + tasmieDash(f) + '</div></div>'
  });
};

/* ---------- senarai topik ---------- */
VIEWS.topics = function (root) {
  var D = S.data, guru = role() === 'guru';
  var f = S.forms.topics || (S.forms.topics = { q: '', kelas: '' });
  var list = sorted().filter(function (x) {
    var q = f.q.toLowerCase();
    return (!q || (x.tajuk.bm + ' ' + x.tajuk.en + ' ' + x.tajuk.ar).toLowerCase().indexOf(q) >= 0) && (!f.kelas || !x.kelas.length || x.kelas.indexOf(f.kelas) >= 0);
  });
  var semua = list;
  list = bySubject(list);
  var rows = list.map(function (x) {
    var id = h(x.id), isToday = D.tetapan.topikHariIni === x.id;
    var title = '<b>' + h(topicTitle(x)) + '</b>' + (subjectOf(x.id) ? ' <span class="badge b-off">📚 ' + h(subjL(subjectOf(x.id))) + '</span>' : '') + (isToday ? ' ' + lbl('b-pri', t('isToday')) : '');
    var view = '<button class="btn sm" data-a="topic" data-v="' + id + '">' + t('view') + '</button>';
    if (!guru) return [String(number(x)), title, h(classNames(x.kelas)), statusBadge(x.status), view];
    var order = '<div class="row" style="flex-wrap:nowrap;gap:4px"><button class="btn sm" data-a="move" data-v="' + id + '" data-d="-1" aria-label="' + t('order') + ' ↑">' + ic('up', 14) + '</button><button class="btn sm" data-a="move" data-v="' + id + '" data-d="1" aria-label="' + t('order') + ' ↓">' + ic('down', 14) + '</button></div>';
    var act = '<div class="row"><button class="btn sm pri" data-a="editTopic" data-v="' + id + '">' + t('edit') + '</button>' + view +
      '<button class="btn sm" data-a="pub" data-v="' + id + '">' + (x.status === 'terbit' ? t('hide') : t('publish')) + '</button>' +
      (isToday ? '' : '<button class="btn sm" data-a="today" data-v="' + id + '">' + t('setToday') + '</button>') +
      '<button class="btn sm bad" data-a="delTopic" data-v="' + id + '" aria-label="' + t('del') + '">' + ic('trash', 14) + '</button></div>';
    return [order, title, h(classNames(x.kelas)), statusBadge(x.status), act];
  });
  layout(root, 'topics|' + lang + role(), banner() + '<div class="row between"><h1>' + t('topics') + '</h1>' + (guru ? '<div class="row"><button class="btn" data-a="subjekUrus">📚 ' + t('addSubject') + '</button><button class="btn pri" data-a="newTopic">' + ic('plus') + t('addTopic') + '</button></div>' : '') + '</div>' +
    '<div class="two"><input type="search" data-f="topics" data-k="q" placeholder="' + t('search') + '" aria-label="' + t('search') + '" value="' + h(f.q) + '"><select data-f="topics" data-k="kelas" aria-label="' + t('cls') + '">' + classOpts(f.kelas) + '</select></div><div data-r="subj"></div><div data-r="list" class="card solid"></div>', {
    subj: subjectTabs(semua) || (guru ? '<p class="small muted">📚 ' + t('subjectHint') + '</p>' : ''),
    list: table([t('order'), t('title'), t('cls'), t('status'), t('actions')], rows)
  });
};

/* ---------- borang topik ---------- */
function topicDraft(id) {
  var x = id && by(S.data.topik, id);
  if (!x) return { id: '', clientId: uid(), subjek: S.subjek && S.subjek !== '-' ? S.subjek : '', bm: '', en: '', ar: '', obj: '', kelas: [], stampIkon: 'star', hariIni: false, bahan: [] };
  return {
    id: x.id, clientId: x.id, subjek: subjectOf(x.id), bm: x.tajuk.bm, en: x.tajuk.en, ar: x.tajuk.ar, obj: x.objektif.join('\n'), kelas: x.kelas.slice(), stampIkon: x.stampIkon,
    hariIni: S.data.tetapan.topikHariIni === x.id,
    ix: (((S.data.interaksi || {})[x.id]) || []).map(function (q) { return { mode: q.mode, q: q.q, o: (q.o || []).concat(['', '', '', '']).slice(0, 4) }; }),
    bahan: S.data.bahan.filter(function (b) { return b.topikId === x.id; }).map(function (b) { return { id: b.id, jenis: b.jenis, tajuk: b.tajuk, url: b.url, fileId: b.fileId, sv: svDraft(b.id) }; })
  };
}
VIEWS.edit = function (root) {
  var f = S.forms.topic;
  if (!f) { S.view = 'topics'; return render(); }
  var kind = { nota: 'materials', slaid: 'slides', video: 'video', game: 'game' };
  var items = f.bahan.map(function (b, i) {
    var src = b.fileId ? '<p class="small tone">' + t('fileSaved') + '</p>'
      : b.isFile ? '<input type="file" data-bfile="' + i + '" accept=".pdf,.doc,.docx,.ppt,.pptx,image/*,audio/*,video/*">' + (b.fail ? '<p class="small tone">' + h(b.fail.nama) + '</p>' : '')
      : '<div class="row" style="flex-wrap:nowrap"><input style="flex:1;min-width:0" type="url" data-f="topic" data-k="bahan.' + i + '.url" value="' + h(b.url) + '" placeholder="https://" aria-label="' + t('link') + '">' +
        (b.jenis === 'game' ? '' : '<button type="button" class="btn sm" data-a="drivePick" data-v="' + b.jenis + '" data-i="' + i + '">' + t('driveBtn') + '</button>') + '</div>' +
        (b.jenis === 'video' && ytId(b.url) ? '<p class="small tone">' + t('ytPrivHint') + '</p>' : '');
    return '<div class="card solid stack tight"><div class="row between">' + lbl('b-pri', t(kind[b.jenis])) + '<button class="btn sm bad" data-a="delItem" data-v="' + i + '" aria-label="' + t('del') + '">' + ic('trash', 14) + '</button></div>' +
      '<input data-f="topic" data-k="bahan.' + i + '.tajuk" value="' + h(b.tajuk) + '" placeholder="' + t('itemTitle') + '" aria-label="' + t('itemTitle') + '">' + src + (b.jenis === 'video' && ytId(b.url) ? '<div class="row"><button type="button" class="btn sm" data-a="ytSemak" data-v="' + i + '">🔎 ' + t('ytCheck') + '</button>' + ytChkText(b.url) + '</div>' : '') + svEditor(b, i) + '</div>';
  }).join('');
  var ixItems = ixEditor(f);
  var shell = '<div><button class="btn sm" data-a="go" data-v="topics">' + ic('back', 16) + t('back') + '</button><h1 style="margin-top:10px">' + (f.id ? t('editTopic') : t('newTopic')) + '</h1></div><div data-r="form" class="stack"></div>';
  layout(root, 'edit|' + f.clientId + '|' + lang, shell, {
    form: '<div class="card solid stack"><label class="f">📚 ' + t('subject') + '<input data-f="topic" data-k="subjek" value="' + h(f.subjek) + '" maxlength="40" dir="auto" autocomplete="off" placeholder="' + t('newSubject') + '"><span class="small muted">' + t('subjectHint') + '</span></label>' +
      '<div class="chips subj-chips">' + subjectChoices().map(function (n) {
        return '<span class="chip-x"><button type="button" class="chip" data-a="pilihSubjek" data-v="' + h(n) + '" aria-pressed="' + (f.subjek === n) + '">' + h(subjL(n)) + '</button>' +
          '<button type="button" class="chip-del" data-a="subjekBuang" data-v="' + h(n) + '" aria-label="' + t('del') + ' ' + h(subjL(n)) + '" title="' + t('del') + '">✕</button></span>';
      }).join('') + '</div><label class="f">' + t('titleBM') + '<input data-f="topic" data-k="bm" value="' + h(f.bm) + '" maxlength="150"></label>' +
      '<div class="two"><label class="f">' + t('titleEN') + '<input data-f="topic" data-k="en" value="' + h(f.en) + '" maxlength="150"></label><label class="f">' + t('titleAR') + '<input dir="rtl" data-f="topic" data-k="ar" value="' + h(f.ar) + '" maxlength="150"></label></div>' +
      '<div class="row"><button type="button" class="btn sm" data-a="terjemah">🌐 ' + t('trBtn') + '</button><span class="small muted tr-status" aria-live="polite">' + t('trHint') + '</span></div>' +
      '<label class="f">' + t('objLines') + '<textarea dir="auto" data-f="topic" data-k="obj">' + h(f.obj) + '</textarea></label>' +
      '<p class="small">' + t('classNone') + '</p><div class="chips">' + S.data.kelas.map(function (k) {
        return '<button type="button" class="chip" data-a="topicClass" data-v="' + h(k.id) + '" aria-pressed="' + (f.kelas.indexOf(k.id) >= 0) + '">' + h(k.nama) + '</button>';
      }).join('') + '</div><p class="small">' + t('stampDesign') + '</p><div class="chips">' + STAMPS.map(function (s) {
        return '<button type="button" class="chip gold" data-a="stampIcon" data-v="' + s + '" aria-label="' + s + '" aria-pressed="' + (f.stampIkon === s) + '">' + ic(s, 24) + '</button>';
      }).join('') + '</div><label class="check"><input type="checkbox" data-f="topic" data-k="hariIni"' + (f.hariIni ? ' checked' : '') + '>' + t('setToday') + '</label></div>' +
      '<h2>' + t('content') + '</h2><div class="banner row between"><span>' + t('matHint') + '</span><a class="btn sm" target="_blank" rel="noopener" href="https://drive.google.com/drive/my-drive">' + t('openMyDrive') + '</a></div>' + items +
      ixItems + '<div class="row">' + [['nota', 1, 'addFile'], ['nota', 0, 'addLink'], ['slaid', 0, 'addSlides'], ['video', 0, 'addVideo'], ['game', 0, 'addGame']].map(function (x) {
        return '<button class="btn sm" data-a="addItem" data-v="' + x[0] + '" data-file-kind="' + x[1] + '">' + t(x[2]) + '</button>';
      }).join('') + '<button class="btn sm pri" data-a="drivePick" data-v="semua" data-i="-1">' + t('drivePick') + '</button></div><div class="row"><button class="btn" data-a="go" data-v="topics">' + t('cancel') + '</button><button class="btn" data-a="saveTopic" data-v="draf">' + t('saveDraft') + '</button><button class="btn pri" data-a="saveTopic" data-v="terbit">' + t('publish') + '</button></div>'
  });
};

/* ---------- pembina exit ticket ---------- */
var TEMPLAT_PASS = "PENGERTIAN | Makna Sam'iyyat\nTARIQ THUBUT | 3 sumber penetapan: ______, As-Sunnah Sahihah & Ijma'\nCONTOH & PEGANGAN ULAMA | a) Dua contoh Sam'iyyat  b) Wajib diimani: Ya / Tidak?\nREFLEKSI | Pengajaran yang saya perolehi hari ini";
function parseMedan(s) {
  return lines(s).slice(0, 8).map(function (l) {
    var n = l.match(/\|\s*(\d{1,2})\s*$/), isi = n ? l.slice(0, n.index).trim() : l, i = isi.indexOf('|');
    var m = i < 0 ? { tag: 'S2S', q: isi } : { tag: isi.slice(0, i).trim(), q: isi.slice(i + 1).trim() };
    if (n) m.obj = Number(n[1]);
    return m;
  }).filter(function (m) { return m.q; });
}
function blankQ() { return { type: 'mcq', url: '', q: '', options: ['', '', ''], correct: 0, answer: '', marks: 1 }; }
function ticketDraft(topikId, id) {
  var x = id && by(S.data.ticket, id);
  if (!x) return { id: '', clientId: uid(), topikId: topikId, jenis: 'kuiz', arahan: '', pautan: '', kepala: {}, medan: TEMPLAT_PASS, q: [blankQ()], copyTo: '' };
  return {
    id: x.id, clientId: x.id, topikId: x.topikId, jenis: x.jenis, arahan: x.soalan.arahan || '', copyTo: '', pautan: x.soalan.pautan || '', kepala: JSON.parse(JSON.stringify(x.soalan.kepala || {})),
    medan: (x.soalan.medan || []).map(function (m) { return m.tag + ' | ' + m.q + (m.obj ? ' | ' + m.obj : ''); }).join('\n'), bunyiId: x.soalan.bunyiId || '',
    q: (x.soalan.senarai && x.soalan.senarai.length ? x.soalan.senarai : [blankQ()]).map(function (q) {
      var opts = q.type === 'mcq' ? q.options.slice() : ['', '', ''];
      return { type: q.type, obj: q.obj || '', url: q.url || '', q: q.q, options: opts, correct: Math.max(0, opts.indexOf(q.answer)), answer: q.answer, marks: q.marks };
    })
  };
}
function ticketFromDraft(f) {
  var soalan = { arahan: f.arahan.trim() };
  if (isPass(f)) { var medan = parseMedan(f.medan); if (medan.length) soalan.medan = medan; soalan.kepala = JSON.parse(JSON.stringify(f.kepala)); }
  if (f.jenis === 'kuiz') {
    soalan.pautan = cleanUrl(f.pautan);
    // Pautan luar sahaja: kotak soalan yang dibiarkan kosong tidak dikira
    soalan.senarai = f.q.filter(function (q) { return !soalan.pautan || q.q.trim(); }).map(function (q) {
      var opts = q.type === 'mcq' ? q.options.map(function (o) { return o.trim(); }) : [];
      return {
        type: q.type, obj: Number(q.obj) || 0, url: cleanUrl(q.url), q: q.q.trim(), options: opts.filter(Boolean), marks: Number(q.marks) || 1,
        answer: q.type === 'mcq' ? (opts[q.correct] || '') : q.type === 'tf' ? (q.answer === 'Salah' ? 'Salah' : 'Betul') : q.answer.trim()
      };
    });
  }
  return soalan;
}
function previewHtml(f) {
  var tk = { id: 'pv', jenis: f.jenis, soalan: ticketFromDraft(f) };
  var label = '<p class="small muted" style="margin-bottom:8px">' + t('preview') + '</p>';
  tk.topikId = f.topikId;
  if (isPass(f)) return label + passCard(tk, ticketFields(tk, {}, 'ro', true));
  return label + '<article class="pass"><header><span>' + t(f.jenis === 'tasmie' ? 'tasmie' : f.jenis) + '</span></header><div class="body stack">' + ticketFields(tk, {}, 'ro', true) + '</div></article>';
}
VIEWS.builder = function (root) {
  var list = sorted();
  if (!list.length) return layout(root, 'b0|' + lang, '<div data-r="a"></div>', { a: emptyBox(t('noTopics')) });
  var f = S.forms.ticket;
  if (!f || !by(list, f.topikId)) f = S.forms.ticket = ticketDraft((by(list, S.data.tetapan.topikHariIni) || list[0]).id);
  var mine = S.data.ticket.filter(function (x) { return x.topikId === f.topikId; });
  var exists = f.id && by(S.data.ticket, f.id);
  var questions = f.jenis !== 'kuiz' ? '' : f.q.map(function (q, i) {
    var k = 'q.' + i + '.';
    var body = q.type === 'mcq' ? '<p class="small muted">' + t('markCorrect') + '</p>' + q.options.map(function (o, j) {
      return '<div class="row" style="flex-wrap:nowrap"><input type="radio" name="cor' + i + '" data-f="ticket" data-k="' + k + 'correct" value="' + j + '"' + (q.correct === j ? ' checked' : '') + ' aria-label="' + t('correctAns') + ' ' + (j + 1) + '"><input data-f="ticket" data-k="' + k + 'options.' + j + '" value="' + h(o) + '" placeholder="' + t('optionN', { n: j + 1 }) + '" aria-label="' + t('optionN', { n: j + 1 }) + '"></div>';
    }).join('') + (q.options.length < 6 ? '<div><button class="btn sm" data-a="addOpt" data-v="' + i + '">+ ' + t('optionN', { n: q.options.length + 1 }) + '</button></div>' : '')
      : q.type === 'tf' ? '<label class="f">' + t('correctAns') + '<select data-f="ticket" data-k="' + k + 'answer">' + options([['Betul', t('true')], ['Salah', t('false')]], q.answer || 'Betul') + '</select></label>'
      : '<label class="f">' + t('correctAns') + '<input data-f="ticket" data-k="' + k + 'answer" value="' + h(q.answer) + '"></label>';
    return '<div class="card solid stack tight"><div class="row between"><b>' + t('question', { n: i + 1 }) + '</b><div class="row"><button class="btn sm" data-a="moveQ" data-v="' + i + '" data-d="-1" aria-label="↑">' + ic('up', 14) + '</button><button class="btn sm" data-a="moveQ" data-v="' + i + '" data-d="1" aria-label="↓">' + ic('down', 14) + '</button><button class="btn sm bad" data-a="delQ" data-v="' + i + '" aria-label="' + t('del') + '">' + ic('trash', 14) + '</button></div></div>' +
      '<div class="two"><select data-f="ticket" data-k="' + k + 'type" aria-label="' + t('type') + '">' + options([['mcq', t('mcq')], ['tf', t('tf')], ['fill', t('fill')]], q.type) + '</select><label class="row" style="flex-wrap:nowrap">' + t('marks') + '<input type="number" min="1" max="100" data-f="ticket" data-k="' + k + 'marks" value="' + h(q.marks) + '"></label></div>' +
      '<label class="f">' + t('objLabel') + '<select data-f="ticket" data-k="' + k + 'obj">' + options((by(S.data.topik, f.topikId) || { objektif: [] }).objektif.map(function (o, n) { return [n + 1, (n + 1) + '. ' + o.slice(0, 70)]; }), q.obj, t('auto')) + '</select></label>' +
      '<textarea dir="auto" data-f="ticket" data-k="' + k + 'q" placeholder="' + t('questionText') + '" aria-label="' + t('questionText') + '">' + h(q.q) + '</textarea><label class="f">' + t('qLink') + '<input data-f="ticket" data-k="' + k + 'url" value="' + h(q.url) + '" placeholder="https://"></label>' + body + '</div>';
  }).join('') + '<div><button class="btn" data-a="addQ">' + t('addQ') + '</button></div>';

  var subs = exists ? S.data.jawapan.filter(function (j) { return j.ticketId === f.id; }) : [];
  var extra = !exists ? '' : '<div class="card solid stack"><h3>' + t('reuse') + '</h3><div class="row" style="flex-wrap:nowrap"><select data-f="ticket" data-k="copyTo">' + options(list.filter(function (x) { return x.id !== f.topikId; }).map(function (x) { return [x.id, topicTitle(x)]; }), f.copyTo, t('choose')) + '</select><button class="btn" data-a="copyTicket">' + t('copy') + '</button></div></div>' +
    (subs.length ? '<div class="card solid stack"><div class="row between"><h3>' + t('submissions') + ' (' + subs.length + ')</h3><button class="btn sm bad" data-a="reopen" data-v="">' + t('reopenAll') + '</button></div><p class="small muted">' + t('reopenHint') + '</p><ul class="list" style="max-height:260px;overflow:auto">' + subs.map(function (j) {
      return '<li><span>' + h(studentName(j.userId)) + (j.penuh ? ' <b class="num tone">' + j.markah + '/' + j.penuh + '</b>' : '') + '</span><button class="btn sm" data-a="reopen" data-v="' + h(j.userId) + '">' + t('reopen') + '</button></li>';
    }).join('') + '</ul></div>' : '');

  layout(root, 'builder|' + lang, '<h1>' + t('tickets') + '</h1><div class="split rev"><div data-r="form" class="stack"></div><div data-r="pv"></div></div>', {
    form: '<div class="card solid stack"><label class="f">' + t('linkedTopic') + '<select data-f="ticket" data-k="topikId">' + topicOpts(f.topikId) + '</select></label>' +
      '<div class="chips"><button class="chip" data-a="openTicket" data-v="" aria-pressed="' + !exists + '">' + t('newTicket') + '</button>' + mine.map(function (x, i) {
        return '<button class="chip" data-a="openTicket" data-v="' + h(x.id) + '" aria-pressed="' + (x.id === f.id) + '">' + (i + 1) + '. ' + t(x.jenis === 'tasmie' ? 'tasmie' : x.jenis) + (x.status === 'draf' ? ' (' + t('draft') + ')' : '') + '</button>';
      }).join('') + '</div><p class="small">' + t('ticketType') + '</p><div class="two">' + [['plane', '✈'], ['train', '🚆'], ['kuiz', '📝'], ['rumusan', '📌'], ['refleksi', '🙂'], ['tasmie', '🎙']].map(function (x) {
        return '<button class="chip" data-a="kind" data-v="' + x[0] + '" aria-pressed="' + (f.jenis === x[0]) + '">' + x[1] + ' ' + t(x[0]) + '</button>';
      }).join('') + '</div><label class="f">' + t('instruction') + '<input data-f="ticket" data-k="arahan" value="' + h(f.arahan) + '" maxlength="500"></label>' +
      (isPass(f) ? '<label class="f">' + t('fields') + '<textarea dir="auto" data-f="ticket" data-k="medan" style="min-height:150px">' + h(f.medan) + '</textarea></label><p class="small"><b>' + t('passText') + '</b></p><div class="two">' +
        KEPALA_SUSUNAN.filter(function (k) { return f.jenis === 'train' || (k !== 'lFrom' && k !== 'from'); }).map(function (k) { return '<input dir="auto" data-f="ticket" data-k="kepala.' + k + '" value="' + h(f.kepala[k] || '') + '" maxlength="120" aria-label="' + k + '" placeholder="' + h(passBase(f.jenis)[k] || (k === 'tajuk' ? t('topic') : k === 'kelas' ? t('cls') : k === 'flight' ? 'S2S-01' : 'TK-…')) + '">'; }).join('') + '</div>' : '') +
      '<label class="f">' + t('soundOwn') + '<input type="file" accept="audio/*" data-file="bunyi"></label>' +
        (f.bunyi ? '<p class="small tone">' + h(f.bunyi.nama) + '</p>' : f.bunyiId && !f.tanpaBunyiSendiri ? '<p class="small tone">' + t('soundSaved') + ' <button type="button" class="btn sm" data-a="builtin">' + t('useBuiltin') + '</button></p>' : '') +
        '<div><button type="button" class="btn sm" data-a="hear">▶ ' + t('hearIt') + '</button></div>' +
      (f.jenis === 'kuiz' ? '<label class="f">' + t('quizLink') + '<input data-f="ticket" data-k="pautan" value="' + h(f.pautan) + '" placeholder="https://"></label>' : '') + '</div>' + questions +
      '<div class="row">' + (exists ? '<button class="btn bad" data-a="delTicket">' + t('del') + '</button>' : '') + '<button class="btn" data-a="saveTicket" data-v="draf">' + t('saveDraft') + '</button><button class="btn pri" data-a="saveTicket" data-v="terbit">' + t('publish') + '</button></div>' + extra,
    pv: previewHtml(f)
  });
};

/* ---------- tasmie ---------- */
function tasmieTitles(subj) {
  var tt = S.data.tetapan || {}, out = [];
  function add(a) { (a || []).forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); }
  if (subj) add((tt.tasmieSubjek || {})[subj]);
  add(tt.tajukTasmie);
  return out;
}
function allTasmieTitles() {
  var tt = S.data.tetapan || {}, out = [];
  (tt.tajukTasmie || []).forEach(function (x) { out.push(x); });
  Object.keys(tt.tasmieSubjek || {}).forEach(function (k) { tt.tasmieSubjek[k].forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); });
  return out;
}
function tsKey(n) { return 'ts_' + encodeURIComponent(n).replace(/\./g, '%2E'); }
function peerTeacher(D, f) {
  var rows = (D.tasmieRakan || []).filter(function (x) { return !f.kelas || x.kelasId === f.kelas; }).sort(function (a, b) { return a.masa < b.masa ? 1 : -1; }).map(function (x) {
    var a = by(D.pelajar, x.penasmiId), b = by(D.pelajar, x.pelajarId);
    return [h(String(x.masa).slice(0, 10)), h(a ? a.nama : '-'), h(b ? b.nama : '-') + '<div class="small muted">' + h(className(x.kelasId)) + '</div>', h(x.tajuk), h(x.komen), '<button class="btn sm bad" data-a="delPeer" data-v="' + h(x.id) + '">' + t('del') + '</button>'];
  });
  return '<div class="card solid stack"><h2>🎙 ' + t('peerHead') + '</h2>' + (D.tetapan.tasmieRakan === 'ya' ? '' : '<p class="small muted">' + t('peerOff') + '</p>') +
    (rows.length ? table([t('date'), t('peerBy'), t('peerTo'), t('tasmieTitle'), t('note'), ''], rows) : '<p class="empty">' + t('empty') + '</p>') + '</div>';
}
function peerPupil() {
  var D = S.data;
  var badge = (D.ditasmi || []).length ? '<section class="banner stack tight"><b>🎙 ' + t('peerBadge') + '</b><span class="small">' + (D.ditasmi || []).map(function (x) { return h(x.tajuk); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' · ') + '</span></section>' : '';
  if (D.tetapan.tasmieRakan !== 'ya' || !(D.rakan || []).length) return badge;
  var f = S.forms.pt || (S.forms.pt = { pelajarId: '', tajuk: '', komen: '' });
  var mine = (D.tasmieKu || []).slice().sort(function (a, b) { return a.masa < b.masa ? 1 : -1; }).slice(0, 5).map(function (x) {
    var r = by(D.rakan, x.pelajarId); return '<li>' + h(r ? r.nama : '') + ' · ' + h(x.tajuk) + '</li>';
  }).join('');
  return badge + '<section class="card solid stack"><h3>🎙 ' + t('peerTitle') + '</h3><p class="small muted">' + t('peerHint') + '</p>' +
    '<select data-f="pt" data-k="pelajarId" aria-label="' + t('peerPick') + '">' + options((D.rakan || []).slice().sort(function (a, b) { return a.nama.localeCompare(b.nama); }).map(function (r) { return [r.id, r.nama]; }), f.pelajarId, t('peerPick')) + '</select>' +
    '<div class="small tone"><span class="muted">' + t('peerClass') + ':</span> <b>' + h(className(D.me.kelasId)) + '</b></div>' +
    '<input list="ptList" data-f="pt" data-k="tajuk" value="' + h(f.tajuk) + '" maxlength="120" placeholder="' + t('tasmieTitle') + '" aria-label="' + t('tasmieTitle') + '"><datalist id="ptList">' + allTasmieTitles().map(function (x) { return '<option value="' + h(x) + '">'; }).join('') + '</datalist>' +
    '<textarea data-f="pt" data-k="komen" maxlength="300" placeholder="' + t('peerComment') + '" aria-label="' + t('peerComment') + '">' + h(f.komen) + '</textarea>' +
    '<div><button class="btn pri" data-a="ptKirim">' + t('peerSend') + '</button></div>' + (mine ? '<p class="small muted">' + t('peerMine') + '</p><ul class="small">' + mine + '</ul>' : '') + '</section>';
}
function tnorm(s) { return String(s || '').trim().toLowerCase(); }
/** Kemajuan tasmik seorang pelajar: tajuk dikumpul ikut Umum + subjek; selesai = rekod guru 'lancar'. */
function tasmieProg(uid_) {
  var D = S.data, tt = D.tetapan || {}, seen = {}, groups = [], recs = (D.tasmie || []).filter(function (x) { return x.userId === uid_; }), doing = {};
  recs.forEach(function (x) { doing[tnorm(x.tajuk)] = 1; });
  (D.jawapan || []).forEach(function (jw) { if (jw.userId === uid_ && jw.jawapan && jw.jawapan.tajuk) { var tk = by(D.ticket || [], jw.ticketId); if (tk && tk.jenis === 'tasmie') doing[tnorm(jw.jawapan.tajuk)] = 1; } });
  var peer = role() === 'pelajar' ? (D.ditasmi || []) : (D.tasmieRakan || []).filter(function (x) { return x.pelajarId === uid_; });
  peer.forEach(function (x) { doing[tnorm(x.tajuk)] = 1; });
  function grp(nama, list) {
    var items = [];
    (list || []).forEach(function (tj) {
      var k = tnorm(tj); if (seen[k]) return; seen[k] = 1;
      var lancar = recs.some(function (x) { return tnorm(x.tajuk) === k && x.tahap === 'lancar'; });
      items.push({ tajuk: tj, st: lancar ? 'done' : doing[k] ? 'doing' : 'todo' });
    });
    if (items.length) groups.push({ nama: nama, items: items });
  }
  grp(t('tasmieAllSubj'), tt.tajukTasmie);
  Object.keys(tt.tasmieSubjek || {}).sort().forEach(function (n) { grp(subjL(n), tt.tasmieSubjek[n]); });
  var total = 0, done = 0;
  groups.forEach(function (g) { g.items.forEach(function (i) { total++; if (i.st === 'done') done++; }); });
  return { groups: groups, total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
}
function tasmieList(pr) {
  return pr.groups.map(function (g) {
    return '<div class="stack tight"><h3 dir="auto">' + h(g.nama) + '</h3><ul class="list">' + g.items.map(function (i) {
      return '<li><span dir="auto">' + h(i.tajuk) + '</span>' + lbl(i.st === 'done' ? 'b-ok' : i.st === 'doing' ? 'b-warn' : 'b-off', t(i.st === 'done' ? 'tsDone' : i.st === 'doing' ? 'tsDoing' : 'tsTodo')) + '</li>';
    }).join('') + '</ul></div>';
  }).join('');
}
VIEWS.pautan = function (root) {
  layout(root, 'pautan|' + lang, '<div data-r="a"></div>', {
    a: '<div class="stack" style="gap:20px">' + (dashLinks() || '<h2>🔗 ' + t('dlTitle') + '</h2><p class="muted">' + t('dlEmpty') + '</p>') + '</div>'
  });
};
VIEWS.tasmieku = function (root) {
  var pr = tasmieProg(S.data.me.id);
  layout(root, 'tasmieku|' + lang, '<div data-r="a"></div>', {
    a: '<div class="stack"><h1>🎙 ' + t('tsMy') + '</h1>' + peerPupil() + (pr.total ? '<div class="card solid stack"><b class="num">' + t('tsOf', { a: pr.done, b: pr.total }) + '</b>' + progress(pr.pct) + '<p class="small muted">' + t('tsHint') + '</p></div><div class="card solid stack">' + tasmieList(pr) + '</div>' : emptyBox(t('tsNone'))) + '</div>'
  });
};
function tasmieDash(f) {
  var D = S.data, st = activeStudents(f.kelas), rows = st.map(function (u) { return { u: u, p: tasmieProg(u.id) }; });
  var total = rows.length && rows[0].p.total;
  if (!total) return '';
  rows.sort(function (a, b) { return b.p.pct - a.p.pct || a.u.nama.localeCompare(b.u.nama); });
  var full = rows.filter(function (r) { return r.p.done === r.p.total; }).length;
  return '<section class="card solid stack"><div class="row between"><h2>🎙 ' + t('tsDashHead') + '</h2>' + lbl('b-ok', t('tsFull', { a: full, b: rows.length })) + '</div>' +
    '<ul class="list" style="max-height:340px;overflow:auto">' + rows.map(function (r) {
      return '<li style="display:block"><div class="row between"><span>' + h(r.u.nama) + ' <span class="small muted">' + h(className(r.u.kelasId)) + '</span></span><span class="small num">' + r.p.done + '/' + r.p.total + '</span></div>' + progress(r.p.pct) + '</li>';
    }).join('') + '</ul></section>';
}
function tsUpload(el) {
  var f = el.files && el.files[0], key = el.dataset.tsup; if (!f) return;
  var r = new FileReader();
  r.onload = function () {
    var add = String(r.result || '').split(/\r?\n/).map(function (x) { x = x.split(/[,;\t]/)[0]; return x.replace(/^["'\s]+|["'\s]+$/g, ''); }).filter(Boolean).slice(0, 200);
    var fs = S.forms.set; if (!fs) return;
    var cur = fs[key] !== undefined ? fs[key] : key === 'tajuk' ? '' : ((S.data.tetapan.tasmieSubjek || {})[decodeURIComponent(key.slice(3))] || []).join('\n');
    var have = lines(cur).map(tnorm), keep = add.filter(function (x) { return have.indexOf(tnorm(x)) < 0; });
    fs[key] = lines(cur).concat(keep).join('\n'); el.value = ''; toast(t('tsUpDone', { n: keep.length })); render();
  };
  r.readAsText(f);
}
function tasmieForm() { return S.forms.tasmie || (S.forms.tasmie = { sel: [], q: '', kelas: '', userId: '', subjek: '', tajuk: '', bahagian: '', tahap: '', catatan: '', tarikh: ymd() }); }
VIEWS.tasmie = function (root) {
  var D = S.data, f = tasmieForm();
  var list = activeStudents(f.kelas).filter(function (u) { return !f.q || u.nama.toLowerCase().indexOf(f.q.toLowerCase()) >= 0; })
    .sort(function (a, b) { return a.nama.localeCompare(b.nama); });
  var u = by(D.pelajar, f.userId), sel = (f.sel = (f.sel || []).filter(function (id) { return by(D.pelajar, id); }));
  var right = emptyBox(t('chooseStudent')), audio = '', hist = '';
  if (u || sel.length) {
    var rec = u && !sel.length ? D.jawapan.filter(function (j) { return j.userId === u.id && j.fileId; }) : [];
    audio = rec.length ? '<div class="card solid stack"><h3>' + t('recordings') + '</h3>' + rec.map(function (j) {
      return '<div class="stack tight"><div class="row between"><span>' + h((j.jawapan.tajuk || '') + ' ' + (j.jawapan.bahagian || '')) + ' <span class="small muted">' + ymd(j.masa) + '</span></span><button class="btn sm" data-a="audio" data-v="' + h(j.id) + '">' + t('play') + '</button></div><div id="au_' + h(j.id) + '"></div></div>';
    }).join('') + '</div>' : '';
    var titles = f.subjek ? tasmieTitles(f.subjek) : allTasmieTitles();
    right = '<div class="card solid stack">' + (sel.length ? '<h2>✔ ' + t('selN', { n: sel.length }) + '</h2>' : '<h2>' + h(u.nama) + ' <span class="small muted">' + h(className(u.kelasId)) + '</span></h2>') +
      '<label class="f">📚 ' + t('subject') + '<select data-f="tasmie" data-k="subjek">' + options(subjectNames(D.topik).map(function (x) { return [x, x]; }), f.subjek, t('tasmieAllSubj')) + '</select></label>' +
      '<label class="f">' + t('tasmieTitle') + '<input list="tajukList" data-f="tasmie" data-k="tajuk" value="' + h(f.tajuk) + '" maxlength="120"><datalist id="tajukList">' + titles.map(function (x) { return '<option value="' + h(x) + '">'; }).join('') + '</datalist></label>' +
      '<label class="f">' + t('section') + '<input data-f="tasmie" data-k="bahagian" value="' + h(f.bahagian) + '" maxlength="200"></label>' +
      '<div class="chips">' + [['lancar', 'b-ok'], ['kurang', 'b-warn'], ['tidak', 'b-bad']].map(function (x) {
        return '<button class="chip" data-a="level" data-v="' + x[0] + '" aria-pressed="' + (f.tahap === x[0]) + '">' + t(x[0]) + '</button>';
      }).join('') + '</div><label class="f">' + t('note') + '<textarea data-f="tasmie" data-k="catatan">' + h(f.catatan) + '</textarea></label>' +
      '<label class="f">' + t('date') + '<input type="date" data-f="tasmie" data-k="tarikh" value="' + h(f.tarikh) + '"></label>' +
      '<button class="btn pri" data-a="saveTasmie">' + t('save') + '</button></div>';
    var rows = !u || sel.length ? [] : D.tasmie.filter(function (x) { return x.userId === u.id; }).sort(function (a, b) { return a.tarikh < b.tarikh ? 1 : -1; }).map(function (x) {
      return [h(x.tarikh.slice(0, 10)), h(x.tajuk) + '<div class="small muted">' + h(x.bahagian) + '</div>', levelBadge(x.tahap), h(x.catatan)];
    });
    var pr = u && !sel.length ? tasmieProg(u.id) : { total: 0 };
    hist = !u || sel.length ? '' : (pr.total ? '<div class="card solid stack"><b class="num">' + t('tsOf', { a: pr.done, b: pr.total }) + '</b>' + progress(pr.pct) + tasmieList(pr) + '</div>' : '') + '<div class="card solid stack"><h3>' + t('tasmieHistory') + '</h3>' + table([t('date'), t('tasmieTitle'), t('level'), t('note')], rows) + '</div>';
  }
  layout(root, 'tasmie|' + lang, '<h1>' + t('tasmie') + '</h1><div class="split"><div class="card solid stack"><input type="search" data-f="tasmie" data-k="q" placeholder="' + t('search') + '" aria-label="' + t('search') + '" value="' + h(f.q) + '"><select data-f="tasmie" data-k="kelas" aria-label="' + t('cls') + '">' + classOpts(f.kelas) + '</select><div data-r="selbar"></div><div data-r="list" style="max-height:52vh;overflow:auto"></div></div>' +
    '<div class="stack"><div data-r="audio"></div><div data-r="form"></div><div data-r="hist"></div></div></div><div data-r="peer"></div>', {
    peer: peerTeacher(D, f),
    selbar: '<div class="row"><button class="btn sm" data-a="selAll">' + t('selAll') + '</button><button class="btn sm" data-a="selNone">' + t('selNone') + '</button>' + (sel.length ? '<span class="small muted">' + t('selN', { n: sel.length }).split(' –')[0] + '</span>' : '') + '</div>',
    list: list.map(function (p) {
      return '<div class="row" style="gap:6px;align-items:stretch"><label class="check" style="padding:0 6px"><input type="checkbox" data-a="tick" data-v="' + h(p.id) + '"' + (sel.indexOf(p.id) >= 0 ? ' checked' : '') + ' aria-label="' + h(p.nama) + '"></label><button class="pick grow" data-a="student" data-v="' + h(p.id) + '" aria-pressed="' + (p.id === f.userId) + '"><span>' + h(p.nama) + '</span><span class="small muted">' + h(className(p.kelasId)) + '</span></button></div>';
    }).join('') || '<p class="empty">' + t('empty') + '</p>',
    audio: audio, form: right, hist: hist
  });
};

/* ---------- semakan hasil kerja ---------- */
VIEWS.review = function (root) {
  var D = S.data;
  var f = S.forms.review || (S.forms.review = { filter: 'menunggu', kelas: '', id: '', ulasan: '' });
  var list = D.kerja.filter(function (k) {
    var u = by(D.pelajar, k.userId);
    return (f.filter === 'all' || k.status === f.filter) && (!f.kelas || (u && u.kelasId === f.kelas));
  }).sort(function (a, b) { return a.masa < b.masa ? 1 : -1; });
  var k = by(D.kerja, f.id);
  var detail = emptyBox(t('chooseItem'));
  if (k) {
    var u = by(D.pelajar, k.userId), tp = by(D.topik, k.topikId);
    var has = D.stamp.some(function (s) { return s.userId === k.userId && s.topikId === k.topikId && s.jenis === 'guru'; });
    detail = '<div class="card solid stack"><div class="row between"><h2>' + h(u ? u.nama : '-') + '</h2>' + workBadge(k.status) + '</div><p class="small muted">' + h(topicTitle(tp)) + ' · ' + ymd(k.masa) + '</p>' +
      '<p style="overflow-wrap:anywhere"><b>' + h(k.nama) + '</b></p>' + (!k.fileId && k.url ? '<div class="pv-slot" data-pv="' + h(k.url) + '"></div>' : '') + '<div class="row">' + (k.fileId ? '<button class="btn" data-a="file" data-j="kerja" data-v="' + h(k.id) + '">' + t('previewFile') + '</button>'
        : urlOk(k.url) ? '<a class="btn" target="_blank" rel="noopener" href="' + h(k.url) + '">' + t('openNew') + '</a>' : '') + '</div>' +
      (role() !== 'guru' ? '' : '<label class="f">' + t('teacherNote') + '<textarea data-f="review" data-k="ulasan" maxlength="1000">' + h(f.ulasan) + '</textarea></label>' +
      '<div class="row"><button class="btn ok" data-a="mark" data-v="diterima">' + t('accept') + '</button><button class="btn gold" data-a="mark" data-v="baiki">' + t('fix') + '</button>' +
      '<button class="btn" data-a="award"' + (has || !tp ? ' disabled' : '') + '>' + ic('award') + t('award') + (has ? ' ✓' : '') + '</button></div>') + '</div>';
  }
  var mode = f.tab || (f.tab = 'kerja');
  var tabs = '<div class="chips">' + [['kerja', t('myWork')], ['jawapan', t('answersTab')], ['lampu', '🚦 ' + t('lampu')]].map(function (x) {
    return '<button class="chip" data-a="revTab" data-v="' + x[0] + '" aria-pressed="' + (mode === x[0]) + '">' + x[1] + '</button>';
  }).join('') + '</div>';
  if (role() === 'guru') tabs += '<div><button class="btn" data-a="eksport">' + ic('download', 16) + t('exportBtn') + '</button></div>';
  tabs = '<div class="row between">' + tabs + '</div>';
  if (mode === 'jawapan') return reviewAnswers(root, f, tabs);
  if (mode === 'lampu') return reviewLampu(root, f, tabs);
  layout(root, 'review|' + lang, banner() + '<h1>' + t('review') + '</h1>' + tabs + '<div class="split"><div class="card solid stack"><div data-r="filters"></div><div data-r="list" style="max-height:56vh;overflow:auto"></div></div><div data-r="detail"></div></div>', {
    filters: '<div class="stack tight"><div class="chips">' + [['menunggu', t('waiting')], ['diterima', t('accepted')], ['baiki', t('fix')], ['all', t('all')]].map(function (x) {
      return '<button class="chip" data-a="filter" data-v="' + x[0] + '" aria-pressed="' + (f.filter === x[0]) + '">' + x[1] + '</button>';
    }).join('') + '</div><select data-f="review" data-k="kelas" aria-label="' + t('cls') + '">' + classOpts(f.kelas) + '</select></div>',
    list: list.map(function (x) {
      return '<button class="pick" data-a="item" data-v="' + h(x.id) + '" aria-pressed="' + (x.id === f.id) + '"><span>' + h(studentName(x.userId)) + '<br><span class="small muted">' + h(topicTitle(by(D.topik, x.topikId))) + '</span></span>' + workBadge(x.status) + '</button>';
    }).join('') || '<p class="empty">' + t('empty') + '</p>',
    detail: detail
  });
};

/* ---------- semak jawapan kuiz, exit ticket, refleksi, tasmie ---------- */
function reviewAnswers(root, f, tabs) {
  var D = S.data, state = f.state || (f.state = 'belum');
  var done = function (j) { return !!(j.jawapan || {}).semakan; };
  var list = D.jawapan.filter(function (j) {
    var u = by(D.pelajar, j.userId);
    return (state === 'all' || (state === 'sudah') === done(j)) && (!f.kelas || (u && u.kelasId === f.kelas)) && (!f.topik || j.topikId === f.topik);
  }).sort(function (a, b) { return a.masa < b.masa ? 1 : -1; });
  var j = by(D.jawapan, f.jid), tk = j && by(D.ticket, j.ticketId), detail = emptyBox(t('chooseItem'));
  if (j && tk) {
    var full = !j.pending && Object.keys(j.jawapan || {}).some(function (k) { return k !== 'semakan'; });
    if (!full && !j.pending) loadAnswer(j.id);
    var view = !full ? '<p class="muted">' + t('loading') + '</p>' : answeredView(tk, j, true);
    var tpj = by(D.topik, j.topikId), objBox = '';
    if (full && tpj && tpj.objektif.length) {
      if (!f.obj) f.obj = tpj.objektif.map(function (o, i) { return (j.jawapan.objektif || []).indexOf(i + 1) >= 0; });
      objBox = '<fieldset class="stack tight" style="border:0"><legend><b>' + t('objCheck') + '</b></legend>' + tpj.objektif.map(function (o, i) {
        return '<label class="check"><input type="checkbox" data-f="review" data-k="obj.' + i + '"' + (f.obj[i] ? ' checked' : '') + '><span dir="auto">' + (i + 1) + '. ' + h(o) + '</span></label>';
      }).join('') + '</fieldset>';
    }
    var audio = j.fileId ? '<div id="au_' + h(j.id) + '"><button class="btn" data-a="audio" data-v="' + h(j.id) + '">' + t('audio') + ' ▶</button></div>' : '';
    detail = '<div class="stack"><div class="card solid stack"><h2>' + h(studentName(j.userId)) + '</h2><p class="small muted">' + h(topicTitle(by(D.topik, j.topikId))) + ' · ' + t(tk.jenis) + ' · ' + ymd(j.masa) + '</p></div>' +
      (isPass(tk) && full ? passCard(tk, view, audio, '', j) : '<div class="card solid stack">' + view + audio + '</div>') +
      (role() !== 'guru' ? '' : '<div class="card solid stack"><div class="two"><label class="f">' + t('mark') + '<input type="number" min="0" data-f="review" data-k="markah" value="' + h(f.markah) + '"></label>' +
        '<label class="f">' + t('fullMarks') + '<input type="number" min="0" data-f="review" data-k="penuh" value="' + h(f.penuh) + '"></label></div>' +
        '<label class="f">' + t('teacherNote') + '<textarea data-f="review" data-k="nota" maxlength="1000">' + h(f.nota) + '</textarea></label>' + objBox +
        '<div><button class="btn pri" data-a="checkAnswer">' + t('markCheck') + '</button></div></div>') + '</div>';
  }
  layout(root, 'reviewA|' + lang, banner() + '<h1>' + t('review') + '</h1><div data-r="tabs"></div><div class="split"><div class="card solid stack"><div data-r="filters"></div><div data-r="list" style="max-height:56vh;overflow:auto"></div></div><div data-r="detail"></div></div>', {
    tabs: tabs,
    filters: '<div class="stack tight"><div class="chips">' + [['belum', t('unchecked')], ['sudah', t('checked')], ['all', t('all')]].map(function (x) {
      return '<button class="chip" data-a="ansState" data-v="' + x[0] + '" aria-pressed="' + (state === x[0]) + '">' + x[1] + '</button>';
    }).join('') + '</div><select data-f="review" data-k="kelas" aria-label="' + t('cls') + '">' + classOpts(f.kelas) + '</select>' +
      '<select data-f="review" data-k="topik" aria-label="' + t('topic') + '">' + options(sorted().map(function (x) { return [x.id, topicTitle(x)]; }), f.topik || '', t('topic') + ': ' + t('all')) + '</select></div>',
    list: list.map(function (x) {
      var tk2 = by(D.ticket, x.ticketId);
      return '<button class="pick" data-a="ansItem" data-v="' + h(x.id) + '" aria-pressed="' + (x.id === f.jid) + '"><span>' + h(studentName(x.userId)) + '<br><span class="small muted">' + h(topicTitle(by(D.topik, x.topikId))) + ' · ' + (tk2 ? t(tk2.jenis) : '-') + '</span></span>' +
        lbl(done(x) ? 'b-ok' : 'b-pri', x.penuh ? x.markah + '/' + x.penuh : done(x) ? '✓' : '•') + '</button>';
    }).join('') || '<p class="empty">' + t('empty') + '</p>',
    detail: detail
  });
}
function loadAnswer(id) {
  if (S.loadingAns === id) return;
  S.loadingAns = id;
  call('bacaJawapan', { id: id }).then(function (r) {
    var x = by(S.data.jawapan, id);
    if (r.ok && x) { x.jawapan = r.data.jawapan.jawapan; if (!Object.keys(x.jawapan).length) x.jawapan = { kosong: true }; render(); }
  }).catch(function () { S.loadingAns = ''; toast(t('netErr'), true); });
}

/* ---------- laporan ---------- */
VIEWS.reports = function (root) {
  var D = S.data;
  var f = S.forms.report || (S.forms.report = { tab: 'mark', kelas: '', topik: '', tarikh: ymd(), semua: false, q: '' });
  var day = f.semua ? '' : f.tarikh;
  var match = function (x) { return (!f.topik || x.topikId === f.topik) && (!day || ymd(x.masa) === day); };
  var students = activeStudents(f.kelas).filter(function (u) { return !f.q || u.nama.toLowerCase().indexOf(f.q.toLowerCase()) >= 0; })
    .sort(function (a, b) { return a.nama.localeCompare(b.nama); });
  var jaw = D.jawapan.filter(match);
  var classes = D.kelas.filter(function (k) { return !f.kelas || k.id === f.kelas; });
  var head, rows, groups;
  var of = function (list, u) { return list.filter(function (x) { return x.userId === u.id; }); };

  if (f.tab === 'mark') {
    head = [t('name'), t('cls'), t('mark'), t('tickets')];
    rows = students.map(function (u) {
      var j = of(jaw, u), p = sum(j, function (x) { return x.penuh; });
      return [h(u.nama), h(className(u.kelasId)), p ? '<b class="num">' + sum(j, function (x) { return x.markah; }) + ' / ' + p + '</b>' : '-', '<span class="num">' + j.length + '</span>'];
    });
    groups = classes.map(function (k) {
      var j = jaw.filter(function (x) { var u = by(D.pelajar, x.userId); return u && u.kelasId === k.id && x.penuh; });
      var p = sum(j, function (x) { return x.penuh; });
      return { label: k.nama + ' (%)', a: p ? Math.round(sum(j, function (x) { return x.markah; }) / p * 100) : 0 };
    });
  } else if (f.tab === 'subs') {
    head = [t('name'), t('cls'), t('status')];
    var tp = by(D.topik, f.topik);
    var el = students.filter(function (u) { return !tp || !tp.kelas.length || tp.kelas.indexOf(u.kelasId) >= 0; });
    el.sort(function (a, b) { return (of(jaw, a).length ? 1 : 0) - (of(jaw, b).length ? 1 : 0); });
    rows = el.map(function (u) { return [h(u.nama), h(className(u.kelasId)), of(jaw, u).length ? lbl('b-ok', t('submitted')) : lbl('b-warn', t('notYet'))]; });
    groups = [{ label: t('submitted'), a: el.filter(function (u) { return of(jaw, u).length; }).length }, { label: t('notYet'), a: el.filter(function (u) { return !of(jaw, u).length; }).length }];
  } else if (f.tab === 'tasmie') {
    var ids = {}; students.forEach(function (u) { ids[u.id] = u; });
    var tas = D.tasmie.filter(function (x) { return ids[x.userId] && (!day || x.tarikh.slice(0, 10) === day); }).sort(function (a, b) { return a.tarikh < b.tarikh ? 1 : -1; });
    head = [t('date'), t('name'), t('tasmieTitle'), t('level'), t('note')];
    rows = tas.map(function (x) { return [h(x.tarikh.slice(0, 10)), h(ids[x.userId].nama), h(x.tajuk + ' ' + x.bahagian), levelBadge(x.tahap), h(x.catatan)]; });
    groups = ['lancar', 'kurang', 'tidak'].map(function (l) { return { label: t(l), a: tas.filter(function (x) { return x.tahap === l; }).length }; });
  } else {
    var st = D.stamp.filter(match);
    head = [t('name'), t('cls'), t('stamps'), t('card')];
    rows = students.map(function (u) { return { u: u, n: of(st, u).length }; }).sort(function (a, b) { return b.n - a.n; })
      .map(function (x) { return [h(x.u.nama), h(className(x.u.kelasId)), '<b class="num gold">' + x.n + '</b>', '<button class="btn sm" data-a="card" data-v="' + h(x.u.id) + '">' + t('card') + '</button>']; });
    groups = classes.map(function (k) { return { label: k.nama, a: st.filter(function (s) { var u = by(D.pelajar, s.userId); return u && u.kelasId === k.id; }).length }; });
  }
  var guru = role() === 'guru';
  layout(root, 'reports|' + lang + role(), banner() + '<div class="row between"><h1>' + t('reports') + '</h1>' + (guru ? '<div class="row"><button class="btn" data-a="pdf" data-v="kelas">' + ic('download', 16) + t('dlPdf') + '</button><button class="btn pri" data-a="email">' + t('emailRep') + '</button></div>' : '') + '</div><div data-r="filters"></div><div data-r="chart" class="card solid"></div><input type="search" data-f="report" data-k="q" placeholder="' + t('search') + '" aria-label="' + t('search') + '" value="' + h(f.q) + '"><div data-r="table" class="card solid"></div>', {
    filters: '<div class="stack tight"><div class="tabs">' + [['mark', 'marksTab'], ['subs', 'subsTab'], ['tasmie', 'tasmieTab'], ['stamp', 'stamps']].map(function (x) {
      return '<button class="chip" data-a="rtab" data-v="' + x[0] + '" aria-pressed="' + (f.tab === x[0]) + '">' + t(x[1]) + '</button>';
    }).join('') + '</div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))"><select data-f="report" data-k="kelas" aria-label="' + t('cls') + '">' + classOpts(f.kelas) + '</select><select data-f="report" data-k="topik" aria-label="' + t('topic') + '">' + topicOpts(f.topik, t('allTop')) + '</select>' +
      '<input type="date" data-f="report" data-k="tarikh" aria-label="' + t('date') + '" value="' + h(f.tarikh) + '"' + (f.semua ? ' disabled' : '') + '><label class="check"><input type="checkbox" data-f="report" data-k="semua"' + (f.semua ? ' checked' : '') + '>' + t('allDates') + '</label></div></div>',
    chart: chart(groups),
    table: table(head, rows)
  });
};

/* ---------- tetapan ---------- */
VIEWS.settings = function (root) {
  var D = S.data, tt = D.tetapan;
  var f = S.forms.set;
  if (!f) f = S.forms.set = {
    namaSekolah: tt.namaSekolah, namaGuru: (D.me.peranan === 'guru' && D.me.nama) || '', bahasa: tt.bahasa, emelLaporan: tt.emelLaporan || '', harian: tt.ringkasanHarian === 'ya',
    web: tt.langkahWeb !== 'tidak', pilih: tt.butangPilih !== 'tidak', tajuk: (tt.tajukTasmie || []).join('\n'), pelawat: (tt.pelawat || []).join('\n'), tr: tt.tasmieRakan === 'ya', kelasBaru: '', q: ''
  };
  var students = D.pelajar.filter(function (u) { return !f.q || (u.nama + ' ' + u.email).toLowerCase().indexOf(f.q.toLowerCase()) >= 0; })
    .sort(function (a, b) { return a.nama.localeCompare(b.nama); });
  layout(root, 'settings|' + lang, '<h1>' + t('settings') + '</h1><div data-r="main" class="stack"></div><div data-r="classes"></div><div class="card solid stack"><h2>' + t('accounts') + '</h2><input type="search" data-f="set" data-k="q" placeholder="' + t('search') + '" aria-label="' + t('search') + '" value="' + h(f.q) + '"><div data-r="students"></div></div>', {
    main: '<div class="card solid stack"><label class="f">' + t('school') + '<input data-f="set" data-k="namaSekolah" value="' + h(f.namaSekolah) + '" maxlength="120"></label>' +
      '<label class="f">' + t('fullName') + '<input data-f="set" data-k="namaGuru" value="' + h(f.namaGuru) + '" maxlength="80"></label>' +
      '<div class="two"><label class="f">' + t('defLang') + '<select data-f="set" data-k="bahasa">' + options([['bm', 'Bahasa Melayu'], ['en', 'English'], ['ar', 'العربية']], f.bahasa) + '</select></label>' +
      '<label class="f">' + t('repEmail') + '<input type="email" data-f="set" data-k="emelLaporan" value="' + h(f.emelLaporan) + '"></label></div>' +
      '<label class="check"><input type="checkbox" data-f="set" data-k="harian"' + (f.harian ? ' checked' : '') + '>' + t('daily') + '</label>' +
      '<label class="check"><input type="checkbox" data-f="set" data-k="web"' + (f.web ? ' checked' : '') + '>' + t('setWeb') + '</label><label class="check"><input type="checkbox" data-f="set" data-k="tr"' + (f.tr ? ' checked' : '') + '>' + t('peerOn') + '</label><label class="check"><input type="checkbox" data-f="set" data-k="pilih"' + (f.pilih ? ' checked' : '') + '>' + t('setPick') + '</label>' +
      '<div class="two"><label class="f">' + t('tasmieTitles') + '<textarea data-f="set" data-k="tajuk">' + h(f.tajuk) + '</textarea><span class="small muted">' + t('tsUpHint') + '</span><input type="file" accept=".txt,.csv,text/plain,text/csv" data-tsup="tajuk" aria-label="' + t('tsUpload') + '"></label><label class="f">' + t('visitors') + '<textarea data-f="set" data-k="pelawat" dir="ltr">' + h(f.pelawat) + '</textarea></label></div>' +
      '<div class="stack tight"><b>' + t('tasmieSubTitles') + '</b><p class="small muted">' + t('tasmieSubHint') + '</p><div class="two">' + subjectNames(D.topik).map(function (n) {
        var k = tsKey(n), v = f[k] !== undefined ? f[k] : ((tt.tasmieSubjek || {})[n] || []).join('\n');
        return '<label class="f"><span dir="auto">' + h(subjL(n)) + '</span><textarea dir="auto" data-f="set" data-k="' + h(k) + '">' + h(v) + '</textarea><input type="file" accept=".txt,.csv,text/plain,text/csv" data-tsup="' + h(k) + '" aria-label="' + t('tsUpload') + '"></label>';
      }).join('') + '</div></div>' +
      '<div><button class="btn pri" data-a="saveSettings">' + t('save') + '</button></div></div>',
    classes: '<div class="card solid stack"><h2>👥 ' + t('namesByClass') + '</h2><p class="small muted">' + t('namesHint') + '</p><p class="small">' + t('idsHint') + '</p>' + D.kelas.map(function (k) {
      var v = f['n_' + k.id] !== undefined ? f['n_' + k.id] : (D.senaraiNama || {})[k.id] || '';
      return '<label class="f"><b dir="auto">' + h(k.nama) + '</b> <span class="small muted num">' + t('nNames', { n: lines(v).length }) + '</span><textarea dir="auto" rows="4" data-f="set" data-k="n_' + h(k.id) + '">' + h(v) + '</textarea></label><div><button class="btn sm pri" data-a="saveNames" data-v="' + h(k.id) + '">' + t('save') + '</button></div>' + idTable(k);
    }).join('') + '</div><div class="card solid stack"><h2>' + t('classes') + '</h2>' + D.kelas.map(function (k) {
      var v = f['k_' + k.id] !== undefined ? f['k_' + k.id] : k.nama;
      return '<div class="row" style="flex-wrap:nowrap"><input data-f="set" data-k="k_' + h(k.id) + '" value="' + h(v) + '" aria-label="' + t('cls') + '" maxlength="60"><button class="btn" data-a="saveClass" data-v="' + h(k.id) + '">' + t('save') + '</button></div>';
    }).join('') + '<div class="row" style="flex-wrap:nowrap"><input data-f="set" data-k="kelasBaru" value="' + h(f.kelasBaru) + '" placeholder="' + t('addClass') + '" aria-label="' + t('addClass') + '" maxlength="60"><button class="btn pri" data-a="saveClass" data-v="">' + ic('plus') + t('addClass') + '</button></div></div>',
    students: table([t('name'), 'E-mel', t('cls'), t('status'), ''], students.map(function (u) {
      return [h(u.nama), String(u.email || '').indexOf('p:') === 0 ? 'ID ' + h(String(u.email).slice(2)) : h(u.email), h(className(u.kelasId)), u.aktif ? lbl('b-ok', t('active')) : lbl('b-off', t('inactive')),
        '<div class="row"><button class="btn sm' + (u.aktif ? ' bad' : '') + '" data-a="toggleUser" data-v="' + h(u.id) + '">' + (u.aktif ? t('deactivate') : t('activate')) + '</button>' + (u.aktif ? '' : '<button class="btn sm bad" data-a="buangUser" data-v="' + h(u.id) + '">' + t('removeStu') + '</button>') + '</div>'];
    }))
  });
};

/* =====================================================================
   10. FAIL
   ===================================================================== */
var MIME = /^(application\/pdf|image\/(png|jpe?g|gif|webp)|audio\/[\w.+-]+|video\/(mp4|webm|3gpp|quicktime)|application\/(msword|vnd\.ms-powerpoint|vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|presentationml\.presentation)))$/;
function readFile(file, had) {
  return new Promise(function (ok, fail) {
    if (file.size > (had || 10) * 1024 * 1024) return fail(t(had ? 'bigFile' : 'tooBig'));
    if (!MIME.test(file.type)) return fail(t('badType'));
    var r = new FileReader();
    r.onload = function () { ok({ nama: file.name, mime: file.type, data: String(r.result).split(',')[1], size: file.size }); };
    r.onerror = function () { fail(t('badType')); };
    r.readAsDataURL(file);
  });
}
function blobUrl(d) {
  var bin = atob(d.data), a = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([a], { type: d.mime }));
}
function fetchFile(jenis, id) {
  var key = jenis + id;
  if (S.blobs[key]) return Promise.resolve(S.blobs[key]);
  return call('ambilFail', { id: id, jenis: jenis }).then(function (r) {
    if (!r.ok) throw new Error(r.message);
    return (S.blobs[key] = { url: blobUrl(r.data), mime: r.data.mime, nama: r.data.nama, drive: r.data.drive });
  });
}
function mediaTag(f) {
  if (/^image\//.test(f.mime)) return '<img src="' + f.url + '" alt="' + h(f.nama) + '">';
  if (/^audio\//.test(f.mime)) return '<audio controls src="' + f.url + '"></audio>';
  if (/^video\//.test(f.mime)) return '<video controls src="' + f.url + '"></video>';
  return '';
}

/* =====================================================================
   11. TINDAKAN
   ===================================================================== */
function val(el) { return el.dataset.v; }
/* ---------- pemilih fail Google Drive ---------- */
var DP = { jenis: 'semua', idx: -1, list: null, busy: false };
function dpChips() {
  var box = $('dpChips'); if (!box) return;
  box.innerHTML = [['semua', 'all'], ['video', 'video'], ['slaid', 'slides'], ['nota', 'materials']].map(function (x) {
    return '<button type="button" class="chip" data-a="dpJenis" data-v="' + x[0] + '" aria-pressed="' + (DP.jenis === x[0]) + '">' + t(x[1]) + '</button>';
  }).join('');
}
function dpIcon(m) { return m.indexOf('video/') === 0 ? '🎬' : /presentation|powerpoint/.test(m) ? '📊' : m.indexOf('image/') === 0 ? '🖼️' : m.indexOf('audio/') === 0 ? '🎧' : '📄'; }
function dpCari() {
  var box = $('dpList'); if (!box) return;
  var inp = $('dpQ'), q = inp ? inp.value.trim() : '';
  box.innerHTML = '<p class="muted small">' + t('loading') + '</p>';
  var mine = DP;
  call('driveCari', { jenis: DP.jenis, q: q }).then(function (r) {
    if (mine !== DP || !$('dpList')) return;
    if (!r.ok) { box.innerHTML = '<p class="banner small">' + h(r.message || t('offline')) + '</p>'; return; }
    var l = r.data.fail || [];
    box.innerHTML = l.length ? l.map(function (f) {
      return '<button type="button" class="btn full dp-row" data-a="dpPilih" data-v="' + h(f.id) + '"><span aria-hidden="true">' + dpIcon(f.mime) + '</span><span class="dp-name" dir="auto">' + h(f.nama) + '</span><small class="muted">' + h(new Date(f.kemas).toLocaleDateString()) + '</small></button>';
    }).join('') : '<p class="muted">' + t('driveNone') + '</p>';
  }, function () { if ($('dpList')) $('dpList').innerHTML = '<p class="banner small">' + t('offline') + '</p>'; });
}
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'dpQ') { e.preventDefault(); dpCari(); } });
function setTheme(v) { document.documentElement.dataset.theme = v; store.set('wkd_theme2', v); dock(); sweep(); }
function doLogout() {
  closeAjar(true); siarHenti(); S.known = null;
  ['wkd_token', 'wkd_snap', 'wkd_outbox', 'wkd_kunci'].forEach(store.del);
  S.token = ''; S.data = null; S.outbox = []; S.forms = {}; S.kunci = {}; S.view = ''; S.blobs = {};
  closeModal(); loginScreen();
}
function topicIds() { return sorted().map(function (x) { return x.id; }); }

var A = {
  go: function (el) { go(val(el)); },
  topic: function (el) { go('topic', { id: val(el) }); },
  tab: function (el) { S.p.tab = val(el); render(); },
  menu: function () { var s = $('side'); drawer(!s.classList.contains('open')); },
  close: closeModal,
  rwSkip: function (el) { var r = el.closest('.rw'); if (r) { r.classList.add('skip'); } S.rw = 0; play('cheer'); confetti($('modal').querySelector('.rw-stage')); },
  yes: function () { var fn = S.confirm; closeModal(); if (fn) fn(); },
  lang: function (el) {
    if (S.data && S.data.me.peranan === 'pelawat' && LANGS.indexOf(val(el)) >= 0) { store.set('wkd_plang', val(el)); render(); return; }
    if (!isGuru() || val(el) === lang) return;
    if (S.forms.set) S.forms.set.bahasa = val(el);
    send('simpanTetapan', { bahasa: val(el) });
    render();
  },
  theme: function (el) { setTheme(val(el)); },
  sound: function () { sound.on = !sound.on; store.set('wkd_sound', sound.on); dock(); if (sound.on) { unlockAudio(); play('kuiz'); } },
  flip: function (el) {
    var on = el.classList.toggle('flipped');
    el.setAttribute('aria-pressed', on);
    if (!el.closest('#modal')) S.ui.flipped = on;
    beep('flip');
  },
  card: function (el) {
    var u = by(S.data.pelajar, val(el));
    modal(idCard(u, S.data.stamp.filter(function (s) { return s.userId === u.id; }), false) + '<button class="btn" data-a="close">' + t('close') + '</button>');
  },
  refresh: function () { refresh(true); pump(); },
  reload: function () { $('app').innerHTML = '<div class="splash"><div class="skel" style="width:300px;height:140px"></div></div>'; refresh(); },
  relogin: function () { loginScreen(); },
  logout: function () { if (S.outbox.length) confirmBox(t('unsaved'), t('yesOut'), doLogout); else doLogout(); },

  mood: function (el) {
    var f = answerForm(el.dataset.t);
    f.skala = Number(val(el)); store.set('wkd_ans_' + el.dataset.t + '_' + S.data.me.id, f); render();
  },
  answer: function (el) {
    var tk = by(S.data.ticket, val(el)), f = answerForm(tk.id), tp = by(S.data.topik, tk.topikId), j, fail;
    if (tk.jenis === 'kuiz') {
      var n = (tk.soalan.senarai || []).length;
      for (var i = 0; i < n; i++) if (!String((f.pilihan || [])[i] || '').trim()) return toast(t('answerAll'), true);
      if (tk.soalan.pautan && !n) {
        if (!String(f.skor || '').trim()) return toast(t('scoreNeed'), true);
        if (!f.fail) return toast(t('shotNeed'), true);
        fail = f.fail;
      }
      j = { pilihan: f.pilihan, skor: String(f.skor || '').trim() };
    } else if (isPass(tk) && tk.soalan.medan) {
      var isi = tk.soalan.medan.map(function (m, i) { return ((f.medan || [])[i] || '').trim(); });
      if (isi.some(function (x) { return !x; })) return toast(t('fillAll'), true);
      j = { medan: isi };
    } else if (isPass(tk)) {
      if (!(f.belajar || '').trim()) return toast(t('learned') + ' *', true);
      j = { belajar: f.belajar, keliru: f.keliru || '' };
    } else if (tk.jenis === 'rumusan') {
      if (!(f.ayat || '').trim()) return toast(t('oneAsk'), true);
      j = { ayat: f.ayat.trim() };
    } else if (tk.jenis === 'refleksi') {
      if (!f.skala) return toast(t('mood'), true);
      j = { skala: f.skala, ulasan: f.ulasan || '' };
    } else {
      if (!f.tajuk) return toast(t('tasmieTitle') + ' *', true);
      j = { tajuk: f.tajuk, bahagian: f.bahagian || '' }; fail = f.fail;
    }
    var data = { ticketId: tk.id, clientId: uid(), jawapan: j, _topikId: tk.topikId, _jenis: tk.jenis, _ikon: tp.stampIkon };
    if (fail) data.fail = fail;
    send('hantar', data);
    if (SP.s && SP.s.k === 'tiket' && SP.s.tkId === tk.id && SP.s.qid) { SP.pick[SP.s.sid + SP.s.qid] = tkRingkas(tk, j) || '✓'; siarJadual(0); }
    var auto = tk.jenis === 'kuiz' && (tk.soalan.senarai || []).length;
    if (!auto) ticketSound(tk);
    if (tp.objektif.length) toast(t('waitReview'));
    if (auto) { S.rwWait = { tk: tk, tp: tp }; toast(t('rwChecking')); } else rewardShow(tk, tp);   // kuiz bermarkah: tunggu keputusan server
  },
  delAns: function (el) {
    var id = val(el);
    confirmBox(t('ansDelHint'), t('ansDel'), function () { S.forms.review.jid = ''; send('padamJawapan', { id: id }); });
  },
  sendWork: function (el) {
    var id = val(el), f = S.forms['work_' + id], url = (f.url || '').trim();
    if (!f.fail && !urlOk(url)) return toast(t('needFile'), true);
    var data = { topikId: id, clientId: uid() };
    if (f.fail) data.fail = f.fail; else data.url = url;
    S.forms['work_' + id] = { url: '' };
    var input = document.querySelector('[data-file="work_' + id + '"]'); if (input) input.value = '';
    send('tambahKerja', data);
  },
  file: function (el) {
    modal('<p>' + t('loading') + '</p><button class="btn" data-a="close">' + t('close') + '</button>');
    fetchFile(el.dataset.j, val(el)).then(function (f) {
      if ($('modal').hidden) return;
      modal('<h2 style="overflow-wrap:anywhere">' + h(f.nama) + '</h2>' + mediaTag(f) + '<div class="row"><a class="btn pri" href="' + f.url + '" download="' + h(f.nama) + '">' + t('download') + '</a>' +
        (f.drive ? '<a class="btn" target="_blank" rel="noopener" href="' + h(f.drive) + '">' + t('openDrive') + '</a>' : '') + '<button class="btn" data-a="close">' + t('close') + '</button></div>');
    }).catch(function (e) { closeModal(); toast(e.message || t('netErr'), true); });
  },
  audio: function (el) {
    var id = val(el), box = $('au_' + id);
    box.textContent = t('loading');
    fetchFile('jawapan', id).then(function (f) {
      box = $('au_' + id);
      if (box) { box.innerHTML = mediaTag(f) || '<a class="btn" download="' + h(f.nama) + '" href="' + f.url + '">' + t('download') + '</a>'; box.firstChild.style.width = '100%'; }
    }).catch(function (e) { if (box) box.textContent = e.message || t('netErr'); });
  },
  pdf: function (el) {
    var jenis = val(el), f = S.forms.report || {};
    var d = jenis === 'kelas' ? { jenis: jenis, kelasId: f.kelas, topikId: f.topik, tarikh: f.semua ? '' : f.tarikh } : { jenis: jenis };
    el.disabled = true; toast(t('makingPdf'));
    call('pdf', d).then(function (r) {
      el.disabled = false;
      if (!r.ok) return toast(r.message, true);
      modal('<h2>' + t('pdfReady') + '</h2><p>' + h(r.data.nama) + '</p><div class="row"><a class="btn pri" download="' + h(r.data.nama) + '" href="' + blobUrl(r.data) + '">' + t('download') + '</a><button class="btn" data-a="close">' + t('close') + '</button></div>');
    }, function () { el.disabled = false; toast(t('netErr'), true); });
  },
  email: function (el) {
    var f = S.forms.report;
    el.disabled = true;
    call('emelLaporan', { kelasId: f.kelas, topikId: f.topik, tarikh: f.semua ? '' : f.tarikh }).then(function (r) {
      el.disabled = false;
      toast(r.ok ? t('emailed', { e: r.data.kepada }) : r.message, !r.ok);
    }, function () { el.disabled = false; toast(t('netErr'), true); });
  },

  newTopic: function () { S.forms.topic = topicDraft(); go('edit'); },
  editTopic: function (el) { S.forms.topic = topicDraft(val(el)); go('edit'); },
  topicClass: function (el) {
    var k = S.forms.topic.kelas, i = k.indexOf(val(el));
    if (i < 0) k.push(val(el)); else k.splice(i, 1);
    render();
  },
  stampIcon: function (el) { S.forms.topic.stampIkon = val(el); render(); },
  drivePick: function (el) {
    DP = { jenis: el.dataset.v, idx: Number(el.dataset.i), q: '', list: null, busy: false };
    modal('<h2>' + t('driveTitle') + '</h2><p class="small muted">' + t('driveHint') + '</p>' +
      '<div class="chips" id="dpChips"></div><div class="row" style="flex-wrap:nowrap"><input id="dpQ" style="flex:1;min-width:0" placeholder="' + t('search') + '" autocomplete="off"><button type="button" class="btn sm pri" data-a="dpCari">' + t('search').replace('…', '') + '</button></div>' +
      '<div id="dpList" class="dp-list stack tight" aria-live="polite"></div><div class="row"><button class="btn" data-a="close">' + t('close') + '</button></div>');
    dpChips(); dpCari();
  },
  dpJenis: function (el) { DP.jenis = el.dataset.v; dpChips(); dpCari(); },
  dpCari: function () { dpCari(); },
  dpPilih: function (el) {
    if (DP.busy) return; DP.busy = true;
    var id = el.dataset.v, idx = DP.idx;
    el.disabled = true;
    call('driveKongsi', { id: id }).then(function (r) {
      DP.busy = false;
      if (!r.ok) { el.disabled = false; return toast(r.message || t('offline'), true); }
      var f = r.data, tp = S.forms.topic; if (!tp) return closeModal();
      var it = idx >= 0 ? tp.bahan[idx] : null;
      if (it) { it.url = f.url; it.isFile = false; if (!String(it.tajuk || '').trim()) it.tajuk = f.nama.replace(/\.[A-Za-z0-9]{2,4}$/, ''); }
      else tp.bahan.push({ id: uid(), jenis: f.jenis, tajuk: f.nama.replace(/\.[A-Za-z0-9]{2,4}$/, ''), url: f.url, fileId: '', isFile: false });
      closeModal(); render(); toast(t(f.baruDikongsi ? 'driveShared' : 'driveLinked'));
    }, function () { DP.busy = false; el.disabled = false; toast(t('offline'), true); });
  },
  addItem: function (el) { S.forms.topic.bahan.push({ id: uid(), jenis: val(el), tajuk: '', url: '', fileId: '', isFile: el.dataset.fileKind === '1' }); render(); },
  dlEdit: function () {
    S.p.dlEdit = !S.p.dlEdit;
    if (S.p.dlEdit) {
      var rows = (S.data.tetapan.pautanDash || []).map(function (x) { return { tajuk: (x && x.tajuk) || '', url: (x && x.url) || '' }; });
      if (!rows.length) rows.push({ tajuk: '', url: '' });
      S.forms.dl = { rows: rows };
    }
    render();
  },
  dlAdd: function () { var f = S.forms.dl; if (f && f.rows.length < 20) f.rows.push({ tajuk: '', url: '' }); render(); },
  dlDel: function (el) { var f = S.forms.dl; if (f) { f.rows.splice(Number(val(el)), 1); if (!f.rows.length) f.rows.push({ tajuk: '', url: '' }); } render(); },
  dlSave: function () {
    var rows = ((S.forms.dl || {}).rows || []).map(function (r) { return { tajuk: (r.tajuk || '').trim(), url: cleanUrl(r.url) }; }).filter(function (r) { return r.url; });
    if (rows.some(function (r) { return !/^https:\/\/[^\s"'<>]+$/i.test(r.url); })) return toast(t('needFile'), true);
    S.p.dlEdit = false; send('simpanPautan', { senarai: rows }); render();
  },
  addIX: function () { var f = S.forms.topic; f.ix = f.ix || []; f.ix.push({ mode: 'poll', q: '', o: ['', '', '', ''] }); render(); },
  delIX: function (el) { S.forms.topic.ix.splice(Number(val(el)), 1); render(); },
  ixpType: function (el) { var q = S.forms.topic.ix[Number(val(el))], m = ['poll', 'cloud', 'board']; q.mode = m[(m.indexOf(q.mode) + 1) % 3]; render(); },
  ytSemak: function (el) {
    var b = S.forms.topic.bahan[Number(val(el))], id = ytId(b && b.url); if (!id) return;
    S.p.ytChk = S.p.ytChk || {}; S.p.ytChk[id] = 'wait'; render();
    call('ytSemak', { id: id }).then(function (r) { S.p.ytChk[id] = r.ok ? ({ ok: 'ok', privat: 'privat', tiada: 'tiada' }[r.data.status] || 'tidak') : 'tidak'; render(); }, function () { S.p.ytChk[id] = 'tidak'; render(); });
  },
  mqAns: function (el) { var q = ((S.data.soalanVideo || {})[el.dataset.b] || [])[Number(el.dataset.i)]; if (q) mqSubmit(el, el.dataset.b, Number(el.dataset.i), q.options[Number(el.dataset.n)]); },
  mqSend: function (el) { var ta = document.getElementById('mq_' + el.dataset.b + '_' + el.dataset.i), v = ta && ta.value.trim(); if (v) mqSubmit(el, el.dataset.b, Number(el.dataset.i), v); },
  addVQ: function (el) { var b = S.forms.topic.bahan[Number(val(el))]; b.sv = b.sv || []; b.sv.push({ t: '', type: 'mcq', q: '', options: ['', '', '', ''], correct: 0, answer: '' }); render(); },
  delVQ: function (el) { var p = val(el).split('.'); S.forms.topic.bahan[Number(p[0])].sv.splice(Number(p[1]), 1); render(); },
  vqType: function (el) { var p = val(el).split('.'), q = S.forms.topic.bahan[Number(p[0])].sv[Number(p[1])]; q.type = q.type === 'mcq' ? 'short' : 'mcq'; render(); },
  delItem: function (el) { S.forms.topic.bahan.splice(Number(val(el)), 1); render(); },
  saveTopic: function (el) {
    var f = S.forms.topic;
    if (!f.bm.trim() && (f.en.trim() || f.ar.trim())) f.bm = f.en.trim() || f.ar.trim();
    if (!f.bm.trim()) return toast(t('needTitle'), true);
    var bahan = f.bahan.filter(function (b) { return b.fileId || b.fail || (b.url || '').trim(); });
    if (bahan.some(function (b) { return !b.fileId && !b.fail && !urlOk(b.url.trim()); })) return toast(t('badLink'), true);
    if (sum(bahan, function (b) { return b.fail && b.fail.size; }) > 20 * 1024 * 1024) return toast(t('totalBig'), true);
    var copy = f, svBad = '';
    bahan.forEach(function (b) {
      var timed = isTimed(b);
      b.soalan = (b.sv || []).filter(function (q) { return (q.q || '').trim(); }).map(function (q) {
        var tt = timed ? parseTime(q.t) : 0;
        if (tt === null) svBad = 'vqBadTime';
        var opts = (q.options || []).map(function (o) { return (o || '').trim(); });
        var o = { t: tt || 0, type: q.type === 'short' ? 'short' : 'mcq', q: q.q.trim() };
        if (o.type === 'mcq') {
          o.answer = opts[Number(q.correct) || 0] || '';
          o.options = opts.filter(Boolean);
          if (o.options.length < 2 || !o.answer) svBad = svBad || 'vqNeedOpts';
        } else { o.options = []; o.answer = (q.answer || '').trim(); }
        return o;
      });
    });
    if (svBad) return toast(t(svBad), true);
    var ixList = (f.ix || []).filter(function (x) { return (x.q || '').trim(); }).map(function (x) { return { mode: x.mode, q: x.q.trim(), o: x.mode === 'poll' ? x.o.map(function (o) { return (o || '').trim(); }).filter(Boolean) : [] }; });
    if (ixList.some(function (x) { return x.mode === 'poll' && x.o.length < 2; })) return toast(t('ixNeed'), true);
    var data = {
      id: f.id, clientId: f.clientId, subjek: (f.subjek || '').trim(), tajuk: { bm: f.bm.trim(), en: f.en.trim(), ar: f.ar.trim() }, objektif: lines(f.obj), kelas: f.kelas.slice(),
      status: val(el), stampIkon: f.stampIkon, hariIni: f.hariIni, interaksi: ixList,
      bahan: bahan.map(function (b) { var o = { id: b.id, jenis: b.jenis, tajuk: b.tajuk, url: (b.url || '').trim(), fileId: b.fileId }; o.soalan = b.soalan || []; if (b.fail) o.fail = b.fail; return o; })
    };
    S.forms.topic = null;
    go('topics');
    send('simpanTopik', data, function () { S.forms.topic = copy; go('edit'); });
    subjTrEnsure(data.subjek);
  },
  move: function (el) {
    var ids = topicIds(), i = ids.indexOf(val(el)), j = i + Number(el.dataset.d);
    if (j < 0 || j >= ids.length) return;
    ids.splice(j, 0, ids.splice(i, 1)[0]);
    send('susunTopik', { ids: ids });
  },
  pub: function (el) { var x = by(S.data.topik, val(el)); send('statusTopik', { id: x.id, status: x.status === 'terbit' ? 'sorok' : 'terbit' }); },
  today: function (el) { send('simpanTetapan', { topikHariIni: val(el) }); },
  delTopic: function (el) { var id = val(el); confirmBox(t('confirmDelTopic'), t('del'), function () { send('padamTopik', { id: id }); }); },

  openTicket: function (el) { var f = S.forms.ticket; S.forms.ticket = ticketDraft(f.topikId, val(el)); render(); },
  kind: function (el) { S.forms.ticket.jenis = val(el); render(); },
  addQ: function () { S.forms.ticket.q.push(blankQ()); render(); },
  delQ: function (el) { var q = S.forms.ticket.q; q.splice(Number(val(el)), 1); if (!q.length) q.push(blankQ()); render(); },
  moveQ: function (el) {
    var q = S.forms.ticket.q, i = Number(val(el)), j = i + Number(el.dataset.d);
    if (j < 0 || j >= q.length) return;
    q.splice(j, 0, q.splice(i, 1)[0]); render();
  },
  addOpt: function (el) { S.forms.ticket.q[Number(val(el))].options.push(''); render(); },
  saveTicket: function (el) {
    var f = S.forms.ticket, soalan = ticketFromDraft(f);
    if (f.jenis === 'kuiz' && soalan.pautan && !/^https:\/\//i.test(soalan.pautan)) return toast(t('qInvalid'), true);
    if (f.jenis === 'kuiz' && !soalan.pautan && !soalan.senarai.length) return toast(t('qInvalid'), true);
    if (f.jenis === 'kuiz' && soalan.senarai.some(function (q) { return !q.q || !q.answer || (q.type === 'mcq' && q.options.length < 2); })) return toast(t('qInvalid'), true);
    var copy = JSON.parse(JSON.stringify(f));
    var data = { id: f.id, clientId: f.clientId, topikId: f.topikId, jenis: f.jenis, status: val(el), soalan: soalan };
    if (isPass(f)) {
      if (f.bunyi) data.bunyi = f.bunyi;
      if (f.tanpaBunyiSendiri) data.tanpaBunyiSendiri = true;
      delete clips[f.id || f.clientId];
    }
    f.id = f.clientId;
    send('simpanTicket', data, function () { S.forms.ticket = copy; });
  },
  copyTicket: function () {
    var f = S.forms.ticket;
    if (!f.copyTo) return toast(t('linkedTopic') + ' *', true);
    var src = by(S.data.ticket, f.id), id = uid(), topikId = f.copyTo;
    send('simpanTicket', { id: '', clientId: id, topikId: topikId, jenis: src.jenis, status: 'draf', soalan: JSON.parse(JSON.stringify(src.soalan)) });
    S.forms.ticket = ticketDraft(topikId, id); render();
  },
  delTicket: function () {
    var id = S.forms.ticket.id, topikId = S.forms.ticket.topikId;
    confirmBox(t('confirmDel'), t('del'), function () { S.forms.ticket = ticketDraft(topikId); send('padamTicket', { id: id }); });
  },
  reopen: function (el) {
    var p = { ticketId: S.forms.ticket.id, userId: val(el) };
    confirmBox(t('reopenHint'), t('reopen'), function () { send('bukaSemula', p); });
  },

  student: function (el) { var f = tasmieForm(); f.userId = val(el); f.tahap = ''; f.catatan = ''; f.bahagian = ''; render(); },
  level: function (el) { tasmieForm().tahap = val(el); render(); },
  tick: function (el) {
    var f = tasmieForm(), id = val(el), i = f.sel.indexOf(id);
    if (el.checked && i < 0) f.sel.push(id); else if (!el.checked && i >= 0) f.sel.splice(i, 1);
    render();
  },
  selAll: function () {
    var f = tasmieForm(); activeStudents(f.kelas).filter(function (u) { return !f.q || u.nama.toLowerCase().indexOf(f.q.toLowerCase()) >= 0; })
      .forEach(function (u) { if (f.sel.indexOf(u.id) < 0) f.sel.push(u.id); });
    render();
  },
  selNone: function () { tasmieForm().sel = []; render(); },
  saveTasmie: function () {
    var f = tasmieForm();
    if (!f.tajuk.trim() || !f.tahap) return toast(t('needTasmie'), true);
    if (f.sel && f.sel.length) {
      var many = { clientId: uid(), userIds: f.sel.slice(), tajuk: f.tajuk.trim(), bahagian: f.bahagian.trim(), tahap: f.tahap, catatan: f.catatan.trim(), tarikh: f.tarikh || ymd() };
      f.tahap = ''; f.catatan = ''; f.bahagian = ''; toast(t('selSaved', { n: many.userIds.length }));
      return send('simpanTasmieBanyak', many);
    }
    var data = { clientId: uid(), userId: f.userId, tajuk: f.tajuk.trim(), bahagian: f.bahagian.trim(), tahap: f.tahap, catatan: f.catatan.trim(), tarikh: f.tarikh || ymd() };
    f.tahap = ''; f.catatan = ''; f.bahagian = '';
    send('simpanTasmie', data);
  },

  filter: function (el) { S.forms.review.filter = val(el); render(); },
  revTab: function (el) { S.forms.review.tab = val(el); render(); },
  ansState: function (el) { S.forms.review.state = val(el); render(); },
  ansItem: function (el) {
    var f = S.forms.review, x = by(S.data.jawapan, val(el));
    f.jid = x.id; f.obj = null; f.markah = x.penuh ? x.markah : ''; f.penuh = x.penuh || ''; f.nota = ((x.jawapan || {}).semakan || {}).ulasan || '';
    S.loadingAns = ''; render();
  },
  checkAnswer: function () {
    var f = S.forms.review;
    var data = { id: f.jid, ulasan: f.nota, markah: f.markah, penuh: f.penuh };
    if (f.obj) data.objektif = f.obj.map(function (v, i) { return v ? i + 1 : 0; }).filter(Boolean);
    send('semakJawapan', data);
  },
  item: function (el) { var f = S.forms.review; f.id = val(el); f.ulasan = (by(S.data.kerja, f.id) || {}).ulasan || ''; render(); },
  mark: function (el) { var f = S.forms.review; send('semakKerja', { id: f.id, status: val(el), ulasan: f.ulasan }); },
  award: function () { var k = by(S.data.kerja, S.forms.review.id); send('anugerahStamp', { userId: k.userId, topikId: k.topikId }); beep('s_guru'); },
  fonts: function () {
    if (!isGuru()) return;
    var guru = S.data && S.data.me.peranan === 'guru';
    modal('<h2>' + t('fontTitle') + '</h2>' + (guru ? '<p class="small muted">' + t('fontSchool') + '</p>' : '') + '<div class="fonts">' + FON.map(function (x) {
      return '<button type="button" data-a="font" data-v="' + x + '" aria-pressed="' + (x === fontNow()) + '"><span class="eg" dir="rtl" style="font-family:\'' + x + '\'">القلم واللوح</span><small>' + x + '</small></button>';
    }).join('') + '</div><button class="btn" data-a="close">' + t('close') + '</button>');
  },
  font: function (el) {
    closeModal();
    if (!isGuru()) return;
    send('simpanTetapan', { fontArab: val(el) });
    applyFont();
  },
  bell: function () { openBell(); },
  notif: function (el) { openNotif(val(el)); },
  ajar: function (el) { openAjar(val(el)); },
  ajarGo: function (el) { ajarGo(Number(val(el))); },
  ajarNext: function () { if (AJ) { if (AJ.i >= AJ.steps.length - 1) closeAjar(); else ajarGo(AJ.i + 1); } },
  ajarPrev: function () { if (AJ) ajarGo(AJ.i - 1); },
  ajarClose: function () { closeAjar(); },
  ajarFull: function () { fullScreen(!document.fullscreenElement); },
  ajarTick: function (el) {
    var on = el.classList.toggle('on'); el.setAttribute('aria-pressed', on);
    if (AJ) { AJ.ticks[Array.prototype.indexOf.call(el.parentNode.children, el)] = on; siarHantar(); }
    if (on) { play('cheer'); confetti(el); }
  },
  ixMode: function (el) { ixRead(); ixS().mode = val(el); ixS().live = false; ixRedraw(); },
  ixKirim: function () {
    ixRead();
    var x = ixS();
    if (!x.q || (x.mode === 'poll' && x.o.filter(Boolean).length < 2)) return toast(t('ixNeed'), true);
    x.live = true; x.rid = ++AJ.round; AJ.r = {}; play('cheer'); ixRedraw(); siarHantar();
  },
  ixBaru: function () { ixRead(); ixS().live = false; ixS().q = ''; ixS().o = ['', '', '', '']; AJ.round++; AJ.r = {}; ixRedraw(); siarHantar(); },
  tkTunjuk: function () { if (!AJ) return; AJ.tunjuk = AJ.tunjuk || {}; AJ.tunjuk[AJ.i] = !AJ.tunjuk[AJ.i]; if (!AJ.tunjuk[AJ.i]) AJ.nama = false; ajarHasil(); },
  ajarNama: function () { if (AJ) { AJ.nama = !AJ.nama; ajarHasil(); } },
  ajarLampu: function () {},
  lampuHantar: function (el) {
    var v = el.closest('.aj-q').querySelector('.aj-teks').value.trim();
    store.set('wkd_lampu_' + AJ.tp.id, v);
    AJ.teks = v; lampuReset(el.closest('.aj-q'));
    toast(t('sendQ') + ' ✓');
  },
  lampuBaru: function (el) {
    var box = el.closest('.aj-q'), ta = box.querySelector('.aj-teks');
    ta.value = ''; store.set('wkd_lampu_' + AJ.tp.id, ''); AJ.teks = ''; lampuReset(box); ta.focus();
  },
  lampuJawab: function (el) {
    var box = el.closest('.aj-q'), s = AJ.steps[AJ.i]; box.dataset.ans = val(el);
    if (s.q !== undefined) AJ.bankAns[s.bank] = val(el); else AJ.lampuAns = val(el);
    Array.prototype.forEach.call(box.querySelectorAll('.aj-opt'), function (b) { b.classList.toggle('betul', b.dataset.v === val(el)); });
    play('cheer'); siarHantar(); ajarRekod();
  },
  siarPilih: function (el) { beep('tap'); siarPilih(val(el)); },
  siarIsi: function (el) { var v = el.parentNode.querySelector('.siar-isi').value.trim(); if (v) siarPilih(v); },
  siarSertai: function () { SP.tutupSid = ''; siarBuka(); siarPil(); siarPaint(); },
  siarKeluar: function () { SP.tutupSid = SP.s ? SP.s.sid : ''; siarTutup(); siarPil(); },
  siarTiket: function (el) { A.siarKeluar(); go('topic', { id: val(el), tab: 'exit' }); },
  ajarPick: function (el) { ajarPick(el); },
  ajarAns: function (el) { ajarReveal(el.closest('.aj-q')); },
  ajarCheer: function (el) { play('cheer'); confetti(el); },
  todo: function (el) { closeModal(); go('topic', { id: val(el), tab: el.dataset.t }); },
  hear: function () {
    var f = S.forms.ticket;
    if (!sound.on) return toast(t('soundOff'), true);
    stopSound();
    if (f.bunyi) { var a = new Audio('data:' + f.bunyi.mime + ';base64,' + f.bunyi.data); var mula = a.play(); if (mula) mula.catch(function () {}); setTimeout(function () { a.pause(); }, 5000); return; }
    var tk = { id: f.id || 'baru', jenis: f.jenis, soalan: { bunyiId: f.tanpaBunyiSendiri ? '' : f.bunyiId } };
    loadClip(tk); ticketSound(tk);
  },
  tonton: function (el) { var b = by(S.data.bahan, val(el)); if (!b) return; play('cheer'); confetti(el); send('tonton', { bahanId: b.id, _topikId: b.topikId }); markTonton(); },
  hwSet: function (el) { var id = val(el); send('setHomework', { topikId: id, aktif: !hwOf(id), tarikh: '', waktu: '' }); },
  bankOpen: function (el) { S.p.bank = S.p.bank === val(el) ? '' : val(el); render(); },
  bankAdd: function (el) { var f = bankForm(val(el)); f.rows.push({ q: '', a: '' }); f.dirty = true; render(); },
  bankDel: function (el) { var f = bankForm(el.dataset.t); f.rows.splice(Number(val(el)), 1); f.dirty = true; render(); },
  bankSave: function (el) {
    var id = val(el), f = bankForm(id);
    var senarai = f.rows.map(function (r) { return { q: r.q.trim(), a: r.a }; }).filter(function (r) { return r.q; });
    f.dirty = false; S.p.bank = '';
    send('simpanLampu', { topikId: id, senarai: senarai }, function () { f.rows = senarai; f.dirty = true; });
  },
  bankPaste: function (el) { var id = val(el), f = bankForm(id), rows = bankRows(parseCsv(f.teks)); if (rows.length) f.teks = ''; bankTambah(id, rows); },
  bankSheet: function (el) {
    var id = val(el), f = bankForm(id);
    el.disabled = true;
    call('bacaSheet', { url: f.sheet.trim() }).then(function (r) {
      el.disabled = false;
      if (!r.ok) return toast(r.message, true);
      f.sheet = ''; bankTambah(id, bankRows(r.data.baris));
    }, function () { el.disabled = false; toast(t('netErr'), true); });
  },
  bankSample: function () {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFFSoalan,Jawapan\r\nAllah Maha Esa,Betul\r\nMalaikat makan dan minum,Salah\r\n'], { type: 'text/csv' }));
    a.download = 'contoh soalan lampu.csv'; document.body.appendChild(a); a.click(); a.remove();
  },
  copyLink: function () { copyText(BOOT.url || ''); },
  subjek: function (el) { S.subjek = val(el); render(); },
  ajarWeb: function (el) {
    var box = el.closest('.aj-web'), inp = box.querySelector('.aj-url'), u = cleanUrl(inp.value);
    if (!urlOk(u) || !/^https:/i.test(u) || u.length > 300) return toast(t('badLink'), true);
    AJ.webUrl = inp.value = u;
    box.querySelector('.aj-webout').innerHTML = webShow(u);
    siarHantar();
  },
  ajarTerbit: function (el) {
    var id = AJ.tp.id;
    send('statusTopik', { id: id, status: 'terbit' });
    AJ.tp = by(S.data.topik, id) || AJ.tp; AJ.tp.status = 'terbit';
    el.closest('.aj-draft').remove();
    AJ.el.querySelector('.aj-live').className = 'aj-live';
    setTimeout(siarHantar, 1500);
  },
  builtin: function () { S.forms.ticket.tanpaBunyiSendiri = true; delete clips[S.forms.ticket.id]; render(); },
  eksport: function (el) {
    var f = S.forms.review;
    el.disabled = true; toast(t('exporting'));
    call('eksport', { kelasId: f.kelas, topikId: f.topik || '' }).then(function (r) {
      el.disabled = false;
      if (!r.ok) return toast(r.message, true);
      modal('<h2>' + t('exportReady') + '</h2><p>' + r.data.baris + ' ' + t('rows') + '</p><div class="row"><a class="btn pri" target="_blank" rel="noopener" href="' + h(r.data.url) + '">' + t('openSheet') + '</a>' +
        (r.data.data ? '<a class="btn" download="' + h(r.data.nama) + '" href="' + blobUrl(r.data) + '">' + t('dlExcel') + '</a>' : '') + '<button class="btn" data-a="close">' + t('close') + '</button></div>');
    }, function () { el.disabled = false; toast(t('netErr'), true); });
  },

  rtab: function (el) { S.forms.report.tab = val(el); render(); },

  saveSettings: function () {
    var f = S.forms.set, emails = lines(f.pelawat).map(function (x) { return x.toLowerCase(); });
    if (f.emelLaporan && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.emelLaporan.trim())) return toast(t('repEmail') + ' ✗', true);
    var tsAll = {}, tsCur = S.data.tetapan.tasmieSubjek || {};
    subjectNames(S.data.topik).forEach(function (n) { var k = tsKey(n); var l = f[k] !== undefined ? lines(f[k]) : (tsCur[n] || []); if (l.length) tsAll[n] = l; });
    send('simpanTetapan', { namaSekolah: f.namaSekolah.trim(), namaGuru: (f.namaGuru || '').trim(), bahasa: f.bahasa, emelLaporan: f.emelLaporan.trim(), ringkasanHarian: f.harian ? 'ya' : 'tidak', langkahWeb: f.web ? 'ya' : 'tidak', butangPilih: f.pilih ? 'ya' : 'tidak', pelawat: emails, tajukTasmie: lines(f.tajuk), tasmieRakan: f.tr ? 'ya' : 'tidak', tasmieSubjek: tsAll });
    var app = $('app'); app.__sig = null; render();
  },
  saveNames: function (el) {
    var f = S.forms.set, id = val(el), teks = f['n_' + id] !== undefined ? f['n_' + id] : (S.data.senaraiNama || {})[id] || '';
    teks = lines(teks).join('\n');
    call('simpanNama', { kelasId: id, teks: teks }).then(function (r) {
      if (!r.ok) return toast(r.message, true);
      S.data.senaraiNama = S.data.senaraiNama || {}; if (teks) S.data.senaraiNama[id] = teks; else delete S.data.senaraiNama[id];
      S.data.kod = S.data.kod || {}; if (teks) S.data.kod[id] = r.data.kod; else delete S.data.kod[id];
      delete f['n_' + id]; saveSnap(); render(); toast(t('saved'));
    }, function () { toast(t('netErr'), true); });
  },
  copyIds: function (el) {
    var id = val(el), k = (S.data.kod || {})[id] || {}, txt = Object.keys(k).map(function (n) { return className(id) + '\t' + n + '\t' + k[n]; }).join('\n');
    var ok = function () { toast(t('idsCopied')); };
    try { navigator.clipboard.writeText(txt).then(ok, function () { copyFallback(txt); ok(); }); } catch (e) { copyFallback(txt); ok(); }
  },
  newId: function (el) {
    var id = el.dataset.kid, nama = el.dataset.n;
    call('setKod', { kelasId: id, nama: nama }).then(function (r) {
      if (!r.ok) return toast(r.message, true);
      S.data.kod[id][nama] = r.data.kod; saveSnap(); render();
    }, function () { toast(t('netErr'), true); });
  },
  saveClass: function (el) {
    var f = S.forms.set, id = val(el), nama = (id ? (f['k_' + id] !== undefined ? f['k_' + id] : by(S.data.kelas, id).nama) : f.kelasBaru).trim();
    if (!nama) return;
    if (!id) f.kelasBaru = '';
    send('simpanKelas', { id: id, clientId: id || uid(), nama: nama });
  },
  ptKirim: function () {
    var f = S.forms.pt || {};
    if (!f.pelajarId || !String(f.tajuk || '').trim()) return toast(t('peerNeed'), true);
    send('tasmieRakan', { clientId: uid(), pelajarId: f.pelajarId, tajuk: f.tajuk.trim(), komen: String(f.komen || '').trim() });
    S.forms.pt = { pelajarId: '', tajuk: '', komen: '' };
    toast(t('peerSent'));
  },
  delPeer: function (el) { var id = val(el); confirmBox(t('confirmDel'), t('del'), function () { send('padamTasmieRakan', { id: id }); }); },
  buangUser: function (el) { var id = val(el); confirmBox(t('removeStuQ'), t('removeStu'), function () { send('buangPelajar', { id: id }); }); },
  toggleUser: function (el) { var u = by(S.data.pelajar, val(el)); send('statusPelajar', { id: u.id, aktif: !u.aktif }); }
};

/* =====================================================================
   12. PERISTIWA
   ===================================================================== */
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-a]');
  if (el && !el.disabled && A[el.dataset.a]) { e.preventDefault(); A[el.dataset.a](el); }
  else if (e.target === $('modal')) closeModal();
});
document.addEventListener('click', function (e) {
  var el = e.target.closest('button,a.btn,label.check');
  if (el && !el.disabled && e.target.tagName !== 'INPUT' && ['sound', 'flip', 'answer'].indexOf(el.dataset.a) < 0) beep('tap');
}, true);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModal(); drawer(false); } });

var inputTimer = null;
function onField(e) {
  var el = e.target, name = el.dataset.f, path = el.dataset.k;
  if (!name || !path) return;
  if (name === 'ro') return;
  var f = name.indexOf('ans_') === 0 ? answerForm(name.slice(4)) : S.forms[name];
  if (!f) return;
  if (name.indexOf('lampu_') === 0 && path.indexOf('rows.') === 0) f.dirty = true;
  var value = el.type === 'checkbox' ? el.checked : el.value;
  if (/\.correct$/.test(path)) value = Number(value);
  var keys = path.split('.'), o = f;
  // Nama kunci kelas (k_<id>) tidak mengandungi titik
  for (var i = 0; i < keys.length - 1; i++) o = o[keys[i]] || (o[keys[i]] = []);
  o[keys[keys.length - 1]] = value;

  if (name.indexOf('ans_') === 0) {
    var copy = {}; Object.keys(f).forEach(function (k) { if (k !== 'fail') copy[k] = f[k]; });
    store.set('wkd_' + name + '_' + S.data.me.id, copy);
    return;
  }
  if (name === 'ticket') {
    var choice = el.tagName === 'SELECT';
    if (e.type === 'change' && path === 'topikId') { S.forms.ticket = ticketDraft(value); return render(); }
    if (e.type === 'change' && /\.type$/.test(path)) { var q = o; q.answer = value === 'tf' ? 'Betul' : ''; return render(); }
    clearTimeout(inputTimer);
    inputTimer = setTimeout(function () { var r = document.querySelector('[data-r="pv"]'); if (r && S.view === 'builder') paint(r, previewHtml(S.forms.ticket)); }, choice ? 0 : 200);
    return;
  }
  // Carian dan penapis: lukis semula kawasan berkaitan
  var filter = path === 'q' || path === 'kelas' && name !== 'topic' || name === 'review' && path === 'topik' || (name === 'report' && (path === 'topik' || path === 'tarikh' || path === 'semua'));
  if (filter && name !== 'reg') {
    clearTimeout(inputTimer);
    inputTimer = setTimeout(render, el.type === 'search' ? 150 : 0);
  }
}
document.addEventListener('input', onField);
document.addEventListener('change', function (e) {
  var el = e.target;
  if (el.dataset && el.dataset.tsup) return tsUpload(el);
  if (el.dataset && el.dataset.bank) return bankFile(el);
  if (el.id === 'dkFile') return;
  if (el.type === 'file' && el.files && el.files[0]) {
    var name = el.dataset.file, bi = el.dataset.bfile;
    var target = bi !== undefined ? S.forms.topic.bahan[Number(bi)] : name.indexOf('ans_') === 0 ? answerForm(name.slice(4)) : name === 'bunyi' ? S.forms.ticket : S.forms[name];
    if (!target) return;
    if (name === 'bunyi') { target = S.forms.ticket; if (el.files[0].size > 2 * 1024 * 1024) { el.value = ''; return toast(t('soundOwn'), true); } }
    readFile(el.files[0], bi !== undefined ? 30 : 0).then(function (f) {
      if (name === 'bunyi') { target.bunyi = f; target.tanpaBunyiSendiri = false; return render(); }
      target.fail = f;
      if (bi !== undefined && !target.tajuk) target.tajuk = f.nama;
      render();
    }, function (msg) { el.value = ''; delete target.fail; toast(msg, true); });
    return;
  }
  onField(e);
});
document.addEventListener('focusout', function () {
  if (S.stale) setTimeout(function () { if (S.stale) render(true); }, 250);
});

/* =====================================================================
   12b. PEMBERITAHUAN (loceng)
   ===================================================================== */
/** Senarai pemberitahuan dikira daripada data sedia ada; tiada panggilan server tambahan. */
function notifs() {
  var D = S.data, out = [];
  if (!D) return out;
  var tajuk = function (id) { return topicTitle(by(D.topik, id)); };
  if (D.me.peranan === 'pelajar') {
    D.jawapan.forEach(function (j) {
      var s = (j.jawapan || {}).semakan;
      if (!s) return;
      var obj = (j.jawapan.objektif || []).join(', ');
      out.push({ key: 'j:' + j.id + ':' + s.masa, masa: s.masa, ikon: 'check', teks: t('nReview', { t: tajuk(j.topikId) }), nota: [obj ? t('objDone', { n: obj }) : '', s.ulasan || ''].filter(Boolean).join(' · '), go: 'exit', topik: j.topikId });
    });
    D.kerja.forEach(function (k) {
      if (k.status === 'menunggu' && !k.ulasan) return;
      out.push({ key: 'k:' + k.id + ':' + k.status + ':' + (k.ulasan || ''), masa: k.masa, ikon: 'book', teks: t('nWork', { t: tajuk(k.topikId), s: t(k.status === 'diterima' ? 'accepted' : k.status === 'baiki' ? 'fix' : 'waiting') }), nota: k.ulasan, go: 'kerja', topik: k.topikId });
    });
    D.tasmie.forEach(function (x) { out.push({ key: 't:' + x.id, masa: x.masa || x.tarikh, ikon: 'mic', teks: t('nTasmie', { t: x.tajuk }), nota: x.catatan, go: 'records' }); });
    D.stamp.forEach(function (s) { if (s.jenis === 'guru') out.push({ key: 's:' + s.id, masa: s.masa, ikon: 'award', teks: t('nStamp', { t: tajuk(s.topikId) }), go: 'passport' }); });
  } else if (D.me.peranan === 'guru') {
    var ada = {};
    D.jawapan.forEach(function (j) { ada[j.userId + '|' + j.ticketId] = j; });
    var ikut = {};
    D.ticket.forEach(function (x) { if (x.status === 'terbit') (ikut[x.topikId] || (ikut[x.topikId] = [])).push(x); });
    D.topik.forEach(function (tp) {
      var tks = ikut[tp.id];
      if (!tks || tp.status !== 'terbit') return;
      eligible(tp, '').forEach(function (u) {
        var masa = '';
        for (var i = 0; i < tks.length; i++) {
          var j = ada[u.id + '|' + tks[i].id];
          if (!j) return;
          if (j.masa > masa) masa = j.masa;
        }
        out.push({ key: 'd:' + u.id + ':' + tp.id + ':' + tks.length, masa: masa, ikon: 'check', teks: t('nDone', { n: u.nama, t: topicTitle(tp) }), nota: className(u.kelasId), go: 'jawapan', topik: tp.id, user: u.id });
      });
    });
    D.kerja.forEach(function (k) {
      if (k.status === 'menunggu' && !k.pending) out.push({ key: 'w:' + k.id, masa: k.masa, ikon: 'book', teks: t('nUpload', { n: studentName(k.userId), t: tajuk(k.topikId) }), go: 'hasil', id: k.id });
    });
  }
  if (D.me.peranan === 'guru') (D.lawatan || []).forEach(function (x) {
    out.push({ key: 'lw:' + x.id, masa: x.masa, ikon: 'star', teks: t(x.jenis === 'masuk' ? 'lwEntered' : 'lwCommented', { n: x.nama }), nota: (x.cop ? '🏷️ ' + t('lwStamp') + (x.komen ? ' · ' : '') : '') + (x.komen || ''), go: 'lawatan' });
  });
  out.sort(function (a, b) { return String(a.masa) < String(b.masa) ? 1 : -1; });
  if (D.me.peranan === 'pelajar') Object.keys(D.homework || {}).forEach(function (id) {
    var tp = by(D.topik, id), hw = D.homework[id];
    if (tp) out.unshift({ key: 'hw:' + id + ':' + hw.tarikh, masa: '', ikon: 'book', teks: t('nHw', { t: topicTitle(tp) }), nota: hw.tarikh ? t('hwDue') + ': ' + hwWhen(hw) : '', go: 'exit', topik: id });
  });
  return out;
}
function copyFallback(txt) {
  var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta);
}
function idTable(k) {
  var kod = (S.data.kod || {})[k.id] || {}, nama = Object.keys(kod);
  if (!nama.length) return '';
  return '<div class="id-table"><div class="row between"><b>' + t('studentIds') + '</b><button class="btn sm" data-a="copyIds" data-v="' + h(k.id) + '">' + t('copyIds') + '</button></div>' +
    '<div class="id-grid">' + nama.map(function (n) {
      return '<span dir="auto">' + h(n) + '</span><b class="num">' + h(kod[n]) + '</b><button class="btn sm" data-a="newId" data-kid="' + h(k.id) + '" data-n="' + h(n) + '" aria-label="' + t('newId') + ' ' + h(n) + '">↻</button>';
    }).join('') + '</div></div>';
}
function seenMap() { return store.get('wkd_seen_' + S.data.me.id, {}); }
function bellPaint(list) {
  var el = document.querySelector('[data-bell]');
  if (!el || !S.data) return;
  var seen = seenMap(), n = (list || notifs()).filter(function (x) { return !seen[x.key]; }).length;
  el.textContent = n > 99 ? '99+' : n;
  el.hidden = !n;
  el.parentNode.classList.toggle('ring', n > 0);
}
/** Selepas data baharu tiba: bunyi dan mesej jika ada pemberitahuan yang belum pernah dilihat. */
function bellCheck() {
  if (!S.data) return;
  var list = notifs(), seen = seenMap(), known = S.known;
  var fresh = known ? list.filter(function (x) { return !known[x.key] && !seen[x.key]; }) : [];
  S.known = {};
  list.forEach(function (x) { S.known[x.key] = 1; });
  bellPaint(list);
  if (fresh.length && !AJ) { toast('🔔 ' + t('newNotif') + ': ' + fresh[0].teks); beep('s_guru'); }
}
function openBell() {
  var list = notifs(), seen = seenMap(), baru = {};
  S.notifList = list.slice(0, 40);
  var now = {};
  list.forEach(function (x) { if (!seen[x.key]) baru[x.key] = 1; now[x.key] = 1; });
  store.set('wkd_seen_' + S.data.me.id, now);
  bellPaint(list);
  modal('<h2>🔔 ' + t('bell') + '</h2><div class="notifs">' + (S.notifList.map(function (x, i) {
    return '<button type="button" class="pick notif' + (baru[x.key] ? ' baru' : '') + '" data-a="notif" data-v="' + i + '"><span class="n-ico">' + ic(x.ikon, 20) + '</span><span class="grow"><b dir="auto">' + h(x.teks) + '</b>' +
      (x.nota ? '<br><span class="small" dir="auto">' + h(x.nota) + '</span>' : '') + (x.masa ? '<br><span class="small muted num">' + h(ymd(x.masa)) + '</span>' : '') + '</span></button>';
  }).join('') || '<p class="empty">' + t('noNotif') + '</p>') + '</div><button class="btn" data-a="close">' + t('close') + '</button>');
}
function openNotif(i) {
  var x = (S.notifList || [])[Number(i)];
  if (!x) return;
  closeModal();
  if (x.go === 'lawatan') return go('lawatan');
  var f = S.forms.review || (S.forms.review = { filter: 'menunggu', kelas: '', id: '', ulasan: '' });
  if (x.go === 'exit' || x.go === 'kerja') return go('topic', { id: x.topik, tab: x.go });
  if (x.go === 'records' || x.go === 'passport') return go(x.go);
  if (x.go === 'hasil') { f.tab = 'kerja'; f.filter = 'menunggu'; f.kelas = ''; f.id = x.id; f.ulasan = (by(S.data.kerja, x.id) || {}).ulasan || ''; return go('review'); }
  f.tab = 'jawapan'; f.state = 'all'; f.kelas = ''; f.topik = x.topik; f.jid = '';
  go('review');
  var mine = S.data.jawapan.filter(function (j) { return j.userId === x.user && j.topikId === x.topik; });
  var first = mine.filter(function (j) { return !(j.jawapan || {}).semakan; })[0] || mine[0];
  if (first) A.ansItem({ dataset: { v: first.id } });
}

/* =====================================================================
   12c. MOD MENGAJAR (paparan skrin untuk guru)
   ===================================================================== */
var AJ = null;
function ajarSteps(tp) {
  var D = S.data, steps = [{ k: 'tajuk', label: t('titleStep') }];
  if (tp.objektif.length) steps.push({ k: 'obj', label: t('objectives') });
  ['nota', 'slaid', 'video', 'game'].forEach(function (jenis, i) {
    D.bahan.filter(function (b) { return b.topikId === tp.id && b.jenis === jenis; }).forEach(function (b) {
      steps.push({ k: 'bahan', b: b, label: b.tajuk || t(['materials', 'slides', 'video', 'game'][i]) });
    });
  });
  D.ticket.filter(function (x) { return x.topikId === tp.id && x.status === 'terbit'; }).forEach(function (tk) {
    var q = tk.jenis === 'kuiz' ? (tk.soalan.senarai || []) : [];
    var nama = t(tk.jenis === 'tasmie' ? 'tasmie' : tk.jenis);
    if (q.length) q.forEach(function (x, i) { steps.push({ k: 'soalan', tk: tk, i: i, n: q.length, label: t('questionN', { n: i + 1 }) }); });
    if (!q.length || tk.soalan.pautan) steps.push({ k: 'tiket', tk: tk, label: nama });
  });
  ((D.soalanLampu || {})[tp.id] || []).forEach(function (x, i) { steps.push({ k: 'lampu', bank: i, q: x.q, a: x.a, label: '🚦 ' + (i + 1) }); });
  steps.push({ k: 'lampu', label: '🚦 ' + t('lampu') });
  if (D.tetapan.langkahWeb !== 'tidak') {
    ((D.interaksi || {})[tp.id] || []).forEach(function (x, i) {
      steps.push({ k: 'ix', pre: true, label: '💬 ' + (x.mode === 'poll' ? '📊' : x.mode === 'cloud' ? '☁️' : '📝') + ' ' + (i + 1), ix: { mode: x.mode, q: x.q, o: (x.o || []).concat(['', '', '', '']).slice(0, 4), live: false, rid: 0 } });
    });
    steps.push({ k: 'ix', label: '💬 ' + t('ixStep'), ix: { mode: 'poll', q: '', o: ['', '', '', ''], live: false, rid: 0 } });
  }
  steps.push({ k: 'tamat', label: t('endStep') });
  return steps;
}
function ajarHtml(s) {
  var tp = AJ.tp;
  if (s.k === 'lampu' && s.q !== undefined) {
    return '<div class="aj-q" data-ans="' + h(s.a) + '"><p class="aj-kicker">🚦 ' + t('lampu') + ' ' + (s.bank + 1) + '</p><h2 class="aj-ask" dir="auto">' + h(s.q) + '</h2>' +
      '<div class="aj-opts lamps">' + lampButtons(s.a ? 'ajarPick' : 'ajarLampu') + '</div>' +
      (s.a ? '<button type="button" class="btn gold" data-a="ajarAns">' + t('showAns') + '</button><p class="aj-answer" hidden>✓ ' + h(ansName(s.a)) + '</p>'
        : '<p class="small muted">' + t('correctIs') + ':</p><div class="row aj-center-row"><button type="button" class="btn ok" data-a="lampuJawab" data-v="Betul">🟢 ' + t('lBetul') + '</button><button type="button" class="btn bad" data-a="lampuJawab" data-v="Salah">🔴 ' + t('lSalah') + '</button></div>') +
      '<div class="aj-res"></div></div>';
  }
  if (s.k === 'lampu') {
    return '<div class="aj-q" data-ans=""><h2 class="aj-ask">🚦 ' + t('lampu') + '</h2><p class="muted">' + t('lampuHint') + '</p>' +
      '<textarea class="aj-teks" dir="auto" maxlength="300" rows="2" aria-label="' + t('lampu') + '">' + h(store.get('wkd_lampu_' + tp.id, '')) + '</textarea>' +
      '<div class="row aj-center-row"><button type="button" class="btn pri" data-a="lampuHantar">' + t('sendQ') + '</button><button type="button" class="btn" data-a="lampuBaru">' + t('newQ') + '</button></div>' +
      '<div class="aj-opts lamps">' + lampButtons('ajarLampu') + '</div><p class="small muted">' + t('correctIs') + ':</p>' +
      '<div class="row aj-center-row"><button type="button" class="btn ok" data-a="lampuJawab" data-v="Betul">🟢 ' + t('lBetul') + '</button><button type="button" class="btn bad" data-a="lampuJawab" data-v="Salah">🔴 ' + t('lSalah') + '</button></div>' +
      '<div class="aj-res"></div></div>';
  }
  if (s.k === 'tajuk') {
    return '<div class="aj-center">' + draftWarn(tp) + '<p class="aj-kicker">' + t('topicN', { n: number(tp) }) + '</p><h1 class="aj-title" dir="auto">' + h(topicTitle(tp)) + '</h1>' +
      (tp.tajuk.ar && lang !== 'ar' ? '<p class="aj-ar" dir="rtl">' + h(tp.tajuk.ar) + '</p>' : '') + joinCard() + '<p class="num" data-clock>' + clockText() + '</p></div>';
  }
  if (s.k === 'ix') return ixHtml();
  if (s.k === 'web') {
    return '<div class="stack aj-web"><h2 class="aj-h">🌐 ' + t('webStep') + '</h2><label class="f">' + t('webAskT') + '<input type="url" class="aj-url" inputmode="url" placeholder="https://" value="' + h(AJ.webUrl) + '"></label>' +
      '<div><button type="button" class="btn pri" data-a="ajarWeb">📡 ' + t('showClass') + '</button></div><div class="aj-webout">' + webShow(AJ.webUrl) + '</div></div>';
  }
  if (s.k === 'obj') {
    return '<h2 class="aj-h">' + ic('target', 28) + t('objectives') + '</h2><p class="muted">' + t('tapObj') + '</p><div class="aj-list">' + tp.objektif.map(function (o, i) {
      return '<button type="button" class="pick aj-obj" data-a="ajarTick" aria-pressed="false"><span class="aj-num num">' + (i + 1) + '</span><span class="grow" dir="auto">' + h(o) + '</span><span class="aj-tick">✓</span></button>';
    }).join('') + '</div>';
  }
  if (s.k === 'bahan') return '<div class="aj-media">' + (material(s.b) || emptyBox()) + '</div>';
  if (s.k === 'soalan') {
    var q = s.tk.soalan.senarai[s.i];
    var opts = q.type === 'tf' ? [['Betul', t('true')], ['Salah', t('false')]] : q.type === 'fill' ? [] : (q.options || []).filter(Boolean).map(function (o) { return [o, o]; });
    var has = q.answer !== undefined && String(q.answer) !== '';
    var shown = q.type === 'tf' ? t(q.answer === 'Salah' ? 'false' : 'true') : q.answer;
    return '<div class="aj-q" data-ans="' + h(has ? q.answer : '') + '"><p class="aj-kicker">' + t('questionN', { n: s.i + 1 }) + ' / ' + s.n + '</p><h2 class="aj-ask" dir="auto">' + h(q.q) + '</h2>' + embedBox(q.url) +
      (q.type === 'tf' ? '<div class="aj-opts lamps">' + lampButtons('ajarPick') + '</div>'
        : '<div class="aj-opts">' + opts.map(function (o) { return '<button type="button" class="chip aj-opt" data-a="ajarPick" data-v="' + h(o[0]) + '" dir="auto">' + h(o[1]) + '</button>'; }).join('') + '</div>') +
      (has ? '<button type="button" class="btn gold" data-a="ajarAns">' + t('showAns') + '</button><p class="aj-answer" dir="auto" hidden>✓ ' + h(shown) + '</p>' : '') + '<div class="aj-res"></div></div>';
  }
  if (s.k === 'tiket') {
    var tk = s.tk, body;
    if (isPass(tk) && tk.soalan.medan) body = (tk.soalan.medan || []).map(function (m, i) { return step(m, i, '', passText(tk).step); }).join('');
    else if (tk.jenis === 'kuiz') body = embedBox(tk.soalan.pautan) || emptyBox();
    else body = ticketFields(tk, {}, 'ro', true);
    return '<div class="aj-ticket">' + (isPass(tk) ? passCard(tk, body, '', '') : '<article class="pass"><header><span>' + t(tk.jenis === 'tasmie' ? 'tasmie' : tk.jenis) + '</span></header><div class="body stack">' + body + '</div></article>') + '<div class="tk-out stack" style="margin-top:14px"></div></div>';
  }
  return '<div class="aj-center"><p class="aj-big">🎉</p><h1 class="aj-title">' + t('endTeach') + '</h1><button type="button" class="btn gold" data-a="ajarCheer">' + t('cheerBtn') + '</button></div>';
}
function openAjar(id) {
  var tp = by(S.data.topik, id);
  if (!tp || role() === 'pelajar') return;
  closeAjar(true);
  // Hentikan video di halaman belakang
  var m = $('main'); if (m) { m.innerHTML = ''; m.__sig = m.__h = null; }
  var el = document.createElement('div');
  el.id = 'ajar';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', t('teach'));
  AJ = { tp: tp, i: 0, el: el, sid: uid(), bankAns: {}, ticks: {}, shown: {}, round: 0, teks: '', webUrl: '', ikut: '', pilih: '', lampuAns: '', r: {}, hadir: 0, nama: false };
  AJ.steps = ajarSteps(tp);
  el.innerHTML = '<header class="aj-top"><b class="grow" dir="auto">' + h(topicTitle(tp)) + '</b><span class="aj-live' + (tp.status === 'terbit' ? '' : ' off') + '">' + (tp.status === 'terbit' ? '📡 ' + t('liveN', { n: 0 }) : '⚠️ ' + t('notLive')) + '</span><span class="num aj-count"></span>' +
    '<button type="button" class="btn sm" data-a="ajarGo" data-v="0" aria-label="QR">📱<span class="aj-txt"> QR</span></button><button type="button" class="btn sm" data-a="ajarFull" aria-label="' + t('fullScreen') + '">⛶<span class="aj-txt"> ' + t('fullScreen') + '</span></button><button type="button" class="btn sm bad" data-a="ajarClose" aria-label="' + t('close') + '">✕<span class="aj-txt"> ' + t('close') + '</span></button></header>' +
    '<div class="aj-body"></div><nav class="aj-bar"><button type="button" class="btn aj-prev" data-a="ajarPrev">◀ ' + t('prevAct') + '</button><div class="aj-tabs" role="tablist">' +
    AJ.steps.map(function (s, i) { return '<button type="button" role="tab" class="chip" data-a="ajarGo" data-v="' + i + '">' + (i + 1) + '. ' + h(s.label) + '</button>'; }).join('') +
    '</div>' + (S.data.tetapan.butangPilih === 'tidak' ? '' : '<button type="button" class="btn gold aj-pick" data-a="pkBuka">🎯 ' + t('pickName') + '</button>') + '<button type="button" class="btn pri aj-next" data-a="ajarNext"></button></nav>';
  document.body.appendChild(el);
  document.body.classList.add('mengajar');
  ajarGo(0);
  siarTick();
  fullScreen(true);
  el.querySelector('.aj-next').focus();
}
function ajarGo(i) {
  if (!AJ || i < 0 || i >= AJ.steps.length) return;
  var body = AJ.el.querySelector('.aj-body');
  if (i !== AJ.i) { ajarRekod(); if (AJ.ikut) ajarIkut(''); }
  // Video dibuang apabila ditinggalkan supaya bunyinya berhenti
  var lama = body.querySelector('[data-step="' + AJ.i + '"]');
  if (lama && i !== AJ.i && AJ.steps[AJ.i].k === 'bahan' && AJ.steps[AJ.i].b.jenis === 'video') lama.remove();
  AJ.i = i;
  if (!body.querySelector('[data-step="' + i + '"]')) {
    var d = document.createElement('section');
    d.className = 'aj-step'; d.dataset.step = i; d.innerHTML = ajarHtml(AJ.steps[i]);
    body.appendChild(d);
  }
  Array.prototype.forEach.call(body.children, function (x) { x.hidden = Number(x.dataset.step) !== i; });
  body.scrollTop = 0;
  Array.prototype.forEach.call(AJ.el.querySelectorAll('.aj-tabs button'), function (b, n) {
    b.setAttribute('aria-pressed', n === i); b.setAttribute('aria-selected', n === i);
    if (n === i && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center' });
  });
  AJ.el.querySelector('.aj-count').textContent = (i + 1) + ' / ' + AJ.steps.length;
  AJ.el.querySelector('.aj-prev').disabled = i === 0;
  AJ.el.querySelector('.aj-next').textContent = i === AJ.steps.length - 1 ? t('close') + ' ✓' : t('nextAct') + ' ▶';
  if (AJ.steps[i].k === 'tamat') play('cheer');
  AJ.r = {};
  var sx = AJ.steps[i];
  if (sx.k === 'ix' && sx.pre && !sx.ix.live) { sx.ix.live = true; sx.ix.rid = ++AJ.round; var el = body.querySelector('[data-step="' + i + '"]'); if (el) el.innerHTML = ixHtml(); }
  ajarHasil();
  siarHantar();
}
function closeAjar(diam) {
  if (!AJ) return;
  pkTutup();
  clearTimeout(AJ.timer);
  ajarRekod();
  if (S.token) call('siarGuru', { sid: AJ.sid, tamat: true }).catch(function () {});
  AJ.el.remove(); AJ = null;
  document.body.classList.remove('mengajar');
  fullScreen(false);
  if (diam !== true) { var m = $('main'); if (m) m.__sig = null; render(); }
}
/** Sesetengah pelayar menyekat skrin penuh di dalam bingkai Apps Script; paparan tetap memenuhi tetingkap. */
function fullScreen(on) {
  try {
    var p = on ? document.documentElement.requestFullscreen && document.documentElement.requestFullscreen()
      : document.fullscreenElement && document.exitFullscreen();
    if (p && p.catch) p.catch(function () {});
  } catch (e) {}
}
function lampuReset(box) {
  ajarRekod();
  AJ.round++; AJ.lampuAns = ''; AJ.r = {}; box.dataset.ans = '';
  Array.prototype.forEach.call(box.querySelectorAll('.aj-opt'), function (b) { b.classList.remove('betul', 'salah'); });
  ajarHasil(); siarHantar();
}
function ajarPick(el) {
  var box = el.closest('.aj-q'), ans = String(box.dataset.ans).trim().toLowerCase();
  if (!ans) return;
  if (el.dataset.v.trim().toLowerCase() === ans) { ajarReveal(box); play('cheer'); confetti(el); }
  else { el.classList.add('salah'); beep('err'); }
}
function ajarReveal(box) {
  var ans = String(box.dataset.ans).trim().toLowerCase();
  Array.prototype.forEach.call(box.querySelectorAll('.aj-opt'), function (b) { b.classList.toggle('betul', b.dataset.v.trim().toLowerCase() === ans); });
  var p = box.querySelector('.aj-answer'); if (p) p.hidden = false;
  if (AJ) { AJ.shown[AJ.i] = 1; siarHantar(); ajarRekod(); }
}
function lampButtons(act) {
  return [['Betul', 'hijau', '🟢', 'lBetul'], ['Salah', 'merah', '🔴', 'lSalah'], ['?', 'oren', '🟠', 'lTidak']].map(function (x) {
    return '<button type="button" class="chip aj-opt lamp ' + x[1] + '" data-a="' + act + '" data-v="' + x[0] + '"><span class="bulb"></span><span>' + t(x[3]) + '</span><b class="num n"></b></button>';
  }).join('');
}

/* ---------- siaran: sisi guru ---------- */
function siarState() {
  var s = AJ.steps[AJ.i], d = { sid: AJ.sid, topikId: AJ.tp.id, k: s.k, ticks: Object.keys(AJ.ticks).filter(function (n) { return AJ.ticks[n]; }).map(Number) };
  if (s.b) d.bahanId = s.b.id;
  if (s.k === 'web') d.teks = AJ.webUrl;
  if (s.k === 'ix' && ixS().live) { d.qid = 'ix:' + ixS().rid; d.teks = [ixS().mode, ixS().q].concat(ixS().mode === 'poll' ? ixS().o.filter(Boolean) : []).join('|'); }
  if (AJ.ikut) d.ikut = AJ.ikut;
  if (AJ.pilih) d.pilih = AJ.pilih;
  if (s.k === 'tiket') d.qid = 'tk:' + s.tk.id;
  if (s.tk) { d.tkId = s.tk.id; d.i = s.i || 0; }
  if (s.k === 'soalan') { d.qid = s.tk.id + ':' + s.i; if (AJ.shown[AJ.i]) d.jawapan = String(s.tk.soalan.senarai[s.i].answer); }
  if (s.k === 'lampu' && s.q !== undefined) { d.qid = 'lampu:b' + s.bank; d.teks = s.q; d.jawapan = AJ.shown[AJ.i] ? s.a : (AJ.bankAns[s.bank] || ''); }
  else if (s.k === 'lampu') { d.qid = 'lampu:' + AJ.round; d.teks = AJ.teks; d.jawapan = AJ.lampuAns; }
  return d;
}
function siarHantar() {
  if (!AJ || AJ.tp.status !== 'terbit') return;
  if (AJ.busy) { AJ.dirty = true; return; }
  var me = AJ;
  me.busy = true; me.dirty = false;
  var d = siarState(), i = me.i, round = me.round;
  call('siarGuru', d).then(function (r) {
    me.busy = false;
    if (AJ !== me) return;
    if (r.ok && r.data.r && i === me.i && round === me.round) {
      me.r = r.data.r; me.hadir = r.data.hadir;
      me.el.querySelector('.aj-live').textContent = '📡 ' + t('liveN', { n: me.hadir });
      ajarHasil();
    }
    if (me.dirty) siarHantar();
  }, function () { me.busy = false; });
}
function siarTick() {
  if (!AJ) return;
  siarHantar();
  AJ.timer = setTimeout(siarTick, 3000);
}
/** Kiraan jawapan pelajar pada skrin guru. Nama disembunyikan kecuali ditekan. */
function ajarHasil() {
  if (!AJ) return;
  var s = AJ.steps[AJ.i], step = AJ.el.querySelector('.aj-step[data-step="' + AJ.i + '"]');
  if (!step || (s.k !== 'soalan' && s.k !== 'lampu' && s.k !== 'ix' && s.k !== 'tiket')) return;
  if (s.k === 'ix') return ixHasil(step);
  if (s.k === 'tiket') return tkHasil(step);
  var ids = Object.keys(AJ.r), box = step.querySelector('.aj-res');
  var kira = {};
  ids.forEach(function (id) { var v = AJ.r[id]; (kira[v] = kira[v] || []).push(studentName(id)); });
  Array.prototype.forEach.call(step.querySelectorAll('.aj-opt'), function (b) {
    var n = (kira[b.dataset.v] || []).length, el = b.querySelector('.n');
    if (!el) { el = document.createElement('b'); el.className = 'num n'; b.appendChild(el); }
    el.textContent = ids.length ? n : '';
  });
  var label = function (v) { return v === '?' ? t('dontKnow') : v === 'Betul' ? t('lBetul') : v === 'Salah' ? t('lSalah') : v; };
  var q = s.k === 'soalan' ? s.tk.soalan.senarai[s.i] : null, lain = q && q.type !== 'tf';
  var html = '<div class="row aj-center-row"><b>' + t('answeredN', { n: ids.length }) + '</b>' + (ids.length ? '<button type="button" class="btn sm" data-a="ajarNama" aria-pressed="' + AJ.nama + '">' + t('showNames') + '</button>' : '') + '</div>';
  if (lain && kira['?']) html += '<p>🟠 ' + t('dontKnow') + ': <b class="num">' + kira['?'].length + '</b></p>';
  if (q && q.type === 'fill' && ids.length) html += '<div class="chips aj-center-row">' + Object.keys(kira).filter(function (v) { return v !== '?'; }).map(function (v) { return '<span class="badge b-pri" dir="auto">' + h(v) + ' × ' + kira[v].length + '</span>'; }).join('') + '</div>';
  if (AJ.nama) html += '<div class="aj-names">' + Object.keys(kira).map(function (v) { return '<p><b dir="auto">' + h(label(v)) + ':</b> ' + h(kira[v].join(', ')) + '</p>'; }).join('') + '</div>';
  if (box.__h !== html) { box.__h = html; box.innerHTML = html; }
}


/* ---------- langkah Interaksi: poll, word cloud, whiteboard ---------- */
function ixS() { return AJ.steps[AJ.i].ix; }
function ixRedraw() {
  var step = AJ.el.querySelector('.aj-step[data-step="' + AJ.i + '"]');
  if (step) { step.innerHTML = ixHtml(); ajarHasil(); }
}
function ixRead() {
  var step = AJ.el.querySelector('.aj-step[data-step="' + AJ.i + '"]'); if (!step) return;
  var q = step.querySelector('.ix-q'); if (q) ixS().q = q.value.trim().replace(/\|/g, '/').slice(0, 100);
  Array.prototype.forEach.call(step.querySelectorAll('.ix-o'), function (x, n) { ixS().o[n] = x.value.trim().replace(/\|/g, '/').slice(0, 40); });
}
function ixHtml() {
  var x = ixS();
  var modes = [['poll', 'ixPoll', '📊'], ['cloud', 'ixCloud', '☁️'], ['board', 'ixBoard', '📝']];
  return '<div class="aj-q aj-ix stack"><h2 class="aj-h">💬 ' + t('ixStep') + '</h2><div class="chips">' + modes.map(function (m) {
    return '<button type="button" class="chip" data-a="ixMode" data-v="' + m[0] + '" aria-pressed="' + (x.mode === m[0]) + '">' + m[2] + ' ' + t(m[1]) + '</button>';
  }).join('') + '</div>' +
    '<label class="f">' + t('ixQ') + '<textarea class="ix-q" dir="auto" maxlength="100" rows="2"' + (x.live ? ' readonly' : '') + '>' + h(x.q) + '</textarea></label>' +
    (x.mode === 'poll' ? x.o.map(function (o, n) { return '<input class="ix-o" dir="auto" maxlength="40" value="' + h(o) + '" placeholder="' + t('ixOpt') + ' ' + 'ABCD'.charAt(n) + '" aria-label="' + t('ixOpt') + ' ' + 'ABCD'.charAt(n) + '"' + (x.live ? ' readonly' : '') + '>'; }).join('') : '') +
    '<div class="row">' + (x.live ? '<span class="badge b-ok">📡 ' + t('ixLive') + '</span><button type="button" class="btn" data-a="ixBaru">' + t('ixNew') + '</button>'
      : '<button type="button" class="btn pri" data-a="ixKirim">📡 ' + t('ixSend') + '</button>') + '</div>' +
    '<div class="aj-res ix-out"></div></div>';
}
/** Jawapan exit ticket semasa Mod Mengajar: disembunyi sehingga guru tekan 'Tunjuk jawapan'; nama disembunyi sehingga 'Unhide names'. */
function tkHasil(step) {
  var box = step.querySelector('.tk-out'); if (!box) return;
  var ids = Object.keys(AJ.r), tunjuk = (AJ.tunjuk = AJ.tunjuk || {})[AJ.i], html;
  if (!ids.length) html = '<p class="muted aj-center-row">' + t('tkNone') + '</p>';
  else {
    html = '<div class="row aj-center-row"><b>' + t('answeredN', { n: ids.length }) + '</b>' +
      '<button type="button" class="btn sm gold" data-a="tkTunjuk" aria-pressed="' + !!tunjuk + '">' + t(tunjuk ? 'tkHide' : 'tkShow') + '</button>' +
      (tunjuk ? '<button type="button" class="btn sm" data-a="ajarNama" aria-pressed="' + !!AJ.nama + '">' + t(AJ.nama ? 'hideNames' : 'unhideNames') + '</button>' : '') + '</div>';
    if (!tunjuk) html += '<p class="muted aj-center-row">🔒 ' + t('tkHeld', { n: ids.length }) + '</p>';
    else html += '<div class="ix-board">' + ids.map(function (id, i) {
      return '<div class="ix-note n' + (i % 5) + '" dir="auto">' + h(AJ.r[id]) + (AJ.nama ? '<small>' + h(studentName(id)) + '</small>' : '') + '</div>';
    }).join('') + '</div>';
  }
  if (box.__h !== html) { box.__h = html; box.innerHTML = html; }
}
function tkRingkas(tk, jw) {
  var r = '';
  if (jw.medan) r = jw.medan.join(' · ');
  else if (jw.belajar !== undefined) r = jw.belajar + (jw.keliru ? ' / ' + jw.keliru : '');
  else if (jw.ayat !== undefined) r = jw.ayat;
  else if (jw.skala !== undefined) r = jw.skala + (jw.ulasan ? ' ' + jw.ulasan : '');
  else if (jw.tajuk !== undefined) r = jw.tajuk + (jw.bahagian ? ' ' + jw.bahagian : '');
  return String(r).replace(/\|/g, '/').slice(0, 300);
}
function ixHasil(step) {
  var box = step.querySelector('.aj-res'); if (!box) return;
  var x = ixS(), ids = Object.keys(AJ.r), html = '';
  if (!x.live) html = '';
  else if (!ids.length) html = '<p class="muted">' + t('ixNoAns') + '</p>';
  else if (x.mode === 'poll') {
    var opts = x.o.filter(Boolean), kira = {};
    ids.forEach(function (id) { var v = AJ.r[id]; (kira[v] = kira[v] || []).push(studentName(id)); });
    html = opts.map(function (o) {
      var n = (kira[o] || []).length, p = Math.round(n / ids.length * 100);
      return '<div class="ix-bar"><span dir="auto">' + h(o) + '</span><div class="ix-track"><i style="width:' + p + '%"></i></div><b class="num">' + n + '</b></div>' + (AJ.nama && n ? '<p class="small muted" dir="auto">' + h(kira[o].join(', ')) + '</p>' : '');
    }).join('');
  } else if (x.mode === 'cloud') {
    var w = {}, maks = 1;
    ids.forEach(function (id) {
      String(AJ.r[id]).split(/[,;\n]+/).slice(0, 3).forEach(function (a) {
        a = a.trim().slice(0, 40); if (!a) return;
        var k = a.toLowerCase(); w[k] = w[k] || { t: a, n: 0 }; w[k].n++; if (w[k].n > maks) maks = w[k].n;
      });
    });
    html = '<div class="ix-cloud">' + Object.keys(w).map(function (k, i) {
      var s = 1 + 2.2 * (w[k].n / maks);
      return '<span class="ix-w c' + (i % 6) + '" style="font-size:' + s.toFixed(2) + 'rem" dir="auto">' + h(w[k].t) + (w[k].n > 1 ? ' <sup>' + w[k].n + '</sup>' : '') + '</span>';
    }).join(' ') + '</div>';
  } else {
    html = '<div class="ix-board">' + ids.map(function (id, i) {
      return '<div class="ix-note n' + (i % 5) + '" dir="auto">' + h(AJ.r[id]) + (AJ.nama ? '<small>' + h(studentName(id)) + '</small>' : '') + '</div>';
    }).join('') + '</div>';
  }
  if (x.live && ids.length) html = '<div class="row aj-center-row"><b>' + t('answeredN', { n: ids.length }) + '</b><button type="button" class="btn sm" data-a="ajarNama" aria-pressed="' + AJ.nama + '">' + t('showNames') + '</button></div>' + html;
  if (box.__h !== html) { box.__h = html; box.innerHTML = html; }
}
function ixSiswa(s) {
  if (!s.qid || !s.teks) return '<div class="aj-center"><p class="aj-big">💬</p><p>' + t('ixWait') + '</p></div>';
  var p = s.teks.split('|'), mode = p[0], q = p[1] || '', opts = p.slice(2);
  var body = mode === 'poll' ? '<div class="aj-opts">' + opts.map(function (o) { return '<button type="button" class="chip aj-opt" data-a="siarPilih" data-v="' + h(o) + '" dir="auto">' + h(o) + '</button>'; }).join('') + '</div>'
    : mode === 'cloud' ? '<div class="row aj-center-row"><input class="siar-isi" dir="auto" maxlength="60" placeholder="' + t('ixCloudPh') + '" aria-label="' + h(q) + '"><button type="button" class="btn pri" data-a="siarIsi">' + t('send1') + '</button></div>'
      : '<div class="stack"><textarea class="siar-isi" dir="auto" maxlength="120" rows="3" placeholder="' + t('ixBoardPh') + '" aria-label="' + h(q) + '"></textarea><button type="button" class="btn pri" data-a="siarIsi">' + t('send1') + '</button></div>';
  return '<div class="aj-q"><p class="aj-kicker">💬 ' + t(mode === 'poll' ? 'ixPoll' : mode === 'cloud' ? 'ixCloud' : 'ixBoard') + '</p><h2 class="aj-ask" dir="auto">' + h(q) + '</h2>' + body + '<p class="siar-status" aria-live="polite"></p></div>';
}

/* ---------- siaran: sisi pelajar ---------- */
var SP = { kunci: '', s: null, saya: '', pick: {}, buka: false, tutupSid: '', timer: null, jalan: false, sig: '', el: null, pill: null };
function siarRun(k, d) {
  return new Promise(function (ok, fail) { WKD.siar(k, d || {}).then(ok, fail); });
}
function siarMula() {
  if (!S.data || S.data.me.peranan !== 'pelajar' || SP.jalan) return;
  SP.jalan = true;
  siarPoll();
}
function siarJadual(cepat) {
  clearTimeout(SP.timer);
  // Semasa mengajar: setiap ~3 saat. Di luar itu: setiap ~10 saat sahaja.
  SP.timer = setTimeout(siarPoll, cepat !== undefined ? cepat : (SP.s ? 2800 : 9000) + Math.random() * 1200);
}
function siarPoll() {
  if (!S.data || S.data.me.peranan !== 'pelajar') { siarHenti(); return; }
  if (document.hidden) return siarJadual(4000);
  if (!SP.kunci) {
    return call('siarMasuk').then(function (r) {
      if (r.ok) { SP.kunci = r.data.kunci; siarJadual(0); } else siarJadual(20000);
    }, function () { siarJadual(20000); });
  }
  var s = SP.s, d = {};
  if (s && s.qid && SP.pick[s.sid + s.qid] && SP.saya !== SP.pick[s.sid + s.qid]) d = { qid: s.qid, v: SP.pick[s.sid + s.qid] };
  siarRun(SP.kunci, d).then(function (r) {
    if (!S.data) return;
    if (!r.ok) { if (r.code === 'KUNCI') SP.kunci = ''; return siarJadual(5000); }
    SP.s = r.data.siar || null; SP.saya = r.data.saya || '';
    if (!SP.s) siarTutup();
    else if (SP.tutupSid !== SP.s.sid && !SP.buka) siarBuka();
    siarPil();
    siarPaint();
    pkUmum(SP.s);
    siarJadual();
  }, function () { siarJadual(6000); });
}
function siarPil() {
  var perlu = SP.s && !SP.buka;
  if (perlu && !SP.pill) {
    SP.pill = document.createElement('button');
    SP.pill.type = 'button'; SP.pill.className = 'btn pri siar-pill'; SP.pill.dataset.a = 'siarSertai';
    document.body.appendChild(SP.pill);
  }
  if (perlu) SP.pill.textContent = '📺 ' + t('teaching') + ' — ' + t('join');
  if (!perlu && SP.pill) { SP.pill.remove(); SP.pill = null; }
}
function siarBuka() {
  if (SP.buka) return;
  SP.buka = true; SP.sig = '';
  closeModal();
  var m = $('main'); if (m) { m.innerHTML = ''; m.__sig = m.__h = null; }
  SP.el = document.createElement('div');
  SP.el.id = 'siaran';
  SP.el.innerHTML = '<header class="aj-top"><b class="grow" dir="auto"></b><span class="aj-live">📡</span><button type="button" class="btn sm" data-a="siarKeluar">✕ ' + t('leave') + '</button></header><div class="aj-body"></div>';
  document.body.appendChild(SP.el);
  document.body.classList.add('mengajar');
  beep('s_guru');
}
function siarTutup() {
  if (!SP.buka) return;
  SP.buka = false; SP.el.remove(); SP.el = null; SP.sig = '';
  if (!AJ) document.body.classList.remove('mengajar');
  var m = $('main'); if (m) m.__sig = null;
  render();
}
function siarHenti() {
  clearTimeout(SP.timer); SP.jalan = false; SP.s = null; SP.kunci = ''; SP.pick = {};
  if (SP.el) { SP.el.remove(); SP.el = null; SP.buka = false; document.body.classList.remove('mengajar'); }
  siarPil();
}
/** Lukis paparan pelajar. Kandungan hanya dibina semula apabila guru bertukar langkah. */
function siarPaint() {
  var s = SP.s;
  if (!SP.buka || !s || !S.data) return;
  var D = S.data, tp = by(D.topik, s.topikId), b = s.bahanId && by(D.bahan, s.bahanId), tk = s.tkId && by(D.ticket, s.tkId);
  if (!tp || (s.bahanId && !b) || (s.tkId && !tk)) {
    if (SP.minta !== s.sid + s.tkId + s.bahanId) { SP.minta = s.sid + s.tkId + s.bahanId; refresh(); }
    return;
  }
  var j = tk && D.jawapan.filter(function (x) { return x.ticketId === tk.id; })[0];
  var f = tk && !j ? answerForm(tk.id) : null;
  var sig = [s.sid, s.k, s.bahanId, s.tkId, s.i, s.qid, s.teks, s.ikut, j ? 1 : 0, f ? (f.skala || '') + (f.fail ? f.fail.nama : '') : '', lang].join('|');
  SP.el.querySelector('.aj-top b').textContent = topicTitle(tp);
  var body = SP.el.querySelector('.aj-body');
  if (sig !== SP.sig) {
    SP.sig = sig;
    body.innerHTML = '<section class="aj-step">' + siarHtml(s, tp, b, tk, j, f) + '</section>';
    body.scrollTop = 0;
  }
  // Bahagian yang berubah tanpa membina semula
  Array.prototype.forEach.call(body.querySelectorAll('.aj-obj'), function (el, i) { el.classList.toggle('on', s.ticks.indexOf(i) >= 0); });
  var box = body.querySelector('.aj-q');
  if (box && s.qid) {
    var mine = SP.saya || SP.pick[s.sid + s.qid] || '', ans = String(s.jawapan || '');
    var sama = function (a, c) { return String(a).trim().toLowerCase() === String(c).trim().toLowerCase(); };
    Array.prototype.forEach.call(box.querySelectorAll('.aj-opt'), function (el) {
      el.classList.toggle('pilih', el.dataset.v === mine);
      el.classList.toggle('betul', !!ans && sama(el.dataset.v, ans));
      el.disabled = !!ans;
    });
    var st = box.querySelector('.siar-status');
    st.textContent = ans ? t('correctIs') + ': ' + (ans === 'Betul' ? t('lBetul') : ans === 'Salah' ? t('lSalah') : ans) + (mine ? (sama(mine, ans) ? '  🎉' : '') : '')
      : mine ? (SP.saya === mine ? t('answerSent') : t('saving')) : t('pickOne');
  }
}
function siarHtml(s, tp, b, tk, j, f) {
  if (s.ikut && urlOk(s.ikut)) {
    return '<div class="stack siar-ikut"><h2 class="aj-h">📡 ' + t('followStudent') + '</h2><a class="btn pri full" target="_blank" rel="noopener" href="' + h(s.ikut) + '">↗ ' + t('openSite') + '</a>' + webShow(s.ikut) + '</div>';
  }
  if (s.k === 'obj') {
    return '<h2 class="aj-h">' + ic('target', 24) + t('objectives') + '</h2><div class="aj-list">' + tp.objektif.map(function (o, i) {
      return '<div class="pick aj-obj"><span class="aj-num num">' + (i + 1) + '</span><span class="grow" dir="auto">' + h(o) + '</span><span class="aj-tick">✓</span></div>';
    }).join('') + '</div>';
  }
  if (s.k === 'bahan') return '<div class="aj-media">' + (material(b) || emptyBox()) + '</div>';
  if (s.k === 'soalan') {
    var q = (tk.soalan.senarai || [])[s.i] || {}, n = (tk.soalan.senarai || []).length;
    var opts = q.type === 'mcq' || !q.type ? (q.options || []).filter(Boolean) : [];
    var lengkap = f && (tk.soalan.senarai || []).every(function (x, i) { return String((f.pilihan || [])[i] || '').trim(); });
    var akhir = s.i === n - 1 && !j ? (lengkap ? '<button type="button" class="btn pri full" data-a="answer" data-v="' + h(tk.id) + '">' + t('submitQuiz') + '</button>'
      : '<button type="button" class="btn full" data-a="siarTiket" data-v="' + h(tp.id) + '">' + t('openTicketBtn') + '</button>') : '';
    return '<div class="aj-q"><p class="aj-kicker">' + t('questionN', { n: s.i + 1 }) + ' / ' + n + '</p><h2 class="aj-ask" dir="auto">' + h(q.q) + '</h2>' + embedBox(q.url) +
      (q.type === 'tf' ? '<div class="aj-opts lamps">' + lampButtons('siarPilih') + '</div>'
        : (q.type === 'fill' ? '<div class="row aj-center-row"><input class="siar-isi" dir="auto" maxlength="200" aria-label="' + h(q.q) + '"><button type="button" class="btn pri" data-a="siarIsi">' + t('send1') + '</button></div>'
          : '<div class="aj-opts">' + opts.map(function (o) { return '<button type="button" class="chip aj-opt" data-a="siarPilih" data-v="' + h(o) + '" dir="auto">' + h(o) + '</button>'; }).join('') + '</div>') +
          '<button type="button" class="chip aj-opt tak" data-a="siarPilih" data-v="?">🟠 ' + t('dontKnow') + '</button>') +
      '<p class="siar-status" aria-live="polite"></p>' + akhir + '</div>';
  }
  if (s.k === 'lampu') {
    return '<div class="aj-q"><h2 class="aj-ask" dir="auto">' + h(s.teks || '🚦 ' + t('lampu')) + '</h2><div class="aj-opts lamps">' + lampButtons('siarPilih') + '</div><p class="siar-status" aria-live="polite"></p></div>';
  }
  if (s.k === 'tiket') {
    var body = j ? answeredView(tk, j) : ticketFields(tk, f, 'ans_' + tk.id);
    var btn = j ? '' : '<button type="button" class="btn pri full" data-a="answer" data-v="' + h(tk.id) + '">' + t('submit') + '</button>';
    loadClip(tk);
    return '<div class="aj-ticket">' + (isPass(tk) ? passCard(tk, body, btn, '') : '<article class="pass"><header><span>' + t(tk.jenis === 'tasmie' ? 'tasmie' : tk.jenis) + '</span></header><div class="body stack">' + body + '</div>' + (btn ? '<div class="stub">' + btn + '</div>' : '') + '</article>') + '</div>';
  }
  if (s.k === 'tamat') return '<div class="aj-center"><p class="aj-big">🎉</p><h1 class="aj-title">' + t('endTeach') + '</h1></div>';
  if (s.k === 'ix') return ixSiswa(s);
  if (s.k === 'web') return webShow(s.teks) || '<div class="aj-center"><p class="aj-big">🌐</p><p>' + t('webWait') + '</p></div>';
  return '<div class="aj-center">' + LOGO + '<p class="aj-kicker">' + t('topicN', { n: number(tp) }) + '</p><h1 class="aj-title" dir="auto">' + h(topicTitle(tp)) + '</h1>' +
    (tp.tajuk.ar && lang !== 'ar' ? '<p class="aj-ar" dir="rtl">' + h(tp.tajuk.ar) + '</p>' : '') + '</div>';
}
function siarPilih(v) {
  var s = SP.s; if (!s || !s.qid || s.jawapan) return;
  SP.pick[s.sid + s.qid] = v; SP.saya = '';
  // Jawapan kuiz turut diisikan pada tiket, supaya boleh dihantar untuk disemak
  if (s.k === 'soalan' && v !== '?') {
    var f = answerForm(s.tkId); (f.pilihan || (f.pilihan = []))[s.i] = v;
    var copy = {}; Object.keys(f).forEach(function (k) { if (k !== 'fail') copy[k] = f[k]; });
    store.set('wkd_ans_' + s.tkId + '_' + S.data.me.id, copy);
    if (s.i === ((by(S.data.ticket, s.tkId) || { soalan: {} }).soalan.senarai || []).length - 1) SP.sig = '';
  }
  siarPaint();
  siarJadual(0);
}

/* ---------- pratonton setiap pautan yang ditampal ---------- */
function pvHtml(raw) {
  var u = cleanUrl(raw);
  if (!u) return '';
  if (!urlOk(u)) return '<p class="small pv-bad">' + t('urlBad') + '</p>';
  var host = (u.match(/^https?:\/\/(?:www\.)?([^\/?#]+)/i) || [])[1] || '';
  return '<div class="row between"><span class="small muted">👁 ' + t('preview') + ' · ' + h(host) + '</span><a class="btn sm" target="_blank" rel="noopener" href="' + h(u) + '">' + t('openLink') + '</a></div>' +
    frameFor(u, 'frame pv-frame');
}
function pvSet(slot, u) {
  if (slot.__u === u) return;
  slot.__u = u; slot.innerHTML = pvHtml(u);
}
function pvAll() {
  var m = $('main'); if (!m) return;
  Array.prototype.forEach.call(m.querySelectorAll('input[data-k]'), function (el) {
    if (el.dataset.f === 'ro' || !/(^|\.)(url|pautan)$/.test(el.dataset.k)) return;
    var host = el.closest('label') || el, slot = host.nextElementSibling;
    if (!slot || !slot.classList.contains('pv-input')) {
      slot = document.createElement('div'); slot.className = 'pv-slot pv-input';
      host.parentNode.insertBefore(slot, host.nextSibling);
    }
    pvSet(slot, el.value.trim());
  });
  Array.prototype.forEach.call(m.querySelectorAll('.pv-slot[data-pv]'), function (el) { pvSet(el, el.dataset.pv); });
}
var pvTimer = null;
document.addEventListener('input', function (e) {
  var el = e.target;
  if (el.dataset && el.dataset.k && /(^|\.)(url|pautan)$/.test(el.dataset.k)) { clearTimeout(pvTimer); pvTimer = setTimeout(pvAll, 600); }
});
document.addEventListener('visibilitychange', function () { if (!document.hidden && SP.jalan) siarJadual(0); });
document.addEventListener('keydown', function (e) {
  if (!AJ || PK || !$('modal').hidden) return;
  if (e.key === 'Escape') return closeAjar();
  if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName)) return;
  var rtl = document.documentElement.dir === 'rtl';
  if (e.key === 'PageDown' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') || (e.key === ' ' && e.target === document.body)) { e.preventDefault(); ajarGo(AJ.i + 1); }
  else if (e.key === 'PageUp' || e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) { e.preventDefault(); ajarGo(AJ.i - 1); }
});

/* =====================================================================
   12e. HOMEWORK DAN KEMAJUAN (bar pen)
   ===================================================================== */
function hwOf(id) { return S.data && (S.data.homework || {})[id]; }
function hasQ(b) { return !!((S.data.soalanVideo || {})[b.id] || []).length; }
/** Video, atau bahan lain yang ada soalan: dikira sebagai tugasan. */
function videosOf(tpId) { return S.data.bahan.filter(function (b) { return b.topikId === tpId && (b.jenis === 'video' || hasQ(b)); }); }
var BICON = { nota: '📄', slaid: '🖥️', video: '🎬', game: '🎮' };
/** Tugasan satu topik: exit ticket yang diterbitkan, dan video jika topik itu homework (sama seperti server). */
function tasksOf(tp, userId) {
  var D = S.data, out = [];
  videosOf(tp.id).forEach(function (b, i) {
    out.push({ tab: b.jenis, id: b.id, label: (BICON[b.jenis] || '📄') + ' ' + (b.tajuk || t(b.jenis === 'slaid' ? 'slides' : b.jenis === 'video' ? 'video' : b.jenis === 'game' ? 'game' : 'materials') + ' ' + (i + 1)), done: (D.tonton || []).some(function (w) { return w.userId === userId && w.bahanId === b.id; }) });
  });
  D.ticket.filter(function (x) { return x.topikId === tp.id && x.status === 'terbit'; }).forEach(function (tk) {
    out.push({ tab: 'exit', id: tk.id, label: '✍️ ' + t(tk.jenis === 'tasmie' ? 'tasmie' : tk.jenis), done: D.jawapan.some(function (j) { return j.userId === userId && j.ticketId === tk.id; }) });
  });
  return out;
}
var PEN = '<svg class="pen" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><g transform="rotate(38 24 24)">' +
  '<rect x="17" y="3" width="14" height="8" rx="4" fill="#FB7185"/><rect x="17" y="9" width="14" height="4" fill="#CBD5E1"/>' +
  '<rect x="17" y="13" width="14" height="22" fill="#FBBF24"/><path d="M17 35h14l-7 11z" fill="#FDE4C3"/><path d="M21.500 42h5L24 46z" fill="#1E293B"/>' +
  '<circle cx="21" cy="22" r="1.700" fill="#1E293B"/><circle cx="27" cy="22" r="1.700" fill="#1E293B"/><circle cx="19.500" cy="26" r="1.600" fill="#FB7185" opacity=".7"/><circle cx="28.500" cy="26" r="1.600" fill="#FB7185" opacity=".7"/>' +
  '<path d="M21.500 26q2.500 2.600 5 0" fill="none" stroke="#1E293B" stroke-width="1.400" stroke-linecap="round"/></g></svg>';
function penBar(done, total) {
  var p = total ? Math.round(done / total * 100) : 0;
  return '<div class="penwrap"><div class="penbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"><i style="width:' + p + '%"></i><span class="penmark' + (p === 100 ? ' siap' : '') + '" style="inset-inline-start:' + p + '%">' + PEN + '</span></div>' +
    '<span class="small num"><b>' + done + ' / ' + total + '</b> ' + t('hwDone') + (p === 100 && total ? ' 🎉' : '') + '</span></div>';
}
function countDone(list) { return list.filter(function (x) { return x.done; }).length; }
function hwWhen(hw) { return hw.tarikh.split('-').reverse().join('/') + (hw.waktu ? ' ' + hw.waktu : ''); }
function hwLate(hw) {
  var n = new Date(), now = ymd() + ' ' + ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2);
  return hw.tarikh + ' ' + (hw.waktu || '23:59') < now;
}
function dueText(hw) {
  if (!hw || !hw.tarikh) return '';
  return ' ' + lbl(hwLate(hw) ? 'b-bad' : 'b-warn', '📅 ' + t('hwDue') + ': ' + hwWhen(hw));
}
/** Senarai rakan sekelas yang sudah siap; diri sendiri dimasukkan serta-merta. */
function siapList(tp) {
  var D = S.data, list = ((D.siap || {})[tp.id] || []).slice();
  var mine = tasksOf(tp, D.me.id), siap = mine.length && countDone(mine) === mine.length;
  list = list.filter(function (x) { return x.id !== D.me.id || siap; });
  if (siap && !list.some(function (x) { return x.id === D.me.id; })) list.push({ id: D.me.id, nama: D.me.nama, masa: new Date().toISOString() });
  return list;
}
function lbRows(tp, had) {
  var list = siapList(tp);
  if (!list.length) return '<p class="small muted">' + t('lbNone') + '</p>';
  var tunjuk = had ? list.filter(function (x, i) { return i < had || x.id === S.data.me.id; }) : list;
  return '<ol class="lb">' + tunjuk.map(function (x) {
    var i = list.indexOf(x);
    var me = x.id === S.data.me.id;
    return '<li' + (me ? ' class="me"' : '') + '><span class="lb-n">' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</span><span class="grow" dir="auto">' + h(x.nama) + (me ? ' ★' : '') + '</span><span class="badge b-ok">✓ ' + t('done') + '</span></li>';
  }).join('') + '</ol>';
}
function hwStudent(tp) {
  var hw = hwOf(tp.id);
  var list = tasksOf(tp, S.data.me.id);
  if (!hw && !list.length) return '';
  return '<section class="card solid stack hw"><div class="row between"><h3>' + (hw ? '📌 Homework' : '🚩 Checkpoint') + '</h3><span>' + dueText(hw) + '</span></div>' +
    (list.length ? penBar(countDone(list), list.length) + '<div class="hw-list">' + list.map(function (x) {
      var i = list.indexOf(x);
      return '<button type="button" class="pick cp' + (x.done ? ' siap' : '') + '" data-a="tab" data-v="' + x.tab + '"><span class="cp-dot num">' + (x.done ? '✓' : i + 1) + '</span><span class="grow" dir="auto"><small class="muted">Checkpoint ' + (i + 1) + '</small><br>' + h(x.label) + '</span></button>';
    }).join('') + '<div class="cp cp-end' + (countDone(list) === list.length ? ' siap' : '') + '"><span class="cp-dot">🏆</span><b>' + t('done') + '!</b></div></div>' : '<p class="muted">' + t('hwEmpty') + '</p>') +
    '<h3>🏁 ' + t('lbTitle') + '</h3>' + lbRows(tp) + '</section>';
}
function hwTeacher(tp) {
  var hw = hwOf(tp.id), guru = role() === 'guru';
  if (!hw && !guru) return '';
  var head = '<div class="row between"><h3>📌 Homework' + (hw ? ' ✓' : '') + '</h3>' + (guru ? '<button type="button" class="btn ' + (hw ? '' : 'pri') + '" data-a="hwSet" data-v="' + h(tp.id) + '">' + (hw ? t('hwOff') : t('hwSet')) + '</button>' : dueText(hw)) + '</div>';
  if (!hw) return '<section class="card solid stack tight hw">' + head + '<p class="small muted">' + t('hwHint') + '</p></section>';
  var students = eligible(tp, ''), siap = 0;
  var rows = students.map(function (u) {
    var list = tasksOf(tp, u.id), n = countDone(list);
    if (list.length && n === list.length) siap++;
    return { u: u, n: n, total: list.length };
  }).sort(function (a, b) { return b.n - a.n || (a.u.nama < b.u.nama ? -1 : 1); });
  return '<section class="card solid stack hw">' + head +
    (guru ? '<div class="two"><label class="f">' + t('hwDue') + '<input type="date" data-hwdate="' + h(tp.id) + '" value="' + h(hw.tarikh) + '"></label><label class="f">' + t('hwTime') + '<input type="time" data-hwtime="' + h(tp.id) + '" value="' + h(hw.waktu || '') + '"></label></div>' : '') +
    '<p><b class="num">' + siap + ' / ' + students.length + '</b> ' + t('hwStudentsDone') + '</p>' +
    '<details' + (S.p.hwOpen ? ' open' : '') + '><summary>' + t('hwProgress') + '</summary><div class="hw-students">' + rows.map(function (r) {
      return '<div class="hw-student"><div><b dir="auto">' + h(r.u.nama) + '</b><br><span class="small muted">' + h(className(r.u.kelasId)) + '</span></div>' + penBar(r.n, r.total) + '</div>';
    }).join('') + '</div></details>' + (guru || role() === 'pelawat' ? vqReview(tp) : '') + '</section>';
}

/* ---------- soalan dalam video (gaya Edpuzzle) ---------- */
function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/); return m ? m[1] : ''; }
function fmtTime(s) { s = Math.max(0, Math.floor(Number(s) || 0)); var hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60; return (hh ? hh + ':' + (mm < 10 ? '0' : '') : '') + mm + ':' + (ss < 10 ? '0' : '') + ss; }
function parseTime(v) {
  v = String(v === undefined || v === null ? '' : v).trim();
  if (!v) return null;
  var p = v.split(':');
  if (p.length > 3 || p.some(function (x) { return !/^\d{1,3}$/.test(x.trim()); })) return null;
  return p.reduce(function (a, x) { return a * 60 + Number(x); }, 0);
}
function svDraft(bid) {
  return ((S.data.soalanVideo || {})[bid] || []).map(function (q) {
    var o = (q.options || []).slice(); while (o.length < 4) o.push('');
    return { t: fmtTime(q.t), type: q.type, q: q.q, options: o, correct: Math.max(0, o.indexOf(q.answer)), answer: q.type === 'short' ? (q.answer || '') : '' };
  });
}
function isTimed(b) { return b.jenis === 'video' && !!ytId(b.url); }
function ytChkText(u) {
  var r = (S.p.ytChk || {})[ytId(u)];
  return r ? '<span class="small ' + (r === 'ok' ? 'tone' : 'bad-t') + '" role="status">' + t('ytChk_' + r) + '</span>' : '';
}
function svEditor(b, i) {
  var sv = b.sv || [], timed = isTimed(b);
  return '<div class="vq-box stack tight"><b>🎯 ' + t(timed ? 'vqTitle' : 'mqTitle') + '</b><span class="small muted">' + t(timed ? 'vqHint' : 'mqHint') + '</span>' + sv.map(function (q, j) {
    var key = i + '.' + j, mcq = q.type !== 'short';
    var body = mcq ? q.options.map(function (o, n) {
      return '<input data-f="topic" data-k="bahan.' + i + '.sv.' + j + '.options.' + n + '" value="' + h(o) + '" maxlength="200" dir="auto" placeholder="' + t('vqOpt') + ' ' + 'ABCDE'.charAt(n) + '" aria-label="' + t('vqOpt') + ' ' + 'ABCDE'.charAt(n) + '">';
    }).join('') + '<label class="f">' + t('vqRight') + '<select data-f="topic" data-k="bahan.' + i + '.sv.' + j + '.correct">' + q.options.map(function (o, n) {
      return '<option value="' + n + '"' + (Number(q.correct) === n ? ' selected' : '') + '>' + 'ABCD'.charAt(n) + '</option>';
    }).join('') + '</select></label>'
      : '<input data-f="topic" data-k="bahan.' + i + '.sv.' + j + '.answer" value="' + h(q.answer) + '" maxlength="200" dir="auto" placeholder="' + t('vqKey') + '" aria-label="' + t('vqKey') + '">';
    return '<div class="vq-item stack tight"><div class="row between">' + (timed ? '<label class="f vq-t">' + t('vqTime') + '<input data-f="topic" data-k="bahan.' + i + '.sv.' + j + '.t" value="' + h(q.t) + '" inputmode="numeric" placeholder="1:30" maxlength="8"></label>' : '<span class="small muted">' + t('mqNo') + ' ' + (j + 1) + '</span>') +
      '<div class="row"><button type="button" class="btn sm" data-a="vqType" data-v="' + key + '">' + (mcq ? t('vqMcq') : t('vqShort')) + ' ⇄</button><button type="button" class="btn sm bad" data-a="delVQ" data-v="' + key + '" aria-label="' + t('del') + '">' + ic('trash', 14) + '</button></div></div>' +
      '<textarea data-f="topic" data-k="bahan.' + i + '.sv.' + j + '.q" dir="auto" maxlength="400" placeholder="' + t('vqQ') + '" aria-label="' + t('vqQ') + '">' + h(q.q) + '</textarea>' + body + '</div>';
  }).join('') + '<button type="button" class="btn sm" data-a="addVQ" data-v="' + i + '">' + t('vqAdd') + '</button></div>';
}
function ixEditor(f) {
  var list = f.ix || [], names = { poll: ['ixPoll', '📊'], cloud: ['ixCloud', '☁️'], board: ['ixBoard', '📝'] };
  return '<h2>💬 ' + t('ixStep') + '</h2><div class="vq-box stack tight"><span class="small muted">' + t('ixPreHint') + '</span>' + list.map(function (x, i) {
    return '<div class="vq-item stack tight"><div class="row between"><button type="button" class="btn sm" data-a="ixpType" data-v="' + i + '">' + names[x.mode][1] + ' ' + t(names[x.mode][0]) + ' ⇄</button>' +
      '<button type="button" class="btn sm bad" data-a="delIX" data-v="' + i + '" aria-label="' + t('del') + '">' + ic('trash', 14) + '</button></div>' +
      '<textarea data-f="topic" data-k="ix.' + i + '.q" dir="auto" maxlength="100" placeholder="' + t('ixQ') + '" aria-label="' + t('ixQ') + '">' + h(x.q) + '</textarea>' +
      (x.mode === 'poll' ? x.o.map(function (o, n) { return '<input data-f="topic" data-k="ix.' + i + '.o.' + n + '" value="' + h(o) + '" maxlength="40" dir="auto" placeholder="' + t('ixOpt') + ' ' + 'ABCD'.charAt(n) + '" aria-label="' + t('ixOpt') + ' ' + 'ABCD'.charAt(n) + '">'; }).join('') : '') + '</div>';
  }).join('') + '<button type="button" class="btn sm" data-a="addIX">' + t('ixAddPre') + '</button></div>';
}
/** Soalan untuk bahan selain video YouTube (nota fail, pautan, slaid, video Drive): dijawab selepas melihat bahan. */
function mqPanel(b) {
  var qs = (S.data.soalanVideo || {})[b.id] || [], ans = myVideoAnswers(b.id), n = qs.filter(function (q, i) { return ans[i]; }).length;
  if (!qs.length) return '';
  return '<div class="mq vq-box stack tight" data-bid="' + h(b.id) + '"><b>🎯 ' + t('mqTitle') + '</b><span class="small muted" aria-live="polite">' +
    (n === qs.length ? '✅ ' + t('mqDone') : t('mqStatus') + ': ' + n + ' / ' + qs.length + ' · ' + t('mqRule')) + '</span>' + qs.map(function (q, i) {
    var a = ans[i], head = '<p dir="auto"><b>' + (i + 1) + '.</b> ' + h(q.q) + '</p>', at = ' data-b="' + h(b.id) + '" data-i="' + i + '"';
    if (a) return '<div class="mq-q done">' + head + '<p class="vq-msg ' + (a.b === false ? 'bad' : 'ok') + '" dir="auto">' + (a.b === true ? '✅ ' : a.b === false ? '❌ ' : '📝 ') + h(a.a) + '</p></div>';
    if (q.type === 'mcq') return '<div class="mq-q">' + head + '<div class="stack tight">' + q.options.map(function (o, k) { return '<button type="button" class="btn full vq-opt" data-a="mqAns"' + at + ' data-n="' + k + '" dir="auto">' + h(o) + '</button>'; }).join('') + '</div></div>';
    return '<div class="mq-q">' + head + '<textarea id="mq_' + h(b.id) + '_' + i + '" class="vq-ta" dir="auto" maxlength="400" rows="2" aria-label="' + t('vqAnswer') + '"></textarea><button type="button" class="btn pri full" data-a="mqSend"' + at + '>' + t('vqAnswer') + '</button></div>';
  }).join('') + '</div>';
}
function mqSubmit(el, bid, idx, val) {
  var box = el.closest('.mq'), b = by(S.data.bahan, bid); if (!b) return;
  Array.prototype.forEach.call(box.querySelectorAll('button,textarea'), function (x) { x.disabled = true; });
  call('jawabVideo', { bahanId: bid, idx: idx, jawapan: val }).then(function (r) {
    if (!r.ok) { toast(r.message || t('netErr'), true); Array.prototype.forEach.call(box.querySelectorAll('button,textarea'), function (x) { x.disabled = false; }); return; }
    var benar = r.data ? r.data.benar : null;
    APPLY.simpanJawabVideo(S.data, { bahanId: bid, idx: idx, jawapan: val, _topikId: b.topikId, _masa: new Date().toISOString(), _benar: benar });
    var qs = (S.data.soalanVideo || {})[bid] || [], ans = myVideoAnswers(bid);
    if (qs.every(function (q, i) { return ans[i]; }) && !vpDone(bid)) { play('cheer'); confetti(box); send('tonton', { bahanId: bid, _topikId: b.topikId }); }
    else if (benar !== false) play('cheer');
    render();
  }, function () { toast(t('netErr'), true); Array.prototype.forEach.call(box.querySelectorAll('button,textarea'), function (x) { x.disabled = false; }); });
}
function myVideoAnswers(bid) {
  var r = (S.data.jawabVideo || []).filter(function (x) { return x.userId === S.data.me.id && x.bahanId === bid; })[0];
  return r ? r.jawapan : {};
}
function vqReview(tp) {
  var D = S.data, vids = D.bahan.filter(function (b) { return b.topikId === tp.id && (isTimed(b) || ((D.soalanVideo || {})[b.id] && D.soalanVideo[b.id].length)); });
  if (!vids.length) return '';
  var students = eligible(tp, '');
  return '<details class="vq-rev"><summary>🎯 ' + t('vqReview') + '</summary>' + vids.map(function (b) {
    return '<div class="stack tight"><b dir="auto">' + (BICON[b.jenis] || '📄') + ' ' + h(b.tajuk || t(b.jenis === 'video' ? 'video' : 'materials')) + '</b>' + (isTimed(b) ? '<div class="vq-rq"><p><b>⏱ ' + t('vqProg') + '</b></p>' + students.map(function (u) { var kv = (D.kemajuanVideo || []).filter(function (x) { return x.userId === u.id && x.bahanId === b.id; })[0]; return '<div class="small row" dir="auto"><span class="grow">' + h(u.nama) + '</span><span>' + (kv ? '▶ ' + fmtTime(kv.saat) : '<span class="muted">—</span>') + '</span></div>'; }).join('') + '</div>' : '') + ((D.soalanVideo || {})[b.id] || []).map(function (q, n) {
      return '<div class="vq-rq"><p dir="auto"><b>' + (isTimed(b) ? fmtTime(q.t) : (n + 1) + '.') + '</b> · ' + h(q.q) + (q.answer ? ' <span class="small muted">(' + h(q.answer) + ')</span>' : '') + '</p>' + students.map(function (u) {
        var r = (D.jawabVideo || []).filter(function (x) { return x.userId === u.id && x.bahanId === b.id; })[0], a = r && r.jawapan[n];
        return '<div class="small row" dir="auto"><span class="grow">' + h(u.nama) + '</span><span>' + (a ? (a.b === true ? '✅ ' : a.b === false ? '❌ ' : '📝 ') + h(a.a) : '<span class="muted">' + t('vqNoAns') + '</span>') + '</span></div>';
      }).join('') + '</div>';
    }).join('') + '</div>';
  }).join('') + '</details>';
}
var ytLoading = null, VPS = {};
function ytLoad() {
  if (ytLoading) return ytLoading;
  ytLoading = new Promise(function (ok, bad) {
    if (window.YT && window.YT.Player) return ok();
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { try { if (prev) prev(); } catch (e) {} ok(); };
    var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = function () { ytLoading = null; bad(); };
    document.head.appendChild(s);
    setTimeout(function () { if (!(window.YT && window.YT.Player)) { ytLoading = null; bad(); } }, 15000);
  });
  return ytLoading;
}
function vpDone(bid) { return (S.data.tonton || []).some(function (w) { return w.userId === S.data.me.id && w.bahanId === bid; }); }
function vpStatus(box, bid) {
  var qs = (S.data.soalanVideo || {})[bid] || [], ans = myVideoAnswers(bid), n = qs.filter(function (q, i) { return ans[i]; }).length;
  var el = box.querySelector('.vp-st'); if (!el) return;
  el.textContent = vpDone(bid) ? t('vqDone') : (qs.length ? '🎯 ' + t('vqStatus') + ': ' + n + ' / ' + qs.length + ' · ' : '') + t('vqRule');
}
function vpReport(bid, v, force) {
  var s = Math.floor(v.maxT), now = Date.now();
  if (s <= v.sent || (!force && now - v.lastSend < 10000)) return;
  v.lastSend = now; v.sent = s;
  var D = S.data; D.kemajuanVideo = D.kemajuanVideo || [];
  var x = D.kemajuanVideo.filter(function (r) { return r.userId === D.me.id && r.bahanId === bid; })[0];
  if (x) x.saat = s; else D.kemajuanVideo.push({ userId: D.me.id, bahanId: bid, saat: s });
  call('kemajuanVideo', { bahanId: bid, saat: s }).then(function () {}, function () { v.sent = Math.max(0, s - 1); });
}
function mountVideos() {
  if (!S.data || S.data.me.peranan !== 'pelajar') return;
  Array.prototype.forEach.call(document.querySelectorAll('.vp:not([data-m])'), function (box) {
    box.setAttribute('data-m', '1');
    var bid = box.dataset.bid, yid = box.dataset.yt, b = by(S.data.bahan, bid);
    box.innerHTML = '<div class="vp-box"><div class="vp-yt"></div><div class="vp-q" hidden></div></div><p class="small vp-st" aria-live="polite"></p>';
    vpStatus(box, bid);
    var host = box.querySelector('.vp-yt'), ov = box.querySelector('.vp-q');
    var kv0 = (S.data.kemajuanVideo || []).filter(function (x) { return x.userId === S.data.me.id && x.bahanId === bid; })[0];
    var v = VPS[bid] = VPS[bid] || { maxT: Math.max(Number(store.get('wkd_vp_' + S.data.me.id + '_' + bid) || 0) || 0, kv0 ? kv0.saat : 0), asking: -1, tm: 0, sent: kv0 ? kv0.saat : 0, lastSend: 0 };
    v.asking = -1; clearInterval(v.tm);
    ytLoad().then(function () {
      if (!document.body.contains(box)) return;
      var tgt = document.createElement('div'); host.appendChild(tgt);
      var qs = function () { return (S.data.soalanVideo || {})[bid] || []; };
      var pl = new window.YT.Player(tgt, {
        videoId: yid, width: '100%', height: '100%',
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, fs: 0, disablekb: 1, start: Math.floor(v.maxT) },
        events: {
          onStateChange: function (e) {
            if (e.data === 0) {
              try { v.maxT = Math.max(v.maxT, pl.getDuration()); } catch (e2) {}
              vpReport(bid, v, true);
              var k = nextQ(true);
              if (k >= 0) ask(k); else finish();
            }
          }
        }
      });
      function nextQ(all) {
        var ans = myVideoAnswers(bid), tm = all ? 1e9 : (pl.getCurrentTime ? pl.getCurrentTime() : 0), list = qs();
        for (var i = 0; i < list.length; i++) if (!ans[i] && list[i].t <= tm + 0.3) return i;
        return -1;
      }
      function finish() {
        if (vpDone(bid) || !b) return;
        play('cheer'); confetti(box); send('tonton', { bahanId: bid, _topikId: b.topikId }); vpStatus(box, bid);
      }
      function ask(i) {
        if (v.asking === i) return;
        v.asking = i;
        try { pl.pauseVideo(); } catch (e) {}
        var q = qs()[i], html = '<div class="vq-card stack"><span class="small muted">🎯 ' + (i + 1) + ' / ' + qs().length + '</span><h3 dir="auto">' + h(q.q) + '</h3>';
        if (q.type === 'mcq') html += '<div class="stack tight">' + q.options.map(function (o, n) { return '<button type="button" class="btn full vq-opt" data-n="' + n + '" dir="auto">' + h(o) + '</button>'; }).join('') + '</div>';
        else html += '<textarea class="vq-ta" dir="auto" maxlength="400" rows="3"></textarea><button type="button" class="btn pri full vq-send">' + t('vqAnswer') + '</button>';
        ov.innerHTML = html + '<div class="vq-fb"></div></div>'; ov.hidden = false;
        function submit(val) {
          Array.prototype.forEach.call(ov.querySelectorAll('button,textarea'), function (x) { x.disabled = true; });
          call('jawabVideo', { bahanId: bid, idx: i, jawapan: val }).then(function (r) {
            if (!r.ok) { toast(r.message || t('netErr'), true); Array.prototype.forEach.call(ov.querySelectorAll('button,textarea'), function (x) { x.disabled = false; }); return; }
            var benar = r.data ? r.data.benar : null;
            APPLY.simpanJawabVideo(S.data, { bahanId: bid, idx: i, jawapan: val, _topikId: b.topikId, _masa: new Date().toISOString(), _benar: benar });
            if (benar !== false) play('cheer');
            var fb = ov.querySelector('.vq-fb');
            fb.innerHTML = '<p class="vq-msg ' + (benar === false ? 'bad' : 'ok') + '" dir="auto">' + (benar === true ? t('vqRightMsg') : benar === false ? t('vqWrongMsg') + ' <b>' + h(q.answer || '') + '</b>' : t('vqSaved')) + '</p><button type="button" class="btn pri full vq-go">' + t('vqContinue') + '</button>';
            vpStatus(box, bid); vpReport(bid, v, true);
            fb.querySelector('.vq-go').onclick = function () { ov.hidden = true; ov.innerHTML = ''; v.asking = -1; try { pl.playVideo(); } catch (e) {} if (nextQ(true) < 0 && pl.getPlayerState && pl.getPlayerState() === 0) finish(); };
          });
        }
        Array.prototype.forEach.call(ov.querySelectorAll('.vq-opt'), function (x) { x.onclick = function () { submit(q.options[Number(x.dataset.n)]); }; });
        var sd = ov.querySelector('.vq-send');
        if (sd) sd.onclick = function () { var val = ov.querySelector('.vq-ta').value.trim(); if (val) submit(val); };
      }
      // Pemeriksa: tiada langkau ke hadapan, berhenti pada masa soalan
      v.tm = setInterval(function () {
        if (!document.body.contains(box)) { clearInterval(v.tm); try { pl.destroy(); } catch (e) {} return; }
        if (!pl.getCurrentTime || v.asking >= 0) return;
        var cur = pl.getCurrentTime(), done = vpDone(bid);
        if (done) return;
        var list = qs(), ans = myVideoAnswers(bid), lim = 1e9;
        if (list.length) { for (var z = 0; z < list.length; z++) if (!ans[z]) { lim = list[z].t; break; } }
        else lim = v.maxT + 2.5;
        if (cur > lim + 0.5) { pl.seekTo(lim, true); return; }
        if (cur > v.maxT) { v.maxT = cur; if (Math.floor(cur) % 5 === 0) store.set('wkd_vp_' + S.data.me.id + '_' + bid, Math.floor(cur)); }
        vpReport(bid, v, false);
        var k = nextQ(false);
        if (k >= 0 && pl.getPlayerState() === 1) ask(k);
      }, 400);
    }, function () {
      // YouTube tidak dapat dimuatkan: paparan biasa dan butang manual
      host.innerHTML = '<iframe class="frame" src="' + h(embedUrl(b ? b.url : '')) + '" allowfullscreen></iframe>';
      box.insertAdjacentHTML('beforeend', '<button type="button" class="btn pri full" data-a="tonton" data-v="' + h(bid) + '" data-wait="1" disabled>👀 ' + t('watchedBtn') + '</button>');
    });
  });
}
setInterval(function () { if (document.querySelector('[data-wait="1"]')) markTonton(); }, 1000);
function markTonton() {
  if (!S.data || S.data.me.peranan !== 'pelajar') return;
  Array.prototype.forEach.call(document.querySelectorAll('[data-a="tonton"]'), function (b) {
    var ada = (S.data.tonton || []).some(function (w) { return w.userId === S.data.me.id && w.bahanId === b.dataset.v; });
    var sisa = 0;
    if (!ada && b.dataset.wait) { var w = (S.p.vwait = S.p.vwait || {}); if (!w[b.dataset.v]) w[b.dataset.v] = Date.now(); sisa = Math.max(0, store.get('wkd_tunggu', 40) - Math.floor((Date.now() - w[b.dataset.v]) / 1000)); }
    var teks = ada ? '✅ ' + t('watched') : sisa ? '⏳ ' + t('vqWaitBtn') + ' ' + sisa + 's)' : '👀 ' + t('watchedBtn');
    if (b.textContent !== teks) { b.textContent = teks; b.classList.toggle('ok', ada); b.classList.toggle('pri', !ada); }
    b.disabled = ada || sisa > 0;
  });
}

/* =====================================================================
   12f. SOALAN LAMPU ISYARAT (taip, tampal, Excel, CSV, Google Sheets)
   ===================================================================== */
function bankOf(tpId) { return (S.data.soalanLampu || {})[tpId] || []; }
function bankForm(tpId) {
  var f = S.forms['lampu_' + tpId] || (S.forms['lampu_' + tpId] = { rows: [], teks: '', sheet: '', dirty: false });
  if (!f.dirty) f.rows = bankOf(tpId).map(function (x) { return { q: x.q, a: x.a }; });
  return f;
}
function bankPanel(tp) {
  var guru = role() === 'guru', n = bankOf(tp.id).length, open = S.p.bank === tp.id;
  if (!guru) return '';
  var head = '<div class="row between"><h3>🚦 ' + t('bkTitle') + ' <span class="badge b-pri num">' + n + '</span></h3><button type="button" class="btn" data-a="bankOpen" data-v="' + h(tp.id) + '">' + (open ? t('close') : t('bkEdit')) + '</button></div>';
  if (!open) return '<section class="card solid stack tight">' + head + '</section>';
  var f = bankForm(tp.id), nm = 'lampu_' + h(tp.id);
  return '<section class="card solid stack bank">' + head + '<p class="small muted">' + t('bkHint') + '</p>' +
    f.rows.map(function (r, i) {
      return '<div class="bk-row"><b class="num">' + (i + 1) + '</b><input data-f="' + nm + '" data-k="rows.' + i + '.q" value="' + h(r.q) + '" dir="auto" maxlength="300" placeholder="' + t('bkQ') + '" aria-label="' + t('bkQ') + ' ' + (i + 1) + '">' +
        '<select data-f="' + nm + '" data-k="rows.' + i + '.a" aria-label="' + t('correctIs') + '">' + options([['Betul', '🟢 ' + t('lBetul')], ['Salah', '🔴 ' + t('lSalah')]], r.a, t('bkLater')) + '</select>' +
        '<button type="button" class="btn sm bad" data-a="bankDel" data-v="' + i + '" data-t="' + h(tp.id) + '" aria-label="' + t('del') + '">✕</button></div>';
    }).join('') +
    '<div class="row"><button type="button" class="btn" data-a="bankAdd" data-v="' + h(tp.id) + '">+ ' + t('bkAdd') + '</button><button type="button" class="btn pri" data-a="bankSave" data-v="' + h(tp.id) + '">' + t('save') + '</button></div>' +
    '<div class="drop stack tight"><b>📄 ' + t('bkFile') + '</b><input type="file" data-bank="' + h(tp.id) + '" accept=".xlsx,.csv,.txt"><button type="button" class="btn sm" data-a="bankSample">' + t('bkSample') + '</button></div>' +
    '<label class="f">' + t('bkPaste') + '<textarea data-f="' + nm + '" data-k="teks" rows="3" dir="auto">' + h(f.teks) + '</textarea></label><div><button type="button" class="btn sm" data-a="bankPaste" data-v="' + h(tp.id) + '">' + t('bkImport') + '</button></div>' +
    '<label class="f">' + t('bkSheet') + '<input data-f="' + nm + '" data-k="sheet" value="' + h(f.sheet) + '" placeholder="https://docs.google.com/spreadsheets/…" inputmode="url"></label><div><button type="button" class="btn sm" data-a="bankSheet" data-v="' + h(tp.id) + '">' + t('bkImport') + '</button></div></section>';
}
function ansOf(s) {
  var v = String(s || '').trim().toLowerCase();
  if (/^(betul|benar|true|b|t|ya|yes|hijau|green|صحيح|صح|1)$/.test(v)) return 'Betul';
  if (/^(salah|false|s|f|tidak|no|merah|red|خطأ|خطا|0)$/.test(v)) return 'Salah';
  return '';
}
/** Baris [lajur A, lajur B, ...] kepada soalan. Baris tajuk dan lajur nombor diabaikan. */
function bankRows(baris) {
  baris = baris.filter(function (r) { return r.some(function (c) { return String(c || '').trim(); }); });
  if (baris.length && /^(no\.?|bil\.?|#)?$/i.test(String(baris[0][0]).trim()) && /^(soalan|question|السؤال)$/i.test(String(baris[0][1] || '').trim())) baris = baris.map(function (r) { return r.slice(1); });
  else if (baris.length > 1 && baris.every(function (r) { return /^\d+[.)]?$/.test(String(r[0]).trim()) && String(r[1] || '').trim(); })) baris = baris.map(function (r) { return r.slice(1); });
  return baris.filter(function (r, i) { return !(i === 0 && /^(soalan|question|السؤال)$/i.test(String(r[0]).trim())); })
    .map(function (r) { return { q: String(r[0] || '').trim().slice(0, 300), a: ansOf(r[1]) }; })
    .filter(function (x) { return x.q; });
}
function bankTambah(tpId, baru) {
  if (!baru.length) return toast(t('bkFail'), true);
  var f = bankForm(tpId);
  f.rows = f.rows.filter(function (r) { return r.q.trim(); }).concat(baru).slice(0, 100);
  f.dirty = true; S.p.bank = tpId; render();
  toast(t('bkImported', { n: baru.length }));
}
function parseCsv(text) {
  text = String(text).replace(/^﻿/, '');
  var first = text.split(/\r?\n/)[0];
  var sep = first.indexOf('\t') >= 0 ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
  var rows = [], row = [], cell = '', q = false;
  for (var i = 0; i < text.length; i++) {
    var c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && !cell) q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
/** Baca .xlsx (fail ZIP) terus dalam pelayar. */
function parseXlsx(buf) {
  var v = new DataView(buf), bytes = new Uint8Array(buf), e = bytes.length - 22, files = {};
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) return Promise.reject(new Error('zip'));
  var p = v.getUint32(e + 16, true), dec = new TextDecoder();
  for (var i = v.getUint16(e + 10, true); i > 0; i--) {
    var nl = v.getUint16(p + 28, true), lo = v.getUint32(p + 42, true);
    var start = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
    files[dec.decode(bytes.subarray(p + 46, p + 46 + nl))] = { m: v.getUint16(p + 10, true), data: bytes.subarray(start, start + v.getUint32(p + 20, true)) };
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  var read = function (name) {
    var f = files[name];
    if (!f) return Promise.resolve('');
    if (!f.m) return Promise.resolve(dec.decode(f.data));
    return new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
  var sheet = files['xl/worksheets/sheet1.xml'] ? 'xl/worksheets/sheet1.xml' : Object.keys(files).filter(function (n) { return /^xl\/worksheets\/[^\/]+\.xml$/.test(n); }).sort()[0];
  return Promise.all([read('xl/sharedStrings.xml'), read(sheet)]).then(function (x) {
    var xml = function (s) { return new DOMParser().parseFromString(s || '<a/>', 'application/xml'); };
    var all = function (node, tag) { return Array.prototype.slice.call(node.getElementsByTagName(tag)); };
    var text = function (node) { return all(node, 't').filter(function (n) { return n.parentNode.nodeName !== 'rPh'; }).map(function (n) { return n.textContent; }).join(''); };
    var shared = all(xml(x[0]), 'si').map(text);
    return all(xml(x[1]), 'row').slice(0, 130).map(function (row) {
      var out = [];
      all(row, 'c').forEach(function (c, n) {
        var ref = (c.getAttribute('r') || '').match(/^[A-Z]+/), col = n;
        if (ref) col = ref[0].split('').reduce(function (a, ch) { return a * 26 + ch.charCodeAt(0) - 64; }, 0) - 1;
        if (col > 5) return;
        var val = c.getElementsByTagName('v')[0], type = c.getAttribute('t');
        out[col] = type === 'inlineStr' ? text(c) : !val ? '' : type === 's' ? shared[Number(val.textContent)] || '' : type === 'b' ? (val.textContent === '1' ? 'Betul' : 'Salah') : val.textContent;
      });
      for (var i = 0; i < out.length; i++) if (out[i] === undefined) out[i] = '';
      return out;
    });
  });
}
function bankFile(el) {
  var file = el.files && el.files[0], tpId = el.dataset.bank;
  if (!file) return;
  el.value = '';
  if (file.size > 3 * 1024 * 1024) return toast(t('bkFail'), true);
  var xlsx = /\.xlsx$/i.test(file.name);
  if (xlsx && typeof DecompressionStream === 'undefined') return toast(t('bkOld'), true);
  var r = new FileReader();
  r.onload = function () {
    if (!xlsx) return bankTambah(tpId, bankRows(parseCsv(r.result)));
    parseXlsx(r.result).then(function (rows) { bankTambah(tpId, bankRows(rows)); }).catch(function () { toast(t('bkFail'), true); });
  };
  if (xlsx) r.readAsArrayBuffer(file); else r.readAsText(file);
}

/* Rekod jawapan Mod Mengajar supaya boleh disemak kemudian */
function ajarRekod() {
  if (!AJ || !S.token || role() !== 'guru' || !AJ.hadir) return;
  var s = AJ.steps[AJ.i], d = siarState();
  if (s.k !== 'soalan' && s.k !== 'lampu') return;
  var q = s.k === 'soalan' ? s.tk.soalan.senarai[s.i] : null;
  call('rekodLampu', { sid: AJ.sid, qid: d.qid, topikId: AJ.tp.id, soalan: q ? q.q : (d.teks || t('lampu')), jawapan: q ? String(q.answer || '') : String((s.q !== undefined && s.a) || d.jawapan || '') }).then(function (r) {
    if (r.ok && r.data.rekod && S.data) { S.data.lampu = S.data.lampu || []; upsert(S.data.lampu, r.data.rekod); }
  }).catch(function () {});
}
function ansName(v) { return v === '?' ? t('dontKnow') : v === 'Betul' ? t('lBetul') : v === 'Salah' ? t('lSalah') : v; }
function reviewLampu(root, f, tabs) {
  var D = S.data, sama = function (a, b) { return String(a).trim().toLowerCase() === String(b).trim().toLowerCase(); };
  var list = (D.lampu || []).filter(function (r) { return !f.topik || r.topikId === f.topik; }).slice().sort(function (a, b) { return a.masa < b.masa ? 1 : -1; });
  var score = {};
  var cards = list.map(function (r) {
    var resp = typeof r.respons === 'string' ? JSON.parse(r.respons || '{}') : r.respons || {};
    var ids = Object.keys(resp).filter(function (id) { var u = by(D.pelajar, id); return u && (!f.kelas || u.kelasId === f.kelas); });
    if (!ids.length) return '';
    if (r.jawapan) ids.forEach(function (id) { var x = score[id] || (score[id] = [0, 0]); x[1]++; if (sama(resp[id], r.jawapan)) x[0]++; });
    var betul = r.jawapan ? ids.filter(function (id) { return sama(resp[id], r.jawapan); }).length : 0;
    return '<article class="card solid stack tight lp"><p class="small muted">' + h(topicTitle(by(D.topik, r.topikId))) + ' · ' + ymd(r.masa) + '</p><h3 dir="auto">' + h(r.soalan) + '</h3>' +
      '<div class="row">' + (r.jawapan ? lbl('b-ok', t('correctIs') + ': ' + ansName(r.jawapan)) + lbl('b-pri', betul + ' / ' + ids.length + ' ' + t('lpRight')) : lbl('b-warn', t('noAnswer'))) + '</div>' +
      '<ul class="lp-list">' + ids.map(function (id) {
        return '<li><span dir="auto">' + h(studentName(id)) + '</span><span>' + h(ansName(resp[id])) + ' ' + (r.jawapan ? (sama(resp[id], r.jawapan) ? '✅' : '❌') : '') + '</span></li>';
      }).join('') + '</ul></article>';
  }).join('');
  var sum_ = Object.keys(score).sort(function (a, b) { return score[b][0] - score[a][0]; });
  layout(root, 'reviewL|' + lang, banner() + '<h1>' + t('review') + '</h1><div data-r="tabs"></div><div data-r="filters"></div><div data-r="sum"></div><div data-r="cards" class="grid"></div>', {
    tabs: tabs,
    filters: '<div class="card solid two"><select data-f="review" data-k="topik" aria-label="' + t('topic') + '">' + options(sorted().map(function (x) { return [x.id, topicTitle(x)]; }), f.topik || '', t('topic') + ': ' + t('all')) + '</select>' +
      '<select data-f="review" data-k="kelas" aria-label="' + t('cls') + '">' + classOpts(f.kelas) + '</select></div>',
    sum: sum_.length ? '<div class="card solid stack tight"><h3>' + t('lpScore') + '</h3>' + table([t('name'), t('lpRight')], sum_.map(function (id) { return ['<span dir="auto">' + h(studentName(id)) + '</span>', '<b class="num">' + score[id][0] + ' / ' + score[id][1] + '</b>']; })) + '</div>' : '',
    cards: cards || emptyBox(t('lpNone'))
  });
}

/* =====================================================================
   12g. PRATONTON LAMAN (kad jika laman tidak membenarkan paparan)
   ===================================================================== */
var WEB = { c: store.get('wkd_web', {}), wait: {} };
function webSlot(src, link, cls) { return '<div class="web-slot" data-web="' + h(src) + '" data-link="' + h(link) + '" data-cls="' + cls + '"></div>'; }
function hostOf(u) { return (String(u).match(/^https?:\/\/(?:www\.)?([^\/?#]+)/i) || [])[1] || ''; }
function webHtml(r, src, link, cls) {
  if (r.boleh) return '<iframe class="' + cls + '" src="' + h(src) + '" title="' + h(r.tajuk || hostOf(link)) + '" loading="lazy" allowfullscreen sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>';
  return '<div class="web-card">' + (r.imej ? '<img src="' + h(r.imej) + '" alt="" referrerpolicy="no-referrer">' : '<span class="web-ico" aria-hidden="true">🌐</span>') +
    '<div class="stack tight"><b dir="auto">' + h(r.tajuk || hostOf(link)) + '</b>' + (r.huraian ? '<span class="small" dir="auto">' + h(r.huraian) + '</span>' : '') + '<span class="small muted">' + h(hostOf(link)) + '</span>' +
    '<a class="btn pri" target="_blank" rel="noopener" href="' + h(link) + '">' + t('openLink') + ' ↗</a><span class="small muted">' + t('wbNo') + '</span></div></div>';
}
function webAsk(src, link) {
  if (WEB.wait[src] || !S.token) return;
  WEB.wait[src] = 1;
  var done = function (r, simpan) {
    r.masa = Date.now(); WEB.c[src] = r;
    var keys = Object.keys(WEB.c);
    if (keys.length > 40) delete WEB.c[keys[0]];
    if (simpan) store.set('wkd_web', WEB.c);
    delete WEB.wait[src]; webFill();
  };
  var gagal = function () { done({ boleh: false }, false); };
  call('pratonton', { url: src }).then(function (r) {
    if (!r.ok) return gagal();
    if (r.data.boleh || src === link) return done(r.data, true);
    call('pratonton', { url: link }).then(function (x) { var d = x.ok ? x.data : r.data; d.boleh = false; done(d, true); }, gagal);
  }, gagal);
}
function webFill() {
  Array.prototype.forEach.call(document.querySelectorAll('.web-slot'), function (el) {
    if (el.__done) return;
    var src = el.dataset.web, link = el.dataset.link, r = WEB.c[src];
    if (r && Date.now() - r.masa < 6 * 3600000) { el.__done = true; el.innerHTML = webHtml(r, src, link, el.dataset.cls); return; }
    if (!el.firstChild) el.innerHTML = '<div class="skel" style="height:160px"></div>';
    webAsk(src, link);
  });
}

/* =====================================================================
   12h. SEMUA PELAYAR (Chrome, Safari, dan pelayar dalam aplikasi)
   ===================================================================== */
/** Google menyekat log masuk dalam pelayar terbina WhatsApp, Instagram, Facebook dan seumpamanya. */
function inApp() {
  var ua = navigator.userAgent || '';
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|TikTok|musical_ly|Snapchat|; wv\)/i.test(ua) || (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua));
}
function copyText(s) {
  var lama = function () {
    var a = document.createElement('textarea'); a.value = s; document.body.appendChild(a); a.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    a.remove(); if (ok) toast(t('copied'));
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(function () { toast(t('copied')); }, lama);
  else lama();
}
function browserBanner() {
  if (!inApp()) return '';
  return '<div class="banner stack tight"><b>⚠️ ' + t('brWarn') + '</b>' + (BOOT.url ? '<span class="small brlink">' + h(BOOT.url) + '</span><button type="button" class="btn sm" data-a="copyLink">' + t('copyLink') + '</button>' : '') + '</div>';
}
/* Buka kunci bunyi pada setiap sentuhan (iPad/iPhone dan di dalam Google Sites iframe menahan bunyi sehingga ada sentuhan) */
var silentEl = null;
/** iOS/iPad: elemen <audio> senyap menukar sesi audio kepada 'main' supaya Web Audio tidak disenyapkan suis senyap / bingkai Sites. */
function silentAudio() {
  if (silentEl) { try { if (silentEl.paused) silentEl.play().catch(function () {}); } catch (e) {} return; }
  try {
    var n = 800, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    function w(o, str) { for (var i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); }
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    var bin = '', u8 = new Uint8Array(buf); for (var k = 0; k < u8.length; k++) bin += String.fromCharCode(u8[k]);
    silentEl = new Audio('data:audio/wav;base64,' + btoa(bin)); silentEl.loop = true; silentEl.volume = 0.01; silentEl.setAttribute('playsinline', '');
    var pr = silentEl.play(); if (pr && pr.catch) pr.catch(function () { silentEl = null; });
  } catch (e) { silentEl = null; }
}
function unlockAudio() {
  try {
    if (!sound.on) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    silentAudio();
    var c = audioCtx(), b = c.createBuffer(1, 1, 22050), n = c.createBufferSource();
    n.buffer = b; n.connect(c.destination); n.start(0);
  } catch (e) {}
}
['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlockAudio, { passive: true }); });
document.addEventListener('change', function (e) {
  var el = e.target;
  var hid = el.dataset && (el.dataset.hwdate || el.dataset.hwtime);
  if (hid && hwOf(hid)) {
    el.blur();
    var dd = document.querySelector('[data-hwdate="' + hid + '"]'), tt = document.querySelector('[data-hwtime="' + hid + '"]');
    send('setHomework', { topikId: hid, aktif: true, tarikh: dd ? dd.value : '', waktu: tt ? tt.value : '' });
  }
});
// Ingat sama ada senarai kemajuan dibuka, supaya tidak tertutup apabila skrin dikemas kini
document.addEventListener('toggle', function (e) { if (e.target.closest && e.target.closest('[data-r="hw"]')) S.p.hwOpen = e.target.open; }, true);
var kemasT = 0;
new MutationObserver(function () {
  if (kemasT) return;
  kemasT = setTimeout(function () { kemasT = 0; webFill(); markTonton(); mountVideos(); preloadClips(); }, 0);
}).observe(document.body, { childList: true, subtree: true });

/* =====================================================================
   12i. SUBJEK, LEADERBOARD UTAMA, CHECKPOINT
   ===================================================================== */
var SUBJEK_CADANGAN = ['Tauhid', 'Aqidah', 'Fiqah', 'Sirah', 'Hadis', 'Tafsir', 'Akhlak', 'Bahasa Arab', 'Mantiq'];
var SUBJEK_TR = {
  tauhid: ['Tawhid', 'التوحيد'], aqidah: ['Aqidah', 'العقيدة'], fiqah: ['Fiqh', 'الفقه'], fiqh: ['Fiqh', 'الفقه'], sirah: ['Sirah', 'السيرة'],
  hadis: ['Hadith', 'الحديث'], tafsir: ['Tafsir', 'التفسير'], akhlak: ['Akhlaq', 'الأخلاق'], 'bahasa arab': ['Arabic Language', 'اللغة العربية'],
  mantiq: ['Logic', 'المنطق']
};
/** Nama subjek mengikut bahasa paparan. Nama asal (BM) kekal sebagai kunci simpanan. */
function subjL(n) {
  if (!n || lang === 'bm') return n;
  var c = (S.data.subjekTr || {})[n], b = SUBJEK_TR[String(n).toLowerCase()];
  if (c && c[lang]) return c[lang];
  if (b) return b[lang === 'en' ? 0 : 1];
  return n;
}
/** Cadangan yang belum dibuang + subjek simpanan + subjek yang digunakan. */
function subjectChoices() {
  var buang = S.data.subjekBuang || [], out = subjectNames(sorted());
  SUBJEK_CADANGAN.forEach(function (n) { if (out.indexOf(n) < 0 && buang.indexOf(n) < 0) out.push(n); });
  return out;
}
/** Pastikan subjek baharu ada terjemahan (guna terjemahan pelayan sekali sahaja). */
function subjTrEnsure(nama) {
  if (!nama || SUBJEK_TR[nama.toLowerCase()] || (S.data.subjekTr || {})[nama]) return;
  call('terjemah', { dari: 'bm', teks: nama }).then(function (r) {
    if (!r.ok || !r.data) return;
    var o = {}; o[nama] = { en: r.data.en || '', ar: r.data.ar || '' };
    send('simpanSubjek', { tr: o });
    render();
  }, function () {});
}
function subjectOf(id) { return (S.data.subjek || {})[id] || ''; }
function subjectNames(list) {
  var out = role() === 'pelajar' ? [] : (S.data.senaraiSubjek || []).slice();
  list.forEach(function (x) { var s = subjectOf(x.id); if (s && out.indexOf(s) < 0) out.push(s); });
  return out.sort();
}
/** Tapis topik ikut tab subjek yang dipilih ('-' = tiada subjek). */
function bySubject(list) {
  var names = subjectNames(list), s = S.subjek || '';
  if (s && (s === '-' ? !names.length || list.every(function (x) { return subjectOf(x.id); }) : names.indexOf(s) < 0)) s = S.subjek = '';
  return list.filter(function (x) { return !s || (s === '-' ? !subjectOf(x.id) : subjectOf(x.id) === s); });
}
function subjectTabs(list) {
  var names = subjectNames(list);
  if (!names.length) return '';
  var tabs = [['', t('all')]].concat(names.map(function (n) { return [n, subjL(n)]; }));
  if (list.some(function (x) { return !subjectOf(x.id); })) tabs.push(['-', t('others')]);
  return '<div class="tabs subj" role="tablist">' + tabs.map(function (x) {
    var on = (S.subjek || '') === x[0];
    var n = list.filter(function (y) { return !x[0] || (x[0] === '-' ? !subjectOf(y.id) : subjectOf(y.id) === x[0]); }).length;
    return '<button type="button" role="tab" class="chip" data-a="subjek" data-v="' + h(x[0]) + '" aria-pressed="' + on + '" aria-selected="' + on + '">📚 ' + h(x[1]) + ' <span class="num">(' + n + ')</span></button>';
  }).join('') + '</div>';
}
function friendsBoard(list, today) {
  var ada = list.filter(function (x) { return tasksOf(x, S.data.me.id).length; });
  if (!ada.length) return '';
  // Homework dan topik hari ini didahulukan
  var skor = function (x) { return (siapList(x).length ? 4 : 0) + (hwOf(x.id) ? 2 : 0) + (today && x.id === today.id ? 1 : 0); };
  var pilih = ada.slice().sort(function (a, b) { return skor(b) - skor(a); }).slice(0, 2);
  return '<section class="card solid stack friends"><h2>🏆 ' + t('friends') + '</h2><p class="small muted">' + t('friendsHint') + '</p>' + pilih.map(function (x) {
    var n = siapList(x).length;
    return '<div class="stack tight"><div class="row between"><b dir="auto">' + h(topicTitle(x)) + (hwOf(x.id) ? ' 📌' : '') + '</b><span class="badge b-pri num">' + n + ' ' + t('hwDone') + '</span></div>' + lbRows(x, 5) + '</div>';
  }).join('') + '</section>';
}
/** Raikan apabila satu checkpoint baharu dicapai. */
function checkpointCheer(tp) {
  var list = tasksOf(tp, S.data.me.id), n = countDone(list), key = tp.id;
  S.cp = S.cp || {};
  var lama = S.cp[key];
  S.cp[key] = n;
  if (lama === undefined || n <= lama) return;
  setTimeout(function () {
    toast('🚩 ' + t('cpReached', { n: n, m: list.length }));
    var el = document.querySelector('.hw-list .siap:last-of-type') || document.querySelector('.hw');
    if (el) confetti(el);
  }, 60);
}

/* =====================================================================
   12j. KOD QR (tiada perpustakaan luar, supaya sentiasa berfungsi)
   ===================================================================== */
/** Mod bait, pembetulan ralat M, versi 1 hingga 10 (cukup untuk pautan /exec). */
function qrMatrix(text) {
  var bytes = [], u = unescape(encodeURIComponent(text));
  for (var i = 0; i < u.length; i++) bytes.push(u.charCodeAt(i));
  var BLOK = [[10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27], [18, 4, 31], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]];
  var ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  var v = 0, B, total;
  for (var k = 0; k < 10; k++) {
    B = BLOK[k]; total = B[1] * B[2] + (B[3] || 0) * (B[4] || 0);
    if (bytes.length + (k < 9 ? 2 : 3) <= total) { v = k + 1; break; }
  }
  if (!v) return null;
  var bits = [], put = function (val, len) { for (var i = len - 1; i >= 0; i--) bits.push(val >>> i & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(function (b) { put(b, 8); });
  put(0, Math.min(4, total * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  var data = [];
  for (i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (var pad = 236; data.length < total; pad ^= 236 ^ 17) data.push(pad);
  // Reed-Solomon dalam GF(256)
  var EXP = [], LOG = [], x = 1;
  for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  var mul = function (a, b) { return a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0; };
  var gen = [1];
  for (i = 0; i < B[0]; i++) {
    var next = gen.concat(0);
    for (var j = 0; j < gen.length; j++) next[j + 1] ^= mul(gen[j], EXP[i]);
    gen = next;
  }
  var blocks = [], at = 0;
  [[B[1], B[2]], [B[3] || 0, B[4] || 0]].forEach(function (g) {
    for (var n = 0; n < g[0]; n++) {
      var d = data.slice(at, at + g[1]); at += g[1];
      var r = d.concat(); for (var z = 0; z < B[0]; z++) r.push(0);
      for (var a = 0; a < d.length; a++) { var f = r[a]; if (f) for (var c = 0; c < gen.length; c++) r[a + c] ^= mul(gen[c], f); }
      blocks.push({ d: d, e: r.slice(d.length) });
    }
  });
  var out = [];
  for (i = 0; i < Math.max(B[2], B[4] || 0); i++) blocks.forEach(function (b) { if (i < b.d.length) out.push(b.d[i]); });
  for (i = 0; i < B[0]; i++) blocks.forEach(function (b) { out.push(b.e[i]); });
  // Susun modul
  var N = 17 + 4 * v, m = [], fixed = [];
  for (i = 0; i < N; i++) { m.push(new Array(N).fill(0)); fixed.push(new Array(N).fill(0)); }
  var set = function (r, c, val) { if (r >= 0 && c >= 0 && r < N && c < N) { m[r][c] = val ? 1 : 0; fixed[r][c] = 1; } };
  [[0, 0], [0, N - 7], [N - 7, 0]].forEach(function (p) {
    for (var r = -1; r <= 7; r++) for (var c = -1; c <= 7; c++) {
      set(p[0] + r, p[1] + c, r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)));
    }
  });
  for (i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  ALIGN[v - 1].forEach(function (r) {
    ALIGN[v - 1].forEach(function (c) {
      if (fixed[r][c] && !(r === 6 && c > 8 && c < N - 9) && !(c === 6 && r > 8 && r < N - 9)) return;
      for (var a = -2; a <= 2; a++) for (var b = -2; b <= 2; b++) set(r + a, c + b, Math.max(Math.abs(a), Math.abs(b)) !== 1);
    });
  });
  var format = function (mask) {
    var d = mask, rem = d;
    for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    var f = ((d << 10) | rem) ^ 0x5412, bit = function (i) { return f >>> i & 1; };
    for (i = 0; i <= 5; i++) set(i, 8, bit(i));
    set(7, 8, bit(6)); set(8, 8, bit(7)); set(8, 7, bit(8));
    for (i = 9; i < 15; i++) set(8, 14 - i, bit(i));
    for (i = 0; i < 8; i++) set(8, N - 1 - i, bit(i));
    for (i = 8; i < 15; i++) set(N - 15 + i, 8, bit(i));
    set(N - 8, 8, 1);
  };
  format(0);
  if (v >= 7) {
    var rem = v;
    for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    var vb = (v << 12) | rem;
    for (i = 0; i < 18; i++) { var a = N - 11 + i % 3, b = Math.floor(i / 3); set(b, a, vb >>> i & 1); set(a, b, vb >>> i & 1); }
  }
  var idx = 0;
  for (var right = N - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (var y = 0; y < N; y++) for (j = 0; j < 2; j++) {
      var col = right - j, row = ((right + 1) & 2) === 0 ? N - 1 - y : y;
      if (!fixed[row][col] && idx < out.length * 8) { m[row][col] = out[idx >>> 3] >>> (7 - (idx & 7)) & 1; idx++; }
    }
  }
  var MASK = [function (r, c) { return (r + c) % 2; }, function (r) { return r % 2; }, function (r, c) { return c % 3; }, function (r, c) { return (r + c) % 3; }];
  var apply = function (k) { for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!fixed[r][c] && MASK[k](r, c) === 0) m[r][c] ^= 1; };
  var penalty = function () {
    var p = 0, dark = 0;
    for (var r = 0; r < N; r++) for (var dir = 0; dir < 2; dir++) {
      var run = 1;
      for (var c = 1; c < N; c++) {
        var now = dir ? m[c][r] : m[r][c], prev = dir ? m[c - 1][r] : m[r][c - 1];
        if (now === prev) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1;
      }
    }
    for (r = 0; r < N; r++) for (var c2 = 0; c2 < N; c2++) {
      dark += m[r][c2];
      if (r && c2 && m[r][c2] === m[r - 1][c2] && m[r][c2] === m[r][c2 - 1] && m[r][c2] === m[r - 1][c2 - 1]) p += 3;
    }
    return p + Math.floor(Math.abs(dark * 100 / (N * N) - 50) / 5) * 10;
  };
  var best = 0, bestP = Infinity;
  for (k = 0; k < 4; k++) { apply(k); format(k); var p = penalty(); if (p < bestP) { bestP = p; best = k; } apply(k); }
  apply(best); format(best);
  return m;
}
function qrSvg(text) {
  var m = qrMatrix(text);
  if (!m) return '';
  var d = '';
  m.forEach(function (row, r) { row.forEach(function (v, c) { if (v) d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z'; }); });
  return '<svg class="qr" viewBox="0 0 ' + (m.length + 8) + ' ' + (m.length + 8) + '" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
}
function joinCard() {
  var url = BOOT.url || '';
  if (!url) return '';
  return '<div class="aj-join">' + qrSvg(url) + '<div class="stack tight"><h3>📱 ' + t('scanJoin') + '</h3><p>' + t('scanHint') + '</p><p class="small muted brlink">' + h(url) + '</p><button type="button" class="btn sm" data-a="copyLink">' + t('copyLink') + '</button></div></div>';
}
function draftWarn(tp) {
  if (tp.status === 'terbit') return '';
  return '<div class="banner stack tight aj-draft"><b>⚠️ ' + t('draftWarn') + '</b>' + (role() === 'guru' ? '<button type="button" class="btn pri" data-a="ajarTerbit">' + t('publish') + '</button>' : '') + '</div>';
}
/** Laman yang guru buka semasa mengajar, turut dipaparkan pada peranti pelajar. */
function webShow(url) {
  if (!urlOk(url) || !/^https:/i.test(url)) return '';
  return '<div class="stack tight aj-media"><div class="row between"><span class="small muted">' + h(hostOf(url)) + '</span><a class="btn sm" target="_blank" rel="noopener" href="' + h(url) + '">' + t('openNew') + '</a></div>' + frameFor(url, 'frame tall') + '</div>';
}
/** Web yang dibenamkan dalam Google Sites selalu gagal log masuk di iPad: sediakan tab penuh. */
function inSites() {
  var a = location.ancestorOrigins, list = a ? Array.prototype.slice.call(a) : [document.referrer];
  return list.some(function (o) { return /\/\/sites\.google\.com/.test(o); });
}

/* =====================================================================
   12c2. TAJUK ARAB -> BM & ENGLISH, SUBJEK, IKUT LAMAN GURU
   ===================================================================== */
var trTimer = null;
function trStatus(msg) { var el = document.querySelector('.tr-status'); if (el) el.textContent = msg; }
/** Isi dua tajuk lain daripada tajuk yang ditaip (Arab, Melayu atau English). Tajuk yang ditaip sendiri tidak ditimpa. */
function terjemahTajuk(dari, paksa) {
  clearTimeout(trTimer);
  var f = S.forms.topic;
  if (!f) return;
  var teks = String(f[dari] || '').trim();
  if (!teks) { if (paksa) toast(t('trNeed'), true); return; }
  var auto = f.auto || (f.auto = {}), last = f.trLast || (f.trLast = {});
  if (!paksa && last[dari] === teks) return;
  var sasar = ['bm', 'en', 'ar'].filter(function (k) { return k !== dari && (paksa || !String(f[k] || '').trim() || f[k] === auto[k]); });
  if (!sasar.length) return;
  last[dari] = teks;
  trStatus('⏳ ' + t('trBusy'));
  var gagal = function (m) { last[dari] = ''; trStatus('⚠️ ' + (m || t('trFail'))); };
  call('terjemah', { dari: dari, teks: teks }).then(function (r) {
    if (S.forms.topic !== f || String(f[dari] || '').trim() !== teks) return;
    if (!r.ok) return gagal(r.message);
    sasar.forEach(function (k) {
      if (!r.data[k]) return;
      f[k] = auto[k] = r.data[k];
      var el = document.querySelector('[data-f="topic"][data-k="' + k + '"]');
      if (el) el.value = f[k];
    });
    trStatus('✓ ' + t('trDone'));
  }, function () { gagal(t('netErr')); });
}
['input', 'change'].forEach(function (jenis) {
  document.addEventListener(jenis, function (e) {
    var el = e.target;
    if (!el || !el.dataset || el.dataset.f !== 'topic' || ['ar', 'bm', 'en'].indexOf(el.dataset.k) < 0) return;
    var dari = el.dataset.k, f = S.forms.topic;
    if (f) f.trDari = dari;
    clearTimeout(trTimer);
    trTimer = setTimeout(function () { terjemahTajuk(dari, false); }, jenis === 'change' ? 0 : 1000);
  });
});

function savedSubjects() { return (S.data.senaraiSubjek || []).slice(); }
function subjectModal() {
  var semua = sorted();
  modal('<div class="stack"><h2>📚 ' + t('subjectsT') + '</h2><div class="stack tight">' + (subjectChoices().map(function (n) {
    var bil = semua.filter(function (x) { return subjectOf(x.id) === n; }).length;
    return '<div class="row between subj-row"><b dir="auto">' + h(subjL(n)) + '</b>' + (bil ? '<span class="small muted num">' + t('nTopics', { n: bil }) + '</span>'
      : '<button type="button" class="btn sm bad" data-a="subjekBuang" data-v="' + h(n) + '" aria-label="' + t('del') + ' ' + h(subjL(n)) + '">' + ic('trash', 14) + '</button>') + '</div>';
  }).join('') || '<p class="muted small">' + t('subjectHint') + '</p>') + '</div>' +
    '<label class="f">' + t('newSubject') + '<input id="subjekBaru" maxlength="40" dir="auto" autocomplete="off"></label>' +
    '<div class="row"><button type="button" class="btn pri" data-a="subjekTambah">' + ic('plus') + t('addSubject') + '</button><button type="button" class="btn" data-a="close">' + t('close') + '</button></div></div>');
}
A.subjekUrus = subjectModal;
A.subjekTambah = function () {
  var el = $('subjekBaru'), nama = el ? el.value.trim() : '';
  if (!nama) { if (el) el.focus(); return; }
  var list = savedSubjects(), buang = (S.data.subjekBuang || []).filter(function (x) { return x.toLowerCase() !== nama.toLowerCase(); });
  if (list.map(function (x) { return x.toLowerCase(); }).indexOf(nama.toLowerCase()) < 0) list.push(nama);
  send('simpanSubjek', { senarai: list, buang: buang });
  subjTrEnsure(nama);
  subjectModal();
};
A.subjekBuang = function (el) {
  var nama = val(el), semua = sorted();
  var bil = semua.filter(function (x) { return subjectOf(x.id) === nama; }).length;
  if (bil) { toast(t('subjUsed', { n: bil }), true); return; }
  if (S.subjek === nama) S.subjek = '';
  var f = S.forms.topic; if (f && f.subjek === nama) f.subjek = '';
  var buang = (S.data.subjekBuang || []).slice();
  if (SUBJEK_CADANGAN.indexOf(nama) >= 0 && buang.indexOf(nama) < 0) buang.push(nama);
  send('simpanSubjek', { senarai: savedSubjects().filter(function (x) { return x !== nama; }), buang: buang });
  if (!$('modal').hidden) subjectModal(); else render();
};
A.pilihSubjek = function (el) {
  var f = S.forms.topic; if (!f) return;
  f.subjek = f.subjek === val(el) ? '' : val(el);
  render();
};
A.terjemah = function () { var f = S.forms.topic; terjemahTajuk(f.trDari || (String(f.bm || '').trim() ? 'bm' : 'ar'), true); };
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && e.target && e.target.id === 'subjekBaru') { e.preventDefault(); A.subjekTambah(); }
});

/* ---------- pelajar mengikut laman yang guru buka ---------- */
function ajarIkut(url) {
  if (!AJ) return;
  AJ.ikut = url || '';
  var lama = AJ.el.querySelector('.aj-ikut');
  if (lama) lama.remove();
  if (AJ.ikut && AJ.tp.status === 'terbit') {
    var d = document.createElement('div');
    d.className = 'aj-ikut';
    d.innerHTML = '<span class="grow">📡 ' + t('followOn') + ' <b>' + h(hostOf(AJ.ikut)) + '</b></span><button type="button" class="btn sm" data-a="ikutHenti">✕ ' + t('followStop') + '</button>';
    AJ.el.insertBefore(d, AJ.el.querySelector('.aj-body'));
  }
  siarHantar();
}
A.ikutHenti = function () { ajarIkut(''); };
document.addEventListener('click', function (e) {
  if (!AJ || !e.target.closest) return;
  var a = e.target.closest('#ajar .aj-body a[target="_blank"]');
  if (a && /^https:/i.test(a.href) && a.href.length <= 1000) ajarIkut(a.href);
}, true);
// Tampal pautan di langkah "Laman web": terus dipaparkan kepada kelas
document.addEventListener('change', function (e) {
  var el = e.target;
  if (AJ && el && el.classList && el.classList.contains('aj-url') && el.value.trim()) A.ajarWeb(el);
});

/* =====================================================================
   12c3. PILIH NAMA (mesin sepit, roda impian, kad rawak)
   ===================================================================== */
var PK = null;
var PK_WARNA = ['#F472B6', '#FBBF24', '#34D399', '#60A5FA', '#A78BFA', '#FB7185', '#22D3EE', '#FB923C'];
var PK_TEMA = [['cakar', '🕹️', 'themeClaw'], ['roda', '🎡', 'themeWheel'], ['kad', '🃏', 'themeCard']];

function pkNada(f, lama, jenis, kuat) {
  if (!sound.on) return;
  try {
    var c = audioCtx(), o = c.createOscillator(), g = c.createGain(), m = c.currentTime;
    o.type = jenis || 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(kuat || .14, m); g.gain.exponentialRampToValueAtTime(.001, m + lama);
    o.connect(g); g.connect(c.destination); o.start(m); o.stop(m + lama);
  } catch (e) {}
}
function pkRawak(n) {
  try { var a = new Uint32Array(1); window.crypto.getRandomValues(a); return a[0] % n; }
  catch (e) { return Math.floor(Math.random() * n); }
}
function pkNamaKelas(id) {
  var simpan = lines((S.data.senaraiNama || {})[id] || '');
  return simpan.length ? simpan : activeStudents(id).map(function (u) { return u.nama; }).sort();
}
function pkSemua() { return lines(PK.d.teks); }
/** Nama yang belum dipanggil: [{i: baris, n: nama}] */
function pkBaki() {
  return pkSemua().map(function (n, i) { return { i: i, n: n }; }).filter(function (x) { return PK.d.buang.indexOf(x.i) < 0; });
}
function pkSimpan() { store.set('wkd_pk', PK.d); }
function pkInisial(n) {
  var p = n.trim().split(/\s+/);
  return (Array.from(p[0])[0] + (p[1] ? Array.from(p[1])[0] : '')).toUpperCase();
}
function pkPendek(n, had) { var a = Array.from(n); return a.length > had ? a.slice(0, had - 1).join('') + '…' : n; }
function pkNanti(fn, ms) { PK.timers.push(setTimeout(fn, ms * (TENANG ? .2 : 1))); }
function pkBerhenti() {
  if (!PK) return;
  PK.timers.forEach(clearTimeout); PK.timers = [];
  if (PK.raf) cancelAnimationFrame(PK.raf);
  PK.sibuk = false; PK.win = null;
}
function pkBuka() {
  if (PK || role() === 'pelajar') return;
  var d = store.get('wkd_pk', null) || { teks: '', buang: [], tema: 'cakar' };
  var el = document.createElement('div');
  el.id = 'pick'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', t('pickName'));
  PK = { el: el, d: d, timers: [], raf: 0, sibuk: false, win: null, sudut: 0 };
  var kelas = (S.data.kelas || []).filter(function (k) { return pkNamaKelas(k.id).length; });
  el.innerHTML = '<header class="aj-top"><b class="grow">🎯 ' + t('pickName') + '</b><span class="num pk-count"></span><button type="button" class="btn sm" data-a="pkSenarai">📝 ' + t('pkList') + '</button><button type="button" class="btn sm bad" data-a="pkTutup" aria-label="' + t('close') + '">✕</button></header>' +
    '<div class="pk-themes" role="tablist">' + PK_TEMA.map(function (x) { return '<button type="button" role="tab" class="chip" data-a="pkTema" data-v="' + x[0] + '">' + x[1] + ' ' + t(x[2]) + '</button>'; }).join('') + '</div>' +
    '<div class="pk-main"><aside class="pk-list stack tight"' + (lines(d.teks).length ? ' hidden' : '') + '><label class="f">' + t('pkPaste') + '<textarea class="pk-teks" dir="auto" rows="8">' + h(d.teks) + '</textarea></label>' +
    (kelas.length ? '<div class="chips">' + kelas.map(function (k) { return '<button type="button" class="chip" data-a="pkKelas" data-v="' + h(k.id) + '">👥 ' + h(k.nama) + '</button>'; }).join('') + '</div>' : '') +
    '</aside><div class="pk-stage"></div></div>' +
    '<footer class="pk-foot"><button type="button" class="btn gold pk-go" data-a="pkMula">▶ ' + t('pkStart') + '</button><button type="button" class="btn pk-semula" data-a="pkSemula" hidden>↺ ' + t('pkReset') + '</button></footer>';
  document.body.appendChild(el);
  document.body.classList.add('mengajar');
  pkLukis();
}
function pkTutup() {
  if (!PK) return;
  pkBerhenti(); PK.el.remove(); PK = null;
  if (!AJ) document.body.classList.remove('mengajar');
}
function pkKira() {
  var baki = pkBaki().length;
  PK.el.querySelector('.pk-count').textContent = '👥 ' + baki + ' / ' + pkSemua().length;
  PK.el.querySelector('.pk-go').disabled = !baki || PK.sibuk;
  PK.el.querySelector('.pk-semula').hidden = !PK.d.buang.length || PK.sibuk || !baki;
}
/** Lukis pentas mengikut tema semasa. */
function pkLukis() {
  pkBerhenti();
  var stage = PK.el.querySelector('.pk-stage'), baki = pkBaki(), tema = PK.d.tema;
  Array.prototype.forEach.call(PK.el.querySelectorAll('.pk-themes .chip'), function (b) {
    b.setAttribute('aria-pressed', b.dataset.v === tema); b.setAttribute('aria-selected', b.dataset.v === tema); b.disabled = false;
  });
  pkKira();
  if (!baki.length) {
    stage.innerHTML = '<div class="aj-center">' + (pkSemua().length ? '<p class="aj-big">🎉</p><h2>' + t('pkAllDone') + '</h2><button type="button" class="btn pri" data-a="pkSemula">↺ ' + t('pkReset') + '</button>'
      : '<p class="aj-big">📝</p><h2>' + t('pkEmpty') + '</h2>') + '</div>';
    return;
  }
  if (tema === 'roda') {
    stage.innerHTML = '<div class="pk-wheel"><span class="pk-pin">▼</span><canvas width="1000" height="1000" role="img" aria-label="' + t('themeWheel') + '"></canvas></div>';
    pkRoda(baki, PK.sudut);
  } else if (tema === 'kad') {
    stage.innerHTML = '<div class="pk-cards">' + baki.slice(0, 60).map(function (x, i) {
      return '<div class="pk-card" data-i="' + x.i + '" style="--w:' + PK_WARNA[i % PK_WARNA.length] + '"><div class="pk-in"><span class="pk-front">⭐<b class="num">' + (i + 1) + '</b></span><span class="pk-back" dir="auto">' + h(x.n) + '</span></div></div>';
    }).join('') + '</div>';
  } else {
    stage.innerHTML = '<div class="pk-claw"><div class="pk-rail"></div><div class="pk-arm"><span class="pk-head"><i></i><i></i><i></i></span></div><div class="pk-chute">🎁</div></div>';
    pkBola(baki);
  }
}
function pkRoda(baki, sudut) {
  var cv = PK.el.querySelector('canvas'), g = cv && cv.getContext('2d');
  if (!g) return;
  var n = baki.length, step = Math.PI * 2 / n;
  g.clearRect(0, 0, 1000, 1000);
  g.save(); g.translate(500, 500);
  for (var i = 0; i < n; i++) {
    var a = sudut + i * step;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 485, a, a + step); g.closePath();
    g.fillStyle = PK_WARNA[(i === n - 1 && n % PK_WARNA.length === 1 ? 3 : i) % PK_WARNA.length]; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = n > 50 ? 1 : 3; g.stroke();
    g.save(); g.rotate(a + step / 2);
    g.fillStyle = '#0F172A'; g.textAlign = 'right'; g.textBaseline = 'middle';
    g.font = '700 ' + Math.max(14, Math.min(46, 1500 / Math.max(n, 12) * (n > 24 ? 1 : .8))) + 'px sans-serif';
    g.fillText(pkPendek(baki[i].n, 18), 460, 0);
    g.restore();
  }
  g.beginPath(); g.arc(0, 0, 62, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
  g.font = '64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🎯', 0, 4);
  g.restore();
}
/** Susun bola di dasar mesin (maksimum 48 dipaparkan). */
function pkBola(baki) {
  var box = PK.el.querySelector('.pk-claw'), W = box.clientWidth || 640, H = box.clientHeight || 420;
  var papar = baki.slice(0, 48), mula = Math.min(110, W * .22), lebar = W - mula - 10;
  var saiz = Math.max(30, Math.min(64, Math.floor(Math.sqrt(lebar * H * .34 / papar.length))));
  var lajur = Math.max(1, Math.floor(lebar / saiz));
  papar.forEach(function (x, i) {
    var b = document.createElement('span');
    var baris = Math.floor(i / lajur), lj = i % lajur;
    b.className = 'pk-ball'; b.dataset.i = x.i; b.title = x.n; b.textContent = pkInisial(x.n);
    b.style.cssText = 'width:' + saiz + 'px;height:' + saiz + 'px;font-size:' + Math.round(saiz * .34) + 'px;left:' + Math.round(mula + lj * saiz + (baris % 2) * saiz * .3) + 'px;bottom:' + Math.round(8 + baris * saiz * .86) + 'px;--w:' + PK_WARNA[x.i % PK_WARNA.length];
    box.appendChild(b);
  });
  PK.saiz = saiz;
}
function pkMula() {
  if (!PK || PK.sibuk) return;
  if (PK.el.querySelector('.pk-win')) pkLukis();
  var baki = pkBaki();
  if (!baki.length) return;
  var k = pkRawak(baki.length), win = baki[k];
  PK.sibuk = true;
  PK.el.querySelector('.pk-list').hidden = true;
  Array.prototype.forEach.call(PK.el.querySelectorAll('.pk-themes .chip'), function (b) { b.disabled = true; });
  pkKira();
  play('drum');
  if (PK.d.tema === 'roda') pkPusing(baki, k, win);
  else if (PK.d.tema === 'kad') pkSelak(baki, k, win);
  else pkSepit(win);
}
function pkPusing(baki, k, win) {
  var step = Math.PI * 2 / baki.length, dua = Math.PI * 2;
  var sasar = -Math.PI / 2 - (k + .2 + pkRawak(60) / 100) * step;
  var mula = PK.sudut, jarak = ((sasar - mula) % dua + dua) % dua + dua * 6;
  var tempoh = TENANG ? 700 : 4800, t0 = null, petak = -1;
  var gerak = function (kini) {
    if (!PK) return;
    if (t0 === null) t0 = kini;
    var p = Math.min(1, (kini - t0) / tempoh), e = 1 - Math.pow(1 - p, 4);
    PK.sudut = mula + jarak * e;
    pkRoda(baki, PK.sudut);
    var i = Math.floor((((-Math.PI / 2 - PK.sudut) % dua) + dua) % dua / step);
    if (i !== petak) { petak = i; pkNada(520 + (i % 5) * 60, .05, 'square', .06); }
    if (p < 1) PK.raf = requestAnimationFrame(gerak);
    else pkMenang(win);
  };
  PK.raf = requestAnimationFrame(gerak);
}
function pkSelak(baki, k, win) {
  var kad = Array.prototype.slice.call(PK.el.querySelectorAll('.pk-card'));
  if (k >= kad.length) { var ganti = kad[pkRawak(kad.length)]; ganti.dataset.i = win.i; ganti.querySelector('.pk-back').textContent = win.n; }
  var sasar = PK.el.querySelector('.pk-card[data-i="' + win.i + '"]');
  var masa = 0, jumlah = 26, lalu = null;
  for (var s = 0; s <= jumlah; s++) {
    masa += 70 + Math.pow(s / jumlah, 3) * 330;
    (function (s, bila) {
      pkNanti(function () {
        if (lalu) lalu.classList.remove('nyala');
        lalu = s === jumlah ? sasar : kad[pkRawak(kad.length)];
        lalu.classList.add('nyala');
        pkNada(440 + s * 22, .07, 'square', .07);
      }, bila);
    })(s, masa);
  }
  pkNanti(function () { sasar.classList.add('flip'); pkNada(880, .35); }, masa + 500);
  pkNanti(function () { pkMenang(win); }, masa + 1400);
}
function pkSepit(win) {
  var box = PK.el.querySelector('.pk-claw'), arm = box.querySelector('.pk-arm'), bola = box.querySelector('.pk-ball[data-i="' + win.i + '"]');
  var W = box.clientWidth || 640, H = box.clientHeight || 420, saiz = PK.saiz || 48;
  if (!bola) {
    bola = box.querySelector('.pk-ball');
    bola.dataset.i = win.i; bola.title = win.n; bola.textContent = pkInisial(win.n);
  }
  var x = parseFloat(bola.style.left) + saiz / 2, bawah = parseFloat(bola.style.bottom);
  var pendek = 46, dalam = Math.max(pendek, H - bawah - saiz - 26);
  var ke = function (px, panjang) { arm.style.left = px + 'px'; if (panjang) arm.style.height = panjang + 'px'; pkNada(180, .18, 'sawtooth', .05); };
  pkNanti(function () { ke(W * (.45 + pkRawak(45) / 100)); }, 50);
  pkNanti(function () { ke(W * (.25 + pkRawak(25) / 100)); }, 800);
  pkNanti(function () { ke(x); }, 1550);
  pkNanti(function () { ke(x, dalam); }, 2350);
  pkNanti(function () { arm.classList.add('genggam'); bola.classList.add('dipegang'); pkNada(660, .15); }, 3150);
  pkNanti(function () {
    ke(x, pendek);
    bola.style.bottom = (H - pendek - saiz - 26) + 'px';
  }, 3450);
  pkNanti(function () { var c = Math.min(55, W * .11); ke(c); bola.style.left = (c - saiz / 2) + 'px'; }, 4250);
  pkNanti(function () { arm.classList.remove('genggam'); bola.style.bottom = '12px'; pkNada(330, .25); }, 5100);
  pkNanti(function () { pkMenang(win); }, 5800);
}
function pkMenang(win) {
  if (!PK) return;
  PK.sibuk = false; PK.win = win;
  Array.prototype.forEach.call(PK.el.querySelectorAll('.pk-themes .chip'), function (b) { b.disabled = false; });
  pkKira();
  var d = document.createElement('div');
  d.className = 'pk-win';
  d.innerHTML = '<p class="aj-kicker">🎉 ' + t('pkChosen') + '</p><h2 dir="auto" aria-live="assertive">' + h(win.n) + '</h2><div class="row aj-center-row"><button type="button" class="btn bad" data-a="pkSingkir">✖ ' + t('pkRemove') + '</button><button type="button" class="btn" data-a="pkOk">' + t('pkKeep') + '</button></div>';
  PK.el.querySelector('.pk-stage').appendChild(d);
  play('cheer');
  confetti(d.querySelector('h2'));
  if (AJ) { AJ.pilih = pkPendek(win.n, 50).replace(/\|/g, ' ') + '|' + uid(); siarHantar(); }
}
A.pkBuka = pkBuka;
A.pkTutup = pkTutup;
A.pkMula = pkMula;
A.pkOk = pkLukis;
A.pkSingkir = function () {
  if (PK.win) PK.d.buang.push(PK.win.i);
  pkSimpan(); pkLukis();
};
A.pkSemula = function () { PK.d.buang = []; pkSimpan(); pkLukis(); };
A.pkTema = function (el) { if (PK.sibuk) return; PK.d.tema = val(el); pkSimpan(); pkLukis(); };
A.pkSenarai = function () {
  var box = PK.el.querySelector('.pk-list');
  box.hidden = !box.hidden;
  if (!PK.sibuk) pkLukis();
};
A.pkKelas = function (el) {
  PK.d.teks = pkNamaKelas(val(el)).join('\n');
  PK.d.buang = [];
  PK.el.querySelector('.pk-teks').value = PK.d.teks;
  pkSimpan(); pkLukis();
};
var pkTimer = null;
document.addEventListener('input', function (e) {
  if (!PK || !e.target.classList || !e.target.classList.contains('pk-teks')) return;
  PK.d.teks = e.target.value; PK.d.buang = [];
  pkSimpan(); pkKira();
  clearTimeout(pkTimer);
  pkTimer = setTimeout(function () { if (PK && !PK.sibuk) pkLukis(); }, 300);
});
document.addEventListener('keydown', function (e) { if (PK && e.key === 'Escape') pkTutup(); });

/** Peranti pelajar: umumkan nama yang dipilih guru. */
function pkUmum(s) {
  if (!s || !s.pilih || s.pilih === SP.pilih) return;
  SP.pilih = s.pilih;
  var nama = s.pilih.split('|')[0], saya = S.data.me.nama && nama.trim().toLowerCase() === S.data.me.nama.trim().toLowerCase();
  var lama = document.querySelector('.pk-call'); if (lama) lama.remove();
  var d = document.createElement('div');
  d.className = 'pk-call' + (saya ? ' saya' : ''); d.setAttribute('role', 'alert');
  d.innerHTML = '<p>🎯 ' + t(saya ? 'pkYou' : 'pkChosen') + '</p><b dir="auto">' + h(nama) + '</b>';
  document.body.appendChild(d);
  beep('s_guru');
  setTimeout(function () { d.remove(); }, 7000);
}

/* =====================================================================
   12d. KILAUAN (mengikut anak panah dan apabila ditekan)
   ===================================================================== */
var TENANG = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var KILAT = '.btn,.chip,button.card,a.card,.pick,.tabbar button,.side button,.nav button,.snd,.switch button';
function spark(x, y, jauh, saiz) {
  if (TENANG || document.querySelectorAll('.spark').length > 60) return;
  var s = document.createElement('i');
  s.className = 'spark'; s.setAttribute('aria-hidden', 'true');
  var a = Math.random() * 6.283, r = jauh * (.4 + Math.random() * .6);
  s.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--dx:' + Math.round(Math.cos(a) * r) + 'px;--dy:' + Math.round(Math.sin(a) * r) + 'px;--s:' + Math.round(saiz * (.6 + Math.random() * .6)) + 'px';
  document.body.appendChild(s);
  setTimeout(function () { s.remove(); }, 700);
}
function confetti(el) {
  var r = el.getBoundingClientRect();
  for (var i = 0; i < 22; i++) spark(r.left + Math.random() * r.width, r.top + r.height / 2, 90, 16);
}
function sweep() {
  if (TENANG) return;
  var d = document.createElement('div');
  d.className = 'sweep'; d.setAttribute('aria-hidden', 'true');
  document.body.appendChild(d);
  setTimeout(function () { d.remove(); }, 900);
}
(function () {
  var lampu = document.createElement('div'), lepas = 0;
  lampu.id = 'spot'; lampu.setAttribute('aria-hidden', 'true');
  document.body.appendChild(lampu);
  function sasar(e) {
    var el = e.target && e.target.closest ? e.target.closest(KILAT) : null;
    if (el) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
    return el;
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    sasar(e);
    lampu.style.opacity = '1';
    lampu.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
    var now = Date.now();
    if (now - lepas > 70) { lepas = now; spark(e.clientX, e.clientY, 26, 9); }
  }, { passive: true });
  document.addEventListener('pointerleave', function () { lampu.style.opacity = '0'; });
  document.addEventListener('pointerdown', function (e) {
    var el = sasar(e);
    if (!el || el.disabled) return;
    for (var i = 0; i < 9; i++) spark(e.clientX, e.clientY, 52, 13);
    el.classList.remove('kilau'); void el.offsetWidth; el.classList.add('kilau');
    setTimeout(function () { el.classList.remove('kilau'); }, 650);
  }, { passive: true });
})();

/* =====================================================================
   13. MULA
   ===================================================================== */
function start() {
  if (!S.data) return;
  if (role() === 'baru') return registerScreen();
  render();
  siarMula();
  if (role() === 'pelawat' && !S.lwLogged) { S.lwLogged = true; call('catatLawatan', {}).then(null, function () { S.lwLogged = false; }); }
}

function init() {
  var nav = navigator;
  if ((nav.deviceMemory && nav.deviceMemory <= 4) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4)) document.documentElement.classList.add('lite');
  document.documentElement.dataset.theme = store.get('wkd_theme2', 'light');
  setDir();
  dock();
  applyFont();
  window.addEventListener('popstate', function (e) {
    if (!S.data || role() === 'baru') return;
    var st = e.state || {};
    closeModal(); go(st.v || NAV[role()][0][0], st.p, true);
  });
  if (!S.token) {
    // Skrin log masuk: guna salinan terakhir serta-merta, kemudian segarkan bahasa/fon/ID guru daripada server
    loginScreen('');
    WKD.loadBoot().then(function () {
      var baru = BOOT.bahasa || lang;
      if (!S.token && !S.data) { lang = baru; applyLang(); applyFont(); if (!LG.mod && !LG.busy) loginScreen(''); else loginRender(); }
    }, function () {});
    return;
  }
  // Papar salinan tempatan serta-merta, kemudian segarkan di belakang
  var email = emailToken(S.token), snap = store.get('wkd_snap', null), out = store.get('wkd_outbox', null), k = store.get('wkd_kunci', null);
  if (out && out.email === email) S.outbox = out.ops;
  if (k && k.email === email) S.kunci = k.k;
  if (snap && snap.email === email && snap.data.me.peranan !== 'baru') { S.data = snap.data; start(); }
  refresh().then(pump);
}
/* =====================================================================
   DOKUMEN GURU: Pelan Mengajar (برنامج التدريس) dan Program Kerja (برنامج العمل)
   Fail apa-apa jenis disimpan seperti asal. Borang Word boleh diisi automatik daripada Program Kerja.
   ===================================================================== */
var DK = { wk: {}, openL: {}, cache: {}, sel: { rancang: '', program: '' }, ed: {}, ak: {}, topics: null, topicsKey: '', busy: false };
var DK_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
function dkList(jenis) { return (S.data.dokumen || []).filter(function (x) { return x.jenis === jenis; }).sort(function (a, b) { return a.masa < b.masa ? 1 : -1; }); }
function dkKind(d) {
  var n = String(d.nama || '').toLowerCase();
  if (/\.docx$/.test(n)) return 'docx';
  if (/\.xlsx$/.test(n)) return 'xlsx';
  if (/\.pdf$/.test(n) || d.mime === 'application/pdf') return 'pdf';
  if (/\.(png|jpe?g|gif|webp)$/.test(n) || /^image\//.test(d.mime || '')) return 'img';
  return 'lain';
}
function dkEmoji(k, nama) { return k === 'docx' || /\.docx?$/i.test(nama) ? '📝' : k === 'xlsx' || /\.xlsx?$|\.csv$/i.test(nama) ? '📊' : k === 'pdf' ? '📕' : k === 'img' ? '🖼️' : /\.pptx?$/i.test(nama) ? '📽️' : '📄'; }
function dkSize(n) { n = Number(n) || 0; return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
function dkSaveAs(u8, nama, mime) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([u8], { type: mime || 'application/octet-stream' }));
  a.download = nama; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
}
function dkLoad(id) {
  var c = DK.cache[id];
  if (c) return c.p || Promise.resolve(c);
  var meta = by(S.data.dokumen, id);
  if (!meta) return Promise.resolve(null);
  c = DK.cache[id] = { state: 'loading', kind: dkKind(meta), meta: meta };
  c.p = call('ambilDokumen', { id: id }).then(function (r) {
    if (!r.ok) throw new Error(r.message || t('dkErr'));
    c.u8 = DOKUMEN.fromB64(r.data.data);
    if (c.kind === 'docx') return DOKUMEN.analyse(c.u8).then(function (an) { c.an = an; });
    if (c.kind === 'xlsx') return DOKUMEN.xlsxHtml(c.u8).then(function (hh) { c.html = hh; });
    if (c.kind === 'pdf' || c.kind === 'img') c.url = URL.createObjectURL(new Blob([c.u8], { type: c.kind === 'pdf' ? 'application/pdf' : (meta.mime || 'image/png') }));
  }).then(function () { c.state = 'ok'; return c; }, function (e) { c.state = 'err'; c.err = e && e.message || t('dkErr'); return c; })
    .then(function (x) { delete c.p; render(); return x; });
  return c.p;
}
/** Muat semua Program Kerja (Word) sekali untuk senarai topik isi automatik dan minggu semasa. */
function dkMata(d) { return (d && d.mata) || ''; }
/** Senarai subjek (المادة) daripada fail Program Kerja yang diupload. */
function dkSubjects() {
  var out = [];
  dkList('program').forEach(function (d) { var m = dkMata(d).trim(); if (m && out.indexOf(m) < 0) out.push(m); });
  return out;
}
/** Padankan nilai medan المادة dalam pelajaran dengan satu subjek. */
function dkSubjOf(v) {
  var n = dkNa(v); if (!n) return '';
  var ss = dkSubjects(), i;
  for (i = 0; i < ss.length; i++) if (dkNa(ss[i]) === n) return ss[i];
  for (i = 0; i < ss.length; i++) if (n.indexOf(dkNa(ss[i])) >= 0 || dkNa(ss[i]).indexOf(n) >= 0) return ss[i];
  return '';
}
function dkMataModal(cur, act, id) {
  var ss = dkSubjects();
  modal('<h3>' + t('dkMata') + '</h3><p>' + t('dkMataAsk') + '</p><label class="f"><input id="dkMtIn" list="dkMtL" dir="auto" maxlength="60" value="' + h(cur || '') + '"></label><datalist id="dkMtL">' + ss.map(function (x) { return '<option value="' + h(x) + '">'; }).join('') + '</datalist>' +
    '<div class="row"><button class="btn pri" data-a="' + act + '" data-v="' + h(id || '') + '">' + t('dkMataOk') + '</button><button class="btn" data-a="close">' + t('cancel') + '</button></div>');
  var inp = $('dkMtIn'); if (inp) { inp.focus(); inp.select(); }
}
function dkUploadFiles(jenis, files, mata) {
  return files.reduce(function (pr, f) {
    return pr.then(function () {
      if (f.size > 30 * 1024 * 1024) { toast(f.name + ': ' + t('dkBig'), true); return; }
      toast(t('dkUploading'));
      return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = no; r.readAsDataURL(f); }).then(function (b64) {
        return call('simpanDokumen', { clientId: uid(), jenis: jenis, mata: mata || '', fail: { nama: f.name, mime: f.type || 'application/octet-stream', data: b64 } });
      }).then(function (r) {
        if (!r.ok) return toast(f.name + ': ' + r.message, true);
        S.data.dokumen = (S.data.dokumen || []).concat([r.data.dokumen]); DK.sel[jenis] = r.data.dokumen.id; DK.topics = null; DK.topicsKey = ''; toast(t('dkUploaded')); render();
      }, function () { toast(t('netErr'), true); });
    });
  }, Promise.resolve());
}
function dkEnsureTopics() {
  var progs = dkList('program').filter(function (d) { return dkKind(d) === 'docx'; }), key = progs.map(function (d) { return d.id + d.masa + dkMata(d); }).join();
  if (DK.topicsKey === key && DK.topics) return;
  if (DK.loadingKey === key) return;
  DK.loadingKey = key;
  Promise.all(progs.map(function (d) { return dkLoad(d.id); })).then(function (cs) {
    var all = [], rows = [];
    cs.forEach(function (c, i) {
      if (!c || !c.an) return;
      c.an.topics.forEach(function (x) { var y = {}; Object.keys(x).forEach(function (k) { y[k] = x[k]; }); y.docNama = progs[i].nama; y.mata = dkMata(progs[i]); all.push(y); });
      (c.an.rows || []).forEach(function (x) { var z = {}; Object.keys(x).forEach(function (k) { z[k] = x[k]; }); z.mata = dkMata(progs[i]); z.docNama = progs[i].nama; rows.push(z); });
    });
    DK.topics = all; DK.rows = rows; DK.topicsKey = key; DK.loadingKey = ''; render();
  });
}
function dkWeekChip() {
  if (!DK.topics || !DK.topics.length) return '';
  var w = DOKUMEN.currentWeek(DK.topics);
  return w ? '<span class="chip dk-week" aria-live="polite">📅 ' + t('dkWeekNow') + ': <b>' + h(w.minggu) + '</b> <span class="muted" dir="auto">(' + h(w.dari) + ' – ' + h(w.ke) + ')</span></span>' : '';
}
function dkEdits(id) { var e = DK.ed[id] || {}; return Object.keys(e).map(function (k) { return e[k]; }); }
function dkFieldVal(id, f, tbl) {
  var e = (DK.ed[id] || {})[tbl + '|' + f.row + '|' + f.cell];
  return e ? e.lines.join('\n') : f.lines.join('\n');
}
function dkLessonWeek(id, L) {
  var f = L.fields.filter(function (z) { return z.nlabel === 'الأسبوع'; })[0];
  return f ? String(dkFieldVal(id, f, L.tbl)).replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/\D/g, '') : '';
}
function dkFolders(id, c) {
  var ls = c.an.lessons, cnt = {}, keys = [];
  ls.forEach(function (L) { var w = dkLessonWeek(id, L); if (!(w in cnt)) { cnt[w] = 0; keys.push(w); } cnt[w]++; });
  keys.sort(function (a, b) { return (a === '' ? 1e9 : +a) - (b === '' ? 1e9 : +b); });
  var sel = DK.wk[id];
  if (sel === undefined) { var cw = DK.topics && DOKUMEN.currentWeek(DK.topics); sel = cw && cnt[cw.minggu] ? cw.minggu : '*'; }
  if (sel !== '*' && !(sel in cnt)) sel = '*';
  var html = '<div class="dk-folders" role="group" aria-label="' + t('dkWeek') + '">' +
    ['*'].concat(keys).map(function (k) {
      var n = k === '*' ? ls.length : cnt[k], lab = k === '*' ? t('dkWeekAll') : k === '' ? t('dkNoWeek') : t('dkWeek') + ' ' + k;
      return '<button type="button" class="btn dk-folder' + (sel === k ? ' on' : '') + '" aria-pressed="' + (sel === k) + '" data-a="dkWeek" data-v="' + h(id) + '" data-w="' + h(k) + '">' + (sel === k ? '📂' : '📁') + ' ' + h(lab) + ' <span class="chip">' + n + '</span></button>';
    }).join('') + '</div>';
  return { html: html, sel: sel };
}
function dkLessonCard(id, L, i) {
  var g = function (n) { var f = L.fields.filter(function (z) { return z.nlabel === n; })[0]; return f ? dkFieldVal(id, f, L.tbl).replace(/\s+/g, ' ').trim() : ''; };
  var edited = L.fields.some(function (f) { return (DK.ed[id] || {})[L.tbl + '|' + f.row + '|' + f.cell]; });
  var head = [g('الأسبوع') ? t('dkWeek') + ' ' + g('الأسبوع') : '', g('اليوم'), g('التاريخ المسيحي')].filter(Boolean).join(' · ');
  return '<button type="button" class="card solid dk-lcard" data-a="dkLesson" data-v="' + h(id) + '" data-l="' + i + '"><b>' + t('dkLesson', { n: i + 1 }) + '</b>' + (edited ? ' <span class="chip gold">' + t('dkEditedMark') + '</span>' : '') +
    '<span class="small muted" dir="auto">' + h(head) + '</span><span class="dk-lt" dir="auto">' + (h(g('الموضوع')) || '—') + '</span>' +
    '<span class="small" dir="auto">' + h(g('الفصل')) + '</span><span class="small muted" dir="auto">' + h([g('الحصة') ? t('dkPeriodNo') + ' ' + g('الحصة') : '', g('الوقت')].filter(Boolean).join(' · ')) + '</span></button>';
}
var DK_DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
var DK_GM = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
var DK_HM = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
function dkLatin(x) { return String(x || '').replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x660; }); }
function dkNa(x) { return String(x || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/الثاني/g, 'الاخر').replace(/الثانيه/g, 'الاخره').replace(/\s+/g, ' ').trim(); }
function dkIdx(list, name) { var n = dkNa(name); for (var i = 0; i < list.length; i++) if (dkNa(list[i]) === n) return i; return -1; }
function dkParseGreg(txt) {
  var m = dkLatin(txt).match(/(\d{1,2})\s+([^\d\s]+)\s+(\d{4})/); if (!m) return '';
  var k = dkIdx(DK_GM, m[2]); if (k < 0) return '';
  return m[3] + '-' + ('0' + (k + 1)).slice(-2) + '-' + ('0' + m[1]).slice(-2);
}
function dkFmtGreg(iso) { var p = iso.split('-'); return Number(p[2]) + ' ' + DK_GM[Number(p[1]) - 1] + ' ' + p[0] + 'م'; }
function dkParseHj(txt) {
  var m = dkLatin(txt).match(/(\d{1,2})\s+(.+?)\s+(\d{4})\s*(\S*)/); if (!m) return { d: 0, m: -1, y: 0, suf: 'هـ' };
  return { d: Number(m[1]), m: dkIdx(DK_HM, m[2]), y: Number(m[3]), suf: m[4] || 'هـ' };
}
function dkFmtHj(o) { return o.d + ' ' + DK_HM[o.m] + ' ' + o.y + (o.suf || 'هـ'); }
function dkHjFromIso(iso) {
  try {
    var p = iso.split('-'), dt = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12);
    var parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(dt), o = {};
    parts.forEach(function (x) { o[x.type] = x.value; });
    return { d: Number(o.day), m: Number(o.month) - 1, y: parseInt(o.year, 10) };
  } catch (e) { return null; }
}
function dkOpts(list, cur, ph) {
  var o = '<option value="">' + h(ph) + '</option>';
  list.forEach(function (x, k) { o += '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + h(x) + '</option>'; });
  return o;
}
/** Kawalan khas (guru): minggu/hari dropdown, tarikh Masihi dan Hijri dipilih, bukan ditaip. */
function dkSpecial(id, i, f, v) {
  var at = ' data-doc="' + h(id) + '" data-l="' + i + '"';
  if (f.nlabel === 'الأسبوع') {
    var n = Number(dkLatin(v).replace(/\D/g, '')) || 0, o = '<option value="">' + t('dkPickWk') + '</option>';
    for (var w = 1; w <= 40; w++) o += '<option value="' + w + '"' + (w === n ? ' selected' : '') + '>' + w + '</option>';
    if (v && !n) o += '<option value="raw" selected>' + h(v) + '</option>';
    return '<select class="dk-sp" data-sp="wk"' + at + '>' + o + '</select>';
  }
  if (f.nlabel === 'المادة') {
    var ss = dkSubjects(); if (!ss.length) return '';
    var cur = dkSubjOf(v), om = '<option value="">' + t('dkPick') + '</option>';
    ss.forEach(function (x) { om += '<option value="' + h(x) + '"' + (x === cur ? ' selected' : '') + '>' + h(x) + '</option>'; });
    if (v && !cur) om += '<option value="raw" selected>' + h(v) + '</option>';
    return '<select class="dk-sp" data-sp="mat"' + at + '>' + om + '</select>';
  }
  if (f.nlabel === 'اليوم') {
    var di = dkIdx(DK_DAYS, v), od = dkOpts(DK_DAYS, di, t('dkPickDay'));
    if (v && di < 0) od += '<option value="raw" selected>' + h(v) + '</option>';
    return '<select class="dk-sp" data-sp="day"' + at + '>' + od + '</select>';
  }
  if (f.nlabel === 'التاريخ المسيحي') return '<input type="date" class="dk-sp" data-sp="greg" value="' + h(dkParseGreg(v)) + '"' + at + '>' + (dkParseGreg(v) ? '' : (v ? '<span class="small muted" dir="auto">' + h(v) + '</span>' : ''));
  if (f.nlabel === 'التاريخ الهجري') {
    var hj = dkParseHj(v), dd = '<option value="">' + t('dkHjD') + '</option>', yy = '<option value="">' + t('dkHjY') + '</option>', y0 = hj.y || 1447;
    for (var a = 1; a <= 30; a++) dd += '<option value="' + a + '"' + (a === hj.d ? ' selected' : '') + '>' + a + '</option>';
    for (var b = y0 - 3; b <= y0 + 5; b++) yy += '<option value="' + b + '"' + (b === hj.y ? ' selected' : '') + '>' + b + '</option>';
    return '<span class="row dk-hj" data-suf="' + h(hj.suf) + '"><select class="dk-sp" data-sp="hd"' + at + ' aria-label="' + t('dkHjD') + '">' + dd + '</select>' +
      '<select class="dk-sp" data-sp="hm"' + at + ' aria-label="' + t('dkHjM') + '">' + dkOpts(DK_HM, hj.m, t('dkHjM')) + '</select>' +
      '<select class="dk-sp" data-sp="hy"' + at + ' aria-label="' + t('dkHjY') + '">' + yy + '</select></span>';
  }
  return '';
}
function dkTopicBar(id, L) {
  var f = L.fields.filter(function (z) { return z.nlabel === 'الموضوع'; })[0], v = f ? String(dkFieldVal(id, f, L.tbl)).replace(/\s+/g, ' ').trim() : '';
  return '<div class="dk-topbar" dir="auto"><span class="muted small">' + t('dkTopic') + ':</span> <b>' + (h(v) || '—') + '</b></div>';
}
function dkLessonHtml(id, L, i, guru) {
  var get = function (n) { return L.fields.filter(function (f) { return f.nlabel === n; })[0]; };
  var wk = get('الأسبوع'), dy = get('اليوم'), dt = get('التاريخ المسيحي');
  var head = [wk && dkFieldVal(id, wk, L.tbl) ? t('dkWeek') + ' ' + dkFieldVal(id, wk, L.tbl) : '', dy && dkFieldVal(id, dy, L.tbl), dt && dkFieldVal(id, dt, L.tbl)].filter(Boolean).join(' · ');
  var longs = { 'الموضوع': 1, 'عناصر الموضوع': 1, 'الغرض الخاص': 1, 'الإجراء': 1, 'النشاط': 1, 'الوسائل التعلمية': 1, 'تطبيق السلوك المحمودة': 1, 'التقييم الذاتي': 1 };
  var auto = '';
  if (guru) {
    var tp = DK.topics || [], fM = L.fields.filter(function (z) { return z.nlabel === 'المادة'; })[0], sj = fM ? dkSubjOf(dkFieldVal(id, fM, L.tbl)) : '';
    auto = '<label class="f dk-auto-l">' + t('dkAuto') + (tp.length ? '<select class="dk-auto" data-doc="' + h(id) + '" data-l="' + i + '" aria-label="' + t('dkAuto') + '"><option value="">' + t('dkPick') + '</option>' +
      tp.map(function (x, k) { return sj && dkNa(x.mata) !== dkNa(sj) ? '' : '<option value="' + k + '">' + h((x.minggu ? x.minggu + ' · ' : '') + x.topik) + (x.periode ? ' — ' + h(x.periode) : '') + '</option>'; }).join('') + '</select>'
      : '<span class="small muted">' + t('dkNoProg') + '</span>') + '</label>';
  }
  var fields = L.fields.map(function (f) {
    var v = dkFieldVal(id, f, L.tbl), full = longs[f.nlabel] || v.indexOf('\n') >= 0 || v.length > 40;
    var sp = guru ? dkSpecial(id, i, f, v) : '';
    if (sp) full = false;
    var wide = sp && (f.nlabel === 'التاريخ الهجري' || f.nlabel === 'التاريخ المسيحي');
    var inner = sp ? sp : guru
      ? '<textarea class="dk-in" data-doc="' + h(id) + '" data-dk="' + L.tbl + '|' + f.row + '|' + f.cell + '" data-n="' + h(f.nlabel) + '" rows="' + Math.min(10, Math.max(1, v.split('\n').length + (full ? 1 : 0))) + '" dir="auto">' + h(v) + '</textarea>'
      : '<div class="dk-v" dir="auto">' + (h(v) || '<span class="muted">—</span>') + '</div>';
    var extra = guru && f.nlabel === 'تطبيق السلوك المحمودة' ? ' <button type="button" class="btn sm dk-idea" data-a="dkAkhlak" data-v="' + h(id) + '" data-l="' + i + '">💡 ' + t('dkAkhlakNew') + '</button>' : '';
    return '<label class="f dk-f' + (full ? ' dk-full' : '') + (wide ? ' dk-w2' : '') + '"><span dir="auto">' + h(f.label) + extra + '</span>' + inner + '</label>';
  }).join('');
  var ctl = '';
  if (guru) {
    var ks = S.data.kelas || [];
    ctl = '<div class="row dk-ctl"><label class="f dk-cls-l">' + t('dkClass') + '<select class="dk-cls" data-doc="' + h(id) + '" data-l="' + i + '" aria-label="' + t('dkClass') + '"><option value="">' + t('dkClassPick') + '</option>' +
      ks.map(function (k) { return '<option value="' + h(k.id) + '">' + h(k.nama) + '</option>'; }).join('') + '</select></label>' +
      (L.canDel ? '<button class="btn sm bad" data-a="dkDelLesson" data-v="' + h(id) + '" data-l="' + i + '" aria-label="' + t('dkDelLesson') + '" title="' + t('dkDelLesson') + '">🗑</button>' : '') + '</div>';
  }
  return '<section class="card solid stack dk-lesson"><div class="row between"><h3>' + t('dkLesson', { n: i + 1 }) + '</h3><span class="small muted" dir="auto">' + h(head) + '</span></div>' + dkTopicBar(id, L) + auto + ctl + '<div class="dk-grid">' + fields + '</div></section>';
}
function dkProgRows(rows, topics) {
  var cur = DOKUMEN.currentWeek(topics), out = '';
  rows.forEach(function (x) {
    var now = cur && cur.minggu === x.minggu, cls = (now ? 'dk-now' : '') + (x.jenis === 'lain' ? ' dk-other' : '');
    out += '<tr' + (cls.trim() ? ' class="' + cls.trim() + '"' : '') + '><td>' + h(x.minggu) + '</td><td dir="auto">' + h(x.dari) + (x.ke ? ' – ' + h(x.ke) : '') + '</td>' +
      (x.jenis === 'lain' ? '<td colspan="2" dir="auto">' + (x.nota ? h(x.nota) : '<span class="muted">—</span>') + '</td>'
        : '<td dir="auto"><b>' + h(x.topik) + '</b></td><td dir="auto"><ul>' + x.objektif.map(function (o) { return '<li>' + h(o) + '</li>'; }).join('') + '</ul></td>') + '</tr>';
  });
  return out;
}
function dkProgramHtml(c) {
  var rows = c.an.rows && c.an.rows.length ? c.an.rows : c.an.topics.map(function (x) { x.jenis = 'topik'; return x; });
  var per = '', out = '<p><span class="chip">📚 ' + t('dkTopicsN', { n: c.an.topics.length }) + '</span> <span class="chip">📅 ' + rows.length + ' ' + t('dkWeek') + '</span></p>', open = false;
  var thead = '<thead><tr><th>' + t('dkWeek') + '</th><th>' + t('dkDates') + '</th><th>' + t('dkTopic') + '</th><th>' + t('dkObj') + '</th></tr></thead>';
  var groups = [];
  rows.forEach(function (x) { var g = groups[groups.length - 1]; if (!g || g.p !== x.periode) { g = { p: x.periode, r: [] }; groups.push(g); } g.r.push(x); });
  groups.forEach(function (g) {
    out += '<h3 dir="auto">' + h(g.p || '') + '</h3><div class="dc-wrap"><table class="dc-tbl dk-prog">' + thead + '<tbody>' + dkProgRows(g.r, c.an.topics) + '</tbody></table></div>';
  });
  return out + '<details class="card solid"><summary>' + t('dkFullDoc') + '</summary><div class="dc-wrap">' + c.an.html + '</div></details>';
}
function dkDetail(jenis, id) {
  var guru = role() === 'guru', c = DK.cache[id];
  if (!c || c.state === 'loading') return '<p class="muted">⏳ ' + t('dkLoading') + '</p>';
  if (c.state === 'err') return '<p class="empty">' + h(c.err) + '</p>';
  var meta = by(S.data.dokumen, id) || c.meta, bar = '';
  var n = dkEdits(id).length || (c.dirty ? 1 : 0);
  var down = !guru ? '' : '<button class="btn" data-a="dkDown" data-v="' + h(id) + '">' + ic('download', 16) + (n ? t('dkDownEdit') : t('dkDown')) + '</button>';
  if (c.kind === 'docx' && c.an.lessons.length) {
    var op0 = DK.openL[id], ctxW = op0 !== undefined && c.an.lessons[op0] ? dkLessonWeek(id, c.an.lessons[op0]) : dkFolders(id, c).sel;
    if (ctxW === '*') ctxW = '';
    bar = '<div class="row dk-bar">' + down + (guru ? '<button class="btn pri" data-a="dkSave" data-v="' + h(id) + '"' + (n ? '' : ' disabled') + '>' + t('dkSave') + '</button><button class="btn" data-a="dkAddLesson" data-w="' + h(ctxW) + '" data-v="' + h(id) + '">➕ ' + (ctxW ? t('dkAddSame', { n: ctxW }) : t('dkAddLesson')) + '</button><button class="btn" data-a="dkDup" data-v="' + h(id) + '">⧉ ' + t('dkDup') + '</button>' : '') +
      (n && guru ? '<span class="small gold">' + t('dkEdited') + '</span>' : '') + '</div>' + (guru ? '<p class="small muted">' + t('dkEditHint') + '</p>' : '');
    var many = c.an.lessons.length > 1, op = DK.openL[id], L0 = op !== undefined ? c.an.lessons[op] : null;
    if (L0) { L0.canDel = many; return bar + '<div class="row"><button class="btn" data-a="dkClose" data-v="' + h(id) + '">' + ic('back', 16) + t('dkBack') + '</button></div>' + dkLessonHtml(id, L0, op, guru); }
    var fo = dkFolders(id, c);
    return bar + fo.html + '<p class="small muted">' + t('dkOpenHint') + '</p><div class="dk-strip">' + c.an.lessons.map(function (L, i) { return fo.sel === '*' || dkLessonWeek(id, L) === fo.sel ? dkLessonCard(id, L, i) : ''; }).join('') + '</div>';
  }
  bar = '<div class="row dk-bar">' + down + '</div>';
  if (c.kind === 'docx' && c.an.topics.length) return bar + dkProgramHtml(c);
  if (c.kind === 'docx') return bar + '<div class="dc-wrap">' + c.an.html + '</div>';
  if (c.kind === 'xlsx' && c.html) return bar + '<div class="dc-wrap">' + c.html + '</div>';
  if (c.kind === 'pdf') return bar + '<iframe class="dk-pdf" title="' + h(meta.nama) + '" src="' + h(c.url) + (guru ? '' : '#toolbar=0&navpanes=0') + '"></iframe>';
  if (c.kind === 'img') return bar + '<img class="dk-img" alt="' + h(meta.nama) + '" src="' + h(c.url) + '">';
  return bar + '<p class="muted">' + t('dkNoPrev') + '</p>';
}
var KAL = window.KAL || { year: new Date().getFullYear(), terms: [], breaks: [], pub: [], exam: [], events: [] };
var KAL_HM = { bm: ['Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban', 'Ramadhan', 'Syawal', 'Zulkaedah', 'Zulhijjah'] };
function kalToday() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function langIdx() { return LANGS.indexOf(lang); }
function kalLoc() { return lang === 'ar' ? 'ar-u-nu-arab' : lang === 'en' ? 'en-GB-u-nu-latn' : 'ms-BN-u-nu-latn'; }
function kn(x) { return lang === 'ar' ? arDigits(String(x)) : String(x); }
function kalFmt(iso, short) {
  var d = new Date(iso + 'T12:00:00');
  try { return d.toLocaleDateString(kalLoc(), short ? { day: 'numeric', month: 'short' } : { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(/الاثنين/g, 'الإثنين'); } catch (e) { return iso; }
}
function kalHj(iso) {
  var o = dkHjFromIso(iso); if (!o) return '';
  var nm = lang === 'ar' ? DK_HM[o.m] : KAL_HM.bm[o.m];
  return kn(o.d) + ' ' + nm + ' ' + kn(o.y);
}
function kalHjRange(a, b) { return b ? kalHj(a) + ' – ' + kalHj(b) : kalHj(a); }
function kalNm(x) { return x[langIdx()] || x[0]; }
function kalRange(a, b, today) { return today >= a && today <= (b || a); }
function kalTermName(x) { return (lang === 'ar' ? 'الفصل ' : lang === 'en' ? 'Term ' : 'Penggal ') + x; }
/** Semua entri kalendar ikut kategori. cat: trm, brk, pub, exm, evt */
function kalEntries() {
  var out = [];
  KAL.terms.forEach(function (x) {
    out.push({ a: x[1], b: x[1], cat: 'trm', n: kalTermName(x[0]) + ' — ' + t('kalStart') });
    out.push({ a: x[2], b: x[2], cat: 'trm', n: kalTermName(x[0]) + ' — ' + t('kalEnd') });
  });
  KAL.breaks.forEach(function (x) { out.push({ a: x[0], b: x[1], cat: 'brk', n: t('kalBreak') }); });
  KAL.pub.forEach(function (x) { out.push({ a: x[1], b: x[2] || x[1], cat: 'pub', n: kalNm(x[0]) }); });
  KAL.exam.forEach(function (x) { out.push({ a: x[1], b: x[2] || x[1], cat: 'exm', n: kalNm(x[0]) }); });
  KAL.events.forEach(function (x) { out.push({ a: x[1], b: x[2] || x[1], cat: 'evt', n: kalNm(x[0]) }); });
  return out;
}
function kalMonth(y, m, ents, today) {
  var loc = kalLoc(), first = new Date(y, m, 1, 12), dim = new Date(y, m + 1, 0).getDate(), off = first.getDay(), mn, wd = '', cells = '', p2 = function (n) { return ('0' + n).slice(-2); };
  try { mn = first.toLocaleDateString(loc, { month: 'long' }); } catch (e) { mn = String(m + 1); }
  for (var i = 0; i < 7; i++) { var dd = new Date(2023, 0, 1 + i, 12), w; try { w = dd.toLocaleDateString(loc, { weekday: 'narrow' }).replace(/الاثنين/g, 'الإثنين'); } catch (e2) { w = ''; } wd += '<span>' + h(w) + '</span>'; }
  for (var k = 0; k < off; k++) cells += '<i></i>';
  var list = [];
  for (var d = 1; d <= dim; d++) {
    var iso = y + '-' + p2(m + 1) + '-' + p2(d), cls = '', dots = '', seen = {};
    ents.forEach(function (e) {
      if (iso >= e.a && iso <= e.b) {
        if (e.cat === 'brk') cls += ' kal-brk'; else if (!seen[e.cat]) { seen[e.cat] = 1; dots += '<b class="kd-' + e.cat + '"></b>'; }
        if (e.cat === 'pub') cls += ' kal-pub';
      }
    });
    if (iso === today) cls += ' kal-today';
    cells += '<span class="' + cls.trim() + '">' + kn(d) + (dots ? '<em>' + dots + '</em>' : '') + '</span>';
  }
  ents.forEach(function (e) {
    var ms = y + '-' + p2(m + 1) + '-', me = ms + p2(dim);
    if (e.cat === 'brk') { if (e.a <= me && e.b >= ms) list.push({ a: e.a < ms ? ms + '01' : e.a, e: e }); }
    else if (e.a >= ms && e.a <= me) list.push({ a: e.a, e: e });
  });
  list.sort(function (a, b) { return a.a < b.a ? -1 : a.a > b.a ? 1 : 0; });
  var li = list.map(function (x) {
    var e = x.e, dn = kn(Number(x.a.slice(8))), rng = e.b !== e.a ? ' <span class="muted small">(' + kalFmt(e.a, true) + ' – ' + kalFmt(e.b, true) + ')</span>' : '';
    return '<li><span class="kal-n num">' + dn + '</span><b class="kd-' + e.cat + '"></b><span dir="auto">' + h(e.n) + rng + '</span></li>';
  }).join('');
  return '<section class="card solid kal-m"><div class="row between"><h3>' + h(mn) + '</h3><span class="muted small num">' + kn(y) + ' · ' + kn(list.length) + '</span></div><div class="kal-g kal-wd">' + wd + '</div><div class="kal-g">' + cells + '</div><ul class="kal-l">' + li + '</ul></section>';
}
function kalView(root) {
  var today = kalToday();
  var tbl = function (head, rows) { return '<div class="dc-wrap"><table class="dc-tbl dk-prog"><thead><tr>' + head.map(function (x) { return '<th>' + h(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>'; };
  var inTerm = KAL.terms.filter(function (x) { return kalRange(x[1], x[2], today); })[0];
  var status = inTerm ? t('kalInTerm', { n: kalTermName(inTerm[0]) }) : t('kalOff');
  var ev = kalEntries().filter(function (x) { return x.a > today && x.cat !== 'brk'; }).sort(function (a, b) { return a.a < b.a ? -1 : 1; });
  var nx = ev[0] ? '<span class="chip">' + t('kalNext', { n: ev[0].n, d: kalFmt(ev[0].a) }) + '</span>' : '';
  var rT = KAL.terms.map(function (x) { return '<tr' + (kalRange(x[1], x[2], today) ? ' class="dk-now"' : '') + '><td><b>' + kalTermName(x[0]) + '</b></td><td dir="auto">' + kalFmt(x[1]) + '</td><td dir="auto">' + kalFmt(x[2]) + '</td><td class="num">' + kn(x[3]) + '</td></tr>'; }).join('');
  var rB = KAL.breaks.map(function (x) { return '<tr' + (kalRange(x[0], x[1], today) ? ' class="dk-now"' : '') + '><td dir="auto">' + kalFmt(x[0]) + '</td><td dir="auto">' + kalFmt(x[1]) + '</td><td class="num">' + kn(x[2]) + '</td></tr>'; }).join('');
  var rP = KAL.pub.map(function (x) { return '<tr' + (kalRange(x[1], x[2], today) ? ' class="dk-now"' : '') + '><td><b>' + h(kalNm(x[0])) + '</b></td><td dir="auto">' + kalFmt(x[1]) + (x[2] ? ' – ' + kalFmt(x[2]) : '') + '</td><td dir="auto">' + h(kalHjRange(x[1], x[2])) + '</td></tr>'; }).join('');
  var rE = KAL.exam.map(function (x) { return '<tr' + (kalRange(x[1], x[2], today) ? ' class="dk-now"' : '') + '><td><b>' + h(kalNm(x[0])) + '</b></td><td dir="auto">' + kalFmt(x[1]) + '</td><td dir="auto">' + (x[2] ? kalFmt(x[2]) : '—') + '</td></tr>'; }).join('');
  var ents = kalEntries(), months = '';
  for (var m = 0; m < 12; m++) months += kalMonth(KAL.year, m, ents, today);
  var legend = ['pub', 'brk', 'evt', 'exm', 'trm'].map(function (c) { return '<span class="kal-lg"><b class="kd-' + c + '"></b>' + t('kalCat_' + c) + '</span>'; }).join('');
  layout(root, 'kal|' + lang + role(), '<div data-r="a"></div>', {
    a: '<div class="stack" style="gap:16px">' + banner() + '<div class="row between"><h1 dir="auto">' + t('kalTitle') + ' <span class="chip">' + kn(KAL.year) + '</span></h1>' +
      (KAL.pdf ? '<a class="btn" href="' + h(KAL.pdf) + '" target="_blank" rel="noopener">' + ic('link', 16) + t('kalOpen') + '</a>' : '') + '</div>' +
      '<div class="row"><span class="chip gold">' + status + '</span>' + nx + '</div>' +
      '<div class="kal-pair">' +
      '<section class="card solid stack"><h2>' + t('kalSched') + '</h2>' + tbl([t('kalWhat'), t('kalFrom'), t('kalTo'), t('kalDays')], rT) + '</section>' +
      '<section class="card solid stack"><h2>' + t('kalBreak') + '</h2>' + tbl([t('kalFrom'), t('kalTo'), t('kalDays')], rB) + '</section></div>' +
      '<div class="kal-pair">' +
      '<section class="card solid stack"><h2>' + t('kalPub') + '</h2>' + tbl([t('kalWhat'), t('kalDate'), t('kalHijri')], rP) + '<p class="small muted" dir="auto">' + t('kalHjNote') + '</p></section>' +
      '<section class="card solid stack"><h2>' + t('kalExam') + '</h2>' + tbl([t('kalWhat'), t('kalFrom'), t('kalTo')], rE) + '</section></div>' +
      '<h2 dir="auto">' + t('kalYear') + ' ' + kn(KAL.year) + '</h2><div class="row kal-legend">' + legend + '</div><div class="kal-year">' + months + '</div>' +
      '<p class="small muted" dir="auto">' + t('kalSrc') + '</p></div>'
  });
}
VIEWS.kalendar = function (root) { kalView(root); };
function dkView(jenis, root) {
  var guru = role() === 'guru', all = dkList(jenis), sel = DK.sel[jenis];
  var subs = []; if (jenis === 'program') all.forEach(function (d) { var m = dkMata(d); if (subs.indexOf(m) < 0) subs.push(m); });
  var sf = DK.subF || ''; if (jenis !== 'program' || (sf !== '' && subs.indexOf(sf) < 0)) sf = DK.subF = '';
  var list = jenis === 'program' && sf !== '' ? all.filter(function (d) { return dkMata(d) === sf; }) : all;
  if (!sel || !by(list, sel)) sel = DK.sel[jenis] = list.length ? list[0].id : '';
  if (sel && !DK.cache[sel]) dkLoad(sel);
  dkEnsureTopics();
  var title = t(jenis === 'rancang' ? 'tabRancang' : 'tabProgram');
  var card = function (d) {
    var k = dkKind(d);
    return '<div class="card solid dk-file" aria-current="' + (d.id === sel) + '"><button class="dk-pick" data-a="dkOpen" data-v="' + h(d.id) + '"><span class="dk-em">' + dkEmoji(k, d.nama) + '</span><span class="dk-nm" dir="auto">' + h(d.nama) + '<br><span class="small muted">' + dkSize(d.saiz) + ' · ' + h(ymd(d.masa)) + '</span>' + (jenis === 'program' ? '<br><span class="chip" dir="auto">📘 ' + (h(dkMata(d)) || t('dkNoMata')) + '</span>' : '') + '</span></button>' +
      '<div class="row dk-fb">' + (guru && jenis === 'program' ? '<button class="btn sm" data-a="dkMata" data-v="' + h(d.id) + '" aria-label="' + t('dkMataSet') + '" title="' + t('dkMataSet') + '">📘</button>' : '') + (guru ? '<button class="btn sm" data-a="dkRen" data-v="' + h(d.id) + '" aria-label="' + t('dkRen') + '" title="' + t('dkRen') + '">✏️</button>' : '') +
      (guru ? '<button class="btn sm" data-a="dkDown" data-v="' + h(d.id) + '" aria-label="' + t('dkDown') + '" title="' + t('dkDown') + '">' + ic('download', 16) + '</button>' : '') +
      (guru ? '<button class="btn sm" data-a="dkDup" data-v="' + h(d.id) + '" aria-label="' + t('dkDup') + '" title="' + t('dkDup') + '">⧉</button>' : '') +
      (guru ? '<button class="btn sm bad" data-a="dkDel" data-v="' + h(d.id) + '" aria-label="' + t('del') + '">🗑</button>' : '') + '</div></div>';
  };
  var grp = {}, gk = [];
  list.forEach(function (d) { var m = ymd(d.masa).slice(0, 7); if (!grp[m]) { grp[m] = []; gk.push(m); } grp[m].push(d); });
  gk.sort().reverse();
  var mon = DK.mon || (DK.mon = {});
  var files = list.length ? '<div class="row dk-monctl"><button class="btn sm" data-a="dkMonAll" data-v="1">' + t('dkExpAll') + '</button><button class="btn sm" data-a="dkMonAll" data-v="0">' + t('dkColAll') + '</button></div>' + gk.map(function (m, ix) {
    var mn, key = jenis + '|' + m, has = !!by(grp[m], sel), op = mon[key] !== undefined ? mon[key] : (ix === 0 || has);
    try { mn = new Date(m + '-15T12:00:00').toLocaleDateString(kalLoc(), { month: 'long', year: 'numeric' }); } catch (e) { mn = m; }
    return '<h3 class="dk-mon"><button type="button" class="dk-mh" data-a="dkMon" data-v="' + h(key) + '" aria-expanded="' + op + '"><span class="dk-ar">' + (op ? '▾' : '◂') + '</span> <span dir="auto">' + h(mn) + '</span> <span class="chip">' + kn(grp[m].length) + '</span></button></h3>' +
      (op ? '<div class="dk-files">' + grp[m].map(card).join('') + '</div>' : '');
  }).join('') : '<p class="empty">' + t(guru ? 'dkEmptyG' : 'dkEmptyV') + '</p>';
  var subBar = jenis === 'program' && subs.length > 0 && !(subs.length === 1 && subs[0] === '') ? '<div class="row dk-subs" role="group" aria-label="' + t('dkMata') + '"><button type="button" class="btn sm' + (sf === '' ? ' pri' : '') + '" data-a="dkSubF" data-v="">' + t('dkMataAll') + '</button>' +
    subs.map(function (m) { return '<button type="button" class="btn sm' + (sf === m && m !== '' ? ' pri' : '') + '" data-a="dkSubF" data-v="' + h(m || '\u0001') + '" dir="auto">📘 ' + (h(m) || t('dkNoMata')) + '</button>'; }).join('') + '</div>' : '';
  var up = guru ? '<div><input type="file" id="dkFile" data-j="' + jenis + '" multiple hidden><button class="btn pri" data-a="dkUp">' + ic('upload', 16) + t('dkUpload') + '</button></div>' : '';
  layout(root, 'dk|' + jenis + '|' + lang + role(), '<div data-r="a"></div>', {
    a: '<div class="stack" style="gap:16px">' + banner() + '<div class="row between"><h1 dir="auto">' + title + '</h1>' + up + '</div>' + (dkWeekChip() ? '<div class="row">' + dkWeekChip() + '</div>' : '') + subBar + files +
      (sel ? '<div class="stack">' + dkDetail(jenis, sel) + '</div>' : '') + '</div>'
  });
}
VIEWS.rancang = function (root) { dkView('rancang', root); };
VIEWS.program = function (root) { dkView('program', root); };

function dkPut(id, L, name, lines, plain) {
  var f = L.fields.filter(function (z) { return z.nlabel === name; })[0]; if (!f) return;
  var ed = DK.ed[id] || (DK.ed[id] = {}), k = L.tbl + '|' + f.row + '|' + f.cell;
  if (lines.join('\n') === f.lines.join('\n')) delete ed[k]; else ed[k] = { tbl: L.tbl, row: f.row, cell: f.cell, lines: lines, plainFirst: !!plain };
}
/** Dashboard: semua topik Program Kerja (guru dan pelawat). */
function dkDashProgram() {
  if (role() !== 'guru' && role() !== 'pelawat') return '';
  dkEnsureTopics();
  var tp = DK.topics;
  if (!dkList('program').length) return '';
  if (!tp) return '<section class="card solid"><p class="muted">⏳ ' + t('dkLoading') + '</p></section>';
  if (!tp.length) return '';
  var rows = DK.rows && DK.rows.length ? DK.rows : tp.map(function (x) { x.jenis = 'topik'; return x; });
  var gs = [], gm = {};
  rows.forEach(function (x) { var k = dkMata(x) || x.docNama || ''; if (!gm[k]) { gm[k] = []; gs.push(k); } gm[k].push(x); });
  var thead = '<thead><tr><th>' + t('dkWeek') + '</th><th>' + t('dkDates') + '</th><th>' + t('dkTopic') + '</th><th>' + t('dkObj') + '</th></tr></thead>';
  var tabs = gs.map(function (k) {
    var tps = tp.filter(function (x) { return (dkMata(x) || x.docNama || '') === k; });
    return '<section class="card solid stack"><h3 dir="auto">📘 ' + (h(k) || t('dkNoMata')) + ' <span class="chip">' + t('dkTopicsN', { n: tps.length }) + '</span></h3><div class="dc-wrap dk-dashprog"><table class="dc-tbl dk-prog">' + thead + '<tbody>' + dkProgRows(gm[k], tps) + '</tbody></table></div></section>';
  }).join('');
  return '<section class="card solid stack"><div class="row between"><h2>' + t('dkAllTopics') + ' <span class="chip">' + t('dkTopicsN', { n: tp.length }) + '</span></h2>' +
    '<button class="btn sm" data-a="go" data-v="program">' + t('dkOpenProg') + '</button></div>' + dkWeekChip() + '<div class="kal-pair">' + tabs + '</div></section>';
}
/** Dashboard: guru = senarai lawatan; pelawat = borang komen + cop. */
function lawatanCard() {
  var D = S.data, l = (D.lawatan || []).slice().reverse();
  if (role() === 'guru') {
    var rec = l.filter(function (x) { return x.jenis === 'komen'; }).slice(0, 5);
    return '<section class="card solid stack"><div class="row between"><h2>🏷️ ' + t('lwTitle') + '</h2><button class="btn sm" data-a="go" data-v="lawatan">' + t('lwSeeAll') + '</button></div>' + (rec.length ? '<ul class="list">' + rec.map(lwItem).join('') + '</ul>' : '<p class="empty">' + t('lwNone') + '</p>') + '</section>';
  }
  if (role() !== 'pelawat') return '';
  var f = S.forms.lw || (S.forms.lw = { komen: '', nama: store.get('wkd_lwnama', '') }), mine = l.filter(function (x) { return x.jenis === 'komen'; });
  return '<section class="card solid stack"><h2>🏷️ ' + t('lwComment') + '</h2>' +
    '<label class="f">' + t('lwName') + '<input data-f="lw" data-k="nama" maxlength="60" dir="auto" value="' + h(f.nama) + '"></label>' +
    '<textarea data-f="lw" data-k="komen" rows="3" maxlength="1000" dir="auto" placeholder="' + h(t('lwPh')) + '" aria-label="' + t('lwComment') + '">' + h(f.komen) + '</textarea>' +
    '<div class="row"><button class="btn pri" data-a="lwSend" data-v="komen">' + t('lwSend') + '</button><button class="btn gold" data-a="lwSend" data-v="cop">🏷️ ' + t('lwGive') + '</button></div>' +
    (mine.length ? '<h3>' + t('lwMine') + '</h3><ul class="list">' + mine.slice(0, 10).map(function (x) {
      return '<li><div dir="auto">' + (x.cop ? '<span class="lw-stamp">' + t('lwStamp') + '</span> ' : '') + (x.komen ? h(x.komen) : '') + '<div class="small muted num">' + h(ymd(x.masa)) + '</div></div></li>';
    }).join('') + '</ul>' : '') + '</section>';
}
function lwItem(x) {
  return '<li><div dir="auto"><b>' + h(x.nama) + '</b>' + (x.cop ? ' <span class="lw-stamp">' + t('lwStamp') + '</span>' : '') +
    (x.komen ? '<div class="lw-note" dir="auto">' + h(x.komen) + '</div>' : '') + '<div class="small muted num">' + h(ymd(x.masa)) + '</div></div>' +
    (role() === 'guru' ? '<button class="btn sm bad" data-a="lwDel" data-v="' + h(x.id) + '" aria-label="' + t('del') + '">🗑</button>' : '') + '</li>';
}
/** Tab guru: semua pelawat, dikumpul ikut orang. Komen dan cop disimpan sehingga dipadam. */
VIEWS.lawatan = function (root) {
  var all = (S.data.lawatan || []), g = {}, order = [];
  all.forEach(function (x) { var k = x.emel + '|' + x.nama; if (!g[k]) { g[k] = { nama: x.nama, emel: x.emel, e: [] }; order.push(k); } g[k].e.push(x); });
  var groups = order.map(function (k) { return g[k]; }).sort(function (a, b) { return String(b.e[b.e.length - 1].masa) < String(a.e[a.e.length - 1].masa) ? -1 : 1; });
  var nk = all.filter(function (x) { return x.jenis === 'komen' && x.komen; }).length, nc = all.filter(function (x) { return x.cop; }).length;
  var body = groups.map(function (v) {
    var masuk = v.e.filter(function (x) { return x.jenis === 'masuk'; }), kom = v.e.filter(function (x) { return x.jenis === 'komen'; }).reverse(), last = v.e[v.e.length - 1];
    return '<section class="card solid stack"><div class="row between"><div dir="auto"><b>' + h(v.nama) + '</b>' + (/@id\.kelas$/.test(v.emel) ? '' : ' <span class="small muted">' + h(v.emel) + '</span>') + '</div>' +
      '<button class="btn sm bad" data-a="lwDelAll" data-v="' + h(v.e.map(function (x) { return x.id; }).join(',')) + '">🗑 ' + t('lwDelAll') + '</button></div>' +
      '<div class="row" style="flex-wrap:wrap">' + lbl('b-off', t('lwVisits', { n: masuk.length })) + lbl('b-off', t('lwComments', { n: kom.filter(function (x) { return x.komen; }).length })) + lbl('b-off', t('lwStamps', { n: kom.filter(function (x) { return x.cop; }).length })) +
      '<span class="small muted num">' + t('lwLast') + ': ' + h(ymd(last.masa)) + '</span></div>' +
      (kom.length ? '<ul class="list">' + kom.map(lwItem).join('') + '</ul>' : '') + '</section>';
  }).join('');
  layout(root, 'lw|' + lang, '<div data-r="a"></div>', {
    a: '<div class="stack" style="gap:16px"><h1>🏷️ ' + t('lwTitle') + '</h1><div class="row" style="flex-wrap:wrap">' + lbl('b-pri', t('lwVisitors', { n: groups.length })) + lbl('b-off', t('lwComments', { n: nk })) + lbl('b-off', t('lwStamps', { n: nc })) + '</div>' + (body || '<p class="empty">' + t('lwNone') + '</p>') + '</div>'
  });
};
function dkActions() {
  A.dkLesson = function (el) { DK.openL[val(el)] = Number(el.dataset.l); render(); window.scrollTo(0, 0); };
  A.dkWeek = function (el) { DK.wk[val(el)] = el.dataset.w; render(); };
  A.dkClose = function (el) {
    var id = val(el), c = DK.cache[id], L = c && c.an && c.an.lessons[DK.openL[id]];
    if (L) DK.wk[id] = dkLessonWeek(id, L);
    delete DK.openL[id]; render();
  };
  A.dkAddLesson = function (el) {
    var id = val(el), c = DK.cache[id]; if (!c || !c.u8 || DK.busy || role() !== 'guru') return;
    DK.busy = true;
    var ed = dkEdits(id), base = ed.length ? DOKUMEN.buildDocx(c.u8, ed) : Promise.resolve(c.u8);
    var wkWant = String(el.getAttribute('data-w') || '').replace(/\D/g, '');
    base.then(function (u) { return DOKUMEN.addLesson(u); }).then(function (u) { c.u8 = u; return DOKUMEN.analyse(u); }).then(function (an) {
      c.an = an; c.dirty = true; DK.ed[id] = {}; DK.busy = false; DK.openL[id] = an.lessons.length - 1;
      if (wkWant) dkPut(id, an.lessons[an.lessons.length - 1], 'الأسبوع', [wkWant], false);
      DK.wk[id] = dkLessonWeek(id, an.lessons[an.lessons.length - 1]); toast(t('dkLessonAdded')); render(); window.scrollTo(0, 0);
    }).catch(function () { DK.busy = false; toast(t('dkErr'), true); });
  };
  A.dkDelLesson = function (el) {
    var id = val(el), c = DK.cache[id], i = Number(el.dataset.l); if (!c || !c.an || DK.busy || role() !== 'guru') return;
    confirmBox(t('dkDelLessonAsk'), t('del'), function () {
      var L = c.an.lessons[i]; if (!L) return;
      DK.busy = true;
      var ed = dkEdits(id).filter(function (e) { return e.tbl !== L.tbl; }), base = ed.length ? DOKUMEN.buildDocx(c.u8, ed) : Promise.resolve(c.u8);
      base.then(function (u) {
        // buildDocx tidak mengubah susunan jadual, jadi indeks jadual pelajaran masih sah
        return DOKUMEN.removeLesson(u, L.tbl);
      }).then(function (u) { c.u8 = u; return DOKUMEN.analyse(u); }).then(function (an) {
        c.an = an; c.dirty = true; DK.ed[id] = {}; DK.busy = false; delete DK.openL[id]; closeModal(); render();
      }).catch(function () { DK.busy = false; closeModal(); toast(t('dkErr'), true); });
    });
  };
  A.dkAkhlak = function (el) {
    var id = val(el), c = DK.cache[id], i = Number(el.dataset.l), L = c && c.an && c.an.lessons[i]; if (!L) return;
    var top = L.fields.filter(function (f) { return f.nlabel === 'الموضوع'; })[0], key = id + '|' + i;
    var tp = top ? dkFieldVal(id, top, L.tbl) : '';
    DK.ak[key] = (DK.ak[key] === undefined ? 0 : DK.ak[key]) + 1;
    dkPut(id, L, 'تطبيق السلوك المحمودة', [DOKUMEN.akhlak(tp, DK.ak[key])], false);
    toast(t('dkAkhlakHint')); render();
  };
  A.lwSend = function (el) {
    var f = S.forms.lw || (S.forms.lw = { komen: '' }), cop = val(el) === 'cop';
    if (!cop && !(f.komen || '').trim()) return toast(t('lwComment'), true);
    var nama = (f.nama || '').trim(); if (nama) store.set('wkd_lwnama', nama);
    call('hantarLawatan', { komen: f.komen || '', cop: cop, nama: nama }).then(function (r) {
      if (!r.ok) return toast(r.message, true);
      S.data.lawatan = (S.data.lawatan || []).concat([r.data.lawatan]); f.komen = ''; toast(t('lwSent')); render();
    }, function () { toast(t('netErr'), true); });
  };
  A.lwDelAll = function (el) {
    var ids = val(el).split(',');
    confirmBox(t('lwDelAllAsk'), t('del'), function () {
      call('padamLawatan', { ids: ids }).then(function (r) {
        if (!r.ok) return toast(r.message, true);
        S.data.lawatan = (S.data.lawatan || []).filter(function (x) { return ids.indexOf(x.id) < 0; }); closeModal(); render();
      }, function () { toast(t('netErr'), true); });
    });
  };
  A.lwDel = function (el) {
    var id = val(el);
    call('padamLawatan', { id: id }).then(function (r) {
      if (!r.ok) return toast(r.message, true);
      S.data.lawatan = (S.data.lawatan || []).filter(function (x) { return x.id !== id; }); render();
    }, function () { toast(t('netErr'), true); });
  };
  A.dkUp = function () { var i = $('dkFile'); if (i) i.click(); };
  A.dkOpen = function (el) { var id = val(el), m = by(S.data.dokumen, id); if (m) { DK.sel[m.jenis] = id; render(); } };
  A.dkDel = function (el) {
    var id = val(el);
    confirmBox(t('dkDelAsk'), t('del'), function () {
      call('padamDokumen', { id: id }).then(function (r) {
        if (!r.ok) return toast(r.message, true);
        S.data.dokumen = S.data.dokumen.filter(function (x) { return x.id !== id; }); delete DK.cache[id]; delete DK.ed[id]; DK.topics = null; DK.topicsKey = ''; closeModal(); render();
      }, function () { toast(t('netErr'), true); });
    });
  };
  A.dkDup = function (el) {
    var id = val(el), m = by(S.data.dokumen, id); if (!m || DK.busy) return;
    DK.busy = true; toast(t('dkUploading'));
    dkLoad(id).then(function (c) {
      if (!c || !c.u8) { DK.busy = false; return toast(t('dkErr'), true); }
      var nm = m.nama, dot = nm.lastIndexOf('.'), base = dot > 0 ? nm.slice(0, dot) : nm, ext = dot > 0 ? nm.slice(dot) : '', k = 1, cand;
      do { cand = base + ' (' + t('dkCopy') + (k > 1 ? ' ' + k : '') + ')' + ext; k++; } while ((S.data.dokumen || []).some(function (d) { return d.nama === cand; }));
      return call('simpanDokumen', { clientId: uid(), jenis: m.jenis, mata: dkMata(m), fail: { nama: cand, mime: m.mime || DK_DOCX, data: DOKUMEN.toB64(c.u8) } }).then(function (r) {
        DK.busy = false;
        if (!r.ok) return toast(r.message, true);
        S.data.dokumen = (S.data.dokumen || []).concat([r.data.dokumen]); DK.sel[m.jenis] = r.data.dokumen.id; DK.topics = null; DK.topicsKey = ''; toast(t('dkDuped')); render();
      });
    }).catch(function () { DK.busy = false; toast(t('netErr'), true); });
  };
  A.dkMon = function (el) { var k = val(el), m = DK.mon || (DK.mon = {}), cur = m[k]; if (cur === undefined) { var c = document.querySelector('[data-a="dkMon"][data-v="' + k + '"]'); cur = c && c.getAttribute('aria-expanded') === 'true'; } m[k] = !cur; render(); };
  A.dkMonAll = function (el) {
    var on = val(el) === '1', m = DK.mon || (DK.mon = {});
    Array.prototype.forEach.call(document.querySelectorAll('[data-a="dkMon"]'), function (b) { m[b.getAttribute('data-v')] = on; });
    render();
  };
  A.dkSubF = function (el) { var v = val(el); DK.subF = v === '\u0001' ? '' : v; if (v === '\u0001') DK.subF = ''; render(); };
  A.dkMata = function (el) {
    var id = val(el), m = by(S.data.dokumen, id); if (!m || role() !== 'guru') return;
    dkMataModal(dkMata(m), 'dkMataSave', id);
  };
  A.dkMataSave = function (el) {
    var id = val(el), m = by(S.data.dokumen, id), inp = $('dkMtIn'); if (!m || !inp) return;
    var v = inp.value.replace(/\s+/g, ' ').trim(); closeModal();
    call('tetapMataDokumen', { id: id, mata: v }).then(function (r) {
      if (!r.ok) return toast(r.message, true);
      m.mata = r.data.mata; DK.topics = null; DK.topicsKey = ''; toast(t('dkMataSaved')); render();
    }, function () { toast(t('netErr'), true); });
  };
  A.dkUpOk = function () {
    var inp = $('dkMtIn'), pe = DK.pend; if (!pe) return closeModal();
    var mata = inp ? inp.value.replace(/\s+/g, ' ').trim() : ''; DK.pend = null; closeModal();
    dkUploadFiles(pe.jenis, pe.files, mata);
  };
  A.dkRen = function (el) {
    var id = val(el), m = by(S.data.dokumen, id); if (!m || role() !== 'guru') return;
    var dot = m.nama.lastIndexOf('.'), base = dot > 0 ? m.nama.slice(0, dot) : m.nama;
    modal('<h3>' + t('dkRen') + '</h3><label class="f">' + t('dkRenName') + '<input id="dkRnIn" dir="auto" maxlength="100" value="' + h(base) + '"></label><div class="row"><button class="btn pri" data-a="dkRenOk" data-v="' + h(id) + '">' + t('dkRenOk') + '</button><button class="btn" data-a="close">' + t('cancel') + '</button></div>');
    var inp = $('dkRnIn'); if (inp) { inp.focus(); inp.select(); }
  };
  A.dkRenOk = function (el) {
    var id = val(el), m = by(S.data.dokumen, id), inp = $('dkRnIn'); if (!m || !inp || DK.busy || role() !== 'guru') return;
    var dot = m.nama.lastIndexOf('.'), ext = dot > 0 ? m.nama.slice(dot) : '', nm = inp.value.replace(/[\\\/]/g, '-').replace(/\s+/g, ' ').trim();
    if (!nm) return toast(t('dkRenName'), true);
    if (ext && nm.toLowerCase().slice(-ext.length) !== ext.toLowerCase()) nm += ext;
    if (nm === m.nama) return closeModal();
    if ((S.data.dokumen || []).some(function (d) { return d.id !== id && d.nama === nm; })) return toast(t('dkRenName') + ' ✗', true);
    DK.busy = true; closeModal(); toast(t('dkUploading'));
    var ed = dkEdits(id);
    dkLoad(id).then(function (c) {
      if (!c || !c.u8) { DK.busy = false; return toast(t('dkErr'), true); }
      return (ed.length && c.kind === 'docx' ? DOKUMEN.buildDocx(c.u8, ed) : Promise.resolve(c.u8)).then(function (u) {
        return call('simpanDokumen', { id: id, jenis: m.jenis, fail: { nama: nm, mime: m.mime || DK_DOCX, data: DOKUMEN.toB64(u) } }).then(function (r) {
          DK.busy = false;
          if (!r.ok) return toast(r.message, true);
          Object.keys(r.data.dokumen).forEach(function (k) { m[k] = r.data.dokumen[k]; });
          delete DK.cache[id]; delete DK.ed[id]; DK.topics = null; DK.topicsKey = ''; toast(t('dkRenDone')); render();
        });
      });
    }).catch(function () { DK.busy = false; toast(t('netErr'), true); });
  };
  A.dkDown = function (el) {
    var id = val(el), m = by(S.data.dokumen, id), ed = dkEdits(id);
    if (!m || role() !== 'guru') return;
    dkLoad(id).then(function (c) {
      if (!c || !c.u8) return toast(t('dkErr'), true);
      if (c.kind === 'docx' && (ed.length || c.dirty)) return (ed.length ? DOKUMEN.buildDocx(c.u8, ed) : Promise.resolve(c.u8)).then(function (u) { dkSaveAs(u, m.nama.replace(/\.docx$/i, '') + ' (disunting).docx', DK_DOCX); });
      dkSaveAs(c.u8, m.nama, m.mime);
    }).catch(function () { toast(t('dkErr'), true); });
  };
  A.dkSave = function (el) {
    var id = val(el), m = by(S.data.dokumen, id), ed = dkEdits(id), c = DK.cache[id];
    if (!m || !c || !(ed.length || c.dirty) || DK.busy || role() !== 'guru') return;
    DK.busy = true; toast(t('dkUploading'));
    (ed.length ? DOKUMEN.buildDocx(c.u8, ed) : Promise.resolve(c.u8)).then(function (u) {
      return call('simpanDokumen', { id: id, jenis: m.jenis, fail: { nama: m.nama, mime: DK_DOCX, data: DOKUMEN.toB64(u) } }).then(function (r) {
        DK.busy = false;
        if (!r.ok) return toast(r.message, true);
        Object.keys(r.data.dokumen).forEach(function (k) { m[k] = r.data.dokumen[k]; });
        delete DK.cache[id]; delete DK.ed[id]; DK.topics = null; DK.topicsKey = ''; toast(t('dkSaved')); render();
      });
    }).catch(function () { DK.busy = false; toast(t('netErr'), true); });
  };
}
document.addEventListener('input', function (e) {
  var el = e.target; if (!el || !el.classList || !el.classList.contains('dk-in')) return;
  var id = el.getAttribute('data-doc'), k = el.getAttribute('data-dk'), c = DK.cache[id]; if (!c || !c.an) return;
  var p = k.split('|').map(Number), L = c.an.lessons.filter(function (x) { return x.tbl === p[0]; })[0], f = L && L.fields.filter(function (x) { return x.row === p[1] && x.cell === p[2]; })[0];
  if (!f) return;
  var ed = DK.ed[id] || (DK.ed[id] = {});
  if (el.value === f.lines.join('\n')) delete ed[k];
  else ed[k] = { tbl: p[0], row: p[1], cell: p[2], lines: el.value.split('\n'), plainFirst: f.nlabel === 'الغرض الخاص' };
  var bar = document.querySelector('[data-a="dkSave"]'); if (bar) bar.disabled = !(dkEdits(id).length || c.dirty);
});
document.addEventListener('change', function (e) {
  var el = e.target; if (!el || !el.classList) return;
  if (el.classList.contains('dk-auto')) {
    var id = el.getAttribute('data-doc'), c = DK.cache[id], x = (DK.topics || [])[Number(el.value)];
    if (!c || !c.an || !x || el.value === '') return;
    var L = c.an.lessons[Number(el.getAttribute('data-l'))]; if (!L) return;
    var ed = DK.ed[id] || (DK.ed[id] = {});
    var put = function (n, lines, plain) {
      var f = L.fields.filter(function (z) { return z.nlabel === n; })[0]; if (!f) return;
      var k = L.tbl + '|' + f.row + '|' + f.cell;
      if (lines.join('\n') === f.lines.join('\n')) delete ed[k]; else ed[k] = { tbl: L.tbl, row: f.row, cell: f.cell, lines: lines, plainFirst: !!plain };
    };
    put('الموضوع', [x.topik]);
    put('الغرض الخاص', (x.gh ? [x.gh] : []).concat(x.objektif), true);
    if (x.minggu) put('الأسبوع', [x.minggu]);
    put('عناصر الموضوع', DOKUMEN.elements(x.objektif));
    var li = Number(el.getAttribute('data-l')); DK.ak[id + '|' + li] = 0;
    put('تطبيق السلوك المحمودة', [DOKUMEN.akhlak(x.topik, 0)]);
    toast(t('dkFilled', { t: x.topik })); render();
    return;
  }
  if (el.classList.contains('dk-sp')) {
    var idS = el.getAttribute('data-doc'), cS = DK.cache[idS], LS = cS && cS.an && cS.an.lessons[Number(el.getAttribute('data-l'))], sp = el.getAttribute('data-sp');
    if (!LS) return;
    var fv = function (n) { var ff = LS.fields.filter(function (z) { return z.nlabel === n; })[0]; return ff ? dkFieldVal(idS, ff, LS.tbl) : ''; };
    if (sp === 'wk') { if (el.value !== 'raw') dkPut(idS, LS, 'الأسبوع', [el.value], false); }
    else if (sp === 'mat') { if (el.value !== 'raw') dkPut(idS, LS, 'المادة', [el.value], false); }
    else if (sp === 'day') { if (el.value !== '' && el.value !== 'raw') dkPut(idS, LS, 'اليوم', [DK_DAYS[Number(el.value)]], false); }
    else if (sp === 'greg') {
      if (!el.value) return;
      dkPut(idS, LS, 'التاريخ المسيحي', [dkFmtGreg(el.value)], false);
      var pp = el.value.split('-'); dkPut(idS, LS, 'اليوم', [DK_DAYS[new Date(Number(pp[0]), Number(pp[1]) - 1, Number(pp[2]), 12).getDay()]], false);
      var hj2 = dkHjFromIso(el.value); if (hj2) { hj2.suf = dkParseHj(fv('التاريخ الهجري')).suf; dkPut(idS, LS, 'التاريخ الهجري', [dkFmtHj(hj2)], false); }
    } else {
      var box = el.parentNode, pick = function (k) { return box.querySelector('[data-sp="' + k + '"]').value; };
      if (pick('hd') && pick('hm') !== '' && pick('hy')) dkPut(idS, LS, 'التاريخ الهجري', [dkFmtHj({ d: Number(pick('hd')), m: Number(pick('hm')), y: Number(pick('hy')), suf: box.getAttribute('data-suf') })], false);
      else return;
    }
    var bs = document.querySelector('[data-a="dkSave"]'); if (bs) bs.disabled = false;
    render();
    return;
  }
  if (el.classList.contains('dk-cls')) {
    var id2 = el.getAttribute('data-doc'), c2 = DK.cache[id2], L2 = c2 && c2.an && c2.an.lessons[Number(el.getAttribute('data-l'))], k2 = by(S.data.kelas, el.value);
    if (L2 && k2) { dkPut(id2, L2, 'الفصل', [k2.nama], false); render(); }
    return;
  }
  if (el.id === 'dkFile') {
    var jenis = el.getAttribute('data-j'), files = Array.prototype.slice.call(el.files || []); el.value = '';
    if (!files.length) return;
    if (jenis === 'program') { DK.pend = { jenis: jenis, files: files }; dkMataModal(DK.subF || '', 'dkUpOk', ''); return; }
    dkUploadFiles(jenis, files, '');
  }
});
dkActions();

lgActions();
init();
})();
