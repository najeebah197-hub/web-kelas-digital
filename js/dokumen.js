/* Alat dokumen Word/Excel dalam pelayar (tiada pustaka luar).
   - baca & tulis fail ZIP (docx/xlsx) dengan DecompressionStream/CompressionStream
   - baca Program Kerja (jadual mingguan) dan borang Pelan Mengajar (jadual label: nilai)
   - tulis semula HANYA sel yang diubah; fon, jadual dan bahagian lain dikekalkan bait demi bait */
(function () {
  'use strict';
  var WNS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

  /* ---------- bait ---------- */
  function fromB64(b) { var s = atob(b), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function toB64(u8) {
    var s = '', n = 0x8000;
    for (var i = 0; i < u8.length; i += n) s += String.fromCharCode.apply(null, u8.subarray(i, i + n));
    return btoa(s);
  }
  function dv(u8) { return new DataView(u8.buffer, u8.byteOffset, u8.byteLength); }
  function utf8(s) { return new TextEncoder().encode(s); }
  function str(u8) { return new TextDecoder('utf-8').decode(u8); }

  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

  function pipe(u8, stream) {
    var w = stream.writable.getWriter();
    w.write(u8); w.close();
    return new Response(stream.readable).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }
  function inflate(u8) { return pipe(u8, new DecompressionStream('deflate-raw')); }
  function deflate(u8) { return pipe(u8, new CompressionStream('deflate-raw')); }

  /* ---------- ZIP ---------- */
  function zipRead(u8) {
    var d = dv(u8), eocd = -1, i;
    for (i = u8.length - 22; i >= Math.max(0, u8.length - 65600); i--) if (d.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Bukan fail ZIP/DOCX yang sah.');
    var n = d.getUint16(eocd + 10, true), p = d.getUint32(eocd + 16, true), list = [];
    for (i = 0; i < n; i++) {
      if (d.getUint32(p, true) !== 0x02014b50) throw new Error('ZIP rosak.');
      var e = {
        flags: d.getUint16(p + 8, true), method: d.getUint16(p + 10, true), time: d.getUint16(p + 12, true), date: d.getUint16(p + 14, true),
        crc: d.getUint32(p + 16, true), csize: d.getUint32(p + 20, true), usize: d.getUint32(p + 24, true)
      };
      var nl = d.getUint16(p + 28, true), el = d.getUint16(p + 30, true), cl = d.getUint16(p + 32, true), lo = d.getUint32(p + 42, true);
      e.name = str(u8.subarray(p + 46, p + 46 + nl));
      var lnl = d.getUint16(lo + 26, true), lel = d.getUint16(lo + 28, true), st = lo + 30 + lnl + lel;
      e.raw = u8.subarray(st, st + e.csize);
      list.push(e);
      p += 46 + nl + el + cl;
    }
    return list;
  }
  function entry(list, name) { for (var i = 0; i < list.length; i++) if (list[i].name === name) return list[i]; return null; }
  function entryBytes(e) { return e.method === 0 ? Promise.resolve(e.raw) : inflate(e.raw); }
  function entryText(list, name) { var e = entry(list, name); return e ? entryBytes(e).then(str) : Promise.resolve(null); }

  function zipWrite(list) {
    var parts = [], cen = [], off = 0;
    function u16(v) { var b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, v, true); return b; }
    function u32(v) { var b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, v >>> 0, true); return b; }
    function cat(arr) { var n = 0, i; for (i = 0; i < arr.length; i++) n += arr[i].length; var o = new Uint8Array(n), p = 0; for (i = 0; i < arr.length; i++) { o.set(arr[i], p); p += arr[i].length; } return o; }
    list.forEach(function (e) {
      var nm = utf8(e.name), fl = (e.flags & 0x0800) | 0;
      var lh = cat([u32(0x04034b50), u16(20), u16(fl), u16(e.method), u16(e.time), u16(e.date), u32(e.crc), u32(e.raw.length), u32(e.usize), u16(nm.length), u16(0), nm]);
      parts.push(lh, e.raw);
      cen.push(cat([u32(0x02014b50), u16(20), u16(20), u16(fl), u16(e.method), u16(e.time), u16(e.date), u32(e.crc), u32(e.raw.length), u32(e.usize), u16(nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off), nm]));
      off += lh.length + e.raw.length;
    });
    var c = cat(cen);
    var end = cat([u32(0x06054b50), u16(0), u16(0), u16(list.length), u16(list.length), u32(c.length), u32(off), u16(0)]);
    return cat(parts.concat([c, end]));
  }
  /** Ganti kandungan satu entri (teks) dan kembalikan ZIP baharu. Entri lain disalin tanpa diubah. */
  function zipReplace(list, name, text) {
    var bytes = utf8(text);
    return deflate(bytes).then(function (z) {
      var copy = list.map(function (e) {
        if (e.name !== name) return e;
        return { name: e.name, flags: e.flags, method: 8, time: e.time, date: e.date, crc: crc32(bytes), usize: bytes.length, raw: z };
      });
      return zipWrite(copy);
    });
  }

  /* ---------- XML ---------- */
  function parseXml(s) {
    var d = new DOMParser().parseFromString(s, 'application/xml');
    if (d.getElementsByTagName('parsererror').length) throw new Error('XML dokumen tidak sah.');
    return d;
  }
  function serialize(d) { return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' + new XMLSerializer().serializeToString(d.documentElement); }
  function kids(el, tag) { var o = []; for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && c.localName === tag) o.push(c); return o; }
  function firstKid(el, tag) { for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && c.localName === tag) return c; return null; }
  function descs(el, tag) { return Array.prototype.slice.call(el.getElementsByTagNameNS(WNS, tag)); }

  function paraText(p) {
    var s = '';
    (function walk(n) {
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType !== 1) continue;
        if (c.localName === 't') s += c.textContent;
        else if (c.localName === 'tab') s += '\t';
        else if (c.localName === 'br') s += ' ';
        else if (c.localName === 'pPr' || c.localName === 'rPr') continue;
        else walk(c);
      }
    })(p);
    return s;
  }
  function cellLines(tc) { return kids(tc, 'p').map(paraText); }
  function cellText(tc) { return cellLines(tc).join('\n').trim(); }
  function bodyTables(doc) { var b = doc.getElementsByTagNameNS(WNS, 'body')[0]; return b ? kids(b, 'tbl') : []; }
  function rowsOf(tbl) { return kids(tbl, 'tr'); }
  function cellsOf(tr) { return kids(tr, 'tc'); }

  /* ---------- paparan HTML ringkas (pratonton) ---------- */
  function rtl(s) { return /[\u0590-\u08FF]/.test(s) ? ' dir="rtl"' : ' dir="auto"'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function docHtml(doc) {
    var b = doc.getElementsByTagNameNS(WNS, 'body')[0], out = '', n = 0;
    function para(p) { var t = paraText(p).replace(/\t/g, '    ').trim(); return t ? '<p' + rtl(t) + '>' + esc(t) + '</p>' : ''; }
    function table(tbl) {
      var h = '<table class="dc-tbl">';
      rowsOf(tbl).forEach(function (tr) {
        h += '<tr>' + cellsOf(tr).map(function (tc) { return '<td>' + kids(tc, 'p').map(para).join('') + '</td>'; }).join('') + '</tr>';
      });
      return h + '</table>';
    }
    for (var c = b.firstChild; c && n < 4000; c = c.nextSibling) {
      if (c.nodeType !== 1) continue;
      if (c.localName === 'p') out += para(c); else if (c.localName === 'tbl') out += table(c);
      n++;
    }
    return out;
  }

  /* ---------- Pelan Mengajar: medan "label: nilai" ---------- */
  function norm(s) { return String(s || '').replace(/[\u064B-\u065F\u0670\u0640:：]/g, '').replace(/\s+/g, ' ').trim(); }
  function isLabel(txt) { var t = String(txt || '').trim(); return t.length > 1 && t.length < 45 && /[:：]$/.test(t); }

  /** Cari semua medan dalam satu jadual borang. Nilai ialah sel di sebelah (jika bukan label) atau sel di bawah. */
  function lessonFields(tbl) {
    var rows = rowsOf(tbl), grid = rows.map(function (r) { return cellsOf(r); }), out = [], used = {};
    grid.forEach(function (cells, ri) {
      cells.forEach(function (tc, ci) {
        var tx = cellText(tc);
        if (!isLabel(tx) || used[ri + '_' + ci]) return;
        var vr = ri, vc = ci + 1;
        if (!(cells[vc] && !isLabel(cellText(cells[vc])))) {
          vr = ri + 1; vc = ci;
          if (!(grid[vr] && grid[vr][vc] && !isLabel(cellText(grid[vr][vc])))) return;
        }
        used[vr + '_' + vc] = 1;
        out.push({ key: vr + '_' + vc, row: vr, cell: vc, label: tx.replace(/[:：]\s*$/, '').trim(), nlabel: norm(tx), lines: cellLines(grid[vr][vc]) });
      });
    });
    return out;
  }
  function isLessonTable(tbl) {
    var rows = rowsOf(tbl); if (rows.length < 5 || rows.length > 40) return false;
    var f = lessonFields(tbl), has = function (x) { return f.some(function (y) { return y.nlabel === x; }); };
    return f.length >= 4 && has('الموضوع') && has('الغرض الخاص');
  }
  function lessons(doc) {
    var res = [];
    bodyTables(doc).forEach(function (tbl, ti) {
      if (!isLessonTable(tbl)) return;
      res.push({ tbl: ti, fields: lessonFields(tbl) });
    });
    return res;
  }

  /** Tulis semula satu sel: kekalkan jenis fon (rPr) dan format perenggan (pPr) sel asal. */
  function setCell(tc, lines, plainFirst) {
    var ps = kids(tc, 'p'), tmpl = ps[0], doc = tc.ownerDocument;
    if (!tmpl) { tmpl = doc.createElementNS(WNS, 'w:p'); tc.appendChild(tmpl); ps = [tmpl]; }
    var rpr = null, r0 = descs(tmpl, 'r')[0];
    if (r0) rpr = firstKid(r0, 'rPr');
    if (!rpr) { var ppr = firstKid(tmpl, 'pPr'); if (ppr) rpr = firstKid(ppr, 'rPr'); }
    var anchor = ps[ps.length - 1].nextSibling;
    var made = (lines.length ? lines : ['']).map(function (line, li) {
      var p = tmpl.cloneNode(false), ppr2 = firstKid(tmpl, 'pPr');
      if (ppr2) {
        var pc = ppr2.cloneNode(true);
        if (plainFirst && li === 0 && lines.length > 1) { var np = firstKid(pc, 'numPr'); if (np) pc.removeChild(np); }
        p.appendChild(pc);
      }
      String(line).split('\t').forEach(function (seg, i) {
        var r = doc.createElementNS(WNS, 'w:r');
        if (rpr) { var rp = rpr.cloneNode(true); r.appendChild(rp); }
        if (i > 0) r.appendChild(doc.createElementNS(WNS, 'w:tab'));
        if (seg !== '') { var t = doc.createElementNS(WNS, 'w:t'); t.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve'); t.textContent = seg; r.appendChild(t); }
        p.appendChild(r);
      });
      return p;
    });
    ps.forEach(function (p) { tc.removeChild(p); });
    made.forEach(function (p) { tc.insertBefore(p, anchor); });
  }

  /** Bina DOCX baharu. edits = [{tbl, row, cell, lines}] (indeks jadual aras badan, baris, sel). */
  function buildDocx(u8, edits) {
    var list = zipRead(u8);
    return entryText(list, 'word/document.xml').then(function (xml) {
      var doc = parseXml(xml), tabs = bodyTables(doc);
      edits.forEach(function (e) {
        var tr = rowsOf(tabs[e.tbl])[e.row], tc = tr && cellsOf(tr)[e.cell];
        if (tc) setCell(tc, e.lines, e.plainFirst);
      });
      return zipReplace(list, 'word/document.xml', serialize(doc));
    });
  }

  /* ---------- Program Kerja: jadual mingguan ---------- */
  var BULAN = { 'يناير': 1, 'فبراير': 2, 'مارس': 3, 'أبريل': 4, 'ابريل': 4, 'مايو': 5, 'يونيو': 6, 'يوليو': 7, 'أغسطس': 8, 'اغسطس': 8, 'سبتمبر': 9, 'أكتوبر': 10, 'اكتوبر': 10, 'نوفمبر': 11, 'ديسمبر': 12 };
  function arDigits(s) { return String(s).replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x660; }); }
  function parseDM(s) {
    var m = arDigits(s).match(/(\d{1,2})\s*\/?\s*([^\d\s\/\-–]+)/);
    return m && BULAN[m[2]] ? { d: +m[1], m: BULAN[m[2]] } : null;
  }
  function parseRange(s) {   // "4 يناير 2027م – 24 فبراير 2027م"
    var x = arDigits(s), re = /(\d{1,2})\s*([^\d\s\/\-–]+)\s*(\d{4})/g, a = [], m;
    while ((m = re.exec(x))) if (BULAN[m[2]]) a.push({ d: +m[1], m: BULAN[m[2]], y: +m[3] });
    return a.length >= 2 ? { a: a[0], b: a[a.length - 1] } : null;
  }
  function mkDate(dm, rng) {
    if (!dm || !rng) return null;
    var y = rng.a.y; if (dm.m < rng.a.m) y = rng.b.y > rng.a.y ? rng.b.y : rng.a.y + 1;
    return new Date(y, dm.m - 1, dm.d);
  }

  /** Senarai topik daripada Program Kerja: {periode, minggu, dari, ke, topik, gh, objektif[]} */
  function programTopics(doc) {
    var tabs = bodyTables(doc), out = [], periode = '', rng = null, head = '', minggu = '', dari = '', ke = '';
    tabs.forEach(function (tbl) {
      var rows = rowsOf(tbl); if (!rows.length) return;
      var c0 = cellsOf(rows[0]), t0 = c0.map(cellText);
      if (rows.length === 1 && c0.length === 4 && /فترة/.test(norm(t0.join(' ')).replace(/ـ/g, ''))) {
        periode = t0.filter(function (x) { return /فترة/.test(x.replace(/ـ/g, '')); }).map(function (x) { return x.replace(/ـ/g, ''); })[0] || '';
        rng = parseRange(t0.join(' '));
        return;
      }
      var h0 = norm(t0.join(' '));
      if (!(/الموضوع/.test(h0) && /الغرض/.test(h0))) return;
      rows.slice(0, 3).forEach(function (tr) { cellsOf(tr).forEach(function (tc) { var x = cellText(tc); if (/^في نهاية الدرس/.test(x)) head = x.replace(/\s+/g, ' '); }); });
      minggu = ''; dari = ''; ke = '';
      rows.slice(1).forEach(function (tr) {
        var cs = cellsOf(tr); if (cs.length < 9) return;
        var n = cs.length, wk = cellText(cs[n - 1]), fr = cellText(cs[n - 2]), to = cellText(cs[n - 3]), tp = cellText(cs[n - 4]).replace(/\s+/g, ' ');
        if (wk) { minggu = arDigits(wk).replace(/\D/g, ''); dari = fr; ke = to; }
        if (!tp) return;
        var ob = cellLines(cs[n - 5]).map(function (x) { return x.trim(); }).filter(String);
        out.push({ periode: periode, minggu: minggu, dari: dari, ke: ke, d1: mkDate(parseDM(dari), rng), d2: mkDate(parseDM(ke), rng), topik: tp, gh: head, objektif: ob });
      });
    });
    return out;
  }
  /** Minggu semasa mengikut tarikh hari ini (jika Program Kerja merangkumi tarikh itu). */
  function currentWeek(topics, today) {
    today = today || new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var best = null;
    topics.forEach(function (x) {
      if (!x.d1) return;
      var end = x.d2 ? new Date(x.d2.getTime() + 2 * 86400000) : new Date(x.d1.getTime() + 6 * 86400000);
      if (today >= x.d1 && today <= end) best = x;
    });
    return best ? { minggu: best.minggu, dari: best.dari, ke: best.ke } : null;
  }

  /* ---------- Excel (pratonton) ---------- */
  function colIdx(ref) { var m = /^([A-Z]+)/.exec(ref), n = 0; for (var i = 0; i < m[1].length; i++) n = n * 26 + m[1].charCodeAt(i) - 64; return n - 1; }
  function xlsxHtml(u8) {
    var list = zipRead(u8);
    return Promise.all([entryText(list, 'xl/sharedStrings.xml'), entryText(list, 'xl/worksheets/sheet1.xml')]).then(function (r) {
      if (!r[1]) return '';
      var ss = [];
      if (r[0]) {
        var sd = parseXml(r[0]), sis = sd.getElementsByTagName('si');
        for (var i = 0; i < sis.length; i++) { var ts = sis[i].getElementsByTagName('t'), s = ''; for (var j = 0; j < ts.length; j++) s += ts[j].textContent; ss.push(s); }
      }
      var sh = parseXml(r[1]), rows = sh.getElementsByTagName('row'), html = '<table class="dc-tbl">';
      for (var a = 0; a < rows.length && a < 300; a++) {
        var cs = rows[a].getElementsByTagName('c'), line = [], maxc = 0;
        for (var b = 0; b < cs.length && b < 60; b++) {
          var c = cs[b], t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], tx = '';
          if (t === 's' && v) tx = ss[+v.textContent] || ''; else if (t === 'inlineStr') tx = c.textContent; else if (v) tx = v.textContent;
          var ci = colIdx(c.getAttribute('r') || 'A1'); line[ci] = tx; if (ci > maxc) maxc = ci;
        }
        html += '<tr>';
        for (var k = 0; k <= maxc; k++) html += '<td' + rtl(line[k] || '') + '>' + esc(line[k] || '') + '</td>';
        html += '</tr>';
      }
      return html + '</table>';
    });
  }

  /** Analisis DOCX: borang pelajaran, topik Program Kerja, dan HTML (jika bukan keduanya). */
  function analyse(u8) {
    var list = zipRead(u8);
    return entryText(list, 'word/document.xml').then(function (x) {
      if (!x) throw new Error('Fail Word tidak sah.');
      var doc = parseXml(x), L = lessons(doc), T = programTopics(doc);
      return { lessons: L, topics: T, html: (L.length || T.length) ? '' : docHtml(doc) };
    });
  }

  window.DOKUMEN = {
    fromB64: fromB64, toB64: toB64, zipRead: zipRead, entryText: entryText, parseXml: parseXml,
    docHtml: docHtml, lessons: lessons, lessonFields: lessonFields, bodyTables: bodyTables, cellText: cellText,
    buildDocx: buildDocx, analyse: analyse, programTopics: programTopics, currentWeek: currentWeek, xlsxHtml: xlsxHtml, norm: norm
  };
})();
