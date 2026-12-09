// Enjin tema TILIK 27.
// Preset datang daripada config/themes.json; tema adat disimpan pada peranti ini sahaja.
// Warna penuh diterbitkan daripada tiga warna asas supaya setiap tema kekal konsisten.
(function () {
  'use strict';

  var KUNCI = 'tilik.tema';
  var KUNCI_ADAT = 'tilik.tema.adat';
  var KUNCI_CACHE = 'tilik.tema.cache';
  var ID_CSS = 'tilik-tema-css';
  var ID_CACHE = 'tilik-tema-cache';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  var senarai = [];
  var lalai = 'kertas';
  var auto = { light: 'kertas', dark: 'malam' };
  var sediaResolve;
  var sedia = new Promise(function (res) { sediaResolve = res; });

  /* ---------- Utiliti warna ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function hexSah(v) {
    var h = String(v == null ? '' : v).trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, function (c) { return c + c; });
    return /^[0-9a-f]{6}$/i.test(h) ? '#' + h.toLowerCase() : null;
  }

  function rgb(hex) {
    var h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  function hex(r, g, b) {
    var f = function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); };
    return '#' + f(r) + f(g) + f(b);
  }

  function campur(a, b, t) {
    var x = rgb(a), y = rgb(b);
    return hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
  }

  function alfa(hexv, a) {
    var c = rgb(hexv);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }

  function kecerahan(hexv) {
    var c = rgb(hexv).map(function (v) {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function teksAtas(bg) {
    var L = kecerahan(bg);
    var putih = 1.05 / (L + 0.05);
    var hitam = (L + 0.05) / 0.05;
    return putih >= hitam ? '#fffdf8' : '#17140d';
  }

  /* Terbitkan token penuh daripada latar, panel dan aksen. */
  function terbit(bg, panel, accent) {
    var cerah = kecerahan(bg) > 0.4;
    var text = cerah ? campur('#17140d', bg, 0.06) : campur('#f7f3e9', bg, 0.06);
    var text2 = campur(text, bg, cerah ? 0.34 : 0.28);
    var line = cerah ? campur(text, bg, 0.10) : campur(text, bg, 0.22);
    var strong = campur(panel, accent, cerah ? 0.12 : 0.16);
    var shadow = cerah ? line : '#000000';
    return {
      cerah: cerah,
      vars: {
        '--bg': bg,
        '--surface': panel,
        '--text': text,
        '--text-2': text2,
        '--strong': strong,
        '--line': line,
        '--ok': cerah ? '#1d6b43' : '#58c98f',
        '--danger': cerah ? '#a32424' : '#ff8f85',
        '--accent': accent,
        '--on-accent': teksAtas(accent),
        '--scrim': alfa(text, cerah ? 0.55 : 0.62),
        '--shadow': '4px 4px 0 0 ' + shadow,
        '--shadow-sm': '3px 3px 0 0 ' + shadow
      }
    };
  }

  function blokCss(t) {
    var d = terbit(t.bg, t.panel, t.accent);
    var isi = Object.keys(d.vars).map(function (k) { return k + ':' + d.vars[k]; }).join(';');
    return '@media screen{html[data-theme="' + t.id + '"]{' + isi + ';color-scheme:' + (d.cerah ? 'light' : 'dark') + '}}';
  }

  function modeTema(t) {
    return terbit(t.bg, t.panel, t.accent).cerah ? 'cerah' : 'gelap';
  }

  /* ---------- Storan ---------- */
  function bacaAdat() {
    var a;
    try { a = JSON.parse(localStorage.getItem(KUNCI_ADAT) || '[]'); } catch (e) { a = []; }
    if (!Array.isArray(a)) return [];
    var hasil = [];
    a.forEach(function (t) {
      if (!t || typeof t.id !== 'string' || !/^adat-[a-z0-9]+$/.test(t.id)) return;
      var bg = hexSah(t.bg), panel = hexSah(t.panel), accent = hexSah(t.accent);
      if (!bg || !panel || !accent) return;
      hasil.push({
        id: t.id,
        name: String(t.name || 'Tema adat').slice(0, 28),
        note: String(t.note || (kecerahan(bg) > 0.4 ? 'Cerah' : 'Gelap') + ' · tema adat').slice(0, 40),
        bg: bg,
        panel: panel,
        accent: accent,
        adat: true
      });
    });
    return hasil;
  }

  function simpanAdat(a) {
    try { localStorage.setItem(KUNCI_ADAT, JSON.stringify(a)); }
    catch (e) { throw new Error('Storan pelayar penuh. Padam beberapa tema adat dahulu.'); }
  }

  function semua() {
    return senarai.concat(bacaAdat());
  }

  function cari(id) {
    var a = semua();
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }

  function temaSah(t) {
    if (!t || typeof t.id !== 'string' || !/^[a-z0-9-]{2,32}$/.test(t.id)) return null;
    var bg = hexSah(t.bg), panel = hexSah(t.panel), accent = hexSah(t.accent);
    if (!bg || !panel || !accent) return null;
    return {
      id: t.id,
      name: String(t.name || t.id).slice(0, 28),
      note: String(t.note || '').slice(0, 40),
      bg: bg,
      panel: panel,
      accent: accent,
      adat: false
    };
  }

  function preferens() {
    var p;
    try { p = localStorage.getItem(KUNCI); } catch (e) { p = null; }
    if (p === 'gelap') return 'malam';
    if (p === 'cerah') return 'kertas';
    if (p === 'sistem') return 'auto';
    if (p === 'auto') return 'auto';
    if (p && cari(p)) return p;
    return lalai;
  }

  function resolusi(p) {
    if (p === 'auto') {
      var mahu = mq && mq.matches ? 'dark' : 'light';
      var id = auto[mahu];
      if (cari(id)) return id;
      var ganti = semua().filter(function (t) { return modeTema(t) === (mahu === 'dark' ? 'gelap' : 'cerah'); })[0];
      return ganti ? ganti.id : lalai;
    }
    return cari(p) ? p : lalai;
  }

  function aktif() {
    var id = document.documentElement.getAttribute('data-theme');
    return cari(id) ? id : resolusi(preferens());
  }

  function metaWarna(t) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t.bg);
  }

  function simpanCache(t) {
    try {
      localStorage.setItem(KUNCI_CACHE, JSON.stringify({ id: t.id, bg: t.bg, mode: modeTema(t), css: blokCss(t) }));
    } catch (e) { /* storan tidak tersedia */ }
  }

  function pakai(id, opsyen) {
    opsyen = opsyen || {};
    var pref = id === 'auto' ? 'auto' : (cari(id) ? id : lalai);
    var t = cari(resolusi(pref)) || cari(lalai);
    if (!t) return null;
    document.documentElement.setAttribute('data-theme', t.id);
    document.documentElement.setAttribute('data-tema', modeTema(t));
    metaWarna(t);
    if (opsyen.simpan !== false) {
      try { localStorage.setItem(KUNCI, pref); } catch (e) { /* storan disekat */ }
    }
    simpanCache(t);
    if (!opsyen.senyap) {
      try {
        window.dispatchEvent(new CustomEvent('tilik:tema', { detail: { id: t.id, pref: pref, tema: t } }));
      } catch (e) { /* abaikan */ }
    }
    return t;
  }

  function suntikCss() {
    var gaya = document.getElementById(ID_CSS);
    if (!gaya) {
      gaya = document.createElement('style');
      gaya.id = ID_CSS;
      document.head.appendChild(gaya);
    }
    gaya.textContent = semua().map(blokCss).join('\n');
  }

  function tambah(data) {
    data = data || {};
    var name = String(data.name || '').trim().replace(/\s+/g, ' ').slice(0, 28);
    if (!name) throw new Error('Sila masukkan nama tema.');
    var bg = hexSah(data.bg), panel = hexSah(data.panel), accent = hexSah(data.accent);
    if (!bg || !panel || !accent) throw new Error('Sila pilih tiga warna yang sah.');
    var id = 'adat-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var t = {
      id: id,
      name: name,
      note: (kecerahan(bg) > 0.4 ? 'Cerah' : 'Gelap') + ' · tema adat',
      bg: bg,
      panel: panel,
      accent: accent,
      adat: true
    };
    var a = bacaAdat();
    a.push(t);
    simpanAdat(a);
    suntikCss();
    pakai(id);
    return t;
  }

  function buang(id) {
    var a = bacaAdat();
    var jumpa = a.filter(function (t) { return t.id === id; })[0];
    if (!jumpa) return false;
    simpanAdat(a.filter(function (t) { return t.id !== id; }));
    suntikCss();
    if (aktif() === id) pakai(lalai);
    else {
      try { window.dispatchEvent(new CustomEvent('tilik:tema-adat', { detail: { id: id } })); } catch (e) { /* abaikan */ }
    }
    return true;
  }

  /* ---------- Boot sebelum cat pertama ---------- */
  function boot() {
    var cache = null;
    try { cache = JSON.parse(localStorage.getItem(KUNCI_CACHE) || 'null'); } catch (e) { cache = null; }
    if (cache && typeof cache.id === 'string' && typeof cache.css === 'string' && /^adat-|^[a-z0-9-]+$/.test(cache.id)) {
      var gaya = document.createElement('style');
      gaya.id = ID_CACHE;
      gaya.textContent = cache.css;
      document.head.appendChild(gaya);
      document.documentElement.setAttribute('data-theme', cache.id);
      document.documentElement.setAttribute('data-tema', cache.mode === 'gelap' ? 'gelap' : 'cerah');
      if (cache.bg) {
        var m = document.querySelector('meta[name="theme-color"]');
        if (m) m.setAttribute('content', cache.bg);
      }
    } else {
      document.documentElement.setAttribute('data-theme', lalai);
      document.documentElement.setAttribute('data-tema', 'cerah');
    }
  }

  function muat() {
    fetch('config/themes.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('config/themes.json ' + r.status); return r.json(); })
      .then(function (d) {
        var tersusun = (d && Array.isArray(d.themes) ? d.themes : []).map(temaSah).filter(Boolean);
        if (tersusun.length) senarai = tersusun;
        if (d && d.auto && typeof d.auto === 'object') {
          auto = { light: d.auto.light || auto.light, dark: d.auto.dark || auto.dark };
        }
        if (d && d.default && cari(d.default)) lalai = d.default;
        else if (senarai.length) lalai = senarai[0].id;
        suntikCss();
        pakai(preferens(), { simpan: false, senyap: true });
        sediaResolve(api);
      })
      .catch(function (e) {
        sediaResolve(api);
        if (window.console) console.warn('Tema: gagal memuat config/themes.json.', e);
      });
  }

  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function () {
      if (preferens() === 'auto') pakai('auto', { simpan: false });
    });
  }

  window.addEventListener('storage', function (e) {
    if (e.key === KUNCI) {
      pakai(preferens(), { simpan: false });
    } else if (e.key === KUNCI_ADAT) {
      suntikCss();
      try { window.dispatchEvent(new CustomEvent('tilik:tema-adat')); } catch (err) { /* abaikan */ }
    }
  });

  boot();

  var api = {
    KUNCI: KUNCI,
    KUNCI_ADAT: KUNCI_ADAT,
    sedia: sedia,
    semua: semua,
    cari: cari,
    aktif: aktif,
    preferens: preferens,
    pakai: pakai,
    tambah: tambah,
    buang: buang,
    terbit: terbit,
    esc: esc,
    // Keserasian dengan tetapan lama.
    baca: function () {
      var p = preferens();
      if (p === 'auto') return 'sistem';
      var t = cari(aktif());
      return t && modeTema(t) === 'gelap' ? 'gelap' : 'cerah';
    },
    tulis: function (p) {
      if (p === 'sistem' || p === 'auto') return pakai('auto');
      if (p === 'gelap') {
        var gelap = semua().filter(function (t) { return modeTema(t) === 'gelap'; })[0];
        return pakai(gelap ? gelap.id : lalai);
      }
      if (p === 'cerah') {
        var cerah = semua().filter(function (t) { return modeTema(t) === 'cerah'; })[0];
        return pakai(cerah ? cerah.id : lalai);
      }
      return pakai(p);
    }
  };

  window.TILIK_TEMA = api;
  muat();
})();
