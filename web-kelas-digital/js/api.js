/* Penghubung ke backend Google Apps Script (REST JSON). Tiada google.script.run. */
(function () {
  'use strict';
  function cached() { try { return JSON.parse(localStorage.getItem('wkd_boot') || '{}') || {}; } catch (e) { return {}; } }
  // Nilai awal daripada salinan terakhir (skrin log masuk serta-merta); dikemas kini oleh WKD.loadBoot()
  var BOOT = cached();
  BOOT.url = location.origin + location.pathname;      // pautan web ini sendiri (untuk kod QR / salin pautan)
  window.BOOT = BOOT;

  function url() {
    var u = String(window.GAS_URL || '');
    if (!/^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+\/)?macros\/s\/[\w-]+\/exec$/.test(u)) throw new Error('GAS_URL belum diisi dalam js/config.js');
    return u;
  }
  /** POST JSON sebagai text/plain: tidak mencetuskan preflight CORS yang disekat oleh GAS. */
  function post(body) {
    return fetch(url(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); });
  }
  window.WKD = {
    api: function (act, token, data) { return post({ tindakan: act, token: token, data: data || {} }); },
    siar: function (kunci, data) { return post({ siar: true, kunci: kunci, data: data || {} }); },
    /** Ambil bahasa/fon/ID guru untuk skrin log masuk; menyimpan salinan untuk lawatan seterusnya. */
    loadBoot: function () {
      return fetch(url() + '?action=boot').then(function (r) { return r.json(); }).then(function (r) {
        if (r && r.ok) {
          var b = { bahasa: r.data.bahasa, font: r.data.font, idGuru: !!r.data.idGuru };
          try { localStorage.setItem('wkd_boot', JSON.stringify(b)); } catch (e) {}
          BOOT.bahasa = b.bahasa; BOOT.font = b.font; BOOT.idGuru = b.idGuru;
        }
        return BOOT;
      });
    }
  };
})();
