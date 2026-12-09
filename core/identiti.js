// Identiti sekolah yang boleh diubah pada halaman Tetapan.
// Nilai lalai datang daripada config/app.json; perubahan disimpan pada peranti ini sahaja.

const KUNCI = 'tilik.identiti';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IMAGE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

const bersih = (value, max = 80) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// Monogram 1–2 huruf daripada nama sekolah (cth. "SMK Jugra" → "SJ").
function monogram(teks, fallback = 'T') {
  const kata = String(teks || '').trim().split(/\s+/).filter(Boolean);
  if (!kata.length) return fallback;
  if (kata.length === 1) return kata[0].slice(0, 2).toUpperCase();
  return kata.map(x => x[0]).join('').slice(0, 2).toUpperCase();
}

function asas(cfg) {
  return {
    sekolah: bersih(cfg?.app?.school || cfg?.app?.name || '', 80),
    sekolahPendek: bersih(cfg?.app?.shortName || cfg?.app?.school || cfg?.app?.name || '', 40),
    kod: '',
    alamat: '',
    telefon: '',
    emel: '',
    logo: '',
    updatedAt: ''
  };
}

function normal(raw, cfg) {
  const a = asas(cfg);
  const emel = bersih(raw?.emel, 120);
  const stamp = Date.parse(raw?.updatedAt);
  const logo = String(raw?.logo ?? '');
  return {
    sekolah: bersih(raw?.sekolah, 80) || a.sekolah,
    sekolahPendek: bersih(raw?.sekolahPendek, 40) || bersih(raw?.sekolah, 80) || a.sekolahPendek,
    kod: bersih(raw?.kod, 30),
    alamat: bersih(raw?.alamat, 200),
    telefon: bersih(raw?.telefon, 40),
    emel: EMAIL.test(emel) ? emel : '',
    logo: IMAGE.test(logo) && logo.length <= 700000 ? logo : '',
    updatedAt: Number.isFinite(stamp) ? new Date(stamp).toISOString() : ''
  };
}

export function baca(cfg) {
  try {
    return normal(JSON.parse(localStorage.getItem(KUNCI) || '{}'), cfg);
  } catch {
    return asas(cfg);
  }
}

export function simpan(patch, cfg) {
  const next = normal({ ...baca(cfg), ...patch, updatedAt: new Date().toISOString() }, cfg);
  try {
    localStorage.setItem(KUNCI, JSON.stringify(next));
  } catch {
    return null;
  }
  try {
    window.dispatchEvent(new CustomEvent('tilik:identiti', { detail: next }));
  } catch { /* abaikan */ }
  return next;
}

export function setSemula(cfg) {
  try { localStorage.removeItem(KUNCI); } catch { /* storan disekat */ }
  const next = asas(cfg);
  try {
    window.dispatchEvent(new CustomEvent('tilik:identiti', { detail: next }));
  } catch { /* abaikan */ }
  return next;
}

const PAPAR = {
  sekolah: s => s.sekolah,
  'sekolah-pendek': s => s.sekolahPendek,
  kod: s => s.kod,
  alamat: s => s.alamat,
  telefon: s => s.telefon,
  emel: s => s.emel
};

export function guna(cfg) {
  const s = baca(cfg);
  document.querySelectorAll('[data-identiti]').forEach(el => {
    const fn = PAPAR[el.dataset.identiti];
    if (fn) el.textContent = fn(s);
  });

  const logo = document.getElementById('logo-sekolah');
  const mark = document.getElementById('brand-mark');
  if (logo) {
    if (s.logo) {
      logo.src = s.logo;
      logo.alt = s.sekolah;
      logo.hidden = false;
      if (mark) mark.hidden = true;
    } else {
      logo.removeAttribute('src');
      logo.hidden = true;
      if (mark) {
        mark.hidden = false;
        mark.textContent = monogram(s.sekolah, monogram(cfg?.app?.name));
      }
    }
  }

  // Butang terapung Pembantu menggunakan logo sekolah yang sama.
  const fabLogo = document.getElementById('fab-logo');
  const fabMark = document.getElementById('fab-mark');
  if (fabLogo && fabMark) {
    if (s.logo) {
      fabLogo.src = s.logo;
      fabLogo.alt = s.sekolah;
      fabLogo.hidden = false;
      fabMark.hidden = true;
    } else {
      fabLogo.removeAttribute('src');
      fabLogo.hidden = true;
      fabMark.hidden = false;
      fabMark.textContent = monogram(s.sekolah, monogram(cfg?.app?.name));
    }
  }
  const fab = document.getElementById('fab-chat');
  if (fab) fab.setAttribute('aria-label', `Buka Pembantu ${cfg?.app?.name || ''}`.trim());

  document.title = cfg?.app?.name ? `${cfg.app.name} · ${s.sekolah}` : s.sekolah;
  return s;
}
