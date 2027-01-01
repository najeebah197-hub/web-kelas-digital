// ZON LEVEL 2 HINGGA 5. Setiap zon dibina hanya apabila pemain sampai ke situ.
function tali(m, a, b, r = .05) { // silinder antara dua titik
  const A = new T.Vector3(...a), V = new T.Vector3(...b).sub(A), g = cyl(r, r, V.length(), 5);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), V.clone().normalize())); add(g, m, A.x + V.x / 2, A.y + V.y / 2, A.z + V.z / 2);
}
function latar(zb = -124, depan = false) { // rimba dan bukit
  tanah(-240, 240, zb - 70, zb + 10, M.rumput, false);
  for (let i = 0; i < 110; i++) { const r = 4 + rnd() * 5; add(new T.IcosahedronGeometry(r, 1), M.rimba, -230 + rnd() * 460, 1 + r * .3, zb - rnd() * 30); }
  for (let i = 0; i < 14; i++) { const a = 40 + rnd() * 34; add(new T.IcosahedronGeometry(a, 2), M.rimba, -260 + i * 40, -a * .5, zb - 100 - rnd() * 40); }
}
function wakaf(x, z, c = M.bumbung, w = 5) { B(M.kayu2, x, G, z, w, .35, w); for (const a of [-1, 1]) for (const b of [-1, 1]) C(M.kayu, x + a * w * .42, G, z + b * w * .42, .12, .14, 3.2, 6); add(cyl(.3, w * .85, 2, 4), c, x, G + 4.1, z, Math.PI / 4); B(M.kayu, x, G + .35, z - w * .38, w * .7, .45, .5); K(x, z, w, w, 5); }
function masjidKecil(x, z, kub = M.emas) {
  B(M.krim, x, G, z, 30, .5, 24); B(M.marmar, x, G, z, 26, 7.5, 20); B(M.putih, x, G + 7.4, z, 27.4, .6, 21.4); B(M.hijau, x, G + 6.6, z, 26.2, .45, 20.2);
  for (const k of [-10.5, -7, 7, 10.5]) win(x + k, G + .7, z + 10, 2.2, 5); for (const s of [-1, 1]) for (const k of [-7, -3.5, 0, 3.5, 7]) win(x + s * 13, G + .7, z + k, 2.2, 5, s * Math.PI / 2);
  B(M.marmar, x, G, z + 11, 9, 8.6, 4); B(M.putih, x, G + 8.5, z + 11, 10, .5, 5); win(x, G, z + 13.02, 4.6, 7); add(archG(3.1, 5.2), M.kayu, x, G, z + 13.2); B(M.emas, x, G, z + 13.22, .08, 4.8, .06);
  C(M.marmar, x, G + 8, z, 6, 6.3, 3, 20); C(M.putih, x, G + 10.8, z, 6.6, 6.4, .4, 20); dome(x, G + 11.2, z, 6, kub); for (const a of [-1, 1]) for (const b of [-1, 1]) { C(M.marmar, x + a * 11, G + 8, z + b * 8, 1.4, 1.4, 1.2); dome(x + a * 11, G + 9.2, z + b * 8, 1.5, kub); }
  menara(x + 18, z + 7, 1.6, 24, G, 3); K(x + 18, z + 7, 4, 4, 30); K(x, z, 28, 22, 12); K(x, z + 11, 10, 4.6, 9);
}
function pokokTinggi(x, z, s) { C(M.batang, x, G, z, .35, .8, 11 * s, 8); for (let i = 0; i < 5; i++) { const r = (3 + rnd() * 1.6) * s; add(new T.IcosahedronGeometry(r, 1), i % 2 ? M.rimba : M.hijau, x + (rnd() - .5) * 6 * s, G + (11 + rnd() * 4) * s, z + (rnd() - .5) * 6 * s); } K(x, z, 1.8, 1.8, 8); }
const pam = []; // pam angguk (beranimasi)
function pamAngguk(x, z) {
  B(M.kelabu, x, G, z, 3, .4, 8); for (const s of [-1, 1]) { tali(M.kuning, [x + s * .9, G + .4, z - 1.4], [x, G + 5, z], .16); tali(M.kuning, [x + s * .9, G + .4, z + 1.4], [x, G + 5, z], .16); } B(M.gelap, x, G + .4, z - 3, 1.4, 1.6, 1.6); C(M.kelabu, x, G, z + 4.6, .2, .3, 2, 8);
  const g = new T.Group(); g.position.set(x + OX, G + 5, z); for (const [q, m, a, b] of [[box(.5, .6, 9), M.merah, 0, 0], [box(.7, 2, .9), M.merah, -.3, 4.5], [box(1, 1.5, 1.2), M.gelap, -.3, -4.2]]) { const o = new T.Mesh(q, m); o.position.set(0, a, b); o.castShadow = true; g.add(o); } tanda.add(g); pam.push(g); K(x, z, 3.6, 10, 5);
}
// ---------- kampus ----------
function arked(x, z, w, h, d, m, n, wh, bum = M.putih) { // bangunan berarked
  B(M.krim, x, G, z, w + 3, .4, d + 3); B(m, x, G, z, w, h, d); B(bum, x, G + h - .1, z, w + 1.4, .6, d + 1.4); const st = w / n; for (let i = 0; i < n; i++) win(x - w / 2 + st * (i + .5), G + .6, z + d / 2, st * .62, wh); K(x, z, w + 1, d + 1, h);
}
const KAMPUS = {
  kupu() { arked(0, -72, 76, 9, 16, M.putih, 15, 6.4, M.emas); B(M.marmar, 0, G, -68, 22, 15, 16); B(M.emas, 0, G + 14.8, -68, 23.4, .6, 17.4); win(0, G, -60, 8, 12); for (const s of [-1, 1]) { win(s * 7.4, G + 1, -60, 3.2, 9); C(M.putih, s * 30, G + 9, -72, 4.4, 4.4, 2, 20); dome(s * 30, G + 11, -72, 4.4); menara(s * 13.5, -61, 1, 17, G, 3); } C(M.marmar, 0, G + 15, -68, 6.6, 7, 2.6, 24); dome(0, G + 17.6, -68, 6.8); K(0, -68, 24, 18, 15); },
  ubd() { for (const s of [-1, 1]) { arked(s * 27, -72, 30, 11, 16, M.marmar, 6, 8, M.biru); add(cyl(3, 20, 6, 4).rotateY(Math.PI / 4).scale(1.15, 1, .65), M.biru, s * 27, G + 14.4, -72); } B(M.putih, 0, G, -70, 24, 17, 18); for (const a of [-7, 0, 7]) win(a, G + .4, -61, 5, 13); B(M.biru, 0, G + 16.8, -70, 25.4, .7, 19.4); add(cyl(1.5, 17.4, 8, 4).rotateY(Math.PI / 4).scale(1, 1, .76), M.biru, 0, G + 21.4, -70); C(M.putih, 0, G + 25, -70, 1.8, 2, 2, 12); dome(0, G + 27, -70, 1.9); K(0, -70, 25, 19, 17); },
  unissa() { arked(0, -73, 78, 10, 16, M.marmar, 15, 7, M.hijau); B(M.putih, 0, G, -68, 26, 14, 17); B(M.hijau, 0, G + 13.7, -68, 27.4, .7, 18.4); for (const a of [-8.4, 0, 8.4]) win(a, G + .4, -59.5, a ? 5 : 6.4, a ? 9.5 : 11.6); C(M.marmar, 0, G + 14.3, -68, 7.4, 7.8, 3, 24); dome(0, G + 17.2, -68, 7.4); for (const s of [-1, 1]) { menara(s * 17, -62, 1.4, 25, G, 4); K(s * 17, -62, 4, 4, 30); dome(s * 30, G + 10.4, -73, 3.8); } K(0, -68, 28, 19, 14); },
  soton() { for (const s of [-1, 1]) { B(M.bata, s * 24, G, -72, 32, 11, 14); B(M.krim, s * 24, G + 5.2, -72, 32.2, .4, 14.2); add(cyl(.5, 1, 1, 4).rotateY(Math.PI / 4).scale(24.4, 4.6, 12), M.kelabu, s * 24, G + 13.2, -72); for (let k = -13; k <= 13; k += 3.7) for (const y of [1, 6.4]) { B(M.krim, s * 24 + k, G + y, -65, 2, 3.2, .16); B(M.kaca, s * 24 + k, G + y + .2, -64.95, 1.6, 2.8, .16); } K(s * 24, -72, 33, 15, 11); } B(M.bata, 0, G, -69, 13, 19, 13); win(0, G, -62.5, 6, 9); B(M.krim, 0, G + 18.8, -69, 14, .6, 14); B(M.bata, 0, G + 19.4, -69, 8, 10, 8); add(cyl(2.3, 2.3, .2, 28), M.putih, 0, G + 25, -64.95, 0, Math.PI / 2); B(M.hitam, 0, G + 25, -64.8, .16, 1.7, .06); B(M.hitam, .5, G + 24.95, -64.8, 1.2, .16, .06); B(M.krim, 0, G + 29.2, -69, 9, .6, 9); add(new T.ConeGeometry(6, 7, 4), M.kelabu, 0, G + 33.2, -69, Math.PI / 4); K(0, -69, 14, 14, 20); },
  azhar() { arked(0, -72, 70, 11, 18, M.krim, 13, 7.6, M.batu); for (let x = -34; x <= 34; x += 1.8) add(new T.ConeGeometry(.6, 1.5, 4), M.batu, x, G + 12.2, -63); B(M.batu, 0, G, -65, 16, 15, 8); win(0, G, -61, 7, 12); for (const s of [-1, 1]) win(s * 5.8, G + 1, -61, 2.4, 8); B(M.krim, 0, G + 14.8, -65, 17, .7, 9); C(M.krim, 14, G + 11, -72, 6, 6.2, 3, 20); dome(14, G + 14, -72, 6, M.krim); for (const [x, h] of [[-11, 27], [-20, 22], [27, 30]]) { B(M.krim, x, G, -70, 4.6, 15, 4.6); C(M.batu, x, G + 14.6, -70, 3.1, 2.5, .7, 8); C(M.krim, x, G + 15.2, -70, 1.7, 1.9, h - 18, 8); C(M.batu, x, G + h - 3, -70, 2.5, 1.8, .7, 8); C(M.krim, x, G + h - 2.4, -70, 1.1, 1.2, 3, 8); dome(x, G + h + .6, -70, 1.2, M.krim); } K(0, -65, 17, 9, 15); },
  uiam() { arked(0, -74, 80, 10, 16, M.marmar, 15, 7, M.biru); B(M.marmar, 0, G, -69, 28, 14, 18); B(M.biru, 0, G + 13.8, -69, 29.4, .7, 19.4); for (const a of [-9, 0, 9]) win(a, G + .4, -60, 6, 11); C(M.marmar, 0, G + 14.4, -69, 8, 8.4, 3, 24); dome(0, G + 17.4, -69, 8, M.biru); for (const s of [-1, 1]) { dome(s * 28, G + 10.4, -74, 5, M.biru); B(M.marmar, s * 19, G, -62, 4, 30, 4); B(M.biru, s * 19, G + 24, -62, 4.8, .7, 4.8); add(new T.ConeGeometry(3, 7, 4), M.biru, s * 19, G + 33.4, -62, Math.PI / 4); K(s * 19, -62, 5, 5, 30); } K(0, -69, 30, 20, 14); },
  unsw() { B(M.krim, 0, G, -72, 74, .5, 22); for (const [x, w, h, z] of [[-24, 26, 14, -74], [22, 30, 19, -76], [-2, 22, 27, -74]]) { B(M.kacaBiru, x, G, z, w, h, 15); for (let y = 0; y <= h; y += 2.7) B(M.putih, x, G + y, z, w + 1, .45, 16); for (let k = -w / 2 + 2; k < w / 2; k += 3) B(M.putih, x + k, G, z + 7.7, .28, h, .3); K(x, z, w + 1, 17, h); } B(M.kuning, -2, G + 24.7, -66.2, 10, 1.7, .2); B(M.putih, -2, G + 5, -63, 26, .5, 10); for (const a of [-12, -5, 2, 9]) C(M.putih, a - 1, G, -59, .3, .3, 5, 10); },
};
function kampus(id, u) {
  const pasir = id === 'azhar'; tanah(-72, 72, -100, 20, pasir ? M.pasir : M.rumput); depan(20, pasir ? M.pasir : M.rumput); dewanKuliah(); lapik(-4, 4, -26, 20, M.batu); lapik(-46, 46, -58, -46, M.batu); lapik(-13, 13, -22, -2, M.marmar, .05);
  KAMPUS[id](); papanTiang({ bm: namaU(u, 'bm'), bi: namaU(u, 'bi'), ba: namaU(u, 'ba') }, 13, 1, Math.min(13, 4.5 + namaU(u, 'bm').length * .32)); latar(-122);
  for (const x of [-62, -50, 26, 38, 50, 62]) if (id === 'unsw') { C(M.batang, x, G, -8, .3, .45, 4, 7); for (let i = 0; i < 5; i++) add(new T.IcosahedronGeometry(1.9, 1), M.jakaranda, x + (rnd() - .5) * 4, G + 5 + rnd() * 1.6, -8 + (rnd() - .5) * 4); K(x, -8, 1, 1, 3); } else kelapa(x, -8 + rnd() * 6, 1.1);
  if (!pasir) for (const x of [-60, -46, 46, 60]) pokok(x, -40, 1.5); for (const z of [12, 2]) for (const s of [-1, 1]) lampu(s * 4.8, z);
  // pentas konvokesyen
  B(M.merah, 0, G, -31, 24, .9, 10); B(M.emas, 0, G + .72, -25.95, 24.1, .16, .06); for (let i = 0; i < 3; i++) B(M.merah, 0, G, -25.7 + i * .5, 4, .72 - i * .24, .5);
  B(M.biru, 0, G + .9, -35.6, 20, 7.4, .4); for (const s of [-1, 1]) { B(M.emas, s * 10, G + .9, -35.5, .4, 7.8, .5); C(M.hijau, s * 9, G + .9, -27, .5, .35, .7, 10); add(ball(.75, 8), M.daun, s * 9, G + 2.1, -27); } papan('Majlis Konvokesyen', 0, G + 6.4, -35.3, 13, 1.5, 0); K(0, -31, 24.6, 10.8, 1); K(0, -35.6, 20, 1, 8);
  C(M.putih, 3.2, G + .9, -31.5, .5, .6, 1.1, 12);
  // kerusi hadirin; orangnya diletakkan oleh hadirin() dalam watak.js
  for (const [x, z] of KERUSI) { B(M.kayu, x, G + .18, z + .1, .74, .1, .52); B(M.kayu, x, G + .18, z + .38, .74, .72, .07); for (const s of [-.32, .32]) for (const q of [-.12, .36]) B(M.gelap, x + s, G, z + q, .06, .2, .06); }
  for (const s of [-1, 1]) K(s * 6.8, -14.9, 9, 12, 1);
}
// ---------- senarai zon ----------
const UNI = [ // universiti Level 5. lokal: dalam negeri, boleh dicapai dengan kenderaan darat atau kapal pesiar
  { id: 'kupu', lokal: 1, nama: { bm: 'KUPU SB', bi: 'KUPU SB', ba: 'كوليج يونيبرسيتي ڤرݢوروان اݢام سري بݢاون' }, penuh: { bm: 'Kolej Universiti Perguruan Ugama Seri Begawan (KUPU SB)', bi: 'Seri Begawan Religious Teachers University College (KUPU SB)', ba: 'كوليج يونيبرسيتي ڤرݢوروان اݢام سري بݢاون' } },
  { id: 'ubd', lokal: 1, nama: { bm: 'UBD', bi: 'UBD', ba: 'جامعة بروناي دار السلام' }, penuh: { bm: 'Universiti Brunei Darussalam (UBD)', bi: 'Universiti Brunei Darussalam (UBD)', ba: 'جامعة بروناي دار السلام' } },
  { id: 'unissa', lokal: 1, nama: { bm: 'UNISSA', bi: 'UNISSA', ba: 'جامعة السلطان الشريف علي الإسلامية' }, penuh: { bm: 'Universiti Islam Sultan Sharif Ali (UNISSA)', bi: 'Sultan Sharif Ali Islamic University (UNISSA)', ba: 'جامعة السلطان الشريف علي الإسلامية' } },
  { id: 'azhar', nama: { bm: 'Universiti Al-Azhar', bi: 'Al-Azhar University', ba: 'جامعة الأزهر' }, negara: { bm: 'Mesir', bi: 'Egypt', ba: 'مصر' } },
  { id: 'uiam', nama: { bm: 'UIAM', bi: 'IIUM', ba: 'الجامعة الإسلامية العالمية' }, penuh: { bm: 'Universiti Islam Antarabangsa (UIAM)', bi: 'International Islamic University (IIUM)', ba: 'الجامعة الإسلامية العالمية' }, negara: { bm: 'Malaysia', bi: 'Malaysia', ba: 'ماليزيا' } },
  { id: 'soton', nama: { bm: 'University of Southampton', bi: 'University of Southampton', ba: 'جامعة ساوثهامبتون' }, negara: { bm: 'United Kingdom', bi: 'United Kingdom', ba: 'المملكة المتحدة' } },
  { id: 'unsw', nama: { bm: 'UNSW', bi: 'UNSW', ba: 'جامعة نيو ساوث ويلز' }, penuh: { bm: 'University of New South Wales (UNSW)', bi: 'University of New South Wales (UNSW)', ba: 'جامعة نيو ساوث ويلز' }, negara: { bm: 'Australia', bi: 'Australia', ba: 'أستراليا' } },
];
const BRUNEI = { bm: 'Brunei Darussalam', bi: 'Brunei Darussalam', ba: 'بروناي دار السلام' }; for (const u of UNI) { u.penuh ||= u.nama; u.negara ||= BRUNEI; }
const sambung = (a, b, l = BH) => a + (l === 'ba' ? '، ' : ', ') + b; // koma ikut bahasa
const namaU = (u, l = BH) => u.lokal ? txL(l, u.nama) : sambung(txL(l, u.nama), txL(l, u.negara), l), penuhU = (u, l = BH) => { const p = txL(l, u.penuh), n = txL(l, u.negara); return p.includes(n) ? p : sambung(p, n, l); }; // negara disebut terus
const BINA = [null,
  () => zonKampus('Tutong', () => { sekolahMIB(); catat1('mib'); }),
  () => { // BELAIT: Sekolah Arab Belait mengikut gambar, Monumen Billionth Barrel, pam angguk dan masjid
    tanah(-72, 72, -104, 12); depan(12); lapik(-3.5, 3.5, -14, 15, M.batu); sekolahSAB(); catat1('sab'); lapik(-50, -44, -12, 8, M.batu); lapik(42, 48, -72, -12, M.batu);
    const x = -56, z = -14; C(M.batu, x, G, z, 7.5, 8, .6, 32); C(M.marmar, x, G + .5, z, 5.6, 6, .5, 32); // Monumen Billionth Barrel
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = []; for (let k = 0; k <= 10; k++) { const t = k / 10, r = 5 * (1 - t) ** 1.7 + .9 + Math.sin(t * 3.14) * .4; p.push([x + Math.cos(a) * r, G + 1 + t * 15, z + Math.sin(a) * r]); } for (let k = 0; k < 10; k++) tali(i % 2 ? M.emas : M.putih, p[k], p[k + 1], .5 - k * .025); }
    for (const [y, r] of [[5.4, 3.3], [10, 1.9]]) add(new T.TorusGeometry(r, .2, 8, 28), M.emas, x, G + y, z, 0, Math.PI / 2); C(M.hitam, x, G + 1, z, 1.3, 1.3, 2.6, 20); for (const y of [1.3, 2.2, 3.2]) C(M.emas, x, G + y, z, 1.36, 1.36, .14, 20); dome(x, G + 15.8, z, 1.5); K(x, z, 14, 14, 3);
    papanTiang('Monumen Billionth Barrel', -56, -3, 7.5); masjidKecil(52, -86); papanTiang('Masjid Mohammad Jamalul Alam', 56, -64, 9); for (const [a, b] of [[-63, -46], [-60, -66], [-52, -86], [-32, -84]]) pamAngguk(a, b);
    for (let i = -66; i <= 66; i += 12) if (Math.abs(i) > 6 && i !== -54) kelapa(i + rnd() * 3, 3 + rnd() * 5, 1.05); for (const [a, b] of [[62, -18], [66, -44], [54, -50], [-66, -30], [-14, -78], [2, -80], [18, -78], [30, -84]]) pokok(a, b, 1.6); for (const q of [6, -8]) for (const s of [-1, 1]) lampu(s * 4.3, q); for (const q of [-40, -56]) lampu(41, q); latar();
  },
  () => { // LEVEL 4 TEMBURONG: jambatan, kemudian rimba dan titian kanopi
    W(-5, 5, 9, 116); B(M.kelabu, 0, G - .7, 62, 11, .66, 108); lapik(-4.2, 4.2, 8, 116, M.aspal, -.02); for (let z = 12; z < 114; z += 5) B(M.putih, 0, G - .1, z, .18, .13, 2.2);
    for (const s of [-1, 1]) { B(M.putih, s * 5.2, G - .1, 62, .3, 1, 108); K(s * 5.2, 62, .3, 108, 1); for (let z = 16; z < 116; z += 10) C(M.kelabu, s * 3.6, -1, z, .7, .8, 2, 10); }
    for (const z of [38, 84]) { for (const s of [-1, 1]) { B(M.putih, s * 6.8, -1, z, 1.7, 34, 2.4); dome(s * 6.8, 33, z, 1.3); K(s * 6.8, z, 2, 2.6, 30); for (let k = 1; k <= 7; k++) for (const d of [-1, 1]) tali(M.kuning, [s * 6.6, 31 - k * 1.6, z], [s * 5.3, G + .8, z + d * (25 - k * 3)], .07); } B(M.putih, 0, 24, z, 12, 1.6, 2); add(archG(10, 6), M.emas, 0, 25.4, z + .3); add(archG(8.8, 5), M.biru, 0, 25.4, z + .5); B(M.putih, 0, 31, z, 12, 1, 2); B(M.kelabu, 0, -1, z, 18, 1.5, 6); }
    papanTiang('Jambatan SOAS', 0, 97, 8); tanah(-72, 72, -112, 10); lapik(-3, 3, -46, 10, M.jalan); lapik(-24, 3, -46, -41, M.jalan); papanTiang('Ulu Temburong', 8, -4, 7);
    const H = TINGGI; for (const x of [-20, 20]) { for (const a of [-1, 1]) for (const b of [-1, 1]) C(M.kelabu, x + a * 1.8, G, -50 + b * 1.8, .14, .16, H + 1.2, 6); for (let y = 0; y < H; y += 3) for (const s of [-1, 1]) { const d = y / 3 % 2 ? 1 : -1; tali(M.kelabu, [x - 1.8 * d, G + y, -50 + s * 1.8], [x + 1.8 * d, G + y + 3, -50 + s * 1.8]); tali(M.kelabu, [x + s * 1.8, G + y, -50 - 1.8 * d], [x + s * 1.8, G + y + 3, -50 + 1.8 * d]); } B(M.kayu, x, G + H - .25, -50, 4.4, .25, 4.4); for (const s of [-1, 1]) B(M.kelabu, x, G + H + 1.1, -50 + s * 2.1, 4.3, .08, .08); K(x, -50, 4.4, 4.4, H - 1); atas.push([OX + x - 1.9, OX + x + 1.9, -51.9, -48.1]); }
    atas.push([OX - 20, OX + 20, -50.8, -49.2]); B(M.kelabu, 0, G + H - .2, -50, 36, .2, 1.8); for (const s of [-1, 1]) { tali(M.kelabu, [-18, G + H + 1.1, -50 + s * .9], [18, G + H + 1.1, -50 + s * .9], .05); for (let x = -17; x < 18; x += 2) C(M.kelabu, x, G + H, -50 + s * .9, .035, .035, 1.1, 4); }
    for (let i = 0; i < 95; i++) { const x = -68 + rnd() * 136, z = -106 + rnd() * 106; if ((x > 8 || z < -60) && (z < -57 || z > -38 || Math.abs(x) > 30)) pokokTinggi(x, z, .75 + rnd() * .4); } for (let i = 0; i < 46; i++) { const x = (rnd() - .5) * 136, z = -rnd() * 104; if (x > 6 && (z > -40 || z < -58)) for (let k = 0; k < 6; k++) add(DAUN, M.daun, x, G + .1, z, k * 1.05, -.5, 0, .45); } for (const z of [0, -12, -24, -36]) for (const s of [-1, 1]) lampu(s * 3.8, z); sekolahSAT(); catat1('sat'); lapik(-46, -3, -7, -2, M.jalan); latar(-126);
  },
  () => zonKampus('Katok', () => { sekolahSUAM(); catat1('suam'); }),
  () => zonKampus('Rimba', () => { sekolahSASH(); catat1('sash'); }),
  () => zonKampus('Bandar Seri Begawan', () => { sekolahRIPAD(); catat1('ripad'); }),
  () => { tasek(); catat1('merimbun'); },
];
const basikalS = (x, z) => { for (const s of [-.5, .5]) add(new T.TorusGeometry(.32, .035, 5, 16), M.hitam, x, G + .46, z + s, Math.PI / 2); add(cyl(.03, .03, 1, 5), M.merah, x, G + .7, z, 0, Math.PI / 2 - .2); C(M.kelabu, x, G + .6, z - .3, .025, .025, .45, 5); B(M.hitam, x, G + 1.02, z - .3, .16, .07, .3); B(M.kelabu, x, G + 1.05, z + .42, .5, .05, .05); C(M.kelabu, x, G + .5, z + .46, .025, .025, .56, 5); };
function dewanKuliah() { // bangunan kecil di tepi laluan; pintunya membawa ke bilik kuliah
  const x = -30, z = -4; B(M.batu, x, G, z, 17.4, .25, 15.4); B(M.salji, x, G, z, 16, 6, 14); limas(M.biru, x, G + 6.3, z, 18.4, 2.8, 16.4); deretT(M.tingkap, z - 6.4, z - 2, G + 1.2, x + 8.05, 2, 2.6, 1); deretT(M.tingkap, z + 2, z + 6.4, G + 1.2, x + 8.05, 2, 2.6, 1); deretT(M.tingkap, x - 7.4, x + 7.4, G + 1.2, z + 7.05, 6, 2.6); B(M.kayu, x + 8, G, z, .2, 3.4, 2.8); B(M.emas, x + 8.12, G, z, .06, 3.2, .08); B(M.emas, x + 8, G + 3.4, z, .3, .2, 3.4); papan('Bilik Kuliah', x + 8.2, G + 4.6, z, 5, 1, Math.PI / 2); B(M.biru, x + 9.4, G + 3.7, z, 2.8, .16, 4.4); for (const s of [-1, 1]) C(M.salji, x + 10.6, G, z + s * 2, .1, .1, 3.7, 6); K(x, z, 16.8, 14.8, 7); lapik(x + 8, -4, z - 1.8, z + 1.8, M.batu, .06);
}
const TINGGI = 21, atas = []; // titian kanopi
// zon 0-7 ialah sekolah dan tempat lawatan, zon 8 dan seterusnya universiti. Kampong Ayer berkongsi zon 0 dengan STA HB.
const ZS = ['stahb', 'mib', 'sab', 'sat', 'suam', 'sash', 'ripad', 'merimbun'], NU = ZS.length, zonSek = id => id === 'ayer' ? 0 : ZS.indexOf(id);
const MULA = [[-64, -16.5, -71, -17], [0, 11, 8, 18.4], [0, 11, 8, 18.4], [0, 6, 6.6, 6.5], [0, 11, 8, 18.4], [0, 11, 8, 18.4], [0, 11, 8, 18.4], [0, 13, 8, 20.4]], MULA5 = [0, 17, 0, 0]; // tempat mula x,z ; kenderaan x,z
const PB = [-105, 210, -112, 140], PETA = [[-180, 350, -95, 175], PB, PB, [-175, 350, -114, 233], PB, PB, PB, [-105, 210, -106, 140]], PETA5 = PB; // [x0, lebar, z0, tinggi]
const JETI = [[0, 23, 7.5, 23], [0, -10, 6, -9.5], [115, -9, 121, -8.5], [-135, -9, -129, -8.5]]; // darat x,z ; perahu x,z
function binaZon(z) { if (ZON[z]) return; bucket = new Map(); tanda = new T.Group(); OX = z * 1000; seed = 11 + z; z < NU ? BINA[z]() : kampus(UNI[z - NU].id, UNI[z - NU]); if (z >= NU) { halaman(0, 8, 13, 14); catat1(z); } OX = 0; ZON[z] = siap(bucket); }
