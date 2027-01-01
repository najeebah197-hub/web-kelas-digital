// Keseluruhan index.html sebagai templat. Ruang guru memakainya untuk menyimpan soalan ke dalam halaman.
const HALAMAN = `<!DOCTYPE html>
<html lang="ms"><head><meta charset="utf-8">
<title>المعرفة نور</title>
<meta name="claude:search" content="المعرفة نور: game penerokaan 3D bertema Islam untuk pelajar sekolah Arab di Brunei. Tempat: Belait, Temburong, Ma'had Islam Brunei, Tasek Merimbun, SA RIPAD, SUAMPRIPAHS, SASHHB, STA HB dan Kampong Ayer, kemudian universiti pilihan, ujian pengukuhan, konvokesyen, trofi dan sijil. Bahasa Melayu, Inggeris dan Arab.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0d3b45">
<link rel="icon" type="image/png" sizes="192x192" href="ikon.png"><link rel="apple-touch-icon" href="ikon.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Reem+Kufi:wght@500;700&family=Figtree:wght@400;600;700&display=swap">
<link rel="stylesheet" href="css/gaya.css"></head><body>
<canvas id="c" data-ta="Dunia game {0}"></canvas>
<div id="hud" hidden><div id="misi"><b id="kira"></b><span id="arah"></span><div id="majuH"></div><div id="hb"><button id="buka" data-t="Jurnal"></button><button id="level" data-t="Level"></button><button id="sem" hidden></button><button id="set" class="ikon" data-ta="Tetapan">⚙</button></div><span id="talian" role="status" hidden></span></div><canvas id="peta" width="264" height="176" data-ta="Peta"></canvas></div>
<div id="tag" aria-hidden="true"></div><div id="kayu"><i></i></div><button id="salam" data-t="Salam" hidden></button><button id="aksi" hidden></button><div id="tirai"></div>
<section id="dialog" hidden aria-live="polite"><h2></h2><p></p><div id="pil"></div></section>
<section id="mula"><div><h1 lang="ar" dir="rtl">المعرفة نور</h1><p data-t="Kembara ilmu dari sekolah Arab hingga ke pentas graduasi"></p></div>
<form id="borang"><div id="pilihB"><h2><span lang="ms">Pilih bahasa</span><span lang="en">Choose a language</span><span lang="ar" dir="rtl">اختر اللغة</span></h2><div id="bhs0" role="group" aria-label="Pilih bahasa / Choose a language / اختر اللغة"></div></div>
<div id="butir" hidden><div id="barB"><b id="bahasaB"></b><button type="button" id="tukarB" class="lain" data-t="Tukar bahasa"></button></div><p class="k" id="notaB" data-t="Bahasa tidak boleh ditukar selepas mula bermain."></p><div id="watak" role="radiogroup" data-ta="Pilih watak"></div>
<label for="namaP" data-t="Nama penuh"></label><input id="namaP" maxlength="40" autocomplete="off" data-tp="Seperti dalam sijil">
<div id="kodBaris" hidden><label for="kodP" data-t="Kod kelas"></label><input id="kodP" maxlength="20" autocomplete="off" autocapitalize="characters" data-tp="Daripada cikgu"></div>
<p id="ralat" role="alert"></p><button id="main" data-t="Memuatkan…" disabled></button><button type="button" id="set0" class="lain" data-t="Font dan paparan"></button><div class="dua"><button type="button" id="baru" class="lain" data-t="Pelajar lain" hidden></button><button type="button" id="guru" class="lain" data-t="Ruang guru" hidden></button></div><p class="k" id="notis"></p>
<p class="k" data-t="WASD atau anak panah untuk gerak, Shift untuk lari, seret untuk pandang, E untuk aksi, F untuk memberi salam. Di telefon, guna kayu ria."></p></div></form></section>
<dialog id="tetap"><h2 data-t="Tetapan"></h2><div id="tetapIsi"></div><button data-tutup data-t="Tutup"></button></dialog>
<dialog id="buku"><h2 data-t="Jurnal Kembara"></h2><div id="isi"></div><p class="n" data-t="Susunan, rupa dan jarak tempat dipermudah, bukan peta sebenar."></p><button data-tutup data-t="Tutup"></button></dialog>
<dialog id="lv" data-ta="Peta level"><div id="petaG" dir="ltr"></div><button type="button" id="lvBalik" data-tutup data-ta="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div id="lvMod" role="group" data-ta="Peta level"><button type="button" data-m="br">Brunei</button><button type="button" data-m="un" data-t="Universiti"></button></div><div id="lvisi"></div></dialog>
<dialog id="sijil"><h2 data-t="Tahniah, graduan!"></h2><div id="hadiah"><img id="trofi" data-tl="Trofi {0}"><img id="kertas" alt=""></div><p id="sn" role="status"></p><div class="btn"><button id="simpanS" data-t="Simpan sijil dan hantar kepada guru"></button><button class="lain" data-tutup data-t="Tutup"></button></div></dialog>
<dialog id="lembar"><div id="lembarIsi"></div><div class="btn"><button data-tutup data-t="Tutup"></button><button id="cetak" class="lain" data-t="Cetak"></button></div></dialog>
<dialog id="sembang"><h2 data-t="Sembang kelas"></h2><p id="rakan"></p><div id="mesej" role="log"></div><div id="frasa"></div><form id="taip"><input id="smX" maxlength="120" autocomplete="off" data-ta="Mesej" data-tp="Taip mesej"><button data-t="Hantar"></button></form><p id="smNota" class="n" role="status"></p><button class="lain" data-tutup data-t="Tutup"></button></dialog>
<dialog id="editor" lang="ms" dir="ltr"></dialog>
<script type="application/json" id="data">/*DATA*/</script>
<script src="js/three.min.js"></script>
<script src="js/config.js"></script><script src="js/bahasa.js"></script><script src="js/dunia.js"></script><script src="js/muka.js"></script><script src="js/watak.js"></script><script src="js/sekolah.js"></script><script src="js/kembara.js"></script><script src="js/templat.js"></script><script src="js/talian.js"></script><script src="js/perjalanan.js"></script><script src="js/peta.js"></script><script src="js/game.js"></script><script src="js/guru.js"></script>
</body></html>
`;
const binaHalaman = d => HALAMAN.replace('/*DATA*/', () => JSON.stringify(d).replace(/</g, '\\u003c'));
if (typeof module !== 'undefined') module.exports = binaHalaman;
