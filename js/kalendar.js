/* =====================================================================
   DATA KALENDAR — KEMAS KINI SEKALI SETAHUN DI SINI SAHAJA.
   Format tarikh: 'TAHUN-BULAN-HARI' (contoh '2027-03-15').
   Nama ada 3 bahasa: [Melayu, English, العربية].
   Tarikh Hijri TIDAK perlu ditulis; ia dikira automatik.
   ===================================================================== */
(function () {
  var BM = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  var EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function pks(m) { return ['Program Keagamaan Senegara (' + BM[m] + ')', 'National Religious Programme (' + EN[m] + ')', 'البرنامج الديني الوطني (' + AR[m] + ')']; }
  window.KAL = {
    year: 2027,
    pdf: 'https://www.mora.gov.bn/wp-content/uploads/2026/12/KALENDAR-JPI-2027.pdf',
    /* Jadual penggal: [nama, mula, tamat, bilangan hari] */
    terms: [['I', '2027-01-04', '2027-02-24', 33], ['II', '2027-03-15', '2027-05-29', 54], ['III', '2027-06-08', '2027-08-07', 43], ['IV', '2027-08-23', '2027-11-30', 72]],
    /* Cuti penggal: [mula, tamat, bilangan hari] */
    breaks: [['2027-02-25', '2027-03-14', 18], ['2027-05-30', '2027-06-07', 9], ['2027-08-08', '2027-08-22', 15], ['2027-12-01', '2027-12-31', 31]],
    /* Cuti kelepasan awam: [nama, mula, tamat (kosong jika sehari)] */
    pub: [
      [['Awal Tahun Masihi', 'New Year\'s Day', 'رأس السنة الميلادية'], '2027-01-01', ''],
      [['Israk dan Mikraj', 'Isra\' and Mi\'raj', 'الإسراء والمعراج'], '2027-01-06', ''],
      [['Tahun Baru Cina', 'Chinese New Year', 'رأس السنة الصينية'], '2027-02-06', ''],
      [['Awal Ramadhan', 'First of Ramadhan', 'أول رمضان'], '2027-02-08', ''],
      [['Hari Kebangsaan Ke-43', 'National Day (43rd)', 'اليوم الوطني الثالث والأربعون'], '2027-02-23', ''],
      [['Nuzul Al-Quran', 'Nuzul Al-Quran', 'نزول القرآن'], '2027-02-24', ''],
      [['Hari Raya Aidil Fitri', 'Hari Raya Aidil Fitri', 'عيد الفطر'], '2027-03-10', '2027-03-13'],
      [['Hari Raya Aidil Adha', 'Hari Raya Aidil Adha', 'عيد الأضحى'], '2027-05-17', ''],
      [['Awal Tahun Hijrah 1449', 'Islamic New Year 1449', 'رأس السنة الهجرية 1449'], '2027-06-07', ''],
      [['Hari Keputeraan KDYMM', 'Sultan\'s Birthday', 'عيد ميلاد جلالة السلطان'], '2027-07-15', ''],
      [['Maulud Nabi', 'Prophet\'s Birthday', 'المولد النبوي'], '2027-08-16', ''],
      [['Hari Krismas', 'Christmas Day', 'عيد الميلاد'], '2027-12-25', '']
    ],
    /* Peperiksaan awam: [nama, mula, tamat (kosong jika sehari)] — BUKAN peperiksaan dalaman sekolah */
    exam: [
      [['O Level / IGCSE Brunei-Cambridge (Mei/Jun)', 'Brunei-Cambridge O Level / IGCSE (May/June)', 'O Level / IGCSE بروناي-كامبريدج (مايو/يونيو)'], '2027-04-26', '2027-06-11'],
      [['Peperiksaan Kelayakan STPUB (Tahriri)', 'STPUB Qualifying Exam (written)', 'امتحان التأهيل STPUB (كتابي)'], '2027-06-14', ''],
      [['Peperiksaan Kelayakan Pra-STPUB (Tahriri)', 'Pre-STPUB Qualifying Exam (written)', 'امتحان التأهيل ما قبل STPUB (كتابي)'], '2027-06-14', ''],
      [['Peperiksaan Kelayakan BC GCE AS & A Level', 'BC GCE AS & A Level Qualifying Exam', 'امتحان التأهيل BC GCE AS & A Level'], '2027-06-26', ''],
      [['SPUB (bertulis)', 'SPUB (written)', 'SPUB (كتابي)'], '2027-07-12', '2027-08-04'],
      [['STPUB (Syafawi)', 'STPUB (oral)', 'STPUB (شفهي)'], '2027-07-19', ''],
      [['STPUB (bertulis)', 'STPUB (written)', 'STPUB (كتابي)'], '2027-08-25', '2027-09-08'],
      [['Pra-STPUB (bertulis)', 'Pre-STPUB (written)', 'ما قبل STPUB (كتابي)'], '2027-09-09', '2027-09-18'],
      [['O Level / IGCSE Brunei-Cambridge (Okt/Nov)', 'Brunei-Cambridge O Level / IGCSE (Oct/Nov)', 'O Level / IGCSE بروناي-كامبريدج (أكتوبر/نوفمبر)'], '2027-09-28', '2027-11-12'],
      [['BC GCE AS & A Level (Okt/Nov)', 'BC GCE AS & A Level (Oct/Nov)', 'BC GCE AS & A Level (أكتوبر/نوفمبر)'], '2027-10-04', ''],
      [['PSR', 'PSR', 'PSR'], '2027-10-07', '2027-10-13'],
      [['SSSRU (bertulis)', 'SSSRU (written)', 'SSSRU (كتابي)'], '2027-11-10', '2027-11-24']
    ],
    /* Program / acara lain: [nama, mula, tamat (kosong jika sehari)] */
    events: [
      [pks(0), '2027-01-16', ''], [pks(1), '2027-02-04', ''], [pks(2), '2027-03-20', ''], [pks(3), '2027-04-05', ''],
      [pks(4), '2027-05-01', ''], [pks(5), '2027-06-10', ''], [pks(6), '2027-07-17', ''], [pks(7), '2027-08-26', ''],
      [pks(8), '2027-09-25', ''], [pks(9), '2027-10-02', ''], [pks(10), '2027-10-09', '']
    ]
  };
})();
