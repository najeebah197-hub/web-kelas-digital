// TALIAN: jawapan ke Google Sheets, rakan sekelas dan sembang. Tanpa GAS_URL, game berjalan sendiri pada peranti.
const GAS = /^https?:\/\/\S+$/.test(window.JEJAK?.GAS_URL || '') && !/GANTI|XXXX/.test(JEJAK.GAS_URL) ? JEJAK.GAS_URL : '';
const ST = { baca(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, tulis(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join('');
async function api(a, d = {}) { // text/plain supaya tiada semakan CORS awal
  const c = new AbortController(), h = setTimeout(() => c.abort(), 25000);
  try { const r = await fetch(GAS, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: a, ...d }), signal: c.signal }), j = await r.json(); if (!j.success) throw Object.assign(new Error(j.message || 'Ralat pelayan'), { code: j.code || 'RALAT' }); return j; } finally { clearTimeout(h); }
}
const TL = { id: ST.baca('jejaknur-id') || uid(), kod: ST.baca('jejaknur-kod', ''), mod: 'bebas', sah: false, rakan: new Map(), mesej: [], akhir: 0, baru: 0, status: '' };
ST.tulis('jejaknur-id', TL.id);
// ---------- jawapan: simpan pada peranti dahulu, kemudian hantar berkelompok ----------
let giliran = ST.baca('jejaknur-giliran', []), kelompok = ST.baca('jejaknur-kelompok', null), hantarT, sedangH = false;
const LOG = ST.baca('jejaknur-log', []);
function catat(r) { // r: rekod jawapan atau keputusan ujian
  const x = { u: uid(), t: Date.now(), nama: P.nama || 'Tanpa nama', id: TL.id, topik: bmS(DATA.topik?.nama) || 'Topik asal', ...r }; LOG.push(x); if (LOG.length > 600) LOG.splice(0, LOG.length - 600); ST.tulis('jejaknur-log', LOG);
  if (GAS) { giliran.push(x); ST.tulis('jejaknur-giliran', giliran); jadual(4000); }
}
const jadual = ms => { clearTimeout(hantarT); hantarT = setTimeout(hantar, ms); };
async function hantar() {
  if (!GAS || sedangH || !TL.kod) return; if (!kelompok) { if (!giliran.length) return; kelompok = { b: uid(), r: giliran.slice(0, 40) }; giliran = giliran.slice(40); ST.tulis('jejaknur-kelompok', kelompok); ST.tulis('jejaknur-giliran', giliran); }
  sedangH = true; try { await api('jawapan', { kod: TL.kod, b: kelompok.b, r: kelompok.r }); kelompok = null; ST.tulis('jejaknur-kelompok', null); sedangH = false; statusT(); if (giliran.length) jadual(500); }
  catch { sedangH = false; statusT(); jadual(20000 + Math.random() * 10000); } // kelompok yang sama dihantar semula; pelayan menolak pendua
}
addEventListener('online', () => { jadual(1000); hantarSijil(); });
// ---------- sijil kepada guru: butiran disimpan dahulu, gambar dilukis semula semasa menghantar ----------
let sijilT, sedangS = null; const tambahSijil = d => ST.tulis('jejaknur-sijil', [...ST.baca('jejaknur-sijil', []), d].slice(-10));
const hantarSijil = () => sedangS ||= (async () => {
  clearTimeout(sijilT); if (!GAS || !TL.kod) return false;
  try { for (const d of ST.baca('jejaknur-sijil', [])) { await Promise.all([muatFont(PF[d.bhs]), muatFont(PF.ba)]); await Promise.all([400, 700].map(w => document.fonts.load(hurufK(40, w, d.bhs), d.bhs === 'ba' ? 'نور' : 'Nur'))).catch(() => {}); const u = UNI.find(x => x.id === d.uni);
    if (u) await api('sijil', { kod: TL.kod, id: TL.id, b: d.b, nama: d.nama, uni: txL('bm', u.penuh), negara: txL('bm', u.negara), markah: d.markah, bhs: d.bhs, t: d.t, img: kanvasSijil(d).toDataURL('image/jpeg', .82).split(',')[1] }); ST.tulis('jejaknur-sijil', ST.baca('jejaknur-sijil', []).filter(x => x.b !== d.b)); } return true;
  } catch { sijilT = setTimeout(hantarSijil, 60000); return false; }
})().finally(() => sedangS = null);
const tunggak = () => giliran.length + (kelompok?.r.length || 0);
function statusT() { const e = $('#talian'); if (!GAS) return; const n = tunggak(); e.textContent = n > 3 ? tr('{0} jawapan belum dihantar', n) : tr(TL.status); e.hidden = !e.textContent; }
// ---------- soalan terkini daripada guru ----------
async function ambilSoalan() { if (!GAS) return; try { const r = await fetch(GAS + '?action=soalan'), j = await r.json(); if (j.success && j.data && j.versi !== ST.baca('jejaknur-soalan')?.versi) { ST.tulis('jejaknur-soalan', { versi: j.versi, data: j.data }); gunaData(j.data); } } catch {} }
// ---------- rakan: jejak kedudukan setiap saat, dihantar setiap beberapa saat, dimainkan semula dengan licin ----------
let jejak = [], jt = 0, segT, salamKe = 0; const zonR = () => trip ? 98 : P.kelas != null ? 200 + P.kelas : P.z > 300 ? 99 : zonNo();
function rekodJejak(dt) { if (!TL.sah || (jt += dt) < 1) return; jt = 0; jejak.push([zonR(), +P.x.toFixed(1), +P.z.toFixed(1), +P.r.toFixed(2), P.mode === 'perahu' ? 1 : 0, +P.h.toFixed(1)]); if (jejak.length > 8) jejak.shift(); }
async function segerak() {
  clearTimeout(segT); if (!TL.sah) return; let jeda = 8000;
  if (!document.hidden) try { const j = jejak; jejak = []; terima(await api('segerak', { kod: TL.kod, id: TL.id, nama: P.nama, w: P.jantina, j, s: salamKe, c: TL.akhir })); TL.status = ''; if (TL.rakan.size) jeda = 4000; } catch (e) { jeda = 20000; TL.status = 'Luar talian. Awak masih boleh bermain.'; if (e.code === 'KOD') { TL.sah = false; TL.status = 'Kod kelas sudah berubah. Muat semula halaman.'; } }
  statusT(); segT = setTimeout(segerak, jeda + Math.random() * 600);
}
function terima(j) {
  if (j.mod && j.mod !== TL.mod) { TL.mod = j.mod; lukisSembang(); } if (j.versi && j.versi !== ST.baca('jejaknur-soalan')?.versi) ambilSoalan();
  if (j.rakan) { const ada = new Set(); for (const r of j.rakan) { ada.add(r.id); let k = TL.rakan.get(r.id); if (!k) TL.rakan.set(r.id, k = { id: r.id, j: [], s: r.s, n: 0 }); k.nama = r.nama; if (WATAK[r.w] && k.w !== r.w) { k.w = r.w; buangRakan(k); } if (r.n !== k.n) { k.n = r.n; k.j.push(...r.j); if (k.j.length > 10) k.j.splice(0, k.j.length - 6); } if (r.s > k.s) { k.s = r.s; k.tab = 2.6; k.kata = "Assalamu'alaikum!"; k.kt = 4; } }
  for (const [id, k] of TL.rakan) if (!ada.has(id)) { buangRakan(k); k.tag?.remove(); TL.rakan.delete(id); } }
  for (const m of j.mesej || []) if (m.t > TL.akhir) { TL.akhir = m.t; TL.mesej.push(m); const k = TL.rakan.get(m.id); if (k) { k.kata = m.x; k.kt = 7; } if (m.id !== TL.id && !$('#sembang').open) TL.baru++; } if (TL.mesej.length > 60) TL.mesej.splice(0, TL.mesej.length - 60);
  if (j.mesej?.length || j.rakan) lukisSembang();
}
const buangRakan = k => { if (k.o) { S.remove(k.o); k.o = null; } };
const cv3 = new T.Vector3();
function tagKe(e, x, y, z) { cv3.set(x, y, z).project(cam); const ok = cv3.z < 1 && Math.abs(cv3.x) < 1.1 && Math.abs(cv3.y) < 1.1; e.style.display = ok ? '' : 'none'; if (ok) e.style.transform = `translate(${(cv3.x + 1) / 2 * innerWidth}px,${(1 - cv3.y) / 2 * innerHeight}px) translate(-50%,-100%)`; }
const buatTag = nama => { const e = el('div', null, 'tag'); e.append(el('span'), el('b', nama)); e.firstChild.hidden = true; $('#tag').append(e); return e; };
const kataTag = (e, x) => { const s = e.firstChild; s.hidden = !x; if (x && s.textContent !== x) s.textContent = x; };
function lukisRakan(dt) {
  const zr = zonR(); for (const k of TL.rakan.values()) {
    if (k.j.length) { const a = k.j[0]; if (!k.p || k.p[0] !== a[0] || Math.hypot(a[1] - k.p[1], a[2] - k.p[2]) > 30) k.p = [...a]; const lj = k.j.length > 5 ? 1.5 : 1, d = Math.hypot(a[1] - k.p[1], a[2] - k.p[2]); k.q = (k.q || 0) + dt * lj; const f = Math.min(1, dt * lj / Math.max(dt, 1 - k.q + dt)); k.v = d * f / Math.max(dt, .001); k.p[1] += (a[1] - k.p[1]) * f; k.p[2] += (a[2] - k.p[2]) * f; k.r = d > .15 ? Math.atan2(a[1] - k.p[1], a[2] - k.p[2]) : a[3]; k.p[4] = a[4]; k.p[5] = a[5]; if (k.q >= 1) { k.q = 0; k.j.shift(); } } else k.v = 0;
    const nampak = k.p && k.p[0] === zr && !majlis && !trip; if (!nampak) { if (k.o) k.o.visible = false; if (k.tag) k.tag.style.display = 'none'; continue; }
    if (!k.o) { k.o = insan(WATAK[k.w] || WATAK.l0); k.o.rotation.y = k.r || 0; S.add(k.o); k.sm = 0; } if (!k.tag) k.tag = buatTag(k.nama); k.o.visible = true; const y = k.p[4] ? .35 : G + (k.p[5] || 0); k.o.position.set(k.p[1], y, k.p[2]); k.o.rotation.y += sudut((k.r || 0) - k.o.rotation.y) * Math.min(1, dt * 8); k.sm += ((k.v || 0) - k.sm) * Math.min(1, dt * 6); k.tab -= dt; k.kt -= dt; gerak(k.o, dt, k.p[4] ? 0 : Math.min(11, k.sm), k.p[4] ? 'duduk' : k.tab > 0 ? 'tabik' : undefined); kataTag(k.tag, k.kt > 0 ? tr(k.kata) : ''); tagKe(k.tag, k.p[1], y + 2.15, k.p[2]);
  }
}
// ---------- sembang ----------
const FRASA = ["Assalamu'alaikum!", "Wa'alaikumussalam!", 'Jom ke sini!', 'Tunggu saya!', 'Hebat, tahniah!', 'Boleh beri petunjuk?', 'Jazakallahu khairan', 'Jumpa lagi!'];
const namaZon = z => z === 98 ? tr('dalam perjalanan') : z >= 200 ? tr('kelas {0}', UNI[z - 200] ? namaU(UNI[z - 200]) : '') : z === 99 ? tr('Masjid') : z < NU ? tr(DATA.sekolah.find(s => s.id === ZS[z])?.tempat || '') : UNI[z - NU] ? namaU(UNI[z - NU]) : '';
function lukisSembang() {
  if (!GAS) return; const b = $('#sem'); b.hidden = false; b.textContent = TL.baru ? tr('Sembang ({0})', TL.baru) : tr('Sembang'); if (!$('#sembang').open) return;
  const n = TL.rakan.size; $('#rakan').textContent = n ? tr('{0} rakan sedang bermain: ', n) + [...TL.rakan.values()].map(k => `${k.nama}${k.p ? ` (${namaZon(k.p[0])})` : ''}`).join(', ') : tr('Belum ada rakan lain yang sedang bermain.');
  const l = $('#mesej'), bawah = l.scrollHeight - l.scrollTop - l.clientHeight < 60; l.replaceChildren(...TL.mesej.map(m => { const p = el('p', null, m.id === TL.id ? 'saya' : ''); p.append(el('b', m.nama), tr(m.x)); return p; })); if (!TL.mesej.length) l.append(el('p', tr('Belum ada mesej. Mulakan dengan salam.'), 'x')); if (bawah) l.scrollTop = 1e6;
  $('#frasa').hidden = TL.mod === 'tutup'; $('#taip').hidden = TL.mod !== 'bebas'; $('#smNota').textContent = tr(TL.mod === 'tutup' ? 'Cikgu telah menutup sembang buat masa ini.' : 'Gunakan bahasa yang sopan. Cikgu boleh membaca semua mesej.');
}
let hantarM = false; async function hantarMesej(x) { x = x.trim(); if (!x || hantarM) return false; hantarM = true; $('#smNota').textContent = tr('Menghantar…'); try { terima(await api('sembang', { kod: TL.kod, id: TL.id, nama: P.nama, x, c: TL.akhir })); bual1(tr(TL.mesej.filter(m => m.id === TL.id).at(-1)?.x || x)); lukisSembang(); return true; } catch (e) { $('#smNota').textContent = tr(e.code === 'RALAT' || !e.code ? 'Tidak dapat dihantar. Cuba lagi.' : e.message); return false; } finally { hantarM = false; } }
$('#frasa').replaceChildren(...FRASA.map(f => { const b = el('button', null, 'lain'); b.dataset.t = f; b.type = 'button'; b.onclick = () => hantarMesej(f); return b; }));
$('#taip').onsubmit = async e => { e.preventDefault(); const i = $('#smX'); if (await hantarMesej(i.value)) i.value = ''; };
$('#sem').onclick = () => { if (sibuk) return; kunci.clear(); TL.baru = 0; $('#sembang').showModal(); lukisSembang(); $('#mesej').scrollTop = 1e6; };
async function masukKelas(nama, kod) { const j = await api('masuk', { kod, id: TL.id, nama }); TL.kod = j.kod; TL.mod = j.mod; TL.sah = true; TL.akhir = j.masa - 6e5; ST.tulis('jejaknur-kod', TL.kod); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && TL.sah) segerak(); });
